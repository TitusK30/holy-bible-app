// What Chat may know about the person's own reading, worked out here in code and sent as exact facts, and only
// the slices a question is about. Included: reading progress and dates, reading plans, streak, highlights, a few
// display settings. Never included, and with no switch for it: notes, prayers, Together groups/friends.
import { getBooks, getBook, plainText, loadBookSummary } from './data.js';
import { lsMap, lsShort } from './ls.js';
import { getStore, recentReads, fmtDate } from './user.js';
import { plansList, planStatus, runs, runLabel } from './plans.js';
import { computeStreak } from './streak.js';

const when = (iso) => fmtDate(iso, true);
const RE = {
  progress: /\b(read|finish|finished|progress|percent|percentage|%|how much|how many|tracker|complete|completed|left|remaining|when did i)\b/i,
  plan: /\b(plan|plans|today|today's|portion|behind|ahead|pace|schedule|on track|due|spread|re-?spread|catch(?:ing)? up|fell)\b/i,
  streak: /\bstreaks?\b/i,
  hl: /\b(highlight|highlighted|highlights|marked|colou?r)\b/i,
  settings: /\b(theme|font|text size|setting|settings|dark mode)\b/i,
};

// Book Summary (the pill on the Bible page), for the book(s) the question is about
export async function summaryFor(bookIds) {
  const flat = (x) => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(flat) : x && typeof x === 'object' ? Object.values(x).flatMap(flat) : []);
  const out = [];
  for (const id of bookIds.slice(0, 1)) {
    const s = await loadBookSummary(id);
    const text = s ? flat(s).join(' ').replace(/\*\*/g, '').replace(/\{(\d+:\d+(?:-\d+)?)\}/g, '$1').replace(/\s+/g, ' ').trim() : '';
    if (text) out.push({ id: `S:${id}`, kind: 'S', label: `Summary of ${getBook(id).name}`, text: text.length > 1800 ? text.slice(0, 1800).replace(/\s+\S*$/, '') + '…' : text, book: id, ch: 1, v: 1 });
  }
  return out;
}

export async function myFacts(q, st, here, rowsFn) {
  const out = [];
  const bs = getBooks();
  const wants = (k) => RE[k].test(q);
  const bookIds = [...new Set([...st.refs.map((r) => r.book), ...st.books])];
  const read = getStore('read');

  if (wants('progress')) {
    const total = bs.reduce((a, b) => a + b.chapters, 0);
    const done = Object.keys(read).length;
    const ot = bs.filter((b) => b.t === 'OT'), nt = bs.filter((b) => b.t === 'NT');
    const cnt = (list) => list.reduce((a, b) => a + Object.keys(read).filter((k) => k.startsWith(b.id + '.')).length, 0);
    const tot = (list) => list.reduce((a, b) => a + b.chapters, 0);
    out.push(`Bible reading tracker: ${done} of ${total} chapters marked read (${(done / total * 100).toFixed(1)}%). Old Testament ${cnt(ot)} of ${tot(ot)}, New Testament ${cnt(nt)} of ${tot(nt)}.`);
    const m = await lsMap();
    if (m) {
      const lsTotal = m.books.reduce((a, b) => a + b.nums.length, 0), lsDone = Object.keys(getStore('lsread')).length;
      out.push(`Life-study tracker: ${lsDone} of ${lsTotal} messages marked read (${(lsDone / lsTotal * 100).toFixed(1)}%).`);
      for (const id of bookIds.slice(0, 2)) {
        const b = m.books.find((x) => bs[x.first]?.id === id);
        if (b) out.push(`${lsShort(b.title)}: ${Object.keys(getStore('lsread')).filter((k) => k.startsWith(b.slug + '.')).length} of ${b.nums.length} messages read.`);
      }
    }
    for (const id of bookIds.slice(0, 3)) {
      const b = getBook(id);
      const chs = Object.entries(read).filter(([k]) => k.startsWith(id + '.')).map(([k, at]) => [+k.split('.')[1], at]).sort((a, b2) => a[0] - b2[0]);
      out.push(`${b.name}: ${chs.length} of ${b.chapters} chapters read${chs.length ? `; chapters read: ${chs.map(([c, at]) => `${c} (${when(at)})`).slice(0, 40).join(', ')}` : ''}${chs.length === b.chapters ? `; finished ${when(chs.map((x) => x[1]).sort().pop())}` : ''}.`);
    }
    for (const r of st.refs.slice(0, 2)) { const at = read[`${r.book}.${r.ch}`]; out.push(`${getBook(r.book).name} ${r.ch}: ${at ? 'marked read on ' + when(at) : 'not marked read yet'}.`); }
    const rec = recentReads(5);
    if (rec.length) out.push(`Most recent chapters marked read: ${rec.map((x) => `${getBook(x.book).name} ${x.ch} (${when(x.at)})`).join('; ')}.`);
  }

  if (wants('plan')) {
    const list = plansList().filter((p) => !p.group || true).slice(0, 4);
    if (!list.length) out.push('There are no reading plans on this phone yet.');
    for (const p of list) {
      try {
        const s = await planStatus(p);
        const today = (s.today?.units || []);
        const rl = runs(today).map(runLabel).join(', ');
        out.push(`Plan "${p.name}": ${s.done} of ${s.total} readings done (${(s.pct * 100).toFixed(0)}%); ${s.finished ? 'finished' : s.notStarted ? 'starts ' + p.start : `ends about ${s.end}`}${s.ahead ? `; ${s.ahead} day(s) ahead` : s.behind ? `; ${s.behind} day(s) behind` : '; on track'}. Today's portion: ${rl || 'nothing scheduled today'}.`);
      } catch { /* skip a plan that cannot be read */ }
    }
  }

  if (wants('streak')) {
    try { const s = await computeStreak(); out.push(`Reading streak: ${s.count} day(s) now, longest ${s.longest}; today is ${s.today === 'done' ? 'done' : s.today === 'pause' ? 'paused' : 'not done yet'}.`); } catch { /* optional */ }
  }

  if (wants('settings')) {
    let st2 = {}; try { st2 = JSON.parse(localStorage.getItem('settings') || '{}'); } catch { /* none */ }
    out.push(`Display settings: theme ${st2.theme || 'night'}, font ${st2.font || 'garamond'}, text size ${st2.fs || 20}.`);
  }

  if (wants('hl')) out.push(...(await highlights(st, here, bookIds, rowsFn)));
  return out;
}

