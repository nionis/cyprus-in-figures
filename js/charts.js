// One render function per figure. A render function fills its <figure>, comparing the latest
// year with `from`, and when the picture depends on the container width returns draw(width).
import * as D from './data.js';
import { districts } from './map.js';

const fmt = (v, digits = 1) => v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const int = (v) => fmt(v, 0);
const sum = (list) => list.reduce((a, b) => a + b, 0);
const n2 = (v) => Math.round(v * 100) / 100;
const signed = (v, digits = 1) => {
  const size = fmt(Math.abs(v), digits);
  return Number(size.replaceAll(',', '')) === 0 ? size : `${v > 0 ? '+' : '\u2212'}${size}`;
};

/** Indexes of the two years to compare. A section whose latest year is `from` compares with the year before. */
export function span({ years }, from) {
  const last = years.length - 1;
  const first = years.indexOf(from);
  return [first < last ? first : last - 1, last];
}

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
const TOTAL_DOTS = 997;

export function views(from) {
  const P = D.population;
  const [a, b] = span(P, from);
  const people = (list) => `${int(list[b] * 1000)}<br>${signed((list[b] - list[a]) * 1000, 0)}`;
  const before = Math.round(P.total[a]);
  return {
    where: {
      status: `Grouped by where they live, with the change since ${from}.`,
      groups: P.districts.map((d, i) => ({
        name: d.name,
        dots: [374, 60, 168, 284, 111][i], // largest remainder, so they add to 997
        value: `${fmt(d.thousands[b])}<span class="unit"> thousand</span>, ${signed(d.thousands[b] - d.thousands[a])}`,
        at: [[414, 355], [713, 360], [543, 400], [300, 468], [110, 438]][i],
        over: i < 2,
      })),
    },
    age: {
      status: `Grouped by how old they are, with the shares of ${from}.`,
      groups: P.ages.map((g, i) => ({
        name: g.name,
        dots: [149, 660, 188][i],
        value: `${fmt(g.share[b])}%<br>was ${fmt(g.share[a])}%`,
        at: [[170, 340], [480, 340], [800, 340]][i],
      })),
    },
    sex: {
      status: `Grouped into women and men, with the change since ${from}.`,
      groups: [
        { name: 'Women', dots: 507, value: people(P.women), at: [300, 340] },
        { name: 'Men', dots: 490, value: people(P.men), at: [700, 340] },
      ],
    },
    new: {
      status: `Grouped into the population of ${from} and the people added since.`,
      groups: [
        { name: `Here in ${from}`, dots: before, value: int(P.total[a] * 1000), at: [380, 340] },
        { name: 'Added since', dots: TOTAL_DOTS - before, value: `${int((P.total[b] - P.total[a]) * 1000)} more`, at: [760, 340], className: 'added' },
      ],
    },
  };
}

function heroTable(from) {
  const P = D.population;
  const [a, b] = span(P, from);
  const row = (name, list, unit = '') => [name, `${fmt(list[a])}${unit}`, `${fmt(list[b])}${unit}`, signed(list[b] - list[a])];
  return table(['t-hero', 'Population at the end of the year, thousands or % of people', ['Group', P.years[a], P.years[b], 'Change'], [
    row('Everyone', P.total),
    ...P.districts.map((d) => row(d.name, d.thousands)),
    row('Women', P.women),
    row('Men', P.men),
    ...P.ages.map((g) => row(`Aged ${g.name}`, g.share, '%')),
  ]]);
}

