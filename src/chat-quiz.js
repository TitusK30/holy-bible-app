// Chapter quiz in Chat. The app keeps the score and the question count; the AI only writes one question at a time
// and judges the answer, using ONLY the chapter's verses and footnotes (the MATERIAL). Notes and prayers are never used.
export const QUIZ_RE = /\bquiz(?:zes|zed)?\b|\btest me\b/i;
export const STOP_RE = /^\s*(?:stop|quit|exit|end|cancel|enough|i'?m done|done)\b|\b(?:stop|end|quit|exit|leave|cancel)\s+(?:the\s+|this\s+)?quiz\b/i;
export const quizCount = (q) => { const m = /\b(\d{1,2})\s+(?:[a-z-]+\s+){0,3}?questions?\b|\b(\d{1,2})\s*qs?\b/i.exec(q); return m ? Math.min(30, Math.max(3, +(m[1] || m[2]))) : 5; };
// "1 Kings 1-13" -> last chapter of the range (or the same chapter)
export const quizEnd = (q, ch, max) => { const m = new RegExp('\\b' + ch + '\\s*(?:-|–|—|to|through|thru)\\s*(\\d{1,3})\\b', 'i').exec(q); const e = m ? +m[1] : ch; return e > ch && e <= max ? e : ch; };
export const fmtScore = (x) => (Number.isInteger(x) ? String(x) : String(Math.floor(x)) + '½').replace(/^0½$/, '½');

export const QUIZ_SYSTEM = `You are a friendly quiz-master inside a Bible reading app. You quiz the person on ONE chapter, one question at a time.
STRICT RULES:
- Use ONLY the MATERIAL (the chapter's verses [V:…] and footnotes [F:…]). Every question and every correct answer must be stated in the MATERIAL. Never use outside knowledge and never invent a fact. If you are unsure the material says it, ask something else.
- Questions are short (who, what, where, how many, what did X say or do, what a footnote explains). Vary them across the chapter; never repeat an earlier question. NEVER put the answer, or the words that give it away, in the question: if the answer is "in His blood", do not ask "where do we have redemption through His blood?". Ask so that the person must recall or think (for example "According to Ephesians 1:7, through what do we have redemption?" is still fine only if the answer words are not in it).
- When judging an answer, compare it ONLY with the MATERIAL. "correct" = right in substance (spelling and wording may differ); "partly" = some of it right; "wrong". If the person says they don't know or asks to skip, use "skip". If the message is not an answer (asks for a hint, to repeat the question, or something else), use "none": give a one-sentence hint from the MATERIAL or repeat the question, and do not reveal the answer.
- In "feedback" (1-2 plain, warm sentences) state the right answer and cite where it is, e.g. [V:Gen.22.2] or [F:Gen.22.2:1a], using ids exactly as in the MATERIAL.
- Each turn tells you the TYPE and SCOPE of the next question. Types: "open" = a question answered in the person's own words; "mc" = multiple choice: give "choices" as exactly 4 short options, exactly one right (the others plausible but wrong according to the MATERIAL), the right one in a varied position; do not letter them yourself; "blank" = fill in the blank: a sentence from the MATERIAL with the key word or phrase replaced by _____ (the removed words are the answer). Scope "specific" = a detail the text states; scope "broad" = a bigger question about the chapter's theme, flow, meaning or what a footnote teaches, still answered ONLY from the MATERIAL; judge broad answers kindly ("correct" if they capture the main thought).
- Always give "answer": the short correct answer (a few words, or for broad questions the main point in one sentence), taken from the MATERIAL.
Reply with JSON only: {"result":"correct|partly|wrong|skip|none","feedback":"","question":"the next question, or the same one if result is none","choices":[],"answer":"the answer to the question in \"question\""}
When no next question is wanted, "question" is "". For the very first turn there is nothing to judge: result "none", feedback "".`;

export const parseStyle = (t) => /\b(multiple[- ]?choice|choices?|mc)\b/i.test(t) ? 'mc' : /\b(fill[- ]?in|blanks?)\b/i.test(t) ? 'blank' : /\b(mix|mixed|variety|all|combination|bit of each|both)\b/i.test(t) ? 'mix' : /\b(open[- ]?ended|open|in my own words|written|short answer)\b/i.test(t) ? 'open' : null;
export const parseBroad = (t) => /\b(no|none|not|just specific|only specific|details only)\b/i.test(t) && !/\b(some|mix|broad)\b/i.test(t) ? 'no' : /\b(some|a few|mix|mixed|half|few)\b/i.test(t) ? 'some' : /\b(broad|big picture|themes?|meaning|all of them|mostly|yes|yeah|yep|sure|please)\b/i.test(t) ? 'yes' : null;
const MIX = ['mc', 'open', 'blank'];
export const typeFor = (qz, i) => (qz.style === 'mix' ? MIX[i % 3] : qz.style);
export const scopeFor = (qz, i) => (qz.broad === 'yes' ? (i % 2 === 1 ? 'broad' : 'specific') : qz.broad === 'some' ? (i % 3 === 2 ? 'broad' : 'specific') : 'specific');
const SW = new Set('the and for with that this was were are from his her their they have had not but who whom what when where which into unto upon said him them our you your'.split(' '));
// does the question already contain its own answer?
export const leaks = (question, answer) => {
  const w = String(answer || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((x) => x.length > 3 && !SW.has(x));
  if (!w.length || w.length > 6) return false;
  const q = String(question || '').toLowerCase();
  return w.every((x) => q.includes(x));
};
export const STYLE_NAME = { mc: 'multiple choice', open: 'open-ended', blank: 'fill in the blank', mix: 'a mix of multiple choice, open-ended and fill in the blank' };

// near-duplicate check: word overlap between a new question (plus its answer) and earlier ones
const toks = (t) => new Set(String(t || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((x) => x.length > 2 && !SW.has(x)));
const overlap = (a, b) => { const A = toks(a), B = toks(b); if (!A.size || !B.size) return 0; let n = 0; for (const x of A) if (B.has(x)) n++; return n / Math.min(A.size, B.size); };
export const isDup = (question, answer, prevQs, prevAs) => prevQs.some((p, i) => overlap(question, p) >= 0.6 || (prevAs?.[i] && answer && overlap(answer, prevAs[i]) >= 0.8 && overlap(question, p) >= 0.35));
// which verses question i should come from (spreads questions across the chapter)
export const verseWindow = (i, perCh, nv) => { if (!nv || perCh < 2) return null; const k = i % perCh, a = Math.floor((k * nv) / perCh) + 1, b = Math.max(a, Math.floor(((k + 1) * nv) / perCh)); return [a, b]; };
