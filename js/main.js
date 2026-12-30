import * as charts from './charts.js';

const byId = (id) => document.getElementById(id);
const compare = byId('compare');
const hero = byId('f-hero');
const showHero = charts.renderHero(hero);

// These redraw when the comparison year changes. Temperature and the EU tables cover one year only.
const comparing = {
  'f-migration': charts.renderMigration,
  'f-industries': charts.renderIndustries,
  'f-receipt': charts.renderReceipt,
  'f-debt': charts.renderDebt,
  'f-tourism': charts.renderTourism,
  'f-trade': charts.renderTrade,
  'f-solar': charts.renderSolar,
  'f-water': charts.renderWater,
  'f-broadband': charts.renderBroadband,
};

const draws = new Map([
  [byId('f-sun'), charts.renderSun(byId('f-sun'))],
  [byId('f-eu'), charts.renderEu(byId('f-eu'))],
]);
const widths = new Map();

const year = () => Number(compare.elements.from.value);
const updateHero = () => showHero(hero.querySelector('input:checked').value, year());

function render() {
  document.documentElement.dataset.from = year();
  updateHero();
  for (const [id, renderFigure] of Object.entries(comparing)) {
    const figure = byId(id);
    const open = figure.querySelector('details')?.open ?? false;
    const draw = renderFigure(figure, year());
    figure.querySelector('details').open = open;
    if (draw) {
      draws.set(figure, draw);
      if (widths.has(figure)) draw(widths.get(figure));
    }
  }
}

render();
hero.addEventListener('change', updateHero);

compare.addEventListener('change', () => {
  // Chapters above can change height, so hold the one being read in place.
  const line = compare.getBoundingClientRect().bottom;
  const reading = [...document.querySelectorAll('.hero, .chapter')].find((el) => el.getBoundingClientRect().bottom > line + 80);
  const before = reading?.getBoundingClientRect().top;
  render();
  if (reading) window.scrollBy(0, reading.getBoundingClientRect().top - before);
  byId('compare-status').textContent = `Now comparing with ${year()}.`;
});

// Redrawn at 1 SVG unit = 1 CSS px, so labels never shrink.
const observer = new ResizeObserver((entries) => {
  for (const { target, contentRect } of entries) {
    const width = Math.floor(contentRect.width);
    if (width && width !== widths.get(target)) {
      widths.set(target, width);
      draws.get(target)(width);
    }
  }
});
for (const figure of draws.keys()) observer.observe(figure);
