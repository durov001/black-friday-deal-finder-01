// filters.js — search, filters and sorting for BLACK FRIDAY CHECK.
// State lives in one object: { q, cat, store, minPct, sort }. The state is
// mirrored into the URL hash (#/?cat=TV&sort=pct) so a filtered view is a
// linkable page, and the app reads the hash on load so screenshots and
// shared links open exactly the view they name.

import { pctOff, SORTS } from "./signal.js";

export const DEFAULT_STATE = { q: "", cat: "All", store: "All", minPct: 0, sort: "best" };

export function stateFromHash(hash) {
  const state = { ...DEFAULT_STATE };
  const raw = (hash || "").replace(/^#\/?/, "");
  if (!raw.startsWith("?")) return state;
  const params = new URLSearchParams(raw.slice(1));
  if (params.get("q")) state.q = params.get("q");
  if (params.get("cat")) state.cat = params.get("cat");
  if (params.get("store")) state.store = params.get("store");
  const min = parseInt(params.get("min") || "0", 10);
  if (!Number.isNaN(min) && min > 0) state.minPct = min;
  if (params.get("sort") && SORTS[params.get("sort")]) state.sort = params.get("sort");
  return state;
}

export function stateToHash(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat && state.cat !== "All") params.set("cat", state.cat);
  if (state.store && state.store !== "All") params.set("store", state.store);
  if (state.minPct > 0) params.set("min", String(state.minPct));
  if (state.sort && state.sort !== "best") params.set("sort", state.sort);
  const s = params.toString();
  return s ? "#/?" + s : "#/";
}

// The deal id of a detail route (#/deal/<id>), or null on the grid route.
export function dealIdFromHash(hash) {
  const m = (hash || "").match(/^#\/deal\/([a-z0-9-]+)/);
  return m ? m[1] : null;
}

export function applyFilters(deals, state) {
  const q = (state.q || "").trim().toLowerCase();
  const out = deals.filter((d) => {
    if (state.cat !== "All" && d.cat !== state.cat) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.minPct > 0 && pctOff(d) < state.minPct) return false;
    if (q) {
      const hay = (d.name + " " + d.store + " " + d.cat).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const sort = SORTS[state.sort] || SORTS.best;
  return out.slice().sort(sort.fn);
}

export function distinctStores(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

export function distinctCategories(deals) {
  return [...new Set(deals.map((d) => d.cat))].sort();
}

export function countNewLows(deals) {
  return deals.filter((d) => d.signal === "NEW LOW").length;
}
