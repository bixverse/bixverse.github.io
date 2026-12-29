/**
 * Notes for the full pipeline page.
 *
 * The code is src/data/pipeline.py, cut at its "# %%" lines. Defaults and
 * arguments were read from the bixverse 0.6.1 wheel; the script ran on
 * 2026-12-23.
 */

/** What the script was run on. */
export const PIPELINE_RUN = "PBMC 10k v3 with bixverse 0.6.1";

/**
 * What to change for other data, by step title. Text in backticks is code.
 */
export const pipelineNotes: Readonly<Record<string, string>> = {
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
};
