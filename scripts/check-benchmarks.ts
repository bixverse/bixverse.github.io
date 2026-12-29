/**
 * Compares every benchmark figure the site prints with its source file at the
 * pinned commit.
 *
 * Usage: npm run check:benchmarks. Needs network; exits 1 on any mismatch.
 */

import { readFileSync } from "node:fs";

import {
  KNN_SOURCE,
  LARGE_RUN_NOTES,
  RECALL_TARGETS,
  knnResults,
  largeRunResults,
  scoreResults,
  singleCellSource,
  sizeResults,
  workflowTopics,
  type Source,
  type Topic,
} from "../src/data/benchmarks.ts";
import { toolTopics } from "../src/data/tool-benchmarks.ts";
import { findTopic } from "../src/lib/benchmarks.ts";
import {
  from,
  rowStartingWith,
  section,
  tableCell,
  tableRows,
} from "./markdown.ts";

/** What a source says about one bar; undefined where nothing was found. */
interface SourceFigures {
  seconds: string | undefined;
  peakGb?: string | undefined;
}

/** Looks a bar up in its source, by the group's name and the bar's label. */
type Lookup = (group: string, label: string) => SourceFigures;

/////////////
// Tallies //
/////////////

let checked = 0;
let mismatches = 0;

/**
 * Reports a mismatch.
 *
 * @param message - Where it is and what differs.
 */
function report(message: string): void {
  mismatches += 1;
  console.log("MISMATCH", message);
}

/**
 * Compares one figure and counts it.
 *
 * @param where - What the figure is, for the report.
 * @param expected - The source's figure.
 * @param actual - The site's figure.
 */
function compare(
  where: string,
  expected: string | undefined,
  actual: string | undefined,
): void {
  checked += 1;
  if (expected === undefined || expected !== actual) {
    report(`${where}: source ${expected} | site ${actual}`);
  }
}

/**
 * Checks that every figure in a sentence appears somewhere in the source.
 *
 * @param where - What the sentence is, for the report.
 * @param sentence - Text from the site.
 * @param source - The source's full text.
 */
function compareProse(where: string, sentence: string, source: string): void {
  for (const match of sentence.match(/\d[\d,]*(?:\.\d+)*/g) ?? []) {
    checked += 1;
    const figure = match.replace(/,$/, "");
    const escaped = figure.replace(/\./g, "\\.");
    const pattern = new RegExp(`(^|[^\\d.,])${escaped}([^\\d]|$)`);
    if (!pattern.test(source)) report(`${where}: "${figure}" has no source`);
  }
}

/////////////
// Sources //
/////////////

/**
 * Reads a source file, from GitHub or, for our own runs, from this repository.
 *
 * @param source - The pinned file.
 * @returns Its text.
 * @throws If GitHub does not have it.
 */
async function readSource(source: Source): Promise<string> {
  if (source.repo === "bixverse.github.io") {
    return readFileSync(new URL(`../${source.file}`, import.meta.url), "utf8");
  }
  const url = `https://raw.githubusercontent.com/bixverse/${source.repo}/${source.sha}/${source.file}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} for ${url}`);
  return response.text();
}

/**
 * Reads the source of a tool comparison.
 *
 * @param id - The topic's id.
 * @returns The source's text.
 */
function readToolSource(id: string): Promise<string> {
  return readSource(findTopic(toolTopics, id).source);
}

const [readme, results1m, results10m, knn] = await Promise.all([
  readSource(singleCellSource("README.md")),
  readSource(singleCellSource("docs/results_1m.md")),
  readSource(singleCellSource("docs/results_10m.md")),
  readSource(KNN_SOURCE),
]);
const [sanity, bonsai, milk, copyNumber, palantir, nebula] = await Promise.all([
  readToolSource("sanity"),
  readToolSource("bonsai"),
  readToolSource("milk"),
  readToolSource("copy-number"),
  readToolSource("palantir"),
  readToolSource("nebula"),
]);

const speed = section(readme, "### Speed and memory");
const pbmc = section(readme, "## Real data check: PBMC");
const largeRun = section(readme, "## Parse 10M PBMC");
const native1m = section(results1m, "## Native runs");
const native10m = section(results10m, "## Native runs");
const knnRows = tableRows(knn).filter((cells) =>
  /^[a-z0-9_]+$/.test(cells[0] ?? ""),
);

/////////////////////
// Names in tables //
/////////////////////

/** Our label to the row in the README tables, where the two differ. */
const README_ROWS: Readonly<Record<string, string>> = {
  bixverse: "bixverse-py",
  "omicverse, disk": "omicverse disk",
  "Seurat BPCells": "Seurat BPCells (mtx)",
};

