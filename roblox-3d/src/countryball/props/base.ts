/* Moving props, painted on a canvas (owner, Dec 25 2026: "make them more realistic instead of just spawning there for example make
 * the horses move"). Rules: nothing appears by fading or growing in place; everything walks, runs, sails or blows in from outside
 * the picture. Legs follow the ground that is covered. This file: small helpers shared by all props. */
export type Ctx = CanvasRenderingContext2D;
export type P = [number, number];
export const TAU = Math.PI * 2;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (a: number, b: number, v: number) => {
  const k = clamp01((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};
export const rnd = (i: number, seed = 1) => {
  const v = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
export const INK = "#0d0b12";

/** textures from public/props (scripts/make_prop_textures.py), loaded before the first frame */
export const TEX_NAMES = ["puff0", "puff1", "puff2", "puff3", "cyclone", "cirrus", "stormbank", "foam"] as const;
export type Tex = Record<(typeof TEX_NAMES)[number], CanvasImageSource & { width: number; height: number }> & { tint: (name: (typeof TEX_NAMES)[number], color: string) => HTMLCanvasElement };

export const makeTex = (imgs: Record<string, HTMLImageElement>): Tex => {
  const cache: Record<string, HTMLCanvasElement> = {};
  const tint = (name: string, color: string) => {
    const k = `${name}|${color}`;
    if (!cache[k]) {
      const im = imgs[name];
      const c = document.createElement("canvas");
      c.width = im.width;
      c.height = im.height;
      const x = c.getContext("2d", { willReadFrequently: true }) as Ctx;
      x.drawImage(im, 0, 0);
      x.globalCompositeOperation = "multiply";
      x.fillStyle = color;
      x.fillRect(0, 0, c.width, c.height);
      x.globalCompositeOperation = "destination-in";
      x.drawImage(im, 0, 0);
      cache[k] = c;
    }
    return cache[k];
  };
  return { ...(imgs as never as Tex), tint: tint as never };
};

/** a limb piece: two round ends of different width joined by straight sides */
export const capsule = (a: P, b: P, ra: number, rb: number) => {
  const p = new Path2D();
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-3;
  const base = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const q = Math.acos(clamp((ra - rb) / d, -1, 1));
  p.arc(a[0], a[1], ra, base + q, base - q + TAU);
  p.arc(b[0], b[1], rb, base - q, base + q);
  p.closePath();
  return p;
};
/** closed smooth curve through points */
export const blob = (pts: P[], tension = 1) => {
  const p = new Path2D();
  const n = pts.length;
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    const k = tension / 6;
    p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]);
  }
  p.closePath();
  return p;
};
/** a lock of hair / a trunk: tapers from w0 to w1 along the points */
export const ribbon = (pts: P[], w0: number, w1: number, mid = 1) => {
  const n = pts.length;
  const L: P[] = [];
  const R: P[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const u = i / (n - 1);
    const w = lerp(w0, w1, Math.pow(u, mid)) / 2;
    const nx = (-(b[1] - a[1]) / d) * w;
    const ny = ((b[0] - a[0]) / d) * w;
    L.push([pts[i][0] + nx, pts[i][1] + ny]);
    R.unshift([pts[i][0] - nx, pts[i][1] - ny]);
  }
  return blob([...L, ...R]);
};
/** two bones from a to b (lengths l1, l2); bend = +1 / -1 picks the side the joint points to. The end moves in if out of reach. */
export const ik = (a: P, b: P, l1: number, l2: number, bend: 1 | -1): { j: P; e: P } => {
  let dx = b[0] - a[0];
  let dy = b[1] - a[1];
  let d = Math.hypot(dx, dy);
  const max = (l1 + l2) * 0.998;
  const min = Math.abs(l1 - l2) * 1.05 + 1;
  const k = d > max ? max / d : d < min ? min / d : 1;
  dx *= k;
  dy *= k;
  d *= k;
  const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const q = Math.atan2(dy, dx) + bend * Math.acos(c);
  return { j: [a[0] + Math.cos(q) * l1, a[1] + Math.sin(q) * l1], e: [a[0] + dx, a[1] + dy] };
};
export const rot = (p: P, q: number, o: P = [0, 0]): P => {
  const [c, s] = [Math.cos(q), Math.sin(q)];
  const [x, y] = [p[0] - o[0], p[1] - o[1]];
  return [o[0] + x * c - y * s, o[1] + x * s + y * c];
};
export const mixHex = (a: string, b: string, k: number) => {
  const h = (s: string, i: number) => parseInt(s.slice(i, i + 2), 16);
  return `rgb(${[1, 3, 5].map((i) => Math.round(lerp(h(a, i), h(b, i), clamp01(k)))).join(",")})`;
};
/** dark outline round a whole group of shapes, then the shapes on top: joints leave no lines */
export const solid = (c: Ctx, parts: Path2D[], fill: string | CanvasGradient, w: number, ink = INK) => {
  c.lineJoin = "round";
  c.lineCap = "round";
  if (w > 0) {
    c.strokeStyle = ink;
    c.lineWidth = w * 2;
    for (const p of parts) c.stroke(p);
  }
  c.fillStyle = fill;
  for (const p of parts) c.fill(p);
};
export const glow = (c: Ctx, x: number, y: number, rx: number, ry: number, color: string, a: number) => {
  c.save();
  c.translate(x, y);
  c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, color);
  g.addColorStop(1, color.replace(/[\d.]+\)$/, "0)"));
  c.globalAlpha *= a;
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, rx, 0, TAU);
  c.fill();
  c.restore();
};
