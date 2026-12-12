"""Fix Scripture links in the Life-study messages that point at verses that don't exist
(typos and mislinks on the source site). Run from the repo root:  python3 scripts/fix_ls_links.py

Only link targets (data-r) change, plus a few link labels whose word count stays the same,
so saved word highlights and notes in these messages keep their places.
"""
import json, re, glob, os

ROOT = 'public/data'
M = json.load(open(f'{ROOT}/ls-map.json'))
SLUG = M['slugs']                      # site slug -> book id
ONE = {'Oba', 'Phm', '2Jn', '3Jn', 'Jud'}  # books with one chapter
A = re.compile(r'<a data-r="([^"]+)">([^<]*)</a>')

# (message, old target, old label) -> (new target, new label) ; new target None = plain text
FIX = {
    ('1-john/1', 'the-gospel-according-to-john/2/27', 'John 2:27'): ('the-first-epistle-of-john/2/27', None),
    ('1-john/25', 'the-gospel-according-to-john/2/28', 'John 2:28'): ('the-first-epistle-of-john/2/28', None),
    ('1-john/25', 'the-gospel-according-to-john/2/28', 'John 2:28-29'): ('the-first-epistle-of-john/2/28', None),
    ('exodus/164', 'the-gospel-according-to-john/2/27', 'John 2:27'): ('the-first-epistle-of-john/2/27', None),
    ('genesis/53', 'the-gospel-according-to-john/2/27', 'John 2:27'): ('the-first-epistle-of-john/2/27', None),
    ('hebrews/66', 'the-gospel-according-to-john/2/27', 'John 2:27'): ('the-first-epistle-of-john/2/27', None),
    ('1-timothy/3', 'the-first-epistle-of-paul-to-timothy/2/16', '1 Tim. 2:16-18'): ('the-second-epistle-of-paul-to-timothy/2/16', '2 Tim. 2:16-18'),
    ('acts/3', 'the-acts-of-the-apostles/27/144', '27:144'): ('the-acts-of-the-apostles/27/1', '27:1-44'),
    ('ephesians/66', 'the-epistle-of-paul-to-the-ephesians/14/1', 'Eph. 14-17'): ('the-epistle-of-paul-to-the-ephesians/6/14', 'Eph. 6:14-17'),
    ('revelation/1', 'revelation/1/29', 'Rev. 1:29'): ('the-gospel-according-to-john/1/29', 'John 1:29'),
    ('romans/63', 'the-epistle-of-paul-to-the-romans/6/57', 'Rom. 6:57'): ('the-gospel-according-to-john/6/57', 'John 6:57'),
    ('mark/5', 'the-gospel-according-to-john/3/281', '281'): (None, None),            # "note 281 in Hebrews 12"
    ('ephesians/43', 'the-epistle-of-jude/3/2', '2'): (None, None),                    # the "2" of "2 Timothy"
    ('1-john/17', 'the-second-epistle-of-john/2/5', '2 John 2:5'): ('the-second-epistle-of-john/1/5', '2 John 5'),
}
SKIP_LIST = {'2-john/1'}  # "note 6 in 1 John 1, 6": a note, not a list of chapters


def fix_block(name, html):
    out, last, prev, n = [], 0, None, 0
    for mm in A.finditer(html):
        r, lab = mm.groups()
        p = r.split('/')
        new = FIX.get((name, r, lab))
        nr, nl = (new[0], new[1] or lab) if new else (r, lab)
        book = SLUG.get(p[0])
        if not new and book in ONE and len(p) > 1 and p[1] != '1':
            # "Jude 6" linked as chapter 6 -> 1:6 ; a following ", 6" linked as N/6 -> 1:6
            v = p[2] if re.fullmatch(r'\d+', lab.strip()) and len(p) > 2 else p[1]
            nr = f'{p[0]}/1/{v}'
        elif (not new and prev and name not in SKIP_LIST and re.fullmatch(r'\d+', lab.strip())
              and book not in ONE and html[prev[2]:mm.start()] in (', ', ',') and prev[0] == p[0] and prev[3] and p[1] == prev[1]):
            # "Psa. 85, 86, 88": the numbers after a whole-chapter link are chapters too
            nr = f'{p[0]}/{lab.strip()}/1'
        if (nr, nl) != (r, lab):
            n += 1
        out.append(html[last:mm.start()])
        out.append(lab if nr is None else f'<a data-r="{nr}">{nl}</a>')
        last = mm.end()
        whole = bool(re.fullmatch(r'(?:[1-3]\s)?[A-Z][A-Za-z.]*\.?\s\d+', lab.strip()))
        # a run of chapter numbers keeps the chapter context of the first link
        chain = prev and prev[3] and re.fullmatch(r'\d+', lab.strip()) and html[prev[2]:mm.start()] in (', ', ',')
        prev = (p[0], p[1], mm.end(), whole or bool(chain))
    out.append(html[last:])
    return ''.join(out), n


total = 0
for f in sorted(glob.glob(f'{ROOT}/ls/*/*.json')):
    if f.endswith('index.json'):
        continue
    name = os.path.relpath(f, f'{ROOT}/ls')[:-5]
    raw = open(f, encoding='utf-8').read()
    d = json.loads(raw)
    changed = 0
    for blk in d['b']:
        blk[1], n = fix_block(name, blk[1])
        changed += n
    if changed:
        total += changed
        with open(f, 'w', encoding='utf-8') as fh:  # same compact style as the other message files
            json.dump(d, fh, ensure_ascii=False, separators=(',', ':'))
        print(f'{name}: {changed}')
print('links fixed:', total)
