// On-device user data: highlights, notes, reading tracker. Stored in localStorage.
const KEYS = { hl: 'u.highlights', notes: 'u.notes', read: 'u.read', lsread: 'u.lsread' };
const load = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } };
const store = { hl: load(KEYS.hl), notes: load(KEYS.notes), read: load(KEYS.read), lsread: load(KEYS.lsread) };
const save = (k) => localStorage.setItem(KEYS[k], JSON.stringify(store[k]));

export const COLORS = ['yellow', 'green', 'blue', 'pink', 'violet'];
export const vkey = (book, ch, v) => `${book}.${ch}.${v}`;

// Highlights
export const getHL = (book, ch, v) => store.hl[vkey(book, ch, v)] || null;
export function setHL(book, ch, v, color) {
  const k = vkey(book, ch, v);
  if (!color || store.hl[k] === color) delete store.hl[k];
  else store.hl[k] = color;
  save('hl');
  return store.hl[k] || null;
}

// Notes: { "Jhn.1.1": [{ id, text, at, edited? }] }
export const getNotes = (book, ch, v) => store.notes[vkey(book, ch, v)] || [];
export function addNote(book, ch, v, text) {
  const k = vkey(book, ch, v);
  (store.notes[k] ||= []).push({ id: Date.now().toString(36), text, at: new Date().toISOString() });
  save('notes');
}
export function editNote(book, ch, v, id, text) {
  const n = getNotes(book, ch, v).find((x) => x.id === id);
  if (n) { n.text = text; n.edited = new Date().toISOString(); save('notes'); }
}
export function deleteNote(book, ch, v, id) {
  const k = vkey(book, ch, v);
  store.notes[k] = getNotes(book, ch, v).filter((x) => x.id !== id);
  if (!store.notes[k].length) delete store.notes[k];
  save('notes');
}
export function allNotes() {
  const out = [];
  for (const [k, list] of Object.entries(store.notes)) {
    const [book, ch, v] = k.split('.');
    for (const n of list) out.push({ book, ch: +ch, v: +v, ...n });
  }
  return out.sort((a, b) => (b.edited || b.at).localeCompare(a.edited || a.at));
}

// Reading tracker: { "Jhn.3": isoDate }
export const readDate = (book, ch) => store.read[`${book}.${ch}`] || null;
export function toggleRead(book, ch, on) {
  const k = `${book}.${ch}`;
  const next = on ?? !store.read[k];
  if (next) store.read[k] = new Date().toISOString();
  else delete store.read[k];
  save('read');
  return next;
}
export function recentReads(n = 6) {
  return Object.entries(store.read).sort((a, b) => b[1].localeCompare(a[1])).slice(0, n)
    .map(([k, at]) => { const [book, ch] = k.split('.'); return { book, ch: +ch, at }; });
}
export const readCount = (book) => Object.keys(store.read).filter((k) => k.startsWith(book + '.')).length;

// Life-study tracker: { "john.3": isoDate }
export const lsReadDate = (slug, n) => store.lsread[`${slug}.${n}`] || null;
export function toggleLsRead(slug, n, on) {
  const k = `${slug}.${n}`;
  const next = on ?? !store.lsread[k];
  if (next) store.lsread[k] = new Date().toISOString();
  else delete store.lsread[k];
  save('lsread');
  return next;
}
export const lsReadCount = (slug) => Object.keys(store.lsread).filter((k) => k.startsWith(slug + '.')).length;
export const lsReadTotal = () => Object.keys(store.lsread).length;

// Backup
export function exportAll() {
  return JSON.stringify({ app: 'holy-bible', version: 1, exported: new Date().toISOString(), ...store }, null, 1);
}
export function importAll(json) {
  const d = JSON.parse(json);
  if (d.app !== 'holy-bible') throw new Error('This is not a backup from this app.');
  for (const k of ['hl', 'notes', 'read', 'lsread']) { store[k] = d[k] || {}; save(k); }
}

export const fmtDate = (iso, long) => new Date(iso).toLocaleDateString(undefined, long
  ? { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }
  : { month: 'short', day: 'numeric', year: 'numeric' });

// ask the browser to keep this data
navigator.storage?.persist?.().catch(() => {});
