#!/usr/bin/env python3
"""Slim Songbase's app_data JSON down to every English-language song + the Blue Songbook (no other languages) -> public/data/songs.json.
   Fetch: curl -o app_data.json https://songbase.life/api/v2/app_data   (used with Songbase's permission)
   Run:   python3 scripts/build_songs.py app_data.json
   Output: {"v":1,"books":[{"id":2,"name":"Hymnal"},{"id":1,"name":"Blue Songbook"}],
            "s":[[songId, title, lyrics, hymnalNo, blueNo], ...]}   (0 = not in that book)"""
import json, sys
d = json.load(open(sys.argv[1], encoding='utf-8'))
S = {x['id']: x for x in d['songs']}
bk = {b['id']: b for b in d['books']}
H, B = bk[2]['songs'], bk[1]['songs']
ids = sorted({int(i) for i in H} | {int(i) for i in B} | {i for i, x in S.items() if x.get("lang") == "english"})
out = {'v': 1, 'books': [{'id': 2, 'name': 'Hymnal'}, {'id': 1, 'name': 'Blue Songbook'}], 's': []}
for i in ids:
    s = S[i]
    out['s'].append([i, s['title'].strip(), s['lyrics'].replace('\r', '').strip('\n'), int(H.get(str(i), 0)), int(B.get(str(i), 0))])
json.dump(out, open('public/data/songs.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out['s']), 'songs')
