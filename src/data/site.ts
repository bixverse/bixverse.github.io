// Every fact on the site lives here, with where it was read. Check the source before changing a line.
export const org = "https://github.com/bixverse";
export const docs = {
  python: "https://bixverse.github.io/bixverse-rs/",
  quickstart: "https://bixverse.github.io/bixverse-rs/quickstart/",
  r: "https://gregorlueg.github.io/bixverse/",
  rust: "https://docs.rs/bixverse-rs",
};

export const installs = [
  { label: "Python", cmd: "uv pip install bixverse" },
  { label: "R", cmd: 'pak::repo_add("https://gregorlueg.r-universe.dev"); pak::pak("bixverse")' },
  { label: "Rust", cmd: "cargo add bixverse-rs --features single-cell" },
  { label: "Agent skills", cmd: "npx skills add bixverse/skills" },
];

// The six calls. Each comment is the first line of that function's docstring in bixverse 0.6.0, unchanged.
export const script = [
  ["", "import bixverse as bv"],
  ["", "import bixverse.embed"],
  ["", ""],
  ["", 'h5 = "pbmc_10k_v3_filtered_feature_bc_matrix.h5"'],
  ["Load a 10x CellRanger h5 file.", 'sc = bv.io.load_tenx_h5("pbmc10k", h5)'],
  ["Select highly variable genes over the kept cells.", "bv.pp.find_hvg(sc, hvg_no=2000)"],
  ["PCA over the kept cells and the HVGs.", "bv.pp.calculate_pca(sc, no_pcs=30)"],
  ["The kNN and the neighbour graph over an embedding.", "bv.graph.find_neighbours(sc)"],
  ["Leiden or Louvain on the neighbour graph.", 'bv.graph.find_clusters(sc, res=1.0, name="leiden_clusters")'],
  ["UMAP.", "bv.embed.umap(sc)"],
];
export const scriptInstall = 'uv pip install "bixverse[embed]"';

// bixverse-rs README, "Crates" table, version 0.15.0: [crate, what it holds, builds on].
export const crates: Record<string, [string, string[]]> = {
  "bixverse-atac": ["Single cell ATAC", ["bixverse-sc"]],
  "bixverse-mlx": ["Experimental MLX backend, Apple Silicon only", ["bixverse-sc"]],
  "bixverse-sc-gpu": ["GPU single cell methods", ["bixverse-sc", "bixverse-gpu"]],
  "bixverse-sc-export": ["A store to h5ad or AnnData Zarr", ["bixverse-sc-data"]],
  "bixverse-sc": ["The rest of the single cell suite", ["bixverse-methods", "bixverse-sc-data"]],
  "bixverse-gpu": ["GPU linear algebra and bulk methods via cubecl", ["bixverse-methods"]],
  "bixverse-sc-data": ["The single cell data layer", ["bixverse-sparse"]],
  "bixverse-methods": ["Enrichment, graph, methods, ontology", ["bixverse-core"]],
  "bixverse-core": ["Linear algebra, statistics, SIMD, k-means, Gaussian processes", ["bixverse-sparse"]],
  "bixverse-sparse": ["The compressed sparse structures and their byte serialisation", []],
};
// How the diagram lays them out: rows from the top, three columns; "" is an empty cell, "|" carries a line through.
export const layers = [
  ["bixverse-atac", "bixverse-mlx", "bixverse-sc-gpu"],
  ["bixverse-sc-export", "bixverse-sc", "bixverse-gpu"],
  ["bixverse-sc-data", "", "bixverse-methods"],
  ["|", "", "bixverse-core"],
  ["", "bixverse-sparse", ""],
];

const gh = (o: string, r: string) => `https://github.com/${o}/${r}`;
// `docs` is the project's own documentation; every address was live on 2026-12-23.
const row = (name: string, what: string, links: [string, string][], docs = `https://bixverse.github.io/${name}/`, owner = "bixverse") => ({
  name, what, repo: gh(owner, name), links, docs,
});
const rs = (n: string) => `https://docs.rs/${n}`;
const cr = (n: string): [string, string] => ["crates.io", `https://crates.io/crates/${n}`];
const py = (n: string): [string, string] => ["PyPI", `https://pypi.org/project/${n}`];

// Names and grouping: the organisation profile README. One-liners: each repository's own README.
export const ecosystem = [
  {
    title: "Rust and Python",
    rows: [
      row("bixverse-rs", "Statistics, enrichment, graphs and a single cell suite", [cr("bixverse-rs"), py("bixverse"), ["PyPI, GPU wheel", "https://pypi.org/project/bixverse-gpu"]]),
      row("scbix", "Single cell methods for AnnData, scanpy style", [py("scbix")]),
      row("ann-search-rs", "Approximate nearest neighbour search", [cr("ann-search-rs"), py("ann-search")]),
      row("manifolds-rs", "Dimensionality reduction: UMAP, t‑SNE, PHATE", [cr("manifolds-rs"), py("manifolds-rs")]),
      row("edge-rs", "edgeR, limma-voom and NEBULA", [cr("edge-rs"), py("edge-rs")]),
      row("bonsai-rs", "Trees from high-dimensional data", [cr("bonsai-rs"), py("bonsai-rs")]),
      row("cnv-sc-rs", "Copy number inference from single-cell expression", [cr("cnv-sc-rs"), py("cnv-sc-rs")]),
      row("evoc-rs", "Density-based clustering of embeddings", [cr("evoc-rs"), py("evoc-rs")]),
      row("node2vec-rs", "node2vec with a CPU and a Burn training backend", [cr("node2vec-rs"), py("node2vec-rs")]),
      row("milk-rs", "Recursive greedy radius-cover clustering into a tree", [cr("milk-rs"), py("milk-rs")]),
    ],
  },
  {
    title: "R packages",
    rows: [
      row("bixverse", "The main package: single cell, GSEA, bulk DGE, networks", [], docs.r, "GregorLueg"),
      row("bixverse.gpu", "Experimental GPU-accelerated methods via cubecl/wgpu", [], "https://gregorlueg.github.io/bixverse.gpu/", "GregorLueg"),
      row("bixverse.plots", "Plotting helpers", [], "https://gregorlueg.github.io/bixverse.plots/", "GregorLueg"),
      row("manifoldsR", "UMAP, t‑SNE and diffusion maps", [], undefined, "GregorLueg"),
      row("annsearchR", "Approximate nearest neighbour search", [], undefined, "GregorLueg"),
      row("genewalkR", "node2vec and graph-based methods", [], undefined, "GregorLueg"),
    ],
  },
  {
    title: "Pure Rust crates",
    rows: [
      row("sanity-sc-rs", "Clean room port of Sanity", [cr("sanity-sc-rs")], rs("sanity-sc-rs")),
      row("splatter-sc", "A streaming port of Splatter’s Splat simulator", [cr("splatter-sc")], rs("splatter-sc")),
      row("cubecl-utils-rs", "Utilities for cubecl kernel development", [cr("cubecl-utils-rs")], rs("cubecl-utils-rs")),
    ],
  },
  {
    title: "Agent skills",
    rows: [row("skills", "Mirrors the agent skills that ship with the packages", [], "https://github.com/bixverse/skills")],
  },
];

