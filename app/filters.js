// Search, filter and sort logic for the deal list. Pure functions over the
// deals array: nothing here touches the page, so the rules are easy to test
// and the rendering code stays dumb.

export function discountOf(deal) {
  if (!deal.usual || deal.usual <= deal.sale) return 0;
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

export function savingOf(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}

// The filter state: what the shopper typed and picked. `minDiscount` is a
// percentage (0 = any discount), `sort` is one of the keys sortDeals knows.
export function defaultState() {
  return { q: '', category: 'All', store: 'All', minDiscount: 0, sort: 'discount' };
}

// Read the state back out of the page's query string, so a link can open the
// finder pre-filtered (and a screenshot can show a filter working).
export function stateFromSearch(search) {
  const params = new URLSearchParams(search);
  const state = defaultState();
  state.q = params.get('q') ?? '';
  state.category = params.get('cat') ?? 'All';
  state.store = params.get('store') ?? 'All';
  state.minDiscount = Number(params.get('min') ?? 0) || 0;
  state.sort = params.get('sort') ?? 'discount';
  return state;
}

export function stateToSearch(state) {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.category !== 'All') params.set('cat', state.category);
  if (state.store !== 'All') params.set('store', state.store);
  if (state.minDiscount) params.set('min', String(state.minDiscount));
  if (state.sort !== 'discount') params.set('sort', state.sort);
  const text = params.toString();
  return text ? `?${text}` : '';
}

export function applyFilters(deals, state) {
  const needle = state.q.trim().toLowerCase();
  return deals.filter((deal) => {
    if (state.category !== 'All' && deal.category !== state.category) return false;
    if (state.store !== 'All' && deal.store !== state.store) return false;
    if (discountOf(deal) < state.minDiscount) return false;
    if (needle) {
      const haystack = `${deal.name} ${deal.category} ${deal.store} ${deal.verdict}`.toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });
}

const VERDICT_RANK = { 'new-low': 0, strong: 1, modest: 2 };

export function sortDeals(deals, sort) {
  const sorted = [...deals];
  if (sort === 'discount') {
    sorted.sort((a, b) => discountOf(b) - discountOf(a) || savingOf(b) - savingOf(a));
  } else if (sort === 'saving') {
    sorted.sort((a, b) => savingOf(b) - savingOf(a));
  } else if (sort === 'price-low') {
    sorted.sort((a, b) => a.sale - b.sale);
  } else if (sort === 'price-high') {
    sorted.sort((a, b) => b.sale - a.sale);
  } else if (sort === 'new-low') {
    sorted.sort(
      (a, b) =>
        VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || discountOf(b) - discountOf(a),
    );
  }
  return sorted;
}

// One-line summary numbers for the header strip.
export function totals(deals) {
  const totalSaving = deals.reduce((sum, deal) => sum + savingOf(deal), 0);
  const newLows = deals.filter((deal) => deal.verdict === 'new-low').length;
  const best = deals.reduce((top, deal) =>
    discountOf(deal) > discountOf(top) ? deal : top,
  );
  return { count: deals.length, totalSaving, newLows, best };
}
