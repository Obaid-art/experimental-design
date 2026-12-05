// engine.js - renders one lesson card at a time, one beat at a time.
import { render, rich, fill, esc } from './tex.js';
import { draw, linspace } from './plot.js';
import { store } from './store.js';
import { makeScene } from './film.js';
import { fmt } from './stats.js';

const motionOn = () => document.documentElement.dataset.motion !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const DUR = () => motionOn() ? 600 : 0;
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const wait = ms => new Promise(r => setTimeout(r, ms));

export const KICKERS = { text: 'Idea', film: 'See it happen', equation: 'The equation', worked: 'Worked example', explore: 'Interrogate the equation', check: 'Check yourself', problem: 'Solved problem' };

// Count beats of a card (used for progress and navigation)
export function beatsOf(card) {
  switch (card.type) {
    case 'text': return Math.max(1, (card.lines || []).length);
    case 'equation': return Math.max(1, (card.symbols || []).length) + (card.read ? 1 : 0) + (card.after || []).length;
    case 'worked': return 1 + card.steps.length + (card.meaning ? 1 : 0);
    case 'explore': return 1 + (card.zeros || []).length;
    case 'check': return 1;
    case 'film': return Math.max(1, (card.steps || []).length);
    default: return 1;
  }
}

// Render card into container at beat index `upto`. Returns controller {next(): bool advanced within card, canLeave(): bool}
export function renderCard(container, card, upto, opts = {}) {
  container.innerHTML = '';
  const el = h('article', 'card'); el.setAttribute('aria-live', 'polite');
  const kick = h('div', 'kicker', `<i style="background:${card.color || 'var(--blue)'}"></i>${esc(card.kicker || KICKERS[card.type] || '')}`);
  el.appendChild(kick);
  if (card.title) el.appendChild(h('h2', '', rich(card.title)));
  const ctl = { beats: [], answered: card.type !== 'check', card };
  const R = RENDER[card.type] || RENDER.text;
  R(el, card, ctl, opts);
  container.appendChild(el);
  // apply beats 0..upto without animation for those below upto, animate the last one
  ctl.beats.forEach((b, i) => { if (i < upto) b(false); else if (i === upto) b(true); });
  return ctl;
}

