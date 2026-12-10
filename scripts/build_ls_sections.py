"""Split every Life-study message into reading sections for plan pacing.

Output public/data/ls-sec.json: { slug: { n: [start0, len0, start1, len1, ...] } }
start = index of the first block (in msg["b"]) of the section; len = text length in hundreds of characters.
Sections start at the message's own headings. A long stretch with no heading is cut at paragraph breaks,
and very short sections are joined to the next one, so a section is a sensible piece to read at one sitting.
"""
import json, os, re, sys

ROOT = os.path.join(os.path.dirname(__file__), '..', 'public', 'data')
LONG, TARGET, SHORT = 6500, 4000, 900

def text_len(html):
    return len(re.sub(r'<[^>]+>', '', html))

def sections(blocks):
    lens = [text_len(h) for _, h in blocks]
    # raw sections at headings (the opening title heading belongs to the first section)
    starts = [0] + [i for i, (t, _) in enumerate(blocks) if t == 'h' and i > 0 and any(x[0] == 'p' for x in blocks[:i])]
    starts = sorted(set(starts))
    raw = [(s, (starts[k + 1] if k + 1 < len(starts) else len(blocks))) for k, s in enumerate(starts)]
    out = []
    for a, b in raw:
        size = sum(lens[a:b])
        if size <= LONG or b - a < 3:
            out.append([a, size]); continue
        parts = max(2, round(size / TARGET))
        goal = size / parts
        cur, acc = a, 0
        for i in range(a, b):
            if i > cur and acc >= goal * 0.85 and len(out) >= 0 and blocks[i][0] == 'p':
                out.append([cur, acc]); cur, acc = i, 0
            acc += lens[i]
        out.append([cur, acc])
    # join short sections to the next (or the last to the previous)
    merged = []
    for s in out:
        if merged and merged[-1][1] < SHORT:
            merged[-1][1] += s[1]
        else:
            merged.append(s)
    if len(merged) > 1 and merged[-1][1] < SHORT:
        merged[-2][1] += merged[-1][1]; merged.pop()
    return merged or [[0, 0]]

def main():
    lsdir = os.path.join(ROOT, 'ls')
    res, counts = {}, []
    for slug in sorted(os.listdir(lsdir)):
        d = os.path.join(lsdir, slug)
        if not os.path.isdir(d): continue
        res[slug] = {}
        for f in os.listdir(d):
            if not re.fullmatch(r'\d+\.json', f): continue
            m = json.load(open(os.path.join(d, f), encoding='utf-8'))
            secs = sections(m.get('b', []))
            counts.append(len(secs))
            res[slug][f[:-5]] = [v for s, n in secs for v in (s, max(1, round(n / 100)))]
    json.dump(res, open(os.path.join(ROOT, 'ls-sec.json'), 'w'), separators=(',', ':'))
    print(len(counts), 'messages, avg sections', sum(counts) / len(counts), 'max', max(counts), file=sys.stderr)

if __name__ == '__main__':
    main()
