// Boot and wiring: reads the filter state from the URL, builds the
// controls, and re-renders the list whenever the shopper types or picks
// something. The URL is kept in sync so a filtered view can be shared or
// linked to, and the back button works.

import { CATEGORIES, DEALS, STORES } from './deals.js';
import { applyFilters, sortDeals, stateFromSearch, stateToSearch, totals } from './filters.js';
import { renderCount, renderDeals, renderStats } from './render.js';

const grid = document.getElementById('deals');
const countNode = document.getElementById('count');
const statsNode = document.getElementById('stats');
const searchInput = document.getElementById('search');
const categoryRow = document.getElementById('categories');
const storeSelect = document.getElementById('store');
const minSelect = document.getElementById('min-discount');
const sortSelect = document.getElementById('sort');

const state = stateFromSearch(window.location.search);

function buildControls() {
  for (const category of ['All', ...CATEGORIES]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'cat-btn';
    button.textContent = category;
    button.setAttribute('aria-pressed', String(state.category === category));
    button.addEventListener('click', () => {
      state.category = category;
      refresh();
    });
    categoryRow.append(button);
  }
  for (const store of ['All', ...STORES]) {
    const option = document.createElement('option');
    option.value = store;
    option.textContent = store === 'All' ? 'All stores' : store;
    storeSelect.append(option);
  }
  storeSelect.value = state.store;
  minSelect.value = String(state.minDiscount);
  sortSelect.value = state.sort;
  searchInput.value = state.q;
}

function syncControls() {
  for (const button of categoryRow.querySelectorAll('.cat-btn')) {
    button.setAttribute('aria-pressed', String(button.textContent === state.category));
    button.classList.toggle('active', button.textContent === state.category);
  }
  storeSelect.value = state.store;
  minSelect.value = String(state.minDiscount);
  sortSelect.value = state.sort;
}

function refresh() {
  const filtered = applyFilters(DEALS, state);
  const sorted = sortDeals(filtered, state.sort);
  renderDeals(grid, sorted);
  renderCount(countNode, sorted.length, DEALS.length);
  syncControls();
  const next = stateToSearch(state);
  const url = next ? `${window.location.pathname}${next}` : window.location.pathname;
  window.history.replaceState(null, '', url);
}

searchInput.addEventListener('input', () => {
  state.q = searchInput.value;
  refresh();
});
storeSelect.addEventListener('change', () => {
  state.store = storeSelect.value;
  refresh();
});
minSelect.addEventListener('change', () => {
  state.minDiscount = Number(minSelect.value);
  refresh();
});
sortSelect.addEventListener('change', () => {
  state.sort = sortSelect.value;
  refresh();
});

buildControls();
renderStats(statsNode, totals(DEALS));
refresh();
