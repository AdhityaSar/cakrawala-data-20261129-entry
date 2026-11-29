// Cakrawala — hand-written SVG chart builders. No canvas, no library: every chart is a string of markup.
// Each builder returns one <svg> and carries axis ticks, gridlines, value labels on every bar and point, and a
// <title> per element for hover.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const INK = '#14181f', MUTED = '#5b6472', RULE = '#e0ddd4', TEAL = '#0d6d6b', GOLD = '#b8860b', ORANGE = '#c1440e';
const num = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toFixed(d);

/** The nice round step and bounds for an axis from min to max, about four ticks. */
function scale(min, max, count = 4) {
  if (min === max) { min -= 1; max += 1; }
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  return { lo, hi, ticks };
}

/** A chart frame: outer width, height, and the drawing box inside the margins. */
function frame(opts, left, right, top, bottom) {
  const w = opts.width ?? 780, h = opts.height ?? 320;
  return { w, h, x0: left, x1: w - right, y0: top, y1: h - bottom };
}

/** A hairline axis line. */
const axis = (x1, y1, x2, y2, stroke = RULE) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="1"/>`;

/** An axis tick label. */
const tickText = (x, y, t, anchor = 'end', fill = MUTED, size = 11) =>
  `<text x="${num(x, 1)}" y="${num(y, 1)}" text-anchor="${anchor}" fill="${fill}" font-size="${size}" class="ct">${esc(t)}</text>`;

/** lineChart(points [[label, number], ...], {width, height, series:[{name, color, values}], color, zero, fmt}) */
export function lineChart(points, opts = {}) {
  const labels = points.map((p) => p[0]);
  const lines = opts.series ?? [{ name: opts.name ?? 'Value', color: opts.color ?? TEAL, values: points.map((p) => p[1]) }];
  const all = lines.flatMap((l) => l.values);
  const pad = opts.pad ?? null;
  let min = Math.min(...all), max = Math.max(...all);
  if (opts.zero || min < 0) min = Math.min(min, 0);
  if (pad !== null) { min -= pad; max += pad; }
  const { lo, hi, ticks } = scale(min, max, opts.ticks ?? 4);
  const f = frame(opts, 46, 16, 22, 34);
  const xAt = (i) => f.x0 + (i * (f.x1 - f.x0)) / Math.max(1, labels.length - 1);
  const yAt = (v) => f.y1 - ((v - lo) / (hi - lo)) * (f.y1 - f.y0);
  const fmt = opts.fmt ?? ((v) => num(v, 1));
  let s = `<svg viewBox="0 0 ${f.w} ${f.h}" role="img" aria-label="${esc(opts.label ?? 'Line chart')}" preserveAspectRatio="xMidYMid meet">`;
  for (const t of ticks) {
    const y = yAt(t);
    s += axis(f.x0, y, f.x1, y, t === 0 ? '#c7c2b4' : RULE);
    s += tickText(f.x0 - 9, y + 4, fmt(t));
  }
  s += axis(f.x0, f.y1, f.x1, f.y1, '#b9b4a6');
  labels.forEach((l, i) => {
    const show = labels.length <= 12 || i % 2 === 0;
    if (show) s += tickText(xAt(i), f.y1 + 20, l, 'middle');
  });
  lines.forEach((line) => {
    const pts = line.values.map((v, i) => `${num(xAt(i), 1)},${num(yAt(v), 1)}`).join(' ');
    if (opts.area) s += `<polygon points="${f.x0},${f.y1} ${pts} ${f.x1},${f.y1}" fill="${line.color}" opacity="0.10"/>`;
    s += `<polyline points="${pts}" fill="none" stroke="${line.color}" stroke-width="2.2" stroke-linejoin="round"/>`;
    line.values.forEach((v, i) => {
      s += `<g><title>${esc(line.name)} ${esc(labels[i])}: ${esc(fmt(v))}</title>`;
      s += `<circle cx="${num(xAt(i), 1)}" cy="${num(yAt(v), 1)}" r="3.4" fill="#fff" stroke="${line.color}" stroke-width="2"/>`;
      s += tickText(xAt(i), yAt(v) - 11, fmt(v), 'middle', line.color, 10.5);
      s += '</g>';
    });
  });
  return `${s}</svg>`;
}

/** columnChart([[label, value], ...] or [[label, v1, v2], ...], {width, height, color, colors, names, positive}) */
export function columnChart(points, opts = {}) {
  const multi = points.some((p) => p.length > 2);
  const groups = multi ? points.length : points.length;
  const nSeries = multi ? points[0].length - 1 : 1;
  const vals = points.flatMap((p) => p.slice(1).map(Number));
  const neg = vals.some((v) => v < 0);
  let min = Math.min(0, ...vals), max = Math.max(0, ...vals);
  const { lo, hi, ticks } = scale(min, max * 1.16, opts.ticks ?? 4);
  const f = frame(opts, 46, 14, 26, 34);
  const yAt = (v) => f.y1 - ((v - lo) / (hi - lo)) * (f.y1 - f.y0);
  const slot = (f.x1 - f.x0) / groups;
  const bw = Math.min(46, (slot * 0.62) / nSeries);
  const colors = opts.colors ?? [opts.color ?? GOLD, ORANGE];
  const fmt = opts.fmt ?? ((v) => num(v, 1));
  let s = `<svg viewBox="0 0 ${f.w} ${f.h}" role="img" aria-label="${esc(opts.label ?? 'Column chart')}">`;
  for (const t of ticks) {
    const y = yAt(t);
    s += axis(f.x0, y, f.x1, y, t === 0 ? '#b9b4a6' : RULE);
    s += tickText(f.x0 - 9, y + 4, fmt(t));
  }
  points.forEach((p, i) => {
    const cx = f.x0 + slot * (i + 0.5);
    const start = cx - (bw * nSeries) / 2;
    for (let k = 0; k < nSeries; k++) {
      const v = Number(p[k + 1]);
      const y = yAt(v);
      const x = start + k * bw;
      const up = v >= 0 ? y : yAt(0);
      const hh = Math.abs(yAt(v) - yAt(0)) || 1;
      const name = multi ? (opts.names ?? [])[k] ?? `Series ${k + 1}` : opts.name ?? p[0];
      s += `<g><title>${esc(name)} ${esc(p[0])}: ${esc(fmt(v))}</title>`;
      s += `<rect x="${num(x + 1, 1)}" y="${num(up, 1)}" width="${num(bw - 2, 1)}" height="${num(hh, 1)}" fill="${colors[k % colors.length]}"/>`;
      s += tickText(x + bw / 2, v >= 0 ? y - 6 : y + hh + 12, fmt(v), 'middle', INK, 10.5);
      s += '</g>';
    }
    s += tickText(cx, f.y1 + 20, p[0], 'middle');
  });
  if (multi && opts.names) {
    opts.names.forEach((n, k) => {
      s += `<rect x="${f.x1 - 8 - (opts.names.length - k) * 96}" y="6" width="9" height="9" fill="${colors[k % colors.length]}"/>`;
      s += tickText(f.x1 - (opts.names.length - k) * 96, 14, n, 'start', MUTED, 10.5);
    });
  }
  return `${s}</svg>`;
}

/** barChart([[label, value], ...], {width, max, fmt, color, unit}) — horizontal, labels left, values right. */
export function barChart(points, opts = {}) {
  const w = opts.width ?? 780;
  const row = opts.row ?? 28;
  const top = 6, left = opts.left ?? 196, right = 74;
  const h = top + points.length * row + 8;
  const max = opts.max ?? Math.max(...points.map((p) => p[1]));
  const fmt = opts.fmt ?? ((v) => num(v, 1));
  const color = opts.color ?? TEAL;
  const x1 = w - right;
  let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.label ?? 'Bar chart')}">`;
  points.forEach(([label, value], i) => {
    const y = top + i * row;
    const bw = Math.max(1.5, ((x1 - left) * value) / max);
    s += `<g><title>${esc(label)}: ${esc(fmt(value))}${esc(opts.unit ?? '')}</title>`;
    s += tickText(left - 10, y + row * 0.58, label, 'end', INK, 12);
    s += `<rect x="${left}" y="${y + row * 0.2}" width="${num(x1 - left, 1)}" height="11" fill="#f0eee7"/>`;
    s += `<rect x="${left}" y="${y + row * 0.2}" width="${num(bw, 1)}" height="11" fill="${color}"/>`;
    s += tickText(left + bw + 8, y + row * 0.58, fmt(value), 'start', INK, 11.5);
    s += '</g>';
  });
  s += axis(left, top - 2, left, top + points.length * row + 2, '#cfcabd');
  return `${s}</svg>`;
}

