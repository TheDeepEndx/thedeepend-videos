import React from "react";
import { Ball, TransformBurst } from "./Countryball";
import type { View } from "./Countryball";
import { makeDuelStory, stand } from "./DuelStory";
import type { Actor, Attacker, DuelLook, Proj, Shot, ShotFn, StoryTiming } from "./DuelStory";
import timingJson from "./mongol-timing.json";
import music from "./mongol-music.json";

/* Mongol Empire vs Japan (1231-1368). Version 3 (owner, Dec 25 2026: "Stop just cutting to the fights without context and
 * don't put the vs stuff just put context leading into the fight and expanding"). One chain of reasons, one joke (the horses):
 *  "Nobody has ever stopped my horses!" -> "Can they swim?" -> "Then I need ships." (China's harbour) -> "Nobody gets past my
 *  wall!" -> "Then I will go around it." (he does) -> FIGHT China -> the empire lights up -> "Korea. Build me ships." -> "No!
 *  My king moved to an island." (the horse will not touch the water) -> FIGHT Korea -> "But now I have four thousand ships."
 *  -> "And I have one wind." -> the typhoon washes him ashore -> "Welcome to my beach." -> FIGHT Japan -> "The wind cheated."
 *  -> on his way home: "No ships left? Then go home." -> FIGHT Korea -> he lands in China: "My turn." -> FIGHT China ->
 *  "So, who stopped your horses?" -> WHO WINS (line 1 answers it on the loop). */

const timing = timingJson as StoryTiming;
export const MONGOL_FPS = 30;
export const MONGOL_SECONDS = timing.lines[timing.lines.length - 1].end;

type LL = [number, number];
const MON_C = "#2f9bdc";
const JPN_C = "#e8668c";
/** China is gold like its stars: its red ball would vanish on red land. */
const COL = { china: "#e5a82e", korea: "#8d62d9" };
/** The empire at the start: the steppe from Mongolia to Persia, and Russia (all taken before Korea, China and Japan). */
const EMPIRE = ["496", "643", "398", "417", "860", "795", "762", "364", "268", "051", "031"];
const BASE: Record<string, string> = {
  ...Object.fromEntries(EMPIRE.map((id) => [id, MON_C])),
  "156": COL.china, "410": COL.korea, "408": COL.korea, "392": JPN_C, "704": "#3aa36b", "158": "#7d9140", "608": "#4a78b8", "356": "#d98a4a", "764": "#b0623c", "104": "#a8803e", "418": "#5f8f9c", "116": "#4a78b8",
};

const BEAT = music.beat;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lineStart = (i: number) => timing.lines[i].start;
/** seconds into line i at which this word is said */
const said = (i: number, text: string) => {
  const w = timing.words.find((x) => x.start >= lineStart(i) - 0.2 && x.text.replace(/[^A-Za-z]/g, "") === text);
  return (w ? w.start : lineStart(i)) - lineStart(i);
};
/** a ball standing on the map: size follows the zoom */
const on = (proj: Proj, view: View, ll: LL, R: number) => {
  const [x, y] = proj(ll) as [number, number];
  return { x, y, r: R * view.zoom };
};
/** 0 -> 1 with a springy overshoot (things that pop up) */
const pop = (t: number, at: number, d = 0.28) => {
  const u = clamp01((t - at) / d);
  return u <= 0 ? 0 : 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2);
};
const ease = (u: number) => {
  const k = clamp01(u);
  return k * k * (3 - 2 * k);
};
const rnd = (i: number, seed = 1) => {
  const v = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

/** A way across the map: smooth through the points, with the time at which each one is passed. R = ball radius at zoom 1. */
type WP = { t: number; ll: LL; R?: number };
const walk = (t: number, k: WP[]) => {
  const n = k.length - 1;
  const [t0, t1] = [k[0].t, k[n].t];
  const v = clamp01((t - t0) / (t1 - t0));
  const q = lerp(t0, t1, 0.55 * v + 0.45 * ease(v));
  let i = 0;
  while (i < n - 1 && q > k[i + 1].t) i++;
  const u = clamp01((q - k[i].t) / (k[i + 1].t - k[i].t));
  const P = (j: number) => k[Math.max(0, Math.min(n, j))].ll;
  const cr = (c: 0 | 1) => {
    const [p0, p1, p2, p3] = [P(i - 1)[c], P(i)[c], P(i + 1)[c], P(i + 2)[c]];
    return 0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u);
  };
  const run = v <= 0 || v >= 1 ? 0 : Math.min(1, Math.min(v, 1 - v) * 9);
  return { ll: [cr(0), cr(1)] as LL, R: lerp(k[i].R ?? 180, k[i + 1].R ?? k[i].R ?? 180, u), run, dir: (k[i + 1].ll[0] >= k[i].ll[0] ? 1 : -1) as 1 | -1 };
};
/** The ball on its way: two hops a beat, leaning into the run. */
const onWay = (proj: Proj, view: View, t: number, w: ReturnType<typeof walk>) => {
  const p = on(proj, view, w.ll, w.R);
  return { ...p, y: p.y - Math.abs(Math.sin((t * Math.PI) / (BEAT / 2))) * 0.26 * p.r * w.run, lean: w.dir * 9 * w.run };
};
/** Falls out of the sky onto its place at time `at`, with a bounce and a squash. */
const landing = (t: number, at: number, r: number) => {
  const u = clamp01((t - at + 0.42) / 0.42);
  const e = t - at;
  const b = e > 0 ? Math.exp(-e / 0.16) : 0;
  return { dy: -1500 * (1 - u * u) - (e > 0 ? Math.abs(Math.sin(e * 13)) * 0.35 * r * b : 0), lean: -430 * (1 - u), sx: 1 + 0.2 * b * Math.cos(e * 30), sy: 1 - 0.2 * b * Math.cos(e * 30), down: e > 0 };
};

type Part = Partial<Actor> & { x: number; y: number; r: number };
const mongol = (a: Part): Actor => ({ key: "mongolia", flag: "mongolia", hat: "mongol", eyes: "angry", face: 1, ...a });
const japan = (a: Part): Actor => ({ key: "japan", flag: "japan", hat: "kabuto", eyes: "angry", face: -1, ...a });
const korea = (a: Part): Actor => ({ key: "korea", flag: "korea", eyes: "angry", face: 1, ...a });
const china = (a: Part): Actor => ({ key: "china", flag: "china", eyes: "angry", face: 1, ...a });

const O = "#0d0b12";
/** A stocky steppe horse looking right (dir -1 = left). gallop = leg phase; swim = only head, neck and back show above the
 *  water; dip = one front leg reaching forward to test the water; scared = wide eyes, ears back. */
