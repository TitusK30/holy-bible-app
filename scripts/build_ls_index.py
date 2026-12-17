#!/usr/bin/env python3
"""Lightweight full-text index of every Life-study message for the AI Chat: for each message its ~60 most
distinctive word stems with counts -> public/data/ls-index.json. Stemming/stop words must match src/chat.js (termsOf)."""
import json, math, re, glob, os, collections
STOP = set('a an and are as at be been but by can could did do does for from had has have he her him his how i if in into is it its me my not of on or our she should so than that the their them then there these they this to us was we were what when where which who whom whose why will with would you your about tell say says said according explain meaning mean means please give show find being any some more most much many'.split())
def stem(w):
    if len(w) > 5 and w.endswith('ing'): return w[:-3]
    if len(w) > 4 and w.endswith('ed'): return w[:-2]
    if len(w) > 3 and w.endswith('s') and not w.endswith('ss'): return w[:-1]
    return w
def terms(text):
    text = re.sub(r"[^a-z0-9’'\s-]", ' ', text.lower())
    out = []
    for w in text.split():
        w = w.strip("'’-")
        if len(w) > 2 and w not in STOP: out.append(stem(w))
    return out
def main():
    docs = []
    for f in sorted(glob.glob('public/data/ls/*/*.json')):
        slug, n = f.split('/')[-2], os.path.basename(f)[:-5]
        m = json.load(open(f))
        if 'b' not in m: continue
        txt = ' '.join(re.sub(r'<[^>]+>', ' ', html) for t, html in m['b'])
        docs.append((f'{slug}/{n}', collections.Counter(terms(txt))))
    N = len(docs); df = collections.Counter()
    for _, c in docs: df.update(c.keys())
    out = {'m': [], 't': []}
    for k, c in docs:
        top = sorted(c.items(), key=lambda x: -x[1] * math.log(N / df[x[0]]))[:60]
        out['m'].append(k); out['t'].append(' '.join(f'{t}:{v}' for t, v in top))
    json.dump(out, open('public/data/ls-index.json', 'w'), separators=(',', ':'))
    print(N, os.path.getsize('public/data/ls-index.json') // 1024, 'KB')

if __name__ == '__main__':
    main()
