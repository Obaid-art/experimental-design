import { S, sym, n, g, res, step, text, eq, worked, explore, mc, numq, ok, no, unit, problem, part, linspace, range, sci } from './kit.js';

// --- numbers, all computed ---
const co = [51, 47, 53, 53, 48]; const coMean = S.mean(co), coSd = S.sd(co), coBias = 50 - coMean;
const gc = [62, 63, 61, 62, 59]; const gcMean = S.mean(gc), gcSd = S.sd(gc);
const perim = 2 * 50.11 + 2 * 75.12, perimVar = 4 * 0.05 ** 2 + 4 * 0.08 ** 2, perimSd = Math.sqrt(perimVar);
const pTot = 4.10 + 3.70, pSd = Math.sqrt(2 * 0.1 ** 2);
const conv = [81.10, 81.05, 80.98, 81.12, 81.05]; const convMean = S.mean(conv), convSd = S.sd(conv), convSe = convSd / Math.sqrt(5);
const circ = 2 * Math.PI * 3, circSd = 2 * Math.PI * 0.1;
const sphV = 4 / 3 * Math.PI * 1000, sphDer = 4 * Math.PI * 100, sphSd = sphDer * 0.03;
const areaSd = Math.sqrt(3.2 ** 2 * 0.01 + 2.0 ** 2 * 0.04);
const cylV = Math.PI * 5.1 ** 2 * 8.45, dVdR = 2 * Math.PI * 5.1 * 8.45, dVdL = Math.PI * 5.1 ** 2, cylTermR = dVdR ** 2 * 0.02 ** 2, cylTermL = dVdL ** 2 * 0.03 ** 2, cylSd = Math.sqrt(cylTermR + cylTermL);
const Rg = 8.314e-5, P = 3.27, V = 1501, T = 365.3, sP = 0.261, sV = 27.2, sT = 1.31;
const nMol = P * V / (Rg * T); const dnP = V / (Rg * T), dnV = P / (Rg * T), dnT = -P * V / (Rg * T * T);
const termP = dnP ** 2 * sP ** 2, termV = dnV ** 2 * sV ** 2, termT = dnT ** 2 * sT ** 2; const sN = Math.sqrt(termP + termV + termT);

