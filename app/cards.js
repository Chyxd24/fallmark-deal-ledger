// The deal card: one row of the ledger. A card carries the seven things a
// shopper needs -- product, store, sale price, usual price, discount, the store
// link and when the price was read -- plus the verdict that says whether the cut
// is worth acting on at all.

import { money, pct, clock, esc, host } from './format.js';

export function signalChip(deal) {
  return `<span class="chip chip--${deal.signal}">${esc(deal.signalLabel)}</span>`;
}

export function cardHTML(deal) {
  const saving = deal.usual - deal.sale;
  return `<article class="card card--${deal.signal}">
  <div class="card__top">
    <span class="card__store">${esc(deal.store)}</span>
    <span class="card__cat">${esc(deal.category)}</span>
  </div>
  <h3 class="card__title"><a href="#/deal/${encodeURIComponent(deal.id)}">${esc(deal.product)}</a></h3>
  <p class="card__opt">${esc(deal.kind)}${deal.option ? ' &middot; ' + esc(deal.option) : ''}</p>
  <div class="card__price">
    <span class="card__sale">${money(deal.sale)}</span>
    <span class="card__usual">${money(deal.usual)}</span>
    <span class="card__off">-${pct(deal.discount)}</span>
  </div>
  <p class="card__save">Saves ${money(saving)} against the store's compare-at price</p>
  <div class="card__signal">${signalChip(deal)}<span class="card__why">${esc(deal.why)}</span></div>
  <div class="card__foot">
    <span class="card__checked">Checked ${clock(deal.checkedAt)}</span>
    <a class="card__link" href="${esc(deal.url)}" target="_blank" rel="noopener noreferrer">${esc(host(deal.url))} &nearr;</a>
  </div>
</article>`;
}
