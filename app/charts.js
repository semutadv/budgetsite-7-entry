// SakuRumah charts: hand-rolled SVG — a donut for spending split and
// horizontal plan-vs-actual bars. No library, no network.

function svgEl(tag, attrs) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, val] of Object.entries(attrs)) el.setAttribute(key, val);
  return el;
}

// Donut chart with a legend. slices: [{label, value, color}]
function donutChart(slices, opts) {
  const size = opts.size || 190;
  const r = 68;
  const cx = size / 2;
  const cy = size / 2;
  const total = slices.reduce((a, s) => a + s.value, 0) || 1;
  const wrap = document.createElement('div');
  wrap.className = 'donut-wrap';
  const svg = svgEl('svg', { viewBox: `0 0 ${size} ${size}`, role: 'img', 'aria-label': opts.label || 'Diagram lingkaran' });
  svg.setAttribute('class', 'donut-svg');
  const c = 2 * Math.PI * r;
  let offset = 0;
  for (const s of slices) {
    if (s.value <= 0) continue;
    const frac = s.value / total;
    const arc = svgEl('circle', { cx, cy, r, fill: 'none', stroke: s.color, 'stroke-width': 30 });
    arc.setAttribute('stroke-dasharray', `${frac * c} ${c}`);
    arc.setAttribute('stroke-dashoffset', String(-offset * c));
    arc.setAttribute('transform', `rotate(-90 ${cx} ${cy})`);
    svg.appendChild(arc);
    offset += frac;
  }
  const mid = svgEl('text', { x: cx, y: cy - 4, class: 'donut-mid', 'text-anchor': 'middle' });
  mid.textContent = opts.center || '';
  const sub = svgEl('text', { x: cx, y: cy + 20, class: 'donut-sub', 'text-anchor': 'middle' });
  sub.textContent = opts.centerSub || '';
  svg.append(mid, sub);
  wrap.appendChild(svg);
  const legend = document.createElement('ul');
  legend.className = 'donut-legend';
  for (const s of slices) {
    const li = document.createElement('li');
    const dot = document.createElement('span');
    dot.className = 'dot';
    dot.style.background = s.color;
    li.append(dot, document.createTextNode(`${s.label} — ${formatRp(s.value)} (${Math.round((s.value / total) * 100)}%)`));
    legend.appendChild(li);
  }
  wrap.appendChild(legend);
  return wrap;
}

// Plan vs actual bars per category. rows: [{label, plan, actual, color}]
function planBars(rows) {
  const wrap = document.createElement('div');
  wrap.className = 'planbars';
  const max = Math.max(...rows.map((r) => Math.max(r.plan, r.actual)), 1);
  for (const r of rows) {
    const row = document.createElement('div');
    row.className = 'plan-row';
    const head = document.createElement('div');
    head.className = 'plan-head';
    const name = document.createElement('span');
    name.className = 'plan-name';
    name.textContent = r.label;
    const nums = document.createElement('span');
    nums.className = 'plan-nums';
    nums.textContent = `${formatRp(r.actual)} dari ${formatRp(r.plan)}`;
    head.append(name, nums);
    const track = document.createElement('div');
    track.className = 'plan-track';
    const planFill = document.createElement('div');
    planFill.className = 'plan-fill plan';
    planFill.style.width = `${(r.plan / max) * 100}%`;
    const actualFill = document.createElement('div');
    actualFill.className = 'plan-fill actual';
    actualFill.style.width = `${(r.actual / max) * 100}%`;
    actualFill.style.background = r.color;
    track.append(planFill, actualFill);
    const over = r.actual > r.plan;
    const flag = document.createElement('div');
    flag.className = 'plan-flag' + (over ? ' over' : '');
    flag.textContent = over
      ? `Lewat anggaran ${formatRp(r.actual - r.plan)}`
      : `Sisa ${formatRp(r.plan - r.actual)}`;
    row.append(head, track, flag);
    wrap.appendChild(row);
  }
  return wrap;
}

// Simple vertical bars for monthly comparison. points: [{x, y}]
function monthBars(points, opts) {
  const w = 560;
  const h = 220;
  const padL = 58, padR = 14, padT = 24, padB = 30;
  const max = Math.max(...points.map((p) => p.y), 1);
  const svg = svgEl('svg', { viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': opts.label || 'Grafik batang' });
  svg.setAttribute('class', 'chart-svg');
  const slot = (w - padL - padR) / points.length;
  const bw = Math.min(64, slot * 0.55);
  points.forEach((p, i) => {
    const cx = padL + slot * i + slot / 2;
    const bh = ((h - padT - padB) * p.y) / max;
    svg.appendChild(svgEl('rect', { x: cx - bw / 2, y: h - padB - bh, width: bw, height: Math.max(bh, 2), rx: 4, class: 'mbar' }));
    const lab = svgEl('text', { x: cx, y: h - padB - bh - 7, class: 'mval', 'text-anchor': 'middle' });
    lab.textContent = p.short;
    svg.appendChild(lab);
    const xl = svgEl('text', { x: cx, y: h - 8, class: 'mtick', 'text-anchor': 'middle' });
    xl.textContent = p.x;
    svg.appendChild(xl);
  });
  return svg;
}
