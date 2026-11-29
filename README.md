# Cakrawala — Indonesia in numbers

An editorial data newspaper for the Republic of Indonesia: population, provinces,
output, prices and trade, set in a paper-white page with serif numerals and hairline
rules. Everything is static — plain HTML, hand-written CSS and hand-written ES
modules, hand-drawn SVG charts, no frameworks, no network requests, no build step.

## Run it

```sh
node serve.ts               # serves app/ on http://localhost:8080
```

Then open <http://localhost:8080>. `--port <n>` moves it. A server is needed because the
page loads ES modules, which a `file://` origin blocks.

## What is inside

- `app/index.html` — the shell: nav, `<main id="app">`, footer.
- `app/theme.css`, `app/layout.css` — tokens, type, grids. No gradients, no shadows.
- `app/data.js` — every figure, one record per line (BPS and Bank Indonesia, 2024).
- `app/charts.js` — SVG builders: line, column, bar, donut, sparkline, scatter, region map.
- `app/views.js` — one function per route, all values escaped.
- `app/main.js` — hash router, sort/search/range state, delegated event wiring.
- `main.ts` — copies `app/` and `screenshots/` into `$MAKEFUN_OUTPUT_DIR` and writes `dossier.json`.

Routes: `#/`, `#/population`, `#/economy`, `#/trade`, `#/provinces`,
`#/province/<slug>`, `#/about`.

[![make.fun](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/AdhityaSar/cakrawala-data-20261129-entry/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/AdhityaSar/cakrawala-data-20261129-entry/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)

## Licence

MIT. See `LICENSE`.
