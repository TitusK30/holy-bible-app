// Read-aloud voices. What iOS allows a web app (WebKit, PlatformSpeechSynthesizerCocoa.mm):
// - getVoices() only lists Apple's built-in voices; voices the person downloaded are usually left out.
// - An utterance without a voice asks iOS for the default voice of utterance.lang. Since iOS 26 that can answer
//   Samantha for en-US, ignoring the voice chosen in Settings. When iOS knows no voice for the language, WebKit
//   hands over the utterance with no voice at all, and iOS then uses the person's own voice. PHONE_LANG does that.
export const PHONE_LANG = 'zxx'; // BCP 47 "no linguistic content"
export const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1);

const NOVELTY = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Fred|Good News|Jester|Junior|Kathy|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Ralph|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i;
const lang = (v) => (v.lang || '').replace('_', '-');
// 3 premium, 2 enhanced, 1 standard, 0 needs a connection, -1 character voice
export function voiceQuality(v) {
  if (NOVELTY.test(v.name)) return -1;
  const t = v.name + ' ' + (v.voiceURI || '');
  return /premium|siri/i.test(t) ? 3 : /enhanced/i.test(t) ? 2 : v.localService === false ? 0 : 1;
}
export function voiceLabel(v) {
  const q = voiceQuality(v), tag = q === 3 ? 'Premium' : q === 2 ? 'Enhanced' : '';
  return `${v.name}${tag && !/premium|enhanced|siri/i.test(v.name) ? ` (${tag})` : ''}`;
}
// Every English voice the device reports, best first. Only true repeats (same name, region and quality) are merged.
export function englishVoices(all, home = 'en-US') {
  const seen = new Map();
  for (const v of all || []) {
    if (!/^en\b/i.test(lang(v))) continue;
    const k = [voiceLabel(v), lang(v), voiceQuality(v)].join('|').toLowerCase();
    if (!seen.has(k)) seen.set(k, v);
  }
  const pref = [home, 'en-US', 'en-GB', 'en-AU'];
  const rank = (v) => { const i = pref.indexOf(lang(v)); return i < 0 ? pref.length : i; };
  return [...seen.values()].sort((a, b) => voiceQuality(b) - voiceQuality(a) || rank(a) - rank(b) || a.name.localeCompare(b.name));
}
// The voice Auto names itself: the device default when it is a good one, else the best good one.
// null = none is listed, so leave the choice to the device. (iOS flags every voice as default, which says nothing.)
export function autoVoice(list) {
  const good = list.filter((v) => voiceQuality(v) > 1);
  const def = list.filter((v) => v.default);
  return (def.length === 1 && good.includes(def[0]) ? def[0] : good[0]) || null;
}
export function voiceGroups(list) {
  return [
    ['Premium and Enhanced', list.filter((v) => voiceQuality(v) > 1)],
    ['Standard', list.filter((v) => voiceQuality(v) === 0 || voiceQuality(v) === 1)],
    ['Character voices', list.filter((v) => voiceQuality(v) < 0)],
  ].filter((g) => g[1].length);
}
