// The simple pictures: rows of countable things, read from tables.js. One render function per
// figure, called as render(figure, from) and following the same rules as charts.js.
import { cluster, compared, fmt, int, islandPaths, mid, mount, n2, row, signed, span, sum, svg, table, text, whole, yearLabel } from './lib.js';
import { stations, tables } from './tables.js';

const line = 'fill="none" stroke="currentColor"';
const ICONS = {
  person: '<circle cx="10" cy="5" r="3.7"/><path d="M3.5 19v-4a6.5 5 0 0 1 13 0v4z"/>',
  candle: '<path d="M6 8.5h8v11H6zM10 .5c2.8 2.8 3 4.6 0 7-3-2.4-2.8-4.2 0-7z"/>',
  rings: `<g ${line} stroke-width="2"><circle cx="7" cy="11" r="4.8"/><circle cx="13" cy="11" r="4.8"/></g>`,
  cap: `<path d="M10 3.5 19.5 8 10 12.5.5 8zM4.5 11.2v4c2.6 2.4 8.4 2.4 11 0v-4L10 13.8z"/><path d="M18.3 8.5V15" ${line} stroke-width="1.4"/>`,
  cell: '<path fill-rule="evenodd" d="M2 2h16v16H2zM4.4 4.5v11h1.9v-11zM7.5 4.5v11h1.9v-11zM10.6 4.5v11h1.9v-11zM13.7 4.5v11h1.9v-11z"/>',
  note: '<path fill-rule="evenodd" d="M.5 4.5h19v11H.5zM10 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>',
  cheese: '<path fill-rule="evenodd" d="M1 10.5 14 3.5c3 .8 5 3.3 5 7zM1 12h18v6H1zM6.5 13.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM13 13a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"/>',
  pill: '<g transform="rotate(-45 10 10)"><path d="M9.4 5.8H5.2a4.2 4.2 0 0 0 0 8.4h4.2zM10.6 5.8h4.2a4.2 4.2 0 0 1 0 8.4h-4.2z"/></g>',
  case: '<path fill-rule="evenodd" d="M6.5 5.5V2.5h7v3H18v12.5H2V5.5zM8.2 5.5h3.6V4.2H8.2z"/>',
  house: '<path fill-rule="evenodd" d="M10 1.5 19.5 10H17v8.5H3V10H.5zM8 12.5v6h4v-6z"/>',
  wheat: `<path d="M10 19.5V6" ${line} stroke-width="1.4"/><path d="M10 .5c1.7 1.7 1.7 3.5 0 5.2-1.7-1.7-1.7-3.5 0-5.2zM10.5 8.5c.2-2.4 1.5-3.7 3.9-3.9.1 2.5-1.3 3.9-3.9 3.9zM9.5 8.5C9.3 6.1 8 4.8 5.6 4.6c-.1 2.5 1.3 3.9 3.9 3.9zM10.5 13c.2-2.4 1.5-3.7 3.9-3.9.1 2.5-1.3 3.9-3.9 3.9zM9.5 13c-.2-2.4-1.5-3.7-3.9-3.9-.1 2.5 1.3 3.9 3.9 3.9z"/>`,
  car: '<path d="M1 13.5v-3l3-1L6.8 5.5h6.4L16 9.5l3 1v3h-2a2.4 2.4 0 0 0-4.8 0H7.8a2.4 2.4 0 0 0-4.8 0z"/><circle cx="5.4" cy="14" r="1.8"/><circle cx="14.6" cy="14" r="1.8"/>',
  coin: '<circle cx="10" cy="10" r="9"/><path d="M13 7.3a4 4 0 1 0 0 5.4M10 4v12" fill="none" stroke="#fff" stroke-width="1.5"/>',
  cloud: '<path d="M5 16.5a4.2 4.2 0 0 1-.3-8.4A5.3 5.3 0 0 1 14.8 7a4.8 4.8 0 0 1 .4 9.5z"/>',
  bag: '<path d="M7 1.5h6l-1.4 3.3C16 6.3 18 10 18 13.5c0 3.5-2.5 5-8 5s-8-1.5-8-5c0-3.5 2-7.2 6.4-8.7z"/>',
  flask: '<path d="M6.5 1h7v2H12v4.5l5.3 8.3c.9 1.5 0 3.2-1.8 3.2h-11c-1.8 0-2.7-1.7-1.8-3.2L8 7.5V3H6.5z"/>',
  bulb: '<path d="M10 .8a6.3 6.3 0 0 0-3.6 11.4c.8.7 1.1 1.4 1.1 2.3h5c0-.9.3-1.6 1.1-2.3A6.3 6.3 0 0 0 10 .8zM7.5 15.5h5v1.5h-5zM8.3 18h3.4v1.3H8.3z"/>',
};
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${
  Object.entries(ICONS).map(([id, shape]) => `<symbol id="i-${id}" viewBox="0 0 20 20"><g fill="currentColor">${shape}</g></symbol>`).join('')}</svg>`);

/* Building blocks */

const use = (icon, x, y, tone) => `<use href="#i-${icon}" x="${n2(x)}" y="${n2(y)}" width="20" height="20" style="color:var(--${tone})"/>`;

/** Rows of icons, filled from the bottom row up. `segments` is a list of [count, tone]. */
function icons(segments, { icon, cols, label, size = 30 }) {
  const tones = segments.flatMap(([count, tone]) => Array(count).fill(tone));
  const rows = Math.ceil(tones.length / cols);
  const marks = tones.map((tone, i) => use(icon, (i % cols) * 23 + 1.5, (rows - 1 - Math.floor(i / cols)) * 24 + 2, tone)).join('');
  return `<svg viewBox="0 0 ${cols * 23} ${rows * 24}" style="max-width:${cols * size}px" role="img" aria-label="${label}">${marks}</svg>`;
}

/** Icon grids side by side on one scale, each with a big number and a line under it. */
const tally = (items, { icon, cols }) => `<div class="tally">${items.map(({ segments, big, under }) =>
  `<figure>${icons(segments, { icon, cols, label: `${under}: ${big}` })}<figcaption><b>${big}</b>${under}</figcaption></figure>`).join('')}</div>`;

/** Marks for a value before and now: copper is growth, faded is what has gone. */
const before = (a, per) => [[Math.round(a / per), 'ink']];
function now(a, b, per) {
  const was = Math.round(a / per);
  const is = Math.round(b / per);
  return [[Math.min(was, is), 'ink'], [Math.max(0, is - was), 'copper'], [Math.max(0, was - is), 'rest']];
}
function changeKey(a, b, per, year) {
  const step = Math.round(b / per) - Math.round(a / per);
  if (step === 0) return '';
  return step > 0 ? ` Copper is the growth since ${year}.` : ` Faded is the drop since ${year}.`;
}

/** Whole marks for shares that add up to 100, by largest remainder. */
function hundred(values) {
  const total = sum(values);
  const exact = values.map((v) => (v * 100) / total);
  const out = exact.map(Math.floor);
  const order = exact.map((_, i) => i).sort((i, j) => (exact[j] - out[j]) - (exact[i] - out[i]));
  for (let k = 0, left = 100 - sum(out); k < left; k++) out[order[k]]++;
  return out;
}

const legend = (items) => `<ul class="legend">${items.map(({ tone, name, note }) =>
  `<li><i style="background:var(--${tone})"></i><b>${name}</b> ${note}</li>`).join('')}</ul>`;

/** The most common picture: one value in two years, as icons worth `per` each. */
function change(figure, from, { key, id, per, icon, cols, one, show, extra = [] }) {
  const t = tables[key];
  const [a, b] = span(t, from);
  const values = row(key, id);
  const el = mount(figure, `One ${one}.${changeKey(values[a], values[b], per, yearLabel(t, a))}`,
    table(...[key, ...extra].map((k) => compared(k, from))));
  el.innerHTML = tally([
    { segments: before(values[a], per), big: show(values[a]), under: yearLabel(t, a) },
    { segments: now(values[a], values[b], per), big: show(values[b]), under: yearLabel(t, b) },
  ], { icon, cols });
}

/** Shares of a whole in two years, as 100 icons each, with a colour legend. `percent` means the report already gives shares. */
function shares(figure, from, { key, parts, icon, one, big, percent = false, extra = [] }) {
  const t = tables[key];
  const pair = span(t, from);
  const values = parts.map((p) => row(key, p.id));
  const total = (i) => (percent ? 100 : sum(values.map((v) => v[i])));
  const share = (v, i) => `${fmt((v[i] / total(i)) * 100)}%`;
  const el = mount(figure, one, table(...[key, ...extra].map((k) => compared(k, from))));
  el.innerHTML = tally(pair.map((i) => {
    const marks = hundred(values.map((v) => v[i]));
    return { segments: marks.map((n, k) => [n, parts[k].tone]), big: big(i), under: yearLabel(t, i) };
  }), { icon, cols: 10 }) + legend(parts.map((p, k) => ({ ...p, note: `${share(values[k], pair[1])}, was ${share(values[k], pair[0])}` })));
}

/* The island */

const VIEW = [-60, 40, 1080, 660];
const place = (x, y) => `left:${n2(((x - VIEW[0]) / VIEW[2]) * 100)}%;top:${n2(((y - VIEW[1]) / VIEW[3]) * 100)}%`;
const isle = (label, marks, labels) => `<div class="isle"><svg viewBox="${VIEW.join(' ')}" role="img" aria-label="${label}">${
  islandPaths('fill="var(--paper)" stroke="var(--paper)" stroke-width="1.5"')}${marks}</svg>${labels}</div>`;

export function renderBrief(figure) {
  const ruler = (d) => `<path d="${d}" stroke="var(--ink)" stroke-width="2.5" fill="none"/>`;
  figure.innerHTML = isle('Map of Cyprus, 240 km from east to west and 100 km from north to south, with Lefkosia and Mount Olympus marked.',
    `${ruler('M10 655H1000M10 643v24M1000 643v24')}${ruler('M-20 165V597M-32 165h24M-32 597h24')}
