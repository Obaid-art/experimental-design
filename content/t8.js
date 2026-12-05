import { S, sym, n, g, res, step, text, eq, worked, explore, mc, numq, ok, no, unit, problem, part, linspace, range, sci } from './kit.js';

const Phi = S.normalCdf;
const z0prop = (51.3 - 50) / (2 / Math.sqrt(25)); const pProp = 2 * (1 - Phi(z0prop));
const nSize = Math.pow(1.96 + S.zUpper(0.10), 2) * 4 / 1;
const golf = [0.8411, 0.8191, 0.8182, 0.8125, 0.8750, 0.8580, 0.8532, 0.8483, 0.8276, 0.7983, 0.8042, 0.8730, 0.8282, 0.8359, 0.8660];
const gMean = S.mean(golf), gSd = S.sd(golf), t0golf = (gMean - 0.82) / (gSd / Math.sqrt(15)), tCrit14 = S.tUpper(0.05, 14), pGolf = 1 - S.tCdf(t0golf, 14);
const chi0fill = 19 * 0.0153 / 0.01, chiCrit19 = S.chi2Upper(0.05, 19), pFill = 1 - S.chi2Cdf(chi0fill, 19);
const z0semi = (4 - 200 * 0.05) / Math.sqrt(200 * 0.05 * 0.95), pSemi = Phi(z0semi);
const lamPcb = (32 * 0 + 15 * 1 + 9 * 2 + 4 * 3) / 60; const r3 = v => Math.round(v * 1000) / 1000; const pp = [r3(S.poissonPmf(0, lamPcb)), r3(S.poissonPmf(1, lamPcb)), r3(S.poissonPmf(2, lamPcb))]; pp.push(r3(1 - pp[0] - pp[1] - pp[2])); // probabilities rounded to three decimals, as on the slides
const Ei = pp.map(q => 60 * q); const Oi = [32, 15, 9, 4]; const Ecomb = [Ei[0], Ei[1], Ei[2] + Ei[3]], Ocomb = [32, 15, 13];
const chi0pcb = Ocomb.reduce((a, o, i) => a + (o - Ecomb[i]) ** 2 / Ecomb[i], 0), chiCrit1 = S.chi2Upper(0.05, 1), pPcb = 1 - S.chi2Cdf(chi0pcb, 1);
const normPdf = (x, mu, s) => Math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
const beta = (delta, nn, sig, alpha) => { const z = S.zUpper(alpha / 2); const d = delta * Math.sqrt(nn) / sig; return Phi(z - d) - Phi(-z - d); };

