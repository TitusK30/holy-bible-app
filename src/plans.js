// Reading plans. A plan is a list of Bible chapters (and, optionally, Life-study messages) spread over reading days.
// The reading tracker is the source of truth: a plan never stores its own checkmarks. A chapter counts toward a plan
// when the tracker says it was read on or after the plan's start date (or at any time, if the plan counts earlier reads).
import { getBooks, getBook } from './data.js';
import { readDate, lsReadDate, getStore, saveStore } from './user.js';
import { lsMap, lsBook } from './ls.js';

// ---------- Dates (local calendar days as "YYYY-MM-DD") ----------
const pad = (n) => String(n).padStart(2, '0');
export const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const dateOf = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = dateOf(s); d.setDate(d.getDate() + n); return ymd(d); };
export const dayDiff = (a, b) => Math.round((dateOf(b) - dateOf(a)) / 86400000);
export const fmtDay = (s, opts = { weekday: 'short', month: 'short', day: 'numeric' }) => dateOf(s).toLocaleDateString(undefined, opts);
const isoDay = (iso) => (iso ? ymd(new Date(iso)) : null);

// ---------- Storage ----------
const all = () => getStore('plans');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const plansList = () => Object.values(all()).sort((a, b) => a.created.localeCompare(b.created));
export const getPlan = (id) => all()[id] || null;
export function savePlan(p) {
  if (!p.id) { p.id = uid(); p.created = new Date().toISOString(); }
  p.updated = new Date().toISOString();
  all()[p.id] = p; saveStore('plans'); unitsCache.delete(p.id);
  return p;
}
export function deletePlan(id) { delete all()[id]; saveStore('plans'); unitsCache.delete(id); }

// ---------- Presets ----------
const ids = (t) => getBooks().filter((b) => !t || b.t === t).map((b) => b.id);
export const SCOPES = {
  bible: { name: 'Whole Bible', books: () => ids() },
  ot: { name: 'Old Testament', books: () => ids('OT') },
  nt: { name: 'New Testament', books: () => ids('NT') },
};
export const PRESETS = [
  { key: 'year', name: 'Bible in a year', sub: 'Genesis to Revelation · about 3–4 chapters a day', plan: { scope: 'bible', pace: 'days', days: 365 } },
  { key: 'year2', name: 'Old & New Testament together', sub: 'A year · some OT and some NT every day', plan: { scope: 'bible', pace: 'days', days: 365, order: 'parallel' } },
  { key: 'nt90', name: 'New Testament in 90 days', sub: 'About 3 chapters a day', plan: { scope: 'nt', pace: 'days', days: 90 } },
  { key: 'gospels', name: 'The four Gospels in 30 days', sub: 'Matthew, Mark, Luke, and John', plan: { scope: 'custom', books: ['Mat', 'Mrk', 'Luk', 'Jhn'], pace: 'days', days: 30 } },
  { key: 'ntls', name: 'New Testament with Life-study', sub: 'Each chapter with its Life-study messages · 2 years', plan: { scope: 'nt', ls: 'paired', pace: 'days', days: 730 } },
  { key: 'psa', name: 'Psalms & Proverbs in a month', sub: 'About 6 chapters a day', plan: { scope: 'custom', books: ['Psa', 'Pro'], pace: 'days', days: 31 } },
];
export function newPlan(preset) {
  const base = {
    name: preset?.name || 'My reading plan', start: ymd(), scope: 'bible', books: null, ls: 'none',
    pace: 'days', days: 365, perDay: 3, end: addDays(ymd(), 364), week: [0, 1, 2, 3, 4, 5, 6],
    order: 'canonical', behind: 'fixed', countPrior: false,
  };
  const p = { ...base, ...(preset?.plan || {}) };
  if (p.scope !== 'custom') p.books = SCOPES[p.scope].books();
  if (p.pace === 'days') p.end = addDays(p.start, p.days - 1);
  return p;
}
export const scopeLabel = (p) => {
  if (p.scope !== 'custom') return SCOPES[p.scope].name;
  const bs = p.books || [];
  if (bs.length <= 3) return bs.map((id) => getBook(id)?.name).join(', ');
  return `${bs.length} books`;
};

// ---------- Units: what the plan reads ----------
// unit: { t: 'c', book, ch } | { t: 'm', slug, n, title, book }   group: { units, w, track }
const LS_WEIGHT = 2; // a Life-study message takes about as long as two chapters
const unitsCache = new Map();
export const unitKey = (u) => (u.t === 'c' ? `${u.book}.${u.ch}` : `ls:${u.slug}.${u.n}`);

