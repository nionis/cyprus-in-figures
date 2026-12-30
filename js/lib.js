// Shared by charts.js and pictures.js: number formats, SVG and table markup, and choosing the years.
import { tables } from './tables.js';
import { districts } from './map.js';

export const fmt = (v, digits = 1) => v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const int = (v) => fmt(v, 0);
export const sum = (list) => list.reduce((a, b) => a + b, 0);
export const n2 = (v) => Math.round(v * 100) / 100;
export const signed = (v, digits = 1) => {
  const size = fmt(Math.abs(v), digits);
  return Number(size.replaceAll(',', '')) === 0 ? size : `${v > 0 ? '+' : '\u2212'}${size}`;
};

/**
 * Indexes of the two years to compare. A section whose latest year is `from` compares with the
 * year before, and a section that starts after `from` compares with its first year.
 */
export function span({ years }, from) {
  const last = years.length - 1;
  const first = Math.max(0, years.indexOf(from));
  return [first < last ? first : last - 1, last];
}

export const yearLabel = (t, i) => t.labels?.[i] ?? t.years[i];
export const row = (key, id) => tables[key].rows.find((r) => r.id === id).values;

const cell = (v, digits) => (v === null ? 'no figure' : fmt(v, digits));

/** A report table cut down to the two years being compared, for table(). */
export function compared(key, from) {
  const t = tables[key];
  const [a, b] = span(t, from);
  return [`t-${key}`, t.caption, ['', yearLabel(t, a), yearLabel(t, b), 'Change'], t.rows.map(({ name, digits, values }) => [
    name, cell(values[a], digits), cell(values[b], digits),
    values[a] === null || values[b] === null ? 'no figure' : signed(values[b] - values[a], digits)])];
}

/** A report table with every year it has, for table(). */
export function whole(key) {
  const t = tables[key];
  return [`t-${key}`, t.caption, ['', ...t.years.map((_, i) => yearLabel(t, i))],
    t.rows.map(({ name, digits, values }) => [name, ...values.map((v) => cell(v, digits))])];
}

export function svg(width, height, label, inner, viewBox = `0 0 ${width} ${height}`) {
  return `<svg width="${n2(width)}" height="${n2(height)}" viewBox="${viewBox}" role="img" aria-label="${label}">${inner}</svg>`;
}

export const text = (x, y, content, attrs = '') => `<text x="${n2(x)}" y="${n2(y)}" ${attrs}>${content}</text>`;
export const mid = 'text-anchor="middle"';
export const end = 'text-anchor="end"';

export const tableHtml = (id, caption, head, rows) => `<div class="table-wrap" tabindex="0" role="region" aria-labelledby="${id}-caption"><table>
<caption id="${id}-caption">${caption}</caption>
<thead><tr>${head.map((h) => (h === '' ? '<td></td>' : `<th scope="col">${h}</th>`)).join('')}</tr></thead>
<tbody>${rows.map(([first, ...rest]) => `<tr><th scope="row">${first}</th>${rest.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
</table></div>`;

/** One "Show the numbers" disclosure holding a table for each [id, caption, head, rows]. */
export function table(...tables) {
  return `<details><summary>Show the numbers</summary>${tables.map((t) => tableHtml(...t)).join('')}</details>`;
}

export function mount(figure, key, details) {
  figure.innerHTML = `<div class="chart"></div><p class="key">${key}</p>${details}`;
  return figure.firstElementChild;
}

/** Sunflower packing: n points around (0,0). */
export function cluster(n, spacing) {
  return Array.from({ length: n }, (_, i) => {
    const r = spacing * Math.sqrt(i + .5);
    const t = i * 2.399963;
    return [n2(r * Math.cos(t)), n2(r * Math.sin(t))];
  });
}

export const islandPaths = (attrs = '') => Object.values(districts).map((d) => `<path d="${d}" ${attrs}/>`).join('');
