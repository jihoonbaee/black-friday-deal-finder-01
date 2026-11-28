// Friday Finds — the finder itself.
//
// Reads the deals from deals.js, renders the cards, and wires up the search
// box, the category / store / discount filters and the sort control. The
// current search and filters are read from the page's query string on load
// (so a filtered view has its own link) and written back as the shopper
// changes them. Nothing here fetches anything: every deal is already in
// deals.js, and the only links out are the store links on the cards.

import { CATEGORIES, CHECKED_LABEL, DEALS, STORES } from "./deals.js";
import { renderComparisons } from "./compare.js";

const grid = document.getElementById("deal-grid");
const countLine = document.getElementById("result-count");
const searchBox = document.getElementById("search");
const categoryBox = document.getElementById("category");
const storeBox = document.getElementById("store");
const discountBox = document.getElementById("min-discount");
const sortBox = document.getElementById("sort");
const statsLine = document.getElementById("stats-line");

export function money(amount) {
  return "$" + amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function discountOf(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function savingsOf(deal) {
  return deal.usual - deal.sale;
}

function signalLabel(deal) {
  return deal.signal === "new-low" ? "NEW LOW" : "STRONG PRICE";
}

function dealCard(deal) {
  const pct = discountOf(deal);
  const note = deal.note
    ? `<p class="deal-note">${deal.note}</p>`
    : "";
  return `
  <article class="deal-card" data-id="${deal.id}">
    <div class="card-top">
      <span class="signal signal-${deal.signal}">${signalLabel(deal)}</span>
      <span class="discount-badge">−${pct}%</span>
    </div>
    <h2 class="deal-name">${deal.name}</h2>
    <p class="deal-detail">${deal.detail}</p>
    <p class="deal-store">${deal.store} <span class="deal-category">${deal.category}</span></p>
    <p class="deal-prices">
      <span class="sale-price">${money(deal.sale)}</span>
      <span class="usual-price">${money(deal.usual)}</span>
      <span class="save-amount">save ${money(savingsOf(deal))}</span>
    </p>
    <p class="signal-note">${deal.signalNote}</p>
    <p class="checked-line">Checked ${CHECKED_LABEL}</p>
    <p class="source-line">Source: ${deal.source}</p>
    ${note}
    <a class="store-link" href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store} →</a>
  </article>`;
}

function readState() {
  const params = new URLSearchParams(location.search);
  return {
    q: params.get("q") || "",
    category: params.get("category") || "all",
    store: params.get("store") || "all",
    minDiscount: Number(params.get("min") || 0),
    sort: params.get("sort") || "best",
  };
}

function writeState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category !== "all") params.set("category", state.category);
  if (state.store !== "all") params.set("store", state.store);
  if (state.minDiscount) params.set("min", String(state.minDiscount));
  if (state.sort !== "best") params.set("sort", state.sort);
  const query = params.toString();
  history.replaceState(null, "", query ? `?${query}` : location.pathname);
}

function applyFilters(state) {
  const needle = state.q.trim().toLowerCase();
  return DEALS.filter((deal) => {
    if (state.category !== "all" && deal.category !== state.category) return false;
    if (state.store !== "all" && deal.store !== state.store) return false;
    if (discountOf(deal) < state.minDiscount) return false;
    if (!needle) return true;
    const haystack = `${deal.name} ${deal.detail} ${deal.store} ${deal.category}`.toLowerCase();
    return needle.split(/\s+/).every((word) => haystack.includes(word));
  });
}

function applySort(deals, sort) {
  const sorted = [...deals];
  if (sort === "savings") {
    sorted.sort((a, b) => savingsOf(b) - savingsOf(a));
  } else if (sort === "price-asc") {
    sorted.sort((a, b) => a.sale - b.sale);
  } else if (sort === "price-desc") {
    sorted.sort((a, b) => b.sale - a.sale);
  } else if (sort === "name") {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    sorted.sort((a, b) => discountOf(b) - discountOf(a) || savingsOf(b) - savingsOf(a));
  }
  return sorted;
}

function currentState() {
  return {
    q: searchBox.value,
    category: categoryBox.value,
    store: storeBox.value,
    minDiscount: Number(discountBox.value),
    sort: sortBox.value,
  };
}

function render() {
  window.__shotReady = false;
  const state = currentState();
  const shown = applySort(applyFilters(state), state.sort);
  grid.innerHTML = shown.length
    ? shown.map(dealCard).join("")
    : `<p class="empty-state">No deals match those filters. <button id="clear-filters" type="button">Clear all filters</button></p>`;
  const clearButton = document.getElementById("clear-filters");
  if (clearButton) {
    clearButton.addEventListener("click", () => {
      searchBox.value = "";
      categoryBox.value = "all";
      storeBox.value = "all";
      discountBox.value = "0";
      sortBox.value = "best";
      render();
    });
  }
  countLine.textContent =
    shown.length === DEALS.length
      ? `Showing all ${DEALS.length} deals`
      : `Showing ${shown.length} of ${DEALS.length} deals`;
  writeState(state);
  window.__shotReady = true;
}

function fillSelect(select, options, allLabel) {
  select.innerHTML =
    `<option value="all">${allLabel}</option>` +
    options.map((option) => `<option value="${option}">${option}</option>`).join("");
}

function init() {
  fillSelect(categoryBox, CATEGORIES, "All categories");
  fillSelect(storeBox, STORES, "All stores");
  countLine.setAttribute("aria-live", "polite");
  const state = readState();
  searchBox.value = state.q;
  categoryBox.value = state.category;
  storeBox.value = state.store;
  discountBox.value = String(state.minDiscount);
  sortBox.value = state.sort;
  const newLows = DEALS.filter((deal) => deal.signal === "new-low").length;
  statsLine.textContent =
    `${DEALS.length} deals · ${STORES.length} stores · ${newLows} new lows · prices checked ${CHECKED_LABEL}`;
  for (const control of [searchBox, categoryBox, storeBox, discountBox, sortBox]) {
    control.addEventListener(control === searchBox ? "input" : "change", render);
  }
  renderComparisons();
  render();
}

init();
