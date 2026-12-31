/**
 * Every benchmark figure for the whole workflow, its steps and the neighbour
 * search.
 *
 * Figures are copied from the `source` at its commit, where
 * scripts/check-benchmarks.ts looks for them. They stay strings where the site
 * prints them as the source does, so 7.0 does not turn into 7.
 */

///////////
// Types //
///////////

/** Which side of the CPU/GPU toggle something is on. */
export type Hardware = "cpu" | "gpu";

/** A file in one of the organisation's repositories, pinned to a commit. */
export interface Source {
  repo: string;
  /** Commit, or "main" for a file in this repository. */
  sha: string;
  file: string;
}

/** One bar: a tool and how long it took. */
export interface Bar {
  label: string;
  /** Seconds, as the source prints them. */
  seconds: string;
  /** False for other people's tools and for the baseline. */
  highlighted: boolean;
  /** Peak memory in GB, where it is shown. */
  peakGb?: string;
}

/** Bars that share a scale. */
export interface BarGroup {
  name: string;
  bars: readonly Bar[];
}

/** A benchmark with its own section on a page. */
export interface Topic {
  /** Also the section's anchor. */
  id: string;
  title: string;
  summary: string;
  /** Setup and caveats. */
  notes: string;
  source: Source;
  /** A second file, for the 9.7M cell figures. */
  extraSource?: Source;
  groups: readonly BarGroup[];
}

/** A topic on one side of the CPU/GPU toggle. */
export interface WorkflowTopic extends Topic {
  hardware: Hardware;
}

/** Recall targets of the neighbour search, as the source writes them. */
export const RECALL_TARGETS = ["0.90", "0.95", "0.99"] as const;
export type RecallTarget = (typeof RECALL_TARGETS)[number];

/** One method of one library in the neighbour search benchmark. */
export interface KnnResult {
  /** Index type, as the source table names it. */
  method: string;
  library: string;
  peakMib: number;
  /** Seconds to each recall target; null is the source's "n/a". */
  seconds: Readonly<Record<RecallTarget, number | null>>;
}

/** Whole run times of one framework by number of cells. */
export interface SizeResult {
  label: string;
  /** The row's name in the source table. */
  sourceRow: string;
  /** Seconds, or "OOM". */
  seconds100k: string;
  seconds500k: string;
  seconds1m: string;
  /** Peak memory at 1M cells in GB; null where the run did not finish. */
  peakGb: string | null;
}

/** How one framework fared on the 9.7M cells. */
export interface LargeRunResult {
  label: string;
  outcome: string;
  /** Time to the end or to the failure, with its unit. */
  time: string;
  /** Peak memory in GiB; null where the source has none. */
  peakGib: string | null;
}

/** Agreement with the simulated truth at 1M cells, 1 is perfect. */
export interface ScoreResult {
  hardware: Hardware;
  label: string;
  /** The row's name in the source table. */
  sourceRow: string;
  /** Adjusted Rand index of the Leiden clusters. */
  ari: string;
  harmonyPurity: string;
  umapPurity: string;
  /** R-precision on the genes that every tool reported. */
  markerPrecision: string;
}

/** A benchmark write-up elsewhere in the organisation. */
export interface BenchmarkDoc {
  title: string;
  repo: string;
  url: string;
}

/////////////
// Sources //
/////////////

/** ann-search-rs, the neighbour search benchmark. */
export const KNN_SOURCE: Source = {
  repo: "ann-search-rs",
  sha: "caea2d266ee8a7ea34b9348d29c11d1fae269909",
  file: "docs/benchmarks_single_cell.md",
};

/** Commit of single-cell-benchmark that every workflow figure comes from. */
const SINGLE_CELL_COMMIT = "356a8971052b8f206a15a6216e8a37a42c4cba0a";

/**
 * Points at a file of the single-cell-benchmark repository.
 *
 * @param file - Path in the repository.
 * @returns The pinned source.
 */
export function singleCellSource(file: string): Source {
  return { repo: "single-cell-benchmark", sha: SINGLE_CELL_COMMIT, file };
}

//////////////////////
// Neighbour search //
//////////////////////

