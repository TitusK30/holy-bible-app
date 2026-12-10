"""Build original-language search index: lemmas list + Strong's -> occurrences.
Usage: python3 -I build_index.py <public/data>"""
import json, os, re, sys, unicodedata, glob
D = sys.argv[1]
books = json.load(open(f"{D}/books.json"))
base = lambda s: re.sub(r"[A-Za-z]$", "", s)
occ = {"G": {}, "H": {}}
for bi, b in enumerate(books):
    o = json.load(open(f"{D}/orig/{b['id']}.json"))["chapters"]
    for ci, ch in enumerate(o):
        for vi, ws in enumerate(ch):
            for w in ws:
                s = base(w[3])
                if not re.match(r"^[GH]\d+$", s): continue
                form = re.sub(r"[\s.,;:·;!?·׃־׀]+$", "", w[0])
                occ[s[0]].setdefault(s, []).append(f"{bi}.{ci+1}.{vi+1}.{form}")
def strip(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn").lower()
for L in "GH":
    lex = {}
    for f in glob.glob(f"{D}/lex/{L}*.json"):
        lex.update(json.load(open(f)))
    lemmas = []
    out = {}
    for s, refs in occ[L].items():
        e = lex.get(s) or next((v for k, v in lex.items() if base(k) == s), None)
        if not e: continue
        # dedupe by verse, keep first form per verse
        seen, keep = set(), []
        for r in refs:
            k = r.rsplit(".", 1)[0]
            if k in seen: continue
            seen.add(k); keep.append(r)
        out[s] = keep
        lemmas.append([s, e[0], e[1], e[3], len(keep), strip(e[1]).replace(".", "").replace("'", ""), strip(e[0])])
    lemmas.sort(key=lambda x: -x[4])
    json.dump(lemmas, open(f"{D}/idx/{L}-lemmas.json", "w") if os.makedirs(f"{D}/idx", exist_ok=True) is None else None, ensure_ascii=False, separators=(",", ":"))
    # split occurrences into chunks by number for lazy load
    chunks = {}
    for s, refs in out.items():
        chunks.setdefault(int(s[1:]) // 1000, {})[s] = refs
    for ci, d in chunks.items():
        json.dump(d, open(f"{D}/idx/{L}{ci}.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("ok")
