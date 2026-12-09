// Turn morphology codes into plain words.
// Greek: Robinson codes as used in STEPBible TAGNT (e.g. V-AAI-3S, N-GSF).
// Hebrew/Aramaic: OpenScriptures-style codes as used in STEPBible TAHOT (e.g. HVqp3ms, HR/Ncfsa).

const G_CASE = { N: 'Nominative', G: 'Genitive', D: 'Dative', A: 'Accusative', V: 'Vocative' };
const G_NUM = { S: 'Singular', P: 'Plural' };
const G_GEN = { M: 'Masculine', F: 'Feminine', N: 'Neuter' };
const G_TENSE = { P: 'Present', I: 'Imperfect', F: 'Future', A: 'Aorist', R: 'Perfect', L: 'Pluperfect', X: 'No tense' };
const G_VOICE = { A: 'Active', M: 'Middle', P: 'Passive', E: 'Middle or Passive', D: 'Middle deponent', O: 'Passive deponent', N: 'Middle or passive deponent', Q: 'Impersonal active', X: 'No voice' };
const G_MOOD = { I: 'Indicative', S: 'Subjunctive', O: 'Optative', M: 'Imperative', N: 'Infinitive', P: 'Participle', R: 'Imperative participle' };
const G_POS = {
  N: 'Noun', A: 'Adjective', T: 'Article', V: 'Verb', P: 'Personal pronoun', R: 'Relative pronoun',
  C: 'Reciprocal pronoun', D: 'Demonstrative pronoun', K: 'Correlative pronoun', I: 'Interrogative pronoun',
  X: 'Indefinite pronoun', Q: 'Correlative pronoun', F: 'Reflexive pronoun', S: 'Possessive pronoun',
  ADV: 'Adverb', CONJ: 'Conjunction', COND: 'Conditional', PRT: 'Particle', PREP: 'Preposition',
  INJ: 'Interjection', ARAM: 'Aramaic word', HEB: 'Hebrew word', 'N-PRI': 'Proper noun (indeclinable)',
  'A-NUI': 'Number (indeclinable)', 'N-LI': 'Letter (indeclinable)', 'N-OI': 'Noun (indeclinable)',
};

function caseNumGen(s) {
  // e.g. NSF, GPM, or with person prefix 1GS
  const out = [];
  let i = 0;
  if (/[123]/.test(s[0])) { out.push(`${s[0]}${['st', 'nd', 'rd'][+s[0] - 1]} person`); i = 1; }
  if (G_CASE[s[i]]) out.push(G_CASE[s[i]]);
  if (G_NUM[s[i + 1]]) out.push(G_NUM[s[i + 1]]);
  if (G_GEN[s[i + 2]]) out.push(G_GEN[s[i + 2]]);
  return out;
}

export function greekMorph(code) {
  if (!code) return '';
  if (G_POS[code]) return G_POS[code];
  const parts = code.split('-');
  const pos = parts[0];
  if (pos === 'V') {
    const tvm = (parts[1] || '').replace(/^2/, '');
    const second = (parts[1] || '').startsWith('2') ? '2nd ' : '';
    const out = ['Verb', second + (G_TENSE[tvm[0]] || ''), G_VOICE[tvm[1]] || '', G_MOOD[tvm[2]] || ''];
    const rest = parts[2] || '';
    if (/^[123][SP]$/.test(rest)) out.push(`${rest[0]}${['st', 'nd', 'rd'][+rest[0] - 1]} person`, G_NUM[rest[1]]);
    else if (rest) out.push(...caseNumGen(rest));
    return out.filter(Boolean).join(' · ');
  }
  if (['PRT', 'ADV', 'CONJ', 'COND', 'PREP', 'INJ'].includes(pos)) {
    const mod = { N: 'Negative', I: 'Interrogative', C: 'Comparative', S: 'Superlative' }[parts[1]];
    return [G_POS[pos], mod].filter(Boolean).join(' · ');
  }
  if (G_POS[pos] && parts[1]) {
    const extra = parts.slice(2).filter((p) => !/^[A-Z]$/.test(p) || p === 'C' || p === 'S');
    const tail = extra.includes('C') ? ['Comparative'] : extra.includes('S') ? ['Superlative'] : [];
    const label = parts[2] === 'P' && pos === 'N' ? 'Proper noun' : G_POS[pos];
    return [label, ...caseNumGen(parts[1]), ...tail].join(' · ');
  }
  return G_POS[pos] || code;
}