/** Rows in the source's order. */
export const knnResults: readonly KnnResult[] = [
  {
    method: "ivf",
    library: "ann_search_mlx",
    peakMib: 5200,
    seconds: { "0.90": 3, "0.95": 4.6, "0.99": 4.6 },
  },
  {
    method: "ivf",
    library: "ann_search_gpu",
    peakMib: 4540,
    seconds: { "0.90": 5.6, "0.95": 9.3, "0.99": 9.3 },
  },
  {
    method: "ivf_zoom_sq8",
    library: "ann_search",
    peakMib: 1295,
    seconds: { "0.90": 6.5, "0.95": 7.9, "0.99": null },
  },
  {
    method: "nndescent_graph",
    library: "ann_search_gpu",
    peakMib: 13990,
    seconds: { "0.90": 7, "0.95": 7, "0.99": 16.3 },
  },
  {
    method: "nndescent_graph",
    library: "ann_search_mlx",
    peakMib: 10232,
    seconds: { "0.90": 7.2, "0.95": 7.2, "0.99": 13 },
  },
  {
    method: "nndescent",
    library: "ann_search_gpu",
    peakMib: 13996,
    seconds: { "0.90": 8.2, "0.95": 8.2, "0.99": 18.5 },
  },
  {
    method: "ivf",
    library: "ann_search",
    peakMib: 2136,
    seconds: { "0.90": 9.1, "0.95": 10.9, "0.99": 10.9 },
  },
  {
    method: "nndescent",
    library: "ann_search_mlx",
    peakMib: 10991,
    seconds: { "0.90": 9.3, "0.95": 9.3, "0.99": 18 },
  },
  {
    method: "pipnn",
    library: "ann_search_gpu",
    peakMib: 8310,
    seconds: { "0.90": 12.5, "0.95": 12.6, "0.99": 13.5 },
  },
  {
    method: "pipnn",
    library: "ann_search_mlx",
    peakMib: 4594,
    seconds: { "0.90": 12.8, "0.95": 13.3, "0.99": 14.4 },
  },
  {
    method: "pipnn",
    library: "ann_search",
    peakMib: 2772,
    seconds: { "0.90": 13.4, "0.95": 15.1, "0.99": 19.4 },
  },
  {
    method: "nndescent_graph",
    library: "ann_search",
    peakMib: 4650,
    seconds: { "0.90": 16, "0.95": 16, "0.99": 16 },
  },
  {
    method: "nndescent",
    library: "ann_search",
    peakMib: 7841,
    seconds: { "0.90": 17.7, "0.95": 17.7, "0.99": 17.7 },
  },
  {
    method: "nndescent",
    library: "pynndescent",
    peakMib: 7598,
    seconds: { "0.90": 26.2, "0.95": 26.2, "0.99": 36.7 },
  },
  {
    method: "hnsw",
    library: "ann_search",
    peakMib: 1869,
    seconds: { "0.90": 39, "0.95": 43.7, "0.99": 69.4 },
  },
  {
    method: "hnsw_zoom_sq8_i16",
    library: "ann_search",
    peakMib: 1757,
    seconds: { "0.90": 40.6, "0.95": 50.3, "0.99": null },
  },
  {
    method: "hnsw_zoom_sq8",
    library: "ann_search",
    peakMib: 1758,
    seconds: { "0.90": 44.4, "0.95": 54.6, "0.99": null },
  },
  {
    method: "ivf",
    library: "faiss",
    peakMib: 3141,
    seconds: { "0.90": 55.6, "0.95": 75.3, "0.99": 118.3 },
  },
  {
    method: "hnsw",
    library: "hnswlib",
    peakMib: 2275,
    seconds: { "0.90": 56.8, "0.95": 64.1, "0.99": 100.6 },
  },
  {
    method: "exhaustive",
    library: "ann_search_mlx",
    peakMib: 6501,
    seconds: { "0.90": 1918.8, "0.95": 1918.8, "0.99": 1918.8 },
  },
  {
    method: "hnsw_sq8u",
    library: "ann_search",
    peakMib: 1618,
    seconds: { "0.90": null, "0.95": null, "0.99": null },
  },
  {
    method: "ivf_sq8",
    library: "ann_search",
    peakMib: 1304,
    seconds: { "0.90": null, "0.95": null, "0.99": null },
  },
];

////////////////////////
// Workflow, by topic //
////////////////////////

