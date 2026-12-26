// Private study themes. The content is NOT in this app's code or data files: public/st.bin is an
// encrypted file (AES-GCM, key from a passphrase). A phone that has never been unlocked shows nothing
// and never asks. Unlock = long-press the Version line in Settings and type the passphrase once; the
// decrypted themes are then kept only in this phone's localStorage (not in backups, not synced).
import { getStore, saveStore } from './user.js';
const KEY = 'p.themes';
const ITER = 300000;

function baseThemes() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.themes ? d.themes : null; } catch { return null; }
}
// the original themes with the user's own edits laid over them (edits are in backups; the originals are not)
export function getThemes() {
  const b = baseThemes();
  if (!b) return null;
  const ed = getStore('themeedits') || {};
  return b.map((t, i) => (ed[i] ? ed[i] : t));
}
export const themeEdited = (i) => !!(getStore('themeedits') || {})[i];
export function saveThemeEdit(i, t) { getStore('themeedits')[i] = t; saveStore('themeedits'); changed(); }
export function resetTheme(i) { delete getStore('themeedits')[i]; saveStore('themeedits'); changed(); }
export const originalTheme = (i) => baseThemes()?.[i];

// Plain-text form for editing. One line = one block.
//   # Title      ## Section heading      - note      > highlighted quote      @ small label
//   Ref :: text  (a verse with your note)      [diagram 1] / [table 1] keep a picture or table where it is
export function themeToText(t) {
  const out = ['# ' + t.title];
  let d = 0, tb = 0;
  for (const s of t.s) {
    if (s.h) out.push('', '## ' + s.h);
    for (const b of s.b) {
      if (b.k === 'v') out.push(`${b.r} :: ${b.t}`);
      else if (b.k === 'n') out.push('- ' + b.t);
      else if (b.k === 'q') out.push('> ' + b.t);
      else if (b.k === 's') out.push('@ ' + b.t);
      else if (b.k === 'd') out.push(`[diagram ${++d}]`);
      else if (b.k === 't') out.push(`[table ${++tb}]`);
    }
  }
  return out.join('\n');
}
export function textToTheme(text, orig) {
  const ds = [], ts = [];
  for (const s of orig.s) for (const b of s.b) (b.k === 'd' ? ds : b.k === 't' ? ts : []).push(b);
  const t = { n: orig.n, title: orig.title, s: [] };
  let cur = null;
  const sec = (h) => (cur = { ...(h ? { h } : {}), b: [] }, t.s.push(cur), cur);
  for (let raw of text.split('\n')) {
    const l = raw.trim();
    if (!l) continue;
    let m;
    if (l.startsWith('## ')) { sec(l.slice(3).trim()); continue; }
    if (l.startsWith('# ')) { t.title = l.slice(2).trim() || orig.title; continue; }
    const add = (b) => (cur || sec(null)).b.push(b);
    if ((m = /^\[(diagram|table) (\d+)\]$/.exec(l))) { const b = (m[1] === 'diagram' ? ds : ts)[m[2] - 1]; if (b) add(b); }
    else if (l.startsWith('- ')) add({ k: 'n', t: l.slice(2).trim() });
    else if (l.startsWith('> ')) add({ k: 'q', t: l.slice(2).trim() });
    else if (l.startsWith('@ ')) add({ k: 's', t: l.slice(2).trim() });
    else if ((m = /^(.+?)\s*::\s*(.*)$/.exec(l))) add({ k: 'v', r: m[1].trim(), t: m[2].trim() });
    else add({ k: 'n', t: l });
  }
  if (!t.s.length) sec(null);
  return t;
}
const changed = () => window.dispatchEvent(new Event('themes-changed'));

export async function unlockThemes(pass) {
  const r = await fetch(import.meta.env.BASE_URL + 'st.bin', { cache: 'no-store' });
  if (!r.ok) throw new Error('Could not download the themes');
  const buf = new Uint8Array(await r.arrayBuffer());
  const salt = buf.slice(3, 19), iv = buf.slice(19, 31), ct = buf.slice(31);
  const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass.trim().toLowerCase()), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  let plain;
  try { plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct); } catch { throw new Error('Wrong passphrase'); }
  const text = new TextDecoder().decode(plain);
  JSON.parse(text);
  localStorage.setItem(KEY, text);
  changed();
}
export function lockThemes() { localStorage.removeItem(KEY); changed(); } // your edits stay saved, ready if you unlock again

// Small sheet opened by a long-press on the Version line in Settings.
export function openThemeSheet(toast) {
  document.querySelector('.th-modal')?.remove();
  const on = !!getThemes();
  const m = document.createElement('div');
  m.className = 'th-modal';
  m.innerHTML = `<div class="th-card"><div class="th-mt">Study themes</div>${on
    ? '<p>Your study themes are on for this phone. They are in the Topics tab.</p><div class="th-mrow"><button class="pill ghost" data-x="rm">Remove from this phone</button><button class="pill solid" data-x="ok">Done</button></div>'
    : '<p>Type the passphrase to turn them on.</p><input type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="passphrase"><div class="th-err"></div><div class="th-mrow"><button class="pill ghost" data-x="no">Cancel</button><button class="pill solid" data-x="go">Unlock</button></div>'}</div>`;
  const close = () => m.remove();
  m.addEventListener('click', (e) => { if (e.target === m) close(); });
  const q = (x) => m.querySelector(`[data-x="${x}"]`);
  q('ok') && (q('ok').onclick = close);
  q('no') && (q('no').onclick = close);
  q('rm') && (q('rm').onclick = () => { lockThemes(); close(); toast('Study themes removed'); });
  if (q('go')) {
    const inp = m.querySelector('input'), err = m.querySelector('.th-err');
    const go = async () => {
      if (!inp.value.trim()) { inp.focus(); return; }
      q('go').disabled = true; q('go').textContent = 'Unlocking…'; err.textContent = '';
      try { await unlockThemes(inp.value); close(); toast('Study themes are on'); }
      catch (e) { err.textContent = e.message; q('go').disabled = false; q('go').textContent = 'Unlock'; }
    };
    q('go').onclick = go;
    inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
    setTimeout(() => inp.focus(), 50);
  }
  document.body.append(m);
}