/** donut([[label, value, color], ...], {width, size, thickness, center, sub}) — a share ring with a value per slice. */
export function donut(points, opts = {}) {
  const size = opts.size ?? 220, th = opts.thickness ?? 30;
  const r = size / 2 - th / 2, c = size / 2;
  const total = points.reduce((n, p) => n + p[1], 0);
  const fmt = opts.fmt ?? ((v) => `${num(v, 1)}%`);
  let a = -Math.PI / 2;
  let s = `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(opts.label ?? 'Donut chart')}" style="max-width:${size}px">`;
  for (const [label, value, color] of points) {
    const span = (value / total) * Math.PI * 2;
    const b = a + span;
    const large = span > Math.PI ? 1 : 0;
    const p = (ang, rad) => `${num(c + Math.cos(ang) * rad, 2)},${num(c + Math.sin(ang) * rad, 2)}`;
    s += `<path d="M ${p(a, r + th / 2)} A ${r + th / 2} ${r + th / 2} 0 ${large} 1 ${p(b, r + th / 2)} L ${p(b, r - th / 2)} A ${r - th / 2} ${r - th / 2} 0 ${large} 0 ${p(a, r - th / 2)} Z" fill="${color}"><title>${esc(label)}: ${esc(fmt(value))}</title></path>`;
    const mid = a + span / 2;
    s += tickText(c + Math.cos(mid) * r, c + Math.sin(mid) * r + 4, fmt(value), 'middle', '#fff', 11);
    a = b;
  }
  if (opts.center) s += `<text x="${c}" y="${c + 2}" text-anchor="middle" font-family="Georgia,serif" font-size="26" fill="${INK}">${esc(opts.center)}</text>`;
  if (opts.sub) s += tickText(c, c + 20, opts.sub, 'middle', MUTED, 10);
  return `${s}</svg>`;
}

