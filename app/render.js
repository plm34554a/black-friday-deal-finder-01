// Rendering: turns deals into page HTML. Every deal card shows the same
// seven facts — product, store, sale price, usual price, discount, check
// time and the store link — plus the honest verdict and its evidence, so a
// shopper can act on a card without opening anything else.

import { CHECKED_AT } from './deals.js';
import { discountOf, savingOf } from './filters.js';

export function money(amount) {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

const VERDICT_LABEL = {
  'new-low': 'New low',
  strong: 'Strong price',
  modest: 'Modest cut',
};

const STORE_CLASS = {
  Amazon: 'store-amazon',
  'Best Buy': 'store-bestbuy',
  Walmart: 'store-walmart',
  Target: 'store-target',
};

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function dealCard(deal) {
  const pct = discountOf(deal);
  const saved = savingOf(deal);
  return `<article class="card" data-id="${deal.id}">
    <div class="card-top">
      <span class="chip chip-cat">${escapeHtml(deal.category)}</span>
      <span class="chip chip-store ${STORE_CLASS[deal.store] ?? ''}">${escapeHtml(deal.store)}</span>
      <span class="chip chip-verdict verdict-${deal.verdict}">${VERDICT_LABEL[deal.verdict]}</span>
    </div>
    <h3 class="card-name">${escapeHtml(deal.name)}</h3>
    <p class="card-prices">
      <span class="sale">${money(deal.sale)}</span>
      <span class="usual"><s>${money(deal.usual)}</s></span>
      <span class="pct">-${pct}%</span>
    </p>
    <p class="card-save">You save ${money(saved)}</p>
    <p class="card-evidence">${escapeHtml(deal.evidence)}</p>
    <p class="card-meta">Checked ${escapeHtml(CHECKED_AT)} &middot; Source: ${escapeHtml(deal.source)}</p>
    <a class="card-link" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} &rarr;</a>
  </article>`;
}

export function renderDeals(root, deals) {
  if (deals.length === 0) {
    root.innerHTML = `<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>`;
    return;
  }
  root.innerHTML = deals.map(dealCard).join('');
}

export function renderCount(node, shown, total) {
  node.textContent =
    shown === total
      ? `Showing all ${total} deals, best discount first`
      : `Showing ${shown} of ${total} deals`;
}

export function renderStats(node, summary) {
  node.innerHTML = `<span><strong>${summary.count}</strong> deals checked</span>
    <span><strong>${summary.newLows}</strong> new lows</span>
    <span><strong>${money(Math.round(summary.totalSaving))}</strong> total savings if you bought one of each</span>
    <span>Best cut: <strong>-${discountOf(summary.best)}%</strong> ${escapeHtml(summary.best.name)}</span>`;
}
