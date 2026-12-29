# %% Load
import subprocess
from pathlib import Path

import numpy as np
import polars as pl

import bixverse as bv
import bixverse.embed

name = "pbmc_10k_v3_filtered_feature_bc_matrix.h5"
if not Path(name).exists():
    url = "https://cf.10xgenomics.com/samples/cell-exp/3.0.0/pbmc_10k_v3/"
    subprocess.run(["curl", "-fLO", url + name], check=True)

sc = bv.io.load_tenx_h5("pbmc10k", name)

# %% Quality control
genes = sc.var().select("gene_id", "gene_name")
mt = genes.filter(pl.col("gene_name").str.starts_with("MT-"))["gene_id"]
bv.qc.gene_set_proportions(sc, {"mt": mt.to_list()})

obs = sc.obs(cols=["lib_size", "nnz", "mt"])
qc = bv.qc.run_cell_qc(
    {
        "log10_lib_size": np.log10(obs["lib_size"].to_numpy()),
        "log10_nnz": np.log10(obs["nnz"].to_numpy()),
        "mt": obs["mt"].to_numpy(),
    },
    sc.cells_to_keep,
    directions={
        "log10_lib_size": "twosided",
        "log10_nnz": "twosided",
        "mt": "above",
    },
)
sc.set_cells_to_keep(qc.cell_idx[~qc.combined])
print(f"{qc.combined.sum()} of {qc.combined.size} cells removed")

# %% Doublets
doublets = bv.doublets.get_data(bv.doublets.scdblfinder(sc))
singlets = doublets.filter(~pl.col("predicted_doublets"))["cell_idx"]
print(len(doublets) - len(singlets), "doublets removed")
sc.set_cells_to_keep(singlets.to_numpy())

# %% Features, PCA and neighbours
bv.pp.find_hvg(sc, hvg_no=2000)
bv.pp.calculate_pca(sc, no_pcs=30)
bv.graph.find_neighbours(sc)

# %% Clusters and UMAP
bv.graph.find_clusters(sc, res=1.0, name="leiden")
bv.embed.umap(sc)
leiden = sc.obs(cols=["leiden"], filtered=True)["leiden"]
print(leiden.n_unique(), "clusters")

# %% Marker genes
markers = bv.de.find_all_markers(sc, "leiden").join(genes, on="gene_id")
markers.filter(pl.col("fdr") <= 0.05).write_csv("markers.csv")

# %% Cell types
known = {
    "CD4 T": ["CD3D", "IL7R", "CD4"],
    "CD8 T": ["CD3D", "CD8A", "CD8B"],
    "NK": ["GNLY", "NKG7", "NCAM1"],
    "B": ["MS4A1", "CD79A", "CD19"],
    "CD14 monocyte": ["CD14", "LYZ", "S100A8"],
    "CD16 monocyte": ["FCGR3A", "CDKN1C", "MS4A7"],
    "Dendritic": ["FCER1A", "CD1C", "CLEC10A"],
    "Platelet": ["PPBP", "PF4"],
}
table = pl.DataFrame(
    [(cell, gene) for cell, names in known.items() for gene in names],
    schema=["cell_type", "gene_name"],
    orient="row",
).join(genes, on="gene_name")
known_markers = bv.annotate.prepare_cell_markers(sc, table)
scores = bv.annotate.calc_sc_type_scores(sc, known_markers)
cell_types = bv.annotate.score_clusters(scores, leiden.to_numpy())
print(cell_types.select("cluster_id", "cell_type", "n_cells"))

# %% Save
labels = cell_types.select(leiden="cluster_id", cell_type="cell_type")
obs = sc.obs(cols=["cell_idx", "leiden"], filtered=True)
obs = obs.join(labels, on="leiden", how="left")
sc.add_obs(obs.select("cell_idx", "cell_type"))
bv.io.save(sc)
bv.io.save_h5ad(sc, "pbmc10k.h5ad")
