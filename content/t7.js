import { S, sym, n, g, res, step, text, eq, worked, explore, mc, numq, ok, no, unit, problem, part, linspace, range } from './kit.js';

const Phi = S.normalCdf;
const z025 = S.zUpper(0.025), z05 = S.zUpper(0.05);
const cvn = [64.1, 64.7, 64.5, 64.6, 64.5, 64.3, 64.6, 64.8, 64.2, 64.3]; const cvnMean = S.mean(cvn);
const cvnHalf = 1.96 * 1 / Math.sqrt(10);
const nE = Math.pow(1.96 * 1 / 0.5, 2);
const hgHalf = 1.96 * 0.3486 / Math.sqrt(53);
const t21 = S.tUpper(0.025, 21), uHalf = t21 * 3.55 / Math.sqrt(22);
const chi95_19 = S.chi2Upper(0.95, 19), varUB = 19 * 0.0153 / chi95_19;
const chi025_19 = S.chi2Upper(0.025, 19), chi975_19 = S.chi2Upper(0.975, 19);
const phat = 10 / 85, pHalf = 1.96 * Math.sqrt(phat * (1 - phat) / 85);
const nP1 = Math.pow(1.96 / 0.05, 2) * 0.12 * 0.88, nP2 = Math.pow(1.96 / 0.05, 2) * 0.25; // the book uses the rounded 0.12
const normPdf = (x, mu, s) => Math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
// deterministic pseudo-random for the repeated-interval figure
function lcg(seed) { let s = seed; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
function gauss(rnd) { const u = 1 - rnd(), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

export default {
  id: 't7', number: 7, title: 'Confidence intervals', subtitle: 'An interval of plausible values, and how sure you are', color: '#2A7FBF',
  story: 'The customer wants an interval, not a point: how much mercury, how thick the layer, what fraction of bearings are rough.',
  intro: [
    'A point estimate is one number. A confidence interval is a range of plausible values for the parameter, together with a statement of how confident we are that the range brackets the truth.',
    'This topic follows Chapter 8 of Montgomery and Runger: intervals on a mean with known and unknown variance, on a variance, and on a proportion. Every one has the same shape: estimate plus or minus a table value times a standard error.'
  ],
  units: [
    unit('u1', 'The idea of a confidence interval', [
      text('How good is the estimate?', [
        'Topic 5 gave point estimates. Here the sample mean impact energy is $\\bar{x} = 64.46$ J. But how far might the true mean be from 64.46?',
        'An **interval estimate** answers with bounds: a lower limit and an upper limit between which the parameter plausibly lies.',
        { eg: '\'The journey takes 45 minutes\' is a point estimate. \'Between 40 and 50 minutes\' is an interval estimate, and it is honest about the uncertainty.' },
        'Three intervals are covered here: on a mean, on a variance, and on a proportion.',
      ]),
      eq('Confidence interval on the mean, variance known', `${sym('xbar', '\\bar{x}')} - ${sym('z', 'z_{\\alpha/2}')}\\,\\frac{${sym('sig', '\\sigma')}}{\\sqrt{${sym('n', 'n')}}} \\;\\le\\; ${sym('mu', '\\mu')} \\;\\le\\; \\bar{x} + z_{\\alpha/2}\\,\\frac{\\sigma}{\\sqrt{n}}`, [
        { k: 'xbar', tex: '\\bar{x}', name: 'the sample mean: the centre of the interval' },
        { k: 'z', tex: 'z_{\\alpha/2}', name: 'the standard normal value that leaves area $\\alpha/2$ in each tail', note: 'For 95 percent confidence, $\\alpha = 0.05$ and $z_{0.025} = 1.96$. For 99 percent, $z_{0.005} = 2.576$.' },
        { k: 'sig', tex: '\\sigma', name: 'the known population standard deviation' },
        { k: 'n', tex: 'n', name: 'the sample size: more data, narrower interval' },
        { k: 'mu', tex: '\\mu', name: 'the unknown population mean the interval is trying to bracket' },
      ], 'Read it as: **the sample mean, plus or minus about two standard errors.** Equation (8-7). The confidence level is $100(1-\\alpha)$ percent. The half-width $z_{\\alpha/2}\\sigma/\\sqrt{n}$ is the precision of the estimate.'),
      worked('Example 8-1: impact energy of A238 steel', 'Ten Charpy V-notch measurements at 60°C, in joules: 64.1, 64.7, 64.5, 64.6, 64.5, 64.3, 64.6, 64.8, 64.2, 64.3. Impact energy is normal with $\\sigma = 1$ J. Find a 95 percent confidence interval for the mean.',
        [g('xbar', 'sample mean', cvnMean, 'J', n(cvnMean, 2)), g('sig', 'σ', 1, 'J'), g('n', 'n', 10), g('z', 'z for 95%', 1.96)],
        [
          step('The half-width: table value times standard error.', `z_{0.025}\\,\\frac{\\sigma}{\\sqrt{n}} = {{z}} \\times \\frac{{{sig}}}{\\sqrt{{{n}}}} = {{h}}`, res('h', 'half-width', cvnHalf, 'J', n(cvnHalf, 2))),
          step('Subtract and add.', `{{xbar}} - {{h}} \\le \\mu \\le {{xbar}} + {{h}}`),
          step('The interval.', `{{lo}} \\le \\mu \\le {{hi}}`, [res('lo', 'lower limit', cvnMean - cvnHalf, 'J', n(cvnMean - cvnHalf, 2)), res('hi', 'upper limit', cvnMean + cvnHalf, 'J', n(cvnMean + cvnHalf, 2))]),
        ],
        '**Meaning:** based on this sample, a range of highly plausible values for the mean impact energy is 63.84 to 65.08 J. The interval is about 1.24 J wide.'),
      text('What "95 percent confident" means', [
        'The interval is a **random interval**: another sample would give another $\\bar{x}$ and another interval.',
        { eg: 'A forecaster says \'tomorrow will be 24 to 28 degrees\' day after day. The range moves with each forecast. 95 percent confidence means about 95 of every 100 such ranges contain the real temperature.' },
        'If you repeated the experiment many times, about 95 percent of the intervals would bracket the true $\\mu$ and about 5 percent would miss it.',
        'The one interval you have either contains $\\mu$ or it does not. The 95 percent describes the method, not this interval.',
      ], { fig: { draw: svg => {
        const W = 640, H = 360, L = 50, B = 40; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); const ns = 'http://www.w3.org/2000/svg'; const mk = (t, a) => { const e = document.createElementNS(ns, t); for (const k in a) e.setAttribute(k, a[k]); svg.appendChild(e); return e; };
        const rnd = lcg(20261205); const mu = 64.46, sig = 1, nn = 10, half = 1.96 * sig / Math.sqrt(nn); const Y = v => H - B - (v - 62.8) / (66.2 - 62.8) * (H - B - 20);
        mk('line', { x1: L, x2: W - 10, y1: Y(mu), y2: Y(mu), stroke: '#D55E00', 'stroke-width': 2, 'stroke-dasharray': '6 5' }); const t = mk('text', { x: W - 12, y: Y(mu) - 6, 'text-anchor': 'end', style: 'font:14px sans-serif;fill:#D55E00;font-weight:700' }); t.textContent = 'true μ';
        let miss = 0; for (let i = 0; i < 20; i++) { let xb = 0; for (let j = 0; j < nn; j++) xb += mu + sig * gauss(rnd); xb /= nn; const x = L + 20 + i * 28; const ok = xb - half <= mu && xb + half >= mu; if (!ok) miss++; mk('line', { x1: x, x2: x, y1: Y(xb - half), y2: Y(xb + half), stroke: ok ? '#0072B2' : '#D55E00', 'stroke-width': 3 }); mk('circle', { cx: x, cy: Y(xb), r: 4, fill: ok ? '#0072B2' : '#D55E00' }); }
        const t2 = mk('text', { x: L, y: H - 12, style: 'font:14px sans-serif;fill:#2A3747' }); t2.textContent = `20 repeated samples of 10 from the same population; ${20 - miss} intervals bracket μ, ${miss} miss (orange).`;
      }, cap: 'Figure 8-1. Repeated construction of a 95 percent confidence interval for μ. Each vertical bar is one interval from one sample of ten.' } }),
      mc('A 95 percent confidence interval for a mean is 63.84 to 65.08 J. Which statement is correct?', [
        ok('The method that produced this interval brackets the true mean in 95 percent of repetitions.', 'Confidence describes the long-run behaviour of the procedure.'),
        no('There is a 95 percent probability that $\\mu$ is between 63.84 and 65.08.', '$\\mu$ is a fixed number, not random. It is either in this interval or not. The randomness was in the sample.'),
        no('95 percent of the measurements fall between 63.84 and 65.08.', 'The interval is about the mean, not about individual measurements, which spread far wider ($\\sigma = 1$ J).'),
      ], 'The interval is random; the parameter is fixed. "Confidence" belongs to the procedure.'),
    ]),

    unit('u2', 'Precision and sample size', [
      eq('Sample size for a required precision', `${sym('n', 'n')} = \\left(\\frac{${sym('z', 'z_{\\alpha/2}')}\\,${sym('sig', '\\sigma')}}{${sym('E', 'E')}}\\right)^2`, [
        { k: 'n', tex: 'n', name: 'the sample size needed; round up to the next whole number' },
        { k: 'z', tex: 'z_{\\alpha/2}', name: 'the table value for the chosen confidence' },
        { k: 'sig', tex: '\\sigma', name: 'the known standard deviation of one observation' },
        { k: 'E', tex: 'E', name: 'the largest error $|\\bar{x} - \\mu|$ you are willing to accept: the half-width you want', note: 'If the whole interval must be at most 1.0 J wide, $E = 0.5$ J.' },
      ], 'Read it as: **solve the half-width formula for $n$.** Equation (8-8). Halving $E$ needs four times the sample, because $n$ grows with $1/E^2$.'),
      worked('Example 8-2: how many specimens?', 'For the impact-energy test, how many specimens are needed so that the 95 percent interval is at most 1.0 J long? Here $\\sigma = 1$ J.',
        [g('len', 'required length', 1.0, 'J'), g('sig', 'σ', 1, 'J'), g('z', 'z for 95%', 1.96)],
        [
          step('The error bound is half the length.', `E = \\frac{{{len}}}{2} = {{E}}`, res('E', 'error bound', 0.5, 'J')),
          step('Solve for $n$.', `n = \\left(\\frac{{{z}} \\times {{sig}}}{{{E}}}\\right)^2 = {{nraw}}`, res('nraw', 'n before rounding', nE, '', n(nE, 2))),
          step('Round up: a sample size must be a whole number, and rounding down would miss the target.', `n = {{n}}`, res('n', 'specimens needed', 16)),
        ],
        '**Meaning:** ten specimens gave an interval 1.24 J wide; sixteen will bring it down to 1.0 J. (The slide prints "$z_{\\alpha/2} = 0.025$"; the value used is $z_{0.025} = 1.96$.)'),
      explore('Interrogate the interval width', 'Change the sample size, the standard deviation and the confidence level. Watch the interval.', [
        { k: 'n', label: 'sample size $n$', min: 2, max: 100, step: 1, value: 10, dp: 0 },
        { k: 'sig', label: '$\\sigma$', min: 0.2, max: 3, step: 0.1, value: 1, dp: 1 },
        { k: 'conf', label: 'confidence level', min: 80, max: 99.9, step: 0.1, value: 95, dp: 1, unit: '%' },
      ], p => {
        const alpha = 1 - p.conf / 100; const z = S.zUpper(alpha / 2); const half = z * p.sig / Math.sqrt(p.n); const xs = linspace(60, 69, 300); const se = p.sig / Math.sqrt(p.n);
        return {
          plot: { kind: 'curve', x: xs, y: xs.map(x => normPdf(x, 64.46, se)), shade: [64.46 - half, 64.46 + half], marks: [{ x: 64.46 - half, label: (64.46 - half).toFixed(2) }, { x: 64.46 + half, label: (64.46 + half).toFixed(2) }], xlabel: 'mean impact energy (J)', ylabel: 'sampling density of x̄', ymax: 3 },
          readouts: [{ label: '$z_{\\alpha/2}$', value: z.toFixed(3) }, { label: 'standard error $\\sigma/\\sqrt{n}$', value: se.toFixed(4) }, { label: 'half-width', value: half.toFixed(3) + ' J' }, { label: 'interval', value: `${(64.46 - half).toFixed(2)} to ${(64.46 + half).toFixed(2)}` }],
          lines: ['Three levers: more data, less scatter, or less confidence all narrow the interval. Only the first two are free of cost in what you can claim.'],
        };
      }, [
        { q: 'When is the interval a single point?', a: 'Never, in practice. The half-width is zero only for $\\sigma = 0$ or infinite $n$.', set: { n: 100, sig: 0.2 } },
        { q: 'What does 99.9 percent confidence cost?', a: 'The $z$ value rises from 1.96 to 3.29, so the interval is 68 percent wider than at 95 percent. More confidence, less precision.', set: { conf: 99.9 } },
        { q: 'What does 80 percent buy?', a: 'A narrower interval, $z = 1.28$, but one that misses the truth in one repetition out of five.', set: { conf: 80 } },
      ]),
      text('One-sided bounds', [
        'Sometimes only one side matters: a strength must be at least so much, an impurity at most so much.',
        'A $100(1-\\alpha)$ percent **upper confidence bound** is $\\mu \\le \\bar{x} + z_\\alpha\\,\\sigma/\\sqrt{n}$, and a **lower bound** is $\\bar{x} - z_\\alpha\\,\\sigma/\\sqrt{n} \\le \\mu$. Equations (8-9) and (8-10).',
        { eg: '\'The bag weighs at most 23 kg, with 95 percent confidence\' is an upper bound. \'The battery lasts at least 8 hours\' is a lower bound.' },
        'The only change from the two-sided interval: $z_\\alpha$ replaces $z_{\\alpha/2}$, because all of $\\alpha$ now sits in one tail. For 95 percent that is 1.645 instead of 1.96.',
      ]),
      numq('With $\\sigma = 2$ cm/s and 95 percent confidence, how many observations make the half-width of the interval on a mean burning rate equal to 0.5 cm/s?', Math.ceil(Math.pow(1.96 * 2 / 0.5, 2)), 0.5, '', 'Use $n = (z\\sigma/E)^2$ and round up.', [`$n = (1.96 \\times 2 / 0.5)^2 = ${Math.pow(1.96 * 2 / 0.5, 2).toFixed(2)}$`, `round up to ${Math.ceil(Math.pow(1.96 * 2 / 0.5, 2))}`], { dp: 0 }),
    ]),

    unit('u3', 'Variance unknown: large samples and the t distribution', [
      eq('Large-sample interval when σ is unknown', `\\bar{x} - z_{\\alpha/2}\\,\\frac{${sym('s', 's')}}{\\sqrt{n}} \\;\\le\\; \\mu \\;\\le\\; \\bar{x} + z_{\\alpha/2}\\,\\frac{s}{\\sqrt{n}} \\qquad (${sym('n', 'n \\ge 40')})`, [
        { k: 's', tex: 's', name: 'the sample standard deviation, standing in for the unknown $\\sigma$' },
        { k: 'n', tex: 'n \\ge 40', name: 'large enough that $s$ is a reliable stand-in and the central limit theorem covers a non-normal population', note: 'Forty rather than thirty, because estimating $\\sigma$ by $s$ adds variability of its own.' },
      ], 'Read it as: **the same interval with $s$ in place of $\\sigma$, valid for large samples whatever the population shape.** Equation (8-13).'),
      worked('Example 8-3: mercury in largemouth bass', 'Mercury concentration was measured in fish from 53 Florida lakes. The histogram is skewed, not normal. $\\bar{x} = 0.5250$ ppm and $s = 0.3486$ ppm. Find an approximate 95 percent interval for the mean.',
        [g('xbar', 'sample mean', 0.5250, 'ppm'), g('s', 's', 0.3486, 'ppm'), g('n', 'n', 53), g('z', 'z for 95%', 1.96)],
        [
          step('$n = 53 > 40$, so normality is not needed. Half-width with $s$.', `{{z}} \\times \\frac{{{s}}}{\\sqrt{{{n}}}} = {{h}}`, res('h', 'half-width', hgHalf, 'ppm', n(hgHalf, 4))),
          step('The interval.', `{{xbar}} - {{h}} \\le \\mu \\le {{xbar}} + {{h}} \\;\\Rightarrow\\; {{lo}} \\le \\mu \\le {{hi}}`, [res('lo', 'lower', 0.525 - hgHalf, 'ppm', n(0.525 - hgHalf, 4)), res('hi', 'upper', 0.525 + hgHalf, 'ppm', n(0.525 + hgHalf, 4))]),
        ],
        '**Meaning:** 0.4311 to 0.6189 ppm. The interval is wide because mercury concentration varies a lot from lake to lake, and $s$ carries that spread into the interval.'),
      text('Small samples: the t distribution', [
        'With $n$ small and $\\sigma$ unknown, replacing $\\sigma$ by $s$ adds real uncertainty. The quantity $T = (\\bar{X} - \\mu)/(S/\\sqrt{n})$ is no longer standard normal.',
        'For a normal population it has a **t distribution** with $k = n - 1$ degrees of freedom. Equation (8-15).',
        { eg: 'With only three readings of your car\'s fuel use, you cannot trust their spread either, so the interval must be wider than the bell curve says. That wider curve is the t distribution.' },
        'The t density is bell-shaped and symmetric like the normal, but with heavier tails. The fewer the degrees of freedom, the heavier the tails. As $k \\to \\infty$ it becomes the standard normal.',
      ], { fig: { spec: { kind: 'curve', curves: [{ x: linspace(-4, 4, 240), y: linspace(-4, 4, 240).map(x => S.tPdf(x, 1)), alt: true }, { x: linspace(-4, 4, 240), y: linspace(-4, 4, 240).map(x => S.tPdf(x, 10)) }, { x: linspace(-4, 4, 240), y: linspace(-4, 4, 240).map(x => normPdf(x, 0, 1)) }], xlabel: 't', ylabel: 'density', ymax: 0.45, notes: [{ x: -3.9, y: 0.42, text: 'top: normal (k = ∞); middle: k = 10; dashed: k = 1' }] }, cap: 'Figure 8-4. Density functions of t distributions with 1 and 10 degrees of freedom, and the standard normal.' } }),
      eq('The t confidence interval on the mean', `\\bar{x} - ${sym('t', 't_{\\alpha/2,\\,n-1}')}\\,\\frac{s}{\\sqrt{n}} \\;\\le\\; \\mu \\;\\le\\; \\bar{x} + t_{\\alpha/2,\\,n-1}\\,\\frac{s}{\\sqrt{n}}`, [
        { k: 't', tex: 't_{\\alpha/2,n-1}', name: 'the t value with $n - 1$ degrees of freedom that leaves area $\\alpha/2$ in each tail', note: 'Always larger than $z_{\\alpha/2}$. For 95 percent and 21 degrees of freedom it is 2.080 against 1.96. By symmetry $t_{1-\\alpha,k} = -t_{\\alpha,k}$.' },
      ], 'Read it as: **the same interval again, with $t$ instead of $z$ to pay for not knowing $\\sigma$.** Equation (8-18). It assumes a normal population; check with a probability plot. One-sided bounds use $t_{\\alpha,n-1}$.'),
      worked('Example 8-4: tensile adhesion of U-700 alloy', 'Twenty-two tensile adhesion tests give $\\bar{x} = 13.71$ MPa and $s = 3.55$ MPa. A box plot and probability plot support normality. Find a 95 percent interval for the mean.',
        [g('xbar', 'sample mean', 13.71, 'MPa'), g('s', 's', 3.55, 'MPa'), g('n', 'n', 22), g('t', 't with 21 d.f.', t21, '', n(t21, 3))],
        [
          step('Degrees of freedom $n - 1 = 21$; table gives $t_{0.025,21} = 2.080$. Half-width.', `{{t}} \\times \\frac{{{s}}}{\\sqrt{{{n}}}} = {{h}}`, res('h', 'half-width', uHalf, 'MPa', n(uHalf, 2))),
          step('The interval.', `{{xbar}} - {{h}} \\le \\mu \\le {{xbar}} + {{h}} \\;\\Rightarrow\\; {{lo}} \\le \\mu \\le {{hi}}`, [res('lo', 'lower', 13.71 - uHalf, 'MPa', n(13.71 - uHalf, 2)), res('hi', 'upper', 13.71 + uHalf, 'MPa', n(13.71 + uHalf, 2))]),
        ],
        '**Meaning:** 12.14 to 15.28 MPa. With $z = 1.96$ instead of $t = 2.080$ the interval would have been 0.09 MPa narrower on each side and would have overstated the confidence.'),
      explore('Interrogate the t correction', 'Change the sample size. Watch how far the t value sits above 1.96, and what it does to the half-width for $s = 3.55$.', [
        { k: 'n', label: 'sample size $n$', min: 2, max: 60, step: 1, value: 22, dp: 0 },
      ], p => {
        const ns = range(2, 60); const t = S.tUpper(0.025, p.n - 1);
        return {
          plot: { kind: 'curve', curves: [{ x: ns, y: ns.map(k => S.tUpper(0.025, k - 1)) }, { x: [2, 60], y: [1.96, 1.96], alt: true }], points: [{ x: p.n, y: t, label: t.toFixed(3) }], xlabel: 'sample size n', ylabel: 't(0.025, n−1)', xlim: [0, 61], ymax: 5, notes: [{ x: 40, y: 1.8, text: 'dashed: z = 1.96' }] },
          readouts: [{ label: 'degrees of freedom', value: String(p.n - 1) }, { label: '$t_{0.025,n-1}$', value: t.toFixed(3) }, { label: 'half-width with $s = 3.55$', value: (t * 3.55 / Math.sqrt(p.n)).toFixed(2) + ' MPa' }, { label: 'half-width if z were used', value: (1.96 * 3.55 / Math.sqrt(p.n)).toFixed(2) + ' MPa' }],
          lines: ['At $n = 2$ the t value is 12.7: one degree of freedom tells you almost nothing about $\\sigma$. By $n = 30$ it is 2.045; by $n = 60$, 2.001.'],
        };
      }, [
        { q: 'When does t equal z?', a: 'Only in the limit of infinite degrees of freedom. In practice the difference is about 3 percent at $n = 40$ and about 2 percent at $n = 60$, which is why the large-sample interval uses $z$.', set: { n: 60 } },
        { q: 'Why is $n = 2$ so bad?', a: 'With two values, $s$ is computed from a single deviation. It could be far from $\\sigma$ either way, and the t distribution with 1 degree of freedom has tails so heavy its variance is infinite.', set: { n: 2 } },
      ]),
      numq('A sample of 15 has $s = 0.02456$. For a 95 percent t interval, what is the half-width? Use $t_{0.025,14} = 2.145$. Give four decimals.', 2.145 * 0.02456 / Math.sqrt(15), 0.0003, '', 'Half-width is $t \\times s/\\sqrt{n}$.', [`$2.145 \\times 0.02456/\\sqrt{15} = 2.145 \\times ${(0.02456 / Math.sqrt(15)).toFixed(5)} = ${(2.145 * 0.02456 / Math.sqrt(15)).toFixed(4)}$`], { dp: 4 }),
    ]),

    unit('u4', 'Confidence interval on a variance', [
      text('The chi-square distribution', [
        'For a random sample from a normal population, the quantity $X^2 = (n-1)S^2/\\sigma^2$ has a **chi-square distribution** with $n - 1$ degrees of freedom. Equation (8-19).',
        { eg: 'Add up a few squared standard-normal values. The result is always positive and leans to the right. That is the chi-square shape, the one that sample variances follow.' },
        'Unlike the normal and t, the chi-square is not symmetric: it starts at zero and has a long right tail. Its shape depends on the degrees of freedom $k$; the mean is $k$.',
        'Because it is not symmetric, the two table values for an interval are different numbers: $\\chi^2_{\\alpha/2,n-1}$ on the right and $\\chi^2_{1-\\alpha/2,n-1}$ on the left.',
      ], { fig: { spec: { kind: 'curve', curves: [{ x: linspace(0.05, 25, 240), y: linspace(0.05, 25, 240).map(x => S.chi2Pdf(x, 2)), alt: true }, { x: linspace(0.05, 25, 240), y: linspace(0.05, 25, 240).map(x => S.chi2Pdf(x, 5)) }, { x: linspace(0.05, 25, 240), y: linspace(0.05, 25, 240).map(x => S.chi2Pdf(x, 10)) }], xlabel: 'x', ylabel: 'density', ymax: 0.5, notes: [{ x: 8, y: 0.45, text: 'dashed: k = 2 · k = 5 peaks near 3 · k = 10 peaks near 8' }] }, cap: 'Figure 8-8. Chi-square densities with 2, 5 and 10 degrees of freedom.' } }),
      eq('Confidence interval on the variance', `\\frac{(n-1)\\,${sym('s2', 's^2')}}{${sym('chiU', '\\chi^2_{\\alpha/2,\\,n-1}')}} \\;\\le\\; ${sym('sig2', '\\sigma^2')} \\;\\le\\; \\frac{(n-1)\\,s^2}{${sym('chiL', '\\chi^2_{1-\\alpha/2,\\,n-1}')}}`, [
        { k: 's2', tex: 's^2', name: 'the sample variance' },
        { k: 'chiU', tex: '\\chi^2_{\\alpha/2,n-1}', name: 'the upper chi-square point, the one with area $\\alpha/2$ to its right; a large number, so it gives the lower limit' },
        { k: 'sig2', tex: '\\sigma^2', name: 'the unknown population variance' },
        { k: 'chiL', tex: '\\chi^2_{1-\\alpha/2,n-1}', name: 'the lower chi-square point, with area $\\alpha/2$ to its left; a small number, so it gives the upper limit', note: 'Dividing by the small value gives the big limit. The interval is not symmetric about $s^2$.' },
      ], 'Read it as: **divide $(n-1)s^2$ by the two chi-square points, large one first.** Equation (8-21). Take square roots of both limits for an interval on $\\sigma$. One-sided bounds, Equation (8-22), use $\\chi^2_{\\alpha}$ or $\\chi^2_{1-\\alpha}$.'),
      worked('Example 8-5: fill-volume variance', 'Twenty bottles of detergent give a sample variance of fill volume $s^2 = 0.0153$ (fl oz)$^2$. Fill volume is normal. Find a 95 percent upper confidence bound on $\\sigma^2$ and on $\\sigma$.',
        [g('s2', 's²', 0.0153, '(fl oz)²'), g('n', 'n', 20), g('chi', 'χ² with area 0.95 to its right, 19 d.f.', chi95_19, '', n(chi95_19, 3))],
        [
          step('One-sided upper bound: divide by the lower chi-square point, $\\chi^2_{0.95,19} = 10.117$.', `\\sigma^2 \\le \\frac{({{n}} - 1)\\,{{s2}}}{{{chi}}} = \\frac{19 \\times 0.0153}{10.117} = {{ub}}`, res('ub', 'upper bound on σ²', varUB, '(fl oz)²', n(varUB, 4))),
          step('Square root for the standard deviation.', `\\sigma \\le \\sqrt{{{ub}}} = {{ubs}}`, res('ubs', 'upper bound on σ', Math.sqrt(varUB), 'fl oz', n(Math.sqrt(varUB), 2))),
        ],
        '**Meaning:** at 95 percent confidence the process standard deviation could be as large as 0.17 fl oz. That bound is what a customer worried about under- and overfilling would want to see.'),
      explore('Interrogate the variance interval', 'Change the sample size. The interval for $\\sigma^2$ around $s^2 = 0.0153$ is lopsided, and it narrows slowly.', [
        { k: 'n', label: 'sample size $n$', min: 3, max: 100, step: 1, value: 20, dp: 0 },
      ], p => {
        const k = p.n - 1; const up = S.chi2Upper(0.025, k), low = S.chi2Upper(0.975, k); const lo = k * 0.0153 / up, hi = k * 0.0153 / low; const xs = linspace(0.01, Math.max(40, k + 4 * Math.sqrt(2 * k)), 300);
        return {
          plot: { kind: 'curve', x: xs, y: xs.map(x => S.chi2Pdf(x, k)), shade: [low, up], marks: [{ x: low, label: low.toFixed(2) }, { x: up, label: up.toFixed(2) }], xlabel: 'chi-square value', ylabel: 'density', ymax: Math.max(...xs.map(x => S.chi2Pdf(x, k))) * 1.15 },
          readouts: [{ label: 'degrees of freedom', value: String(k) }, { label: 'two-sided 95% interval on $\\sigma^2$', value: `${lo.toFixed(4)} to ${hi.toFixed(4)}` }, { label: 'on $\\sigma$', value: `${Math.sqrt(lo).toFixed(3)} to ${Math.sqrt(hi).toFixed(3)}` }, { label: 'ratio upper/lower', value: (hi / lo).toFixed(2) }],
          lines: ['The shaded middle 95 percent of the chi-square sits to the right of its peak. That asymmetry is why the upper limit on $\\sigma^2$ is further from $s^2$ than the lower limit.'],
        };
      }, [
        { q: 'When does the interval become symmetric?', a: 'Only as $n$ grows large: the chi-square with many degrees of freedom is nearly normal. At $n = 100$ the ratio of the limits is about 1.8; at $n = 20$ it is about 3.7.', set: { n: 100 } },
        { q: 'What happens with $n = 3$?', a: 'Two degrees of freedom: the upper limit on $\\sigma^2$ is about 150 times the lower one. Three observations say almost nothing about a variance.', set: { n: 3 } },
      ]),
      numq('For 19 degrees of freedom, $\\chi^2_{0.025,19} = 32.852$. With $s^2 = 0.0153$ and $n = 20$, what is the lower limit of the two-sided 95 percent interval on $\\sigma^2$? Give five decimals.', 19 * 0.0153 / 32.852, 0.00003, '(fl oz)²', 'Divide $(n-1)s^2$ by the upper chi-square point.', [`$19 \\times 0.0153 / 32.852 = 0.2907/32.852 = ${(19 * 0.0153 / 32.852).toFixed(5)}$`], { dp: 5 }),
    ]),

    unit('u5', 'Confidence interval on a proportion', [
      eq('Large-sample interval on a proportion', `${sym('phat', '\\hat{p}')} - z_{\\alpha/2}\\,${sym('se', '\\sqrt{\\frac{\\hat{p}(1-\\hat{p})}{n}}')} \\;\\le\\; ${sym('p', 'p')} \\;\\le\\; \\hat{p} + z_{\\alpha/2}\\,\\sqrt{\\frac{\\hat{p}(1-\\hat{p})}{n}}`, [
        { k: 'phat', tex: '\\hat{p}', name: 'the sample proportion, $x/n$: the number in the class of interest over the sample size' },
        { k: 'se', tex: '\\sqrt{\\hat{p}(1-\\hat{p})/n}', name: 'the standard error of $\\hat{p}$: the binomial standard deviation divided by $n$, with $\\hat{p}$ standing in for $p$', note: 'Valid when $n\\hat{p} \\ge 5$ and $n(1 - \\hat{p}) \\ge 5$, so the normal approximation to the binomial holds.' },
        { k: 'p', tex: 'p', name: 'the unknown population proportion' },
      ], 'Read it as: **estimate plus or minus $z$ standard errors, once more.** Equation (8-25). The sample size for a required error $E$ is $n = (z_{\\alpha/2}/E)^2\\,p(1-p)$, Equation (8-26); with no prior idea of $p$, use $p(1-p) = 0.25$, its largest possible value, Equation (8-27).'),
      worked('Example 8-6: rough crankshaft bearings', 'In a random sample of 85 bearings, 10 have a surface finish rougher than specification. Find a 95 percent interval for the proportion of rough bearings in the population.',
        [g('x', 'rough bearings', 10), g('n', 'n', 85), g('z', 'z for 95%', 1.96)],
        [
          step('The sample proportion.', `\\hat{p} = \\frac{{{x}}}{{{n}}} = {{phat}}`, res('phat', 'sample proportion', phat, '', n(phat, 2))),
          step('Check: $n\\hat{p} = 10$ and $n(1-\\hat{p}) = 75$, both at least 5. Standard error and half-width.', `{{z}}\\sqrt{\\frac{{{phat}}\\,(1 - {{phat}})}{{{n}}}} = {{h}}`, res('h', 'half-width', pHalf, '', n(pHalf, 3))),
          step('The interval.', `{{phat}} - {{h}} \\le p \\le {{phat}} + {{h}} \\;\\Rightarrow\\; {{lo}} \\le p \\le {{hi}}`, [res('lo', 'lower', phat - pHalf, '', n(phat - pHalf, 2)), res('hi', 'upper', phat + pHalf, '', n(phat + pHalf, 2))]),
        ],
        '**Meaning:** between 5 and 19 percent of bearings are rough. A proportion near 0.12 estimated from 85 items is not known closely; the next example asks how many items it would take.'),
      worked('Example 8-7: how many bearings?', 'How large a sample makes the error in $\\hat{p}$ less than 0.05 with 95 percent confidence? First using $\\hat{p} = 0.12$ as a prior estimate, then with no prior information.',
        [g('E', 'required error', 0.05), g('z', 'z for 95%', 1.96), g('phat', 'prior estimate of p', 0.12)],
        [
          step('With the prior estimate.', `n = \\left(\\frac{{{z}}}{{{E}}}\\right)^2 {{phat}}\\,(1 - {{phat}}) = {{n1raw}}`, res('n1raw', 'n before rounding', nP1, '', n(nP1, 2))),
          step('Round up to a whole number.', `n = {{n1}}`, res('n1', 'n with prior estimate', Math.ceil(nP1))),
          step('With no information, use $p(1-p) = 0.25$, the worst case, and round up again.', `n = \\left(\\frac{{{z}}}{{{E}}}\\right)^2 (0.25) = {{n2raw}} \\;\\Rightarrow\\; {{n2}}`, [res('n2raw', 'before rounding', nP2, '', n(nP2, 2)), res('n2', 'n worst case', Math.ceil(nP2))]),
        ],
        '**Meaning:** about 163 bearings if we trust the preliminary 12 percent; about 385 to be safe whatever $p$ is. Knowing roughly where $p$ lies can save more than half the sampling.'),
      explore('Interrogate the proportion interval', 'Change the sample proportion and the sample size. Watch the half-width.', [
        { k: 'phat', label: 'sample proportion $\\hat{p}$', min: 0.01, max: 0.99, step: 0.01, value: 0.12 },
        { k: 'n', label: 'sample size $n$', min: 10, max: 1000, step: 10, value: 85, dp: 0 },
      ], p => {
        const ps = linspace(0.005, 0.995, 200); const h = q => 1.96 * Math.sqrt(q * (1 - q) / p.n); const half = h(p.phat);
        return {
          plot: { kind: 'curve', x: ps, y: ps.map(h), points: [{ x: p.phat, y: half, label: half.toFixed(3) }], xlabel: 'sample proportion p̂', ylabel: 'half-width of the 95% interval', ymax: Math.max(0.35, h(0.5) * 1.15) },
          readouts: [{ label: 'standard error', value: Math.sqrt(p.phat * (1 - p.phat) / p.n).toFixed(4) }, { label: 'half-width', value: half.toFixed(4) }, { label: 'interval', value: `${Math.max(0, p.phat - half).toFixed(3)} to ${Math.min(1, p.phat + half).toFixed(3)}` }, { label: 'conditions $n\\hat{p}$, $n(1-\\hat{p}) \\ge 5$', value: (p.n * p.phat >= 5 && p.n * (1 - p.phat) >= 5) ? 'met' : 'not met' }],
          lines: ['The half-width is largest at $\\hat{p} = 0.5$ and shrinks toward 0 and 1. That is why 0.25 is the worst case in the sample-size formula.'],
        };
      }, [
        { q: 'When is the half-width zero?', a: 'At $\\hat{p} = 0$ or $1$, where $\\hat{p}(1-\\hat{p}) = 0$. But there the normal approximation has already failed: with no successes observed you cannot claim $p$ is exactly zero.', set: { phat: 0.01 } },
        { q: 'Where is the interval widest?', a: 'At $\\hat{p} = 0.5$, the most uncertain proportion. A fair-coin question needs the largest sample.', set: { phat: 0.5 } },
      ]),
      numq('A sample of 200 devices has 4 defective. What is $\\hat{p}$? And does the interval formula apply? Enter $n\\hat{p}$.', 4, 0.01, '', '$n\\hat{p}$ is simply the count of defectives.', ['$\\hat{p} = 4/200 = 0.02$', '$n\\hat{p} = 4 < 5$: the large-sample interval is on shaky ground here; a larger sample or an exact binomial method is better.'], { dp: 0 }),
    ]),
  ],

  problems: [
    problem('Interval on a mean with σ known', 'In the style of Example 8-1', 'A propellant burning rate has $\\sigma = 2$ cm/s. A sample of 25 gives $\\bar{x} = 51.3$ cm/s. Find the 95 and 99 percent intervals for the mean.', [
      part('95 percent', [`half-width $1.96 \\times 2/\\sqrt{25} = ${(1.96 * 2 / 5).toFixed(3)}$`], `${(51.3 - 1.96 * 0.4).toFixed(2)} to ${(51.3 + 1.96 * 0.4).toFixed(2)} cm/s`),
      part('99 percent', [`$z_{0.005} = ${S.zUpper(0.005).toFixed(3)}$; half-width ${(S.zUpper(0.005) * 0.4).toFixed(3)}`], `${(51.3 - S.zUpper(0.005) * 0.4).toFixed(2)} to ${(51.3 + S.zUpper(0.005) * 0.4).toFixed(2)} cm/s`),
      part('Does either interval contain 50?', ['Both intervals lie entirely above 50.'], 'No; this is the connection to Topic 8, where 50 is rejected'),
    ]),
    problem('Choosing n', 'In the style of Example 8-2', 'With $\\sigma = 2$ cm/s, how many observations make the 95 percent interval at most 1.0 cm/s long? At most 0.5 cm/s long?', [
      part('Length 1.0, so E = 0.5', [`$n = (1.96 \\times 2/0.5)^2 = ${Math.pow(1.96 * 4, 2).toFixed(2)}$`], '62'),
      part('Length 0.5, so E = 0.25', [`$n = (1.96 \\times 2/0.25)^2 = ${Math.pow(1.96 * 8, 2).toFixed(2)}$`], '246: halving the length quadruples the sample'),
    ]),
    problem('A t interval from raw data', 'Golf-club data of Topic 8, Example 9-6', 'Fifteen coefficients of restitution have $\\bar{x} = 0.83725$ and $s = 0.02456$. Find a 95 percent interval for the mean.', [
      part('Solution', [`$t_{0.025,14} = ${S.tUpper(0.025, 14).toFixed(3)}$`, `half-width $${S.tUpper(0.025, 14).toFixed(3)} \\times 0.02456/\\sqrt{15} = ${(S.tUpper(0.025, 14) * 0.02456 / Math.sqrt(15)).toFixed(4)}$`], `${(0.83725 - S.tUpper(0.025, 14) * 0.02456 / Math.sqrt(15)).toFixed(4)} to ${(0.83725 + S.tUpper(0.025, 14) * 0.02456 / Math.sqrt(15)).toFixed(4)}`),
      part('Does it contain 0.82?', ['The lower limit is above 0.82.'], 'No'),
    ]),
    problem('Two-sided interval on a variance', 'Example 8-5 extended', 'Twenty bottles, $s^2 = 0.0153$ (fl oz)$^2$. Find the two-sided 95 percent interval on $\\sigma^2$ and on $\\sigma$.', [
      part('Table values, 19 d.f.', [`$\\chi^2_{0.025,19} = ${chi025_19.toFixed(3)}$, $\\chi^2_{0.975,19} = ${chi975_19.toFixed(3)}$`], `${chi025_19.toFixed(3)} and ${chi975_19.toFixed(3)}`),
      part('Interval on σ²', [`$19(0.0153)/${chi025_19.toFixed(3)} \\le \\sigma^2 \\le 19(0.0153)/${chi975_19.toFixed(3)}$`], `${(19 * 0.0153 / chi025_19).toFixed(5)} to ${(19 * 0.0153 / chi975_19).toFixed(5)} (fl oz)²`),
      part('Interval on σ', ['Square roots of both limits'], `${Math.sqrt(19 * 0.0153 / chi025_19).toFixed(4)} to ${Math.sqrt(19 * 0.0153 / chi975_19).toFixed(4)} fl oz`),
    ]),
    problem('Interval on a proportion', 'In the style of Example 8-6', 'Of 500 tested units, 10 fail. Find a 95 percent interval for the failure proportion and the sample size for an error of 0.01.', [
      part('Interval', [`$\\hat{p} = 0.02$; half-width $1.96\\sqrt{0.02(0.98)/500} = ${(1.96 * Math.sqrt(0.02 * 0.98 / 500)).toFixed(4)}$`], `${(0.02 - 1.96 * Math.sqrt(0.02 * 0.98 / 500)).toFixed(4)} to ${(0.02 + 1.96 * Math.sqrt(0.02 * 0.98 / 500)).toFixed(4)}`),
      part('Sample size for E = 0.01 using p̂ = 0.02', [`$n = (1.96/0.01)^2 (0.02)(0.98) = ${(Math.pow(196, 2) * 0.02 * 0.98).toFixed(1)}$`], '753'),
      part('Worst case', [`$n = (1.96/0.01)^2 (0.25) = ${(Math.pow(196, 2) * 0.25).toFixed(0)}$`], '9604'),
    ]),
  ],
};
