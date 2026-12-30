// One render function per figure. A render function fills its <figure> and, when the
// picture depends on the container width, returns { el, draw(width) } for main.js to call.
import * as D from './data.js';
import { districts } from './map.js';

const fmt = (v, digits = 1) => v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const int = (v) => fmt(v, 0);
const sum = (list) => list.reduce((a, b) => a + b, 0);
const n2 = (v) => Math.round(v * 100) / 100;

export function svg(width, height, label, inner, viewBox = `0 0 ${width} ${height}`) {
  return `<svg width="${n2(width)}" height="${n2(height)}" viewBox="${viewBox}" role="img" aria-label="${label}">${inner}</svg>`;
}

const text = (x, y, content, attrs = '') => `<text x="${n2(x)}" y="${n2(y)}" ${attrs}>${content}</text>`;
const mid = 'text-anchor="middle"';
const end = 'text-anchor="end"';

const tableHtml = (id, caption, head, rows) => `<div class="table-wrap" tabindex="0" role="region" aria-labelledby="${id}-caption"><table>
<caption id="${id}-caption">${caption}</caption>
<thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
<tbody>${rows.map(([first, ...rest]) => `<tr><th scope="row">${first}</th>${rest.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
</table></div>`;

/** One "Show the numbers" disclosure holding a table for each [id, caption, head, rows]. */
export function table(...tables) {
  return `<details><summary>Show the numbers</summary>${tables.map((t) => tableHtml(...t)).join('')}</details>`;
}

function mount(figure, key, details) {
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

const islandPaths = (attrs = '') => Object.values(districts).map((d) => `<path d="${d}" ${attrs}/>`).join('');

/* Hero */

const DOT_SPACING = 3.75;
const people = (thousands) => `${fmt(thousands)}<span class="unit"> thousand</span>`;
const [young, working, old] = D.population.ages;
const added = D.population.total2025 - D.population.total2020;

export const views = {
  where: {
    status: 'Grouped by where they live: five districts.',
    groups: D.population.districts.map((d, i) => ({
      name: d.name,
      dots: [374, 60, 168, 284, 111][i], // largest remainder, so they add to 997
      value: people(d.thousands),
      at: [[414, 355], [713, 360], [543, 400], [300, 468], [110, 438]][i],
      over: i < 2,
    })),
  },
  age: {
    status: 'Grouped by how old they are: three age groups.',
    groups: [[young, 149, 170], [working, 660, 480], [old, 188, 800]]
      .map(([a, dots, x]) => ({ name: a.name, dots, value: `${fmt(a.share)}%`, at: [x, 340] })),
  },
  sex: {
    status: 'Grouped into women and men.',
    groups: [
      { name: 'Women', dots: 507, value: int(D.population.women * 1000), at: [300, 340] },
      { name: 'Men', dots: 490, value: int(D.population.men * 1000), at: [700, 340] },
    ],
  },
  new: {
    status: 'Grouped into the population of 2020 and the people added since.',
    groups: [
      { name: 'Here in 2020', dots: 914, value: int(D.population.total2020 * 1000), at: [380, 340] },
      { name: 'Added since', dots: 83, value: `${int(added * 1000)} more`, at: [760, 340], className: 'added' },
    ],
  },
};

export function renderHero(figure) {
  const count = sum(views.where.groups.map((g) => g.dots));
  const dots = Array.from({ length: count }, (_, i) =>
    `<circle class="dot${i >= views.new.groups[0].dots ? ' added' : ''}" r="2.7" style="--delay:${Math.round((i / count) * 200)}ms"/>`).join('');
  const tableRows = [
    ...D.population.districts.map((d) => [d.name, 'District', `${fmt(d.thousands)} thousand`]),
    ...D.population.ages.map((a) => [a.name, 'Age', `${fmt(a.share)}%`]),
    ['Women', 'Sex', `${fmt(D.population.women)} thousand`],
    ['Men', 'Sex', `${fmt(D.population.men)} thousand`],
    ['Population in 2020', 'Change', `${fmt(D.population.total2020)} thousand`],
    ['Added from 2020 to 2025', 'Change (calculated)', `${fmt(added)} thousand`],
  ];

  figure.innerHTML = `<div class="map">
${svg(1000, 600, 'Map of Cyprus with 997 dots, one for every thousand people, clustered by district. Lefkosia has the most.',
    `<g class="island">${islandPaths()}</g><g>${dots}</g>`)}
<div class="labels" aria-hidden="true"></div></div>
<fieldset><legend class="sr">Group the dots by</legend>${[['where', 'Where they live'], ['age', 'How old they are'], ['sex', 'Women and men'], ['new', 'New since 2020']]
    .map(([value, label], i) => `<label><input type="radio" name="view" value="${value}"${i ? '' : ' checked'}><span>${label}</span></label>`).join('')}</fieldset>
<p class="status" role="status"></p>
<p class="note">One dot is 1,000 people. Dots are grouped by district, not placed at addresses. Figures cover the government-controlled area, so Keryneia has none.</p>
${table(['t-hero', 'Population at the end of 2025', ['Group', 'Kind', 'People'], tableRows])}`;
  const svgEl = figure.querySelector('svg');
  svgEl.removeAttribute('width');
  svgEl.removeAttribute('height');

  const map = figure.querySelector('.map');
  const labels = figure.querySelector('.labels');
  const status = figure.querySelector('.status');
  const circles = figure.querySelectorAll('.dot');

  return function setView(name) {
    const view = views[name];
    map.dataset.view = name;
    let i = 0;
    for (const group of view.groups) {
      const [cx, cy] = group.at;
      for (const [x, y] of cluster(group.dots, DOT_SPACING)) {
        circles[i++].style.transform = `translate(${n2(cx + x)}px, ${n2(cy + y)}px)`;
      }
    }
    labels.innerHTML = view.groups.map((g) => {
      const reach = DOT_SPACING * Math.sqrt(g.dots) + 6;
      const [x, y] = g.at;
      return `<div class="label ${g.className ?? ''}${g.over ? ' over' : ''}" style="left:${x / 10}%;--under:${n2((y + reach) / 6)}%;--over:${n2((y - reach) / 6)}%"><b>${g.name}</b>${g.value}</div>`;
    }).join('');
    status.textContent = view.status;
  };
}

/* 1. Migration */

export function renderMigration(figure) {
  const natural = D.vitals.births - D.vitals.deaths;
  const inkDots = Math.round(natural / 100);
  const copperDots = Math.round(D.migration.net / 100);
  const here = cluster(inkDots, 9).map(([x, y]) => `<circle cx="${440 + x}" cy="${380 + y}" r="6" fill="var(--ink)"/>`).join('');
  const arriving = Array.from({ length: copperDots }, (_, i) => {
    const t = i / (copperDots - 1);
    const a = (1 - t) ** 2;
    const b = 2 * (1 - t) * t;
    const c = t ** 2;
    const x = a * 500 + b * 760 + c * 980;
    const y = a * 380 + b * 420 + c * 560;
    const dx = 2 * (1 - t) * (760 - 500) + 2 * t * (980 - 760);
    const dy = 2 * (1 - t) * (420 - 380) + 2 * t * (560 - 420);
    const offset = ((4 + 36 * t) * Math.sin(i * 2.4)) / Math.hypot(dx, dy);
    return `<circle cx="${n2(x - dy * offset)}" cy="${n2(y + dx * offset)}" r="6" fill="var(--copper)"/>`;
  }).join('');

  const el = mount(figure,
    'One dot is 100 people. Copper dots are net migration, dark dots are births minus deaths.',
    table(['t-migration', 'Population change in 2025', ['Component', 'People'], [
      ['Births', int(D.vitals.births)],
      ['Deaths', int(D.vitals.deaths)],
      ['Births minus deaths (calculated)', int(natural)],
      ['Net migration', int(D.migration.net)],
    ]]));
  el.innerHTML = `<svg viewBox="0 0 1040 620" style="width:100%;height:auto" role="img" aria-label="Net migration of ${int(D.migration.net)} people dwarfs the ${int(natural)} by which births exceeded deaths in 2025.">
${islandPaths('fill="var(--patina)" stroke="var(--patina)" stroke-width="1.5"')}${here}${arriving}</svg>
<div class="label" style="left:42%;top:53%;transform:translate(-50%,-100%)"><b>${int(natural)}</b>more births than deaths</div>
<div class="label" style="left:52%;top:80%;color:var(--copper)"><b>${int(D.migration.net)}</b>net migration</div>`;
}

/* 2. Temperature */

export function renderSun(figure) {
  const { months, actual, normal, year, yearNormal } = D.temperature;
  const diffs = actual.map((a, i) => a - normal[i]);
  const signed = (d) => `${d > 0 ? '+' : '\u2212'}${fmt(Math.abs(d))}°`;
  const el = mount(figure,
    'Each ray is the average daily high of one month. The dark arc is the 1961 to 2010 normal and copper is the part above it.',
    table(['t-sun', 'Mean daily maximum temperature, °C', ['Month', '2025', 'Normal 1961 to 2010', 'Difference'], [
      ...months.map((m, i) => [m, fmt(actual[i]), fmt(normal[i]), signed(diffs[i])]),
      ['Year', fmt(year), fmt(yearNormal), signed(year - yearNormal)],
    ]]));

  const draw = (width) => {
    const small = width < 640;
    const size = small ? width : Math.min(width, 700);
    const k = size / 700;
    const inner = small ? 48 : 96 * k;
    const perDegree = small ? (size / 2 - 92) / 35 : 5.4 * k;
    const labelGap = small ? 24 : 30 * k;
    const radius = (v) => inner + v * perDegree;
    const w = .17;
    const at = (r, angle) => `${n2(r * Math.cos(angle))},${n2(r * Math.sin(angle))}`;

    const rays = actual.map((a, i) => {
      const t = ((i * 30 - 90) * Math.PI) / 180;
      const n = normal[i];
      const wedge = (r0, r1, fill) => `<path d="M${at(r0, t - w)}L${at(r1, t - w)}A${n2(r1)} ${n2(r1)} 0 0 1 ${at(r1, t + w)}L${at(r0, t + w)}A${n2(r0)} ${n2(r0)} 0 0 0 ${at(r0, t - w)}Z" fill="${fill}"/>`;
      const lr = radius(Math.max(a, n)) + labelGap;
      const lx = lr * Math.cos(t);
      const ly = lr * Math.sin(t);
      return wedge(inner, radius(Math.min(a, n)), 'var(--citrus)')
        + (a > n ? wedge(radius(n), radius(a), 'var(--copper)') : '')
        + `<path d="M${at(radius(n), t - w)}A${n2(radius(n))} ${n2(radius(n))} 0 0 1 ${at(radius(n), t + w)}" stroke="var(--ink)" stroke-width="2.5" fill="none"/>`
        + text(lx, ly - 2, months[i], `class="b" ${mid}`)
        + text(lx, ly + 14, signed(diffs[i]), mid);
    }).join('');

    el.innerHTML = svg(size, size, 'Average daily high by month in 2025: eleven months were above the 1961 to 2010 normal, and February was below it.',
      `<circle r="${n2(inner - 6)}" fill="var(--citrus)"/>${text(0, -8, `${fmt(year)}°`, `class="n" ${mid}`)}${text(0, 12, 'average', mid)}${text(0, 28, 'daily high', mid)}${rays}`,
      `${-size / 2} ${-size / 2} ${size} ${size}`);
  };
  return { el, draw };
}

/* 3. Industries */

function spread(ys, gap, max) {
  const order = ys.map((_, i) => i).sort((a, b) => ys[a] - ys[b]);
  const out = [...ys];
  for (let k = 1; k < order.length; k++) out[order[k]] = Math.max(out[order[k]], out[order[k - 1]] + gap);
  let limit = max;
  for (let k = order.length - 1; k >= 0; k--) {
    out[order[k]] = Math.min(out[order[k]], limit);
    limit = out[order[k]] - gap;
  }
  return out;
}

export function renderIndustries(figure) {
  const { rows, totalGva2025 } = D.industries;
  const el = mount(figure,
    'Each line is one industry. Its ends are gross value added at current prices, in € millions.',
    table(['t-industries', 'Gross value added, € millions', ['Industry', '2020', '2025', 'Share of 2025 total (calculated)'],
      rows.map((r) => [r.name, fmt(r.from), fmt(r.to), `${fmt((r.to / totalGva2025) * 100)}%`])]));

  const draw = (width) => {
    const small = width < 640;
    const height = small ? 560 : 640;
    const x0 = 52;
    const x1 = width - (small ? 134 : 310);
    const y = (v) => height - 12 - (v / 4800) * (height - 56);
    const left = spread(rows.map((r) => y(r.from)), 18, height - 6);
    const right = spread(rows.map((r) => y(r.to)), 18, height - 6);
    const color = (r) => (r.tone ? `var(--${r.tone})` : 'var(--ink)');
    const lines = rows.map((r, i) => {
      const c = color(r);
      const weight = r.tone ? 5 : 2;
      return `<g style="color:${c}"><path d="M${x0} ${n2(y(r.from))}L${n2(x1)} ${n2(y(r.to))}" stroke="${c}" stroke-width="${weight}" fill="none"/>
<circle cx="${x0}" cy="${n2(y(r.from))}" r="4" fill="${c}"/><circle cx="${n2(x1)}" cy="${n2(y(r.to))}" r="4" fill="${c}"/>
<path d="M${x0 - 2} ${n2(y(r.from))}L${x0 - 8} ${n2(left[i])}M${n2(x1 + 2)} ${n2(y(r.to))}L${n2(x1 + 10)} ${n2(right[i])}" stroke="${c}" stroke-width="1" fill="none"/>
${text(x0 - 10, left[i] + 5, int(r.from), `${end}${r.tone ? ' class="b"' : ''}`)}
${text(x1 + 13, right[i] + 5, `${small ? r.short : r.name} ${int(r.to)}`, r.tone ? 'class="b"' : '')}</g>`;
    }).join('');
    el.innerHTML = svg(width, height, 'Slope chart from 2020 to 2025: information and communication rose from sixth place to first among these industries.',
      text(x0, 16, '2020', `class="m" ${mid}`) + text(x1, 16, '2025', `class="m" ${mid}`) + lines);
  };
  return { el, draw };
}

/* 4. Prices */

export function renderReceipt(figure) {
  const price = (item) => 10000 / item.index2020;
  const items = [...D.prices.items].sort((a, b) => price(b) - price(a));
  const all = D.prices.all;
  const el = mount(figure,
    'Each bar starts at €100. Copper costs more than in 2020, green costs less.',
    table(['t-receipt', 'Price in 2025 of what cost €100 in 2020 (calculated)', ['Item', '€'],
      [...items, all].map((i) => [i.name, fmt(price(i))])]));

  const draw = (width) => {
    const w = Math.min(width, 640);
    const pad = w < 420 ? 16 : 40;
    const x = (v) => pad + ((v - 95) / 43) * (w - 2 * pad);
    const row = 50;
    const first = 112;
    const rule = first + items.length * row + 4;
    const height = rule + 96;

    const line = (item, top, big) => {
      const v = price(item);
      const tone = item === all || v >= 100 ? 'var(--copper)' : 'var(--malachite)';
      const cls = big ? 'class="n"' : 'class="m" style="font-weight:400"';
      const y = top + (big ? 34 : 24);
      return text(pad, y, item.name, cls) + text(w - pad, y, `€${int(v)}`, `${cls} ${end}`)
        + `<rect x="${n2(Math.min(x(100), x(v)))}" y="${y + 9}" width="${n2(Math.max(2, Math.abs(x(v) - x(100))))}" height="${big ? 14 : 8}" fill="${tone}"/>`
        + `<path d="M${n2(x(100))} ${y + 5}v${big ? 22 : 16}" stroke="var(--ink)" stroke-width="2"/>`;
    };

    const teeth = Math.round(w / 12);
    const step = w / teeth;
    let edge = `M0 0H${w}V${height - 12}`;
    for (let i = teeth; i > 0; i--) edge += `L${n2((i - .5) * step)} ${height}L${n2((i - 1) * step)} ${height - 12}`;

    el.innerHTML = svg(w, height, `Till receipt: what cost €100 in 2020 cost €${int(price(all))} in 2025 across all items.`,
      `<path d="${edge}Z" fill="var(--paper)"/>`
      + text(w / 2, 46, 'What cost €100 in 2020', `class="n" ${mid}`)
      + text(w / 2, 70, 'price in 2025', mid)
      + text(x(100), 104, '€100', `class="b" ${mid}`)
      + items.map((item, i) => line(item, first + i * row, false)).join('')
      + `<path d="M${pad} ${rule + 6}H${w - pad}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 5"/>`
      + line(all, rule + 8, true));
  };
  return { el, draw };
}

/* 5. Debt */

export function renderDebt(figure) {
  const { years } = D.debt;
  const el = mount(figure,
    'One coin is 2% of GDP. The copper stack is 2025.',
    table(['t-debt', 'General government, % of GDP', ['Year', 'Gross debt', 'Budget balance'],
      years.map((d) => [d.year, fmt(d.debt), fmt(d.balance)])]));

  const draw = (width) => {
    const small = width < 640;
    const w = Math.min(width, 700);
    const stack = small ? 64 : 112;
    const pitch = small ? 4 : 7;
    const rx = stack / 2;
    const ry = small ? 8 : 13;
    const thick = small ? 3 : 5;
    const base = 48 + 57 * pitch + ry;
    const height = base + ry + (small ? 108 : 90);
    const centres = [.11, .43, .66, .89].map((f) => f * w);

    const stacks = years.map((d, i) => {
      const cx = centres[i];
      const [side, top] = i === years.length - 1 ? ['#A3420F', '#D9824F'] : ['#3E4C86', '#7C88B8'];
      const count = Math.round(d.debt / 2);
      let coins = '';
      for (let k = 0; k < count; k++) {
        const y = base - k * pitch;
        coins += `<path d="M${n2(cx - rx)} ${y}v${thick}a${rx} ${ry} 0 0 0 ${stack} 0v${-thick}" fill="${side}" stroke="#fff" stroke-width=".8"/><ellipse cx="${n2(cx)}" cy="${y}" rx="${rx}" ry="${ry}" fill="${top}" stroke="#fff" stroke-width=".8"/>`;
      }
      const balance = `${d.balance > 0 ? '+' : '\u2212'}${fmt(Math.abs(d.balance))}%`;
      return coins
        + text(cx, base - (count - 1) * pitch - ry - 10, `${fmt(d.debt)}%`, `class="n" ${mid}`)
        + text(cx, base + ry + thick + 24, d.year, `class="m" ${mid}`)
        + text(cx, base + ry + thick + 48, balance, mid);
    }).join('');

    const gapX = (centres[0] + centres[1]) / 2;
    const breakMark = `<path d="M${n2(gapX - 9)} ${base + 10}l8 -18M${n2(gapX + 1)} ${base + 10}l8 -18" stroke="var(--ink)" stroke-width="2"/>`;
    const breakText = small
      ? text(0, height - 6, '2021 and 2022 not in this edition')
      : ['2021 and 2022', 'not in this', 'edition'].map((t, i) => text(gapX, base - 60 + i * 18, t, mid)).join('');

    el.innerHTML = svg(w, height, 'Four coin stacks: public debt was 113.6% of GDP in 2020, 69.6% in 2023, 60.1% in 2024 and 52.3% in 2025.',
      stacks + breakMark + breakText
      + text(w / 2, base + ry + thick + 72, 'Budget balance, % of GDP', mid));
  };
  return { el, draw };
}

/* 6. Tourism */

const PARASOL = (() => {
  const q = (t) => `${n2(9.5 * Math.cos(t))} ${n2(9.5 * Math.sin(t))}`;
  const wedges = [0, 1, 2, 3].map((i) => {
    const a = (i * Math.PI) / 2;
    return `<path d="M0 0L${q(a)}A9.5 9.5 0 0 1 ${q(a + Math.PI / 4)}Z" fill="currentColor"/>`;
  }).join('');
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="parasol" viewBox="-10 -10 20 20"><circle r="9.5" fill="#fff"/>${wedges}<circle r="1.4" fill="#14235A"/></symbol></svg>`;
})();

