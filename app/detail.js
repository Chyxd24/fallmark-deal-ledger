// The detail page for one deal: the same numbers as its card, plus the exact
// endpoint the price was read from and what the store's own catalogue says about
// how unusual that price is. This is where a shopper can check the work.

import { money, pct, stamp, integer, esc, host } from './format.js';
import { signalChip } from './cards.js';

export function detailHTML(deal, store) {
  const saving = deal.usual - deal.sale;
  const priced = store ? integer(store.priced) : 'the store';
  return `<div class="detail__bar">
  <a class="back" href="#/">&larr; All deals</a>
  <span class="detail__crumb mono">${esc(deal.store)} / ${esc(deal.category)}</span>
</div>

<article class="sheet">
  <header class="sheet__head">
    <p class="sheet__eyebrow">${esc(deal.category)} &middot; ${esc(deal.kind)}</p>
    <h2 class="sheet__title">${esc(deal.product)}</h2>
    <p class="sheet__opt">${esc(deal.option || 'One option')}${deal.sku ? ' &middot; SKU ' + esc(deal.sku) : ''}</p>
  </header>

  <div class="sheet__price">
    <div class="sheet__now">
      <span class="sheet__sale">${money(deal.sale)}</span>
      <span class="sheet__usual">${money(deal.usual)}</span>
      <span class="sheet__off">-${pct(deal.discount)}</span>
    </div>
    <p class="sheet__save">You save <b>${money(saving)}</b> &mdash; the store's own compare-at price is ${money(deal.usual)}, the sale price is ${money(deal.sale)}.</p>
    <a class="cta" href="${esc(deal.url)}" target="_blank" rel="noopener noreferrer">Open at ${esc(deal.store)} &nearr;</a>
  </div>

  <div class="sheet__signal">
    ${signalChip(deal)}
    <p class="sheet__why">${esc(deal.why)}</p>
    <dl class="facts">
      <div><dt>Price rank in store</dt><dd>cheaper than ${pct(100 - deal.pricePct)} of ${priced} priced variants</dd></div>
      <div><dt>Cut depth in store</dt><dd>deeper than ${pct(deal.discPct)} of that store's discounts</dd></div>
      <div><dt>Store median discount</dt><dd>${store ? pct(store.median) : '&mdash;'}</dd></div>
    </dl>
  </div>

  <div class="provenance">
    <h3 class="provenance__h">Where this price was read</h3>
    <dl class="facts facts--prov">
      <div><dt>Read at</dt><dd class="mono">${stamp(deal.checkedAt)}</dd></div>
      <div><dt>Read from</dt><dd class="mono break">${esc(deal.readUrl)}</dd></div>
      <div><dt>Product page</dt><dd class="mono break">${esc(deal.url)}</dd></div>
      <div><dt>Store</dt><dd>${esc(deal.store)} &middot; ${esc(host(deal.url))}</dd></div>
      <div><dt>Availability</dt><dd>${deal.available ? 'In stock when read' : 'Out of stock when read'}</dd></div>
    </dl>
    <p class="provenance__note">The endpoint above is the store's own product feed. It returns this variant's price and the compare-at price the store publishes, so the sale, the usual price and the discount are the store's figures. Prices move; this is the reading stamped on the deal, not a standing offer.</p>
  </div>
</article>

<nav class="detail__nav">
  <a class="back" href="#/">Back to the board</a>
  <a class="back" href="#/?store=${encodeURIComponent(deal.store)}">More from ${esc(deal.store)}</a>
</nav>`;
}
