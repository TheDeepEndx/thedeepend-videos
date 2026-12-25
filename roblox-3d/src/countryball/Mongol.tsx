import React from "react";
import { Ball, TransformBurst } from "./Countryball";
import type { View } from "./Countryball";
import { makeDuelStory } from "./DuelStory";
import type { Actor, Attacker, DuelLook, Proj, Shot, ShotFn, StoryTiming } from "./DuelStory";
import timingJson from "./mongol-timing.json";
import music from "./mongol-music.json";

/* Mongol Empire vs Japan (1274/1281). Version 2 (owner, Dec 25 2026: "Do the same for Mongols vs Japan"), new look, new
 * script on the HOOK RULES. The running joke is the horses:
 *  "Nobody has ever stopped my horses." -> "Can they swim?" (samurai helmet; a horse stops dead at the water)
 *  -> Korea, China fall -> "But now I have four thousand ships." (the horse stands on the first ship)
 *  -> "And I have one wind." (typhoon) -> Mongolia is knocked flat -> "The wind cheated." (the horse is swimming)
 *  -> China and Korea throw him out -> "So, who stopped your horses?" -> WHO WINS (line 1 answers it on the loop). */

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
const Junk: React.FC<{ x: number; y: number; s: number; rock: number; o?: number }> = ({ x, y, s, rock, o = 1 }) => {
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
      <path d="M 26 -134 L 26 -160 L 62 -150 L 26 -138 Z" fill="#2f9bdc" stroke={O} strokeWidth={4} strokeLinejoin="round" />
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

const S1 = said(1, "swim");
const LOOK = S1 + 0.52; // the camera pulls back to the horse at the water
const W3 = said(3, "wind");
const STORM_AT = W3 + 0.3;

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
  // 2 MON: But now I have four thousand ships.  (his face, then the sea full of ships; the horse rides the first one)
  {
    cam: [
      { t: 0, view: { lon: 127.9, lat: 37.9, zoom: 1.5 } },
      { t: said(2, "four") - 0.1, view: { lon: 132.4, lat: 37.6, zoom: 0.94 }, dur: 0.6 },
    ],
    behind: ({ t, proj, view }) => <Ships t={t} proj={proj} view={view} seen={(i) => pop(t, said(2, "four") - 0.1 + i * 0.03, 0.3)} />,
    actors: ({ t, proj, view }) => [
      japan({ ...on(proj, view, [138.4, 36.6], 128), eyes: t > said(2, "thousand") ? "flat" : "smug", look: -0.6, blade: { phi: 24, hf: 0.86, hy: 0.2 } }),
      mongol({ ...on(proj, view, [127.4, 37.4], 206), speaker: "MON", eyes: "smug", look: 0.55, lean: 4, blade: { phi: 34 + 48 * pop(t, said(2, "four") - 0.1, 0.35) + Math.sin(t * 5) * 3, hf: 0.86, hy: 0.15 } }),
    ],
  },
  // 3 JPN: And I have one wind.  (deadpan; then the typhoon)
  {
    cam: [
      { t: 0, view: { lon: 137.5, lat: 37.2, zoom: 1.55 } },
      { t: W3 + 0.16, view: { lon: 132.6, lat: 37.0, zoom: 0.95 }, dur: 0.5 },
      { t: STORM_AT + 1.0, view: { lon: 131.0, lat: 36.8, zoom: 1.12 }, dur: 0.8 },
    ],
    behind: ({ t, proj, view }) => {
      const k = ease((t - STORM_AT) / 0.55);
      const [x, y] = proj(EYE) as [number, number];
      return (
        <>
          <Dark k={ease((t - STORM_AT + 0.1) / 0.45)} />
          <Typhoon x={x} y={y} r={430 * view.zoom * k} t={t} />
          <Ships t={t + 3} proj={proj} view={view} seen={() => 1} storm={t - STORM_AT - 0.1} />
        </>
      );
    },
    front: ({ t }) => <Rain t={t} k={ease((t - STORM_AT + 0.1) / 0.45)} />,
    actors: ({ t, proj, view }) => {
      const wind = t > STORM_AT;
      return [
        mongol({ ...on(proj, view, [126.5, 38.6], 150), eyes: wind ? "shock" : "smug", look: 0.6, lean: wind ? -9 + Math.sin(t * 21) * 3 : 0, blade: { phi: wind ? 10 : 34, hf: 0.86, hy: 0.15 } }),
        japan({ ...on(proj, view, [138.2, 36.5], 212), speaker: "JPN", eyes: wind ? "smug" : "flat", look: -0.35, blade: { phi: lerp(34, 96, ease((t - W3) / 0.25)), hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 4 MON: The wind cheated.  (soaked, among the wrecks, the horse swims past; then China and Korea are behind him)
  {
    cam: [
      { t: 0, view: { lon: 130.6, lat: 37.0, zoom: 1.12 } },
      { t: 0.1, view: { lon: 131.0, lat: 37.3, zoom: 1.34 }, dur: 1.2 },
      { t: said(4, "cheated") + 0.55, view: { lon: 127.6, lat: 37.6, zoom: 1.0 }, dur: 0.45 },
    ],
    behind: ({ t, proj, view }) => {
      const [x, y] = proj([135.9 - 1.0 * t, 37.0]) as [number, number];
      return (
        <>
          <Wreck proj={proj} view={view} t={t} />
          <Horse id="swim" x={x} y={y} s={0.92 * view.zoom} coat={0} dir={-1} swim={t} />
        </>
      );
    },
    front: ({ t, proj, view }) => {
      // sea water running off the helmet
      const [x, y] = proj([129.3, 37.6]) as [number, number];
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
      const at = said(4, "cheated") + 0.5;
      const seen = t > at + 0.35;
      const up = pop(t, at, 0.34);
      const up2 = pop(t, at + 0.14, 0.34);
      const all = [
        china({ ...on(proj, view, [122.5, 39.6], Math.max(0.01, 150 * up)), look: 0.7, blade: { phi: 40, hf: 0.86, hy: 0.15 } }),
        korea({ ...on(proj, view, [124.2, 34.4], Math.max(0.01, 138 * up2)), look: 0.7, blade: { phi: 34, hf: 0.86, hy: 0.15 } }),
        mongol({ ...on(proj, view, [129.3, 37.6], 208), speaker: "MON", eyes: seen ? "shock" : "flat", look: seen ? -0.7 : 0.15, lean: seen ? 4 : Math.sin(t * 24) * 1.4 }),
      ];
      return all.filter((a) => a.r > 3);
    },
  },
  // 5 JPN: So, who stopped your horses?  (his face; then everyone who did, swords up; Mongolia looks from one to the other)
  {
    cam: [
      { t: 0, view: { lon: 137.4, lat: 37.4, zoom: 1.5 } },
      { t: said(5, "stopped") - 0.12, view: { lon: 131.4, lat: 40.6, zoom: 0.92 }, dur: 0.6 },
      { t: said(5, "horses") + 0.05, view: { lon: 132.0, lat: 41.2, zoom: 1.04 }, dur: 0.7 },
    ],
    behind: ({ t, proj, view }) => {
      const [x, y] = proj([133.6, 39.7]) as [number, number];
      return <Horse id="back" x={x} y={y} s={0.9 * view.zoom} coat={0} dir={-1} swim={t + 1} />;
    },
    actors: ({ t, proj, view }) => {
      const cheer = (k: number) => 14 + 16 * Math.abs(Math.sin(t * 6.7 + k));
      return [
        china({ ...on(proj, view, [124.4, 38.8], 142), eyes: "smug", look: 0.5, blade: { phi: cheer(1), hf: 0.86, hy: 0.1 } }),
        korea({ ...on(proj, view, [128.7, 36.0], 132), eyes: "smug", look: 0.3, blade: { phi: cheer(0), hf: 0.86, hy: 0.1 } }),
        mongol({ ...on(proj, view, [131.8, 44.0], 172), eyes: t > said(5, "horses") + 0.4 ? "angry" : "shock", look: 0.75 * Math.sin(t * 5), blade: { phi: 60, hf: 0.86, hy: 0.25 } }),
        japan({ ...on(proj, view, [137.9, 36.7], 206), speaker: "JPN", eyes: "smug", look: -0.5, blade: { phi: 30 + Math.sin(t * 5) * 5, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 6 WHO WINS? is the closing duel below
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

const MON: Attacker = { name: "MONGOLIA", flag: "mongolia", hat: "mongol", color: MON_C };
const JPN: Attacker = { name: "JAPAN", flag: "japan", hat: "kabuto", color: JPN_C };
const CHN: Attacker = { name: "CHINA", flag: "china", hat: "none", color: COL.china };
const KOR: Attacker = { name: "KOREA", flag: "korea", hat: "none", color: COL.korea };
const stormy: ShotFn = ({ t }) => <Rain t={t + 2} k={1 - 0.5 * ease((t - 2.4) / 0.8)} />;
/** Every takeover is a sword duel. Times come from mongol-timing.json (scripts/build_cb_audio.py). */
const DUELS: Record<string, DuelLook> = {
  KOREA: { id: "kr", view: { lon: 124.8, lat: 37.9, zoom: 1.05 }, side: -1, flag: "korea", ids: ["408", "410"], attacker: MON },
  CHINA: { id: "cn", view: { lon: 109.0, lat: 34.5, zoom: 1.0 }, side: 1, flag: "china", ids: ["156"], attacker: MON },
  STORM: { id: "st", title: "MONGOLIA", view: { lon: 131.6, lat: 35.2, zoom: 1.05 }, side: 1, flag: "mongolia", hat: "mongol", ids: [], attacker: JPN, fall: "down", survives: true, behind: ({ t }) => {
      const k = 1 - ease((t - 2.5) / 0.7);
      return (
        <>
          <Dark k={0.35 + 0.5 * k} />
          <Typhoon x={540} y={1330} r={600} t={t + 3.6} o={0.62 * k} />
        </>
      );
    }, front: stormy },
  "FREE CHINA": { id: "fc", title: "MONGOLIA", view: { lon: 109.0, lat: 34.5, zoom: 1.0 }, side: -1, flag: "mongolia", hat: "mongol", ids: ["156"], attacker: CHN, survives: true },
  "FREE KOREA": { id: "fk", title: "MONGOLIA", view: { lon: 124.8, lat: 37.9, zoom: 1.05 }, side: 1, flag: "mongolia", hat: "mongol", ids: ["408", "410"], attacker: KOR, survives: true },
};

export const MongolVideo = makeDuelStory({
  timing,
  beat: BEAT,
  shots: SHOTS,
  duels: DUELS,
  endDuel: {
    view: { lon: 134.4, lat: 40.2, zoom: 1.05 },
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
  tags: { MON: { name: "MONGOLIA", flag: "mongolia" }, JPN: { name: "JAPAN", flag: "japan" } },
  base: BASE,
  voice: "vo-countryball/mongol.mp3",
  music: "music-mongol.wav",
  mix: "mix-mongol.wav",
});