const Horse: React.FC<{ id: string; x: number; y: number; s: number; gallop?: number; dir?: 1 | -1; swim?: number; dip?: number; scared?: boolean; coat?: number; tilt?: number }> = ({ id, x, y, s, gallop, dir = 1, swim, dip = 0, scared, coat = 0, tilt = 0 }) => {
  const [hi, mid, lo, mane] = [
    ["#d99a5b", "#b06f34", "#6d3d17", "#2b1a12"],
    ["#e9cf9c", "#cda262", "#8c6430", "#3a2614"],
    ["#a8705a", "#7c4633", "#472318", "#17100d"],
  ][coat % 3];
  const g = gallop ?? 0;
  const run = gallop !== undefined;
  const bob = run ? Math.sin(g) * 12 : swim !== undefined ? Math.sin(swim * 4) * 7 : 0;
  const leg = (lx: number, ph: number, far: boolean, reach = 0) => {
    const a = run ? Math.sin(g + ph) * 38 : -reach * 46;
    const knee = run ? Math.max(0, Math.cos(g + ph)) * 46 : reach * 30;
    return (
      <g transform={`translate(${lx} 34) rotate(${a})`}>
        <path d="M -17 -14 L -13 38 Q 0 46 13 38 L 17 -14 Z" fill={far ? lo : mid} stroke={O} strokeWidth={6} strokeLinejoin="round" />
        <g transform={`translate(0 36) rotate(${knee})`}>
          <path d="M -12 -6 L -10 42 L 10 42 L 12 -6 Z" fill={far ? lo : mid} stroke={O} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -13 38 L -15 58 L 16 58 L 12 38 Z" fill="#2a2320" stroke={O} strokeWidth={5} strokeLinejoin="round" />
        </g>
      </g>
    );
  };
  const nod = run ? Math.sin(g + 0.8) * 5 : dip > 0 ? 12 * dip : swim !== undefined ? Math.sin(swim * 4 + 1) * 3 : 0;
  const clip = `hc${id}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s}) rotate(${tilt})`}>
      <defs>
        <linearGradient id={`hb${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={hi} />
          <stop offset="0.5" stopColor={mid} />
          <stop offset="1" stopColor={lo} />
        </linearGradient>
        <clipPath id={clip}>
          <rect x={-320} y={-400} width={640} height={420} />
        </clipPath>
      </defs>
      {swim === undefined ? <ellipse cx={0} cy={132} rx={140} ry={18} fill="rgba(4,4,14,0.42)" /> : <ellipse cx={10} cy={26} rx={176} ry={30} fill="rgba(190,232,255,0.28)" stroke="rgba(235,250,255,0.85)" strokeWidth={5} />}
      <g clipPath={swim !== undefined ? `url(#${clip})` : undefined}>
        <g transform={`translate(0 ${bob})`}>
          {swim === undefined ? (
            <>
              {leg(-66, Math.PI * 0.85, true)}
              {leg(70, Math.PI * 1.1, true)}
            </>
          ) : null}
          <path d={`M -104 -26 Q ${-168 - (run ? 34 : 0)} ${-34 + Math.sin(g) * 10} ${-172 - (run ? 44 : 0)} ${34 + Math.sin(g) * 16} Q -140 ${26} -128 ${52} Q -124 10 -96 4 Z`} fill={mane} stroke={O} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -112 -8 C -116 -66 -62 -70 -10 -60 C 40 -68 92 -70 108 -22 C 120 26 88 56 44 52 C 0 66 -46 62 -78 54 C -106 44 -112 22 -112 -8 Z" fill={`url(#hb${id})`} stroke={O} strokeWidth={8} strokeLinejoin="round" />
          {swim === undefined ? (
            <>
              {leg(-88, 0, false)}
              {leg(88, Math.PI * 0.3, false, dip)}
            </>
          ) : null}
          <path d="M -46 -66 Q 0 -78 44 -66 L 52 12 Q 2 30 -54 12 Z" fill="#1f63b8" stroke={O} strokeWidth={7} strokeLinejoin="round" />
          <path d="M -53 2 Q 2 20 51 2" fill="none" stroke="#f2c24a" strokeWidth={9} />
          <path d="M -34 -72 Q -30 -96 -10 -84 Q 8 -78 24 -86 Q 42 -92 38 -68 Q 0 -80 -34 -72 Z" fill="#8a3b1e" stroke={O} strokeWidth={6} strokeLinejoin="round" />
          <g transform={`rotate(${nod} 80 -30)`}>
            <path d="M 52 -48 C 70 -92 92 -128 128 -150 L 168 -112 C 140 -84 128 -50 118 -4 C 96 12 64 0 52 -48 Z" fill={`url(#hb${id})`} stroke={O} strokeWidth={8} strokeLinejoin="round" />
            <path d="M 46 -46 L 40 -78 L 60 -76 L 58 -106 L 78 -100 L 82 -130 L 100 -120 L 108 -150 L 124 -136 L 140 -160 L 146 -138 C 112 -118 84 -86 74 -44 Z" fill={mane} stroke={O} strokeWidth={6} strokeLinejoin="round" />
            <path d="M 122 -156 C 146 -172 176 -164 190 -140 C 206 -128 236 -112 244 -92 C 248 -70 226 -60 208 -68 C 182 -72 160 -80 142 -92 C 118 -106 108 -138 122 -156 Z" fill={`url(#hb${id})`} stroke={O} strokeWidth={8} strokeLinejoin="round" />
            <path d="M 214 -110 C 240 -104 250 -86 240 -72 C 228 -60 206 -64 196 -74 Z" fill={lo} opacity={0.75} />
            <circle cx={230} cy={-88} r={5} fill={O} />
            <path d={scared ? "M 206 -72 q 12 12 26 4" : "M 200 -72 q 14 6 30 0"} fill="none" stroke={O} strokeWidth={5} strokeLinecap="round" />
            <g transform={scared ? "rotate(-38 132 -154)" : undefined}>
              <path d="M 124 -152 L 122 -196 L 150 -166 Z" fill={mid} stroke={O} strokeWidth={6} strokeLinejoin="round" />
              <path d="M 146 -162 L 156 -200 L 172 -160 Z" fill={hi} stroke={O} strokeWidth={6} strokeLinejoin="round" />
            </g>
            <ellipse cx={176} cy={-128} rx={scared ? 17 : 13} ry={scared ? 20 : 14} fill="#fff" stroke={O} strokeWidth={5} />
            <circle cx={180} cy={scared ? -122 : -127} r={scared ? 6 : 8} fill={O} />
            <path d="M 150 -88 Q 168 -116 160 -160" fill="none" stroke="#7a1f16" strokeWidth={8} />
            <path d="M 160 -118 L 214 -108" fill="none" stroke="#7a1f16" strokeWidth={7} />
          </g>
        </g>
      </g>
      {swim !== undefined ? (
        <g fill="none" stroke="rgba(240,252,255,0.95)" strokeWidth={6} strokeLinecap="round">
          <path d={`M -150 ${24 + bob * 0.3} q 26 -14 52 0 t 52 0 t 52 0 t 52 0 t 52 0`} />
          <path d="M 170 34 q 18 -10 36 0" />
        </g>
      ) : null}
    </g>
  );
};

