import { S, sym, n, g, res, step, text, eq, worked, explore, mc, numq, ok, no, unit, problem, part, linspace, range } from './kit.js';

// ---------- Figure 14-1 / 14-2 style illustration (Montgomery & Runger) ----------
const fig1 = { lowlow: 20, highlow: 40, lowhigh: 30, highhigh: 52 }; // no interaction
const fig2 = { lowlow: 20, highlow: 50, lowhigh: 40, highhigh: 12 }; // strong interaction
const mainA = f => (f.highlow + f.highhigh) / 2 - (f.lowlow + f.lowhigh) / 2;
const mainB = f => (f.lowhigh + f.highhigh) / 2 - (f.lowlow + f.highlow) / 2;
const inter = f => (f.highhigh - f.lowhigh) / 2 - (f.highlow - f.lowlow) / 2;

// ---------- 2^2: epitaxial layer growth (deposition time A, arsenic flow B), 4 replicates ----------
const ep = { '1': [14.037, 14.165, 13.972, 13.907], a: [14.821, 14.757, 14.843, 14.878], b: [13.880, 13.860, 14.032, 13.914], ab: [14.888, 14.921, 14.415, 14.932] };
const tot = k => ep[k].reduce((x, y) => x + y, 0);
const T1 = tot('1'), Ta = tot('a'), Tb = tot('b'), Tab = tot('ab'); const nRep = 4, N22 = 16;
const cA = Ta + Tab - Tb - T1, cB = Tb + Tab - Ta - T1, cAB = Tab + T1 - Ta - Tb;
const effA = cA / (2 * nRep), effB = cB / (2 * nRep), effAB = cAB / (2 * nRep);
const ssA = cA * cA / N22, ssB = cB * cB / N22, ssAB = cAB * cAB / N22;
const all22 = [].concat(ep['1'], ep.a, ep.b, ep.ab); const grand = all22.reduce((x, y) => x + y, 0);
const ssT = all22.reduce((x, y) => x + y * y, 0) - grand * grand / N22; const ssE = ssT - ssA - ssB - ssAB; const dfE = 12; const msE = ssE / dfE;
const FA = ssA / msE, FB = ssB / msE, FAB = ssAB / msE; const Fcrit = S.fUpper(0.05, 1, 12);
const pA = 1 - S.fCdf(FA, 1, 12), pB = 1 - S.fCdf(FB, 1, 12), pAB = 1 - S.fCdf(FAB, 1, 12);
const ybar22 = grand / N22;

// ---------- 2^3: plasma etch (A gap, B gas flow, C power), 2 replicates ----------
const pe = { '1': [550, 604], a: [669, 650], b: [633, 601], ab: [642, 635], c: [1037, 1052], ac: [749, 868], bc: [1075, 1063], abc: [729, 860] };
const keys8 = ['1', 'a', 'b', 'ab', 'c', 'ac', 'bc', 'abc'];
const signs = { A: [-1, 1, -1, 1, -1, 1, -1, 1], B: [-1, -1, 1, 1, -1, -1, 1, 1], C: [-1, -1, -1, -1, 1, 1, 1, 1] };
signs.AB = signs.A.map((v, i) => v * signs.B[i]); signs.AC = signs.A.map((v, i) => v * signs.C[i]); signs.BC = signs.B.map((v, i) => v * signs.C[i]); signs.ABC = signs.AB.map((v, i) => v * signs.C[i]);
const totals8 = keys8.map(k => pe[k][0] + pe[k][1]); const n3 = 2, N3 = 16;
const contrast = name => signs[name].reduce((acc, sgn, i) => acc + sgn * totals8[i], 0);
const effect3 = name => contrast(name) / (n3 * 4); const ss3 = name => contrast(name) ** 2 / N3;
const names3 = ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'];
const all3 = keys8.flatMap(k => pe[k]); const grand3 = all3.reduce((x, y) => x + y, 0); const ssT3 = all3.reduce((x, y) => x + y * y, 0) - grand3 * grand3 / N3;
const ssE3 = ssT3 - names3.reduce((acc, nm) => acc + ss3(nm), 0); const dfE3 = 8; const msE3 = ssE3 / dfE3; const Fcrit3 = S.fUpper(0.05, 1, 8);
const ybar3 = grand3 / N3; const bA = effect3('A') / 2, bC = effect3('C') / 2, bAC = effect3('AC') / 2;
const predEtch = (x1, x3) => ybar3 + bA * x1 + bC * x3 + bAC * x1 * x3;

