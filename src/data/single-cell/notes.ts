/**
 * Notes for the single-cell page.
 *
 * The code is pipeline.py and pipeline.R in this folder, cut at their "# %%"
 * lines. Both ran from start to finish, on 2026-12-29 and 2026-12-30, and gave
 * the same cells and clusters.
 */

/** A language the page shows. */
export type PipelineLanguage = "python" | "r";

/** What the scripts were run on. */
export const PIPELINE_RUNS: Readonly<Record<PipelineLanguage, string>> = {
  python: "PBMC 10k v3 with bixverse 0.7.0 in Python",
  r: "PBMC 10k v3 with bixverse 0.11.0 in R",
};

/** What to change for other data, by step title. Text in backticks is code. */
type StepNotes = Readonly<Record<string, string>>;

export const pipelineNotes: Readonly<Record<PipelineLanguage, StepNotes>> = {
  python: {
    Load: "Cells under 250 counts or 100 genes are never stored. For cells low in RNA, set lower limits with `bv.params.MinQualityParams`.",
    "Quality control":
      "Drops cells beyond 3 MADs, so the cut-offs follow your data. Set `groups=` for several samples and `mt-` for mouse.",
    Doublets:
      "Removes cells that look like simulated pairs of your own. With several 10x lanes, run each alone with `group_by=`.",
    "Features, PCA and neighbours":
      'If cells group by batch, run `bv.integrate.harmony` after the PCA and build the neighbours with `embd_to_use="harmony"`.',
    "Clusters and UMAP":
      "Raise `res` for more clusters, lower it for fewer. The UMAP reuses the same neighbours, for viewing only.",
    "Marker genes":
      "Wilcoxon, each cluster against the rest, for genes that go up. To compare conditions, use `bv.de.pseudobulk_dge`.",
    "Cell types":
      "ScType names each cluster from the genes in `known`. Use markers for your tissue; weak matches come back as Unknown.",
    Save: 'Reopen `pbmc10k` with `bv.io.load_existing`. For Scanpy, the h5ad has log-normalised `X` and raw `layers["counts"]`.',
  },
  r: {
    Load: "Cells under 250 counts or 100 genes are never stored. For cells low in RNA, set lower limits with `params_sc_min_quality()`.",
    "Quality control":
      "Drops cells beyond 3 MADs, so the cut-offs follow your data. Set `groups =` for several samples and `mt-` for mouse.",
    Doublets:
      "Removes cells that look like simulated pairs of your own. With several 10x lanes, run each alone with `group_by =`.",
    "Features, PCA and neighbours":
      'If cells group by batch, run `harmony_sc()` after the PCA and build the neighbours with `embd_to_use = "harmony"`.',
    "Clusters and UMAP":
      "Raise `res` for more clusters, lower it for fewer. The UMAP reuses the same neighbours, for viewing only.",
    "Marker genes":
      "Wilcoxon, each cluster against the rest, for genes that go up. To compare conditions, use `pseudobulk_dge_sc()`.",
    "Cell types":
      "ScType names each cluster from the genes in `known`. Use markers for your tissue; weak matches come back as Unknown.",
    Save: 'Reopen it with `load_existing(SingleCells("pbmc10k"))`. The h5ad has raw counts in `X`; set `assay = "norm"` for log-normalised ones.',
  },
};
