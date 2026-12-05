import { S, sym, n, g, res, step, text, eq, worked, explore, mc, numq, ok, no, unit, problem, part, range, sci } from './kit.js';

// --- numbers used in this topic, all computed ---
const geo = x => Math.pow(0.99, x - 1) * 0.01;                 // Example 3-5
const p0 = (800 / 850) * (799 / 849), p1 = 2 * (800 / 850) * (50 / 849), p2 = (50 / 850) * (49 / 849); // Example 3-8
const msgX = [10, 11, 12, 13, 14, 15], msgF = [0.08, 0.15, 0.30, 0.20, 0.20, 0.07]; // Example 3-11
const msgMean = msgX.reduce((a, x, i) => a + x * msgF[i], 0);
const msgEx2 = msgX.reduce((a, x, i) => a + x * x * msgF[i], 0);
const msgVar = msgEx2 - msgMean * msgMean;
const b18 = x => S.binomPmf(x, 18, 0.1); // Example 3-18
const pAtLeast4 = 1 - (b18(0) + b18(1) + b18(2) + b18(3));
const p3to6 = b18(3) + b18(4) + b18(5) + b18(6);
const pois12 = S.poissonPmf(12, 10), pois0 = S.poissonPmf(0, 10), poisLe12 = S.poissonCdf(12, 10); // Example 3-33