export const workflowTopics: readonly WorkflowTopic[] = [
  {
    id: "end-to-end",
    hardware: "cpu",
    title: "Whole run",
    summary:
      "Load to UMAP and marker genes. 8 cores, 24 GB, peak memory beside the time. The R and Python packages wrap the same Rust, so they take about as long. At 100k cells the in-memory tools finish too.",
    notes:
      "Docker on a MacBook M1 Max, from h5ad except Seurat BPCells, which reads mtx. From mtx, bixverse in R takes 44 s at 1M. Times leave out t-SNE, peaks include it where it finished. bixverse 0.11.0 in R and 0.7.0 in Python, Scanpy 1.13.0, scbix 0.3.1, scrapper 1.8.0, Seurat 6.0.1, CyteArc 1.5.0, brisc 0.3.0, omicverse 2.5.0. One run and one simulation seed, by bixverse’s author. brisc ranks markers by detection rate, without a test. Scanpy dask is faster from a Zarr copy.",
    source: singleCellSource("README.md"),
    groups: [
      {
        name: "1M simulated cells",
        bars: [
          {
            label: "bixverse (Python)",
            seconds: "39",
            highlighted: true,
            peakGb: "7.9",
          },
          { label: "brisc", seconds: "39", highlighted: false, peakGb: "16.2" },
          {
            label: "bixverse (R)",
            seconds: "41",
            highlighted: true,
            peakGb: "8.2",
          },
          {
            label: "Scanpy + scbix",
            seconds: "167",
            highlighted: true,
            peakGb: "23.9",
          },
          {
            label: "Scanpy",
            seconds: "362",
            highlighted: false,
            peakGb: "23.9",
          },
          {
            label: "omicverse, disk",
            seconds: "1,326",
            highlighted: false,
            peakGb: "8.9",
          },
          {
            label: "CyteArc",
            seconds: "1,667",
            highlighted: false,
            peakGb: "12.2",
          },
          {
            label: "Seurat BPCells",
            seconds: "2,337",
            highlighted: false,
            peakGb: "10.9",
          },
          {
            label: "Scanpy dask",
            seconds: "2,703",
            highlighted: false,
            peakGb: "18.5",
          },
        ],
      },
      {
        name: "100k simulated cells",
        bars: [
          { label: "brisc", seconds: "4", highlighted: false, peakGb: "1.2" },
          {
            label: "bixverse (Python)",
            seconds: "5",
            highlighted: true,
            peakGb: "1.0",
          },
          {
            label: "bixverse (R)",
            seconds: "6",
            highlighted: true,
            peakGb: "1.1",
          },
          {
            label: "Scanpy + scbix",
            seconds: "39",
            highlighted: true,
            peakGb: "2.5",
          },
          {
            label: "scrapper",
            seconds: "80",
            highlighted: false,
            peakGb: "5.7",
          },
          {
            label: "omicverse",
            seconds: "100",
            highlighted: false,
            peakGb: "6.9",
          },
          {
            label: "Scanpy",
            seconds: "105",
            highlighted: false,
            peakGb: "3.2",
          },
          {
            label: "omicverse, disk",
            seconds: "108",
            highlighted: false,
            peakGb: "3.6",
          },
          {
            label: "Seurat",
            seconds: "109",
            highlighted: false,
            peakGb: "8.9",
          },
          {
            label: "CyteArc",
            seconds: "162",
            highlighted: false,
            peakGb: "7.8",
          },
          {
            label: "Seurat BPCells",
            seconds: "218",
            highlighted: false,
            peakGb: "2.4",
          },
          {
            label: "Scanpy dask",
            seconds: "390",
            highlighted: false,
            peakGb: "4.9",
          },
        ],
      },
      {
        name: "987,585 PBMCs, Parse Biosciences",
        bars: [
          { label: "brisc", seconds: "31", highlighted: false, peakGb: "17.8" },
          {
            label: "bixverse (Python)",
            seconds: "34",
            highlighted: true,
            peakGb: "8.1",
          },
          {
            label: "bixverse (R)",
            seconds: "40",
            highlighted: true,
            peakGb: "8.3",
          },
          {
            label: "Scanpy + scbix",
            seconds: "147",
            highlighted: true,
            peakGb: "23.9",
          },
          {
            label: "Scanpy",
            seconds: "316",
            highlighted: false,
            peakGb: "23.9",
          },
          {
            label: "omicverse, disk",
            seconds: "1,028",
            highlighted: false,
            peakGb: "6.9",
          },
          {
            label: "CyteArc",
            seconds: "1,266",
            highlighted: false,
            peakGb: "11.1",
          },
          {
            label: "Seurat BPCells",
            seconds: "3,014",
            highlighted: false,
            peakGb: "9.6",
          },
        ],
      },
    ],
  },
  {
    id: "steps",
    hardware: "cpu",
    title: "Step by step",
    summary: "The steps that take the time, 1M simulated cells.",
    notes:
      "Each framework runs its own settings. Scanpy + scbix is Scanpy with its readers, kNN, UMAP and DGE swapped for scbix’s. UMAP optimises on one thread in Seurat and CyteArc. Marker genes in Seurat BPCells include turning the data gene-major. Marker genes leave out brisc and omicverse, which run no test.",
    source: singleCellSource("docs/results_1m.md"),
    groups: [
      {
        name: "Neighbour graph",
        bars: [
          { label: "bixverse (R)", seconds: "7.5", highlighted: true },
          { label: "bixverse (Python)", seconds: "7.7", highlighted: true },
          { label: "brisc", seconds: "14.8", highlighted: false },
          { label: "omicverse, disk", seconds: "22.9", highlighted: false },
          { label: "Scanpy + scbix", seconds: "34.6", highlighted: true },
          { label: "Scanpy", seconds: "74.7", highlighted: false },
          { label: "Seurat BPCells", seconds: "93.3", highlighted: false },
          { label: "CyteArc", seconds: "372.0", highlighted: false },
        ],
      },
      {
        name: "UMAP",
        bars: [
          { label: "bixverse (Python)", seconds: "5.6", highlighted: true },
          { label: "bixverse (R)", seconds: "5.8", highlighted: true },
          { label: "brisc", seconds: "6.8", highlighted: false },
          { label: "Scanpy + scbix", seconds: "6.7", highlighted: true },
          { label: "omicverse, disk", seconds: "78.5", highlighted: false },
          { label: "Scanpy", seconds: "112.7", highlighted: false },
          { label: "Seurat BPCells", seconds: "530.7", highlighted: false },
          { label: "CyteArc", seconds: "870.2", highlighted: false },
        ],
      },
      {
        name: "Leiden clustering",
        bars: [
          { label: "brisc", seconds: "1.2", highlighted: false },
          { label: "omicverse, disk", seconds: "2.9", highlighted: false },
          { label: "bixverse (Python)", seconds: "2.9", highlighted: true },
          { label: "bixverse (R)", seconds: "3.4", highlighted: true },
          { label: "CyteArc", seconds: "20.4", highlighted: false },
          { label: "Scanpy", seconds: "42.0", highlighted: false },
          { label: "Seurat BPCells", seconds: "303.0", highlighted: false },
        ],
      },
      {
        name: "Marker genes",
        bars: [
          { label: "bixverse (Python)", seconds: "3.6", highlighted: true },
          { label: "bixverse (R)", seconds: "4.0", highlighted: true },
          { label: "Scanpy + scbix", seconds: "4.6", highlighted: true },
          { label: "CyteArc", seconds: "21.8", highlighted: false },
          { label: "Scanpy", seconds: "35.1", highlighted: false },
          { label: "Seurat BPCells", seconds: "611.7", highlighted: false },
        ],
      },
      {
        name: "Harmony",
        bars: [
          { label: "brisc", seconds: "1.8", highlighted: false },
          { label: "bixverse (Python)", seconds: "2.2", highlighted: true },
          { label: "bixverse (R)", seconds: "2.3", highlighted: true },
          { label: "Scanpy", seconds: "9.6", highlighted: false },
          { label: "Seurat BPCells", seconds: "118.2", highlighted: false },
          { label: "CyteArc", seconds: "232.8", highlighted: false },
          { label: "omicverse, disk", seconds: "1009.8", highlighted: false },
        ],
      },
    ],
  },
  {
    id: "gpu-run",
    hardware: "gpu",
    title: "Whole run",
    summary:
      "bixverse on the GPU against bixverse on the CPU. Loading, Leiden and marker genes stay on the CPU, so the whole run gains little.",
    notes:
      "MacBook M1 Max, macOS, outside Docker and without a memory cap, so these times and peaks do not compare with the CPU side. 8 CPU threads. Without t-SNE. Up to 1M: simulated cells, from mtx. 9.7M: Parse Biosciences PBMCs, from h5ad, with a peak footprint of 30.4 GiB on the CPU, 49.0 GiB on wgpu and 42.2 GiB on MLX. bixverse and bixverse-gpu 0.7.0, both for Python. wgpu is what the bixverse-gpu wheel runs; MLX is experimental, Apple only and built from source. One run.",
    source: singleCellSource("docs/results_1m.md"),
    extraSource: singleCellSource("docs/results_10m.md"),
    groups: [
      {
        name: "9.7M cells",
        bars: [
          { label: "CPU", seconds: "520", highlighted: false },
          { label: "GPU, wgpu", seconds: "493", highlighted: true },
          { label: "GPU, MLX", seconds: "448", highlighted: true },
        ],
      },
      {
        name: "1M cells",
        bars: [
          { label: "CPU", seconds: "38", highlighted: false, peakGb: "8.8" },
          {
            label: "GPU, wgpu",
            seconds: "32",
            highlighted: true,
            peakGb: "12.6",
          },
          {
            label: "GPU, MLX",
            seconds: "31",
            highlighted: true,
            peakGb: "14.3",
          },
        ],
      },
      {
        name: "500k cells",
        bars: [
          { label: "CPU", seconds: "19", highlighted: false, peakGb: "5.5" },
          {
            label: "GPU, wgpu",
            seconds: "16",
            highlighted: true,
            peakGb: "7.5",
          },
          {
            label: "GPU, MLX",
            seconds: "15",
            highlighted: true,
            peakGb: "7.5",
          },
        ],
      },
      {
        name: "100k cells",
        bars: [
          { label: "CPU", seconds: "4", highlighted: false, peakGb: "1.7" },
          {
            label: "GPU, wgpu",
            seconds: "5",
            highlighted: true,
            peakGb: "2.5",
          },
          { label: "GPU, MLX", seconds: "5", highlighted: true, peakGb: "2.7" },
        ],
      },
    ],
  },
  {
    id: "gpu-steps",
    hardware: "gpu",
    title: "Step by step",
    summary:
      "The steps that run on the GPU, 1M simulated cells. t-SNE is the FFT version.",
    notes:
      "Same runs as above. The default Barnes-Hut t-SNE optimiser runs on the CPU in every row. Fast clustering is Leiden on k-means centroids, with the k-means on the GPU.",
    source: singleCellSource("docs/results_1m.md"),
    groups: [
      {
        name: "t-SNE",
        bars: [
          { label: "CPU", seconds: "107.5", highlighted: false },
          { label: "GPU, wgpu", seconds: "24.2", highlighted: true },
          { label: "GPU, MLX", seconds: "24.4", highlighted: true },
        ],
      },
      {
        name: "Neighbour graph",
        bars: [
          { label: "CPU", seconds: "7.0", highlighted: false },
          { label: "GPU, wgpu", seconds: "4.3", highlighted: true },
          { label: "GPU, MLX", seconds: "4.2", highlighted: true },
        ],
      },
      {
        name: "UMAP",
        bars: [
          { label: "CPU", seconds: "5.1", highlighted: false },
          { label: "GPU, wgpu", seconds: "2.9", highlighted: true },
          { label: "GPU, MLX", seconds: "2.7", highlighted: true },
        ],
      },
      {
        name: "Fast clustering",
        bars: [
          { label: "CPU", seconds: "3.0", highlighted: false },
          { label: "GPU, wgpu", seconds: "1.3", highlighted: true },
          { label: "GPU, MLX", seconds: "1.4", highlighted: true },
        ],
      },
      {
        name: "Harmony",
        bars: [
          { label: "CPU", seconds: "1.6", highlighted: false },
          { label: "GPU, wgpu", seconds: "1.2", highlighted: true },
          { label: "GPU, MLX", seconds: "1.0", highlighted: true },
        ],
      },
    ],
  },
  {
    id: "gpu-knn",
    hardware: "gpu",
    title: "Neighbour search",
    summary: "2,857,393 real cells, k = 15, recall 0.95.",
    notes:
      "Build plus every cell queried, 32 principal components of one plate of Tahoe-100M. Apple M1 Max, 10 threads on the CPU, one run per point. The GPU rows hold more memory than the CPU rows.",
    source: KNN_SOURCE,
    groups: [
      {
        name: "ivf",
        bars: [
          { label: "CPU", seconds: "10.9", highlighted: false },
          { label: "GPU, wgpu", seconds: "9.3", highlighted: true },
          { label: "GPU, MLX", seconds: "4.6", highlighted: true },
        ],
      },
      {
        name: "nndescent",
        bars: [
          { label: "CPU", seconds: "17.7", highlighted: false },
          { label: "GPU, wgpu", seconds: "8.2", highlighted: true },
          { label: "GPU, MLX", seconds: "9.3", highlighted: true },
        ],
      },
      {
        name: "pipnn",
        bars: [
          { label: "CPU", seconds: "15.1", highlighted: false },
          { label: "GPU, wgpu", seconds: "12.6", highlighted: true },
          { label: "GPU, MLX", seconds: "13.3", highlighted: true },
        ],
      },
    ],
  },
];