export default {
  id: 't8', number: 8, title: 'Tests of hypotheses', subtitle: 'Deciding, with a known risk of being wrong', color: '#5B4B8A',
  story: 'A specification says 50 cm/s. Your sample says 51.3. You must decide, and state the risk of being wrong.',
  intro: [
    'A hypothesis test turns a question about a parameter into a decision: is the mean burning rate 50 cm/s or not? It uses the sample to decide, and it states in advance the risk of deciding wrongly.',
    'This topic follows Chapter 9 of Montgomery and Runger: the logic of null and alternative hypotheses, the two kinds of error, the P-value, and the four single-sample tests, on a mean with known and unknown variance, on a variance, and on a proportion, plus the chi-square goodness-of-fit test.'
  ],
  units: [
    unit('u1', 'Hypotheses and errors', [
      text('A statement about a parameter', [
        'A **statistical hypothesis** is a statement about the parameters of one or more populations.',
        { eg: '\'This coin is fair\' is a hypothesis. Tossing it 100 times and deciding whether 65 heads is too many is the test.' },
        'Example: the burning rate of a solid propellant is a random variable with some mean $\\mu$. Specifications say the mean must be 50 cm/s. The hypothesis is $\\mu = 50$.',
        'A **test** is a procedure that uses a random sample to decide whether the statement is consistent with the data.',
      ]),
      eq('Null and alternative hypotheses', `${sym('H0', 'H_0: \\mu = \\mu_0')}, \\qquad ${sym('H1', 'H_1: \\mu \\ne \\mu_0')} \\;\\text{ or }\\; ${sym('H1a', 'H_1: \\mu > \\mu_0')} \\;\\text{ or }\\; ${sym('H1b', 'H_1: \\mu < \\mu_0')}`, [
        { k: 'H0', tex: 'H_0', name: 'the null hypothesis: the claim being tested, always written as an equality', note: 'For the propellant, $\\mu_0 = 50$ cm/s.' },
        { k: 'H1', tex: 'H_1: \\mu \\ne \\mu_0', name: 'a two-sided alternative: we care about departures in either direction' },
        { k: 'H1a', tex: 'H_1: \\mu > \\mu_0', name: 'a one-sided alternative: only a mean above $\\mu_0$ would matter' },
        { k: 'H1b', tex: 'H_1: \\mu < \\mu_0', name: 'the other one-sided alternative' },
      ], 'Read it as: **$H_0$ is what we assume until the data argue otherwise; $H_1$ is what we would conclude if they do.** The choice of alternative is made from the engineering question before any data are seen.'),
      text('Two ways to be wrong', [
        'Rejecting $H_0$ when it is true is a **type I error**. Its probability is $\\alpha$, the **significance level** of the test. We choose it: 0.05 is common.',
        { eg: 'A smoke alarm. Going off while you make toast is a type I error, a false alarm. Staying silent during a real fire is a type II error. Power is how reliably it rings when there really is a fire.' },
        'Failing to reject $H_0$ when it is false is a **type II error**. Its probability is $\\beta$. It depends on how false $H_0$ is and on the sample size.',
        'The **power** of the test is $1 - \\beta$: the probability of detecting a real departure.',
      ], { table: { head: ['decision', '$H_0$ is true', '$H_0$ is false'], rows: [['fail to reject $H_0$', 'no error', 'type II error, probability $\\beta$'], ['reject $H_0$', 'type I error, probability $\\alpha$', 'no error, probability $1 - \\beta$']], cap: 'Table 9-1. Decisions in hypothesis testing.' } }),
      text('A smoke detector', [
        'Let $H_0$ be "no fire". An alarm without a fire is a type I error: a false alarm. A fire without an alarm is a type II error: a miss.',
        'Making the detector less sensitive cuts false alarms and increases misses. The two errors trade against each other for a fixed design. Only a better detector improves both; for a test, that means a larger sample.',
      ]),
      text('The eight-step procedure', [
        '1. Identify the parameter of interest. 2. State $H_0$. 3. State $H_1$. 4. Choose $\\alpha$.',
        '5. Choose the test statistic. 6. State the rejection region. 7. Compute the statistic from the sample. 8. Decide, and report the decision in the problem context.',
        'Every test in this topic follows these eight steps. Steps 1 to 6 are done before looking at the data.',
      ]),
      mc('A pharmaceutical process must not produce a mean potency below the label value. Which alternative hypothesis fits the engineering question?', [
        ok('$H_1: \\mu < \\mu_0$', 'Only a mean below the label value is a problem, so the alternative is one-sided, downward.'),
        no('$H_1: \\mu \\ne \\mu_0$', 'A two-sided test would also react to potency above label, which nobody worries about, and would waste power.'),
        no('$H_1: \\mu > \\mu_0$', 'That alternative looks for a mean above the label value, the wrong direction.'),
      ], 'The alternative encodes what you would act on. Write it from the question, not from the data.'),
    ]),

    unit('u2', 'Test on a mean, variance known', [
      eq('The z test statistic', `${sym('Z0', 'Z_0')} = \\frac{${sym('xbar', '\\bar{X}')} - ${sym('mu0', '\\mu_0')}}{${sym('se', '\\sigma/\\sqrt{n}')}}`, [
        { k: 'Z0', tex: 'Z_0', name: 'the test statistic: how many standard errors the sample mean is from the hypothesised mean', note: 'If $H_0$ is true, $Z_0$ is standard normal. A large $|z_0|$ is unlikely under $H_0$.' },
        { k: 'xbar', tex: '\\bar{X}', name: 'the sample mean' },
        { k: 'mu0', tex: '\\mu_0', name: 'the value claimed by $H_0$' },
        { k: 'se', tex: '\\sigma/\\sqrt{n}', name: 'the standard error of the mean, with $\\sigma$ known' },
      ], 'Read it as: **the distance from the claim, measured in standard errors.** Equation (9-8). Two-sided: reject $H_0$ if $|z_0| > z_{\\alpha/2}$. Upper-tailed: reject if $z_0 > z_\\alpha$. Lower-tailed: reject if $z_0 < -z_\\alpha$.'),
      text('The critical region', [
        'Under $H_0$, $Z_0$ follows the standard normal curve. The **critical region** is the set of $z_0$ values that would make us reject: the tails, with total area $\\alpha$.',
        { eg: 'Airport security: the metal detector beeps above a set level. Readings above it are the critical region, where you are stopped; below it you walk through.' },
        'Two-sided at $\\alpha = 0.05$: reject beyond $\\pm 1.96$. One-sided at $\\alpha = 0.05$: reject beyond 1.645 on the side the alternative points to.',
        'Everything between is the **acceptance region**. Landing there does not prove $H_0$; it means the evidence against it is not strong.',
      ], { fig: { spec: { kind: 'curve', x: linspace(-4, 4, 300), y: linspace(-4, 4, 300).map(z => normPdf(z, 0, 1)), shade: [1.96, 4], shadeAlt: [-4, -1.96], marks: [{ x: -1.96, label: '−1.96' }, { x: 1.96, label: '1.96' }, { x: 3.25, label: 'z₀ = 3.25' }], xlabel: 'z₀', ylabel: 'density under H₀', ymax: 0.45, notes: [{ x: 0, y: 0.12, text: 'acceptance region', anchor: 'middle' }] }, cap: 'Figure 9-6(a). The two-sided critical region at α = 0.05, each tail with area 0.025. The propellant statistic 3.25 falls in the upper tail.' } }),
      worked('Example 9-2: propellant burning rate', 'Specifications require a mean burning rate of 50 cm/s. The standard deviation is known to be 2 cm/s. A sample of 25 gives $\\bar{x} = 51.3$ cm/s. Test at $\\alpha = 0.05$.',
        [g('xbar', 'sample mean', 51.3, 'cm/s'), g('mu0', 'hypothesised mean', 50, 'cm/s'), g('sig', 'σ', 2, 'cm/s'), g('n', 'n', 25), g('zc', 'critical value z for α/2 = 0.025', 1.96)],
        [
          step('Steps 1 to 4. The parameter is $\\mu$. The specification is a target, so the test is two-sided: $$H_0: \\mu = 50, \\qquad H_1: \\mu \\ne 50, \\qquad \\alpha = 0.05$$ Step 5, the statistic:', `z_0 = \\frac{\\bar{x} - \\mu_0}{\\sigma/\\sqrt{n}}`),
          step('Step 6: reject if $z_0 > 1.96$ or $z_0 < -1.96$. Step 7: compute.', `z_0 = \\frac{{{xbar}} - {{mu0}}}{{{sig}}/\\sqrt{{{n}}}} = \\frac{1.3}{0.4} = {{z0}}`, res('z0', 'test statistic', z0prop, '', n(z0prop, 2))),
          step('Step 8: compare with the critical value.', `{{z0}} > {{zc}} \\;\\Rightarrow\\; \\text{reject } H_0`),
        ],
        '**Meaning:** the sample mean is 3.25 standard errors above 50. If the mean really were 50, a sample this far off would occur less than 0.2 percent of the time. We conclude the mean burning rate differs from 50 cm/s, and in fact exceeds it.'),
      eq('The P-value', `P = \\begin{cases} ${sym('two', '2\\,[1 - \\Phi(|z_0|)]')} & \\text{two-sided} \\\\ ${sym('up', '1 - \\Phi(z_0)')} & \\text{upper-tailed} \\\\ ${sym('low', '\\Phi(z_0)')} & \\text{lower-tailed} \\end{cases}`, [
        { k: 'two', tex: '2[1 - \\Phi(|z_0|)]', name: 'two-sided: the area beyond $|z_0|$ in both tails', note: 'For $z_0 = 3.25$: $2(1 - 0.99942) = 0.0012$.' },
        { k: 'up', tex: '1 - \\Phi(z_0)', name: 'upper-tailed: the area above $z_0$' },
        { k: 'low', tex: '\\Phi(z_0)', name: 'lower-tailed: the area below $z_0$' },
      ], 'Read it as: **the P-value is the smallest significance level at which the data would reject $H_0$.** Equation (9-15). Reject when $P < \\alpha$. It tells you not just the decision but how strong the evidence is: $z_0 = 3.25$ rejects at 0.05 and at 0.01, but not at 0.001.', {
        after: ['Hypothesis tests and confidence intervals agree: $H_0: \\mu = \\mu_0$ is rejected at level $\\alpha$ exactly when $\\mu_0$ falls outside the $100(1-\\alpha)$ percent interval. For the propellant the 95 percent interval is 50.52 to 52.08, which excludes 50.'],
      }),
      explore('Interrogate the z test', 'Move the sample mean and the sample size. Watch the statistic, the P-value and the decision.', [
        { k: 'xbar', label: 'sample mean $\\bar{x}$', min: 48, max: 53, step: 0.05, value: 51.3, dp: 2, unit: 'cm/s' },
        { k: 'n', label: 'sample size $n$', min: 4, max: 100, step: 1, value: 25, dp: 0 },
      ], p => {
        const se = 2 / Math.sqrt(p.n); const z0 = (p.xbar - 50) / se; const P = 2 * (1 - Phi(Math.abs(z0))); const xs = linspace(47, 53, 300);
        return {
          plot: { kind: 'curve', x: xs, y: xs.map(x => normPdf(x, 50, se)), shade: [50 + 1.96 * se, 53], shadeAlt: [47, 50 - 1.96 * se], marks: [{ x: p.xbar, label: 'x̄' }], xlabel: 'sample mean under H₀: μ = 50', ylabel: 'density', ymax: 2.1 },
          readouts: [{ label: 'standard error $2/\\sqrt{n}$', value: se.toFixed(3) }, { label: '$z_0$', value: z0.toFixed(2) }, { label: 'P-value (two-sided)', value: P < 0.0001 ? P.toExponential(2) : P.toFixed(4) }, { label: 'decision at $\\alpha = 0.05$', value: Math.abs(z0) > 1.96 ? 'reject H₀' : 'fail to reject' }],
          lines: ['The shaded tails are the critical region in terms of $\\bar{x}$. A larger $n$ pulls the tails in toward 50: the same $\\bar{x}$ becomes stronger evidence.'],
        };
      }, [
        { q: 'When is $z_0$ zero?', a: 'When the sample mean equals 50 exactly. Then the P-value is 1: the data agree perfectly with $H_0$.', set: { xbar: 50 } },
        { q: 'Can 50.5 be significant?', a: 'Not with $n = 25$ ($z_0 = 1.25$, P = 0.21). With $n = 100$ it is ($z_0 = 2.5$, P = 0.012). Significance depends on the sample size, not only on the difference.', set: { xbar: 50.5, n: 100 } },
        { q: 'What does a tiny P-value mean?', a: 'That the sample would be very unusual if $H_0$ were true. It does not say how large the departure is: read $\\bar{x} - \\mu_0$ for that.' },
      ]),
      numq('For the propellant test, $z_0 = 3.25$. What is the two-sided P-value? Give four decimals.', pProp, 0.0002, '', '$2[1 - \\Phi(3.25)]$.', [`$\\Phi(3.25) = ${Phi(3.25).toFixed(5)}$`, `$P = 2(1 - ${Phi(3.25).toFixed(5)}) = ${pProp.toFixed(4)}$`], { dp: 4 }),
    ]),

    unit('u3', 'Type II error and sample size', [
      eq('Probability of a type II error', `${sym('beta', '\\beta')} = \\Phi\\!\\left(z_{\\alpha/2} - ${sym('d', '\\frac{\\delta\\sqrt{n}}{\\sigma}')}\\right) - \\Phi\\!\\left(-z_{\\alpha/2} - \\frac{\\delta\\sqrt{n}}{\\sigma}\\right)`, [
        { k: 'beta', tex: '\\beta', name: 'the probability of failing to reject $H_0$ when the true mean is $\\mu_0 + \\delta$', note: 'Under that alternative, $Z_0$ is normal with mean $\\delta\\sqrt{n}/\\sigma$ and variance 1; $\\beta$ is the part of that curve inside the acceptance region.' },
        { k: 'd', tex: '\\delta\\sqrt{n}/\\sigma', name: 'the true departure $\\delta = \\mu - \\mu_0$, measured in standard errors', note: 'Larger departures, larger samples, or smaller $\\sigma$ all push the alternative curve away from the acceptance region.' },
      ], 'Read it as: **$\\beta$ is the area of the alternative\'s curve that still falls between the critical values.** Equation (9-17). Power is $1 - \\beta$.', {
        after: ['Solving for $n$ gives the sample size that detects a departure $\\delta$ with power $1 - \\beta$, Equations (9-19) and (9-20): $$n \\simeq \\frac{(z_{\\alpha/2} + z_\\beta)^2\\,\\sigma^2}{\\delta^2} \\ \\text{(two-sided)}, \\qquad n \\simeq \\frac{(z_\\alpha + z_\\beta)^2\\,\\sigma^2}{\\delta^2} \\ \\text{(one-sided)}$$'],
      }),
      worked('Example 9-3: how many observations to detect 1 cm/s?', 'For the propellant test, the analyst wants a true mean 1 cm/s away from 50 to be detected with probability 0.90. Here $\\sigma = 2$, $\\alpha = 0.05$, so $\\beta = 0.10$.',
        [g('delta', 'departure to detect', 1, 'cm/s'), g('sig', 'σ', 2, 'cm/s'), g('za', 'z for α/2', 1.96), g('zb', 'z for β = 0.10', S.zUpper(0.10), '', n(S.zUpper(0.10), 2))],
        [
          step('Two-sided sample-size formula.', `n \\simeq \\frac{({{za}} + {{zb}})^2\\,{{sig}}^2}{{{delta}}^2} = {{n}}`, res('n', 'sample size', nSize, '', n(nSize, 1))),
          step('Round up.', `n = 42`),
          step('Check the approximation: the neglected term is tiny.', `\\Phi\\!\\left(-{{za}} - \\frac{{{delta}}\\sqrt{42}}{{{sig}}}\\right) = \\Phi(-5.20) \\approx 0`),
        ],
        '**Meaning:** 42 observations give a 90 percent chance of catching a 1 cm/s shift. The 25 used in Example 9-2 would catch it only about 70 percent of the time.'),
      explore('Interrogate β and power', 'The solid curve is the sampling distribution under the true mean $50 + \\delta$. The shaded part inside the acceptance region is $\\beta$.', [
        { k: 'delta', label: 'true departure $\\delta$', min: 0, max: 3, step: 0.1, value: 1, dp: 1, unit: 'cm/s' },
        { k: 'n', label: 'sample size $n$', min: 4, max: 100, step: 1, value: 25, dp: 0 },
      ], p => {
        const se = 2 / Math.sqrt(p.n); const lo = 50 - 1.96 * se, hi = 50 + 1.96 * se; const b = beta(p.delta, p.n, 2, 0.05); const xs = linspace(47, 54, 300);
        return {
          plot: { kind: 'curve', curves: [{ x: xs, y: xs.map(x => normPdf(x, 50 + p.delta, se)) }, { x: xs, y: xs.map(x => normPdf(x, 50, se)), alt: true }], shade: [lo, hi], marks: [{ x: lo, label: lo.toFixed(2) }, { x: hi, label: hi.toFixed(2) }], xlabel: 'sample mean', ylabel: 'density', ymax: 2.1, notes: [{ x: 47.1, y: 2.0, text: 'dashed: under H₀ · solid: under the true mean · shaded: β' }] },
          readouts: [{ label: 'acceptance region for $\\bar{x}$', value: `${lo.toFixed(2)} to ${hi.toFixed(2)}` }, { label: '$\\beta$', value: b.toFixed(4) }, { label: 'power $1 - \\beta$', value: (1 - b).toFixed(4) }],
          lines: ['Increase $n$: the acceptance region shrinks and the solid curve narrows; less of it is caught inside. Increase $\\delta$: the solid curve moves away.'],
        };
      }, [
        { q: 'What is $\\beta$ when $\\delta = 0$?', a: 'Then $H_0$ is true, there is no type II error to make, and the "β" formula gives $1 - \\alpha = 0.95$: the probability of correctly not rejecting.', set: { delta: 0 } },
        { q: 'When is power essentially 1?', a: 'When $\\delta\\sqrt{n}/\\sigma$ is large, about 5 or more. With $\\delta = 3$ and $n = 25$ the solid curve has left the acceptance region entirely.', set: { delta: 3, n: 25 } },
        { q: 'Why does $n = 42$ give power 0.90 at $\\delta = 1$?', a: 'That is Example 9-3. Set the sliders and read $\\beta \\approx 0.10$.', set: { delta: 1, n: 42 } },
      ]),
      numq('For a one-sided test with $\\sigma = 2$, $\\alpha = 0.05$ ($z = 1.645$), $\\beta = 0.10$ ($z = 1.28$) and $\\delta = 1$, what sample size is needed? Round up.', Math.ceil(Math.pow(1.645 + 1.28, 2) * 4), 0.5, '', 'Use the one-sided formula with $z_\\alpha$ instead of $z_{\\alpha/2}$.', [`$n = (1.645 + 1.28)^2 \\times 4 / 1 = ${(Math.pow(1.645 + 1.28, 2) * 4).toFixed(2)}$`, `round up to ${Math.ceil(Math.pow(1.645 + 1.28, 2) * 4)}`], { dp: 0 }),
    ]),

    unit('u4', 'Test on a mean, variance unknown: the t test', [
      eq('The one-sample t test', `${sym('T0', 'T_0')} = \\frac{\\bar{X} - \\mu_0}{${sym('se', 'S/\\sqrt{n}')}}, \\qquad \\text{reject if } ${sym('crit', '|t_0| > t_{\\alpha/2,\\,n-1}')} \\;\\text{(two-sided)}`, [
        { k: 'T0', tex: 'T_0', name: 'the test statistic: the same distance in standard errors, now with $s$ in place of $\\sigma$', note: 'Under $H_0$ it has a t distribution with $n - 1$ degrees of freedom, for a normal population.' },
        { k: 'se', tex: 'S/\\sqrt{n}', name: 'the estimated standard error' },
        { k: 'crit', tex: '|t_0| > t_{\\alpha/2,n-1}', name: 'the two-sided rejection rule; one-sided rules use $t_{\\alpha,n-1}$ with the sign the alternative points to', note: 'For $n \\ge 40$ you may use $z$ instead and drop the normality assumption.' },
      ], 'Read it as: **the z test with $s$ for $\\sigma$ and the t table for the critical value.** Same eight steps. Check normality with a probability plot when $n$ is small.'),
      worked('Example 9-6: coefficient of restitution of golf drivers', 'Fifteen drivers were tested. Is there evidence, at $\\alpha = 0.05$, that the mean coefficient of restitution exceeds 0.82? The sample gives $\\bar{x} = 0.83725$ and $s = 0.02456$; a probability plot supports normality.',
        [g('xbar', 'sample mean', gMean, '', n(gMean, 5)), g('s', 's', gSd, '', n(gSd, 5)), g('n', 'n', 15), g('mu0', 'hypothesised mean', 0.82), g('tc', 't for α = 0.05, 14 d.f.', tCrit14, '', n(tCrit14, 3))],
        [
          step('Steps 1 to 4. The parameter is $\\mu$. The claim is "exceeds", so the test is one-sided: $$H_0: \\mu = 0.82, \\qquad H_1: \\mu > 0.82, \\qquad \\alpha = 0.05$$', `t_0 = \\frac{\\bar{x} - \\mu_0}{s/\\sqrt{n}}`),
          step('Step 6: reject if $t_0 > t_{0.05,14} = 1.761$. Step 7: compute.', `t_0 = \\frac{{{xbar}} - {{mu0}}}{{{s}}/\\sqrt{{{n}}}} = {{t0}}`, res('t0', 'test statistic', t0golf, '', n(t0golf, 2))),
          step('Step 8.', `{{t0}} > {{tc}} \\;\\Rightarrow\\; \\text{reject } H_0`),
          step('The P-value from the t table with 14 degrees of freedom: 2.72 lies between 2.624 (tail 0.01) and 2.977 (tail 0.005). Computed exactly:', `P = P(T_{14} > {{t0}}) = {{P}}`, res('P', 'P-value', pGolf, '', n(pGolf, 4))),
        ],
        '**Meaning:** at the 0.05 level the mean coefficient of restitution exceeds 0.82. The P-value of about 0.008 says the evidence is strong: the data would reject at any $\\alpha$ down to 0.008.'),
      explore('Interrogate the t test', 'Hold the sample mean at 0.83725 and change the scatter $s$ and the sample size. Watch the one-sided P-value.', [
        { k: 's', label: 'sample standard deviation $s$', min: 0.005, max: 0.08, step: 0.001, value: 0.02456, dp: 3 },
        { k: 'n', label: 'sample size $n$', min: 3, max: 60, step: 1, value: 15, dp: 0 },
      ], p => {
        const t0 = (0.83725 - 0.82) / (p.s / Math.sqrt(p.n)); const P = 1 - S.tCdf(t0, p.n - 1); const tc = S.tUpper(0.05, p.n - 1); const xs = linspace(-5, 6, 300);
        return {
          plot: { kind: 'curve', x: xs, y: xs.map(x => S.tPdf(x, p.n - 1)), shade: [tc, 6], marks: [{ x: tc, label: 't crit ' + tc.toFixed(3) }, { x: Math.min(6, t0), label: 't₀ = ' + t0.toFixed(2) }], xlabel: 't', ylabel: 'density of t with n−1 d.f.', ymax: 0.45 },
          readouts: [{ label: '$t_0$', value: t0.toFixed(2) }, { label: 'critical $t_{0.05,n-1}$', value: tc.toFixed(3) }, { label: 'P-value', value: P < 0.0001 ? P.toExponential(2) : P.toFixed(4) }, { label: 'decision', value: t0 > tc ? 'reject H₀' : 'fail to reject' }],
          lines: ['The shaded tail is the rejection region. More scatter pushes $t_0$ down toward it; more data pulls the critical value in and pushes $t_0$ up.'],
        };
      }, [
        { q: 'How much scatter would hide the effect?', a: 'With $s = 0.04$ and $n = 15$, $t_0 = 1.67 < 1.761$: the same 0.017 difference is no longer significant. Precision of measurement decides.', set: { s: 0.04 } },
        { q: 'And how few observations?', a: 'With $n = 5$ and $s = 0.02456$, $t_0 = 1.57$ against a critical value of 2.132. Five drivers cannot establish the claim.', set: { s: 0.02456, n: 5 } },
      ]),
      numq('A sample of 10 has $\\bar{x} = 64.46$ and $s = 0.23$; test $H_0: \\mu = 64.3$ against $\\mu \\ne 64.3$. What is $t_0$? Give two decimals.', (64.46 - 64.3) / (0.23 / Math.sqrt(10)), 0.02, '', 'Distance over $s/\\sqrt{n}$.', [`$s/\\sqrt{10} = ${(0.23 / Math.sqrt(10)).toFixed(4)}$`, `$t_0 = 0.16/${(0.23 / Math.sqrt(10)).toFixed(4)} = ${((64.46 - 64.3) / (0.23 / Math.sqrt(10))).toFixed(2)}$`, `Critical $t_{0.025,9} = ${S.tUpper(0.025, 9).toFixed(3)}$: fail to reject.`], { dp: 2 }),
    ]),

    unit('u5', 'Test on a variance', [
      eq('The chi-square test on a variance', `${sym('X0', 'X_0^2')} = \\frac{(n-1)\\,S^2}{${sym('s0', '\\sigma_0^2')}}, \\qquad \\text{reject if } ${sym('crit', '\\chi_0^2 > \\chi^2_{\\alpha/2,n-1} \\text{ or } \\chi_0^2 < \\chi^2_{1-\\alpha/2,n-1}')}`, [
        { k: 'X0', tex: 'X_0^2', name: 'the test statistic: the sample variance scaled against the hypothesised one', note: 'Under $H_0$ it is chi-square with $n - 1$ degrees of freedom. If $s^2 = \\sigma_0^2$ exactly, it equals $n - 1$, the centre of that distribution.' },
        { k: 's0', tex: '\\sigma_0^2', name: 'the variance claimed by $H_0$' },
        { k: 'crit', tex: '\\chi_0^2 > \\chi^2_{\\alpha/2} \\ldots', name: 'two-sided rejection: too large or too small; one-sided tests use $\\chi^2_{\\alpha,n-1}$ (for $\\sigma^2 > \\sigma_0^2$) or $\\chi^2_{1-\\alpha,n-1}$ (for $\\sigma^2 < \\sigma_0^2$)' },
      ], 'Read it as: **compare $(n-1)s^2/\\sigma_0^2$ with the chi-square table.** Equation (9-27). It assumes a normal population and is sensitive to that assumption.'),
      worked('Example 9-8: is the fill-volume variance too large?', 'Twenty bottles give $s^2 = 0.0153$ (fl oz)$^2$. If the variance exceeds 0.01, too many bottles are under- or overfilled. Test at $\\alpha = 0.05$; fill volume is normal.',
        [g('s2', 's²', 0.0153, '(fl oz)²'), g('s02', 'hypothesised σ²', 0.01, '(fl oz)²'), g('n', 'n', 20), g('cc', 'χ² for α = 0.05, 19 d.f.', chiCrit19, '', n(chiCrit19, 2))],
        [
          step('Steps 1 to 4. The parameter is $\\sigma^2$: $$H_0: \\sigma^2 = 0.01, \\qquad H_1: \\sigma^2 > 0.01, \\qquad \\alpha = 0.05$$', `\\chi_0^2 = \\frac{(n-1)s^2}{\\sigma_0^2}`),
          step('Step 6: reject if $\\chi_0^2 > \\chi^2_{0.05,19} = 30.14$. Step 7.', `\\chi_0^2 = \\frac{({{n}} - 1)\\,{{s2}}}{{{s02}}} = {{c0}}`, res('c0', 'test statistic', chi0fill, '', n(chi0fill, 2))),
          step('Step 8.', `{{c0}} < {{cc}} \\;\\Rightarrow\\; \\text{fail to reject } H_0`),
          step('The P-value, computed:', `P = P(\\chi^2_{19} > {{c0}}) = {{P}}`, res('P', 'P-value', pFill, '', n(pFill, 4))),
        ],
        '**Meaning:** the sample variance is 53 percent above the limit, but with only 19 degrees of freedom that is not strong evidence: a P-value of 0.065. Compare Example 8-5: the 95 percent upper bound on $\\sigma^2$ was 0.0287, which includes 0.01.'),
      numq('Twenty bottles, $s^2 = 0.0153$. If the hypothesised variance were $\\sigma_0^2 = 0.008$, what would $\\chi_0^2$ be? Give two decimals.', 19 * 0.0153 / 0.008, 0.02, '', '$(n-1)s^2/\\sigma_0^2$.', [`$19 \\times 0.0153 / 0.008 = ${(19 * 0.0153 / 0.008).toFixed(2)}$`, 'Above 30.14: now $H_0$ would be rejected.'], { dp: 2 }),
    ]),

    unit('u6', 'Test on a proportion', [
      eq('The large-sample test on a proportion', `${sym('Z0', 'Z_0')} = \\frac{${sym('X', 'X')} - ${sym('np0', 'np_0')}}{${sym('se', '\\sqrt{np_0(1-p_0)}')}}`, [
        { k: 'Z0', tex: 'Z_0', name: 'the test statistic, approximately standard normal under $H_0$ when $np_0$ and $n(1-p_0)$ are at least 5' },
        { k: 'X', tex: 'X', name: 'the observed count in the class of interest' },
        { k: 'np0', tex: 'np_0', name: 'the count expected if $H_0: p = p_0$ were true' },
        { k: 'se', tex: '\\sqrt{np_0(1-p_0)}', name: 'the binomial standard deviation under $H_0$', note: 'Note $p_0$, not $\\hat{p}$: the test is computed as if $H_0$ were true.' },
      ], 'Read it as: **observed count minus expected count, in standard deviations.** Equation (9-32). Rejection rules as for any z test.'),
      worked('Example 9-10: demonstrating process capability', 'A customer requires the fraction defective at a critical step not to exceed 0.05, demonstrated at $\\alpha = 0.05$. A sample of 200 devices has 4 defective. Can capability be demonstrated?',
        [g('x', 'defectives', 4), g('n', 'n', 200), g('p0', 'hypothesised p', 0.05), g('zc', 'critical −z for α = 0.05', -1.645)],
        [
          step('Steps 1 to 4. The parameter is $p$. Rejecting $H_0$ is what lets the manufacturer make a strong claim, so the claim is $H_1$: $$H_0: p = 0.05, \\qquad H_1: p < 0.05, \\qquad \\alpha = 0.05$$', `z_0 = \\frac{x - np_0}{\\sqrt{np_0(1-p_0)}}`),
          step('Step 6: reject if $z_0 < -1.645$. Step 7.', `z_0 = \\frac{{{x}} - {{n}}({{p0}})}{\\sqrt{{{n}}({{p0}})(0.95)}} = \\frac{4 - 10}{3.082} = {{z0}}`, res('z0', 'test statistic', z0semi, '', n(z0semi, 2))),
          step('Step 8, and the P-value.', `{{z0}} < {{zc}} \\;\\Rightarrow\\; \\text{reject } H_0, \\qquad P = \\Phi({{z0}}) = {{P}}`, res('P', 'P-value', pSemi, '', n(pSemi, 4))),
        ],
        '**Meaning:** four defectives where ten were expected under $H_0$ is unlikely enough (P = 0.026) to conclude the fraction defective is below 0.05. The process is capable.'),
      mc('In Example 9-10 the alternative was $H_1: p < 0.05$ rather than $p > 0.05$. Why?', [
        ok('Rejecting $H_0$ is the strong conclusion, so the manufacturer puts the claim it wants to prove in $H_1$.', 'A test can only ever reject $H_0$ with controlled error $\\alpha$. "Failing to reject" is weak. Put the claim in the alternative.'),
        no('Because the sample proportion turned out to be below 0.05.', 'The alternative is chosen from the question, before the data. Choosing it after seeing the data invalidates $\\alpha$.'),
        no('Because one-sided tests are always preferred.', 'One-sided tests are used when only one direction matters, which is the case here, but the direction comes from what is to be demonstrated.'),
      ], 'What you want to demonstrate goes in $H_1$. The burden of proof is on the data.'),
    ]),

    unit('u7', 'Goodness of fit', [
      eq('The chi-square goodness-of-fit statistic', `${sym('X0', 'X_0^2')} = \\sum_{i=1}^{k} \\frac{(${sym('O', 'O_i')} - ${sym('E', 'E_i')})^2}{E_i}, \\qquad \\text{d.f.} = ${sym('df', 'k - p - 1')}`, [
        { k: 'X0', tex: 'X_0^2', name: 'the statistic: a total of squared mismatches between observed and expected counts, each scaled by the expected count' },
        { k: 'O', tex: 'O_i', name: 'the observed frequency in class $i$' },
        { k: 'E', tex: 'E_i', name: 'the expected frequency in class $i$ if the hypothesised distribution were right: $n p_i$', note: 'Classes with expected counts below about 3 are pooled with a neighbour.' },
        { k: 'df', tex: 'k - p - 1', name: 'degrees of freedom: the number of classes, minus the number of parameters estimated from the data, minus one' },
      ], 'Read it as: **how far are the observed counts from what the model predicts, in total?** Equation (9-39). Reject the hypothesised distribution if $\\chi_0^2 > \\chi^2_{\\alpha,\\,k-p-1}$.'),
      worked('Example 9-12: are circuit-board defects Poisson?', 'Sixty boards were inspected: 32 had 0 defects, 15 had 1, 9 had 2, 4 had 3. Test, at $\\alpha = 0.05$, whether the number of defects per board follows a Poisson distribution.',
        [g('n', 'boards', 60), g('o0', 'observed 0', 32), g('o1', 'observed 1', 15), g('o2', 'observed 2', 9), g('o3', 'observed 3', 4)],
        [
          step('The Poisson mean is not given, so estimate it from the data: the sample average number of defects.', `\\hat{\\lambda} = \\frac{{{o0}}(0) + {{o1}}(1) + {{o2}}(2) + {{o3}}(3)}{{{n}}} = {{lam}}`, res('lam', 'estimated mean', lamPcb, '', n(lamPcb, 2))),
          step('Poisson probabilities for each class, the last one as "3 or more".', `p_1 = e^{-{{lam}}} = {{p1}}, \\quad p_2 = {{lam}}\\,e^{-{{lam}}} = {{p2}}, \\quad p_3 = \\tfrac{{{lam}}^2}{2}e^{-{{lam}}} = {{p3}}, \\quad p_4 = 1 - p_1 - p_2 - p_3 = {{p4}}`, [res('p1', 'p(0)', pp[0], '', n(pp[0], 3)), res('p2', 'p(1)', pp[1], '', n(pp[1], 3)), res('p3', 'p(2)', pp[2], '', n(pp[2], 3)), res('p4', 'p(≥3)', pp[3], '', n(pp[3], 3))]),
          step('Expected counts: $n$ times each probability. The last, 2.46, is below 3, so pool classes 2 and 3-or-more.', `E = ({{n}})\\,p_i: \\quad {{E1}}, \\quad {{E2}}, \\quad 7.98 + 2.46 = {{E3}}`, [res('E1', 'expected 0', Ecomb[0], '', n(Ecomb[0], 2)), res('E2', 'expected 1', Ecomb[1], '', n(Ecomb[1], 2)), res('E3', 'expected ≥2', Ecomb[2], '', n(Ecomb[2], 2))]),
          step('Three classes, one parameter estimated: $3 - 1 - 1 = 1$ degree of freedom. Reject if $\\chi_0^2 > \\chi^2_{0.05,1} = 3.84$.', `\\chi_0^2 = \\frac{(32 - {{E1}})^2}{{{E1}}} + \\frac{(15 - {{E2}})^2}{{{E2}}} + \\frac{(13 - {{E3}})^2}{{{E3}}} = {{c0}}`, res('c0', 'test statistic', chi0pcb, '', n(chi0pcb, 2))),
          step('Decision and P-value.', `{{c0}} < 3.84 \\;\\Rightarrow\\; \\text{fail to reject}, \\qquad P = {{P}}`, res('P', 'P-value', pPcb, '', n(pPcb, 4))),
        ],
        '**Meaning:** the observed counts are consistent with a Poisson model with mean 0.75 defects per board. The model is not proved, but nothing in sixty boards contradicts it. (The probabilities are rounded to three decimals as on the slides; carried at full precision the statistic is 2.96 and the P-value 0.085, the same conclusion.)'),
      explore('Interrogate the goodness-of-fit statistic', 'Move one observed count (the boards with 0 defects) while the other three stay as in the example. The expected counts are recomputed from the new sample mean.', [
        { k: 'o0', label: 'boards with 0 defects', min: 10, max: 50, step: 1, value: 32, dp: 0 },
      ], p => {
        const O = [p.o0, 15, 9, 4]; const N = O.reduce((a, b) => a + b, 0); const lam = (15 + 18 + 12) / N; const q = [S.poissonPmf(0, lam), S.poissonPmf(1, lam), S.poissonPmf(2, lam)]; q.push(1 - q[0] - q[1] - q[2]);
        const E = q.map(v => N * v); const Ec = [E[0], E[1], E[2] + E[3]], Oc = [O[0], O[1], O[2] + O[3]]; const c = Oc.reduce((a, o, i) => a + (o - Ec[i]) ** 2 / Ec[i], 0);
        return {
          plot: { kind: 'bars', x: [1, 2, 3, 4.2, 5.2, 6.2], y: [Oc[0], Oc[1], Oc[2], Ec[0], Ec[1], Ec[2]], hi: [3, 4, 5], xlabel: 'observed: 0, 1, ≥2 defects      expected: 0, 1, ≥2', ylabel: 'boards', xlim: [0.3, 6.9], xticks: [1, 2, 3, 4.2, 5.2, 6.2] },
          readouts: [{ label: 'sample mean $\\hat{\\lambda}$', value: lam.toFixed(3) }, { label: 'expected counts', value: Ec.map(v => v.toFixed(2)).join(', ') }, { label: '$\\chi_0^2$', value: c.toFixed(2) }, { label: 'decision vs 3.84', value: c > 3.84 ? 'reject Poisson' : 'consistent with Poisson' }],
          lines: ['Blue bars are observed, orange are expected under a Poisson with the sample mean. The statistic adds up the squared gaps between the pairs.'],
        };
      }, [
        { q: 'When is the statistic zero?', a: 'Only when every observed count equals its expected count exactly, which the integers rarely allow. Near 30 zero-defect boards the fit is closest.', set: { o0: 30 } },
        { q: 'When does the Poisson model fail?', a: 'With 50 zero-defect boards and the same 28 others, the data have far more zeros than a Poisson with that mean predicts: the statistic exceeds 3.84.', set: { o0: 50 } },
      ]),
      mc('A goodness-of-fit test uses six classes and a normal model whose mean and variance were both estimated from the data. How many degrees of freedom does the chi-square statistic have?', [
        ok('3', '$k - p - 1 = 6 - 2 - 1 = 3$: two parameters were estimated.'),
        no('5', 'That ignores the two estimated parameters, which each cost a degree of freedom.'),
        no('6', 'The minus one is always there, because the expected counts must add to $n$.'),
      ], 'Each parameter estimated from the data to build the expected counts removes one degree of freedom.'),
    ]),
  ],

  problems: [
    problem('Full eight-step z test', 'In the style of Example 9-2', 'A filling process should deliver a mean of 250 mL with $\\sigma = 3$ mL. A sample of 36 gives $\\bar{x} = 248.8$ mL. Is the mean different from 250 at $\\alpha = 0.05$?', [
      part('Statistic', [`$z_0 = (248.8 - 250)/(3/\\sqrt{36}) = -1.2/0.5$`], '−2.40'),
      part('Decision', ['$|z_0| = 2.40 > 1.96$'], 'Reject $H_0$: the mean differs from 250 mL'),
      part('P-value', [`$2[1 - \\Phi(2.40)] = 2(1 - ${Phi(2.4).toFixed(5)})$`], `${(2 * (1 - Phi(2.4))).toFixed(4)}`),
    ]),
    problem('One-sided z test and power', 'In the style of Examples 9-2 and 9-3', 'Same process, but only underfilling matters: $H_1: \\mu < 250$. With $\\bar{x} = 248.8$, $n = 36$, $\\sigma = 3$.', [
      part('Decision at α = 0.05', ['$z_0 = -2.40 < -1.645$'], 'Reject: the process underfills'),
      part('Power to detect a true mean of 249', [`$\\delta\\sqrt{n}/\\sigma = 1 \\times 6/3 = 2$; power $= P(Z_0 < -1.645)$ when $Z_0 \\sim N(-2, 1)$ $= \\Phi(-1.645 + 2) = \\Phi(0.355)$`], `${Phi(0.355).toFixed(3)}`),
      part('Sample size for power 0.90 at δ = 1', [`$n = (1.645 + 1.28)^2 \\times 9 / 1 = ${(Math.pow(1.645 + 1.28, 2) * 9).toFixed(1)}$`], '77'),
    ]),
    problem('A t test on impact energy', 'Example 8-1 data', 'Ten impact energies have $\\bar{x} = 64.46$ J and $s = 0.2319$ J. Test $H_0: \\mu = 64.0$ against $H_1: \\mu > 64.0$ at $\\alpha = 0.01$.', [
      part('Statistic', [`$t_0 = (64.46 - 64.0)/(0.2319/\\sqrt{10}) = 0.46/${(0.2319 / Math.sqrt(10)).toFixed(4)}$`], `${((64.46 - 64) / (0.2319 / Math.sqrt(10))).toFixed(2)}`),
      part('Critical value and decision', [`$t_{0.01,9} = ${S.tUpper(0.01, 9).toFixed(3)}$`], 'Reject: the mean exceeds 64.0 J'),
      part('P-value', [`$P(T_9 > ${((64.46 - 64) / (0.2319 / Math.sqrt(10))).toFixed(2)})$`], `$${sci(1 - S.tCdf((64.46 - 64) / (0.2319 / Math.sqrt(10)), 9))}$`),
    ]),
    problem('Variance test, two-sided', 'In the style of Example 9-8', 'A gauge is supposed to have $\\sigma = 0.5$. Fifteen repeat readings give $s = 0.72$. Test $H_0: \\sigma^2 = 0.25$ against $\\sigma^2 \\ne 0.25$ at $\\alpha = 0.05$.', [
      part('Statistic', [`$\\chi_0^2 = 14(0.72^2)/0.25 = 14(0.5184)/0.25$`], `${(14 * 0.5184 / 0.25).toFixed(2)}`),
      part('Critical values, 14 d.f.', [`$\\chi^2_{0.025,14} = ${S.chi2Upper(0.025, 14).toFixed(3)}$, $\\chi^2_{0.975,14} = ${S.chi2Upper(0.975, 14).toFixed(3)}$`], `${S.chi2Upper(0.975, 14).toFixed(3)} and ${S.chi2Upper(0.025, 14).toFixed(3)}`),
      part('Decision', [`${(14 * 0.5184 / 0.25).toFixed(2)} > ${S.chi2Upper(0.025, 14).toFixed(3)}`], 'Reject: the gauge is more variable than claimed'),
    ]),
    problem('Proportion test', 'In the style of Example 9-10', 'A supplier claims at most 2 percent of connectors are defective. Of 400 tested, 14 are defective. Test $H_0: p = 0.02$ against $p > 0.02$ at $\\alpha = 0.05$.', [
      part('Check conditions', ['$np_0 = 8 \\ge 5$ and $n(1-p_0) = 392 \\ge 5$'], 'Normal approximation acceptable'),
      part('Statistic', [`$z_0 = (14 - 8)/\\sqrt{400(0.02)(0.98)} = 6/${Math.sqrt(400 * 0.02 * 0.98).toFixed(3)}$`], `${(6 / Math.sqrt(400 * 0.02 * 0.98)).toFixed(2)}`),
      part('Decision and P-value', [`$z_0 > 1.645$; $P = 1 - \\Phi(${(6 / Math.sqrt(400 * 0.02 * 0.98)).toFixed(2)})$`], `Reject; P = ${(1 - Phi(6 / Math.sqrt(400 * 0.02 * 0.98))).toFixed(4)}`),
    ]),
    problem('Goodness of fit to a uniform', 'In the style of Example 9-12', 'A die is rolled 120 times: faces 1 to 6 appear 25, 17, 15, 23, 24, 16 times. Is the die fair, at $\\alpha = 0.05$?', [
      part('Expected counts', ['$120/6 = 20$ each; no parameter estimated, so d.f. $= 6 - 0 - 1 = 5$'], '20 each, 5 degrees of freedom'),
      part('Statistic', ['$\\sum (O_i - 20)^2/20 = (25 + 9 + 25 + 9 + 16 + 16)/20$'], `${(100 / 20).toFixed(2)}`),
      part('Decision', [`$\\chi^2_{0.05,5} = ${S.chi2Upper(0.05, 5).toFixed(3)}$; $5.00 < 11.07$`], `Fail to reject; P = ${(1 - S.chi2Cdf(5, 5)).toFixed(3)}`),
    ]),
  ],
};