export default {
  id: 't2', number: 2, title: 'Discrete probability distributions', subtitle: 'Counting outcomes: pmf, cdf, mean, variance, binomial, Poisson', color: '#0072B2',
  story: 'You are counting things that go wrong: contaminated wafers, defective springs, particles on a disk. The counts need a model before you can set a limit.',
  intro: [
    'A discrete random variable counts something: lines in use, defective parts in a sample, flaws in a metre of wire. Its distribution lists every value it can take and how likely each one is.',
    'This topic follows Chapter 3 of Montgomery and Runger. Two distributions carry most of the engineering load: the binomial, for counting successes in a fixed number of trials, and the Poisson, for counting events in a fixed interval.'
  ],
  units: [
    unit('u1', 'Random variables', [
      text('What a random variable is', [
        'A **random variable** is a function that assigns a real number to each outcome of a random experiment.',
        { eg: 'The number of emails waiting when you open your inbox: a number you cannot know in advance, but you can say how often each value tends to happen.' },
        'It is written with an uppercase letter, $X$. After the experiment, the measured value is written in lowercase, for example $x = 70$ milliamperes.',
        'The capital letter is the question. The small letter is one answer.',
      ]),
      text('Discrete or continuous', [
        'A **discrete** random variable has a finite, or countably infinite, set of possible values. You can list them.',
        { eg: 'The number of people in a lift is discrete: 0, 1, 2, never 2.5. The time you wait for the lift is continuous: 37.2 seconds, or any value in between.' },
        'A **continuous** random variable takes values in an interval of real numbers. Between any two values there is always another.',
        'Discrete: number of scratches on a surface, number of bits received in error, number of lines in use. Continuous: current, length, pressure, temperature, time, voltage, weight.',
      ]),
      text('Example 3-1: a telephone system', [
        'A voice communication system for a business has 48 external lines. At a given moment some of the lines are in use.',
        'Let $X$ be the number of lines in use. Then $X$ can be any integer from 0 to 48. That is a discrete random variable.',
        'If the system is observed and 10 lines are in use, then $x = 10$.',
      ]),
      mc('Which of these is a discrete random variable?', [
        ok('The number of transmitted bits received in error out of 1000.', 'It is a count. Its possible values are the integers 0 to 1000, and you can list them.'),
        no('The temperature of a reactor at noon.', 'Temperature takes any value in an interval. It is continuous.'),
        no('The time until a pump fails.', 'Time is measured on a continuous scale, so this is a continuous random variable.'),
      ], 'If you count it, it is discrete. If you measure it on a scale, it is continuous.'),
    ]),

    unit('u2', 'The probability mass function', [
      text('Probability at points', [
        'For a discrete random variable, all the probability sits on separate points, like point loads on a beam.',
        'The function that gives the probability at each point is the **probability mass function**, written $f(x)$.',
        { eg: 'A die: each face has probability one sixth. The list of every value with its probability is the pmf.' },
        'Here is one: the number of bits in error out of four transmitted, when each bit has a 10 percent chance of error.',
      ], { fig: { spec: { kind: 'bars', x: [0, 1, 2, 3, 4], y: [0.6561, 0.2916, 0.0486, 0.0036, 0.0001], xlabel: 'x, bits in error', ylabel: 'f(x)', hi: [0, 1, 2, 3, 4] }, cap: 'Figure 3-1. Probability distribution for bits in error. The five heights add to 1.' } }),
      eq('Definition of a probability mass function', `${sym('f', 'f(x_i)')} = ${sym('P', 'P(X = x_i)')}, \\qquad ${sym('ge', 'f(x_i) \\ge 0')}, \\qquad ${sym('sum', '\\sum_{i=1}^{n} f(x_i) = 1')}`, [
        { k: 'f', tex: 'f(x_i)', name: 'the probability mass function evaluated at the value $x_i$' },
        { k: 'P', tex: 'P(X = x_i)', name: 'the probability that the random variable equals exactly $x_i$', note: 'The pmf is just this probability, written as a function of the value.' },
        { k: 'ge', tex: 'f(x_i) \\ge 0', name: 'no probability is negative' },
        { k: 'sum', tex: '\\sum f(x_i) = 1', name: 'the probabilities over all possible values add up to 1', note: 'Something must happen. The whole beam carries a total load of 1.' },
      ], 'Read it as: **the pmf at a value is the probability of that value**; it is **never negative**, and **all the values together carry probability 1**. Equation (3-1).'),
      worked('Example 3-5: wafers until the first contaminated one', 'Each semiconductor wafer has probability 0.01 of carrying a large particle, independently. Let $X$ be the number of wafers analysed until the first one with a particle is found. Build the pmf.',
        [g('p', 'probability a wafer has a particle', 0.01), g('q', 'probability it does not', 0.99)],
        [
          step('The first wafer is contaminated: one event.', `P(X = 1) = {{p}} = {{f1}}`, res('f1', 'P(X = 1)', geo(1))),
          step('The first wafer is clean and the second is contaminated: two independent events, so multiply.', `P(X = 2) = {{q}} \\times {{p}} = {{f2}}`, res('f2', 'P(X = 2)', geo(2))),
          step('Two clean wafers, then a contaminated one.', `P(X = 3) = {{q}} \\times {{q}} \\times {{p}} = {{f3}}`, res('f3', 'P(X = 3)', geo(3), '', n(geo(3), 6))),
          step('The pattern: $x - 1$ clean wafers, each with probability 0.99, then one contaminated wafer.', `f(x) = P(X = x) = {{q}}^{\\,x-1}\\,({{p}}), \\qquad x = 1, 2, 3, \\ldots`),
        ],
        '**Meaning:** the probabilities fall by a factor 0.99 each step and never quite reach zero. Every $f(x)$ is positive, and the whole list sums to 1. This is a **geometric** random variable.'),
      explore('Interrogate the geometric pmf', 'Change the chance of a particle on one wafer. Watch how the probability spreads out over the number of wafers.', [
        { k: 'p', label: 'probability of a particle on one wafer, $p$', min: 0.01, max: 0.9, step: 0.01, value: 0.1 },
      ], p => {
        const xs = range(1, 30); const ys = xs.map(x => Math.pow(1 - p.p, x - 1) * p.p);
        const mean = 1 / p.p;
        return {
          plot: { kind: 'bars', x: xs, y: ys, xlabel: 'x, wafers analysed until the first particle', ylabel: 'f(x)', hi: [0], ymax: Math.max(0.3, p.p * 1.15) },
          readouts: [{ label: '$f(1) = p$', value: p.p.toFixed(2) }, { label: '$f(2) = (1-p)\\,p$', value: ((1 - p.p) * p.p).toFixed(4) }, { label: 'ratio of each bar to the one before, $1 - p$', value: (1 - p.p).toFixed(2) }, { label: 'expected number of wafers, $1/p$', value: mean.toFixed(1) }],
          lines: ['Each bar is the previous bar times $(1 - p)$. Small $p$ means a slow decay and a long wait. Large $p$ means the first wafer is almost always the one.'],
        };
      }, [
        { q: 'When is $f(1)$ equal to 1?', a: 'Only when $p = 1$: every wafer has a particle, so the first one always does. Then every other $f(x)$ is zero. The slider stops at 0.9; watch $f(1)$ climb toward 1.', set: { p: 0.9 } },
        { q: 'When is $f(1)$ nearly zero?', a: 'When $p$ is tiny. The probability is spread thinly over many wafers. No single bar is tall, but they still add to 1.', set: { p: 0.01 } },
        { q: 'What does $(1 - p)^{x-1}$ do?', a: 'It is the probability of $x - 1$ clean wafers in a row. It can only shrink the result, and it never reaches zero for $p < 1$.' },
      ]),
      mc('A pmf must satisfy two conditions. A student proposes $f(1) = 0.5,\\ f(2) = 0.3,\\ f(3) = 0.3$. What is wrong?', [
        ok('The values add to 1.1, not 1.', '0.5 + 0.3 + 0.3 = 1.1. The total probability over all values must be exactly 1.'),
        no('A pmf cannot have repeated values.', 'Two values may share the same probability. Example 3-13 gives ten values the same probability 0.1.'),
        no('Nothing. It is a valid pmf.', 'Add the three numbers: they exceed 1, which no pmf can do.'),
      ], 'Non-negative, and summing to 1. Those are the two tests to run on any proposed pmf.'),
    ]),

    unit('u3', 'The cumulative distribution function', [
      eq('Definition of the cumulative distribution function', `${sym('F', 'F(x)')} = ${sym('P', 'P(X \\le x)')} = ${sym('sum', '\\sum_{x_i \\le x} f(x_i)')}`, [
        { k: 'F', tex: 'F(x)', name: 'the cumulative distribution function at $x$, written with a capital F' },
        { k: 'P', tex: 'P(X \\le x)', name: 'the probability that the random variable is at most $x$', note: 'Less than or equal. The value $x$ itself is included.' },
        { k: 'sum', tex: '\\sum_{x_i \\le x} f(x_i)', name: 'add up the pmf at every possible value up to and including $x$' },
      ], 'Read it as: **the cdf at $x$ is the probability of landing at or below $x$**, found by **adding the pmf from the left**. It starts at 0, never decreases, and ends at 1. Equation (3-2).', {
        after: ['Two consequences you will use constantly: $P(X > x) = 1 - F(x)$, and $P(a < X \\le b) = F(b) - F(a)$.'],
      }),
      worked('Example 3-8: nonconforming parts in a sample of two', 'A day\'s production of 850 parts contains 50 that do not conform. Two parts are drawn at random without replacement. Let $X$ be the number of nonconforming parts in the sample. Find the cdf.',
        [g('N', 'parts in the batch', 850), g('D', 'nonconforming', 50), g('G', 'conforming', 800)],
        [
          step('Both parts conform. The second draw has one fewer good part and one fewer part in total.', `P(X = 0) = \\frac{{{G}}}{{{N}}} \\cdot \\frac{799}{849} = {{p0}}`, res('p0', 'P(X = 0)', p0, '', n(p0, 3))),
          step('Exactly one nonconforming. It can be first or second, so the product is doubled.', `P(X = 1) = 2 \\cdot \\frac{{{G}}}{{{N}}} \\cdot \\frac{{{D}}}{849} = {{p1}}`, res('p1', 'P(X = 1)', p1, '', n(p1, 3))),
          step('Both nonconforming.', `P(X = 2) = \\frac{{{D}}}{{{N}}} \\cdot \\frac{49}{849} = {{p2}}`, res('p2', 'P(X = 2)', p2, '', n(p2, 3))),
          step('Now accumulate from the left.', `F(0) = {{p0}} = {{F0}}`, res('F0', 'F(0)', p0, '', n(p0, 3))),
          step('', `F(1) = {{p0}} + {{p1}} = {{F1}}`, res('F1', 'F(1)', p0 + p1, '', n(p0 + p1, 3))),
          step('', `F(2) = {{p0}} + {{p1}} + {{p2}} = {{F2}}`, res('F2', 'F(2)', 1, '', '1.000')),
        ],
        '**Meaning:** $F(x)$ is defined for every real $x$, not only 0, 1 and 2. It is 0 below 0, then 0.886 up to just before 1, then 0.997 up to just before 2, then 1. It is a staircase.'),
      text('The staircase', [
        'The cdf of a discrete random variable is a step function. Each step up is at a possible value, and the height of the step is the pmf there.',
        'Filled dots mark the value at the jump: $F(1)$ already includes $f(1)$.',
      ], { fig: { spec: { steps: [{ x0: -1, x1: 0, y: 0 }, { x0: 0, x1: 1, y: Number(p0.toFixed(3)) }, { x0: 1, x1: 2, y: Number((p0 + p1).toFixed(3)) }, { x0: 2, x1: 3, y: 1 }], xlabel: 'x', ylabel: 'F(x)', xlim: [-1, 3], ymax: 1.1, xticks: [-1, 0, 1, 2, 3] }, cap: 'Figure 3-4. Cumulative distribution function for Example 3-8.' } }),
      numq('Using the cdf of Example 3-8, what is $P(X \\ge 1)$, the probability that the sample contains at least one nonconforming part? Give three decimals.', 1 - p0, 0.002, '', 'At least one is the complement of none.', ['$P(X \\ge 1) = 1 - P(X = 0) = 1 - F(0)$', `$= 1 - ${p0.toFixed(3)} = ${(1 - p0).toFixed(3)}$`], { dp: 3 }),
    ]),

    unit('u4', 'Mean and variance', [
      eq('The mean of a discrete random variable', `${sym('mu', '\\mu')} = ${sym('E', 'E(X)')} = ${sym('sum', '\\sum_{x}')} ${sym('x', 'x')}\\, ${sym('f', 'f(x)')}`, [
        { k: 'mu', tex: '\\mu', name: 'mu, the mean of the distribution: its balance point' },
        { k: 'E', tex: 'E(X)', name: 'the expected value of $X$; another name for the same number' },
        { k: 'sum', tex: '\\sum_x', name: 'add over every possible value of $X$' },
        { k: 'x', tex: 'x', name: 'one possible value' },
        { k: 'f', tex: 'f(x)', name: 'its probability, the weight it carries', note: 'A value with probability 0.30 counts three times as much as one with 0.10.' },
      ], 'Read it as: **the mean is each value times its probability, all added up.** It is a weighted average where the probabilities are the weights. Equation (3-3).'),
      eq('The variance of a discrete random variable', `${sym('s2', '\\sigma^2')} = ${sym('V', 'V(X)')} = \\sum_x ${sym('dev', '(x - \\mu)^2')}\\, f(x) = ${sym('short', '\\sum_x x^2 f(x) - \\mu^2')}`, [
        { k: 's2', tex: '\\sigma^2', name: 'sigma squared, the variance: how spread out the distribution is around its mean' },
        { k: 'V', tex: 'V(X)', name: 'another name for the variance' },
        { k: 'dev', tex: '(x - \\mu)^2', name: 'the squared distance of a value from the mean', note: 'Squared, so distances on both sides count positive, and far values count much more.' },
        { k: 'short', tex: '\\sum x^2 f(x) - \\mu^2', name: 'the shortcut form: the mean of $x^2$ minus the square of the mean', note: 'Same number, less arithmetic. The standard deviation is $\\sigma = \\sqrt{\\sigma^2}$.' },
      ], 'Read it as: **the variance is the average squared distance from the mean**, with the probabilities as weights. The **standard deviation** $\\sigma$ is its square root, back in the units of $x$.'),
      text('Two pictures', [
        'Think of the pmf as weights on a beam. The mean is where the beam balances.',
        'Two distributions can balance at the same point with very different spread: that is the variance.',
        'And two distributions can have the same mean **and** the same variance and still differ in shape. Mean and variance are summaries, not the whole story.',
      ]),
      worked('Example 3-11: messages per hour', 'The number of messages sent per hour over a computer network has the distribution below. Find the mean and the standard deviation.',
        msgX.map((x, i) => g('f' + x, `f(${x})`, msgF[i])),
        [
          step('Each value times its probability, added up. The mean.', `E(X) = 10({{f10}}) + 11({{f11}}) + 12({{f12}}) + 13({{f13}}) + 14({{f14}}) + 15({{f15}}) = {{mu}}`, res('mu', 'mean', msgMean, '', n(msgMean, 1))),
          step('Each value squared times its probability, added up. The mean of $X^2$.', `E(X^2) = 10^2({{f10}}) + 11^2({{f11}}) + 12^2({{f12}}) + 13^2({{f13}}) + 14^2({{f14}}) + 15^2({{f15}}) = {{ex2}}`, res('ex2', 'mean of the square', msgEx2, '', n(msgEx2, 2))),
          step('Shortcut form: subtract the square of the mean.', `V(X) = {{ex2}} - ({{mu}})^2 = {{var}}`, res('var', 'variance', msgVar, '', n(msgVar, 2))),
          step('Square root, back to messages per hour.', `\\sigma = \\sqrt{{{var}}} = {{sd}}`, res('sd', 'standard deviation', Math.sqrt(msgVar), '', n(Math.sqrt(msgVar), 2))),
        ],
        '**Meaning:** a typical hour carries about 12.5 messages, and a typical hour differs from that by about 1.4 messages. The variance 1.85 is in messages squared, which is why we take the root.'),
      explore('Interrogate the mean and variance', 'Move probability between the two ends of a three-point distribution on the values 0, 5 and 10. The middle value keeps whatever is left.', [
        { k: 'a', label: 'probability at $x = 0$', min: 0, max: 1, step: 0.05, value: 0.25 },
        { k: 'c', label: 'probability at $x = 10$', min: 0, max: 1, step: 0.05, value: 0.25 },
      ], p => {
        let a = p.a, c = p.c; if (a + c > 1) { const s = a + c; a /= s; c /= s; } const b = 1 - a - c;
        const mean = 5 * b + 10 * c; const ex2 = 25 * b + 100 * c; const v = ex2 - mean * mean;
        return {
          plot: { kind: 'bars', x: [0, 5, 10], y: [a, b, c], xlabel: 'x', ylabel: 'f(x)', hi: [0, 1, 2], marks: [{ x: mean, label: 'mean ' + mean.toFixed(2) }], ymax: 1.1, xlim: [-1.5, 11.5], xticks: [0, 5, 10] },
          readouts: [{ label: 'probability at 5 (the remainder)', value: b.toFixed(2) }, { label: 'mean $\\mu$', value: mean.toFixed(2) }, { label: 'variance $\\sigma^2$', value: v.toFixed(2) }, { label: 'standard deviation $\\sigma$', value: Math.sqrt(Math.max(0, v)).toFixed(2) }],
          lines: ['The dashed line is the balance point. Push probability to the ends and the variance grows; pile it in the middle and the variance shrinks.'],
        };
      }, [
        { q: 'When is the variance zero?', a: 'When all the probability sits on one value. Then every $(x - \\mu)^2$ that carries weight is zero. Put everything on 5 and watch.', set: { a: 0, c: 0 } },
        { q: 'When is the variance largest?', a: 'Half the probability at each end, nothing in the middle: $\\mu = 5$ and every value is 5 away, so $\\sigma^2 = 25$.', set: { a: 0.5, c: 0.5 } },
        { q: 'Can the mean be a value the variable never takes?', a: 'Yes. With equal weight at 0 and 10 the mean is 5, even with zero probability there. The mean is a balance point, not a typical outcome.' },
      ]),
      numq('A random variable takes the values 1, 2 and 3 with probabilities 0.2, 0.5 and 0.3. What is its mean?', 1 * 0.2 + 2 * 0.5 + 3 * 0.3, 0.005, '', 'Each value times its probability, added.', ['$\\mu = 1(0.2) + 2(0.5) + 3(0.3) = 0.2 + 1.0 + 0.9 = 2.1$'], { dp: 1 }),
    ]),

    unit('u5', 'The discrete uniform distribution', [
      text('Equally likely values', [
        'A random variable has a **discrete uniform distribution** if each of the $n$ values in its range has the same probability, $f(x_i) = 1/n$. Equation (3-5).',
        { eg: 'The last digit of a phone number picked at random: 0 to 9, each equally likely.' },
        'Example 3-13: the first digit of a part\'s serial number is equally likely to be any of 0 through 9. So $f(x) = 0.1$ for each of the ten digits.',
      ], { fig: { spec: { kind: 'bars', x: range(0, 9), y: Array(10).fill(0.1), xlabel: 'x, first digit', ylabel: 'f(x)', ymax: 0.15 }, cap: 'Figure 3-7. Probability mass function of a discrete uniform random variable on 0 to 9.' } }),
      eq('Mean and variance on consecutive integers', `${sym('mu', '\\mu')} = \\frac{${sym('b', 'b')} + ${sym('a', 'a')}}{2}, \\qquad ${sym('s2', '\\sigma^2')} = \\frac{(${sym('b', 'b')} - ${sym('a', 'a')} + 1)^2 - 1}{12}`, [
        { k: 'mu', tex: '\\mu', name: 'the mean: the midpoint of the range' },
        { k: 'b', tex: 'b', name: 'the largest integer in the range' },
        { k: 'a', tex: 'a', name: 'the smallest integer in the range' },
        { k: 's2', tex: '\\sigma^2', name: 'the variance', note: '$b - a + 1$ is the number of values. More values, more spread.' },
      ], 'Read it as: **the mean is halfway between the ends**, and **the variance grows with the square of the number of values**. Equation (3-6). Valid only when the values are consecutive integers.'),
      worked('Serial-number digits', 'For the first digit of a serial number, $a = 0$ and $b = 9$. Find the mean and the variance.',
        [g('a', 'smallest value', 0), g('b', 'largest value', 9)],
        [
          step('Midpoint of the range.', `\\mu = \\frac{{{b}} + {{a}}}{2} = {{mu}}`, res('mu', 'mean', 4.5)),
          step('Number of values is $b - a + 1 = 10$.', `\\sigma^2 = \\frac{({{b}} - {{a}} + 1)^2 - 1}{12} = \\frac{100 - 1}{12} = {{var}}`, res('var', 'variance', 8.25)),
          step('Standard deviation.', `\\sigma = \\sqrt{{{var}}} = {{sd}}`, res('sd', 'standard deviation', Math.sqrt(8.25), '', n(Math.sqrt(8.25), 2))),
        ],
        '**Meaning:** the digits average 4.5, a value no digit takes, and a typical digit is about 2.9 away from that.'),
      mc('Coating thickness is measured to the nearest hundredth of a millimetre and is uniformly distributed over 0.15, 0.16, 0.17, 0.18, 0.19 mm. What is the mean thickness?', [
        ok('0.17 mm', 'Five equally likely values; the mean is the middle one, (0.15 + 0.19)/2 = 0.17.'),
        no('0.18 mm', 'The midpoint of 0.15 and 0.19 is 0.17.'),
        no('0.20 mm', 'The mean of a uniform distribution lies inside its range, halfway between the ends.'),
      ], 'Write $X = Y/100$ with $Y$ uniform on 15 to 19. Then $\\mu_Y = 17$ and $\\mu_X = 0.17$ mm; $\\sigma^2_Y = (5^2 - 1)/12 = 2$, so $\\sigma^2_X = 2/100^2 = 0.0002$ mm$^2$.'),
    ]),

    unit('u6', 'The binomial distribution', [
      text('Trials with two outcomes', [
        'Many experiments are a fixed number of repeated trials, each with two outcomes. Flip a coin 10 times and count heads. Inspect the next 25 parts and count the defective ones. Transmit 5 bits and count the errors.',
        'Such a trial is called a **Bernoulli trial**. The experiment is a sequence of $n$ Bernoulli trials when: the trials are independent, each has only two outcomes, labelled success and failure, and the probability of success, $p$, is the same on every trial.',
        { eg: 'Each free throw either goes in or misses: a Bernoulli trial. The number that go in out of ten throws is a binomial random variable.' },
        'The random variable $X$ that counts the successes is a **binomial random variable**.',
      ]),
      eq('The binomial probability mass function', `${sym('f', 'f(x)')} = ${sym('choose', '\\binom{n}{x}')} ${sym('px', 'p^{x}')} ${sym('qx', '(1 - p)^{\\,n - x}')}, \\qquad x = 0, 1, \\ldots, n`, [
        { k: 'f', tex: 'f(x)', name: 'the probability of exactly $x$ successes in $n$ trials' },
        { k: 'choose', tex: '\\binom{n}{x}', name: '"n choose x": the number of different orders in which $x$ successes can fall among $n$ trials', note: '$\\binom{n}{x} = \\dfrac{n!}{x!\\,(n-x)!}$. For $n = 18$, $x = 2$ it is $18 \\times 17 / 2 = 153$.' },
        { k: 'px', tex: 'p^x', name: 'the probability of the $x$ successes, each with probability $p$, multiplied together' },
        { k: 'qx', tex: '(1-p)^{n-x}', name: 'the probability of the remaining $n - x$ failures, each with probability $1 - p$' },
      ], 'Read it as: **the number of ways** to place the successes, times **the probability of one such arrangement**. Equation (3-7). The $n$ and $p$ are the parameters; give them and the whole distribution is fixed.'),
      worked('Example 3-18: pollutant in water samples', 'Each water sample has a 10 percent chance of containing a particular organic pollutant, independently. In the next 18 samples, what is the probability that exactly 2 contain the pollutant?',
        [g('n', 'number of samples', 18), g('p', 'probability of pollutant in one sample', 0.1), g('q', 'probability of no pollutant', 0.9), g('x', 'successes wanted', 2)],
        [
          step('Write the pmf with the numbers in place.', `P(X = 2) = \\binom{{{n}}}{{{x}}} ({{p}})^{{{x}}} ({{q}})^{16}`),
          step('Count the arrangements: 18 choose 2.', `\\binom{{{n}}}{{{x}}} = \\frac{18 \\times 17}{2} = {{c}}`, res('c', 'arrangements', 153)),
          step('Multiply the three factors.', `P(X = 2) = {{c}} \\times ({{p}})^{2} \\times ({{q}})^{16} = {{ans}}`, res('ans', 'P(X = 2)', b18(2), '', n(b18(2), 3))),
        ],
        '**Meaning:** about 28 percent of the time exactly two of the eighteen samples will be contaminated. Exactly two, not "two or more".'),
      worked('Example 3-18 continued: at least four, and between three and six', 'Same samples. What is the probability that at least four contain the pollutant? And that $3 \\le X < 7$?',
        [g('f0', 'P(X = 0)', b18(0), '', n(b18(0), 3)), g('f1', 'P(X = 1)', b18(1), '', n(b18(1), 3)), g('f2', 'P(X = 2)', b18(2), '', n(b18(2), 3)), g('f3', 'P(X = 3)', b18(3), '', n(b18(3), 3)), g('f4', 'P(X = 4)', b18(4), '', n(b18(4), 3)), g('f5', 'P(X = 5)', b18(5), '', n(b18(5), 3)), g('f6', 'P(X = 6)', b18(6), '', n(b18(6), 3))],
        [
          step('"At least four" would need fifteen terms. The complement needs four.', `P(X \\ge 4) = 1 - P(X < 4) = 1 - [\\,{{f0}} + {{f1}} + {{f2}} + {{f3}}\\,] = {{a}}`, res('a', 'P(X ≥ 4)', pAtLeast4, '', n(pAtLeast4, 3))),
          step('"$3 \\le X < 7$" means $X = 3, 4, 5$ or $6$. Add those four.', `P(3 \\le X < 7) = {{f3}} + {{f4}} + {{f5}} + {{f6}} = {{b}}`, res('b', 'P(3 ≤ X < 7)', p3to6, '', n(p3to6, 3))),
        ],
        '**Meaning:** "at least" is almost always easier through the complement. And read inequalities carefully: $X < 7$ stops at 6.'),
      eq('Mean and variance of a binomial', `${sym('mu', '\\mu')} = ${sym('np', 'np')}, \\qquad ${sym('s2', '\\sigma^2')} = ${sym('npq', 'np(1 - p)')}`, [
        { k: 'mu', tex: '\\mu', name: 'the mean number of successes' },
        { k: 'np', tex: 'np', name: 'trials times the chance of success on each', note: 'Eighteen samples at 10 percent: expect 1.8 contaminated.' },
        { k: 's2', tex: '\\sigma^2', name: 'the variance' },
        { k: 'npq', tex: 'np(1-p)', name: 'the mean times the failure probability', note: 'Largest when $p = 0.5$; zero when $p$ is 0 or 1.' },
      ], 'Read it as: **expect $np$ successes**, with **variance $np(1-p)$**. Equation (3-8). Example 3-19: four bits, each with error probability 0.1, give $E(X) = 0.4$ and $V(X) = 0.36$.'),
      explore('Interrogate the binomial', 'Change the number of trials and the success probability. Watch the shape, the mean and the spread.', [
        { k: 'n', label: 'trials, $n$', min: 1, max: 40, step: 1, value: 18, dp: 0 },
        { k: 'p', label: 'success probability, $p$', min: 0, max: 1, step: 0.01, value: 0.1 },
      ], p => {
        const xs = range(0, p.n); const ys = xs.map(x => S.binomPmf(x, p.n, p.p)); const mean = p.n * p.p; const v = p.n * p.p * (1 - p.p);
        const mode = ys.indexOf(Math.max(...ys));
        return {
          plot: { kind: 'bars', x: xs, y: ys, xlabel: 'x, number of successes', ylabel: 'f(x)', hi: [mode], marks: [{ x: mean, label: 'mean ' + mean.toFixed(2) }], xlim: [-0.6, p.n + 0.6] },
          readouts: [{ label: 'mean $np$', value: mean.toFixed(2) }, { label: 'variance $np(1-p)$', value: v.toFixed(3) }, { label: 'standard deviation', value: Math.sqrt(v).toFixed(3) }, { label: 'most likely value', value: String(mode) }],
          lines: ['Small $p$ pushes the shape to the left and makes it lopsided. Near $p = 0.5$ it is symmetric. Large $n$ makes it look like a bell.'],
        };
      }, [
        { q: 'When is $f(0)$ equal to 1?', a: 'When $p = 0$: no trial can succeed, so zero successes is certain, and every other bar vanishes.', set: { p: 0 } },
        { q: 'When is the variance zero?', a: 'At $p = 0$ and at $p = 1$. In both cases the outcome is certain, so there is nothing to vary. In between, $p(1-p)$ peaks at $p = 0.5$.', set: { p: 1 } },
        { q: 'What does $n$ do to the mean and the spread?', a: 'Both grow with $n$, but the mean grows like $n$ and the standard deviation only like $\\sqrt{n}$. Relative to the mean, the distribution gets tighter as $n$ grows.', set: { n: 40, p: 0.5 } },
      ]),
      numq('A worn machine tool produces 1 percent defective parts. In the next 25 parts, what is the probability that none is defective? Give four decimals.', S.binomPmf(0, 25, 0.01), 0.0005, '', 'Zero successes out of 25 trials with $p = 0.01$.', ['$P(X = 0) = \\binom{25}{0}(0.01)^0(0.99)^{25} = 0.99^{25}$', `$= ${S.binomPmf(0, 25, 0.01).toFixed(4)}$`], { dp: 4 }),
      mc('A batch of 50 coil springs is inspected and the mean number of nonconforming springs per batch is 5. If $X$ is binomial, what are $n$ and $p$?', [
        ok('$n = 50$ and $p = 0.1$', 'The mean is $np$. With $n = 50$ and mean 5, $p = 5/50 = 0.1$.'),
        no('$n = 5$ and $p = 0.1$', 'The number of trials is the batch size, 50. Five is the mean, not the number of trials.'),
        no('$n = 50$ and $p = 5$', 'A probability cannot exceed 1. Solve $50p = 5$.'),
      ], 'Given the mean and $n$, the success probability is $p = \\mu / n$.'),
    ]),

    unit('u7', 'The Poisson distribution', [
      text('Counting events in an interval', [
        'Send $n$ bits down a channel with error probability $p$. The count of errors is binomial with mean $\\lambda = np$.',
        'Now let $n$ grow and $p$ shrink so that $np = \\lambda$ stays fixed. Example 3-30 shows that the binomial pmf then tends to a limit, $e^{-\\lambda}\\lambda^x / x!$.',
        'That limit is the **Poisson distribution**. It counts events that happen at random in an interval of time, length, area or volume: flaws per metre of wire, particles per square centimetre, calls per hour.',
        { eg: 'Customers arriving at a bakery in one hour, or typing errors on a page: counts of events scattered at random over time or space.' },
      ]),
      text('When the Poisson applies', [
        'Split the interval into very small sub-intervals. The counts follow a **Poisson process** when: the chance of two events in one tiny sub-interval is zero, the chance of one event is the same for every sub-interval and proportional to its length, and the counts in different sub-intervals are independent.',
        { eg: 'Cars passing on a quiet country road: no timetable, one at a time, about the same rate all afternoon.' },
        'The count in the whole interval is then a Poisson random variable with parameter $\\lambda > 0$, the mean number of events in that interval.',
      ]),
      eq('The Poisson probability mass function', `${sym('f', 'f(x)')} = \\frac{${sym('e', 'e^{-\\lambda}')}\\, ${sym('lx', '\\lambda^{x}')}}{${sym('fact', 'x!')}}, \\qquad x = 0, 1, 2, \\ldots`, [
        { k: 'f', tex: 'f(x)', name: 'the probability of exactly $x$ events in the interval' },
        { k: 'e', tex: 'e^{-\\lambda}', name: 'the probability of no events at all; it also makes the whole list sum to 1', note: '$e \\approx 2.718$. Larger $\\lambda$ makes this factor smaller.' },
        { k: 'lx', tex: '\\lambda^x', name: 'lambda to the power $x$; the mean count, multiplied $x$ times' },
        { k: 'fact', tex: 'x!', name: '$x$ factorial: $x$ times $x - 1$ times ... times 1; it stops $\\lambda^x$ from running away' },
      ], 'Read it as: **the chance of $x$ events depends only on the mean count $\\lambda$ for that interval**. Equation (3-15). There is no $n$: the number of trials is, in effect, infinite.'),
      text('Consistent units', [
        'The $\\lambda$ in the formula must be the mean count for **the interval in the question**, not the rate per unit.',
        { eg: 'A shop gets 3 customers per hour and the question is about half an hour: the mean to use is 1.5, not 3.' },
        'If wire has on average 3.4 flaws per millimetre, then 10 millimetres have a mean of 34 flaws and 100 millimetres have a mean of 340.',
        'Convert the rate to the interval first. Then use the pmf.',
      ]),
      worked('Example 3-33: particles on an optical disk', 'Contamination particles on an optical disk follow a Poisson distribution with 0.1 particles per square centimetre. A disk has area 100 square centimetres. Find the probability of exactly 12 particles, of zero particles, and of 12 or fewer.',
        [g('rate', 'particles per cm²', 0.1), g('A', 'area', 100, 'cm²')],
        [
          step('First the mean for this interval: rate times area.', `\\lambda = E(X) = {{A}} \\times {{rate}} = {{lam}}`, res('lam', 'mean particles per disk', 10)),
          step('Exactly 12.', `P(X = 12) = \\frac{e^{-{{lam}}}\\,{{lam}}^{12}}{12!} = {{p12}}`, res('p12', 'P(X = 12)', pois12, '', n(pois12, 3))),
          step('Zero particles: only the exponential factor survives.', `P(X = 0) = e^{-{{lam}}} = {{p0}}`, res('p0', 'P(X = 0)', pois0, '', n(pois0, 5))),
          step('Twelve or fewer: add the pmf from 0 to 12. This is usually left as a sum; computed, it is:', `P(X \\le 12) = \\sum_{i=0}^{12} \\frac{e^{-{{lam}}}\\,{{lam}}^{i}}{i!} = {{c12}}`, res('c12', 'P(X ≤ 12)', poisLe12, '', n(poisLe12, 3))),
        ],
        '**Meaning:** a clean disk is very rare, about 5 in 100,000. The count is usually near 10, and 12 or fewer covers about 79 percent of disks.'),
      eq('Mean and variance of a Poisson', `${sym('mu', '\\mu')} = ${sym('l1', '\\lambda')}, \\qquad ${sym('s2', '\\sigma^2')} = ${sym('l2', '\\lambda')}`, [
        { k: 'mu', tex: '\\mu', name: 'the mean count' },
        { k: 'l1', tex: '\\lambda', name: 'the Poisson parameter' },
        { k: 's2', tex: '\\sigma^2', name: 'the variance' },
        { k: 'l2', tex: '\\lambda', name: 'the same number', note: 'A Poisson variable with mean 10 has standard deviation $\\sqrt{10} \\approx 3.16$.' },
      ], 'Read it as: **for a Poisson count, mean and variance are the same number**. Equation (3-16). If your data have a variance far from the mean, the Poisson is the wrong model.'),
      explore('Interrogate the Poisson', 'Change the mean count. Watch the shape and the spread.', [
        { k: 'lam', label: 'mean count, $\\lambda$', min: 0.1, max: 30, step: 0.1, value: 10, dp: 1 },
      ], p => {
        const top = Math.max(10, Math.ceil(p.lam + 4 * Math.sqrt(p.lam))); const xs = range(0, top); const ys = xs.map(x => S.poissonPmf(x, p.lam));
        return {
          plot: { kind: 'bars', x: xs, y: ys, xlabel: 'x, number of events', ylabel: 'f(x)', hi: [ys.indexOf(Math.max(...ys))], marks: [{ x: p.lam, label: 'mean ' + p.lam.toFixed(1) }], xlim: [-0.6, top + 0.6] },
          readouts: [{ label: '$P(X = 0) = e^{-\\lambda}$', value: Math.exp(-p.lam).toPrecision(3) }, { label: 'mean', value: p.lam.toFixed(1) }, { label: 'standard deviation $\\sqrt{\\lambda}$', value: Math.sqrt(p.lam).toFixed(2) }, { label: 'most likely count', value: String(ys.indexOf(Math.max(...ys))) }],
          lines: ['For small $\\lambda$ most of the probability is at zero. As $\\lambda$ grows the shape becomes a bell centred on $\\lambda$ with width $\\sqrt{\\lambda}$.'],
        };
      }, [
        { q: 'When is $P(X = 0)$ close to 1?', a: 'When $\\lambda$ is near 0: events are so rare that none is the usual outcome. $e^{-0.1} = 0.905$.', set: { lam: 0.1 } },
        { q: 'Can $f(x)$ ever be exactly zero?', a: 'No, for any $x$ and any $\\lambda > 0$. Every count is possible, just increasingly unlikely. The factorial in the denominator only shrinks the value.' },
        { q: 'What happens to the relative spread as $\\lambda$ grows?', a: 'The standard deviation $\\sqrt{\\lambda}$ grows more slowly than the mean $\\lambda$, so large counts are relatively more predictable. At $\\lambda = 30$ the bars are tight around 30.', set: { lam: 30 } },
      ]),
      numq('Flaws in cloth are Poisson with a mean of 0.1 flaws per square metre. What is the probability of exactly one flaw in 10 square metres? Give four decimals.', S.poissonPmf(1, 1), 0.0005, '', 'First convert the rate to the interval: 10 square metres have a mean of 1 flaw.', ['$\\lambda = 0.1 \\times 10 = 1$', '$P(X = 1) = e^{-1}\\,1^1 / 1! = e^{-1}$', `$= ${S.poissonPmf(1, 1).toFixed(4)}$`], { dp: 4 }),
      mc('A rate is 2 flaws per metre of wire. A student computes $P(X = 0)$ for a 5-metre length using $\\lambda = 2$. What went wrong?', [
        ok('The mean for 5 metres is 10, not 2.', 'Convert the rate to the interval first: $\\lambda = 2 \\times 5 = 10$, so $P(X = 0) = e^{-10}$, not $e^{-2}$.'),
        no('Nothing; $\\lambda$ is always the rate.', '$\\lambda$ is the mean count in the interval of the question. Rates must be scaled to that interval.'),
        no('The Poisson cannot be used for lengths.', 'It can. The interval may be time, length, area or volume.'),
      ], 'Consistent units: scale the rate to the interval, then apply the pmf.'),
    ]),
  ],

  problems: [
    problem('Errors in a transmission channel', 'Homework 1, Problem 1', 'The number of errors found in an eight-bit byte has the cumulative distribution function $$F(x) = \\begin{cases} 0 & x < 1 \\\\ 0.7 & 1 \\le x < 4 \\\\ 0.9 & 4 \\le x < 7 \\\\ 1 & x \\ge 7 \\end{cases}$$', [
      part('First recover the pmf from the jumps of $F$.', ['A jump of $F$ at a value is the pmf there.', '$$f(1) = 0.7 - 0 = 0.7, \\qquad f(4) = 0.9 - 0.7 = 0.2, \\qquad f(7) = 1 - 0.9 = 0.1$$'], '$f(1) = 0.7,\\ f(4) = 0.2,\\ f(7) = 0.1$'),
      part('(a) $P(X \\le 4)$', ['Read the cdf at 4.'], '0.9'),
      part('(b) $P(X > 7)$', ['$1 - F(7) = 1 - 1$'], '0'),
      part('(c) $P(X \\le 5)$', ['No value between 4 and 7, so $F(5) = F(4)$.'], '0.9'),
      part('(d) $P(X > 4)$', ['$1 - F(4) = 1 - 0.9$'], '0.1'),
      part('(e) $P(X \\le 2)$', ['Only the value 1 is at or below 2.'], '0.7'),
    ]),
    problem('Five equally likely values', 'Homework 1, Problem 2', 'The range of $X$ is $\\{0, 1, 2, 3, 4\\}$ and $P(X = x) = 0.2$ for each value. Find the mean and variance.', [
      part('Mean', ['$\\mu = 0.2(0 + 1 + 2 + 3 + 4) = 0.2 \\times 10$', 'Or by the uniform formula: $(4 + 0)/2$'], '$\\mu = 2$'),
      part('Variance', ['$E(X^2) = 0.2(0 + 1 + 4 + 9 + 16) = 0.2 \\times 30 = 6$', '$\\sigma^2 = 6 - 2^2 = 2$', 'Check with the uniform formula: $((4 - 0 + 1)^2 - 1)/12 = 24/12 = 2$'], '$\\sigma^2 = 2$'),
    ]),
    problem('Coating thickness', 'Homework 1, Problem 3', 'Thickness is uniformly distributed over 0.15, 0.16, 0.17, 0.18, 0.19 mm. Find the mean and the variance.', [
      part('Mean', ['Write $X = Y/100$ where $Y$ is uniform on 15, 16, 17, 18, 19.', '$E(Y) = (19 + 15)/2 = 17$, so $E(X) = 17/100$'], '0.17 mm'),
      part('Variance', ['$V(Y) = ((19 - 15 + 1)^2 - 1)/12 = 24/12 = 2$', '$V(X) = V(Y)/100^2 = 2/10{,}000$'], '0.0002 mm²'),
    ]),
    problem('Is the binomial a reasonable model?', 'Homework 1, Problem 4', 'For each case, say whether the binomial is reasonable. The binomial needs independent trials, two outcomes, and a constant success probability.', [
      part('(a) Nonconforming transducers in a sample of 30 from a process making thousands.', ['Sampling 30 from thousands barely changes the proportion left, so trials are close to independent with constant $p$.'], 'Reasonable'),
      part('(b) A sample of 30 drawn without replacement from a batch of 50.', ['Each draw changes the remaining proportion noticeably. The trials are not independent.'], 'Not reasonable (hypergeometric instead)'),
      part('(c) Four identical components wired to a controller that switches to a spare when one fails; $X$ is the number failed after a period.', ['Whether the second fails depends on when the first failed and was put into service.'], 'Not reasonable'),
      part('(d) Accidents on a state\'s highways in one month.', ['No fixed number of trials, and the probability is not constant.'], 'Not reasonable (Poisson is the natural model)'),
      part('(e) Bits in error out of 100,000 when errors come in bursts.', ['A burst makes consecutive bits dependent.'], 'Not reasonable'),
      part('(f) Surface flaws in a large coil of steel.', ['No fixed number of trials; flaws occur at random over an area.'], 'Not reasonable (Poisson)'),
    ]),
    problem('Binomial with n = 10 and p = 0.5', 'Homework 1, Problem 5', 'Sketch the pmf. Which value is most likely? Which is least likely?', [
      part('(a) Most likely value', [`$f(5) = \\binom{10}{5}(0.5)^{10} = 252/1024 = ${S.binomPmf(5, 10, 0.5).toFixed(4)}$, the tallest bar; the pmf is symmetric about 5.`], '$x = 5$'),
      part('(b) Least likely values', [`$f(0) = f(10) = (0.5)^{10} = ${S.binomPmf(0, 10, 0.5).toFixed(5)}$`], '$x = 0$ and $x = 10$'),
    ]),
    problem('Coil springs', 'Homework 1, Problem 6', 'Batches of 50 coil springs are checked. The mean number of nonconforming springs per batch is 5. $X$ is binomial.', [
      part('(a) $n$ and $p$', ['$np = 5$ with $n = 50$'], '$n = 50,\\ p = 0.1$'),
      part('(b) $P(X \\le 2)$', [`$f(0) = 0.9^{50} = ${S.binomPmf(0, 50, 0.1).toFixed(5)}$`, `$f(1) = 50(0.1)(0.9)^{49} = ${S.binomPmf(1, 50, 0.1).toFixed(5)}$`, `$f(2) = \\binom{50}{2}(0.1)^2(0.9)^{48} = ${S.binomPmf(2, 50, 0.1).toFixed(5)}$`, 'Add the three.'], `${S.binomCdf(2, 50, 0.1).toFixed(4)}`),
      part('(c) $P(X \\ge 49)$', [`$f(49) = 50(0.1)^{49}(0.9) = ${sci(S.binomPmf(49, 50, 0.1))}$`, `$f(50) = (0.1)^{50} = 10^{-50}$`], 'About $4.5 \\times 10^{-48}$, effectively zero'),
    ]),
    problem('A control-chart rule', 'Homework 1, Problem 7', 'Samples of 20 parts are taken hourly from a punching process. Typically 1 percent need rework. $X$ is the number needing rework in a sample. A problem is suspected if $X$ exceeds its mean by more than three standard deviations.', [
      part('(a) At 1 percent, what is the probability that $X$ exceeds its mean by more than three standard deviations?', ['$E(X) = 20(0.01) = 0.2$, $V(X) = 20(0.01)(0.99) = 0.198$, $\\sigma = 0.445$', '$0.2 + 3(0.445) = 1.535$, so we need $P(X > 1.535) = P(X \\ge 2)$', `$P(X \\ge 2) = 1 - f(0) - f(1) = 1 - ${S.binomPmf(0, 20, 0.01).toFixed(4)} - ${S.binomPmf(1, 20, 0.01).toFixed(4)}$`], `${(1 - S.binomCdf(1, 20, 0.01)).toFixed(4)}`),
      part('(b) If rework rises to 4 percent, what is $P(X > 1)$?', [`$P(X > 1) = 1 - f(0) - f(1) = 1 - ${S.binomPmf(0, 20, 0.04).toFixed(4)} - ${S.binomPmf(1, 20, 0.04).toFixed(4)}$`], `${(1 - S.binomCdf(1, 20, 0.04)).toFixed(3)}`),
      part('(c) At 4 percent, what is the probability that $X > 1$ in at least one of the next five hourly samples?', [`Let $Y$ be the number of hours with $X > 1$: binomial with $n = 5$ and $p = ${(1 - S.binomCdf(1, 20, 0.04)).toFixed(3)}$`, `$P(Y \\ge 1) = 1 - (1 - ${(1 - S.binomCdf(1, 20, 0.04)).toFixed(3)})^5$`], `${(1 - Math.pow(S.binomCdf(1, 20, 0.04), 5)).toFixed(3)}`),
    ]),
    problem('Stocking components', 'Homework 1, Problem 8', '100 orders each need one purchased component; 2 percent of components are defective, independently. Let $X$ be the number of defective components among those stocked.', [
      part('(a) Stock 100. Probability all 100 orders can be filled?', ['Need zero defectives: $P(X = 0)$ with $n = 100$, $p = 0.02$', `$0.98^{100} = ${S.binomPmf(0, 100, 0.02).toFixed(4)}$`], `${S.binomPmf(0, 100, 0.02).toFixed(4)}`),
      part('(b) Stock 102. Probability of filling the orders?', ['Need at most 2 defectives among 102: $P(X \\le 2)$ with $n = 102$'], `${S.binomCdf(2, 102, 0.02).toFixed(4)}`),
      part('(c) Stock 105.', ['Need at most 5 defectives among 105: $P(X \\le 5)$ with $n = 105$'], `${S.binomCdf(5, 105, 0.02).toFixed(4)}`),
    ]),
    problem('Flaws in cloth', 'Homework 1, Problem 9', 'Flaws in bolts of cloth are Poisson with a mean of 0.1 flaw per square metre.', [
      part('(a) Two flaws in 1 m²', ['$\\lambda = 0.1$', `$P(X = 2) = e^{-0.1}(0.1)^2/2! = ${S.poissonPmf(2, 0.1).toFixed(5)}$`], `${S.poissonPmf(2, 0.1).toFixed(5)}`),
      part('(b) One flaw in 10 m²', ['$\\lambda = 0.1 \\times 10 = 1$', `$P(Y = 1) = e^{-1} = ${S.poissonPmf(1, 1).toFixed(4)}$`], `${S.poissonPmf(1, 1).toFixed(4)}`),
      part('(c) No flaws in 20 m²', ['$\\lambda = 2$', `$P(W = 0) = e^{-2} = ${S.poissonPmf(0, 2).toFixed(4)}$`], `${S.poissonPmf(0, 2).toFixed(4)}`),
      part('(d) At least two flaws in 10 m²', ['$\\lambda = 1$', `$P(Y \\ge 2) = 1 - e^{-1} - e^{-1} = 1 - 2e^{-1}$`], `${(1 - S.poissonCdf(1, 1)).toFixed(4)}`),
    ]),
    problem('Warranty failures', 'Homework 1, Problem 10', 'Two percent of units fail during warranty. A sample of 500 independent units is tracked.', [
      part('(a) Probability that none fails', [`$P(X = 0) = 0.98^{500} = ${sci(S.binomPmf(0, 500, 0.02))}$`], `$${sci(S.binomPmf(0, 500, 0.02))}$`),
      part('(b) Expected number of failures', ['$E(X) = 500(0.02)$'], '10'),
      part('(c) Probability that more than two fail', [`$$P(X \\le 2) = f(0) + f(1) + f(2) = ${sci(S.binomPmf(0, 500, 0.02))} + ${sci(S.binomPmf(1, 500, 0.02))} + ${sci(S.binomPmf(2, 500, 0.02))} = ${S.binomCdf(2, 500, 0.02).toFixed(4)}$$`, `$P(X > 2) = 1 - ${S.binomCdf(2, 500, 0.02).toFixed(4)}$`, 'Note: the old answer key gives 0.9995, which is $1 - P(X \\le 1)$. The question asks for more than two, so $P(X \\le 2)$ must be subtracted.'], `${(1 - S.binomCdf(2, 500, 0.02)).toFixed(4)}`),
    ]),
  ],
};
