import { S, sym, n, g, res, step, text, eq, worked, explore, mc, numq, ok, no, unit, problem, part, linspace, sci } from './kit.js';

// --- numbers, all computed ---
const drillTail = Math.exp(-2); // Example 4-2: P(X > 12.6) = e^{-20(0.1)}
const Phi = S.normalCdf;
const z15 = Phi(1.5), pGt13 = 1 - Phi(1.5), p9to11 = Phi(0.5) - Phi(-0.5);
const x98 = 10 + 2 * S.normalInv(0.98);
const zBits = (150 - 160) / Math.sqrt(160 * (1 - 1e-5)), pBits = 1 - Phi(zBits);
const zAsb = (950 - 1000) / Math.sqrt(1000), pAsb = Phi(zAsb);
const perimVar = 4 * 0.01 + 4 * 0.04 + 2 * 2 * 2 * (-0.005); // Example 5-36
const perimVarInd = 4 * 0.01 + 4 * 0.04; // Example 5-37, independent: 0.20
const zPer = 0.5 / Math.sqrt(perimVarInd), pPer = 1 - Phi(zPer);
const normPdf = (x, mu, s) => Math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));

export default {
  id: 't3', number: 3, title: 'Continuous probability distributions', subtitle: 'Density, area, the normal curve, and standardising', color: '#009E73',
  story: 'Your measurements no longer come in whole numbers. Currents, diameters and strengths spread along a scale, and the normal curve becomes your main tool.',
  intro: [
    'A continuous random variable is a measurement: current, length, pressure, time. It can take any value in an interval, so the probability of any single exact value is zero. Probability lives in areas under a curve.',
    'This topic follows Chapter 4 of Montgomery and Runger, with the linear-combination results of Section 5-7. The normal distribution is the centre of it: most of what follows in the course is built on standardising to $Z$ and reading one table.'
  ],
  units: [
    unit('u1', 'Density and area', [
      text('Why continuous', [
        'Measure the current in a copper wire several times. The results differ slightly each time: ambient temperature, impurities, drift in the source.',
        'Measure a machined length with a precise gauge. Vibration, temperature, tool wear and the operator all move the result.',
        'Such a measurement can land anywhere in an interval. We model it with a **continuous random variable**.',
        { eg: 'The exact amount of milk in a one-litre carton: 998.3 mL, 1001.7 mL, any value at all, never a fixed list of possibilities.' },
      ]),
      text('Load spread along a beam', [
        'For a discrete variable the probability sat on separate points, like point loads on a beam.',
        'For a continuous variable the probability is spread along the beam like a distributed load. At any single point the load is zero; over a stretch of beam it is the area under the loading curve.',
        'That loading curve is the **probability density function**, $f(x)$.',
        { eg: 'Rain over a field: the density says how heavy the rain is at each spot, and the water collected over a patch is the area. Only the area is a probability.' },
      ]),
      eq('Definition of a probability density function', `${sym('P', 'P(a \\le X \\le b)')} = ${sym('int', '\\int_a^b')} ${sym('f', 'f(x)')}\\,dx, \\qquad f(x) \\ge 0, \\qquad ${sym('one', '\\int_{-\\infty}^{\\infty} f(x)\\,dx = 1')}`, [
        { k: 'P', tex: 'P(a \\le X \\le b)', name: 'the probability that $X$ falls between $a$ and $b$' },
        { k: 'int', tex: '\\int_a^b', name: 'the area from $a$ to $b$; an integral is an area', note: 'For a discrete variable this was a sum. Area replaces sum.' },
        { k: 'f', tex: 'f(x)', name: 'the density: the height of the curve at $x$', note: 'It is not a probability. It can be larger than 1. Only areas are probabilities.' },
        { k: 'one', tex: '\\int f = 1', name: 'the total area under the curve is 1' },
      ], 'Read it as: **probability is area under the density between two limits**. Equation (4-1). A consequence: $P(X = a) = 0$, so $P(a \\le X \\le b) = P(a < X < b)$. Endpoints never matter for a continuous variable.'),
      worked('Example 4-2: drilled holes', 'A drilled hole has target diameter 12.5 mm. Disturbances make holes larger, never smaller. Historical data give the density $f(x) = 20\\,e^{-20(x - 12.5)}$ for $x \\ge 12.5$. Holes larger than 12.60 mm are scrapped. What proportion is scrapped?',
        [g('lim', 'scrap limit', 12.6, 'mm'), g('t', 'target', 12.5, 'mm'), g('k', 'rate constant', 20)],
        [
          step('The event is $X > 12.60$. Its probability is the area to the right of 12.60.', `P(X > {{lim}}) = \\int_{{{lim}}}^{\\infty} {{k}}\\,e^{-{{k}}(x - {{t}})}\\,dx`),
          step('The antiderivative of $20e^{-20(x-12.5)}$ is $-e^{-20(x-12.5)}$. At infinity it is 0; at 12.6 it is $-e^{-2}$.', `P(X > {{lim}}) = \\Big[-e^{-{{k}}(x - {{t}})}\\Big]_{{{lim}}}^{\\infty} = 0 - (-e^{-2}) = e^{-2} = {{ans}}`, res('ans', 'scrapped proportion', drillTail, '', n(drillTail, 3))),
          step('The complement gives the holes within tolerance.', `P({{t}} < X < {{lim}}) = 1 - {{ans}} = {{good}}`, res('good', 'within tolerance', 1 - drillTail, '', n(1 - drillTail, 3))),
        ],
        '**Meaning:** about 13.5 percent of holes are scrapped and 86.5 percent pass. The density starts at its highest value, 20, right at the target and decays: most holes are only slightly oversize.'),
      explore('Interrogate the drilled-hole density', 'Move the scrap limit. The shaded area is the scrapped proportion.', [
        { k: 'lim', label: 'scrap limit', min: 12.5, max: 12.8, step: 0.005, value: 12.6, dp: 3, unit: 'mm' },
      ], p => {
        const xs = linspace(12.5, 12.8, 240); const ys = xs.map(x => 20 * Math.exp(-20 * (x - 12.5)));
        const tail = Math.exp(-20 * (p.lim - 12.5));
        return {
          plot: { kind: 'curve', x: xs, y: ys, shade: [p.lim, 12.8], xlabel: 'hole diameter x (mm)', ylabel: 'f(x)', marks: [{ x: p.lim, label: 'limit' }], ymax: 22 },
          readouts: [{ label: 'density at the target, $f(12.5)$', value: '20' }, { label: `scrapped, $P(X > ${p.lim.toFixed(3)})$`, value: tail.toFixed(4) }, { label: 'within tolerance', value: (1 - tail).toFixed(4) }],
          lines: ['The height of the curve is 20 at the target. Twenty is not a probability: the area under the whole curve is still 1.'],
        };
      }, [
        { q: 'When is the scrapped proportion 1?', a: 'When the limit sits at the target, 12.5 mm: every hole is at or above the target, so every hole is scrapped. $e^{0} = 1$.', set: { lim: 12.5 } },
        { q: 'When is it zero?', a: 'Never, for any finite limit: $e^{-20(x - 12.5)}$ shrinks but never reaches zero. At 12.8 mm it is $e^{-6} \\approx 0.0025$.', set: { lim: 12.8 } },
        { q: 'What does the constant 20 do?', a: 'It sets how fast the density decays. A larger constant means a tighter process. The 20 in front keeps the total area equal to 1.' },
      ]),
      mc('For a continuous random variable, which statement is true?', [
        ok('$P(X = 12.55)$ is exactly zero.', 'A single point has no width, so no area. Only intervals carry probability.'),
        no('$f(x)$ is the probability that $X$ equals $x$.', 'That was true for a pmf. A density is a height; probability is the area under it.'),
        no('$f(x)$ can never exceed 1.', 'The drilled-hole density reaches 20. A density can be any non-negative height as long as the total area is 1.'),
      ], 'Three facts to keep: density is height, probability is area, and single points have zero probability.'),
    ]),

    unit('u2', 'Cumulative distribution, mean and variance', [
      eq('The cumulative distribution function', `${sym('F', 'F(x)')} = ${sym('P', 'P(X \\le x)')} = ${sym('int', '\\int_{-\\infty}^{x}')} ${sym('f', 'f(u)')}\\,du`, [
        { k: 'F', tex: 'F(x)', name: 'the cdf: the probability of landing at or below $x$' },
        { k: 'P', tex: 'P(X \\le x)', name: 'the same thing in words' },
        { k: 'int', tex: '\\int_{-\\infty}^{x}', name: 'all the area to the left of $x$', note: 'Where the discrete cdf added pmf values, the continuous cdf accumulates area.' },
        { k: 'f', tex: 'f(u)', name: 'the density, written with a dummy variable $u$ because $x$ is now the upper limit' },
      ], 'Read it as: **the cdf at $x$ is the area under the density to the left of $x$**. Equation (4-3). It rises smoothly from 0 to 1, and its slope is the density: $f(x) = dF/dx$.'),
      worked('Example 4-4: the cdf of the drilled holes', 'Find $F(x)$ for the drilled-hole density $f(x) = 20\\,e^{-20(x-12.5)}$, $x \\ge 12.5$.',
        [g('t', 'start of the density', 12.5, 'mm'), g('k', 'rate constant', 20)],
        [
          step('Below 12.5 there is no density, so no area.', `F(x) = 0 \\quad \\text{for } x < {{t}}`),
          step('At or above 12.5, accumulate area from 12.5 to $x$.', `F(x) = \\int_{{{t}}}^{x} {{k}}\\,e^{-{{k}}(u - {{t}})}\\,du = \\Big[-e^{-{{k}}(u-{{t}})}\\Big]_{{{t}}}^{x} = 1 - e^{-{{k}}(x - {{t}})}`),
          step('Check against Example 4-2 at the scrap limit.', `F(12.6) = 1 - e^{-2} = {{F}}`, res('F', 'F(12.6)', 1 - drillTail, '', n(1 - drillTail, 3))),
        ],
        '**Meaning:** $F(12.6) = 0.865$ is the proportion within tolerance, the same number as before, now read off the cdf directly. The cdf answers every "less than" question without an integral.'),
      eq('Mean and variance of a continuous random variable', `${sym('mu', '\\mu')} = E(X) = \\int_{-\\infty}^{\\infty} ${sym('xf', 'x\\, f(x)')}\\,dx, \\qquad ${sym('s2', '\\sigma^2')} = \\int_{-\\infty}^{\\infty} ${sym('dev', '(x - \\mu)^2')} f(x)\\,dx = ${sym('short', '\\int x^2 f(x)\\,dx - \\mu^2')}`, [
        { k: 'mu', tex: '\\mu', name: 'the mean, the balance point of the area' },
        { k: 'xf', tex: 'x\\,f(x)', name: 'each value weighted by its density, integrated instead of summed' },
        { k: 's2', tex: '\\sigma^2', name: 'the variance; its square root $\\sigma$ is the standard deviation' },
        { k: 'dev', tex: '(x - \\mu)^2', name: 'squared distance from the mean, weighted by the density' },
        { k: 'short', tex: '\\int x^2 f - \\mu^2', name: 'the shortcut: mean of the square minus square of the mean' },
      ], 'Read it as: **the same definitions as the discrete case, with integrals in place of sums**. Equation (4-4). The expected value of any function $h$ is $E[h(X)] = \\int h(x) f(x)\\,dx$, Equation (4-5).'),
      worked('Example 4-6: mean and variance of a uniform current', 'The current in a copper wire is uniform on 0 to 20 mA: $f(x) = 0.05$ for $0 \\le x \\le 20$. Find the mean and variance by integration.',
        [g('a', 'lower limit', 0, 'mA'), g('b', 'upper limit', 20, 'mA'), g('f', 'constant density', 0.05)],
        [
          step('Mean: integrate $x$ times the density.', `E(X) = \\int_{{{a}}}^{{{b}}} x\\,({{f}})\\,dx = \\Big[{{f}}\\,\\tfrac{x^2}{2}\\Big]_{{{a}}}^{{{b}}} = {{mu}}`, res('mu', 'mean', 10, 'mA')),
          step('Variance: integrate the squared deviation from 10 times the density.', `V(X) = \\int_{{{a}}}^{{{b}}} (x - {{mu}})^2\\,({{f}})\\,dx = \\Big[{{f}}\\,\\tfrac{(x-10)^3}{3}\\Big]_{{{a}}}^{{{b}}} = {{var}}`, res('var', 'variance', 400 / 12, 'mA²', n(400 / 12, 2))),
          step('Standard deviation.', `\\sigma = \\sqrt{{{var}}} = {{sd}}`, res('sd', 'standard deviation', Math.sqrt(400 / 12), 'mA', n(Math.sqrt(400 / 12), 2))),
        ],
        '**Meaning:** the mean is the midpoint, as the symmetry says it must be. The spread of a flat distribution 20 wide is about 5.8 mA. Example 4-8 does the same for the drilled holes by parts: $E(X) = 12.55$ mm and $V(X) = 0.0025$ mm$^2$.'),
      numq('The drilled-hole density gives $E(X) = 12.55$ mm. The target is 12.5 mm. By how much, in millimetres, does the average hole exceed the target?', 0.05, 0.001, 'mm', 'Mean minus target.', ['$12.55 - 12.5 = 0.05$ mm', 'It is $1/20$: the mean of an exponential decay with rate 20 sits $1/20$ above its start.'], { dp: 2 }),
    ]),

    unit('u3', 'The continuous uniform distribution', [
      eq('The uniform density, mean and variance', `${sym('f', 'f(x)')} = \\frac{1}{${sym('ba', 'b - a')}}, \\quad a \\le x \\le b, \\qquad ${sym('mu', '\\mu')} = \\frac{a + b}{2}, \\qquad ${sym('s2', '\\sigma^2')} = \\frac{(b - a)^2}{12}`, [
        { k: 'f', tex: 'f(x)', name: 'a flat density: every value in the range is equally likely' },
        { k: 'ba', tex: 'b - a', name: 'the width of the range; the height is one over the width so the rectangle has area 1' },
        { k: 'mu', tex: '\\mu', name: 'the mean: the midpoint' },
        { k: 's2', tex: '\\sigma^2', name: 'the variance: the width squared over 12', note: 'Compare the discrete uniform: $((b-a+1)^2 - 1)/12$. Same shape of formula.' },
      ], 'Read it as: **a rectangle of height one over the width**. Equations (4-6) and (4-7). Probability of an interval is just its length times the height. The cdf is a straight ramp: $F(x) = (x - a)/(b - a)$ between $a$ and $b$.'),
      worked('Example 4-9: current between 5 and 10 mA', 'Current is uniform on 0 to 20 mA. What is the probability that a measurement is between 5 and 10 mA? Give the mean, variance and standard deviation.',
        [g('a', 'lower limit', 0, 'mA'), g('b', 'upper limit', 20, 'mA'), g('lo', 'interval start', 5, 'mA'), g('hi', 'interval end', 10, 'mA')],
        [
          step('The density height is one over the width.', `f(x) = \\frac{1}{{{b}} - {{a}}} = {{h}}`, res('h', 'density height', 0.05)),
          step('Probability of an interval is its length times the height: a rectangle.', `P({{lo}} < X < {{hi}}) = ({{hi}} - {{lo}})\\,({{h}}) = {{p}}`, res('p', 'P(5 < X < 10)', 0.25)),
          step('Mean, the midpoint.', `E(X) = \\frac{{{a}} + {{b}}}{2} = {{mu}}`, res('mu', 'mean', 10, 'mA')),
          step('Variance and standard deviation.', `V(X) = \\frac{({{b}} - {{a}})^2}{12} = {{var}}, \\qquad \\sigma = {{sd}}`, [res('var', 'variance', 400 / 12, 'mA²', n(400 / 12, 2)), res('sd', 'standard deviation', Math.sqrt(400 / 12), 'mA', n(Math.sqrt(400 / 12), 2))]),
        ],
        '**Meaning:** a quarter of the range carries a quarter of the probability. The formulas give the same 10 mA and 33.33 mA$^2$ that the integrals gave in Example 4-6.'),
      numq('A packaged herbicide has net weight uniform between 49.75 and 50.25 pounds. What is the probability that a package weighs less than 50.1 pounds?', (50.1 - 49.75) / 0.5, 0.005, '', 'Length of the interval from 49.75 to 50.1, divided by the full width 0.5.', ['$f(x) = 1/(50.25 - 49.75) = 2$', '$P(X < 50.1) = (50.1 - 49.75)(2) = 0.35 \\times 2 = 0.7$'], { dp: 2 }),
    ]),

    unit('u4', 'The normal distribution', [
      text('The bell curve', [
        'The **normal distribution** is the most used model in engineering statistics. Sums and averages of many small effects tend to it, which is why measurements so often follow it.',
        { eg: 'Heights of adult men: most are near 175 cm, with fewer and fewer as you move far above or below, in a symmetric bell.' },
        'It has two parameters: the mean $\\mu$ sets the centre, and the variance $\\sigma^2$ sets the spread. We write $X \\sim N(\\mu, \\sigma^2)$.',
      ], { fig: { spec: { kind: 'curve', curves: [{ x: linspace(0, 20, 240), y: linspace(0, 20, 240).map(x => normPdf(x, 5, 1)) }, { x: linspace(0, 20, 240), y: linspace(0, 20, 240).map(x => normPdf(x, 5, 2)), alt: true }, { x: linspace(0, 20, 240), y: linspace(0, 20, 240).map(x => normPdf(x, 15, 1)) }], xlabel: 'x', ylabel: 'f(x)', ymax: 0.45, notes: [{ x: 5, y: 0.42, text: 'μ = 5, σ² = 1', anchor: 'middle' }, { x: 9.2, y: 0.17, text: 'μ = 5, σ² = 4 (dashed)' }, { x: 15, y: 0.42, text: 'μ = 15, σ² = 1', anchor: 'middle' }] }, cap: 'Figure 4-10. Normal densities for selected values of the parameters. The mean moves the curve; the variance widens it.' } }),
      eq('The normal density', `${sym('f', 'f(x)')} = \\frac{1}{\\sqrt{2\\pi}\\,${sym('sig', '\\sigma')}}\\; ${sym('exp', 'e^{-\\frac{(x - \\mu)^2}{2\\sigma^2}}')}, \\qquad -\\infty < x < \\infty`, [
        { k: 'f', tex: 'f(x)', name: 'the height of the bell at $x$' },
        { k: 'sig', tex: '\\sigma', name: 'sigma, the standard deviation; dividing by it keeps the total area at 1 whatever the spread', note: '$\\sqrt{2\\pi} \\approx 2.507$ is the same job: a normalising constant.' },
        { k: 'exp', tex: 'e^{-(x-\\mu)^2/2\\sigma^2}', name: 'the bell shape itself: 1 at the mean, smaller the further $x$ is from $\\mu$, measured in units of $\\sigma$', note: 'Two standard deviations out, this factor is $e^{-2} \\approx 0.135$.' },
      ], 'Read it as: **a bell centred at $\\mu$, with width set by $\\sigma$, scaled so the area is 1**. Equation (4-8). You will never integrate it by hand. Everything is done through one table of the standard normal.', {
        after: ['Three numbers worth memorising: within one $\\sigma$ of the mean lies 68.27 percent of the probability, within two $\\sigma$ 95.45 percent, within three $\\sigma$ 99.73 percent.'],
      }),
      eq('Standardising: any normal becomes the standard normal', `${sym('Z', 'Z')} = \\frac{${sym('X', 'X')} - ${sym('mu', '\\mu')}}{${sym('sig', '\\sigma')}}, \\qquad ${sym('Phi', '\\Phi(z)')} = P(Z \\le z)`, [
        { k: 'Z', tex: 'Z', name: 'the standard normal variable: mean 0, variance 1', note: 'One table, Appendix Table II, serves every normal distribution.' },
        { k: 'X', tex: 'X', name: 'the original normal variable' },
        { k: 'mu', tex: '\\mu', name: 'subtract the mean: now the centre is at 0' },
        { k: 'sig', tex: '\\sigma', name: 'divide by the standard deviation: now one unit is one standard deviation' },
        { k: 'Phi', tex: '\\Phi(z)', name: 'capital phi, the cdf of $Z$: the table value, the area to the left of $z$' },
      ], 'Read it as: **how many standard deviations is $x$ above the mean?** That number is $z$. Equation (4-10). Then $P(X \\le x) = \\Phi(z)$, Equation (4-11).'),
      text('Example 4-11: reading the table', [
        'Table II lists $\\Phi(z) = P(Z \\le z)$. Read down the $z$ column to the row 1.5, then across to the column 0.00: $\\Phi(1.50) = 0.93319$.',
        'The column heading is the second decimal. For $z = 1.53$, same row, column 0.03: $\\Phi(1.53) = 0.93699$.',
        'The table gives area to the **left**. For "greater than", subtract from 1. For "between", subtract two table values.',
      ], { fig: { spec: { kind: 'curve', x: linspace(-3.5, 3.5, 240), y: linspace(-3.5, 3.5, 240).map(z => normPdf(z, 0, 1)), shade: [-3.5, 1.5], xlabel: 'z', ylabel: 'density', marks: [{ x: 1.5, label: 'z = 1.5' }], ymax: 0.45, notes: [{ x: -0.6, y: 0.15, text: 'Φ(1.5) = 0.93319', anchor: 'middle' }] }, cap: 'Figure 4-13. The shaded area is Φ(1.5), the table entry for z = 1.5.' } }),
      worked('Example 4-13: current above 13 mA', 'Current measurements follow a normal distribution with mean 10 mA and variance 4 mA². What is the probability that a measurement exceeds 13 mA?',
        [g('x', 'threshold', 13, 'mA'), g('mu', 'mean', 10, 'mA'), g('sig', 'standard deviation', 2, 'mA')],
        [
          step('Standardise the threshold: how many standard deviations above the mean is 13?', `z = \\frac{{{x}} - {{mu}}}{{{sig}}} = {{z}}`, res('z', 'z-value', 1.5, '', '1.5')),
          step('Look up the table: area to the left of 1.5.', `P(Z \\le {{z}}) = \\Phi({{z}}) = {{phi}}`, res('phi', 'Φ(1.5)', z15, '', n(z15, 5))),
          step('"Greater than" is the complement.', `P(X > {{x}}) = P(Z > {{z}}) = 1 - {{phi}} = {{ans}}`, res('ans', 'P(X > 13)', pGt13, '', n(pGt13, 5))),
        ],
        '**Meaning:** 13 mA is 1.5 standard deviations above the mean. About 6.7 percent of measurements land beyond it. The variance was 4, so the standard deviation is 2: always take the square root before standardising.'),
      worked('Example 4-14: between 9 and 11 mA, and the 98th percentile', 'Same distribution, $N(10, 4)$. What is $P(9 < X < 11)$? And what value is exceeded by only 2 percent of measurements?',
        [g('mu', 'mean', 10, 'mA'), g('sig', 'standard deviation', 2, 'mA'), g('lo', 'lower limit', 9, 'mA'), g('hi', 'upper limit', 11, 'mA'), g('p', 'required probability', 0.98)],
        [
          step('Standardise both limits.', `z_1 = \\frac{{{lo}} - {{mu}}}{{{sig}}} = {{z1}}, \\qquad z_2 = \\frac{{{hi}} - {{mu}}}{{{sig}}} = {{z2}}`, [res('z1', 'lower z', -0.5, '', '-0.5'), res('z2', 'upper z', 0.5, '', '0.5')]),
          step('Between two values: subtract two table entries.', `P({{lo}} < X < {{hi}}) = \\Phi({{z2}}) - \\Phi({{z1}}) = ${n(Phi(0.5), 5)} - ${n(Phi(-0.5), 5)} = {{pb}}`, res('pb', 'P(9 < X < 11)', p9to11, '', n(p9to11, 5))),
          step('Now the reverse question. We need $z$ with $\\Phi(z) = 0.98$. The nearest table entry is $\\Phi(2.05) = 0.97982$.', `P(Z < z) = {{p}} \\;\\Rightarrow\\; z = {{zq}}`, res('zq', 'z for 0.98', 2.05, '', '2.05')),
          step('Un-standardise: back from $z$ to $x$.', `x = {{mu}} + {{zq}}\\,({{sig}}) = {{xq}}`, res('xq', '98th percentile', 14.1, 'mA', '14.1')),
        ],
        '**Meaning:** only 38 percent of measurements fall within half a standard deviation of the mean. And 98 percent of measurements are below 14.1 mA. The table is used forwards for probabilities and backwards for percentiles.'),
      explore('Interrogate the normal curve', 'Move the mean, the standard deviation and the threshold. The shaded area is $P(X > \\text{threshold})$.', [
        { k: 'mu', label: 'mean $\\mu$', min: 5, max: 15, step: 0.1, value: 10, dp: 1 },
        { k: 'sig', label: 'standard deviation $\\sigma$', min: 0.5, max: 4, step: 0.1, value: 2, dp: 1 },
        { k: 'x', label: 'threshold $x$', min: 0, max: 20, step: 0.1, value: 13, dp: 1 },
      ], p => {
        const xs = linspace(0, 20, 300); const ys = xs.map(x => normPdf(x, p.mu, p.sig)); const z = (p.x - p.mu) / p.sig;
        return {
          plot: { kind: 'curve', x: xs, y: ys, shade: [p.x, 20], xlabel: 'x (mA)', ylabel: 'density', marks: [{ x: p.x, label: 'x = ' + p.x.toFixed(1) }, { x: p.mu, label: '' }], ymax: 0.85 },
          readouts: [{ label: '$z = (x - \\mu)/\\sigma$', value: z.toFixed(2) }, { label: '$\\Phi(z)$, area to the left', value: Phi(z).toFixed(5) }, { label: '$P(X > x) = 1 - \\Phi(z)$', value: (1 - Phi(z)).toFixed(5) }],
          lines: ['The same $z$ always gives the same area. Moving $\\mu$ or $\\sigma$ only matters through $z$.'],
        };
      }, [
        { q: 'When is $P(X > x)$ exactly one half?', a: 'When the threshold sits on the mean: $z = 0$ and $\\Phi(0) = 0.5$. The bell is symmetric.', set: { x: 10 } },
        { q: 'What does a larger $\\sigma$ do to a tail probability?', a: 'For a threshold above the mean, a wider curve puts more area beyond it. The same 13 mA threshold goes from 6.7 percent at $\\sigma = 2$ to about 23 percent at $\\sigma = 4$.', set: { sig: 4, x: 13 } },
        { q: 'Can the tail probability reach zero?', a: 'Not exactly: the normal density is positive everywhere. Beyond $z = 4$ it is about 0.00003, which engineers treat as zero.', set: { sig: 0.5, x: 13 } },
      ]),
      numq('Cement strength is normal with mean 6000 and standard deviation 100 kg/cm². What is the probability that a sample is weaker than 6250 kg/cm²? Give five decimals.', Phi(2.5), 0.00005, '', 'Standardise: $z = (6250 - 6000)/100 = 2.5$.', [`$P(X < 6250) = \\Phi(2.5) = ${Phi(2.5).toFixed(5)}$`], { dp: 5 }),
      mc('Mitosis time is normal with mean 60 minutes and standard deviation 5 minutes. Which $z$ corresponds to 45 minutes?', [
        ok('$z = -3$', '$(45 - 60)/5 = -15/5 = -3$. Three standard deviations below the mean; $P(X < 45) = \\Phi(-3) = 0.00135$.'),
        no('$z = -15$', 'You subtracted the mean but did not divide by the standard deviation.'),
        no('$z = 3$', 'The sign matters: 45 is below the mean, so $z$ is negative.'),
      ], 'Always: subtract the mean, then divide by the standard deviation, and keep the sign.'),
    ]),

    unit('u5', 'Normal approximations', [
      text('When counting becomes measuring', [
        'A binomial with large $n$ has a bell-shaped pmf. Example 4-18: 16 million bits with error probability $10^{-5}$. The exact binomial sum for "more than 150 errors" has 151 terms with enormous factorials.',
        'The normal distribution gives an excellent approximation when $np > 5$ and $n(1-p) > 5$: standardise with the binomial mean $np$ and variance $np(1-p)$.',
        'The Poisson can be approximated the same way when $\\lambda > 5$, with mean and variance both $\\lambda$.',
      ], { fig: { spec: { kind: 'curve', curves: [{ x: linspace(-0.5, 10.5, 240), y: linspace(-0.5, 10.5, 240).map(x => normPdf(x, 5, Math.sqrt(2.5))) }], points: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(x => ({ x, y: S.binomPmf(x, 10, 0.5), r: 6, alt: true })), xlabel: 'x', ylabel: 'probability', ymax: 0.3 }, cap: 'Figure 4-19. Binomial with n = 10 and p = 0.5 (orange dots) and the normal curve with the same mean 5 and variance 2.5.' } }),
      eq('Normal approximation to the binomial and the Poisson', `${sym('Zb', 'Z = \\frac{X - np}{\\sqrt{np(1-p)}}')} \\quad (np > 5,\\ n(1-p) > 5), \\qquad\\qquad ${sym('Zp', 'Z = \\frac{X - \\lambda}{\\sqrt{\\lambda}}')} \\quad (\\lambda > 5)`, [
        { k: 'Zb', tex: 'Z = \\frac{X - np}{\\sqrt{np(1-p)}}', name: 'binomial: subtract the mean $np$, divide by the standard deviation $\\sqrt{np(1-p)}$', note: 'The two conditions keep the pmf bell-shaped rather than piled against 0 or $n$.' },
        { k: 'Zp', tex: 'Z = \\frac{X - \\lambda}{\\sqrt{\\lambda}}', name: 'Poisson: mean and variance are both $\\lambda$, so the standard deviation is $\\sqrt{\\lambda}$' },
      ], 'Read it as: **treat the count as if it were normal with the same mean and variance**, then use the $Z$ table. Equations (4-12) and (4-13).'),
      worked('Example 4-18: more than 150 bit errors', 'Sixteen million bits are transmitted with error probability $10^{-5}$ each. Approximate the probability of more than 150 errors.',
        [g('n', 'bits', 16000000), g('p', 'error probability', 0.00001, '', '10^{-5}'), g('x', 'threshold', 150)],
        [
          step('The binomial mean and variance.', `np = {{n}} \\times {{p}} = {{mean}}, \\qquad np(1-p) = 160\\,(1 - 10^{-5}) \\approx {{var}}`, [res('mean', 'mean', 160), res('var', 'variance', 160 * (1 - 1e-5), '', '160')]),
          step('Standardise the threshold.', `z = \\frac{{{x}} - {{mean}}}{\\sqrt{{{var}}}} = {{z}}`, res('z', 'z-value', zBits, '', n(zBits, 2))),
          step('More than 150 is the area to the right of $z = -0.79$. By symmetry that equals the area to the left of $+0.79$.', `P(X > {{x}}) \\approx P(Z > {{z}}) = P(Z < 0.79) = {{ans}}`, res('ans', 'P(X > 150)', pBits, '', n(pBits, 3))),
        ],
        '**Meaning:** with 160 errors expected, more than 150 happens about 78.5 percent of the time. The exact binomial sum would have agreed to three decimals; the conditions $np = 160 > 5$ and $n(1-p) \\approx n > 5$ hold easily.'),
      worked('Example 4-20: asbestos particles', 'Asbestos particles per square metre of dust are Poisson with mean 1000. What is the probability of at most 950 particles?',
        [g('lam', 'mean count', 1000), g('x', 'threshold', 950)],
        [
          step('Mean and standard deviation of the Poisson.', `\\mu = {{lam}}, \\qquad \\sigma = \\sqrt{{{lam}}} = {{sd}}`, res('sd', 'standard deviation', Math.sqrt(1000), '', n(Math.sqrt(1000), 2))),
          step('Standardise.', `z = \\frac{{{x}} - {{lam}}}{{{sd}}} = {{z}}`, res('z', 'z-value', zAsb, '', n(zAsb, 2))),
          step('Area to the left.', `P(X \\le {{x}}) \\approx \\Phi({{z}}) = {{ans}}`, res('ans', 'P(X ≤ 950)', pAsb, '', n(pAsb, 3))),
        ],
        '**Meaning:** 950 is about 1.6 standard deviations below the mean, so about 5.7 percent of square metres have fewer than 950 particles. Summing 951 Poisson terms would give the same answer to this precision.'),
      numq('A lot of 1000 connectors contains 100 defectives; 25 are sampled. Using the binomial with $p = 0.1$, the mean is 2.5 and the variance 2.25. Is the normal approximation satisfactory here? Answer with the value of $np$.', 2.5, 0.01, '', 'The condition is $np > 5$.', ['$np = 25 \\times 0.1 = 2.5$, which is less than 5.', 'The normal approximation is not satisfactory; use the binomial directly: $P(X = 0) = 0.9^{25} = 0.0718$.'], { dp: 1 }),
    ]),

    unit('u6', 'Linear combinations of random variables', [
      eq('Mean and variance of a linear combination', `${sym('Y', 'Y')} = ${sym('c', 'c_1 X_1 + c_2 X_2 + \\cdots + c_p X_p')}, \\qquad E(Y) = ${sym('EY', '\\sum c_i\\,E(X_i)')}, \\qquad V(Y) = ${sym('VY', '\\sum c_i^2\\,V(X_i)')} + ${sym('cov', '2\\sum_{i<j} c_i c_j\\,\\mathrm{cov}(X_i, X_j)')}`, [
        { k: 'Y', tex: 'Y', name: 'a new random variable built from several others' },
        { k: 'c', tex: 'c_1 X_1 + \\cdots', name: 'a linear combination: each variable times a constant, added', note: 'A perimeter $2X_1 + 2X_2$. A total pressure $P_1 + P_2$. An average.' },
        { k: 'EY', tex: '\\sum c_i E(X_i)', name: 'the mean of the combination is the same combination of the means', note: 'Always true, whether or not the variables are independent.' },
        { k: 'VY', tex: '\\sum c_i^2 V(X_i)', name: 'the variances add, each multiplied by the **square** of its constant' },
        { k: 'cov', tex: '2\\sum c_i c_j \\mathrm{cov}', name: 'the covariance terms, which vanish when the variables are independent', note: 'With independence, Equation (5-39): $V(Y) = \\sum c_i^2 V(X_i)$.' },
      ], 'Read it as: **means combine with the constants; variances combine with the constants squared**, plus covariance if the variables move together. Equations (5-36) to (5-39). Error propagation in Topic 6 is built on this line.', {
        after: ['An average of $p$ independent variables with the same mean and variance has $E(\\bar{X}) = \\mu$ and $V(\\bar{X}) = \\sigma^2/p$. Equation (5-40). The spread of an average shrinks with the number averaged.', 'If the $X_i$ are normal and independent, $Y$ is normal too, Equation (5-41). This is the reproductive property.'],
      }),
      worked('Example 5-36: the perimeter of a part', 'Length $X_1$ has mean 2 cm and standard deviation 0.1 cm. Width $X_2$ has mean 5 cm and standard deviation 0.2 cm. Their covariance is $-0.005$. The perimeter is $Y = 2X_1 + 2X_2$. Find its mean, variance and standard deviation.',
        [g('m1', 'mean length', 2, 'cm'), g('s1', 'sd of length', 0.1, 'cm'), g('m2', 'mean width', 5, 'cm'), g('s2', 'sd of width', 0.2, 'cm'), g('cov', 'covariance', -0.005), g('c', 'each constant', 2)],
        [
          step('Mean: the constants times the means.', `E(Y) = {{c}}({{m1}}) + {{c}}({{m2}}) = {{EY}}`, res('EY', 'mean perimeter', 14, 'cm')),
          step('Variance: constants squared times variances, plus the covariance term.', `V(Y) = {{c}}^2({{s1}})^2 + {{c}}^2({{s2}})^2 + 2\\,({{c}})({{c}})({{cov}}) = 0.04 + 0.16 - 0.04 = {{VY}}`, res('VY', 'variance', perimVar, 'cm²', n(perimVar, 2))),
          step('Standard deviation.', `\\sigma_Y = \\sqrt{{{VY}}} = {{sd}}`, res('sd', 'sd of perimeter', Math.sqrt(perimVar), 'cm', n(Math.sqrt(perimVar), 1))),
        ],
        '**Meaning:** the negative covariance (longer parts tend to be narrower) cancels part of the spread. Without it the variance would be 0.20; with it, 0.16.'),
      worked('Example 5-37: probability the perimeter exceeds 14.5 cm', 'Now take $X_1$ and $X_2$ normal and independent, same means and standard deviations. Find $P(Y > 14.5)$.',
        [g('EY', 'mean perimeter', 14, 'cm'), g('s1', 'sd of length', 0.1, 'cm'), g('s2', 'sd of width', 0.2, 'cm'), g('x', 'threshold', 14.5, 'cm')],
        [
          step('Independent, so no covariance term.', `V(Y) = 4\\,({{s1}})^2 + 4\\,({{s2}})^2 = 0.04 + 0.16 = {{VY}}`, res('VY', 'variance', perimVarInd, 'cm²', n(perimVarInd, 2))),
          step('$Y$ is normal, so standardise.', `z = \\frac{{{x}} - {{EY}}}{\\sqrt{{{VY}}}} = {{z}}`, res('z', 'z-value', zPer, '', n(zPer, 2))),
          step('Area to the right.', `P(Y > {{x}}) = 1 - \\Phi({{z}}) = {{ans}}`, res('ans', 'P(Y > 14.5)', pPer, '', n(pPer, 3))),
        ],
        '**Meaning:** about 13 percent of parts have a perimeter above 14.5 cm. Note: the slide prints the variance as 0.0416, but $4(0.01) + 4(0.04) = 0.20$, and the slide\'s own $z = 1.12$ only follows from 0.20. The platform uses 0.20.'),
      explore('Interrogate the average of n measurements', 'Average $n$ independent measurements, each with standard deviation $\\sigma$. Watch the spread of the average shrink.', [
        { k: 'n', label: 'number averaged, $n$', min: 1, max: 50, step: 1, value: 4, dp: 0 },
        { k: 'sig', label: 'sd of one measurement, $\\sigma$', min: 0.5, max: 3, step: 0.1, value: 2, dp: 1 },
      ], p => {
        const se = p.sig / Math.sqrt(p.n); const xs = linspace(0, 20, 300);
        return {
          plot: { kind: 'curve', curves: [{ x: xs, y: xs.map(x => normPdf(x, 10, p.sig)), alt: true }, { x: xs, y: xs.map(x => normPdf(x, 10, se)) }], xlabel: 'value', ylabel: 'density', ymax: 1.8, notes: [{ x: 0.5, y: 1.65, text: 'solid: the average · dashed: one measurement' }] },
          readouts: [{ label: 'sd of one measurement', value: p.sig.toFixed(2) }, { label: 'sd of the average, $\\sigma/\\sqrt{n}$', value: se.toFixed(3) }, { label: 'improvement factor $\\sqrt{n}$', value: Math.sqrt(p.n).toFixed(2) }],
          lines: ['Averaging four measurements halves the spread. Averaging 25 divides it by five. Averaging 100 divides it by ten: diminishing returns.'],
        };
      }, [
        { q: 'When does averaging change nothing?', a: 'When $n = 1$: there is nothing to average. The two curves coincide.', set: { n: 1 } },
        { q: 'Can the spread of the average reach zero?', a: 'Only in the limit $n \\to \\infty$. The $\\sqrt{n}$ in the denominator shrinks the spread but never removes it.', set: { n: 50 } },
        { q: 'What does $\\sigma$ do?', a: 'It scales everything. Halving the measurement noise halves the spread of the average too, at every $n$.', set: { sig: 0.5, n: 4 } },
      ]),
      numq('PVC pipe has mean diameter 1.01 inch and standard deviation 0.003 inch. For a sample of 9 sections, what is the standard deviation of the sample mean diameter? Give four decimals.', 0.003 / 3, 0.00005, 'inch', 'Divide $\\sigma$ by $\\sqrt{n}$.', ['$\\sigma_{\\bar{X}} = 0.003 / \\sqrt{9} = 0.003 / 3 = 0.0010$'], { dp: 4 }),
    ]),
  ],

  problems: [
    problem('Time to failure of a copier component', 'Homework 1, Problem 11', 'The density of the time to failure, in hours, is $f(x) = e^{-x/1000}/1000$ for $x > 0$.', [
      part('(a) Lasts more than 3000 hours', ['$$P(X > 3000) = \\int_{3000}^{\\infty} \\frac{e^{-x/1000}}{1000}\\,dx = e^{-3}$$'], `${Math.exp(-3).toFixed(4)}`),
      part('(b) Fails between 1000 and 2000 hours', ['$P(1000 < X < 2000) = e^{-1} - e^{-2}$'], `${(Math.exp(-1) - Math.exp(-2)).toFixed(4)}`),
      part('(c) Fails before 1000 hours', ['$P(X < 1000) = 1 - e^{-1}$'], `${(1 - Math.exp(-1)).toFixed(4)}`),
      part('(d) Time by which 10 percent have failed', ['$1 - e^{-x/1000} = 0.10$, so $e^{-x/1000} = 0.9$', '$x = -1000\\ln 0.9$'], `${(-1000 * Math.log(0.9)).toFixed(2)} hours`),
    ]),
    problem('A piecewise cdf', 'Homework 1, Problem 12', 'The random variable $X$ has the cumulative distribution function $$F(x) = \\begin{cases} 0 & x < 0 \\\\ 0.2x & 0 \\le x < 5 \\\\ 1 & x \\ge 5 \\end{cases}$$', [
      part('(a) $P(X < 2.8)$', ['Continuous, so $P(X < 2.8) = F(2.8) = 0.2(2.8)$'], '0.56'),
      part('(b) $P(X > 1.5)$', ['$1 - F(1.5) = 1 - 0.3$'], '0.7'),
      part('(c) $P(X < -2)$', ['$F(-2) = 0$'], '0'),
      part('(d) $P(X > 6)$', ['$1 - F(6) = 1 - 1$'], '0'),
    ]),
    problem('A quadratic density', 'Homework 1, Problem 13', '$f(x) = 1.5x^2$ for $-1 < x < 1$. Find the mean and variance.', [
      part('Mean', ['The integrand is odd, so the integral over a symmetric range is zero: $$E(X) = \\int_{-1}^{1} 1.5x^3\\,dx = 0$$'], '0'),
      part('Variance', ['$$V(X) = \\int_{-1}^{1} x^2\\,(1.5x^2)\\,dx - 0^2 = 1.5\\Big[\\frac{x^5}{5}\\Big]_{-1}^{1} = 1.5\\Big(\\frac{2}{5}\\Big)$$'], '0.6'),
    ]),
    problem('Herbicide package weight', 'Homework 1, Problem 14', 'Net weight is uniform on $49.75 < x < 50.25$ pounds.', [
      part('(a) Mean and variance', ['$\\mu = (49.75 + 50.25)/2 = 50.0$', '$\\sigma^2 = (0.5)^2/12$'], `μ = 50.0 lb, σ² = ${(0.25 / 12).toFixed(5)} lb²`),
      part('(b) The cdf', ['The density is one over the width: $f(x) = 1/0.5 = 2$', 'The cdf is the area from 49.75 up to $x$: $$F(x) = \\begin{cases} 0 & x < 49.75 \\\\ 2(x - 49.75) & 49.75 \\le x < 50.25 \\\\ 1 & x \\ge 50.25 \\end{cases}$$'], '$F(x) = 2x - 99.5$ on the range'),
      part('(c) $P(X < 50.1)$', ['$F(50.1) = 2(50.1 - 49.75) = 2(0.35)$'], '0.7'),
    ]),
    problem('Form-filling time', 'Homework 1, Problem 15', 'Time is uniform between 1.5 and 2.2 minutes.', [
      part('(a) Mean and variance', ['$\\mu = (1.5 + 2.2)/2 = 1.85$', '$\\sigma^2 = (0.7)^2/12$'], `μ = 1.85 min, σ² = ${(0.49 / 12).toFixed(4)} min²`),
      part('(b) $P(X < 2)$', ['$(2 - 1.5)/(2.2 - 1.5) = 0.5/0.7$'], `${(0.5 / 0.7).toFixed(4)}`),
      part('(c) The cdf', ['The cdf is the distance from 1.5 to $x$ over the width: $$F(x) = \\begin{cases} 0 & x < 1.5 \\\\ (x - 1.5)/0.7 & 1.5 \\le x < 2.2 \\\\ 1 & x \\ge 2.2 \\end{cases}$$'], '$F(x) = (x - 1.5)/0.7$ on the range'),
    ]),
    problem('Cement compressive strength', 'Homework 1, Problem 16', 'Strength is normal with mean 6000 and standard deviation 100 kg/cm².', [
      part('(a) $P(X < 6250)$', ['$z = (6250 - 6000)/100 = 2.5$', `$\\Phi(2.5) = ${Phi(2.5).toFixed(5)}$`], `${Phi(2.5).toFixed(5)}`),
      part('(b) $P(5800 < X < 5900)$', ['$z$ from $-2$ to $-1$', `$\\Phi(-1) - \\Phi(-2) = ${Phi(-1).toFixed(5)} - ${Phi(-2).toFixed(5)}$`], `${(Phi(-1) - Phi(-2)).toFixed(5)}`),
      part('(c) Strength exceeded by 95 percent of samples', ['$P(X > x) = 0.95$ means $P(Z < z) = 0.05$, so $z = -1.645$', '$x = 6000 - 1.645(100)$'], `${(6000 + 100 * S.normalInv(0.05)).toFixed(1)} kg/cm² (the slides round z to −1.65, giving 5835)`),
    ]),
    problem('Cell division time', 'Homework 1, Problem 17', 'Mitosis time is normal with mean 60 minutes and standard deviation 5 minutes.', [
      part('(a) $P(X < 45)$', ['$z = -3$', `$\\Phi(-3) = ${Phi(-3).toFixed(5)}$`], `${Phi(-3).toFixed(5)}`),
      part('(b) $P(X > 65)$', ['$z = 1$', `$1 - \\Phi(1) = 1 - ${Phi(1).toFixed(6)}$`], `${(1 - Phi(1)).toFixed(6)}`),
      part('(c) Time by which 99 percent have divided', ['$\\Phi(z) = 0.99$ gives $z = 2.33$', '$x = 60 + 2.33(5)$'], `${(60 + 5 * 2.33).toFixed(2)} minutes, about 72`),
    ]),
    problem('Injection-moulded case length', 'Homework 1, Problem 18', 'Length is normal with mean 90.2 mm and standard deviation 0.1 mm. Parts outside 89.7 to 90.3 mm are scrapped.', [
      part('(a) $P(X > 90.3) + P(X < 89.7)$', ['$z = 1$ and $z = -5$', `$1 - \\Phi(1) + \\Phi(-5) = ${(1 - Phi(1)).toFixed(5)} + ${sci(Phi(-5), 1)}$`], `${(1 - Phi(1) + Phi(-5)).toFixed(5)}`),
      part('(b) Best process mean', ['Centre the distribution between the limits.'], '90.0 mm'),
      part('(c) Yield at that mean', ['$P(89.7 < X < 90.3)$ with $\\mu = 90.0$: $z$ from $-3$ to $3$', `$\\Phi(3) - \\Phi(-3) = ${(Phi(3) - Phi(-3)).toFixed(4)}$`], `${(100 * (Phi(3) - Phi(-3))).toFixed(2)} percent`),
    ]),
    problem('Defective connectors: binomial versus normal', 'Homework 1, Problem 19', 'A lot of 1000 connectors has 100 defective; 25 are sampled without replacement.', [
      part('(a) Binomial: $P(X = 0)$', ['$p = 100/1000 = 0.1$', `$0.9^{25} = ${Math.pow(0.9, 25).toFixed(4)}$`], `${Math.pow(0.9, 25).toFixed(4)}`),
      part('(b) Normal approximation of the same', ['$np = 2.5$, $np(1-p) = 2.25$, so $\\sigma = 1.5$', 'With a continuity correction, $P(X < 0.5)$: $z = (0.5 - 2.5)/1.5 = -1.33$', `$\\Phi(-1.33) = ${Phi(-4 / 3).toFixed(4)}$`, 'Without correction, $P(X \\le 0)$: $z = -1.67$, giving 0.0478.'], `about ${Phi(-4 / 3).toFixed(3)}; not satisfactory because np = 2.5 < 5`),
      part('(c) Lot size 500 instead', ['$p = 0.2$, $np = 5$, variance 4', `binomial $0.8^{25} = ${Math.pow(0.8, 25).toFixed(5)}$; normal with correction $z = (0.5 - 5)/2 = -2.25$, $\\Phi(-2.25) = ${Phi(-2.25).toFixed(4)}$`], 'Closer, but still not satisfactory: np is 5, not more than 5'),
    ]),
    problem('People who become ill', 'Homework 1, Problem 20', '20 percent of people exposed become ill; 1000 are exposed, independently. Use the normal approximation.', [
      part('(a) More than 225 become ill', ['$np = 200$, $np(1-p) = 160$, $\\sigma = 12.65$', `$z = (225 - 200)/12.65 = ${(25 / Math.sqrt(160)).toFixed(2)}$`, `$1 - \\Phi(z) = ${(1 - Phi(25 / Math.sqrt(160))).toFixed(4)}$`], `${(1 - Phi(25 / Math.sqrt(160))).toFixed(4)}`),
      part('(b) Between 175 and 225', [`$\\Phi(1.98) - \\Phi(-1.98) = ${(Phi(25 / Math.sqrt(160)) - Phi(-25 / Math.sqrt(160))).toFixed(4)}$`], `${(Phi(25 / Math.sqrt(160)) - Phi(-25 / Math.sqrt(160))).toFixed(4)}`),
      part('(c) Value exceeded with probability 0.01', ['$z = 2.33$', `$x = 200 + 2.33(12.65)$`], `${(200 + 2.33 * Math.sqrt(160)).toFixed(1)}, about 229 or 230 people`),
    ]),
  ],
};
