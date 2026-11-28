# Hearth Ledger — the household budget planner

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/xb1jaa/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/xb1jaa/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

An entry for the [best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457)
bounty on make.fun. A working budget planner that runs entirely from its own
static files — no account, no network, nothing leaves the browser.

## What it is

**Hearth Ledger** plans one fictional household's month — the Alvarez family,
November 2026 — and every figure is editable, so it plans yours too:

- **Dashboard** — take-home pay, planned spending, planned saving and what's
  left, a donut of spending by category, a twelve-month running-balance line,
  the five biggest slices, bills landing this month, and savings-goal progress.
- **Planner** — the working calculator: income and expense lines you can edit,
  add or remove, a monthly/annual switch, needs-vs-wants split, and a live
  "does it add up?" summary. Change any number and every total, chart and
  finish date updates at once.
- **Categories** — eight buckets with totals, shares and the biggest line in each.
- **Goals** — three savings goals (emergency fund, holiday, car deposit) with
  editable targets, saved amounts and monthly contributions, and a finish date
  worked out live from the numbers.
- **Guide** — the 50 / 30 / 20 rule scored against this household, where the
  average household's money goes (U.S. Bureau of Labor Statistics, Consumer
  Expenditure Survey 2023), and six habits that keep a budget alive.

## Run it

Serve `app/` with any static server and open `index.html`:

```sh
python3 -m http.server 8080 --directory app
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
into the output directory and writes `dossier.json` with the vendored
make.fun library in `vendor/makefun-frontend.ts`.

## Layout

- `app/index.html` — the shell: header, navigation, footer
- `app/style.css` — the whole look
- `app/data.js` — the example household's figures and the Guide's reference numbers
- `app/charts.js` — hand-drawn SVG charts (donut, balance line, bars, progress)
- `app/views.js` — one renderer per page
- `app/main.js` — state, hash router and every interaction
- `screenshots/` — four real renders of the site (see `shots.json`)