<path d="M263 385l20 32h-40z" fill="var(--copper)"/><circle cx="473" cy="283" r="11" fill="var(--ink)"/>`,
    `<div class="label up" style="${place(263, 378)}"><b>Mount Olympus</b>1,953 m</div>
<div class="label up" style="${place(473, 266)}"><b>Lefkosia</b>capital</div>
<div class="label up" style="${place(505, 648)}"><b>240 km</b></div>
<div class="label start" style="${place(-8, 120)}"><b>100 km</b></div>`);
}

const STATION_AT = [[489, 299], [342, 536], [582, 433], [101, 515], [249, 397]];

export function renderStations(figure) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const block = (id, caption, field) => [id, caption, ['Month', ...stations.map((s) => s.name)],
    months.map((m, i) => [m, ...stations.map((s) => signed(s[field][i]).replace('+', ''))])];
  const el = mount(figure, 'Each number is the average daily high in July 2025. Station positions are approximate.',
    table(block('t-high', 'Average daily high in 2025, °C', 'high'), block('t-low', 'Average nightly low in 2025, °C', 'low')));
  el.innerHTML = isle(`Map of five weather stations with the average daily high in July: ${stations.map((s) => `${s.name} ${fmt(s.high[6])}°`).join(', ')}.`,
    STATION_AT.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="var(--copper)"/>`).join(''),
    stations.map((s, i) => {
      const [x, y] = STATION_AT[i];
      const up = i === 0 || i === 4;
      return `<div class="label big${up ? ' up' : ''}" style="${place(x, y + (up ? -16 : 16))}"><b>${fmt(s.high[6])}°</b>${s.name}</div>`;
    }).join(''));
}

