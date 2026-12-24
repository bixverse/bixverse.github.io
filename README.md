# bixverse.github.io

The site of the bixverse organisation: a landing page and five inner pages (`/start/`, `/pipeline/`, `/packages/`, `/benchmarks/`, `/benchmarks/tools/`) plus a 404. It is static, built with [Astro](https://astro.build), dark by default with a light toggle, and it links out to the documentation of each project. It holds no docs itself.

Hosting is GitHub Pages and Actions only: a push to `main` builds the site and deploys it, a pull request only builds it. In the repository settings, set Pages to "GitHub Actions" as the source.

## Develop

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # writes dist/
```

Pages are in `src/pages/`, the shared head, nav and footer in `src/layouts/Base.astro`, the styles in `src/styles/site.css`. The only dependencies are Astro and ascii.rest; the fonts (Inter, Fira Mono, and JetBrains Mono for the crab) are served from `public/fonts/`, and a page makes no request to another host.

## Where the facts live

`src/data/site.ts` holds everything the pages state: install commands, the example script, the workspace layers, the ecosystem index, the docs links and the benchmark rows. Change a fact there and every page follows.

- The comments in the example script are the first docstring lines of each function in bixverse 0.6.0. Check them again when the Python package changes.
- The workspace diagram on `/packages/` follows the "Builds on" table of the bixverse-rs README at 0.15.0: `crates` holds each crate with what it builds on, `layers` where it sits, and the lines are drawn from the two.
- `src/data/pipeline.py` is the script on `/pipeline/`, cut at its `# %%` lines; `steps` in `site.ts` holds a note per step: the choice made and what to change for other data. When a new bixverse is out, rerun the script and check the notes against its defaults.
- Each project in `ecosystem` has a `docs` address, which its cards on `/packages/` link to.
- The ecosystem one-liners come from the organisation README and each repository's own README.

## Benchmarks

Every figure is copied from a published benchmark at a pinned commit, except Palantir, which has its script and results in `benchmarks/palantir/`.

- `bench` holds the self-kNN table from `docs/benchmarks_single_cell.md` in ann-search-rs, pinned by `benchCommit`. When that file is rerun, update the rows, the commit and the `setup` list in `src/pages/benchmarks.astro` together. `src/components/Duels.astro` draws the bar pairs from it; each recall target has its own scale.
- `benchTopics` holds the whole run and its steps, one entry per section with its side of the CPU or GPU toggle (`hw`), source commit, numbers and notes. `benchSizes` and `benchScores` are the two tables. `src/components/Bars.astro` draws the bars, `Hw.astro` the toggle.
- `toolTopics` holds bixverse beside the original tools (Sanity, Bonsai, MILK, Palantir, copy number, NEBULA) for `/benchmarks/tools/`, one source commit each. The second row of cards on the home page is the `tools` list in `src/pages/index.astro`.
- `benchDocs` lists the other benchmark write-ups in the organisation. They are linked, not repeated.
- The cards on the home page, six for the CPU and six for the GPU, are the `sides` list in `src/pages/index.astro`, read from `benchTopics`. Blue is bixverse, the blue of the helix in the logo. Grey is Scanpy on the CPU side, and bixverse on the CPU on the GPU side.

`node scripts/check-benchmarks.mjs` fetches every pinned source and fails if a number on the site is not in it. Run it after any edit to the benchmark data.

## The crab

One ASCII crab stands in the hero of the home page and one on the sea bed at the foot of every page. It is decoration, hidden from assistive technology, and drawn with the [ascii.rest](https://github.com/bas3line/ascii) kit (MIT), bundled at build time.

- `src/ascii/crab.ts` is the drawing and its behaviour: it walks to the pointer, and answers a click or a tap. On the light theme it wears sunglasses.
- `src/ascii/play.ts` sizes it to its band and passes on the pointer, theme and pause events. `src/ascii/layers.ts` splits a frame into one text per colour.
- `src/components/Crab.astro` draws a still at build time, shown without scripting.
- The crab is the same at every width; the glyphs are 6px up to 60rem and 8px above, and past 1536px they grow with the window (`font-size: max(8px, 100vw / 192)` on `.crab` in `site.css`).

It stops off screen, in hidden tabs and from the pause button in the nav, and starts paused when the visitor prefers reduced motion, with the button there to play it. A finger scrolls the page over it; a sideways drag or a tap reaches the crab.

## Voice

The site talks to people who already run single-cell and bulk analyses. It uses the field's own terms without glossing them (10x h5, h5ad, HVG, PCA, kNN graph, Leiden, pseudobulk, GSEA) and names a method as its source names it. It leads with what a package does and who it is for, never with a superlative. A number appears only with its source; a claim about speed or scale appears only in the benchmarks, on the home page and under `/benchmarks/`.

`public/og.png` is the share image, a 1200 by 630 capture of the top of the home page. Retake it when the headline or the crab changes.

## Custom domain

Set `site` in `astro.config.mjs` to the domain, add `public/CNAME` containing it, and point the domain at GitHub Pages.

## Project docs

Each project keeps its own docs site (`bixverse.github.io/<repo>/`). Once this repository is published as the organisation site, those project pages keep working under the same address.
