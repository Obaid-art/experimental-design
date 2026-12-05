// film.js - SVG films: one idea per film, one motion per step, captions outside the picture.
// A film card lists steps; each step's play(S) builds and moves elements through S. With motion off (or
// prefers-reduced-motion) every tween jumps to its end, so the same steps give a still picture per click.
const NS = 'http://www.w3.org/2000/svg';
const motionOn = () => document.documentElement.dataset.motion !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = {
  inout: u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2,
  out: u => 1 - Math.pow(1 - u, 3),
  back: u => { const c = 1.25; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); },
};
// Every motion and pause is stretched by this factor.
export const SLOW = 1.15;
export const fmt = v => Math.abs(v) >= 1000 ? v.toLocaleString('en-US') : Number(v.toPrecision(4)).toString();

const DEFS = `
<linearGradient id="g-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#56B4E9" stop-opacity=".8"/><stop offset="1" stop-color="#56B4E9" stop-opacity=".3"/></linearGradient>
<linearGradient id="g-area-verm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D55E00" stop-opacity=".7"/><stop offset="1" stop-color="#D55E00" stop-opacity=".25"/></linearGradient>
<linearGradient id="g-area-green" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#009E73" stop-opacity=".6"/><stop offset="1" stop-color="#009E73" stop-opacity=".2"/></linearGradient>
<linearGradient id="g-bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5FA8DA"/><stop offset="1" stop-color="#0072B2"/></linearGradient>
<linearGradient id="g-bar-hi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F08A3C"/><stop offset="1" stop-color="#D55E00"/></linearGradient>
<linearGradient id="g-bar-green" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3DBF9A"/><stop offset="1" stop-color="#009E73"/></linearGradient>
<linearGradient id="g-band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#56B4E9" stop-opacity=".45"/><stop offset="1" stop-color="#56B4E9" stop-opacity=".15"/></linearGradient>
<filter id="f-shadow" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.6" flood-color="#0B1F33" flood-opacity=".28"/></filter>
<filter id="f-soft" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0B1F33" flood-opacity=".16"/></filter>`;