/** Builds the dot map once and returns show(viewName, from), which regroups it. */
export function renderHero(figure) {
  const dots = Array.from({ length: TOTAL_DOTS }, (_, i) =>
    `<circle class="dot" r="2.7" style="--delay:${Math.round((i / TOTAL_DOTS) * 200)}ms"/>`).join('');

  figure.innerHTML = `<div class="map">
<svg viewBox="0 0 1000 600" role="img" aria-label="Map of Cyprus with 997 dots, one for every thousand people, clustered by district. Lefkosia has the most."><g class="island">${islandPaths()}</g><g>${dots}</g></svg>
<div class="labels" aria-hidden="true"></div></div>
<fieldset><legend class="sr">Group the dots by</legend>${[['where', 'Where they live'], ['age', 'How old they are'], ['sex', 'Women and men'], ['new', '']]
    .map(([value, label], i) => `<label><input type="radio" name="view" value="${value}"${i ? '' : ' checked'}><span>${label}</span></label>`).join('')}</fieldset>
<p class="status" role="status"></p>
<p class="note">One dot is 1,000 people. Dots are grouped by district, not placed at addresses. Figures cover the government-controlled area, so Keryneia has none.</p>
<div class="numbers"></div>`;

  const map = figure.querySelector('.map');
  const labels = figure.querySelector('.labels');
  const status = figure.querySelector('.status');
  const numbers = figure.querySelector('.numbers');
  const newLabel = figure.querySelector('[value="new"] + span');
  const circles = figure.querySelectorAll('.dot');
  let shownFrom;

  return function show(name, from) {
    const all = views(from);
    const view = all[name];
    if (from !== shownFrom) {
      shownFrom = from;
      newLabel.textContent = `New since ${from}`;
      numbers.innerHTML = heroTable(from);
      const before = all.new.groups[0].dots;
      circles.forEach((circle, i) => circle.classList.toggle('added', i >= before));
    }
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

function arrivals(count) {
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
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
}

export function renderMigration(figure, from) {
  const { years, births, deaths } = D.vitals;
  const { net } = D.migration;
  const pair = span(D.vitals, from);
  const natural = births.map((n, i) => n - deaths[i]);
  const row = (name, list) => [name, ...pair.map((i) => int(list[i])), signed(list[pair[1]] - list[pair[0]], 0)];
  const el = mount(figure,
    'One dot is 100 people. Copper dots are net migration, dark dots are births minus deaths.',
    table(['t-migration', 'Population change', ['People', ...pair.map((i) => years[i]), 'Change'], [
      row('Births', births),
      row('Deaths', deaths),
      row('Births minus deaths (calculated)', natural),
      row('Net migration', net),
    ]]));
  el.innerHTML = `<div class="pair">${pair.map((i) => {
    const here = cluster(Math.round(natural[i] / 100), 9).map(([x, y]) => `<circle cx="${n2(440 + x)}" cy="${n2(380 + y)}" r="6" fill="var(--ink)"/>`).join('');
    return `<div><p class="year">${years[i]}</p><div class="isle"><svg viewBox="0 0 1040 620" role="img" aria-label="${years[i]}: net migration of ${int(net[i])} people, and ${int(natural[i])} more births than deaths.">
${islandPaths('fill="var(--patina)" stroke="var(--patina)" stroke-width="1.5"')}${here}${arrivals(Math.round(net[i] / 100))}</svg>
<div class="label" style="left:42%;top:52%;transform:translate(-50%,-100%)"><b>${int(natural[i])}</b>more births than deaths</div>
<div class="label" style="left:47%;top:80%;color:var(--copper)"><b>${int(net[i])}</b>net migration</div></div></div>`;
  }).join('')}</div>`;
}

/* 2. Temperature */

export function renderSun(figure) {
  const { months, actual, normal, year, yearNormal } = D.temperature;
  const diffs = actual.map((a, i) => a - normal[i]);
  const degrees = (d) => `${signed(d)}°`;
  const el = mount(figure,
    'Each ray is the average daily high of one month. The dark arc is the 1961 to 2010 normal and copper is the part above it.',
    table(['t-sun', 'Mean daily maximum temperature, °C', ['Month', '2025', 'Normal 1961 to 2010', 'Difference'], [
      ...months.map((m, i) => [m, fmt(actual[i]), fmt(normal[i]), degrees(diffs[i])]),
      ['Year', fmt(year), fmt(yearNormal), degrees(year - yearNormal)],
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
        + text(lx, ly + 14, degrees(diffs[i]), mid);
    }).join('');

    el.innerHTML = svg(size, size, 'Average daily high by month in 2025: eleven months were above the 1961 to 2010 normal, and February was below it.',
      `<circle r="${n2(inner - 6)}" fill="var(--citrus)"/>${text(0, -8, `${fmt(year)}°`, `class="n" ${mid}`)}${text(0, 12, 'average', mid)}${text(0, 28, 'daily high', mid)}${rays}`,
      `${-size / 2} ${-size / 2} ${size} ${size}`);
  };
  return draw;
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

export function renderIndustries(figure, from) {
  const { years, total } = D.industries;
  const [a, b] = span(D.industries, from);
  const rows = D.industries.rows.map((r) => ({ ...r, from: r.value[a], to: r.value[b] }));
  const el = mount(figure,
    'Each line is one industry. Its ends are gross value added at current prices, in € millions.',
    table(['t-industries', 'Gross value added, € millions', ['Industry', years[a], years[b], 'Change (calculated)', `Share of ${years[b]} total (calculated)`],
      rows.map((r) => [r.name, fmt(r.from), fmt(r.to), `${signed((r.to / r.from - 1) * 100)}%`, `${fmt((r.to / total[b]) * 100)}%`])]));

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
    // Crop the empty range below the lowest line, keeping the scale the same for both years.
    el.innerHTML = svg(width, Math.max(...left, ...right) + 14, `Slope chart from ${years[a]} to ${years[b]}: information and communication grew from €${int(rows[0].from)} million to €${int(rows[0].to)} million, the largest of these industries.`,
      text(x0, 16, years[a], `class="m" ${mid}`) + text(x1, 16, years[b], `class="m" ${mid}`) + lines);
  };
  return draw;
}

/* 4. Prices */

export function renderReceipt(figure, from) {
  const { years, all } = D.prices;
  const [a, b] = span(D.prices, from);
  const price = (item) => (100 * item.index[b]) / item.index[a];
  const items = [...D.prices.items].sort((p, q) => price(q) - price(p));
  const el = mount(figure,
    `Each bar starts at €100. Copper costs more than in ${years[a]}, green costs less.`,
    table(['t-receipt', `Price in ${years[b]} of what cost €100 in ${years[a]} (calculated)`, ['Item', '€'],
      [...items, all].map((i) => [i.name, fmt(price(i), 2)])]));

  const draw = (width) => {
    const w = Math.min(width, 640);
    const pad = w < 420 ? 16 : 40;
    const x = (v) => pad + ((v - 93) / 45) * (w - 2 * pad);
    const row = 50;
    const first = 112;
    const rule = first + items.length * row + 4;
    const height = rule + 96;

    const line = (item, top, big) => {
      const v = price(item);
      const tone = item === all || v >= 100 ? 'var(--copper)' : 'var(--malachite)';
      const cls = big ? 'class="n"' : 'class="m" style="font-weight:400"';
      const y = top + (big ? 34 : 24);
      return text(pad, y, item.name, cls) + text(w - pad, y, `€${fmt(v, 2)}`, `${cls} ${end}`)
        + `<rect x="${n2(Math.min(x(100), x(v)))}" y="${y + 9}" width="${n2(Math.max(2, Math.abs(x(v) - x(100))))}" height="${big ? 14 : 8}" fill="${tone}"/>`
        + `<path d="M${n2(x(100))} ${y + 5}v${big ? 22 : 16}" stroke="var(--ink)" stroke-width="2"/>`;
    };

    const teeth = Math.round(w / 12);
    const step = w / teeth;
    let edge = `M0 0H${w}V${height - 12}`;
    for (let i = teeth; i > 0; i--) edge += `L${n2((i - .5) * step)} ${height}L${n2((i - 1) * step)} ${height - 12}`;

    el.innerHTML = svg(w, height, `Till receipt: what cost €100 in ${years[a]} cost €${fmt(price(all), 2)} in ${years[b]} across all items.`,
      `<path d="${edge}Z" fill="var(--paper)"/>`
      + text(w / 2, 46, `What cost €100 in ${years[a]}`, `class="n" ${mid}`)
      + text(w / 2, 70, `price in ${years[b]}`, mid)
      + text(x(100), 104, '€100', `class="b" ${mid}`)
      + items.map((item, i) => line(item, first + i * row, false)).join('')
      + `<path d="M${pad} ${rule + 6}H${w - pad}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 5"/>`
      + line(all, rule + 8, true));
  };
  return draw;
}

/* 5. Debt */

export function renderDebt(figure, from) {
  const { years, debt, balance } = D.debt;
  const pair = span(D.debt, from);
  const el = mount(figure,
    `One coin is 2% of GDP. The copper stack is ${years[pair[1]]}.`,
    table(['t-debt', 'General government, % of GDP', ['Year', 'Gross debt', 'Budget balance'],
      years.map((y, i) => [y, fmt(debt[i]), signed(balance[i])])]));

  const draw = (width) => {
    const small = width < 640;
    const w = Math.min(width, 560);
    const stack = small ? 108 : 150;
    const pitch = small ? 5 : 7;
    const rx = stack / 2;
    const ry = small ? 11 : 16;
    const thick = small ? 4 : 5;
    const coinsIn = (i) => Math.round(debt[i] / 2);
    const base = 48 + Math.max(...pair.map(coinsIn)) * pitch + ry;
    const height = base + ry + 76;

    const stacks = pair.map((i, side) => {
      const cx = w * [.25, .75][side];
      const [edge, top] = side ? ['#A3420F', '#D9824F'] : ['#3E4C86', '#7C88B8'];
      const count = coinsIn(i);
      let coins = '';
      for (let k = 0; k < count; k++) {
        const y = base - k * pitch;
        coins += `<path d="M${n2(cx - rx)} ${y}v${thick}a${rx} ${ry} 0 0 0 ${stack} 0v${-thick}" fill="${edge}" stroke="#fff" stroke-width=".8"/><ellipse cx="${n2(cx)}" cy="${y}" rx="${rx}" ry="${ry}" fill="${top}" stroke="#fff" stroke-width=".8"/>`;
      }
      return coins
        + text(cx, base - (count - 1) * pitch - ry - 10, `${fmt(debt[i])}%`, `class="n" ${mid}`)
        + text(cx, base + ry + thick + 24, years[i], `class="m" ${mid}`)
        + text(cx, base + ry + thick + 48, `budget ${signed(balance[i])}%`, mid);
    }).join('');

    el.innerHTML = svg(w, height, `Two coin stacks: public debt was ${pair.map((i) => `${fmt(debt[i])}% of GDP in ${years[i]}`).join(' and ')}.`, stacks);
  };
  return draw;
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

export function renderTourism(figure, from) {
  const { years, countries, total } = D.tourism;
  const [a, b] = span(D.tourism, from);
  const groups = [
    ...countries,
    { name: 'Everywhere else', thousands: total.map((t, i) => t - sum(countries.map((c) => c.thousands[i]))), calculated: true },
  ];
  const el = mount(figure,
    `One parasol is 10,000 tourist arrivals in ${years[b]}. Copper parasols are the growth since ${years[a]}.`,
    table(['t-tourism', 'Tourist arrivals, thousands', ['From', years[a], years[b], 'Change'],
      [...groups, { name: 'All arrivals', thousands: total }].map((g) => [
        g.calculated ? `${g.name} (calculated)` : g.name, fmt(g.thousands[a]), fmt(g.thousands[b]), signed(g.thousands[b] - g.thousands[a])])]));

  el.innerHTML = `${PARASOL}<div class="beach">${groups.map((g) => {
    const before = Math.round(g.thousands[a] / 10);
    const now = Math.round(g.thousands[b] / 10);
    const spacing = 8.6;
    const r = spacing * Math.sqrt(now) + 9;
    const change = `${signed(g.thousands[b] - g.thousands[a])} since ${years[a]}`;
    const marks = cluster(now, spacing).map(([x, y], i) =>
      `<use href="#parasol" x="${n2(x - 6.25)}" y="${n2(y - 6.25)}" width="12.5" height="12.5" style="color:var(--${i < before ? 'ink' : 'copper'})"/>`).join('');
    return `<figure>${svg(2 * r, 2 * r, `${g.name}: ${fmt(g.thousands[b])} thousand, ${change}`, marks, `${n2(-r)} ${n2(-r)} ${n2(2 * r)} ${n2(2 * r)}`)}<figcaption><b>${g.name}</b>${fmt(g.thousands[b])} thousand<br>${change}</figcaption></figure>`;
  }).join('')}</div>`;
}

/* 7. Trade */

function tradeSide({ total, partners }, a, b) {
  const rest = (i) => total[i] - sum(partners.map((p) => p.value[i]));
  return {
    total: total[b],
    before: total[a],
    list: [...partners.map((p) => ({ name: p.name, value: p.value[b], before: p.value[a] })),
      { name: 'All other', value: rest(b), before: rest(a) }],
  };
}

export function renderTrade(figure, from) {
  const { years } = D.trade;
  const [a, b] = span(D.trade, from);
  const imports = tradeSide(D.trade.imports, a, b);
  const exports = tradeSide(D.trade.exports, a, b);
  const rows = ({ list, total, before }, all) => [...list, { name: all, value: total, before }].map((p) => [
    p.name === 'All other' ? 'All other (calculated)' : p.name, fmt(p.before), fmt(p.value), signed(p.value - p.before), `${fmt((p.value / total) * 100)}%`]);
  const head = (first) => [first, years[a], years[b], 'Change', `Share of ${years[b]} (calculated)`];
  const el = mount(figure,
    `Ribbon thickness is the value of goods in ${years[b]}, in € millions. The dark bar at each outer end is the thickness in ${years[a]}. The second number is the change.`,
    table(['t-trade-in', 'Imports of goods, € millions', head('From'), rows(imports, 'All imports')],
      ['t-trade-out', 'Exports of goods, € millions', head('To'), rows(exports, 'All exports')]));

  // Lays out one side: ribbons between labelled outer ends at x0 and a solid bundle at x1.
  const ribbons = ({ list, x0, x1, middle, k, labelX, anchor, color, short }) => {
    const slots = list.map((p) => Math.max(p.value * k, p.before * k, 36));
    const barX = x1 > x0 ? x0 : x0 - 5;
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
        + `<rect x="${n2(barX)}" y="${n2(cy - Math.max(1, (p.before * k) / 2))}" width="5" height="${n2(Math.max(2, p.before * k))}" fill="var(--ink)"/>`
        + text(labelX, cy - 2, name, `${anchor}${p.name === 'Libya' ? ' class="b"' : ''}`)
        + text(labelX, cy + 14, `<tspan class="b">${int(p.value)}</tspan> ${signed(p.value - p.before, 0)}`, anchor);
    }).join('');
  };
  const importColor = () => 'fill="var(--ink)" fill-opacity=".55" stroke="var(--patina)"';
  const exportColor = (p) => `fill="var(--${p.name === 'Libya' ? 'copper' : 'malachite'})"`;
  const island = (cx, cy, w) => `<g transform="translate(${n2(cx - w / 2)} ${n2(cy - w * .29)}) scale(${n2(w) / 1000})">${islandPaths('fill="var(--paper)" stroke="var(--paper)" stroke-width="3"')}</g>`;
  const heading = (x, y, label, total, anchor) => text(x, y, `${label} €${fmt(total)}mn`, `class="m" ${anchor}`);
  const label = `Goods trade in ${years[b]}: imports flow into Cyprus from the left, led by Greece, and exports flow out to the right, led by Libya. A bar marks each partner's value in ${years[a]}.`;

  const draw = (width) => {
    if (width >= 640) {
      const height = 420;
      const middle = 224;
      const cx = width / 2;
      const isle = Math.min(260, width * .24);
      const column = width < 900 ? 130 : 180;
      const reach = isle / 2 + 10;
      const k = 170 / imports.total;
      el.innerHTML = svg(width, height, label,
        ribbons({ list: imports.list, x0: column, x1: cx - reach, middle, k, labelX: column - 8, anchor: end, color: importColor })
        + ribbons({ list: exports.list, x0: width - column, x1: cx + reach, middle, k, labelX: width - column + 8, anchor: '', color: exportColor, short: width < 900 })
        + island(cx, middle, isle)
        + heading(0, 18, 'Imports', imports.total, '')
        + heading(width, 18, 'Exports', exports.total, end));
      return;
    }
    const k = 130 / imports.total;
    const isle = 92;
    const column = 122;
    const panel = (list) => list.length * 42 + 60;
    const inHeight = panel(imports.list);
    const outTop = inHeight + 24;
    const height = outTop + panel(exports.list);
    const inMiddle = inHeight / 2 + 20;
    const outMiddle = outTop + panel(exports.list) / 2 + 20;
    el.innerHTML = svg(width, height, label,
      ribbons({ list: imports.list, x0: column, x1: width - isle - 8, middle: inMiddle, k, labelX: column - 8, anchor: end, color: importColor, short: true })
      + island(width - isle / 2, inMiddle, isle)
      + heading(0, 18, 'Imports', imports.total, '')
      + ribbons({ list: exports.list, x0: width - column, x1: isle + 8, middle: outMiddle, k, labelX: width - column + 8, anchor: '', color: exportColor, short: true })
      + island(isle / 2, outMiddle, isle)
      + heading(width, outTop + 18, 'Exports', exports.total, end));
  };
  return draw;
}

/* 8. Electricity */

export function renderSolar(figure, from) {
  const { years, solar, wind, biomass, conventional } = D.electricity;
  const pair = span(D.electricity, from);
  const [a, b] = pair;
  const before = Math.round(solar[a] / 10);
  const el = mount(figure,
    `One panel is 10 GWh of solar output, and copper panels were added since ${years[a]}. The strips show all electricity produced, on one scale.`,
    table(['t-solar', 'Electricity production, GWh', ['Source', ...years], [
      ['Solar photovoltaic', ...solar.map((v) => fmt(v))],
      ['Wind', ...wind.map((v) => fmt(v))],
      ['Biomass', ...biomass.map((v) => fmt(v))],
      ['Conventional fuels', ...conventional.map((v) => fmt(v))],
    ]]));

  const arrays = `<div class="arrays">${pair.map((i) => {
    const n = Math.round(solar[i] / 10);
    let panels = '';
    for (let k = 0; k < n; k++) {
      panels += `<g transform="translate(${Math.floor(k / 10) * 25} ${(9 - (k % 10)) * 19}) skewX(-14)"><rect width="21" height="15" fill="var(--${k < before ? 'ink' : 'copper'})"/><path d="M7 0v15M14 0v15M0 7.5h21" stroke="${k < before ? '#6F86D6' : '#E9A47C'}" stroke-width=".8"/></g>`;
    }
    const w = Math.ceil(n / 10) * 25 + 8;
    return `<figure>${svg(w, 190, `${years[i]}: ${n} panels for ${fmt(solar[i])} GWh`, panels, `-4 0 ${w} 190`)}<figcaption><b>${fmt(solar[i])} GWh</b>${years[i]}</figcaption></figure>`;
  }).join('')}</div>`;

  const mix = (i) => [
    { name: 'Conventional', value: conventional[i], color: 'var(--ink)' },
    { name: 'Solar', value: solar[i], color: 'var(--copper)' },
    { name: 'Wind', value: wind[i], color: 'var(--malachite)' },
    { name: 'Biomass', value: biomass[i], color: 'var(--verdigris)' },
  ];
  const widest = Math.max(...pair.map((i) => sum(mix(i).map((m) => m.value))));

  const draw = (width) => {
    const strip = (i) => {
      const parts = mix(i);
      let x = 0;
      const shapes = parts.map((m, n) => {
        const w = (m.value / widest) * width;
        const start = x;
        x += w;
        const rect = `<rect x="${n2(start)}" y="30" width="${n2(w)}" height="64" fill="${m.color}"/>`;
        // A narrow solar block has no room for its label, so it goes above.
        if (n === 1 && w < 64) return rect + text(start + w, 18, `Solar ${fmt(m.value)}`, `class="b" ${end}`);
        if (n < 2) return rect + text(start + 8, 56, m.name, 'style="fill:#fff"') + text(start + 8, 78, fmt(m.value), 'class="m" style="fill:#fff"');
        const centre = start + w / 2;
        const drop = n === 2 ? 104 : 124;
        return rect + `<path d="M${n2(centre)} 94V${drop}" stroke="var(--ink)"/>`
          + text(centre - 6, drop + 6, `${m.name} ${fmt(m.value)}`, `class="b" ${end}`);
      }).join('');
      return svg(width, 144, `Electricity produced in ${years[i]}: ${parts.map((m) => `${m.name.toLowerCase()} ${fmt(m.value)} GWh`).join(', ')}.`,
        text(0, 18, `${years[i]}, GWh`, 'class="m"') + shapes);
    };
    el.innerHTML = arrays + pair.map(strip).join('');
  };
  return draw;
}

/* 9. Water */

export function renderWater(figure, from) {
  const { years, surface, desalinated, ground } = D.water;
  const pair = span(D.water, from);
  const el = mount(figure,
    'The height of the water is the volume supplied in a year, in million m³.',
    table(['t-water', 'Sources of water, million m³', ['Year', 'Fresh surface water', 'Desalinated', 'Fresh groundwater'],
      years.map((y, i) => [y, fmt(surface[i]), fmt(desalinated[i]), fmt(ground[i])])]));

  const draw = (width) => {
    const cell = width / 2;
    const tank = Math.min(140, (cell - 20) / 2);
    const scale = width >= 560 ? 3.2 : 2.4;
    const top = 46;
    const bottom = top + 100 * scale;
    const tanks = pair.map((i, side) => {
      const x = side * cell + (cell - 2 * tank - 8) / 2;
      return [[surface[i], 'var(--ink)', ['Fresh surface', 'water']], [desalinated[i], 'var(--water)', ['Desalinated', 'water']]]
        .map(([v, color, name], j) => {
          const tx = x + j * (tank + 8);
          const level = bottom - v * scale;
          const q = tank / 4;
          return `<path d="M${n2(tx)} ${n2(level)}q${n2(q / 2)} -7 ${n2(q)} 0t${n2(q)} 0t${n2(q)} 0t${n2(q)} 0V${bottom}H${n2(tx)}Z" fill="${color}"/>`
            + `<path d="M${n2(tx)} ${top}V${bottom}h${n2(tank)}V${top}" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`
            + text(tx + tank / 2, level + 30, fmt(v), `class="n" style="fill:#fff" ${mid}`)
            + name.map((line, k) => text(tx + tank / 2, top - 26 + k * 17, line, `class="b" ${mid}`)).join('');
        }).join('') + text(x + tank + 4, bottom + 28, years[i], `class="m" ${mid}`);
    }).join('');
    el.innerHTML = svg(width, bottom + 40, `Paired water tanks. ${pair.map((i) => `${years[i]}: fresh surface water ${fmt(surface[i])}, desalinated ${fmt(desalinated[i])} million m³`).join('. ')}.`, tanks);
  };
  return draw;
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

export function renderBroadband(figure, from) {
  const { years, share } = D.broadband;
  const pair = span(D.broadband, from);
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

  el.innerHTML = `<div class="blocks">${pair.map((i) => {
    const year = years[i];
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
  return draw;
}
