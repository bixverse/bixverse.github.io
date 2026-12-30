/** The bixverse-rs workspace: its crates and how the diagram places them. */

/** A crate of the workspace. */
export interface Crate {
  /** What it holds. */
  summary: string;
  /** Names of the crates it depends on directly. */
  buildsOn: readonly string[];
}

/** The "Crates" table of the bixverse-rs README, version 0.16.1. */
export const crates: Readonly<Record<string, Crate>> = {
  "bixverse-atac": { summary: "Single-cell ATAC", buildsOn: ["bixverse-sc"] },
  "bixverse-mlx": {
    summary: "Experimental MLX backend, Apple Silicon only",
    buildsOn: ["bixverse-sc"],
  },
  "bixverse-sc-gpu": {
    summary: "GPU single-cell methods",
    buildsOn: ["bixverse-sc", "bixverse-gpu"],
  },
  "bixverse-sc-export": {
    summary: "A store to h5ad or AnnData Zarr",
    buildsOn: ["bixverse-sc-data"],
  },
  "bixverse-sc": {
    summary: "The rest of the single-cell suite",
    buildsOn: ["bixverse-methods", "bixverse-sc-data"],
  },
  "bixverse-gpu": {
    summary: "GPU linear algebra and bulk methods via cubecl",
    buildsOn: ["bixverse-methods"],
  },
  "bixverse-sc-data": {
    summary: "The single-cell data layer",
    buildsOn: ["bixverse-sparse"],
  },
  "bixverse-methods": {
    summary: "Enrichment, graph, methods, ontology",
    buildsOn: ["bixverse-core"],
  },
  "bixverse-core": {
    summary: "Linear algebra, statistics, SIMD, k-means, Gaussian processes",
    buildsOn: ["bixverse-sparse"],
  },
  "bixverse-sparse": {
    summary: "The compressed sparse structures and their byte serialisation",
    buildsOn: [],
  },
};

/**
 * Rows of the diagram from the top, three columns each. An empty string is an
 * empty cell, "|" carries a line through.
 */
export const crateRows: readonly (readonly string[])[] = [
  ["bixverse-atac", "bixverse-mlx", "bixverse-sc-gpu"],
  ["bixverse-sc-export", "bixverse-sc", "bixverse-gpu"],
  ["bixverse-sc-data", "", "bixverse-methods"],
  ["|", "", "bixverse-core"],
  ["", "bixverse-sparse", ""],
];
