// Private study themes. The content is NOT in this app's code or data files: public/st.bin is an
// encrypted file (AES-GCM, key from a passphrase). A phone that has never been unlocked shows nothing
// and never asks. Unlock = long-press the Version line in Settings and type the passphrase once; the
// decrypted themes are then kept only in this phone's localStorage (not in backups, not synced).
import { getStore, saveStore } from './user.js';
const KEY = 'p.themes';
const ITER = 300000;

function baseData() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.themes ? d : null; } catch { return null; }
}
const baseThemes = () => baseData()?.themes || null;
export const baseVersion = () => baseData()?.v || 1;
// the original themes with the user's own edits laid over them (edits are in backups; the originals are not)
// An edit marked x = "use the new version for now": the edit stays saved, but the new text is shown.
const edits = () => getStore('themeedits') || {};
// A saved edit only counts while it was made on this same theme (same n) at its current version. When a theme is
// rebuilt, the new text simply replaces any older edited copy: no prompt and no switching back.
const themeVer = (i) => baseThemes()?.[i]?.v || baseVersion();
const liveEdit = (i, t) => { const e = edits()[i]; return e && !e.x && e.n === t.n && (e.bv || 1) >= (t.v || baseVersion()) ? e : null; };
export function getThemes() {
  const b = baseThemes();
  if (!b) return null;
  return b.map((t, i) => liveEdit(i, t) || t);
}
// Which blocks of a theme go with which step of the Timeline's End times page: kept inside the encrypted file with the text itself.
export function themeWalk() {
  const d = baseData(); if (!d) return null;
  const ws = d.walks || (d.walk ? [d.walk] : []), all = getThemes(), out = [];
  for (const w of ws) {
    const i = d.themes.findIndex((t) => t.n === w.n); if (i < 0) continue;
    const base = d.themes[i], ed = all[i], same = ed.s?.length === base.s.length && ed.s.every((x, k) => x.b.length === base.s[k].b.length);
    out.push({ i, n: base.n, title: ed.title || base.title, s: (same ? ed : base).s, steps: w.steps });
  }
  return out.length ? out : null;
}
// A short written summary kept inside the same encrypted file (for example the oneness page of the Churches tab).
export const themeSummary = (id) => baseData()?.summaries?.[id] || null;
export const themeEdited = (i) => { const b = baseThemes(); return !!(b && b[i] && liveEdit(i, b[i])); };
export const themeEditState = () => '';
export function saveThemeEdit(i, t) { getStore('themeedits')[i] = { ...t, bv: baseVersion() }; saveStore('themeedits'); changed(); }
export function resetTheme(i) { delete getStore('themeedits')[i]; saveStore('themeedits'); changed(); }
export const useNewVersion = () => {};
export const useMyEdit = () => {};
export const originalTheme = (i) => baseThemes()?.[i];
// Is a newer copy of the themes published? (st.ver holds only a number; the text stays encrypted.)
let verP = null;
export const savedPass = () => localStorage.getItem('p.themespw');
export function themesUpdateAvailable() {
  if (!getThemes()) return Promise.resolve(false);
  verP = verP || fetch(import.meta.env.BASE_URL + 'st.ver', { cache: 'no-store' }).then((r) => (r.ok ? r.text() : '1')).then((t) => parseInt(t, 10) || 1).catch(() => 1);
  return verP.then((v) => v > baseVersion());
}
// One-time cleanup (2026-12-27): drop every saved edited copy of the study themes so the rebuilt themes are the only ones.
if (localStorage.getItem('p.themesMig') !== '1') {
  const e = getStore('themeedits');
  if (e) { Object.keys(e).forEach((k) => delete e[k]); saveStore('themeedits'); }
  localStorage.setItem('p.themesMig', '1');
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
  localStorage.setItem('p.themespw', pass.trim().toLowerCase());
  verP = null;
  changed();
}
export function lockThemes() { localStorage.removeItem(KEY); localStorage.removeItem('p.themespw'); changed(); } // your edits stay saved, ready if you unlock again

// Small sheet opened by a long-press on the Version line in Settings.
export function openThemeSheet(toast, update) {
  document.querySelector('.th-modal')?.remove();
  const on = !!getThemes() && !update;
  const m = document.createElement('div');
  m.className = 'th-modal';
  m.innerHTML = `<div class="th-card"><div class="th-mt">Study themes</div>${on
    ? '<p>Your study themes are on for this phone. They are in the Topics tab.</p><div class="th-mrow"><button class="pill ghost" data-x="rm">Remove from this phone</button><button class="pill solid" data-x="ok">Done</button></div>'
    : `<p>${update ? 'Type the passphrase once to load your rebuilt themes. After that they update by themselves.' : 'Type the passphrase to turn them on.'}</p><input type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="passphrase"><div class="th-err"></div><div class="th-mrow"><button class="pill ghost" data-x="no">Cancel</button><button class="pill solid" data-x="go">${update ? 'Load' : 'Unlock'}</button></div>`}</div>`;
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
      q('go').disabled = true; q('go').textContent = update ? 'Loading…' : 'Unlocking…'; err.textContent = '';
      try { await unlockThemes(inp.value); close(); toast(update ? 'Study themes updated' : 'Study themes are on'); }
      catch (e) { err.textContent = e.message; q('go').disabled = false; q('go').textContent = update ? 'Load' : 'Unlock'; }
    };
    q('go').onclick = go;
    inp.onkeydown = (e) => { if (e.key === 'Enter') go(); };
    setTimeout(() => inp.focus(), 50);
  }
  document.body.append(m);
}