export function renderTourism(figure) {
  const { countries, total } = D.tourism;
  const elsewhere = total - sum(countries.map((c) => c.thousands));
  const residents = D.population.total2025;
  const groups = [
    { name: 'Residents', thousands: residents, color: 'var(--ink)', resident: true },
    ...countries.map((c) => ({ ...c, color: 'var(--copper)' })),
    { name: 'Everywhere else', thousands: elsewhere, color: 'var(--malachite)' },
  ];
  const el = mount(figure,
    'One parasol is 10,000 tourist arrivals. The dark dots are residents, one for every 10,000 people.',
    table(['t-tourism', 'Tourist arrivals in 2025, thousands', ['From', 'Arrivals'], [
      ...countries.map((c) => [c.name, fmt(c.thousands)]),
      ['Everywhere else (calculated)', fmt(elsewhere)],
      ['All arrivals', fmt(total)],
      ['Residents, for comparison', fmt(residents)],
    ]]));

  el.innerHTML = `${PARASOL}<div class="beach">${groups.map((g) => {
    const n = Math.round(g.thousands / 10);
    const spacing = 8.6;
    const r = spacing * Math.sqrt(n) + 9;
    const marks = cluster(n, spacing).map(([x, y]) => (g.resident
      ? `<circle cx="${x}" cy="${y}" r="5.5" fill="currentColor"/>`
      : `<use href="#parasol" x="${n2(x - 6.25)}" y="${n2(y - 6.25)}" width="12.5" height="12.5"/>`)).join('');
    return `<figure style="color:${g.color}">${svg(2 * r, 2 * r, `${g.name}: ${fmt(g.thousands)} thousand`, marks, `${n2(-r)} ${n2(-r)} ${n2(2 * r)} ${n2(2 * r)}`)}<figcaption style="color:var(--ink)"><b>${g.name}</b>${fmt(g.thousands)} thousand</figcaption></figure>`;
  }).join('')}</div>`;
}

