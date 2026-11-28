// main.js — bootstrap and rendering for BLACK FRIDAY CHECK.
// Routes (hash only, no server needed):
//   #/                  the grid, filters read from the hash query
//   #/?cat=TV&sort=pct  the grid with a filter applied
//   #/deal/<id>         one deal's detail page
// Everything renders from DEALS in data.js; the filter bar, the hero row,
// the grid and the detail page are all plain DOM built here.

import { DEALS, META } from "./data.js";
import { pctOff, money, saveAmount, SIGNAL_TEXT, SORTS } from "./signal.js";
import {
  stateFromHash,
  stateToHash,
  dealIdFromHash,
  applyFilters,
  distinctStores,
  distinctCategories,
  countNewLows,
} from "./filters.js";
import { buildComparison, bestSeenLine } from "./compare.js";
import { categoryIcon } from "./icons.js";

const root = document.getElementById("app");

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function perLabel(deal) {
  return deal.per === "mo" ? "/mo" : "";
}

function signalBadge(deal) {
  const cls =
    deal.signal === "NEW LOW" ? "sig-newlow" :
    deal.signal === "STRONG" ? "sig-strong" :
    deal.signal === "ROUTINE" ? "sig-routine" :
    "sig-inflated";
  return '<span class="sig ' + cls + '">' + esc(deal.signal) + "</span>";
}

function totalSavings() {
  return DEALS.reduce((sum, d) => sum + saveAmount(d), 0);
}

