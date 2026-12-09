"""Build compact JSON data for the app from STEPBible (CC BY 4.0) and the public-domain KJV.
Usage: python3 -I build_data.py <step-data-dir> <kjv-json-dir> <out-dir>"""
import json, os, re, sys, glob, html

STEP, KJV, OUT = sys.argv[1:4]

BOOKS = [  # id, name, kjv-file id, testament
 ("Gen","Genesis","Gen"),("Exo","Exodus","Exo"),("Lev","Leviticus","Lev"),("Num","Numbers","Num"),("Deu","Deuteronomy","Deu"),
 ("Jos","Joshua","Jos"),("Jdg","Judges","Jdg"),("Rut","Ruth","Rth"),("1Sa","1 Samuel","1Sa"),("2Sa","2 Samuel","2Sa"),
 ("1Ki","1 Kings","1Ki"),("2Ki","2 Kings","2Ki"),("1Ch","1 Chronicles","1Ch"),("2Ch","2 Chronicles","2Ch"),("Ezr","Ezra","Ezr"),
 ("Neh","Nehemiah","Neh"),("Est","Esther","Est"),("Job","Job","Job"),("Psa","Psalms","Psa"),("Pro","Proverbs","Pro"),
 ("Ecc","Ecclesiastes","Ecc"),("Sng","Song of Songs","Sng"),("Isa","Isaiah","Isa"),("Jer","Jeremiah","Jer"),("Lam","Lamentations","Lam"),
 ("Ezk","Ezekiel","Eze"),("Dan","Daniel","Dan"),("Hos","Hosea","Hos"),("Jol","Joel","Joe"),("Amo","Amos","Amo"),
 ("Oba","Obadiah","Oba"),("Jon","Jonah","Jon"),("Mic","Micah","Mic"),("Nam","Nahum","Nah"),("Hab","Habakkuk","Hab"),
 ("Zep","Zephaniah","Zep"),("Hag","Haggai","Hag"),("Zec","Zechariah","Zec"),("Mal","Malachi","Mal"),
 ("Mat","Matthew","Mat"),("Mrk","Mark","Mar"),("Luk","Luke","Luk"),("Jhn","John","Jhn"),("Act","Acts","Act"),
 ("Rom","Romans","Rom"),("1Co","1 Corinthians","1Co"),("2Co","2 Corinthians","2Co"),("Gal","Galatians","Gal"),("Eph","Ephesians","Eph"),
 ("Php","Philippians","Phl"),("Col","Colossians","Col"),("1Th","1 Thessalonians","1Th"),("2Th","2 Thessalonians","2Th"),
 ("1Ti","1 Timothy","1Ti"),("2Ti","2 Timothy","2Ti"),("Tit","Titus","Tit"),("Phm","Philemon","Phm"),("Heb","Hebrews","Heb"),
 ("Jas","James","Jas"),("1Pe","1 Peter","1Pe"),("2Pe","2 Peter","2Pe"),("1Jn","1 John","1Jo"),("2Jn","2 John","2Jo"),
 ("3Jn","3 John","3Jo"),("Jud","Jude","Jde"),("Rev","Revelation","Rev"),
]
NT_START = 39

def wjson(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))

# ---------- English text (KJV, public domain) ----------
books_meta = []
for i, (bid, name, kid) in enumerate(BOOKS):
    raw = open(os.path.join(KJV, kid + ".json"), encoding="utf-8").read()
    vmap = {}
    for m in re.finditer(r'"' + re.escape(kid) + r'\|(\d+)\|(\d+)":\s*\{\s*"en":\s*"((?:[^"\\]|\\.)*)"', raw):
        vmap.setdefault(int(m.group(1)), {})[int(m.group(2))] = json.loads('"' + m.group(3) + '"').strip()
    chapters = [[vmap[c][v] for v in sorted(vmap[c])] for c in sorted(vmap)]
    for c in sorted(vmap):
        assert sorted(vmap[c]) == list(range(1, len(vmap[c]) + 1)), (bid, c)
    wjson(f"{OUT}/text/kjv/{bid}.json", {"book": bid, "chapters": chapters})
    books_meta.append({"id": bid, "name": name, "chapters": len(chapters), "t": "NT" if i >= NT_START else "OT"})
wjson(f"{OUT}/books.json", books_meta)

# ---------- Original language (STEPBible TAGNT / TAHOT) ----------
REF = re.compile(r"^([1-3A-Z][A-Za-z0-9]{2})\.(\d+)\.(\d+)(?:\[(\d+)\.(\d+)\])?[^#]*#(\d+)=(\S+)")
orig = {}  # book -> {ch -> {v -> [words]}}

