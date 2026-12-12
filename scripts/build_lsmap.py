"""Build public/data/ls-map.json: which Bible chapter(s) each Life-study message covers.

How a message gets its chapters (audited 2026-12-12, all 1,984 messages):
  1. Its own "Scripture Reading" line, when that names chapters of the book being studied. Each passage keeps its
     own chapter range (Exo. 28:1-43; 39:1-31 -> chapters 28 and 39, not 28-39). Short side references (a verse or
     two that the message itself hardly mentions) are dropped, except the first passage, which always counts.
  2. Otherwise the references inside the message: bare "3:16" style references and "chapter 5" count for the
     book being studied, references in the first paragraphs and headings count extra; the busiest chapter wins,
     with neighbouring chapters that are nearly as busy.
  3. scripts/ls-map-review.txt overrides both, message by message. It holds every decision made by reading the
     messages (introductions -> chapter 1, topical messages -> no chapter, books without Scripture Reading lines).
Run: python3 scripts/build_lsmap.py
"""
import json, re, os, collections, html as H
D = "public/data"
books = json.load(open(f"{D}/books.json"))
NCH = {b["id"]: b["chapters"] for b in books}
A = {}
def add(bid, *names):
    for n in names: A[re.sub(r"\s+", "", n.lower())] = bid; ORIG.add(n.lower())
ORIG = set()
full = {b["id"]: b["name"] for b in books}
for bid, nm in full.items(): add(bid, nm)
add("Gen", "Gen"); add("Exo", "Exo", "Exod"); add("Lev", "Lev"); add("Num", "Num"); add("Deu", "Deut", "Deu")
add("Jos", "Josh"); add("Jdg", "Judg"); add("Rut", "Ruth")
for o, w in (("1", "First"), ("2", "Second"), ("3", "Third")):
    add(o + "Sa", f"{o} Sam", f"{w} Samuel", f"{o} Samuel") if o != "3" else None
    add(o + "Ki", f"{o} Kings", f"{w} Kings", f"{o} Kgs") if o != "3" else None
    add(o + "Ch", f"{o} Chron", f"{w} Chronicles", f"{o} Chr") if o != "3" else None
    add(o + "Co", f"{o} Cor", f"{w} Corinthians") if o != "3" else None
    add(o + "Th", f"{o} Thes", f"{o} Thess", f"{w} Thessalonians") if o != "3" else None
    add(o + "Ti", f"{o} Tim", f"{w} Timothy") if o != "3" else None
    add(o + "Pe", f"{o} Pet", f"{w} Peter") if o != "3" else None
    add(o + "Jn", f"{o} John", f"{w} John")
add("Ezr", "Ezra"); add("Neh", "Neh"); add("Est", "Esth", "Est"); add("Psa", "Psa", "Psalm", "Psalms", "Ps"); add("Pro", "Prov")
add("Ecc", "Eccl", "Eccles"); add("Sng", "S.S", "S. S", "Song of Songs", "Song of Solomon", "Song"); add("Isa", "Isa"); add("Jer", "Jer")
add("Lam", "Lam"); add("Ezk", "Ezek"); add("Dan", "Dan"); add("Hos", "Hosea", "Hos"); add("Jol", "Joel"); add("Amo", "Amos")
add("Oba", "Obad"); add("Jon", "Jonah"); add("Mic", "Micah", "Mic"); add("Nam", "Nahum", "Nah"); add("Hab", "Hab"); add("Zep", "Zeph")
add("Hag", "Hag"); add("Zec", "Zech"); add("Mal", "Mal"); add("Mat", "Matt", "Mat"); add("Mrk", "Mark"); add("Luk", "Luke")
add("Jhn", "John"); add("Act", "Acts"); add("Rom", "Rom"); add("Gal", "Gal"); add("Eph", "Eph"); add("Php", "Phil")
add("Col", "Col"); add("Tit", "Titus"); add("Phm", "Philem", "Phlm"); add("Heb", "Heb"); add("Jas", "James", "Jas"); add("Jud", "Jude")
add("Rev", "Rev")
names = sorted(ORIG, key=len, reverse=True)
def pat(n):
    p = ""
    for ch in n:
        p += r"\s*" if ch == " " else re.escape(ch) + (r"\s*" if ch in ".0123456789" else "")
    return p