// The full pipeline: src/data/pipeline.py, cut at its "# %%" lines, with what each step printed for 10x PBMC 10k v3
// (bixverse 0.6.1, 2026-12-23). Rerun the script and update these lines together.
export const steps: Record<string, string> = {
  "Load": "11,643 cells and 17,527 genes pass the default filters.",
  "Quality control": "1,061 cells removed.",
  "Doublets": "875 doublets removed by scDblFinder.",
  "Features, PCA and neighbours": "2,000 genes, 30 components.",
  "Clusters and UMAP": "20 clusters.",
  "Marker genes": "Every cluster against the rest, into markers.csv.",
  "Cell types": "8 cell types, scored with ScType.",
  "Save": "9,707 annotated cells in pbmc10k.h5ad, ready for Scanpy.",
};

// ann-search-rs docs/benchmarks_single_cell.md at this commit. Rows in the source's order; null is the source's "n/a".
export const benchCommit = "caea2d266ee8a7ea34b9348d29c11d1fae269909";
export const benchUrl = `https://github.com/bixverse/ann-search-rs/blob/${benchCommit}/docs/benchmarks_single_cell.md`;
export const bench: [string, string, number, number | null, number | null, number | null][] = [
  ["ivf", "ann_search_mlx", 5200, 3.0, 4.6, 4.6],
  ["ivf", "ann_search_gpu", 4540, 5.6, 9.3, 9.3],
  ["ivf_zoom_sq8", "ann_search", 1295, 6.5, 7.9, null],
  ["nndescent_graph", "ann_search_gpu", 13990, 7.0, 7.0, 16.3],
  ["nndescent_graph", "ann_search_mlx", 10232, 7.2, 7.2, 13.0],
  ["nndescent", "ann_search_gpu", 13996, 8.2, 8.2, 18.5],
  ["ivf", "ann_search", 2136, 9.1, 10.9, 10.9],
  ["nndescent", "ann_search_mlx", 10991, 9.3, 9.3, 18.0],
  ["pipnn", "ann_search_gpu", 8310, 12.5, 12.6, 13.5],
  ["pipnn", "ann_search_mlx", 4594, 12.8, 13.3, 14.4],
  ["pipnn", "ann_search", 2772, 13.4, 15.1, 19.4],
  ["nndescent_graph", "ann_search", 4650, 16.0, 16.0, 16.0],
  ["nndescent", "ann_search", 7841, 17.7, 17.7, 17.7],
  ["nndescent", "pynndescent", 7598, 26.2, 26.2, 36.7],
  ["hnsw", "ann_search", 1869, 39.0, 43.7, 69.4],
  ["hnsw_zoom_sq8_i16", "ann_search", 1757, 40.6, 50.3, null],
  ["hnsw_zoom_sq8", "ann_search", 1758, 44.4, 54.6, null],
  ["ivf", "faiss", 3141, 55.6, 75.3, 118.3],
  ["hnsw", "hnswlib", 2275, 56.8, 64.1, 100.6],
  ["exhaustive", "ann_search_mlx", 6501, 1918.8, 1918.8, 1918.8],
  ["hnsw_sq8u", "ann_search", 1618, null, null, null],
  ["ivf_sq8", "ann_search", 1304, null, null, null],
];