const RENDER = {
  text(el, card, ctl) {
    if (card.table) el.appendChild(table(card.table));
    if (card.fig) el.appendChild(figure(card.fig));
    const box = h('div', 'lines'); el.appendChild(box);
    (card.lines || []).forEach(line => {
      const isNote = typeof line === 'object' && line.note, isEg = typeof line === 'object' && line.eg;
      const p = h('p', 'beat line' + (isNote ? ' note' : isEg ? ' eg' : ''), (isEg ? '<span class="eglabel">Everyday example</span>' : '') + rich(isNote ? line.note : isEg ? line.eg : line));
      box.appendChild(p); ctl.beats.push(() => p.classList.add('on'));
    });
    if (!card.lines || !card.lines.length) ctl.beats.push(() => {});
  },

  equation(el, card, ctl) {
    // The equation is written out piece by piece, left to right, the way a lecturer writes it on the board:
    // each beat adds one symbol (with its meaning in the legend) plus the connective glue to its left.
    if (card.intro) el.appendChild(h('p', 'line', rich(card.intro)));
    const big = h('div', 'tex-big build'); render(big, card.tex, true); el.appendChild(big);
    const legend = h('div', 'legend'); el.appendChild(legend);
    const symbols = card.symbols || [];
    const rows = symbols.map(s => {
      const row = h('div', 'row future'); const k = h('div', 'k'); render(k, s.tex, false); row.appendChild(k);
      row.appendChild(h('div', 'n', rich(s.name) + (s.note ? `<small>${rich(s.note)}</small>` : ''))); legend.appendChild(row); return row;
    });
    const symSpans = [...big.querySelectorAll('.sym')];
    const syms = k => symSpans.filter(sp => sp.classList.contains('sym-' + k));
    const keyOfSym = sp => { const c = [...sp.classList].find(x => x.startsWith('sym-')); return c ? c.slice(4) : ''; };
    // glue: every visible leaf of the typeset equation that is not inside a symbol
    const glue = [...big.querySelectorAll('*')].filter(e => isLeaf(e) && !e.closest('.sym') && e.closest('svg') === (e.tagName === 'svg' ? e : null));
    const pieces = [...symSpans, ...glue];
    pieces.forEach(e => e.classList.add('piece', 'hid'));
    const show = (list, animate) => {
      const newly = list.filter(e => e.classList.contains('hid'));
      if (!newly.length) return;
      if (animate && motionOn()) {
        newly.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
        newly.forEach((e, i) => setTimeout(() => e.classList.remove('hid'), 60 + Math.min(i * 70, 560)));
      } else {
        newly.forEach(e => { e.style.transition = 'none'; e.classList.remove('hid'); });
        requestAnimationFrame(() => newly.forEach(e => e.style.transition = ''));
      }
    };
    // reveal symbols 0..j and all glue to the left of their right-most edge; the last symbol reveals everything
    const reveal = (j, animate) => {
      const last = j >= symbols.length - 1;
      if (last) { show(pieces, animate); return; }
      const shown = new Set(symbols.slice(0, j + 1).map(s => s.k));
      let boundary = -Infinity;
      const on = symSpans.filter(sp => shown.has(keyOfSym(sp)));
      on.forEach(sp => { boundary = Math.max(boundary, sp.getBoundingClientRect().right); });
      const g = glue.filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left < boundary + 2; });
      show([...on, ...g], animate);
    };
    const light = k => { symSpans.forEach(s => s.classList.toggle('lit', k != null && s.classList.contains('sym-' + k))); rows.forEach((r, i) => { if (r.classList.contains('future')) return; r.classList.toggle('on', symbols[i].k === k); r.classList.toggle('seen', symbols[i].k !== k); }); };
    // tappable symbols (after they have been written)
    symbols.forEach((s, i) => { syms(s.k).forEach(sp => { sp.setAttribute('role', 'button'); sp.setAttribute('tabindex', '0'); sp.title = s.name.replace(/\$[^$]*\$/g, ''); const f = () => light(s.k); sp.addEventListener('click', f); sp.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); }); rows[i].addEventListener('click', () => light(s.k)); });
    if (!symbols.length) ctl.beats.push(animate => show(pieces, animate));
    symbols.forEach((s, j) => ctl.beats.push(animate => { rows[j].classList.remove('future'); reveal(j, animate); light(s.k); }));
    if (card.read) { const r = h('div', 'readit beat', rich(card.read)); el.appendChild(r); ctl.beats.push(animate => { show(pieces, animate); light(null); rows.forEach(x => { x.classList.remove('future', 'seen'); x.classList.add('on'); }); r.classList.add('on'); }); }
    (card.after || []).forEach(line => { const p = h('p', 'beat line', rich(line)); el.appendChild(p); ctl.beats.push(() => p.classList.add('on')); });
  },

  worked(el, card, ctl) {
    if (card.scenario) el.appendChild(h('p', 'say beat on', rich(card.scenario)));
    const given = h('div', 'given'); el.appendChild(given);
    const values = {}; // k -> {tex, kind, chip}
    const addChip = (g, kind) => {
      const tex = g.tex ?? fmtVal(g.value);
      const chip = h('span', 'gchip' + (kind === 'res' ? ' res' : ''), `<span class="l">${rich(g.label)}</span><span class="v">${esc(plainTex(tex))}${g.unit ? ' ' + esc(g.unit) : ''}</span>`);
      chip.dataset.k = g.k; given.appendChild(chip); values[g.k] = { tex, kind, chip, unit: g.unit }; return chip;
    };
    (card.given || []).forEach(g => addChip(g, 'given'));
    ctl.beats.push(() => {});
    const steps = h('div', 'steps'); el.appendChild(steps);
    card.steps.forEach((st, i) => {
      const box = h('div', 'step beat'); if (st.say) box.appendChild(h('div', 'say', rich(st.say)));
      const m = h('div', 'math'); box.appendChild(m); steps.appendChild(box);
      let resChips = null; const resList = [].concat(st.result || []); const resKeys = new Set(resList.map(r => r.k));
      ctl.beats.push(async (animate) => {
        box.classList.add('on');
        resList.forEach(r => { if (!values[r.k]) values[r.k] = { tex: r.tex ?? fmtVal(r.value), kind: 'res', unit: r.unit }; });
        render(m, fill(st.tex, values), true);
        const slots = [...m.querySelectorAll('.slot')];
        const isFlight = s => !resKeys.has(keyOf(s)) && values[keyOf(s)] && values[keyOf(s)].chip;
        const isResult = s => resKeys.has(keyOf(s));
        if (animate && motionOn()) {
          // The line is written out segment by segment (split at each top-level = or ≈): first the words and symbols
          // of the segment, then its numbers fly in from their chips, then its result appears.
          const glue = [...m.querySelectorAll('*')].filter(e => isLeaf(e) && !e.closest('.slot') && e.closest('svg') === (e.tagName === 'svg' ? e : null));
          const pieces = [...slots, ...glue]; pieces.forEach(e => e.classList.add('piece', 'hid'));
          slots.filter(s => isFlight(s) || isResult(s)).forEach(s => s.classList.add('hidden'));
          const segs = segmentsOf(m, pieces);
          box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          await wait(350);
          for (const seg of segs) {
            const ordered = seg.slice().sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
            ordered.forEach((e, j) => setTimeout(() => e.classList.remove('hid'), Math.min(j * 45, 360)));
            await wait(Math.min(ordered.length * 45, 360) + 250);
            const flights = ordered.filter(s => s.classList.contains('slot') && isFlight(s));
            for (const s of flights) { fly(values[keyOf(s)].chip, s); await wait(260); }
            if (flights.length) await wait(DUR() + 120);
            const results = ordered.filter(s => s.classList.contains('slot') && isResult(s));
            if (results.length) { await wait(200); results.forEach(s => s.classList.remove('hidden')); }
            await wait(seg === segs[segs.length - 1] ? 250 : 650);
          }
        }
        if (resList.length && !resChips) { resChips = resList.map(r => { const c = addChip(r, 'res'); values[r.k].chip = c; return c; }); if (animate && motionOn()) { resChips.forEach(c => c.style.opacity = 0); await wait(100); resChips.forEach(c => { c.style.transition = 'opacity .6s'; c.style.opacity = 1; }); } }
      });
    });
    if (card.meaning) { const mg = h('div', 'meaning beat', rich(card.meaning)); el.appendChild(mg); ctl.beats.push(() => mg.classList.add('on')); }
  },

  // A film: one motion per step, caption under the picture, replay for the current step.
  film(el, card, ctl) {
    if (card.say) el.appendChild(h('p', 'say', rich(card.say)));
    const wrap = h('div', 'film'); const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'plot filmsvg'); wrap.appendChild(svg);
    const cap = h('div', 'filmcap', '<b></b><span></span><button class="replay" type="button" title="Play this step again">Replay</button>'); wrap.appendChild(cap); el.appendChild(wrap);
    const S = makeScene(svg, card.size || {}); S.color = card.color; const steps = card.steps || [];
    let queue = Promise.resolve(), done = -1, cur = 0;
    const run = (i, animate) => { queue = queue.then(async () => {
      for (let j = done + 1; j < i; j++) { S.instant = true; await steps[j].play(S); done = j; }
      S.instant = !animate; cur = i; cap.querySelector('b').textContent = `${i + 1} of ${steps.length}`; cap.querySelector('span').innerHTML = rich(steps[i].cap);
      await S.wait(400); // read the caption first, then watch
      await steps[i].play(S); done = Math.max(done, i); S.instant = false;
    }).catch(e => console.error('film', card.title, e)); return queue; };
    cap.querySelector('.replay').addEventListener('click', () => { queue = queue.then(() => { S.clear(); done = -1; }); run(cur, true); });
    steps.forEach((st, i) => ctl.beats.push(animate => run(i, !!animate && motionOn())));
    ctl.film = { S, run, steps, ready: () => queue };
  },

  explore(el, card, ctl) {
    if (card.say) el.appendChild(h('p', 'say', rich(card.say)));
    const wrap = h('div', 'explore'); el.appendChild(wrap);
    const left = h('div'); const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'plot'); left.appendChild(svg);
    const lines = h('div', 'lines', ''); left.appendChild(lines); wrap.appendChild(left);
    const panel = h('div', 'panel'); wrap.appendChild(panel);
    const p = {}; const inputs = {};
    (card.params || []).forEach(prm => {
      p[prm.k] = prm.value;
      const c = h('div', 'ctl'); const lab = h('label', '', `<span>${rich(prm.label)}</span><b></b>`); c.appendChild(lab);
      const inp = document.createElement('input'); inp.type = 'range'; inp.min = prm.min; inp.max = prm.max; inp.step = prm.step; inp.value = prm.value; inp.setAttribute('aria-label', prm.label.replace(/\$[^$]*\$/g, ''));
      c.appendChild(inp); panel.appendChild(c); inputs[prm.k] = { inp, b: lab.querySelector('b'), prm };
      inp.addEventListener('input', () => { p[prm.k] = Number(inp.value); update(); });
    });
    const reads = h('div', 'readouts'); panel.appendChild(reads);
    const update = () => {
      for (const k in inputs) { const { b, prm } = inputs[k]; b.textContent = (prm.fmt ? prm.fmt(p[k]) : fmt(p[k], prm.dp ?? 2)) + (prm.unit ? ' ' + prm.unit : ''); }
      const v = card.view(p);
      if (v.plot) draw(svg, v.plot);
      reads.innerHTML = (v.readouts || []).map(r => `<div class="r"><span>${rich(r.label)}</span><b>${esc(r.value)}</b></div>`).join('');
      lines.innerHTML = (v.lines || []).map(l => `<p class="line">${rich(l)}</p>`).join('');
    };
    update();
    ctl.beats.push(() => {});
    if (card.zeros && card.zeros.length) {
      const zb = h('div', 'zeros'); el.appendChild(zb);
      card.zeros.forEach(z => { const d = h('div', 'zero beat', `<div class="q">${rich(z.q)}</div><div class="a">${rich(z.a)}</div>`); zb.appendChild(d); ctl.beats.push(() => { d.classList.add('on'); if (z.set) { Object.assign(p, z.set); for (const k in z.set) if (inputs[k]) inputs[k].inp.value = z.set[k]; update(); } }); });
    }
  },

  check(el, card, ctl, opts) {
    el.appendChild(h('p', 'say', rich(card.question)));
    if (card.fig) el.appendChild(figure(card.fig));
    const fb = h('div'); let done = false;
    const finish = (correct, chosen) => {
      if (done) return; done = true; ctl.answered = true;
      const rec = store.answer(card.id, correct);
      const why = typeof chosen === 'object' && chosen && chosen.why ? chosen.why : card.why;
      const box = h('div', 'feedback ' + (correct ? 'ok' : 'no'));
      box.innerHTML = `<div class="h">${correct ? 'Correct.' : 'Not this one.'}</div>` +
        (correct ? '' : `<div class="why"><b>The right answer:</b> ${rich(card.kind === 'num' ? fmtAns(card) : card.choices.find(c => c.ok).t)}</div>`) +
        `<div class="why">${rich(why || '')}</div>` + (card.solution ? `<div class="sol">${card.solution.map(s => `<div class="line">${rich(s)}</div>`).join('')}</div>` : '');
      fb.appendChild(box);
      if (opts.onAnswer) opts.onAnswer(correct, rec);
    };
    if (card.kind === 'num') {
      const row = h('div', 'numin'); const inp = document.createElement('input'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.setAttribute('aria-label', 'your answer'); inp.placeholder = 'your answer';
      const btn = h('button', 'btn primary', 'Check'); const show = h('button', 'btn ghost', 'Show me');
      row.appendChild(inp); if (card.unit) row.appendChild(h('span', 'u', esc(card.unit))); row.appendChild(btn); row.appendChild(show); el.appendChild(row); el.appendChild(fb);
      const go = () => { const v = parseFloat(inp.value.replace(/,/g, '')); if (!isFinite(v)) { inp.focus(); return; } const tol = card.tol ?? Math.abs(card.answer) * 0.01; const ok = Math.abs(v - card.answer) <= tol; inp.disabled = true; btn.disabled = true; show.disabled = true; finish(ok, null); };
      btn.addEventListener('click', go); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
      show.addEventListener('click', () => { inp.disabled = true; btn.disabled = true; show.disabled = true; finish(false, null); });
      setTimeout(() => inp.focus(), 50);
    } else {
      const ch = h('div', 'choices'); el.appendChild(ch); el.appendChild(fb);
      const btns = card.choices.map((c, i) => { const b = h('button', 'choice', `<span class="key">${i + 1}</span><span>${rich(c.t)}</span>`); b.addEventListener('click', () => pick(i)); ch.appendChild(b); return b; });
      const pick = i => { if (done) return; btns.forEach(b => b.disabled = true); btns[i].classList.add(card.choices[i].ok ? 'right' : 'wrong'); if (!card.choices[i].ok) btns[card.choices.findIndex(c => c.ok)].classList.add('right'); finish(!!card.choices[i].ok, card.choices[i]); };
      ctl.pick = pick;
    }
    ctl.beats.push(() => {});
  },
};

