import { splitFollow, fixCites } from '../src/chat-fu.js';
let bad = 0;
const eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log('FAIL', n, JSON.stringify(a), '!=', JSON.stringify(b)); } else console.log('ok  ', n); };
const Q = ['Who was Balaam?', 'How does religion distract?'];
for (const [n, t] of Object.entries({
  exact: 'Answer.\nFOLLOWUPS: Who was Balaam? | How does religion distract?',
  misspelled: 'Answer.\nFOLLOWPS: Who was Balaam? | How does religion distract?',
  lower: 'Answer.\nfollowups: Who was Balaam? | How does religion distract?',
  spaced: 'Answer.\n\n  Follow-ups : Who was Balaam? | How does religion distract?',
  bold: 'Answer.\n**FOLLOWUPS:** Who was Balaam? | How does religion distract?',
  heading: 'Answer.\nFollow-up questions:\n- Who was Balaam?\n- How does religion distract?',
  numbered: 'Answer.\nFOLLOW UPS:\n1. Who was Balaam?\n2) How does religion distract?',
  noMarker: 'Answer.\nWho was Balaam? | How does religion distract?',
})) { const r = splitFollow(t); eq(n, [r.body, r.qs], ['Answer.', Q]); }
eq('streaming partial', splitFollow('Answer.\nFOLLOW').body, 'Answer.');
eq('streaming partial2', splitFollow('Answer.\nFOLLOWUPS: Who was').body, 'Answer.');
eq('no change', splitFollow('A plain answer.').body, 'A plain answer.');
eq('table kept', splitFollow('| a | b |\n|---|---|\n| 1 | 2 |').body, '| a | b |\n|---|---|\n| 1 | 2 |');
eq('cite lower', fixCites('x [v: Jhn.1.1] y'), 'x [V:Jhn.1.1] y');
eq('cite spaces', fixCites('[V:Jhn.1.1 F:Jhn.1.1:1a]'), '[V:Jhn.1.1,F:Jhn.1.1:1a]');
eq('multi comma', fixCites('a [C:2Jn.1,,F:2Jn.1.1:2,,S:2Jn] b'), 'a [C:2Jn.1,F:2Jn.1.1:2,S:2Jn] b');
eq('multi mixed', fixCites('[C:2Jn.1,, S:2Jn]'), '[C:2Jn.1,S:2Jn]');
eq('semi', fixCites('[V:Jhn.1.1; V:Jhn.1.2]'), '[V:Jhn.1.1,V:Jhn.1.2]');
eq('open bracket while streaming', fixCites('text [C:2Jn.1,,F:2J'), 'text');
eq('open bare bracket', fixCites('text ['), 'text');
eq('markdown link kept', fixCites('see [this](http://x)'), 'see [this](http://x)');
eq('long key dropped', fixCites('ok [zzz:1] done'), 'ok done');
process.exit(bad ? 1 : 0);
