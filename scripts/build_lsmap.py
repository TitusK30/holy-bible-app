"""Build public/data/ls-map.json from downloaded Life-study messages.
Each message's 'Scripture Reading' line gives its passage(s); chapters come from there.
Messages without one inherit the neighbouring message's chapter."""
import json, os, re, collections
D = "public/data"
books = json.load(open(f"{D}/books.json"))
names = {b["name"].lower(): b for b in books}
order = {b["id"]: i for i, b in enumerate(books)}
ORD = {"first": "1 ", "second": "2 ", "third": "3 "}
unk = set()
def slug_id(s):
    o = next((v for k, v in ORD.items() if re.search(r"(^|-)%s-" % k, s)), "")
    core = re.sub(r"^(the-)?((first|second|third)-)?(epistle-(of-paul-)?(to-(the-)?|of-)|gospel-according-to-)?", "", s)
    if core.startswith("acts"): core = "acts"
    n = (o + core.replace("-", " ")).strip()
    if n in names: return names[n]["id"]
    n2 = n.replace("psalm ", "psalms ")
    if n2 in names: return names[n2]["id"]
    unk.add(s); return None
LINK = re.compile(r'<a data-r="([^"]+)">([^<]*)</a>')
out = {"books": [], "chap": {}, "rng": {}, "slugs": {}}
for slug in sorted(os.listdir(f"{D}/ls")):
    ip = f"{D}/ls/{slug}/index.json"
    if not os.path.exists(ip): continue
    meta = json.load(open(ip)); span = {}
    if not meta["nums"]: continue  # e.g. 2 Samuel/2 Kings/2 Chronicles: covered by the "1" book's Life-study
    sid = names.get(slug.replace("-", " "))
    allowed = {"1-samuel": ["1Sa", "2Sa"], "1-kings": ["1Ki", "2Ki"], "1-chronicles": ["1Ch", "2Ch", "Ezr", "Neh", "Est"]}.get(slug) or ([sid["id"]] if sid else [])
    for n in meta["nums"]:
        m = json.load(open(f"{D}/ls/{slug}/{n}.json"))
        sr = next((b[1] for b in m["b"][:6] if b[0] == "p" and b[1].lower().startswith("scripture reading")), "")
        rs = {}
        for b in m["b"]:
            for sl in set(re.findall(r'data-r="([^/"]+)/', b[1])):
                k = slug_id(sl)
                if k: out["slugs"][sl] = k
        links = LINK.findall(sr)
        for path, txt in links:
            parts = path.split("/")
            bid = slug_id(parts[0])
            if not bid: continue
            out["slugs"][parts[0]] = bid
            if bid not in allowed: continue
            try: c1 = int(parts[1])
            except: continue
            c2 = c1
            m2 = re.search(r"[-–—]\s*(\d+):\d+", txt)
            if m2: c2 = int(m2.group(1))
            elif ":" not in txt:
                m3 = re.search(r"(\d+)\s*[-–—]\s*(\d+)\s*$", txt)
                if m3: c2 = int(m3.group(2))
            mx = next(b["chapters"] for b in books if b["id"] == bid)
            if c2 < c1 or c2 > mx: c2 = c1
            a = rs.get(bid, [c1, c2]); rs[bid] = [min(a[0], c1), max(a[1], c2)]
        if rs: span[n] = [[k, v[0], v[1]] for k, v in rs.items()]
    nums = meta["nums"]; filled = []; low = []
    if not span and nums:  # no 'Scripture Reading' lines: infer chapters from the references inside the text
        hist = {}; tot = collections.Counter()
        for n in nums:
            m = json.load(open(f"{D}/ls/{slug}/{n}.json")); h = collections.Counter()
            for b in m["b"]:
                for path, _ in re.findall(r'<a data-r="([^"]+)">([^<]*)</a>', b[1]):
                    parts = path.split("/"); bid = slug_id(parts[0])
                    if bid and parts[1].isdigit(): h[(bid, int(parts[1]))] += 1; tot[bid] += 1
            hist[n] = h
        if tot:
            own = tot.most_common(1)[0][0]; C = next(b["chapters"] for b in books if b["id"] == own)
            cnt = {n: [hist[n][(own, c)] for c in range(1, C + 1)] for n in nums}
            sc = {n: [3 * cnt[n][c] + 0.5 * ((cnt[n][c - 1] if c else 0) + (cnt[n][c + 1] if c + 1 < C else 0)) for c in range(C)] for n in nums}
            INF = -1e9; best = [[INF] * C for _ in nums]; arg = [[0] * C for _ in nums]
            for j, n in enumerate(nums):
                run, ra = INF, 0
                for c in range(C):
                    if j == 0: best[j][c] = sc[n][c]; continue
                    if best[j - 1][c] > run: run, ra = best[j - 1][c], c
                    best[j][c] = run + sc[n][c]; arg[j][c] = ra
            c = max(range(C), key=lambda x: best[-1][x]); path = []
            for j in range(len(nums) - 1, -1, -1): path.append(c); c = arg[j][c]
            path.reverse()
            for j, n in enumerate(nums):
                a = path[j] + 1; b2 = max(a, path[j + 1]) if j + 1 < len(nums) and path[j + 1] + 1 > a + 1 else a
                span[n] = [[own, a, min(b2, C)]]
                nown = sum(cnt[n]); share = cnt[n][path[j]] / nown if nown else 0
                if nown < 4 or share < 0.3: low.append(n)
    mapped = [n for n in nums if n in span]
    for n in nums:
        if n in span: continue
        pv = max((q for q in mapped if q < n), default=None); nx = min((q for q in mapped if q > n), default=None)
        if pv is not None and nx is not None and span[pv][0][0] == span[nx][0][0] and span[pv][-1][2] >= span[nx][0][1] - 1 and span[nx][0][1] - span[pv][-1][2] <= 1:
            e = span[pv][-1][2]; span[n] = [[span[pv][0][0], e, e]]; filled.append(n)
    for n, rr in span.items():
        for bid, a, b in rr:
            for c in range(a, b + 1):
                out["chap"].setdefault(bid, {}).setdefault(str(c), []).append([slug, n])
    out["rng"][slug] = {str(n): span[n] for n in nums if n in span}
    first = min((order[r[0][0]] for r in span.values()), default=999)
    out["books"].append({"slug": slug, "title": meta["title"], "nums": nums, "first": first,
                         "titles": {str(k): v for k, v in meta["titles"].items()},
                         "unmapped": [n for n in nums if n not in span], "low": low, "inferred": sorted(filled)})
out["books"].sort(key=lambda b: (b["first"], b["slug"]))
for bid in out["chap"]:
    for c in out["chap"][bid]:
        out["chap"][bid][c].sort(key=lambda x: (x[0], x[1]))
json.dump(out, open(f"{D}/ls-map.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("books", len(out["books"]), "messages", sum(len(b["nums"]) for b in out["books"]),
      "inferred", sum(len(b["inferred"]) for b in out["books"]), "unmapped", sum(len(b["unmapped"]) for b in out["books"]), "unknown slugs", sorted(unk), "low-confidence", sum(len(b["low"]) for b in out["books"]))
