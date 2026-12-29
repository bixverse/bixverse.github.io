/**
 * Every project of the organisation and the "Start here" picks.
 *
 * Names and grouping come from the organisation profile README, the summaries
 * from each repository's own README.
 */

import { installs } from "./install.ts";
import { docs } from "./links.ts";

/** A link with its text. */
export interface Link {
  label: string;
  url: string;
}

/** A project as the documentation cards show it. */
export interface Project {
  name: string;
  summary: string;
  repoUrl: string;
  /** The project's own documentation; every address was live on 2026-12-23. */
  docsUrl: string;
  /** Package registries that carry it. */
  registries: readonly Link[];
}

/** Projects under one heading. */
export interface ProjectGroup {
  title: string;
  projects: readonly Project[];
}

/** A "Start here" card: a question and the project that answers it. */
export interface StartPick {
  question: string;
  /** Name of a project in `ecosystem`. */
  project: string;
  answer: string;
  command: string;
}

/** What differs from a project that lives and is documented under bixverse. */
interface ProjectOptions {
  registries?: readonly Link[];
  docsUrl?: string;
  /** GitHub account that owns the repository. */
  owner?: string;
}

/**
 * Builds a project entry, filling in the organisation's usual addresses.
 *
 * @param name - Repository name.
 * @param summary - One line on what it does.
 * @param options - Registries, and whatever is not under bixverse.
 * @returns The project.
 */
function createProject(
  name: string,
  summary: string,
  options: ProjectOptions = {},
): Project {
  const {
    registries = [],
    docsUrl = `https://bixverse.github.io/${name}/`,
    owner = "bixverse",
  } = options;
  const repoUrl = `https://github.com/${owner}/${name}`;
  return { name, summary, repoUrl, docsUrl, registries };
}

/**
 * Links a crate on crates.io.
 *
 * @param name - Crate name.
 * @returns The link.
 */
function cratesIo(name: string): Link {
  return { label: "crates.io", url: `https://crates.io/crates/${name}` };
}

/**
 * Links a package on PyPI.
 *
 * @param name - Package name.
 * @returns The link.
 */
function pypi(name: string): Link {
  return { label: "PyPI", url: `https://pypi.org/project/${name}` };
}

/**
 * Addresses a crate's documentation on docs.rs.
 *
 * @param name - Crate name.
 * @returns The URL.
 */
function docsRs(name: string): string {
  return `https://docs.rs/${name}`;
}

