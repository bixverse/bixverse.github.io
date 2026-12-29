/** Install commands and the six call script. */

/** An install command under the name its tab shows. */
export interface InstallCommand {
  label: string;
  command: string;
}

/** One command per language, and one for the agent skills. */
export const installs = {
  python: { label: "Python", command: "uv pip install bixverse" },
  r: {
    label: "R",
    command:
      'pak::repo_add("https://gregorlueg.r-universe.dev"); pak::pak("bixverse")',
  },
  rust: {
    label: "Rust",
    command: "cargo add bixverse-rs --features single-cell",
  },
  skills: { label: "Agent skills", command: "npx skills add bixverse/skills" },
} as const satisfies Record<string, InstallCommand>;

/** A line of the example script. */
export interface ScriptLine {
  code: string;
  /** What the call does; only calls have one. */
  note?: string;
}

/**
 * The six calls. Each note is the first line of that function's docstring in
 * bixverse 0.6.0, unchanged.
 */
export const scriptLines: readonly ScriptLine[] = [
  { code: "import bixverse as bv" },
  { code: "import bixverse.embed" },
  { code: "" },
  { code: 'h5 = "pbmc_10k_v3_filtered_feature_bc_matrix.h5"' },
  {
    code: 'sc = bv.io.load_tenx_h5("pbmc10k", h5)',
    note: "Load a 10x CellRanger h5 file.",
  },
  {
    code: "bv.pp.find_hvg(sc, hvg_no=2000)",
    note: "Select highly variable genes over the kept cells.",
  },
  {
    code: "bv.pp.calculate_pca(sc, no_pcs=30)",
    note: "PCA over the kept cells and the HVGs.",
  },
  {
    code: "bv.graph.find_neighbours(sc)",
    note: "The kNN and the neighbour graph over an embedding.",
  },
  {
    code: 'bv.graph.find_clusters(sc, res=1.0, name="leiden_clusters")',
    note: "Leiden or Louvain on the neighbour graph.",
  },
  { code: "bv.embed.umap(sc)", note: "UMAP." },
];

/** What the script needs installed. */
export const SCRIPT_INSTALL = 'uv pip install "bixverse[embed]"';