/* 7. Trade */

const withRest = ({ total, partners }) => [...partners, { name: 'All other', value: total - sum(partners.map((p) => p.value)) }];

export function renderTrade(figure) {
  const imports = withRest(D.trade.imports);
  const exports = withRest(D.trade.exports);
  const rows = (list, total) => list.map((p) => [p.name === 'All other' ? 'All other (calculated)' : p.name, fmt(p.value), `${fmt((p.value / total) * 100)}%`]);
  const el = mount(figure,
    'Ribbon thickness is the value of goods in € millions, on one scale for imports and exports.',
    table(['t-trade-in', 'Imports of goods, 2025', ['From', '€ millions', 'Share (calculated)'],
      [...rows(imports, D.trade.imports.total), ['All imports', fmt(D.trade.imports.total), '100.0%']]],
    ['t-trade-out', 'Exports of goods, 2025', ['To', '€ millions', 'Share (calculated)'],
      [...rows(exports, D.trade.exports.total), ['All exports', fmt(D.trade.exports.total), '100.0%']]]));

  // Lays out one side: ribbons between labelled outer ends at x0 and a solid bundle at x1.
  const ribbons = ({ list, x0, x1, middle, k, labelX, anchor, color, short }) => {
    const slots = list.map((p) => Math.max(p.value * k, 36));
    const gap = 6;
    let outer = middle - (sum(slots) + gap * (list.length - 1)) / 2;
    let inner = middle - (sum(list.map((p) => p.value)) * k) / 2;
    const mx = (x0 + x1) / 2;
    return list.map((p, i) => {
      const h = p.value * k;
      const y0 = outer + (slots[i] - h) / 2;
      const y1 = inner;
      outer += slots[i] + gap;
      inner += h;
      const cy = y0 + h / 2;
      const name = short && p.name === 'Ship and aircraft stores' ? 'Ship stores' : p.name;
      return `<path d="M${n2(x0)} ${n2(y0)}C${n2(mx)} ${n2(y0)} ${n2(mx)} ${n2(y1)} ${n2(x1)} ${n2(y1)}V${n2(y1 + h)}C${n2(mx)} ${n2(y1 + h)} ${n2(mx)} ${n2(y0 + h)} ${n2(x0)} ${n2(y0 + h)}Z" ${color(p)}/>`
        + text(labelX, cy - 2, name, `${anchor}${p.name === 'Libya' ? ' class="b"' : ''}`)
        + text(labelX, cy + 14, fmt(p.value), `class="b" ${anchor}`);
    }).join('');
  };
  const importColor = () => 'fill="var(--ink)" fill-opacity=".55" stroke="var(--patina)"';
  const exportColor = (p) => `fill="var(--${p.name === 'Libya' ? 'copper' : 'malachite'})"`;
  const island = (cx, cy, w) => `<g transform="translate(${n2(cx - w / 2)} ${n2(cy - w * .29)}) scale(${n2(w) / 1000})">${islandPaths('fill="var(--paper)" stroke="var(--paper)" stroke-width="3"')}</g>`;
  const heading = (x, y, label, total, anchor) => text(x, y, `${label} €${fmt(total)}mn`, `class="m" ${anchor}`);
  const label = 'Goods trade in 2025: imports flow into Cyprus from the left, led by Greece, and exports flow out to the right, led by Libya.';

  const draw = (width) => {
    if (width >= 640) {
      const height = 420;
      const middle = 224;
      const cx = width / 2;
      const isle = Math.min(260, width * .24);
      const column = width < 900 ? 130 : 180;
      const reach = isle / 2 + 10;
      const k = 170 / D.trade.imports.total;
      el.innerHTML = svg(width, height, label,
        ribbons({ list: imports, x0: column, x1: cx - reach, middle, k, labelX: column - 8, anchor: end, color: importColor })
        + ribbons({ list: exports, x0: width - column, x1: cx + reach, middle, k, labelX: width - column + 8, anchor: '', color: exportColor, short: width < 900 })
        + island(cx, middle, isle)
        + heading(0, 18, 'Imports', D.trade.imports.total, '')
        + heading(width, 18, 'Exports', D.trade.exports.total, end));
      return;
    }
    const k = 130 / D.trade.imports.total;
    const isle = 92;
    const column = 122;
    const panel = (list) => list.length * 42 + 60;
    const inHeight = panel(imports);
    const outTop = inHeight + 24;
    const height = outTop + panel(exports);
    const inMiddle = inHeight / 2 + 20;
    const outMiddle = outTop + panel(exports) / 2 + 20;
    el.innerHTML = svg(width, height, label,
      ribbons({ list: imports, x0: column, x1: width - isle - 8, middle: inMiddle, k, labelX: column - 8, anchor: end, color: importColor, short: true })
      + island(width - isle / 2, inMiddle, isle)
      + heading(0, 18, 'Imports', D.trade.imports.total, '')
      + ribbons({ list: exports, x0: width - column, x1: isle + 8, middle: outMiddle, k, labelX: width - column + 8, anchor: '', color: exportColor, short: true })
      + island(isle / 2, outMiddle, isle)
      + heading(width, outTop + 18, 'Exports', D.trade.exports.total, end));
  };
  return { el, draw };
}

