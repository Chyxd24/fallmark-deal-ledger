# Fallmark — a Black Friday price ledger

[![Black Friday deal finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Make.fun rank](https://make.fun/badge/black-friday-deal-finder-01/Chyxd24/fallmark-deal-ledger/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Make.fun reward](https://make.fun/badge/black-friday-deal-finder-01/Chyxd24/fallmark-deal-ledger/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

Fallmark is a static Black Friday / Cyber Monday deal ledger built for
[make.fun's black-friday-deal-finder-01 bounty](https://make.fun/c/black-friday-deal-finder-01).
It lists **450 checked deals from 29 stores across 8 categories**, each one read from
that store's own product endpoint at a recorded minute.

## What is on the site

Every deal card carries the seven things a shopper needs:

- the **product** and its variant (size, colour, SKU)
- the **store**, named
- a **link to the product page at that store** (with the variant id)
- the **sale price** and the **usual (compare-at) price** the store itself publishes
- the **discount**, computed from those two numbers
- **when the price was read** (UTC minute) and **where it was read** (the store's
  product endpoint, shown in full on the deal page)

Search matches product, store, category, kind and variant text. Filters cover
category, store, minimum discount and a verdict (floor / sharp / fair / routine), and
sorting covers best signal, discount, price, money saved and most recently checked.
The query lives in the URL hash, so any filtered board can be linked or reloaded.

## How each deal was checked

Deals were read from Shopify's public per-product endpoint on each store's own domain
(`/products/<handle>.js`), which returns the live variant price and the compare-at
price the store publishes. Each read is stamped with its UTC time and stored with the
endpoint URL. Nothing on the site is fetched at run time: the rows live in
`app/deals.data.min.js` and the page renders from that module alone.

## The "is it really a deal" signal

A discount alone does not make a deal, so each price is placed against the store's
whole priced catalogue read the same morning (57,401 priced variants across the twenty-nine
stores):

- **Floor price** — the sale price sits in the cheapest few percent of that store's
  catalogue and the cut is deep.
- **Sharp cut** — the cut is deeper than nearly every discount that store runs.
- **Fair cut** — a real markdown, in line with the store's usual depth.
- **Routine** — a sale, but no better than the store's everyday markdown. Shown so a
  shopper can see it is not special.

Each card prints the evidence behind its verdict ("cheapest 1.8% of the 5,505 priced
variants at this store, at 75% off"), and the deal page repeats it as two percentiles.

## Layout

```
app/                 the site: plain ES modules, one stylesheet, no build step
  index.html         the shell: masthead, controls, board, detail, method
  app.css            one stylesheet, mobile-first, paper-and-ink palette
  deals.data.min.js  the 450 checked deals, one row each
  format.js          money, percent and UTC time formatting
  filters.js         query state, filtering and sorting
  cards.js           the deal card
  detail.js          the single-deal page
  app.js             controller: data, controls, routing
screenshots/         four real renders of the site (desktop, filtered, detail, phone)
main.ts              copies app/ + screenshots/ to /output and writes dossier.json
serve.ts             local static server for app/
vendor/              the kit's makefun-frontend.ts, unchanged
```

## Running it

```
node serve.ts                 # http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
