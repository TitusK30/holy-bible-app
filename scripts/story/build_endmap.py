#!/usr/bin/env python3
"""Bakes the wide map of the End times page (src/story/endgeo.js) from Natural Earth 1:50m (public domain).
Usage: build_endmap.py <folder with ne_50m_land, ne_50m_lakes, ne_50m_rivers_lake_centerlines, ne_50m_admin_0_countries .geojson>
World units: x = (longitude + 14) * 10, y grows southward (web mercator, same scale); numbers are stored as tenths, each point as a step from the last."""
import json, math, os, sys
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'story', 'endgeo.js')
W, E, S, N = -14, 126, -8, 66
merc = lambda la: math.degrees(math.log(math.tan(math.pi / 4 + math.radians(max(-80, min(80, la))) / 2)))
P = lambda c: ((c[0] - W) * 10, (merc(N) - merc(c[1])) * 10)
XM, YM = (E - W) * 10, (merc(N) - merc(S)) * 10
def tol(x, y):
    lo = x / 10 + W
    if 18 < lo < 40 and (merc(N) - merc(44)) * 10 < y < (merc(N) - merc(28)) * 10: return 0.35
    if lo > 62 or y < (merc(N) - merc(50)) * 10: return 2.2
    return 0.8
def simp(p):
    keep = {0, len(p) - 1}; st = [(0, len(p) - 1)]
    if p[0] == p[-1] and len(p) > 4: m = len(p) // 2; keep.add(m); st = [(0, m), (m, len(p) - 1)]
    while st:
        a, b = st.pop(); (ax, ay), (bx, by) = p[a], p[b]; dx, dy = bx - ax, by - ay; L = math.hypot(dx, dy); m, mi = 0, -1
        for i in range(a + 1, b):
            x, y = p[i]; d = (abs(dx * (y - ay) - dy * (x - ax)) / L if L > 1e-9 else math.hypot(x - ax, y - ay)) / tol(x, y)
            if d > m: m, mi = d, i
        if m > 1: keep.add(mi); st += [(a, mi), (mi, b)]
    return [p[i] for i in sorted(keep)]
def clip(poly, pad=30):
    for ax, lim, sg in ((0, -pad, 1), (0, XM + pad, -1), (1, -pad, 1), (1, YM + pad, -1)):
        out = []
        for i, c in enumerate(poly):
            q = poly[i - 1]; ci, qi = (c[ax] - lim) * sg >= 0, (q[ax] - lim) * sg >= 0
            if ci != qi: t = (lim - q[ax]) / (c[ax] - q[ax]); out.append((q[0] + t * (c[0] - q[0]), q[1] + t * (c[1] - q[1])))
            if ci: out.append(c)
        poly = out
        if not poly: break
    return poly
area = lambda p: abs(sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p)))) / 2
def enc(p):
    out, px, py = [], 0, 0
    for x, y in p:
        a, b = round(x * 10), round(y * 10)
        if out and (a, b) == (px, py): continue
        out += [a - px, b - py]; px, py = a, b
    return out
def rings(g, holes=False):
    for poly in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
        for r in (poly if holes else poly[:1]): yield r
load = lambda n: json.load(open(os.path.join(SRC, n + '.geojson')))['features']
def polys(gs, amin, holes=False):
    out = []
    for g in gs:
        for r in rings(g, holes):
            q = clip([P(c) for c in r])
            if len(q) > 3 and area(q) > amin:
                q = simp(q + [q[0]]); 
                if len(q) > 3: out.append(enc(q))
    return out
land = polys([f['geometry'] for f in load('ne_50m_land')], 6, True)
lakes = polys([f['geometry'] for f in load('ne_50m_lakes') if (f['properties'].get('scalerank') or 9) <= 3 or f['properties'].get('name') in ('Dead Sea', 'Sea of Galilee')], 0.5)
riv = []
for f in load('ne_50m_rivers_lake_centerlines'):
    n = f['properties'].get('name') or ''
    if n not in ('Nile', 'Euphrates', 'Tigris', 'Jordan', 'Danube', 'Firat', 'Dicle', 'Al Furat'): continue
    g = f['geometry']
    for l in ([g['coordinates']] if g['type'] == 'LineString' else g['coordinates']): riv.append(enc(simp([P(c) for c in l])))
want = {'Turkey': 'turkey', 'Iran': 'iran', 'Libya': 'libya', 'Sudan': 'sudan', 'Ethiopia': 'ethiopia', 'Russia': 'russia', 'Israel': 'israel', 'Mongolia': 'mongolia'}
con = {}
for f in load('ne_50m_admin_0_countries'):
    n = f['properties'].get('NAME') or f['properties'].get('ADMIN')
    if n in want: con[want[n]] = polys([f['geometry']], 3)
d = lambda x: json.dumps(x, separators=(',', ':'))
open(OUT, 'w').write('// Made by scripts/story/build_endmap.py from Natural Earth (public domain). Do not edit by hand.\n'
  f'export const W0 = {W}, MN = {merc(N):.5f}, XM = {XM}, YM = {YM:.1f};\nexport const LAND = {d(land)};\nexport const LAKES = {d(lakes)};\nexport const RIVERS = {d(riv)};\nexport const LANDS = {d(con)};\n')
print(os.path.getsize(OUT), len(land), len(lakes), len(riv), {k: len(v) for k, v in con.items()}, YM)
