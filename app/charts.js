// Inline SVG charts, drawn by hand from the numbers — no chart library.
// Both functions return an SVG string the views drop into the page.

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, r, startAngle, endAngle) {
  const [sx, sy] = polar(cx, cy, r, startAngle);
  const [ex, ey] = polar(cx, cy, r, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
}

// Donut of spending by category. slices: [{label, value, color}]
export function donutChart(slices, total) {
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = 96;
  const rInner = 62;
  const totalValue = slices.reduce((s, x) => s + x.value, 0);
  if (totalValue <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending yet" class="chart-svg"><circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="none" stroke="#e3dccb" stroke-width="30"/><text x="${cx}" y="${cy}" text-anchor="middle" class="donut-total">$0</text></svg>`;
  }
  let angle = 0;
  const paths = [];
  for (const slice of slices) {
    const share = slice.value / totalValue;
    const sweep = share * 360;
    if (sweep <= 0) continue;
    if (sweep >= 359.9) {
      paths.push(`<circle cx="${cx}" cy="${cy}" r="${(rOuter + rInner) / 2}" fill="none" stroke="${slice.color}" stroke-width="${rOuter - rInner}"/>`);
    } else {
      const gap = 1.2;
      const d = arcPath(cx, cy, (rOuter + rInner) / 2, angle + gap / 2, angle + sweep - gap / 2);
      paths.push(`<path d="${d}" fill="none" stroke="${slice.color}" stroke-width="${rOuter - rInner}" stroke-linecap="butt"/>`);
    }
    angle += sweep;
  }
  const pct = Math.round((totalValue / total) * 100);
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category" class="chart-svg">
    ${paths.join("\n    ")}
    <text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-total">$${Math.round(totalValue).toLocaleString("en-US")}</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-sub">spent in Nov</text>
    <text x="${cx}" y="${cy + 34}" text-anchor="middle" class="donut-sub">${pct}% of income</text>
  </svg>`;
}

// Grouped bars: income vs spending for each month. rows: [{label, income, spending}]
export function trendBars(rows) {
  const width = 560;
  const height = 220;
  const padLeft = 44;
  const padBottom = 26;
  const padTop = 14;
  const chartW = width - padLeft - 8;
  const chartH = height - padTop - padBottom;
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spending)), 1);
  const groupW = chartW / rows.length;
  const barW = Math.min(26, groupW / 3.2);
  const gridLines = [0.25, 0.5, 0.75, 1].map((f) => {
    const y = padTop + chartH * (1 - f);
    const label = "$" + Math.round((max * f) / 1000) + "k";
    return `<line x1="${padLeft}" y1="${y}" x2="${width - 8}" y2="${y}" class="grid-line"/><text x="${padLeft - 6}" y="${y + 4}" text-anchor="end" class="axis-label">${label}</text>`;
  });
  const bars = rows.map((row, i) => {
    const gx = padLeft + i * groupW + groupW / 2;
    const hInc = (row.income / max) * chartH;
    const hSpend = (row.spending / max) * chartH;
    const yInc = padTop + chartH - hInc;
    const ySpend = padTop + chartH - hSpend;
    return `<rect x="${(gx - barW - 3).toFixed(1)}" y="${yInc.toFixed(1)}" width="${barW}" height="${hInc.toFixed(1)}" rx="3" fill="#2f6b4f"><title>${row.label} income $${Math.round(row.income).toLocaleString("en-US")}</title></rect>
    <rect x="${(gx + 3).toFixed(1)}" y="${ySpend.toFixed(1)}" width="${barW}" height="${hSpend.toFixed(1)}" rx="3" fill="#c98a2e"><title>${row.label} spending $${Math.round(row.spending).toLocaleString("en-US")}</title></rect>
    <text x="${gx.toFixed(1)}" y="${height - 8}" text-anchor="middle" class="axis-label">${row.label}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Income versus spending, last six months" class="chart-svg trend-svg">
    ${gridLines.join("\n    ")}
    ${bars.join("\n    ")}
    <line x1="${padLeft}" y1="${padTop + chartH}" x2="${width - 8}" y2="${padTop + chartH}" class="axis-line"/>
  </svg>`;
}

// Single horizontal progress bar used for budgets and goals.
export function progressBar(pct, color, label) {
  const clamped = Math.max(0, Math.min(100, pct));
  const over = pct > 100;
  return `<div class="bar-track" role="img" aria-label="${label}">
    <div class="bar-fill${over ? " bar-over" : ""}" style="width:${clamped}%;background:${color}"></div>
  </div>`;
}