async function highlights(st, here, bookIds, rowsFn) {
  const out = [];
  const hl = getStore('hl'), vhl = getStore('vhl'), fnhl = getStore('fnhl'), lswhl = getStore('lswhl');
  const places = st.refs.length ? st.refs.map((r) => [r.book, r.ch]) : bookIds.length ? [] : here?.book ? [[here.book, here.ch]] : [];
  const rows = await rowsFn();
  const colorsOf = (w) => [...new Set(Object.values(w || {}))].join('/');
  const seen = new Set();
  const line = (book, ch, v, c) => {
    const k = `${book}.${ch}.${v}`; if (seen.has(k)) return; seen.add(k);
    const row = rows.find((x) => x.bid === book && x.c === ch && x.v === v);
    out.push(`Highlighted ${getBook(book).name} ${ch}:${v} (${c})${row ? `: ${row.p.length > 160 ? row.p.slice(0, 160) + '…' : row.p}` : ''}`);
  };
  const scan = (match) => {
    for (const [k, c] of Object.entries(hl)) { const [b, ch, v] = k.split('.'); if (match(b, +ch)) line(b, +ch, +v, c + ' whole verse'); }
    for (const [k, e] of Object.entries(vhl)) { const [b, ch, v] = k.split('.'); if (match(b, +ch)) line(b, +ch, +v, colorsOf(e.w) + ' words'); }
  };
  if (places.length) for (const [b, c] of places.slice(0, 2)) scan((bb, cc) => bb === b && cc === c);
  else if (bookIds.length) for (const b of bookIds.slice(0, 2)) scan((bb) => bb === b);
  const n = out.length;
  const fnl = Object.entries(fnhl).filter(([k]) => { const [b, c] = k.split('.'); return places.length ? places.some(([pb, pc]) => pb === b && pc === +c) : bookIds.length ? bookIds.includes(b) : true; }).slice(0, 15);
  for (const [k, w] of fnl) { const [b, c, v, m] = k.split('.'); out.push(`Highlighted footnote ${getBook(b)?.name} ${c}:${v} note ${m} (${colorsOf(w)}).`); }
  const lsl = Object.entries(lswhl).map(([k, w]) => [k, Object.keys(w).length, colorsOf(w)]).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const lm = await lsMap();
  for (const [k, cnt, col] of lsl) { const i = k.lastIndexOf('.'); const slug = k.slice(0, i), msg = k.slice(i + 1); const b = lm?.books.find((x) => x.slug === slug); out.push(`Life-study highlights: ${b ? lsShort(b.title) : slug} message ${msg}: ${cnt} highlighted words (${col}).`); }
  const total = Object.keys(hl).length + Object.keys(vhl).length;
  out.unshift(`Highlight totals: ${total} Bible verses with highlights, ${Object.keys(fnhl).length} highlighted footnotes, ${Object.keys(lswhl).length} Life-study messages with highlights.${n === 0 && places.length ? ' None found in the chapter(s) asked about.' : ''}`);
  return out.slice(0, 45);
}

// "Show what I highlighted in John, grouped by theme": the person's highlighted verses (Bible reader only) as citable sources
export const wantsHlReview = (q) => /\b(highlight(?:s|ed)?)\b/i.test(q) && /\b(group|theme|themes|themed|review|organi[sz]e|sort|categori[sz]e|summar|show|list|what)\b/i.test(q);
export function highlightSources(bookIds, rows) {
  const hl = getStore('hl'), vhl = getStore('vhl');
  const keys = new Map(); // "Jhn.3.16" -> colours
  const add = (k, c) => { const arr = keys.get(k) || []; if (!arr.includes(c)) arr.push(c); keys.set(k, arr); };
  for (const [k, c] of Object.entries(hl)) add(k, c + ' (whole verse)');
  for (const [k, e] of Object.entries(vhl)) add(k, [...new Set(Object.values(e.w || {}))].join('/') + ' (words)');
  const out = [];
  for (const [k, cols] of keys) {
    const [b, c, v] = k.split('.');
    if (bookIds.length && !bookIds.includes(b)) continue;
    const row = rows.find((x) => x.bid === b && x.c === +c && x.v === +v);
    if (!row || !getBook(b)) continue;
    out.push({ id: `V:${b}.${+c}.${+v}`, kind: 'V', book: b, ch: +c, v: +v, label: `${getBook(b).name} ${+c}:${+v}`, text: `${row.p}\n(highlighted ${cols.join(', ')})` });
  }
  const order = getBooks().map((b) => b.id);
  out.sort((a, b) => order.indexOf(a.book) - order.indexOf(b.book) || a.ch - b.ch || a.v - b.v);
  return out;
}