// The whole workflow and its steps, from the organisation's single-cell-benchmark: what the published comparisons of
// single cell frameworks report (total time, peak memory, scaling, time per step, agreement with the truth). `hw` puts a
// topic on the CPU or the GPU side of the toggle. Every value is copied from `file` at `sha`, where
// scripts/check-benchmarks.mjs looks for it. A bar is [label, seconds, true if it is not ours or is the baseline, peak GB].
type Bar = [label: string, value: string, other: boolean, peak?: string];
const scb = { repo: "single-cell-benchmark", sha: "7d6b801f33799275d8e21e9a3b42d86dffcf8c93" };
export const benchTopics: {
  id: string; hw: "cpu" | "gpu"; head: string; line: string; notes: string;
  repo: string; sha: string; file: string; groups: { name: string; bars: Bar[] }[];
}[] = [
  {
    id: "end-to-end", hw: "cpu", head: "Whole run",
    line: "Load to UMAP and marker genes. 8 cores, 24 GB, peak memory beside the time.",
    notes: "Docker on a MacBook M1 Max, from h5ad except Seurat BPCells, which reads mtx. Times leave out t-SNE, peaks include it where it finished. bixverse 0.6.1 in Python, Scanpy 1.13.0, scbix 0.3.0, Seurat 6.0.1, CyteArc 1.5.0, brisc 0.3.0, omicverse 2.5.0. One run and one simulation seed, by bixverse’s author. brisc ranks markers by detection rate, without a test. Scanpy dask is faster from a Zarr copy.",
    ...scb, file: "README.md",
    groups: [
      { name: "1M simulated cells", bars: [["bixverse", "39", false, "7.9"], ["brisc", "39", true, "16.2"], ["Scanpy + scbix", "182", false, "23.9"], ["Scanpy", "362", true, "23.9"], ["omicverse, disk", "1,326", true, "8.9"], ["CyteArc", "1,667", true, "12.2"], ["Seurat BPCells", "2,337", true, "10.9"], ["Scanpy dask", "2,703", true, "18.5"]] },
      { name: "987,585 PBMCs, Parse Biosciences", bars: [["brisc", "31", true, "17.8"], ["bixverse", "34", false, "8.2"], ["Scanpy", "316", true, "23.9"], ["omicverse, disk", "1,028", true, "6.9"], ["CyteArc", "1,266", true, "11.1"], ["Seurat BPCells", "3,014", true, "9.6"]] },
    ],
  },
  {
    id: "steps", hw: "cpu", head: "Step by step",
    line: "The steps that take the time, 1M simulated cells.",
    notes: "Each framework runs its own settings. Scanpy + scbix is Scanpy with its kNN, UMAP and DGE swapped for scbix’s. UMAP optimises on one thread in Scanpy, Seurat and CyteArc. Marker genes leave out brisc and omicverse, which run no test.",
    ...scb, file: "docs/results_1m.md",
    groups: [
      { name: "Neighbour graph", bars: [["bixverse", "7.3", false], ["brisc", "14.8", true], ["omicverse, disk", "22.9", true], ["Scanpy + scbix", "34.6", false], ["Scanpy", "74.7", true], ["Seurat BPCells", "93.3", true], ["CyteArc", "372.0", true]] },
      { name: "UMAP", bars: [["bixverse", "5.4", false], ["brisc", "6.8", true], ["Scanpy + scbix", "6.9", false], ["omicverse, disk", "78.5", true], ["Scanpy", "112.7", true], ["Seurat BPCells", "530.7", true], ["CyteArc", "870.2", true]] },
      { name: "Leiden clustering", bars: [["brisc", "1.2", true], ["omicverse, disk", "2.9", true], ["bixverse", "3.3", false], ["CyteArc", "20.4", true], ["Scanpy", "42.0", true], ["Seurat BPCells", "303.0", true]] },
      { name: "Marker genes", bars: [["bixverse", "3.5", false], ["Scanpy + scbix", "4.6", false], ["CyteArc", "21.8", true], ["Scanpy", "35.1", true], ["Seurat BPCells", "611.7", true]] },
      { name: "Harmony", bars: [["brisc", "1.8", true], ["bixverse", "2.2", false], ["Scanpy", "9.6", true], ["Seurat BPCells", "118.2", true], ["CyteArc", "232.8", true], ["omicverse, disk", "1009.8", true]] },
    ],
  },
  {
    id: "gpu-run", hw: "gpu", head: "Whole run",
    line: "bixverse on the GPU against bixverse on the CPU. Loading, Leiden and marker genes stay on the CPU, so the whole run gains little.",
    notes: "MacBook M1 Max, macOS, outside Docker and without a memory cap, so these times and peaks do not compare with the CPU side. 8 CPU threads. Simulated cells, from mtx, without t-SNE. bixverse and bixverse-gpu 0.6.1. wgpu is what the bixverse-gpu wheel runs; MLX is experimental, Apple only and built from source. One run.",
    ...scb, file: "docs/results_1m.md",
    groups: [
      { name: "1M cells", bars: [["CPU", "37", true, "8.8"], ["GPU, wgpu", "34", false, "14.3"], ["GPU, MLX", "32", false, "13.0"]] },
      { name: "500k cells", bars: [["CPU", "19", true, "5.5"], ["GPU, wgpu", "17", false, "6.9"], ["GPU, MLX", "15", false, "7.1"]] },
      { name: "100k cells", bars: [["CPU", "4", true, "1.7"], ["GPU, wgpu", "5", false, "2.6"], ["GPU, MLX", "5", false, "2.9"]] },
    ],
  },
  {
    id: "gpu-steps", hw: "gpu", head: "Step by step",
    line: "The steps that run on the GPU, 1M simulated cells.",
    notes: "Same runs as above. t-SNE is the FFT version; the default Barnes-Hut optimiser runs on the CPU in every row. Fast clustering is Leiden on k-means centroids, with the k-means on the GPU.",
    ...scb, file: "docs/results_1m.md",
    groups: [
      { name: "t-SNE", bars: [["CPU", "104.6", true], ["GPU, wgpu", "25.7", false], ["GPU, MLX", "25.6", false]] },
      { name: "Neighbour graph", bars: [["CPU", "6.9", true], ["GPU, wgpu", "4.4", false], ["GPU, MLX", "4.1", false]] },
      { name: "UMAP", bars: [["CPU", "4.9", true], ["GPU, wgpu", "2.7", false], ["GPU, MLX", "2.6", false]] },
      { name: "Fast clustering", bars: [["CPU", "2.9", true], ["GPU, wgpu", "1.2", false], ["GPU, MLX", "1.3", false]] },
      { name: "Harmony", bars: [["CPU", "1.6", true], ["GPU, wgpu", "1.2", false], ["GPU, MLX", "1.0", false]] },
    ],
  },
  {
    id: "gpu-knn", hw: "gpu", head: "Neighbour search",
    line: "2,857,393 real cells, k = 15, recall 0.95.",
    notes: "Build plus every cell queried, 32 principal components of one plate of Tahoe-100M. Apple M1 Max, 10 threads on the CPU, one run per point. The GPU rows hold more memory than the CPU rows.",
    repo: "ann-search-rs", sha: benchCommit, file: "docs/benchmarks_single_cell.md",
    groups: [
      { name: "ivf", bars: [["CPU", "10.9", true], ["GPU, wgpu", "9.3", false], ["GPU, MLX", "4.6", false]] },
      { name: "nndescent", bars: [["CPU", "17.7", true], ["GPU, wgpu", "8.2", false], ["GPU, MLX", "9.3", false]] },
      { name: "pipnn", bars: [["CPU", "15.1", true], ["GPU, wgpu", "12.6", false], ["GPU, MLX", "13.3", false]] },
    ],
  },
];
// The original tools beside their Rust versions. Same shape as above; `docs` is the method's page: Sanity runs inside bv.trees.bonsai(),
// MILK has its own wheel, milk-rs, the rest are in the bixverse wheel.
export const toolTopics: (Omit<(typeof benchTopics)[number], "hw"> & { docs: [page: string, label: string] })[] = [
  {
    id: "sanity", head: "Sanity",
    line: "Normalisation, beside the reference Sanity binary v2.0.0. Simulated counts, the whole process.",
    notes: "Apple M1 Max, 10 cores, 64 GB. sanity-sc-rs v0.3.0, timed 2026-09-30; the reference timed 2026-09-24 on the same machine. Outputs agree to the precision written. The source treats single timings as good to 10 to 20%. Peak memory at the larger size is 1079 MB against 937 MB.",
    repo: "sanity-sc-rs", sha: "e286053d1ea0e3910279ed5053af76a3fbf23472", file: "docs/BENCHMARKS.md", docs: [docs.python + "vignettes/bonsai/", "Sanity and Bonsai"],
    groups: [
      { name: "20,000 cells, 1,998 genes, 8 threads", bars: [["bixverse", "22.3", false], ["Sanity", "415.1", true]] },
      { name: "2,000 cells, 490 genes, 8 threads", bars: [["bixverse", "0.59", false], ["Sanity", "10.4", true]] },
      { name: "2,000 cells, 490 genes, 1 thread", bars: [["bixverse", "3.28", false], ["Sanity", "74.9", true]] },
    ],
  },
  {
    id: "bonsai", head: "Bonsai",
    line: "Cell trees, beside the published implementation. Exact search against its run on 10 ranks, fast search against its backbone mode.",
    notes: "Ten-core M1 Max, 64 GB, each run alone. bonsai-rs 0.3.0 on ten threads, 2026-10-13; the published runs are from 2026-09-25 and 2026-09-26. Simulated Baron pancreas counts, tree search only. The backbone mode runs in one process. Fast search is the bixverse default.",
    repo: "bonsai-rs", sha: "57431ff7e17ff3e7f582fb0983c9a9b753d6a52e", file: "docs/COMPARISON.md", docs: [docs.python + "vignettes/bonsai/", "Sanity and Bonsai"],
    groups: [
      { name: "10,000 cells, exact search", bars: [["bixverse", "458.7", false], ["Bonsai, 10 ranks", "9,439.3", true]] },
      { name: "10,000 cells, fast search", bars: [["bixverse", "75.1", false], ["Bonsai, backbone", "3,528.7", true]] },
      { name: "5,000 cells, exact search", bars: [["bixverse", "94.3", false], ["Bonsai, 10 ranks", "3,208.6", true]] },
      { name: "5,000 cells, fast search", bars: [["bixverse", "28.0", false], ["Bonsai, backbone", "2,514.0", true]] },
    ],
  },
  {
    id: "milk", head: "MILK",
    line: "Clustering into a tree, beside the Julia reference with the same linkage.",
    notes: "Ten-core M1 Max, 64 GB, Julia 1.12.7, reference v1.1.0, milk-rs 0.1.0, 2026-12-14. Times are for the whole process, file IO and Julia start-up included. The reference runs on one thread. The two trees are close, never identical.",
    repo: "milk-rs", sha: "92a1de9c15bb88093023c53b7a7d7a9e70423795", file: "docs/COMPARISON.md", docs: ["https://bixverse.github.io/milk-rs/", "milk-rs"],
    groups: [
      { name: "50,000 real cells, 32 PCs", bars: [["bixverse, 10 threads", "0.13", false], ["bixverse, 1 thread", "0.22", false], ["MILK in Julia", "34.0", true]] },
      { name: "10,000 simulated points, 50 dimensions", bars: [["bixverse, 10 threads", "0.06", false], ["bixverse, 1 thread", "0.10", false], ["MILK in Julia", "13.2", true]] },
    ],
  },
  {
    id: "palantir", head: "Palantir",
    line: "Pseudotime from the same 50 PCs, beside Palantir 1.4.6. Real CD34+ bone marrow, 8 threads.",
    notes: "AMD Ryzen AI 7 450, bixverse 0.6.1, 2026-12-23. The median of five repeats, from the second of two runs. The pseudotimes agree (Spearman 0.999). In the larger set both find 5 end states; in the smaller one bixverse finds 2 and Palantir 2 or 3. Fate probabilities are not compared.",
    repo: "bixverse.github.io", sha: "main", file: "benchmarks/palantir/README.md", docs: [docs.python + "api/traj/", "bv.traj API"],
    groups: [
      { name: "12,046 cells", bars: [["bixverse", "0.65", false], ["Palantir", "2.70", true]] },
      { name: "5,780 cells", bars: [["bixverse", "0.34", false], ["Palantir", "1.21", true]] },
    ],
  },
  {
    id: "copy-number", head: "Copy number",
    line: "Copy number from expression, beside infercnvpy 0.6.1. Simulated, 10k genes, 10 threads.",
    notes: "Apple Silicon laptop. The two do different work: bixverse also runs an HMM and calls segments and per-cell probabilities, which infercnvpy does not. infercnvpy got the true normal cells as reference and an untimed warm-up. Its infercnv step alone takes 7.17 s at 50k; the rest is PCA to score.",
    repo: "cnv-sc-rs", sha: "9ed7fc1f8e8f11a79a23002b0d1a46b014550ffa", file: "docs/PERFORMANCE.md", docs: [docs.python + "api/cnv/", "Copy number"],
    groups: [
      { name: "50k cells", bars: [["bixverse", "18.43", false, "3.34"], ["infercnvpy", "172.0", true, "6.28"]] },
      { name: "20k cells", bars: [["bixverse", "7.55", false, "1.45"], ["infercnvpy", "48.1", true, "3.15"]] },
      { name: "10k cells", bars: [["bixverse", "3.83", false, "0.73"], ["infercnvpy", "24.4", true, "1.95"]] },
    ],
  },
  {
    id: "nebula", head: "NEBULA",
    line: "Differential expression, beside R nebula 1.5.8. 100 genes, 20000 cells, one thread each.",
    notes: "From the edge-rs changelog, v0.2.1, which gives no machine or date. On ten threads the four runs take 0.11 to 0.71 s.",
    repo: "edge-rs", sha: "4a902efb7544c4e3b88b94dfd898b05f04ad6851", file: "CHANGELOG.md", docs: [docs.python + "vignettes/differential_expression/", "Differential expression"],
    groups: [
      { name: "NEBULA-LN, continuous covariate", bars: [["bixverse", "0.78", false], ["R nebula", "1.94", true]] },
      { name: "NEBULA-LN, categorical covariate", bars: [["bixverse", "0.74", false], ["R nebula", "1.92", true]] },
      { name: "NEBULA-HL, continuous covariate", bars: [["bixverse", "5.4", false], ["R nebula", "6.7", true]] },
      { name: "NEBULA-HL, categorical covariate", bars: [["bixverse", "1.8", false], ["R nebula", "6.9", true]] },
    ],
  },
];
// README.md of the same commit, "Speed and memory": [label, the source's row, seconds at 100k, 500k and 1M, peak GB at 1M]
export const benchSizes = [
  ["bixverse", "bixverse-py", "5", "19", "39", "7.9"],
  ["brisc", "brisc", "4", "18", "39", "16.2"],
  ["Scanpy + scbix", "Scanpy + scbix", "41", "97", "182", "23.9"],
  ["Scanpy", "Scanpy", "105", "214", "362", "23.9"],
  ["omicverse, disk", "omicverse disk", "108", "643", "1,326", "8.9"],
  ["CyteArc", "CyteArc", "162", "729", "1,667", "12.2"],
  ["Seurat BPCells", "Seurat BPCells (mtx)", "218", "1,146", "2,337", "10.9"],
  ["Scanpy dask", "Scanpy dask", "390", "1,449", "2,703", "18.5"],
  ["scrapper", "scrapper", "80", "428", "OOM", "-"],
  ["Seurat", "Seurat std", "109", "OOM", "OOM", "-"],
];
// docs/results_1m.md, the 1M quality table: [side, label, the source's row, ARI, Harmony purity, UMAP purity, marker R-precision on shared genes]
export const benchScores = [
  ["cpu", "bixverse", "bixverse-py", "0.867", "0.969", "0.973", "0.974"],
  ["cpu", "brisc", "brisc", "0.870", "0.974", "0.977", "0.987"],
  ["cpu", "Scanpy + scbix", "Scanpy + scbix", "0.964", "0.956", "0.965", "0.974"],
  ["cpu", "Scanpy", "Scanpy", "0.963", "0.956", "0.965", "0.975"],
  ["cpu", "omicverse, disk", "omicverse disk", "0.688", "0.947", "0.955", "0.974"],
  ["cpu", "CyteArc", "CyteArc", "0.968", "0.958", "0.965", "0.879"],
  ["cpu", "Seurat BPCells", "Seurat BPCells", "0.764", "0.968", "0.971", "0.912"],
  ["cpu", "Scanpy dask", "Scanpy dask", "0.964", "0.955", "0.944", "0.975"],
  ["gpu", "CPU", "bixverse-py", "0.867", "0.969", "0.973", "0.974"],
  ["gpu", "GPU, wgpu", "bixverse-py wgpu (native)", "0.878", "0.969", "0.973", "0.974"],
  ["gpu", "GPU, MLX", "bixverse-py MLX (native)", "0.868", "0.969", "0.973", "0.974"],
];
// the organisation's other benchmark write-ups, linked and not repeated: [what, where, link]
export const benchDocs = [
  ["Neighbour search against other libraries", "ann-search-rs", "https://github.com/bixverse/ann-search-rs/blob/main/docs/benchmarks_comparison.md"],
  ["Neighbour search from R", "annsearchR", "https://bixverse.github.io/annsearchR/articles/benchmarks.html"],
  ["UMAP and t-SNE, wgpu against MLX", "manifolds-rs", "https://github.com/bixverse/manifolds-rs/blob/main/docs/benchmarks_mlx.md"],
  ["Parse 10M PBMC, in progress", "single-cell-benchmark", "https://github.com/bixverse/single-cell-benchmark/blob/main/docs/results_10m.md"],
];
type Src = { repo: string; sha: string; file: string };
export const benchSource = (t: Src) => `https://github.com/bixverse/${t.repo}/blob/${t.sha}/${t.file}`;
export const benchSourceLabel = (t: Src) => `${t.repo}, ${t.file}${t.sha === "main" ? "" : ` at commit ${t.sha.slice(0, 7)}`}`;

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
export const hl = (s: string) =>
  esc(s).replace(/("[^"]*")|\b(import|as|use)\b|\b(\d+(?:\.\d+)?)\b/g, (m, str, kw) =>
    `<span class="tok-${str ? "s" : kw ? "k" : "n"}">${m}</span>`,
  );

