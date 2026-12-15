// Songs page: the English Hymnal and the Blue Songbook (data from Songbase, used with permission).
// Browse by book and number, search titles / lyrics / numbers, a calm lyric reader with a one-tap
// Chords button that puts the chords over EVERY stanza (not only the first), and saved songs.
import { dataFetch } from './offline.js';
import { getStore, saveStore } from './user.js';

const UI_KEY = 'songsUi'; // { chords, fs } -- also in the backup (EXTRA in user.js)
const ui = { chords: true, fs: 19, ...(() => { try { return JSON.parse(localStorage.getItem(UI_KEY)) || {}; } catch { return {}; } })() };
const saveUi = () => { try { localStorage.setItem(UI_KEY, JSON.stringify(ui)); } catch {} };

let dataP = null;
const loadSongs = () => (dataP ||= dataFetch('songs.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then((d) => {
    const songs = d.s.map(([id, title, lyrics, hn, bn]) => ({ id, title, lyrics, hn, bn }));
    return { songs, byId: new Map(songs.map((s) => [s.id, s])) };
  }).catch((e) => { dataP = null; throw e; }));

// ---------- text helpers ----------
const CH = /\[([^\]]*)\]/g;
const plain = (t) => t.replace(CH, '');
const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘']/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const idx = new WeakMap();
const nrm = (s) => { let x = idx.get(s); if (!x) { x = { t: norm(s.title), l: norm(plain(s.lyrics)) }; idx.set(s, x); } return x; };