async function lsAnchors() {
  // each message is paired with the first chapter it covers (or the previous message's chapter when unmapped)
  const m = await lsMap();
  if (!m) return null;
  const byChapter = {};
  for (const b of m.books) {
    let anchor = null;
    for (const n of b.nums) {
      const sp = m.rng?.[b.slug]?.[String(n)]?.[0];
      if (sp) anchor = `${sp[0]}.${sp[1]}`;
      if (!anchor) continue;
      (byChapter[anchor] ||= []).push({ t: 'm', slug: b.slug, n, title: b.titles?.[n] || '', lsTitle: b.title, book: anchor.split('.')[0] });
    }
  }
  return byChapter;
}

export async function planGroups(p) {
  const sig = JSON.stringify([p.books, p.ls, p.order]);
  const c = unitsCache.get(p.id);
  if (c && c.sig === sig) return c.groups;
  const order = getBooks().map((b) => b.id);
  const books = (p.books || []).slice().sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const anchors = p.ls !== 'none' ? await lsAnchors() : null;
  const groups = [];
  for (const id of books) {
    const b = getBook(id);
    if (!b) continue;
    for (let ch = 1; ch <= b.chapters; ch++) {
      const msgs = anchors?.[`${id}.${ch}`] || [];
      const track = b.t;
      if (p.ls === 'only') msgs.forEach((u) => groups.push({ units: [u], w: 1, track }));
      else groups.push({ units: [{ t: 'c', book: id, ch }, ...(p.ls === 'paired' ? msgs : [])], w: 1 + (p.ls === 'paired' ? msgs.length * LS_WEIGHT : 0), track });
    }
  }
  if (p.id) unitsCache.set(p.id, { sig, groups });
  return groups;
}

// ---------- Schedule ----------
// Reading days from `from`, either `count` of them or up to and including `until`.
function readingDays(p, from, { count, until }) {
  const week = p.week?.length ? p.week : [0, 1, 2, 3, 4, 5, 6];
  const out = [];
  let d = from;
  for (let guard = 0; guard < 8000; guard++, d = addDays(d, 1)) {
    if (until && d > until) break;
    if (count != null && out.length >= count) break;
    if (week.includes(dateOf(d).getDay())) out.push(d);
  }
  return out;
}
// Spread groups (in order) over n days so each day's weight is about the same.
function spread(groups, n) {
  const days = Array.from({ length: Math.max(1, n) }, () => []);
  const total = groups.reduce((a, g) => a + g.w, 0);
  let cum = 0, d = 0;
  for (const g of groups) {
    while (d < days.length - 1 && cum + g.w / 2 > (total * (d + 1)) / days.length) d++;
    days[d].push(g);
    cum += g.w;
  }
  return days;
}
function allocate(p, groups, n) {
  if (p.order === 'parallel') {
    const ot = spread(groups.filter((g) => g.track === 'OT'), n);
    const nt = spread(groups.filter((g) => g.track === 'NT'), n);
    if (!ot.flat().length || !nt.flat().length) return spread(groups, n);
    return ot.map((x, i) => [...x, ...nt[i]]);
  }
  return spread(groups, n);
}
const chaptersIn = (groups, p) => (p.ls === 'only' ? groups.length : groups.filter((g) => g.units[0].t === 'c').length);
// Number of reading days and their dates for the plan as first laid out.
function planDays(p, groups) {
  if (p.pace === 'perDay') {
    const n = Math.max(1, Math.ceil(chaptersIn(groups, p) / Math.max(1, p.perDay || 1)));
    return readingDays(p, p.start, { count: n });
  }
  const until = p.pace === 'by' ? p.end : addDays(p.start, Math.max(1, p.days || 1) - 1);
  const days = readingDays(p, p.start, { until });
  return days.length ? days : [p.start];
}

const doneAt = (u) => (u.t === 'c' ? readDate(u.book, u.ch) : lsReadDate(u.slug, u.n));
export function unitDone(p, u) {
  const d = doneAt(u);
  if (!d) return false;
  return p.countPrior || isoDay(d) >= p.start;
}

