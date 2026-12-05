// app.js - shell, routing and views.
import { TOPICS } from '../content/index.js';
import { renderCard, beatsOf, KICKERS, writeOut } from './engine.js';
import { rich, esc, render } from './tex.js';
import { store } from './store.js';

const root = document.getElementById('app');
const nav = document.getElementById('nav');
const topEl = document.getElementById('top');
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

// ---------- settings (text size, motion) ----------
document.documentElement.dataset.size = store.setting('size') || 'M';
document.documentElement.dataset.motion = store.setting('motion') || 'on';

function topbar(opts = {}) {
  topEl.innerHTML = '';
  const left = h('div', 'side left'); const review = h('a', 'tool', 'Review'); review.href = '#/review'; left.appendChild(review);
  const brand = h('a', 'brand', `<span class="name">Experimental Design</span><span class="sub">engineering statistics, one idea at a time</span>`); brand.href = '#/';
  const right = h('div', 'side right');
  const size = h('button', 'tool', 'A<span style="font-size:1.25em">A</span>'); size.title = 'Text size'; size.setAttribute('aria-label', 'Text size');
  size.addEventListener('click', () => { const s = document.documentElement.dataset.size; const n = s === 'M' ? 'L' : s === 'L' ? 'XL' : 'M'; document.documentElement.dataset.size = n; store.setting('size', n); }); right.appendChild(size);
  const mo = h('button', 'tool', 'Motion'); mo.setAttribute('aria-pressed', document.documentElement.dataset.motion === 'on'); mo.title = 'Turn animations on or off';
  mo.addEventListener('click', () => { const n = document.documentElement.dataset.motion === 'on' ? 'off' : 'on'; document.documentElement.dataset.motion = n; store.setting('motion', n); mo.setAttribute('aria-pressed', n === 'on'); }); right.appendChild(mo);
  topEl.appendChild(left); topEl.appendChild(brand); topEl.appendChild(right);
  const p = h('div', 'progress' + (opts.progress == null ? ' off' : ''), '<i></i>'); if (opts.progress != null) { p.setAttribute('role', 'progressbar'); p.setAttribute('aria-valuenow', Math.round(opts.progress * 100)); p.setAttribute('aria-valuemin', 0); p.setAttribute('aria-valuemax', 100); }
  topEl.appendChild(p); if (opts.progress != null) requestAnimationFrame(() => p.firstChild.style.width = (opts.progress * 100) + '%');
}

// ---------- helpers ----------
const cardId = (t, u, i) => `${t.id}.${u.id}.${i}`;
function unitProgress(t, u) { const n = u.cards.length; let s = 0; u.cards.forEach((c, i) => { if (store.seen(cardId(t, u, i))) s++; }); return n ? s / n : 0; }
function unitChecks(t, u) { let n = 0, ok = 0; u.cards.forEach((c, i) => { if (c.type === 'check') { n++; const r = store.check(cardId(t, u, i)); if (r && r.first) ok++; } }); return { n, ok }; }
function topicChecks(t) { const ids = []; t.units.forEach(u => u.cards.forEach((c, i) => { if (c.type === 'check') ids.push(cardId(t, u, i)); })); const ever = ids.filter(id => (store.check(id) || {}).ever).length; return { n: ids.length, ever, mastered: ids.length > 0 && ever === ids.length }; }
function badge(t, size = 44) { const m = topicChecks(t); return `<span class="badge${m.mastered ? ' on' : ''}" style="--tc:${t.color};width:${size}px;height:${size}px" title="${esc(t.title)}: ${m.mastered ? 'mastered' : m.ever + ' of ' + m.n + ' checks answered right'}"><svg viewBox="0 0 44 44" aria-hidden="true"><path d="M22 3 l5 4 6 -1 2 6 6 2 -1 6 4 5 -4 5 1 6 -6 2 -2 6 -6 -1 -5 4 -5 -4 -6 1 -2 -6 -6 -2 1 -6 -4 -5 4 -5 -1 -6 6 -2 2 -6 6 1z"/><text x="22" y="23">${t.number}</text></svg></span>`; }
function ring(frac, label, cls = 'ring') { const r = 24, c = 2 * Math.PI * r; return `<svg class="${cls}${frac >= 0.999 ? ' done' : ''}" viewBox="0 0 60 60" aria-hidden="true"><circle class="bg" cx="30" cy="30" r="${r}"/><circle class="fg" cx="30" cy="30" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - frac)}" transform="rotate(-90 30 30)"/><text x="30" y="30">${label}</text></svg>`; }