// ---------- lyric parsing + chord spreading ----------
// "### Original tune" starts a section; "# Capo 1" is a note; a bare number is a stanza label;
// lines indented two spaces are chorus lines; blank lines separate stanzas.
export function parseSong(text) {
  const secs = [{ head: '', notes: [], st: [] }];
  let cur = null, label = '';
  const sec = () => secs[secs.length - 1];
  const flush = () => { if (cur && cur.lines.length) sec().st.push(cur); cur = null; label = ''; };
  for (const raw of text.split('\n')) {
    const t = raw.trim();
    if (raw.startsWith('###')) { flush(); const s = secs[secs.length - 1]; if (s.head || s.st.length || s.notes.length) secs.push({ head: '', notes: [], st: [] }); sec().head = t.replace(/^#+\s*/, ''); continue; }
    if (raw.startsWith('#')) { flush(); sec().notes.push(t.replace(/^#+\s*/, '')); continue; }
    if (!t) { flush(); continue; }
    if (/^\d+$/.test(t) && !cur) { label = t; continue; }
    if (!cur) cur = { label, chorus: false, lines: [] };
    if (/^ {2,}|^\t/.test(raw)) cur.chorus = true;
    cur.lines.push(t);
  }
  flush();
  return secs.filter((s) => s.head || s.notes.length || s.st.length);
}

// where the chords sit in a line: [{ wi: word index, o: letters into that word, c: chord }]
function chordMap(line) {
  const p = plain(line);
  const words = [...p.matchAll(/\S+/g)].map((m) => ({ a: m.index, len: m[0].length }));
  const out = [];
  let removed = 0;
  for (const m of line.matchAll(CH)) {
    const pos = m.index - removed; removed += m[0].length;
    if (!m[1]) continue;
    let wi = words.findIndex((w) => pos < w.a + w.len);
    if (wi < 0) wi = words.length; // after the last word
    const w = words[wi];
    const o = w && pos > w.a ? pos - w.a : 0;
    out.push({ wi, o, len: w ? w.len : 0, c: m[1] });
  }
  return { n: words.length, map: out };
}
// put a reference line's chords onto another line of words
function spread(ref, target) {
  const p = plain(target);
  const words = [...p.matchAll(/\S+/g)].map((m) => ({ a: m.index, len: m[0].length }));
  if (!words.length || !ref.map.length) return p;
  const ins = [];
  for (const ch of ref.map) {
    let wi = ch.wi >= ref.n ? words.length : Math.min(words.length - 1, Math.round((ch.wi * words.length) / Math.max(1, ref.n)));
    let pos;
    if (wi >= words.length) pos = p.length;
    else { const w = words[wi]; pos = w.a + (ch.o ? Math.min(w.len - 1, Math.round((ch.o * w.len) / Math.max(1, ch.len))) : 0); }
    ins.push([pos, ch.c]);
  }
  ins.sort((a, b) => a[0] - b[0]);
  let out = '', last = 0;
  for (const [pos, c] of ins) { out += p.slice(last, pos) + `[${c}]`; last = pos; }
  return out + p.slice(last);
}
// every stanza of a section gets chords: ones written in the song stay as they are,
// the others borrow the chord pattern of the first chorded stanza of the same kind
export function withChords(secs) {
  for (const sc of secs) {
    const has = (st) => st.lines.some((l) => l.includes('['));
    const chorded = sc.st.filter(has);
    for (const st of sc.st) {
      st.out = st.lines;
      if (has(st) || !chorded.length) continue;
      const ref = chorded.find((r) => r.chorus === st.chorus) || chorded[0];
      const rm = ref.lines.map(chordMap);
      st.out = st.lines.map((l, i) => spread(rm[i % rm.length], l));
      st.inferred = true;
    }
  }
  return secs;
}

// one line as chord-over-lyric segments; words never break in the middle
function lineHtml(line, chords, esc) {
  if (!chords) return esc(plain(line));
  const pieces = []; // [chord, text]
  let last = 0, pend = '';
  for (const m of line.matchAll(CH)) {
    const before = line.slice(last, m.index);
    if (before || pend) pieces.push([pend, before]); else if (!pieces.length) { /* line starts with chord */ }
    pend = m[1]; last = m.index + m[0].length;
  }
  pieces.push([pend, line.slice(last)]);
  let html = '', word = '', pc = '';
  const seg = (c, t) => `<span class="sg"><i class="c">${esc(c)}</i><span class="t">${esc(t)}</span></span>`;
  const close = () => { if (word) html += `<span class="w">${word}</span>`; word = ''; };
  for (const [c, t] of pieces) {
    let carry = c || pc; pc = '';
    for (const part of t.split(/(\s+)/)) {
      if (part === '') continue;
      if (/^\s+$/.test(part)) { if (carry) { word += seg(carry, ''); carry = ''; } close(); html += ' '; continue; }
      word += seg(carry, part); carry = '';
    }
    if (carry) { word += seg(carry, ''); }
  }
  close();
  return html;
}

// ---------- the page ----------
const state = { book: 'hymnal', q: '', open: null, scroll: 0 };
export const resetSongs = () => { state.q = ''; state.open = null; state.scroll = 0; };
const favs = () => getStore('songfav');
const isFav = (id) => !!favs()[id];
const toggleFav = (id) => { const f = favs(); if (f[id]) delete f[id]; else f[id] = new Date().toISOString(); saveStore('songfav'); return !!f[id]; };
const HEART = '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/></svg>';

export async function renderSongs(ctx) {
  const { list, h, esc, setTitle } = ctx;
  list.replaceChildren();
  list.classList.add('songs-body');
  let data;
  try { data = await loadSongs(); } catch {
    list.append(h('div', 'empty', '<p>Songs aren’t saved on this device yet.</p><p class="sub">Open the app once while online and they’ll be kept for offline use.</p>'));
    return;
  }
  if (!list.isConnected || !list.classList.contains('songs-body')) return;
  if (state.open != null) return openSong(ctx, data, state.open);
  setTitle('Songs');

  const head = h('div', 'sg-head');
  const search = h('div', 'search-box sg-search', '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><input type="text" placeholder="Title, lyrics or number" autocomplete="off" autocorrect="off" autocapitalize="off" enterkeyhint="search"><button class="clear-x" aria-label="Clear"><svg viewBox="0 0 24 24"><path d="M8 8l8 8M16 8l-8 8"/></svg></button>');
  const input = search.querySelector('input'), clr = search.querySelector('.clear-x');
  input.value = state.q;
  const nHym = data.songs.filter((s) => s.hn).length, nBlue = data.songs.filter((s) => s.bn).length;
  const seg = h('div', 'seg sg-seg');
  const draw = () => {
    seg.innerHTML = [['hymnal', `Hymnal`], ['blue', `Blue`], ['all', 'All'], ['saved', `${HEART} ${Object.keys(favs()).length || ''}`.trim()]]
      .map(([k, t]) => `<button data-b="${k}" class="${k === state.book ? 'on' : ''}"${k === 'saved' ? ' aria-label="Saved songs"' : ''}>${t}</button>`).join('');
    seg.querySelectorAll('button').forEach((b) => { b.onclick = () => { state.book = b.dataset.b; draw(); results(); }; });
  };
  head.append(search, seg);
  const box = h('div', 'sg-list');
  const foot = h('div', 'sg-foot', 'Songs from <b>Songbase</b> (songbase.life), used with permission.');
  list.append(head, box, foot);
  clr.classList.toggle('on', !!state.q);

  const numOf = (s) => (state.book === 'blue' ? s.bn : s.hn);
  const rowOf = (s, snip) => {
    const b = h('button', 'sg-row');
    const nums = state.book === 'all' || state.book === 'saved'
      ? `${s.hn ? `<span>H${s.hn}</span>` : ''}${s.bn ? `<span>B${s.bn}</span>` : ''}`
      : `<span>${numOf(s)}</span>`;
    b.innerHTML = `<span class="sg-num">${nums}</span><span class="sg-t"><b>${esc(s.title)}</b>${snip ? `<small>${snip}</small>` : ''}</span>${isFav(s.id) ? `<span class="sg-fav">${HEART}</span>` : ''}`;
    b.onclick = () => { state.scroll = list.scrollTop; state.open = s.id; renderSongs(ctx); };
    return b;
  };
  const snippet = (s, terms) => {
    const t = plain(s.lyrics).replace(/\n+/g, ' / ');
    const low = t.toLowerCase();
    let at = -1;
    for (const w of terms) { at = low.indexOf(w); if (at >= 0) break; }
    if (at < 0) return '';
    const a = Math.max(0, at - 28), z = Math.min(t.length, at + 70);
    return `${a ? '…' : ''}${esc(t.slice(a, z))}${z < t.length ? '…' : ''}`;
  };
  function results() {
    const q = state.q.trim();
    clr.classList.toggle('on', !!state.q);
    box.replaceChildren();
    let rows = [], snips = new Map();
    const pool = state.book === 'hymnal' ? data.songs.filter((s) => s.hn)
      : state.book === 'blue' ? data.songs.filter((s) => s.bn)
        : state.book === 'saved' ? data.songs.filter((s) => isFav(s.id)) : data.songs;
    if (!q) {
      rows = state.book === 'hymnal' || state.book === 'blue' ? [...pool].sort((a, b) => numOf(a) - numOf(b))
        : state.book === 'saved' ? [...pool].sort((a, b) => favs()[b.id].localeCompare(favs()[a.id]))
          : [...pool].sort((a, b) => nrm(a).t.localeCompare(nrm(b).t));
    } else if (/^\d+$/.test(q)) {
      const hit = (s) => (state.book === 'all' || state.book === 'saved' ? [s.hn, s.bn] : [numOf(s)]).some((n) => n && String(n).startsWith(q));
      const exact = (s) => (state.book === 'all' || state.book === 'saved' ? [s.hn, s.bn] : [numOf(s)]).some((n) => String(n) === q);
      rows = pool.filter(hit).sort((a, b) => (exact(b) - exact(a)) || ((numOf(a) || a.hn || a.bn) - (numOf(b) || b.hn || b.bn)));
    } else {
      const terms = norm(q).split(' ').filter(Boolean);
      const phrase = ' ' + terms.join(' ');
      const wordHit = (txt, w, last) => (last ? txt.includes(' ' + w) : txt.includes(' ' + w + ' '));
      const sc = [];
      // Tier 1: the typed words as an exact phrase (like Songbase). Tier 2 (only if no phrase matches):
      // every word starts a word somewhere in the title/lyrics (whole words, not substrings).
      for (const s of pool) {
        const x = nrm(s), T = ' ' + x.t, L = ' ' + x.l;
        if (T.includes(phrase)) sc.push([T.startsWith(phrase) ? 0 : 1, s]);
        else if (L.includes(phrase)) { sc.push([2, s]); snips.set(s.id, snippet(s, terms)); }
      }
      if (!sc.length) {
        for (const s of pool) {
          const x = nrm(s), T = ' ' + x.t, L = ' ' + x.t + ' ' + x.l;
          const n = terms.length;
          const inT = terms.every((w, i) => wordHit(T, w, i === n - 1));
          const inL = !inT && terms.every((w, i) => wordHit(L, w, i === n - 1));
          if (!inT && !inL) continue;
          sc.push([inT ? 3 : 4, s]);
          if (inL) snips.set(s.id, snippet(s, terms));
        }
      }
      sc.sort((a, b) => a[0] - b[0] || nrm(a[1]).t.localeCompare(nrm(b[1]).t));
      rows = sc.map((x) => x[1]);
    }
    if (!rows.length) {
      box.append(h('div', 'empty', state.book === 'saved' && !q
        ? `<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/></svg><p>No saved songs yet.</p><p class="sub">Open a song and tap the heart.</p>`
        : '<p>No songs found.</p>'));
      return;
    }
    if (q) box.append(h('div', 'sg-count', `${rows.length} song${rows.length === 1 ? '' : 's'}`));
    const frag = document.createDocumentFragment();
    for (const s of rows) frag.append(rowOf(s, snips.get(s.id)));
    box.append(frag);
  }
  let t = 0;
  input.oninput = () => { state.q = input.value; clearTimeout(t); t = setTimeout(results, 110); clr.classList.toggle('on', !!input.value); };
  clr.onpointerdown = (e) => e.preventDefault();
  clr.onclick = () => { input.value = ''; state.q = ''; results(); input.focus(); };
  draw(); results();
  if (state.scroll) { list.scrollTop = state.scroll; state.scroll = 0; }
}

function openSong(ctx, data, id) {
  const { list, h, esc, setTitle } = ctx;
  const s = data.byId.get(id);
  if (!s) { state.open = null; return renderSongs(ctx); }
  const nums = [s.hn ? `Hymnal ${s.hn}` : '', s.bn ? `Blue Songbook ${s.bn}` : ''].filter(Boolean).join(' · ');
  setTitle(s.hn ? `Hymn ${s.hn}` : s.bn ? `Blue ${s.bn}` : s.title);
  const secs = withChords(parseSong(s.lyrics));
  const hasChords = s.lyrics.includes('[');
  list.replaceChildren();
  const bar = h('div', 'sg-bar', `<button class="icon-btn sg-back" aria-label="Back to songs"><svg viewBox="0 0 24 24"><path d="M19 12H5.5M11 6l-6 6 6 6"/></svg></button>
    <div class="sg-bt"><b>${esc(s.title)}</b><small>${esc(nums)}</small></div>
    <button class="sg-ch${ui.chords && hasChords ? ' on' : ''}" aria-pressed="${ui.chords && hasChords}"${hasChords ? '' : ' disabled'}>Chords</button>
    <button class="sg-sz" data-d="-1" aria-label="Smaller text">A<small>−</small></button>
    <button class="sg-sz" data-d="1" aria-label="Larger text">A<small>+</small></button>
    <button class="sg-hrt${isFav(id) ? ' on' : ''}" aria-label="Save song">${HEART}</button>`);
  const body = h('div', 'sg-song');
  body.style.setProperty('--sgfs', ui.fs + 'px');
  const paint = () => {
    const on = ui.chords && hasChords;
    body.classList.toggle('chords', on);
    body.replaceChildren();
    body.append(h('h2', 'sg-title', esc(s.title)));
    for (const sc of secs) {
      if (sc.head) body.append(h('div', 'sg-sec', esc(sc.head)));
      if (sc.notes.length) body.append(h('div', 'sg-note', sc.notes.map(esc).join(' · ')));
      for (const st of sc.st) {
        const d = h('div', `sg-st${st.chorus ? ' chorus' : ''}`);
        if (st.label) d.append(h('span', 'sg-lab', esc(st.label)));
        for (const l of st.out) d.append(h('div', 'sg-ln', lineHtml(l, on, esc)));
        body.append(d);
      }
    }
    if (!hasChords) body.append(h('div', 'sg-note', 'No chords for this song.'));
  };
  const chBtn = bar.querySelector('.sg-ch');
  chBtn.onclick = () => {
    ui.chords = !(ui.chords && hasChords); saveUi();
    chBtn.classList.toggle('on', ui.chords); chBtn.setAttribute('aria-pressed', String(ui.chords));
    // keep the same spot on screen while the lines get taller or shorter
    const frac = list.scrollTop / Math.max(1, list.scrollHeight - list.clientHeight);
    paint();
    list.scrollTop = frac * Math.max(1, list.scrollHeight - list.clientHeight);
  };
  bar.querySelectorAll('.sg-sz').forEach((b) => {
    b.onclick = () => { ui.fs = Math.max(14, Math.min(34, ui.fs + (+b.dataset.d) * 1.5)); saveUi(); body.style.setProperty('--sgfs', ui.fs + 'px'); };
  });
  const hrt = bar.querySelector('.sg-hrt');
  hrt.onclick = () => { const on = toggleFav(id); hrt.classList.toggle('on', on); ctx.toast?.(on ? 'Song saved' : 'Removed from saved'); };
  bar.querySelector('.sg-back').onclick = () => { state.open = null; renderSongs(ctx); };
  list.append(bar, body);
  paint();
  list.scrollTop = 0;
}