BOOK = r"(?<![A-Za-z])(" + "|".join(pat(n) for n in names) + r")\.?\s*(?=\d)"
NUM = r"(\d{1,3})(?::(\d{1,3})[a-z]?)?(?:\s*[-–—]\s*(\d{1,3})(?::(\d{1,3})[a-z]?)?)?"
REF = re.compile(BOOK + NUM, re.I)
ITEM = re.compile(r"\s*(?:[,;]|\band\b|\bcf\.)\s*" + NUM + r"(?!\s*(?:Sam|Kings|Kgs|Chron|Chr|Cor|Thes|Tim|Pet|John)\b)")
BARE = re.compile(r"(?<![\w:.\-–—/])(\d{1,3}):(\d{1,3})[a-z]?(?:\s*[-–—]\s*(\d{1,3})(?::(\d{1,3}))?)?")
WORDS = {w: i + 1 for i, w in enumerate("one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split())}
for t, v in (("twenty", 20), ("thirty", 30), ("forty", 40), ("fifty", 50)):
    WORDS[t] = v
    for w, i in list(WORDS.items())[:9]:
        WORDS[f"{t}-{w}"] = v + i
NW = r"(\d{1,3}|" + "|".join(sorted(WORDS, key=len, reverse=True)) + r")"
CHAP = re.compile(r"\bchapters?\s+" + NW + r"(?:\s*(?:through|to|-|–|—|and)\s*" + NW + r")?", re.I)
def num(x): return int(x) if x.isdigit() else WORDS.get(x.lower())

def own_of(slug):
    return {"1-samuel": ["1Sa", "2Sa"], "1-kings": ["1Ki", "2Ki"], "1-chronicles": ["1Ch", "2Ch"], "song-of-songs": ["Sng"]}.get(slug) or [next(b["id"] for b in books if b["name"].lower().replace(" ", "-") == slug)]

def parse(text, own, cur):
    """Return list of (bid, c1, c2, kind) for refs in plain text. cur = [current own book]."""
    out = []; taken = []
    for m in REF.finditer(text):
        bid = A[re.sub(r"\s+", "", m.group(1).lower())]
        def rec(g, bid=bid):
            c1 = int(g[0]); c2 = int(g[2]) if g[2] and (g[3] or not g[1]) else c1
            if bid == "Psa" or NCH.get(bid, 0) == 1:
                pass
            if NCH.get(bid, 0) == 1 and g[1] is None: return  # Jude 5 etc = verse
            if c2 < c1: c2 = c1
            if g[1] is None: nv = 30 * (c2 - c1 + 1)
            elif g[3]: nv = 30 * (c2 - c1) + 10
            elif g[2]: nv = max(1, int(g[2]) - int(g[1]) + 1)
            else: nv = 1
            out.append((bid, c1, min(c2, NCH.get(bid, c2)), "ref", nv))
        rec(m.groups()[1:])
        if bid in own: cur[0] = bid
        e = m.end(); last_had_colon = m.group(3) is not None
        while True:
            it = ITEM.match(text, e)
            if not it: break
            g = it.groups()
            if g[1] is None and last_had_colon and not g[3]:
                e = it.end(); continue  # ", 5" = another verse of same chapter
            rec(g); last_had_colon = g[1] is not None or last_had_colon; e = it.end()
        taken.append((m.start(), e))
    def free(i): return not any(a <= i < b for a, b in taken)
    for m in BARE.finditer(text):
        if not free(m.start()): continue
        c1 = int(m.group(1)); c2 = int(m.group(3)) if m.group(3) and m.group(4) else c1
        nv = 30 * (c2 - c1) + 10 if m.group(4) else (max(1, int(m.group(3)) - int(m.group(2)) + 1) if m.group(3) else 1)
        out.append((cur[0], c1, max(c1, c2), "bare", nv))
    for m in CHAP.finditer(text):
        tail = text[m.end():m.end() + 25]; head = text[max(0, m.start() - 25):m.start()]
        if re.search(r"^\s*of\s+(the\s+)?(book\s+of\s+)?[A-Z1-3]", tail) and not re.search(r"^\s*of\s+(this|the)\s+(book|chapter)", tail): continue
        a = num(m.group(1)); b = num(m.group(2)) if m.group(2) else a
        if not a: continue
        out.append((cur[0], a, max(a, b or a), "chap", 0))
    return out

def features():
    out = {}
    for slug in sorted(os.listdir(f"{D}/ls")):
        meta = json.load(open(f"{D}/ls/{slug}/index.json"))
        if not meta["nums"]: continue
        own = own_of(slug); res = {}
        for n in meta["nums"]:
            msg = json.load(open(f"{D}/ls/{slug}/{n}.json")); cur = [own[0]]
            srtxt = ""; sr = []; ih = collections.Counter(); pc = 0; hist = collections.Counter(); chw = collections.Counter(); heads = []
            for i, (t, h) in enumerate(msg["b"]):
                t = "h" if t in ("h", "hs", "k") else "p"  # title block types (clean_ls_headers.py) count as headings/paragraphs
                plain = H.unescape(re.sub(r"<[^>]+>", "", h)).replace("\xa0", " ")
                refs = parse(plain, own, cur)
                if t == "h": heads.append(plain[:90])
                if i < 6 and t == "p" and not srtxt and "scripture reading" in plain.lower()[:60]:
                    k = plain.lower().index("scripture reading")
                    pre = plain[:k]
                    plain = plain[k:]; refs = parse(plain, own, [own[0]])
                    if not any(r[0] in own for r in refs): refs += [r for r in parse(pre, own, [own[0]]) if r[3] == "ref"]
                    srtxt = plain[:300]
                    sr = [[b, a, c, nv] for b, a, c, k, nv in refs if b in own and k != "chap"]
                    continue
                if t == "p" and plain.strip() and not re.fullmatch(r"\s*\(\d+\)\s*", plain): pc += 1
                for b, a, c, k, nv in refs:
                    if b not in own: continue
                    if t == "p" and pc <= 2 and c - a < 3:
                        for x in range(a, c + 1):
                            if x <= NCH[b]: ih[f"{b}.{x}"] += 1
                    w = (3.0 if k == "chap" else 1.0) * (2 if t == "h" else 1)
                    L = c - a + 1
                    for x in range(a, c + 1):
                        if x <= NCH[b]: (chw if k == "chap" else hist)[f"{b}.{x}"] += w / L if L > 3 else w
            res[str(n)] = {"t": meta["titles"].get(str(n), ""), "sr": sr, "srtxt": srtxt, "hist": dict(hist), "chw": dict(chw), "ih": dict(ih), "heads": heads[:12], "len": sum(len(b[1]) for b in msg["b"])}
        out[slug] = {"own": own, "msgs": res}
    return out

def axis(own): return [f"{b}.{c}" for b in own for c in range(1, NCH[b] + 1)]
def groups(idx):
    idx = sorted(set(idx)); g = []
    for i in idx:
        if g and i == g[-1][-1] + 1: g[-1].append(i)
        else: g.append([i])
    return g

def propose(B):
    ax = axis(B["own"]); pos = {k: i for i, k in enumerate(ax)}; res = {}
    for n, m in B["msgs"].items():
        s = [0.0] * len(ax); srw = [0.0] * len(ax); forced = set()
        for k, v in m["hist"].items(): s[pos[k]] += v
        for k, v in m["chw"].items(): s[pos[k]] += v
        for k, v in m.get("ih", {}).items(): s[pos[k]] += 4 * v
        for i, (b, a, c, nv) in enumerate(m["sr"]):
            w = (4 + min(nv, 30) / 2) * (1.5 if i == 0 else 1)
            for x in range(a, min(c, NCH[b]) + 1):
                srw[pos[f"{b}.{x}"]] += w / (1 if c - a < 3 else (c - a + 1) / 3)
                if i == 0 and c > a: forced.add(pos[f"{b}.{x}"])
        tot = [s[i] + srw[i] for i in range(len(ax))]
        T = sum(tot)
        if T == 0: res[n] = []; continue
        p = max(range(len(ax)), key=lambda i: tot[i]); P = tot[p]
        S = {p} | forced
        lo = min(S); hi = max(S)
        while lo > 0 and tot[lo - 1] >= 0.35 * P: lo -= 1
        while hi < len(ax) - 1 and tot[hi + 1] >= 0.35 * P: hi += 1
        S |= set(range(lo, hi + 1))
        for i in range(len(ax)):
            if i not in S and srw[i] > 0 and tot[i] >= 0.6 * P: S.add(i)
        src = "body"
        if m["sr"] and any(pos.get(f"{b}.{a}") is not None for b, a, c, nv in m["sr"]):  # rule A: the message's own Scripture Reading decides; drop short side references
            src = "sr"; sv = collections.Counter(); first = set()
            for i, (b, a, c, nv) in enumerate(m["sr"]):
                for x in range(a, min(c, NCH[b]) + 1):
                    sv[pos[f"{b}.{x}"]] += nv if c == a else 30
                    if i == 0: first.add(pos[f"{b}.{x}"])
            mx = max(sv[i] + s[i] for i in sv)
            S = {i for i in sv if i in first or sv[i] >= 4 or sv[i] + s[i] >= 0.35 * mx or len(ax) <= 6}
            for a_ in sorted(S):  # fill a gap when every chapter in it is in the Scripture Reading too
                nxt = min([x for x in S if x > a_], default=None)
                if nxt and nxt - a_ > 1 and all(x in sv for x in range(a_ + 1, nxt)): S |= set(range(a_ + 1, nxt))
        res[n] = sorted(S)
    out = {}
    for n, S in res.items():
        sp = []
        for g in groups(S):
            parts = collections.OrderedDict()
            for i in g: parts.setdefault(ax[i].split(".")[0], []).append(int(ax[i].split(".")[1]))
            for b, cs in parts.items(): sp.append([b, min(cs), max(cs)])
        out[n] = sp
    return out

def review(path, books_own):
    """'[slug]' then lines 'msgs: chapters', e.g. '7-10: 1', '25: 2,4', '31: 1Sa 31, 2Sa 1', '19: -'."""
    rv = {}; slug = None
    for line in open(path, encoding="utf-8"):
        line = line.split("#", 1)[0].strip()
        if not line: continue
        m = re.fullmatch(r"\[(.+)\]", line)
        if m: slug = m.group(1); rv.setdefault(slug, {}); continue
        msgs, spec = [x.strip() for x in line.split(":", 1)]
        a, _, b = msgs.partition("-"); own = books_own[slug]
        sp = []
        if spec != "-":
            for part in spec.split(","):
                part = part.strip(); mm = re.fullmatch(r"(?:([1-3]?[A-Z][a-z]{1,2})\s+)?(\d+)(?:-(\d+))?", part)
                assert mm, (slug, line)
                bk = mm.group(1) or (sp[-1][0] if sp else own[0]); c1 = int(mm.group(2)); c2 = int(mm.group(3) or c1)
                assert bk in own and 1 <= c1 <= c2 <= NCH[bk], (slug, line)
                sp.append([bk, c1, c2])
        for n in range(int(a), int(b or a) + 1): rv[slug][str(n)] = sp
    return rv

# Links inside messages name books by slug ("the-gospel-according-to-john"); the app needs slug -> book id.
names = {b["name"].lower(): b for b in books}
ORDW = {"first": "1 ", "second": "2 ", "third": "3 "}
def slug_id(s):
    o = next((v for k, v in ORDW.items() if re.search(r"(^|-)%s-" % k, s)), "")
    core = re.sub(r"^(the-)?((first|second|third)-)?(epistle-(of-paul-)?(to-(the-)?|of-)|gospel-according-to-)?", "", s)
    if core.startswith("acts"): core = "acts"
    n = (o + core.replace("-", " ")).strip()
    if n in names: return names[n]["id"]
    n2 = n.replace("psalm ", "psalms ")
    return names[n2]["id"] if n2 in names else None

if __name__ == "__main__":
    F = features()
    RV = review(os.path.join(os.path.dirname(__file__), "ls-map-review.txt"), {s: v["own"] for s, v in F.items()})
    order = {b["id"]: i for i, b in enumerate(books)}
    out = {"books": [], "chap": {}, "rng": {}, "slugs": {}}
    for slug in sorted(os.listdir(f"{D}/ls")):
        for n in json.load(open(f"{D}/ls/{slug}/index.json"))["nums"]:
            for sl in {x for _, h in json.load(open(f"{D}/ls/{slug}/{n}.json"))["b"] for x in re.findall(r'data-r="([^/"]+)/', h)}:
                k = slug_id(sl)
                if k: out["slugs"][sl] = k
    nrev = 0
    for slug, B in F.items():
        meta = json.load(open(f"{D}/ls/{slug}/index.json")); nums = meta["nums"]
        span = propose(B)
        for n, sp in RV.get(slug, {}).items():
            assert n in span, (slug, n)
            span[n] = sp; nrev += 1
        for n in nums:
            for bid, a, b in span[str(n)]:
                for c in range(a, b + 1):
                    out["chap"].setdefault(bid, {}).setdefault(str(c), []).append([slug, n])
        out["rng"][slug] = {str(n): span[str(n)] for n in nums if span[str(n)]}
        first = min((order[r[0][0]] for r in span.values() if r), default=999)
        out["books"].append({"slug": slug, "title": meta["title"], "nums": nums, "first": first,
                             "titles": {str(k): v for k, v in meta["titles"].items()},
                             "unmapped": [n for n in nums if not span[str(n)]]})
    out["books"].sort(key=lambda b: (b["first"], b["slug"]))
    for bid in out["chap"]:
        for c in out["chap"][bid]:
            out["chap"][bid][c].sort(key=lambda x: (x[0], x[1]))
    json.dump(out, open(f"{D}/ls-map.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print("books", len(out["books"]), "messages", sum(len(b["nums"]) for b in out["books"]), "reviewed", nrev,
          "without a chapter", sum(len(b["unmapped"]) for b in out["books"]))
