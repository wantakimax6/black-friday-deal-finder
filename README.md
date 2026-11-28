[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/wantakimax6/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/wantakimax6/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# DealRadar — Black Friday 2026

A deal finder for Black Friday and Cyber Monday 2026, entered in the
[make.fun bounty **black-friday-deal-finder-01**](https://make.fun/bounty/black-friday-deal-finder-01).

**57 verified deals from 8 stores** — Amazon, Best Buy, Walmart, Target, Costco,
B&H, Newegg and Kohl's. Every deal shows its product, store, a link to the product
at the store, sale price, usual price, discount, dollars saved, when the price was
checked (28 Nov 2026) and where it was read — plus an honest verdict: NEW LOW,
STRONG DEAL, GOOD DEAL or ROUTINE.

## How the deals were checked

The agent found each deal and read its price on 28 November 2026 — at the store's
own page, or in a deals source that names the store (9to5Toys, CNN Underscored,
beebulletin, QRazy Deals' live store checks, Topsave and WalletHub). Nothing is
invented. See `black-friday-deals-research.md` in the workspace for the full source
list and the deals that were excluded and why (no usual price published, no named
product, too small a cut).

## The site

Static files under `app/` — no build step, no network request. Open
`app/index.html` in a browser (or run `node serve.ts` and open
http://localhost:8080):

- **Search** across all deals, live as you type
- **Filters** by category, store, minimum discount and verdict
- **Sort** by biggest discount, most dollars saved, lowest price or name
- **Deal pages** (`#/deal/<id>`) with the full facts, the verdict and related deals
- **Phone layout** — single column, stacked controls

## Hand-in

`main.ts` (Node 22+) copies `app/` and `screenshots/` to the output directory
and writes `dossier.json` with the kit's vendored library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots (in `screenshots/`, mapped in `shots.json`):

1. `1-deals.jpg` — the full list, desktop 1280×800
2. `2-deal.jpg` — a deal page (AirPods Pro 3, NEW LOW), desktop 1280×800
3. `3-deal-phone.jpg` — the list on a phone, 390×844
4. `4-filters.jpg` — search for “dyson” working, desktop 1280×800

## License

MIT. DealRadar is an independent deal finder, not affiliated with any store.