function plainTex(t) { return String(t).replace(/\\,/g, ' ').replace(/\{,\}/g, ',').replace(/\\times 10\^\{(-?\d+)\}/g, '×10^$1').replace(/\\%/g, '%'); }
function keyOf(slotEl) { const c = [...slotEl.classList].find(x => x.startsWith('slot-')); return c ? c.slice(5) : null; }
function fmtVal(v) { if (typeof v === 'string') return v; if (v == null) return '?'; return fmt(v, Number.isInteger(v) ? 0 : (Math.abs(v) < 0.01 ? 5 : 4)).replace(/,/g, '{,}'); }
function fmtAns(card) { return (card.answerText ?? fmt(card.answer, card.dp ?? 4)) + (card.unit ? ' ' + card.unit : ''); }

// A visible leaf of typeset KaTeX: a glyph, a fraction bar, a rule, or an svg (square-root sign, stretchy delimiter).
export function isLeaf(e) { return e.tagName === 'svg' || (!e.children.length && (e.textContent.trim() !== '' || /\b(frac-line|rule|overline-line|underline-line|hline|vline)\b/.test(e.className))); }
// Split the pieces of a typeset line into reading-order segments at every top-level = or ≈ (not inside a fraction,
// a limit or a script). Lines broken with \\ are kept in order, line by line.
export function segmentsOf(root, pieces) {
  // KaTeX splits one line into several .base spans; only a .newline span starts a new row
  const rowByBase = new Map(); let row = 0;
  root.querySelectorAll('.katex-html').forEach(html => { row = 0; [...html.children].forEach(ch => { if (ch.classList.contains('newline')) row++; else rowByBase.set(ch, row); }); });
  const rowOf = e => { let b = e; while (b && !rowByBase.has(b)) b = b.parentElement; return b ? rowByBase.get(b) : 0; };
  const top = e => !e.closest('.vlist-t') && !e.closest('.slot');
  const opens = pieces.filter(e => top(e) && e.classList.contains('mopen')), closes = pieces.filter(e => top(e) && e.classList.contains('mclose'));
  const leftOf = (list, e, row) => list.filter(o => rowOf(o) === row && o.getBoundingClientRect().left < e.getBoundingClientRect().left).length;
  // a relation inside parentheses, as in P(X = 1), does not start a new segment
  const starters = pieces.filter(e => /^(=|≈|⇒|→|≡)$/.test(e.textContent.trim()) && top(e) && leftOf(opens, e, rowOf(e)) <= leftOf(closes, e, rowOf(e)));
  const key = e => { const r = e.getBoundingClientRect(); const row = rowOf(e); const n = starters.filter(s => rowOf(s) === row && s.getBoundingClientRect().left - 1 <= r.left).length; return row * 1000 + n; };
  const map = new Map(); pieces.forEach(e => { const k = key(e); if (!map.has(k)) map.set(k, []); map.get(k).push(e); });
  return [...map.keys()].sort((a, b) => a - b).map(k => map.get(k));
}

