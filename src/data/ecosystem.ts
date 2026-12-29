/**
 * Every project of the organisation and the "Start here" picks.
 *
 * Grouped by what the projects do. The summaries were written from each
 * repository's README, and the registries checked, on 2026-12-29.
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
  /** Languages it can be used from. */
  languages?: string;
  repoUrl: string;
  /** The project's own documentation; every address was live on 2026-12-29. */
  docsUrl: string;
  /** Package registries that carry it. */
  registries: readonly Link[];
}

/** Projects under one heading. */
export interface ProjectGroup {
  title: string;
  summary: string;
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
 * @param languages - Languages it can be used from.
 * @param summary - What it does, in a sentence or two.
 * @param options - Registries, and whatever is not under bixverse.
 * @returns The project.
 */
function createProject(
  name: string,
  languages: string,
  summary: string,
  options: ProjectOptions = {},
): Project {
  const {
    registries = [],
    docsUrl = `https://bixverse.github.io/${name}/`,
    owner = "bixverse",
  } = options;
  const repoUrl = `https://github.com/${owner}/${name}`;
  return { name, summary, languages, repoUrl, docsUrl, registries };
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
 * Links a package on CRAN.
 *
 * @param name - Package name.
 * @returns The link.
 */
function cran(name: string): Link {
  return { label: "CRAN", url: `https://cran.r-project.org/package=${name}` };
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
    title: "The main packages",
    summary:
      "Single cell in every one of them. Bulk, enrichment and networks too in R and Rust.",
    projects: [
      createProject(
        "bixverse",
        "R",
        "The widest of them: single cell, bulk differential expression, co-expression modules, enrichment, ontologies and networks.",
        { docsUrl: docs.r, owner: "GregorLueg" },
      ),
      createProject(
        "bixverse-rs",
        "Python, Rust",
        "The engine under all of it. In Python it is the bixverse wheel, with the single-cell suite running from disk.",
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
      createProject(
        "scbix",
        "Python",
        "Single-cell methods for AnnData, in memory and scanpy style. Doublets, metacells, Milo, NEBULA, UMAP and fast readers.",
        { registries: [pypi("scbix")] },
      ),
      createProject(
        "bixverse.gpu",
        "R",
        "GPU versions of methods in bixverse and manifoldsR. Runs on Metal, Vulkan or DX12, no CUDA.",
        {
          docsUrl: "https://gregorlueg.github.io/bixverse.gpu/",
          owner: "GregorLueg",
        },
      ),
      createProject(
        "bixverse.plots",
        "R",
        "The ggplot2 plots for bixverse: embeddings, markers, volcanoes, GSEA and enrichment maps.",
        {
          docsUrl: "https://gregorlueg.github.io/bixverse.plots/",
          owner: "GregorLueg",
        },
      ),
    ],
  },
  {
    title: "Vector search and embeddings",
    summary: "For cells, or for any other vectors you have.",
    projects: [
      createProject(
        "ann-search-rs",
        "Python, Rust",
        "Nearest neighbour search, exact and approximate: HNSW, NN-Descent, IVF, Vamana, quantised and binary indices. CPU and GPU.",
        { registries: [cratesIo("ann-search-rs"), pypi("ann-search")] },
      ),
      createProject(
        "annsearchR",
        "R",
        "CPU indices from ann-search-rs. Build one once, keep it in memory and query it as often as you like.",
        { registries: [cran("annsearchR")] },
      ),
      createProject(
        "manifolds-rs",
        "Python, Rust",
        "UMAP, t‑SNE, PHATE, PaCMAP, diffusion maps, ForceAtlas2 and more. CPU and GPU, on arrays or AnnData.",
        { registries: [cratesIo("manifolds-rs"), pypi("manifolds-rs")] },
      ),
      createProject(
        "manifoldsR",
        "R",
        "UMAP, t‑SNE, PHATE, PaCMAP and more in R, plus k-means and EVoC clustering.",
        { registries: [cran("manifoldsR")] },
      ),
      createProject(
        "evoc-rs",
        "Python, Rust",
        "EVoC clusters embedding vectors by density, at several resolutions. No number of clusters to pick.",
        { registries: [cratesIo("evoc-rs"), pypi("evoc-rs")] },
      ),
      createProject(
        "milk-rs",
        "Python, Rust",
        "MILK clusters cells into a tree, without a kNN graph.",
        { registries: [cratesIo("milk-rs"), pypi("milk-rs")] },
      ),
    ],
  },
  {
    title: "Differential expression and networks",
    summary:
      "Statistics for bulk and single cell, and graphs of genes and pathways.",
    projects: [
      createProject(
        "edge-rs",
        "Python, Rust",
        "edgeR, limma-voom and NEBULA, each tested against its R original. NEBULA also runs on the GPU.",
        { registries: [cratesIo("edge-rs"), pypi("edge-rs")] },
      ),
      createProject(
        "genewalkR",
        "R",
        "GeneWalk, network diffusion, node2vec and metapath2vec. Comes with gene, pathway and interaction data.",
      ),
      createProject(
        "node2vec-rs",
        "Python, Rust",
        "node2vec and metapath2vec, trained on the CPU or through Burn.",
        { registries: [cratesIo("node2vec-rs"), pypi("node2vec-rs")] },
      ),
    ],
  },
  {
    title: "Single-cell specialists",
    summary: "One method each, for when you don’t need the rest.",
    projects: [
      createProject(
        "bonsai-rs",
        "Python, Rust",
        "Bonsai draws cells as a tree in place of a 2D map.",
        { registries: [cratesIo("bonsai-rs"), pypi("bonsai-rs")] },
      ),
      createProject(
        "sanity-sc-rs",
        "Rust",
        "Sanity estimates expression from UMI counts, with an error bar for every gene in every cell.",
        {
          registries: [cratesIo("sanity-sc-rs")],
          docsUrl: docsRs("sanity-sc-rs"),
        },
      ),
      createProject(
        "cnv-sc-rs",
        "Python, Rust",
        "Copy number from single-cell expression, a port of the expression side of numbat.",
        { registries: [cratesIo("cnv-sc-rs"), pypi("cnv-sc-rs")] },
      ),
      createProject(
        "splatter-sc",
        "Command line",
        "Simulates single-cell counts like Splatter does, and streams them to disk.",
        {
          registries: [cratesIo("splatter-sc")],
          docsUrl: docsRs("splatter-sc"),
        },
      ),
    ],
  },
  {
    title: "For developers",
    summary: "For your agent, and for your own GPU code.",
    projects: [
      createProject(
        "skills",
        "Coding agents",
        "Teaches Claude Code, Codex and other agents the real API of the packages.",
        { docsUrl: "https://github.com/bixverse/skills" },
      ),
      createProject(
        "cubecl-utils-rs",
        "Rust",
        "The CubeCL helpers our GPU crates share: tensors, device limits, checked dispatch and GEMM.",
        {
          registries: [cratesIo("cubecl-utils-rs")],
          docsUrl: docsRs("cubecl-utils-rs"),
        },
      ),
    ],
  },
];

/** The "Start here" cards on /packages/. */
export const startPicks: readonly StartPick[] = [
  {
    question: "Single cell in Python?",
    project: "bixverse-rs",
    answer:
      "bixverse: from raw counts to annotated clusters, without loading them into memory. Add [gpu] for the GPU steps.",
    command: "uv pip install bixverse",
  },
  {
    question: "Already on AnnData?",
    project: "scbix",
    answer: "scbix: swaps the slow steps of a Scanpy workflow for Rust.",
    command: 'uv pip install "scbix[all]"',
  },
  {
    question: "Working in R?",
    project: "bixverse",
    answer: "bixverse: single cell, bulk, enrichment, ontologies and networks.",
    command: installs.r.command,
  },
  {
    question: "Nearest neighbours?",
    project: "ann-search-rs",
    answer:
      "ann-search: exact and approximate, for any vectors. In R it is annsearchR, on CRAN.",
    command: "uv pip install ann-search",
  },
  {
    question: "Just a fast UMAP?",
    project: "manifolds-rs",
    answer:
      "manifolds-rs: UMAP, t‑SNE, PHATE and more. In R it is manifoldsR, on CRAN.",
    command: "uv pip install manifolds-rs",
  },
  {
    question: "Differential expression?",
    project: "edge-rs",
    answer:
      "edge-rs: edgeR, limma-voom and NEBULA in Python. In R they are part of bixverse.",
    command: "uv pip install edge-rs",
  },
];