// The methods catalogue, harmonised from the organisation's docs and checked against them.
// Item: [name, what it does, where (R, Py, Rs), Rust crate].
// R = the bixverse R package and the organisation's R wrappers (annsearchR, manifoldsR, genewalkR, bixverse.gpu).
// Py = the bixverse wheel and the organisation's separate wheels. Rs = the crate named in the row.
// A named external method is described as the docs describe it. Infrastructure (stores, file formats) is not counted.
const pyApi = (slug: string) => `https://bixverse.github.io/bixverse-rs/api/${slug}/`;
const rRef = "https://gregorlueg.github.io/bixverse/reference/index.html";
const repo = (r: string) => `https://github.com/bixverse/${r}`;
type Item = [name: string, what: string, where: string, crate: string, sub?: string];
// Topics follow the order of a single cell analysis, then bulk, networks and statistics. One topic is one idea:
// neighbour search is not clustering, a linear factor model is not a 2D embedding, enrichment is not scoring.
// The fifth field names a sub-group inside a topic, taken from the project's own docs where they group things.
export const catalogue: { id: string; topic: string; doc: string; docLabel: string; head: string[]; items: Item[] }[] = [
  { id: "qc", topic: "Quality control and ambient RNA", doc: pyApi("qc"), docLabel: "bv.qc API", head: ["CellSweep", "Cell QC"], items: [
    ["Cell QC", "Gene set proportions, MAD outlier calls and fixed thresholds.", "R Py Rs", "bixverse-sc"],
    ["Empty droplet calls", "Calls empty droplets from library sizes, by cutoff, expected cells or the knee.", "Py Rs", "bixverse-sc"],
    ["CellSweep", "Ambient RNA removal, after the CellSweep method.", "R Py Rs", "bixverse-sc"],
  ] },
  { id: "doublets", topic: "Doublet detection", doc: pyApi("doublets"), docLabel: "bv.doublets API", head: ["scDblFinder", "Scrublet"], items: [
    ["scDblFinder", "A Rust implementation of the scDblFinder method, with a lightGBM classifier in place of xgboost.", "R Py Rs", "bixverse-sc"],
    ["Scrublet", "Scores each cell by the simulated doublets among its neighbours, with an Otsu threshold. GPU path available.", "R Py Rs", "bixverse-sc"],
    ["Boosted doublet detection", "Repeated clustering of real and simulated cells, with a vote per cell.", "R Py Rs", "bixverse-sc"],
    ["cxds", "Co-expression doublet score: a feature of scDblFinder, with its scores returned separately.", "Py Rs", "bixverse-sc"],
  ] },
  { id: "pp", topic: "Normalisation and feature selection", doc: pyApi("pp"), docLabel: "bv.pp API", head: ["scTransform v2", "Sanity"], items: [
    ["scTransform v2", "Per-sample fits, covariate regression and corrected counts.", "R Py Rs", "bixverse-sc", "Normalisation"],
    ["Analytic Pearson residuals", "Residuals computed in closed form.", "R Py Rs", "bixverse-sc", "Normalisation"],
    ["Sanity", "Bayesian normalisation with error bars, on CPU or GPU. It feeds Bonsai.", "Py Rs", "sanity-sc-rs", "Normalisation"],
    ["DSB and CLR", "Normalisation for antibody counts.", "R Py Rs", "bixverse-sc", "Normalisation"],
    ["Highly variable genes", "vst, mean-variance bins, scran-style and residual variance, with a batch-aware mode.", "R Py Rs", "bixverse-sc", "Feature selection"],
  ] },
  { id: "smooth", topic: "Imputation and smoothing", doc: pyApi("pp"), docLabel: "bv.pp API", head: ["MAGIC"], items: [
    ["MAGIC", "Diffusion smoothing of a gene subset, for visualisation and trends.", "R Py Rs", "bixverse-sc"],
    ["kNN score smoothing", "Smooths any per-cell score over the neighbour graph.", "Py Rs", "bixverse-sc"],
  ] },
  { id: "factor", topic: "Matrix factorisation", doc: pyApi("nmf"), docLabel: "bv.nmf API", head: ["PCA", "NMF"], items: [
    ["PCA", "On highly variable genes or on Pearson and scTransform residuals, with a sparse GPU path.", "R Py Rs", "bixverse-sc"],
    ["Probabilistic and Bayesian PCA", "PCA that tolerates missing values.", "R Rs", "bixverse-core"],
    ["Contrastive PCA", "Finds variation enriched in one data set against a background.", "R", ""],
    ["NMF", "HALS on dense or sparse data, with stabilised and consensus runs and a k sweep.", "R Py Rs", "bixverse-methods"],
    ["ICA", "fastICA with a stabilised variant.", "R Rs", "bixverse-methods"],
    ["LDA", "Topic models by variational Bayes.", "R Rs", "bixverse-methods"],
    ["Sparse multiple CCA", "Shared structure across several data sets.", "Rs", "bixverse-methods"],
    ["DGRDL", "Dual graph regularised dictionary learning.", "R Rs", "bixverse-methods"],
  ] },
  { id: "embed", topic: "Nonlinear embeddings", doc: pyApi("embed"), docLabel: "bv.embed API", head: ["UMAP", "t-SNE", "PHATE"], items: [
    ["UMAP", "Several optimisers, ibUMAP among them. GPU optimisers run in f32; MLX is experimental.", "R Py Rs", "manifolds-rs"],
    ["densMAP", "UMAP that keeps local density.", "R Py Rs", "manifolds-rs"],
    ["Parametric UMAP", "UMAP with a trained network. Crate feature, and experimental in bixverse.gpu.", "R Rs", "manifolds-rs"],
    ["t-SNE", "Barnes-Hut and FFT-accelerated variants.", "R Py Rs", "manifolds-rs"],
    ["den-SNE", "t-SNE that keeps local density.", "R Py Rs", "manifolds-rs"],
    ["PHATE", "Diffusion-based embedding for continuous structure.", "R Py Rs", "manifolds-rs"],
    ["PaCMAP", "Pair-based embedding that balances local and global structure.", "R Py Rs", "manifolds-rs"],
    ["LocalMAP", "PaCMAP variant that sharpens local structure.", "R Py Rs", "manifolds-rs"],
    ["DREAMS", "Embedding.", "R Py Rs", "manifolds-rs"],
    ["NCVis", "Noise-contrastive embedding.", "R Py Rs", "manifolds-rs"],
    ["ForceAtlas2", "Force-directed layout of the neighbour graph.", "R Py Rs", "manifolds-rs"],
    ["Diffusion maps", "Multiscale diffusion space, also used by the trajectory methods.", "R Py Rs", "manifolds-rs"],
  ] },
  // Sub-groups as annsearchR lists its indices (exact, trees, partitions, graphs), then the quantised, binary and GPU families of the crate.
  { id: "neighbours", topic: "Nearest neighbour search", doc: repo("ann-search-rs"), docLabel: "ann-search-rs repository", head: ["HNSW", "NN-Descent", "PiPNN"], items: [
    ["Exhaustive kNN", "Exact search through matrix multiplication. The baseline.", "R Py Rs", "ann-search-rs", "Exact"],
    ["KmKnn", "Exact search over a k-means partition.", "R Py Rs", "ann-search-rs", "Exact"],
    ["Annoy", "Random projection trees.", "R Py Rs", "ann-search-rs", "Trees"],
    ["kd forest", "A forest of k-d trees.", "R Py Rs", "ann-search-rs", "Trees"],
    ["BallTree", "Ball tree index.", "R Py Rs", "ann-search-rs", "Trees"],
    ["IVF", "Inverted file index, with cells trained by e-means by default.", "R Py Rs", "ann-search-rs", "Partitions"],
    ["SOAR", "Clustered index in the IVF family.", "R Py Rs", "ann-search-rs", "Partitions"],
    ["LSH", "Locality-sensitive hashing.", "R Py Rs", "ann-search-rs", "Partitions"],
    ["HNSW", "Hierarchical navigable small world graph.", "R Py Rs", "ann-search-rs", "Graphs"],
    ["NN-Descent", "Graph index. It can also return the neighbour graph alone, with no index kept.", "R Py Rs", "ann-search-rs", "Graphs"],
    ["PiPNN", "Graph built with no beam search: one matrix product per overlapping leaf, then pruning.", "R Py Rs", "ann-search-rs", "Graphs"],
    ["Vamana", "Graph index.", "R Py Rs", "ann-search-rs", "Graphs"],
    ["NSG", "Navigating spread-out graph, which can be built from a GPU neighbour graph.", "R Py Rs", "ann-search-rs", "Graphs"],
    ["RNN-Descent", "Graph index.", "R Py Rs", "ann-search-rs", "Graphs"],
    ["SQ8 and BF16", "8-bit scalar quantisation for exhaustive, IVF and HNSW, and 16-bit float storage. Cargo feature quantised.", "Py Rs", "ann-search-rs", "Quantised"],
    ["ZoomSQ8", "SQ8 for low-dimensional embeddings such as PCA, on IVF and HNSW. Experimental.", "Py Rs", "ann-search-rs", "Quantised"],
    ["PQ and OPQ", "Product quantisation, plain and optimised, with SOAR variants.", "Py Rs", "ann-search-rs", "Quantised"],
    ["SAQ", "Segment-wise bit allocation after a PCA rotation.", "Rs", "ann-search-rs", "Quantised"],
    ["Quantised graph", "A graph index that spends its bits on locality.", "Py Rs", "ann-search-rs", "Quantised"],
    ["RaBitQ", "Binary quantisation for exhaustive, IVF and HNSW. The wheel binds the HNSW variant.", "Py Rs", "ann-search-rs", "Binary"],
    ["Bitwise hashing", "Binary codes by SimHash, PCA hashing or sign.", "Rs", "ann-search-rs", "Binary"],
    ["TurboQuant", "Binary index.", "Rs", "ann-search-rs", "Binary"],
    ["GPU exhaustive and IVF", "Both on wgpu, in f32. MLX is experimental, Apple Silicon only.", "Py Rs", "ann-search-rs", "GPU"],
    ["CAGRA-style graph", "NN-Descent on the device, pruned to a CAGRA graph and beam-searched. Experimental on MLX and in bixverse.gpu.", "R Py Rs", "ann-search-rs", "GPU"],
    ["GPU neighbour graph", "NN-Descent on the device, data in and graph out, with a clustered variant for larger sets.", "Py Rs", "ann-search-rs", "GPU"],
  ] },
  { id: "cluster", topic: "Clustering and community detection", doc: pyApi("graph"), docLabel: "bv.graph API", head: ["Leiden and Louvain", "EVoC", "MILK"], items: [
    ["Leiden and Louvain", "Community detection on the neighbour graph, one engine for both.", "R Py Rs", "bixverse-methods", "Communities on a graph"],
    ["WalkTrap", "Random-walk communities; SuperCell uses it in R and Python.", "Rs", "bixverse-methods", "Communities on a graph"],
    ["Fast clustering", "k-means coarsening, then graph clustering on the centroids, for very large data.", "R Py Rs", "bixverse-sc", "Communities on a graph"],
    ["Spectral clustering", "Clustering from the graph Laplacian.", "Rs", "bixverse-methods", "Communities on a graph"],
    ["k-means", "Lloyd, e-means and mini-batch variants.", "R Rs", "bixverse-core", "Vectors"],
    ["Hierarchical clustering", "Ward, complete, average and weighted linkage.", "Rs", "bixverse-core", "Vectors"],
    ["EVoC", "Density-based clustering of embedding vectors, returning the most stable granularities.", "R Py Rs", "evoc-rs", "Vectors"],
    ["MILK", "Recursive radius-cover clustering into a tree: one pass gives every resolution.", "Py Rs", "milk-rs", "Vectors"],
  ] },
  { id: "integrate", topic: "Integration", doc: pyApi("integrate"), docLabel: "bv.integrate API", head: ["Harmony v2", "fastMNN", "scVI"], items: [
    ["Harmony v2", "Built for large data. GPU and MLX take one batch covariate; MLX is experimental.", "R Py Rs", "bixverse-sc", "Batch correction"],
    ["Harmony v1", "The original algorithm, kept to reproduce earlier results.", "R Py Rs", "bixverse-sc", "Batch correction"],
    ["fastMNN", "Mutual nearest neighbour correction.", "R Py Rs", "bixverse-sc", "Batch correction"],
    ["BBKNN", "Batch-balanced neighbour graph.", "R Py Rs", "bixverse-sc", "Batch correction"],
    ["Seurat CCA and rPCA anchors", "Anchor-based integration after Seurat v3.", "R Py Rs", "bixverse-sc", "Batch correction"],
    ["scVI", "A compact scVI that trains straight from the store, on torch, MLX or JAX.", "Py", "", "Batch correction"],
    ["rLSI", "Reciprocal LSI integration for ATAC.", "R Py Rs", "bixverse-atac", "Batch correction"],
    ["WNN", "Weighted nearest neighbours that fuse two modalities.", "R Py Rs", "bixverse-sc", "Across modalities"],
    ["Integration metrics", "kBET, iLISI and cLISI, silhouette, PC regression and graph connectivity.", "R Py Rs", "bixverse-sc", "Metrics"],
  ] },
  { id: "annotate", topic: "Annotation", doc: pyApi("annotate"), docLabel: "bv.annotate API", head: ["Symphony", "ScType"], items: [
    ["ScType", "Marker-based cell type scoring.", "R Py Rs", "bixverse-sc"],
    ["Symphony", "Builds a reference and maps query cells onto it.", "R Py Rs", "bixverse-sc"],
    ["Seurat label transfer", "Transfers labels through anchors.", "R Py Rs", "bixverse-sc"],
  ] },
  { id: "de", topic: "Differential expression", doc: pyApi("de"), docLabel: "bv.de API", head: ["NEBULA", "edgeR quasi-likelihood", "limma-voom"], items: [
    ["Marker detection", "Wilcoxon with AUROC, and logistic regression.", "R Py Rs", "bixverse-sc", "Single cell"],
    ["Specific markers", "Markers summarised across pairwise comparisons, scran style.", "Py Rs", "bixverse-sc", "Single cell"],
    ["NEBULA", "Negative binomial mixed model, LN and HL. The GPU path helps forced NEBULA-HL.", "R Py Rs", "edge-rs", "Single cell"],
    ["Pseudobulk edgeR", "Quasi-likelihood tests on pseudobulk counts.", "R Py Rs", "bixverse-sc", "Single cell"],
    ["MiloDE", "Differential expression within neighbourhoods.", "Py Rs", "bixverse-sc", "Single cell"],
    ["edgeR quasi-likelihood", "The full chain for bulk data, with TREAT thresholds in Rust.", "R Py Rs", "edge-rs", "Bulk"],
    ["edgeR exact test and LRT", "The classic edgeR tests.", "Py Rs", "edge-rs", "Bulk"],
    ["TMM and filterByExpr", "edgeR normalisation and expression filtering.", "Py Rs", "edge-rs", "Bulk"],
    ["limma-voom", "Linear models with precision weights and empirical Bayes moderation.", "R Py Rs", "edge-rs", "Bulk"],
    ["limma-trend", "The trend recipe for log counts.", "Py Rs", "edge-rs", "Bulk"],
    ["diffSplice", "Differential exon usage.", "Py Rs", "edge-rs", "Bulk"],
  ] },
  { id: "da", topic: "Differential abundance", doc: pyApi("de"), docLabel: "bv.de API", head: ["miloR", "MELD"], items: [
    ["miloR", "Differential abundance on neighbourhoods, with neighbourhood groups.", "R Py Rs", "bixverse-sc"],
    ["MELD", "Sample-associated density over the cell graph.", "R Py Rs", "bixverse-sc"],
    ["Proportion testing", "edgeR’s quasi-binomial test for cell type proportions.", "Py Rs", "bixverse-sc"],
  ] },
  { id: "enrichment", topic: "Gene set enrichment", doc: rRef, docLabel: "R reference", head: ["GSEA", "GSVA and ssGSEA"], items: [
    ["GSEA", "fgsea simple and multi-level, plus the traditional test.", "R Rs", "bixverse-methods"],
    ["blitzGSEA", "GSEA with a gamma-approximated null.", "R Rs", "bixverse-methods"],
    ["GSVA and ssGSEA", "Per-sample gene set scores.", "R Rs", "bixverse-methods"],
    ["singscore and mitch", "Rank-based scoring and multi-contrast enrichment.", "R Rs", "bixverse-methods"],
    ["Over-representation", "Hypergeometric tests.", "R Rs", "bixverse-methods"],
    ["GO elimination", "Enrichment that respects the ontology graph, by hypergeometric test or fgsea.", "R Rs", "bixverse-methods"],
  ] },
  { id: "scores", topic: "Signature scores", doc: pyApi("pathways"), docLabel: "bv.pathways API", head: ["AUCell", "UCell"], items: [
    ["AUCell", "Rank-based set scores per cell, signed sets included.", "R Py Rs", "bixverse-sc"],
    ["UCell", "Mann-Whitney set scores on within-cell ranks.", "Py Rs", "bixverse-sc"],
    ["Module scores", "Scores against matched control genes.", "R Py Rs", "bixverse-sc"],
    ["VISION", "Signature scores with local autocorrelation.", "R Py Rs", "bixverse-sc"],
    ["ULM and MLM", "Activity scores as in decoupler.", "R Py Rs", "bixverse-methods"],
  ] },
  { id: "regulons", topic: "Regulons", doc: pyApi("pathways"), docLabel: "bv.pathways API", head: ["SCENIC", "cisTarget"], items: [
    ["SCENIC", "Regulatory network inference, cisTarget pruning and regulon binarisation. ExtraTrees and RandomForest also on the GPU.", "R Py Rs", "bixverse-sc"],
    ["cisTarget", "Motif enrichment for gene sets.", "R Py Rs", "bixverse-methods"],
  ] },
  { id: "modules", topic: "Co-expression modules", doc: pyApi("pathways"), docLabel: "bv.pathways API", head: ["Hotspot", "CoReMo"], items: [
    ["Hotspot", "Finds gene modules from autocorrelation on the cell graph.", "R Py Rs", "bixverse-sc"],
    ["CoReMo", "Co-expression modules for bulk data.", "R Rs", "bixverse-methods"],
    ["Differential correlation", "Modules from correlation changes between conditions.", "R Rs", "bixverse-methods"],
    ["Topological overlap", "TOM for co-expression networks.", "R Rs", "bixverse-methods"],
  ] },
  { id: "metacells", topic: "Meta cells", doc: pyApi("metacells"), docLabel: "bv.metacells API", head: ["SEACells", "MetaCells2", "SuperCell"], items: [
    ["SEACells", "Kernel archetypal analysis with fused kernels and bounded memory. GPU for the Frank-Wolfe solves; partial, experimental MLX.", "R Py Rs", "bixverse-sc"],
    ["MetaCells2", "A port of the metacells divide-and-conquer algorithm, working on raw counts.", "R Py Rs", "bixverse-sc"],
    ["SuperCell", "WalkTrap on the neighbour graph at a chosen graining factor.", "R Py Rs", "bixverse-sc"],
    ["hdWGCNA-style meta cells", "Bootstrapped neighbour aggregates for co-expression work.", "R Py Rs", "bixverse-sc"],
    ["Quality metrics", "Purity, density, compactness and separation.", "R Py Rs", "bixverse-sc"],
  ] },
  { id: "traj", topic: "Trajectories and trees", doc: pyApi("traj"), docLabel: "bv.traj API", head: ["Palantir", "PAGA", "Bonsai"], items: [
    ["Palantir", "Pseudotime and fate probabilities from a diffusion space.", "R Py Rs", "bixverse-sc", "Trajectories"],
    ["PAGA", "Graph abstraction between clusters.", "R Py Rs", "bixverse-sc", "Trajectories"],
    ["Gene trends", "Smoothed expression along each branch.", "R Py Rs", "bixverse-sc", "Trajectories"],
    ["scSLIDE", "Sample-level embeddings and trajectories.", "Py Rs", "bixverse-sc", "Trajectories"],
    ["Bonsai", "Cell trees built from Sanity posteriors.", "R Py Rs", "bonsai-rs", "Trees"],
  ] },
  { id: "lr", topic: "Cell communication", doc: pyApi("lr"), docLabel: "bv.lr API", head: ["CellPhoneDB", "DIALOGUE"], items: [
    ["CellPhoneDB", "Permutation statistics for ligand-receptor pairs.", "R Py Rs", "bixverse-sc"],
    ["NicheNet-style ligand activity", "Ligand-target influence and ligand activity.", "R Py Rs", "bixverse-sc"],
    ["Interaction prioritisation", "Ranks interactions across the evidence.", "R Py Rs", "bixverse-sc"],
    ["DIALOGUE", "Multicellular programmes shared across cell types.", "R Py Rs", "bixverse-sc"],
  ] },
  { id: "atac", topic: "Chromatin accessibility", doc: pyApi("atac"), docLabel: "bv.atac API", head: ["MACS3 peak calling", "AMULET"], items: [
    ["Fragment ingest and QC", "Peak or tile counting, TSS enrichment and nucleosome signal.", "R Py Rs", "bixverse-atac"],
    ["AMULET", "Multiplet detection from fragment overlaps.", "R Py Rs", "bixverse-atac"],
    ["MACS3 peak calling", "A port of MACS3 callpeak in no-model mode without control, matching MACS3 3.1.0 on peak coordinates and summits.", "R Py Rs", "bixverse-atac"],
    ["TF-IDF and LSI", "Normalisation and reduction for accessibility data, with projection of new cells.", "R Py Rs", "bixverse-atac"],
    ["Gene activity", "Gene scores and peak to gene links.", "R Py Rs", "bixverse-atac"],
    ["Differential accessibility", "Peak-level testing.", "R Py Rs", "bixverse-atac"],
  ] },
  { id: "cnv", topic: "Copy number", doc: pyApi("cnv"), docLabel: "bv.cnv API", head: ["Expression CNV"], items: [
    ["Expression CNV", "Copy number from expression, along numbat’s expression path.", "Py Rs", "cnv-sc-rs"],
  ] },
  { id: "networks", topic: "Networks and ontologies", doc: rRef, docLabel: "R reference", head: ["Personalised PageRank", "Similarity network fusion"], items: [
    ["Personalised PageRank", "Network diffusion, with tied and constrained variants.", "R Rs", "bixverse-methods", "Networks"],
    ["Similarity network fusion", "Fuses sample networks from several data types.", "R Rs", "bixverse-methods", "Networks"],
    ["Reciprocal best hits", "Matches modules or genes across data sets.", "R Rs", "bixverse-methods", "Networks"],
    ["Label propagation", "Spreads labels over a kNN graph.", "R Rs", "bixverse-methods", "Networks"],
    ["Shortest paths and spanning forests", "Dijkstra and Kruskal.", "Rs", "bixverse-methods", "Networks"],
    ["Semantic similarity", "Wang, Resnik and Lin measures between ontology terms.", "R Rs", "bixverse-methods", "Ontologies"],
  ] },
  { id: "graph-embed", topic: "Graph embeddings", doc: repo("node2vec-rs"), docLabel: "node2vec-rs repository", head: ["node2vec", "GeneWalk"], items: [
    ["node2vec", "Graph embeddings with a CPU and a Burn backend.", "R Py Rs", "node2vec-rs"],
    ["metapath2vec", "Embeddings for typed graphs, with metapath2vec++.", "R Rs", "node2vec-rs"],
    ["GeneWalk", "Gene function in context from network embeddings, with embedding drift between conditions.", "R", ""],
  ] },
  { id: "stats", topic: "Statistics and simulation", doc: "https://docs.rs/bixverse-rs", docLabel: "docs.rs", head: ["Linear mixed models", "E-distance"], items: [
    ["Correlation and covariance", "Pairwise, dense or sparse.", "Rs", "bixverse-core", "Statistics"],
    ["Mutual information", "With entropy estimates.", "Rs", "bixverse-core", "Statistics"],
    ["Linear mixed models", "REML with Satterthwaite degrees of freedom.", "Rs", "bixverse-core", "Statistics"],
    ["E-distance", "Perturbation distances with a permutation test.", "Rs", "bixverse-core", "Statistics"],
    ["LOESS and Gaussian processes", "Smoothing, with landmark GP regression.", "Rs", "bixverse-core", "Statistics"],
    ["PLS regression", "Using the fast kernel algorithm, as R’s pls::kernelpls.fit does.", "Rs", "bixverse-core", "Statistics"],
    ["Effect sizes", "Hedges’ g, with ANOVA and MANOVA.", "R Rs", "bixverse-core", "Statistics"],
    ["Splat simulation", "A streaming port of Splatter’s Splat simulator for single cell counts.", "Rs", "splatter-sc", "Simulation"],
    ["Synthetic bulk data", "Bulk RNA-seq counts with planted co-expression modules.", "Rs", "bixverse-core", "Simulation"],
  ] },
];
// topic ids from earlier versions of the page, kept so old links still open the right group
export const oldIds: Record<string, string> = { graph: "neighbours", pathways: "enrichment", nmf: "factor" };
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const all = catalogue.flatMap((g) => g.items);
const has = (k: string) => all.filter((i) => i[2].split(" ").includes(k)).length;
// every count the site prints comes from here
export const counts = { all: all.length, R: has("R"), Py: has("Py"), Rs: has("Rs"), topics: catalogue.length };
// a self-check: topic and method anchors must be unique, and every headline name must exist in its topic
{
  const ids = [...catalogue.map((g) => g.id), ...all.map((i) => slug(i[0]))];
  for (const g of catalogue) for (const h of g.head) if (!g.items.some((i) => i[0] === h)) throw new Error("headline name not in topic: " + h);
  if (new Set(ids).size !== ids.length) throw new Error("duplicate method anchor: " + ids.filter((x, n) => ids.indexOf(x) !== n));
}
