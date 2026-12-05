// stats.js - exact numerical statistics used everywhere on the platform.
// Every number a student sees is computed by these functions; nothing is typed in by hand.

const LN_SQRT_2PI = 0.91893853320467274178;

export function normalPdf(z) { return Math.exp(-0.5 * z * z - LN_SQRT_2PI); }

// Marsaglia (2004) series: accurate to ~1e-15 for |z| <= 8.
export function normalCdf(z) {
  if (z < -8.5) return 0;
  if (z > 8.5) return 1;
  let s = z, t = 0, b = z, q = z * z, i = 1;
  while (s !== t) { t = s; b *= q / (i += 2); s = t + b; }
  return 0.5 + s * Math.exp(-0.5 * q - LN_SQRT_2PI);
}

// Inverse of the standard normal CDF by safeguarded Newton iterations.
export function normalInv(p) {
  if (p <= 0) return -Infinity; if (p >= 1) return Infinity;
  // rough start (Tukey lambda-like)
  let z = Math.sign(p - 0.5) * Math.sqrt(-2 * Math.log(Math.min(p, 1 - p)));
  for (let k = 0; k < 60; k++) {
    const err = normalCdf(z) - p;
    const d = normalPdf(z);
    if (d < 1e-300) break;
    const step = err / d;
    z -= step;
    if (Math.abs(step) < 1e-14) break;
  }
  return z;
}

// ---- gamma family ----
export function lnGamma(x) {
  const cof = [76.18009172947146, -86.50532032941677, 24.01409824083091,
    -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x, tmp = x + 5.5;
  tmp -= (x + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015;
  for (let j = 0; j < 6; j++) ser += cof[j] / ++y;
  return -tmp + Math.log(2.5066282746310005 * ser / x);
}
export function gamma(x) { return Math.exp(lnGamma(x)); }

// regularized lower incomplete gamma P(a,x)
export function gammaP(a, x) {
  if (x <= 0) return 0;
  if (x < a + 1) { // series
    let ap = a, sum = 1 / a, del = sum;
    for (let n = 1; n < 1000; n++) { ap += 1; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-16) break; }
    return sum * Math.exp(-x + a * Math.log(x) - lnGamma(a));
  }
  return 1 - gammaQcf(a, x);
}
function gammaQcf(a, x) { // continued fraction for Q(a,x)
  const FPMIN = 1e-300;
  let b = x + 1 - a, c = 1 / FPMIN, d = 1 / b, h = d;
  for (let i = 1; i < 1000; i++) {
    const an = -i * (i - a); b += 2;
    d = an * d + b; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = b + an / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d; const del = d * c; h *= del;
    if (Math.abs(del - 1) < 1e-16) break;
  }
  return Math.exp(-x + a * Math.log(x) - lnGamma(a)) * h;
}
export function gammaQ(a, x) { return 1 - gammaP(a, x); }

// chi-square
export function chi2Cdf(x, k) { return x <= 0 ? 0 : gammaP(k / 2, x / 2); }
export function chi2Pdf(x, k) { if (x <= 0) return 0; return Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.LN2 - lnGamma(k / 2)); }
// upper-tail critical value: P(X > chi2Upper(alpha,k)) = alpha  (table convention chi^2_{alpha,k})
export function chi2Upper(alpha, k) { return invMonotone(x => 1 - chi2Cdf(x, k), alpha, 0, Math.max(10, k * 10), true); }

// ---- beta family / t distribution ----
function betacf(a, b, x) {
  const FPMIN = 1e-300; const qab = a + b, qap = a + 1, qam = a - 1;
  let c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < FPMIN) d = FPMIN; d = 1 / d; let h = d;
  for (let m = 1; m < 1000; m++) {
    const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d; h *= d * c;
    aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d; const del = d * c; h *= del;
    if (Math.abs(del - 1) < 1e-16) break;
  }
  return h;
}
export function betaInc(a, b, x) { // regularized incomplete beta I_x(a,b)
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  if (x < (a + 1) / (a + b + 2)) return bt * betacf(a, b, x) / a;
  return 1 - bt * betacf(b, a, 1 - x) / b;
}
export function tCdf(t, nu) {
  const x = nu / (nu + t * t);
  const tail = 0.5 * betaInc(nu / 2, 0.5, x);
  return t >= 0 ? 1 - tail : tail;
}
export function tPdf(t, nu) { return Math.exp(lnGamma((nu + 1) / 2) - lnGamma(nu / 2)) / Math.sqrt(nu * Math.PI) * Math.pow(1 + t * t / nu, -(nu + 1) / 2); }
// upper-tail critical value t_{alpha,nu}: P(T > t) = alpha
export function tUpper(alpha, nu) { return invMonotone(t => 1 - tCdf(t, nu), alpha, -200, 200, true); }
export function zUpper(alpha) { return normalInv(1 - alpha); }

