// signal.js — the "is it really a deal" logic for BLACK FRIDAY CHECK.
// The percent off is always computed here from sale and usual, never stored,
// so the number on screen can never disagree with the two prices.
// Signals, in order of strength:
//   NEW LOW  — the lowest price ever seen for this product.
//   STRONG   — a real cut, backed by at least two independent sources.
//   ROUTINE  — a small or long-running cut; still a deal, just an ordinary one.
//   INFLATED — the sale price is above the usual price a buyer could already
//              get elsewhere; shown so shoppers can see the check is honest.
// This build's 51 deals are 17 NEW LOW, 31 STRONG, 2 ROUTINE and
// 1 INFLATED; ROUTINE and INFLATED exist in the code so a weaker deal
// is labelled, never hidden.

export const SIGNAL_ORDER = { "NEW LOW": 0, STRONG: 1, ROUTINE: 2, INFLATED: 3 };

export const SIGNAL_TEXT = {
  "NEW LOW": "New low — the cheapest this product has ever been.",
  STRONG: "Strong price — a real cut, checked against more than one source.",
  ROUTINE: "Routine sale — a cut, but an ordinary one for this product.",
  INFLATED: "Inflated sale — the 'usual' price is higher than what buyers already pay.",
};

// Percent off, rounded to a whole number: 0.5106 -> 51.
export function pctOff(deal) {
  if (!deal.usual || deal.usual <= 0) return 0;
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

// Dollars (or dollars a month) saved.
export function saveAmount(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}

// Money formatting: 229.99 -> "$229.99"; 999 -> "$999"; 4.99 -> "$4.99".
export function money(n) {
  const s = n.toFixed(2);
  return "$" + (s.endsWith(".00") ? s.slice(0, -3) : s);
}

// "Best deals first": strongest signal first, then biggest percent off,
// then biggest saving. Used as the default sort.
export function bestFirst(a, b) {
  const sa = SIGNAL_ORDER[a.signal] ?? 9;
  const sb = SIGNAL_ORDER[b.signal] ?? 9;
  if (sa !== sb) return sa - sb;
  const pa = pctOff(a);
  const pb = pctOff(b);
  if (pa !== pb) return pb - pa;
  return saveAmount(b) - saveAmount(a);
}

export const SORTS = {
  best: { label: "Best deals first", fn: bestFirst },
  pct: { label: "Biggest % off", fn: (a, b) => pctOff(b) - pctOff(a) || bestFirst(a, b) },
  save: { label: "Biggest saving", fn: (a, b) => saveAmount(b) - saveAmount(a) || bestFirst(a, b) },
  low: { label: "Price: low to high", fn: (a, b) => a.sale - b.sale },
  high: { label: "Price: high to low", fn: (a, b) => b.sale - a.sale },
};
