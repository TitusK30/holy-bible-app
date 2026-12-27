// Reading plans. A plan is a list of Bible chapters and/or Life-study messages spread over reading days.
// Three kinds: Bible (ls 'none'), Life-study (ls 'only', messages picked in p.lsBooks / p.lsRanges) and
// Bible + Life-study (ls 'paired': each chapter with the messages that begin on it).
// With p.split, long messages are cut at their own section headings so each day is about the same length.
// The reading tracker is the source of truth: a plan never stores its own checkmarks. A reading counts toward a
// plan when the tracker says it was read on or after the day the plan was made or started (whichever is first),
// or at any time if the plan counts earlier reading.
import { getBooks, getBook } from './data.js';
import { readDate, lsReadDate, lsSecDone, verseDone, getStore, saveStore } from './user.js';
import { chronoChapters } from './chrono.js';
import { lsMap, lsBook, lsSec, secsOf, lsShort } from './ls.js';

// ---------- Dates (local calendar days as "YYYY-MM-DD") ----------
const pad = (n) => String(n).padStart(2, '0');
export const DAY_START = 3; // hour the app's "day" begins (phone's local clock); before it still counts as yesterday
const calDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// The app day ("YYYY-MM-DD") a moment belongs to. null/'' -> null.
export function appDayOf(t = new Date()) {
  if (t == null || t === '') return null;
  const d = new Date(t);
  if (isNaN(d)) return null;
  if (d.getHours() < DAY_START) d.setDate(d.getDate() - 1);
  return calDay(d);
}
// No argument = today's app day. A Date you pass (a calendar date from addDays/dateOf) is formatted as is.
export const ymd = (d) => (d === undefined ? appDayOf(new Date()) : calDay(d));
export const dateOf = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = dateOf(s); d.setDate(d.getDate() + n); return ymd(d); };
export const dayDiff = (a, b) => Math.round((dateOf(b) - dateOf(a)) / 86400000);
export const fmtDay = (s, opts = { weekday: 'short', month: 'short', day: 'numeric' }) => dateOf(s).toLocaleDateString(undefined, opts);
const isoDay = (iso) => (iso ? appDayOf(iso) : null);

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
export const NT_LS = ['matthew', 'mark', 'luke', 'john', 'acts', 'romans', '1-corinthians', '2-corinthians', 'galatians', 'ephesians', 'philippians', 'colossians', '1-thessalonians', '2-thessalonians', '1-timothy', '2-timothy', 'titus', 'philemon', 'hebrews', 'james', '1-peter', '2-peter', '1-john', '2-john', '3-john', 'jude', 'revelation'];
export const PRESETS = [
  { key: 'year', group: 'Bible', name: 'Bible in a year', sub: 'Genesis to Revelation · about 3–4 chapters a day', plan: { scope: 'bible', pace: 'days', days: 365 } },
  { key: 'chrono', group: 'Bible', name: 'Read the Bible chronologically', sub: 'Whole books, in the order each was written · a year', plan: { scope: 'bible', pace: 'days', days: 365, order: 'chrono' } },
  { key: 'year2', group: 'Bible', name: 'Old & New Testament together', sub: 'A year · some OT and some NT every day', plan: { scope: 'bible', pace: 'days', days: 365, order: 'parallel' } },
  { key: 'nt90', group: 'Bible', name: 'New Testament in 90 days', sub: 'About 3 chapters a day', plan: { scope: 'nt', pace: 'days', days: 90 } },
  { key: 'gospels', group: 'Bible', name: 'The four Gospels in 30 days', sub: 'Matthew, Mark, Luke, and John', plan: { scope: 'custom', books: ['Mat', 'Mrk', 'Luk', 'Jhn'], pace: 'days', days: 30 } },
  { key: 'psa', group: 'Bible', name: 'Psalms & Proverbs in a month', sub: 'About 6 chapters a day', plan: { scope: 'custom', books: ['Psa', 'Pro'], pace: 'days', days: 31 } },
  { key: 'lspick', group: 'Life-study', name: 'Choose Life-study messages', sub: 'Pick books and messages, set a finish date, and see how much to read each day', more: true, plan: { name: 'Life-study plan', ls: 'only', lsBooks: [], split: true, pace: 'by', days: 90 } },
  { key: 'lsjohn', group: 'Life-study', name: 'Life-study of John in 3 months', sub: '51 messages · about 4 out of every 7 days', plan: { name: 'Life-study of John', ls: 'only', lsBooks: ['john'], split: true, pace: 'days', days: 91 } },
  { key: 'lsnt', group: 'Life-study', name: 'New Testament Life-study in 2 years', sub: 'Matthew to Revelation · cut into even daily portions', plan: { name: 'NT Life-study', ls: 'only', lsBooks: NT_LS, split: true, pace: 'days', days: 730 } },
  { key: 'pairpick', group: 'Bible + Life-study', name: 'Chapters with their Life-study', sub: 'Pick books or chapters; each chapter comes with the messages on it', more: true, plan: { name: 'Bible + Life-study', scope: 'custom', books: [], ls: 'paired', split: true, pace: 'by', days: 180 } },
  { key: 'ntls', group: 'Bible + Life-study', name: 'New Testament with Life-study', sub: 'Each chapter with its Life-study messages · 2 years', plan: { scope: 'nt', ls: 'paired', split: true, pace: 'days', days: 730 } },
];
export function newPlan(preset) {
  const base = {
    name: preset?.name || 'My reading plan', start: ymd(), scope: 'bible', books: null, ranges: {}, ls: 'none', lsBooks: null, lsRanges: {}, split: false,
    pace: 'days', days: 365, perDay: 3, end: addDays(ymd(), 364), week: [0, 1, 2, 3, 4, 5, 6],
    order: 'canonical', behind: 'fixed', countPrior: false,
  };
  const p = { ...base, ...structuredClone(preset?.plan || {}) };
  if (p.scope !== 'custom') p.books = SCOPES[p.scope].books();
  if (p.ls === 'only') { p.scope = 'custom'; p.books = []; p.perDay = 1; }
  if (p.pace === 'days' || p.pace === 'by') p.end = addDays(p.start, p.days - 1);
  return p;
}
export const kindOf = (p) => (p.ls === 'only' ? 'ls' : p.ls === 'paired' ? 'both' : 'bible');
// a Life-study plan made by picking messages (older ones chose Bible books and read the messages on them)
export const picksMessages = (p) => p.ls === 'only' && Array.isArray(p.lsBooks);

