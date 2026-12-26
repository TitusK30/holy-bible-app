#!/usr/bin/env python3
"""Bakes the Timeline & Map page's base map (src/story/geo.js and public/story/relief-*.webp).

Sources, both free to use: Natural Earth 1:10m land, lakes and rivers (public domain), and the open
"terrarium" elevation tiles on AWS (SRTM / GMTED2010 / ETOPO1).
Usage: build_map.py <folder with ne_10m_land, ne_10m_lakes, ne_10m_rivers_lake_centerlines .geojson>
World units: x 0..1000 = longitude 8..54 E, y grows southward (web mercator, same scale).
"""
import io, json, math, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC = sys.argv[1]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
W, S_, E, N = 8.0, 21.0, 54.0, 47.0
K = 1000 / (E - W)
merc = lambda la: math.degrees(math.log(math.tan(math.pi / 4 + math.radians(la) / 2)))
MN = merc(N)
X = lambda lo: (lo - W) * K
Y = lambda la: (MN - merc(la)) * K
H = Y(S_)

LAKES = {'Sea of Galilee', 'Dead Sea', 'Lake Van', 'Lake Urmia', 'Lake Tuz', 'Great Bitter Lake', 'Beyşehir Lake', 'Lake Sevan'}
RIVERS = {'Nile': 1, 'Rosetta Branch': 1, 'Damietta Branch': 1, 'Jordan': 1, 'Tigris': 1, 'Dicle': 1, 'Euphrates': 1, 'Firat': 1,
          'Al Furat': 1, 'Shatt al Arab': 1, 'Tevere': 2, 'Danube': 2}

def tol(x, y):
    lo = x / K + W
    if 33.5 < lo < 37 and Y(34) < y < Y(29): return 0.07
    if 29 < lo < 38 and Y(37.5) < y < Y(27): return 0.14
    if 20 < lo < 30 and Y(41.5) < y < Y(34.5): return 0.2
    return 0.32

def simplify(p):
    if len(p) < 3: return p
    keep = {0, len(p) - 1}; st = [(0, len(p) - 1)]
    while st:
        a, b = st.pop()
        (ax, ay), (bx, by) = p[a], p[b]
        dx, dy = bx - ax, by - ay; L = math.hypot(dx, dy); m, mi = 0, -1
        for i in range(a + 1, b):
            x, y = p[i]
            d = abs(dx * (y - ay) - dy * (x - ax)) / L if L > 1e-9 else math.hypot(x - ax, y - ay)
            d /= tol(x, y)
            if d > m: m, mi = d, i
        if m > 1: keep.add(mi); st += [(a, mi), (mi, b)]
    return [p[i] for i in sorted(keep)]

def clip(poly, pad=6):
    for ax, lim, sgn in ((0, -pad, 1), (0, 1000 + pad, -1), (1, -pad, 1), (1, H + pad, -1)):
        out = []
        for i, c in enumerate(poly):
            q = poly[i - 1]
            ci, qi = (c[ax] - lim) * sgn >= 0, (q[ax] - lim) * sgn >= 0
            if ci != qi:
                t = (lim - q[ax]) / (c[ax] - q[ax]); out.append((q[0] + t * (c[0] - q[0]), q[1] + t * (c[1] - q[1])))
            if ci: out.append(c)
        poly = out
        if not poly: break
    return poly

safe = lambda la: max(-80, min(80, la))
proj = lambda ring: [(X(c[0]), Y(safe(c[1]))) for c in ring]
area = lambda p: abs(sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p)))) / 2

def enc(p):
    out, px, py = [], 0, 0
    for x, y in p:
        a, b = round(x * 20), round(y * 20)
        if out and a == px and b == py: continue
        out += [a - px, b - py]; px, py = a, b
    return out

def polys(name, keep):
    for f in json.load(open(os.path.join(SRC, name + '.geojson')))['features']:
        if not keep(f['properties']): continue
        g = f['geometry']
        for poly in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']): yield poly

land_full, land = [], []
for poly in polys('ne_10m_land', lambda p: True):
    for ring in poly:
        r = clip(proj(ring))
        if len(r) > 3 and area(r) > 0.12: land_full.append(r); land.append(enc(simplify(r + [r[0]])[:-1]))