/* 8. Electricity */

export function renderSolar(figure) {
  const { years, solar, wind, biomass, conventional } = D.electricity;
  const el = mount(figure,
    'One panel is 10 GWh of solar output. The strip shows all electricity produced in 2025.',
    table(['t-solar', 'Electricity production, GWh', ['Source', ...years], [
      ['Solar photovoltaic', ...solar.map((v) => fmt(v))],
      ['Wind', ...wind.map((v) => fmt(v))],
      ['Biomass', ...biomass.map((v) => fmt(v))],
      ['Conventional fuels', ...conventional.map((v) => fmt(v))],
    ]]));

  const arrays = `<div class="arrays">${years.map((year, i) => {
    const n = Math.round(solar[i] / 10);
    let panels = '';
    for (let k = 0; k < n; k++) {
      panels += `<g transform="translate(${Math.floor(k / 10) * 25} ${(9 - (k % 10)) * 19}) skewX(-14)"><rect width="21" height="15" fill="var(--ink)"/><path d="M7 0v15M14 0v15M0 7.5h21" stroke="#6F86D6" stroke-width=".8"/></g>`;
    }
    const w = Math.ceil(n / 10) * 25 + 8;
    return `<figure>${svg(w, 190, `${year}: ${n} panels for ${fmt(solar[i])} GWh`, panels, `-4 0 ${w} 190`)}<figcaption><b>${fmt(solar[i])} GWh</b>${year}</figcaption></figure>`;
  }).join('')}</div>`;

  const last = years.length - 1;
  const mix = [
    { name: 'Conventional', value: conventional[last], color: 'var(--ink)' },
    { name: 'Solar', value: solar[last], color: 'var(--copper)' },
    { name: 'Wind', value: wind[last], color: 'var(--malachite)' },
    { name: 'Biomass', value: biomass[last], color: 'var(--verdigris)' },
  ];
  const total = sum(mix.map((m) => m.value));

  const draw = (width) => {
    let x = 0;
    const strip = mix.map((m, i) => {
      const w = (m.value / total) * width;
      const start = x;
      x += w;
      const rect = `<rect x="${n2(start)}" y="30" width="${n2(w)}" height="72" fill="${m.color}"/>`;
      if (i < 2) {
        return rect + text(start + 8, 60, m.name, 'style="fill:#fff"') + text(start + 8, 84, fmt(m.value), 'class="m" style="fill:#fff"');
      }
      const centre = start + w / 2;
      const drop = i === 2 ? 120 : 146;
      return rect + `<path d="M${n2(centre)} 102V${drop}" stroke="var(--ink)"/>`
        + text(Math.min(centre + 2, width), drop + 16, `${m.name} ${fmt(m.value)}`, `class="b" ${end}`);
    }).join('');
    el.innerHTML = arrays + svg(width, 168, `Electricity produced in 2025: ${mix.map((m) => `${m.name.toLowerCase()} ${fmt(m.value)} GWh`).join(', ')}.`,
      text(0, 18, 'Electricity produced in 2025, GWh', 'class="m"') + strip);
  };
  return { el, draw };
}

