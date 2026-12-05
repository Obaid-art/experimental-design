import { S, sym, n, g, res, step, text, eq, worked, explore, mc, numq, ok, no, unit, problem, part, linspace, range } from './kit.js';

const Phi = S.normalCdf;
const cond = [41.60, 41.48, 42.34, 41.95, 41.86, 42.18, 41.72, 42.26, 41.81, 42.04]; // Example 5-2
const cMean = S.mean(cond), cSd = S.sd(cond), cSe = cSd / Math.sqrt(10);
const resSe = 10 / Math.sqrt(25), resZ = (95 - 100) / resSe, resP = Phi(resZ); // Example 5-13
const pullHW = [79.3, 75.1, 78.2, 74.1, 73.9, 75.0, 77.6, 77.3, 73.8, 74.6, 75.5, 74.0, 74.7, 75.9, 72.9, 73.8, 74.2, 78.1, 75.4, 76.3, 75.3, 76.2, 74.9, 78.0, 75.1, 76.8];
const oxide = [425, 431, 416, 419, 421, 436, 418, 410, 431, 433, 423, 426, 410, 435, 436, 428, 411, 426, 409, 437, 422, 428, 413, 416];
const normPdf = (x, mu, s) => Math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));

// distribution of the average of k dice (exact, by convolution)
function diceAvg(k) { let dist = { 0: 1 }; for (let i = 0; i < k; i++) { const nd = {}; for (const s in dist) for (let f = 1; f <= 6; f++) { const t = Number(s) + f; nd[t] = (nd[t] || 0) + dist[s] / 6; } dist = nd; } return Object.keys(dist).map(Number).sort((a, b) => a - b).map(s => ({ x: s / k, y: dist[s] })); }