//////////////////////
// Workflow, tables //
//////////////////////

/** README.md, "Speed and memory". */
export const sizeResults: readonly SizeResult[] = [
  {
    label: "bixverse (Python)",
    sourceRow: "bixverse-py",
    seconds100k: "5",
    seconds500k: "19",
    seconds1m: "39",
    peakGb: "7.9",
  },
  {
    label: "bixverse (R)",
    sourceRow: "bixverse (R)",
    seconds100k: "6",
    seconds500k: "21",
    seconds1m: "41",
    peakGb: "8.2",
  },
  {
    label: "brisc",
    sourceRow: "brisc",
    seconds100k: "4",
    seconds500k: "18",
    seconds1m: "39",
    peakGb: "16.2",
  },
  {
    label: "Scanpy + scbix",
    sourceRow: "Scanpy + scbix",
    seconds100k: "39",
    seconds500k: "90",
    seconds1m: "167",
    peakGb: "23.9",
  },
  {
    label: "Scanpy",
    sourceRow: "Scanpy",
    seconds100k: "105",
    seconds500k: "214",
    seconds1m: "362",
    peakGb: "23.9",
  },
  {
    label: "omicverse, disk",
    sourceRow: "omicverse disk",
    seconds100k: "108",
    seconds500k: "643",
    seconds1m: "1,326",
    peakGb: "8.9",
  },
  {
    label: "CyteArc",
    sourceRow: "CyteArc",
    seconds100k: "162",
    seconds500k: "729",
    seconds1m: "1,667",
    peakGb: "12.2",
  },
  {
    label: "Seurat BPCells",
    sourceRow: "Seurat BPCells (mtx)",
    seconds100k: "218",
    seconds500k: "1,146",
    seconds1m: "2,337",
    peakGb: "10.9",
  },
  {
    label: "Scanpy dask",
    sourceRow: "Scanpy dask",
    seconds100k: "390",
    seconds500k: "1,449",
    seconds1m: "2,703",
    peakGb: "18.5",
  },
  {
    label: "scrapper",
    sourceRow: "scrapper",
    seconds100k: "80",
    seconds500k: "428",
    seconds1m: "OOM",
    peakGb: null,
  },
  {
    label: "Seurat",
    sourceRow: "Seurat std",
    seconds100k: "109",
    seconds500k: "OOM",
    seconds1m: "OOM",
    peakGb: null,
  },
];