export default {
  id: 't6', number: 6, title: 'Propagation of error', subtitle: 'How uncertainty in measurements becomes uncertainty in results', color: '#D55E00',
  story: 'Every gauge in the plant has an uncertainty. You have to say how far to trust a volume, a pressure or a molar inventory computed from them.',
  intro: [
    'Every measurement carries an uncertainty. When measurements are combined in a formula, their uncertainties combine too, and the result inherits an uncertainty of its own. Working that out is propagation of error.',
    'This topic follows Chapter 3 of Navidi. Its single most important equation is the root-sum-square rule with partial derivatives, and its most useful habit is asking which measurement dominates the error.'
  ],
  units: [
    unit('u1', 'Error, bias and uncertainty', [
      text('What error is', [
        'Any measuring procedure contains error. A chemical engineer weighs a product five times and gets 251.3, 252.5, 250.8, 251.1 and 250.4. They differ, and probably none equals the true mass.',
        'The **error** in a measured value is the difference between the measured value and the true value.',
        { eg: 'A tape measure that has stretched reads 0.5 cm short on every wall. Compute a room\'s area from two such lengths and the error carries into the area: it propagates.' },
        'When error in measurements produces error in a calculated value, we say the error has **propagated** from the measurements to the result.',
      ]),
      eq('Bias and uncertainty from repeated measurements', `\\text{bias} \\approx ${sym('tv', '\\text{true value}')} - ${sym('xbar', '\\bar{X}')}, \\qquad \\text{uncertainty } ${sym('sig', '\\sigma')} \\approx ${sym('s', 's')}`, [
        { k: 'tv', tex: '\\text{true value}', name: 'the quantity being measured, when it is known, as for a calibration standard' },
        { k: 'xbar', tex: '\\bar{X}', name: 'the mean of $n$ independent repeated measurements', note: 'The slides write bias as true value minus the mean; the sign is a convention.' },
        { k: 'sig', tex: '\\sigma', name: 'the uncertainty of a single measurement: the standard deviation of the measuring process' },
        { k: 's', tex: 's', name: 'the sample standard deviation of the repeats, our estimate of $\\sigma$', note: 'Crude for small samples, but it is what we have.' },
      ], 'Read it as: **the systematic part of the error is the bias; the random part is the uncertainty.** Bias can only be estimated when the true value is known. Uncertainty can always be estimated from repeats.'),
      worked('Example 1: a spectrophotometer', 'A gas sample is known to contain 50 ppm of carbon monoxide. Five independent measurements give 51, 47, 53, 53 and 48 ppm. Estimate the bias and the uncertainty of a measurement.',
        co.map((x, i) => g('x' + (i + 1), `reading ${i + 1}`, x, 'ppm')).concat([g('tv', 'true value', 50, 'ppm'), g('n', 'n', 5)]),
        [
          step('Mean of the five readings.', `\\bar{X} = \\frac{{{x1}} + {{x2}} + {{x3}} + {{x4}} + {{x5}}}{{{n}}} = {{xbar}}`, res('xbar', 'mean reading', coMean, 'ppm', n(coMean, 1))),
          step('Bias: the known true value minus the mean.', `\\text{bias} = {{tv}} - {{xbar}} = {{bias}}`, res('bias', 'bias', coBias, 'ppm', n(coBias, 1))),
          step('Uncertainty: the sample standard deviation of the readings.', `\\sigma \\approx s = \\sqrt{\\frac{\\sum (x_i - \\bar{X})^2}{n - 1}} = {{s}}`, res('s', 'uncertainty', coSd, 'ppm', n(coSd, 1))),
        ],
        '**Meaning:** the instrument reads about 0.4 ppm high on average, and any single reading scatters by about 2.8 ppm. The bias is small compared with the scatter here.'),
      worked('Example 2: an unknown sample', 'A different instrument, a chromatograph, measures another sample, true concentration unknown: 62, 63, 61, 62, 59 ppm. Estimate the uncertainty. What about the bias?',
        gc.map((x, i) => g('x' + (i + 1), `reading ${i + 1}`, x, 'ppm')).concat([g('n', 'n', 5)]),
        [
          step('Mean.', `\\bar{X} = \\frac{{{x1}} + {{x2}} + {{x3}} + {{x4}} + {{x5}}}{{{n}}} = {{xbar}}`, res('xbar', 'mean reading', gcMean, 'ppm', n(gcMean, 1))),
          step('Uncertainty from the scatter.', `\\sigma \\approx s = {{s}}`, res('s', 'uncertainty', gcSd, 'ppm', n(gcSd, 1))),
          step('Bias would be true value minus 61.4. The true value is unknown.', `\\text{bias} = \\;? - {{xbar}} \\quad\\text{cannot be estimated}`),
        ],
        '**Meaning:** repeats reveal the random error but say nothing about a systematic offset. To find the bias you need a standard with a known value.'),
      mc('A balance reads a certified 100.00 g mass as 100.21, 100.19, 100.22 and 100.20 g. What do the data say?', [
        ok('A bias of about −0.2 g (the balance reads 0.2 g high) with a small uncertainty of about 0.01 g.', 'All four readings sit 0.2 g high and agree closely: systematic error large, random error small.'),
        no('No bias; an uncertainty of about 0.2 g.', 'The readings do not scatter by 0.2 g; they all sit 0.2 g above the truth. That is bias.'),
        no('The bias cannot be estimated.', 'It can here, because the true value is a certified 100.00 g.'),
      ], 'Bias is where the readings centre relative to the truth. Uncertainty is how much they scatter among themselves.'),
    ]),

    unit('u2', 'Linear combinations', [
      eq('Uncertainty of a linear combination', `${sym('scx', '\\sigma_{cX} = |c|\\,\\sigma_X')}, \\qquad ${sym('lin', '\\sigma_{c_1X_1 + \\cdots + c_nX_n}')} = \\sqrt{${sym('rss', 'c_1^2\\sigma_{X_1}^2 + \\cdots + c_n^2\\sigma_{X_n}^2')}}`, [
        { k: 'scx', tex: '\\sigma_{cX} = |c|\\sigma_X', name: 'multiplying a measurement by a constant multiplies its uncertainty by the same constant', note: 'Doubling a length doubles its uncertainty.' },
        { k: 'lin', tex: '\\sigma_{\\sum c_i X_i}', name: 'the uncertainty of a sum of independent measurements, each with its own constant' },
        { k: 'rss', tex: '\\sum c_i^2 \\sigma_{X_i}^2', name: 'the constants squared times the uncertainties squared, added, then rooted', note: 'Root-sum-square. Uncertainties do not add; their squares do. This is Topic 3\'s $V(Y) = \\sum c_i^2 V(X_i)$ with the square root taken.' },
      ], 'Read it as: **square each scaled uncertainty, add, take the root.** Independent errors partly cancel, which is why the result is smaller than simply adding the uncertainties.'),
      worked('Example 3: the perimeter of a plot of land', 'A surveyor measures two adjacent sides of a rectangle as $50.11 \\pm 0.05$ m and $75.12 \\pm 0.08$ m, independently. Estimate the perimeter $P = 2X + 2Y$ and its uncertainty.',
        [g('X', 'side X', 50.11, 'm'), g('sx', 'uncertainty in X', 0.05, 'm'), g('Y', 'side Y', 75.12, 'm'), g('sy', 'uncertainty in Y', 0.08, 'm'), g('c', 'each constant', 2)],
        [
          step('The perimeter itself.', `P = {{c}}({{X}}) + {{c}}({{Y}}) = {{P}}`, res('P', 'perimeter', perim, 'm', n(perim, 2))),
          step('Squared uncertainty: constants squared times uncertainties squared.', `\\sigma_P^2 = {{c}}^2({{sx}})^2 + {{c}}^2({{sy}})^2 = {{v}}`, res('v', 'squared uncertainty', perimVar, 'm²', n(perimVar, 4))),
          step('Root.', `\\sigma_P = \\sqrt{{{v}}} = {{sd}}`, res('sd', 'uncertainty of P', perimSd, 'm', n(perimSd, 3))),
        ],
        '**Meaning:** $P = 250.46 \\pm 0.19$ m. Simply adding $2(0.05) + 2(0.08)$ would give 0.26 m; the root-sum-square is smaller because the two errors are independent and partly cancel. (The slide prints the side as 75.21 in the solution and 75.12 in the question; the platform uses 75.12, giving 250.46 rather than the slide\'s 250.64.)'),
      worked('Example 4: total pressure of a gas', 'Two partial pressures are measured independently, each with uncertainty 0.1 bar: 4.10 and 3.70 bar. Estimate the total pressure and its uncertainty.',
        [g('p1', 'first partial pressure', 4.10, 'bar'), g('p2', 'second', 3.70, 'bar'), g('s', 'uncertainty of each', 0.1, 'bar')],
        [
          step('Sum.', `P = {{p1}} + {{p2}} = {{P}}`, res('P', 'total pressure', pTot, 'bar', n(pTot, 2))),
          step('Constants are both 1.', `\\sigma_P = \\sqrt{(1)^2({{s}})^2 + (1)^2({{s}})^2} = \\sqrt{2}\\,({{s}}) = {{sd}}`, res('sd', 'uncertainty', pSd, 'bar', n(pSd, 2))),
        ],
        '**Meaning:** $P = 7.80 \\pm 0.14$ bar. Two equal independent uncertainties combine to $\\sqrt{2}$ times one of them, not twice.'),
      explore('Interrogate the root-sum-square', 'Two independent uncertainties combine. Move them and watch the result against the plain sum.', [
        { k: 'a', label: 'uncertainty of the first term', min: 0, max: 1, step: 0.01, value: 0.1, dp: 2 },
        { k: 'b', label: 'uncertainty of the second term', min: 0, max: 1, step: 0.01, value: 0.16, dp: 2 },
      ], p => {
        const rss = Math.sqrt(p.a ** 2 + p.b ** 2), sum = p.a + p.b; const xs = linspace(0, 1, 200);
        return {
          plot: { kind: 'curve', curves: [{ x: xs, y: xs.map(b => Math.sqrt(p.a ** 2 + b ** 2)) }, { x: xs, y: xs.map(b => p.a + b), alt: true }], points: [{ x: p.b, y: rss, label: rss.toFixed(3) }], xlabel: 'uncertainty of the second term', ylabel: 'combined uncertainty', ymax: 2.1, notes: [{ x: 0.02, y: 2.0, text: 'solid: root-sum-square · dashed: plain sum' }] },
          readouts: [{ label: 'root-sum-square', value: rss.toFixed(4) }, { label: 'plain sum', value: sum.toFixed(4) }, { label: 'share of the variance from the larger term', value: (100 * Math.max(p.a, p.b) ** 2 / (rss ** 2 || 1)).toFixed(0) + '%' }],
          lines: ['When one uncertainty is much larger than the other, the small one barely matters: the result is almost the large one alone.'],
        };
      }, [
        { q: 'When does the root-sum-square equal the plain sum?', a: 'Only when one of the two is zero. Then there is nothing to cancel.', set: { a: 0, b: 0.5 } },
        { q: 'When are they furthest apart?', a: 'When the two are equal: root-sum-square is $\\sqrt{2}$ times one of them, the sum is twice. The ratio is $0.707$.', set: { a: 0.5, b: 0.5 } },
        { q: 'Does a term five times smaller matter?', a: 'Hardly. With 0.1 and 0.5 the result is 0.510; dropping the 0.1 entirely gives 0.500. Improve the dominant measurement first.', set: { a: 0.1, b: 0.5 } },
      ]),
      numq('A length is the sum of three independent pieces measured as $10.0 \\pm 0.3$, $20.0 \\pm 0.4$ and $5.0 \\pm 0.0$ cm. What is the uncertainty of the total? Give one decimal.', 0.5, 0.02, 'cm', 'Root-sum-square of 0.3, 0.4 and 0.', ['$\\sqrt{0.3^2 + 0.4^2 + 0^2} = \\sqrt{0.09 + 0.16} = \\sqrt{0.25} = 0.5$'], { dp: 1 }),
    ]),

    unit('u3', 'Repeated measurements', [
      eq('Uncertainty of an average', `${sym('mu', '\\mu_{\\bar{X}} = \\mu')}, \\qquad ${sym('se', '\\sigma_{\\bar{X}}')} = \\frac{${sym('sig', '\\sigma')}}{\\sqrt{${sym('n', 'n')}}}`, [
        { k: 'mu', tex: '\\mu_{\\bar{X}} = \\mu', name: 'the average of $n$ measurements is centred where a single measurement is centred' },
        { k: 'se', tex: '\\sigma_{\\bar{X}}', name: 'the uncertainty of the average' },
        { k: 'sig', tex: '\\sigma', name: 'the uncertainty of one measurement' },
        { k: 'n', tex: 'n', name: 'how many independent measurements were averaged', note: 'This is the linear-combination rule with every $c_i = 1/n$: $\\sqrt{n\\,(1/n)^2\\sigma^2} = \\sigma/\\sqrt{n}$.' },
      ], 'Read it as: **averaging $n$ measurements divides the uncertainty by root $n$.** Four measurements halve it; twenty-five divide it by five. It is the standard error of Topic 5, seen from the laboratory bench.'),
      worked('Example 5: averaging 25 concentration readings', 'A process measures concentration with uncertainty 0.05 molar. If 25 independent measurements are averaged, what is the uncertainty of the average, and how much more precise is it than one reading?',
        [g('s', 'uncertainty of one reading', 0.05, 'M'), g('n', 'readings averaged', 25)],
        [
          step('Divide by root $n$.', `\\sigma_{\\bar{X}} = \\frac{{{s}}}{\\sqrt{{{n}}}} = {{se}}`, res('se', 'uncertainty of the average', 0.01, 'M', '0.01')),
          step('The improvement factor is root $n$.', `\\frac{{{s}}}{{{se}}} = \\sqrt{{{n}}} = {{f}}`, res('f', 'improvement factor', 5)),
        ],
        '**Meaning:** the average of 25 readings is five times more precise than one reading. To get ten times more precise you would need 100 readings.'),
      worked('Example 6: reactor conversion with unknown instrument uncertainty', 'Conversion is measured five times with equipment of unknown uncertainty: 81.10, 81.05, 80.98, 81.12, 81.05 percent. Estimate the conversion and its uncertainty.',
        conv.map((x, i) => g('x' + (i + 1), `reading ${i + 1}`, x, '%')).concat([g('n', 'n', 5)]),
        [
          step('We do not know $\\mu$, so use the sample mean.', `\\bar{X} = \\frac{{{x1}} + {{x2}} + {{x3}} + {{x4}} + {{x5}}}{{{n}}} = {{xbar}}`, res('xbar', 'estimated conversion', convMean, '%', n(convMean, 3))),
          step('We do not know $\\sigma$, so use the sample standard deviation.', `s = \\sqrt{\\frac{\\sum(x_i - \\bar{X})^2}{n - 1}} = {{s}}`, res('s', 'uncertainty of one reading', convSd, '%', n(convSd, 4))),
          step('Uncertainty of the average.', `\\sigma_{\\bar{X}} \\approx \\frac{{{s}}}{\\sqrt{{{n}}}} = {{se}}`, res('se', 'uncertainty of the estimate', convSe, '%', n(convSe, 4))),
        ],
        '**Meaning:** conversion is $81.06 \\pm 0.024$ percent.'),
      numq('An instrument has uncertainty 0.8 units. How many independent readings must be averaged to bring the uncertainty of the average down to 0.2 units?', 16, 0.5, 'readings', 'Need $0.8/\\sqrt{n} = 0.2$, so $\\sqrt{n} = 4$.', ['$\\sqrt{n} = 0.8/0.2 = 4$', '$n = 16$'], { dp: 0 }),
    ]),

    unit('u4', 'Functions of one measurement', [
      eq('The propagation of error equation', `${sym('sU', '\\sigma_U')} \\approx \\left|${sym('der', '\\frac{dU}{dX}')}\\right| ${sym('sX', '\\sigma_X')}, \\qquad \\text{relative uncertainty} = \\frac{\\sigma_U}{${sym('muU', '\\mu_U')}}`, [
        { k: 'sU', tex: '\\sigma_U', name: 'the uncertainty of the computed quantity $U = U(X)$' },
        { k: 'der', tex: 'dU/dX', name: 'the derivative of $U$ with respect to the measurement, evaluated at the measured value', note: 'It converts a small change in $X$ into the change it causes in $U$. The slope.' },
        { k: 'sX', tex: '\\sigma_X', name: 'the uncertainty of the measurement itself' },
        { k: 'muU', tex: '\\mu_U', name: 'the value of $U$; dividing by it gives the uncertainty as a fraction or percentage', note: 'The slide prints the denominator as $U_U$; it means the value of $U$.' },
      ], 'Read it as: **the uncertainty of a result is the slope times the uncertainty of the input.** Valid when $\\sigma_X$ is small enough that the function is nearly straight over that range. For $U = cX$ it reduces to $\\sigma_U = |c|\\sigma_X$.'),
      worked('Example 7: circumference of a column', 'The radius of a distillation column is $3.00 \\pm 0.10$ m. Estimate the circumference $C = 2\\pi r$ and its uncertainty.',
        [g('r', 'radius', 3.00, 'm'), g('sr', 'uncertainty in r', 0.10, 'm')],
        [
          step('The circumference.', `C = 2\\pi\\,({{r}}) = {{C}}`, res('C', 'circumference', circ, 'm', n(circ, 2))),
          step('The derivative is the constant $2\\pi$.', `\\sigma_C = \\left|\\frac{dC}{dr}\\right| \\sigma_r = 2\\pi\\,({{sr}}) = {{sC}}`, res('sC', 'uncertainty', circSd, 'm', n(circSd, 2))),
        ],
        '**Meaning:** $C = 18.85 \\pm 0.63$ m. A linear function passes the uncertainty straight through, scaled by its constant.'),
      worked('Example 8: volume of a spherical tank', 'The radius of a spherical LPG tank is $10.00 \\pm 0.03$ m. Estimate the volume $V = \\tfrac{4}{3}\\pi R^3$, its uncertainty, and the relative uncertainty.',
        [g('R', 'radius', 10.00, 'm'), g('sR', 'uncertainty in R', 0.03, 'm')],
        [
          step('The volume.', `V = \\tfrac{4}{3}\\pi\\,({{R}})^3 = {{V}}`, res('V', 'volume', sphV, 'm³', n(sphV, 0))),
          step('The derivative of the volume with respect to the radius is the surface area.', `\\frac{dV}{dR} = 4\\pi R^2 = 4\\pi\\,({{R}})^2 = {{d}}`, res('d', 'dV/dR', sphDer, 'm²', n(sphDer, 0))),
          step('Slope times input uncertainty.', `\\sigma_V = {{d}} \\times {{sR}} = {{sV}}`, res('sV', 'uncertainty in V', sphSd, 'm³', n(sphSd, 1))),
          step('Relative uncertainty.', `\\frac{\\sigma_V}{V} = \\frac{{{sV}}}{{{V}}} = {{rel}}`, res('rel', 'relative uncertainty', 100 * sphSd / sphV, '%', n(100 * sphSd / sphV, 2))),
        ],
        '**Meaning:** $V = 4189 \\pm 38$ m$^3$, or $\\pm 0.90$ percent. The radius was known to 0.3 percent; cubing it triples the relative uncertainty. Powers amplify relative error by the power.'),
      explore('Interrogate the propagation equation', 'Volume of a sphere against its radius. The slope at the measured radius turns a radius uncertainty into a volume uncertainty.', [
        { k: 'R', label: 'measured radius $R$', min: 1, max: 15, step: 0.1, value: 10, dp: 1, unit: 'm' },
        { k: 'sR', label: 'uncertainty $\\sigma_R$', min: 0, max: 0.3, step: 0.01, value: 0.03, dp: 2, unit: 'm' },
      ], p => {
        const Vf = r => 4 / 3 * Math.PI * r ** 3; const d = 4 * Math.PI * p.R ** 2; const rs = linspace(0, 16, 240);
        return {
          plot: { kind: 'curve', curves: [{ x: rs, y: rs.map(Vf) }, { x: [p.R - 2, p.R + 2], y: [Vf(p.R) - 2 * d, Vf(p.R) + 2 * d], alt: true }], points: [{ x: p.R, y: Vf(p.R), label: 'V = ' + Vf(p.R).toFixed(0) }], xlabel: 'radius R (m)', ylabel: 'volume V (m³)', xlim: [0, 16], ymax: Vf(16) * 1.05 },
          readouts: [{ label: '$V$', value: Vf(p.R).toFixed(0) + ' m³' }, { label: 'slope $dV/dR = 4\\pi R^2$', value: d.toFixed(0) + ' m²' }, { label: '$\\sigma_V = $ slope $\\times \\sigma_R$', value: (d * p.sR).toFixed(1) + ' m³' }, { label: 'relative: $\\sigma_V / V$ versus $\\sigma_R / R$', value: (100 * d * p.sR / Vf(p.R)).toFixed(2) + '% vs ' + (100 * p.sR / p.R).toFixed(2) + '%' }],
          lines: ['The dashed line is the tangent at $R$. The propagation equation replaces the curve by this line over the small range $R \\pm \\sigma_R$. The relative uncertainty of $V$ is always three times that of $R$.'],
        };
      }, [
        { q: 'When is $\\sigma_V$ zero?', a: 'When $\\sigma_R = 0$, a perfect measurement, or when the slope is zero, which for a sphere only happens at $R = 0$.', set: { sR: 0 } },
        { q: 'Same $\\sigma_R$, bigger tank: better or worse?', a: 'The absolute uncertainty $\\sigma_V$ grows with $R^2$, but the relative uncertainty $3\\sigma_R/R$ falls. A big tank measured to the same 3 cm is known relatively better.', set: { R: 15, sR: 0.03 } },
        { q: 'When would the equation fail?', a: 'When $\\sigma_R$ is so large that the curve bends noticeably within $R \\pm \\sigma_R$. Then the tangent is a poor stand-in. Try $R = 1$ with $\\sigma_R = 0.3$.', set: { R: 1, sR: 0.3 } },
      ]),
      numq('A pipe diameter is measured as $0.200 \\pm 0.004$ m. The cross-sectional area is $A = \\pi D^2/4$. What is the uncertainty in $A$? Give five decimals.', Math.PI * 0.2 / 2 * 0.004, 0.00002, 'm²', 'The derivative is $\\pi D/2$.', ['$dA/dD = \\pi D/2 = \\pi(0.200)/2 = 0.31416$ m', `$\\sigma_A = 0.31416 \\times 0.004 = ${(Math.PI * 0.2 / 2 * 0.004).toFixed(5)}$ m²`, 'Relative: 2 percent on $D$ becomes 4 percent on $A$, because of the square.'], { dp: 5 }),
    ]),

    unit('u5', 'Functions of several measurements', [
      eq('Propagation of error for several independent measurements', `${sym('sU', '\\sigma_U')} \\approx \\sqrt{ ${sym('t1', '\\left(\\frac{\\partial U}{\\partial X_1}\\right)^2 \\sigma_{X_1}^2')} + ${sym('t2', '\\left(\\frac{\\partial U}{\\partial X_2}\\right)^2 \\sigma_{X_2}^2')} + \\cdots + \\left(\\frac{\\partial U}{\\partial X_n}\\right)^2 \\sigma_{X_n}^2 }`, [
        { k: 'sU', tex: '\\sigma_U', name: 'the uncertainty of $U = U(X_1, \\ldots, X_n)$' },
        { k: 't1', tex: '(\\partial U/\\partial X_1)^2 \\sigma_{X_1}^2', name: 'the contribution of the first measurement: its partial derivative squared times its uncertainty squared', note: 'A partial derivative is the slope with respect to one input while the others are held fixed. Evaluate it at the measured values.' },
        { k: 't2', tex: '(\\partial U/\\partial X_2)^2 \\sigma_{X_2}^2', name: 'the contribution of the second measurement, and so on for each' },
      ], 'Read it as: **each measurement contributes its slope times its uncertainty; square the contributions, add, take the root.** This one line contains every earlier rule. Each term under the root is a **component** of the uncertainty, and the biggest component tells you which measurement to improve.', {
        after: ['If the measurements may be **dependent**, a conservative bound replaces the root-sum-square by the plain sum: $\\sigma_U \\le \\sum |\\partial U/\\partial X_i|\\,\\sigma_{X_i}$.'],
      }),
      worked('Example 9: the area of a rectangle', 'Two perpendicular sides are $X = 2.0 \\pm 0.1$ cm and $Y = 3.2 \\pm 0.2$ cm. Find the uncertainty in the area $A = XY$.',
        [g('X', 'X', 2.0, 'cm'), g('sX', 'uncertainty in X', 0.1, 'cm'), g('Y', 'Y', 3.2, 'cm'), g('sY', 'uncertainty in Y', 0.2, 'cm')],
        [
          step('Partial derivatives: each is the other side.', `\\frac{\\partial A}{\\partial X} = Y = {{Y}}, \\qquad \\frac{\\partial A}{\\partial Y} = X = {{X}}`),
          step('Root-sum-square of the two components.', `\\sigma_A = \\sqrt{({{Y}})^2({{sX}})^2 + ({{X}})^2({{sY}})^2} = \\sqrt{0.1024 + 0.16} = {{sA}}`, res('sA', 'uncertainty in A', areaSd, 'cm²', n(areaSd, 4))),
        ],
        '**Meaning:** $A = 6.40 \\pm 0.51$ cm$^2$. The $Y$ component (0.16) is larger than the $X$ component (0.1024): the 0.2 cm uncertainty on the width matters more.'),
      worked('Example 10: a cylindrical tank', 'A cylinder has $R = 5.10 \\pm 0.02$ m and $L = 8.45 \\pm 0.03$ m. Find $V = \\pi R^2 L$, its uncertainty, its relative uncertainty, and which measurement dominates.',
        [g('R', 'radius', 5.10, 'm'), g('sR', 'uncertainty in R', 0.02, 'm'), g('L', 'length', 8.45, 'm'), g('sL', 'uncertainty in L', 0.03, 'm')],
        [
          step('The volume.', `V = \\pi\\,({{R}})^2\\,({{L}}) = {{V}}`, res('V', 'volume', cylV, 'm³', n(cylV, 1))),
          step('Partial derivatives at the measured values.', `\\frac{\\partial V}{\\partial R} = 2\\pi R L = {{dR}}, \\qquad \\frac{\\partial V}{\\partial L} = \\pi R^2 = {{dL}}`, [res('dR', '∂V/∂R', dVdR, 'm²', n(dVdR, 1)), res('dL', '∂V/∂L', dVdL, 'm²', n(dVdL, 1))]),
          step('The two components of the squared uncertainty.', `\\sigma_V^2 = ({{dR}})^2({{sR}})^2 + ({{dL}})^2({{sL}})^2 = {{tR}} + {{tL}}`, [res('tR', 'R component', cylTermR, 'm⁶', n(cylTermR, 2)), res('tL', 'L component', cylTermL, 'm⁶', n(cylTermL, 2))]),
          step('Root, then relative.', `\\sigma_V = \\sqrt{{{tR}} + {{tL}}} = {{sV}}, \\qquad \\frac{\\sigma_V}{V} = {{rel}}`, [res('sV', 'uncertainty in V', cylSd, 'm³', n(cylSd, 2)), res('rel', 'relative uncertainty', 100 * cylSd / cylV, '%', n(100 * cylSd / cylV, 2))]),
        ],
        '**Meaning:** $V = 690.5 \\pm 5.94$ m$^3$, or 0.86 percent. The radius component, 29.3, is almost five times the length component, 6.0. Improving the radius measurement is where the effort should go; a better length gauge would barely help.'),
      explore('Interrogate the components', 'Cylinder volume. Move the two uncertainties and watch which component of the error dominates.', [
        { k: 'sR', label: 'uncertainty in R', min: 0, max: 0.1, step: 0.005, value: 0.02, dp: 3, unit: 'm' },
        { k: 'sL', label: 'uncertainty in L', min: 0, max: 0.1, step: 0.005, value: 0.03, dp: 3, unit: 'm' },
      ], p => {
        const tR = dVdR ** 2 * p.sR ** 2, tL = dVdL ** 2 * p.sL ** 2; const sV = Math.sqrt(tR + tL);
        return {
          plot: { kind: 'bars', x: [1, 2], y: [tR, tL], xlabel: '1: radius component    2: length component', ylabel: 'contribution to σ²(V), m⁶', hi: [tR >= tL ? 0 : 1], xlim: [0.3, 2.7], xticks: [1, 2], ymax: Math.max(tR, tL, 1) * 1.2 },
          readouts: [{ label: 'radius component $(2\\pi RL)^2\\sigma_R^2$', value: tR.toFixed(2) }, { label: 'length component $(\\pi R^2)^2\\sigma_L^2$', value: tL.toFixed(2) }, { label: '$\\sigma_V$', value: sV.toFixed(2) + ' m³' }, { label: 'share from the radius', value: (tR + tL > 0 ? 100 * tR / (tR + tL) : 0).toFixed(0) + '%' }],
          lines: ['The radius enters squared, so its slope $2\\pi RL$ is bigger than the length\'s $\\pi R^2$. Equal uncertainties on $R$ and $L$ do not give equal components.'],
        };
      }, [
        { q: 'What $\\sigma_L$ would make the two components equal, with $\\sigma_R = 0.02$?', a: 'Need $(\\pi R^2)\\sigma_L = (2\\pi RL)\\sigma_R$, so $\\sigma_L = 2L\\sigma_R/R = 2(8.45)(0.02)/5.10 = 0.066$ m. The length would have to be measured more than twice as badly before it mattered as much.', set: { sR: 0.02, sL: 0.065 } },
        { q: 'When is $\\sigma_V$ zero?', a: 'Only with both uncertainties zero. One perfect measurement leaves the other\'s component intact.', set: { sR: 0, sL: 0.03 } },
      ]),
      worked('Example 11: moles of gas in a tank', 'Fifteen readings of pressure, temperature and volume of a spherical tank give means $P = 3.27$ bar, $T = 365.3$ K, $V = 1501$ m$^3$ with standard deviations 0.261 bar, 1.31 K and 27.2 m$^3$. With $n = PV/RT$ and $R = 8.314 \\times 10^{-5}$ bar m$^3$/(mol K), find $n$, its uncertainty, and the dominant component.',
        [g('P', 'pressure', 3.27, 'bar'), g('V', 'volume', 1501, 'm³'), g('T', 'temperature', 365.3, 'K'), g('R', 'gas constant', 8.314e-5, '', '8.314 \\times 10^{-5}'), g('sP', 'σ of P', 0.261, 'bar'), g('sV', 'σ of V', 27.2, 'm³'), g('sT', 'σ of T', 1.31, 'K')],
        [
          step('The number of moles, then kilomoles.', `n = \\frac{{{P}}\\,({{V}})}{({{R}})({{T}})} = {{nm}} \\text{ mol} = {{nk}} \\text{ kg-mol}`, [res('nm', 'moles', nMol, 'mol', n(nMol, 0)), res('nk', 'kilomoles', nMol / 1000, 'kg-mol', n(nMol / 1000, 1))]),
          step('Three partial derivatives at the mean values.', `\\frac{\\partial n}{\\partial P} = \\frac{V}{RT} = {{dP}}, \\quad \\frac{\\partial n}{\\partial V} = \\frac{P}{RT} = {{dV}}, \\quad \\frac{\\partial n}{\\partial T} = \\frac{-PV}{RT^2} = {{dT}}`, [res('dP', '∂n/∂P', dnP, '', n(dnP, 0)), res('dV', '∂n/∂V', dnV, '', n(dnV, 1)), res('dT', '∂n/∂T', dnT, '', n(dnT, 1))]),
          step('Three components of $\\sigma_n^2$.', `\\sigma_n^2 = ({{dP}})^2({{sP}})^2 + ({{dV}})^2({{sV}})^2 + ({{dT}})^2({{sT}})^2 = {{tP}} + {{tV}} + {{tT}}`, [res('tP', 'pressure component', termP, '', n(termP, 0)), res('tV', 'volume component', termV, '', n(termV, 0)), res('tT', 'temperature component', termT, '', n(termT, 0))]),
          step('Root.', `\\sigma_n = \\sqrt{{{tP}} + {{tV}} + {{tT}}} = {{sn}} \\text{ mol} = {{snk}} \\text{ kg-mol}`, [res('sn', 'uncertainty in n', sN, 'mol', n(sN, 0)), res('snk', 'in kg-mol', sN / 1000, 'kg-mol', n(sN / 1000, 2))]),
        ],
        '**Meaning:** $n = 161.6 \\pm 13.2$ kg-mol, about 8 percent. The pressure component is twenty times the volume component and five hundred times the temperature component. The pressure gauge is the problem; a better thermometer would change nothing. (Computing $n$ for each of the 15 rows and taking their standard deviation gives 11.8 kg-mol, consistent with the propagated 13.2.)'),
      mc('For $n = PV/RT$ the relative uncertainties were 8.0 percent on $P$, 1.8 percent on $V$ and 0.36 percent on $T$. Which single improvement reduces $\\sigma_n$ most?', [
        ok('Halving the pressure uncertainty.', 'The pressure component is $(8.0)^2 = 64$ against $3.2$ and $0.13$ for the others (in percent squared). Halving it cuts the pressure component to 16 and the total from 67.3 to 19.4, so $\\sigma_n$ falls by nearly half.'),
        no('Eliminating the temperature uncertainty entirely.', 'Its component is 0.13 out of 67.3. Removing it changes $\\sigma_n$ by about 0.1 percent of itself.'),
        no('Halving the volume uncertainty.', 'That removes 2.4 of 67.3: a 2 percent reduction in $\\sigma_n$. The pressure is where the error lives.'),
      ], 'For a product or quotient the relative uncertainties combine by root-sum-square. Attack the largest one.'),
    ]),
  ],

  problems: [
    problem('Bias and uncertainty of a pH meter', 'Practice, in the style of Examples 1 and 2', 'A buffer of pH 7.00 is measured six times: 7.03, 7.05, 7.01, 7.06, 7.04, 7.05.', [
      part('(a) Bias', [`$\\bar{X} = ${S.mean([7.03, 7.05, 7.01, 7.06, 7.04, 7.05]).toFixed(3)}$`, `bias $= 7.00 - ${S.mean([7.03, 7.05, 7.01, 7.06, 7.04, 7.05]).toFixed(3)}$`], `${(7 - S.mean([7.03, 7.05, 7.01, 7.06, 7.04, 7.05])).toFixed(3)} (the meter reads about 0.04 high)`),
      part('(b) Uncertainty of one reading', ['Sample standard deviation of the six'], `${S.sd([7.03, 7.05, 7.01, 7.06, 7.04, 7.05]).toFixed(4)}`),
      part('(c) Uncertainty of the mean of the six', [`$${S.sd([7.03, 7.05, 7.01, 7.06, 7.04, 7.05]).toFixed(4)}/\\sqrt{6}$`], `${(S.sd([7.03, 7.05, 7.01, 7.06, 7.04, 7.05]) / Math.sqrt(6)).toFixed(4)}`),
    ]),
    problem('Density from mass and volume', 'Practice, several measurements', 'A sample has mass $m = 48.2 \\pm 0.1$ g and volume $V = 20.0 \\pm 0.3$ cm$^3$. Find the density $\\rho = m/V$ and its uncertainty.', [
      part('Density', ['$\\rho = 48.2/20.0$'], '2.41 g/cm³'),
      part('Partial derivatives', ['$\\partial\\rho/\\partial m = 1/V = 0.05$ cm$^{-3}$', '$\\partial\\rho/\\partial V = -m/V^2 = -48.2/400 = -0.1205$ g/cm$^6$'], '0.05 and −0.1205'),
      part('Uncertainty', [`$$\\sigma_\\rho = \\sqrt{(0.05)^2(0.1)^2 + (0.1205)^2(0.3)^2} = \\sqrt{${sci(0.05 * 0.05 * 0.01)} + ${(0.1205 ** 2 * 0.09).toFixed(5)}}$$`], `${Math.sqrt(0.05 ** 2 * 0.01 + 0.1205 ** 2 * 0.09).toFixed(4)} g/cm³, almost all from the volume`),
    ]),
    problem('Heat duty of an exchanger', 'Practice, a product of three measurements', 'Heat duty $Q = \\dot{m}\\,c_p\\,\\Delta T$ with $\\dot{m} = 2.50 \\pm 0.05$ kg/s, $c_p = 4.18 \\pm 0.02$ kJ/(kg K), $\\Delta T = 12.0 \\pm 0.5$ K.', [
      part('Q', ['$2.50 \\times 4.18 \\times 12.0$'], '125.4 kW'),
      part('Relative uncertainties', ['$0.05/2.50 = 2.0\\%$, $0.02/4.18 = 0.48\\%$, $0.5/12.0 = 4.17\\%$'], '2.0 %, 0.48 %, 4.17 %'),
      part('Relative uncertainty of Q', ['For a product the relative uncertainties combine by root-sum-square: $\\sqrt{2.0^2 + 0.48^2 + 4.17^2}$'], `${Math.sqrt(2 ** 2 + 0.478 ** 2 + 4.167 ** 2).toFixed(2)} %, so Q = 125.4 ± ${(125.4 * Math.sqrt(2 ** 2 + 0.478 ** 2 + 4.167 ** 2) / 100).toFixed(1)} kW; the temperature difference dominates`),
    ]),
    problem('Dependent measurements: the conservative bound', 'Example 10 revisited', 'If the radius and length of the cylinder were measured with the same tape and so might share an error, bound the uncertainty with the absolute-value sum.', [
      part('Bound', [`$$\\sigma_V \\le |2\\pi RL|\\,\\sigma_R + |\\pi R^2|\\,\\sigma_L = ${dVdR.toFixed(1)}(0.02) + ${dVdL.toFixed(1)}(0.03)$$`], `${(dVdR * 0.02 + dVdL * 0.03).toFixed(2)} m³, against 5.94 m³ when independent`),
    ]),
  ],
};
