#!/usr/bin/env python3
"""Turn a pasted Recovery Version book outline (markdown) into public/data/outlines/<id>.json.

Usage:
    python3 scripts/build_outline.py scripts/outline-src/Matthew.md [more.md ...]
    python3 scripts/build_outline.py --all          # every file in scripts/outline-src/

The file name is the book's name or id (Matthew.md, Mat.md, 1 Corinthians.md, 1Co.md).
A file named "1 Samuel & 2 Samuel.md" holds one outline for both books (refs like "1 Sam. 16:1 — 2 Sam. 24:25").
Each line looks like:
    * I.   The King's antecedents and status — [1:1 —](...#Mat1-1) [2:23](...#Mat2-23)
       1. A.   His genealogy and office — called Christ — [1:1-17](...#Mat1-1)
          1. 1.   Sought ... — [vv. 1-12](...#Mat2-1)
A whole line in parentheses, "(Denied by Peter — [vv. 54b-62](...))", is kept as an aside under the heading above it.
Levels come from indentation (or, if the paste lost it, from the label style I. A. 1. a. (1) (a)).
"vv. 1-12" / "v. 44" take their chapter from the link (#Mat2-1), else the parent heading.

Output: {"book": id, "items": [{"l": level, "n": label, "t": title, "r": range text,
         "c": ch, "v": verse, "p": "a"|"b"|"", "ec": end ch, "ev": end verse}]}
The reader shows each item right before verse c:v.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'public' / 'data'
SRC = Path(__file__).resolve().parent / 'outline-src'
BOOKS = json.loads((DATA / 'books.json').read_text())
DASH = '—'

LINK = re.compile(r'\[([^\]]*)\]\(([^)]*)\)')
_R1 = r'\d+(?::\d+)?[ab]?'
PLAIN_REF = re.compile(r'\s' + DASH + r'\s((?:vv?\.\s*)?' + _R1 + r'(?:\s*(?:-|' + DASH + r'|,|;)\s*' + _R1 + r')*)\s*$')
REF = re.compile(r'^(?:(\d+):)?(\d+)([ab]?)$')


def book_for(stem):
    s = stem.strip().lower().replace('_', ' ')
    for b in BOOKS:
        if s in (b['id'].lower(), b['name'].lower(), b['name'].lower().replace(' ', '')):
            return b
    aliases = {'psalm': 'Psa', 'song of solomon': 'Sng', 'songs': 'Sng', 'revelations': 'Rev'}
    if s in aliases:
        return next(b for b in BOOKS if b['id'] == aliases[s])
    raise SystemExit(f'Unknown book for file name "{stem}"')


def verse_counts(bid):
    try:
        rv = json.loads((DATA / 'rv' / 'recovery-version.rv.json').read_text())
        return [len(c) for c in rv['books'][bid]['chapters']]
    except Exception:
        return None


ROMAN = {'I': 1, 'II': 2, 'III': 3, 'IV': 4, 'V': 5, 'VI': 6, 'VII': 7, 'VIII': 8, 'IX': 9, 'X': 10,
         'XI': 11, 'XII': 12, 'XIII': 13, 'XIV': 14, 'XV': 15, 'XVI': 16, 'XVII': 17, 'XVIII': 18,
         'XIX': 19, 'XX': 20}


def kind(label, last_roman):
    core = label.rstrip('.')
    if core.startswith('Book '):
        return 0
    if core.startswith('('):
        return 4 if core[1:-1].isdigit() else 5
    if core.isdigit():
        return 2
    if core.isupper():
        # "I." / "V." / "X." could be roman or a letter: roman if it continues the roman count
        if core in ROMAN and (len(core) > 1 or ROMAN[core] == last_roman + 1):
            return 0
        return 1
    return 3


def parse_ref(txt, link_ch, parent_ch):
    """'1:1 — 2:23', '1:1-17', 'vv. 1-12', 'v. 44', '10:5b-15', '19:2' -> (c, v, p, ec, ev, ep)"""
    t = txt.replace('–', '-').replace(DASH, '~').replace(' ', '')
    t = re.sub(r'^vv?\.', '', t)
    if ',' in t or ';' in t:   # "20:1-13, 17" / "47:11-27; 50:14-26": starts at the first piece, ends at the last
        first, *more = re.split(r'[,;]', t)
        c, v, p, ec, ev, ep = parse_ref(first, link_ch, parent_ch)
        lec, lev, lep = ec, ev, ep
        for piece in more:   # carry the chapter along: "25:1-3, 5-16"
            _, _, _, lec, lev, lep = parse_ref(piece, lec, lec)
        return c, v, p, lec, lev, lep
    a, _, b = t.partition('~') if '~' in t else t.partition('-')
    m = REF.match(a)
    if not m:
        raise ValueError(f'bad reference "{txt}"')
    c = int(m.group(1)) if m.group(1) else (link_ch or parent_ch)
    v, p = int(m.group(2)), m.group(3)
    if not b:
        return c, v, p, c, v, p
    m2 = REF.match(b)
    if not m2:
        raise ValueError(f'bad reference "{txt}"')
    ec = int(m2.group(1)) if m2.group(1) else c
    return c, v, p, ec, int(m2.group(2)), m2.group(3)


def nice_range(txt):
    t = re.sub(r'\s*' + DASH + r'\s*', f' {DASH} ', txt.strip())
    return re.sub(r'\s+', ' ', t).strip()


def parse(md, bid, chapters=0):
    rows = []
    for raw in md.splitlines():
        if not raw.strip():
            continue
        disp = None
        dm = re.search(r'\s*⟦(.*?)⟧', raw)     # display text for the range (two-book outlines)
        if dm:
            disp, raw = dm.group(1), raw[:dm.start()] + raw[dm.end():]
        indent = len(raw) - len(raw.lstrip(' \t'))
        line = raw.strip()
        line = re.sub(r'^(?:[*+-]|\d+\.)\s+', '', line)        # markdown list marker
        note = re.match(r'^\((?!\w{1,3}\)\s)(.*)\)$', line)    # "(Denied by Peter — [vv. 54b-62](...))"
        if note:
            line = '~ ' + note.group(1)
        m = re.match(r'^(Book (?:One|Two|Three|Four|Five)|\(?[0-9A-Za-z]+\)?\.?|~)\s+(.*)$', line)   # "Book One" (Psalms)
        if not m:
            raise ValueError(f'no outline label: {raw!r}')
        label, rest = m.group(1), m.group(2)
        links = LINK.findall(rest)
        if links:
            title = rest[:rest.index('[')]
            ref_txt = LINK.sub(lambda k: k.group(1), rest[rest.index('['):])   # keeps ", " between links
            lm = re.search(r'#\D*(\d+)-(\d+)', links[0][1])
            link_ch = int(lm.group(1)) if lm else None
        else:
            # plain "Introduction — 1:1-2" or "Living by faith — 12:7b — 14:24; 15:1-3"
            pm = PLAIN_REF.search(rest)
            if pm:
                title, ref_txt = rest[:pm.start()], pm.group(1)
            else:
                title, ref_txt = rest, ''                         # no reference at all (Rev 1:9-20 A-C)
            link_ch = None
        title = re.sub(r'\s*' + DASH + r'\s*$', '', title.strip()).strip()
        if note:
            label = ''
        rows.append(dict(note=bool(note), indent=indent, label=label, title=title, ref=ref_txt, link_ch=link_ch, raw=raw, disp=disp))

    indents = sorted({r['indent'] for r in rows if not r['note']})
    use_indent = len(indents) > 1
    items, stack, last_roman = [], [], 0      # stack: (level, chapter, item index)
    parents, pending = [], []
    for r in rows:
        if r['note']:
            # a parenthetical aside: one level under the heading it follows
            lvl = (items[-1]['l'] + 1) if items else 0
        elif use_indent:
            lvl = indents.index(r['indent'])
        else:
            lvl = kind(r['label'], last_roman)
        if lvl == 0 and r['label'].rstrip('.') in ROMAN:
            last_roman = ROMAN[r['label'].rstrip('.')]
        while stack and stack[-1][0] >= lvl:
            stack.pop()
        parent_ch = stack[-1][1] if stack else (1 if chapters == 1 else None)
        parents.append(stack[-1][2] if stack else None)
        if not r['ref'].strip():
            # no reference: resolved below from the next sibling that has one, else the parent's start
            pending.append(len(items))
            c = v = ec = ev = 0; p = ''
        else:
            if r['ref'].strip().startswith('v') and not r['link_ch'] and not parent_ch:
                raise ValueError(f'can\'t tell the chapter for {r["raw"]!r}')
            c, v, p, ec, ev, ep = parse_ref(r['ref'], r['link_ch'], parent_ch)
        it = {'l': lvl, 'n': r['label'], 't': r['title'], 'r': nice_range(r['disp'] or r['ref']) if r['ref'] else '',
              'c': c, 'v': v, 'p': p, 'ec': ec, 'ev': ev}
        if r['note']:
            it['x'] = 1     # aside, shown in parentheses; doesn't open a new level
        else:
            stack.append((lvl, c or parent_ch, len(items)))
        items.append(it)
    for i in pending:
        it, par = items[i], parents[i]
        sib = next((items[j] for j in range(i + 1, len(items))
                    if parents[j] == par and items[j]['l'] == it['l'] and items[j]['r']), None)
        if sib is None or (par is not None and any(parents[j] != par and items[j]['l'] <= it['l'] for j in range(i + 1, items.index(sib)))):
            sib = items[par] if par is not None else None
        if sib is None:
            raise ValueError(f'can\'t place "{it["t"]}" (no reference)')
        it.update(c=sib['c'], v=sib['v'], p=sib['p'], ec=sib['c'], ev=sib['v'])
    return items


def check(items, bid):
    warn = []
    counts = verse_counts(bid)
    for it in items:
        where = f'{it["n"]} {it["t"][:40]}'
        if (it['ec'], it['ev']) < (it['c'], it['v']):
            warn.append(f'end before start: {where}')
        if counts:
            for c, v in ((it['c'], it['v']), (it['ec'], it['ev'])):
                if not (1 <= c <= len(counts) and 1 <= v <= counts[c - 1]):
                    warn.append(f'{c}:{v} is not in the book: {where}')
    return warn


_BK = r'(?:[123]\s*[A-Z][a-z]+\.?\s*)'
_REFONLY = re.compile(r'(?:' + _BK + r'|vv?\.\s*|[\d:ab]+|\s*[-,;' + DASH + r']\s*)+')
_ENDPT = re.compile(r'^(?:([123])\s*[A-Z][a-z]+\.?)?(?:vv?\.)?(?:(\d+):)?(\d+)([ab]?)$')


def split_two_books(md, k, counts):
    """An outline covering two books ("1 Sam. 16:1 — 2 Sam. 24:25") -> plain outline text for book k (1 or 2).
    Headings outside book k are dropped; a heading reaching into book k from the other book starts at
    k's first verse (or ends at its last); the original range is kept for display."""
    out, stack = [], []          # stack: (indent, book, chapter)
    for raw in md.splitlines():
        if not raw.strip():
            continue
        indent = len(raw) - len(raw.lstrip())
        mk = re.match(r'^(?:[*+-]|\d+\.)\s+', raw.strip())
        marker = mk.group(0) if mk else ''
        body = raw.strip()[len(marker):]
        paren = body.startswith('(') and body.endswith(')')
        if paren:
            body = body[1:-1]
        ref = None
        for m in re.finditer(r'\s' + DASH + r'\s', body):
            tail = body[m.end():].strip()
            if tail and tail[0] in '0123456789v' and _REFONLY.fullmatch(tail):
                ref, head = tail, body[:m.start()]
                break
        while stack and stack[-1][0] >= indent:
            stack.pop()
        pb, pc = (stack[-1][1], stack[-1][2]) if stack else (1, 1)
        if ref is None:
            out.append(raw)
            stack.append((indent, pb, pc))
            continue
        cur_b, cur_c, pts = pb, pc, []
        t = ref.replace('–', '-')
        for piece in re.split(r'[,;]', t):
            for ep in re.split(r'\s*(?:-|' + DASH + r')\s*', piece.strip()):
                m = _ENDPT.match(ep.replace(' ', ''))
                if not m:
                    raise ValueError(f'bad reference "{ref}" in {raw!r}')
                if m.group(1):
                    cur_b = int(m.group(1))
                if m.group(2):
                    cur_c = int(m.group(2))
                pts.append((cur_b, cur_c, int(m.group(3)), m.group(4)))
        (sb, sc, sv, sp), (eb, ec, ev, ep) = pts[0], pts[-1]
        stack.append((indent, sb, sc))
        if not (sb <= k <= eb):
            continue
        if sb != k:
            sc, sv, sp = 1, 1, ''
        if eb != k:
            ec, ev, ep = len(counts), counts[-1], ''
        plain = f'{sc}:{sv}{sp} {DASH} {ec}:{ev}{ep}'
        line = f'{head} {DASH} {plain}'
        out.append(' ' * indent + marker + (f'({line}) ⟦{ref}⟧' if paren else f'{line} ⟦{ref}⟧'))
    return '\n'.join(out)


def build(path):
    path = Path(path)
    if '&' in path.stem:    # "1 Samuel & 2 Samuel.md": one outline for two books
        return all([build_one(path, book_for(n), k) for k, n in enumerate(path.stem.split('&'), 1)])
    return build_one(path, book_for(path.stem))


def build_one(path, b, k=0):
    md = path.read_text(encoding='utf-8')
    if k:
        md = split_two_books(md, k, verse_counts(b['id']))
    items = parse(md, b['id'], b['chapters'])
    out = DATA / 'outlines' / f'{b["id"]}.json'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({'book': b['id'], 'items': items}, ensure_ascii=False, separators=(',', ':')))
    warns = check(items, b['id'])
    print(f'{b["name"]}: {len(items)} headings -> {out.relative_to(ROOT)}')
    for w in warns:
        print('  ! ' + w)
    return not warns


if __name__ == '__main__':
    args = sys.argv[1:]
    files = sorted(SRC.glob('*.md')) if args == ['--all'] else args
    if not files:
        raise SystemExit(__doc__)
    ok = all([build(f) for f in files])
    sys.exit(0 if ok else 1)