export default {
  id: 't5', number: 5, title: 'Point estimation of parameters', subtitle: 'From a sample to a number, and how much to trust it', color: '#B7791F',
  story: 'Ten readings of thermal conductivity sit on your desk. The plant wants one number, and wants to know how far to trust it.',
  intro: [
    'A population has a mean $\\mu$, a variance $\\sigma^2$, a proportion $p$. We never see them. We see a sample, and from it we compute a single number, a point estimate, for each.',
    'This topic, Chapter 7 of Montgomery and Runger, asks what makes an estimate good: is it unbiased, how much does it vary from sample to sample, and what does the central limit theorem say about the sample mean.'
  ],
  units: [
    unit('u1', 'Estimators and estimates', [
      text('Two branches of inference', [
        'Statistical inference draws conclusions about a population from a sample. It has two branches: **parameter estimation** and **hypothesis testing**.',
        { eg: 'Weighing your suitcase at home: \'about 22 kg\' is estimation. \'Is it under the 23 kg limit?\' is a hypothesis test.' },
        'This topic is estimation. Topics 7 and 8 add intervals and tests on top of it.',
      ]),
      text('A statistic is a random variable', [
        'Before the data are collected, the observations $X_1, X_2, \\ldots, X_n$ are random variables. So any function of them, any **statistic**, is a random variable too: $\\bar{X}$, $S^2$, the largest value.',
        { eg: 'Ask ten strangers their age and take the average. Ask ten more and average again. The averages differ from group to group; the pattern of those averages is the sampling distribution.' },
        'A random variable has a distribution. The distribution of a statistic is called its **sampling distribution**. It describes how the statistic would vary across repeated samples.',
      ]),
      eq('Point estimate and point estimator', `${sym('th', '\\theta')} \\;\\text{(unknown)}, \\qquad ${sym('Th', '\\hat{\\Theta}')} \\;\\text{(the rule)}, \\qquad ${sym('that', '\\hat{\\theta}')} \\;\\text{(the number)}`, [
        { k: 'th', tex: '\\theta', name: 'theta, the population parameter we want: $\\mu$, $\\sigma^2$, $p$, or a difference such as $\\mu_1 - \\mu_2$' },
        { k: 'Th', tex: '\\hat{\\Theta}', name: 'capital theta-hat, the point estimator: the statistic, a random variable, before the data arrive', note: 'For $\\mu$ it is $\\bar{X}$. For $\\sigma^2$ it is $S^2$. For $p$ it is $X/n$.' },
        { k: 'that', tex: '\\hat{\\theta}', name: 'small theta-hat, the point estimate: the value the estimator took on this sample', note: '$\\bar{x} = 41.924$ is an estimate; $\\bar{X}$ is the estimator.' },
      ], 'Read it as: **the parameter is fixed and unknown; the estimator is a recipe; the estimate is the number the recipe gave today.** The hat always means "estimated".'),
      mc('Which of these is a point estimator, not a point estimate?', [
        ok('$\\bar{X}$, the sample mean as a random variable.', 'The estimator is the rule applied to a random sample. Its realised value on one sample is the estimate.'),
        no('$\\bar{x} = 41.924$ Btu/hr-ft-°F', 'That is a number computed from one sample: an estimate.'),
        no('$\\mu = 42.0$', 'That is a (hypothetical) value of the parameter itself, not an estimate of it.'),
      ], 'Capital letters for random variables and estimators, small letters for the numbers they produce.'),
    ]),

    unit('u2', 'Unbiased estimators', [
      eq('Unbiasedness and bias', `${sym('E', 'E(\\hat{\\Theta})')} = ${sym('th', '\\theta')} \\quad\\text{(unbiased)}, \\qquad \\text{bias} = ${sym('b', 'E(\\hat{\\Theta}) - \\theta')}`, [
        { k: 'E', tex: 'E(\\hat{\\Theta})', name: 'the mean of the estimator over all possible samples: where its sampling distribution is centred' },
        { k: 'th', tex: '\\theta', name: 'the true parameter' },
        { k: 'b', tex: 'E(\\hat{\\Theta}) - \\theta', name: 'the bias: how far the centre of the sampling distribution sits from the truth', note: 'Zero bias means the estimator is right on average, not on every sample.' },
      ], 'Read it as: **an estimator is unbiased when its average over all samples equals the parameter**. Equations (7-1), (7-2). Example 5-1 proves that $\\bar{X}$ is unbiased for $\\mu$ and that $S^2$, with its $n - 1$, is unbiased for $\\sigma^2$.'),
      text('Why $n - 1$', [
        'Example 5-1 expands $E(S^2)$. Using $E(X_i^2) = \\mu^2 + \\sigma^2$ and $E(\\bar{X}^2) = \\mu^2 + \\sigma^2/n$:',
        '$$E(S^2) = \\frac{1}{n-1}\\Big[n(\\mu^2 + \\sigma^2) - n\\Big(\\mu^2 + \\frac{\\sigma^2}{n}\\Big)\\Big] = \\frac{1}{n-1}\\,(n\\sigma^2 - \\sigma^2) = \\sigma^2$$',
        'The deviations are measured from $\\bar{X}$, which is itself pulled toward the data, so their squares add to slightly less than $n\\sigma^2$ on average. Dividing by $n - 1$ instead of $n$ corrects exactly for that.',
      ]),
      text('Unbiased is not enough', [
        'Two estimators can both be unbiased and still differ: one has a narrow sampling distribution, the other a wide one. The narrow one is better, because any single sample is more likely to land near the truth.',
        'Among all unbiased estimators of $\\theta$, the one with the smallest variance is the **minimum variance unbiased estimator**, the MVUE.',
        { eg: 'Two bathroom scales both read correctly on average. The one whose readings wobble less from morning to morning is the better one.' },
        'Theorem 5-1: for a random sample from a normal distribution, $\\bar{X}$ is the MVUE for $\\mu$.',
      ], { fig: { spec: { kind: 'curve', curves: [{ x: linspace(-4, 4, 240), y: linspace(-4, 4, 240).map(x => normPdf(x, 0, 0.7)) }, { x: linspace(-4, 4, 240), y: linspace(-4, 4, 240).map(x => normPdf(x, 0, 1.6)), alt: true }], marks: [{ x: 0, label: 'θ' }], xlabel: 'value of the estimator', ylabel: 'sampling density', ymax: 0.65, notes: [{ x: 0.8, y: 0.5, text: 'estimator 1: small variance' }, { x: 1.9, y: 0.2, text: 'estimator 2: large variance (dashed)' }] }, cap: 'Figure 5-1. Two unbiased estimators of θ. Both are centred on θ; the first is far more likely to land close to it.' } }),
      mc('A random sample of size $2n$ is split: $\\bar{X}_1$ averages all $2n$ values, $\\bar{X}_2$ averages only the first $n$. Both are unbiased for $\\mu$. Which is better, and why?', [
        ok('$\\bar{X}_1$: its variance is $\\sigma^2/2n$, half that of $\\bar{X}_2$.', 'More observations, smaller variance of the mean. Throwing away half the data doubles the variance.'),
        no('$\\bar{X}_2$: fewer values means less chance of including an odd one.', 'Fewer values means more, not less, sample-to-sample variation. $V(\\bar{X}) = \\sigma^2/n$ shrinks with $n$.'),
        no('They are equally good because both are unbiased.', 'Unbiasedness alone does not rank estimators. Variance does.'),
      ], 'Homework 3, Problem 1. Unbiased estimators are ranked by variance, and the variance of a mean falls as $1/n$.'),
    ]),

    unit('u3', 'Standard error', [
      eq('The standard error of an estimator', `${sym('se', '\\sigma_{\\hat{\\Theta}}')} = \\sqrt{${sym('V', 'V(\\hat{\\Theta})')}}, \\qquad \\sigma_{\\bar{X}} = \\frac{${sym('sig', '\\sigma')}}{\\sqrt{${sym('n', 'n')}}}, \\qquad ${sym('hse', '\\hat{\\sigma}_{\\bar{X}}')} = \\frac{s}{\\sqrt{n}}`, [
        { k: 'se', tex: '\\sigma_{\\hat{\\Theta}}', name: 'the standard error: the standard deviation of the estimator\'s sampling distribution', note: 'It measures how much the estimate would move if you took another sample.' },
        { k: 'V', tex: 'V(\\hat{\\Theta})', name: 'the variance of the estimator' },
        { k: 'sig', tex: '\\sigma', name: 'the population standard deviation of a single observation' },
        { k: 'n', tex: 'n', name: 'the sample size; the square root means four times the data halves the standard error' },
        { k: 'hse', tex: '\\hat{\\sigma}_{\\bar{X}}', name: 'the estimated standard error: the same formula with $s$ in place of the unknown $\\sigma$' },
      ], 'Read it as: **the standard error of the mean is the spread of one observation divided by root $n$.** Report an estimate together with its standard error: $41.924 \\pm 0.090$ says both the value and how sure you are.'),
      worked('Example 5-2: thermal conductivity of Armco iron', 'Ten measurements of thermal conductivity, in Btu/hr-ft-°F, at 100°F and 550 W: 41.60, 41.48, 42.34, 41.95, 41.86, 42.18, 41.72, 42.26, 41.81, 42.04. Estimate the mean and report its standard error.',
        [g('sum', 'sum of the ten', cond.reduce((a, b) => a + b, 0), '', n(cond.reduce((a, b) => a + b, 0), 2)), g('n', 'n', 10), g('s', 'sample standard deviation', cSd, '', n(cSd, 3))],
        [
          step('The point estimate of $\\mu$ is the sample mean.', `\\bar{x} = \\frac{{{sum}}}{{{n}}} = {{xbar}}`, res('xbar', 'estimate of the mean', cMean, '', n(cMean, 3))),
          step('$\\sigma$ is unknown, so use $s$ for the standard error.', `\\hat{\\sigma}_{\\bar{X}} = \\frac{{{s}}}{\\sqrt{{{n}}}} = {{se}}`, res('se', 'estimated standard error', cSe, '', n(cSe, 4))),
          step('Two standard errors on either side, if conductivity is roughly normal.', `{{xbar}} \\pm 2\\,({{se}}) = {{xbar}} \\pm {{two}}`, res('two', 'two standard errors', 2 * cSe, '', n(2 * cSe, 4))),
        ],
        '**Meaning:** the standard error is about 0.2 percent of the mean, a precise estimate. The true mean is very likely between 41.74 and 42.10. (The slide prints 0.1796 and then 0.1756 in the interval; 0.1796 is the correct figure.)'),
      explore('Interrogate the standard error', 'Change the sample size and the measurement scatter. Watch the standard error of the mean.', [
        { k: 'n', label: 'sample size $n$', min: 1, max: 100, step: 1, value: 10, dp: 0 },
        { k: 's', label: 'scatter of one measurement $s$', min: 0.05, max: 1, step: 0.01, value: 0.284, dp: 3 },
      ], p => {
        const ns = range(1, 100); const se = p.s / Math.sqrt(p.n);
        return {
          plot: { kind: 'curve', curves: [{ x: ns, y: ns.map(k => p.s / Math.sqrt(k)) }], points: [{ x: p.n, y: se, label: se.toFixed(4) }], xlabel: 'sample size n', ylabel: 'standard error s/√n', xlim: [0, 101], ymax: 1.05 },
          readouts: [{ label: 'standard error $s/\\sqrt{n}$', value: se.toFixed(4) }, { label: 'as a percentage of 41.924', value: (100 * se / 41.924).toFixed(2) + '%' }, { label: '$n$ needed to halve it', value: String(4 * p.n) }],
          lines: ['The curve falls fast at first and then flattens. Going from 10 to 40 measurements halves the standard error; going from 40 to 70 cuts it by only a quarter.'],
        };
      }, [
        { q: 'When is the standard error zero?', a: 'Only if $s = 0$, every measurement identical, or in the limit of infinite $n$. Neither happens. Averaging reduces the error but never removes it.', set: { s: 0.05 } },
        { q: 'What does $n = 1$ mean?', a: 'The standard error equals $s$: a single measurement is as uncertain as the scatter itself. There is nothing to average.', set: { n: 1 } },
        { q: 'Which is cheaper: halving $s$ or quadrupling $n$?', a: 'They have the same effect on the standard error. A better instrument can be worth more than many repeated measurements with a poor one.' },
      ]),
      numq('Oxide thickness was measured on 24 wafers with sample standard deviation 9.08 angstrom. What is the estimated standard error of the mean thickness? Give two decimals.', S.sd(oxide) / Math.sqrt(24), 0.03, 'Å', 'Divide by root 24.', [`$\\hat{\\sigma}_{\\bar{X}} = ${S.sd(oxide).toFixed(2)}/\\sqrt{24} = ${(S.sd(oxide) / Math.sqrt(24)).toFixed(3)}$`], { dp: 2 }),
    ]),

    unit('u4', 'Mean square error', [
      eq('Mean square error and relative efficiency', `${sym('mse', '\\mathrm{MSE}(\\hat{\\Theta})')} = E(\\hat{\\Theta} - \\theta)^2 = ${sym('var', 'V(\\hat{\\Theta})')} + ${sym('b2', '(\\text{bias})^2')}, \\qquad \\text{relative efficiency} = \\frac{\\mathrm{MSE}(\\hat{\\Theta}_1)}{\\mathrm{MSE}(\\hat{\\Theta}_2)}`, [
        { k: 'mse', tex: '\\mathrm{MSE}', name: 'the mean square error: the average squared distance from the estimator to the truth', note: 'Equation (7-3). It charges for being off-centre and for being spread out.' },
        { k: 'var', tex: 'V(\\hat{\\Theta})', name: 'the variance: the spread part' },
        { k: 'b2', tex: '(\\text{bias})^2', name: 'the bias squared: the off-centre part; zero for an unbiased estimator' },
      ], 'Read it as: **error comes from two sources, spread and bias, and MSE adds them.** Equation (7-4) compares two estimators by the ratio of their MSEs; below 1 means the first is more efficient. A slightly biased estimator with a much smaller variance can win.'),
      text('A biased estimator can be better', [
        'Figure 5-2: estimator 1 is biased, its centre sits a little to the right of $\\theta$, but its distribution is narrow. Estimator 2 is unbiased but wide.',
        'Most samples from estimator 1 land closer to $\\theta$ than most samples from estimator 2. Its mean square error is smaller.',
        'In this course we mostly use unbiased estimators, but mean square error is the fairer scorecard.',
      ], { fig: { spec: { kind: 'curve', curves: [{ x: linspace(-4, 4, 240), y: linspace(-4, 4, 240).map(x => normPdf(x, 0.5, 0.5)) }, { x: linspace(-4, 4, 240), y: linspace(-4, 4, 240).map(x => normPdf(x, 0, 1.6)), alt: true }], marks: [{ x: 0, label: 'θ' }, { x: 0.5, label: 'E(Θ̂₁)' }], xlabel: 'value of the estimator', ylabel: 'sampling density', ymax: 0.9 }, cap: 'Figure 5-2. A biased estimator (solid) with smaller variance than an unbiased one (dashed).' } }),
      numq('Estimator A has variance 4 and no bias. Estimator B has variance 1 and bias 1. Which has the smaller mean square error? Enter its MSE.', 2, 0.01, '', 'MSE = variance + bias squared.', ['A: $4 + 0^2 = 4$', 'B: $1 + 1^2 = 2$', 'B wins despite the bias; the relative efficiency of A to B is $4/2 = 2$.'], { dp: 0 }),
    ]),

    unit('u5', 'Method of moments and maximum likelihood', [
      text('Two ways to build an estimator', [
        'So far the estimators were obvious: $\\bar{X}$ for $\\mu$. For other parameters we need a recipe. Two recipes produce most of the estimators in use.',
        '**Method of moments:** the $k$-th population moment is $E(X^k)$; the $k$-th sample moment is $(1/n)\\sum X_i^k$. Set the first $m$ population moments equal to the first $m$ sample moments and solve for the $m$ unknown parameters.',
        { eg: 'Guessing a town\'s average height from the average of 30 people, and its spread from their spread: matching the sample\'s numbers to the population\'s is the method of moments.' },
        'Example 5-4, normal: $E(X) = \\mu$ and $E(X^2) = \\mu^2 + \\sigma^2$. Solving gives $\\hat{\\mu} = \\bar{X}$ and $\\hat{\\sigma}^2 = (1/n)\\sum (X_i - \\bar{X})^2$, with divisor $n$, so this one is biased.',
      ]),
      eq('The likelihood function', `${sym('L', 'L(\\theta)')} = ${sym('prod', 'f(x_1;\\theta)\\, f(x_2;\\theta) \\cdots f(x_n;\\theta)')}, \\qquad ${sym('mle', '\\hat{\\theta} = \\arg\\max_\\theta L(\\theta)')}`, [
        { k: 'L', tex: 'L(\\theta)', name: 'the likelihood: the probability (or density) of the data we actually saw, viewed as a function of the unknown parameter' },
        { k: 'prod', tex: 'f(x_1;\\theta)\\cdots', name: 'the product over the observations, because they are independent', note: 'The $x_i$ are now fixed numbers. Only $\\theta$ varies.' },
        { k: 'mle', tex: '\\arg\\max L', name: 'the maximum likelihood estimator: the value of $\\theta$ that makes the observed data most probable', note: 'Usually found by maximising $\\ln L$, which turns the product into a sum.' },
      ], 'Read it as: **choose the parameter value under which what we saw was most likely.** Equation (7-5). For large samples the MLE is approximately unbiased, has nearly the smallest possible variance, and is approximately normal.'),
      worked('Example 5-6: maximum likelihood for a proportion', 'Each observation is a Bernoulli trial: $f(x; p) = p^x(1-p)^{1-x}$ for $x = 0$ or $1$. A sample of $n$ trials has $\\sum x_i$ successes. Find the maximum likelihood estimator of $p$.',
        [g('n', 'trials', 'n'), g('k', 'successes', '\\textstyle\\sum x_i')],
        [
          step('Multiply the pmf over the sample: each success contributes $p$, each failure $1 - p$.', `L(p) = \\prod_{i=1}^{n} p^{x_i}(1-p)^{1-x_i} = p^{\\,{{k}}}\\,(1-p)^{\\,{{n}} - {{k}}}`),
          step('Take logarithms: products become sums, powers become multipliers.', `\\ln L(p) = {{k}}\\,\\ln p + ({{n}} - {{k}})\\ln(1-p)`),
          step('Differentiate with respect to $p$ and set to zero.', `\\frac{d \\ln L}{dp} = \\frac{{{k}}}{p} - \\frac{{{n}} - {{k}}}{1-p} = 0`),
          step('Solve: cross-multiply and collect $p$.', `\\hat{p} = \\frac{{{k}}}{{{n}}} = \\frac{1}{n}\\sum_{i=1}^{n} x_i`),
        ],
        '**Meaning:** the most likely value of $p$ is the fraction of successes observed. The obvious estimator is also the maximum likelihood one. Example 5-9 does the same for the normal and finds $\\hat{\\mu} = \\bar{X}$ and $\\hat{\\sigma}^2 = \\frac{1}{n}\\sum(X_i - \\bar{X})^2$, the moment estimators again.'),
      explore('Interrogate the likelihood', 'Seven trials gave 2 successes. Slide $p$ and watch the likelihood of that outcome. The peak is the MLE.', [
        { k: 'p', label: 'candidate value of $p$', min: 0.01, max: 0.99, step: 0.01, value: 0.4 },
      ], p => {
        const k = 2, N = 7; const ps = linspace(0.001, 0.999, 240); const L = q => Math.pow(q, k) * Math.pow(1 - q, N - k);
        return {
          plot: { kind: 'curve', x: ps, y: ps.map(L), points: [{ x: p.p, y: L(p.p), label: L(p.p).toExponential(2) }], marks: [{ x: k / N, label: 'p̂ = 2/7' }], xlabel: 'p', ylabel: 'L(p) = p²(1−p)⁵', ymax: L(k / N) * 1.15 },
          readouts: [{ label: '$L(p) = p^2(1-p)^5$', value: L(p.p).toExponential(3) }, { label: 'maximum at $2/7$', value: (2 / 7).toFixed(4) }, { label: '$\\ln L(p)$', value: Math.log(L(p.p)).toFixed(3) }],
          lines: ['The curve is the probability of seeing exactly these 2 successes in 7 trials, for each possible $p$. It peaks at $2/7$.'],
        };
      }, [
        { q: 'When is the likelihood zero?', a: 'At $p = 0$ (two successes would be impossible) and at $p = 1$ (five failures would be impossible). Any data with both outcomes rules out both extremes.', set: { p: 0.01 } },
        { q: 'Why is the peak so flat?', a: 'Seven trials carry little information. Figure 5-3 shows the same for an exponential model: with $n = 40$ the peak is far sharper than with $n = 8$. A sharp peak means a precise estimate.' },
      ]),
      mc('For a normal sample, the maximum likelihood estimator of $\\sigma^2$ divides by $n$, while $S^2$ divides by $n - 1$. Which statement is right?', [
        ok('The MLE is biased for $\\sigma^2$, but the bias vanishes as $n$ grows.', 'Its expectation is $\\big((n-1)/n\\big)\\,\\sigma^2$. For $n = 100$ that is $0.99\\,\\sigma^2$: approximately unbiased, as the MLE properties promise.'),
        no('The MLE is unbiased and $S^2$ is biased.', 'The other way round. Example 5-1 showed $E(S^2) = \\sigma^2$.'),
        no('They are the same estimator.', 'They differ by the factor $(n-1)/n$.'),
      ], 'Maximum likelihood gives good estimators in large samples; for small samples a correction like $n - 1$ can matter.'),
    ]),

    unit('u6', 'The central limit theorem', [
      text('Averages are normal', [
        'Throw one die: the score is uniform on 1 to 6. Average two dice: the distribution is a triangle peaked at 3.5. Average five: a bell. Average ten: a narrower bell.',
        'That is the **central limit theorem** at work. Whatever the shape of the population, the average of a large enough sample has approximately a normal distribution.',
        { eg: 'One die is flat: every face equally likely. The average of 30 rolls is bell-shaped around 3.5. Averages become normal whatever shape they start from.' },
      ], { fig: { spec: { kind: 'curve', curves: [1, 2, 5, 10].map((k, i) => ({ x: diceAvg(k).map(p => p.x), y: diceAvg(k).map(p => p.y * (i === 0 ? 1 : 1)), alt: i % 2 === 1 })), xlabel: 'average score', ylabel: 'probability', xlim: [1, 6], ymax: 0.2, notes: [{ x: 1.1, y: 0.19, text: 'one die: flat · two: triangle · five and ten: bells, narrowing' }] }, cap: 'Figure 5-6. Distribution of the average score from 1, 2, 5 and 10 dice (exact probabilities).' } }),
      eq('The central limit theorem', `${sym('Z', 'Z')} = \\frac{${sym('xbar', '\\bar{X}')} - ${sym('mu', '\\mu')}}{${sym('se', '\\sigma/\\sqrt{n}')}} \\;\\longrightarrow\\; N(0, 1) \\quad \\text{as } n \\to \\infty`, [
        { k: 'Z', tex: 'Z', name: 'the standardised sample mean' },
        { k: 'xbar', tex: '\\bar{X}', name: 'the mean of a random sample of size $n$ from any population with finite variance' },
        { k: 'mu', tex: '\\mu', name: 'the population mean: the sample mean is centred on it' },
        { k: 'se', tex: '\\sigma/\\sqrt{n}', name: 'the standard error of the mean: the spread of $\\bar{X}$', note: 'This is the same $\\sigma/\\sqrt{n}$ as before. The theorem adds the shape: normal.' },
      ], 'Read it as: **the sample mean is approximately normal with mean $\\mu$ and standard deviation $\\sigma/\\sqrt{n}$, whatever the population looks like.** Equation (7-6). If the population is itself normal, this holds exactly for every $n$. Otherwise $n \\ge 30$ is usually enough.', {
        after: ['For two independent samples, Equation (7-9): $\\bar{X}_1 - \\bar{X}_2$ is approximately normal with mean $\\mu_1 - \\mu_2$ and variance $\\sigma_1^2/n_1 + \\sigma_2^2/n_2$.'],
      }),
      worked('Example 5-13: the average of 25 resistors', 'Resistors have mean 100 ohms and standard deviation 10 ohms, normally distributed. What is the probability that the average of 25 resistors is below 95 ohms?',
        [g('mu', 'population mean', 100, 'Ω'), g('sig', 'population sd', 10, 'Ω'), g('n', 'sample size', 25), g('x', 'threshold', 95, 'Ω')],
        [
          step('The sampling distribution of $\\bar{X}$: normal, centred on 100, with standard error $\\sigma/\\sqrt{n}$.', `\\sigma_{\\bar{X}} = \\frac{{{sig}}}{\\sqrt{{{n}}}} = {{se}}`, res('se', 'standard error', resSe, 'Ω')),
          step('Standardise the threshold with the standard error, not with $\\sigma$.', `z = \\frac{{{x}} - {{mu}}}{{{se}}} = {{z}}`, res('z', 'z-value', resZ, '', n(resZ, 1))),
          step('Read the table.', `P(\\bar{X} < {{x}}) = \\Phi({{z}}) = {{p}}`, res('p', 'probability', resP, '', n(resP, 4))),
        ],
        '**Meaning:** a single resistor is below 95 ohms about 31 percent of the time ($z = -0.5$). The average of 25 is below 95 only 0.6 percent of the time. Averaging makes the result far more predictable.'),
      explore('Interrogate the sampling distribution of the mean', 'Change the sample size. The dashed curve is one resistor; the solid curve is the average of $n$. The shaded area is $P(\\bar{X} < 95)$.', [
        { k: 'n', label: 'sample size $n$', min: 1, max: 100, step: 1, value: 25, dp: 0 },
      ], p => {
        const se = 10 / Math.sqrt(p.n); const xs = linspace(70, 130, 300); const z = (95 - 100) / se;
        return {
          plot: { kind: 'curve', curves: [{ x: xs, y: xs.map(x => normPdf(x, 100, se)) }, { x: xs, y: xs.map(x => normPdf(x, 100, 10)), alt: true }], shade: [70, 95], marks: [{ x: 95, label: '95 Ω' }], xlabel: 'average resistance (Ω)', ylabel: 'density', ymax: 0.42 },
          readouts: [{ label: 'standard error $10/\\sqrt{n}$', value: se.toFixed(3) }, { label: '$z = (95 - 100)/\\sigma_{\\bar{X}}$', value: z.toFixed(2) }, { label: '$P(\\bar{X} < 95)$', value: Phi(z).toFixed(5) }],
          lines: ['Shading sits under the solid curve, the distribution of the average. As $n$ grows, the solid curve narrows and the shaded tail vanishes.'],
        };
      }, [
        { q: 'When are the two curves the same?', a: 'At $n = 1$: the average of one resistor is that resistor. $P = \\Phi(-0.5) = 0.3085$.', set: { n: 1 } },
        { q: 'When does the tail probability become negligible?', a: 'By $n = 100$, $z = -5$ and the probability is under $10^{-6}$. An average of 100 resistors essentially never falls below 95.', set: { n: 100 } },
        { q: 'What does the theorem not say?', a: 'It says nothing about a single observation. Individual resistors keep their full spread of 10 ohms no matter how many you average.' },
      ]),
      numq('Carpet fibre tensile strength is normal with mean 75.5 psi and standard deviation 3.5 psi. For a sample of 6 specimens, what is $P(\\bar{X} > 75.75)$? Give four decimals.', 1 - Phi((75.75 - 75.5) / (3.5 / Math.sqrt(6))), 0.0005, '', 'Standard error $3.5/\\sqrt{6} = 1.429$; $z = 0.25/1.429 = 0.175$.', [`$\\sigma_{\\bar{X}} = 3.5/\\sqrt{6} = ${(3.5 / Math.sqrt(6)).toFixed(4)}$`, `$z = (75.75 - 75.5)/${(3.5 / Math.sqrt(6)).toFixed(4)} = ${((75.75 - 75.5) / (3.5 / Math.sqrt(6))).toFixed(3)}$`, `$P = 1 - \\Phi(${((75.75 - 75.5) / (3.5 / Math.sqrt(6))).toFixed(3)}) = ${(1 - Phi((75.75 - 75.5) / (3.5 / Math.sqrt(6)))).toFixed(4)}$`], { dp: 4 }),
    ]),
  ],

  problems: [
    problem('Two estimators of the mean', 'Homework 3, Problem 2', 'A random sample $X_1, \\ldots, X_7$ has mean $\\mu$ and variance $\\sigma^2$. Consider $\\hat{\\Theta}_1 = (X_1 + \\cdots + X_7)/7$ and $\\hat{\\Theta}_2 = (2X_1 - X_6 + X_4)/2$.', [
      part('(a) Is either estimator unbiased?', ['$E(\\hat{\\Theta}_1) = 7\\mu/7 = \\mu$', '$E(\\hat{\\Theta}_2) = (2\\mu - \\mu + \\mu)/2 = \\mu$'], 'Both are unbiased'),
      part('(b) Which is best, and in what sense?', ['$V(\\hat{\\Theta}_1) = 7\\sigma^2/49 = \\sigma^2/7$', '$V(\\hat{\\Theta}_2) = (4 + 1 + 1)\\sigma^2/4 = 1.5\\sigma^2$'], '$\\hat{\\Theta}_1$: its variance is 10.5 times smaller, so it has the smaller mean square error'),
    ]),
    problem('Connector pull-off force', 'Homework 3, Problem 3', 'Twenty-six pull-off forces in pounds: ' + pullHW.join(', ') + '.', [
      part('(a) Point estimate of the mean, and which estimator', [`$\\bar{x} = ${pullHW.reduce((a, b) => a + b, 0).toFixed(1)}/26$`, 'The sample mean: unbiased, and the MVUE if the population is normal.'], `${S.mean(pullHW).toFixed(3)} lb`),
      part('(b) Point estimate of the value separating the weakest 50 percent', [`Sorted, the 13th and 14th values are ${S.sorted(pullHW)[12]} and ${S.sorted(pullHW)[13]}`], `median ${S.median(pullHW).toFixed(2)} lb`),
      part('(c) Point estimates of the variance and standard deviation', [`$s^2 = ${pullHW.reduce((a, x) => a + (x - S.mean(pullHW)) ** 2, 0).toFixed(3)}/25$`], `s² = ${S.variance(pullHW).toFixed(4)} lb², s = ${S.sd(pullHW).toFixed(4)} lb`),
      part('(d) Standard error of the mean, and its meaning', [`$s/\\sqrt{26} = ${S.sd(pullHW).toFixed(4)}/5.099$`, 'If the experiment were repeated, the sample mean would typically differ from the true mean by about this much.'], `${(S.sd(pullHW) / Math.sqrt(26)).toFixed(4)} lb`),
      part('(e) Point estimate of the proportion below 73 pounds', [`Count below 73: ${pullHW.filter(x => x < 73).length} of 26`], `${pullHW.filter(x => x < 73).length}/26 = ${(pullHW.filter(x => x < 73).length / 26).toFixed(4)}`),
    ]),
    problem('Oxide thickness of wafers', 'Homework 3, Problem 4', 'Twenty-four thicknesses in angstrom: ' + oxide.join(', ') + '.', [
      part('(a) Mean', [`$\\bar{x} = ${oxide.reduce((a, b) => a + b, 0)}/24$`], `${S.mean(oxide).toFixed(2)} Å`),
      part('(b) Standard deviation', [`$s^2 = ${oxide.reduce((a, x) => a + (x - S.mean(oxide)) ** 2, 0).toFixed(2)}/23 = ${S.variance(oxide).toFixed(3)}$`], `s = ${S.sd(oxide).toFixed(3)} Å`),
      part('(c) Standard error of the mean', [`$${S.sd(oxide).toFixed(3)}/\\sqrt{24}$`], `${(S.sd(oxide) / Math.sqrt(24)).toFixed(3)} Å`),
      part('(d) Median', [`12th and 13th ordered values: ${S.sorted(oxide)[11]} and ${S.sorted(oxide)[12]}`], `${S.median(oxide).toFixed(1)} Å`),
      part('(e) Proportion above 430 angstrom', [`Count above 430: ${oxide.filter(x => x > 430).length}`], `${oxide.filter(x => x > 430).length}/24 = ${(oxide.filter(x => x > 430).length / 24).toFixed(4)}`),
    ]),
    problem('The midrange as an estimator', 'Homework 3, Problem 5', 'For a normal sample, is $(X_{\\min} + X_{\\max})/2$ unbiased for $\\mu$, what is its standard error, and is it preferable to $\\bar{X}$?', [
      part('(a) Unbiased?', ['The normal distribution is symmetric about $\\mu$, so $X_{\\min}$ sits below $\\mu$ by the same expected amount that $X_{\\max}$ sits above it.'], 'Yes, by symmetry'),
      part('(b) Standard error', ['It depends on the distribution of the extremes, which has no simple closed form; it must be found from order-statistics theory or simulation. It is larger than $\\sigma/\\sqrt{n}$ for every $n > 2$.'], 'No closed form; larger than that of the mean'),
      part('(c) Preferable to $\\bar{X}$?', ['$\\bar{X}$ is the MVUE for $\\mu$ under normality (Theorem 5-1).'], 'No; the sample mean has the smaller variance'),
    ]),
    problem('PVC pipe diameter', 'Homework 3, Problem 6', 'Diameter has mean 1.01 inch and standard deviation 0.003 inch. For $n = 9$, find $P(1.009 < \\bar{X} < 1.012)$.', [
      part('Solution', ['$\\sigma_{\\bar{X}} = 0.003/3 = 0.001$', '$z_1 = (1.009 - 1.01)/0.001 = -1$, $z_2 = (1.012 - 1.01)/0.001 = 2$', `$\\Phi(2) - \\Phi(-1) = ${Phi(2).toFixed(5)} - ${Phi(-1).toFixed(5)}$`], `${(Phi(2) - Phi(-1)).toFixed(4)}`),
    ]),
    problem('Carpet fibre tensile strength', 'Homework 3, Problem 7', 'Strength is normal with mean 75.5 psi and standard deviation 3.5 psi. For $n = 6$, find $P(\\bar{X} > 75.75)$.', [
      part('Solution', [`$\\sigma_{\\bar{X}} = 3.5/\\sqrt{6} = ${(3.5 / Math.sqrt(6)).toFixed(4)}$`, `$z = 0.25/${(3.5 / Math.sqrt(6)).toFixed(4)} = ${(0.25 / (3.5 / Math.sqrt(6))).toFixed(3)}$`], `${(1 - Phi(0.25 / (3.5 / Math.sqrt(6)))).toFixed(4)}`),
    ]),
    problem('Concrete compressive strength', 'Homework 3, Problem 8', 'Strength is normal with mean 2500 psi and standard deviation 50 psi. For $n = 5$, find $P(2499 < \\bar{X} < 2510)$.', [
      part('Solution', [`$\\sigma_{\\bar{X}} = 50/\\sqrt{5} = ${(50 / Math.sqrt(5)).toFixed(3)}$`, `$z_1 = -1/${(50 / Math.sqrt(5)).toFixed(3)} = ${(-1 / (50 / Math.sqrt(5))).toFixed(4)}$, $z_2 = 10/${(50 / Math.sqrt(5)).toFixed(3)} = ${(10 / (50 / Math.sqrt(5))).toFixed(4)}$`], `${(Phi(10 / (50 / Math.sqrt(5))) - Phi(-1 / (50 / Math.sqrt(5)))).toFixed(4)}`),
    ]),
  ],
};
