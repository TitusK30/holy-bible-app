# Parse gzipped note pages -> public/data/notes/<Book>.json
# Format: {"<c>:<v>": [{"m":"1a","w":"In","r":"<refs html>","t":"<note html>"}]}
import json, os, re, sys, gzip, html as H
REPO, RAW = sys.argv[1], sys.argv[2]
books = json.load(open(os.path.join(REPO, 'public/data/books.json')))
slug2id = {s: b for b, s in json.load(open(os.path.join(RAW, 'slugs.json'))).items()}
OUT = os.path.join(REPO, 'public/data/notes'); os.makedirs(OUT, exist_ok=True)
def fix_links(s):
    def rep(m):
        href, label = m.group(1), m.group(2)
        mm = re.match(r'/bible/([a-z-]+)/(\d+)/(?:#(\d+))?', href)
        if mm and mm.group(1) in slug2id:
            return f'<a data-r="{slug2id[mm.group(1)]}.{mm.group(2)}.{mm.group(3) or 1}">{label}</a>'
        mm = re.match(r'/note/([a-z-]+)/(\d+)/#(\w+)', href)
        if mm and mm.group(1) in slug2id:
            return f'<a data-n="{slug2id[mm.group(1)]}.{mm.group(2)}.{mm.group(3)}">{label}</a>'
        return label
    s = re.sub(r'<a [^>]*href="([^"]*)"[^>]*>(.*?)</a>', rep, s, flags=re.S)
    s = re.sub(r'<(?!/?(?:a|i|b|em|strong|sup|sub|p|br)\b)[^>]*>', '', s)   # whitelist tags
    s = re.sub(r'<(i|b|em|strong|sup|sub|p|br)\s[^>]*>', r'<\1>', s)
    s = s.replace('&nbsp;', ' ')
    return re.sub(r'\s+', ' ', s).strip()
tot_n = tot_r = 0; missing = []
for b in books:
    data = {}
    for c in range(1, b['chapters'] + 1):
        p = os.path.join(RAW, f"{b['id']}_{c}.html.gz")
        if not os.path.exists(p): missing.append(f"{b['id']} {c}"); continue
        h = gzip.open(p).read().decode('utf-8', 'ignore')
        for li in re.findall(r'<li class="jNote" data-anchor="([^"]+)">(.*?)</li>', h, re.S):
            anchor, body = li
            m = re.match(r'(\d+)_(\d+)_(\w+)', anchor)
            if not m: continue
            ch, v, mark = m.groups()
            w = re.search(r'</sup>\s*<b>(.*?)</b>', body, re.S)
            r = re.search(r'<div class="reference">(.*?)</div>', body, re.S)
            t = re.search(r'<div class="text">(.*?)</div>\s*$', body, re.S) or re.search(r'<div class="text">(.*)', body, re.S)
            e = {'m': mark, 'w': H.unescape(re.sub('<[^>]+>', '', w.group(1))).strip() if w else ''}
            if r: e['r'] = fix_links(r.group(1)); tot_r += 1
            if t:
                tt = fix_links(t.group(1))
                if tt: e['t'] = tt; tot_n += 1
            data.setdefault(f'{int(ch)}:{int(v)}', []).append(e)
    if data:
        json.dump(data, open(os.path.join(OUT, b['id'] + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'notes={tot_n} refs={tot_r} missing_chapters={len(missing)}', missing[:5])
