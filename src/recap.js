// Weekly recap ("Last 7 Days"): a quiet card at the bottom of the Plans page. Everything is computed on this phone from
// the reading tracker, plans and streak; nothing is stored and nothing nags.
import { getStore } from './user.js';
import { streakDayOf, streakToday, computeStreak } from './streak.js';
import { plansList, planStatus, addDays } from './plans.js';
import { circlesList, circleStreak } from './together.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const plural = (n, w) => `${n.toLocaleString()} ${w}${n === 1 ? '' : 's'}`;

export async function recapCard() {
  const today = streakToday(), from = addDays(today, -6);
  const inWeek = (iso) => { const d = streakDayOf(iso); return !!d && d >= from && d <= today; };
  const chapters = Object.values(getStore('read') || {}).filter(inWeek).length;
  const messages = Object.values(getStore('lsread') || {}).filter(inWeek).length;
  const days = new Set();
  for (const k of ['read', 'lsread']) for (const iso of Object.values(getStore(k) || {})) { const d = streakDayOf(iso); if (d && d >= from && d <= today) days.add(d); }
  const plans = plansList();
  if (!chapters && !messages && !plans.length) return null;

  const rows = [];
  rows.push(['Bible', chapters ? plural(chapters, 'chapter') : '—']);
  rows.push(['Life-study', messages ? plural(messages, 'message') : '—']);
  rows.push(['Days you read', `${days.size} of 7`]);
  for (const p of plans) {
    let s; try { s = await planStatus(p); } catch { continue; }
    if (s.notStarted) continue;
    const t = s.finished ? 'Completed' : s.pastDeadline ? 'Past its date' : s.behind ? `${plural(s.behind, 'day')} behind` : s.ahead ? `${plural(s.ahead, 'day')} ahead` : 'On track';
    rows.push([p.name, t]);
  }
  try {
    const st = await computeStreak();
    if (st.count) rows.push(['Streak', plural(st.count, 'day')]);
  } catch {}
  try {
    for (const c of circlesList()) {
      const cs = circleStreak(c);
      if (!cs.pending && cs.count) rows.push([c.name || 'Circle', `${plural(cs.count, 'day')} together`]);
    }
  } catch {}

  const card = document.createElement('section');
  card.className = 'recap';
  card.innerHTML = `<h3>Last 7 Days</h3>` + rows.map(([a, b]) => `<div class="rc-row"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('');
  return card;
}
