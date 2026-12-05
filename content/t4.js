import { S, sym, n, g, res, step, text, eq, worked, explore, mc, numq, ok, no, unit, problem, part, range, linspace } from './kit.js';

// --- data, all from the deck ---
const pull = [12.6, 12.9, 13.4, 12.3, 13.6, 13.5, 12.6, 13.1];
const pullMean = S.mean(pull), pullSS = pull.reduce((a, x) => a + (x - pullMean) ** 2, 0), pullVar = S.variance(pull), pullSd = S.sd(pull);
const strength = [105, 221, 183, 186, 121, 181, 180, 143, 97, 154, 153, 174, 120, 168, 167, 141, 245, 228, 174, 199, 181, 158, 176, 110, 163, 131, 154, 115, 160, 208, 158, 133, 207, 180, 190, 193, 194, 133, 156, 123, 134, 178, 76, 167, 184, 135, 229, 146, 218, 157, 101, 171, 165, 172, 158, 169, 199, 151, 142, 163, 145, 171, 148, 158, 160, 175, 149, 87, 160, 237, 150, 135, 196, 201, 200, 176, 150, 170, 118, 149];
const sSorted = S.sorted(strength);
const sMed = S.median(strength), sQ1 = S.quantileMinitab(strength, 0.25), sQ3 = S.quantileMinitab(strength, 0.75), sIQR = sQ3 - sQ1;
const bins9 = range(0, 8).map(i => 70 + 20 * i); const counts9 = bins9.map(b => strength.filter(x => x >= b && x < b + 20).length);
const battery = [176, 191, 214, 220, 205, 192, 201, 190, 183, 185];
const bSorted = S.sorted(battery); const bPos = bSorted.map((_, j) => (j + 1 - 0.5) / 10); const bZ = bPos.map(p => S.normalInv(p));
const yields = [61, 63, 64, 65, 65, 66, 70, 71, 71, 73, 75, 77, 78, 78, 79, 81, 83, 84, 84, 87, 88, 88, 92, 93, 95];
const stems = (() => { const m = {}; strength.forEach(x => { const st = Math.floor(x / 10); (m[st] = m[st] || []).push(x % 10); }); return range(7, 24).map(st => [st, (m[st] || []).join(' '), (m[st] || []).length]); })();
const hw1 = [0.19, 0.78, 0.96, 1.31, 2.78, 3.16, 4.15, 4.67, 4.85, 6.50, 7.35, 8.01, 8.27, 12.06, 31.75, 32.52, 33.91, 36.71, 72.89];
const hw2 = [2.13, 2.96, 3.02, 1.82, 1.15, 1.37, 2.04, 2.47, 2.60];
const hw3 = [7.15, 7.20, 7.18, 7.19, 7.21, 7.20, 7.16, 7.18];
const hw7 = [1.75, 1.92, 2.62, 2.35, 3.09, 3.15, 2.53, 1.91];
const hw11 = [63.2, 67.1, 65.8, 64.0, 65.1, 65.3];
const solids = [42.4, 65.7, 29.8, 58.7, 52.1, 55.8, 57.0, 68.7, 67.3, 67.3, 54.3, 54.0, 73.1, 81.3, 59.9, 56.9, 62.2, 69.9, 66.9, 59.0, 56.3, 43.3, 57.4, 45.3, 80.1, 49.7, 42.8, 42.4, 59.6, 65.8, 61.4, 64.0, 64.2, 72.6, 72.5, 46.1, 53.1, 56.1, 67.2, 70.7, 42.6, 77.4, 54.7, 57.1, 77.3, 39.3, 76.4, 59.3, 51.1, 73.8, 61.4, 73.1, 77.3, 48.5, 89.8, 50.7, 52.0, 59.6, 66.1, 31.6];
const octane = [88.5, 98.8, 89.6, 92.2, 92.7, 88.4, 87.5, 90.9, 94.7, 88.3, 90.4, 83.4, 87.9, 92.6, 87.8, 89.9, 84.3, 90.4, 91.6, 91.0, 93.0, 93.7, 88.3, 91.8, 90.1, 91.2, 90.7, 88.2, 94.4, 96.5, 89.2, 89.7, 89.0, 90.6, 88.6, 88.5, 90.4, 84.3, 92.3, 92.2, 89.8, 92.2, 88.3, 93.3, 91.2, 93.2, 88.9, 91.6, 87.7, 94.2, 87.4, 86.7, 88.6, 89.8, 90.3, 91.1, 85.3, 91.1, 94.2, 88.7, 92.7, 90.0, 86.7, 90.1, 90.5, 90.8, 92.7, 93.3, 91.5, 93.4, 89.3, 100.3, 90.1, 89.3, 86.7, 89.9, 96.1, 91.1, 87.6, 91.8, 91.0, 91.0];
const octBins = (() => { const lo = 83, w = 2.25; return range(0, 7).map(i => { const a = lo + i * w; return [a, a + w, octane.filter(x => x >= a && x < a + w).length]; }); })();
const fivenum = xs => ({ q1: S.quantileMinitab(xs, 0.25), med: S.median(xs), q3: S.quantileMinitab(xs, 0.75), min: Math.min(...xs), max: Math.max(...xs) });

