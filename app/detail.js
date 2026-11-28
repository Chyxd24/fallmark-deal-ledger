// The detail page for one deal: the same numbers as its card, plus the exact
// endpoint the price was read from and what the store's own catalogue says about
// how unusual that price is. This is where a shopper can check the work.

import { money, pct, stamp, integer, esc, host } from './format.js';
import { signalChip } from './cards.js';

export function detailHTML(deal, store) {
  const saving = deal.usual - deal.sale;
  const priced = store ? integer(store.priced) : 'the store';
  return `<a class="detail__back" href="#/">&larr; All deals</a>
<article class="dcard">
  <p class="dcard__kicker">${esc(deal.category)} &middot; ${esc(deal.kind)}</p>
  <h2>${esc(deal.product)}</h2>
  <p class="dcard__opt">${esc(deal.option || 'One option')}${deal.sku ? ' &middot; SKU ' + esc(deal.sku) : ''}</p>

  <div class="dprices">
    <span class="p-sale">${money(deal.sale)}</span>
    <span class="p-was">${money(deal.usual)}</span>
    <span class="p-off">-${pct(deal.discount)}</span>
    <span class="p-save">you save ${money(saving)}</span>
  </div>

  <div class="dverdict">
    ${signalChip(deal)}
    <p>${esc(deal.why)}. The store's compare-at price is ${money(deal.usual)} and the sale price is ${money(deal.sale)}, which is where the discount comes from.</p>
  </div>

  <table class="dtable">
    <tr><th>Price rank in store</th><td class="plain">cheaper than ${pct(100 - deal.pricePct)} of ${priced} priced variants</td></tr>
    <tr><th>Cut depth in store</th><td class="plain">deeper than ${pct(deal.discPct)} of that store's discounts</td></tr>
    <tr><th>Store median discount</th><td class="plain">${store ? pct(store.median) : '&mdash;'}</td></tr>
    <tr><th>Read at</th><td>${stamp(deal.checkedAt)}</td></tr>
    <tr><th>Read from</th><td>${esc(deal.readUrl)}</td></tr>
    <tr><th>Product page</th><td>${esc(deal.url)}</td></tr>
    <tr><th>Store</th><td class="plain">${esc(deal.store)} &middot; ${esc(host(deal.url))}</td></tr>
    <tr><th>Availability</th><td class="plain">${deal.available ? 'In stock when read' : 'Out of stock when read'}</td></tr>
  </table>

  <a class="dcta" href="${esc(deal.url)}" target="_blank" rel="noopener noreferrer">Open at ${esc(deal.store)} &nearr;</a>

  <p class="dcard__opt">The endpoint above is the store's own product feed. It returns this variant's price and the compare-at price the store publishes, so the sale, the usual price and the discount are the store's figures. Prices move; this is the reading stamped on the deal, not a standing offer.</p>
</article>`;
}
