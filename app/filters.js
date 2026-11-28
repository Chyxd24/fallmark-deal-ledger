// The board's query state: free text, category, store, minimum discount,
// verdict and sort order. Everything lives in the URL hash, so a filtered
// board can be bookmarked, reloaded, or screenshotted from a link.

export const SIGNAL_ORDER = { floor: 3, sharp: 2, fair: 1, routine: 0 };

export const SORTS = [
  { key: 'signal', label: 'Best deal signal' },
  { key: 'discount', label: 'Discount, high to low' },
  { key: 'price', label: 'Price, low to high' },
  { key: 'saving', label: 'Money saved, high to low' },
  { key: 'checked', label: 'Recently checked' }
];

export function emptyQuery() {
  return { q: '', cat: '', store: '', disc: '0', signal: '', sort: 'signal' };
}

export function readQuery(hash) {
  const q = emptyQuery();
  const at = hash.indexOf('?');
  if (at === -1) return q;
  const params = new URLSearchParams(hash.slice(at + 1));
  for (const key of Object.keys(q)) {
    const value = params.get(key);
    if (value !== null) q[key] = value;
  }
  return q;
}

export function writeQuery(query) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (!value || value === '0') continue;
    params.set(key, value);
  }
  const tail = params.toString();
  return tail ? `#/?${tail}` : '#/';
}

/** Case-insensitive match across product, store, category and kind. */
function matchesText(deal, needle) {
  if (!needle) return true;
  const haystack = `${deal.product} ${deal.store} ${deal.category} ${deal.kind} ${deal.option}`.toLowerCase();
  return needle.split(/\s+/).every((word) => haystack.includes(word));
}

export function applyQuery(deals, query) {
  const needle = query.q.trim().toLowerCase();
  const minDisc = Number(query.disc) || 0;
  const out = deals.filter((deal) => {
    if (!matchesText(deal, needle)) return false;
    if (query.cat && deal.category !== query.cat) return false;
    if (query.store && deal.store !== query.store) return false;
    if (query.signal && deal.signal !== query.signal) return false;
    if (deal.discount < minDisc) return false;
    return true;
  });
  return sortDeals(out, query.sort);
}

export function sortDeals(deals, sort) {
  const ranked = deals.slice();
  ranked.sort((a, b) => {
    switch (sort) {
      case 'discount':
        return b.discount - a.discount || a.sale - b.sale;
      case 'price':
        return a.sale - b.sale || b.discount - a.discount;
      case 'saving':
        return (b.usual - b.sale) - (a.usual - a.sale);
      case 'checked':
        return b.checkedAt.localeCompare(a.checkedAt);
      default: {
        const bySignal = (SIGNAL_ORDER[b.signal] ?? 0) - (SIGNAL_ORDER[a.signal] ?? 0);
        return bySignal || b.discount - a.discount || a.sale - b.sale;
      }
    }
  });
  return ranked;
}

export function isFiltered(query) {
  return Boolean(query.q || query.cat || query.store || query.signal || (query.disc && query.disc !== '0'));
}
