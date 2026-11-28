// Fallmark's controller: builds the deal objects once, wires the search and
// filter controls to the URL hash, and paints either the board or one deal's
// sheet. All of it reads from the modules beside it -- no fetch, no network.

import { R, S, C, M } from './deals.data.min.js';
import { money, money0, pct, stamp, integer, esc } from './format.js';
import { emptyQuery, readQuery, writeQuery, applyQuery, isFiltered } from './filters.js';
import { cardHTML } from './cards.js';
import { detailHTML } from './detail.js';
import { VERDICTS, MEANING } from './verdicts.js';

const FIELDS = ['id', 'product', 'store', 'domain', 'category', 'kind', 'option', 'sale', 'usual', 'discount', 'url', 'readUrl', 'checkedAt', 'signal', 'signalLabel', 'why', 'pricePct', 'discPct', 'available'];
const STORE_FIELDS = ['name', 'domain', 'root', 'deals', 'priced', 'discounted', 'median', 'checkedAt'];

const deals = R.map((row) => {
  const deal = {};
  FIELDS.forEach((field, index) => { deal[field] = row[index]; });
  deal.saving = deal.usual - deal.sale;
  return deal;
});
const stores = S.map((row) => {
  const store = {};
  STORE_FIELDS.forEach((field, index) => { store[field] = row[index]; });
  return store;
});
const storeByDomain = new Map(stores.map((store) => [store.domain, store]));
const dealById = new Map(deals.map((deal) => [deal.id, deal]));
const categories = C.map((row) => ({ name: row[0], deals: row[1] }));
const meta = {
  generatedAt: M[0], from: M[1], to: M[2], total: M[3], storeCount: M[4],
  categoryCount: M[5], medianDiscount: M[6], priced: M[7], discounted: M[8]
};

const ui = {
  date: document.getElementById('dateline'),
  stats: document.getElementById('masthead-stats'),
  q: document.getElementById('q'),
  cat: document.getElementById('cat'),
  store: document.getElementById('store'),
  disc: document.getElementById('disc'),
  sort: document.getElementById('sort'),
  verdicts: document.getElementById('verdicts'),
  resultline: document.getElementById('resultline'),
  reset: document.getElementById('reset'),
  board: document.getElementById('board'),
  detail: document.getElementById('detail'),
  methodNote: document.getElementById('method-note')
};

let query = emptyQuery();

function countBy(key) {
  const counts = new Map();
  for (const deal of deals) counts.set(deal[key], (counts.get(deal[key]) || 0) + 1);
  return counts;
}

function paintMasthead() {
  ui.date.textContent = `Prices read ${stamp(meta.from)}`;
  const stats = [
    [integer(meta.total), 'deals'],
    [integer(meta.storeCount), 'stores'],
    [integer(meta.categoryCount), 'categories'],
    [pct(meta.medianDiscount), 'median cut'],
    [integer(meta.priced), 'variants scanned']
  ];
  ui.stats.innerHTML = stats
    .map(([value, label]) => `<span class="stat"><b>${value}</b><span>${label}</span></span>`)
    .join('');
  ui.methodNote.textContent = `Every price on this page was read between ${stamp(meta.from)} and ${stamp(meta.to)} from the store's own product endpoint; ${integer(meta.priced)} priced variants were scanned across ${integer(meta.storeCount)} stores. ` +
    `Floor price: ${MEANING.floor}; sharp cut: ${MEANING.sharp}; fair cut: ${MEANING.fair}; routine: ${MEANING.routine}.`;
}

function paintControls() {
  const cats = countBy('category');
  ui.cat.innerHTML = '<option value="">All categories</option>' + categories
    .map((category) => `<option value="${esc(category.name)}">${esc(category.name)} (${cats.get(category.name) || 0})</option>`)
    .join('');
  const perStore = countBy('store');
  ui.store.innerHTML = '<option value="">All stores</option>' + stores
    .map((store) => `<option value="${esc(store.name)}">${esc(store.name)} (${perStore.get(store.name) || 0})</option>`)
    .join('');
  const perSignal = countBy('signal');
  ui.verdicts.innerHTML = VERDICTS
    .map((verdict) => `<button class="chip" type="button" data-signal="${verdict.key}" aria-pressed="false">${verdict.label}<b>${perSignal.get(verdict.key) || 0}</b></button>`)
    .join('');
}

function syncControls() {
  ui.q.value = query.q;
  ui.cat.value = query.cat;
  ui.store.value = query.store;
  ui.disc.value = query.disc;
  ui.sort.value = query.sort;
  for (const button of ui.verdicts.querySelectorAll('[data-signal]')) {
    const on = button.dataset.signal === query.signal;
    button.classList.toggle('is-on', on);
    button.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  ui.reset.hidden = !isFiltered(query);
}

function paintBoard() {
  const shown = applyQuery(deals, query);
  ui.detail.hidden = true;
  ui.board.hidden = false;
  const saving = shown.reduce((sum, deal) => sum + deal.saving, 0);
  const filtered = isFiltered(query);
  ui.resultline.innerHTML = filtered
    ? `<b>${shown.length}</b> of ${deals.length} deals &middot; ${money0(saving)} total savings shown`
    : `<b>${shown.length}</b> deals &middot; ${money0(saving)} of savings &middot; median cut ${pct(meta.medianDiscount)}`;
  ui.board.innerHTML = shown.length
    ? shown.map(cardHTML).join('')
    : `<p class="empty">Nothing matches that combination. <button class="linkish" type="button" data-clear>Clear the filters</button> and try again.</p>`;
}

function paintDetail(id) {
  const deal = dealById.get(id);
  if (!deal) { location.hash = writeQuery(emptyQuery()); return; }
  ui.board.hidden = true;
  ui.detail.hidden = false;
  ui.detail.innerHTML = detailHTML(deal, storeByDomain.get(deal.domain));
  ui.resultline.innerHTML = `<b>1</b> deal &middot; ${esc(deal.store)} &middot; checked ${stamp(deal.checkedAt)}`;
  window.scrollTo(0, 0);
}

function route() {
  const hash = location.hash || '#/';
  const rest = hash.slice(2);
  if (rest.startsWith('deal/')) {
    paintDetail(decodeURIComponent(rest.slice(5)));
    return;
  }
  query = readQuery(hash);
  syncControls();
  paintBoard();
}

function commit(next) {
  query = { ...query, ...next };
  const target = writeQuery(query);
  if (location.hash === target) { syncControls(); paintBoard(); }
  else location.hash = target;
}

function wire() {
  ui.q.addEventListener('input', () => commit({ q: ui.q.value.trim() }));
  ui.cat.addEventListener('change', () => commit({ cat: ui.cat.value }));
  ui.store.addEventListener('change', () => commit({ store: ui.store.value }));
  ui.disc.addEventListener('change', () => commit({ disc: ui.disc.value }));
  ui.sort.addEventListener('change', () => commit({ sort: ui.sort.value }));
  ui.verdicts.addEventListener('click', (event) => {
    const button = event.target.closest('[data-signal]');
    if (!button) return;
    commit({ signal: query.signal === button.dataset.signal ? '' : button.dataset.signal });
  });
  ui.reset.addEventListener('click', () => { location.hash = writeQuery(emptyQuery()); });
  ui.board.addEventListener('click', (event) => {
    if (event.target.closest('[data-clear]')) location.hash = writeQuery(emptyQuery());
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isFiltered(query)) {
      ui.q.value = '';
      location.hash = writeQuery(emptyQuery());
    }
  });
  window.addEventListener('hashchange', route);
}

paintMasthead();
paintControls();
wire();
route();
