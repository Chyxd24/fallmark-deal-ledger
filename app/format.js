// Number, money and time formatting for the ledger. Kept apart from the
// rendering code so every price on the page is printed the same way.

const MONEY = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });
const MONEY0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

/** Dollars, always two decimals, so prices line up in a column. */
export function money(value) {
  return MONEY.format(value);
}

/** Whole dollars for headline stats. */
export function money0(value) {
  return MONEY0.format(value);
}

export function pct(value) {
  return (Math.round(value * 10) / 10).toFixed(1).replace(/\.0$/, '') + '%';
}

export function integer(value) {
  return new Intl.NumberFormat('en-US').format(value);
}

/** 2026-11-28T08:16:51Z -> "28 Nov 2026, 08:16 UTC" */
export function stamp(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${hh}:${mm} UTC`;
}

/** 2026-11-28T08:16:51Z -> "08:16 UTC" */
export function clock(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} UTC`;
}

export function dayMonth(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** Short host label: "brooklinen.com" -> "brooklinen.com". */
export function host(url) {
  try {
    return new URL(url).host.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/** Escape for the one place we build markup from a template string. */
export function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