// ---------- Ranges: "1–20, 35, 40–45" ----------
export const inRanges = (rs, x) => !rs || !rs.length || rs.some(([a, b]) => x >= a && x <= b);
export function parseRanges(text, max) {
  const out = [];
  for (const part of String(text || '').split(/[,;\s]+(?=\d)|,/)) {
    const m = /^\s*(\d+)\s*(?:[-–—to]+\s*(\d+))?\s*$/i.exec(part);
    if (!m) continue;
    let a = +m[1], b = m[2] ? +m[2] : a;
    if (a > b) [a, b] = [b, a];
    a = Math.max(1, a); b = Math.min(max || b, b);
    if (a <= b) out.push([a, b]);
  }
  out.sort((x, y) => x[0] - y[0]);
  const merged = [];
  for (const r of out) { const l = merged[merged.length - 1]; if (l && r[0] <= l[1] + 1) l[1] = Math.max(l[1], r[1]); else merged.push(r); }
  return merged;
}
// [[-1,-1]]: a book with nothing picked yet in the plan editor (removed when the plan is saved)
export const noneRanges = (rs) => rs?.length === 1 && rs[0][0] < 0;
export const fmtRanges = (rs) => (rs || []).map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(', ');

const joinNames = (names, max = 4) => (names.length <= max ? names.join(', ') : `${names.slice(0, max - 1).join(', ')} + ${names.length - max + 1} more`);
let mapNow = null; // the Life-study map once loaded, for labels that can't wait
lsMap().then((m) => { mapNow = m; });
addEventListener('data-updated', () => setTimeout(() => lsMap().then((m) => { if (m) mapNow = m; }), 0));
export const scopeLabel = (p) => {
  if (picksMessages(p)) {
    const names = (p.lsBooks || []).filter((s) => !noneRanges(p.lsRanges?.[s])).map((s) => {
      const b = lsBook(mapNow, s);
      const nm = b ? lsShort(b.title) : s;
      const rs = p.lsRanges?.[s];
      return rs?.length ? `${nm} ${fmtRanges(rs)}` : nm;
    });
    return names.length ? 'Life-study of ' + joinNames(names) : 'No messages chosen';
  }
  if (p.scope !== 'custom') return SCOPES[p.scope].name;
  const bs = (p.books || []).filter((id) => !noneRanges(p.ranges?.[id]));
  const names = bs.map((id) => { const rs = p.ranges?.[id]; return `${getBook(id)?.name}${rs?.length ? ' ' + fmtRanges(rs) : ''}`; });
  if (bs.length <= 4) return names.join(', ');
  return `${bs.length} books`;
};

// ---------- Units: what the plan reads ----------
// unit: { t: 'c', book, ch } | { t: 'm', slug, n, title, lsTitle, len }
//     | { t: 'w', book, ch, v, of }  (one verse, only inside the scheduler: short plans are read by verses)
//     | { t: 'v', book, ch, v1, v2, of } (verses v1..v2 of a chapter of `of` verses, as shown for a day)
//     | { t: 's', ...message, i, of }  (one section, only inside the scheduler)
//     | { t: 'p', ...message, s1, s2, of } (sections s1..s2 of a message, as shown for a day)
// group: { units, w, track }; w is in chapters (Bible and paired plans) or in average messages (Life-study plans)
const CH_LEN = 36; // an average chapter is about 3,600 characters
const MSG_AVG = 172; // an average Life-study message is about 17,200 characters
const unitsCache = new Map();
export const unitKey = (u) => (u.t === 'w' ? `vs:${u.book}.${u.ch}.${u.v}` : u.t === 'v' ? `vr:${u.book}.${u.ch}.${u.v1}-${u.v2}` : u.t === 'c' ? `${u.book}.${u.ch}` : u.t === 'p' ? `lsp:${u.slug}.${u.n}.${u.s1}-${u.s2}` : u.t === 's' ? `lss:${u.slug}.${u.n}.${u.i}` : `ls:${u.slug}.${u.n}`);
const msgUnit = (b, n, book) => ({ t: 'm', slug: b.slug, n, title: b.titles?.[n] || '', lsTitle: b.title, book });