/* People */

export function renderLife(figure, from) {
  const people = [['Women', row('life', 'women')], ['Men', row('life', 'men')]];
  const el = mount(figure, 'One candle is one year of life. Copper is the gain since 2005.',
    table(whole('life'), compared('vital', from)));
  el.innerHTML = tally(people.map(([name, [a, b]]) => (
    { segments: now(a, b, 1), big: fmt(b), under: `${name}, up from ${fmt(a)}` })), { icon: 'candle', cols: 10 });
}

export function renderWeddings(figure, from) {
  const t = tables.weddings;
  const all = row('weddings', 'all');
  const residents = row('weddings', 'residents');
  const pair = span(t, from);
  const el = mount(figure, 'One pair of rings is 100 weddings.', table(compared('weddings', from), compared('divorces', from)));
  el.innerHTML = tally(pair.map((i) => {
    const local = Math.round(residents[i] / 100);
    return { segments: [[local, 'ink'], [Math.round(all[i] / 100) - local, 'copper']], big: int(all[i]), under: yearLabel(t, i) };
  }), { icon: 'rings', cols: 10 }) + legend([
    { tone: 'ink', name: 'Residents of Cyprus', note: pair.map((i) => int(residents[i])).reverse().join(', was ') },
    { tone: 'copper', name: 'Couples from abroad', note: pair.map((i) => int(all[i] - residents[i])).reverse().join(', was ') },
  ]);
}

