// Hearth Ledger — charts. Every chart is hand-drawn SVG built from the
// numbers passed in: no library, no images, nothing fetched. Each builder
// returns an SVG string, so any view can drop a chart into its HTML.

export function money(n) {
  const sign = n < 0 ? "-" : "";
  return sign + "$" + Math.abs(Math.round(n)).toLocaleString("en-US");
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

// Donut of spending by category. segments: [{label, value, color}].
// The hole carries the total, so the chart reads even at a glance.
export function donutChart(segments, size = 220) {
  const total = segments.reduce((s, g) => s + g.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const rings = segments
    .filter((g) => g.value > 0)
    .map((g) => {
      const frac = g.value / total;
      const dash = frac * circ;
      const ring =
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${g.color}" ` +
        `stroke-width="30" stroke-dasharray="${dash.toFixed(1)} ${(circ - dash).toFixed(1)}" ` +
        `stroke-dashoffset="${(-offset).toFixed(1)}" />`;
      offset += dash;
      return ring;
    })
    .join("");
  return (
    `<svg class="chart-svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" ` +
    `role="img" aria-label="Donut chart of spending by category, total ${money(total)} a month">` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#eee5cf" stroke-width="30" />` +
    rings +
    `<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${money(total)}</text>` +
    `<text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-label">a month</text>` +
    `</svg>`
  );
}

// Line chart of a running balance over time. points: [{label, value}].
// Draws the area under the line, dots for each month, and the first and
// last values as labels, so the shape survives shrinking.
export function lineChart(points, width = 560, height = 190) {
  const padL = 46;
  const padR = 46;
  const padT = 18;
  const padB = 26;
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const x = (i) => padL + (i * (width - padL - padR)) / (points.length - 1);
  const y = (v) => padT + (1 - (v - min) / span) * (height - padT - padB);
  const line = points.map((p, i) => `${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const area =
    `${x(0).toFixed(1)},${y(points[0].value).toFixed(1)} ` +
    line +
    ` ${x(points.length - 1).toFixed(1)},${(height - padB).toFixed(1)} ${x(0).toFixed(1)},${(height - padB).toFixed(1)}`;
  const dots = points
    .map(
      (p, i) =>
        `<circle cx="${x(i).toFixed(1)}" cy="${y(p.value).toFixed(1)}" r="3.5" fill="#1f4d3a" />` +
        (i % 3 === 0 || i === points.length - 1
          ? `<text x="${x(i).toFixed(1)}" y="${(height - 8).toFixed(1)}" text-anchor="middle" class="axis-label">${p.label}</text>`
          : ""),
    )
    .join("");
  const first = points[0];
  const last = points[points.length - 1];
  return (
    `<svg class="chart-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" ` +
    `role="img" aria-label="Line chart of the household balance over twelve months, from ${money(first.value)} to ${money(last.value)}">` +
    `<polygon points="${area}" fill="#1f4d3a" fill-opacity="0.10" />` +
    `<polyline points="${line}" fill="none" stroke="#1f4d3a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />` +
    `<text x="${x(0).toFixed(1)}" y="${(y(first.value) - 10).toFixed(1)}" text-anchor="start" class="axis-value">${money(first.value)}</text>` +
    `<text x="${x(points.length - 1).toFixed(1)}" y="${(y(last.value) - 10).toFixed(1)}" text-anchor="end" class="axis-value">${money(last.value)}</text>` +
    dots +
    `</svg>`
  );
}

// Horizontal bars for category totals. rows: [{label, value, color, note}].
// The longest bar sets the scale; every bar shows its amount and share.
export function barRows(rows, maxValue) {
  const max = maxValue || Math.max(...rows.map((r) => r.value), 1);
  return rows
    .map((r) => {
      const w = Math.max(2, (r.value / max) * 100);
      return (
        `<div class="bar-row">` +
        `<div class="bar-head"><span class="bar-name">${r.label}</span>` +
        `<span class="bar-amount">${money(r.value)}${r.note ? ` <span class="bar-note">${r.note}</span>` : ""}</span></div>` +
        `<div class="bar-track"><div class="bar-fill" style="width:${w.toFixed(1)}%;background:${r.color}"></div></div>` +
        `</div>`
      );
    })
    .join("");
}

// A slim progress bar with a percentage label, used by savings goals.
export function progressBar(done, total) {
  const p = total > 0 ? Math.min(100, (done / total) * 100) : 0;
  return (
    `<div class="progress-track"><div class="progress-fill" style="width:${p.toFixed(1)}%"></div></div>` +
    `<div class="progress-line"><span>${money(done)} of ${money(total)}</span><span>${p.toFixed(0)}%</span></div>`
  );
}
