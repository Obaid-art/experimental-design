// films.js - the course's films: one per newly introduced concept, plus a picture for the worked examples
// whose meaning is a picture (an area, a count piling up, an interval on a line). Spliced into the topics
// by install(), right after the card named in `after`. Every step is one slow motion with its caption
// outside the picture; selftest audits every film for text collisions.
import * as St from '../js/stats.js';
import { film } from './kit.js';

const lin = (a, b, n = 160) => { const r = []; for (let i = 0; i < n; i++) r.push(a + (b - a) * i / (n - 1)); return r; };
// deterministic pseudo-random numbers, so a film plays the same way every time
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = r => { const u = Math.max(r(), 1e-9), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const npdf = (mu, s) => x => St.normalPdf((x - mu) / s) / s;
const sum = a => a.reduce((x, y) => x + y, 0);

// ---------------------------------------------------------------- Topic 1
const pull = [12.6, 12.9, 13.4, 12.3, 13.6, 13.5, 12.6, 13.1];
const filmVariability = film('Eight measurements, one picture', 'The same connector design, measured eight times. Watch the numbers become a dot diagram.', [
  { cap: 'A line for pull-off force, in pounds. Nothing on it yet.', play: async S => {
    S.st = {}; S.st.A = S.axes({ x: [12, 14], y: [0, 1], xticks: [12, 12.5, 13, 13.5, 14], yaxis: false, B: 84, T: 60 });
  } },
  { cap: 'Each measurement lands where its value is. Equal values stack.', play: async S => {
    const { A } = S.st; const seen = {}; S.st.dots = [];
    for (const v of pull) { const k = v.toFixed(1); seen[k] = (seen[k] || 0) + 1; const d = S.dot(A.X(v), A.Y(0) - 10 - (seen[k] - 1) * 16, 7); S.st.dots.push(d); await S.drop(d, A.T + 20, 900); await S.wait(250); }
  } },
  { cap: 'They cluster around 13.0: that is the location, the sample mean.', play: async S => {
    const { A } = S.st; const m = St.mean(pull); const l = S.line(A.X(m), A.Y(0), A.X(m), A.T + 46, 'mark'); await S.draw(l, 900);
    const t = S.label(A.X(m), A.T + 36, 'x̄ = ' + m.toFixed(1), { anchor: 'middle', cls: 'hi' }); await S.show(t);
  } },
  { cap: 'And they spread from 12.3 to 13.6: that is the variability. Both are in every data set.', play: async S => {
    const { A } = S.st; const lo = Math.min(...pull), hi = Math.max(...pull); const b = S.bracket(A.X(lo), A.X(hi), A.Y(0) + 44, 'mark blue');
    await S.reveal(b, 1000); const t = S.label((A.X(lo) + A.X(hi)) / 2, A.Y(0) + 66, 'spread 12.3 to 13.6 lb', { anchor: 'middle', cls: 'lab' }); await S.show(t);
  } },
]);

const ccData = (() => { const r = rng(7); const v = []; for (let i = 0; i < 20; i++) v.push(+(13 + 0.3 * gauss(r)).toFixed(2)); v[17] = 14.15; return v; })();
const filmControlChart = film('A control chart forming', 'One measurement every hour. The chart is built from the first ten, then the next ten are judged by it.', [
  { cap: 'Hours 1 to 10: the measurements plotted in time order.', play: async S => {
    S.st = {}; const A = S.st.A = S.axes({ x: [0, 25], y: [11.8, 14.4], xticks: [1, 5, 10, 15, 20], yticks: [12, 13, 14], xlabel: 'hour', ylabel: 'measurement', R: 14 });
    S.st.dots = []; for (let i = 0; i < 10; i++) { const d = S.dot(A.X(i + 1), A.Y(ccData[i]), 5); S.st.dots.push(d); await S.drop(d, A.T, 500); await S.wait(80); }
  } },
  { cap: 'The centre line: the average of those ten.', play: async S => {
    const { A } = S.st; const m = St.mean(ccData.slice(0, 10)); S.st.m = m; S.st.s = St.sd(ccData.slice(0, 10)); const l = S.line(A.X(0.5), A.Y(m), A.X(20.5), A.Y(m), 'mark green'); await S.draw(l, 1200);
    const t = S.label(A.X(21), A.Y(m) + 5, 'centre', { cls: 'lab' }); await S.show(t);
  } },
  { cap: 'Control limits three standard deviations either side: the band of ordinary scatter.', play: async S => {
    const { A, m, s } = S.st; const u = S.line(A.X(0.5), A.Y(m + 3 * s), A.X(20.5), A.Y(m + 3 * s), 'mark soft'), l = S.line(A.X(0.5), A.Y(m - 3 * s), A.X(20.5), A.Y(m - 3 * s), 'mark soft');
    await Promise.all([S.draw(u, 1200), S.draw(l, 1200)]); const t1 = S.label(A.X(21), A.Y(m + 3 * s) + 5, 'upper limit', { cls: 'lab' }), t2 = S.label(A.X(21), A.Y(m - 3 * s) + 5, 'lower limit', { cls: 'lab' }); await S.showAll([t1, t2]);
  } },
  { cap: 'Hours 11 to 20 arrive. Inside the band, leave the process alone. Hour 18 is outside: something changed. Look for the cause.', play: async S => {
    const { A } = S.st; for (let i = 10; i < 20; i++) { const out = ccData[i] > S.st.m + 3 * S.st.s; const d = S.dot(A.X(i + 1), A.Y(ccData[i]), out ? 7 : 5, out ? 'dot hi' : 'dot'); await S.drop(d, A.T, 500); await S.wait(80); }
  } },
]);

// ---------------------------------------------------------------- Topic 2
const bitsPmf = [0, 1, 2, 3, 4].map(x => St.binomPmf(x, 4, 0.1));
const filmPmf = film('A pmf, bar by bar', 'Four bits sent, each in error with probability 0.1. Each possible number of errors gets a bar as tall as its probability.', [
  { cap: 'The possible values of X, the number of bits in error: 0, 1, 2, 3, 4.', play: async S => {
    S.st = {}; S.st.A = S.axes({ x: [-0.6, 4.6], y: [0, 0.75], xticks: [0, 1, 2, 3, 4], yticks: [0, 0.2, 0.4, 0.6], xlabel: 'x, bits in error', ylabel: 'f(x)' });
  } },
  { cap: 'Most sends have no error: f(0) = 0.6561. One error is next most likely. Three or four errors are almost never seen.', play: async S => {
    const { A } = S.st; const w = (A.x1 - A.x0) / 5 * 0.5;
    for (let x = 0; x <= 4; x++) { const p = bitsPmf[x]; const r = S.rect(A.X(x) - w / 2, A.Y(p), w, A.Y(0) - A.Y(p), 'bar'); await S.rise(r, 800); const t = S.label(A.X(x), A.Y(p) - 8, p.toFixed(4), { anchor: 'middle', cls: 'lab' }); await S.show(t, 400); }
  } },
  { cap: 'The five heights add to exactly 1: one of these five things must happen. That is all a pmf is: a probability for each value.', play: async S => {
    const { A } = S.st; const t = S.label(A.X(3), A.Y(0.55), 'heights add to 1', { anchor: 'middle', cls: 'big' }); await S.show(t);
  } },
]);

const trialsSeq = (() => { const r = rng(11); return Array.from({ length: 8 }, () => Array.from({ length: 10 }, () => r() < 0.3)); })();
const filmBinomial = film('Ten trials, one count', 'Ten free throws, each going in with probability 0.3. The count of successes is the random variable; repeat the ten throws and the counts pile up into the binomial shape.', [
  { cap: 'Ten trials waiting at the top; an axis for the count of successes below.', play: async S => {
    S.st = {}; const A = S.st.A = S.axes({ x: [-0.6, 10.6], y: [0, 8.5], xticks: [0, 2, 4, 6, 8, 10], yaxis: false, xlabel: 'number of successes in 10 trials', T: 90, B: 52 });
    S.st.cells = []; for (let i = 0; i < 10; i++) S.st.cells.push(S.rect(A.X(i + 0.5) - 14, 22, 28, 28, 'bar soft'));
    S.st.piles = Array(11).fill(0);
  } },
  { cap: 'Trial by trial: green is a success. Three successes this time, so one dot lands at 3.', play: async S => {
    const { A, cells } = S.st; const seq = trialsSeq[0]; let k = 0;
    for (let i = 0; i < 10; i++) { if (seq[i]) { cells[i].setAttribute('class', 'bar green'); k++; } else cells[i].setAttribute('class', 'bar soft'); await S.wait(220); }
    await S.wait(300); const d = S.dot(A.X(k), A.Y(0) - 10 - S.st.piles[k] * 15, 6, 'dot green'); S.st.piles[k]++; await S.drop(d, 70, 900);
  } },
  { cap: 'Seven more rounds of ten throws. The counts differ from round to round; that is what makes the count a random variable.', play: async S => {
    const { A, cells } = S.st;
    for (let r = 1; r < 8; r++) { const seq = trialsSeq[r]; let k = 0; for (let i = 0; i < 10; i++) { if (seq[i]) { cells[i].setAttribute('class', 'bar green'); k++; } else cells[i].setAttribute('class', 'bar soft'); await S.wait(70); } const d = S.dot(A.X(k), A.Y(0) - 10 - S.st.piles[k] * 15, 6, 'dot green'); S.st.piles[k]++; await S.drop(d, 70, 600); await S.wait(120); }
  } },
  { cap: 'After thousands of rounds the pile takes a fixed shape: the binomial pmf with n = 10 and p = 0.3, drawn here as bars.', play: async S => {
    const { A } = S.st; const scale = 8.5 / 0.27;
    for (let x = 0; x <= 10; x++) { const p = St.binomPmf(x, 10, 0.3) * scale * 0.95; const r = S.rect(A.X(x) - 11, A.Y(p), 22, A.Y(0) - A.Y(p), 'bar'); r.setAttribute('opacity', 0.35); S.svg.insertBefore(r, S.svg.firstChild); await S.rise(r, 350); }
  } },
]);

const events = (() => { const r = rng(5); const t = []; let x = 0; while (true) { x += -Math.log(Math.max(r(), 1e-9)) / 1.8; if (x > 10) break; t.push(x); } return t; })();
const filmPoisson = film('Events at random in time', 'Phone calls reaching a help desk over ten minutes. No timetable, one at a time, the same rate throughout: a Poisson process.', [
  { cap: 'A ten-minute stretch of time.', play: async S => {
    S.st = {}; S.st.A = S.axes({ x: [0, 10], y: [0, 5], xticks: [0, 2, 4, 6, 8, 10], yaxis: false, T: 40, B: 160 });
  } },
  { cap: 'Each call is a mark at the moment it arrives. The gaps are irregular; that is what random arrivals look like.', play: async S => {
    const { A } = S.st; for (const t of events) { const d = S.dot(A.X(t), A.Y(0) - 12, 5, 'dot hi'); await S.drop(d, A.T + 10, 500); await S.wait(60); }
  } },
  { cap: 'Cut the time into one-minute intervals and count the calls in each. The counts are the Poisson random variable.', play: async S => {
    const { A } = S.st; S.st.counts = Array(10).fill(0); events.forEach(t => S.st.counts[Math.min(9, Math.floor(t))]++);
    for (let i = 1; i < 10; i++) { const l = S.line(A.X(i), A.Y(0), A.X(i), A.T + 4, 'mark soft'); await S.draw(l, 250); }
    for (let i = 0; i < 10; i++) { const t = S.label(A.X(i + 0.5), A.T + 22, String(S.st.counts[i]), { anchor: 'middle', cls: 'big' }); await S.show(t, 350); }
  } },
  { cap: 'How often each count occurred, in these ten minutes: the shape a Poisson pmf with mean 1.8 would predict in the long run.', play: async S => {
    const { A, counts } = S.st; const base = S.H - 26; const freq = Array(6).fill(0); counts.forEach(c => freq[Math.min(5, c)]++);
    const x0 = A.X(1.2), gap = 70; const lab = S.label(A.X(0.2), base - 70, 'count:', { cls: 'lab' }); await S.show(lab, 300);
    for (let c = 0; c <= 5; c++) { const h = freq[c] * 14; const x = x0 + c * gap; const t = S.label(x, base + 4, String(c), { anchor: 'middle', cls: 'tick' }); await S.show(t, 200); if (h) { const r = S.rect(x - 16, base - 12 - h, 32, h, 'bar'); await S.rise(r, 500); } }
  } },
]);

const b18 = x => St.binomPmf(x, 18, 0.1);
const filmBinomialSums = film('Exactly, at least, between: which bars', 'The water-sample pmf, n = 18 and p = 0.1. Every answer in Example 3-18 is a set of bars.', [
  { cap: 'The pmf: a bar for each possible number of polluted samples. Beyond 7 the bars are too small to see.', play: async S => {
    S.st = {}; const A = S.st.A = S.axes({ x: [-0.6, 8.6], y: [0, 0.36], xticks: [0, 1, 2, 3, 4, 5, 6, 7, 8], yticks: [0, 0.1, 0.2, 0.3], xlabel: 'x, samples with the pollutant', ylabel: 'f(x)' });
    S.st.bars = []; const w = 34; for (let x = 0; x <= 8; x++) { const p = b18(x); const r = S.rect(A.X(x) - w / 2, A.Y(p), w, A.Y(0) - A.Y(p), 'bar'); S.st.bars.push(r); await S.rise(r, 350); }
  } },
  { cap: '"Exactly 2": one bar. Its height is 0.284.', play: async S => {
    const { A, bars } = S.st; bars.forEach(b => b.setAttribute('class', 'bar soft')); bars[2].setAttribute('class', 'bar hi'); const t = S.label(A.X(2), A.Y(b18(2)) - 10, '0.284', { anchor: 'middle', cls: 'hi' }); await S.show(t); S.st.t2 = t;
  } },
  { cap: '"At least 4": every bar from 4 upward, fifteen of them. Easier to take the four bars below 4 and subtract from 1: 0.098.', play: async S => {
    const { A, bars } = S.st; await S.fade(S.st.t2, 0, 300); bars.forEach((b, x) => b.setAttribute('class', x >= 4 ? 'bar hi' : 'bar soft')); await S.wait(900);
    bars.forEach((b, x) => b.setAttribute('class', x < 4 ? 'bar' : 'bar hi')); const t = S.label(A.X(5.5), A.Y(0.17), '1 − (bars 0 to 3) = 0.098', { anchor: 'middle', cls: 'hi' }); await S.show(t); S.st.t4 = t;
  } },
  { cap: '"3 ≤ X < 7" means 3, 4, 5 and 6: four bars, and 7 is not one of them. Their heights add to 0.265.', play: async S => {
    const { A, bars } = S.st; await S.fade(S.st.t4, 0, 300); bars.forEach((b, x) => b.setAttribute('class', x >= 3 && x <= 6 ? 'bar hi' : 'bar soft')); const t = S.label(A.X(5.5), A.Y(0.17), 'bars 3 to 6 = 0.265', { anchor: 'middle', cls: 'hi' }); await S.show(t);
  } },
]);

const filmPoissonDisk = film('Twelve particles, or at most twelve', 'The optical-disk pmf with mean 10. "Exactly 12" is one bar; "12 or fewer" is a run of bars.', [
  { cap: 'The Poisson pmf with λ = 10: bars from 0 to 25, peaking near 10.', play: async S => {
    S.st = {}; const A = S.st.A = S.axes({ x: [-0.8, 25.8], y: [0, 0.15], xticks: [0, 5, 10, 15, 20, 25], yticks: [0, 0.05, 0.1], xlabel: 'x, particles on the disk', ylabel: 'f(x)' });
    S.st.bars = []; const w = 16; for (let x = 0; x <= 25; x++) { const p = St.poissonPmf(x, 10); const r = S.rect(A.X(x) - w / 2, A.Y(p), w, A.Y(0) - A.Y(p), 'bar'); S.st.bars.push(r); await S.rise(r, 120); }
  } },
  { cap: 'Exactly 12: one bar, height 0.095.', play: async S => {
    const { A, bars } = S.st; bars.forEach(b => b.setAttribute('class', 'bar soft')); bars[12].setAttribute('class', 'bar hi'); S.st.t = S.label(A.X(12), A.Y(St.poissonPmf(12, 10)) - 10, '0.095', { anchor: 'middle', cls: 'hi' }); await S.show(S.st.t);
  } },
  { cap: 'Twelve or fewer: the bars from 0 to 12 together, 0.792 of the whole.', play: async S => {
    const { A, bars } = S.st; await S.fade(S.st.t, 0, 300); for (let x = 0; x <= 12; x++) { bars[x].setAttribute('class', 'bar hi'); await S.wait(90); } const t = S.label(A.X(18), A.Y(0.09), 'bars 0 to 12 = 0.792', { anchor: 'middle', cls: 'hi' }); await S.show(t);
  } },
]);

// ---------------------------------------------------------------- Topic 3
const gam = x => x * Math.exp(-x / 2) / 4; // a smooth density on x > 0
const gamInt = (a, b) => { const n = 400; let s = 0; for (let i = 0; i < n; i++) { const x = a + (b - a) * (i + 0.5) / n; s += gam(x); } return s * (b - a) / n; };
const filmArea = film('Probability is area', 'A continuous variable has no bars. Its density is a curve, and probabilities are areas under it.', [
  { cap: 'The density curve. Its height says where values are dense, not how probable any single value is.', play: async S => {
    S.st = {}; const A = S.st.A = S.axes({ x: [0, 12], y: [0, 0.2], xticks: [0, 2, 4, 6, 8, 10, 12], yticks: [0, 0.1, 0.2], xlabel: 'x', ylabel: 'f(x)' });
    S.st.c = S.curve(A, lin(0, 12), gam); await S.reveal(S.st.c, 1800);
  } },
  { cap: 'P(3 ≤ X ≤ 6) is the area between 3 and 6: 0.36 of the whole.', play: async S => {
    const { A } = S.st; const a = S.area(A, gam, 3, 6); S.svg.insertBefore(a, S.st.c); await S.grow(a, 1800); const t = S.label(A.X(4.5), A.Y(0.03), gamInt(3, 6).toFixed(2), { anchor: 'middle', cls: 'big' }); await S.show(t);
  } },
  { cap: 'At a single point there is no width, so no area: P(X = 8) = 0. The height f(8) = 0.04 is a density, not a probability.', play: async S => {
    const { A } = S.st; const l = S.line(A.X(8), A.Y(0), A.X(8), A.Y(gam(8)), 'mark'); await S.draw(l, 700); const t = S.label(A.X(8) + 8, A.Y(gam(8)) - 10, 'height 0.04, width 0', { cls: 'hi' }); await S.show(t);
  } },
  { cap: 'The whole area, from 0 to infinity, is 1: the variable must land somewhere.', play: async S => {
    const { A } = S.st; const a = S.area(A, gam, 0, 12, 'area green'); S.svg.insertBefore(a, S.svg.firstChild); await S.grow(a, 2000);
  } },
]);

const filmStandardise = film('Standardising: 13 mA becomes z = 1.5', 'Current is normal with mean 10 and standard deviation 2. Any question about it becomes a question about the standard normal.', [
  { cap: 'Top: the current, N(10, 2²), with 13 mA marked. Bottom: the standard normal, N(0, 1), waiting.', play: async S => {
    S.st = {}; const top = S.st.top = S.axes({ x: [2, 18], y: [0, 0.22], xticks: [4, 6, 8, 10, 12, 14, 16], T: 24, B: 230, L: 56, R: 20, yaxis: false });
    const bot = S.st.bot = S.axes({ x: [-4, 4], y: [0, 0.44], xticks: [-3, -2, -1, 0, 1, 2, 3], T: 216, B: 38, L: 56, R: 20, yaxis: false });
    S.text(top.X(2) + 4, top.T + 14, 'x, current (mA)', { cls: 'lab' }); S.text(bot.X(-4) + 4, bot.T + 14, 'z, standard normal', { cls: 'lab' });
    S.st.c1 = S.curve(top, lin(2, 18), npdf(10, 2)); await S.reveal(S.st.c1, 1500);
    const l = S.line(top.X(13), top.Y(0), top.X(13), top.Y(npdf(10, 2)(13)), 'mark'); await S.draw(l, 600); S.st.l1 = l;
    const t = S.label(top.X(13) + 6, top.Y(npdf(10, 2)(13)) - 8, 'x = 13', { cls: 'hi' }); await S.show(t);
  } },
  { cap: 'Subtract the mean, 13 − 10 = 3, and divide by the standard deviation, 3 / 2 = 1.5. The point moves to z = 1.5 on the standard scale.', play: async S => {
    const { top, bot } = S.st; S.st.c2 = S.curve(bot, lin(-4, 4), npdf(0, 1)); await S.reveal(S.st.c2, 1500);
    const d = S.dot(bot.X(1.5), bot.Y(0), 6, 'dot hi'); await S.slide(d, top.X(13), top.Y(0), 1400);
    const l = S.line(bot.X(1.5), bot.Y(0), bot.X(1.5), bot.Y(npdf(0, 1)(1.5)), 'mark'); await S.draw(l, 600);
    const t = S.label(bot.X(1.5) + 6, bot.Y(npdf(0, 1)(1.5)) - 8, 'z = 1.5', { cls: 'hi' }); await S.show(t);
  } },
  { cap: 'The area beyond 13 on top equals the area beyond 1.5 below: 0.0668. The table knows the bottom curve, so it answers the top question.', play: async S => {
    const { top, bot, c1, c2 } = S.st; const a1 = S.area(top, npdf(10, 2), 13, 18, 'area verm'); S.svg.insertBefore(a1, c1); const a2 = S.area(bot, npdf(0, 1), 1.5, 4, 'area verm'); S.svg.insertBefore(a2, c2);
    await Promise.all([S.grow(a1, 1600), S.grow(a2, 1600)]); const p = (1 - St.normalCdf(1.5)).toFixed(4);
    const t1 = S.label(top.X(15.8), top.Y(0.05), p, { anchor: 'middle', cls: 'big' }), t2 = S.label(bot.X(3.0), bot.Y(0.1), p, { anchor: 'middle', cls: 'big' }); await S.showAll([t1, t2]);
  } },
]);

const filmBetween = film('Between 9 and 11 mA: an area with two edges', 'The same current, N(10, 2²). A probability between two values is the area between two lines.', [
  { cap: 'The curve, with the two limits 9 and 11 marked.', play: async S => {
    S.st = {}; const A = S.st.A = S.axes({ x: [2, 18], y: [0, 0.22], xticks: [4, 6, 8, 10, 12, 14, 16], yaxis: false, xlabel: 'current (mA)' });
    S.st.c = S.curve(A, lin(2, 18), npdf(10, 2)); await S.reveal(S.st.c, 1500);
    for (const v of [9, 11]) { const l = S.line(A.X(v), A.Y(0), A.X(v), A.Y(npdf(10, 2)(v)), 'mark'); await S.draw(l, 500); }
  } },
  { cap: 'The area between them is Φ(0.5) − Φ(−0.5) = 0.383: everything to the left of 11, minus everything to the left of 9.', play: async S => {
    const { A, c } = S.st; const a = S.area(A, npdf(10, 2), 9, 11); S.svg.insertBefore(a, c); await S.grow(a, 1500); const t = S.label(A.X(10), A.Y(0.06), (St.normalCdf(0.5) - St.normalCdf(-0.5)).toFixed(3), { anchor: 'middle', cls: 'big' }); await S.show(t);
  } },
  { cap: 'The 98th percentile is the reverse question: slide a line right until 0.98 of the area is to its left. It stops at 14.1 mA.', play: async S => {
    const { A, c } = S.st; const a = S.area(A, npdf(10, 2), 2, 14.1, 'area green'); S.svg.insertBefore(a, S.svg.firstChild); await S.grow(a, 2200);
    const l = S.line(A.X(14.1), A.Y(0), A.X(14.1), A.Y(0.16), 'mark green'); await S.draw(l, 500); const t = S.label(A.X(17.9), A.Y(0.205), '0.98 of the area lies left of 14.1', { anchor: 'end', cls: 'lab' }); await S.show(t);
  } },
]);

const drill = x => x < 12.5 ? 0 : 20 * Math.exp(-20 * (x - 12.5));
const filmDrill = film('The scrapped holes are a tail', 'Hole diameters pile up just above 12.5 mm and thin out quickly. Scrap is everything beyond 12.60.', [
  { cap: 'The density f(x) = 20 e^(−20(x − 12.5)): tall at 12.5 and falling fast.', play: async S => {
    S.st = {}; const A = S.st.A = S.axes({ x: [12.48, 12.8], y: [0, 22], xticks: [12.5, 12.6, 12.7, 12.8], yticks: [0, 10, 20], xlabel: 'diameter (mm)', ylabel: 'f(x)' });
    S.st.c = S.curve(A, lin(12.5, 12.8), drill); await S.reveal(S.st.c, 1600);
  } },
  { cap: 'The scrap limit at 12.60. Beyond it, the area is e^(−2) = 0.135: about 13.5 percent of holes are scrapped.', play: async S => {
    const { A, c } = S.st; const l = S.line(A.X(12.6), A.Y(0), A.X(12.6), A.Y(drill(12.6)), 'mark'); await S.draw(l, 600);
    const a = S.area(A, drill, 12.6, 12.8, 'area verm'); S.svg.insertBefore(a, c); await S.grow(a, 1600); const t = S.label(A.X(12.71), A.Y(3.2), '0.135', { anchor: 'middle', cls: 'big' }); await S.show(t);
  } },
]);

// ---------------------------------------------------------------- Topic 4
const popPts = (() => { const r = rng(3); return Array.from({ length: 60 }, () => ({ x: 80 + 560 * r(), y: 60 + 150 * r() })); })();
const sampleIdx = [4, 11, 19, 27, 33, 41, 48, 57];
const filmSample = film('Population and sample', 'Sixty units in the population; eight are chosen at random. The eight are the sample, and anything computed from them is a statistic.', [
  { cap: 'The population: every unit that could be measured. Usually we never see them all.', play: async S => {
    S.st = {}; S.st.pop = []; for (const p of popPts) { const d = S.dot(p.x, p.y, 5, 'dot soft'); S.st.pop.push(d); } S.st.pop.forEach(d => d.setAttribute('opacity', 0)); await S.showAll(S.st.pop, 1200);
    const t = S.text(80, 36, 'population', { cls: 'lab' }); const t2 = S.text(80, 300, 'sample', { cls: 'lab' }); t2.setAttribute('opacity', 0); S.st.t2 = t2;
  } },
  { cap: 'Eight units drawn by chance, one at a time, and set in a row. Every unit had the same chance: a random sample.', play: async S => {
    await S.show(S.st.t2, 500); S.st.row = [];
    for (let k = 0; k < 8; k++) { const src = S.st.pop[sampleIdx[k]]; src.setAttribute('class', 'dot hi'); await S.wait(250); const d = S.dot(120 + k * 62, 320, 7, 'dot hi'); S.st.row.push(d); await S.slide(d, +src.getAttribute('cx'), +src.getAttribute('cy'), 900); src.setAttribute('class', 'dot soft'); }
  } },
  { cap: 'Measure the eight and average them: a statistic. Another draw would give eight other units and a different average.', play: async S => {
    const b = S.bracket(120, 120 + 7 * 62, 352, 'mark blue'); await S.reveal(b, 900); const t = S.label(120 + 3.5 * 62, 376, 'x̄ of these eight', { anchor: 'middle', cls: 'lab' }); await S.show(t);
  } },
]);

const histData = (() => { const r = rng(21); return Array.from({ length: 30 }, () => +(85 + 5 * gauss(r)).toFixed(1)); })();
const filmHistogram = film('Dots into bins', 'Thirty measurements. Sort them into bins of width 5 and the shape of the data appears.', [
  { cap: 'The thirty values along the axis, each a dot. Together they are hard to read.', play: async S => {
    S.st = {}; const A = S.st.A = S.axes({ x: [70, 100], y: [0, 10], xticks: [70, 75, 80, 85, 90, 95, 100], yaxis: false, xlabel: 'measurement', T: 40 });
    S.st.dots = []; const r = rng(2); for (const v of histData) { const d = S.dot(A.X(v), A.Y(0) - 14 - 30 * r(), 5); S.st.dots.push(d); d.setAttribute('opacity', 0); } await S.showAll(S.st.dots, 1200);
  } },
  { cap: 'Bin edges every 5 units: 70 to 75, 75 to 80, and so on. Each value belongs to exactly one bin.', play: async S => {
    const { A } = S.st; for (let e = 70; e <= 100; e += 5) { const l = S.line(A.X(e), A.Y(0), A.X(e), A.T + 10, 'mark soft'); await S.draw(l, 300); }
  } },
  { cap: 'Each dot moves to the middle of its bin and stacks on the ones already there. The stacks are the frequency distribution.', play: async S => {
    const { A, dots } = S.st; const piles = {}; const order = histData.map((v, i) => i).sort((i, j) => histData[i] - histData[j]);
    for (const i of order) { const v = histData[i]; const bin = Math.min(95, Math.floor(v / 5) * 5); piles[bin] = (piles[bin] || 0) + 1; const d = dots[i]; const cx = +d.getAttribute('cx'), cy = +d.getAttribute('cy'); d.setAttribute('cx', A.X(bin + 2.5)); d.setAttribute('cy', A.Y(0) - 10 - (piles[bin] - 1) * 13); await S.slide(d, cx, cy, 450); }
    S.st.piles = piles;
  } },
  { cap: 'Draw a bar as tall as each stack: the histogram. The data are centred near 85 and roughly symmetric.', play: async S => {
    const { A, piles } = S.st; for (let bin = 70; bin < 100; bin += 5) { const n = piles[bin] || 0; if (!n) continue; const h = 10 + n * 13; const r = S.rect(A.X(bin) + 3, A.Y(0) - h, A.X(bin + 5) - A.X(bin) - 6, h, 'bar'); r.setAttribute('opacity', 0.35); S.svg.insertBefore(r, S.svg.firstChild); await S.rise(r, 500); }
  } },
]);

const boxData = [1.9, 2.1, 2.3, 2.4, 2.5, 2.6, 2.6, 2.8, 2.9, 3.1, 4.4];
const filmBoxPlot = film('Building a box plot', 'Eleven delivery times in minutes, sorted. Five numbers summarise them, and one picture shows all five.', [
  { cap: 'The eleven values on a line, in order.', play: async S => {
    S.st = {}; const A = S.st.A = S.axes({ x: [1.5, 4.8], y: [0, 1], xticks: [2, 2.5, 3, 3.5, 4, 4.5], yaxis: false, xlabel: 'delivery time (minutes)', T: 60, B: 60 });
    S.st.dots = []; const seen = {}; for (const v of boxData) { const k = v.toFixed(1); seen[k] = (seen[k] || 0) + 1; const d = S.dot(A.X(v), A.Y(0) - 12 - (seen[k] - 1) * 14, 6); S.st.dots.push(d); await S.drop(d, A.T, 500); }
  } },
  { cap: 'The median is the middle value, the 6th of 11: 2.6 minutes. Half the deliveries are faster, half slower.', play: async S => {
    const { A } = S.st; S.st.y = A.T + 70; const l = S.line(A.X(2.6), S.st.y - 26, A.X(2.6), S.st.y + 26, 'mark'); await S.draw(l, 600); const t = S.label(A.X(2.6), S.st.y - 36, 'median 2.6', { anchor: 'middle', cls: 'hi' }); await S.show(t);
  } },
  { cap: 'The quartiles: a quarter of the way in, 2.3, and three quarters, 2.9. The box runs between them and holds the middle half.', play: async S => {
    const { A, y } = S.st; const r = S.el('rect', { x: A.X(2.3), y: y - 26, width: A.X(2.9) - A.X(2.3), height: 52, class: 'band', rx: 4 }); S.svg.insertBefore(r, S.svg.firstChild); r.setAttribute('opacity', 0); await S.show(r, 900);
    const t1 = S.label(A.X(2.3), y + 44, 'q₁ 2.3', { anchor: 'middle', cls: 'lab' }), t2 = S.label(A.X(2.9), y + 44, 'q₃ 2.9', { anchor: 'middle', cls: 'lab' }); await S.showAll([t1, t2]);
  } },
  { cap: 'Whiskers reach the furthest values within 1.5 box-widths: 1.9 and 3.1. The 4.4-minute delivery is beyond that: an outlier, drawn alone.', play: async S => {
    const { A, y, dots } = S.st; const l1 = S.line(A.X(2.3), y, A.X(1.9), y, 'mark blue'), l2 = S.line(A.X(2.9), y, A.X(3.1), y, 'mark blue'); await Promise.all([S.draw(l1, 700), S.draw(l2, 700)]);
    dots[10].setAttribute('class', 'dot hi'); const o = S.dot(A.X(4.4), y, 7, 'dot hi'); o.setAttribute('opacity', 0); await S.show(o); const t = S.label(A.X(4.4), y + 44, 'outlier', { anchor: 'middle', cls: 'hi' }); await S.show(t);
  } },
]);

// ---------------------------------------------------------------- Topic 5
const cltSamples = (() => { const r = rng(9); return Array.from({ length: 24 }, () => Array.from({ length: 5 }, () => +(10 * r()).toFixed(1))); })();
const filmCLT = film('Averages become normal', 'The population is flat: every value from 0 to 10 equally likely. Draw five, average them, repeat. Watch the averages pile up.', [
  { cap: 'Top: the flat population. Bottom: an empty axis for sample averages.', play: async S => {
    S.st = {}; const top = S.st.top = S.axes({ x: [0, 10], y: [0, 1], xticks: [0, 2, 4, 6, 8, 10], yaxis: false, T: 24, B: 250, xlabel: null });
    const r = S.rect(top.X(0), top.Y(0) - 50, top.X(10) - top.X(0), 50, 'band'); await S.show(r, 800); S.text(top.X(0) + 4, top.T + 14, 'population: flat from 0 to 10', { cls: 'lab' });
    const bot = S.st.bot = S.axes({ x: [0, 10], y: [0, 1], xticks: [0, 2, 4, 6, 8, 10], yaxis: false, T: 200, B: 58, xlabel: 'average of 5 values' }); S.st.piles = {};
  } },
  { cap: 'Five values drawn, shown as dots. Their average, 5.3, drops to the lower axis.', play: async S => {
    const { top, bot } = S.st; const s = cltSamples[0]; const ds = []; for (const v of s) { const d = S.dot(top.X(v), top.Y(0) - 25, 6, 'dot hi'); await S.drop(d, top.T + 20, 500); ds.push(d); }
    const m = St.mean(s); await S.wait(300); const k = Math.round(m * 2) / 2; S.st.piles[k] = (S.st.piles[k] || 0) + 1; const d = S.dot(bot.X(m), bot.Y(0) - 10 - (S.st.piles[k] - 1) * 13, 6, 'dot green'); await S.drop(d, top.Y(0), 900);
    ds.forEach(x => x.setAttribute('class', 'dot soft'));
  } },
  { cap: 'Twenty-three more samples of five. The single values spread evenly; the averages crowd toward 5.', play: async S => {
    const { top, bot } = S.st; for (let i = 1; i < 24; i++) { const s = cltSamples[i]; const ds = s.map(v => S.dot(top.X(v), top.Y(0) - 25, 5, 'dot hi')); ds.forEach(d => d.setAttribute('opacity', 0)); await S.showAll(ds, 250); const m = St.mean(s); const k = Math.round(m * 2) / 2; S.st.piles[k] = (S.st.piles[k] || 0) + 1; const d = S.dot(bot.X(m), bot.Y(0) - 10 - (S.st.piles[k] - 1) * 13, 6, 'dot green'); await S.drop(d, top.Y(0), 450); ds.forEach(x => x.setAttribute('class', 'dot soft')); }
  } },
  { cap: 'The pile is bell-shaped with standard deviation σ/√5 = 1.29, narrower than the population: the central limit theorem, from a population that is not normal at all.', play: async S => {
    const { bot } = S.st; const se = Math.sqrt(100 / 12 / 5); const f = npdf(5, se); const scale = 150 / f(5); const c = S.curve(bot, lin(0, 10), x => f(x) * scale / (bot.Y(0) - bot.Y(1)) ); await S.reveal(c, 1800);
  } },
]);

const filmResistors = film('The average of 25 resistors is less spread than one resistor', 'One resistor varies with standard deviation 10 Ω. The average of 25 varies with standard error 2 Ω.', [
  { cap: 'One resistor: normal, mean 100, standard deviation 10. Wide.', play: async S => {
    S.st = {}; const A = S.st.A = S.axes({ x: [70, 130], y: [0, 0.22], xticks: [70, 80, 90, 95, 100, 110, 120, 130], yaxis: false, xlabel: 'resistance (Ω)' });
    S.st.c1 = S.curve(A, lin(70, 130), npdf(100, 10), 'curve alt'); await S.reveal(S.st.c1, 1500); const t = S.label(A.X(118), A.Y(0.05), 'one resistor', { cls: 'lab' }); await S.show(t);
  } },
  { cap: 'The average of 25: same centre, but standard error 10/√25 = 2. Five times narrower.', play: async S => {
    const { A } = S.st; S.st.c2 = S.curve(A, lin(70, 130), npdf(100, 2)); await S.reveal(S.st.c2, 1500); const t = S.label(A.X(104), A.Y(0.19), 'average of 25', { cls: 'lab' }); await S.show(t);
  } },
  { cap: 'P(average < 95): the area of the narrow curve left of 95, z = −2.5, only 0.0062. For a single resistor it would be 0.31.', play: async S => {
    const { A, c2 } = S.st; const a = S.area(A, npdf(100, 2), 70, 95, 'area verm'); S.svg.insertBefore(a, c2); await S.grow(a, 1500); const l = S.line(A.X(95), A.Y(0), A.X(95), A.Y(0.12), 'mark'); await S.draw(l, 500); const t = S.label(A.X(95) - 6, A.Y(0.12) - 4, '0.0062', { anchor: 'end', cls: 'big' }); await S.show(t);
  } },
]);

// ---------------------------------------------------------------- Topic 6
const co = [51, 47, 53, 53, 48];
const filmBias = film('Bias and uncertainty, side by side', 'A gas known to hold 50 ppm of carbon monoxide, measured five times. Where the readings sit says bias; how far apart they are says uncertainty.', [
  { cap: 'The true value, 50 ppm, as a line. The instrument does not know it.', play: async S => {
    S.st = {}; const A = S.st.A = S.axes({ x: [44, 56], y: [0, 1], xticks: [44, 46, 48, 50, 52, 54, 56], yaxis: false, T: 70, B: 84 });
    const l = S.line(A.X(50), A.Y(0), A.X(50), A.T + 30, 'mark green'); await S.draw(l, 800); const t = S.label(A.X(50), A.T + 20, 'true value 50', { anchor: 'middle', cls: 'lab' }); await S.show(t);
  } },
  { cap: 'The five readings land: 51, 47, 53, 53, 48.', play: async S => {
    const { A } = S.st; const seen = {}; for (const v of co) { seen[v] = (seen[v] || 0) + 1; const d = S.dot(A.X(v), A.Y(0) - 12 - (seen[v] - 1) * 14, 7); await S.drop(d, A.T + 40, 700); await S.wait(150); }
  } },
  { cap: 'Their mean is 50.4. The gap from the true value, 50 − 50.4 = −0.4 ppm, is the bias: the instrument reads a little high on average.', play: async S => {
    const { A } = S.st; const m = St.mean(co); const l = S.line(A.X(m), A.Y(0), A.X(m), A.T + 66, 'mark'); await S.draw(l, 600); const t = S.label(A.X(m) + 8, A.T + 56, 'mean 50.4: bias −0.4', { cls: 'hi' }); await S.show(t);
  } },
  { cap: 'Their scatter, s = 2.8 ppm, is the uncertainty: how far a single reading may stray even with the bias removed.', play: async S => {
    const { A } = S.st; const m = St.mean(co), s = St.sd(co); const b = S.bracket(A.X(m - s), A.X(m + s), A.Y(0) + 46, 'mark blue'); await S.reveal(b, 900); const t = S.label(A.X(m), A.Y(0) + 68, 'uncertainty: ± s = 2.8', { anchor: 'middle', cls: 'lab' }); await S.show(t);
  } },
]);

// ---------------------------------------------------------------- Topic 7
const SEED_CI = 4;
const ciMeans = (() => { const r = rng(SEED_CI); return Array.from({ length: 20 }, () => 64.5 + gauss(r) / Math.sqrt(10)); })();
const filmTwentyIntervals = film('What 95 percent confident means', 'The true mean is fixed. Twenty samples of ten give twenty intervals. The intervals move; the truth does not.', [
  { cap: 'The true mean, 64.5 J: one fixed line. In practice it is never known.', play: async S => {
    S.st = {}; const A = S.st.A = S.axes({ x: [63, 66], y: [0, 23.5], xticks: [63, 63.5, 64, 64.5, 65, 65.5, 66], yaxis: false, xlabel: 'impact energy (J)', T: 30 });
    const l = S.line(A.X(64.5), A.Y(0), A.X(64.5), A.T, 'mark green'); await S.draw(l, 900); const t = S.label(A.X(64.5) + 8, A.T + 14, 'μ = 64.5', { cls: 'lab' }); await S.show(t);
  } },
  { cap: 'Sample 1: ten measurements, their mean, and the interval mean ± 0.62 around it. It covers the true mean.', play: async S => {
    const { A } = S.st; const h = 1.96 / Math.sqrt(10); S.st.h = h; const m = ciMeans[0]; const y = A.Y(1); const l = S.line(A.X(m - h), y, A.X(m + h), y, 'mark blue'); await S.draw(l, 900); const d = S.dot(A.X(m), y, 4, 'dot'); d.setAttribute('opacity', 0); await S.show(d, 300);
  } },
  { cap: 'Nineteen more samples, nineteen more intervals. Each is centred on its own sample mean.', play: async S => {
    const { A, h } = S.st; S.st.miss = 0; for (let i = 1; i < 20; i++) { const m = ciMeans[i]; const y = A.Y(i + 1); const miss = Math.abs(m - 64.5) > h; if (miss) S.st.miss++; const l = S.line(A.X(m - h), y, A.X(m + h), y, miss ? 'mark' : 'mark blue'); await S.draw(l, 400); const d = S.dot(A.X(m), y, 4, miss ? 'dot hi' : 'dot'); d.setAttribute('opacity', 0); await S.show(d, 200); }
  } },
  { cap: 'In the long run 95 of every 100 such intervals contain μ. Here the vermilion ones missed. "95 percent confident" describes the method, not any one interval.', play: async S => {
    const { A } = S.st; const t = S.label(A.X(63.02), A.T + 16, `${20 - S.st.miss} of 20 contain μ`, { cls: 'big' }); await S.show(t);
  } },
]);

const filmCI = film('The interval on a line', 'Example 8-1: ten measurements with mean 64.46 J. The 95 percent interval reaches 0.62 J either side.', [
  { cap: 'The sample mean, 64.46 J, as a point. On its own it says nothing about how far the true mean may be.', play: async S => {
    S.st = {}; const A = S.st.A = S.axes({ x: [63, 66], y: [0, 1], xticks: [63, 63.5, 64, 64.5, 65, 65.5, 66], yaxis: false, xlabel: 'impact energy (J)', T: 90, B: 70 });
    const d = S.dot(A.X(64.46), A.Y(0) - 40, 8, 'dot hi'); await S.drop(d, A.T, 900); const t = S.label(A.X(64.46), A.Y(0) - 58, 'x̄ = 64.46', { anchor: 'middle', cls: 'hi' }); await S.show(t);
  } },
  { cap: 'The half-width: 1.96 × σ/√n = 1.96 × 1/√10 = 0.62 J. Two arms grow out of the mean.', play: async S => {
    const { A } = S.st; const y = A.Y(0) - 40; const l1 = S.line(A.X(64.46), y, A.X(64.46 - 0.62), y, 'mark blue'), l2 = S.line(A.X(64.46), y, A.X(64.46 + 0.62), y, 'mark blue'); await Promise.all([S.draw(l1, 1200), S.draw(l2, 1200)]);
    for (const v of [64.46 - 0.62, 64.46 + 0.62]) { const c = S.line(A.X(v), y - 10, A.X(v), y + 10, 'mark blue'); await S.draw(c, 300); }
  } },
  { cap: 'The interval: 63.84 ≤ μ ≤ 65.08 J. We are 95 percent confident that the true mean lies inside.', play: async S => {
    const { A } = S.st; const y = A.Y(0) - 40; const t1 = S.label(A.X(63.84), y + 34, '63.84', { anchor: 'middle', cls: 'lab' }), t2 = S.label(A.X(65.08), y + 34, '65.08', { anchor: 'middle', cls: 'lab' }); await S.showAll([t1, t2]);
  } },
]);

// ---------------------------------------------------------------- Topic 8
const se = 2 / 5; // propellant example: σ = 2, n = 25
const filmTwoErrors = film('The two ways to be wrong', 'A test on the burning rate: the null curve is what the sample mean looks like if μ = 50. Decide with a rule, and two kinds of mistake become visible.', [
  { cap: 'If H₀ is true, the sample mean follows this curve, centred on 50 with standard error 0.4.', play: async S => {
    S.st = {}; const A = S.st.A = S.axes({ x: [48.2, 52.8], y: [0, 1.15], xticks: [48.5, 49, 49.5, 50, 50.5, 51, 51.5, 52, 52.5], yaxis: false, xlabel: 'sample mean burning rate (cm/s)' });
    S.st.f0 = npdf(50, se); S.st.c0 = S.curve(A, lin(48.2, 52.8), S.st.f0); await S.reveal(S.st.c0, 1500); const t = S.label(A.X(50), A.Y(1.05), 'H₀: μ = 50', { anchor: 'middle', cls: 'lab' }); await S.show(t);
  } },
  { cap: 'The rule: reject H₀ if the mean falls beyond 50 ± 0.78. The two tails hold 5 percent of this curve: α, the chance of a false alarm when H₀ is true.', play: async S => {
    const { A, f0, c0 } = S.st; const lim = 1.96 * se; S.st.lim = lim; const a1 = S.area(A, f0, 48.2, 50 - lim, 'area verm'), a2 = S.area(A, f0, 50 + lim, 52.8, 'area verm'); S.svg.insertBefore(a1, c0); S.svg.insertBefore(a2, c0); await Promise.all([S.grow(a1, 1400), S.grow(a2, 1400)]);
    const t1 = S.label(A.X(50 - lim) - 6, A.Y(0.3), 'α/2', { anchor: 'end', cls: 'hi' }), t2 = S.label(A.X(50 + lim) + 6, A.Y(0.3), 'α/2', { cls: 'hi' }); await S.showAll([t1, t2]);
  } },
  { cap: 'Suppose the truth is μ = 51. The sample mean then follows the dashed curve instead.', play: async S => {
    const { A } = S.st; S.st.f1 = npdf(51, se); S.st.c1 = S.curve(A, lin(48.2, 52.8), S.st.f1, 'curve alt'); await S.reveal(S.st.c1, 1500); const t = S.label(A.X(51.9), A.Y(0.75), 'truth: μ = 51', { cls: 'lab' }); await S.show(t);
  } },
  { cap: 'The part of the dashed curve inside the limits is β: the chance of missing a real shift of 1 cm/s. Here β = 0.295, so the power is 0.705.', play: async S => {
    const { A, f1, c1, lim } = S.st; const a = S.area(A, f1, 50 - lim, 50 + lim, 'area green'); S.svg.insertBefore(a, c1); await S.grow(a, 1600);
    const beta = St.normalCdf((50 + lim - 51) / se) - St.normalCdf((50 - lim - 51) / se); const t = S.label(A.X(50.5), A.Y(0.03), 'β = ' + beta.toFixed(3), { anchor: 'middle', cls: 'hi' }); await S.show(t);
  } },
]);

const filmZTest = film('Where the statistic lands', 'Example 9-2: the sample mean 51.3 gives z₀ = 3.25. The picture decides the test.', [
  { cap: 'The standard normal curve, with the rejection regions beyond ±1.96 shaded: 2.5 percent in each tail.', play: async S => {
    S.st = {}; const A = S.st.A = S.axes({ x: [-4, 4], y: [0, 0.46], xticks: [-3, -1, 0, 1, 3], yaxis: false, xlabel: 'z' });
    const f = npdf(0, 1); S.st.c = S.curve(A, lin(-4, 4), f); await S.reveal(S.st.c, 1500);
    const a1 = S.area(A, f, -4, -1.96, 'area verm'), a2 = S.area(A, f, 1.96, 4, 'area verm'); S.svg.insertBefore(a1, S.st.c); S.svg.insertBefore(a2, S.st.c); await Promise.all([S.grow(a1, 1200), S.grow(a2, 1200)]);
    const t1 = S.label(A.X(-1.96), A.Y(0) + 40, '−1.96', { anchor: 'middle', cls: 'hi' }), t2 = S.label(A.X(1.96), A.Y(0) + 40, '1.96', { anchor: 'middle', cls: 'hi' }); await S.showAll([t1, t2]);
  } },
  { cap: 'z₀ = (51.3 − 50) / 0.4 = 3.25 drops onto the axis, deep inside the right tail. Reject H₀: the burning rate is not 50 cm/s.', play: async S => {
    const { A } = S.st; const d = S.dot(A.X(3.25), A.Y(0), 8, 'dot hi'); await S.drop(d, A.T, 1400); const t = S.label(A.X(3.25), A.Y(0.12), 'z₀ = 3.25', { anchor: 'middle', cls: 'hi' }); await S.show(t);
  } },
  { cap: 'The P-value is the area beyond ±3.25: 0.0012. A result this far out would happen about once in 800 if H₀ were true.', play: async S => {
    const { A, c } = S.st; const f = npdf(0, 1); const a = S.area(A, f, 3.25, 4, 'area green'); S.svg.insertBefore(a, c); await S.grow(a, 800); const t = S.label(A.X(2.6), A.Y(0.3), 'P = 0.0012', { anchor: 'middle', cls: 'big' }); await S.show(t);
  } },
]);

// ---------------------------------------------------------------- Topic 9
const filmInteraction = film('Parallel or not: that is interaction', 'Two factors, two levels each. Plot the response against A, one line for each level of B.', [
  { cap: 'Left panel: with B low, raising A lifts the response from 20 to 40.', play: async S => {
    S.st = {}; const mk = (L, R, title) => { const A = S.axes({ x: [-1.4, 1.4], y: [0, 60], L, R, T: 50, B: 52, yticks: L < 300 ? [0, 20, 40, 60] : [], xticks: [], yaxis: L < 300 }); S.text(A.X(-1), A.y1 + 22, 'A low', { anchor: 'middle', cls: 'tick' }); S.text(A.X(1), A.y1 + 22, 'A high', { anchor: 'middle', cls: 'tick' }); S.text((A.x0 + A.x1) / 2, 28, title, { anchor: 'middle', cls: 'lab' }); return A; };
    const L = S.st.L = mk(56, 340, 'no interaction'); S.st.R = mk(330, 20, 'interaction');
    const l = S.line(L.X(-1), L.Y(20), L.X(1), L.Y(40), 'mark blue'); await S.draw(l, 1200); const t = S.label(L.X(1) + 8, L.Y(40) + 5, 'B low', { cls: 'lab' }); await S.show(t);
  } },
  { cap: 'With B high, the line sits higher but rises by the same 20: parallel lines. The effect of A does not depend on B.', play: async S => {
    const { L } = S.st; const l = S.line(L.X(-1), L.Y(30), L.X(1), L.Y(52), 'mark'); await S.draw(l, 1200); const t = S.label(L.X(1) + 8, L.Y(52) + 5, 'B high', { cls: 'lab' }); await S.show(t);
  } },
  { cap: 'Right panel: with B low, raising A lifts the response from 20 to 50.', play: async S => {
    const { R } = S.st; const l = S.line(R.X(-1), R.Y(20), R.X(1), R.Y(50), 'mark blue'); await S.draw(l, 1200); const t = S.label(R.X(1) + 8, R.Y(50) + 5, 'B low', { cls: 'lab' }); await S.show(t);
  } },
  { cap: 'With B high, raising A now lowers it from 40 to 12. The lines cross: the effect of A depends on B. One factor at a time could never show this.', play: async S => {
    const { R } = S.st; const l = S.line(R.X(-1), R.Y(40), R.X(1), R.Y(12), 'mark'); await S.draw(l, 1200); const t = S.label(R.X(1) + 8, R.Y(12) + 5, 'B high', { cls: 'lab' }); await S.show(t);
  } },
]);

const epi = { '1': [14.037, 14.165, 13.972, 13.907], a: [14.821, 14.757, 14.843, 14.878], b: [13.880, 13.860, 14.032, 13.914], ab: [14.888, 14.921, 14.415, 14.932] };
const em = k => St.mean(epi[k]);
const filmEpitaxial = film('The epitaxial effects as a picture', 'Four cell means from Example 14-3. The main effect of deposition time is the big rise; the two lines are almost parallel, so the interaction is small.', [
  { cap: 'With arsenic flow low (B low): short time gives 14.02 μm, long time 14.82 μm. A rise of 0.80.', play: async S => {
    S.st = {}; const A = S.st.A = S.axes({ x: [-1.7, 1.5], y: [13.6, 15.1], xticks: [], yticks: [13.8, 14.2, 14.6, 15], ylabel: 'thickness (μm)', L: 80, R: 150 });
    S.text(A.X(-1), A.y1 + 22, 'short time', { anchor: 'middle', cls: 'tick' }); S.text(A.X(1), A.y1 + 22, 'long time', { anchor: 'middle', cls: 'tick' });
    const l = S.line(A.X(-1), A.Y(em('1')), A.X(1), A.Y(em('a')), 'mark blue'); await S.draw(l, 1200); for (const [x, k] of [[-1, '1'], [1, 'a']]) { const d = S.dot(A.X(x), A.Y(em(k)), 6); d.setAttribute('opacity', 0); await S.show(d, 300); }
    const t = S.label(A.X(1) + 12, A.Y(em('a')) - 10, 'B low: 14.02 → 14.82', { cls: 'lab' }); await S.show(t);
  } },
  { cap: 'With arsenic flow high (B high): 13.92 to 14.79, a rise of 0.87. Nearly the same rise: little interaction.', play: async S => {
    const { A } = S.st; const l = S.line(A.X(-1), A.Y(em('b')), A.X(1), A.Y(em('ab')), 'mark'); await S.draw(l, 1200); for (const [x, k] of [[-1, 'b'], [1, 'ab']]) { const d = S.dot(A.X(x), A.Y(em(k)), 6, 'dot hi'); d.setAttribute('opacity', 0); await S.show(d, 300); }
    const t = S.label(A.X(1) + 12, A.Y(em('ab')) + 22, 'B high: 13.92 → 14.79', { cls: 'lab' }); await S.show(t);
  } },
  { cap: 'The main effect of time is the average rise, (0.80 + 0.87)/2 = 0.84 μm. The effect of arsenic flow is the small gap between the lines, −0.07 μm.', play: async S => {
    const { A } = S.st; const l = S.line(A.X(-1.4), A.Y(em('1')), A.X(-1.4), A.Y(em('a')), 'mark green'); await S.draw(l, 1000);
    const t = S.label(A.X(-1.4), A.Y(em('1')) + 24, 'A = 0.84', { anchor: 'middle', cls: 'hi' }); await S.show(t);
  } },
]);

// ---------------------------------------------------------------- placement
const PLACE = [
  ['t1', 'u1', 'What statistics is', filmVariability],
  ['t1', 'u4', 'A control chart', filmControlChart],
  ['t2', 'u2', 'Probability at points', filmPmf],
  ['t2', 'u6', 'Trials with two outcomes', filmBinomial],
  ['t2', 'u6', 'Example 3-18 continued: at least four, and between three and six', filmBinomialSums],
  ['t2', 'u7', 'Counting events in an interval', filmPoisson],
  ['t2', 'u7', 'Example 3-33: particles on an optical disk', filmPoissonDisk],
  ['t3', 'u1', 'Load spread along a beam', filmArea],
  ['t3', 'u1', 'Example 4-2: drilled holes', filmDrill],
  ['t3', 'u4', 'Example 4-13: current above 13 mA', filmStandardise],
  ['t3', 'u4', 'Example 4-14: between 9 and 11 mA, and the 98th percentile', filmBetween],
  ['t4', 'u2', 'Two sets of numbers', filmSample],
  ['t4', 'u4', 'From stems to bins', filmHistogram],
  ['t4', 'u5', 'Five numbers, one picture', filmBoxPlot],
  ['t5', 'u6', 'Averages are normal', filmCLT],
  ['t5', 'u6', 'Example 5-13: the average of 25 resistors', filmResistors],
  ['t6', 'u1', 'Example 1: a spectrophotometer', filmBias],
  ['t7', 'u1', 'What "95 percent confident" means', filmTwentyIntervals],
  ['t7', 'u1', 'Example 8-1: impact energy of A238 steel', filmCI],
  ['t8', 'u1', 'Two ways to be wrong', filmTwoErrors],
  ['t8', 'u2', 'Example 9-2: propellant burning rate', filmZTest],
  ['t9', 'u1', 'One factor at a time is the wrong way', filmInteraction],
  ['t9', 'u2', 'Example 14-3: the three effects', filmEpitaxial],
];

export function install(TOPICS) {
  for (const [tid, uid, after, card] of PLACE) {
    const t = TOPICS.find(x => x.id === tid); const u = t && t.units.find(x => x.id === uid);
    if (!u) throw new Error(`film placement: ${tid}/${uid} not found`);
    const i = u.cards.findIndex(c => c.title === after);
    if (i < 0) throw new Error(`film placement: card "${after}" not found in ${tid}/${uid}`);
    if (!u.cards.includes(card)) u.cards.splice(i + 1, 0, card);
  }
}
export const FILM_COUNT = PLACE.length;