// Write out every piece of math inside `root` (inline or display), segment by segment, left to right.
// Hides the pieces at once (synchronously), then reveals them in sequence; resolves when the last one is shown.
export async function writeOut(root, animate = true) {
  if (!(animate && motionOn())) return;
  const plan = [...root.querySelectorAll('.katex')].map(k => {
    const glue = [...k.querySelectorAll('*')].filter(e => isLeaf(e) && e.closest('svg') === (e.tagName === 'svg' ? e : null));
    glue.forEach(e => e.classList.add('piece', 'hid')); return segmentsOf(k, glue);
  });
  await wait(300);
  for (const segs of plan) {
    for (const seg of segs) {
      const ordered = seg.slice().sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
      ordered.forEach((e, j) => setTimeout(() => e.classList.remove('hid'), Math.min(j * 45, 360)));
      await wait(Math.min(ordered.length * 45, 360) + (seg === segs[segs.length - 1] ? 200 : 550));
    }
  }
}

// A number leaves its chip and lands in the slot.
function fly(chip, slot) {
  const a = chip.querySelector('.v').getBoundingClientRect(), b = slot.getBoundingClientRect();
  const f = h('div', 'flyer' + (chip.classList.contains('res') ? ' res' : ''), slot.textContent);
  f.style.left = a.left + 'px'; f.style.top = a.top + 'px'; f.style.fontSize = getComputedStyle(slot).fontSize; document.body.appendChild(f);
  const fr = f.getBoundingClientRect();
  const dx = b.left + b.width / 2 - (fr.left + fr.width / 2), dy = b.top + b.height / 2 - (fr.top + fr.height / 2);
  requestAnimationFrame(() => { f.style.transform = `translate(${dx}px, ${dy}px)`; });
  chip.classList.add('pulse');
  setTimeout(() => { slot.classList.remove('hidden'); f.style.opacity = 0; setTimeout(() => f.remove(), 320); chip.classList.remove('pulse'); }, DUR() + 60);
}