/** Out of 100 people, how many: copper marks for the share, faded for everyone else. */
function outOf100(figure, from, { key, id, icon, one, digits, extra = [] }) {
  const t = tables[key];
  const values = row(key, id);
  const el = mount(figure, one, table(...[key, ...extra].map((k) => compared(k, from))));
  el.innerHTML = tally(span(t, from).map((i) => (
    { segments: [[Math.round(values[i]), 'copper'], [100 - Math.round(values[i]), 'rest']], big: `${fmt(values[i], digits)}%`, under: yearLabel(t, i) })), { icon, cols: 10 });
}

export const renderBills = (figure, from) => outOf100(figure, from, {
  key: 'living', id: 'arrears', icon: 'person', digits: 1, one: 'One figure is 1 in 100 people. Copper figures are behind on their bills.' });

export const renderStudents = (figure, from) => outOf100(figure, from, {
  key: 'schools', id: 'students', icon: 'cap', digits: 0, one: 'One cap is 1 in 100 people aged 20 to 24. Copper caps are enrolled.',
  extra: ['attainment', 'schoolmoney'] });

export function renderHealth(figure, from) {
  const t = tables.health;
  const values = row('health', 'doctor');
  const pair = span(t, from);
  const hole = 7; // dots left out in the middle, where the doctor stands
  const r = 10 * Math.sqrt(Math.max(...pair.map((i) => values[i])) + hole) + 6;
  const el = mount(figure, 'The cross is one doctor and each dot is one person.', table(compared('health', from)));
  el.innerHTML = `<div class="tally">${pair.map((i) => `<figure><svg viewBox="${[-r, -r, 2 * r, 2 * r].map(n2).join(' ')}" style="max-width:380px" role="img" aria-label="${yearLabel(t, i)}: ${values[i]} people for every doctor">${
    cluster(values[i] + hole, 10).slice(hole).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.8" fill="var(--ink)"/>`).join('')
  }<circle r="20" fill="var(--copper)"/><path d="M0 -11V11M-11 0H11" stroke="#fff" stroke-width="7"/></svg><figcaption><b>${values[i]} people</b>${yearLabel(t, i)}</figcaption></figure>`).join('')}</div>`;
}

export const renderPrison = (figure, from) => change(figure, from, {
  key: 'crime', id: 'prison', per: 10, icon: 'cell', cols: 12, one: 'cell is 10 people in prison on 1 September', show: int });

/* Work */

export const renderUnemployment = (figure, from) => change(figure, from, {
  key: 'jobless', id: 'people', per: 1, icon: 'person', cols: 6, one: 'figure is 1,000 people out of work', show: (v) => int(v * 1000), extra: ['work'] });

export const renderWorkers = (figure, from) => shares(figure, from, {
  key: 'workers', percent: true, icon: 'person', one: 'One figure is 1 in 100 workers.', extra: ['jobs'],
  big: (i) => `${fmt(row('workers', 'eu')[i] + row('workers', 'other')[i])}% not Cypriot`,
  parts: [
    { id: 'cy', tone: 'ink', name: 'Cypriots' },
    { id: 'eu', tone: 'malachite', name: 'Other EU nationals' },
    { id: 'other', tone: 'copper', name: 'Other nationalities' },
  ] });

/* Economy */

export const renderGdp = (figure, from) => change(figure, from, {
  key: 'gdp', id: 'gdp', per: 1000, icon: 'note', cols: 8, one: 'banknote is €1 billion', show: (v) => `€${fmt(v / 1000)} billion`, extra: ['gdpgrowth', 'perperson'] });