export const ecosystem: readonly ProjectGroup[] = [
  {
    title: "Rust and Python",
    projects: [
      createProject(
        "bixverse-rs",
        "Statistics, enrichment, graphs and a single-cell suite",
        {
          registries: [
            cratesIo("bixverse-rs"),
            pypi("bixverse"),
            {
              label: "PyPI, GPU wheel",
              url: "https://pypi.org/project/bixverse-gpu",
            },
          ],
        },
      ),
      createProject("scbix", "Single-cell methods for AnnData, scanpy style", {
        registries: [pypi("scbix")],
      }),
      createProject("ann-search-rs", "Approximate nearest neighbour search", {
        registries: [cratesIo("ann-search-rs"), pypi("ann-search")],
      }),
      createProject(
        "manifolds-rs",
        "Dimensionality reduction: UMAP, t‑SNE, PHATE",
        { registries: [cratesIo("manifolds-rs"), pypi("manifolds-rs")] },
      ),
      createProject("edge-rs", "edgeR, limma-voom and NEBULA", {
        registries: [cratesIo("edge-rs"), pypi("edge-rs")],
      }),
      createProject("bonsai-rs", "Trees from high-dimensional data", {
        registries: [cratesIo("bonsai-rs"), pypi("bonsai-rs")],
      }),
      createProject(
        "cnv-sc-rs",
        "Copy number inference from single-cell expression",
        { registries: [cratesIo("cnv-sc-rs"), pypi("cnv-sc-rs")] },
      ),
      createProject("evoc-rs", "Density-based clustering of embeddings", {
        registries: [cratesIo("evoc-rs"), pypi("evoc-rs")],
      }),
      createProject(
        "node2vec-rs",
        "node2vec with a CPU and a Burn training backend",
        { registries: [cratesIo("node2vec-rs"), pypi("node2vec-rs")] },
      ),
      createProject(
        "milk-rs",
        "Recursive greedy radius-cover clustering into a tree",
        { registries: [cratesIo("milk-rs"), pypi("milk-rs")] },
      ),
    ],
  },
  {
    title: "R packages",
    projects: [
      createProject(
        "bixverse",
        "The main package: single cell, GSEA, bulk DGE, networks",
        { docsUrl: docs.r, owner: "GregorLueg" },
      ),
      createProject(
        "bixverse.gpu",
        "Experimental GPU-accelerated methods via cubecl/wgpu",
        {
          docsUrl: "https://gregorlueg.github.io/bixverse.gpu/",
          owner: "GregorLueg",
        },
      ),
      createProject("bixverse.plots", "Plotting helpers", {
        docsUrl: "https://gregorlueg.github.io/bixverse.plots/",
        owner: "GregorLueg",
      }),
      createProject("manifoldsR", "UMAP, t‑SNE and diffusion maps", {
        owner: "GregorLueg",
      }),
      createProject("annsearchR", "Approximate nearest neighbour search", {
        owner: "GregorLueg",
      }),
      createProject("genewalkR", "node2vec and graph-based methods", {
        owner: "GregorLueg",
      }),
    ],
  },
  {
    title: "Pure Rust crates",
    projects: [
      createProject("sanity-sc-rs", "Clean room port of Sanity", {
        registries: [cratesIo("sanity-sc-rs")],
        docsUrl: docsRs("sanity-sc-rs"),
      }),
      createProject(
        "splatter-sc",
        "A streaming port of Splatter’s Splat simulator",
        {
          registries: [cratesIo("splatter-sc")],
          docsUrl: docsRs("splatter-sc"),
        },
      ),
      createProject(
        "cubecl-utils-rs",
        "Utilities for cubecl kernel development",
        {
          registries: [cratesIo("cubecl-utils-rs")],
          docsUrl: docsRs("cubecl-utils-rs"),
        },
      ),
    ],
  },
  {
    title: "Agent skills",
    projects: [
      createProject(
        "skills",
        "Mirrors the agent skills that ship with the packages",
        { docsUrl: "https://github.com/bixverse/skills" },
      ),
    ],
  },
];

/** The "Start here" cards on /packages/, single cell first. */
export const startPicks: readonly StartPick[] = [
  {
    question: "Rust methods on AnnData?",
    project: "scbix",
    answer: "scbix: single-cell methods, scanpy style.",
    command: 'uv pip install "scbix[all]"',
  },
  {
    question: "Out of core, on the GPU?",
    project: "bixverse-rs",
    answer:
      "bixverse with the bixverse-gpu wheel: GPU steps for the out-of-core engine.",
    command: 'uv pip install "bixverse[gpu]"',
  },
  {
    question: "Just a fast UMAP?",
    project: "manifolds-rs",
    answer: "manifolds-rs: UMAP, t‑SNE and PHATE.",
    command: "uv pip install manifolds-rs",
  },
  {
    question: "Working in R?",
    project: "bixverse",
    answer: "bixverse: single cell, GSEA, bulk DGE and networks.",
    command: installs.r.command,
  },
  {
    question: "Nearest neighbours?",
    project: "ann-search-rs",
    answer: "ann-search-rs: approximate search.",
    command: "uv pip install ann-search",
  },
  {
    question: "Differential expression?",
    project: "edge-rs",
    answer: "edge-rs: edgeR, limma-voom and NEBULA.",
    command: "uv pip install edge-rs",
  },
];