function drawBox(svg, xs, label) {
  const f = fivenum(xs); const iqr = f.q3 - f.q1; const lo = f.q1 - 1.5 * iqr, hi = f.q3 + 1.5 * iqr;
  const inside = xs.filter(x => x >= lo && x <= hi); const wl = Math.min(...inside), wh = Math.max(...inside); const out = xs.filter(x => x < lo || x > hi);
  const W = 640, H = 220, L = 50, R = 30; const xmin = Math.min(...xs) - 10, xmax = Math.max(...xs) + 10; const X = v => L + (v - xmin) / (xmax - xmin) * (W - L - R);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); const ns = 'http://www.w3.org/2000/svg'; const mk = (t, a) => { const e = document.createElementNS(ns, t); for (const k in a) e.setAttribute(k, a[k]); svg.appendChild(e); return e; };
  const y = 90, hh = 34;
  mk('line', { x1: X(wl), x2: X(f.q1), y1: y, y2: y, stroke: '#15202B', 'stroke-width': 2 }); mk('line', { x1: X(f.q3), x2: X(wh), y1: y, y2: y, stroke: '#15202B', 'stroke-width': 2 });
  mk('line', { x1: X(wl), x2: X(wl), y1: y - 12, y2: y + 12, stroke: '#15202B', 'stroke-width': 2 }); mk('line', { x1: X(wh), x2: X(wh), y1: y - 12, y2: y + 12, stroke: '#15202B', 'stroke-width': 2 });
  mk('rect', { x: X(f.q1), y: y - hh, width: X(f.q3) - X(f.q1), height: 2 * hh, fill: '#E3F0FA', stroke: '#0072B2', 'stroke-width': 2.5, rx: 3 });
  mk('line', { x1: X(f.med), x2: X(f.med), y1: y - hh, y2: y + hh, stroke: '#D55E00', 'stroke-width': 3 });
  out.forEach(v => mk('circle', { cx: X(v), cy: y, r: 6, fill: '#fff', stroke: '#D55E00', 'stroke-width': 2.5 }));
  const lab = (x, yy, s, a = 'middle') => { const t = mk('text', { x, y: yy, 'text-anchor': a, style: 'font:14px sans-serif;fill:#2A3747' }); t.textContent = s; };
  lab(X(f.q1), y - hh - 10, 'q1 = ' + f.q1.toFixed(1)); lab(X(f.q3), y - hh - 10, 'q3 = ' + f.q3.toFixed(1)); lab(X(f.med), y + hh + 18, 'median ' + f.med.toFixed(1)); lab(X(wl), y + 28, 'whisker ' + wl); lab(X(wh), y + 28, 'whisker ' + wh);
  mk('line', { x1: L, x2: W - R, y1: 170, y2: 170, stroke: '#8E98A4' });
  for (let v = Math.ceil(xmin / 25) * 25; v <= xmax; v += 25) { mk('line', { x1: X(v), x2: X(v), y1: 170, y2: 176, stroke: '#8E98A4' }); lab(X(v), 194, String(v)); }
  lab((L + W - R) / 2, 214, label);
}

