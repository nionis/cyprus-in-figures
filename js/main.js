import * as charts from './charts.js';
import * as pictures from './pictures.js';

const byId = (id) => document.getElementById(id);
const compare = byId('compare');
const hero = byId('f-hero');
const showHero = charts.renderHero(hero);

// These redraw when the comparison year changes.
const comparing = {
  'f-migration': charts.renderMigration,
  'f-life': pictures.renderLife,
  'f-weddings': pictures.renderWeddings,
  'f-bills': pictures.renderBills,
  'f-health': pictures.renderHealth,
  'f-students': pictures.renderStudents,
  'f-prison': pictures.renderPrison,
  'f-unemployment': pictures.renderUnemployment,
  'f-workers': pictures.renderWorkers,
  'f-receipt': charts.renderReceipt,
  'f-gdp': pictures.renderGdp,
  'f-industries': charts.renderIndustries,
  'f-debt': charts.renderDebt,
  'f-balance': pictures.renderBalance,
  'f-trade': charts.renderTrade,
  'f-cargo': pictures.renderCargo,
  'f-made': pictures.renderMade,
  'f-tourism': charts.renderTourism,
  'f-trips': pictures.renderTrips,
  'f-homes': pictures.renderHomes,
  'f-harvest': pictures.renderHarvest,
  'f-cars': pictures.renderCars,
  'f-solar': charts.renderSolar,
  'f-power': pictures.renderPower,
  'f-water': charts.renderWater,
  'f-emissions': pictures.renderEmissions,
  'f-waste': pictures.renderWaste,
  'f-research': pictures.renderResearch,
  'f-innovation': pictures.renderInnovation,
  'f-broadband': charts.renderBroadband,
};

// These cover one year only, so they are drawn once.
pictures.renderBrief(byId('f-brief'));
pictures.renderStations(byId('f-stations'));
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

// Side navigation: mark the section that crosses the middle of the screen.
const rail = byId('sections');
const links = [...rail.querySelectorAll('a')];
const places = document.querySelectorAll('.place');
let current;

const showCurrent = () => {
  if (current) rail.scrollTop = current.offsetTop - rail.clientHeight / 2;
};
const spy = new IntersectionObserver((entries) => {
  const seen = entries.find((entry) => entry.isIntersecting);
  if (!seen) return;
  current?.removeAttribute('aria-current');
  current = links.find((link) => link.hash === `#${seen.target.id}`);
  current.setAttribute('aria-current', 'true');
  for (const place of places) place.textContent = links.indexOf(current) + 1;
  showCurrent();
}, { rootMargin: '-50% 0px -50% 0px' });
for (const link of links) spy.observe(document.querySelector(link.hash));

rail.addEventListener('toggle', showCurrent);
rail.addEventListener('click', (event) => {
  if (event.target.closest('a') && rail.matches(':popover-open')) rail.hidePopover();
});
