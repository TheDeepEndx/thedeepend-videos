"""Germany in 1866 as jigsaw pieces (modern state borders stand in for the old ones). Writes pieces.json: GeoJSON features, ids "G-..".
Borders between two pieces get a round knob, like a real puzzle."""
import json, math
from shapely.geometry import shape, Point, Polygon, MultiPolygon, LineString, mapping
from shapely.ops import unary_union, transform, linemerge
from shapely.geometry.polygon import orient
d = json.load(open('geo/admin1.geojson'))
S = {f['properties']['iso_3166_2']: shape(f['geometry']).buffer(0) for f in d['features'] if f['properties'].get('adm0_a3') in ('DEU', 'POL')}
G = {
 'G-PR': ['DE-BB', 'DE-BE', 'DE-ST', 'PL-LB', 'PL-ZP', 'PL-PM', 'PL-WN', 'PL-DS', 'PL-OP', 'PL-WP', 'PL-KP', 'PL-SL'],
 'G-RH': ['DE-NW', 'DE-RP', 'DE-SL'],
 'G-SH': ['DE-SH', 'DE-HH'], 'G-HA': ['DE-NI', 'DE-HB'], 'G-HE': ['DE-HE'], 'G-SX': ['DE-SN'], 'G-TH': ['DE-TH'], 'G-MV': ['DE-MV'],
 'G-BY': ['DE-BY'], 'G-BW': ['DE-BW'], 'G-PLR': ['PL-MZ', 'PL-LD', 'PL-LU', 'PL-PD', 'PL-SK', 'PL-MA', 'PL-PK'],
}
m = lambda x, y, z=None: (math.radians(x), math.asinh(math.tan(math.radians(y))))
inv = lambda x, y, z=None: (math.degrees(x), math.degrees(math.atan(math.sinh(y))))
def mm(g): return transform(lambda x, y, z=None: tuple(zip(*[m(a, b) for a, b in zip(x, y)])) if hasattr(x, '__len__') else m(x, y), g)
def im(g): return transform(lambda x, y, z=None: tuple(zip(*[inv(a, b) for a, b in zip(x, y)])) if hasattr(x, '__len__') else inv(x, y), g)
eps = math.radians(0.004)
P = {}
from shapely.geometry import box
def cut(g, a, b, side):
    """the part of g on one side of the line a-b (lon/lat); side +1 = left of a->b"""
    (x0, y0), (x1, y1) = a, b
    dx, dy = x1 - x0, y1 - y0; n = math.hypot(dx, dy); dx, dy = dx / n, dy / n
    nx, ny = -dy * side, dx * side
    A, B = (x0 - dx * 40, y0 - dy * 40), (x1 + dx * 40, y1 + dy * 40)
    return g.intersection(Polygon([A, B, (B[0] + nx * 60, B[1] + ny * 60), (A[0] + nx * 60, A[1] + ny * 60)]))
U = {k: unary_union([S[i].buffer(0.003) for i in ids]) for k, ids in G.items()}
def split(k, a, b, left, right):
    g = U.pop(k); U[left] = cut(g, a, b, 1); U[right] = cut(g, a, b, -1)
split('G-SH', (7, 54.32), (12, 54.32), 'G-SL', 'G-HO')
split('G-HA', (8.35, 50), (8.75, 55), 'G-OL', 'G-HA'); split('G-HA', (9.9, 50), (10.35, 55), 'G-HA', 'G-BS')
split('G-HE', (7, 50.75), (11, 50.85), 'G-HK', 'G-HX'); split('G-HX', (7, 50.2), (11, 49.95), 'G-NA', 'G-HD')
split('G-TH', (10.75, 49), (10.85, 53), 'G-T1', 'G-TX'); split('G-TX', (11.75, 49), (11.6, 53), 'G-T2', 'G-T3')
split('G-MV', (12.75, 52), (12.75, 56), 'G-MS', 'G-MZ')
split('G-BW', (8.75, 47), (8.75, 48.6), 'G-BA', 'G-WU')
split('G-SX', (13.55, 50), (13.35, 52), 'G-S1', 'G-S2')
for k, g in U.items():
    # crumbs from a cut go to nobody
    ps = [g] if g.geom_type == 'Polygon' else [q for q in g.geoms if q.geom_type == 'Polygon']
    big = max(q.area for q in ps)
    P[k] = mm(MultiPolygon([q for q in ps if q.area > 0.03 or q.area == big])).buffer(0)
# no overlaps: earlier pieces win the hairline
keys = list(P)
for i, k in enumerate(keys):
    for j in keys[:i]: P[k] = P[k].difference(P[j])
    P[k] = P[k].buffer(-eps/4).buffer(eps/4)