// ---------- views ----------
function home() {
  topbar(); nav.hidden = true;
  const totalUnits = TOPICS.reduce((a, t) => a + t.units.length, 0);
  let doneUnits = 0, seenCards = 0, totalCards = 0, checksOk = 0, checksN = 0;
  TOPICS.forEach(t => t.units.forEach(u => { const p = unitProgress(t, u); if (p >= 0.999) doneUnits++; seenCards += Math.round(p * u.cards.length); totalCards += u.cards.length; const c = unitChecks(t, u); checksOk += c.ok; checksN += c.n; }));
  const v = h('main', 'home');
  const last = store.setting('last');
  const started = seenCards > 0;
  v.innerHTML = `
  <section class="hero">
    <h1>One idea at a time.</h1>
    <p>Each topic starts with why engineers need it. Then one equation, read symbol by symbol. Then the numbers go into it, step by step, and you see what the equation can and cannot do. Nothing is locked, and every question shows the right answer with its reason.</p>
    <div class="meta"><span class="chip"><b>${TOPICS.length}</b> topics</span><span class="chip"><b>${totalUnits}</b> lessons</span><span class="chip"><b>${TOPICS.reduce((a, t) => a + t.units.reduce((b, u) => b + u.cards.filter(c => c.type === 'worked').length, 0), 0)}</b> worked examples</span><span class="chip"><b>${TOPICS.reduce((a, t) => a + (t.problems || []).length, 0)}</b> solved problems</span></div>
  </section>
  <section class="status">
    ${started && last ? `<a class="continue" href="${esc(last.hash)}"><div><div class="k">Continue</div><div class="t">${esc(last.title)}</div></div><span class="arrow">→</span></a>` : `<a class="continue" href="#/${TOPICS[0].id}/${TOPICS[0].units[0].id}"><div><div class="k">Start here</div><div class="t">Topic 1 · ${esc(TOPICS[0].units[0].title)}</div></div><span class="arrow">→</span></a>`}
    <div class="statcard"><h3>Today</h3>${goalBlock()}<div class="row"><span>streak</span><b>${store.streak()} day${store.streak() === 1 ? '' : 's'}</b></div>${store.streak() >= 2 ? '<div class="row" style="border:0;padding-top:0;color:var(--muted);font-size:14px"><span>a missed day does not break it</span></div>' : ''}</div>
    <div class="statcard"><h3>Your progress</h3><div class="big">${doneUnits} <small>of ${totalUnits} lessons</small></div><div class="row"><span>cards seen</span><b>${Math.round(100 * seenCards / Math.max(1, totalCards))}%</b></div><div class="row"><span>checks right first time</span><b>${checksOk} of ${checksN}</b></div><div class="row"><span>days studied</span><b>${store.daysActive()}</b></div><div class="row"><span>due for review</span><b>${reviewPool().due.length}</b></div><div class="row badges"><span>badges</span><span class="badgerow">${TOPICS.map(t => badge(t, 30)).join('')}</span></div></div>
  </section>`;
  const path = h('section', 'path'); v.appendChild(path);
  TOPICS.forEach(t => {
    const done = t.units.filter(u => unitProgress(t, u) >= 0.999).length;
    const head = h('div', 'topic-head', `<div class="num" style="background:${t.color}">${t.number}</div><div><h2>${esc(t.title)}</h2><p>${esc(t.subtitle || '')}</p>${t.story ? `<p class="story">${esc(t.story)}</p>` : ''}</div><span class="tprog">${done} of ${t.units.length} lessons</span>${badge(t)}<a class="btn ghost open" href="#/${t.id}">Open topic</a>`); path.appendChild(head);
    const trail = h('div', 'trail'); trail.style.setProperty('--tc', t.color); path.appendChild(trail);
    const wire = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); wire.setAttribute('class', 'wire'); trail.appendChild(wire);
    let nextMarked = false;
    t.units.forEach((u, i) => {
      const p = unitProgress(t, u); const r = 38, c = 2 * Math.PI * r; const isDone = p >= 0.999; const isNext = !isDone && !nextMarked; if (isNext) nextMarked = true;
      const a = h('a', 'node ' + (i % 2 ? 'R' : 'L') + (isDone ? ' done' : '') + (isNext ? ' next' : ''), `<div class="disc"><svg viewBox="0 0 92 92" aria-hidden="true"><circle class="bg" cx="46" cy="46" r="${r}"/><circle class="fg" cx="46" cy="46" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 46 46)"/></svg><div class="face">${isDone ? '✓' : i + 1}</div></div><div class="t">${esc(u.title)}</div><div class="s">${u.cards.length} cards${p > 0 && !isDone ? ` · ${Math.round(p * 100)}%` : ''}</div>`);
      a.href = `#/${t.id}/${u.id}`; a.setAttribute('aria-label', `${u.title}, ${Math.round(p * 100)} percent done`); trail.appendChild(a);
    });
    if (t.problems && t.problems.length) { const a = h('a', 'node prob ' + (t.units.length % 2 ? 'R' : 'L'), `<div class="disc"><svg viewBox="0 0 92 92" aria-hidden="true"></svg><div class="face">${t.problems.length}</div></div><div class="t">Solved problems</div><div class="s">homework-style, every step shown</div>`); a.href = `#/${t.id}/problems`; trail.appendChild(a); }
    { const a = h('a', 'node prob ' + ((t.units.length + 1) % 2 ? 'R' : 'L'), `<div class="disc"><svg viewBox="0 0 92 92" aria-hidden="true"></svg><div class="face">Σ</div></div><div class="t">What to remember</div><div class="s">every equation and result of the topic</div>`); a.href = `#/${t.id}/summary`; trail.appendChild(a); }
    wires.push(() => drawWire(trail, wire, t));
  });
  root.innerHTML = ''; root.appendChild(v);
  requestAnimationFrame(() => wires.forEach(f => f()));
}
const wires = [];
function goalBlock() { const td = store.today(); const frac = Math.min(1, td.total / td.goal); return `<div class="goal"><div class="goalbar" role="progressbar" aria-valuenow="${td.total}" aria-valuemax="${td.goal}"><i style="width:${frac * 100}%"></i></div><div class="row"><span>daily goal</span><b>${td.total} of ${td.goal} cards and checks${td.total >= td.goal ? ' · reached' : ''}</b></div></div>`; }
function drawWire(trail, wire, t) {
  const nodes = [...trail.querySelectorAll('.node')]; if (nodes.length < 2) return;
  const tr = trail.getBoundingClientRect(); wire.setAttribute('viewBox', `0 0 ${tr.width} ${tr.height}`);
  const pts = nodes.map(nd => { const d = nd.querySelector('.disc').getBoundingClientRect(); return [d.left + d.width / 2 - tr.left, d.top + d.height / 2 - tr.top]; });
  wire.innerHTML = '';
  for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1]; const my = (y1 + y2) / 2; const d = `M${x1},${y1 + 46} C${x1},${my} ${x2},${my} ${x2},${y2 - 46}`; const pth = document.createElementNS('http://www.w3.org/2000/svg', 'path'); pth.setAttribute('d', d); if (nodes[i].classList.contains('done')) pth.setAttribute('class', 'done'); wire.appendChild(pth); }
}
window.addEventListener('resize', () => { if (!location.hash.replace(/^#\/?/, '')) wires.forEach(f => f()); });
function unitCard(t, u) {
  const p = unitProgress(t, u); const c = unitChecks(t, u);
  const a = h('a', 'unit', `${ring(p, p >= 0.999 ? '✓' : Math.round(p * 100) + '%')}<div><div class="t">${esc(u.title)}</div><div class="s">${u.cards.length} cards${c.n ? ` · ${c.n} check${c.n > 1 ? 's' : ''}` : ''}</div></div>`);
  a.href = `#/${t.id}/${u.id}`; return a;
}
function topic(t) {
  topbar(); nav.hidden = true;
  const v = h('main', 'home');
  v.innerHTML = `<div class="crumb"><a href="#/">All topics</a> › Topic ${t.number}</div>
    <section class="hero topic"><div><h1>${esc(t.title)}</h1>${t.story ? `<p class="story big">${esc(t.story)}</p>` : ''}${(t.intro || []).map(p => `<p>${rich(p)}</p>`).join('')}</div>
    <div class="statcard"><h3>In this topic</h3>${t.units.map(u => `<div class="row"><span>${esc(u.title)}</span><b>${Math.round(unitProgress(t, u) * 100)}%</b></div>`).join('')}<div class="row badges"><span>badge</span><span class="badgerow">${badge(t)}<span style="font-size:14px;color:var(--muted)">${topicChecks(t).mastered ? 'mastered' : topicChecks(t).ever + ' of ' + topicChecks(t).n + ' checks right'}</span></span></div></div></section>`;
  const units = h('div', 'units'); v.appendChild(units); t.units.forEach(u => units.appendChild(unitCard(t, u)));
  if (t.problems && t.problems.length) { const a = h('a', 'unit problems', `<div class="ring" style="display:grid;place-items:center;font-weight:700;font-size:20px">${t.problems.length}</div><div><div class="t">Solved problems</div><div class="s">homework-style, every step shown</div></div>`); a.href = `#/${t.id}/problems`; units.appendChild(a); }
  { const a = h('a', 'unit problems', `<div class="ring" style="display:grid;place-items:center;font-weight:700;font-size:20px">Σ</div><div><div class="t">What to remember</div><div class="s">every equation and result</div></div>`); a.href = `#/${t.id}/summary`; units.appendChild(a); }
  root.innerHTML = ''; root.appendChild(v);
}

// ---------- lesson ----------
let lessonState = null;
function lesson(t, u, startCard = 0) {
  const cards = u.cards; let ci = startCard, bi = 0; let ctl = null;
  const totalBeats = cards.reduce((a, c) => a + beatsOf(c), 0);
  const v = h('main', 'lesson'); const crumb = h('div', 'crumb'); v.appendChild(crumb); const stage = h('div'); v.appendChild(stage); root.innerHTML = ''; root.appendChild(v);
  nav.hidden = false; nav.innerHTML = `<button class="btn ghost" id="back">Back</button><button class="btn primary" id="next">Next</button><span class="hint">← → keys</span>`;
  const back = nav.querySelector('#back'), next = nav.querySelector('#next');
  const progress = () => { let b = 0; for (let i = 0; i < ci; i++) b += beatsOf(cards[i]); return (b + bi + 1) / (totalBeats + 1); };
  const flow = h('div', 'flow'); flow.style.setProperty('--tc', t.color); v.insertBefore(flow, stage);
  const show = (animate = true) => {
    topbar({ progress: progress() });
    crumb.innerHTML = `<a href="#/">All topics</a> › <a href="#/${t.id}">Topic ${t.number}</a> › ${esc(u.title)} <span style="margin-left:auto">card ${ci + 1} of ${cards.length}</span>`;
    flow.innerHTML = cards.map((c, i) => `<span class="${i < ci ? 'seen' : i === ci ? 'now' : ''}" title="${esc(c.title || c.question || '')}"><i></i>${esc(KICKERS[c.type] || c.type)}</span>`).join('');
    { const now = flow.querySelector('.now'); if (now && flow.scrollWidth > flow.clientWidth) flow.scrollLeft = now.offsetLeft - flow.clientWidth / 2 + now.offsetWidth / 2; }
    store.setting('last', { hash: `#/${t.id}/${u.id}`, title: `Topic ${t.number} · ${u.title}` });
    const card = cards[ci]; card.id = cardId(t, u, ci); card.color = t.color; stage.style.setProperty('--tc', t.color);
    ctl = renderCard(stage, card, bi, { onAnswer: () => { next.disabled = false; next.focus(); } });
    if (bi === beatsOf(card) - 1) store.markSeen(card.id);
    back.disabled = ci === 0 && bi === 0; next.disabled = !ctl.answered; next.textContent = (ci === cards.length - 1 && bi === beatsOf(card) - 1) ? 'Finish' : 'Next';
    if (ctl.answered) next.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };
  const goNext = () => { if (next.disabled) return; const card = cards[ci]; if (bi < beatsOf(card) - 1) { bi++; topbar({ progress: progress() }); ctl.beats[bi](true); if (bi === beatsOf(card) - 1) store.markSeen(card.id); if (ci === cards.length - 1 && bi === beatsOf(card) - 1) next.textContent = 'Finish'; return; } if (ci < cards.length - 1) { ci++; bi = 0; show(); } else finish(); };
  const goBack = () => { if (bi > 0) { bi--; show(false); return; } if (ci > 0) { ci--; bi = beatsOf(cards[ci]) - 1; show(false); } };
  next.addEventListener('click', goNext); back.addEventListener('click', goBack);
  lessonState = { key: e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); goNext(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); goBack(); } else if (/^[1-4]$/.test(e.key) && ctl && ctl.pick) ctl.pick(Number(e.key) - 1); } };
  const finish = () => {
    nav.hidden = true; topbar({ progress: 1 }); const c = unitChecks(t, u); const frac = c.n ? c.ok / c.n : 1; const r = 24, circ = 2 * Math.PI * r;
    const idx = t.units.indexOf(u); const nxt = t.units[idx + 1]; const nt = TOPICS[TOPICS.indexOf(t) + 1]; const td = store.today(); const tm = topicChecks(t);
    const extra = (tm.mastered ? `<p class="line" style="margin:0 auto 6px"><b>Topic ${t.number} mastered.</b> Every check in this topic has been answered correctly. Badge earned.</p>` : '') + `<p class="line" style="margin:0 auto 18px;color:var(--muted)">Today: ${td.total} of ${td.goal} cards and checks${td.total >= td.goal ? ', daily goal reached' : ''}. Streak: ${store.streak()} day${store.streak() === 1 ? '' : 's'}.</p>`;
    stage.innerHTML = `<article class="card done" style="--tc:${t.color}"><div class="kicker"><i style="background:${t.color}"></i>Lesson complete</div>
      <div class="ringwrap"><svg class="ring" viewBox="0 0 60 60" aria-hidden="true"><circle class="bg" cx="30" cy="30" r="${r}"/><circle class="fg" cx="30" cy="30" r="${r}" stroke-dasharray="${circ}" stroke-dashoffset="${circ}" transform="rotate(-90 30 30)"/></svg><div class="ringlabel">${c.n ? `<b>${c.ok}</b><span>of ${c.n}</span>` : '<b>✓</b>'}</div></div>
      <div class="big">${esc(u.title)}</div>
      <p class="line" style="margin:0 auto 10px">${c.n ? `${c.ok} of ${c.n} checks right on the first try. ${c.ok < c.n ? 'The ones you missed will come back in Review.' : 'Well done.'}` : 'You have been through every card.'}</p>${extra}
      <div class="done-actions">${nxt ? `<a class="btn primary" href="#/${t.id}/${nxt.id}">Next lesson: ${esc(nxt.title)} →</a>` : nt ? `<a class="btn primary" href="#/${nt.id}">Next topic: ${esc(nt.title)} →</a>` : `<a class="btn primary" href="#/">Back to the path</a>`}<a class="btn ghost" href="#/${t.id}/summary">What to remember</a>${t.problems && t.problems.length ? `<a class="btn ghost" href="#/${t.id}/problems">Solved problems</a>` : ''}</div></article>`;
    requestAnimationFrame(() => setTimeout(() => stage.querySelector('.fg').setAttribute('stroke-dashoffset', circ * (1 - frac)), 50));
  };
  show(false);
}

// ---------- problems ----------
function problems(t) {
  topbar(); nav.hidden = true;
  const v = h('main', 'lesson'); v.innerHTML = `<div class="crumb"><a href="#/">All topics</a> › <a href="#/${t.id}">Topic ${t.number}</a> › Solved problems</div><h1 style="font:500 clamp(28px,3.4vw,40px)/1.1 var(--display);margin:4px 0 18px">Solved problems: ${esc(t.title)}</h1><p class="line" style="margin-bottom:22px">Read the problem and try it on paper. Then reveal the solution one step at a time; the final answer comes last, highlighted.</p>`;
  (t.problems || []).forEach((p, i) => {
    const box = h('section', 'problem'); box.innerHTML = `<h3>Problem ${i + 1}. ${rich(p.title)}</h3>${p.src ? `<div class="src">${rich(p.src)}</div>` : ''}<div class="stmt">${rich(p.statement)}</div>`;
    (p.parts || []).forEach(pt => {
      const d = h('div', 'part'); d.innerHTML = `<div class="q">${rich(pt.q)}</div>`;
      const sol = h('div', 'sol'); d.appendChild(sol);
      const stepsBox = h('div', 'solsteps'); sol.appendChild(stepsBox);
      const row = h('div', 'solrow'); const btn = h('button', 'solbtn', 'Show the first step'); const count = h('span', 'solcount', ''); row.appendChild(btn); row.appendChild(count); sol.appendChild(row);
      const steps = pt.steps || []; let i = 0, busy = false, ans = null;
      // one click, one step: the words appear, then the mathematics is written out left to right
      const reveal = async (el, where) => { busy = true; btn.disabled = true; if (!el.parentElement) where.appendChild(el); const w = writeOut(el); requestAnimationFrame(() => el.classList.add('on')); await w; busy = false; btn.disabled = false; };
      btn.addEventListener('click', async () => {
        if (busy) return;
        if (i < steps.length) { i++; count.textContent = `step ${i} of ${steps.length}`; await reveal(h('div', 'beat', rich(steps[i - 1])), stepsBox); btn.textContent = i < steps.length ? 'Next step' : (pt.answer ? 'Show the answer' : 'Hide the solution'); return; }
        if (!ans && pt.answer) { ans = h('div', 'ans beat', rich(pt.answer)); count.textContent = ''; sol.insertBefore(ans, row); await reveal(ans, sol); btn.textContent = 'Hide the solution'; return; }
        stepsBox.innerHTML = ''; if (ans) ans.remove(); ans = null; i = 0; count.textContent = ''; btn.textContent = 'Show the first step';
      });
      box.appendChild(d);
    });
    v.appendChild(box);
  });
  root.innerHTML = ''; root.appendChild(v);
}

// ---------- summary: what to remember, generated from the topic's own cards ----------
function summary(t) {
  topbar(); nav.hidden = true;
  const v = h('main', 'lesson'); v.innerHTML = `<div class="crumb"><a href="#/">All topics</a> › <a href="#/${t.id}">Topic ${t.number}</a> › What to remember</div><h1 style="font:500 clamp(28px,3.4vw,40px)/1.1 var(--display);margin:4px 0 8px">What to remember: ${esc(t.title)}</h1><p class="line" style="margin-bottom:22px">Every equation of this topic with its plain-words reading, and every worked example with its result. Use it to revise; open a lesson to see any of it built up again.</p>`;
  t.units.forEach(u => {
    const sec = h('section', 'problem'); sec.innerHTML = `<h3><a href="#/${t.id}/${u.id}" style="text-decoration:none;color:inherit">${esc(u.title)}</a></h3>`;
    u.cards.forEach(c => {
      if (c.type === 'equation') { const d = h('div', 'sum-eq'); d.innerHTML = `<div class="sum-title">${rich(c.title)}</div>`; const m = h('div', 'tex-mid'); render(m, c.tex.replace(/\\htmlClass\{[^}]*\}/g, ''), true); d.appendChild(m); d.appendChild(h('div', 'readit', rich(c.read))); sec.appendChild(d); }
      if (c.type === 'worked') { const results = []; c.steps.forEach(st => [].concat(st.result || []).forEach(r => results.push(r))); const last = results.slice(-3); const d = h('div', 'sum-ex'); d.innerHTML = `<div class="sum-title">${rich(c.title)}</div><div class="line" style="font-size:.98em">${rich(c.scenario || '')}</div><div class="given" style="margin-top:8px">${last.map(r => `<span class="gchip res"><span class="l">${rich(r.label)}</span><span class="v">${esc(String(r.tex || r.value).replace(/\{,\}/g, ',').replace(/\\,/g, ' ').replace(/\\times 10\^\{(-?\d+)\}/g, '×10^$1'))}${r.unit ? ' ' + esc(r.unit) : ''}</span></span>`).join('')}</div>`; sec.appendChild(d); }
      if (c.type === 'text' && c.lines && c.lines.length && !c.fig && !c.table) { const key = c.lines.find(l => typeof l === 'string' && /\*\*/.test(l)); const eg = c.lines.find(l => typeof l === 'object' && l.eg); if (key) { const d = h('div', 'sum-def'); d.innerHTML = `<div class="sum-title">${rich(c.title)}</div><div class="line">${rich(key)}</div>${eg ? `<p class="line eg"><span class="eglabel">Everyday example</span>${rich(eg.eg)}</p>` : ''}`; sec.appendChild(d); } }
    });
    v.appendChild(sec);
  });
  root.innerHTML = ''; root.appendChild(v);
}

