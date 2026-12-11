"""Merge book intros (subject + info lines) into the RV file.
Usage: python3 scripts/add_intros.py scripts/intro-src/<file>.json [more.json ...]
Each file: {"Gen": {"subject": "...", "info": ["Author: ...", ...]}, ...}
Shared intros (1 & 2 Samuel): "subjectLabel": "Subject of 1 & 2 Samuel:" on the first book;
the second book's info line "... see introductory material in 1 Samuel." links to it.
Refs in the info lines become tappable in the app automatically (src/reflink.js)."""
import json, sys
RV = 'public/data/rv/recovery-version.rv.json'
d = json.load(open(RV, encoding='utf-8'))
for f in sys.argv[1:]:
    for bid, x in json.load(open(f, encoding='utf-8')).items():
        b = d['books'][bid]
        if x.get('subject'): b['subject'] = x['subject']
        if x.get('subjectLabel'): b['subjectLabel'] = x['subjectLabel']
        if x.get('info'): b['info'] = x['info']
        print('updated', bid)
json.dump(d, open(RV, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
