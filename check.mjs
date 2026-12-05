// check.mjs - verifies every content module: structure, slot resolution, finite numbers, and key answers against the slides.
// run: node check.mjs
import { TOPICS } from './content/index.js';
import * as S from './js/stats.js';

let fails = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) { fails++; console.log('FAIL ' + msg); } };
const near = (a, b, tol) => Math.abs(a - b) <= tol;

let cards = 0, units = 0, probs = 0, byType = {};
for (const t of TOPICS) {
  ok(t.id && t.title && t.units && t.units.length, `topic ${t.id} shape`);
  probs += (t.problems || []).length;
  for (const u of t.units) {
    units++; ok(u.id && u.title && u.cards.length, `unit ${t.id}/${u.id} shape`);
    u.cards.forEach((c, i) => {
      cards++; byType[c.type] = (byType[c.type] || 0) + 1; const where = `${t.id}/${u.id} card ${i + 1} (${c.type})`;
      if (c.type === 'text') ok(c.title && c.lines && c.lines.length, `${where} has title and lines`);
      if (c.type === 'film') { ok(c.title && c.say && c.steps && c.steps.length >= 2, `${where} film has title, say and steps`); (c.steps || []).forEach((st, j) => ok(st.cap && typeof st.play === 'function', `${where} film step ${j + 1} has caption and play`)); }
      if (c.type === 'equation') {
        ok(c.tex && c.symbols && c.symbols.length && c.read, `${where} has tex, symbols, read`);
        for (const s of c.symbols) ok(c.tex.includes(`sym-${s.k}}`), `${where} symbol ${s.k} present in tex`);
        { const pos = c.symbols.map(s => c.tex.indexOf(`sym-${s.k}}`)); ok(pos.every((p, j) => j === 0 || p > pos[j - 1]), `${where} symbols listed in reading order (the equation is written out left to right)`); }
      }
      if (c.type === 'worked') {
        const known = new Set((c.given || []).map(x => x.k));
        for (const gv of c.given || []) ok(gv.tex !== undefined && gv.tex !== 'NaN' && !/NaN|undefined/.test(gv.tex), `${where} given ${gv.k} tex ok`);
        c.steps.forEach((st, j) => {
          const toks = [...st.tex.matchAll(/\{\{(\w+)\}\}/g)].map(m => m[1]);
          const results = [].concat(st.result || []);
          for (const r of results) { ok(typeof r.value === 'number' ? isFinite(r.value) : true, `${where} step ${j + 1} result ${r.k} finite`); ok(!/NaN|undefined/.test(r.tex), `${where} step ${j + 1} result ${r.k} tex ok`); }
          const resKeys = new Set(results.map(r => r.k));
          for (const k of toks) ok(known.has(k) || resKeys.has(k), `${where} step ${j + 1} slot ${k} resolves`);
          results.forEach(r => known.add(r.k));
        });
      }
      if (c.type === 'explore') {
        const p = {}; (c.params || []).forEach(x => p[x.k] = x.value);
        try { const v = c.view(p); ok(v && v.plot, `${where} view returns plot`); for (const r of v.readouts || []) ok(!/NaN|undefined/.test(String(r.value)), `${where} readout "${r.label}" finite`); } catch (e) { ok(false, `${where} view throws: ${e.message}`); }
        for (const z of c.zeros || []) { if (z.set) { try { const v = c.view(Object.assign({}, p, z.set)); ok(v && v.plot, `${where} zero "${z.q}" view`); } catch (e) { ok(false, `${where} zero view throws: ${e.message}`); } } }
      }
      if (c.type === 'check') {
        ok(c.question, `${where} has question`);
        if (c.kind === 'num') { ok(isFinite(c.answer), `${where} numeric answer finite`); ok(c.solution && c.solution.length, `${where} has solution`); }
        else { ok(c.choices.filter(x => x.ok).length === 1, `${where} exactly one correct choice`); ok(c.choices.every(x => x.why), `${where} every choice has a why`); }
      }
    });
  }
  for (const pr of t.problems || []) for (const pt of pr.parts) ok(!/NaN|undefined/.test(pt.answer + pt.steps.join(' ')), `${t.id} problem "${pr.title}" part "${pt.q.slice(0, 30)}" numbers ok`);
}

