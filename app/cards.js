// The deal card: one row of the ledger. A card carries the seven things a
// shopper needs -- product, store, sale price, usual price, discount, the store
// link and when the price was read -- plus the verdict that says whether the cut
// is worth acting on at all. Class names line up with the .cc rules in app.css.

import { money, pct, clock, esc, host } from './format.js';

export function signalChip(deal) {
  return `<span class="sig__badge">${esc(deal.signalLabel)}</span>`;
}

export function cardHTML(deal) {
  const saving = deal.usual - deal.sale;
  return `<article class="cc" data-sig="${esc(deal.signal)}">
  <div class="cc__top">
    <span class="cc__store">${esc(deal.store)}</span>
    <span class="cc__cat">${esc(deal.category)}</span>
  </div>
  <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${esc(deal.product)}</a></h3>
  <p class="cc__opt">${esc(deal.kind)}${deal.option ? ' &middot; ' + esc(deal.option) : ''}</p>
  <div class="cc__prices">
    <span class="p-sale">${money(deal.sale)}</span>
    <span class="p-was">${money(deal.usual)}</span>
    <span class="p-off">-${pct(deal.discount)}</span>
    <span class="p-save">save ${money(saving)}</span>
  </div>
  <div class="sig">${signalChip(deal)}<span class="sig__why">${esc(deal.why)}</span></div>
  <div class="cc__foot">
    <span class="checked">Checked ${clock(deal.checkedAt)}</span>
    <a class="cc__go" href="${esc(deal.url)}" target="_blank" rel="noopener noreferrer">${esc(host(deal.url))} &nearr;</a>
  </div>
</article>`;
}