export default {
  id: 't4', number: 4, title: 'Treatment of data', subtitle: 'Summaries and pictures of a sample', color: '#CC79A7',
  story: 'Eighty alloy specimens have been tested. Before anyone fits a model, you have to show what the data look like.',
  intro: [
    'Before any model, look at the data. This topic gives the numbers that summarise a sample (mean, variance, median, quartiles) and the pictures that show its shape (dot diagram, stem-and-leaf, histogram, box plot, time series, probability plot).',
    'It follows Chapter 6 of Montgomery and Runger. The eighty compressive strengths of an aluminium-lithium alloy run through the whole topic.'
  ],
  units: [
    unit('u1', 'Sample mean and sample variance', [
      eq('The sample mean', `${sym('xbar', '\\bar{x}')} = \\frac{${sym('num', 'x_1 + x_2 + \\cdots + x_n')}}{${sym('n', 'n')}} = \\frac{\\sum_{i=1}^{n} x_i}{n}`, [
        { k: 'xbar', tex: '\\bar{x}', name: 'x-bar, the sample mean: the location of the sample' },
        { k: 'num', tex: 'x_1 + \\cdots + x_n', name: 'all the observations added up' },
        { k: 'n', tex: 'n', name: 'how many observations there are' },
      ], 'Read it as: **add the values, divide by how many**. It is the balance point of the dot diagram. The population mean $\\mu$ is the same thing over the whole population of $N$ values; $\\bar{x}$ is our estimate of it.'),
      worked('Example 1: the eight pull-off forces', 'The eight connector pull-off forces from Topic 1 are 12.6, 12.9, 13.4, 12.3, 13.6, 13.5, 12.6 and 13.1 pounds. Find the sample mean.',
        pull.map((x, i) => g('x' + (i + 1), `$x_{${i + 1}}$`, x, 'lb')).concat([g('n', 'n', 8)]),
        [
          step('Add all eight and divide by eight.', `\\bar{x} = \\frac{{{x1}} + {{x2}} + {{x3}} + {{x4}} + {{x5}} + {{x6}} + {{x7}} + {{x8}}}{{{n}}} = \\frac{104.0}{8} = {{xbar}}`, res('xbar', 'sample mean', pullMean, 'lb', n(pullMean, 1))),
        ],
        '**Meaning:** if each observation were a one-pound weight on the number line, a fulcrum at 13.0 would balance them.', { }),
      eq('The sample variance and standard deviation', `${sym('s2', 's^2')} = \\frac{\\sum_{i=1}^{n} ${sym('dev', '(x_i - \\bar{x})^2')}}{${sym('nm1', 'n - 1')}}, \\qquad ${sym('s', 's')} = \\sqrt{s^2}`, [
        { k: 's2', tex: 's^2', name: 'the sample variance: the typical squared distance from the mean' },
        { k: 'dev', tex: '(x_i - \\bar{x})^2', name: 'the deviation of one observation from the mean, squared', note: 'The deviations themselves add to zero; squaring stops the cancellation.' },
        { k: 'nm1', tex: 'n - 1', name: 'divide by one less than the sample size', note: 'One degree of freedom was used up estimating the mean. Dividing by $n - 1$ makes $s^2$ an unbiased estimate of $\\sigma^2$ (Topic 5).' },
        { k: 's', tex: 's', name: 'the sample standard deviation: back in the original units' },
      ], 'Read it as: **square each deviation, add, divide by $n - 1$, take the root**. The range $r = \\max - \\min$ is a cruder measure of the same thing.', {
        after: ['A computing form, Equation (4): $s^2 = \\big[\\sum x_i^2 - (\\sum x_i)^2/n\\big]/(n-1)$. Same number, no subtractions of the mean.'],
      }),
      text('Table 1: every deviation', [
        'Each row is one observation, its deviation from 13.0, and the square. The deviations sum to zero. The squares sum to 1.60.',
      ], { table: { head: ['$i$', '$x_i$', '$x_i - \\bar{x}$', '$(x_i - \\bar{x})^2$'], rows: pull.map((x, i) => [i + 1, x.toFixed(1), (x - pullMean).toFixed(1), ((x - pullMean) ** 2).toFixed(2)]).concat([['sum', '104.0', '0.0', pullSS.toFixed(2)]]), cap: 'Table 1. Terms for the sample variance of the pull-off force data.' } }),
      worked('Example 2: the sample variance of the pull-off forces', 'Using the sum of squared deviations from Table 1, find $s^2$ and $s$.',
        [g('ss', 'sum of squared deviations', pullSS, 'lb²', n(pullSS, 2)), g('n', 'n', 8)],
        [
          step('Divide by $n - 1 = 7$.', `s^2 = \\frac{{{ss}}}{{{n}} - 1} = \\frac{1.60}{7} = {{var}}`, res('var', 'sample variance', pullVar, 'lb²', n(pullVar, 4))),
          step('Square root.', `s = \\sqrt{{{var}}} = {{sd}}`, res('sd', 'sample standard deviation', pullSd, 'lb', n(pullSd, 2))),
        ],
        '**Meaning:** a typical connector is about half a pound from the average. Note the units: the variance is in pounds squared, the standard deviation in pounds.'),
      explore('Interrogate the sample variance', 'Eight values sit on a line. Drag one of them. Watch what the mean and the variance do.', [
        { k: 'x4', label: 'the fourth value $x_4$', min: 10, max: 16, step: 0.1, value: 12.3, dp: 1, unit: 'lb' },
      ], p => {
        const xs = pull.slice(); xs[3] = p.x4; const m = S.mean(xs), v = S.variance(xs);
        return {
          plot: { kind: 'curve', curves: [{ x: [10, 16], y: [0, 0] }], points: xs.map((x, i) => ({ x, y: 1 + (xs.slice(0, i).filter(z => Math.abs(z - x) < 0.05).length) * 0.5, r: 7, alt: i === 3 })), marks: [{ x: m, label: 'mean ' + m.toFixed(2) }], xlim: [10, 16], ymax: 3.5, xlabel: 'pull-off force (lb)' },
          readouts: [{ label: 'sample mean', value: m.toFixed(3) }, { label: 'sample variance $s^2$', value: v.toFixed(4) }, { label: 'sample standard deviation $s$', value: Math.sqrt(v).toFixed(3) }, { label: 'range', value: S.range(xs).toFixed(1) }],
          lines: ['The orange dot is the one you move. One far value pulls the mean a little and the variance a lot, because its deviation is squared.'],
        };
      }, [
        { q: 'When is the variance smallest?', a: 'When the moved value sits at the mean of the other seven, near 13.1: its own deviation is then almost zero and it adds nothing to the sum of squares.', set: { x4: 13.1 } },
        { q: 'Can the variance be zero?', a: 'Only if all eight values were identical. Seven of them are fixed and differ, so not here.' },
        { q: 'What does an outlier do?', a: 'Move the value to 16. The mean shifts by less than half a pound, but the variance grows about fivefold. The variance is very sensitive to far values.', set: { x4: 16 } },
      ]),
      numq('Nine crack lengths were measured in millimetres: 2.13, 2.96, 3.02, 1.82, 1.15, 1.37, 2.04, 2.47, 2.60. What is the sample mean? Give three decimals.', S.mean(hw2), 0.002, 'mm', 'Add the nine values and divide by nine.', [`sum $= ${hw2.reduce((a, b) => a + b, 0).toFixed(2)}$`, `$\\bar{x} = ${hw2.reduce((a, b) => a + b, 0).toFixed(2)} / 9 = ${S.mean(hw2).toFixed(3)}$`], { dp: 3 }),
    ]),

    unit('u2', 'Population, sample and random sampling', [
      text('Two sets of numbers', [
        'A **population** is the totality of the observations we are concerned with. A **sample** is a subset selected from it.',
        { eg: 'All the oranges on a truck are the population. The five you squeeze at the market stall are the sample.' },
        'The population has a mean $\\mu$ and a standard deviation $\\sigma$. We rarely see them. The sample has $\\bar{x}$ and $s$, which we compute, and a histogram, which we draw.',
        'Everything from Topic 5 onwards is about what $\\bar{x}$ and $s$ let us say about $\\mu$ and $\\sigma$.',
      ]),
      text('A random sample', [
        'A sample is **random** when every possible sample of size $n$ is equally likely: each unit has the same chance of being selected, and selecting one unit does not affect the selection of another.',
        { eg: 'Drawing names from a hat gives a random sample. The average age of the names drawn is a statistic.' },
        'A **statistic** is any function of the observations in a random sample. The sample mean is a statistic. So is the largest value, or the range.',
        'Because the sample is random, every statistic is a random variable. It would come out differently on another sample.',
      ]),
      mc('A technician measures pH on the eight batches that happen to be on the bench this morning. Is this a random sample of the process?', [
        ok('No. The batches were not selected so that every set of eight was equally likely.', 'Convenience samples can be biased: this morning\'s batches may share a shift, a raw-material lot or a temperature.'),
        no('Yes, any eight batches form a random sample.', 'Random sampling is about how the units were chosen, not about how many.'),
        no('Yes, because pH varies randomly from batch to batch.', 'Variation in the measurement is not the same as random selection of the units.'),
      ], 'Random sampling is a property of the selection procedure. It is what makes the statistics computed from the sample trustworthy for the population.'),
    ]),

    unit('u3', 'Stem-and-leaf diagrams and quartiles', [
      text('Eighty strengths', [
        'Table 2 lists the compressive strength, in psi, of 80 aluminium-lithium alloy specimens in the order they were tested. Here they are.',
        'In this form they say almost nothing. A good display should make the location, the spread and the shape visible at once.',
      ], { table: { rows: range(0, 9).map(r => strength.slice(r * 8, r * 8 + 8)), cap: 'Table 2. Compressive strength (psi) of 80 specimens.' } }),
      text('Building a stem-and-leaf diagram', [
        'Divide each number into a **stem** (the leading digits) and a **leaf** (the last digit). For 183, stem 18 and leaf 3.',
        { eg: 'The number 73: the stem is 7, the leaf is 3. Line up every 70-something leaf on the same row and you can see at once how many there are.' },
        'List the stems in a column. Write each leaf beside its stem. Say what the units are.',
        'The last column counts the leaves. Most strengths lie between 110 and 200 psi, the centre is near 150 to 160, and the shape is roughly symmetric.',
      ], { table: { head: ['stem', 'leaves', 'count'], rows: stems, cap: 'Stem-and-leaf diagram of the strength data. Stem: tens and hundreds. Leaf: ones. Leaves in order of testing.' } }),
      text('Choosing the stems', [
        'Too few stems and the display is a blob. Too many and it is a list. Example 5 shows 25 batch yields with stems 6, 7, 8, 9 (too coarse), then each stem split into a lower half (leaves 0 to 4) and an upper half (5 to 9), which shows the shape, then split into five parts, which is too fine.',
      ], { table: { head: ['stem', 'leaves'], rows: [['6L', '1 3 4'], ['6U', '5 5 6'], ['7L', '0 1 1 3'], ['7U', '5 7 8 8 9'], ['8L', '1 3 4 4'], ['8U', '7 8 8'], ['9L', '2 3'], ['9U', '5']], cap: 'Figure 5(b). The 25 batch yields with each stem split in two.' } }),
      text('Median, range and quartiles from the ordered display', [
        'Sort the leaves within each stem and the display is an ordered list. The **median** splits it in half: with $n = 80$ the 40th and 41st values are 160 and 163, so the median is $(160 + 163)/2 = 161.5$ psi.',
        { eg: 'Nine exam marks in order: the middle one is the median, the highest minus the lowest is the range, and the marks a quarter and three quarters of the way along are the quartiles.' },
        'The **range** is the largest minus the smallest: $245 - 76 = 169$ psi.',
        '**Quartiles** split the ordered data into four. $q_1$ has a quarter of the data below it, $q_2$ is the median, $q_3$ has three quarters below it.',
      ]),
      worked('Quartiles of the strength data', 'Statistical software places $q_1$ at ordered position $(n+1)/4$ and $q_3$ at $3(n+1)/4$, interpolating between neighbours. Find both for $n = 80$.',
        [g('n', 'n', 80), g('x20', '20th ordered value', sSorted[19], 'psi'), g('x21', '21st ordered value', sSorted[20], 'psi'), g('x60', '60th ordered value', sSorted[59], 'psi'), g('x61', '61st ordered value', sSorted[60], 'psi')],
        [
          step('Positions.', `\\frac{{{n}} + 1}{4} = {{p1}}, \\qquad \\frac{3({{n}} + 1)}{4} = {{p3}}`, [res('p1', 'position of q1', 20.25, '', '20.25'), res('p3', 'position of q3', 60.75, '', '60.75')]),
          step('Interpolate a quarter of the way from the 20th to the 21st value.', `q_1 = {{x20}} + 0.25\\,({{x21}} - {{x20}}) = {{q1}}`, res('q1', 'first quartile', sQ1, 'psi', n(sQ1, 2))),
          step('The 60th and 61st values are both 181, so no interpolation is needed.', `q_3 = {{x60}} + 0.75\\,({{x61}} - {{x60}}) = {{q3}}`, res('q3', 'third quartile', sQ3, 'psi', n(sQ3, 2))),
          step('The interquartile range is the spread of the middle half.', `\\mathrm{IQR} = {{q3}} - {{q1}} = {{iqr}}`, res('iqr', 'interquartile range', sIQR, 'psi', n(sIQR, 2))),
        ],
        '**Meaning:** the middle half of the specimens lies between 143.5 and 181 psi. Unlike the range, the IQR ignores the extremes, so one odd specimen cannot inflate it.'),
      numq('For the 25 batch yields in Figure 5 (sorted: 61, 63, 64, 65, 65, 66, 70, 71, 71, 73, 75, 77, 78, 78, 79, 81, 83, 84, 84, 87, 88, 88, 92, 93, 95), what is the median?', S.median(yields), 0.01, '', 'With $n = 25$, odd, the median is the 13th ordered value.', ['Counting to the 13th value: 61, 63, 64, 65, 65, 66, 70, 71, 71, 73, 75, 77, **78**'], { dp: 0 }),
    ]),

    unit('u4', 'Histograms and shape', [
      text('From stems to bins', [
        'A **frequency distribution** divides the range of the data into intervals called **bins** and counts how many values fall in each. A **histogram** draws a bar over each bin with height equal to the count, or the relative frequency.',
        { eg: 'Sorting a drawer of socks by colour and counting each pile: the piles are the bins, the counts are the frequency distribution, and bars of those counts are the histogram.' },
        'Three steps: label the bin boundaries on the horizontal axis, mark the vertical scale with frequencies, draw a rectangle over each bin.',
      ]),
      text('The strength data in nine bins', [
        'Bins of width 20 psi from 70 to 250. The tallest bar is 150 to 170 with 22 specimens. The shape is one hump, roughly symmetric: the same thing the stem-and-leaf showed, more compactly.',
        'With bins of width 10 the picture is more ragged; with too few bins the shape disappears. Between 5 and 20 bins usually works, more for larger samples.',
      ], { fig: { spec: { kind: 'bars', x: bins9.map(b => b + 10), y: counts9, xlabel: 'compressive strength (psi)', ylabel: 'frequency', xlim: [65, 255], xticks: bins9.concat([250]), hi: [4] }, cap: 'Figure 7. Histogram of the 80 strengths, nine bins of width 20 psi. Counts: ' + counts9.join(', ') + '.' } }),
      text('Shape: where the mean sits against the median', [
        'In a **symmetric** histogram the mean and the median coincide.',
        { eg: 'Household incomes: most are modest and a few are enormous, so the tail stretches to the right. That is positive skew. Ages at death in a rich country stretch the other way.' },
        'With a long tail to the right, **positive skew**, the few large values pull the mean above the median.',
        'With a long tail to the left, **negative skew**, the mean falls below the median. The gap between mean and median is a quick measure of skewness.',
      ]),
      explore('Interrogate the histogram', 'Change the number of bins for the strength data. Watch the shape appear and disappear.', [
        { k: 'k', label: 'number of bins', min: 2, max: 30, step: 1, value: 9, dp: 0 },
      ], p => {
        const lo = 70, hi = 250, w = (hi - lo) / p.k; const centres = range(0, p.k - 1).map(i => lo + w * (i + 0.5)); const counts = range(0, p.k - 1).map(i => strength.filter(x => x >= lo + i * w && (i === p.k - 1 ? x <= hi : x < lo + (i + 1) * w)).length);
        return {
          plot: { kind: 'bars', x: centres, y: counts, xlabel: 'compressive strength (psi)', ylabel: 'frequency', xlim: [65, 255], xticks: [70, 110, 150, 190, 230] },
          readouts: [{ label: 'bin width', value: w.toFixed(1) + ' psi' }, { label: 'tallest bar', value: String(Math.max(...counts)) }, { label: 'sample mean', value: S.mean(strength).toFixed(1) }, { label: 'median', value: sMed.toFixed(1) }],
          lines: ['Mean 162.7 and median 161.5 are close: the distribution is nearly symmetric, whatever the binning.'],
        };
      }, [
        { q: 'What happens with two bins?', a: 'One bar on each side of 160. The shape is gone; you only learn that about half the data lies on each side.', set: { k: 2 } },
        { q: 'And with thirty?', a: 'Bins of 6 psi hold one to seven values each. The bars jump around and the single hump is hard to see through the noise.', set: { k: 30 } },
        { q: 'Does binning change the mean?', a: 'No. The mean and median are computed from the 80 values, not from the bars. Only the picture changes.' },
      ]),
      mc('A histogram of service times has a long tail to the right. Which is true?', [
        ok('The mean is larger than the median.', 'The few long service times pull the mean up; the median, the middle value, barely moves.'),
        no('The mean is smaller than the median.', 'That happens with a tail to the left.'),
        no('Mean and median are equal.', 'That is the symmetric case.'),
      ], 'Tail to the right: mean above median. Tail to the left: mean below. Symmetric: equal.'),
    ]),

    unit('u5', 'Box plots', [
      text('Five numbers, one picture', [
        'A **box plot** shows the centre, the spread, any lack of symmetry, and points far from the bulk of the data, all at once.',
        { eg: 'Delivery times at a pizza shop: the box holds the middle half, the whiskers reach the usual fastest and slowest, and the one order that took two hours sits alone as an outlier.' },
        'The box runs from $q_1$ to $q_3$, so its length is the IQR, with a line at the median.',
        'Each **whisker** extends to the most extreme data point within 1.5 IQR of the box. Points beyond the whiskers are **outliers**; beyond 3 IQR they are **extreme outliers**.',
      ]),
      text('The strength data', [
        'Box from 143.5 to 181, median 161.5. The whisker limits are $143.5 - 1.5(37.5) = 87.25$ and $181 + 1.5(37.5) = 237.25$.',
        'The values 76 and 87 fall below the lower limit and 245 above the upper limit, so they are drawn as separate points. None is beyond 3 IQR, so none is extreme.',
      ], { fig: { draw: svg => drawBox(svg, strength, 'compressive strength (psi)'), cap: 'Box plot of the 80 compressive strengths. Hollow circles are outliers beyond 1.5 IQR from the box.' } }),
      text('Comparing groups', [
        'Box plots side by side compare several groups at a glance. The textbook shows a quality index at three plants: plant 1 is highest, plant 2 has the widest spread, plant 3 the narrowest.',
        'A box plot for each shift, each supplier or each machine is often the most useful single figure in a report.',
      ]),
      numq('For the strength data, $q_1 = 143.5$ and $q_3 = 181.0$. What is the lower whisker limit, $q_1 - 1.5\\,\\mathrm{IQR}$?', sQ1 - 1.5 * sIQR, 0.05, 'psi', 'IQR is 37.5; one and a half times that is 56.25.', ['$143.5 - 1.5(181.0 - 143.5) = 143.5 - 56.25 = 87.25$', 'Values below 87.25 (there are two: 76 and 87) are plotted as outliers.'], { dp: 2 }),
    ]),

    unit('u6', 'Time sequence plots', [
      text('Order matters', [
        'A **time series** is data recorded in the order they occurred. A **time series plot** puts the value on the vertical axis and time on the horizontal axis.',
        { eg: 'Daily temperature for a year: plotted in order it shows the seasons. Shuffled, it shows nothing.' },
        'It reveals **trends**, slow drifts up or down; **cycles**, patterns that repeat; and other broad features that no summary number can show.',
        'Yearly sales show a trend. The same sales by quarter show a cycle within each year that the yearly plot hid.',
      ]),
      text('A digidot plot', [
        'A **digidot plot** puts a stem-and-leaf display beside the time series of the same data, so you see the distribution and the order at once.',
        { eg: 'The same daily temperatures with a stem-and-leaf display down the side: you see the shape of the values and their order in time at once.' },
        'For the strength data the time series wanders around 160 psi with no trend: the test order did not matter.',
        'For the hourly acetone concentrations of Topic 1, the same plot shows the downward drift in the last ten hours. Same values, very different stories.',
      ], { fig: { spec: { kind: 'curve', curves: [{ x: range(1, 80), y: strength }], points: strength.map((y, i) => ({ x: i + 1, y, r: 3.5 })), xlabel: 'test order', ylabel: 'strength (psi)', xlim: [0, 81], ymax: 260 }, cap: 'The 80 strengths in the order tested. No trend, no cycle.' } }),
      mc('Viscosity readings taken hourly average 48.0 for the first 20 hours and 43.2 for the next 20. Which display shows the problem?', [
        ok('A time series plot.', 'It shows the drop at hour 20. A histogram of all 40 values would only show two humps with no clue about when.'),
        no('A histogram.', 'A histogram throws away the order. It might show two humps, but not that the second came after the first.'),
        no('The sample mean and standard deviation.', 'They would report a mean of 45.6 with a large spread, hiding the shift entirely.'),
      ], 'Whenever data have a time order, plot them in that order first.'),
    ]),

    unit('u7', 'Probability plots', [
      text('Is it normal?', [
        'Many methods later in the course assume the data come from a normal distribution. **Probability plotting** checks that assumption by eye.',
        { eg: 'Check whether your commute times are normal by plotting them against the pattern a normal sample would give. A straight line says yes.' },
        'Sort the $n$ observations. Give the $j$-th smallest the cumulative frequency $(j - 0.5)/n$. If the data are normal, a plot of the sorted values against these frequencies on normal probability paper is close to a straight line.',
        'Without special paper: convert each $(j - 0.5)/n$ to its standard normal score $z_j$ and plot $z_j$ against the sorted value on ordinary axes.',
      ]),
      eq('Plotting positions and normal scores', `${sym('pos', '\\frac{j - 0.5}{n}')} \\;\\longrightarrow\\; ${sym('z', 'z_j')} \\quad\\text{with}\\quad \\Phi(z_j) = \\frac{j - 0.5}{n}`, [
        { k: 'pos', tex: '(j-0.5)/n', name: 'the cumulative frequency given to the $j$-th smallest observation', note: 'The half keeps the first and last points away from 0 and 1, which have no normal score.' },
        { k: 'z', tex: 'z_j', name: 'the standard normal score with that cumulative probability, read backwards from the table' },
      ], 'Read it as: **what $z$ would the $j$-th smallest of $n$ normal observations typically have?** Plot that against what was observed. A straight line means the observed values are spaced as a normal sample would be.'),
      text('Example 7: battery life', [
        'Ten service lives in minutes: 176, 191, 214, 220, 205, 192, 201, 190, 183, 185. Sorted, with positions and normal scores:',
      ], { table: { head: ['$j$', '$x_{(j)}$', '$(j - 0.5)/10$', '$z_j$'], rows: bSorted.map((x, j) => [j + 1, x, bPos[j].toFixed(2), bZ[j].toFixed(2)]), cap: 'Calculations for the normal probability plot of battery life.' } }),
      text('The plot and the fat pencil', [
        'Draw a straight line through the points, guided by the middle ones, roughly between the 25th and 75th percentiles.',
        'Imagine a fat pencil lying along the line. If it covers all the points, a normal model is adequate. Here it does.',
        'Departures have shapes: an S steeper than the line means light tails; an S flatter than the line means heavy tails; a curve bending down at the right means right skew.',
      ], { fig: { spec: { kind: 'curve', curves: [{ x: [170, 225], y: [(170 - S.mean(battery)) / S.sd(battery), (225 - S.mean(battery)) / S.sd(battery)], alt: true }], points: bSorted.map((x, j) => ({ x, y: bZ[j] + 2, r: 6 })), xlabel: 'battery life x(j) (minutes)', ylabel: 'z score + 2', xlim: [170, 225], ymax: 4.2 }, cap: 'Normal probability plot of the battery data; vertical axis shifted up by 2 so all scores are positive. The points hug the line.' } }),
      explore('Interrogate the normal scores', 'Change the sample size. Watch how the normal scores spread for the smallest and largest observation.', [
        { k: 'n', label: 'sample size $n$', min: 3, max: 50, step: 1, value: 10, dp: 0 },
      ], p => {
        const pos = range(1, p.n).map(j => (j - 0.5) / p.n); const zs = pos.map(q => S.normalInv(q));
        return {
          plot: { kind: 'curve', curves: [{ x: [0, p.n + 1], y: [0, 0] }], points: zs.map((z, i) => ({ x: i + 1, y: z + 3, r: 5 })), xlabel: 'rank j', ylabel: 'normal score z_j + 3', xlim: [0, p.n + 1], ymax: 6.2 },
          readouts: [{ label: 'smallest position $(1 - 0.5)/n$', value: pos[0].toFixed(3) }, { label: 'its normal score $z_1$', value: zs[0].toFixed(2) }, { label: 'largest score $z_n$', value: zs[zs.length - 1].toFixed(2) }],
          lines: ['A sample of 10 reaches only to about $\\pm 1.64$; a sample of 50 reaches about $\\pm 2.33$. Larger samples probe further into the tails.'],
        };
      }, [
        { q: 'Why not use $j/n$?', a: 'The last point would have cumulative frequency 1, whose normal score is infinite. The half-step keeps every score finite and the plot symmetric.' },
        { q: 'What does $n = 3$ look like?', a: 'Three scores at about $-0.97$, 0 and $+0.97$. Almost any three points can be covered by a fat pencil, so small samples cannot really test normality.', set: { n: 3 } },
      ]),
      mc('A normal probability plot of 19 breakdown times bends downward at the right: the largest values sit far to the right of the line. What does this suggest?', [
        ok('The distribution is skewed to the right, not normal.', 'The largest observations are more spread out than a normal sample would be: a long right tail. (The homework data 0.19 to 72.89 minutes behave like this.)'),
        no('The data are normal with a large variance.', 'A large variance only tilts the line; it does not bend it.'),
        no('The plotting positions were computed wrongly.', 'A computation error would scramble the points, not produce a smooth bend.'),
      ], 'Straight line: normal. Smooth bend: a different shape. The direction of the bend tells you which.'),
    ]),
  ],

  problems: [
    problem('Insulating fluid breakdown times', 'Homework 2, Problem 1', 'Breakdown times at 34 kV, in minutes: 0.19, 0.78, 0.96, 1.31, 2.78, 3.16, 4.15, 4.67, 4.85, 6.50, 7.35, 8.01, 8.27, 12.06, 31.75, 32.52, 33.91, 36.71, 72.89. Find the sample mean and standard deviation.', [
      part('Sample mean', [`$n = 19$, sum $= ${hw1.reduce((a, b) => a + b, 0).toFixed(2)}$`, `$\\bar{x} = ${hw1.reduce((a, b) => a + b, 0).toFixed(2)}/19$`], `${S.mean(hw1).toFixed(3)} minutes`),
      part('Sample standard deviation', [`$\\sum(x_i - \\bar{x})^2 = ${hw1.reduce((a, x) => a + (x - S.mean(hw1)) ** 2, 0).toFixed(2)}$`, `$s^2 = ${hw1.reduce((a, x) => a + (x - S.mean(hw1)) ** 2, 0).toFixed(2)}/18 = ${S.variance(hw1).toFixed(3)}$`], `s = ${S.sd(hw1).toFixed(3)} minutes`),
      part('Does a normal probability plot look straight?', ['The values run from 0.19 to 72.89 with most below 10: strong right skew. The plot bends downward at the right.'], 'No; breakdown time is not normally distributed'),
    ]),
    problem('Fatigue crack lengths', 'Homework 2, Problem 2', 'Nine crack lengths in mm: 2.13, 2.96, 3.02, 1.82, 1.15, 1.37, 2.04, 2.47, 2.60.', [
      part('(a) Sample mean', [`sum $= ${hw2.reduce((a, b) => a + b, 0).toFixed(2)}$, divide by 9`], `${S.mean(hw2).toFixed(3)} mm`),
      part('(b) Sample variance and standard deviation', [`$\\sum(x_i - \\bar{x})^2 = ${hw2.reduce((a, x) => a + (x - S.mean(hw2)) ** 2, 0).toFixed(4)}$`, `$s^2 = ${hw2.reduce((a, x) => a + (x - S.mean(hw2)) ** 2, 0).toFixed(4)}/8$`], `s² = ${S.variance(hw2).toFixed(4)} mm², s = ${S.sd(hw2).toFixed(4)} mm`),
      part('(c) Dot diagram', ['Nine dots from 1.15 to 3.02, centre near 2.2, fairly even spread.'], 'Location about 2.2 mm, scatter about 1.9 mm'),
    ]),
    problem('pH measured eight times', 'Homework 2, Problem 3', 'One operator, one instrument: 7.15, 7.20, 7.18, 7.19, 7.21, 7.20, 7.16, 7.18.', [
      part('(a) Sample mean', [`sum $= ${hw3.reduce((a, b) => a + b, 0).toFixed(2)}$, divide by 8`], `${S.mean(hw3).toFixed(4)}`),
      part('(b) Sample variance and standard deviation', [`$s^2 = ${hw3.reduce((a, x) => a + (x - S.mean(hw3)) ** 2, 0).toFixed(5)}/7$`], `s² = ${S.variance(hw3).toFixed(5)}, s = ${S.sd(hw3).toFixed(4)}`),
      part('(c) Sources of variability', ['The instrument\'s resolution and drift, the operator\'s technique, temperature of the solution, electrode condition.'], 'Instrument, operator, temperature, electrode'),
    ]),
    problem('Suspended solids in a lake', 'Homework 2, Problem 4', 'Sixty measurements of suspended solids (mg/L). Build a stem-and-leaf diagram and compute the mean, standard deviation and median.', [
      part('Stem-and-leaf (stem = tens, leaf = units digit)', (() => { const m = {}; solids.forEach(x => { const st = Math.floor(x / 10); (m[st] = m[st] || []).push(Math.floor(x % 10)); }); return Object.keys(m).sort((a, b) => a - b).map(st => `$${st}$ | ${m[st].sort((a, b) => a - b).join(' ')}`); })(), 'Roughly symmetric, centred in the 50s and 60s, from 29.8 to 89.8'),
      part('Mean, standard deviation, median', [`$\\bar{x} = ${solids.reduce((a, b) => a + b, 0).toFixed(1)}/60$`, `$s = \\sqrt{${S.variance(solids).toFixed(2)}}$`, `median = average of the 30th and 31st ordered values, ${S.sorted(solids)[29]} and ${S.sorted(solids)[30]}`], `mean ${S.mean(solids).toFixed(2)}, s = ${S.sd(solids).toFixed(2)}, median ${S.median(solids).toFixed(2)} mg/L`),
    ]),
    problem('Octane ratings', 'Homework 2, Problem 5', 'Eighty-two octane ratings (83.4 to 100.3). Construct a frequency distribution and histogram with eight bins.', [
      part('Frequency distribution', ['Range $100.3 - 83.4 = 16.9$; eight bins of width 2.25 starting at 83.0:'].concat(octBins.map(b => `$${b[0].toFixed(2)} \\le x < ${b[1].toFixed(2)}$: ${b[2]}`)), `Peak in the 89.75 to 92.00 bin; sum of counts ${octBins.reduce((a, b) => a + b[2], 0)}`),
      part('Shape', [`mean ${S.mean(octane).toFixed(2)}, median ${S.median(octane).toFixed(2)}: mean slightly above median`], 'Roughly symmetric with a slight right tail (the 98.8 and 100.3 values)'),
    ]),
    problem('Cold-start ignition times', 'Homework 2, Problem 7', 'Times in seconds: 1.75, 1.92, 2.62, 2.35, 3.09, 3.15, 2.53, 1.91.', [
      part('(a) Sample mean and standard deviation', [`$\\bar{x} = ${hw7.reduce((a, b) => a + b, 0).toFixed(2)}/8$`, `$s^2 = ${hw7.reduce((a, x) => a + (x - S.mean(hw7)) ** 2, 0).toFixed(4)}/7$`], `mean ${S.mean(hw7).toFixed(3)} s, s = ${S.sd(hw7).toFixed(3)} s`),
      part('(b) Box plot', [`Sorted: ${S.sorted(hw7).join(', ')}`, `$q_1$ at position 2.25: ${S.quantileMinitab(hw7, 0.25).toFixed(3)}`, `Median: ${S.median(hw7).toFixed(3)}`, `$q_3$ at position 6.75: ${S.quantileMinitab(hw7, 0.75).toFixed(3)}`, `IQR $= ${(S.quantileMinitab(hw7, 0.75) - S.quantileMinitab(hw7, 0.25)).toFixed(3)}$. No point lies more than 1.5 IQR beyond the box, so there are no outliers.`], 'Box 1.913 to 2.973, median 2.44, whiskers to 1.75 and 3.15'),
    ]),
    problem('Hourly viscosity', 'Homework 2, Problem 8', 'Forty hourly viscosity readings: about 48 for the first 20 hours, about 43 for the last 20. Specifications are 48 ± 2.', [
      part('(a) What the time series shows', ['The first 20 readings sit between 47.2 and 48.9; from hour 21 they drop to 42.8 to 43.6 and stay there.'], 'A step change in the process level at hour 21'),
      part('(b) Process performance against 48 ± 2', ['All of the first 20 readings are within 46 to 50; all of the last 20 are below 46.'], 'Half the production is out of specification; the process shifted'),
    ]),
    problem('Concentration measured six times', 'Homework 2, Problem 11', 'Readings in g/L: 63.2, 67.1, 65.8, 64.0, 65.1, 65.3. The target is 65.0 g/L.', [
      part('(a) Sample mean, and is it close to target?', [`$\\bar{x} = ${hw11.reduce((a, b) => a + b, 0).toFixed(1)}/6 = ${S.mean(hw11).toFixed(2)}$`, 'The mean is 0.08 above target, far less than the spread of the readings.'], `${S.mean(hw11).toFixed(2)} g/L; close enough, given a standard deviation of ${S.sd(hw11).toFixed(2)}`),
      part('(b) Sample variance and standard deviation', [`$s^2 = ${hw11.reduce((a, x) => a + (x - S.mean(hw11)) ** 2, 0).toFixed(3)}/5$`], `s² = ${S.variance(hw11).toFixed(3)}, s = ${S.sd(hw11).toFixed(3)} g/L`),
      part('(c) Sources of variability and why a small variance matters', ['Apparatus set-up, reagent lot, operator, instrument. A small variance means one reading is enough to tell whether the solution is on target.'], 'Set-up and reagent; precision lets a single reading decide'),
    ]),
  ],
};
