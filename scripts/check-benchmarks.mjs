// Compares every benchmark figure the site prints with its source file at the pinned commit.
// Usage: node scripts/check-benchmarks.mjs   (needs network; exits 1 on any mismatch)
import { readFileSync } from "node:fs";
const ts = readFileSync(new URL("../src/data/site.ts", import.meta.url), "utf8");
const get = async (repo, sha, file) => {
  const r = await fetch(`https://raw.githubusercontent.com/bixverse/${repo}/${sha}/${file}`);
  if (!r.ok) throw new Error(`${r.status} for ${repo}/${file}`);
  return r.text();
};
let bad = 0, checked = 0;
const miss = (m) => { bad++; console.log("MISMATCH", m); };

// 1. the 22-row table: parse the source's markdown table and compare cell by cell
const sha = /benchCommit = "([0-9a-f]+)"/.exec(ts)[1];
const src = await get("ann-search-rs", sha, "docs/benchmarks_single_cell.md");
const rows = src.split("\n").filter((l) => /^\| [a-z0-9_]+ \| /.test(l)).map((l) => l.split("|").slice(1, -1).map((c) => c.trim().replace(/\*\*/g, "")));
const mine = [...ts.matchAll(/^  \["([a-z0-9_]+)", "([a-z_]+)", (\d+), ([\d.]+|null), ([\d.]+|null), ([\d.]+|null)\],$/gm)].map((m) => m.slice(1));
if (rows.length !== mine.length) miss(`row count: source ${rows.length}, site ${mine.length}`);
rows.forEach((r, i) => {
  const want = [r[0], r[1], r[2].replace(/,/g, ""), ...r.slice(3).map((c) => (c === "n/a" ? "null" : String(Number(c))))];
  const have = mine[i] ? [mine[i][0], mine[i][1], mine[i][2], ...mine[i].slice(3).map((c) => (c === "null" ? "null" : String(Number(c))))] : [];
  checked += want.length;
  if (want.join() !== have.join()) miss(`table row ${i + 1}: source ${want.join(" ")} | site ${have.join(" ")}`);
});

const scb = /const scb = \{ repo: "([^"]+)", sha: "([0-9a-f]+)"/.exec(ts);
const readme = await get(scb[1], scb[2], "README.md"), results = await get(scb[1], scb[2], "docs/results_1m.md"), results10 = await get(scb[1], scb[2], "docs/results_10m.md");
// the text under a heading, up to the next one of the same level or above; and one cell of a table in it, by row and column name
const under = (text, h) => { const at = text.indexOf(`\n${h}`), rest = text.slice(at + 1 + h.length), end = rest.search(new RegExp(`\n#{1,${/^#+/.exec(h)[0].length}} `)); return at < 0 ? "" : rest.slice(0, end < 0 ? undefined : end); };
const cell = (text, row, col, whole) => {
  const lines = text.split("\n").filter((l) => l.startsWith("| ")).map((l) => l.split("|").slice(1, -1).map((x) => x.trim().replace(/\*\*|†/g, "")));
  const head = lines.find((l) => l.includes(col)), r = lines.find((l) => l[0] === row), v = r?.[head?.indexOf(col)];
  return !whole && v?.startsWith("OOM") ? "OOM" : v;
};
const list = (name) => [...ts.slice(ts.indexOf(`export const ${name}`)).split("\n];")[0].matchAll(/^  \[(.+)\],$/gm)].map((m) => JSON.parse(`[${m[1]}]`));
const same = (where, want, have) => { checked++; if (want === undefined || want !== have) miss(`${where}: source ${want} | site ${have}`); };