export const LARGE_RUN_NOTES =
  "Docker on a MacBook M1 Max, no GPU, one run each, each tool on its own defaults. Harmony on the donors, Leiden, marker genes for five cytokines against PBS, UMAP. CyteArc and Seurat BPCells get 4 h per step, the others 60 min. Scanpy dask reads a Zarr copy, and the conversion is not timed. The R package has no run at this size yet. Only bixverse was run at 24 GiB, a cap on the container on a 64 GB machine. Against Parse’s cell types the ARI is level (bixverse 0.36 to 0.39, CyteArc 0.38) and CyteArc’s clusters are purer (0.86 against 0.74 to 0.79).";

/** README.md, "Parse 10M PBMC", in the source's order. */
export const largeRunResults: readonly LargeRunResult[] = [
  {
    label: "bixverse (Python)",
    outcome: "finished",
    time: "14 min",
    peakGib: "22.1",
  },
  {
    label: "bixverse (Python), 24 GiB cap",
    outcome: "finished",
    time: "13 min",
    peakGib: "21.9",
  },
  { label: "CyteArc", outcome: "finished", time: "6.5 h", peakGib: "20.3" },
  {
    label: "Scanpy dask",
    outcome: "OOM in Leiden",
    time: "after 28 min",
    peakGib: "45.9",
  },
  {
    label: "Seurat BPCells",
    outcome: "OOM in Leiden",
    time: "after 3.5 h",
    peakGib: "45.9",
  },
  {
    label: "brisc",
    outcome: "crashed at load",
    time: "after 4 min",
    peakGib: null,
  },
];