/* 9. Water */

export function renderWater(figure) {
  const { years, surface, desalinated, ground } = D.water;
  const el = mount(figure,
    'The height of the water is the volume supplied in a year, in million m³.',
    table(['t-water', 'Sources of water, million m³', ['Year', 'Fresh surface water', 'Desalinated', 'Fresh groundwater'],
      years.map((y, i) => [y, fmt(surface[i]), fmt(desalinated[i]), fmt(ground[i])])]));

  const draw = (width) => {
    const columns = width >= 640 ? 4 : 2;
    const cell = width / columns;
    const tank = Math.min(columns === 4 ? 112 : 90, (cell - 20) / 2);
    const scale = columns === 4 ? 3.2 : 2.2;
    const tall = 100 * scale;
    const rowHeight = tall + 92;
    const pairs = years.map((year, i) => {
      const x = (i % columns) * cell + (cell - 2 * tank - 8) / 2;
      const top = Math.floor(i / columns) * rowHeight + 46;
      const bottom = top + tall;
      const tanks = [[surface[i], 'var(--ink)', ['Fresh surface', 'water']], [desalinated[i], 'var(--water)', ['Desalinated', 'water']]]
        .map(([v, color, name], j) => {
          const tx = x + j * (tank + 8);
          const level = bottom - v * scale;
          const q = tank / 4;
          return `<path d="M${n2(tx)} ${n2(level)}q${n2(q / 2)} -7 ${n2(q)} 0t${n2(q)} 0t${n2(q)} 0t${n2(q)} 0V${bottom}H${n2(tx)}Z" fill="${color}"/>`
            + `<path d="M${n2(tx)} ${top}V${bottom}h${n2(tank)}V${top}" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`
            + text(tx + tank / 2, level + 30, fmt(v), `class="n" style="fill:#fff" ${mid}`)
            + (i === 0 ? name.map((line, k) => text(tx + tank / 2, top - 26 + k * 17, line, `class="b" ${mid}`)).join('') : '');
        }).join('');
      return tanks + text(x + tank + 4, bottom + 28, year, `class="m" ${mid}`);
    }).join('');
    el.innerHTML = svg(width, (years.length / columns) * rowHeight, 'Paired water tanks: desalinated water rose from 29.8 to 77.2 million m³ between 2020 and 2024 and passed fresh surface water, which fell to 71.4.', pairs);
  };
  return { el, draw };
}