// Everything the plan screen needs, worked out for today.
export async function planStatus(p, today = ymd()) {
  const groups = await planGroups(p);
  const dates = planDays(p, groups);
  const fixed = allocate(p, groups, dates.length);
  const units = groups.flatMap((g) => g.units);
  const total = units.length;
  const done = units.filter((u) => unitDone(p, u)).length;
  const doneBefore = (u) => { const d = doneAt(u); return d && unitDone(p, u) && isoDay(d) < today; };

  // behind / ahead against the original layout
  let behind = 0, ahead = 0;
  dates.forEach((d, i) => {
    const all = fixed[i].flatMap((g) => g.units);
    if (!all.length) return;
    if (d < today && all.some((u) => !unitDone(p, u))) behind++;
    if (d > today && all.every((u) => unitDone(p, u))) ahead++;
  });

  let sched; // [{ date, units }]
  let catchUp = [];
  if (p.behind === 'fixed' || today < p.start) {
    sched = dates.map((d, i) => ({ date: d, units: fixed[i].flatMap((g) => g.units) }));
    catchUp = sched.filter((x) => x.date < today).flatMap((x) => x.units).filter((u) => !unitDone(p, u));
  } else {
    // re-lay what is left (plus anything read today) from today on
    const left = groups.map((g) => ({ ...g, units: g.units.filter((u) => !doneBefore(u)) })).filter((g) => g.units.length);
    let days;
    if (p.behind === 'flex') {
      const end = dates[dates.length - 1];
      days = readingDays(p, today, { until: end > today ? end : today });
      if (!days.length) days = [today];
    } else {
      const perDay = groups.reduce((a, g) => a + g.w, 0) / dates.length;
      const need = Math.max(1, Math.ceil(left.reduce((a, g) => a + g.w, 0) / perDay - 1e-9));
      days = readingDays(p, today, { count: need });
    }
    const laid = allocate(p, left, days.length);
    sched = days.map((d, i) => ({ date: d, units: laid[i].flatMap((g) => g.units) }));
  }
  const todayEntry = sched.find((x) => x.date === today) || null;
  const next = sched.filter((x) => x.date > today && x.units.length);
  const end = sched.length ? sched[sched.length - 1].date : p.start;
  const dayIndex = dates.indexOf(today);
  const elapsed = readingDays(p, p.start, { until: today }).length;
  return {
    total, done, pct: total ? done / total : 0, finished: total > 0 && done === total,
    notStarted: today < p.start, end, originalEnd: dates[dates.length - 1],
    daysTotal: dates.length, dayNum: dayIndex >= 0 ? dayIndex + 1 : null, elapsed,
    today: todayEntry, isReadingDay: !!todayEntry || (p.week || []).includes(dateOf(today).getDay()),
    catchUp, upcoming: next.slice(0, 7), schedule: sched, behind, ahead,
    perDay: summarizePace(fixed, p),
  };
}
function summarizePace(fixed, p) {
  const counts = fixed.map((d) => d.flatMap((g) => g.units).filter((u) => (p.ls === 'only' ? true : u.t === 'c')).length).filter((n) => n > 0);
  if (!counts.length) return { lo: 0, hi: 0 };
  const avg = counts.reduce((a, b) => a + b, 0) / counts.length;
  const msgs = p.ls === 'paired' ? fixed.flat().reduce((a, g) => a + g.units.length - 1, 0) / counts.length : 0;
  return { lo: Math.max(1, Math.floor(avg)), hi: Math.max(1, Math.ceil(avg)), avg, msgs };
}

// A quick look at a plan being edited (no id yet): how much per day and when it ends.
export async function previewPlan(p) {
  const groups = await planGroups({ ...p, id: null });
  const dates = planDays(p, groups);
  const fixed = allocate(p, groups, dates.length);
  const msgs = groups.flatMap((g) => g.units).filter((u) => u.t === 'm').length;
  return { chapters: groups.filter((g) => g.units[0]?.t === 'c').length, messages: msgs, days: dates.length, end: dates[dates.length - 1], perDay: summarizePace(fixed, p) };
}

// Today's units across every plan, so the reader can offer "next in your plan".
export async function todaysUnits() {
  const out = [];
  for (const p of plansList()) {
    const s = await planStatus(p);
    for (const u of [...s.catchUp, ...(s.today?.units || [])]) out.push({ plan: p, u, done: unitDone(p, u) });
  }
  return out;
}

// "John 3", "John 3–5" style labels for a run of chapter units.
export function runs(units) {
  const out = [];
  for (const u of units) {
    const last = out[out.length - 1];
    if (u.t === 'c' && last?.t === 'c' && last.book === u.book && last.c2 === u.ch - 1) { last.c2 = u.ch; last.units.push(u); }
    else out.push(u.t === 'c' ? { t: 'c', book: u.book, c1: u.ch, c2: u.ch, units: [u] } : { ...u, units: [u] });
  }
  return out;
}
export const runLabel = (r) => (r.t === 'c'
  ? `${getBook(r.book).name} ${r.c1}${r.c2 !== r.c1 ? '–' + r.c2 : ''}`
  : `${(r.lsTitle || '').replace(/^Life-Study of /i, 'Life-study of ')} · ${r.n}`);
export { lsBook };