async function lsAnchors() {
  // Each message is paired with the first chapter it covers. Messages stay in order: one that looks back at an
  // earlier chapter (a review of the whole book, say) or jumps far ahead keeps the place of the message before it.
  const m = await lsMap();
  if (!m) return null;
  const order = getBooks().map((x) => x.id);
  const byChapter = {};
  for (const b of m.books) {
    const keys = b.nums.map((n) => { const sp = m.rng?.[b.slug]?.[String(n)]?.[0]; return sp && order.includes(sp[0]) ? order.indexOf(sp[0]) * 1000 + sp[1] : null; });
    const keep = lnds(keys);
    let anchor = null;
    b.nums.forEach((n, i) => {
      if (keep.has(i)) anchor = keys[i];
      const a = anchor ?? keys.find((k, j) => keep.has(j));
      if (a == null) return;
      const id = order[Math.floor(a / 1000)], ch = a % 1000;
      (byChapter[`${id}.${ch}`] ||= []).push(msgUnit(b, n, id));
    });
  }
  return byChapter;
}
// indexes of the longest run (not necessarily adjacent) that never goes down; nulls are skipped
function lnds(keys) {
  const tails = [], tailIdx = [], prev = new Array(keys.length).fill(-1);
  keys.forEach((k, i) => {
    if (k == null) return;
    let lo = 0, hi = tails.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (tails[mid] <= k) lo = mid + 1; else hi = mid; }
    tails[lo] = k; tailIdx[lo] = i; prev[i] = lo ? tailIdx[lo - 1] : -1;
  });
  const out = new Set();
  for (let i = tailIdx[tails.length - 1] ?? -1; i >= 0; i = prev[i]) out.add(i);
  return out;
}