// Simple data table: {head:[...], rows:[[...]], cap}
export function table(t) {
  const wrap = h('div', 'tbl'); const tb = h('table');
  if (t.head) tb.appendChild(h('thead', '', '<tr>' + t.head.map(x => `<th>${rich(x)}</th>`).join('') + '</tr>'));
  tb.appendChild(h('tbody', '', t.rows.map(r => '<tr>' + r.map(x => `<td>${rich(String(x))}</td>`).join('') + '</tr>').join('')));
  wrap.appendChild(tb); if (t.cap) wrap.appendChild(h('div', 'cap', rich(t.cap))); return wrap;
}
// Static figure: {spec} for plot.draw, {dots:[...], dots2, labels, xlabel} for a dot diagram, {draw(svg)} custom, {cap}
export function figure(fig) {
  const wrap = h('figure', 'fig'); const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'plot'); wrap.appendChild(svg);
  if (fig.draw) fig.draw(svg);
  else if (fig.dots) draw(svg, dotSpec(fig));
  else if (fig.spec) draw(svg, fig.spec);
  if (fig.cap) wrap.appendChild(h('figcaption', 'cap', rich(fig.cap)));
  return wrap;
}
export function dotSpec(fig) {
  const pts = []; const stack = (xs, alt, row) => { const seen = {}; xs.forEach(x => { const key = x.toFixed(6); seen[key] = (seen[key] || 0) + 1; pts.push({ x, y: row + (seen[key] - 1) * 0.5, alt, r: 7 }); }); };
  stack(fig.dots, false, 1); if (fig.dots2) stack(fig.dots2, true, 3);
  const all = fig.dots.concat(fig.dots2 || []); const lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.1 || 1;
  const notes = []; if (fig.labels) { notes.push({ x: lo - pad * 0.9, y: 1.1, text: fig.labels[0] }); if (fig.labels[1]) notes.push({ x: lo - pad * 0.9, y: 3.1, text: fig.labels[1] }); }
  return { kind: 'curve', curves: [{ x: [lo, hi], y: [0, 0] }], points: pts, xlim: [lo - pad, hi + pad], ymax: fig.dots2 ? 4.6 : 2.6, xlabel: fig.xlabel, notes, aria: fig.cap || 'dot diagram' };
}
export { linspace };
