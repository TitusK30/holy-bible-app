// Private study themes. The content is NOT in this app's code or data files: public/st.bin is an
// encrypted file (AES-GCM, key from a passphrase). A phone that has never been unlocked shows nothing
// and never asks. Unlock = long-press the Version line in Settings and type the passphrase once; the
// decrypted themes are then kept only in this phone's localStorage (not in backups, not synced).
const KEY = 'p.themes';
const ITER = 300000;

export function getThemes() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.themes ? d.themes : null; } catch { return null; }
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
export function lockThemes() { localStorage.removeItem(KEY); changed(); }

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
