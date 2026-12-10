// Memory verses: a small collection with a simple spaced-review schedule (Leitner boxes).
import { getBooks, getBook } from './data.js';
import { getStore, saveStore } from './user.js';
import { ymd, addDays } from './plans.js';

// days until the next review after reaching each box
export const INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120];
const all = () => getStore('memory');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const same = (a, b) => a.book === b.book && a.ch === b.ch && a.v === b.v && (a.v2 || a.v) === (b.v2 || b.v);

export const memList = () => Object.values(all()).sort((a, b) => b.added.localeCompare(a.added));
export const getMem = (id) => all()[id] || null;
export const findMem = (r) => memList().find((m) => same(m, r)) || null;
export function addMem(r) {
  const have = findMem(r);
  if (have) return { m: have, added: false };
  const m = { id: uid(), book: r.book, ch: r.ch, v: r.v, v2: r.v2 && r.v2 > r.v ? r.v2 : undefined, added: new Date().toISOString(), box: 0, due: ymd(), reviews: 0 };
  all()[m.id] = m; saveStore('memory');
  return { m, added: true };
}
export function removeMem(id) { delete all()[id]; saveStore('memory'); }
export function setMemorized(id, on) {
  const m = all()[id]; if (!m) return;
  if (on) { m.memorized = new Date().toISOString(); m.box = Math.max(m.box, 5); m.due = addDays(ymd(), INTERVALS[m.box]); }
  else { delete m.memorized; m.box = Math.min(m.box, 2); m.due = ymd(); }
  saveStore('memory');
}
// grade: 'again' | 'hard' | 'good' | 'easy'
export function reviewMem(id, grade) {
  const m = all()[id]; if (!m) return null;
  const top = INTERVALS.length - 1;
  if (grade === 'again') m.box = Math.min(m.box, 1);
  else if (grade === 'good') m.box = Math.min(top, m.box + 1);
  else if (grade === 'easy') m.box = Math.min(top, m.box + 2);
  const days = grade === 'again' ? 1 : grade === 'hard' ? Math.max(1, Math.round(INTERVALS[m.box] / 2)) : INTERVALS[m.box];
  m.due = addDays(ymd(), Math.max(1, days));
  m.reviews = (m.reviews || 0) + 1;
  m.last = new Date().toISOString();
  if (m.box >= 5 && !m.memorized) m.memorized = new Date().toISOString();
  saveStore('memory');
  return m;
}
export const isDue = (m, today = ymd()) => m.due <= today;
export const memLabel = (m) => `${getBook(m.book)?.name || m.book} ${m.ch}:${m.v}${m.v2 ? '–' + m.v2 : ''}`;
export const strength = (m) => Math.min(1, m.box / 5);

// ---------- "John 3:16", "1 cor 13:4-7", "ps 23" ----------
const ALIAS = {
  jn: 'Jhn', jhn: 'Jhn', joh: 'Jhn', ps: 'Psa', psa: 'Psa', pss: 'Psa', psalm: 'Psa', psalms: 'Psa', sng: 'Sng', sos: 'Sng', song: 'Sng', songofsongs: 'Sng', songofsolomon: 'Sng', canticles: 'Sng',
  phil: 'Php', php: 'Php', phm: 'Phm', philem: 'Phm', philemon: 'Phm', mt: 'Mat', mk: 'Mrk', mrk: 'Mrk', mar: 'Mrk', lk: 'Luk', jas: 'Jas', jm: 'Jas',
  ezk: 'Ezk', eze: 'Ezk', ezek: 'Ezk', jdg: 'Jdg', judg: 'Jdg', jud: 'Jud', jude: 'Jud', jol: 'Jol', joel: 'Jol', nam: 'Nam', nah: 'Nam',
  '1jn': '1Jn', '2jn': '2Jn', '3jn': '3Jn', '1john': '1Jn', '2john': '2Jn', '3john': '3Jn', rev: 'Rev', revelation: 'Rev', revelations: 'Rev',
};
const norm = (s) => s.toLowerCase().replace(/first\s+|i\s+(?=[a-z])/g, '1').replace(/second\s+|ii\s+(?=[a-z])/g, '2').replace(/third\s+|iii\s+(?=[a-z])/g, '3').replace(/[^a-z0-9]/g, '');
export function parseReference(text) {
  const m = /^\s*((?:[1-3]|i{1,3}|first|second|third)?\s*[a-z][a-z.\s]*?)\s*(\d+)(?:\s*[:.]\s*(\d+)(?:\s*[-–]\s*(\d+))?)?\s*$/i.exec(text || '');
  if (!m) return null;
  const key = norm(m[1]);
  let id = ALIAS[key];
  if (!id) {
    const bs = getBooks();
    const hit = bs.find((b) => norm(b.name) === key) || bs.find((b) => b.id.toLowerCase() === key)
      || bs.find((b) => norm(b.name).startsWith(key) && key.length >= 2);
    id = hit?.id;
  }
  const b = id && getBook(id);
  if (!b) return null;
  const ch = +m[2];
  if (ch < 1 || ch > b.chapters) return null;
  const v = m[3] ? +m[3] : 1;
  const v2 = m[4] ? +m[4] : null;
  return { book: id, ch, v, v2: v2 && v2 > v ? Math.min(v2, v + 30) : undefined };
}
