"""One-off clean-up of Life-study message titles (idempotent).
- 1 Kings 1 / 1 Samuel 1 began with a book-title heading (Spanish for 1 Kings) instead of the message title.
- Judges had no headings: the title was a plain paragraph and the part number '(n)' a separate one.
- 2 Chronicles had an empty placeholder message 0 (the Chronicles life-study is under 1 Chronicles)."""
import json, os, re
D = os.path.join(os.path.dirname(__file__), '..', 'public', 'data', 'ls')
def load(p): return json.load(open(p, encoding='utf-8'))
def save(p, o): json.dump(o, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
def fix_index(slug, upd, nums=None):
    p = f'{D}/{slug}/index.json'; m = load(p)
    if nums is not None: m['nums'] = nums; m['titles'] = {}
    for n, t in upd.items(): m['titles'][str(n)] = t
    save(p, m)
def title_case(s): return s[:1].upper() + re.sub(r'\b(introductory|word)\b', lambda x: x.group(1).capitalize(), s[1:])
# Book-title heading in front of the message title
for slug in ('1-kings', '1-samuel'):
    p = f'{D}/{slug}/1.json'; m = load(p); b = m['b']
    if b and b[0][0] == 'h' and re.search(r'(?i)estudio-vida|^life-study of', b[0][1]):
        b.pop(0)
    if b and b[0][0] == 'h':
        b[0][1] = title_case(b[0][1]); m['t'] = b[0][1]
    save(p, m); fix_index(slug, {1: m['t']})
# Judges: promote the title paragraph to a heading and fold '(n)' into it
upd = {}
for n in load(f'{D}/judges/index.json')['nums']:
    p = f'{D}/judges/{n}.json'; m = load(p); b = m['b']
    if b[0][0] == 'p' and not b[0][1].lower().startswith('scripture'):
        t = b[0][1]
        part = next((i for i in range(1, 3) if re.fullmatch(r'\(\d+\)', b[i][1].strip())), None)
        if part is not None: t += ' ' + b.pop(part)[1].strip()
        b[0] = ['h', t]
    m['t'] = b[0][1]; upd[n] = m['t']; save(p, m)
fix_index('judges', upd)
# 2 Chronicles: drop the empty placeholder
p = f'{D}/2-chronicles/0.json'
if os.path.exists(p) and not load(p)['b']:
    os.remove(p); fix_index('2-chronicles', {}, nums=[])