// F distribution (for completeness)
export function fCdf(f, d1, d2) { if (f <= 0) return 0; return betaInc(d1 / 2, d2 / 2, d1 * f / (d1 * f + d2)); }
export function fUpper(alpha, d1, d2) { return invMonotone(f => 1 - fCdf(f, d1, d2), alpha, 0, 1e4, true); }

// ---- discrete ----
export function lnChoose(n, k) { return lnGamma(n + 1) - lnGamma(k + 1) - lnGamma(n - k + 1); }
export function choose(n, k) { if (k < 0 || k > n) return 0; return Math.round(Math.exp(lnChoose(n, k))); }
export function binomPmf(x, n, p) {
  if (x < 0 || x > n || x !== Math.floor(x)) return 0;
  if (p === 0) return x === 0 ? 1 : 0; if (p === 1) return x === n ? 1 : 0;
  return Math.exp(lnChoose(n, x) + x * Math.log(p) + (n - x) * Math.log(1 - p));
}
export function binomCdf(x, n, p) { let s = 0; for (let i = 0; i <= Math.min(x, n); i++) s += binomPmf(i, n, p); return Math.min(1, s); }
export function poissonPmf(x, lam) { if (x < 0 || x !== Math.floor(x)) return 0; return Math.exp(-lam + x * Math.log(lam) - lnGamma(x + 1)); }
export function poissonCdf(x, lam) { let s = 0; for (let i = 0; i <= x; i++) s += poissonPmf(i, lam); return Math.min(1, s); }
export function hyperPmf(x, N, K, n) { return Math.exp(lnChoose(K, x) + lnChoose(N - K, n - x) - lnChoose(N, n)); }
export function geomPmf(x, p) { return x < 1 ? 0 : Math.pow(1 - p, x - 1) * p; }

// ---- continuous helpers ----
export function expCdf(x, lam) { return x <= 0 ? 0 : 1 - Math.exp(-lam * x); }
export function expPdf(x, lam) { return x < 0 ? 0 : lam * Math.exp(-lam * x); }
export function uniformCdf(x, a, b) { return x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); }

// ---- sample statistics ----
export function mean(xs) { return xs.reduce((a, b) => a + b, 0) / xs.length; }
export function variance(xs) { const m = mean(xs); return xs.reduce((a, x) => a + (x - m) * (x - m), 0) / (xs.length - 1); }
export function sd(xs) { return Math.sqrt(variance(xs)); }
export function median(xs) { const s = [...xs].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
export function sorted(xs) { return [...xs].sort((a, b) => a - b); }
// Minitab / Montgomery quartile rule: position (n+1)k/4 with linear interpolation
export function quantileMinitab(xs, k) {
  const s = sorted(xs), n = s.length, pos = (n + 1) * k; // k in (0,1)
  const lo = Math.floor(pos), frac = pos - lo;
  if (lo < 1) return s[0]; if (lo >= n) return s[n - 1];
  return s[lo - 1] + frac * (s[lo] - s[lo - 1]);
}
export function range(xs) { const s = sorted(xs); return s[s.length - 1] - s[0]; }

// ---- generic monotone inversion (bisection, robust) ----
export function invMonotone(f, target, lo, hi, decreasing = false) {
  // find x in [lo,hi] with f(x) = target; f monotone
  let a = lo, b = hi;
  for (let i = 0; i < 200; i++) {
    const m = 0.5 * (a + b); const v = f(m);
    const goRight = decreasing ? v > target : v < target;
    if (goRight) a = m; else b = m;
    if (Math.abs(b - a) < 1e-13 * Math.max(1, Math.abs(m))) break;
  }
  return 0.5 * (a + b);
}

// ---- formatting ----
export function fmt(x, d = 4) {
  if (!isFinite(x)) return String(x);
  if (Number.isInteger(x) && Math.abs(x) < 1e15) return x.toLocaleString('en-US');
  const s = x.toFixed(d);
  const [i, f] = s.split('.');
  return Number(i).toLocaleString('en-US') + (f ? '.' + f : '');
}
export function sig(x, n = 4) { if (x === 0) return '0'; return Number(x.toPrecision(n)).toString(); }
