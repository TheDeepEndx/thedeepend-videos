"""Cloud, smoke and foam pictures for the moving props (src/countryball/props). All drawn here from noise: nothing downloaded.
python3 scripts/make_prop_textures.py -> public/props/*.webp (white or grey with alpha; tinted when painted)"""
import sys

import numpy as np
from pathlib import Path
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

OUT = Path(__file__).resolve().parent.parent / "public" / "props"
OUT.mkdir(parents=True, exist_ok=True)
ONLY = set(sys.argv[1:])


def fbm(u, v, octaves=6, period=(8, 8), gain=0.55, billow=False, seed=0):
    """periodic fractal noise at (u, v), one unit = one grid cell of the first octave"""
    r = np.random.default_rng(seed)
    out, amp, tot = np.zeros_like(u), 1.0, 0.0
    pu, pv = period
    for o in range(octaves):
        g = r.random((pv, pu))
        n = map_coordinates(g, [v * 2**o % pv, u * 2**o % pu], order=3, mode="grid-wrap")
        n = np.clip(n, 0, 1)
        if billow:
            n = 1 - np.abs(2 * n - 1)
        out += amp * n
        tot += amp
        amp *= gain
        pu, pv = pu * 2, pv * 2
    return out / tot


def smooth(a, b, x):
    k = np.clip((x - a) / (b - a), 0, 1)
    return k * k * (3 - 2 * k)


def lit(h, k=6.0, light=(-0.6, -0.8), blur=1.2):
    """light from the upper left on a height field"""
    h = gaussian_filter(h, blur)
    gy, gx = np.gradient(h)
    return np.clip(0.5 - k * (gx * light[0] * -1 + gy * light[1] * -1) * -1, 0, 1)


def save(name, rgb, a, q=88):
    if ONLY and name not in ONLY:
        return
    im = np.dstack([np.clip(rgb, 0, 1), np.clip(a, 0, 1)[..., None]]) * 255
    Image.fromarray(im.astype(np.uint8), "RGBA").save(OUT / f"{name}.webp", quality=q, method=6)
    print(name, im.shape, (OUT / f"{name}.webp").stat().st_size // 1024, "KB")


def ramp(x, stops):
    xs = [s[0] for s in stops]
    return np.dstack([np.interp(x, xs, [s[1][c] for s in stops]) for c in range(3)])


# ---- puffs of dust / spray / snow (white, lit), four different ones
for i in range(4):
    N = 256
    y, x = np.mgrid[0:N, 0:N] / N
    n = fbm(x * 3 + i, y * 3, 6, seed=20 + i)
    b = fbm(x * 4, y * 4 + i, 5, seed=40 + i, billow=True)
    d = np.hypot(x - 0.5, y - 0.52) * 2
    dens = smooth(1.0, 0.15, d + (n - 0.5) * 1.15) * (0.55 + 0.6 * b)
    s = lit(dens, 16, blur=2.4)
    g = 0.62 + 0.42 * s
    save(f"puff{i}", np.dstack([g, g, g]), np.clip(dens * 1.05, 0, 1) * smooth(1.0, 0.86, d))

# ---- the typhoon from above: arms, a wall of cloud round a clear eye, lit like a satellite picture
N = 1400
y, x = (np.mgrid[0:N, 0:N] + 0.5) / N * 2 - 1
r = np.hypot(x, y) + 1e-6
th = np.arctan2(y, x)
L = np.log(r + 0.03)
sp = th + 1.95 * L
arms = 0.5 + 0.5 * np.cos(2 * sp + 0.6)
arms2 = 0.5 + 0.5 * np.cos(5 * sp + 1.0)
U = (sp / (2 * np.pi)) * 8
wis = fbm(U, L * 2.2 + 40, 6, (8, 16), seed=3)
fine = fbm(U * 3, L * 9 + 40, 5, (24, 48), seed=4, billow=True)
puffy = fbm(x * 7 + 20, y * 7 + 20, 6, (64, 64), seed=5, billow=True)
core = smooth(0.62, 0.12, r)
dens = 0.30 * arms + 0.12 * arms2 + 0.62 * wis + 0.2 * fine + 0.18 * puffy - 0.36 + 0.42 * core
dens *= smooth(1.0, 0.62, r + (wis - 0.5) * 0.5)
eye = smooth(0.045, 0.085, r)
wall = np.exp(-((r - 0.115) / 0.045) ** 2)
dens = (dens + 0.35 * wall) * eye
h = np.clip(dens, 0, 1.4)
shade = lit(gaussian_filter(h, 1.0), 20, blur=2.2)
tone = np.clip(0.30 + 0.62 * shade + 0.18 * (h - 0.5), 0, 1)
rgb = ramp(tone, [(0, (0.10, 0.15, 0.27)), (0.35, (0.36, 0.45, 0.60)), (0.62, (0.74, 0.81, 0.90)), (1, (1, 1, 1))])
save("cyclone", rgb, smooth(0.10, 0.52, h) * 0.97 * smooth(1.0, 0.9, r))
# thin upper cloud that turns faster
v = fbm(U + 3, L * 3 + 40, 6, (8, 16), seed=9)
a = smooth(0.50, 0.78, v * 0.75 + 0.35 * arms) * smooth(1.0, 0.55, r) * smooth(0.07, 0.2, r)
save("cirrus", np.ones((N, N, 3)) * [0.92, 0.96, 1.0], a * 0.6)

# ---- a bank of dark storm cloud, joins up left and right
W, H = 2048, 760
y, x = np.mgrid[0:H, 0:W]
u, v = x / W * 8, y / W * 8
b = fbm(u, v, 7, (8, 8), seed=11, billow=True)
n = fbm(u, v * 1.4, 6, (8, 8), seed=12)
edge = y / H
dens = smooth(0.95, 0.28, edge + (n - 0.5) * 0.7 - (b - 0.5) * 0.3) * smooth(1.0, 0.80, edge)
s = lit(0.7 * b + 0.3 * n, 30, light=(-0.35, -0.95), blur=5)
tone = np.clip(0.10 + 0.95 * (s - 0.25) * (0.6 + 0.6 * edge) + 0.5 * (gaussian_filter(b, 14) - 0.5), 0, 1)
rgb = ramp(tone, [(0, (0.05, 0.07, 0.13)), (0.35, (0.16, 0.20, 0.30)), (0.7, (0.42, 0.48, 0.60)), (1, (0.78, 0.83, 0.90))])
save("stormbank", rgb, dens)

# ---- lacy sea foam
N = 512
y, x = np.mgrid[0:N, 0:N] / N
a = fbm(x * 6, y * 6, 5, (6, 6), seed=15, billow=True)
c = fbm(x * 12 + (a - 0.5), y * 12, 4, (12, 12), seed=16, billow=True)
lace = smooth(0.60, 0.80, 0.55 * a + 0.5 * c)
save("foam", np.ones((N, N, 3)) * [0.93, 0.98, 1.0], lace)
