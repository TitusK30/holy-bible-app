"""Tidy the title area at the top of every Life-study message (idempotent: a message that has
been cleaned carries "fix" and is left alone).

What the source pages did, and what this does about it:
- A part number "(2)" sat on a line of its own under the title (or glued to the front of the
  Scripture Reading line). It is folded into the heading it belongs to: "Title (2)".
- Series titles: "Series title (4)" / "Message title (1)". The second heading becomes a subtitle
  (block type "hs"), so the two read as one title block.
- The title, or a line under it, was repeated right below it, sometimes with an outline label
  ("Satan's Rebellion and Corruption" / "2. Satan's Rebellion and Corruption"), or as a bold line
  over the same heading. The repeat is dropped (the label is reported).
- Genesis 44-61 open with the section heading shared by several messages ("Living in fellowship
  with God") before the message's own title. That line becomes a small kicker (type "k") and the
  message title ("t") becomes the real one.
- Short lines under the title such as "(A Parenthesis)", "Chapters 12—20" become type "s".
- Two messages had their title as a plain paragraph; it becomes the heading and "t".
- A few headings were in ALL CAPS.
Nothing else is dropped, and the script prints a report of every change.

Saved highlights, notes and topic passages count words (and, for older ones, sentences) through
the whole message. Every cleaned message gets
fix = {"v": 1, "w": [old, new, ...], "s": [old, new, ...]}: runs of old index -> new index
(new -1 = dropped), which the app uses to move what was saved on the device (user.js remapLs).
"""
import collections, difflib, html, json, os, re, sys

D = os.path.join(os.path.dirname(__file__), '..', 'public', 'data', 'ls')
LAB = r'(?:[IVXLC]+|[A-Za-z]|\d+)'
SMALL = set('a an the and or of to for in on by with from as at into over under through upon against before after unto but nor so concerning being his her its their our not is be'.split())