function fmtTotal(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function dealCard(deal) {
  const pct = pctOff(deal);
  return (
    '<article class="card" data-id="' + deal.id + '">' +
    '<div class="card-top">' +
    '<span class="card-icon">' + categoryIcon(deal.cat) + "</span>" +
    '<span class="card-cat">' + esc(deal.cat) + " · " + esc(deal.store) + "</span>" +
    '<span class="pct-badge">−' + pct + "%</span>" +
    "</div>" +
    '<h3 class="card-name"><a href="#/deal/' + deal.id + '">' + esc(deal.name) + "</a></h3>" +
    '<div class="card-price"><span class="sale">' + money(deal.sale) + perLabel(deal) + "</span>" +
    '<span class="usual"><s>' + money(deal.usual) + perLabel(deal) + "</s> · save " + money(saveAmount(deal)) + "</span></div>" +
    '<div class="card-signal">' + signalBadge(deal) + "</div>" +
    '<div class="card-checked">Checked ' + esc(META.checkedShort) + " · " + esc(deal.source) + "</div>" +
    '<a class="card-link" href="' + esc(deal.link) + '" target="_blank" rel="noopener">View deal at ' + esc(deal.store) + " →</a>" +
    "</article>"
  );
}

function heroCard(deal) {
  const pct = pctOff(deal);
  return (
    '<article class="hero-card" data-id="' + deal.id + '">' +
    '<div class="hero-badge-row"><span class="pct-badge big">−' + pct + "%</span>" + signalBadge(deal) + "</div>" +
    '<h3 class="hero-name"><a href="#/deal/' + deal.id + '">' + esc(deal.name) + "</a></h3>" +
    '<div class="hero-store">' + esc(deal.store) + "</div>" +
    '<div class="hero-price"><span class="sale">' + money(deal.sale) + perLabel(deal) + "</span>" +
    '<span class="usual"><s>' + money(deal.usual) + perLabel(deal) + "</s> · save " + money(saveAmount(deal)) + "</span></div>" +
    "</article>"
  );
}

function filterBar(state) {
  const cats = distinctCategories(DEALS);
  const stores = distinctStores(DEALS);
  const chips = ["All", ...cats]
    .map(
      (c) =>
        '<button class="chip' + (state.cat === c ? " active" : "") + '" data-cat="' + esc(c) + '">' + esc(c) + "</button>"
    )
    .join("");
  const storeOpts = ["All", ...stores]
    .map((s) => '<option value="' + esc(s) + '"' + (state.store === s ? " selected" : "") + ">" + esc(s) + "</option>")
    .join("");
  const sortOpts = Object.entries(SORTS)
    .map(([k, v]) => '<option value="' + k + '"' + (state.sort === k ? " selected" : "") + ">" + esc(v.label) + "</option>")
    .join("");
  const minOpts = [0, 25, 40, 50]
    .map(
      (m) =>
        '<option value="' + m + '"' + (state.minPct === m ? " selected" : "") + ">" +
        (m === 0 ? "Any discount" : m + "% off or more") + "</option>"
    )
    .join("");
  return (
    '<div class="filters">' +
    '<input id="q" type="search" placeholder="Search deals — try “airpods”…" value="' + esc(state.q) + '" aria-label="Search deals">' +
    '<div class="chips" id="cat-chips">' + chips + "</div>" +
    '<div class="filter-row">' +
    '<label>Store <select id="store">' + storeOpts + "</select></label>" +
    '<label>Discount <select id="minpct">' + minOpts + "</select></label>" +
    '<label>Sort <select id="sort">' + sortOpts + "</select></label>" +
    "</div>" +
    "</div>"
  );
}

function renderGrid() {
  const state = stateFromHash(location.hash);
  const filtered = applyFilters(DEALS, state);
  const newLows = DEALS.filter((d) => d.signal === "NEW LOW").sort((a, b) => pctOff(b) - pctOff(a));
  const hero = newLows.slice(0, 3);
  const stores = distinctStores(DEALS).length;
  // The hero highlights the three strongest new lows of the whole site, so
  // it only shows on the unfiltered grid: with a filter active it would
  // show deals the filter excludes, which reads as a broken filter.
  const unfiltered = state.cat === "All" && state.store === "All" && state.minPct === 0 && !state.q;
  const heroHtml = unfiltered
    ? '<section class="hero"><h2>Lowest prices of the day</h2><div class="hero-row">' +
      hero.map(heroCard).join("") +
      "</div></section>"
    : "";
  const html =
    '<header class="site-head">' +
    '<div class="brand"><span class="brand-mark">BF</span><div><h1>' + esc(META.name) + "</h1>" +
    '<p class="tagline">' + esc(META.tagline) + "</p></div></div>" +
    '<div class="head-stats"><strong>' + DEALS.length + " deals</strong> · <strong>" + stores + " stores</strong> · <strong>" + fmtTotal(totalSavings()) + "</strong> saved · checked " + esc(META.checked) + "</div>" +
    "</header>" +
    filterBar(state) +
    heroHtml +
    '<div class="count">Showing ' + filtered.length + " of " + DEALS.length + " deals · " + countNewLows(DEALS) + " new lows</div>" +
    '<main class="grid">' + filtered.map(dealCard).join("") + "</main>" +
    (filtered.length === 0 ? '<p class="empty">No deals match that search. Clear a filter and try again.</p>' : "") +
    howWeCheck() +
    siteFoot();
  root.innerHTML = html;
  wireGrid(state);
}

function howWeCheck() {
  return (
    '<section class="how"><h2>How we check a deal</h2>' +
    "<p>" + esc(META.method) + "</p>" +
    '<ul class="signals">' +
    Object.entries(SIGNAL_TEXT)
      .map(([k, v]) => "<li><strong>" + esc(k) + "</strong> — " + esc(v) + "</li>")
      .join("") +
    "</ul>" +
    "<p>Prices change fast on Black Friday. Re-check the store page before you buy — the link on each card opens the product itself.</p>" +
    "</section>"
  );
}

function siteFoot() {
  return (
    '<footer class="site-foot"><p>' + esc(META.name) + " · " + DEALS.length + " deals checked " + esc(META.checked) +
    ". Prices are in US dollars; streaming prices are per month. Store links open the product at its store.</p></footer>"
  );
}

function wireGrid(state) {
  const q = document.getElementById("q");
  const store = document.getElementById("store");
  const minpct = document.getElementById("minpct");
  const sort = document.getElementById("sort");
  const push = () => {
    const next = {
      q: q.value.trim(),
      cat: state.cat,
      store: store.value,
      minPct: parseInt(minpct.value, 10) || 0,
      sort: sort.value,
    };
    history.replaceState(null, "", stateToHash(next));
    renderGrid();
    const q2 = document.getElementById("q");
    if (q2 && document.activeElement === q) {
      q2.focus();
      q2.setSelectionRange(q2.value.length, q2.value.length);
    }
  };
  q.addEventListener("input", push);
  store.addEventListener("change", push);
  minpct.addEventListener("change", push);
  sort.addEventListener("change", push);
  document.querySelectorAll("#cat-chips .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.cat = chip.dataset.cat;
      history.replaceState(null, "", stateToHash({ ...state, q: q.value.trim(), store: store.value, minPct: parseInt(minpct.value, 10) || 0, sort: sort.value }));
      renderGrid();
    });
  });
}

function renderDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  if (!deal) {
    root.innerHTML = '<p class="empty">That deal is not on this site. <a href="#/">Back to all deals</a></p>';
    return;
  }
  const pct = pctOff(deal);
  const rows = buildComparison(deal);
  const table = rows
    .map(
      (r) =>
        "<tr><td><strong>" + esc(r.store) + "</strong></td>" +
        "<td><strong>" + money(r.price) + (r.per === "mo" ? "/mo" : "") + "</strong> <s>" + money(r.usual) + (r.per === "mo" ? "/mo" : "") + "</s></td>" +
        "<td>−" + r.pct + "%</td>" +
        "<td>" + esc(r.signal) + "</td>" +
        "<td>" + esc(r.note) + "</td>" +
        "<td>" + (r.link ? '<a href="' + esc(r.link) + '" target="_blank" rel="noopener">Open product →</a>' : "—") + "</td></tr>"
    )
    .join("");
  const related = DEALS.filter((d) => d.cat === deal.cat && d.id !== deal.id).slice(0, 3);
  root.innerHTML =
    '<header class="site-head"><div class="brand"><span class="brand-mark">BF</span><div><h1>' + esc(META.name) + "</h1>" +
    '<p class="tagline">' + esc(META.tagline) + "</p></div></div>" +
    '<div class="head-stats"><strong>' + DEALS.length + " deals</strong> · <strong>" + fmtTotal(totalSavings()) + "</strong> saved · checked " + esc(META.checked) + "</div></header>" +
    '<p class="back"><a href="#/">← All deals</a></p>' +
    '<article class="detail">' +
    '<div class="detail-top"><span class="card-icon">' + categoryIcon(deal.cat) + "</span>" +
    '<div><span class="card-cat">' + esc(deal.cat) + " · " + esc(deal.store) + "</span>" +
    '<h2>' + esc(deal.name) + "</h2></div></div>" +
    '<div class="detail-price"><span class="sale big">' + money(deal.sale) + perLabel(deal) + "</span>" +
    '<span class="usual"><s>' + money(deal.usual) + perLabel(deal) + "</s> · save " + money(saveAmount(deal)) + "</span>" +
    '<span class="pct-badge big">−' + pct + "%</span>" + signalBadge(deal) + "</div>" +
    '<p class="detail-evidence">' + esc(deal.evidence) + "</p>" +
    '<p class="detail-signal">' + esc(SIGNAL_TEXT[deal.signal] || "") + "</p>" +
    (deal.terms ? '<p class="detail-terms"><strong>Terms:</strong> ' + esc(deal.terms) + "</p>" : "") +
    '<p class="detail-checked">Checked ' + esc(META.checked) + " · Source: " + esc(deal.source) + "</p>" +
    '<a class="cta" href="' + esc(deal.link) + '" target="_blank" rel="noopener">View deal at ' + esc(deal.store) + " →</a>" +
    "<h3>Same product at other stores</h3>" +
    '<p class="best-seen">' + esc(bestSeenLine(deal)) + "</p>" +
    '<table class="compare"><thead><tr><th>Store</th><th>Price</th><th>Off</th><th>Signal</th><th>What we saw</th><th></th></tr></thead><tbody>' +
    table +
    "</tbody></table>" +
    "</article>" +
    (related.length
      ? '<section class="related"><h3>More ' + esc(deal.cat) + "</h3><div class=\"grid\">" + related.map(dealCard).join("") + "</div></section>"
      : "") +
    howWeCheck() +
    siteFoot();
}

function route() {
  const id = dealIdFromHash(location.hash);
  if (id) renderDetail(id);
  else renderGrid();
}

window.addEventListener("hashchange", route);
route();