export function renderBalance(figure, from) {
  const t = tables.payments;
  const pair = span(t, from);
  const get = (id) => row('payments', id);
  const other = get('primary').map((v, i) => v + get('secondary')[i]);
  const parts = [['Services', get('services')], ['Goods', get('goods')], ['Income', other]];
  const current = get('current');
  const el = mount(figure,
    'In € billions. Above the water, more money comes in than goes out. Income is profits, interest, wages and transfers. Goods here follow balance of payments rules, so the gap differs a little from the customs figures on trade.',
    table(compared('payments', from), compared('exchange', from)));

  return (width) => {
    const k = width < 640 ? 11 : 15;
    const water = 40 + 10.1 * k;
    const bottom = water + 7.9 * k + 24;
    const half = width / 2;
    const slot = (half - 16) / 3;
    const block = Math.min(slot - 8, 92);
    let inner = `<path d="M0 ${n2(water)}H${width}V${n2(bottom)}H0z" fill="var(--sea)"/>`;
    pair.forEach((i, side) => {
      const x0 = side * (half + 8);
      parts.forEach(([name, values], n) => {
        const v = values[i] / 1000;
        const cx = x0 + slot * (n + .5);
        const h = Math.abs(v) * k;
        inner += `<rect x="${n2(cx - block / 2)}" y="${n2(v > 0 ? water - h : water)}" width="${n2(block)}" height="${n2(h)}" fill="var(--${v > 0 ? 'malachite' : 'ink'})"/>`
          + text(cx, v > 0 ? water - h - 10 : water + h + 18, signed(v), `class="m" ${mid}`)
          + text(cx, v > 0 ? water + 20 : water - 10, name, `class="b" ${mid}`);
      });
      inner += text(x0 + (half - 16) / 2, bottom + 28, yearLabel(t, i), `class="m" ${mid}`)
        + text(x0 + (half - 16) / 2, bottom + 50, `overall ${signed(current[i] / 1000)}`, mid);
    });
    el.innerHTML = svg(width, bottom + 60, `Blocks above and below a waterline. ${pair.map((i) => `${yearLabel(t, i)}: ${parts.map(([name, v]) => `${name.toLowerCase()} ${signed(v[i] / 1000)}`).join(', ')}, overall ${signed(current[i] / 1000)} billion euro`).join('. ')}.`, inner);
  };
}

/* Trade and travel */

const CARGO = [
  { id: 'consumer', tone: 'citrus', name: 'Consumer goods' },
  { id: 'fuel', tone: 'copper', name: 'Fuels' },
  { id: 'materials', tone: 'ink', name: 'Materials and parts' },
  { id: 'transport', tone: 'malachite', name: 'Transport equipment' },
  { id: 'capital', tone: 'water', name: 'Machinery' },
  { id: 'unclassified', tone: 'paper', name: 'Unclassified' },
];

export function renderCargo(figure, from) {
  const t = tables.cargo;
  const pair = span(t, from);
  const values = CARGO.map((c) => row('cargo', c.id));
  const el = mount(figure, 'One container is 1% of the value of imported goods.', table(compared('cargo', from), compared('exporttype', from)));
  el.innerHTML = `<div class="pair">${pair.map((i) => {
    const tones = hundred(values.map((v) => v[i])).flatMap((n, k) => Array(n).fill(CARGO[k].tone));
    const boxes = tones.map((tone, k) => `<rect x="${40 + Math.floor(k / 5) * 30}" y="${100 - (k % 5) * 18}" width="28" height="16" fill="var(--${tone})"/>`).join('');
    return `<div><p class="year">${yearLabel(t, i)}</p><svg class="ship" viewBox="0 0 740 176" role="img" aria-label="${yearLabel(t, i)}: ${CARGO.map((c, k) => `${c.name.toLowerCase()} ${fmt(values[k][i])}%`).join(', ')}">
${boxes}<path d="M654 118V44h40v74z" fill="var(--paper)"/><path d="M660 54h28v10h-28z" fill="var(--ink)"/><path d="M4 120H736L712 172H44z" fill="var(--ink)"/></svg></div>`;
  }).join('')}</div>${legend(CARGO.map((c, k) => ({ ...c, note: `${fmt(values[k][pair[1]])}%, was ${fmt(values[k][pair[0]])}%` })))}`;
}

export function renderMade(figure, from) {
  const t = tables.made;
  const [a, b] = span(t, from);
  const mn = (v) => `€${fmt(v)} million`;
  const el = mount(figure, `One cheese or one capsule is €10 million of exports. Copper is the growth since ${yearLabel(t, a)}.`,
    table(compared('made', from), compared('industry', from)));
  el.innerHTML = `<div class="pair">${[['Dairy products', 'dairy', 'cheese'], ['Medicines', 'medicines', 'pill']].map(([name, id, icon]) => {
    const v = row('made', id);
    return `<div><p class="year">${name}</p>${tally([
      { segments: before(v[a], 10), big: mn(v[a]), under: yearLabel(t, a) },
      { segments: now(v[a], v[b], 10), big: mn(v[b]), under: yearLabel(t, b) },
    ], { icon, cols: 8 })}</div>`;
  }).join('')}</div>`;
}