lakes_full = [r for poly in polys('ne_10m_lakes', lambda p: p.get('name') in LAKES) for ring in poly[:1] if len(r := clip(proj(ring))) > 3]
lakes = [enc(simplify(r + [r[0]])[:-1]) for r in lakes_full]
rivers = []
for f in json.load(open(os.path.join(SRC, 'ne_10m_rivers_lake_centerlines.geojson')))['features']:
    n = f['properties'].get('name')
    if n not in RIVERS: continue
    g = f['geometry']
    for line in ([g['coordinates']] if g['type'] == 'LineString' else g['coordinates']):
        cur = []
        for q in proj(line) + [None]:
            if q and -6 < q[0] < 1006 and -6 < q[1] < H + 6: cur.append(q); continue
            if len(cur) > 1: rivers.append(enc(simplify(cur)))
            cur = []
# ---- relief ----
def tile(z, x, y):
    fn = f'/tmp/terrarium-{z}-{x}-{y}.png'
    if not os.path.exists(fn):
        d = urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png').read(); open(fn, 'wb').write(d)
    a = np.asarray(Image.open(fn).convert('RGB')).astype(np.float32)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768

def relief(name, w, s, e, n, z, outw, gain, q):
    T = 2 ** z; fx = lambda lo: (lo + 180) / 360 * T; fy = lambda la: (180 - merc(la)) / 360 * T
    x0, x1, y0, y1 = int(fx(w)), int(fx(e)), int(fy(n)), int(fy(s))
    ks = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    with ThreadPoolExecutor(12) as ex: ts = dict(zip(ks, ex.map(lambda k: tile(z, *k), ks)))
    m = np.block([[ts[(x, y)] for x in range(x0, x1 + 1)] for y in range(y0, y1 + 1)])
    l, t, r, b = [round(v * 256) for v in (fx(w) - x0, fy(n) - y0, fx(e) - x0, fy(s) - y0)]
    im = Image.fromarray(m[t:b, l:r]); outh = round(outw * im.height / im.width)
    el = np.asarray(im.resize((outw, outh), Image.BOX))
    gy, gx = np.gradient(el)
    sh = np.tanh((-gx - gy) * gain)  # light from the north-west
    mask = Image.new('L', (outw * 2, outh * 2), 0); d = ImageDraw.Draw(mask); sx = outw * 2 / (X(e) - X(w))
    pt = lambda p: [((x - X(w)) * sx, (y - Y(n)) * sx) for x, y in p]
    for p in land_full: d.polygon(pt(p), fill=255)
    for p in lakes_full: d.polygon(pt(p), fill=0)
    mk = np.asarray(mask.resize((outw, outh), Image.BOX)).astype(np.float32) / 255
    g = (128 + sh * mk * 120).astype(np.uint8)  # 128 = flat; the page turns it into light and shadow
    fn = os.path.join(ROOT, 'public', 'story', name); os.makedirs(os.path.dirname(fn), exist_ok=True)
    Image.fromarray(g).save(fn, 'WEBP', quality=q, method=6)
    print(name, outw, outh, os.path.getsize(fn) // 1024, 'KB')
    return [round(v, 2) for v in (X(w), Y(n), X(e) - X(w), Y(s) - Y(n))]

far = relief('relief-far.webp', W, S_, E, N, 6, 1500, 0.0032, 26)
near = relief('relief-near.webp', 29.5, 27.3, 38.5, 35.5, 8, 1500, 0.011, 26)
js = ('// Built by scripts/story/build_map.py from Natural Earth (public domain) and open elevation tiles. Do not edit.\n'
      f'export const H = {H:.2f}, W0 = {W}, K = {K!r}, MN = {MN!r};\n'
      f'export const RELIEF = {{ far: {json.dumps(far)}, near: {json.dumps(near)} }};\n'
      + ''.join(f'export const {n} = {json.dumps(v, separators=(",", ":"))};\n' for n, v in (('LAND', land), ('LAKES', lakes), ('RIVERS', rivers))))
open(os.path.join(ROOT, 'src', 'story', 'geo.js'), 'w').write(js)
print('geo.js', len(js) // 1024, 'KB', len(land), 'rings', sum(len(r) for r in land) // 2, 'points')
