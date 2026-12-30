import * as charts from './charts.js';

const figure = (id) => document.getElementById(id);

const setView = charts.renderHero(figure('f-hero'));
setView('where');
figure('f-hero').addEventListener('change', (e) => setView(e.target.value));

charts.renderMigration(figure('f-migration'));
charts.renderTourism(figure('f-tourism'));
charts.renderBroadband(figure('f-broadband'));

// Redrawn at 1 SVG unit = 1 CSS px, so labels never shrink.
const resizable = new Map([
  ['f-sun', charts.renderSun],
  ['f-industries', charts.renderIndustries],
  ['f-receipt', charts.renderReceipt],
  ['f-debt', charts.renderDebt],
  ['f-trade', charts.renderTrade],
  ['f-solar', charts.renderSolar],
  ['f-water', charts.renderWater],
  ['f-eu', charts.renderEu],
].map(([id, render]) => {
  const { el, draw } = render(figure(id));
  return [el, { draw, width: 0 }];
}));

const observer = new ResizeObserver((entries) => {
  for (const { target, contentRect } of entries) {
    const chart = resizable.get(target);
    const width = Math.floor(contentRect.width);
    if (width && width !== chart.width) chart.draw((chart.width = width));
  }
});
for (const el of resizable.keys()) observer.observe(el);