function drawInteraction(svg, f, title) {
  const W = 640, H = 340, L = 70, R = 30, T = 40, B = 60; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); const ns = 'http://www.w3.org/2000/svg'; const mk = (t, a) => { const e = document.createElementNS(ns, t); for (const k in a) e.setAttribute(k, a[k]); svg.appendChild(e); return e; };
  const lo = 0, hi = 60; const X = v => L + (v + 1) / 2 * (W - L - R); const Y = v => H - B - (v - lo) / (hi - lo) * (H - T - B);
  mk('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, class: 'ax' }); mk('line', { x1: L, x2: L, y1: T, y2: H - B, class: 'ax' });
  [0, 20, 40, 60].forEach(v => { mk('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), class: 'grid' }); const t = mk('text', { x: L - 10, y: Y(v) + 5, 'text-anchor': 'end' }); t.textContent = v; });
  [[-1, 'A low'], [1, 'A high']].forEach(([v, s]) => { const t = mk('text', { x: X(v), y: H - B + 26, 'text-anchor': 'middle' }); t.textContent = s; });
  const line = (y1, y2, cls, label) => { mk('line', { x1: X(-1), x2: X(1), y1: Y(y1), y2: Y(y2), class: 'curve' + cls }); mk('circle', { cx: X(-1), cy: Y(y1), r: 7, class: 'dot' + cls }); mk('circle', { cx: X(1), cy: Y(y2), r: 7, class: 'dot' + cls }); const t = mk('text', { x: X(1) + 12, y: Y(y2) + 5, class: 'lab' }); t.textContent = label; };
  line(f.lowlow, f.highlow, '', 'B low'); line(f.lowhigh, f.highhigh, ' alt', 'B high');
  const t = mk('text', { x: L, y: 24, class: 'lab' }); t.textContent = title; const yl = mk('text', { x: 18, y: (T + H - B) / 2, 'text-anchor': 'middle', class: 'lab', transform: `rotate(-90 18 ${(T + H - B) / 2})` }); yl.textContent = 'response';
}

export default {
  id: 't9', number: 9, title: 'Factorial experiments and the 2ᵏ design', subtitle: 'Changing several factors at once, on purpose', color: '#2F6F5E',
  story: 'Three settings on the plasma etcher, two levels each. Eight runs will tell you which ones matter and how they act together.',
  intro: [
    'Topic 1 introduced the designed experiment and drew the eight corners of a cube for a distillation column. This topic is that cube, worked out: how to run several factors at once, how to measure what each one does, and how to tell when two factors act together.',
    'It follows Chapter 14 of Montgomery and Runger. The two experiments inside it, an epitaxial-growth process with two factors and a plasma-etch process with three, are the textbook\'s own, with every number recomputed here.'
  ],
  units: [
    unit('u1', 'Main effects and interactions', [
      text('One factor at a time is the wrong way', [
        'An engineer wants to know how two settings, call them factor A and factor B, affect a response. The tempting plan is to vary A with B fixed, then vary B with A fixed.',
        'That plan cannot see whether the effect of A depends on the level of B. It also uses more runs for less precision.',
        'A **factorial experiment** runs every combination of the levels of every factor. With two factors at two levels, that is four runs: A low with B low, A high with B low, A low with B high, A high with B high.',
        { eg: 'Testing a cake with two ovens and two flours. Baking all four combinations shows whether the better flour depends on which oven you use.' },
      ]),
      eq('Main effect and interaction, two factors at two levels', `${sym('A', 'A')} = \\bar{y}_{A+} - \\bar{y}_{A-}, \\qquad ${sym('B', 'B')} = \\bar{y}_{B+} - \\bar{y}_{B-}, \\qquad ${sym('AB', 'AB')} = \\frac{(\\text{effect of } A \\text{ at } B+) - (\\text{effect of } A \\text{ at } B-)}{2}`, [
        { k: 'A', tex: 'A', name: 'the main effect of A: the average response at the high level of A minus the average at the low level, averaged over both levels of B' },
        { k: 'B', tex: 'B', name: 'the main effect of B, defined the same way with the roles swapped' },
        { k: 'AB', tex: 'AB', name: 'the interaction: how much the effect of A changes when B moves from low to high, halved', note: 'When the interaction is zero, the two factors act independently and their effects simply add. When it is large, a main effect on its own can mislead.' },
      ], 'Read it as: **a main effect is a difference of averages; an interaction is a difference of differences.** The same two factors, run as a factorial, give all three numbers from four cells.'),
      worked('Figure 14-1: no interaction', 'The response at the four corners is 20 (A low, B low), 40 (A high, B low), 30 (A low, B high) and 52 (A high, B high). Find the main effects and the interaction.',
        [g('ll', 'A low, B low', fig1.lowlow), g('hl', 'A high, B low', fig1.highlow), g('lh', 'A low, B high', fig1.lowhigh), g('hh', 'A high, B high', fig1.highhigh)],
        [
          step('Main effect of A: average of the two A-high cells minus average of the two A-low cells.', `A = \\frac{{{hl}} + {{hh}}}{2} - \\frac{{{ll}} + {{lh}}}{2} = {{A}}`, res('A', 'main effect of A', mainA(fig1))),
          step('Main effect of B.', `B = \\frac{{{lh}} + {{hh}}}{2} - \\frac{{{ll}} + {{hl}}}{2} = {{B}}`, res('B', 'main effect of B', mainB(fig1))),
          step('Interaction: effect of A at B high, minus effect of A at B low, halved.', `AB = \\frac{({{hh}} - {{lh}}) - ({{hl}} - {{ll}})}{2} = {{AB}}`, res('AB', 'interaction', inter(fig1))),
        ],
        '**Meaning:** raising A adds about 21 whatever B is; raising B adds about 11 whatever A is. The interaction of 1 is negligible. The two lines in the plot are nearly parallel.', { }),
      text('Parallel lines mean no interaction', [
        'Plot the response against A, one line for each level of B. If the lines are parallel, A does the same thing at both levels of B: no interaction.',
      ], { fig: { draw: svg => drawInteraction(svg, fig1, 'Figure 14-1: 20, 40, 30, 52'), cap: 'Figure 14-1. A factorial experiment without interaction. The lines are nearly parallel.' } }),
      worked('Figure 14-2: a strong interaction', 'Now the corners are 20, 50, 40 and 12. Same calculation.',
        [g('ll', 'A low, B low', fig2.lowlow), g('hl', 'A high, B low', fig2.highlow), g('lh', 'A low, B high', fig2.lowhigh), g('hh', 'A high, B high', fig2.highhigh)],
        [
          step('Main effect of A.', `A = \\frac{{{hl}} + {{hh}}}{2} - \\frac{{{ll}} + {{lh}}}{2} = {{A}}`, res('A', 'main effect of A', mainA(fig2))),
          step('Main effect of B.', `B = \\frac{{{lh}} + {{hh}}}{2} - \\frac{{{ll}} + {{hl}}}{2} = {{B}}`, res('B', 'main effect of B', mainB(fig2))),
          step('Interaction.', `AB = \\frac{({{hh}} - {{lh}}) - ({{hl}} - {{ll}})}{2} = {{AB}}`, res('AB', 'interaction', inter(fig2))),
        ],
        '**Meaning:** the main effect of A is 1, which looks like "A does nothing". It is false: A raises the response by 30 at low B and lowers it by 28 at high B. The interaction of $-29$ is the whole story, and only a factorial design can see it.'),
      text('Crossing lines mean interaction', [
        'The two lines now cross. Reporting the main effect of A alone would hide that A matters enormously, in opposite directions.',
        'When an interaction is large, interpret the factors together, never one at a time.',
      ], { fig: { draw: svg => drawInteraction(svg, fig2, 'Figure 14-2: 20, 50, 40, 12'), cap: 'Figure 14-2. A factorial experiment with a strong interaction. The lines cross.' } }),
      explore('Interrogate the interaction', 'Move the response in the A-high, B-high cell. The other three cells stay at 20, 40 and 30. Watch the main effects and the interaction.', [
        { k: 'hh', label: 'response at A high, B high', min: 0, max: 60, step: 1, value: 52, dp: 0 },
      ], p => {
        const f = { lowlow: 20, highlow: 40, lowhigh: 30, highhigh: p.hh };
        return {
          plot: { kind: 'curve', curves: [{ x: [-1, 1], y: [f.lowlow, f.highlow] }, { x: [-1, 1], y: [f.lowhigh, f.highhigh], alt: true }], points: [{ x: -1, y: 20 }, { x: 1, y: 40 }, { x: -1, y: 30, alt: true }, { x: 1, y: p.hh, alt: true }], xlabel: 'A (−1 low, +1 high)', ylabel: 'response', xlim: [-1.3, 1.3], ymax: 65, xticks: [-1, 1], notes: [{ x: -1.25, y: 62, text: 'solid: B low · dashed: B high' }] },
          readouts: [{ label: 'main effect of A', value: mainA(f).toFixed(1) }, { label: 'main effect of B', value: mainB(f).toFixed(1) }, { label: 'interaction AB', value: inter(f).toFixed(1) }],
          lines: ['Only one cell moves, yet all three numbers change: every cell enters every effect.'],
        };
      }, [
        { q: 'When is the interaction zero?', a: 'When the high-high cell is 50: then A adds 20 at both levels of B, and the lines are exactly parallel.', set: { hh: 50 } },
        { q: 'When is the main effect of A zero?', a: 'When the high-high cell is 10: A adds 20 at low B and removes 20 at high B, which average to nothing. The interaction is then $-20$, and A is anything but unimportant.', set: { hh: 10 } },
        { q: 'What does the interaction measure?', a: 'Half the difference between the slope of the dashed line and the slope of the solid line.' },
      ]),
      mc('A chemist varies temperature with pressure fixed, then pressure with temperature fixed, and reports that temperature has no effect. What is wrong with the conclusion?', [
        ok('With one factor at a time, a temperature effect that reverses with pressure would average to nothing and go unseen.', 'That is exactly Figure 14-2. Only a factorial run of all four combinations can estimate the interaction.'),
        no('Nothing; two experiments are enough for two factors.', 'They give no estimate of the interaction, and they use more runs for less precision than the factorial.'),
        no('Temperature should have been varied over more levels.', 'More levels of one factor would not reveal whether its effect depends on the other factor.'),
      ], 'Factorials measure interactions. One-factor-at-a-time plans cannot.'),
    ]),

    unit('u2', 'The 2² design and its effects', [
      text('Notation for the four runs', [
        'With two factors at two levels, label the runs by which factors are high: $(1)$ is both low, $a$ is A high only, $b$ is B high only, $ab$ is both high.',
        'The same letters stand for the **totals** of the $n$ replicate observations at that run. Four totals summarise the whole experiment.',
        'Example 14-3: an epitaxial layer is grown on wafers. Factor A is deposition time (short, long), factor B is arsenic flow (55 and 59 percent). The response is layer thickness in micrometres, measured on four replicates at each of the four runs.',
      ], { table: { head: ['run', 'A', 'B', 'replicates (μm)', 'total'], rows: [['(1)', '−', '−', ep['1'].join(', '), T1.toFixed(3)], ['a', '+', '−', ep.a.join(', '), Ta.toFixed(3)], ['b', '−', '+', ep.b.join(', '), Tb.toFixed(3)], ['ab', '+', '+', ep.ab.join(', '), Tab.toFixed(3)]], cap: 'Table 14-11. The epitaxial growth experiment, a 2² design with n = 4 replicates.' } }),
      eq('Effects from contrasts', `${sym('A', 'A')} = \\frac{${sym('cA', 'a + ab - b - (1)')}}{${sym('den', '2n')}}, \\qquad B = \\frac{b + ab - a - (1)}{2n}, \\qquad AB = \\frac{ab + (1) - a - b}{2n}`, [
        { k: 'A', tex: 'A', name: 'the main effect of A' },
        { k: 'cA', tex: 'a + ab - b - (1)', name: 'the contrast for A: the totals where A is high, minus the totals where A is low', note: 'For B, the totals where B is high minus those where B is low. For AB, the product of the signs: $ab$ and $(1)$ positive, $a$ and $b$ negative.' },
        { k: 'den', tex: '2n', name: 'two cells on each side, each a total of $n$ replicates, so the contrast is a difference of averages over $2n$ observations' },
      ], 'Read it as: **add the totals on the plus side, subtract the totals on the minus side, divide by $2n$.** The sign pattern for each effect is the only thing to remember; the sums of squares use the same contrasts.', {
        after: ['Sum of squares for any effect, with one degree of freedom each: $$SS = \\frac{(\\text{contrast})^2}{n\\,2^k}$$ For $k = 2$ that is the contrast squared over $4n$.'],
      }),
      worked('Example 14-3: the three effects', 'Use the four totals to estimate the main effects and the interaction.',
        [g('t1', '(1)', T1, '', n(T1, 3)), g('ta', 'a', Ta, '', n(Ta, 3)), g('tb', 'b', Tb, '', n(Tb, 3)), g('tab', 'ab', Tab, '', n(Tab, 3)), g('n', 'replicates n', nRep)],
        [
          step('Contrast for A, then divide by $2n = 8$.', `A = \\frac{{{ta}} + {{tab}} - {{tb}} - {{t1}}}{2({{n}})} = \\frac{{{cA}}}{8} = {{A}}`, [res('cA', 'contrast A', cA, '', n(cA, 3)), res('A', 'effect of A', effA, 'μm', n(effA, 3))]),
          step('Contrast for B.', `B = \\frac{{{tb}} + {{tab}} - {{ta}} - {{t1}}}{8} = \\frac{{{cB}}}{8} = {{B}}`, [res('cB', 'contrast B', cB, '', n(cB, 3)), res('B', 'effect of B', effB, 'μm', n(effB, 3))]),
          step('Contrast for AB: product of the signs.', `AB = \\frac{{{tab}} + {{t1}} - {{ta}} - {{tb}}}{8} = \\frac{{{cAB}}}{8} = {{AB}}`, [res('cAB', 'contrast AB', cAB, '', n(cAB, 3)), res('AB', 'interaction', effAB, 'μm', n(effAB, 3))]),
        ],
        '**Meaning:** a longer deposition time thickens the layer by about 0.84 μm. A higher arsenic flow thins it by about 0.07 μm, and the interaction is about 0.03 μm: both small next to the effect of time. Whether the small ones are real at all, against the scatter of the replicates, is the next question.'),
      worked('Example 14-4: sums of squares and the analysis of variance', 'Test which effects are significant at $\\alpha = 0.05$. Each effect has one degree of freedom; the error has $2^2(n-1) = 12$.',
        [g('cA', 'contrast A', cA, '', n(cA, 3)), g('cB', 'contrast B', cB, '', n(cB, 3)), g('cAB', 'contrast AB', cAB, '', n(cAB, 3)), g('N', 'total observations', 16), g('ssT', 'total sum of squares', ssT, '', n(ssT, 4)), g('Fc', 'F critical, 1 and 12 d.f.', Fcrit, '', n(Fcrit, 2))],
        [
          step('Sum of squares of each effect: contrast squared over $n 2^k = 16$.', `SS_A = \\frac{({{cA}})^2}{{{N}}} = {{ssA}}, \\quad SS_B = \\frac{({{cB}})^2}{{{N}}} = {{ssB}}, \\quad SS_{AB} = \\frac{({{cAB}})^2}{{{N}}} = {{ssAB}}`, [res('ssA', 'SS A', ssA, '', n(ssA, 4)), res('ssB', 'SS B', ssB, '', n(ssB, 4)), res('ssAB', 'SS AB', ssAB, '', n(ssAB, 4))]),
          step('The error sum of squares is what is left of the total.', `SS_E = {{ssT}} - {{ssA}} - {{ssB}} - {{ssAB}} = {{ssE}}`, res('ssE', 'SS error', ssE, '', n(ssE, 4))),
          step('Mean square for error: divide by its 12 degrees of freedom.', `MS_E = \\frac{{{ssE}}}{12} = {{msE}}`, res('msE', 'MS error', msE, '', n(msE, 4))),
          step('Each F ratio is the effect\'s mean square (equal to its sum of squares, one degree of freedom) over the error mean square.', `F_A = \\frac{{{ssA}}}{{{msE}}} = {{FA}}, \\quad F_B = \\frac{{{ssB}}}{{{msE}}} = {{FB}}, \\quad F_{AB} = \\frac{{{ssAB}}}{{{msE}}} = {{FAB}}`, [res('FA', 'F for A', FA, '', n(FA, 2)), res('FB', 'F for B', FB, '', n(FB, 2)), res('FAB', 'F for AB', FAB, '', n(FAB, 2))]),
          step('Compare with the critical value.', `F_{0.05,1,12} = {{Fc}}: \\quad F_A > {{Fc}}, \\qquad F_B < {{Fc}}, \\qquad F_{AB} < {{Fc}}`),
        ],
        `**Meaning:** deposition time is overwhelmingly significant (F = ${FA.toFixed(1)}, P < 0.001). Arsenic flow (P = ${pB.toFixed(2)}) and the interaction (P = ${pAB.toFixed(2)}) are not: their small effects are within the scatter of the replicates. The replicates set that yardstick; the slider below shows how the verdict depends on it.`),
      text('The analysis of variance table', [
        'Every quantity in one place. Each row is a source of variation; the F ratio compares its mean square with the error mean square.',
      ], { table: { head: ['source', 'sum of squares', 'd.f.', 'mean square', 'F', 'P'], rows: [['A, deposition time', ssA.toFixed(4), 1, ssA.toFixed(4), FA.toFixed(2), pA.toFixed(4)], ['B, arsenic flow', ssB.toFixed(4), 1, ssB.toFixed(4), FB.toFixed(2), pB.toFixed(4)], ['AB', ssAB.toFixed(4), 1, ssAB.toFixed(4), FAB.toFixed(2), pAB.toFixed(4)], ['error', ssE.toFixed(4), 12, msE.toFixed(4), '', ''], ['total', ssT.toFixed(4), 15, '', '', '']], cap: 'Table 14-12. Analysis of variance for the epitaxial growth experiment.' } }),
      explore('Interrogate the F test', 'Scale the replicate scatter up or down and watch which effects stay significant. The effects themselves do not change; only the error against which they are judged.', [
        { k: 'k', label: 'scatter multiplier on the error mean square', min: 0.25, max: 4, step: 0.05, value: 1, dp: 2 },
      ], p => {
        const ms = msE * p.k; const fs = [ssA / ms, ssB / ms, ssAB / ms];
        return {
          plot: { kind: 'bars', x: [1, 2, 3], y: fs, hi: fs.map((f, i) => f > Fcrit ? i : -1).filter(i => i >= 0), marks: [], xlabel: '1: A    2: B    3: AB', ylabel: 'F ratio', xlim: [0.3, 3.7], xticks: [1, 2, 3], ymax: Math.max(10, Math.max(...fs) * 1.15), curves: [], notes: [{ x: 0.4, y: Fcrit + 0.5, text: 'F critical ' + Fcrit.toFixed(2) }] },
          readouts: [{ label: 'error mean square', value: ms.toFixed(4) }, { label: 'F for A, B, AB', value: fs.map(f => f.toFixed(2)).join(', ') }, { label: 'significant at 0.05', value: ['A', 'B', 'AB'].filter((_, i) => fs[i] > Fcrit).join(', ') || 'none' }],
          lines: ['Orange bars exceed the critical value 4.75. Deposition time stays significant however much the scatter is scaled up; arsenic flow and the interaction stay below the line even with the scatter cut to a quarter.'],
        };
      }, [
        { q: 'What makes an effect significant?', a: 'Not its size alone, but its size against the replicate scatter. The 0.84 μm deposition-time effect gives F about 134: the error mean square would have to be 28 times larger before it dropped below 4.75. The 0.07 μm arsenic-flow effect gives F below 1 at the measured scatter.', set: { k: 4 } },
        { q: 'Could arsenic flow ever look significant?', a: 'Only if the error mean square were below a fifth of what was measured; even at a quarter its F ratio is about 3.5, still short of 4.75. That is why replicates, which estimate the error, are part of the design: they decide what counts as a real effect.', set: { k: 0.25 } },
      ]),
      numq('In a 2² experiment with $n = 3$ replicates the totals are $(1) = 60$, $a = 72$, $b = 54$, $ab = 78$. What is the main effect of A?', (72 + 78 - 54 - 60) / 6, 0.01, '', 'Contrast $a + ab - b - (1)$ over $2n = 6$.', ['$A = (72 + 78 - 54 - 60)/6 = 36/6 = 6$'], { dp: 1 }),
    ]),

    unit('u3', 'The 2³ design', [
      text('Three factors, eight runs', [
        'With three factors at two levels there are $2^3 = 8$ runs: the corners of the cube from Topic 1. Labels: $(1), a, b, ab, c, ac, bc, abc$.',
        'Seven effects can be estimated: three main effects A, B, C; three two-factor interactions AB, AC, BC; and the three-factor interaction ABC.',
        'Example 14-5: a plasma etch process. A is the electrode gap (0.80 and 1.20 cm), B the gas flow (125 and 200 sccm), C the power (275 and 325 W). The response is etch rate in angstroms per minute, two replicates per run.',
      ], { table: { head: ['run', 'A', 'B', 'C', 'replicates (Å/min)', 'total'], rows: keys8.map((k, i) => [k === '1' ? '(1)' : k, signs.A[i] > 0 ? '+' : '−', signs.B[i] > 0 ? '+' : '−', signs.C[i] > 0 ? '+' : '−', pe[k].join(', '), totals8[i]]), cap: 'Table 14-14. The plasma etch experiment, a 2³ design with n = 2 replicates.' } }),
      eq('Effects in a 2ᵏ design from the table of signs', `\\text{Effect} = \\frac{${sym('con', '\\text{contrast}')}}{${sym('den', 'n\\,2^{k-1}')}}, \\qquad SS = \\frac{(\\text{contrast})^2}{${sym('den2', 'n\\,2^{k}')}}`, [
        { k: 'con', tex: '\\text{contrast}', name: 'the signed sum of the eight run totals, using the column of signs for that effect', note: 'Main-effect columns alternate by level; an interaction column is the product of its factors\' columns. Each column has four plus and four minus signs.' },
        { k: 'den', tex: 'n\\,2^{k-1}', name: 'half the observations: four runs of $n$ replicates on each side; for $k = 3$, $n = 2$ this is 8' },
        { k: 'den2', tex: 'n\\,2^{k}', name: 'all the observations, 16 here' },
      ], 'Read it as: **the same recipe as the 2² design, with a longer column of signs.** The table of signs below is the whole method; the contrast is the dot product of a column with the totals.', {
        after: ['A fitted regression model follows directly: $\\hat{y} = \\bar{y} + \\sum (\\text{effect}/2)\\,x$, with each $x$ coded $-1$ at the low level and $+1$ at the high level, keeping only the significant terms.'],
      }),
      text('The table of signs', [
        'Each row is a run; each column is an effect. Multiply a column by the totals, add, and you have that effect\'s contrast.',
      ], { table: { head: ['run', 'A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC', 'total'], rows: keys8.map((k, i) => [k === '1' ? '(1)' : k].concat(names3.map(nm => signs[nm][i] > 0 ? '+' : '−')).concat([totals8[i]])), cap: 'Table 14-15. Signs for the 2³ design. The AB column is A times B, and so on.' } }),
      worked('Example 14-5: the plasma-etch effects', 'Find the main effect of C and the AC interaction from the totals, then the sums of squares.',
        [g('c', 'c', totals8[4]), g('ac', 'ac', totals8[5]), g('bc', 'bc', totals8[6]), g('abc', 'abc', totals8[7]), g('one', '(1)', totals8[0]), g('a', 'a', totals8[1]), g('b', 'b', totals8[2]), g('ab', 'ab', totals8[3])],
        [
          step('Contrast for C: the four runs with C high minus the four with C low. Divide by $n 2^{k-1} = 8$.', `C = \\frac{{{c}} + {{ac}} + {{bc}} + {{abc}} - {{one}} - {{a}} - {{b}} - {{ab}}}{8} = \\frac{{{cC}}}{8} = {{C}}`, [res('cC', 'contrast C', contrast('C')), res('C', 'effect of C', effect3('C'), 'Å/min', n(effect3('C'), 3))]),
          step('Contrast for AC: plus where A and C have the same sign.', `AC = \\frac{{{one}} + {{b}} + {{ac}} + {{abc}} - {{a}} - {{ab}} - {{c}} - {{bc}}}{8} = \\frac{{{cAC}}}{8} = {{AC}}`, [res('cAC', 'contrast AC', contrast('AC')), res('AC', 'interaction AC', effect3('AC'), 'Å/min', n(effect3('AC'), 3))]),
          step('Sums of squares: contrast squared over 16.', `SS_C = \\frac{({{cC}})^2}{16} = {{ssC}}, \\qquad SS_{AC} = \\frac{({{cAC}})^2}{16} = {{ssAC}}`, [res('ssC', 'SS C', ss3('C'), '', n(ss3('C'), 1)), res('ssAC', 'SS AC', ss3('AC'), '', n(ss3('AC'), 1))]),
        ],
        '**Meaning:** raising the power from 275 to 325 W raises the etch rate by about 306 Å/min on average, the largest effect by far. The gap-power interaction of about $-154$ means the power effect is much larger at the small gap. All seven effects are in the next table.'),
      text('All seven effects', [
        'The error has $2^3(n-1) = 8$ degrees of freedom and the critical F is 5.32. Three effects are significant: A (gap), C (power) and the AC interaction. Gas flow does nothing measurable.',
      ], { table: { head: ['effect', 'estimate', 'sum of squares', 'F', 'P'], rows: names3.map(nm => [nm, effect3(nm).toFixed(3), ss3(nm).toFixed(1), (ss3(nm) / msE3).toFixed(2), (1 - S.fCdf(ss3(nm) / msE3, 1, 8)).toFixed(4)]).concat([['error', '', ssE3.toFixed(1), '', 'MS = ' + msE3.toFixed(1)]]), cap: 'Table 14-16. Effect estimates and analysis of variance for the plasma etch experiment; 1 and 8 degrees of freedom.' } }),
      worked('The fitted model and a prediction', 'Keep the significant terms. With coded units $x_1$ for gap and $x_3$ for power, predict the etch rate at the small gap (0.80 cm) and high power (325 W).',
        [g('ybar', 'grand average', ybar3, 'Å/min', n(ybar3, 3)), g('A', 'effect of A', effect3('A'), '', n(effect3('A'), 3)), g('C', 'effect of C', effect3('C'), '', n(effect3('C'), 3)), g('AC', 'effect of AC', effect3('AC'), '', n(effect3('AC'), 3)), g('x1', 'x₁ for 0.80 cm', -1), g('x3', 'x₃ for 325 W', 1)],
        [
          step('Each regression coefficient is half the effect, because $x$ moves by 2 from low to high.', `\\hat{y} = {{ybar}} + \\frac{{{A}}}{2}x_1 + \\frac{{{C}}}{2}x_3 + \\frac{{{AC}}}{2}x_1 x_3 = {{ybar}} + ({{bA}})x_1 + ({{bC}})x_3 + ({{bAC}})x_1 x_3`, [res('bA', 'coefficient of x₁', bA, '', n(bA, 3)), res('bC', 'coefficient of x₃', bC, '', n(bC, 3)), res('bAC', 'coefficient of x₁x₃', bAC, '', n(bAC, 3))]),
          step('Put in the coded settings.', `\\hat{y} = {{ybar}} + ({{bA}})({{x1}}) + ({{bC}})({{x3}}) + ({{bAC}})({{x1}})({{x3}}) = {{yhat}}`, res('yhat', 'predicted etch rate', predEtch(-1, 1), 'Å/min', n(predEtch(-1, 1), 1))),
        ],
        `**Meaning:** about ${predEtch(-1, 1).toFixed(0)} Å/min, against the observed 1037 and 1052 at that run. The model is the experiment compressed into four numbers, and it predicts anywhere inside the cube.`),
      explore('Interrogate the fitted etch-rate model', 'Move the gap and the power in coded units. The interaction makes the power effect depend on the gap.', [
        { k: 'x1', label: 'gap, coded $x_1$ (−1 is 0.80 cm, +1 is 1.20 cm)', min: -1, max: 1, step: 0.1, value: -1, dp: 1 },
        { k: 'x3', label: 'power, coded $x_3$ (−1 is 275 W, +1 is 325 W)', min: -1, max: 1, step: 0.1, value: 1, dp: 1 },
      ], p => {
        const xs = linspace(-1, 1, 50);
        return {
          plot: { kind: 'curve', curves: [{ x: xs, y: xs.map(x3 => predEtch(-1, x3)) }, { x: xs, y: xs.map(x3 => predEtch(1, x3)), alt: true }], points: [{ x: p.x3, y: predEtch(p.x1, p.x3), label: predEtch(p.x1, p.x3).toFixed(0) }], xlabel: 'power, coded x₃', ylabel: 'predicted etch rate (Å/min)', xlim: [-1.1, 1.1], ymax: 1200, notes: [{ x: -1.05, y: 1150, text: 'solid: small gap · dashed: large gap' }] },
          readouts: [{ label: 'predicted etch rate', value: predEtch(p.x1, p.x3).toFixed(1) + ' Å/min' }, { label: 'slope in power at this gap', value: (bC + bAC * p.x1).toFixed(1) + ' per coded unit' }],
          lines: ['At the small gap, power is worth about 230 Å/min per coded unit; at the large gap, only about 76. That difference is the AC interaction.'],
        };
      }, [
        { q: 'Where is the etch rate highest?', a: 'Small gap, high power: the corner $(x_1, x_3) = (-1, +1)$, about ' + predEtch(-1, 1).toFixed(0) + ' Å/min.', set: { x1: -1, x3: 1 } },
        { q: 'Does the gap matter at low power?', a: 'Barely: at $x_3 = -1$ the two lines almost meet. Going from the small gap to the large one changes the rate by $-101.6 + 153.6 \\approx 52$ Å/min at low power, against $-255$ at high power.', set: { x1: 1, x3: -1 } },
        { q: 'What would the model say without the interaction term?', a: 'Parallel lines: the same power effect at both gaps. It would overpredict the large-gap, high-power corner by about 77 Å/min.' },
      ]),
      mc('In the plasma etch experiment the gas-flow effect B is 7.4 Å/min with an F ratio of about 0.10. What should the engineer conclude?', [
        ok('Gas flow can be set anywhere between 125 and 200 sccm for other reasons, such as cost, without affecting the etch rate.', 'An insignificant factor is good news: it is a free setting.'),
        no('The gas flow was measured wrongly.', 'A small effect is a finding, not a fault. The replicate scatter shows that 7.4 is well within noise.'),
        no('More replicates are needed before anything can be said about B.', 'Eight error degrees of freedom gave a P-value near 0.8. More data would sharpen the estimate but not change the conclusion.'),
      ], 'Factorials find the factors that do not matter as well as those that do.'),
    ]),

    unit('u4', 'Reading a 2ᵏ experiment', [
      text('Which effects are real', [
        'With replicates, the F test decides, as above. Without replicates, a single run per corner, there is no error estimate; then plot the effect estimates on normal probability paper: the negligible effects line up like a normal sample around zero, and the real ones fall off the line.',
        'In the plasma etch data the three significant effects, C at 306, AC at $-154$ and A at $-102$, stand far from the four others, which are all below 25 in size.',
      ], { fig: { spec: { kind: 'curve', curves: [{ x: [-200, 350], y: [2, 2] }], points: names3.map(nm => effect3(nm)).sort((a, b) => a - b).map((e, j) => ({ x: e, y: 2 + S.normalInv((j + 1 - 0.5) / 7), r: 6, label: names3.find(nm => Math.abs(effect3(nm) - e) < 1e-9) })), xlabel: 'effect estimate (Å/min)', ylabel: 'normal score + 2', xlim: [-200, 350], ymax: 4.2 }, cap: 'Normal probability plot of the seven plasma-etch effects. B, AB, BC and ABC sit near zero; A, AC and C are the outliers that matter.' } }),
      text('The eight-step habit, for experiments', [
        'Choose the factors and their two levels from engineering knowledge. Run every combination, in random order, with replicates if the budget allows.',
        'Compute the contrasts from the table of signs. Turn them into effects and sums of squares. Test, or plot, to find the real ones.',
        'Write the fitted model in coded units, check it against the data, and use it to choose the settings. Then confirm with a run at those settings.',
      ]),
      numq('An unreplicated 2⁴ design has 16 runs. How many effects can be estimated from it, main effects and all interactions together?', 15, 0.1, '', 'A 2ᵏ design estimates $2^k - 1$ effects.', ['$2^4 - 1 = 15$: 4 main effects, 6 two-factor, 4 three-factor and 1 four-factor interaction.', 'With no replicates there is no error estimate, so a normal probability plot of the 15 effects is used.'], { dp: 0 }),
    ]),
  ],

  problems: [
    problem('Effects from four cell means', 'In the style of Figures 14-1 and 14-2', 'A 2² experiment gives cell means 35 (A low, B low), 55 (A high, B low), 45 (A low, B high), 65 (A high, B high).', [
      part('Main effects and interaction', ['$A = (55 + 65)/2 - (35 + 45)/2 = 60 - 40$', '$B = (45 + 65)/2 - (35 + 55)/2 = 55 - 45$', '$AB = [(65 - 45) - (55 - 35)]/2 = (20 - 20)/2$'], 'A = 20, B = 10, AB = 0: no interaction, the effects add'),
    ]),
    problem('A 2² design with replicates', 'In the style of Example 14-3', 'Totals of $n = 2$ replicates: $(1) = 30$, $a = 46$, $b = 38$, $ab = 70$; the total sum of squares is 310.', [
      part('Effects', ['$A = (46 + 70 - 38 - 30)/4 = 48/4$', '$B = (38 + 70 - 46 - 30)/4 = 32/4$', '$AB = (70 + 30 - 46 - 38)/4 = 16/4$'], 'A = 12, B = 8, AB = 4'),
      part('Sums of squares', ['$SS_A = 48^2/8 = 288$, $SS_B = 32^2/8 = 128$, $SS_{AB} = 16^2/8 = 32$'], '288, 128, 32; these already exceed the stated total, so the stated total of 310 is impossible: the total must be at least 448'),
      part('Lesson', ['Sums of squares of effects can never exceed the total sum of squares. Check the arithmetic before the F test.'], 'Recompute the total from the raw data'),
    ]),
    problem('The epitaxial experiment at 1 percent', 'Example 14-4 revisited', 'Repeat the significance test at $\\alpha = 0.01$.', [
      part('Critical value', [`$F_{0.01,1,12} = ${S.fUpper(0.01, 1, 12).toFixed(2)}$`], `${S.fUpper(0.01, 1, 12).toFixed(2)}`),
      part('Decision', [`$F_A = ${FA.toFixed(2)}$ is far above it; $F_B = ${FB.toFixed(2)}$ and $F_{AB} = ${FAB.toFixed(2)}$ are below it`], 'Deposition time is significant at 1 percent (and at any usual level); arsenic flow and the interaction are not'),
    ]),
    problem('Plasma etch: the remaining effects', 'Example 14-5', 'Compute the contrast, effect and sum of squares for A and for B from the eight totals.', [
      part('A, the gap', [`$$\\text{contrast} = ${contrast('A')}, \\qquad \\text{effect} = \\frac{${contrast('A')}}{8}, \\qquad SS = \\frac{(${contrast('A')})^2}{16}$$`], `effect ${effect3('A').toFixed(3)}, SS ${ss3('A').toFixed(1)}, F ${(ss3('A') / msE3).toFixed(2)}: significant`),
      part('B, the gas flow', [`$$\\text{contrast} = ${contrast('B')}, \\qquad \\text{effect} = \\frac{${contrast('B')}}{8}, \\qquad SS = \\frac{(${contrast('B')})^2}{16}$$`], `effect ${effect3('B').toFixed(3)}, SS ${ss3('B').toFixed(1)}, F ${(ss3('B') / msE3).toFixed(2)}: not significant`),
    ]),
    problem('Predicting with the fitted model', 'Example 14-5', 'Use $\\hat{y} = ' + ybar3.toFixed(2) + ' + (' + bA.toFixed(2) + ')x_1 + (' + bC.toFixed(2) + ')x_3 + (' + bAC.toFixed(2) + ')x_1x_3$.', [
      part('(a) Large gap, high power', ['$x_1 = +1$, $x_3 = +1$'], `${predEtch(1, 1).toFixed(1)} Å/min (observed 749 and 868)`),
      part('(b) Mid gap (1.00 cm), mid power (300 W)', ['$x_1 = 0$, $x_3 = 0$: only the grand average remains'], `${ybar3.toFixed(1)} Å/min`),
      part('(c) Small gap, low power', ['$x_1 = -1$, $x_3 = -1$'], `${predEtch(-1, -1).toFixed(1)} Å/min (observed 550 and 604)`),
    ]),
  ],
};
