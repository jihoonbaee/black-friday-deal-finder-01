// Friday Finds — the same product at more than one store.
//
// A few of the board's products were checked at several stores. This file
// holds those side-by-side prices and renders the comparison table, so a
// shopper can see at a glance whether one store is actually cheaper. The
// prices here are the ones the maker read on 28 November 2026 (or on the
// date the note gives); the board's own deal card always carries the price
// the maker checked at the store it links to.

import { money } from "./finder.js";

const COMPARISONS = [
  {
    product: "Sony WH-1000XM6 headphones",
    note: "Same $348 at all three stores — buy wherever you prefer.",
    rows: [
      { store: "Sony", price: 348.0, where: "Sony store page" },
      { store: "Amazon", price: 348.0, where: "CNN and ProductBible" },
      { store: "Best Buy", price: 348.0, where: "CNN and ProductBible" },
    ],
  },
  {
    product: "Samsung 65-inch The Frame TV (2026)",
    note: "Amazon is $2 cheaper; the Best Buy price was checked 28 Nov 2026.",
    rows: [
      { store: "Best Buy", price: 999.99, where: "Best Buy store page" },
      { store: "Amazon", price: 997.99, where: "sammyguru, checked 27 Nov 2026" },
    ],
  },
  {
    product: "Apple AirPods Pro 3",
    note: "Amazon is $20.99 cheaper than Target.",
    rows: [
      { store: "Amazon", price: 149.0, where: "MacRumors roundup" },
      { store: "Target", price: 169.99, where: "DansDeals, 28 Nov 2026" },
    ],
  },
];

function cheapestPrice(rows) {
  return Math.min(...rows.map((row) => row.price));
}

function comparisonBlock(comparison) {
  const cheapest = cheapestPrice(comparison.rows);
  const rows = comparison.rows
    .map(
      (row) => `
      <tr>
        <td>${row.store}${row.price === cheapest ? ' <span class="cheapest-tag">cheapest</span>' : ""}</td>
        <td class="compare-price">${money(row.price)}</td>
        <td class="compare-where">${row.where}</td>
      </tr>`,
    )
    .join("");
  return `
  <div class="compare-block">
    <h3>${comparison.product}</h3>
    <table class="compare-table">
      <thead><tr><th scope="col">Store</th><th scope="col">Price</th><th scope="col">Where read</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="compare-note">${comparison.note}</p>
  </div>`;
}

export function renderComparisons() {
  const section = document.getElementById("compare-list");
  if (!section) return;
  section.innerHTML = COMPARISONS.map(comparisonBlock).join("");
}
