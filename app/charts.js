// charts.js — the six-month trend chart, drawn as plain inline SVG
// (no library, no network). Two bars per month: income and spend.

import { money, trendMonths } from './store.js';

export function trendChart() {
  const months = trendMonths();
  const max = Math.max(...months.flatMap((m) => [m.income, m.spend]));
  const W = 640;
  const H = 260;
  const padBottom = 28;
  const padTop = 18;
  const plotH = H - padTop - padBottom;
  const groupW = W / months.length;
  const barW = 26;
  const scale = (v) => (v / max) * plotH;

  const midY = padTop + plotH / 2;
  const grid = `
      <line x1="0" y1="${midY.toFixed(1)}" x2="${W}" y2="${midY.toFixed(1)}" class="chart-grid" />`;

  const bars = months
    .map((m, i) => {
      const cx = i * groupW + groupW / 2;
      const incomeH = scale(m.income);
      const spendH = scale(m.spend);
      const yIncome = padTop + (plotH - incomeH);
      const ySpend = padTop + (plotH - spendH);
      return `
      <rect x="${(cx - barW - 3).toFixed(1)}" y="${yIncome.toFixed(1)}" width="${barW}" height="${incomeH.toFixed(1)}" rx="3" class="bar-income"><title>${m.month} income ${money(m.income)}</title></rect>
      <rect x="${(cx + 3).toFixed(1)}" y="${ySpend.toFixed(1)}" width="${barW}" height="${spendH.toFixed(1)}" rx="3" class="bar-spend"><title>${m.month} spend ${money(m.spend)}</title></rect>
      <text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" class="chart-label">${m.month}</text>
      <text x="${(cx + barW / 2 + 3).toFixed(1)}" y="${(ySpend + 15).toFixed(1)}" text-anchor="middle" class="chart-value-in">${money(m.spend)}</text>`;
    })
    .join('');

  return `
  <section class="panel chart-panel" aria-label="Six-month trend">
    <h2>Income vs spend — June to November 2026</h2>
    <p class="chart-legend"><span class="swatch swatch-income"></span> Income <span class="swatch swatch-spend"></span> Spend</p>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart of monthly income versus spending, June to November 2026" class="trend-chart">
      ${grid}
      <line x1="0" y1="${padTop + plotH}" x2="${W}" y2="${padTop + plotH}" class="chart-axis" />
      ${bars}
    </svg>
    <p class="chart-note">November: income ${money(months[5].income)}, spend ${money(months[5].spend)} — a ${money(months[5].income - months[5].spend)} surplus, the best month of the half-year.</p>
  </section>`;
}
