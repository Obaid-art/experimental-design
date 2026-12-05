// store.js - progress in localStorage. No points, no leaderboard: seen cards, first-attempt checks, review boxes, days active.
const KEY = 'expdesign.v1';
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
function save(s) { localStorage.setItem(KEY, JSON.stringify(s)); }
const S = Object.assign({ seen: {}, checks: {}, review: {}, days: [], settings: { size: 'M', motion: 'on' } }, load());
export const store = {
  get() { return S; },
  markSeen(id) { if (!S.seen[id]) { S.seen[id] = Date.now(); touchDay(); save(S); } },
  seen(id) { return !!S.seen[id]; },
  // record a check attempt; first attempt result is kept for mastery; review box (Leitner 1..3)
  answer(id, correct) {
    const c = S.checks[id] || { tries: 0, first: null };
    c.tries++; if (c.first === null) c.first = correct; c.last = correct; if (correct) c.ever = true; c.at = Date.now(); S.checks[id] = c;
    const r = S.review[id] || { box: 1, due: 0 };
    if (correct) { r.box = Math.min(3, r.box + 1); } else { r.box = 1; }
    r.due = Date.now() + [0, 1, 3, 7][r.box] * 86400000; S.review[id] = r; touchDay(); save(S);
    return c;
  },
  check(id) { return S.checks[id]; },
  reviewDue(ids) { const now = Date.now(); return ids.filter(id => S.review[id] && S.review[id].due <= now); },
  setting(k, v) { if (v === undefined) return S.settings[k]; S.settings[k] = v; save(S); },
  daysActive() { return S.days.length; },
  // activity today: cards first seen today plus checks answered today
  today() { const d = dayKey(Date.now()); let cards = 0, checks = 0; for (const id in S.seen) if (dayKey(S.seen[id]) === d) cards++; for (const id in S.checks) if (S.checks[id].at && dayKey(S.checks[id].at) === d) checks++; return { cards, checks, total: cards + checks, goal: S.settings.goal || 10 }; },
  // streak: consecutive study days ending today or yesterday; one missed day between study days is forgiven
  streak() {
    if (!S.days.length) return 0; const days = [...S.days].sort(); const toNum = k => Math.round(new Date(k + 'T00:00:00').getTime() / 86400000);
    const todayN = toNum(dayKey(Date.now())); let last = toNum(days[days.length - 1]); if (todayN - last > 1) return 0;
    let streak = 1; for (let i = days.length - 2; i >= 0; i--) { const n = toNum(days[i]); const gap = last - n; if (gap <= 2) { streak++; last = n; } else break; }
    return streak;
  },
  reset() { localStorage.removeItem(KEY); location.reload(); },
};
function dayKey(t) { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function touchDay() { const d = dayKey(Date.now()); if (!S.days.includes(d)) S.days.push(d); }
