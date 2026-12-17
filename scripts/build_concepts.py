#!/usr/bin/env python3
"""Concept index for AI Chat: word vectors learned from the app's own text (Bible, footnotes, Life-study) by
PPMI co-occurrence + truncated SVD (latent semantic analysis). Lets Chat widen a question to related words on the device
("Trinity" -> Father, Son, Spirit, divine, ...). -> public/data/concepts.json {v:[terms], d, e: base64 int8 matrix}.
Tokenizing/stemming must match src/chat.js termsOf. Needs numpy + scipy."""
import json, re, glob, base64, collections, sys
import numpy as np
from scipy import sparse
from scipy.sparse.linalg import svds
sys.path.insert(0, 'scripts')
from build_ls_index import STOP, stem  # noqa  (module guard below keeps import cheap)

def terms(text):
    text = re.sub(r"[^a-z0-9’'\s-]", ' ', text.lower())
    out = []
    for w in text.split():
        w = w.strip("'’-")
        if len(w) > 2 and w not in STOP: out.append(stem(w))
    return out
strip = lambda h: re.sub(r'<[^>]+>', ' ', h)

chunks = []
def add(tokens, size=30):
    for i in range(0, len(tokens), size):
        c = tokens[i:i + size]
        if len(c) >= 4: chunks.append(c)

rv = json.load(open('public/data/rv/recovery-version.rv.json'))['books']
for b in rv.values():
    for ch in b['chapters']:
        for v in ch: add(terms(re.sub(r'\[[GH]\d+\]', ' ', strip(v))))
for f in glob.glob('public/data/notes/*.json'):
    for arr in json.load(open(f)).values():
        for n in arr:
            if n.get('t'): add(terms(strip(n['t'])))
for f in glob.glob('public/data/ls/*/*.json'):
    m = json.load(open(f))
    for t, html in m.get('b', []):
        if t in ('p', 'h'): add(terms(strip(html)))
print(len(chunks), 'chunks')
cnt = collections.Counter(w for c in chunks for w in set(c))
N = len(chunks)
vocab = [w for w, n in cnt.most_common() if 12 <= n <= N * 0.15 and not w.isdigit()][:14000]
idx = {w: i for i, w in enumerate(vocab)}
rows, cols = [], []
for r, c in enumerate(chunks):
    for w in set(c):
        if w in idx: rows.append(r); cols.append(idx[w])
X = sparse.csr_matrix((np.ones(len(rows), dtype=np.float32), (rows, cols)), shape=(N, len(vocab)))
C = (X.T @ X).tocoo()
mask = C.row != C.col
r, c, d = C.row[mask], C.col[mask], C.data[mask]
tot = d.sum(); rs = np.asarray(C.sum(axis=1)).ravel() - np.asarray(C.diagonal()).ravel()
pmi = np.log((d * tot) / (rs[r] * rs[c] + 1e-9) + 1e-9)
keep = pmi > 0
P = sparse.csr_matrix((pmi[keep].astype(np.float32), (r[keep], c[keep])), shape=C.shape)
K = 48
U, S, _ = svds(P, k=K)
E = U * np.sqrt(S)
E /= (np.linalg.norm(E, axis=1, keepdims=True) + 1e-9)
q = np.round(E * 127).astype(np.int8)
json.dump({'v': vocab, 'd': K, 'e': base64.b64encode(q.tobytes()).decode()}, open('public/data/concepts.json', 'w'), separators=(',', ':'))
import os; print(len(vocab), 'terms', os.path.getsize('public/data/concepts.json') // 1024, 'KB')
for w in ['trinity', 'marriage', 'gospel', 'church', 'preach', 'divin']:
    if w in idx:
        s = E @ E[idx[w]]; print(w, '->', [vocab[i] for i in np.argsort(-s)[1:11]])