/** A Mongol war junk with ribbed sails and a blue war flag, sailing right. */
const Junk: React.FC<{ x: number; y: number; s: number; rock: number; o?: number; flag?: string }> = ({ x, y, s, rock, o = 1, flag = MON_C }) => {
  const sail = (sx: number, w: number, h: number) => (
    <g transform={`translate(${sx} -18)`}>
      <rect x={-4} y={-h - 16} width={8} height={h + 26} fill="#4a2c14" stroke={O} strokeWidth={3} />
      <path d={`M ${-w * 0.42} ${-h * 0.98} Q ${w * 0.3} ${-h * 1.12} ${w * 0.62} ${-h * 0.72} Q ${w * 0.78} ${-h * 0.36} ${w * 0.6} -6 L ${-w * 0.46} -2 Q ${-w * 0.3} ${-h * 0.5} ${-w * 0.42} ${-h * 0.98} Z`} fill="#f0dfb4" stroke={O} strokeWidth={5} strokeLinejoin="round" />
      {[0.25, 0.5, 0.75].map((k) => (
        <path key={k} d={`M ${-w * 0.4} ${-h * k} Q ${w * 0.2} ${-h * k - 8} ${w * 0.68} ${-h * k * 0.92}`} fill="none" stroke="#8a5a2a" strokeWidth={4} />
      ))}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rock})`} opacity={o}>
      <path d="M -96 22 q 20 -10 40 0 t 40 0 t 40 0 t 40 0 t 40 0" fill="none" stroke="rgba(232,248,255,0.75)" strokeWidth={7} strokeLinecap="round" />
      {sail(-34, 58, 74)}
      {sail(30, 74, 104)}
      <path d="M 26 -134 L 26 -160 L 62 -150 L 26 -138 Z" fill={flag} stroke={O} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -92 -34 L -74 -20 L 70 -20 L 100 -40 Q 92 6 66 20 L -62 20 Q -90 8 -92 -34 Z" fill="#8a4a1e" stroke={O} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -84 -10 L 88 -12" stroke="#c98c3e" strokeWidth={6} />
      <path d="M -74 6 L 78 4" stroke="#5b2d10" strokeWidth={4} />
    </g>
  );
};

/** The invasion fleet between Korea and Japan: rows of junks, far ones first. */
const FLEET: { ll: LL; k: number }[] = Array.from({ length: 27 }, (_, i) => {
  const row = Math.floor(i / 5);
  const col = i % 5;
  return { ll: [128.6 + col * 1.62 + (row % 2) * 0.8 + (rnd(i, 5) - 0.5) * 0.5, 40.2 - row * 1.42 + (rnd(i, 6) - 0.5) * 0.4] as LL, k: 0.62 + row * 0.055 };
}).filter(({ ll: [lon, lat] }) => !(lon > 134.2 && lat < 37.6) && !(lat < 34.4 && lon > 131.6) && !(lon < 129.6 && lat > 34.8 && lat < 39) && !(Math.abs(lon - 132.7) < 1.5 && Math.abs(lat - 37.9) < 0.95));
/** the flagship in the middle, with the horse on board */
FLEET.push({ ll: [132.7, 37.7], k: 1.25 });
/** centre of the typhoon */
const EYE: LL = [131.9, 35.6];

const Dark: React.FC<{ k: number }> = ({ k }) => <rect x={-900} y={-900} width={2900} height={3700} fill="#070d22" opacity={0.5 * clamp01(k)} />;
const Rain: React.FC<{ t: number; k: number }> = ({ t, k }) =>
  k <= 0.01 ? null : (
    <g>
      {Array.from({ length: 90 }, (_, i) => {
        const x = ((i * 137.7 + t * 1500) % 1900) - 400;
        const y = ((i * 263.3 + t * 2300) % 2700) - 400;
        return <line key={i} x1={x} y1={y} x2={x + 46} y2={y + 78} stroke="#d6e8ff" strokeWidth={i % 4 ? 3 : 5} strokeLinecap="round" opacity={(i % 3 ? 0.4 : 0.65) * k} />;
      })}
    </g>
  );

/** The typhoon seen from above: white cloud arms winding into a dark eye. */
const Typhoon: React.FC<{ x: number; y: number; r: number; t: number; o?: number }> = ({ x, y, r, t, o = 1 }) => {
  if (r < 4) return null;
  const arm = (a0: number, wide: number) => {
    const N = 26;
    const a: string[] = [];
    const b: string[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const q = a0 + u * 4.1;
      const R = r * (0.15 + 0.85 * Math.pow(u, 0.86));
      const w = r * wide * Math.sin(Math.PI * Math.min(1, u * 0.94 + 0.06)) * (1 + 0.18 * Math.sin(i * 2.3 + a0));
      a.push(`${Math.cos(q) * (R + w)},${Math.sin(q) * (R + w) * 0.86}`);
      b.unshift(`${Math.cos(q) * (R - w * 0.8)},${Math.sin(q) * (R - w * 0.8) * 0.86}`);
    }
    return `M ${a.join(" L ")} L ${b.join(" L ")} Z`;
  };
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <ellipse rx={r * 1.12} ry={r * 0.97} fill="rgba(10,20,52,0.55)" />
      <g transform={`scale(1 0.86) rotate(${(-t * 330) % 360}) scale(1 ${1 / 0.86})`}>
        {[0, 1, 2, 3].map((i) => (
          <path key={`d${i}`} d={arm((i * Math.PI) / 2 + 0.34, 0.15)} fill="#6f8fc4" opacity={0.75} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={arm((i * Math.PI) / 2, 0.125)} fill="#eef6ff" stroke="#b9d2f2" strokeWidth={3} />
        ))}
      </g>
      <ellipse rx={r * 0.17} ry={r * 0.15} fill="#0b1738" stroke="#dcebff" strokeWidth={5} />
    </g>
  );
};

/** Broken masts, planks and barrels on the water after the storm. */
const Wreck: React.FC<{ proj: Proj; view: View; t: number }> = ({ proj, view, t }) => (
  <>
    {([[130.4, 38.2, 0], [133.6, 37.6, 1], [131.6, 35.9, 0], [135.6, 39.4, 0], [132.9, 40.4, 1]] as const).map(([lon, lat, kind], i) => {
      const [x, y] = proj([lon, lat]) as [number, number];
      return (
        <g key={i} transform={`translate(${x} ${y + Math.sin(t * 3 + i * 2) * 6 * view.zoom}) scale(${view.zoom * 0.95}) rotate(${Math.sin(t * 2.2 + i) * 8 + (i % 2 ? 14 : -10)})`}>
          <ellipse cx={0} cy={16} rx={86} ry={16} fill="rgba(200,235,255,0.3)" />
          {kind ? (
            <>
              <path d="M -76 -4 L 70 -22 L 74 -4 L -72 14 Z" fill="#8a4a1e" stroke={O} strokeWidth={6} strokeLinejoin="round" />
              <path d="M -20 -10 L -10 -92 L 58 -60 L 34 -18 Z" fill="#f0dfb4" stroke={O} strokeWidth={5} strokeLinejoin="round" />
            </>
          ) : (
            <>
              <path d="M -82 2 L 40 -14 L 44 2 L -78 18 Z" fill="#a35c27" stroke={O} strokeWidth={6} strokeLinejoin="round" />
              <path d="M -30 20 L 78 10 L 80 26 L -26 36 Z" fill="#7a4018" stroke={O} strokeWidth={6} strokeLinejoin="round" />
            </>
          )}
        </g>
      );
    })}
  </>
);

/** Ripples where a hoof touched the sea. */
const Splash: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) =>
  t < 0 || t > 0.8 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round">
      {[0, 0.12].map((d) => {
        const u = clamp01((t - d) / 0.6);
        return u > 0 && u < 1 ? <ellipse key={d} rx={26 + 90 * u} ry={8 + 26 * u} stroke="#e8f8ff" strokeWidth={8 * (1 - u)} opacity={1 - u * 0.6} /> : null;
      })}
      {[-1, -0.4, 0.4, 1].map((k) => {
        const u = clamp01(t / 0.45);
        return u < 1 ? <circle key={k} cx={k * 70 * u} cy={-110 * u + 150 * u * u} r={9 * (1 - u * 0.5)} fill="#e8f8ff" stroke="none" /> : null;
      })}
    </g>
  );

const HERD: { ll: LL; s: number; coat: number }[] = [
  { ll: [128.4, 46.4], s: 0.92, coat: 1 }, { ll: [138.0, 46.9], s: 0.86, coat: 2 }, { ll: [127.6, 42.9], s: 1.06, coat: 0 },
];

const MON: Attacker = { name: "MONGOLIA", flag: "mongolia", hat: "mongol", color: MON_C };
const JPN: Attacker = { name: "JAPAN", flag: "japan", hat: "kabuto", color: JPN_C };
const CHN: Attacker = { name: "CHINA", flag: "china", hat: "none", color: COL.china };
const KOR: Attacker = { name: "KOREA", flag: "korea", hat: "none", color: COL.korea };

/** Where the fights are; the talk before each one is staged on the same spots. */
const V_CHINA: View = { lon: 109.0, lat: 34.5, zoom: 1.0 };
const V_KOREA: View = { lon: 124.8, lat: 40.6, zoom: 1.05 };
const V_BEACH: View = { lon: 134.3, lat: 34.6, zoom: 1.05 };
const V_END: View = { lon: 134.4, lat: 40.2, zoom: 1.05 };
const CN = { mon: stand({ view: V_CHINA, side: 1 }, "attacker"), chn: stand({ view: V_CHINA, side: 1 }, "defender") };
const KR = { mon: stand({ view: V_KOREA, side: -1 }, "attacker"), kor: stand({ view: V_KOREA, side: -1 }, "defender") };
const BE = { jpn: stand({ view: V_BEACH, side: 1 }, "attacker"), mon: stand({ view: V_BEACH, side: 1 }, "defender") };
const EN = { mon: stand({ view: V_END, side: -1 }, "attacker"), jpn: stand({ view: V_END, side: -1 }, "defender") };


/** The Great Wall: stone, battlements and towers over the hills, ending in a last tower before the sea. */
const WALL_END = 117.0;
const wallLat = (lon: number) => 39.6 + 0.5 * Math.sin((lon - 99) * 0.95) + 0.2 * Math.sin(lon * 2.1);
const Wall: React.FC<{ proj: Proj; view: View }> = ({ proj, view }) => {
  const z = view.zoom;
  const pt = (lon: number) => proj([lon, wallLat(lon)]) as [number, number];
  const H = 74 * z;
  const N = 44;
  const pts = Array.from({ length: N + 1 }, (_, i) => pt(96 + ((WALL_END - 96) * i) / N));
  const top = pts.map(([x, y]) => `${x},${y - H}`);
  const bot = pts.map(([x, y]) => `${x},${y}`).reverse();
  return (
    <g strokeLinejoin="round">
      <polygon points={[...pts.map(([x, y]) => `${x},${y - 10 * z}`), ...pts.map(([x, y]) => `${x},${y + 26 * z}`).reverse()].join(" ")} fill="rgba(6,8,18,0.4)" />
      {pts.slice(0, -1).map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y - H - 20 * z} width={17 * z} height={24 * z} fill="#d9bd8d" stroke={O} strokeWidth={4 * z} />
        </g>
      ))}
      <polygon points={[...top, ...bot].join(" ")} fill="#c8a673" stroke={O} strokeWidth={6 * z} />
      <polygon points={[...pts.map(([x, y]) => `${x},${y - H * 0.3}`), ...bot].join(" ")} fill="#9a7547" opacity={0.75} />
      <polyline points={pts.map(([x, y]) => `${x},${y - H * 0.78}`).join(" ")} fill="none" stroke="#efdab2" strokeWidth={7 * z} />
      {pts.slice(0, -1).map(([x, y], i) => (
        <path key={i} d={`M ${x + 6 * z} ${y - H * (i % 2 ? 0.56 : 0.2)} h ${16 * z}`} stroke="#7c5c36" strokeWidth={4 * z} />
      ))}
      {[97.5, 101.4, 105.3, 109.2, 113.1, WALL_END].map((lon) => {
        const [x, y] = pt(lon);
        const w = 88 * z;
        const h = 140 * z;
        return (
          <g key={lon} transform={`translate(${x} ${y + 10 * z})`}>
            <path d={`M ${-w / 2} 0 L ${-w * 0.43} ${-h} L ${w * 0.43} ${-h} L ${w / 2} 0 Z`} fill="#d4b482" stroke={O} strokeWidth={6 * z} />
            <path d={`M ${w * 0.1} 0 L ${w * 0.1} ${-h} L ${w * 0.43} ${-h} L ${w / 2} 0 Z`} fill="#9a7547" opacity={0.6} />
            {[-0.5, -0.17, 0.16].map((k) => (
              <rect key={k} x={k * w} y={-h - 24 * z} width={w * 0.3} height={27 * z} fill="#e2c899" stroke={O} strokeWidth={4 * z} />
            ))}
            <rect x={-w * 0.13} y={-h * 0.72} width={w * 0.26} height={h * 0.3} rx={w * 0.12} fill="#3a2716" stroke={O} strokeWidth={4 * z} />
          </g>
        );
      })}
    </g>
  );
};

/** China's ships in the harbour: what he is after. The flags change with the owner. */
const HARBOUR: { ll: LL; k: number }[] = [{ ll: [123.4, 35.4], k: 0.95 }, { ll: [122.7, 33.2], k: 1.1 }, { ll: [125.2, 33.4], k: 1.0 }, { ll: [124.2, 31.2], k: 1.15 }];
const Harbour: React.FC<{ proj: Proj; view: View; t: number; flag: string }> = ({ proj, view, t, flag }) => (
  <>
    {HARBOUR.map(({ ll, k }, i) => {
      const [x, y] = proj(ll) as [number, number];
      return <Junk key={i} x={x} y={y} s={k * view.zoom} rock={Math.sin(t * 2.2 + i) * 4} flag={flag} />;
    })}
  </>
);

/** The little island where Korea's king sits, safe from the horses. */
const ISLAND: LL = [125.0, 37.75];
const Island: React.FC<{ proj: Proj; view: View; t: number; jump: number; eyes?: "smug" | "shock" }> = ({ proj, view, t, jump, eyes = "smug" }) => {
  const [x, y] = proj(ISLAND) as [number, number];
  return (
    <g transform={`translate(${x} ${y}) scale(${view.zoom})`} strokeLinejoin="round">
      <ellipse cx={0} cy={40} rx={190 + 6 * Math.sin(t * 3)} ry={52} fill="none" stroke="rgba(225,245,255,0.7)" strokeWidth={6} />
      <path d="M -166 34 Q -150 -6 -84 -10 Q 0 -34 88 -12 Q 158 -4 166 34 Q 100 74 0 72 Q -108 74 -166 34 Z" fill="#e9cf93" stroke={O} strokeWidth={7} />
      <path d="M -138 24 Q -118 -16 -70 -18 Q 0 -44 76 -20 Q 128 -14 138 22 Q 70 50 0 48 Q -80 50 -138 24 Z" fill="#6fae4c" stroke={O} strokeWidth={5} />
      <g transform="translate(-86 0)">
        <path d="M -8 4 L -5 -66 L 5 -66 L 8 4 Z" fill="#6d4522" stroke={O} strokeWidth={5} />
        {[[-40, -58, 1], [-76, -46, 0.82], [-108, -34, 0.64]].map(([ty, , k]) => (
          <path key={ty} d={`M ${-52 * k} ${ty} Q 0 ${ty - 62 * k} ${52 * k} ${ty} Q 0 ${ty + 14 * k} ${-52 * k} ${ty} Z`} fill="#2f7a47" stroke={O} strokeWidth={5} />
        ))}
      </g>
      {jump > 0 ? <Ball id="king" x={lerp(330, 34, jump)} y={lerp(-210, -48, jump) - 230 * Math.sin(Math.PI * jump) - (jump >= 1 ? Math.abs(Math.sin(t * 5)) * 7 : 0)} r={62 * Math.min(1, jump * 5)} flag="korea" hat="crown" eyes={eyes} look={-0.7} /> : null}
    </g>
  );
};

/** The sand he is washed up on. */
const Beach: React.FC<{ proj: Proj; view: View }> = ({ proj, view }) => {
  const [x, y] = proj([BE.mon.ll[0] - 0.2, BE.mon.ll[1]]) as [number, number];
  return (
    <g transform={`translate(${x} ${y}) scale(${view.zoom})`} strokeLinejoin="round">
      <path d="M -250 214 Q -210 150 -60 158 Q 130 138 300 176 Q 400 214 300 262 Q 120 306 -80 290 Q -250 282 -250 214 Z" fill="rgba(225,245,255,0.55)" />
      <path d="M -224 214 Q -190 164 -56 170 Q 124 152 280 184 Q 366 214 280 250 Q 110 288 -74 274 Q -224 268 -224 214 Z" fill="#f0d79c" stroke={O} strokeWidth={6} />
      <path d="M 40 232 l 18 -14 l 18 14 l -10 18 h -16 Z M -130 238 l 12 -10 l 12 10 l -6 12 h -12 Z" fill="#ff9d8a" stroke={O} strokeWidth={4} />
    </g>
  );
};
/** Japan's samurai waiting behind it, in pixels of the beach fight's own view. */
const Samurai: React.FC<{ proj: Proj; view: View; t: number }> = ({ proj, view, t }) => (
  <>
    {([[138.6, 38.6, 78], [140.9, 37.2, 84], [141.2, 32.4, 90], [138.2, 30.6, 94]] as const).map(([lon, lat, r], i) => {
      const [x, y] = proj([lon, lat]) as [number, number];
      return <Ball key={i} id={`sa${i}`} x={x} y={y - Math.abs(Math.sin(t * 6.7 + i)) * 12 * view.zoom} r={r * view.zoom} flag="japan" hat="kabuto" eyes="angry" look={-0.6} />;
    })}
  </>
);
/** Horses running after him: the same way, a little later. */
const Followers: React.FC<{ proj: Proj; view: View; t: number; way: WP[]; id: string; s?: number }> = ({ proj, view, t, way, id, s = 0.86 }) => (
  <>
    {([[0.16, -4.3, 0.5, 1], [0.27, -7.4, -0.5, 0], [0.38, -10.4, 0.7, 2]] as const).map(([lag, dx, dy, coat], i) => {
      const w = walk(t - lag, way);
      const [x, y] = proj([w.ll[0] + dx * w.dir, w.ll[1] + dy]) as [number, number];
      return <Horse key={i} id={`${id}${i}`} x={x} y={y} s={s * view.zoom} coat={coat} dir={w.dir} gallop={w.run > 0 ? t * 15 + i * 2.1 : undefined} />;
    })}
  </>
);

const S1 = said(1, "swim");
const LOOK = S1 + 0.52; // the camera pulls back to the horse at the water
const W8 = said(8, "wind");
const STORM_AT = W8 + 0.28;
/** typhoon: from Korea once round the eye and out onto the beach */
const flung = (t: number) => {
  const u = clamp01((t - STORM_AT - 0.12) / 1.1);
  const e = u * u * (3 - 2 * u);
  const a = lerp(158, 211 + 360, e) * (Math.PI / 180);
  const R0 = Math.hypot(BE.mon.ll[0] - EYE[0], BE.mon.ll[1] - EYE[1]);
  const end = Math.atan2(BE.mon.ll[1] - EYE[1], BE.mon.ll[0] - EYE[0]);
  const q = lerp(a, end + 2 * Math.PI, e * e);
  const R = lerp(4.9, R0, e);
  return { u, ll: [EYE[0] + Math.cos(q) * R, EYE[1] + Math.sin(q) * R * 0.86 + (1 - e) * 0.2] as LL };
};
const T4 = said(4, "around");
const AROUND: WP[] = [
  { t: T4 - 0.42, ll: [111.4, 42.5], R: 178 }, { t: T4 - 0.02, ll: [116.4, 42.3], R: 178 }, { t: T4 + 0.24, ll: [119.2, 40.7], R: 180 }, { t: T4 + 0.46, ll: [118.7, 38.5], R: 188 },
  { t: T4 + 0.72, ll: [116.2, 36.4], R: 200 }, { t: T4 + 1.0, ll: CN.mon.ll, R: CN.mon.R },
];
const TO_KOREA: WP[] = [{ t: 0.55, ll: CN.mon.ll, R: 330 }, { t: 0.95, ll: [116.6, 38.6], R: 250 }, { t: 1.42, ll: KR.mon.ll, R: KR.mon.R }];
const R10 = said(10, "cheated");
const HOME: WP[] = [{ t: R10 + 0.42, ll: [129.4, 35.2], R: 205 }, { t: R10 + 0.72, ll: [126.2, 33.7], R: 195 }, { t: R10 + 1.02, ll: [122.6, 36.0], R: 190 }, { t: R10 + 1.4, ll: KR.mon.ll, R: KR.mon.R }];

/** thrown home, he comes back for the last word */
const CHARGE: WP[] = [{ t: 0.45, ll: [106.0, 46.6], R: 260 }, { t: 1.0, ll: [117.0, 45.6], R: 230 }, { t: said(13, "your") + 0.3, ll: EN.mon.ll, R: EN.mon.R }];

const SHOTS: Shot[] = [
  // 0 MON: Nobody has ever stopped my horses!
  {
    cam: [
      { t: 0, view: { lon: 134.0, lat: 41.3, zoom: 1.08 } },
      { t: 0.2, view: { lon: 133.9, lat: 42.9, zoom: 1.32 }, dur: 0.85 },
      { t: said(0, "stopped") - 0.12, view: { lon: 137.4, lat: 38.2, zoom: 1.6 }, dur: 0.3 },
      { t: said(0, "my") - 0.02, view: { lon: 133.2, lat: 43.0, zoom: 1.08 }, dur: 0.34 },
    ],
    behind: ({ t, proj, view }) => (
      <>
        {HERD.map(({ ll, s, coat }, i) => {
          const [x, y] = proj([ll[0] + 0.45 * t, ll[1]]) as [number, number];
          return <Horse key={i} id={`h${i}`} x={x} y={y} s={s * view.zoom} coat={coat} gallop={t * 15 + i * 2.1} />;
        })}
      </>
    ),
    actors: ({ t, proj, view }) => {
      const point = pop(t, said(0, "my") - 0.05, 0.3);
      return [
        japan({ ...on(proj, view, [138.3, 37.4], 178), hat: "none", eyes: "flat", look: -0.75, lean: Math.sin(t * 3) * 2 }),
        mongol({ ...on(proj, view, [133.4, 43.5], 218), speaker: "MON", eyes: t > said(0, "my") - 0.05 ? "smug" : "angry", look: 0.6, lean: 4 + 5 * point, blade: { phi: 112 - 74 * point + Math.sin(t * 5) * 3, hf: 0.86, hy: 0.22 } }),
      ];
    },
  },
  // 1 JPN: Can they swim?  (the helmet drops on "swim"; then the horse at the water's edge)
  {
    cam: [
      { t: 0, view: { lon: 137.9, lat: 37.6, zoom: 1.5 } },
      { t: LOOK, view: { lon: 133.8, lat: 42.0, zoom: 1.0 }, dur: 0.36 },
      { t: LOOK + 0.45, view: { lon: 133.0, lat: 42.7, zoom: 1.16 }, dur: 0.6 },
    ],
    behind: ({ t, proj, view }) => {
      const [bx, by] = proj([138.3, 36.8]) as [number, number];
      const [hx, hy] = proj([133.6, 44.0]) as [number, number];
      const go = ease((t - 0.1) / (LOOK + 0.05));
      const dip = pop(t, LOOK + 0.3, 0.22) * (1 - ease((t - LOOK - 0.62) / 0.16));
      const s = view.zoom;
      const x = hx - 330 * (1 - go) * s;
      return (
        <>
          <Splash x={x + 158 * s} y={hy + 92 * s} s={s} t={t - LOOK - 0.44} />
          <Horse id="edge" x={x - 26 * ease((t - LOOK - 0.62) / 0.16) * s} y={hy} s={1.02 * s} coat={0} gallop={go < 0.98 ? t * 14 : undefined} dip={dip} scared={t > LOOK + 0.5} />
          <TransformBurst x={bx} y={by} r={218 * s} t={t - S1 - 0.2} />
        </>
      );
    },
    actors: ({ t, proj, view }) => {
      const at = S1 - 0.06;
      const u = clamp01((t - at) / 0.26);
      const hit = t - at - 0.26;
      const sq = hit >= 0 ? 0.13 * Math.exp(-hit / 0.09) * Math.cos(hit * 30) : 0;
      const out = pop(t, at + 0.2, 0.3);
      return [
        mongol({ ...on(proj, view, [128.6, 43.6], 150), eyes: t > LOOK + 0.5 ? "shock" : t > LOOK ? "flat" : "smug", look: 0.35, blade: { phi: 26, hf: 0.86, hy: 0.2 } }),
        japan({ ...on(proj, view, [138.3, 36.8], 214), speaker: "JPN", hat: t >= at ? "kabuto" : "none", hatDrop: u * u, eyes: hit > 0 ? "smug" : "flat", look: -0.4, sx: 1 + sq, sy: 1 - sq, blade: out > 0.02 ? { phi: 160 - 130 * out, hf: 0.86, hy: 0.2, len: 1.62 * Math.min(1, out) } : undefined }),
      ];
    },
  },
  // 2 MON: Then I need ships.  (from the horse that will not go in, he turns round: China's harbour is full of them)
  {
    cam: [
      { t: 0, view: { lon: 131.4, lat: 43.0, zoom: 1.24 } },
      { t: said(2, "ships") - 0.16, view: { lon: 119.8, lat: 37.6, zoom: 0.72 }, dur: 0.62 },
    ],
    behind: ({ t, proj, view }) => {
      const [hx, hy] = proj([133.25, 44.0]) as [number, number];
      return (
        <>
          <Horse id="edge" x={hx} y={hy} s={1.02 * view.zoom} coat={0} scared />
        </>
      );
    },
    actors: ({ t, proj, view }) => {
      const turn = ease((t - said(2, "ships") + 0.2) / 0.3);
      return [
        mongol({ ...on(proj, view, [128.4, 43.4], 200), speaker: "MON", eyes: turn > 0.5 ? "smug" : "flat", look: lerp(0.5, -0.8, turn), lean: -5 * turn, face: turn > 0.5 ? -1 : 1, blade: { phi: 30 + 70 * turn, hf: 0.86, hy: 0.2 } }),
        china({ ...on(proj, view, [111.0, 35.4], 178), eyes: "flat", look: 0.7 }),
        japan({ ...on(proj, view, [138.3, 36.8], 150), eyes: "smug", look: -0.7, blade: { phi: 26, hf: 0.86, hy: 0.2 } }),
      ];
    },
  },
  // 3 CHN: Nobody gets past my wall!
  {
    cam: [
      { t: 0, view: { lon: 109.6, lat: 39.5, zoom: 0.9 } },
      { t: said(3, "my") - 0.1, view: { lon: 109.6, lat: 39.7, zoom: 0.97 }, dur: 0.6 },
    ],
    behind: ({ t, proj, view }) => <Followers proj={proj} view={view} t={t - 3} way={AROUND} id="w" />,
    actors: ({ t, proj, view }) => {
      const bump = Math.max(0, Math.sin((t - 0.3) * 9)) * (t > 0.3 && t < 1.3 ? 1 : 0);
      return [
        mongol({ ...on(proj, view, [AROUND[0].ll[0], AROUND[0].ll[1] - 0.5 * bump], 178), eyes: t > said(3, "wall") ? "flat" : "angry", look: 0.1, face: -1, lean: Math.sin(t * 9) * 3, blade: { phi: 30 + 60 * bump, hf: 0.86, hy: 0.2 } }),
        china({ ...on(proj, view, [108.4, 35.4], 206), speaker: "CHN", eyes: "smug", look: 0.15, lean: Math.sin(t * 4) * 2, blade: { phi: 24 + Math.sin(t * 5) * 4, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 4 MON: Then I will go around it.  (and he simply does; the camera goes with him and stops where they fight)
  {
    cam: [
      { t: 0, view: { lon: 109.6, lat: 39.7, zoom: 0.99 } },
      { t: T4 - 0.35, view: { lon: 114.2, lat: 40.0, zoom: 0.92 }, dur: 0.62 },
      { t: T4 + 0.42, view: { ...V_CHINA, zoom: 0.98 }, dur: 0.68 },
    ],
    behind: ({ t, proj, view }) => (
      <Followers proj={proj} view={view} t={t} way={AROUND} id="w" />
    ),
    actors: ({ t, proj, view }) => {
      const w = walk(t, AROUND);
      const back = ease((t - T4 - 0.45) / 0.45);
      const seen = t > T4 + 0.55;
      const [cx, cy] = [lerp(108.4, CN.chn.ll[0], back), lerp(35.4, CN.chn.ll[1], back)];
      return [
        china({ ...on(proj, view, [cx, cy], lerp(206, CN.chn.R, back)), eyes: seen ? "shock" : t > T4 - 0.1 ? "flat" : "smug", look: seen ? 0.75 : lerp(0.15, 0.7, ease((t - T4 + 0.3) / 0.3)), lean: seen ? -6 : 0, blade: { phi: lerp(24, 40, back), hf: 0.86, hy: 0.15 } }),
        mongol({ ...onWay(proj, view, t, w), speaker: "MON", eyes: t < T4 + 0.3 ? "smug" : "angry", look: w.dir * 0.6, face: t < T4 + 0.24 ? 1 : -1, blade: { phi: 52, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 5 MON: Korea. Build me ships.  (China lights up in his color, he calls across the bay and rides there)
  {
    cam: [
      { t: 0, view: { lon: 104.0, lat: 40.5, zoom: 0.38 } },
      { t: 0.62, view: { ...V_KOREA, zoom: 1.0 }, dur: 0.85 },
    ],
    behind: ({ t, proj, view }) => (
      <>
        <Followers proj={proj} view={view} t={t} way={TO_KOREA} id="k" s={0.8} />
      </>
    ),
    actors: ({ t, proj, view }) => {
      const w = walk(t, TO_KOREA);
      const there = ease((t - 1.35) / 0.25);
      return [
        mongol({ ...onWay(proj, view, t, w), speaker: "MON", eyes: "smug", look: 0.7, blade: { phi: lerp(12, 76, there) + Math.sin(t * 6) * 4, hf: 0.86, hy: 0.15 } }),
        korea({ ...on(proj, view, KR.kor.ll, KR.kor.R), face: -1, eyes: t > said(5, "Build") ? "angry" : "flat", look: -0.75, lean: 4 * Math.sin(t * 3) }),
      ];
    },
  },
  // 6 KOR: No! My king moved to an island.  (the king waves; the horse tests the water and will not go in)
  {
    cam: [
      { t: 0, view: { ...V_KOREA, zoom: 1.04 } },
      { t: said(6, "king") - 0.1, view: { lon: 124.7, lat: 39.6, zoom: 1.2 }, dur: 0.5 },
      { t: said(6, "island") + 0.6, view: { ...V_KOREA, zoom: 1.0 }, dur: 0.6 },
    ],
    behind: ({ t, proj, view }) => {
      const s = view.zoom;
      const at = said(6, "island");
      const go = ease((t - said(6, "king")) / 0.7);
      const dip = pop(t, at - 0.12, 0.2) * (1 - ease((t - at - 0.24) / 0.16));
      const [x, y] = proj([120.4 + 0.95 * go - 0.35 * ease((t - at - 0.24) / 0.2), 38.0]) as [number, number];
      return (
        <>
          <Splash x={x + 146 * s} y={y + 84 * s} s={0.9 * s} t={t - at - 0.02} />
          <Horse id="shy" x={x} y={y} s={0.92 * s} coat={0} gallop={go > 0.02 && go < 0.97 ? t * 13 : undefined} dip={dip} scared={t > at + 0.1} />
        </>
      );
    },
    actors: ({ t, proj, view }) => {
      const at = said(6, "island");
      const mad = t > at + 0.5;
      const draw = pop(t, at + 0.55, 0.3);
      return [
        mongol({ ...on(proj, view, KR.mon.ll, KR.mon.R), eyes: mad ? "angry" : t > said(6, "king") ? "flat" : "shock", look: mad ? 0.75 : t > said(6, "king") ? 0.35 : 0.7, lean: mad ? 5 : 0, blade: { phi: lerp(76, 40, draw), hf: 0.86, hy: 0.15 } }),
        korea({ ...on(proj, view, KR.kor.ll, KR.kor.R), face: -1, speaker: "KOR", eyes: t < 0.8 || mad ? "angry" : "smug", look: -0.7, blade: draw > 0.02 ? { phi: 160 - 120 * draw, hf: 0.86, hy: 0.15, len: 1.62 * Math.min(1, draw) } : undefined }),
      ];
    },
  },
  // 7 MON: But now I have four thousand ships.  (the empire, his face, then the sea full of ships; the horse rides the first one)
  {
    cam: [
      { t: 0, view: { lon: 119.0, lat: 41.5, zoom: 0.56 } },
      { t: 0.42, view: { lon: 127.9, lat: 38.4, zoom: 1.3 }, dur: 0.55 },
      { t: said(7, "four") - 0.1, view: { lon: 132.4, lat: 37.6, zoom: 0.94 }, dur: 0.6 },
    ],
    behind: ({ t, proj, view }) => <Ships t={t} proj={proj} view={view} seen={(i) => pop(t, said(7, "four") - 0.1 + i * 0.03, 0.3)} />,
    actors: ({ t, proj, view }) => {
      const w = walk(t, [{ t: 0.05, ll: KR.mon.ll, R: 240 }, { t: 0.7, ll: [127.4, 37.6], R: 206 }]);
      return [
        japan({ ...on(proj, view, [138.4, 36.6], 128), eyes: t > said(7, "thousand") ? "flat" : "smug", look: -0.6, blade: { phi: 24, hf: 0.86, hy: 0.2 } }),
        mongol({ ...onWay(proj, view, t, w), speaker: "MON", eyes: "smug", look: 0.55, blade: { phi: 34 + 48 * pop(t, said(7, "four") - 0.1, 0.35) + Math.sin(t * 5) * 3, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 8 JPN: And I have one wind.  (deadpan; the typhoon takes the fleet and throws him out onto the beach)
  {
    cam: [
      { t: 0, view: { lon: 137.5, lat: 37.2, zoom: 1.55 } },
      { t: W8 + 0.14, view: { lon: 132.6, lat: 37.0, zoom: 0.95 }, dur: 0.45 },
      { t: STORM_AT + 0.85, view: { ...V_BEACH, zoom: 1.0 }, dur: 0.6 },
    ],
    behind: ({ t, proj, view }) => {
      const k = ease((t - STORM_AT) / 0.5);
      const [x, y] = proj(EYE) as [number, number];
      return (
        <>
          <Typhoon x={x} y={y} r={430 * view.zoom * k} t={t} />
          <Ships t={t + lineStart(8) - lineStart(7)} proj={proj} view={view} seen={() => 1} storm={(t - STORM_AT - 0.1) * 1.25} />
          <g opacity={ease((t - STORM_AT - 0.7) / 0.4)}>
            <Beach proj={proj} view={view} />
            <Samurai proj={proj} view={view} t={t} />
          </g>
        </>
      );
    },
    front: ({ t, proj, view }) => {
      const [x, y] = proj(BE.mon.ll) as [number, number];
      return (
        <>
          <Rain t={t} k={ease((t - STORM_AT + 0.1) / 0.45)} />
          <Splash x={x} y={y + 170 * view.zoom} s={2.1 * view.zoom} t={t - STORM_AT - 1.2} />
        </>
      );
    },
    actors: ({ t, proj, view }) => {
      const wind = t > STORM_AT;
      const f = flung(t);
      return [
        mongol(
          f.u > 0
            ? { ...on(proj, view, f.ll, lerp(150, BE.mon.R, f.u)), eyes: "shock", look: 0.2, lean: -(720 + 78) * ease(f.u) }
            : { ...on(proj, view, [127.35, 37.18], 150), eyes: wind ? "shock" : "smug", look: 0.6, lean: wind ? -9 + Math.sin(t * 21) * 3 : 0, blade: { phi: wind ? 10 : 34, hf: 0.86, hy: 0.15 } },
        ),
        japan({ ...on(proj, view, [lerp(138.2, BE.jpn.ll[0], f.u), lerp(36.5, BE.jpn.ll[1], f.u)], lerp(212, BE.jpn.R, f.u)), speaker: "JPN", eyes: wind ? "smug" : "flat", look: -0.35, blade: { phi: lerp(34, 96, ease((t - W8) / 0.25) - 0.6 * ease((t - STORM_AT - 0.7) / 0.4)), hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 9 JPN: Welcome to my beach.  (he lies there with stars in his eyes, looks up: the whole army; he grabs his sword)
  {
    cam: [{ t: 0, view: { ...V_BEACH, zoom: 1.0 } }],
    behind: ({ t, proj, view }) => (
      <>
        <Beach proj={proj} view={view} />
        <Samurai proj={proj} view={view} t={t} />
      </>
    ),
    front: ({ t }) => <Rain t={t + 3} k={1} />,
    actors: ({ t, proj, view }) => {
      const up = pop(t, said(9, "beach") + 0.05, 0.32);
      const arm = pop(t, said(9, "beach") + 0.3, 0.3);
      return [
        mongol({ ...on(proj, view, BE.mon.ll, BE.mon.R), eyes: up > 0.5 ? (arm > 0.5 ? "angry" : "shock") : "flat", look: 0.6, lean: -78 * (1 - up) + Math.sin(t * 22) * 1.2, blade: arm > 0.02 ? { phi: 165 - 125 * arm, hf: 0.86, hy: 0.15, len: 1.62 * Math.min(1, arm) } : undefined }),
        japan({ ...on(proj, view, BE.jpn.ll, BE.jpn.R), speaker: "JPN", eyes: "smug", look: -0.7, blade: { phi: 58 - 20 * arm + Math.sin(t * 4) * 3, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 10 MON: The wind cheated.  (soaked, among the wrecks, the horse swims past; then home, the long way round Korea)
  {
    cam: [
      { t: 0, view: { lon: 130.8, lat: 35.6, zoom: 1.2 } },
      { t: 0.1, view: { lon: 130.6, lat: 36.0, zoom: 1.36 }, dur: 0.9 },
      { t: R10 + 0.36, view: { lon: 126.6, lat: 37.6, zoom: 0.92 }, dur: 0.5 },
      { t: R10 + 0.86, view: { ...V_KOREA, zoom: 1.0 }, dur: 0.6 },
    ],
    behind: ({ t, proj, view }) => {
      const w = walk(t - 0.28, HOME);
      const start = [134.4 - 1.5 * Math.min(t, R10 + 0.42), 36.6] as LL;
      const k = ease((t - R10 - 0.5) / 0.4);
      const [x, y] = proj([lerp(start[0], w.ll[0] + 0.5, k), lerp(start[1], w.ll[1] - 2.3, k)]) as [number, number];
      return (
        <>
          <Wreck proj={proj} view={view} t={t} />
          <Horse id="swim" x={x} y={y} s={0.9 * view.zoom} coat={0} dir={-1} swim={t} />
        </>
      );
    },
    front: ({ t, proj, view }) => {
      // sea water running off the helmet
      const [x, y] = proj(walk(t, HOME).ll) as [number, number];
      return (
        <>
          {Array.from({ length: 9 }, (_, i) => {
            const u = (t * 1.5 + rnd(i, 9)) % 1;
            const side = (i % 2 ? 1 : -1) * (0.55 + 0.5 * rnd(i, 10));
            return <path key={i} transform={`translate(${x + side * 200 * view.zoom} ${y + (-60 + 260 * u * u) * view.zoom}) scale(${view.zoom * (0.8 + 0.5 * rnd(i, 11))})`} d="M 0 -16 Q 12 2 0 10 Q -12 2 0 -16 Z" fill="#bfe9ff" stroke="#2b5f8c" strokeWidth={3} opacity={1 - u * 0.7} />;
          })}
        </>
      );
    },
    actors: ({ t, proj, view }) => {
      const w = walk(t, HOME);
      const p = onWay(proj, view, t, w);
      const up = pop(t, 0.02, 0.3);
      return [
        japan({ ...on(proj, view, [138.4, 36.4], 170), eyes: "smug", look: -0.7, blade: { phi: 30, hf: 0.86, hy: 0.15 } }),
        mongol({ ...p, speaker: "MON", eyes: "flat", look: lerp(0.15, -0.7, w.run), lean: p.lean - 78 * (1 - up) + Math.sin(t * 24) * 1.4 }),
      ];
    },
  },
  // 11 KOR: No ships left? Then go home.  (Korea stands up behind him; he turns round)
  {
    cam: [
      { t: 0, view: { ...V_KOREA, zoom: 0.98 } },
      { t: said(11, "Then") - 0.1, view: { ...V_KOREA, zoom: 1.03 }, dur: 0.6 },
    ],
    behind: ({ t, proj, view }) => {
      const [x, y] = proj([121.9, 38.0]) as [number, number];
      return (
        <>
          <Horse id="swim" x={x} y={y} s={0.9 * view.zoom} coat={0} dir={-1} swim={t + 2} />
        </>
      );
    },
    actors: ({ t, proj, view }) => {
      const rise = pop(t, -0.12, 0.32);
      const turn = ease((t - said(11, "left")) / 0.25);
      const arm = pop(t, said(11, "home") + 0.1, 0.3);
      return [
        mongol({ ...on(proj, view, KR.mon.ll, KR.mon.R), eyes: arm > 0.5 ? "angry" : turn > 0.5 ? "shock" : "flat", look: lerp(-0.7, 0.75, turn), blade: arm > 0.02 ? { phi: 160 - 120 * arm, hf: 0.86, hy: 0.15, len: 1.62 * Math.min(1, arm) } : undefined }),
        korea({ ...on(proj, view, KR.kor.ll, Math.max(0.01, KR.kor.R * rise)), face: -1, speaker: "KOR", eyes: t > said(11, "Then") ? "angry" : "smug", look: -0.7, blade: { phi: lerp(20, 62, ease((t - said(11, "Then")) / 0.25)), hf: 0.86, hy: 0.15 } }),
      ].filter((a) => a.r > 3);
    },
  },
  // 12 CHN: My turn.  (he comes down right in front of China)
  {
    cam: [{ t: 0, view: { ...V_CHINA, zoom: 1.0 } }],
    actors: ({ t, proj, view }) => {
      const L = landing(t, said(12, "My") + 0.12, CN.chn.R * view.zoom);
      const m = on(proj, view, CN.chn.ll, CN.chn.R);
      const arm = pop(t, said(12, "turn") + 0.25, 0.3);
      return [
        mongol({ ...m, y: m.y + L.dy, lean: L.lean, sx: L.sx, sy: L.sy, eyes: arm > 0.5 ? "angry" : "shock", look: 0.7, noShadow: !L.down, blade: arm > 0.02 ? { phi: 160 - 120 * arm, hf: 0.86, hy: 0.15, len: 1.62 * Math.min(1, arm) } : undefined }),
        china({ ...on(proj, view, CN.mon.ll, CN.mon.R), face: -1, speaker: "CHN", eyes: "smug", look: -0.7, blade: { phi: 28 + 14 * Math.sin(t * 9), hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 13 JPN: So, who stopped your horses?  (the map is back in its old colors; he charges once more, everyone is waiting)
  {
    cam: [
      { t: 0, view: { lon: 120.5, lat: 41.0, zoom: 0.52 } },
      { t: 0.42, view: { lon: 137.2, lat: 38.4, zoom: 1.4 }, dur: 0.6 },
      { t: said(13, "your") - 0.1, view: { ...V_END, zoom: 0.94 }, dur: 0.6 },
    ],
    behind: ({ t, proj, view }) => <Followers proj={proj} view={view} t={t} way={CHARGE} id="c" />,
    actors: ({ t, proj, view }) => {
      const cheer = (k: number) => 14 + 16 * Math.abs(Math.sin(t * 6.7 + k));
      const w = walk(t, CHARGE);
      const L = landing(t, 0.12, 240 * view.zoom);
      const p = onWay(proj, view, t, w);
      const mad = t > said(13, "horses") + 0.1;
      const c = ease((t - 0.3) / 0.6);
      return [
        china({ ...on(proj, view, [lerp(110.5, 124.6, c), lerp(34.0, 36.4, c)], 150), eyes: "smug", look: 0.5, blade: { phi: cheer(1), hf: 0.86, hy: 0.1 } }),
        korea({ ...on(proj, view, [128.4, 34.6], 136), eyes: "smug", look: 0.3, blade: { phi: cheer(0), hf: 0.86, hy: 0.1 } }),
        mongol({ ...p, y: p.y + L.dy, lean: p.lean + L.lean, sx: L.sx, sy: L.sy, eyes: mad || t > 0.4 ? "angry" : "shock", look: 0.7, noShadow: !L.down, blade: t > 0.5 ? { phi: lerp(20, 40, ease((t - 1.6) / 0.4)), hf: 0.86, hy: 0.2 } : undefined }),
        japan({ ...on(proj, view, [lerp(138.0, EN.jpn.ll[0], ease((t - 1.5) / 0.5)), lerp(37.2, EN.jpn.ll[1], ease((t - 1.5) / 0.5))], 206), speaker: "JPN", eyes: mad ? "angry" : "smug", look: -0.55, blade: { phi: 34 + Math.sin(t * 5) * 5, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 14 WHO WINS? is the closing duel below
  {},
];

/** The fleet: sails in, rocks on the water; in the storm it is dragged round the typhoon, tips over and goes down. */
function Ships({ t, proj, view, seen, storm = -1 }: { t: number; proj: Proj; view: View; seen: (i: number) => number; storm?: number }) {
  const [ex, ey] = proj(EYE) as [number, number];
  const z = view.zoom;
  return (
    <>
      {FLEET.map(({ ll, k }, i) => {
        const p = Math.max(0, seen(i));
        if (p < 0.02) return null;
        let [x, y] = proj([ll[0] + 0.12 * Math.min(t, 3), ll[1]]) as [number, number];
        let rock = Math.sin(t * 2.4 + i) * 5;
        let s = k * z * p;
        let o = 1;
        if (storm > 0) {
          const q = Math.max(0, storm - 0.05 * (i % 5));
          const dx = x - ex;
          const dy = y - ey;
          const R = Math.hypot(dx, dy) * (1 - 0.35 * ease(q / 1.4));
          const a = Math.atan2(dy, dx) - 2.4 * q * q - 0.7 * q;
          x = ex + Math.cos(a) * R;
          y = ey + Math.sin(a) * R * (1 - 0.1 * ease(q));
          rock += (i % 2 ? 1 : -1) * 260 * ease(q / 1.5) + Math.sin(q * 20 + i) * 14;
          const sink = ease((q - 0.55 - 0.7 * rnd(i, 3)) / 0.5);
          s *= 1 - 0.75 * sink;
          o = 1 - sink;
        }
        if (o <= 0.02) return null;
        return (
          <g key={i}>
            <Junk x={x} y={y} s={s} rock={rock} o={o} />
            {i === FLEET.length - 1 ? <Horse id="ship" x={x - 4 * s} y={y - 78 * s} s={0.72 * s} coat={0} scared={storm > 0} tilt={rock} /> : null}
          </g>
        );
      })}
    </>
  );
}

const stormy: ShotFn = ({ t }) => <Rain t={t + 2} k={1 - 0.6 * ease((t - 2.4) / 0.8)} />;
/** Every takeover is a sword duel on the spot where the two were just talking. Times: mongol-timing.json. */
const DUELS: Record<string, DuelLook> = {
  CHINA: { id: "cn", view: V_CHINA, side: 1, flag: "china", ids: ["156"], attacker: MON, behind: ({ t, proj, view }) => <Followers proj={proj} view={view} t={t + 20} way={AROUND} id="w" /> },
  KOREA: { id: "kr", view: V_KOREA, side: -1, flag: "korea", ids: ["408", "410"], attacker: MON, behind: ({ t, proj, view }) => {
      const [x, y] = proj([121.0, 38.0]) as [number, number];
      return (
        <>
          <Horse id="shy" x={x} y={y} s={0.92 * view.zoom} coat={0} scared />
        </>
      );
    } },
  STORM: { id: "st", view: V_BEACH, side: 1, flag: "mongolia", hat: "mongol", ids: [], attacker: JPN, fall: "down", survives: true, behind: ({ t, proj, view }) => (
      <>
        <Beach proj={proj} view={view} />
        <Samurai proj={proj} view={view} t={t} />
      </>
    ), front: stormy },
  "FREE KOREA": { id: "fk", view: V_KOREA, side: 1, flag: "mongolia", hat: "mongol", ids: ["408", "410"], attacker: KOR, survives: true },
  "FREE CHINA": { id: "fc", view: V_CHINA, side: 1, flag: "mongolia", hat: "mongol", ids: ["156"], attacker: CHN, survives: true },
};

/** What stands on the map through the whole story. */
const KOREA_FALLS = timing.duels[1].start + 1.88;
const scenery = ({ t, proj, view }: { t: number; proj: Proj; view: View }) => {
  const storm = timing.duels[2].start;
  const dark = ease((t - lineStart(8) - STORM_AT + 0.1) / 0.45) * (1 - 0.75 * ease((t - storm - 2.4) / 0.8)) * (1 - ease((t - lineStart(10) - 0.2) / 0.6));
  const jump = clamp01((t - lineStart(6) - said(6, "king") + 0.05) / 0.62);
  return (
    <>
      {dark > 0 ? <Dark k={dark} /> : null}
      <Wall proj={proj} view={view} />
      {t < lineStart(7) + 0.5 && t > lineStart(2) ? <Harbour proj={proj} view={view} t={t} flag={t > timing.duels[0].start + 1.9 ? MON_C : "#d8262c"} /> : null}
      {t > lineStart(3) ? <Island proj={proj} view={view} t={t} jump={jump} eyes={t > KOREA_FALLS && t < timing.duels[3].start + 1.4 ? "shock" : "smug"} /> : null}
    </>
  );
};

export const MongolVideo = makeDuelStory({
  timing,
  beat: BEAT,
  shots: SHOTS,
  duels: DUELS,
  endDuel: {
    view: V_END,
    side: -1,
    attacker: { flag: "mongolia", hat: "mongol" },
    defender: { flag: "japan", hat: "kabuto" },
    behind: ({ t }) => (
      <>
        <Horse id="e0" x={150} y={1400} s={0.95} coat={1} gallop={t * 13} />
        <Horse id="e1" x={395} y={1500} s={1.0} coat={0} gallop={t * 13 + 2} />
        <Horse id="e2" x={95} y={1600} s={1.0} coat={2} gallop={t * 13 + 4} />
        {([[700, 1475, 88], [860, 1410, 90], [1010, 1470, 94], [930, 1570, 92]] as const).map(([x, y, r], i) => (
          <Ball key={i} id={`sm${i}`} x={x} y={y - Math.abs(Math.sin(t * 6.7 + i)) * 14} r={r} flag="japan" hat="kabuto" eyes="angry" look={-0.6} />
        ))}
      </>
    ),
  },
  crowd: [
    { flag: "korea", at: [127.6, 36.8], r: 66 },
    { flag: "china", at: [110.5, 33.0] },
    { flag: "vietnam", at: [106.6, 17.5], r: 66 },
    { flag: "philippines", at: [121.6, 14.0], r: 62 },
    { flag: "thailand", at: [101.0, 15.6], r: 62 },
    { flag: "india", at: [79.5, 22.5] },
    { flag: "mongolia", at: [104.0, 47.0], hat: "mongol", r: 88 },
    { flag: "japan", at: [138.4, 36.6], hat: "kabuto", r: 84 },
  ],
  tags: { MON: { name: "MONGOLIA", flag: "mongolia" }, JPN: { name: "JAPAN", flag: "japan" }, CHN: { name: "CHINA", flag: "china" }, KOR: { name: "KOREA", flag: "korea" } },
  scenery,
  base: BASE,
  voice: "vo-countryball/mongol.mp3",
  music: "music-mongol.wav",
  mix: "mix-mongol.wav",
});