/** sparkline(values, {width, height, color}) — a bare trend line for a KPI card. */
export function sparkline(values, opts = {}) {
  const w = opts.width ?? 140, h = opts.height ?? 30;
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => `${num((i * w) / (values.length - 1), 1)},${num(h - 2 - ((v - min) / span) * (h - 4), 1)}`).join(' ');
  const color = opts.color ?? TEAL;
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(opts.label ?? 'Trend')}"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.6"/><circle cx="${w}" cy="${num(h - 2 - ((values[values.length - 1] - min) / span) * (h - 4), 1)}" r="2.4" fill="${color}"/></svg>`;
}

/** scatter([[label, x, y], ...], {width, height, xLabel, yLabel, fmtX, fmtY}) — provinces as dots on two axes. */
export function scatter(points, opts = {}) {
  const xs = points.map((p) => p[1]), ys = points.map((p) => p[2]);
  const sx = scale(Math.min(...xs), Math.max(...xs), 4);
  const sy = scale(Math.min(...ys), Math.max(...ys), 4);
  const f = frame(opts, 52, 18, 20, 42);
  const xAt = (v) => f.x0 + ((v - sx.lo) / (sx.hi - sx.lo)) * (f.x1 - f.x0);
  const yAt = (v) => f.y1 - ((v - sy.lo) / (sy.hi - sy.lo)) * (f.y1 - f.y0);
  const fmtX = opts.fmtX ?? ((v) => num(v, 0));
  const fmtY = opts.fmtY ?? ((v) => num(v, 1));
  let s = `<svg viewBox="0 0 ${f.w} ${f.h}" role="img" aria-label="${esc(opts.label ?? 'Scatter plot')}">`;
  for (const t of sy.ticks) {
    s += axis(f.x0, yAt(t), f.x1, yAt(t), RULE) + tickText(f.x0 - 9, yAt(t) + 4, fmtY(t));
  }
  for (const t of sx.ticks) {
    s += axis(xAt(t), f.y1, xAt(t), f.y0, '#efede6');
    s += tickText(xAt(t), f.y1 + 18, fmtX(t), 'middle');
  }
  s += axis(f.x0, f.y1, f.x1, f.y1, '#b9b4a6');
  s += tickText(f.x1, f.h - 6, `${opts.xLabel ?? 'x'} →`, 'end', MUTED, 10.5);
  s += `<text x="${f.x0}" y="10" fill="${MUTED}" font-size="10.5">↑ ${esc(opts.yLabel ?? 'y')}</text>`;
  const hl = new Set(opts.highlight ?? []);
  for (const [label, x, y] of points) {
    const hot = hl.has(label);
    s += `<g><title>${esc(label)}: ${esc(opts.xLabel ?? 'x')} ${esc(fmtX(x))}, ${esc(opts.yLabel ?? 'y')} ${esc(fmtY(y))}</title>`;
    s += `<circle cx="${num(xAt(x), 1)}" cy="${num(yAt(y), 1)}" r="${hot ? 5.5 : 4}" fill="${hot ? ORANGE : TEAL}" fill-opacity="${hot ? 1 : 0.82}" stroke="#fff" stroke-width="1"/>`;
    if (hot) s += tickText(xAt(x) + 8, yAt(y) - 8, label, 'start', INK, 10.5);
    s += '</g>';
  }
  return `${s}</svg>`;
}

/** regionMap([{name, value, color, path, label:[x, y]}...], {label}) — the seven island groups as
 * labelled shapes. The geometry is a schematic of the archipelago, not a survey: each group is a
 * polygon drawn in the same coordinates as the label, so a shape is always beside its own name. */
/** The seven island groups on a schematic archipelago: [name, million people, colour, polygon, label point]. */
const MAP = [
  { name: 'Sumatra', value: 60.0, color: '#1f8a86', label: [140, 150], path: '60,60 210,50 200,240 130,260 70,240 90,150' },
  { name: 'Java', value: 151.6, color: '#0d6d6b', label: [450, 300], path: '260,270 640,258 650,300 560,316 300,312' },
  { name: 'Kalimantan', value: 17.3, color: '#c1440e', label: [470, 150], path: '380,60 590,52 610,200 470,228 375,190' },
  { name: 'Sulawesi', value: 20.3, color: '#b8860b', label: [680, 145], path: '640,70 720,60 730,150 700,215 660,205 690,150' },
  { name: 'Bali & Nusa Tenggara', value: 15.5, color: '#7d8f3f', label: [640, 356], path: '560,340 760,332 762,364 570,372' },
  { name: 'Maluku', value: 3.3, color: '#5b6472', label: [790, 210], path: '760,150 830,140 838,232 775,246' },
  { name: 'Papua', value: 13.6, color: '#8a5a8f', label: [865, 90], path: '840,20 898,30 896,190 852,182' },
];

/** regionMap({regions, label, sea, sea2}) — the seven island groups as labelled shapes.
 * The geometry is a schematic of the archipelago, not a survey: each group is one polygon drawn in
 * the same coordinate space as its label, so a shape always sits beside its own name. Defaults to MAP. */
export function regionMap({ regions = MAP, ...opts } = {}) {
  const w = 900, h = 420;
  let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.label ?? 'Population by island group')}">`;
  s += `<rect x="0" y="0" width="${w}" height="${h}" fill="#eef4f3"/>`;
  s += tickText(24, h - 16, opts.sea ?? 'Indian Ocean', 'start', '#8fa3a1', 11);
  s += tickText(w - 24, 34, opts.sea2 ?? 'Pacific Ocean', 'end', '#8fa3a1', 11);
  for (const r of regions) {
    const [cx, cy] = r.label;
    s += `<g><title>${esc(r.name)}: ${esc(r.value)} million</title>`;
    s += `<polygon points="${r.path}" fill="${r.color}" fill-opacity="0.90" stroke="#ffffff" stroke-width="1.5"/></g>`;
    s += `<circle cx="${cx}" cy="${cy - 16}" r="3.5" fill="${INK}"/>`;
    s += tickText(cx, cy, r.name, 'middle', INK, 12.5);
    s += tickText(cx, cy + 15, `${r.value}`, 'middle', MUTED, 11);
  }
  return `${s}</svg>`;
}