// ---- key answers from the slides and homework keys ----
const T = Object.fromEntries(TOPICS.map(t => [t.id, t]));
const findRes = (tid, uid, title, k) => { const u = T[tid].units.find(u => u.id === uid); const c = u.cards.find(c => c.type === 'worked' && c.title.startsWith(title)); if (!c) return undefined; for (const st of c.steps) for (const r of [].concat(st.result || [])) if (r.k === k) return r.value; };
const K = [
  ['t1', 'u2', 'Splitting', 'xbar', 13.0, 1e-9], ['t1', 'u5', 'Predicting', 'yhat', 27.93, 1e-9],
  ['t2', 'u2', 'Example 3-5', 'f2', 0.0099, 1e-9], ['t2', 'u3', 'Example 3-8', 'p0', 0.886, 5e-4], ['t2', 'u3', 'Example 3-8', 'p1', 0.111, 5e-4],
  ['t2', 'u4', 'Example 3-11', 'mu', 12.5, 1e-9], ['t2', 'u4', 'Example 3-11', 'var', 1.85, 1e-9], ['t2', 'u4', 'Example 3-11', 'sd', 1.36, 5e-3],
  ['t2', 'u6', 'Example 3-18:', 'ans', 0.284, 5e-4], ['t2', 'u6', 'Example 3-18 continued', 'a', 0.098, 5e-4], ['t2', 'u6', 'Example 3-18 continued', 'b', 0.265, 5e-4],
  ['t2', 'u7', 'Example 3-33', 'p12', 0.095, 5e-4], ['t2', 'u7', 'Example 3-33', 'p0', 4.54e-5, 5e-7],
  ['t3', 'u1', 'Example 4-2', 'ans', 0.135, 5e-4], ['t3', 'u2', 'Example 4-6', 'var', 33.33, 5e-3], ['t3', 'u3', 'Example 4-9', 'sd', 5.77, 5e-3],
  ['t3', 'u4', 'Example 4-13', 'ans', 0.06681, 5e-5], ['t3', 'u4', 'Example 4-14', 'pb', 0.38292, 5e-5], ['t3', 'u4', 'Example 4-14', 'xq', 14.1, 1e-9],
  ['t3', 'u5', 'Example 4-18', 'ans', 0.785, 2e-3], ['t3', 'u5', 'Example 4-20', 'ans', 0.057, 1e-3], ['t3', 'u6', 'Example 5-36', 'VY', 0.16, 1e-9], ['t3', 'u6', 'Example 5-37', 'ans', 0.13, 5e-3],
  ['t4', 'u1', 'Example 2', 'var', 0.2286, 5e-5], ['t4', 'u1', 'Example 2', 'sd', 0.48, 5e-3], ['t4', 'u3', 'Quartiles', 'q1', 143.5, 1e-9], ['t4', 'u3', 'Quartiles', 'q3', 181.0, 1e-9],
  ['t5', 'u3', 'Example 5-2', 'xbar', 41.924, 1e-9], ['t5', 'u3', 'Example 5-2', 'se', 0.0898, 1e-4], ['t5', 'u6', 'Example 5-13', 'p', 0.0062, 5e-5],
  ['t6', 'u1', 'Example 1', 'bias', -0.4, 1e-9], ['t6', 'u1', 'Example 1', 's', 2.8, 0.05], ['t6', 'u2', 'Example 3', 'sd', 0.19, 5e-3], ['t6', 'u2', 'Example 4', 'sd', 0.14, 5e-3],
  ['t6', 'u4', 'Example 7', 'sC', 0.63, 5e-3], ['t6', 'u4', 'Example 8', 'sV', 37.7, 0.05], ['t6', 'u5', 'Example 9', 'sA', 0.5122, 5e-5], ['t6', 'u5', 'Example 10', 'sV', 5.94, 0.01], ['t6', 'u5', 'Example 11', 'snk', 13.25, 0.05],
  ['t7', 'u1', 'Example 8-1', 'lo', 63.84, 5e-3], ['t7', 'u1', 'Example 8-1', 'hi', 65.08, 5e-3], ['t7', 'u2', 'Example 8-2', 'nraw', 15.37, 5e-3], ['t7', 'u3', 'Example 8-3', 'lo', 0.4311, 5e-4], ['t7', 'u3', 'Example 8-4', 'lo', 12.14, 5e-3], ['t7', 'u3', 'Example 8-4', 'hi', 15.28, 5e-3],
  ['t7', 'u4', 'Example 8-5', 'ub', 0.0287, 5e-5], ['t7', 'u5', 'Example 8-6', 'lo', 0.05, 5e-3], ['t7', 'u5', 'Example 8-6', 'hi', 0.19, 5e-3], ['t7', 'u5', 'Example 8-7', 'n1', 163, 0.5], ['t7', 'u5', 'Example 8-7', 'n2', 385, 0.5],
  ['t8', 'u2', 'Example 9-2', 'z0', 3.25, 1e-9], ['t8', 'u3', 'Example 9-3', 'n', 42, 0.5], ['t8', 'u4', 'Example 9-6', 't0', 2.72, 5e-3], ['t8', 'u5', 'Example 9-8', 'c0', 29.07, 5e-3], ['t8', 'u6', 'Example 9-10', 'z0', -1.95, 5e-3], ['t8', 'u6', 'Example 9-10', 'P', 0.0256, 5e-4], ['t8', 'u7', 'Example 9-12', 'c0', 2.94, 5e-3], ['t8', 'u7', 'Example 9-12', 'P', 0.0864, 5e-4],
  ['t9', 'u1', 'Figure 14-1', 'A', 21, 1e-9], ['t9', 'u1', 'Figure 14-2', 'AB', -29, 1e-9], ['t9', 'u2', 'Example 14-3', 'A', 0.836, 5e-4], ['t9', 'u2', 'Example 14-3', 'B', -0.067, 5e-4], ['t9', 'u2', 'Example 14-3', 'AB', 0.0315, 1e-4],
  ['t9', 'u2', 'Example 14-4', 'ssA', 2.7956, 5e-4], ['t9', 'u3', 'Example 14-5', 'C', 306.125, 1e-9], ['t9', 'u3', 'Example 14-5', 'AC', -153.625, 1e-9],
];
for (const [tid, uid, title, k, exp, tol] of K) { const v = findRes(tid, uid, title, k); ok(v !== undefined, `${tid}/${uid} "${title}" result ${k} exists`); if (v !== undefined) ok(near(v, exp, tol), `${tid}/${uid} "${title}" ${k} = ${v} vs slides ${exp}`); }

// table values used in the text
ok(near(S.tUpper(0.025, 21), 2.080, 5e-4), 't(0.025,21)'); ok(near(S.chi2Upper(0.95, 19), 10.117, 5e-4), 'chi2(0.95,19)'); ok(near(S.chi2Upper(0.05, 19), 30.14, 5e-3), 'chi2(0.05,19)'); ok(near(S.tUpper(0.05, 14), 1.761, 5e-4), 't(0.05,14)'); ok(near(S.chi2Upper(0.05, 1), 3.84, 5e-3), 'chi2(0.05,1)'); ok(near(S.fUpper(0.05, 1, 12), 4.75, 5e-3), 'F(0.05,1,12)'); ok(near(S.fUpper(0.05, 1, 8), 5.32, 5e-3), 'F(0.05,1,8)');

console.log(`${TOPICS.length} topics, ${units} lessons, ${cards} cards (${Object.entries(byType).map(([k, v]) => k + ' ' + v).join(', ')}), ${probs} solved problems`);
console.log(`${checks} checks, ${fails} failures`);
process.exit(fails ? 1 : 0);
