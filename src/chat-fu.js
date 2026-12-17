// Follow-up questions the AI appends to an answer. The model sometimes slips ("FOLLOWPS:", "Follow-up questions:",
// bullets, one per line), so this is tolerant, and it also hides a half-streamed marker so it never flashes on screen.
const MARK = /(?:^|\n)[ \t>*_#•-]*FOLLOW[A-Za-z \t-]{0,24}?[ \t*_]*[:：][ \t*_]*/gi;
const cleanQ = (x) => x.replace(/^[\s>*_•\-–]+|[\s*_]+$/g, '').replace(/^\d+[.)]\s+/, '').replace(/^["“'‘]|["”'’]$/g, '').trim();
export function splitFollow(text) {
  text = String(text || '');
  let last = null;
  for (const m of text.matchAll(MARK)) last = m;
  if (last) {
    const body = text.slice(0, last.index).trimEnd();
    const qs = text.slice(last.index + last[0].length).split(/\s*\|\s*|\n+/).map(cleanQ).filter((q) => q.length > 3).slice(0, 2);
    return { body, qs };
  }
  // a marker still being typed ("FOLL", "FOLLOWUP") on the last line: hide it
  const tail = /(?:^|\n)[ \t>*_#•-]*(F(?:O(?:L(?:L(?:O(?:W[A-Za-z \t-]{0,24})?)?)?)?)?)[ \t*_]*$/i.exec(text);
  if (tail && tail[1].length >= 3) return { body: text.slice(0, tail.index).trimEnd(), qs: [] };
  // safety net: a last line that is simply two questions split by "|"
  const lines = text.trimEnd().split('\n');
  const l = lines[lines.length - 1];
  if (l.includes('|') && !/^\s*\|/.test(l)) {
    const parts = l.split('|').map(cleanQ).filter(Boolean);
    if (parts.length === 2 && parts.every((p) => /\?$/.test(p))) return { body: lines.slice(0, -1).join('\n').trimEnd(), qs: parts };
  }
  return { body: text, qs: [] };
}
// Citation ids: tolerate lowercase, stray spaces, several ids in one bracket with any number of commas ("[C:2Jn.1,,F:2Jn.1.1:2,,S:2Jn]"),
// and a bracket still being typed at the end of a streaming answer.
export const fixCites = (t) => t
  .replace(/\s*\[[A-Za-z]{2,10}:[^\]\s][^\]]*\]/g, '')
  .replace(/\[\s*([A-Za-z])\s*:\s*([^\]]*)\]/g, (_, k, ids) => `[${k.toUpperCase()}:${ids.trim().replace(/[\s,;]+(?=[A-Za-z]:)/g, ',').replace(/[\s;]+/g, ',').replace(/,{2,}/g, ',').replace(/^,|,$/g, '')}]`)
  .replace(/\s*\[\s*[A-Za-z]?\s*:?[^\]\n]*$/, (m) => (/^\s*\[\s*[A-Za-z]\s*:/.test(m) || /^\s*\[\s*[A-Za-z]?\s*$/.test(m) ? '' : m));