// ---------- review (spaced retrieval of checks from lessons already seen) ----------
function reviewPool() {
  const all = []; TOPICS.forEach(t => t.units.forEach(u => u.cards.forEach((c, i) => { if (c.type === 'check') { const id = cardId(t, u, i); if (store.seen(id) || store.check(id)) all.push({ t, u, c, id }); } })));
  const due = store.reviewDue(all.map(x => x.id)); return { all, due };
}
function review() {
  topbar(); nav.hidden = true;
  const { all, due } = reviewPool();
  const v = h('main', 'lesson'); root.innerHTML = ''; root.appendChild(v);
  if (!all.length) { v.innerHTML = `<div class="crumb"><a href="#/">All topics</a> › Review</div><article class="card"><div class="kicker">Review</div><h2>Nothing to review yet</h2><p class="line">Finish a lesson first. Its check questions then come back here on later days, more often if you missed them.</p><a class="btn primary" href="#/">Go to the topics</a></article>`; return; }
  let pool = due.length ? all.filter(x => due.includes(x.id)) : all.slice(); pool.sort(() => Math.random() - 0.5); pool = pool.slice(0, 8);
  let i = 0, ok = 0; const stage = h('div'); v.innerHTML = `<div class="crumb"><a href="#/">All topics</a> › Review <span style="margin-left:auto">${due.length ? due.length + ' due today' : 'nothing due, so a mixed set'}</span></div>`; v.appendChild(stage);
  nav.hidden = false; nav.innerHTML = `<button class="btn primary" id="next" disabled>Next</button>`; const next = nav.querySelector('#next');
  const show = () => { if (i >= pool.length) { nav.hidden = true; stage.innerHTML = `<article class="card done"><div class="kicker">Review complete</div><div class="big">${ok} of ${pool.length}</div><p class="line" style="margin:0 auto 18px">Questions you missed come back sooner; the ones you got right come back later.</p><a class="btn primary" href="#/">Back to the topics</a></article>`; return; }
    const x = pool[i]; const card = Object.assign({}, x.c, { id: x.id, color: x.t.color, kicker: `Review · ${x.t.title} · ${x.u.title}` }); next.disabled = true; renderCard(stage, card, 0, { onAnswer: (c) => { if (c) ok++; next.disabled = false; next.focus(); } }); topbar({ progress: i / pool.length }); };
  next.addEventListener('click', () => { i++; show(); }); lessonState = { key: e => { if (e.key === 'Enter' && !next.disabled && e.target.tagName !== 'INPUT') next.click(); } };
  show();
}


// ---------- router ----------
function route() {
  lessonState = null; wires.length = 0; const hash = location.hash.replace(/^#\/?/, ''); const [a, b] = hash.split('/');
  if (!a) return home(); if (a === 'review') return review();
  const t = TOPICS.find(x => x.id === a); if (!t) return home();
  if (!b) return topic(t); if (b === 'problems') return problems(t); if (b === 'summary') return summary(t);
  const u = t.units.find(x => x.id === b); if (!u) return topic(t); return lesson(t, u);
}
window.addEventListener('hashchange', route);
window.addEventListener('keydown', e => { if (lessonState && lessonState.key) lessonState.key(e); });
if (window.katex) route(); else document.querySelector('script[src*="katex.min.js"]').addEventListener('load', route);
