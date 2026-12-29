# bixverse website

**[bixverse.github.io](https://bixverse.github.io)**

![The landing page](.github/landing.png)

The website of the [bixverse](https://github.com/bixverse) organisation:

- Install commands for Python, R and Rust
- One single-cell script from a 10x file to annotated cells, in Python and in R
- The packages: single cell, vector search, embeddings, differential expression,
  enrichment and networks, each linking to its docs
- CPU and GPU benchmarks, up to 9.7M cells

## Development

Needs Node 22.23.4 or newer.

```sh
npm ci                    # install
npm run dev               # local server with live reload
npm run check             # type check
npm run format            # format with Prettier
npm run check:benchmarks  # compare every benchmark figure with its source, needs network
npm run build             # type check, then build into dist/
```

Created by [Gregor Lueg](https://github.com/GregorLueg). Collaborator: [Thomas Sirchi](https://github.com/Thokas99). MIT licence.