// Verses in a chapter (KJV count; the Recovery Version agrees for every chapter that matters here)
export const versesIn = (book, ch) => getBook(book)?.vc?.[ch - 1] || 30;
// A short plan (fewer chapters than reading days, or less than a chapter a day) is read by verses, so every
// reading day gets a few verses instead of a whole chapter every few days.
function readsByVerses(p, nCh) {
  if ((p.ls || 'none') !== 'none' || picksMessages(p) || !nCh) return false;
  if (p.pace === 'perDay') return (p.perDay || 1) < 1 - 1e-9;
  if (p.pace === 'perWeek') return (p.perWeek || 1) / (p.week?.length || 7) < 1 - 1e-9;
  const until = p.pace === 'by' ? p.end : addDays(p.start, Math.max(1, p.days || 1) - 1);
  return readingDays(p, p.start, { until }).length > nCh;
}
export async function planGroups(p) {
  const sig = JSON.stringify([p.books, p.ranges, p.ls, p.lsBooks, p.lsRanges, p.order, p.split, p.pace, p.start, p.end, p.days, p.perDay, p.perWeek, p.week]);
  const c = p.id && unitsCache.get(p.id);
  if (c && c.sig === sig) return c.groups;
  const ls = p.ls || 'none';
  const m = ls !== 'none' ? await lsMap() : null;
  const sec = ls !== 'none' ? await lsSec() : null;
  const lenOf = (u) => { const ss = secsOf(sec, u.slug, u.n); return ss ? ss.reduce((a, s) => a + s.len, 0) : MSG_AVG; };
  // Life-study plans measure in "messages" of this plan's own average length, so "1 a day" means one message's worth
  let avg = MSG_AVG;
  if (picksMessages(p) && p.split) {
    let n = 0, sum = 0;
    for (const b of m?.books || []) if (p.lsBooks.includes(b.slug)) for (const x of b.nums) if (inRanges(p.lsRanges?.[b.slug], x)) { n++; sum += lenOf({ slug: b.slug, n: x }); }
    if (n) avg = sum / n;
  }
  const weigh = (len) => (ls === 'only' ? len / avg : len / CH_LEN);
  const groups = [];
  const pushMsg = (u0, track) => {
    const len = lenOf(u0);
    const u = { ...u0, len };
    const ss = p.split ? secsOf(sec, u.slug, u.n) : null;
    if (ss && ss.length > 1) ss.forEach((s, i) => groups.push({ units: [{ ...u, t: 's', i, of: ss.length, len: s.len, frac: s.len / len }], w: Math.max(0.01, weigh(s.len)), track }));
    else groups.push({ units: [u], w: ls === 'only' && !p.split ? 1 : weigh(len), track });
  };
  if (picksMessages(p)) {
    for (const b of m?.books || []) {
      if (!p.lsBooks.includes(b.slug)) continue;
      const fid = m.rng?.[b.slug]?.[String(b.nums[0])]?.[0]?.[0];
      const ix = (sl) => m.books.findIndex((x) => x.slug === sl);
      const track = ix(b.slug) >= ix('matthew') && ix(b.slug) <= ix('revelation') ? 'NT' : 'OT';
      for (const n of b.nums) if (inRanges(p.lsRanges?.[b.slug], n)) pushMsg(msgUnit(b, n, fid), track);
    }
  } else {
    const all = getBooks();
    const order = all.map((b) => b.id);
    const mine = new Set(p.books || []);
    // chapters in reading order: Bible order, or the chronological order (every chapter once, books and ranges filtered)
    const seq = p.order === 'chrono'
      ? chronoChapters(all).filter(([id, ch]) => mine.has(id) && inRanges(p.ranges?.[id], ch))
      : (p.books || []).slice().sort((a, b) => order.indexOf(a) - order.indexOf(b)).flatMap((id) => {
        const b = getBook(id), rs = p.ranges?.[id], o = [];
        if (b) for (let ch = 1; ch <= b.chapters; ch++) if (inRanges(rs, ch)) o.push([id, ch]);
        return o;
      });
    const anchors = ls !== 'none' ? await lsAnchors() : null;
    const byVerse = readsByVerses(p, seq.length);
    for (const [id, ch] of seq) {
      const b = getBook(id);
      const msgs = anchors?.[`${id}.${ch}`] || [];
      const track = b.t;
      const cu = { t: 'c', book: id, ch };
      if (ls === 'only') msgs.forEach((u) => pushMsg(u, track));
      else if (ls === 'paired' && p.split) { groups.push({ units: [cu], w: 1, track }); msgs.forEach((u) => pushMsg(u, track)); }
      else if (ls === 'paired') {
        const ms = msgs.map((u) => ({ ...u, len: lenOf(u) }));
        groups.push({ units: [cu, ...ms], w: 1 + ms.reduce((a, u) => a + u.len / CH_LEN, 0), track });
      } else if (byVerse) {
        const of = versesIn(id, ch);
        for (let v = 1; v <= of; v++) groups.push({ units: [{ t: 'w', book: id, ch, v, of }], w: 1, track });
      } else groups.push({ units: [cu], w: 1, track });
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
// Join a day's sections of the same message into one reading ("sections 3–5 of 9"); a whole message stays a message.
function finalize(gs) {
  const out = [];
  for (const g of gs) {
    for (const u of g.units) {
      if (u.t === 'w') {
        const last = out[out.length - 1];
        if (last?.t === 'v' && last.book === u.book && last.ch === u.ch && last.v2 === u.v - 1) last.v2 = u.v;
        else out.push({ t: 'v', book: u.book, ch: u.ch, v1: u.v, v2: u.v, of: u.of });
        continue;
      }
      if (u.t !== 's') { out.push(u); continue; }
      const last = out[out.length - 1];
      if (last?.t === 'p' && last.slug === u.slug && last.n === u.n && last.s2 === u.i - 1) { last.s2 = u.i; last.len += u.len; last.frac += u.frac; }
      else { const { i, ...rest } = u; out.push({ ...rest, t: 'p', s1: i, s2: i }); }
    }
  }
  return out.map((u) => (u.t === 'v' && u.v1 === 1 && u.v2 === u.of ? { t: 'c', book: u.book, ch: u.ch } : u)).map((u) => (u.t === 'p' && u.s1 === 0 && u.s2 === u.of - 1
    ? { t: 'm', slug: u.slug, n: u.n, title: u.title, lsTitle: u.lsTitle, book: u.book, len: u.len } : u));
}
// How much of the plan a "per day" amount counts: chapters, or messages for a Life-study plan.
const paceTotal = (groups, p) => (p.ls === 'only'
  ? (p.split ? groups.reduce((a, g) => a + g.w, 0) : groups.length)
  : groups.reduce((a, g) => a + paceW(g, p), 0));
// Number of reading days and their dates for the plan as first laid out.
function planDays(p, groups) {
  if (p.pace === 'perWeek') {
    // N a week = N / (reading days in a week) each reading day; every 7 days from the start hold the same
    // reading days, so each week gets its N. Laid out the same way the plan re-lays itself later.
    const rate = Math.max(0.05, (p.perWeek || 1) / (p.week?.length || 7));
    return readingDays(p, p.start, { count: Math.max(1, chunkRate(p, groups, rate, groups).length) });
  }
  if (p.pace === 'perDay') {
    const n = Math.max(1, Math.ceil(paceTotal(groups, p) / Math.max(0.1, p.perDay || 1) - 1e-6));
    return readingDays(p, p.start, { count: n });
  }
  const until = p.pace === 'by' ? p.end : addDays(p.start, Math.max(1, p.days || 1) - 1);
  const days = readingDays(p, p.start, { until });
  return days.length ? days : [p.start];
}

// ---------- Adaptive pacing ----------
// A personal plan re-lays what is left each day, so reading ahead or missing a day changes the days to come:
// - a plan with a finish date ("Finish by" / "Finish in") keeps that date: what is left is shared across the
//   reading days left, so reading ahead makes the coming portions smaller and missed days make them larger;
// - a "Per day" plan keeps its amount a day: you always read the next N from where you are, so reading ahead
//   finishes sooner and missed days finish later.
// A group's plan keeps one fixed schedule for everyone (missed readings wait in a catch-up list).
export const ADAPT_FROM = '2026-12-12'; // streak days before this keep the old fixed portions (history isn't rewritten)
export const adaptMode = (p) => (p.group ? null : p.pace === 'perDay' || p.pace === 'perWeek' ? 'rate' : 'deadline');
// how much of the "per day" amount a group is: chapters (Bible and paired plans) or messages (Life-study plans)
const paceW = (g, p) => (p.ls === 'only' ? g.w : g.units[0].t === 'c' ? 1 : g.units[0].t === 'w' ? 1 / g.units[0].of : 0);
// groups with some readings already done keep only the rest, and weigh only the rest
function leftGroups(groups, isDone) {
  const out = [];
  for (const g of groups) {
    const units = g.units.filter((u) => !isDone(u));
    if (!units.length) continue;
    if (units.length === g.units.length) out.push(g);
    else out.push({ ...g, units, w: units.reduce((a, u) => a + (u.t === 'c' ? 1 : (u.len || MSG_AVG) / CH_LEN), 0) });
  }
  return out;
}
// Fill days in order with `rate` (in pace units) each; the last day takes what is left.
function chunk(gs, rate, p) {
  const out = [[]];
  let cum = 0, day = 0;
  for (const g of gs) {
    const pw = paceW(g, p);
    if (pw > 0) day = Math.max(day, Math.floor((cum + Math.min(pw, rate) / 2 - 1e-9) / rate));
    while (out.length <= day) out.push([]);
    out[day].push(g);
    cum += pw;
  }
  return out;
}
function chunkRate(p, gs, rate, all) {
  if (p.order === 'parallel') {
    const pt = (t) => all.filter((g) => g.track === t).reduce((a, g) => a + paceW(g, p), 0);
    const tot = pt('OT') + pt('NT');
    const ot = gs.filter((g) => g.track === 'OT'), nt = gs.filter((g) => g.track === 'NT');
    if (tot && ot.length && nt.length) {
      const a = chunk(ot, Math.max(1e-3, (rate * pt('OT')) / tot), p), b = chunk(nt, Math.max(1e-3, (rate * pt('NT')) / tot), p);
      return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [...(a[i] || []), ...(b[i] || [])]);
    }
  }
  return chunk(gs, rate, p);
}
// The plan's days from `from` on, laid out from what is left (isDone: read before `from`).
// groups: the whole plan; dates: its reading days as first laid out. Returns [{ date, gs }].
function relay(p, groups, dates, from, isDone) {
  const left = leftGroups(groups, isDone);
  if (!left.length) return [];
  const mode = adaptMode(p);
  const end = dates[dates.length - 1];
  if (mode === 'deadline') {
    const days = from <= end ? readingDays(p, from, { until: end }) : [];
    if (days.length) return allocate(p, left, days.length).map((gs, i) => ({ date: days[i], gs }));
  }
  // a per-day plan, or a deadline that has passed: keep the plan's own pace and finish later
  const rate = mode === 'rate' ? (p.pace === 'perWeek' ? Math.max(0.05, (p.perWeek || 1) / (p.week?.length || 7)) : Math.max(0.1, p.perDay || 1)) : Math.max(0.1, paceTotal(groups, p) / Math.max(1, dates.length));
  const laid = chunkRate(p, left, rate, groups);
  const days = readingDays(p, from, { count: laid.length });
  return laid.map((gs, i) => ({ date: days[i], gs }));
}
const atomsOf = (gs) => gs.flatMap((g) => g.units.map((u) => ({ u, key: unitKey(u), w: g.units.length === 1 ? g.w : u.t === 'c' ? 1 : (u.len || MSG_AVG) / CH_LEN })));

const doneAt = (u) => {
  if (u.t === 'c') return readDate(u.book, u.ch);
  if (u.t === 'w') return verseDone(u.book, u.ch, u.v);
  if (u.t === 'v') {
    let last = null;
    for (let i = u.v1; i <= u.v2; i++) { const d = verseDone(u.book, u.ch, i); if (!d) return null; if (!last || d > last) last = d; }
    return last;
  }
  if (u.t === 'm') return lsReadDate(u.slug, u.n);
  if (u.t === 's') return lsSecDone(u.slug, u.n, u.i);
  const whole = lsReadDate(u.slug, u.n);
  if (whole) return whole;
  let last = null;
  for (let i = u.s1; i <= u.s2; i++) { const d = lsSecDone(u.slug, u.n, i); if (!d) return null; if (!last || d > last) last = d; }
  return last;
};
// Reading counts from the day the plan was made or its start date, whichever comes first,
// so reading ahead after making a plan that starts later still counts.
const since = (p) => { const made = isoDay(p.created); return made && made < p.start ? made : p.start; };
export function unitDone(p, u) {
  const d = doneAt(u);
  if (!d) return false;
  return p.countPrior || isoDay(d) >= since(p);
}

// The day ("YYYY-MM-DD") a reading was done for this plan, or null when it doesn't count (yet).
export const unitDay = (p, u) => (unitDone(p, u) ? isoDay(doneAt(u)) : null);
// When (ISO time) a reading was done for this plan, or null when it doesn't count (yet).
export const unitTime = (p, u) => (unitDone(p, u) ? doneAt(u) : null);
// The plan as first laid out: each reading day with its smallest pieces (chapters, messages, or message
// sections), each with a key and a weight. Streaks and shared groups work from this.
const layoutCache = new Map();
export async function planLayout(p) {
  const groups = await planGroups(p);
  const sig = JSON.stringify([p.start, p.end, p.pace, p.days, p.perDay, p.perWeek, p.week, p.order]);
  const c = p.id && layoutCache.get(p.id);
  if (c && c.groups === groups && c.sig === sig) return c.days;
  const dates = planDays(p, groups);
  const laid = allocate(p, groups, dates.length);
  const days = dates.map((date, i) => ({
    date,
    atoms: laid[i].flatMap((g) => g.units.map((u) => ({ u, key: unitKey(u), w: g.units.length === 1 ? g.w : u.t === 'c' ? 1 : u.len / CH_LEN }))),
  }));
  if (p.id) layoutCache.set(p.id, { groups, sig, days });
  return days;
}

// Everything the plan screen needs, worked out for today.
export async function planStatus(p, today = ymd()) {
  const groups = await planGroups(p);
  const dates = planDays(p, groups);
  const fixed = allocate(p, groups, dates.length);
  const atoms = groups.flatMap((g) => g.units.map((u) => ({ u, w: g.units.length === 1 ? g.w : u.t === 'c' ? 1 : u.len / CH_LEN })));
  const total = atoms.length;
  let done = 0, wAll = 0, wDone = 0;
  const msgs = new Map(); let chT = 0, chD = 0;
  for (const { u, w } of atoms) {
    const ok = unitDone(p, u);
    wAll += w; if (ok) { done++; wDone += w; }
    if (u.t === 'c') { chT++; if (ok) chD++; }
    else if (u.t === 'w') { chT += 1 / u.of; if (ok) chD += 1 / u.of; }
    else { const k = u.slug + '.' + u.n; msgs.set(k, (msgs.get(k) ?? true) && ok); }
  }
  const msgD = [...msgs.values()].filter(Boolean).length;
  const doneBefore = (u) => { const d = doneAt(u); return d && unitDone(p, u) && isoDay(d) < today; };
  const fixedDays = fixed.map(finalize);
  const originalEnd = dates[dates.length - 1];
  const mode = adaptMode(p);
  const adaptive = !!mode && today >= p.start;

  let behind = 0, ahead = 0;
  let sched; // [{ date, units }]
  let catchUp = [];
  if (!adaptive && mode && today < p.start) {
    // not started yet: lay out from the start what is still left, so readings that already count (earlier
    // reading, or reading ahead after making the plan) drop out and the plan begins with the first unread ones
    sched = relay(p, groups, dates, p.start, (u) => unitDone(p, u)).map((x) => ({ date: x.date, units: finalize(x.gs) }));
  } else if (!adaptive) {
    // behind / ahead against the fixed layout
    dates.forEach((d, i) => {
      const all = fixedDays[i];
      if (!all.length) return;
      if (d < today && all.some((u) => !unitDone(p, u))) behind++;
      if (d > today && all.every((u) => unitDone(p, u))) ahead++;
    });
    sched = dates.map((d, i) => ({ date: d, units: fixedDays[i] }));
    if (today >= p.start) catchUp = sched.filter((x) => x.date < today).flatMap((x) => x.units).filter((u) => !unitDone(p, u));
  } else {
    // re-lay what is left (plus anything read today) from today on
    sched = relay(p, groups, dates, today, doneBefore).map((x) => ({ date: x.date, units: finalize(x.gs) }));
    // how many days of reading ahead of (or behind) the plan as first laid out
    const per = wAll / Math.max(1, dates.filter((d, i) => fixed[i].length).length);
    let wBefore = 0, wThrough = 0;
    dates.forEach((d, i) => { const w = fixed[i].reduce((a, g) => a + g.w, 0); if (d < today) wBefore += w; if (d <= today) wThrough += w; });
    if (per > 0) {
      if (wDone - wThrough >= per * 0.75) ahead = Math.max(1, Math.round((wDone - wThrough) / per));
      else if (wBefore - wDone >= per * 0.75) behind = Math.max(1, Math.round((wBefore - wDone) / per));
    }
  }
  const todayEntry = sched.find((x) => x.date === today) || null;
  const next = sched.filter((x) => x.date > today && x.units.length);
  const lastRead = [...sched].reverse().find((x) => x.units.length);
  const relaid = adaptive || (!!mode && today < p.start);
  const end = relaid ? (lastRead?.date || p.start) : sched.length ? sched[sched.length - 1].date : p.start;
  const dayIndex = dates.indexOf(today);
  const elapsed = readingDays(p, p.start, { until: today }).length;
  // what is needed from today on to still finish on the original date
  const rest = readingDays(p, today, { until: originalEnd });
  const leftW = wAll - wDone;
  const coming = sched.map((x) => x.units);
  return {
    total, done, pct: wAll ? wDone / wAll : 0, finished: total > 0 && done === total,
    chapters: [Math.floor(chD + 1e-6), Math.round(chT)], verses: atoms[0]?.u.t === 'w' ? [done, total] : null, messages: [msgD, msgs.size],
    notStarted: today < p.start, end, originalEnd, mode: adaptive ? mode : null, pastDeadline: adaptive && mode === 'deadline' && today > originalEnd,
    daysTotal: adaptive ? elapsed - (todayEntry ? 1 : 0) + sched.length : relaid ? sched.length : dates.length,
    dayNum: adaptive ? (todayEntry ? elapsed : null) : dayIndex >= 0 ? dayIndex + 1 : null, elapsed,
    today: todayEntry, isReadingDay: !!todayEntry || (p.week || []).includes(dateOf(today).getDay()),
    catchUp, upcoming: next.slice(0, 7), schedule: sched, behind, ahead,
    perDay: summarizePace(relaid && mode === 'deadline' && coming.some((u) => u.length) ? coming : fixedDays, p),
    todayPace: todayEntry?.units.length ? summarizePace([todayEntry.units], p) : null,
    needed: !adaptive && rest.length && leftW > 0 && today >= p.start ? { per: leftW / rest.length, days: rest.length, unit: p.ls === 'only' ? 'message' : atoms[0]?.u.t === 'w' ? 'verse' : 'chapter' } : null,
  };
}

// Each reading day's portion, the way it stood on that day, from the plan's start up to `until`: what the
// streak checks. dayOf turns a reading's time into its day. Fixed plans (and days before ADAPT_FROM) use the
// plan as first laid out; adaptive plans use what was left at the start of that day.
// Returns { byDate: Map(date -> atoms), first, last, atoms (every piece of the plan) }.
const portionCache = new Map();
export async function planPortions(p, dayOf, until) {
  const fixedDays = await planLayout(p);
  const byDate = new Map(fixedDays.map((d) => [d.date, d.atoms]));
  const first = fixedDays[0]?.date || p.start;
  let last = fixedDays[fixedDays.length - 1]?.date || first;
  const all = fixedDays.flatMap((d) => d.atoms);
  if (!adaptMode(p)) return { byDate, first, last, atoms: all };
  const groups = await planGroups(p);
  const dates = fixedDays.map((d) => d.date);
  const day = new Map();
  const byDay = new Map(); // day -> checksum of the readings done that day
  let i = 0;
  for (const g of groups) for (const u of g.units) {
    const k = unitKey(u), x = dayOf(unitTime(p, u));
    day.set(k, x); i++;
    if (x) byDay.set(x, ((byDay.get(x) || 0) + i * 2654435761) % 4294967296);
  }
  const from = ADAPT_FROM > p.start ? ADAPT_FROM : p.start;
  for (const d of byDate.keys()) if (d >= from) byDate.delete(d);
  // a day's portion depends only on what was read before it, so it is kept while that stays the same
  const sig = JSON.stringify([p.id, p.start, p.end, p.pace, p.days, p.perDay, p.perWeek, p.week, p.order, p.created, p.countPrior, groups.length]);
  let sum = 0;
  for (const [x, c] of byDay) if (x < from) sum = (sum + c * 31 + x.length) % 4294967296;
  for (let d = from; d <= until; d = addDays(d, 1)) {
    if (d > from) sum = (sum + (byDay.get(addDays(d, -1)) || 0) * 31) % 4294967296;
    const ck = `${sig}|${d}|${sum}`;
    let hit = portionCache.get(ck);
    if (!hit || hit.groups !== groups) {
      const lay = relay(p, groups, dates, d, (u) => { const x = day.get(unitKey(u)); return x && x < d; });
      hit = { groups, atoms: lay.length && lay[0].date === d ? atomsOf(lay[0].gs) : null, done: !lay.length, end: lay.length ? lay[lay.length - 1].date : null };
      if (portionCache.size > 4000) portionCache.clear();
      portionCache.set(ck, hit);
    }
    if (hit.done) break; // all read
    if (hit.atoms) byDate.set(d, hit.atoms);
    if (d === until && hit.end > last) last = hit.end;
  }
  return { byDate, first, last, atoms: all };
}
// Average reading per day: chapters, messages (or parts of them), and minutes.
const CH_MIN = 3.6; // minutes for an average chapter
const lsMin = (len) => len / 10; // about 1,000 characters a minute
function summarizePace(days, p) {
  const per = days.filter((us) => us.length).map((us) => {
    let ch = 0, msg = 0, min = 0, vs = 0;
    for (const u of us) {
      if (u.t === 'c') { ch++; vs += versesIn(u.book, u.ch); min += CH_MIN; } else if (u.t === 'v') { ch += (u.v2 - u.v1 + 1) / u.of; vs += u.v2 - u.v1 + 1; min += CH_MIN * (u.v2 - u.v1 + 1) / u.of; } else { msg += u.t === 'p' ? u.frac : 1; min += lsMin(u.len || MSG_AVG); }
    }
    return { ch, msg, min, vs };
  });
  if (!per.length) return { lo: 0, hi: 0, avg: 0, msgs: 0, mins: 0 };
  const main = per.map((x) => (p.ls === 'only' ? x.msg : x.ch));
  const avg = main.reduce((a, b) => a + b, 0) / main.length;
  const msgs = per.reduce((a, x) => a + x.msg, 0) / per.length;
  const mins = per.reduce((a, x) => a + x.min, 0) / per.length;
  const verses = per.some((x) => x.vs > 0) && days.flat().some((u) => u.t === 'v');
  const vavg = per.reduce((a, x) => a + x.vs, 0) / per.length;
  const whole = (p.ls !== 'only' || !p.split) && !verses;
  return {
    lo: whole ? Math.max(1, Math.round(Math.min(...main))) : avg, hi: whole ? Math.max(1, Math.round(Math.max(...main))) : avg,
    avg, msgs, mins, split: !whole && !verses, verses, vlo: Math.round(Math.min(...per.map((x) => x.vs))), vhi: Math.round(Math.max(...per.map((x) => x.vs))), vavg,
    secs: p.split ? days.flat().filter((u) => u.t === 'p').length : 0,
  };
}

// "1½", "⅓", "2" style amounts
export function amount(x) {
  if (x >= 9.75) return String(Math.round(x));
  let whole = Math.floor(x + 1e-9);
  const f = x - whole;
  const fr = [[0, ''], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']];
  let best = fr.reduce((b, c) => (Math.abs(f - c[0]) < Math.abs(f - b[0]) ? c : b));
  if (best[0] === 1) { whole++; best = fr[0]; }
  if (!whole && !best[1]) return x > 0 ? '¼' : '0';
  return (whole || '') + best[1];
}
export const fmtMins = (m) => (m < 55 ? `about ${Math.max(5, Math.round(m / 5) * 5)} min` : `about ${String(Math.round((m / 60) * 2) / 2).replace('.5', '½')} hr`);

// A quick look at a plan being edited (no id yet): how much per day and when it ends.
export async function previewPlan(p) {
  const groups = await planGroups({ ...p, id: null });
  let dates = planDays(p, groups);
  let fixed = allocate(p, groups, dates.length).map(finalize);
  // readings that already count (earlier reading, when the plan counts it) drop out of a personal plan's days
  if (adaptMode(p) && p.countPrior) {
    const lay = relay(p, groups, dates, p.start, (u) => unitDone(p, u));
    if (lay.length) { fixed = lay.map((x) => finalize(x.gs)); if (adaptMode(p) === 'rate') dates = lay.map((x) => x.date); }
  }
  const units = groups.flatMap((g) => g.units);
  const msgs = new Set(units.filter((u) => u.t !== 'c' && u.t !== 'w').map((u) => u.slug + '.' + u.n)).size;
  return { chapters: units.filter((u) => u.t === 'c').length + Math.round(units.filter((u) => u.t === 'w').reduce((a, u) => a + 1 / u.of, 0)), verses: units.filter((u) => u.t === 'w').length, messages: msgs, days: dates.length, end: dates[dates.length - 1], perDay: summarizePace(fixed, p), first: fixed.find((d) => d.length) || [] };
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

// "John 3", "John 3–5", "Philippians 1:28–2:3" style labels for a run of chapter and verse units.
const span = (u) => (u.t === 'c' ? { c1: u.ch, v1: 1, c2: u.ch, v2: versesIn(u.book, u.ch) } : { c1: u.ch, v1: u.v1, c2: u.ch, v2: u.v2 });
export function runs(units) {
  const out = [];
  for (const u of units) {
    const last = out[out.length - 1];
    if (u.t !== 'c' && u.t !== 'v') { out.push({ ...u, units: [u] }); continue; }
    const s = span(u);
    if (last?.t === 'c' && last.book === u.book && last.v2 === versesIn(u.book, last.c2) && s.v1 === 1 && s.c1 === last.c2 + 1) {
      last.c2 = s.c2; last.v2 = s.v2; last.units.push(u);
    } else out.push({ t: 'c', book: u.book, ...s, units: [u] });
  }
  return out;
}
export const partLabel = (u) => (u.s1 === u.s2 ? `section ${u.s1 + 1} of ${u.of}` : `sections ${u.s1 + 1}–${u.s2 + 1} of ${u.of}`);
// "Philippians 1:1–4", "Philippians 1:28–2:3", "Philippians 2"
export const verseLabel = (u) => runLabel({ t: 'c', book: u.book, ...span(u) });
export const runLabel = (r) => {
  if (r.t !== 'c') return `LS ${lsShort(r.lsTitle)} ${r.n}${r.t === 'p' ? ` (${r.s1 === r.s2 ? '§' + (r.s1 + 1) : '§' + (r.s1 + 1) + '–' + (r.s2 + 1)})` : ''}`;
  const nm = getBook(r.book).name, whole1 = r.v1 === 1, whole2 = r.v2 === versesIn(r.book, r.c2);
  if (whole1 && whole2) return `${nm} ${r.c1}${r.c2 !== r.c1 ? '–' + r.c2 : ''}`;
  if (r.c1 === r.c2) return `${nm} ${r.c1}:${r.v1}${r.v2 !== r.v1 ? '–' + r.v2 : ''}`;
  return `${nm} ${r.c1}:${r.v1}–${r.c2}:${r.v2}`;
};
export { lsBook };

// Stopping points for listening: today's unread readings (with catch-up), then each coming day's unread readings.
export async function listenStops(p) {
  const st = await planStatus(p), t = ymd();
  const now = [...st.catchUp, ...(st.today?.units || [])].filter((u) => !unitDone(p, u));
  const out = now.length ? [{ date: t, units: now }] : [];
  for (const x of st.schedule) if (x.date > t) { const us = x.units.filter((u) => !unitDone(p, u)); if (us.length) out.push({ date: x.date, units: us }); }
  return out;
}