export function renderTrips(figure, from) {
  const t = tables.trips;
  const [a, b] = span(t, from);
  const known = t.rows.filter((r) => r.id !== 'all');
  const all = row('trips', 'all');
  const places = [...known, { name: 'Everywhere else', values: all.map((v, i) => v - sum(known.map((r) => r.values[i]))) }]
    .sort((p, q) => q.values[b] - p.values[b]);
  const el = mount(figure, `One suitcase is 10,000 trips. Copper is the growth since ${yearLabel(t, a)} and faded is a drop.`, table(compared('trips', from)));
  el.innerHTML = `<div class="beach">${places.map(({ name, values }) => {
    const segments = now(values[a], values[b], 10);
    const count = sum(segments.map(([n]) => n));
    const cols = Math.min(10, Math.max(3, Math.ceil(Math.sqrt(count))));
    const note = `${signed(values[b] - values[a])} since ${yearLabel(t, a)}`;
    return `<figure style="width:${Math.max(cols * 24, 152)}px">${icons(segments, { icon: 'case', cols, size: 24, label: `${name}: ${fmt(values[b])} thousand trips, ${note}` })}<figcaption><b>${name}</b>${fmt(values[b])} thousand<br>${note}</figcaption></figure>`;
  }).join('')}</div>`;
}

/* Building, farming and moving */

export const renderHomes = (figure, from) => change(figure, from, {
  key: 'permits', id: 'homes', per: 100, icon: 'house', cols: 15, one: 'house is 100 new homes covered by building permits', show: (v) => `${int(v)} homes`, extra: ['building'] });

export const renderHarvest = (figure, from) => change(figure, from, {
  key: 'harvest', id: 'cereals', per: 1, icon: 'wheat', cols: 10, one: 'ear is 1,000 tonnes of cereals', show: (v) => `${int(v * 1000)} tonnes`, extra: ['animals', 'farm'] });

export const renderCars = (figure, from) => change(figure, from, {
  key: 'vehicles', id: 'cars', per: 10000, icon: 'car', cols: 10, one: 'car is 10,000 licensed passenger cars', show: (v) => `${int(v)} cars` });

/* Energy and environment */

export const renderPower = (figure, from) => change(figure, from, {
  key: 'energy', id: 'price', per: 1, icon: 'coin', cols: 7, one: 'coin is one cent', show: (v) => `${fmt(v)} cents` });

export const renderEmissions = (figure, from) => change(figure, from, {
  key: 'air', id: 'gases', per: 100, icon: 'cloud', cols: 12, one: 'cloud is 100,000 tonnes of greenhouse gases, counted as CO₂', show: (v) => `${fmt(v / 1000, 2)} million tonnes`, extra: ['greentax'] });

export const renderWaste = (figure, from) => shares(figure, from, {
  key: 'waste', icon: 'bag', one: 'One bag is 1% of the municipal waste that was treated.',
  big: (i) => `${int(row('waste', 'person')[i])} kg per person`,
  parts: [
    { id: 'landfill', tone: 'ink', name: 'Landfill' },
    { id: 'recycled', tone: 'malachite', name: 'Recycled' },
    { id: 'compost', tone: 'citrus', name: 'Composted' },
    { id: 'burned', tone: 'copper', name: 'Burned for energy' },
  ] });

/* Ideas */

export const renderResearch = (figure, from) => change(figure, from, {
  key: 'research', id: 'all', per: 10000, icon: 'flask', cols: 6, one: 'flask is €10 million of spending on research and development', show: (v) => `€${int(v / 1000)} million`, extra: ['researchers'] });

export function renderInnovation(figure, from) {
  const t = tables.innovation;
  const values = row('innovation', 'all');
  const el = mount(figure, 'One bulb is 1 in 100 businesses with ten or more staff. Copper bulbs brought in something new.', table(whole('innovation'), compared('firms', from)));
  el.innerHTML = tally(values.map((v, i) => (
    { segments: [[Math.round(v), 'copper'], [100 - Math.round(v), 'rest']], big: `${fmt(v)}%`, under: yearLabel(t, i) })), { icon: 'bulb', cols: 10 });
}
