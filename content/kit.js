// kit.js - authoring shorthand for content modules.
import * as S from '../js/stats.js';
export { S };
export const sym = (k, tex) => `\\htmlClass{sym sym-${k}}{${tex}}`;
// number -> tex string with fixed decimals (thousands separators as {,} so KaTeX keeps them tight)
export const n = (v, dp = 4) => { if (typeof v === 'string') return v; if (Math.abs(v) >= 1e6 || (Math.abs(v) < 1e-4 && v !== 0)) return v.toExponential(2).replace(/e([+-]?\d+)/, (m, e) => '\\times 10^{' + Number(e) + '}'); const s = v.toFixed(dp); const [i, f] = s.split('.'); const ig = i.replace(/\B(?=(\d{3})+(?!\d))/g, '{,}'); return f !== undefined ? ig + '.' + f : ig; };
export const num = (v, dp = 4) => S.fmt(v, dp);
// number -> TeX in scientific notation, e.g. 4.10 \times 10^{-5}
export const sci = (v, d = 2) => v.toExponential(d).replace(/e([+-]?)0*(\d+)/, (m, sg, e) => ' \\times 10^{' + (sg === '-' ? '-' : '') + e + '}');
// given chip
export const g = (k, label, value, unit, tex) => ({ k, label, value, unit, tex: tex ?? (typeof value === 'number' ? n(value, decimalsOf(value)) : String(value)) });
export const res = (k, label, value, unit, tex, dp) => ({ k, label, value, unit, tex: tex ?? n(value, dp ?? decimalsOf(value)) });
function decimalsOf(v) { if (Number.isInteger(v)) return 0; const s = String(v); const d = s.includes('e') ? 4 : (s.split('.')[1] || '').length; return Math.min(Math.max(d, 1), 6); }
export const step = (say, tex, result) => ({ say, tex, result });
// a film: steps = [{ cap, play: async S => {...} }], one motion per step
export const film = (title, say, steps, extra = {}) => Object.assign({ type: 'film', title, say, steps }, extra);
export const text = (title, lines, extra = {}) => Object.assign({ type: 'text', title, lines }, extra);
export const eq = (title, tex, symbols, read, extra = {}) => Object.assign({ type: 'equation', title, tex, symbols, read }, extra);
export const worked = (title, scenario, given, steps, meaning, extra = {}) => Object.assign({ type: 'worked', title, scenario, given, steps, meaning }, extra);
export const explore = (title, say, params, view, zeros, extra = {}) => Object.assign({ type: 'explore', title, say, params, view, zeros }, extra);
export const mc = (question, choices, why, extra = {}) => Object.assign({ type: 'check', kind: 'mc', question, choices, why }, extra);
export const numq = (question, answer, tol, unit, why, solution, extra = {}) => Object.assign({ type: 'check', kind: 'num', question, answer, tol, unit, why, solution }, extra);
export const ok = (t, why) => ({ t, ok: true, why });
export const no = (t, why) => ({ t, ok: false, why });
export const unit = (id, title, cards) => ({ id, title, cards });
export const problem = (title, src, statement, parts) => ({ title, src, statement, parts });
export const part = (q, steps, answer) => ({ q, steps, answer });
export const sum = xs => xs.reduce((a, b) => a + b, 0);
export const linspace = (a, b, k = 240) => { const r = []; for (let i = 0; i < k; i++) r.push(a + (b - a) * i / (k - 1)); return r; };
export const range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
export const sgn = (v, dp = 1) => (v >= 0 ? '+' : '') + n(v, dp);
