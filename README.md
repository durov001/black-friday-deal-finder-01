[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/durov001/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/durov001/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# BLACK FRIDAY CHECK — Every deal checked. Every price verified.

A static Black Friday deal finder: 27 real deals, each found and checked by the maker on 27 Nov 2026, with its product, store, link to the product page, sale price, usual price, discount, an honest "is it really a deal" signal, and the time and source of the check. No framework, no build step, no network requests — plain HTML, CSS and ES modules under `app/`, served by any static server.

## What it does

- **Search + filters that work**: text search, category chips (TV, Laptop, Audio, Gaming, Smart Home, Vacuum, Wearables, Phone, Streaming), store and discount filters, and sorting — Best deals first, Biggest % off, Biggest saving, Price low to high / high to low.
- **An honest signal on every deal**: NEW LOW (the lowest price ever seen for the product) or STRONG (a real cut, backed by at least two independent sources). ROUTINE and INFLATED labels exist in the code for weaker deals — this build carries none, and a weak deal would be labelled, never hidden.
- **Same product across stores**: each detail page compares the linked store against every other store the product was checked at, with the evidence for each sighting.
- **Prices that add up**: the percent off is computed from the sale and usual prices at render time, never stored, so it can never drift from the two prices.
- **Phone layout**: the same site, stacked cards and scrolling filter chips at 390 px wide.

## The deals

27 deals across 9 stores (Amazon, Best Buy, Walmart, Sony, Disney+, HBO Max, Apple TV, Paramount+, Audible) and 9 categories, checked 27 Nov 2026, 19:10 WIB. Five are new lows: TCL 65" S4CF ($229.99, −51%), LG 65" C6 OLED ($1,349.99, −21%), AirPods Pro 3 ($149, −40%), Apple Watch SE 3 ($179, −28%) and the Disney+ & Hulu bundle ($4.99/mo, −62%).

Two prices the research first got wrong were corrected against the stores before build: the LG C6's real cut is 21% off Amazon's own struck price of $1,699.99 (not 48% off the $2,699.99 launch price), and the Fire TV Stick 4K Max is $44.99 (not $19.99). Deals with no verifiable product page were left out rather than listed on a search link — 37 candidates were dropped for that reason, including the Mac Mini M6, Bose QuietComfort 2nd Gen and Beats Studio Pro, whose prices were confirmed but whose product pages could not be found.

## Run it

```bash
# serve app/ with any static server, then open http://localhost:8080
python3 -m http.server 8080 --directory app
# or: npx serve app
```

Hash routes: `#/` is the grid (filters live in the hash, e.g. `#/?cat=TV&sort=pct`), `#/deal/<id>` is one deal's detail page.

## Hand in

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` with `buildDossier` from the vendored `vendor/makefun-frontend.ts`. It writes no timestamps and never deletes `/output`, so two runs are byte-identical.

## Layout

```
app/
  index.html   shell
  styles.css   black / gold / red, system fonts only
  data.js      the 27 verified deals + check metadata
  signal.js    percent-off math, signal labels, sort orders
  filters.js   search, category / store / discount filters, hash state
  compare.js   same product across stores
  icons.js     original inline SVG category icons
  main.js      rendering + hash routing
main.ts        entry program (copies app/ + screenshots/, writes dossier.json)
screenshots/  4 real renders of the running site
```