/** Our label to the column in docs/results_1m.md, where the two differ. */
const RESULT_COLUMNS: Readonly<Record<string, string>> = {
  bixverse: "bixverse-py h5ad",
  brisc: "brisc h5ad",
  Scanpy: "Scanpy h5ad",
  "Scanpy + scbix": "Scanpy + scbix h5ad",
  CyteArc: "CyteArc h5ad",
  "omicverse, disk": "omicverse disk",
  CPU: "native CPU",
  "GPU, wgpu": "native wgpu",
  "GPU, MLX": "native MLX",
};

/** Our name of a step to its row in docs/results_1m.md. */
const STEP_ROWS: Readonly<Record<string, string>> = {
  "Neighbour graph": "knn_snn",
  UMAP: "umap",
  "Leiden clustering": "cluster",
  "Marker genes": "dge",
  Harmony: "harmony",
  "t-SNE": "tsne_fft",
  "Fast clustering": "cluster_fast (qd)",
};

/** Our label to the library in the neighbour search table. */
const KNN_LIBRARIES: Readonly<Record<string, string>> = {
  CPU: "ann_search",
  "GPU, wgpu": "ann_search_gpu",
  "GPU, MLX": "ann_search_mlx",
};

/** Our label to the row in the 9.7M cell table, where the two differ. */
const LARGE_RUN_ROWS: Readonly<Record<string, string>> = {
  bixverse: "bixverse-py",
  "bixverse, 24 GiB cap": "bixverse-py, 24 GiB cap",
  "Scanpy dask": "Scanpy dask (Zarr)",
};

/////////////
// Lookups //
/////////////

/**
 * Drops the unit of a table cell.
 *
 * @param cell - E.g. "22.3 s".
 * @returns The figure alone.
 */
function withoutUnit(cell: string | undefined): string | undefined {
  return cell?.replace(/ (s|GB)$/, "");
}

/**
 * Reduces the reason in an out of memory cell to "OOM", as the site prints it.
 *
 * @param cell - A cell of a timing table.
 * @returns "OOM" or the cell unchanged.
 */
function shortenOom(cell: string | undefined): string | undefined {
  return cell?.startsWith("OOM") ? "OOM" : cell;
}

/**
 * Takes the first word of a group name, usually its size.
 *
 * @param group - E.g. "10,000 cells, exact search".
 * @returns E.g. "10,000".
 */
function firstWord(group: string): string {
  return group.split(" ", 1)[0] ?? "";
}

/** Whole runs on the CPU: the two README tables. */
function lookUpWholeRun(group: string, label: string): SourceFigures {
  const isSimulated = group.startsWith("1M");
  const table = isSimulated ? speed : pbmc;
  const size = isSimulated ? "1M" : "full";
  const row = README_ROWS[label] ?? label;
  return {
    seconds: shortenOom(tableCell(table, row, `${size}, s`)),
    peakGb: shortenOom(tableCell(table, row, `${size}, GB`)),
  };
}

/** Whole runs on the GPU, where one cell holds seconds and peak. */
function lookUpGpuRun(group: string, label: string): SourceFigures {
  const column = RESULT_COLUMNS[label] ?? label;
  if (group.startsWith("9.7M")) {
    return { seconds: tableCell(native10m, "total", column) };
  }
  const cell = tableCell(native1m, column, `splat ${firstWord(group)}`);
  const [seconds, peakGb] = cell?.split(/ s, | GB/) ?? [];
  return { seconds, peakGb };
}

/** Single steps, from the table under a heading of docs/results_1m.md. */
function lookUpStep(
  heading: string,
  group: string,
  label: string,
): SourceFigures {
  const table = section(results1m, heading);
  const row = STEP_ROWS[group] ?? group;
  return { seconds: tableCell(table, row, RESULT_COLUMNS[label] ?? label) };
}

/** Neighbour search at recall 0.95. */
function lookUpKnn(group: string, label: string): SourceFigures {
  const library = KNN_LIBRARIES[label];
  const row = knnRows.find(
    (cells) => cells[0] === group && cells[1] === library,
  );
  return { seconds: row?.[4] };
}

/** Sanity: one table per data set, one row per thread count. */
function lookUpSanity(group: string, label: string): SourceFigures {
  const isLarge = group.startsWith("20,000");
  const table = from(
    sanity,
    isLarge ? "1998 genes by 20000" : "490 genes by 2000",
  );
  const threads = /(\d) threads?$/.exec(group)?.[1] ?? "";
  const row = rowStartingWith(table, threads);
  return { seconds: withoutUnit(row[label === "bixverse" ? 1 : 2]) };
}

