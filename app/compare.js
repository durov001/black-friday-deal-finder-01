// compare.js — the same product across stores, for BLACK FRIDAY CHECK.
// Each deal row is one store's price for one product. Some products were
// also checked at other stores; those sightings live on the deal's `also`
// list (store, price, note, and a link when a verified product page was
// found) and are shown beside the linked store, with their evidence.
// A sighting without a link is plain text — a link that does not open
// the product would be worse than none.
// buildComparison returns every row a shopper can act on or learn from:
// the linked store first, then the checked-elsewhere sightings.

import { pctOff, money } from "./signal.js";
import { META } from "./data.js";

export function buildComparison(deal) {
  const rows = [
    {
      store: deal.store,
      price: deal.sale,
      usual: deal.usual,
      per: deal.per,
      pct: pctOff(deal),
      signal: deal.signal,
      link: deal.link,
      note: "Buy here — product page checked " + META.checkedShort,
    },
  ];
  for (const a of deal.also || []) {
    rows.push({
      store: a.store,
      price: a.price,
      usual: deal.usual,
      per: deal.per,
      pct: Math.round((1 - a.price / deal.usual) * 100),
      signal: a.price <= deal.sale ? "NEW LOW" : "STRONG",
      link: a.link || null,
      note: a.note,
    });
  }
  return rows;
}

// The cheapest price seen for this product, across every store checked.
export function bestSeenPrice(deal) {
  let best = { store: deal.store, price: deal.sale, linked: true };
  for (const a of deal.also || []) {
    if (a.price < best.price) best = { store: a.store, price: a.price, linked: !!a.link };
  }
  return best;
}

// One line for the detail page: "Best seen: $149 at Walmart (linked)".
export function bestSeenLine(deal) {
  const best = bestSeenPrice(deal);
  const total = 1 + (deal.also || []).length;
  if (total < 2) return "Checked at 1 store.";
  return (
    "Best seen: " +
    money(best.price) +
    " at " +
    best.store +
    (best.linked ? " (linked below)" : " (checked, no product link found)") +
    " — " +
    total +
    " stores checked."
  );
}