/** docs/results_1m.md, the 1M quality table. */
export const scoreResults: readonly ScoreResult[] = [
  {
    hardware: "cpu",
    label: "bixverse (Python)",
    sourceRow: "bixverse-py",
    ari: "0.793",
    harmonyPurity: "0.969",
    umapPurity: "0.974",
    markerPrecision: "0.975",
  },
  {
    hardware: "cpu",
    label: "bixverse (R)",
    sourceRow: "bixverse (R)",
    ari: "0.868",
    harmonyPurity: "0.969",
    umapPurity: "0.974",
    markerPrecision: "0.975",
  },
  {
    hardware: "cpu",
    label: "brisc",
    sourceRow: "brisc",
    ari: "0.870",
    harmonyPurity: "0.974",
    umapPurity: "0.977",
    markerPrecision: "0.987",
  },
  {
    hardware: "cpu",
    label: "Scanpy + scbix",
    sourceRow: "Scanpy + scbix",
    ari: "0.963",
    harmonyPurity: "0.956",
    umapPurity: "0.965",
    markerPrecision: "0.975",
  },
  {
    hardware: "cpu",
    label: "Scanpy",
    sourceRow: "Scanpy",
    ari: "0.963",
    harmonyPurity: "0.956",
    umapPurity: "0.965",
    markerPrecision: "0.975",
  },
  {
    hardware: "cpu",
    label: "omicverse, disk",
    sourceRow: "omicverse disk",
    ari: "0.688",
    harmonyPurity: "0.947",
    umapPurity: "0.955",
    markerPrecision: "0.976",
  },
  {
    hardware: "cpu",
    label: "CyteArc",
    sourceRow: "CyteArc",
    ari: "0.968",
    harmonyPurity: "0.958",
    umapPurity: "0.965",
    markerPrecision: "0.879",
  },
  {
    hardware: "cpu",
    label: "Seurat BPCells",
    sourceRow: "Seurat BPCells",
    ari: "0.764",
    harmonyPurity: "0.968",
    umapPurity: "0.971",
    markerPrecision: "0.912",
  },
  {
    hardware: "cpu",
    label: "Scanpy dask",
    sourceRow: "Scanpy dask",
    ari: "0.964",
    harmonyPurity: "0.955",
    umapPurity: "0.944",
    markerPrecision: "0.975",
  },
  {
    hardware: "gpu",
    label: "CPU",
    sourceRow: "bixverse-py",
    ari: "0.793",
    harmonyPurity: "0.969",
    umapPurity: "0.974",
    markerPrecision: "0.975",
  },
  {
    hardware: "gpu",
    label: "GPU, wgpu",
    sourceRow: "bixverse-py wgpu (native)",
    ari: "0.807",
    harmonyPurity: "0.969",
    umapPurity: "0.973",
    markerPrecision: "0.975",
  },
  {
    hardware: "gpu",
    label: "GPU, MLX",
    sourceRow: "bixverse-py MLX (native)",
    ari: "0.788",
    harmonyPurity: "0.969",
    umapPurity: "0.973",
    markerPrecision: "0.975",
  },
];

/** Write-ups that are linked and not repeated. */
export const benchmarkDocs: readonly BenchmarkDoc[] = [
  {
    title: "Neighbour search against other libraries",
    repo: "ann-search-rs",
    url: "https://github.com/bixverse/ann-search-rs/blob/main/docs/benchmarks_comparison.md",
  },
  {
    title: "Neighbour search from R",
    repo: "annsearchR",
    url: "https://bixverse.github.io/annsearchR/articles/benchmarks.html",
  },
  {
    title: "UMAP and t-SNE, wgpu against MLX",
    repo: "manifolds-rs",
    url: "https://github.com/bixverse/manifolds-rs/blob/main/docs/benchmarks_mlx.md",
  },
  {
    title: "Parse 10M PBMC, per step, memory and scores",
    repo: "single-cell-benchmark",
    url: "https://github.com/bixverse/single-cell-benchmark/blob/main/docs/results_10m.md",
  },
];