export function makeScene(svg, opts = {}) {
  const W = opts.W || 640, H = opts.H || 400;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('role', 'img');
  const S = { svg, W, H, instant: false, texts: [], marks: [] };
  const defs = () => { const d = document.createElementNS(NS, 'defs'); d.innerHTML = DEFS; svg.appendChild(d); };
  defs();
  S.el = (tag, attrs = {}, parent = svg) => { const e = document.createElementNS(NS, tag); for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
  S.clear = () => { while (svg.firstChild) svg.removeChild(svg.firstChild); S.texts = []; S.marks = []; defs(); };
  S.text = (x, y, str, a = {}) => { const t = S.el('text', { x, y, 'text-anchor': a.anchor || 'start', class: a.cls || '', opacity: a.show === false ? 0 : 1 }); t.textContent = str; S.texts.push(t); return t; };
  // a label sits in a pill so it stays readable over any picture; shown later with S.show
  S.label = (x, y, str, a = {}) => {
    const g = S.el('g', { opacity: 0, class: 'labelg' }); const r = S.el('rect', { class: 'pill nocheck', rx: 7 }, g);
    const t = S.el('text', { x, y, 'text-anchor': a.anchor || 'start', class: a.cls || '' }, g); t.textContent = str; t._g = g; S.texts.push(t);
    try { const b = t.getBBox(); r.setAttribute('x', b.x - 7); r.setAttribute('y', b.y - 3); r.setAttribute('width', b.width + 14); r.setAttribute('height', b.height + 6); } catch (e) { r.remove(); }
    if (a.pill === false) r.remove();
    return t;
  };
  // ---- motion primitives
  S.tween = (ms, fn, easing = 'inout') => new Promise(res => {
    if (S.instant || !motionOn() || ms <= 0) { fn(1); res(); return; }
    const t0 = performance.now(); const dur = ms * SLOW; const E = EASE[easing] || EASE.inout;
    const step = now => { const u = Math.min(1, (now - t0) / dur); fn(E(u)); if (u < 1) requestAnimationFrame(step); else res(); };
    requestAnimationFrame(step);
  });
  S.wait = ms => (S.instant || !motionOn()) ? Promise.resolve() : new Promise(r => setTimeout(r, ms * SLOW));
  const host = e => e._g || e;
  S.fade = (e, to, ms = 600) => { const el = host(e); const from = +(el.getAttribute('opacity') ?? 1); return S.tween(ms, u => el.setAttribute('opacity', (from + (to - from) * u).toFixed(3)), 'out'); };
  // labels rise gently into place as they appear
  S.show = (e, ms = 600) => { const el = host(e); if (el.tagName === 'g' && !S.instant && motionOn()) { return S.tween(ms, u => { el.setAttribute('opacity', u.toFixed(3)); el.setAttribute('transform', `translate(0 ${(8 * (1 - u)).toFixed(2)})`); }, 'out'); } return S.fade(e, 1, ms); };
  S.showAll = (els, ms = 600) => Promise.all(els.map(e => S.show(e, ms)));
  S.attr = (e, to, ms = 900) => { const from = {}; for (const k in to) from[k] = +e.getAttribute(k); return S.tween(ms, u => { for (const k in to) e.setAttribute(k, (from[k] + (to[k] - from[k]) * u).toFixed(2)); }); };
  // a ring that expands and fades where something lands
  S.pulse = async (x, y, cls = 'ring') => { if (S.instant || !motionOn()) return; const c = S.el('circle', { cx: x, cy: y, r: 6, class: cls + ' nocheck', opacity: 0.9 }); await S.tween(600, u => { c.setAttribute('r', (6 + 22 * u).toFixed(1)); c.setAttribute('opacity', (0.9 * (1 - u)).toFixed(3)); }, 'out'); c.remove(); };
  // ---- axes and coordinates
  S.axes = ({ x, y, L = 60, R = 20, T = 28, B = 58, xlabel, ylabel, xticks = [], yticks = [], yaxis = true }) => {
    const X = v => L + (v - x[0]) / (x[1] - x[0]) * (W - L - R), Y = v => H - B - (v - y[0]) / (y[1] - y[0]) * (H - T - B);
    yticks.forEach(v => { if (v > y[0]) S.el('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), class: 'grid' }); });
    S.el('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, class: 'ax' });
    if (yaxis) S.el('line', { x1: L, x2: L, y1: T, y2: H - B, class: 'ax' });
    xticks.forEach(v => { S.el('line', { x1: X(v), x2: X(v), y1: H - B, y2: H - B + 5, class: 'ax' }); S.text(X(v), H - B + 20, fmt(v), { anchor: 'middle', cls: 'tick' }); });
    yticks.forEach(v => { S.el('line', { x1: L - 5, x2: L, y1: Y(v), y2: Y(v), class: 'ax' }); S.text(L - 9, Y(v) + 5, fmt(v), { anchor: 'end', cls: 'tick' }); });
    if (xlabel) S.text((L + W - R) / 2, H - 8, xlabel, { anchor: 'middle', cls: 'lab' });
    if (ylabel) { const t = S.text(16, (T + H - B) / 2, ylabel, { anchor: 'middle', cls: 'lab' }); t.setAttribute('transform', `rotate(-90 16 ${(T + H - B) / 2})`); }
    return { X, Y, L, R, T, B, x, y, x0: L, x1: W - R, y0: T, y1: H - B };
  };
  const pathOf = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  S.pathOf = pathOf;
  // ---- marks
  S.curve = (A, xs, f, cls = 'curve') => { const p = S.el('path', { d: pathOf(xs.map(v => [A.X(v), A.Y(f(v))])), class: cls, fill: 'none' }); S.marks.push(p); return p; };
  // a curve is drawn by a travelling point
  S.reveal = async (p, ms = 1500) => {
    const len = p.getTotalLength ? p.getTotalLength() : 1000; if (!(len > 0)) return;
    p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
    const live = !S.instant && motionOn(); const head = live ? S.el('circle', { r: 5, class: 'head nocheck' }) : null;
    await S.tween(ms, u => { p.style.strokeDashoffset = len * (1 - u); if (head) { const q = p.getPointAtLength(len * u); head.setAttribute('cx', q.x.toFixed(1)); head.setAttribute('cy', q.y.toFixed(1)); } });
    p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; if (head) { await S.tween(250, u => head.setAttribute('opacity', (1 - u).toFixed(2))); head.remove(); }
  };
  S.area = (A, f, a, b, cls = 'area') => { const p = S.el('path', { d: '', class: cls }); p._def = { A, f, a, b }; S.setArea(p, a, a); return p; };
  S.setArea = (p, a, b) => { const { A, f } = p._def; const n = 64; const pts = []; for (let i = 0; i <= n; i++) { const v = a + (b - a) * i / n; pts.push([A.X(v), A.Y(f(v))]); } p.setAttribute('d', pathOf([[A.X(a), A.Y(0)], ...pts, [A.X(b), A.Y(0)]]) + ' Z'); };
  // an area sweeps across with a bright leading edge
  S.grow = async (p, ms = 1500) => {
    const { A, f, a, b } = p._def; const live = !S.instant && motionOn(); const edge = live ? S.el('line', { class: 'edge nocheck' }) : null;
    await S.tween(ms, u => { const v = a + (b - a) * u; S.setArea(p, a, v); if (edge) { edge.setAttribute('x1', A.X(v)); edge.setAttribute('x2', A.X(v)); edge.setAttribute('y1', A.Y(0)); edge.setAttribute('y2', A.Y(f(v))); } });
    if (edge) { await S.tween(300, u => edge.setAttribute('opacity', (1 - u).toFixed(2))); edge.remove(); }
  };
  S.dot = (x, y, r = 7, cls = 'dot') => { const c = S.el('circle', { cx: x, cy: y, r, class: cls }); S.marks.push(c); return c; };
  // dots settle with a small overshoot and a pulse where they land
  S.drop = async (c, fromY, ms = 800) => { const y = +c.getAttribute('cy'); c.setAttribute('cy', fromY); await S.tween(ms, u => c.setAttribute('cy', (fromY + (y - fromY) * u).toFixed(2)), 'back'); S.pulse(+c.getAttribute('cx'), y); };
  S.slide = async (c, fromX, fromY, ms = 900) => { const x = +c.getAttribute('cx'), y = +c.getAttribute('cy'); c.setAttribute('cx', fromX); c.setAttribute('cy', fromY); await S.tween(ms, u => { c.setAttribute('cx', (fromX + (x - fromX) * u).toFixed(2)); c.setAttribute('cy', (fromY + (y - fromY) * u).toFixed(2)); }, 'inout'); };
  S.rect = (x, y, w, h, cls = 'bar') => { const r = S.el('rect', { x, y, width: w, height: h, class: cls, rx: 4 }); S.marks.push(r); return r; };
  S.rise = (r, ms = 900) => { const y = +r.getAttribute('y'), h = +r.getAttribute('height'); const base = y + h; r.setAttribute('y', base); r.setAttribute('height', 0); return S.tween(ms, u => { const hh = Math.max(0, h * u); r.setAttribute('y', (base - hh).toFixed(2)); r.setAttribute('height', hh.toFixed(2)); }, 'back'); };
  S.line = (x1, y1, x2, y2, cls = 'mark') => { const l = S.el('line', { x1, y1, x2, y2, class: cls }); S.marks.push(l); return l; };
  S.draw = (l, ms = 900) => { const x1 = +l.getAttribute('x1'), y1 = +l.getAttribute('y1'), x2 = +l.getAttribute('x2'), y2 = +l.getAttribute('y2'); l.setAttribute('x2', x1); l.setAttribute('y2', y1); return S.tween(ms, u => { l.setAttribute('x2', (x1 + (x2 - x1) * u).toFixed(2)); l.setAttribute('y2', (y1 + (y2 - y1) * u).toFixed(2)); }, 'out'); };
  S.bracket = (x1, x2, y, cls = 'mark', dir = 'up') => { const d = dir === 'down' ? 8 : -8; const p = S.el('path', { d: `M${x1} ${y + d} V${y} H${x2} V${y + d}`, class: cls, fill: 'none' }); S.marks.push(p); return p; };
  // ---- collision audit: no text over text, no text over a mark. Returns a list of offending pairs.
  S.audit = () => {
    const vis = e => +((e._g || e).getAttribute('opacity') ?? 1) > 0.05 && !e.classList.contains('nocheck');
    const m = svg.getScreenCTM();
    const box = e => { const r = e.getBoundingClientRect(); const x = (r.left - m.e) / m.a, y = (r.top - m.f) / m.d, w = r.width / m.a, h = r.height / m.d; return { x: x - 2, y: y - 2, w: w + 4, h: h + 4, e }; };
    const inside = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
    const texts = S.texts.filter(t => t.isConnected && vis(t) && t.textContent.trim()).map(box);
    const bad = [];
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) { const a = texts[i], b = texts[j]; if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) bad.push(`text "${a.e.textContent}" over text "${b.e.textContent}"`); }
    for (const m of S.marks) {
      if (!m.isConnected || !vis(m)) continue;
      const tag = m.tagName.toLowerCase(); let pts = [];
      if (tag === 'circle') { const cx = +m.getAttribute('cx'), cy = +m.getAttribute('cy'), r = +m.getAttribute('r'); for (let k = 0; k < 8; k++) pts.push({ x: cx + r * Math.cos(k * Math.PI / 4), y: cy + r * Math.sin(k * Math.PI / 4) }); pts.push({ x: cx, y: cy }); }
      else if (tag === 'rect') { const x = +m.getAttribute('x'), y = +m.getAttribute('y'), w = +m.getAttribute('width'), h = +m.getAttribute('height'); if (w * h < 1) continue; for (let u = 0; u <= 1; u += 0.25) for (let v = 0; v <= 1; v += 0.25) pts.push({ x: x + w * u, y: y + h * v }); }
      else if (m.getTotalLength) { const len = m.getTotalLength(); if (!(len > 0)) continue; for (let s = 0; s <= len; s += 5) { const p = m.getPointAtLength(s); pts.push({ x: p.x, y: p.y }); } }
      for (const t of texts) if (pts.some(p => inside(p, t))) { bad.push(`${tag}.${m.getAttribute('class')} under text "${t.e.textContent}"`); }
    }
    return bad;
  };
  return S;
}