/* 10. Broadband */

function mulberry32(seed) {
  return () => {
    let t = (seed += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function renderBroadband(figure) {
  const { years, share } = D.broadband;
  const random = mulberry32(2026);
  const order = Array.from({ length: 100 }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const el = mount(figure,
    'One window is 1% of households. A lit window is a home with 100 Mbit/s or faster.',
    table(['t-broadband', 'Households with download speed of 100 Mbit/s or more', ['Year', '% of households'],
      years.map((y, i) => [y, fmt(share[i])])]));

  el.innerHTML = `<div class="blocks">${years.map((year, i) => {
    const count = Math.round(share[i]);
    const lit = new Set(order.slice(0, count));
    let windows = '';
    for (let k = 0; k < 100; k++) {
      windows += `<rect x="${10 + (k % 10) * 18}" y="${22 + Math.floor(k / 10) * 24}" width="11" height="15" fill="${lit.has(k) ? '#F4B93A' : '#2B3C7C'}"/>`;
    }
    return `<figure><svg viewBox="0 0 193 280" role="img" aria-label="${year}: ${count} of 100 windows lit, ${fmt(share[i])}% of households."><path d="M28 0h40v10H28zM0 10h193v270H0z" fill="#0C1742"/>${windows}<rect x="88" y="264" width="17" height="16" fill="#2B3C7C"/></svg><figcaption><b>${fmt(share[i])}%</b>${year}</figcaption></figure>`;
  }).join('')}</div>`;
}

/* 11. EU */

const EU_SHORT = ['Population change per 1,000', 'Employment %', 'Unemployment %', 'Output per worker, EU=100', 'Adults in learning %', 'Education spending % GDP', 'Upper secondary %', 'Internet users %'];

export function renderEu(figure) {
  const { countries, euRows } = D;
  const cyprus = countries.indexOf('Cyprus');
  const show = (v) => (v === null ? 'no figure' : fmt(v));
  figure.innerHTML = `<label class="compare">Compare with <select>${countries
    .map((c, i) => (i === cyprus ? '' : `<option value="${i}"${c === 'Greece' ? ' selected' : ''}>${c}</option>`)).join('')}</select></label>
<div class="chart"></div>
<p class="key">One tick is one EU country. Each row has its own scale, from the lowest value to the highest.</p>
${table(['t-eu', 'EU member states. Education spending is for 2023 (Croatia 2022), all else for 2025.', ['Country', ...EU_SHORT], [
    ['EU-27', ...euRows.map((r) => show(r.eu))],
    ...countries.map((c, i) => [c, ...euRows.map((r) => show(r.values[i]))]),
  ]])}`;
  const select = figure.querySelector('select');
  const el = figure.querySelector('.chart');
  let width = 0;

  const draw = (w) => {
    width = w;
    const other = Number(select.value);
    const rowHeight = 124;
    const x0 = 46;
    const x1 = width - 46;
    const rows = euRows.map((row, r) => {
      const known = row.values.filter((v) => v !== null);
      const min = Math.min(...known);
      const max = Math.max(...known);
      const x = (v) => x0 + ((v - min) / (max - min)) * (x1 - x0);
      const top = r * rowHeight;
      const axis = top + 50;
      const tag = (v, y, content, color) => {
        const half = content.length * 4;
        return text(Math.min(Math.max(v, half), width - half), y, content, `class="b" style="fill:${color}" ${mid}`);
      };
      const mine = row.values[cyprus];
      const theirs = row.values[other];
      return text(0, top + 16, row.label, 'class="m"')
        + `<path d="M${x0} ${axis}H${x1}" stroke="var(--verdigris)"/>`
        + known.map((v) => `<path d="M${n2(x(v))} ${axis - 8}v16" stroke="var(--verdigris)" stroke-width="2"/>`).join('')
        + text(x0 - 8, axis + 5, fmt(min), end) + text(x1 + 8, axis + 5, fmt(max))
        + `<path d="M${n2(x(row.eu))} ${axis - 15}v30" stroke="var(--ink)" stroke-width="3"/>`
        + (theirs === null ? '' : `<circle cx="${n2(x(theirs))}" cy="${axis}" r="7" fill="var(--malachite)" stroke="var(--patina)" stroke-width="1.5"/>`)
        + `<circle cx="${n2(x(mine))}" cy="${axis}" r="8" fill="var(--copper)" stroke="var(--patina)" stroke-width="1.5"/>`
        + tag(x(mine), axis - 17, `Cyprus ${fmt(mine)}`, 'var(--copper)')
        + tag(theirs === null ? width / 2 : x(theirs), axis + 32, `${countries[other]}${theirs === null ? ': no figure' : ` ${fmt(theirs)}`}`, 'var(--ink)')
        + tag(x(row.eu), axis + 50, `EU ${fmt(row.eu)}`, 'var(--ink)');
    }).join('');
    el.innerHTML = svg(width, euRows.length * rowHeight, `Eight measures comparing Cyprus, in copper, with the EU average and ${countries[other]} across the 27 member states.`, rows);
  };
  select.addEventListener('change', () => draw(width));
  return { el, draw };
}