def load(p): return json.load(open(p, encoding='utf-8'))
def save(p, o): json.dump(o, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
def txt(h): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', h)).replace('\xa0', ' ')).strip()
def labeled(s): return re.match(r'^\(?' + LAB + r'[.)]\s', s) is not None
def partnum(s):
    m = re.fullmatch(r'\((\d+)\)', s)
    return m.group(1) if m else None
def norm(s):
    s = re.sub(r'^\(?' + LAB + r'[.)]\s+', '', s)
    s = re.sub(r'\s*\(\d+\)\s*$', '', s)
    return re.sub(r'[^a-z0-9]+', ' ', s.lower().replace('’', "'")).strip()
def titlecase(s):
    sig = [x for x in re.findall(r"[A-Za-z][A-Za-z'’-]*", s)[1:] if x.lower() not in SMALL]
    return not sig or sum(x[0].isupper() for x in sig) / len(sig) >= 0.75
def is_sr(s): return s.lower().startswith('scripture reading')
def is_short(h, s):  # a short line under the title, not a sentence
    return len(s) <= 90 and not re.search(r'[.?!:;]["”’]?$', s) and '<a ' not in h and not is_sr(s)
def part_html(n): return f' <span class="ls-n">({n})</span>'


TSMALL = set('a an the and or of to for in on by with from as at into upon but nor'.split())
def fix_caps(h, title):
    m = re.match(r'^([^<]*)(<span class="ls-n">.*)?$', h)
    if not m: return h
    s, tail = m.group(1).strip(), m.group(2) or ''
    if not (re.search(r'[A-Z]{3,}', s) and s.upper() == s): return h
    lab = re.match(r'^(\(?' + LAB + r'[.)]\s+)', s)
    head, rest = (lab.group(1), s[lab.end():]) if lab else ('', s)
    words = rest.lower().split(' ')
    if title and not lab:
        out = [w if (i and w in TSMALL) else w[:1].upper() + w[1:] for i, w in enumerate(words)]
        out = [re.sub(r"(?<=[a-z])['’]S\b", lambda m: m.group(0).lower(), w) for w in out]
    else:
        out = [words[0][:1].upper() + words[0][1:]] + words[1:]
    return head + ' '.join(out) + (' ' + tail.strip() if tail else '')


# ---- the reader's own counting (renderBlocks + splitWords in the app), to keep saved places ----
SPLIT = re.compile(r'([.!?]["”’)]*)(\s+)(?=["“‘(]?[A-Z])')
def units(blocks):
    """[[word, ...] per sentence] exactly as the app numbers them."""
    out = []
    for t, h in blocks:
        if t in ('h', 'hs', 'k'):
            out.append(words_of(h)); continue
        cur, depth = [], 0
        for part in re.split(r'(<[^>]+>)', h):
            if part.startswith('<'):
                if part.startswith('</'): depth = max(0, depth - 1)
                elif not re.match(r'<br', part, re.I): depth += 1
                continue
            last = 0
            if not depth:
                for m in SPLIT.finditer(part):
                    cur.append(part[last:m.end()]); out.append(cur); cur = []; last = m.end()
            cur.append(part[last:])
        out.append(cur)
    # text pieces -> words (a word never runs across a tag or a sentence)
    return [[w for piece in s for w in (words_of(piece) if isinstance(piece, str) else [])] for s in out]
def words_of(h):
    return [w for seg in re.split(r'<[^>]+>', h) for w in html.unescape(seg).split()]


def runs(m):
    """index map -> [old, new, old, new, ...] runs (new -1 = dropped)."""
    out = []
    for i, v in enumerate(m):
        if i and ((v == -1 and m[i - 1] == -1) or (v != -1 and m[i - 1] != -1 and v == m[i - 1] + 1)): continue
        out += [i, v]
    return out
def index_maps(old, new):
    ou, nu = units(old), units(new)
    ow = [w for s in ou for w in s]; nw = [w for s in nu for w in s]
    wm = [-1] * len(ow)
    for a, b, n in difflib.SequenceMatcher(None, [w.lower() for w in ow], [w.lower() for w in nw], autojunk=False).get_matching_blocks():
        for k in range(n): wm[a + k] = b + k
    # sentence of each new word, first word of each old sentence
    nsent = [si for si, s in enumerate(nu) for _ in s]
    sm, w0 = [], 0
    for s in ou:
        hit = next((wm[w0 + k] for k in range(len(s)) if wm[w0 + k] >= 0), -1)
        sm.append(nsent[hit] if hit >= 0 else -1); w0 += len(s)
    for i, v in enumerate(sm):  # a sentence whose words all went: next one that stays
        if v == -1: sm[i] = next((x for x in sm[i + 1:] if x != -1), len(nu) - 1)
    return wm, sm, ow, nw


def clean(slug, n, msg, nb_first):
    b = [list(x) for x in msg['b']]
    log = []
    # "(1) Scripture Reading: ..." -> "(1)" + "Scripture Reading: ..."
    for i in range(min(len(b), 8)):
        m = re.match(r'^\s*\((\d+)\)\s+(Scripture Reading)', b[i][1])
        if b[i][0] == 'p' and m:
            b[i:i + 1] = [['p', f'({m.group(1)})'], ['p', b[i][1][m.start(2):]]]; break
    # untitled message whose title is a plain line before the Scripture Reading
    if b and b[0][0] == 'p' and len(b) > 1 and is_sr(txt(b[1][1])) and len(txt(b[0][1])) < 160 and not re.search(r'[.?!]$', txt(b[0][1])):
        b[0][0] = 'h'; log.append(('title from paragraph', txt(b[0][1])))
    # Genesis section heading shared by several messages, in front of the message's own title
    if len(b) > 1 and b[0][0] == 'h' and b[1][0] == 'h' and not labeled(txt(b[1][1])) and titlecase(txt(b[1][1])) \
            and txt(b[0][1]) in nb_first and not titlecase(txt(b[0][1])):
        b[0][0] = 'k'; log.append(('section kicker', txt(b[0][1])))
    out, heads, i, seen_sr, title_i = [], [], 0, False, None
    while i < len(b):
        t, h = b[i]; s = txt(h)
        nxt = txt(b[i + 1][1]) if i + 1 < len(b) else ''
        if t == 'k':
            out.append([t, h]); i += 1; continue
        if t == 'p' and partnum(s):
            if heads:
                j = heads[-1][0]
                out[j][1] += part_html(partnum(s)); heads[-1] = (j, heads[-1][1], partnum(s))
                log.append(('part number joined to heading', s))
            else:
                out.append(['s', h]); log.append(('part number line', s))
            i += 1; continue
        if t == 'p' and is_sr(s):
            seen_sr = True; out.append([t, h]); i += 1; continue
        if t == 'p' and re.fullmatch(r'\s*<b>.*</b>\s*', h) and i + 1 < len(b) and b[i + 1][0] == 'h' and norm(s) == norm(nxt):
            log.append(('dropped bold repeat of next heading', s)); i += 1; continue
        if t == 'p' and is_short(h, s) and title_i is not None and not seen_sr:  # "(A Parenthesis)", "Chapters 4—11"
            out.append(['s', h]); log.append(('short line under title', s)); i += 1; continue
        if t == 'h':
            pn = partnum(nxt)
            k = i + 1  # a part number can come after a short line: "Heading" / "1 Samuel 16—2 Samuel 1" / "(2)"
            while k < len(b) and b[k][0] == 'p' and is_short(b[k][1], txt(b[k][1])) and not partnum(txt(b[k][1])): k += 1
            pn_later = k < len(b) and (partnum(txt(b[k][1])) or is_sr(txt(b[k][1])))  # ...or the Scripture Reading
            dup = next((x for x in heads if x[1] == norm(s) and x[2] == pn), None)
            if title_i is not None and dup:
                log.append(('dropped repeated heading', s + (f' ({pn})' if pn else '')))
                i += 2 if pn else 1; continue
            if title_i is None and not labeled(s):
                title_i = len(out); out.append(['h', h]); heads.append((title_i, norm(s), None)); i += 1; continue
            if title_i is not None and not labeled(s) and not seen_sr and (titlecase(s) or pn or pn_later):
                out.append(['hs', h]); heads.append((len(out) - 1, norm(s), None)); i += 1; continue
        break
    rest = []
    for t, h in b[i:]:
        if t == 'p' and partnum(txt(h)) and rest and rest[-1][0] == 'h':  # a section heading's part number
            rest[-1][1] += part_html(partnum(txt(h))); log.append(('part number joined to heading', txt(h))); continue
        h2 = fix_caps(h, False) if t == 'h' else h
        if h2 != h: log.append(('all-caps heading', txt(h)))
        rest.append([t, h2])
    for x in out:
        if x[0] in ('h', 'hs'):
            x[1] = re.sub(r'\s\((\d+)\)$', lambda m: part_html(m.group(1)), x[1])  # "Title (2)" typed into the heading
            if x[1] != fix_caps(x[1], True): log.append(('all-caps heading', txt(x[1]))); x[1] = fix_caps(x[1], True)
    return out + rest, log, title_i


def main():
    report, stats, changed = [], {}, 0
    books = sorted(d for d in os.listdir(D) if os.path.isdir(os.path.join(D, d)))
    for slug in books:
        idx_p = f'{D}/{slug}/index.json'; meta = load(idx_p)
        msgs = {n: load(f'{D}/{slug}/{n}.json') for n in meta['nums']}
        first = {n: txt(m['b'][0][1]) if m['b'] else '' for n, m in msgs.items()}
        ti = {}
        for k, n in enumerate(meta['nums']):
            m = msgs[n]
            if 'fix' in m: continue
            nb = {first[x] for x in meta['nums'][max(0, k - 1):k + 2] if x != n}
            new, log, title_i = clean(slug, n, m, nb)
            # Jeremiah 11 repeats the series title where its own title belongs (Jer. 7-9, as in message 10)
            if slug == 'jeremiah' and n == 11 and len(new) > 1 and new[1][0] == 'hs' and norm(txt(new[1][1])) == norm(txt(new[0][1])):
                own = re.sub(r'\s*<span class="ls-n">.*', '', msgs[10]['b'][1][1]) if msgs[10]['b'][1][0] == 'h' else None
                own = own or txt(msgs[10]['b'][2][1])
                new[1][1] = own + part_html(2); log.append(('subtitle restored from message 10', txt(own)))
            if new == m['b']: continue
            # content check: every word is still there, in order, apart from the dropped repeats
            wm, sm, ow, nw = index_maps(m['b'], new)
            lost = list((collections.Counter(w.lower() for w in ow) - collections.Counter(w.lower() for w in nw)).elements())
            report.append((slug, n, log, lost))
            for a, _ in log: stats[a] = stats.get(a, 0) + 1
            m2 = dict(m); m2['b'] = new
            if title_i is not None and any(a in ('section kicker', 'title from paragraph', 'all-caps heading') for a, _ in log) \
                    and not re.search(r'\(\d+\)$', m['t']):
                t = re.sub(r'\s*\(\d+\)$', '', txt(re.sub(r'<span class="ls-n">.*?</span>', '', new[title_i][1])))
                m2['t'] = t; ti[str(n)] = t
            # always set: it marks the message as cleaned, and changes the file size so offline copies refresh
            m2['fix'] = {'v': 1, 'w': runs(wm), 's': runs(sm)}
            save(f'{D}/{slug}/{n}.json', m2); changed += 1
        if ti:
            meta['titles'].update(ti); save(idx_p, meta)
    for slug, n, log, lost in report:
        print(f'{slug} {n}')
        for a, s in log: print(f'    {a}: {s}')
        if lost: print(f'    words dropped: {" ".join(lost)}')
    print(f'\n{changed} messages changed', file=sys.stderr)
    for a, c in sorted(stats.items(), key=lambda x: -x[1]): print(f'  {c:5}  {a}', file=sys.stderr)


if __name__ == '__main__':
    main()
