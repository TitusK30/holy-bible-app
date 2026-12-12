"""Greek transliterations from the lexicon data put a rough breathing's "h" after the first vowel(s)
("ehis", "ahima", "ohutos"). Move it to the front ("heis", "haima", "houtos"). Run from the repo root:
python3 scripts/fix_greek_translit.py   (safe to run again)"""
import json, glob, re

R = re.compile(r'(?<![\w᾽’\'])([aeiouyēōAEIOUYĒŌ]{1,2})h(?=[a-zēō])')
fix = lambda s: R.sub(lambda m: 'h' + m.group(1).lower() if m.group(1)[0].islower() else 'H' + m.group(1).lower(), s)
n = 0
for f in sorted(glob.glob('public/data/lex/G*.json')):
    d = json.load(open(f, encoding='utf-8')); ch = 0
    for v in d.values():
        if fix(v[1]) != v[1]: v[1] = fix(v[1]); ch += 1
    if ch:
        n += ch
        json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
f = 'public/data/idx/G-lemmas.json'
d = json.load(open(f, encoding='utf-8')); ch = 0
for x in d:
    for i in (2, 5):
        if fix(x[i]) != x[i]: x[i] = fix(x[i]); ch += 1
if ch:
    n += ch
    json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('fixed', n)
