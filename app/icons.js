// icons.js — original category icons for BLACK FRIDAY CHECK.
// Each icon is a small inline SVG drawn from basic shapes (rects, circles,
// paths) in the site's own gold-on-dark palette. No product photos, no brand
// logos, no external images: the icons are part of the code, so they load
// with the page and never touch the network.

const GOLD = "#f2b705";
const DIM = "#8a8a96";

function svg(inner, label) {
  return (
    '<svg viewBox="0 0 64 64" width="44" height="44" role="img" aria-label="' +
    label +
    '" fill="none" stroke="' +
    GOLD +
    '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
    inner +
    "</svg>"
  );
}

const DRAW = {
  TV:
    '<rect x="6" y="12" width="52" height="34" rx="3"/>' +
    '<line x1="20" y1="54" x2="44" y2="54"/>' +
    '<line x1="32" y1="46" x2="32" y2="54"/>' +
    '<polyline points="24,26 30,32 24,38" stroke="' + DIM + '"/>',
  Laptop:
    '<rect x="12" y="12" width="40" height="28" rx="3"/>' +
    '<path d="M6 48 L58 48 L52 40 L12 40 Z"/>' +
    '<line x1="28" y1="30" x2="36" y2="30" stroke="' + DIM + '"/>',
  Audio:
    '<path d="M14 40 a18 18 0 0 1 36 0"/>' +
    '<rect x="10" y="38" width="10" height="16" rx="4"/>' +
    '<rect x="44" y="38" width="10" height="16" rx="4"/>' +
    '<line x1="20" y1="46" x2="20" y2="54" stroke="' + DIM + '"/>' +
    '<line x1="44" y1="46" x2="44" y2="54" stroke="' + DIM + '"/>',
  Gaming:
    '<path d="M18 22 h28 a10 10 0 0 1 9 14 l-3 8 a6 6 0 0 1 -10 2 l-4 -5 h-12 l-4 5 a6 6 0 0 1 -10 -2 l-3 -8 a10 10 0 0 1 9 -14 Z"/>' +
    '<path d="M24 30 v8 M20 34 h8" stroke="' + DIM + '"/>' +
    '<circle cx="42" cy="31" r="1.6" fill="' + DIM + '" stroke="none"/>' +
    '<circle cx="47" cy="36" r="1.6" fill="' + DIM + '" stroke="none"/>',
  "Smart Home":
    '<path d="M10 32 L32 12 L54 32"/>' +
    '<path d="M16 30 v20 h32 v-20"/>' +
    '<rect x="27" y="38" width="10" height="12" rx="1" stroke="' + DIM + '"/>',
  Vacuum:
    '<rect x="10" y="16" width="26" height="18" rx="4"/>' +
    '<path d="M36 22 h8 a6 6 0 0 1 0 12 h-8"/>' +
    '<path d="M18 34 v8 a4 4 0 0 0 4 4 h20" stroke="' + DIM + '"/>' +
    '<circle cx="46" cy="48" r="4" stroke="' + DIM + '"/>',
  Wearables:
    '<rect x="24" y="8" width="16" height="10" rx="2"/>' +
    '<rect x="24" y="46" width="16" height="10" rx="2"/>' +
    '<rect x="18" y="18" width="28" height="28" rx="7"/>' +
    '<line x1="32" y1="26" x2="32" y2="32" stroke="' + DIM + '"/>' +
    '<line x1="32" y1="32" x2="37" y2="35" stroke="' + DIM + '"/>',
  Phone:
    '<rect x="20" y="8" width="24" height="48" rx="4"/>' +
    '<line x1="28" y1="48" x2="36" y2="48" stroke="' + DIM + '"/>' +
    '<rect x="26" y="16" width="12" height="20" rx="1" stroke="' + DIM + '"/>',
  Streaming:
    '<rect x="8" y="14" width="48" height="36" rx="4"/>' +
    '<polygon points="26,24 26,40 40,32" fill="' + GOLD + '" stroke="none"/>' +
    '<line x1="14" y1="56" x2="50" y2="56" stroke="' + DIM + '"/>',
  Storage:
    '<rect x="10" y="16" width="44" height="32" rx="4"/>' +
    '<rect x="16" y="22" width="20" height="12" rx="1" stroke="' + DIM + '"/>' +
    '<circle cx="46" cy="28" r="2" stroke="' + DIM + '"/>',
  Desktop:
    '<rect x="8" y="10" width="48" height="32" rx="3"/>' +
    '<line x1="32" y1="42" x2="32" y2="50"/>' +
    '<line x1="22" y1="50" x2="42" y2="50"/>' +
    '<line x1="16" y1="20" x2="24" y2="20" stroke="' + DIM + '"/>',
};

export function categoryIcon(cat) {
  const inner = DRAW[cat] || DRAW["Smart Home"];
  return svg(inner, cat);
}

export function categoryList() {
  return Object.keys(DRAW);
}