/** Bonsai: one row per size, one column per tool and mode. */
function lookUpBonsai(group: string, label: string): SourceFigures {
  const row = rowStartingWith(
    from(bonsai, "Bonsai, seconds:"),
    firstWord(group),
  );
  if (label === "Bonsai, 10 ranks") return { seconds: row[2] };
  if (label === "Bonsai, backbone") return { seconds: row[4] };
  return { seconds: row[group.includes("exact") ? 3 : 5] };
}

/** MILK: one table per data set, one row per implementation. */
function lookUpMilk(group: string, label: string): SourceFigures {
  const isReal = group.startsWith("50,000");
  const table = from(milk, isReal ? "## Real data" : "## Synthetic data");
  const name =
    label === "MILK in Julia"
      ? "Julia medoid, 1 thread"
      : label.replace("bixverse", "milk-rs");
  return { seconds: withoutUnit(rowStartingWith(table, name)[1]) };
}

/** Copy number: one row per size, times and peaks of both tools. */
function lookUpCopyNumber(group: string, label: string): SourceFigures {
  const table = from(copyNumber, "### infercnvpy 0.6.1");
  const row = rowStartingWith(table, firstWord(group));
  const isBixverse = label === "bixverse";
  return {
    seconds: withoutUnit(row[isBixverse ? 1 : 4]),
    peakGb: withoutUnit(row[isBixverse ? 5 : 6]),
  };
}

/** Palantir: the second of our two runs. */
function lookUpPalantir(group: string, label: string): SourceFigures {
  const table = from(palantir, "## Run 2");
  const row = rowStartingWith(table, firstWord(group), label.toLowerCase());
  return { seconds: row[2] };
}

/** NEBULA: the changelog gives all eight figures in one sentence. */
function lookUpNebula(group: string, label: string): SourceFigures {
  const match =
    /NEBULA-LN ([\d.]+) s against ([\d.]+) s and NEBULA-HL ([\d.]+) s against ([\d.]+) s with a continuous.*? ([\d.]+) s against ([\d.]+) s and ([\d.]+) s against ([\d.]+) s with a categorical/.exec(
      nebula.replace(/\s+/g, " "),
    );
  const covariate = group.includes("categorical") ? 4 : 0;
  const model = group.includes("-HL") ? 2 : 0;
  const tool = label === "bixverse" ? 0 : 1;
  return { seconds: match?.[1 + covariate + model + tool] };
}

/** How to find the bars of each topic. */
const LOOKUPS: Readonly<Record<string, Lookup>> = {
  "end-to-end": lookUpWholeRun,
  steps: (group, label) => lookUpStep("### 1M cells", group, label),
  "gpu-run": lookUpGpuRun,
  "gpu-steps": (group, label) => lookUpStep("### splat 1M", group, label),
  "gpu-knn": lookUpKnn,
  sanity: lookUpSanity,
  bonsai: lookUpBonsai,
  milk: lookUpMilk,
  "copy-number": lookUpCopyNumber,
  palantir: lookUpPalantir,
  nebula: lookUpNebula,
};

/** The source text that a topic's sentences are checked against. */
const PROSE_SOURCES: Readonly<Record<string, string>> = {
  "single-cell-benchmark": readme + results1m + results10m,
  "ann-search-rs": knn,
  "sanity-sc-rs": sanity,
  "bonsai-rs": bonsai,
  "milk-rs": milk,
  "cnv-sc-rs": copyNumber,
  "bixverse.github.io": palantir,
  "edge-rs": nebula,
};

////////////
// Checks //
////////////

/** Compares the neighbour search table cell by cell, in the source's order. */
function checkKnnTable(): void {
  if (knnRows.length !== knnResults.length) {
    report(`row count: source ${knnRows.length}, site ${knnResults.length}`);
  }
  for (const [i, cells] of knnRows.entries()) {
    const result = knnResults[i];
    const where = `neighbour search, row ${i + 1}`;
    compare(`${where}, method`, cells[0], result?.method);
    compare(`${where}, library`, cells[1], result?.library);
    const peak = cells[2]?.replace(/,/g, "");
    compare(`${where}, peak`, peak, result?.peakMib.toString());
    for (const [j, recall] of RECALL_TARGETS.entries()) {
      const seconds = result?.seconds[recall];
      const actual = seconds === null ? "n/a" : seconds?.toFixed(1);
      compare(`${where}, ${recall}`, cells[3 + j], actual);
    }
  }
}

/**
 * Compares every bar of a topic, and the figures in its text.
 *
 * @param topic - The topic.
 * @throws If there is no lookup or source text for it.
 */
