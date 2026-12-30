/**
 * What the projects cover, for the landing page.
 *
 * Methods and languages were read from each repository's README and exports on
 * 2026-12-29. Most of the bulk, enrichment and network methods are in R and
 * Rust only, so each area names its languages.
 */

/** A field the projects cover. */
export interface Area {
  title: string;
  summary: string;
  /** Languages it can be used from. */
  languages: string;
  /** Names of the projects in `ecosystem` that hold it. */
  projects: readonly string[];
}

export const areas: readonly Area[] = [
  {
    title: "Single cell",
    summary:
      "Raw counts to annotated clusters, straight from disk. QC, integration, trajectories, copy number, ATAC and multimodal.",
    languages: "R, Python, Rust",
    projects: ["bixverse", "bixverse-rs", "scbix"],
  },
  {
    title: "Vector search",
    summary:
      "HNSW, NN-Descent, IVF, quantised and binary indices, on the CPU or the GPU. For cells, or any other vectors.",
    languages: "R, Python, Rust",
    projects: ["ann-search-rs", "annsearchR"],
  },
  {
    title: "Embeddings and clustering",
    summary:
      "UMAP, t‑SNE, PHATE, PaCMAP and diffusion maps. EVoC and MILK cluster at several resolutions at once.",
    languages: "R, Python, Rust",
    projects: ["manifolds-rs", "manifoldsR", "evoc-rs", "milk-rs"],
  },
  {
    title: "Differential expression",
    summary:
      "edgeR and limma-voom for bulk and pseudobulk, NEBULA for single cells with several donors.",
    languages: "R, Python, Rust",
    projects: ["edge-rs", "bixverse"],
  },
  {
    title: "Enrichment and ontologies",
    summary:
      "GSEA, GSVA, ssGSEA and over-representation tests that know the GO tree. Semantic similarity between ontology terms.",
    languages: "R, Rust",
    projects: ["bixverse", "bixverse-rs"],
  },
  {
    title: "Networks and modules",
    summary:
      "Network diffusion, PageRank and community detection, co-expression modules, ICA and NMF, node2vec on knowledge graphs.",
    languages: "R, Rust, node2vec in Python too",
    projects: ["bixverse", "genewalkR", "node2vec-rs"],
  },
];