def norm_strong(s):
    m = re.match(r"([GH])0*(\d+)([A-Za-z]?)", s)
    return (m.group(1) + m.group(2) + m.group(3)) if m else s

def add(book, c, v, w):
    if v == 0: v = 1  # psalm superscriptions -> verse 1
    orig.setdefault(book, {}).setdefault(c, {}).setdefault(v, []).append(w)

for f in sorted(glob.glob(os.path.join(STEP, "TAGNT*.txt"))):
    for line in open(f, encoding="utf-8"):
        m = REF.match(line)
        if not m: continue
        col = line.rstrip("\n").split("\t")
        book, c, v = m.group(1), int(m.group(4) or m.group(2)), int(m.group(5) or m.group(3))
        eds = col[5]
        na, tr = "NA28" in eds or "NA27" in eds, "TR" in eds
        if not (na or tr): continue
        gk = col[1]; mm = re.match(r"(.*?)\s*\((.*)\)\s*$", gk)
        word, translit = (mm.group(1), mm.group(2)) if mm else (gk, "")
        st, _, morph = col[3].partition("=")
        lemma, _, lgloss = col[4].partition("=")
        alts = [norm_strong(x) for x in re.findall(r"[GH]\d+[A-Z]?", col[13] if len(col) > 13 else "")]
        w = [word, translit, col[2].strip(), norm_strong(st), morph, 0 if (na and tr) else (1 if na else 2)]
        if alts: w.append(alts)
        add(book, c, v, w)

for f in sorted(glob.glob(os.path.join(STEP, "TAHOT*.txt"))):
    for line in open(f, encoding="utf-8"):
        m = REF.match(line)
        if not m: continue
        typ = m.group(7)
        if typ.startswith("X"): continue
        col = line.rstrip("\n").split("\t")
        book, c, v = m.group(1), int(m.group(2)), int(m.group(3))
        heb = col[1].replace("/", "").replace("\\", "")
        strongs = col[4]
        root = re.search(r"\{([^}]+)\}", strongs)
        main = norm_strong(root.group(1) if root else strongs.split("/")[0])
        others = [norm_strong(x) for x in re.findall(r"H\d+[A-Z]?", strongs) if norm_strong(x) != main]
        lang = "A" if col[5].startswith("A") else "H"   # Aramaic morph codes begin with A
        w = [heb, col[2].replace("/", ""), col[3].replace("/ ", " ").replace("/", " ").strip(), main, col[5], 0 if lang == "H" else 3]
        if others: w.append(others)
        add(book, c, v, w)

for bid, *_ in BOOKS:
    b = orig.get(bid, {})
    maxc = max(b) if b else 0
    chapters = []
    for c in range(1, maxc + 1):
        vs = b.get(c, {})
        maxv = max(vs) if vs else 0
        chapters.append([vs.get(v, []) for v in range(1, maxv + 1)])
    wjson(f"{OUT}/orig/{bid}.json", {"book": bid, "chapters": chapters})

# ---------- Lexicons ----------
def clean_def(s):
    s = re.sub(r"<ref='[^']*'>([^<]*)</ref>", r"\1", s)
    s = re.sub(r"<(?!/?(b|i|br|BR)\b)[^>]+>", "", s)
    s = s.replace("<BR />", "<br>").replace("<BR>", "<br>").replace("__", "")
    return s.strip()

for lang, fn in (("G", "TBESG"), ("H", "TBESH")):
    path = glob.glob(os.path.join(STEP, "..", "Lexicons", fn + "*.txt"))[0]
    lex = {}
    for line in open(path, encoding="utf-8"):
        col = line.rstrip("\n").split("\t")
        if len(col) < 8 or not re.match(r"^[GH]\d", col[0]): continue
        key = norm_strong(col[1].split("=")[0].strip())
        lex[key] = [col[3], col[4], col[5], col[6], clean_def(col[7])]
        base = norm_strong(col[0].strip())
        lex.setdefault(base, lex[key])
    # split into chunks of 500 numbers for lazy loading
    chunks = {}
    for k, val in lex.items():
        n = int(re.match(r"[GH](\d+)", k).group(1))
        chunks.setdefault(n // 500, {})[k] = val
    for ci, d in chunks.items():
        wjson(f"{OUT}/lex/{lang}{ci}.json", d)
print("ok", len(books_meta), "books")