function checkTopic(topic: Topic): void {
  const lookUp = LOOKUPS[topic.id];
  const prose = PROSE_SOURCES[topic.source.repo];
  if (!lookUp || !prose) throw new Error(`No source set up for "${topic.id}"`);

  for (const group of topic.groups) {
    for (const bar of group.bars) {
      const where = `${topic.id}, ${group.name}, ${bar.label}`;
      const figures = lookUp(group.name, bar.label);
      compare(where, figures.seconds, bar.seconds);
      if (bar.peakGb) compare(`${where}, peak`, figures.peakGb, bar.peakGb);
    }
  }
  const source = prose.replace(/\s+/g, " ");
  compareProse(`${topic.id}, summary`, topic.summary, source);
  compareProse(`${topic.id}, notes`, topic.notes, source);
}

/** Compares the peaks of the 9.7M cell GPU runs, which sit in a sentence. */
function checkLargeGpuPeaks(): void {
  const { notes } = findTopic(workflowTopics, "gpu-run");
  const peaks =
    /footprint of ([\d.]+) GiB on the CPU, ([\d.]+) GiB on wgpu and ([\d.]+) GiB on MLX/.exec(
      notes,
    );
  const columns = ["native CPU", "native wgpu", "native MLX"];
  for (const [i, column] of columns.entries()) {
    const expected = tableCell(native10m, "peak footprint GiB", column);
    compare(`9.7M, ${column}, peak`, expected, peaks?.[i + 1]);
  }
}

/** Compares the 9.7M cell table and the notes under it. */
function checkLargeRun(): void {
  compareProse("9.7M notes", LARGE_RUN_NOTES, readme + results10m);

  // the ARI and purity against the README sentence they come from, in order
  const expected =
    /level on ARI \(([\d.]+) to ([\d.]+) and ([\d.]+)\).*?purer \(([\d.]+) against ([\d.]+) to ([\d.]+)\)/.exec(
      readme.replace(/\s+/g, " "),
    );
  const actual =
    /ARI is level \(bixverse ([\d.]+) to ([\d.]+), CyteArc ([\d.]+)\).*?purer \(([\d.]+) against ([\d.]+) to ([\d.]+)\)/.exec(
      LARGE_RUN_NOTES,
    );
  compare(
    "9.7M notes, ARI and purity",
    expected?.slice(1).join(),
    actual?.slice(1).join(),
  );

  const sourceRows = tableRows(largeRun).filter((cells) =>
    /^(?!framework)[A-Za-z]/.test(cells[0] ?? ""),
  );
  if (sourceRows.length !== largeRunResults.length) {
    report(`9.7M table: ${largeRunResults.length} rows on the site`);
  }
  for (const result of largeRunResults) {
    const row = LARGE_RUN_ROWS[result.label] ?? result.label;
    const where = `9.7M, ${result.label}`;
    compare(where, tableCell(largeRun, row, "outcome"), result.outcome);
    compare(where, tableCell(largeRun, row, "time"), result.time);
    const peak = tableCell(largeRun, row, "peak, GiB");
    compare(`${where}, peak`, peak, result.peakGib ?? "-");
  }
}

/** Compares the table of whole runs by size. */
function checkSizes(): void {
  for (const result of sizeResults) {
    const columns = {
      "100k, s": result.seconds100k,
      "500k, s": result.seconds500k,
      "1M, s": result.seconds1m,
      "1M, GB": result.peakGb ?? "-",
    };
    for (const [column, actual] of Object.entries(columns)) {
      const expected = shortenOom(tableCell(speed, result.sourceRow, column));
      compare(`sizes, ${result.sourceRow}, ${column}`, expected, actual);
    }
  }
}

/** Compares the table of scores. */
function checkScores(): void {
  const table = section(results1m, "#### 1M");
  for (const result of scoreResults) {
    const columns = {
      ARI: result.ari,
      "Harmony purity": result.harmonyPurity,
      "UMAP purity": result.umapPurity,
      "DGE R-prec. shared": result.markerPrecision,
    };
    for (const [column, actual] of Object.entries(columns)) {
      const expected = tableCell(table, result.sourceRow, column);
      compare(`scores, ${result.sourceRow}, ${column}`, expected, actual);
    }
  }
}

checkKnnTable();
for (const topic of [...workflowTopics, ...toolTopics]) checkTopic(topic);
checkLargeGpuPeaks();
checkLargeRun();
checkSizes();
checkScores();
console.log(`${checked} figures checked, ${mismatches} mismatches`);
process.exit(mismatches ? 1 : 0);
