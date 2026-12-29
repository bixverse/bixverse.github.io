# %% Load
library(bixverse)
library(data.table)

name <- "pbmc_10k_v3_filtered_feature_bc_matrix.h5"
if (!file.exists(name)) {
  url <- "https://cf.10xgenomics.com/samples/cell-exp/3.0.0/pbmc_10k_v3/"
  download.file(paste0(url, name), name, mode = "wb")
}

dir.create("pbmc10k", showWarnings = FALSE)
sc <- load_tenx_h5(SingleCells("pbmc10k"), name)

# %% Quality control
genes <- get_sc_var(sc)[, .(gene_id, gene_name)]
mt <- genes[startsWith(gene_name, "MT-"), gene_id]
sc <- gene_set_proportions_sc(sc, list(mt = mt))

obs <- sc[[c("cell_id", "lib_size", "nnz", "mt")]]
qc <- run_cell_qc(
  metrics = list(
    log10_lib_size = log10(obs$lib_size),
    log10_nnz = log10(obs$nnz),
    mt = obs$mt
  ),
  cells_to_keep = get_cells_to_keep(sc),
  directions = c(
    log10_lib_size = "twosided",
    log10_nnz = "twosided",
    mt = "above"
  )
)
sc <- set_cells_to_keep(sc, obs[!qc$combined, cell_id])
cat(sum(qc$combined), "of", length(qc$combined), "cells removed\n")

# %% Doublets
doublets <- get_data(scdblfinder_sc(sc))
cells <- get_cell_names(sc, filtered = TRUE)
singlets <- cells[!doublets$predicted_doublets]
cat(nrow(doublets) - length(singlets), "doublets removed\n")
sc <- set_cells_to_keep(sc, singlets)

# %% Features, PCA and neighbours
sc <- find_hvg_sc(sc, hvg_no = 2000L)
sc <- calculate_pca_sc(sc, no_pcs = 30L)
sc <- find_neighbours_sc(sc)

# %% Clusters and UMAP
sc <- find_clusters_sc(sc, res = 1, name = "leiden")
sc <- umap_sc(sc)
leiden <- sc[["leiden"]]$leiden
cat(uniqueN(leiden), "clusters\n")

# %% Marker genes
markers <- find_all_markers_sc(sc, "leiden")
markers <- merge(markers, genes, by = "gene_id")
fwrite(markers[fdr <= 0.05], "markers.csv")

# %% Cell types
known <- list(
  "CD4 T" = c("CD3D", "IL7R", "CD4"),
  "CD8 T" = c("CD3D", "CD8A", "CD8B"),
  "NK" = c("GNLY", "NKG7", "NCAM1"),
  "B" = c("MS4A1", "CD79A", "CD19"),
  "CD14 monocyte" = c("CD14", "LYZ", "S100A8"),
  "CD16 monocyte" = c("FCGR3A", "CDKN1C", "MS4A7"),
  "Dendritic" = c("FCER1A", "CD1C", "CLEC10A"),
  "Platelet" = c("PPBP", "PF4")
)
marker_table <- as.data.table(stack(known))
setnames(marker_table, c("gene_name", "cell_type"))
marker_table[, cell_type := as.character(cell_type)]
marker_table <- merge(marker_table, genes, by = "gene_name")
known_markers <- prepare_cell_markers(sc, marker_table)
scores <- calc_sc_type_scores(sc, known_markers)
cell_types <- score_clusters(scores, leiden)
print(cell_types[, .(cluster_id, cell_type, n_cells)])

# %% Save
clusters <- match(leiden, cell_types$cluster_id)
sc[["cell_type"]] <- cell_types$cell_type[clusters]
save_sc_exp_to_disk(sc)
save_h5ad(sc, "pbmc10k.h5ad")
