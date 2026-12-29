/**
 * The original tools beside their Rust versions.
 *
 * Sanity runs inside bv.trees.bonsai(), MILK has its own wheel (milk-rs), the
 * rest are in the bixverse wheel.
 */

import type { Topic } from "./benchmarks.ts";
import type { Link } from "./ecosystem.ts";
import { docs } from "./links.ts";

/** A tool comparison, with the method's page in the documentation. */
export interface ToolTopic extends Topic {
  docs: Link;
}

export const toolTopics: readonly ToolTopic[] = [
  {
    id: "sanity",
    title: "Sanity",
    summary:
      "Normalisation, beside the reference Sanity binary v2.0.0. Simulated counts, the whole process.",
    notes:
      "Apple M1 Max, 10 cores, 64 GB. sanity-sc-rs v0.3.0, timed 2026-09-30; the reference timed 2026-09-24 on the same machine. Outputs agree to the precision written. The source treats single timings as good to 10 to 20%. Peak memory at the larger size is 1079 MB for bixverse and 937 MB for the reference.",
    source: {
      repo: "sanity-sc-rs",
      sha: "e286053d1ea0e3910279ed5053af76a3fbf23472",
      file: "docs/BENCHMARKS.md",
    },
    docs: {
      url: `${docs.python}vignettes/bonsai/`,
      label: "Sanity and Bonsai",
    },
    groups: [
      {
        name: "20,000 cells, 1,998 genes, 8 threads",
        bars: [
          { label: "bixverse", seconds: "22.3", highlighted: true },
          { label: "Sanity", seconds: "415.1", highlighted: false },
        ],
      },
      {
        name: "2,000 cells, 490 genes, 8 threads",
        bars: [
          { label: "bixverse", seconds: "0.59", highlighted: true },
          { label: "Sanity", seconds: "10.4", highlighted: false },
        ],
      },
      {
        name: "2,000 cells, 490 genes, 1 thread",
        bars: [
          { label: "bixverse", seconds: "3.28", highlighted: true },
          { label: "Sanity", seconds: "74.9", highlighted: false },
        ],
      },
    ],
  },
  {
    id: "bonsai",
    title: "Bonsai",
    summary:
      "Cell trees, beside the published implementation. Exact search against its run on 10 ranks, fast search against its backbone mode.",
    notes:
      "Ten-core M1 Max, 64 GB, each run alone. bonsai-rs 0.3.0 on ten threads, 2026-10-13; the published runs are from 2026-09-25 and 2026-09-26. Simulated Baron pancreas counts, tree search only. The backbone mode runs in one process. Fast search is the bixverse default.",
    source: {
      repo: "bonsai-rs",
      sha: "57431ff7e17ff3e7f582fb0983c9a9b753d6a52e",
      file: "docs/COMPARISON.md",
    },
    docs: {
      url: `${docs.python}vignettes/bonsai/`,
      label: "Sanity and Bonsai",
    },
    groups: [
      {
        name: "10,000 cells, exact search",
        bars: [
          { label: "bixverse", seconds: "458.7", highlighted: true },
          { label: "Bonsai, 10 ranks", seconds: "9,439.3", highlighted: false },
        ],
      },
      {
        name: "10,000 cells, fast search",
        bars: [
          { label: "bixverse", seconds: "75.1", highlighted: true },
          { label: "Bonsai, backbone", seconds: "3,528.7", highlighted: false },
        ],
      },
      {
        name: "5,000 cells, exact search",
        bars: [
          { label: "bixverse", seconds: "94.3", highlighted: true },
          { label: "Bonsai, 10 ranks", seconds: "3,208.6", highlighted: false },
        ],
      },
      {
        name: "5,000 cells, fast search",
        bars: [
          { label: "bixverse", seconds: "28.0", highlighted: true },
          { label: "Bonsai, backbone", seconds: "2,514.0", highlighted: false },
        ],
      },
    ],
  },
  {
    id: "milk",
    title: "MILK",
    summary:
      "Clustering into a tree, beside the Julia reference with the same linkage.",
    notes:
      "Ten-core M1 Max, 64 GB, Julia 1.12.7, reference v1.1.0, milk-rs 0.1.0, 2026-12-14. Times are for the whole process, file IO and Julia start-up included. The reference runs on one thread. The two trees are close, never identical.",
    source: {
      repo: "milk-rs",
      sha: "92a1de9c15bb88093023c53b7a7d7a9e70423795",
      file: "docs/COMPARISON.md",
    },
    docs: { url: "https://bixverse.github.io/milk-rs/", label: "milk-rs" },
    groups: [
      {
        name: "50,000 real cells, 32 PCs",
        bars: [
          { label: "bixverse, 10 threads", seconds: "0.13", highlighted: true },
          { label: "bixverse, 1 thread", seconds: "0.22", highlighted: true },
          { label: "MILK in Julia", seconds: "34.0", highlighted: false },
        ],
      },
      {
        name: "10,000 simulated points, 50 dimensions",
        bars: [
          { label: "bixverse, 10 threads", seconds: "0.06", highlighted: true },
          { label: "bixverse, 1 thread", seconds: "0.10", highlighted: true },
          { label: "MILK in Julia", seconds: "13.2", highlighted: false },
        ],
      },
    ],
  },
  {
    id: "palantir",
    title: "Palantir",
    summary:
      "Pseudotime from the same 50 PCs, beside Palantir 1.4.6. Real CD34+ bone marrow, 8 threads.",
    notes:
      "AMD Ryzen AI 7 450, bixverse 0.6.1, 2026-12-23. The median of five repeats, from the second of two runs. The pseudotimes agree (Spearman 0.999). In the larger set both find 5 end states; in the smaller one bixverse finds 2 and Palantir 2 or 3. Fate probabilities are not compared.",
    source: {
      repo: "bixverse.github.io",
      sha: "main",
      file: "benchmarks/palantir/README.md",
    },
    docs: { url: `${docs.python}api/traj/`, label: "bv.traj API" },
    groups: [
      {
        name: "12,046 cells",
        bars: [
          { label: "bixverse", seconds: "0.65", highlighted: true },
          { label: "Palantir", seconds: "2.70", highlighted: false },
        ],
      },
      {
        name: "5,780 cells",
        bars: [
          { label: "bixverse", seconds: "0.34", highlighted: true },
          { label: "Palantir", seconds: "1.21", highlighted: false },
        ],
      },
    ],
  },
  {
    id: "copy-number",
    title: "Copy number",
    summary:
      "Copy number from expression, beside infercnvpy 0.6.1. Simulated, 10k genes, 10 threads.",
    notes:
      "Apple Silicon laptop. The two do different work: bixverse also runs an HMM and calls segments and per-cell probabilities, which infercnvpy does not. infercnvpy got the true normal cells as reference and an untimed warm-up. Its infercnv step alone takes 7.17 s at 50k; the rest is PCA to score.",
    source: {
      repo: "cnv-sc-rs",
      sha: "9ed7fc1f8e8f11a79a23002b0d1a46b014550ffa",
      file: "docs/PERFORMANCE.md",
    },
    docs: { url: `${docs.python}api/cnv/`, label: "Copy number" },
    groups: [
      {
        name: "50k cells",
        bars: [
          {
            label: "bixverse",
            seconds: "18.43",
            highlighted: true,
            peakGb: "3.34",
          },
          {
            label: "infercnvpy",
            seconds: "172.0",
            highlighted: false,
            peakGb: "6.28",
          },
        ],
      },
      {
        name: "20k cells",
        bars: [
          {
            label: "bixverse",
            seconds: "7.55",
            highlighted: true,
            peakGb: "1.45",
          },
          {
            label: "infercnvpy",
            seconds: "48.1",
            highlighted: false,
            peakGb: "3.15",
          },
        ],
      },
      {
        name: "10k cells",
        bars: [
          {
            label: "bixverse",
            seconds: "3.83",
            highlighted: true,
            peakGb: "0.73",
          },
          {
            label: "infercnvpy",
            seconds: "24.4",
            highlighted: false,
            peakGb: "1.95",
          },
        ],
      },
    ],
  },
  {
    id: "nebula",
    title: "NEBULA",
    summary:
      "Differential expression, beside R nebula 1.5.8. 100 genes, 20000 cells, one thread each.",
    notes:
      "From the edge-rs changelog, v0.2.1, which gives no machine or date. On ten threads the four runs take 0.11 to 0.71 s.",
    source: {
      repo: "edge-rs",
      sha: "4a902efb7544c4e3b88b94dfd898b05f04ad6851",
      file: "CHANGELOG.md",
    },
    docs: {
      url: `${docs.python}vignettes/differential_expression/`,
      label: "Differential expression",
    },
    groups: [
      {
        name: "NEBULA-LN, continuous covariate",
        bars: [
          { label: "bixverse", seconds: "0.78", highlighted: true },
          { label: "R nebula", seconds: "1.94", highlighted: false },
        ],
      },
      {
        name: "NEBULA-LN, categorical covariate",
        bars: [
          { label: "bixverse", seconds: "0.74", highlighted: true },
          { label: "R nebula", seconds: "1.92", highlighted: false },
        ],
      },
      {
        name: "NEBULA-HL, continuous covariate",
        bars: [
          { label: "bixverse", seconds: "5.4", highlighted: true },
          { label: "R nebula", seconds: "6.7", highlighted: false },
        ],
      },
      {
        name: "NEBULA-HL, categorical covariate",
        bars: [
          { label: "bixverse", seconds: "1.8", highlighted: true },
          { label: "R nebula", seconds: "6.9", highlighted: false },
        ],
      },
    ],
  },
];
