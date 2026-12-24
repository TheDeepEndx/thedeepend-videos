"""Terrain for the countryball map: relief shading + navy sea with a glowing coast, cut into Web-Mercator tiles.

Elevation: AWS Open Data "Terrain Tiles" (terrarium PNGs), Web Mercator = the same projection as makeProjection().
usage: python3 scripts/build_relief.py <region> <z> <lon0> <lon1> <lat0> <lat1> <cacheDir>
writes public/relief/<region>/{sea,shade}_<col>_<row>.webp and src/countryball/relief-<region>.json
"""
import json, math, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as nd

region, z = sys.argv[1], int(sys.argv[2])
lon0, lon1, lat0, lat1 = map(float, sys.argv[3:7])
cache = sys.argv[7]
os.makedirs(cache, exist_ok=True)
N = 2 ** z
fx = lambda lon: (lon + 180) / 360 * N
fy = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * N
x0, x1, y0, y1 = int(fx(lon0)), int(fx(lon1)), int(fy(lat1)), int(fy(lat0))
cols, rows = x1 - x0 + 1, y1 - y0 + 1
print(region, 'tiles', cols, 'x', rows)

def get(p):
    x, y = p
    f = f'{cache}/{z}_{x}_{y}.png'
    if not os.path.exists(f):
        for k in range(4):
            try:
                b = urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', timeout=40).read()
                open(f, 'wb').write(b)
                break
            except Exception as e:
                if k == 3: raise
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
    return x, y, a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768

H = np.zeros((rows * 256, cols * 256), np.float32)
with ThreadPoolExecutor(16) as ex:
    for x, y, h in ex.map(get, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]):
        H[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = h
print('elevation', H.shape, H.min(), H.max())

# ---- relief: light from the top-left; slopes compressed so plains keep texture and the Alps do not clip
land = H > 0.5
h = np.maximum(H, 0)
rng = np.random.default_rng(7)
grain = nd.gaussian_filter(rng.standard_normal(H.shape).astype(np.float32), 1.6) * 60 + nd.gaussian_filter(rng.standard_normal(H.shape).astype(np.float32), 5) * 260
h2 = nd.gaussian_filter(h, 0.8) + grain
gx = nd.sobel(h2, 1) / 8
gy = nd.sobel(h2, 0) / 8
s = -(gx + gy) * 0.7071  # >0 = facing the light... slope falls away from the top-left
local = np.sqrt(nd.gaussian_filter(s * s, 40)) + 14
shade = np.tanh(-s * -1.0 / (0.55 * local + 26))
big = nd.gaussian_filter(h, 14)
bs = -(nd.sobel(big, 1) + nd.sobel(big, 0)) / 8 * 0.7071
shade = 0.8 * shade + 0.45 * np.tanh(bs / 9)
shade = -np.clip(shade, -1, 1)  # lit from the top-left
G = 128 + shade * np.where(shade > 0, 74, 88)
G = np.where(land, G, 128).astype(np.uint8)

# ---- sea: navy, a little sea-floor relief, a teal glow along every coast
dist = nd.distance_transform_edt(~land)
k = 2 ** (z - 7)
near = np.exp(-dist / (7 * k)); mid = np.exp(-dist / (30 * k))
bath = np.clip(H, -5000, 0)
bsm = nd.gaussian_filter(bath, 2.0)
bshade = np.tanh(-(nd.sobel(bsm, 1) + nd.sobel(bsm, 0)) / 8 / 60)
depth = np.clip(-bath / 4000, 0, 1)
base = np.stack([18 - 8 * depth, 34 - 16 * depth, 62 - 24 * depth], -1)
sea = base + bshade[..., None] * np.array([6, 9, 13]) + mid[..., None] * np.array([4, 40, 52]) + near[..., None] * np.array([14, 62, 70])
sea = np.clip(sea, 0, 255).astype(np.uint8)

out = f'public/relief/{region}'
os.makedirs(out, exist_ok=True)
T = 1024
nc, nr = math.ceil(H.shape[1] / T), math.ceil(H.shape[0] / T)
for c in range(nc):
    for r in range(nr):
        sl = (slice(r * T, (r + 1) * T), slice(c * T, (c + 1) * T))
        a = np.full((T, T, 3), (10, 18, 38), np.uint8); p = sea[sl]; a[:p.shape[0], :p.shape[1]] = p
        Image.fromarray(a).save(f'{out}/sea_{c}_{r}.webp', quality=82, method=6)
        b = np.full((T, T), 128, np.uint8); q = G[sl]; b[:q.shape[0], :q.shape[1]] = q
        Image.fromarray(b).convert('RGB').save(f'{out}/shade_{c}_{r}.webp', quality=78, method=6)
meta = {'region': region, 'z': z, 'x0': x0, 'y0': y0, 'tile': T, 'cols': nc, 'rows': nr, 'lon': [lon0, lon1], 'lat': [lat0, lat1]}
json.dump(meta, open(f'src/countryball/relief-{region}.json', 'w'))
print(meta)