// ---------- Hebrew ----------
const H_STEM = {
  q: 'Qal', N: 'Niphal', p: 'Piel', P: 'Pual', h: 'Hiphil', H: 'Hophal', t: 'Hithpael', o: 'Polel', O: 'Polal',
  r: 'Hithpolel', m: 'Poel', M: 'Poal', k: 'Palel', K: 'Pulal', Q: 'Qal passive', l: 'Pilpel', L: 'Polpal',
  f: 'Hithpalpel', D: 'Nithpael', j: 'Pealal', i: 'Pilel', u: 'Hothpaal', c: 'Tiphil', v: 'Hishtaphel',
  w: 'Nithpalel', y: 'Nithpoel', z: 'Hithpoel',
};
const A_STEM = {
  q: 'Peal', Q: 'Peil', u: 'Hithpeel', p: 'Pael', P: 'Ithpaal', M: 'Hithpaal', a: 'Aphel', h: 'Haphel',
  s: 'Saphel', e: 'Shaphel', H: 'Hophal', i: 'Ithpeel', t: 'Hishtaphel', v: 'Ishtaphel', w: 'Hithaphel',
  o: 'Polel', z: 'Ithpoel', r: 'Hithpolel', f: 'Hithpalpel', b: 'Hephal', c: 'Tiphel', m: 'Poel', l: 'Palpel',
  L: 'Ithpalpel', O: 'Ithpolel', G: 'Ittaphal',
};
const H_TYPE = {
  p: 'Perfect', q: 'Sequential perfect', i: 'Imperfect', w: 'Sequential imperfect', h: 'Cohortative',
  j: 'Jussive', v: 'Imperative', r: 'Participle active', s: 'Participle passive', a: 'Infinitive absolute',
  c: 'Infinitive construct',
};
const H_GEN = { m: 'Masculine', f: 'Feminine', b: 'Both genders', c: 'Common' };
const H_NUM = { s: 'Singular', p: 'Plural', d: 'Dual' };
const H_STATE = { a: 'Absolute', c: 'Construct', d: 'Determined' };
const H_PERSON = { 1: '1st person', 2: '2nd person', 3: '3rd person' };

function pgn(s, withPerson) {
  const out = [];
  let i = 0;
  if (withPerson && H_PERSON[s[i]]) out.push(H_PERSON[s[i++]]);
  if (H_GEN[s[i]]) out.push(H_GEN[s[i]]);
  i++;
  if (H_NUM[s[i]]) out.push(H_NUM[s[i]]);
  i++;
  if (H_STATE[s[i]]) out.push(H_STATE[s[i]]);
  return out;
}

function hebSeg(seg, aramaic) {
  const p = seg[0];
  const r = seg.slice(1);
  switch (p) {
    case 'V': {
      const stem = (aramaic ? A_STEM : H_STEM)[r[0]] || '';
      const type = H_TYPE[r[1]] || '';
      const rest = r.slice(2);
      const isPtc = r[1] === 'r' || r[1] === 's';
      const isInf = r[1] === 'a' || r[1] === 'c';
      return ['Verb', stem, type, ...(isInf ? [] : pgn(rest, !isPtc))].filter(Boolean).join(' · ');
    }
    case 'N': {
      const kind = { c: 'Noun', p: 'Proper name', g: 'Gentilic noun', x: 'Noun' }[r[0]] || 'Noun';
      return [kind, ...pgn(r.slice(1), false)].join(' · ');
    }
    case 'A': {
      const kind = { a: 'Adjective', c: 'Cardinal number', o: 'Ordinal number', g: 'Gentilic adjective' }[r[0]] || 'Adjective';
      return [kind, ...pgn(r.slice(1), false)].join(' · ');
    }
    case 'P': {
      const kind = { d: 'Demonstrative pronoun', f: 'Indefinite pronoun', i: 'Interrogative pronoun', p: 'Personal pronoun', r: 'Relative pronoun' }[r[0]] || 'Pronoun';
      return [kind, ...pgn(r.slice(1), true)].join(' · ');
    }
    case 'S': {
      const kind = { d: 'Directional he', h: 'Paragogic he', n: 'Paragogic nun', p: 'Pronominal suffix' }[r[0]] || 'Suffix';
      return [kind, ...(r[0] === 'p' ? pgn(r.slice(1), true) : [])].join(' · ');
    }
    case 'R': return r[0] === 'd' ? 'Preposition with article' : 'Preposition';
    case 'C': return 'Conjunction';
    case 'D': return 'Adverb';
    case 'T': return { a: 'Affirmation particle', d: 'Definite article', e: 'Exhortation particle', i: 'Interrogative particle', j: 'Interjection', m: 'Demonstrative particle', n: 'Negative particle', o: 'Direct object marker', r: 'Relative particle' }[r[0]] || 'Particle';
    default: return '';
  }
}

export function hebrewMorph(code) {
  if (!code) return '';
  const aramaic = code[0] === 'A';
  const body = code.slice(1);
  const segs = body.split('/').map((s) => hebSeg(s, aramaic)).filter(Boolean);
  return (aramaic ? 'Aramaic — ' : '') + segs.join('  +  ');
}

export function describeMorph(code, lang) {
  return lang === 'G' ? greekMorph(code) : hebrewMorph(code);
}
