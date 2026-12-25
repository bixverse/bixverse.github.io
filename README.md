# bixverse.github.io

The website of the [bixverse](https://github.com/bixverse) organisation: install commands, a worked single-cell pipeline, the packages and benchmarks. Each project keeps its own documentation, and the site links to it.

It is a static [Astro](https://astro.build) site, dark by default with a light theme.

## Run it locally

Needs Node 22.23.4 or newer.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # writes dist/
```

## Edit it

| To change | Go to |
|---|---|
| Install commands, packages, benchmark figures, pipeline notes | `src/data/site.ts` |
| The pipeline script | `src/data/pipeline.py` |
| Pages | `src/pages/` |
| Header and footer | `src/layouts/Base.astro` |
| Styles | `src/styles/site.css` |
| The crab and its sea | `src/ascii/` |

The pipeline script is split at its `# %%` lines, with one note per step in `steps` (`site.ts`). After a new bixverse release, rerun the script and check the notes.

`public/og.png` is the share image, a 1200 by 630 capture of the home page. Retake it when the headline or the crab changes.

## Benchmarks

Figures are copied from published benchmarks at pinned commits. Palantir is our own run, with its script and results in `benchmarks/palantir/`. After changing a figure, run:

```sh
node scripts/check-benchmarks.mjs
```

It fails if a number on the site is not in its source.

## Deploy

A pull request only builds the site. A push to `main` builds and deploys it to GitHub Pages, once Settings > Pages > Source is set to "GitHub Actions". For a custom domain, set `site` in `astro.config.mjs` and add `public/CNAME`.

## Credits

Created by [Gregor Lueg](https://github.com/GregorLueg). Collaborator: [Thomas Sirchi](https://github.com/Thokas99). The crab is drawn with [ascii.rest](https://github.com/bas3line/ascii) (MIT). Fonts: Inter, Fira Mono and JetBrains Mono (OFL).

MIT licence, see [LICENSE](LICENSE).