// 2. every bar and peak against its own cell in the source
const speed = under(readme, "### Speed and memory"), pbmc = under(readme, "## Real data check: PBMC"), native = under(results, "## Native runs");
const row = { bixverse: "bixverse-py", "omicverse, disk": "omicverse disk", "Seurat BPCells": "Seurat BPCells (mtx)" };
const col = { bixverse: "bixverse-py h5ad", brisc: "brisc h5ad", Scanpy: "Scanpy h5ad", "Scanpy + scbix": "Scanpy scbix h5ad", CyteArc: "CyteArc h5ad", "omicverse, disk": "omicverse disk", CPU: "native CPU", "GPU, wgpu": "native wgpu", "GPU, MLX": "native MLX" };
const step = { "Neighbour graph": "knn_snn", UMAP: "umap", "Leiden clustering": "cluster", "Marker genes": "dge", Harmony: "harmony", "t-SNE": "tsne_fft", "Fast clustering": "cluster_fast (qd)" };
const lib = { CPU: "ann_search", "GPU, wgpu": "ann_search_gpu", "GPU, MLX": "ann_search_mlx" };
const source = {
  "end-to-end": (g, who) => { const [t, at] = g.startsWith("1M") ? [speed, "1M"] : [pbmc, "full"], r = row[who] ?? who; return [cell(t, r, `${at}, s`), cell(t, r, `${at}, GB`)]; },
  steps: (g, who) => [cell(under(results, "### 1M cells"), step[g], col[who] ?? who)],
  "gpu-run": (g, who) => g.startsWith("9.7M") ? [cell(under(results10, "## Native runs"), "total", col[who])] : (cell(native, col[who], `splat ${g.split(" ")[0]}`) ?? "").split(/ s, | GB/),
  "gpu-steps": (g, who) => [cell(under(results, "### splat 1M"), step[g], col[who])],
  "gpu-knn": (g, who) => [rows.find((r) => r[0] === g && r[1] === lib[who])?.[4]],
};
// the original tools: the same table rows and columns, or the changelog's sentence for NEBULA
const pinned = {};
for (const [, repo, sha, file] of ts.slice(ts.indexOf("export const toolTopics")).matchAll(/repo: "([^"]+)", sha: "([0-9a-f]{40})", file: "([^"]+)"/g)) pinned[repo] = await get(repo, sha, file);
pinned["bixverse.github.io"] = readFileSync(new URL("../benchmarks/palantir/README.md", import.meta.url), "utf8"); // our own run
const cells = (text, ...keys) => text.split("\n").filter((l) => l.startsWith("| ")).map((l) => l.split("|").slice(1, -1).map((x) => x.trim())).find((r) => keys.every((k, i) => r[i] === k)) ?? [];
const after = (text, h) => text.slice(text.indexOf(h));
const plain = (v) => v?.replace(/ (s|GB)$/, "");
Object.assign(source, {
  sanity: (g, who) => { const r = cells(after(pinned["sanity-sc-rs"], g.startsWith("20,000") ? "1998 genes by 20000" : "490 genes by 2000"), /(\d) threads?$/.exec(g)[1]); return [plain(r[who === "bixverse" ? 1 : 2])]; },
  bonsai: (g, who) => { const r = cells(after(pinned["bonsai-rs"], "Bonsai, seconds:"), g.split(" ")[0]); return [r[{ "Bonsai, 10 ranks": 2, "Bonsai, backbone": 4 }[who] ?? (g.includes("exact") ? 3 : 5)]]; },
  milk: (g, who) => { const r = cells(after(pinned["milk-rs"], g.startsWith("50,000") ? "## Real data" : "## Synthetic data"), who === "MILK in Julia" ? "Julia medoid, 1 thread" : who.replace("bixverse", "milk-rs")); return [plain(r[1])]; },
  "copy-number": (g, who) => { const r = cells(after(pinned["cnv-sc-rs"], "### infercnvpy 0.6.1"), g.split(" ")[0]); return (who === "bixverse" ? [r[1], r[5]] : [r[4], r[6]]).map(plain); },
  palantir: (g, who) => [cells(after(pinned["bixverse.github.io"], "## Run 2"), g.split(" ")[0], who.toLowerCase())[2]],
  nebula: (g, who) => {
    const m = /NEBULA-LN ([\d.]+) s against ([\d.]+) s and NEBULA-HL ([\d.]+) s against ([\d.]+) s with a continuous.*? ([\d.]+) s against ([\d.]+) s and ([\d.]+) s against ([\d.]+) s with a categorical/.exec(pinned["edge-rs"].replace(/\s+/g, " "));
    return [m?.[1 + (g.includes("categorical") ? 4 : 0) + (g.includes("-HL") ? 2 : 0) + (who === "bixverse" ? 0 : 1)]];
  },
});
// a figure in a sentence must appear somewhere in the source
const quoted = (v, text) => new RegExp(`(^|[^\\d.,])${v.replace(/\./g, "\\.")}([^\\d]|$)`).test(text);
const block = ts.slice(ts.indexOf("export const benchTopics"), ts.indexOf("export const benchSizes"));
for (const t of block.split(/\n  \{\n/).slice(1)) {
  const f = (k) => new RegExp(`${k}: "([^"]*)"`).exec(t)?.[1] ?? "";
  for (const [, g, bars] of t.matchAll(/\{ name: "([^"]+)", bars: (\[\[.+?\]\]) \}/g))
    for (const [who, secs, , peak] of JSON.parse(bars)) {
      const [s, gb] = source[f("id")](g, who);
      same(`${f("id")}, ${g}, ${who}`, s, secs);
      if (peak) same(`${f("id")}, ${g}, ${who}, peak`, gb, peak);
    }
  const text = (t.includes("...scb") ? readme + results + results10 : pinned[f("repo")] ?? src).replace(/\s+/g, " ");
  for (const m of ["line", "notes"].flatMap((k) => f(k).match(/\d[\d,]*(?:\.\d+)*/g) ?? [])) {
    checked++;
    const v = m.replace(/,$/, "");
    if (!quoted(v, text)) miss(`${f("id")}: "${v}" in the text has no source`);
  }
}

// 3. the tables, cell by cell
// the numbers in the 9.7M notes must be in the source too
for (const v of /notes10m = "([^"]*)"/.exec(ts)[1].match(/\d+(?:\.\d+)?/g) ?? []) { checked++; if (!quoted(v, readme + results10)) miss(`9.7M notes: "${v}" has no source`); }
// the 9.7M GPU peaks sit in a sentence, so match each to its own cell
const peaks = /footprint of ([\d.]+) GiB on the CPU, ([\d.]+) GiB on wgpu and ([\d.]+) GiB on MLX/.exec(ts) ?? [];
["native CPU", "native wgpu", "native MLX"].forEach((c, i) => same(`9.7M, ${c}, peak`, cell(under(results10, "## Native runs"), "peak footprint GiB", c), peaks[i + 1]));
// and its ARI and purity to the README sentence they come from, in order
const scores = /ARI is level \(bixverse ([\d.]+), CyteArc ([\d.]+)\).*?purer \(([\d.]+) against ([\d.]+) to ([\d.]+)\)/.exec(ts)?.slice(1).join();
const theirs = /level on ARI \(([\d.]+) and ([\d.]+)\).*?purer \(([\d.]+) against ([\d.]+) to ([\d.]+)\)/.exec(readme.replace(/\s+/g, " "))?.slice(1).join();
same("9.7M notes: ARI and purity", theirs, scores);
const ten = under(readme, "## Parse 10M PBMC"), tenName = { bixverse: "bixverse-py", "bixverse, 24 GiB cap": "bixverse-py, 24 GiB cap", "Scanpy dask": "Scanpy dask (Zarr)" };
const tenRows = list("bench10m");
if (tenRows.length !== ten.split("\n").filter((l) => /^\| (?!framework)[A-Za-z]/.test(l)).length) miss(`9.7M table: ${tenRows.length} rows on the site`);
for (const [who, ...have] of tenRows)
  ["outcome", "time", "peak, GiB"].forEach((c, i) => same(`9.7M, ${who}, ${c}`, cell(ten, tenName[who] ?? who, c, true), have[i]));
for (const [, from, ...have] of list("benchSizes"))
  ["100k, s", "500k, s", "1M, s", "1M, GB"].forEach((c, i) => same(`sizes, ${from}, ${c}`, cell(speed, from, c), have[i]));
for (const [, , from, ...have] of list("benchScores"))
  ["ARI", "Harmony purity", "UMAP purity", "DGE R-prec. shared"].forEach((c, i) => same(`scores, ${from}, ${c}`, cell(under(results, "#### 1M"), from, c), have[i]));
console.log(`${checked} figures checked, ${bad} mismatches`);
process.exit(bad ? 1 : 0);
