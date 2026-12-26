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
export function getThemes() {
  const b = baseThemes();
  if (!b) return null;
  const ed = edits();
  return b.map((t, i) => (ed[i] && !ed[i].x ? ed[i] : t));
}
export const themeEdited = (i) => !!edits()[i] && !edits()[i].x;
// 'newer' = this edited copy was made from an older version of the text, so a rewrite is waiting
// 'kept'  = the user switched to the new text; their earlier edit is still saved
// A theme carries its own v (the data version in which its text last changed), so a theme whose text did not change never asks.
const themeVer = (i) => baseThemes()?.[i]?.v || baseVersion();
export const themeEditState = (i) => { const e = edits()[i]; return !e ? '' : e.x ? 'kept' : (e.bv || 1) < themeVer(i) ? 'newer' : ''; };
export function saveThemeEdit(i, t) { getStore('themeedits')[i] = { ...t, bv: baseVersion() }; saveStore('themeedits'); changed(); }
export function resetTheme(i) { delete getStore('themeedits')[i]; saveStore('themeedits'); changed(); }
export function useNewVersion(i) { const e = edits()[i]; if (e) { e.x = 1; saveStore('themeedits'); changed(); } }
export function useMyEdit(i) { const e = edits()[i]; if (e) { delete e.x; e.bv = baseVersion(); saveStore('themeedits'); changed(); } }
export const originalTheme = (i) => baseThemes()?.[i];
// Is a newer copy of the themes published? (st.ver holds only a number; the text stays encrypted.)
let verP = null;
export function themesUpdateAvailable() {
  if (!getThemes()) return Promise.resolve(false);
  verP = verP || fetch(import.meta.env.BASE_URL + 'st.ver', { cache: 'no-store' }).then((r) => (r.ok ? r.text() : '1')).then((t) => parseInt(t, 10) || 1).catch(() => 1);
  return verP.then((v) => v > baseVersion());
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
  verP = null;
  changed();
}
export function lockThemes() { localStorage.removeItem(KEY); changed(); } // your edits stay saved, ready if you unlock again

// Small sheet opened by a long-press on the Version line in Settings.
export function openThemeSheet(toast, update) {
  document.querySelector('.th-modal')?.remove();
  const on = !!getThemes() && !update;
  const m = document.createElement('div');
  m.className = 'th-modal';
  m.innerHTML = `<div class="th-card"><div class="th-mt">Study themes</div>${on
    ? '<p>Your study themes are on for this phone. They are in the Topics tab.</p><div class="th-mrow"><button class="pill ghost" data-x="rm">Remove from this phone</button><button class="pill solid" data-x="ok">Done</button></div>'
    : `<p>${update ? 'Type the passphrase once to load the clearer rewrite. Themes you edited keep your copy, and you choose whether to switch.' : 'Type the passphrase to turn them on.'}</p><input type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="passphrase"><div class="th-err"></div><div class="th-mrow"><button class="pill ghost" data-x="no">Cancel</button><button class="pill solid" data-x="go">${update ? 'Load' : 'Unlock'}</button></div>`}</div>`;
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