out = []
knobs = 0
R0 = math.radians(0.24)
flip = {}
for i, a in enumerate(keys):
    for b in keys[i+1:]:
        if 'G-PLR' in (a, b): continue
        sh = P[a].buffer(eps).intersection(P[b].buffer(eps))
        if sh.is_empty: continue
        line = P[a].boundary.intersection(P[b].buffer(eps * 1.5))
        if line.is_empty: continue
        line = linemerge(line) if line.geom_type == 'MultiLineString' else line
        parts = [line] if line.geom_type == 'LineString' else [g for g in getattr(line, 'geoms', []) if g.geom_type == 'LineString']
        for ln in parts:
            L = ln.length
            if L < math.radians(0.42): continue
            n = max(1, min(3, round(L / math.radians(2.3))))
            for q in range(n):
                R = min(R0, L / n * 0.2, math.sqrt(min(P[a].area, P[b].area)) * 0.17)
                s = L * (q + 0.5) / n
                p = ln.interpolate(s)
                p1, p2 = ln.interpolate(max(0, s - R)), ln.interpolate(min(L, s + R))
                tx, ty = p2.x - p1.x, p2.y - p1.y
                t = math.hypot(tx, ty) or 1
                nx, ny = -ty / t, tx / t
                # which side is b
                if not P[b].buffer(eps).contains(Point(p.x + nx * R * 0.6, p.y + ny * R * 0.6)): nx, ny = -nx, -ny
                w, l = (a, b) if (knobs % 2 == 0) else (b, a)
                if w == b: nx, ny = -nx, -ny
                c = Point(p.x + nx * R * 1.15, p.y + ny * R * 1.15)
                knob = c.buffer(R * 0.78, 24).union(LineString([(p.x - nx * R * 0.7, p.y - ny * R * 0.7), (c.x, c.y)]).buffer(R * 0.42, cap_style=2))
                # must stay inside the other piece
                if not P[l].buffer(-eps).contains(c.buffer(R * 0.95)):
                    w, l = l, w; nx, ny = -nx, -ny
                    c = Point(p.x + nx * R * 1.15, p.y + ny * R * 1.15)
                    knob = c.buffer(R * 0.78, 24).union(LineString([(p.x - nx * R * 0.7, p.y - ny * R * 0.7), (c.x, c.y)]).buffer(R * 0.42, cap_style=2))
                    if not P[l].buffer(-eps).contains(c.buffer(R * 0.95)): continue
                P[w] = P[w].union(knob).buffer(0); P[l] = P[l].difference(knob).buffer(0)
                knobs += 1
print('knobs', knobs)
def clean(g):
    g = g.simplify(math.radians(0.006))
    ps = [g] if g.geom_type == 'Polygon' else [q for q in g.geoms if q.geom_type == 'Polygon']
    return MultiPolygon([q for q in ps if q.area > math.radians(0.05) ** 2])
feats = []
for k in keys:
    g = im(clean(P[k]))
    # d3 wants clockwise outer rings (small polygons on the sphere)
    g = MultiPolygon([orient(q, sign=-1.0) for q in g.geoms])
    c = [[[[round(x, 4), round(y, 4)] for x, y in ring.coords] for ring in [q.exterior, *[h for h in q.interiors if Polygon(h).area > 0.01]]] for q in g.geoms]
    feats.append({'type': 'Feature', 'id': k, 'properties': {'name': k}, 'geometry': {'type': 'MultiPolygon', 'coordinates': c}})
    from shapely.ops import polylabel
    big = max(P[k].geoms, key=lambda q: q.area) if P[k].geom_type == 'MultiPolygon' else P[k]
    p = polylabel(big, math.radians(0.01)); r = big.exterior.distance(p)
    feats[-1]['properties'] = {'name': k, 'eye': [round(v, 3) for v in inv(p.x, p.y)], 'r': round(math.degrees(r), 3)}
    print(k, len(c), 'at', feats[-1]['properties'])
allg = unary_union([P[k].buffer(eps) for k in keys if k != 'G-PLR']).buffer(-eps)
g = im(clean(allg)); g = MultiPolygon([orient(Polygon(q.exterior), sign=-1.0) for q in g.geoms])
feats.append({'type': 'Feature', 'id': 'G-ALL', 'properties': {'name': 'G-ALL'}, 'geometry': {'type': 'MultiPolygon', 'coordinates': [[[[round(x, 4), round(y, 4)] for x, y in q.exterior.coords]] for q in g.geoms]}})
json.dump({'type': 'FeatureCollection', 'features': feats}, open('pieces.json', 'w'), separators=(',', ':'))
import os; print(os.path.getsize('pieces.json'))
# picture
import subprocess
W, H, sc = 1000, 900, 3200
cx, cy = m(12.5, 51.6)
pal=['#d8566a','#7a5cc4','#3fae7a','#2c9fb8','#e06a9c','#8fbf3f','#58b4e6','#d9693a','#c94f7c','#4f8fd0']
col = {k:('#e2a72e' if k in('G-PR','G-RH') else '#777' if k=='G-PLR' else pal[i%10]) for i,k in enumerate(keys)}
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}"><rect width="100%" height="100%" fill="#123"/>']
for f in feats[:-1]:
    dd = ''
    for poly in f['geometry']['coordinates']:
        for ring in poly:
            dd += 'M' + 'L'.join(f'{W/2+(m(x,y)[0]-cx)*sc:.1f},{H/2-(m(x,y)[1]-cy)*sc:.1f}' for x, y in ring) + 'Z'
    svg.append(f'<path d="{dd}" fill="{col[f["id"]]}" stroke="#0b0d18" stroke-width="3"/>')
open('pieces.svg', 'w').write('\n'.join(svg) + '</svg>')
