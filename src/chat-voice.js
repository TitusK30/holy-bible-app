// Voice conversation for Chat (trial): speak the question, hear the answer, then it listens again.
// Uses the browser's SpeechRecognition (iOS Safari/PWA: webkitSpeechRecognition) and the app's own read-aloud voice.
// Nothing here reads or writes notes or prayers; it only moves text between the mic, the Chat box and the speaker.
import { splitFollow } from './chat-fu.js';

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const voiceSupported = () => !!SR && !!window.speechSynthesis;

// answer text -> plain sentences that sound right when spoken
export function spokenText(m) {
  let t = splitFollow(m.text || '').body
    .replace(/\s*\[(?:[A-Z]:[^\]]+)\]/g, '')
    .replace(/\(Type your answer[^)]*\)/gi, '')
    .replace(/^\s*\|.*\|\s*$/gm, '')
    .replace(/[*_#`>]+/g, '')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/\n{2,}/g, '. ')
    .replace(/\s+/g, ' ').trim();
  if (m.quiz?.choices?.length && !m.quiz.done) t += ' ' + m.quiz.choices.map((c, i) => `${'ABCD'[i]}. ${c}.`).join(' ') + ' Say the letter, or say stop quiz.';
  else if (m.quiz && !m.quiz.done) t += ' Say your answer, or say hint, skip, or stop quiz.';
  return t;
}
// short chunks: iOS drops long utterances
export function chunks(t) {
  const s = t.match(/[^.!?]+[.!?]*\s*/g) || [t], out = [];
  let cur = '';
  for (const x of s) { if ((cur + x).length > 220 && cur) { out.push(cur.trim()); cur = x; } else cur += x; }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

// hooks: { send(text), speak(text, onend), cancelSpeech(), onState(state, detail) }
export function createVoice(hooks) {
  let on = false, rec = null, speaking = false, gen = 0, wanted = false;
  const state = (s, d) => hooks.onState?.(s, d);
  const stopRec = () => { wanted = false; try { rec?.abort(); } catch {} rec = null; };
  function listen() {
    if (!on) return;
    stopRec();
    const r = new SR();
    r.lang = 'en-US'; r.interimResults = true; r.continuous = false;
    let final = '', failed = false;
    const my = ++gen;
    wanted = true;
    r.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) final += e.results[i][0].transcript; else interim += e.results[i][0].transcript; }
      state('listening', (final + interim).trim());
    };
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { failed = true; stop('Microphone access is off. Allow it for this app in iPhone Settings, then try again.'); }
      else if (e.error === 'network') { failed = true; stop('Speech recognition needs a connection. Try again in a moment.'); }
    };
    r.onend = () => {
      if (my !== gen || !on || failed) return;
      const q = final.trim();
      rec = null;
      if (q) { state('thinking'); hooks.send(q); }
      else setTimeout(() => { if (on && my === gen && wanted) listen(); }, 250); // silence: keep listening
    };
    rec = r;
    try { r.start(); state('listening', ''); } catch { stop('Could not start the microphone.'); }
  }
  function stop(msg) {
    on = false; gen++; stopRec(); speaking = false; hooks.cancelSpeech();
    state('off', msg || '');
  }
  return {
    get on() { return on; },
    start() {
      if (!voiceSupported()) { state('off', 'Voice needs Safari’s speech recognition, which this browser doesn’t have. You can still type.'); return false; }
      on = true; listen(); return true;
    },
    stop,
    // the AI finished: read it, then listen again
    answered(m) {
      if (!on) return;
      stopRec();
      if (m.err) { stop(m.err === 'Stopped.' ? '' : m.err); return; }
      if (m.card) { stop('Voice paused while the app does what you asked.'); return; }
      const parts = chunks(spokenText(m)); const my = ++gen; speaking = true; state('speaking');
      const next = (i) => {
        if (!on || my !== gen) return;
        if (i >= parts.length) { speaking = false; setTimeout(() => { if (on && my === gen) listen(); }, 350); return; }
        hooks.speak(parts[i], () => next(i + 1));
      };
      next(0);
    },
    interrupt() { if (on && speaking) { gen++; speaking = false; hooks.cancelSpeech(); listen(); } },
  };
}
