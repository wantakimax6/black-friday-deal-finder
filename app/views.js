// DealRadar — rendering: the deal list, the deal detail page, and the filters.
// Reads the state from the URL hash so every view is a shareable link:
//   #/                                  the full list
//   #/?q=dyson&cat=Vacuums&min=40      the list, filtered
//   #/deal/<id>                         one deal, in full
// Nothing here fetches anything: all data is local.

import { deals } from "./data.js";
import { discountPct, saved, signal, verdict, fmtPrice, fmtChecked } from "./signals.js";

export const CATEGORIES = [...new Set(deals.map((d) => d.category))].sort();
export const STORES = [...new Set(deals.map((d) => d.store))].sort();

const ICONS = {
  TVs: "▣", Laptops: "▤", Audio: "♪", "Phones & Wearables": "◉",
  Gaming: "✦", "Smart Home": "⌂", Vacuums: "≋", Kitchen: "♨",
  Toys: "♦", Beauty: "✿", Home: "▦", Gifts: "🎁",
};

export function iconFor(category) {
  return ICONS[category] || "•";
}

export function parseHash() {
  const raw = location.hash.replace(/^#/, "") || "/";
  const [pathPart, queryPart] = raw.split("?");
  const params = new URLSearchParams(queryPart || "");
  return {
    path: pathPart,
    q: params.get("q") || "",
    cat: params.get("cat") || "",
    store: params.get("store") || "",
    min: parseInt(params.get("min") || "0", 10) || 0,
    sig: params.get("sig") || "",
    sort: params.get("sort") || "discount",
  };
}

export function stateToHash(state) {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.cat) p.set("cat", state.cat);
  if (state.store) p.set("store", state.store);
  if (state.min) p.set("min", String(state.min));
  if (state.sig) p.set("sig", state.sig);
  if (state.sort && state.sort !== "discount") p.set("sort", state.sort);
  const qs = p.toString();
  return "#/" + (qs ? "?" + qs : "");
}

export function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (discountPct(d) < state.min) return false;
    if (state.sig && signal(d).key !== state.sig) return false;
    return true;
  });
  const by = {
    discount: (a, b) => discountPct(b) - discountPct(a) || saved(b) - saved(a),
    saved: (a, b) => saved(b) - saved(a),
    price: (a, b) => a.price - b.price,
    name: (a, b) => a.title.localeCompare(b.title),
  }[state.sort] || ((a, b) => discountPct(b) - discountPct(a));
  return [...list].sort(by);
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function cardHTML(d) {
  const s = signal(d);
  const pct = discountPct(d);
  return (
    '<article class="card">' +
    '<div class="card-top"><span class="cat">' + iconFor(d.category) + " " + esc(d.category) + "</span>" +
    '<span class="store">' + esc(d.store) + "</span></div>" +
    '<h3><a href="#/deal/' + d.id + '">' + esc(d.title) + "</a></h3>" +
    '<div class="prices"><span class="now">' + fmtPrice(d.price) + "</span>" +
    '<span class="was">' + fmtPrice(d.was) + "</span>" +
    '<span class="off">−' + pct + "%</span></div>" +
    '<div class="saved">You save ' + fmtPrice(saved(d)) + "</div>" +
    '<div class="signal ' + s.cls + '">' + s.label + "</div>" +
    '<p class="note">' + esc(d.note) + "</p>" +
    '<div class="meta">Checked ' + fmtChecked(d.checked) + "<br>Source: " + esc(d.source) + "</div>" +
    '<a class="cta" href="' + esc(d.url) + '" target="_blank" rel="noopener">View at ' + esc(d.store) + " ↗</a>" +
    "</article>"
  );
}

export function listHTML(state) {
  const list = applyFilters(state);
  const maxPct = Math.max(...deals.map(discountPct));
  const totalSaved = deals.reduce((t, d) => t + saved(d), 0);
  const stores = new Set(deals.map((d) => d.store)).size;
  const head =
    '<section class="stats">' +
    '<div><b>' + deals.length + '</b><span>verified deals</span></div>' +
    '<div><b>' + stores + '</b><span>stores</span></div>' +
    '<div><b>−' + maxPct + '%</b><span>deepest cut</span></div>' +
    '<div><b>$' + Math.round(totalSaved).toLocaleString("en-US") + '</b><span>total savings</span></div>' +
    "</section>" +
    '<p class="count">' + list.length + " deal" + (list.length === 1 ? "" : "s") +
    (state.q || state.cat || state.store || state.min || state.sig
      ? " match your filters"
      : " live now, sorted by biggest discount") +
    "</p>";
  if (!list.length) {
    return head + '<p class="empty">No deals match. Try clearing a filter — the full list is ' + deals.length + " deals.</p>";
  }
  return head + '<div class="grid">' + list.map(cardHTML).join("") + "</div>";
}

export function detailHTML(id) {
  const d = deals.find((x) => x.id === id);
  if (!d) {
    return '<p class="empty">That deal is not on the board. <a href="#/">Back to all deals</a>.</p>';
  }
  const s = signal(d);
  const pct = discountPct(d);
  const related = deals
    .filter((x) => x.category === d.category && x.id !== d.id)
    .sort((a, b) => discountPct(b) - discountPct(a))
    .slice(0, 4);
  return (
    '<p class="back"><a href="#/">← All deals</a></p>' +
    '<article class="detail">' +
    '<div class="card-top"><span class="cat">' + iconFor(d.category) + " " + esc(d.category) + "</span>" +
    '<span class="store">' + esc(d.store) + "</span></div>" +
    "<h2>" + esc(d.title) + "</h2>" +
    '<div class="prices big"><span class="now">' + fmtPrice(d.price) + "</span>" +
    '<span class="was">' + fmtPrice(d.was) + "</span>" +
    '<span class="off">−' + pct + "%</span></div>" +
    '<div class="saved big">You save ' + fmtPrice(saved(d)) + " (" + pct + "% off list)</div>" +
    '<div class="signal ' + s.cls + '">' + s.label + "</div>" +
    '<div class="verdict"><b>Our verdict.</b> ' + esc(verdict(d)) + "</div>" +
    '<p class="note">' + esc(d.note) + "</p>" +
    '<dl class="facts">' +
    "<dt>Store</dt><dd>" + esc(d.store) + "</dd>" +
    "<dt>Sale price</dt><dd>" + fmtPrice(d.price) + "</dd>" +
    "<dt>Usual price</dt><dd>" + fmtPrice(d.was) + "</dd>" +
    "<dt>Discount</dt><dd>−" + pct + "% — save " + fmtPrice(saved(d)) + "</dd>" +
    "<dt>Price checked</dt><dd>" + fmtChecked(d.checked) + "</dd>" +
    "<dt>Where it was read</dt><dd>" + esc(d.source) + "</dd>" +
    "</dl>" +
    '<a class="cta big" href="' + esc(d.url) + '" target="_blank" rel="noopener">View this deal at ' + esc(d.store) + " ↗</a>" +
    '<p class="warn">Prices can change or sell out. Check the price at the store before you buy.</p>' +
    "</article>" +
    (related.length
      ? "<h3 class=\"rel-head\">More in " + esc(d.category) + "</h3>" +
        '<div class="grid">' + related.map(cardHTML).join("") + "</div>"
      : "")
  );
}
