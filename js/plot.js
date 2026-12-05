// plot.js - small SVG plotting for live equation exploration. Colour-blind safe, labelled, no colour-only encoding.
const NS = 'http://www.w3.org/2000/svg';
function el(tag, attrs = {}, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function niceTicks(lo, hi, n = 6) {
  const span = hi - lo || 1; const raw = span / n; const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const steps = [1, 2, 2.5, 5, 10]; let step = steps.find(s => s * mag >= raw) * mag; if (!step) step = 10 * mag;
  const t = []; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) t.push(Number(v.toFixed(10))); return t;
}
export function fmtTick(v) { if (Math.abs(v) >= 1000) return v.toLocaleString('en-US'); return Number(v.toPrecision(4)).toString(); }

// spec: { kind:'bars'|'curve', x:[], y:[], xlabel, ylabel, hi:[indices] | shade:[a,b] | shadeAlt:[a,b], marks:[{x,label}], curves:[{x,y,alt}], points:[{x,y,alt,label}], ymax, xlim:[lo,hi], title }
export function draw(svg, spec) {
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  const W = 640, H = 400, L = 64, R = 18, T = 36, B = 58;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', spec.aria || spec.title || 'plot');
  const xs = spec.xlim || xlimOf(spec); let ylo = 0, yhi = spec.ymax ?? ymaxOf(spec);
  if (!(yhi > 0)) yhi = 1;
  const X = v => L + (v - xs[0]) / (xs[1] - xs[0] || 1) * (W - L - R);
  const Y = v => H - B - (v - ylo) / (yhi - ylo) * (H - T - B);
  // grid + axes
  const yt = niceTicks(ylo, yhi, 5), xt = spec.xticks || niceTicks(xs[0], xs[1], spec.kind === 'bars' ? Math.min(12, Math.round(xs[1] - xs[0])) : 6);
  for (const v of yt) { el('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), class: 'grid' }, svg); el('text', { x: L - 10, y: Y(v) + 5, 'text-anchor': 'end' }, svg).textContent = fmtTick(v); }
  for (const v of xt) { if (v < xs[0] - 1e-9 || v > xs[1] + 1e-9) continue; el('text', { x: X(v), y: H - B + 24, 'text-anchor': 'middle' }, svg).textContent = fmtTick(v); el('line', { x1: X(v), x2: X(v), y1: H - B, y2: H - B + 6, class: 'ax' }, svg); }
  el('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, class: 'ax' }, svg); el('line', { x1: L, x2: L, y1: T, y2: H - B, class: 'ax' }, svg);
  if (spec.xlabel) el('text', { x: (L + W - R) / 2, y: H - 12, 'text-anchor': 'middle', class: 'lab' }, svg).textContent = spec.xlabel;
  if (spec.ylabel) { const t = el('text', { x: 16, y: (T + H - B) / 2, 'text-anchor': 'middle', class: 'lab', transform: `rotate(-90 16 ${(T + H - B) / 2})` }, svg); t.textContent = spec.ylabel; }
  if (spec.title) el('text', { x: L, y: 22, class: 'lab' }, svg).textContent = spec.title;
  if (spec.kind === 'bars') {
    const n = spec.x.length; const bw = Math.max(6, Math.min(44, (W - L - R) / Math.max(n, 1) * 0.6));
    spec.x.forEach((x, i) => {
      const y = spec.y[i]; const hi = spec.hi && spec.hi.includes(i);
      const r = el('rect', { x: X(x) - bw / 2, y: Y(Math.max(0, y)), width: bw, height: Math.max(0, Y(0) - Y(y)), rx: 3, class: 'bar' + (hi ? ' hi' : '') }, svg);
      if (hi) { el('text', { x: X(x), y: Y(y) - 6, 'text-anchor': 'middle', class: 'lab' }, svg).textContent = y < 0.0005 ? y.toExponential(1) : y.toFixed(y < 0.01 ? 4 : 3); }
      const ti = el('title', {}, r); ti.textContent = `x = ${x}, probability ${y.toPrecision(4)}`;
    });
  }
  if (spec.kind === 'curve') {
    const curves = spec.curves || [{ x: spec.x, y: spec.y }];
    // shaded areas first
    const shade = (rng, alt) => { if (!rng) return; const c = curves[0]; const pts = []; for (let i = 0; i < c.x.length; i++) { if (c.x[i] >= rng[0] - 1e-12 && c.x[i] <= rng[1] + 1e-12) pts.push([X(c.x[i]), Y(c.y[i])]); }
      if (pts.length < 2) return; const d = `M${pts[0][0]},${Y(0)} ` + pts.map(p => `L${p[0]},${p[1]}`).join(' ') + ` L${pts[pts.length - 1][0]},${Y(0)} Z`; el('path', { d, class: 'area' + (alt ? ' alt' : '') }, svg); };
    shade(spec.shade, false); shade(spec.shadeAlt, true);
    curves.forEach(c => { let d = ''; for (let i = 0; i < c.x.length; i++) { const yy = Math.min(c.y[i], yhi * 1.05); d += (i ? 'L' : 'M') + X(c.x[i]) + ',' + Y(yy) + ' '; } el('path', { d, class: 'curve' + (c.alt ? ' alt' : '') }, svg); });
  }
  if (spec.steps) { // step function (CDF)
    let d = ''; spec.steps.forEach((s, i) => { d += `${i ? 'L' : 'M'}${X(s.x0)},${Y(s.y)} L${X(s.x1)},${Y(s.y)} `; }); el('path', { d, class: 'curve' }, svg);
    spec.steps.forEach(s => { el('circle', { cx: X(s.x0), cy: Y(s.y), r: 5, class: 'dot' }, svg); });
  }
  (spec.marks || []).forEach(m => { el('line', { x1: X(m.x), x2: X(m.x), y1: T + 4, y2: H - B, class: 'mark', 'stroke-dasharray': '6 5' }, svg); if (m.label) el('text', { x: X(m.x) + 6, y: T + 18, class: 'lab' }, svg).textContent = m.label; });
  (spec.points || []).forEach(p => { el('circle', { cx: X(p.x), cy: Y(p.y), r: p.r || 6, class: 'dot' + (p.alt ? ' alt' : '') }, svg); if (p.label) el('text', { x: X(p.x) + 9, y: Y(p.y) - 8, class: 'lab' }, svg).textContent = p.label; });
  (spec.notes || []).forEach(n => { el('text', { x: X(n.x), y: Y(n.y), 'text-anchor': n.anchor || 'start', class: 'lab' }, svg).textContent = n.text; });
}
function xlimOf(s) { const xs = s.x || (s.curves && s.curves[0].x) || (s.steps && [s.steps[0].x0, s.steps[s.steps.length - 1].x1]) || [0, 1]; const lo = Math.min(...xs), hi = Math.max(...xs); if (s.kind === 'bars') return [lo - 0.6, hi + 0.6]; return [lo, hi]; }
function ymaxOf(s) { let m = 0; const ys = s.y || []; for (const v of ys) if (isFinite(v)) m = Math.max(m, v); if (s.curves) for (const c of s.curves) for (const v of c.y) if (isFinite(v)) m = Math.max(m, v); if (s.steps) m = 1; if (s.points) for (const p of s.points) m = Math.max(m, p.y); return m * 1.12 || 1; }
export function linspace(a, b, n = 240) { const r = []; for (let i = 0; i < n; i++) r.push(a + (b - a) * i / (n - 1)); return r; }
