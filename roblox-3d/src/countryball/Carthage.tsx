import React from "react";
import { Ball, TransformBurst } from "./Countryball";
import type { View } from "./Countryball";
import { makeDuelStory, stand } from "./DuelStory";
import type { Actor, Attacker, DuelLook, Proj, Shot, StoryTiming } from "./DuelStory";
import timingJson from "./carthage-timing.json";
import music from "./carthage-music.json";
import { ABOARD, ASHORE, BOARD, LANDS, carthageOver, carthageUnder, deck, saddle } from "./props/carthageProps";

/* Carthage vs Rome (218-216 BC). Version 3 (owner, Dec 25 2026: "Stop just cutting to the fights without context and don't
 * put the vs stuff just put context leading into the fight and expanding"). One chain of reasons, the elephants all the way:
 *  "Eighty thousand men, Carthage. Kneel." -> "Then stand closer together." (helmet, elephants) -> "You still have to cross my
 *  sea." -> "Fine. I will walk." (he sets off round the sea) -> "Stop! Rome will protect me!" -> "Rome is late." -> FIGHT Spain
 *  -> his land lights up -> "Wait. Are those elephants?" -> "We are only passing through." -> FIGHT Gaul -> "But nobody crosses
 *  the Alps." -> "My elephants just did." -> FIGHT Rome -> "You are here. So who guards Spain?" (a legion sails off) -> "Hey!
 *  Come back here!" -> FIGHT for Spain -> "How many men did you bring?" -> WHO WINS (line 1 answers it on the loop). */

const timing = timingJson as StoryTiming;
export const CARTHAGE_FPS = 30;
export const CARTHAGE_SECONDS = timing.lines[timing.lines.length - 1].end;

type LL = [number, number];
const ROME_C = "#d0302c";
const CAR_C = "#8f55c8";
const COL = { spain: "#e0a02c", france: "#4a78d6" };
const BASE: Record<string, string> = { "380": ROME_C, "788": CAR_C, "724": COL.spain, "250": COL.france, "756": "#5f8f9c", "040": "#d98a4a", "276": "#d9b23a", "826": "#3aa39a", "620": "#4f9a58" };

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
const rome = (a: Partial<Actor> & { x: number; y: number; r: number }): Actor => ({ key: "rome", flag: "rome", hat: "galea", eyes: "angry", face: 1, ...a });
const carthage = (a: Partial<Actor> & { x: number; y: number; r: number }): Actor => ({ key: "carthage", flag: "carthage", hat: "punic", eyes: "angry", face: 1, ...a });
const spain = (a: Partial<Actor> & { x: number; y: number; r: number }): Actor => ({ key: "spain", flag: "spain", eyes: "angry", face: 1, ...a });
const gaul = (a: Partial<Actor> & { x: number; y: number; r: number }): Actor => ({ key: "france", flag: "france", eyes: "angry", face: -1, ...a });

/** he sits on his elephant */
const riding = (T: number, view: View) => {
  const b = saddle(T, view);
  return { x: b.x, y: b.y - 122 * view.zoom, r: 142 * view.zoom, lean: b.sway };
};

/** The Alps: two rows of faceted, snow-capped peaks standing on the real mountains. */
const PEAKS: { ll: LL; h: number }[] = [
  { ll: [5.9, 46.5], h: 190 }, { ll: [7.1, 46.9], h: 240 }, { ll: [8.5, 47.1], h: 215 }, { ll: [9.9, 47.1], h: 255 }, { ll: [11.3, 47.2], h: 220 }, { ll: [12.8, 47.2], h: 200 },
  { ll: [6.5, 45.7], h: 235 }, { ll: [7.8, 46.1], h: 300 }, { ll: [9.2, 46.3], h: 260 }, { ll: [10.6, 46.4], h: 285 }, { ll: [12.1, 46.5], h: 230 },
];
const Alps: React.FC<{ proj: Proj; view: View }> = ({ proj, view }) => (
  <g>
    {PEAKS.map(({ ll, h: h0 }, i) => {
      const [x, y] = proj(ll) as [number, number];
      const h = h0 * view.zoom * 0.8;
      const w = h * 0.68;
      const top = y - h * 0.72;
      const bot = y + h * 0.28;
      const p = (px: number, py: number) => `${x + px * w},${top + py * h}`;
      return (
        <g key={i} strokeLinejoin="round">
          <polygon points={[p(-1, 1), p(-0.52, 0.52), p(-0.34, 0.42), p(0, 0), p(0.36, 0.38), p(0.56, 0.6), p(1, 1)].join(" ")} fill="#565f70" stroke="#0b0d18" strokeWidth={7} />
          <polygon points={[p(-1, 1), p(-0.52, 0.52), p(-0.34, 0.42), p(0, 0), p(-0.06, 0.34), p(0.08, 0.6), p(-0.1, 1)].join(" ")} fill="#8f9bb0" />
          <polygon points={[p(0, 0), p(0.36, 0.38), p(0.22, 0.36), p(0.14, 0.5), p(0.02, 0.34), p(-0.1, 0.48), p(-0.18, 0.34), p(-0.34, 0.42)].join(" ")} fill="#cfdcf0" />
          <polygon points={[p(0, 0), p(-0.06, 0.34), p(-0.1, 0.48), p(-0.18, 0.34), p(-0.34, 0.42)].join(" ")} fill="#ffffff" />
          <polygon points={[p(-1, 1), p(-0.52, 0.52), p(-0.34, 0.42), p(0, 0), p(0.36, 0.38), p(0.56, 0.6), p(1, 1)].join(" ")} fill="none" stroke="#0b0d18" strokeWidth={6} />
          <ellipse cx={x} cy={bot} rx={w * 0.95} ry={h * 0.05} fill="rgba(4,4,14,0.35)" />
        </g>
      );
    })}
  </g>
);

/** Where the fights are; the talk before each one is staged on the same spots. */
const V_SPAIN: View = { lon: -3.4, lat: 39.9, zoom: 1.05 };
const V_GAUL: View = { lon: 1.6, lat: 46.6, zoom: 1.0 };
const V_ROME: View = { lon: 12.0, lat: 43.2, zoom: 1.05 };
const V_END: View = { lon: 12.0, lat: 39.2, zoom: 1.05 };
const ES = { car: stand({ view: V_SPAIN, side: 1 }, "attacker"), spa: stand({ view: V_SPAIN, side: 1 }, "defender") };
const FR = { car: stand({ view: V_GAUL, side: -1 }, "attacker"), fra: stand({ view: V_GAUL, side: -1 }, "defender") };
const IT = { car: stand({ view: V_ROME, side: -1 }, "attacker"), rom: stand({ view: V_ROME, side: -1 }, "defender") };
const EN = { rom: stand({ view: V_END, side: -1 }, "attacker"), car: stand({ view: V_END, side: -1 }, "defender") };

/* Ways across the map; times are seconds of the video, so a walk can run on from one line into the next. */
const G = (i: number, word?: string) => lineStart(i) + (word ? said(i, word) : 0);
/** round the sea: North Africa, Gibraltar, Spain */
const WALK: WP[] = [
  { t: G(3, "I") - 0.02, ll: [10.2, 36.0], R: 206 }, { t: G(3, "walk") + 0.15, ll: [4.2, 35.4], R: 190 }, { t: G(3, "walk") + 0.5, ll: [-3.6, 34.4], R: 180 },
  { t: G(4) + 0.02, ll: [-5.4, 36.4], R: 182 }, { t: G(4) + 0.55, ll: ES.car.ll, R: ES.car.R },
];
const TO_GAUL: WP[] = [{ t: G(6) + 0.5, ll: ES.car.ll, R: 290 }, { t: G(6) + 1.0, ll: [0.2, 43.2], R: 240 }, { t: G(6) + 1.6, ll: FR.car.ll, R: FR.car.R }];
const TO_ALPS: WP[] = [{ t: G(8) + 0.35, ll: FR.car.ll, R: 260 }, { t: G(8) + 1.3, ll: [2.7, 46.0], R: 150 }];
/** Carthage races back over land and gets there first */
const RACE: WP[] = [{ t: G(11) + 0.12, ll: IT.car.ll, R: 200 }, { t: G(11) + 0.5, ll: [3.0, 45.0], R: 185 }, { t: G(11) + 0.85, ll: [-3.4, 43.6], R: 188 }, { t: G(11) + 1.3, ll: ES.spa.ll, R: ES.spa.R }];

const TOTAL = timing.lines[timing.lines.length - 1].end;
/** Rome on its way to Spain (T = second of the video): it gets up, walks to the shore, jumps on its galley, sails, jumps off */
const voyage = (T: number, proj: Proj, view: View) => {
  const a = ease((T - G(10) - 0.3) / (BOARD - G(10) - 0.3));
  const shore = on(proj, view, [lerp(17.2, 13.6, a), lerp(42.5, 42.7, a)], 205);
  const land = on(proj, view, ES.car.ll, ES.car.R);
  const R = 186;
  const jump = (from: typeof shore, to: typeof shore, u: number, h: number) => ({ x: lerp(from.x, to.x, u), y: lerp(from.y, to.y, u) - Math.sin(Math.PI * u) * h * view.zoom, r: lerp(from.r, to.r, u) });
  const aboard = { ...deck(T, view, R), r: R * view.zoom };
  if (T < BOARD) return { ...shore, on: "land" as const, u: 0 };
  if (T < ABOARD) return { ...jump(shore, aboard, clamp01((T - BOARD) / (ABOARD - BOARD)), 170), on: "air" as const, u: 0 };
  if (T < LANDS) return { ...aboard, on: "ship" as const, u: 0 };
  if (T < ASHORE) return { ...jump(aboard, land, clamp01((T - LANDS) / (ASHORE - LANDS)), 200), on: "air" as const, u: 1 };
  return { ...land, on: "land" as const, u: 1 };
};

/** Rome's men. Three jump off the ships in Spain; for the last battle they come hopping in from all sides, one on every quarter
 *  beat, and they hop away again before the video starts over. Nobody pops up. */
const LANDED: { from: LL; to: LL; r: number; at: number }[] = [
  { from: [2.6, 41.4], to: [2.4, 44.0], r: 78, at: LANDS + 0.36 },
  { from: [3.4, 37.2], to: [1.8, 35.4], r: 86, at: LANDS + 0.52 },
  { from: [0.6, 37.0], to: [-2.2, 34.6], r: 90, at: LANDS + 0.68 },
];
const MEN: { ll: LL; r: number }[] = [
  { ll: [5.0, 42.3], r: 84 }, { ll: [4.9, 36.9], r: 90 }, { ll: [6.9, 34.7], r: 94 }, { ll: [18.4, 41.8], r: 80 }, { ll: [8.4, 43.6], r: 82 }, { ll: [15.4, 42.9], r: 82 }, { ll: [18.9, 36.6], r: 88 }, { ll: [11.9, 43.2], r: 80 }, { ll: [5.4, 33.0], r: 92 }, { ll: [14.2, 36.2], r: 88 },
];
const SPAIN_LOST = timing.duels[3].end;
const Army: React.FC<{ t: number; proj: Proj; view: View }> = ({ t, proj, view }) => {
  if (t < LANDED[0].at) return null;
  const first = Math.ceil((G(12) + 0.62) / (BEAT / 2)) * (BEAT / 2);
  const man = (i: number, a: LL, b: LL, r0: number, r1: number, u: number, look: number, idle: number) => {
    const e = ease(u);
    const [x, y] = proj([lerp(a[0], b[0], e), lerp(a[1], b[1], e)]) as [number, number];
    const far = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const hop = u > 0 && u < 1 ? Math.abs(Math.sin(Math.PI * u * (far > 6 ? 3 : 1))) * (far > 6 ? 84 : 130) : Math.abs(Math.sin(idle * 6.7 + i)) * 12;
    const r = lerp(r0, r1, e) * view.zoom;
    return x < -2 * r || x > 1080 + 2 * r || y < -3 * r || y > 1920 + 2 * r ? null : <Ball key={i} id={`man${i}`} x={x} y={y - hop * view.zoom} r={r} flag="rome" hat="galea" eyes="angry" look={look} />;
  };
  if (t < SPAIN_LOST) return <>{LANDED.map((m, i) => (t < m.at ? null : man(i, m.from, m.to, m.r * 0.7, m.r, clamp01((t - m.at) / 0.46), -0.6, t)))}</>;
  return (
    <>
      {MEN.map(({ ll, r }, i) => {
        const land = first + (i * BEAT) / 4;
        const out: LL = [ll[0] + (ll[0] < 12 ? -13 : 13), ll[1] + (ll[1] > 42 ? 5 : -1)];
        const from = i < 3 ? LANDED[i].to : out;
        const t0 = i < 3 ? SPAIN_LOST : land - 0.7;
        const go = TOTAL - 1.12 + (i % 5) * 0.05;
        return t > go ? man(i, ll, out, r, r, clamp01((t - go) / 0.6), ll[0] < 12 ? -0.6 : 0.6, t) : t < t0 ? null : man(i, from, ll, i < 3 ? LANDED[i].r : r, r, clamp01((t - t0) / (land - t0)), ll[0] < 14 ? 0.6 : -0.6, t);
      })}
    </>
  );
};

const T9 = said(9, "did");
const SHOTS: Shot[] = [
  // 0 ROM: Eighty thousand men, Carthage. Kneel.
  {
    cam: [
      { t: 0, view: { lon: 12.0, lat: 40.0, zoom: 1.02 } },
      { t: 0.25, view: { lon: 11.2, lat: 41.4, zoom: 1.3 }, dur: 0.85 },
      { t: said(0, "Carthage") - 0.12, view: { lon: 14.0, lat: 38.1, zoom: 1.6 }, dur: 0.3 },
      { t: said(0, "Kneel") - 0.24, view: { lon: 11.3, lat: 41.9, zoom: 1.72 }, dur: 0.3 },
    ],
    actors: ({ t, proj, view }) => {
      const kneel = t > said(0, "Kneel") - 0.05;
      const point = pop(t, said(0, "Kneel") - 0.1, 0.3);
      return [
        carthage({ ...on(proj, view, [14.3, 37.5], 178), hat: "none", eyes: t > said(0, "Carthage") - 0.1 ? "angry" : "flat", look: -0.8, face: -1, lean: Math.sin(t * 3) * 2 }),
        rome({ ...on(proj, view, [10.5, 42.1], 218), speaker: "ROM", eyes: kneel ? "angry" : "smug", look: 0.7, lean: 5 + 5 * point, blade: { phi: 118 + 14 * point + Math.sin(t * 5) * 3, hf: 0.86, hy: 0.22 } }),
      ];
    },
  },
  // 1 CAR: Then stand closer together.  (the helmet drops on "closer"; then the camera pulls back: elephants)
  {
    cam: [
      { t: 0, view: { lon: 10.5, lat: 37.0, zoom: 1.42 } },
      { t: said(1, "together") + 0.12, view: { lon: 13.0, lat: 37.4, zoom: 0.98 }, dur: 0.6 },
    ],
    behind: ({ t, proj, view }) => {
      const s = view.zoom;
      const [bx, by] = proj([10.2, 36.0]) as [number, number];
      return (
        <>
          <TransformBurst x={bx} y={by} r={218 * s} t={t - said(1, "closer") - 0.22} />
        </>
      );
    },
    actors: ({ t, proj, view }) => {
      const at = said(1, "closer") - 0.06;
      const u = clamp01((t - at) / 0.26);
      const hit = t - at - 0.26;
      const sq = hit >= 0 ? 0.13 * Math.exp(-hit / 0.09) * Math.cos(hit * 30) : 0;
      const out = pop(t, at + 0.2, 0.3);
      return [
        rome({ ...on(proj, view, [12.6, 41.9], 150), eyes: t > said(1, "together") + 0.35 ? "shock" : "smug", look: -0.3 }),
        carthage({ ...on(proj, view, [10.2, 36.0], 214), speaker: "CAR", hat: t >= at ? "punic" : "none", hatDrop: u * u, eyes: hit > 0 ? "angry" : "flat", look: 0.3, sx: 1 + sq, sy: 1 - sq, blade: out > 0.02 ? { phi: 160 - 126 * out, hf: 0.86, hy: 0.2, len: 1.62 * Math.min(1, out) } : undefined }),
      ];
    },
  },
  // 2 ROM: You still have to cross my sea.  (its galleys are all over it)
  {
    cam: [
      { t: 0, view: { lon: 12.6, lat: 38.9, zoom: 1.02 } },
      { t: said(2, "cross") - 0.1, view: { lon: 11.8, lat: 38.7, zoom: 1.12 }, dur: 0.7 },
    ],
    actors: ({ t, proj, view }) => [
      carthage({ ...on(proj, view, [10.2, 36.0], 206), eyes: t > said(2, "sea") ? "flat" : "angry", look: 0.3, blade: { phi: 34, hf: 0.86, hy: 0.2 } }),
      rome({ ...on(proj, view, [12.6, 42.4], 178), speaker: "ROM", eyes: "smug", look: -0.4, face: -1, blade: { phi: 116 + 16 * Math.sin(t * 4), hf: 0.86, hy: 0.2 } }),
    ],
  },
  // 3 CAR: Fine. I will walk.  (a look at the ships, a look to the left, and off he goes round the whole sea)
  {
    cam: [
      { t: 0, view: { lon: 11.0, lat: 38.3, zoom: 1.12 } },
      { t: said(3, "I") - 0.06, view: { lon: 3.6, lat: 38.0, zoom: 0.74 }, dur: 0.85 },
    ],
    actors: ({ t, proj, view }) => {
      const w = walk(t + G(3), WALK);
      const turn = ease((t - 0.55) / 0.25);
      return [
        rome({ ...on(proj, view, [12.6, 42.4], 178), eyes: turn > 0.5 ? "flat" : "smug", look: -0.4, face: -1, blade: { phi: 60, hf: 0.86, hy: 0.2 } }),
        carthage({ ...onWay(proj, view, t, w), speaker: "CAR", eyes: turn > 0.5 ? "smug" : "flat", look: lerp(0.3, -0.75, turn), face: turn > 0.5 ? -1 : 1, blade: { phi: 30, hf: 0.86, hy: 0.2 } }),
      ];
    },
  },
  // 4 SPA: Stop! Rome will protect me!  (one look across the sea: Rome does not move)
  {
    cam: [
      { t: 0, view: { lon: -2.6, lat: 38.6, zoom: 0.9 } },
      { t: 0.2, view: { ...V_SPAIN, zoom: 1.0 }, dur: 0.5 },
      { t: said(4, "Rome") - 0.05, view: { lon: 4.3, lat: 40.6, zoom: 0.57 }, dur: 0.5 },
      { t: said(4, "me") - 0.12, view: { ...V_SPAIN, zoom: 1.0 }, dur: 0.5 },
    ],
    actors: ({ t, proj, view }) => {
      const w = walk(t + G(4), WALK);
      const hope = t > said(4, "Rome");
      const up = pop(t, -0.05, 0.3);
      return [
        rome({ ...on(proj, view, [12.6, 42.4], 215), eyes: "flat", look: 0.8, lean: Math.sin(t * 2) * 3 }),
        carthage({ ...onWay(proj, view, t, w), eyes: hope ? "flat" : "smug", look: -0.7, face: -1, blade: { phi: 30, hf: 0.86, hy: 0.2 } }),
        spain({ ...on(proj, view, ES.spa.ll, ES.spa.R), speaker: "SPA", eyes: hope ? "smug" : "angry", look: 0.7, blade: { phi: lerp(150, 46, up), hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 5 CAR: Rome is late.
  {
    cam: [{ t: 0, view: { ...V_SPAIN, zoom: 1.0 } }],
    actors: ({ t, proj, view }) => {
      const oh = t > said(5, "late") + 0.2;
      return [
        spain({ ...on(proj, view, ES.spa.ll, ES.spa.R), eyes: oh ? "shock" : "smug", look: 0.7, blade: { phi: 46, hf: 0.86, hy: 0.15 } }),
        carthage({ ...on(proj, view, ES.car.ll, ES.car.R), face: -1, speaker: "CAR", eyes: oh ? "angry" : "flat", look: -0.6, lean: oh ? -5 : 0, blade: { phi: lerp(30, 44, ease((t - said(5, "late")) / 0.3)), hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 6 FRA: Wait. Are those elephants?  (Spain lights up in his color; over the Pyrenees they come)
  {
    cam: [
      { t: 0, view: { lon: 2.0, lat: 40.2, zoom: 0.46 } },
      { t: 0.5, view: { ...V_GAUL, zoom: 1.0 }, dur: 0.8 },
    ],
    actors: ({ t, proj, view }) => {
      const w = walk(t + G(6), TO_GAUL);
      const seen = t > said(6, "Are") - 0.1;
      return [
        gaul({ ...on(proj, view, FR.fra.ll, FR.fra.R), speaker: "FRA", eyes: seen ? "shock" : "flat", look: -0.75, lean: seen ? 6 : 0 }),
        carthage({ ...onWay(proj, view, t, w), eyes: "smug", look: 0.6, blade: { phi: 26, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 7 CAR: We are only passing through.  (France does not believe a word)
  {
    cam: [{ t: 0, view: { ...V_GAUL, zoom: 1.0 } }],
    actors: ({ t, proj, view }) => {
      const no = t > said(7, "passing") + 0.1;
      const arm = pop(t, said(7, "through") - 0.05, 0.3);
      return [
        gaul({ ...on(proj, view, FR.fra.ll, FR.fra.R), eyes: no ? "angry" : "shock", look: -0.75, blade: arm > 0.02 ? { phi: 160 - 120 * arm, hf: 0.86, hy: 0.15, len: 1.62 * Math.min(1, arm) } : undefined }),
        carthage({ ...on(proj, view, FR.car.ll, FR.car.R), speaker: "CAR", eyes: arm > 0.6 ? "angry" : "smug", look: 0.6, blade: { phi: lerp(26, 42, arm), hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 8 ROM: But nobody crosses the Alps.
  {
    cam: [
      { t: 0, view: { lon: 3.6, lat: 43.4, zoom: 0.52 } },
      { t: 0.4, view: { lon: 9.8, lat: 45.0, zoom: 1.22 }, dur: 0.6 },
      { t: said(8, "the") - 0.12, view: { lon: 8.2, lat: 46.7, zoom: 1.08 }, dur: 0.42 },
    ],
    // (while Rome is still talking he is already getting on his elephant)
    actors: ({ t, proj, view }) => [
      (() => {
        const T = t + G(8);
        const a = onWay(proj, view, t, walk(T, TO_ALPS));
        const b = riding(T, view);
        const u = clamp01((T - 24.42) / 0.4);
        return carthage({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) - Math.sin(Math.PI * u) * 120 * view.zoom, r: lerp(a.r, b.r, u), lean: lerp(a.lean, b.lean, u), noShadow: u > 0, eyes: u > 0 ? "smug" : "flat", look: 0.8, blade: { phi: 30, hf: 0.86, hy: 0.2 } });
      })(),
      rome({ ...on(proj, view, [11.2, 43.4], 196), speaker: "ROM", eyes: "smug", look: -0.6, face: -1, blade: { phi: 58 + Math.sin(t * 4) * 3, hf: 0.86, hy: 0.1 } }),
    ],
  },
  // 9 CAR: My elephants just did.  (he rides over the peaks, sees Rome's face, and jumps down right in front of it)
  {
    cam: [
      { t: 0, view: { lon: 7.9, lat: 48.1, zoom: 1.32 } },
      { t: said(9, "just") + 0.02, view: { lon: 11.0, lat: 47.7, zoom: 1.12 }, dur: 0.36 },
      { t: T9 + 0.36, view: { ...V_ROME, zoom: 1.0 }, dur: 0.5 },
    ],
    actors: ({ t, proj, view }) => {
      const s = view.zoom;
      const b = riding(t + G(9), view);
      const seen = t > said(9, "just") - 0.1;
      const u = clamp01((t - T9 - 0.3) / 0.42);
      const e = t - T9 - 0.72;
      const sq = e > 0 ? 0.18 * Math.exp(-e / 0.1) * Math.cos(e * 30) : 0;
      const to = on(proj, view, IT.car.ll, IT.car.R);
      const back = ease((t - said(9, "just") + 0.1) / 0.3);
      return [
        rome({ ...on(proj, view, [lerp(12.9, IT.rom.ll[0], back), lerp(43.4, IT.rom.ll[1], back)], lerp(178, IT.rom.R, back)), eyes: t > T9 + 0.75 ? "angry" : seen ? "shock" : "smug", look: -0.7, face: -1, lean: seen ? 7 * (1 - ease((t - T9 - 0.6) / 0.3)) : 0, blade: { phi: seen ? 34 : 56, hf: 0.86, hy: 0.15 } }),
        carthage({ x: lerp(b.x, to.x, u), y: lerp(b.y, to.y, u * u) - 150 * s * Math.sin(Math.PI * u), r: lerp(b.r, to.r, u), lean: b.lean * (1 - u), speaker: "CAR", eyes: u > 0.5 ? "angry" : "smug", look: 0.6, sx: 1 + sq, sy: 1 - sq, noShadow: u < 0.95, blade: { phi: 26 + Math.sin(t * 5) * 5 + 14 * u, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 10 ROM: You are here. So who guards Spain?  (it gets up again, smiles, and is already on its way)
  {
    cam: [
      { t: 0, view: { lon: 14.2, lat: 42.9, zoom: 1.0 } },
      { t: 0.12, view: { lon: 14.6, lat: 42.9, zoom: 1.22 }, dur: 0.8 },
      { t: said(10, "So") + 0.05, view: { lon: 6.6, lat: 41.9, zoom: 0.76 }, dur: 0.9 },
    ],
    actors: ({ t, proj, view }) => {
      const up = pop(t, 0.16, 0.34);
      const p = voyage(t + G(10), proj, view);
      return [
        carthage({ ...on(proj, view, IT.car.ll, IT.car.R), eyes: t > said(10, "guards") ? "shock" : t > said(10, "So") ? "flat" : "smug", look: t > said(10, "guards") ? -0.7 : 0.7, blade: { phi: 30, hf: 0.86, hy: 0.15 } }),
        rome({ x: p.x, y: p.y, r: p.r, speaker: "ROM", eyes: up < 0.5 ? "flat" : "smug", look: -0.6, face: -1, lean: 78 * (1 - up) + (p.on === "ship" ? Math.sin((t + G(10)) * 1.9) * 3 : 0), noShadow: p.on !== "land", blade: up > 0.9 ? { phi: 40, hf: 0.86, hy: 0.15 } : undefined }),
      ];
    },
  },
  // 11 CAR: Hey! Come back here!  (he races it over land and is there first)
  {
    cam: [
      { t: 0, view: { lon: 4.4, lat: 42.0, zoom: 0.74 } },
      { t: 0.5, view: { ...V_SPAIN, zoom: 1.0 }, dur: 0.85 },
    ],
    actors: ({ t, proj, view }) => {
      const c = walk(t + G(11), RACE);
      const p = voyage(t + G(11), proj, view);
      const there = t + G(11) > RACE[3].t - 0.1;
      return [
        rome({ x: p.x, y: p.y, r: p.r, lean: p.on === "ship" ? Math.sin((t + G(11)) * 1.9) * 3 : 0, eyes: there ? "angry" : "smug", look: -0.6, face: -1, noShadow: p.on !== "land", blade: { phi: 40, hf: 0.86, hy: 0.15 } }),
        carthage({ ...onWay(proj, view, t, c), speaker: "CAR", eyes: t < 0.4 ? "shock" : "angry", look: there ? 0.7 : -0.7, face: there ? 1 : -1, blade: { phi: 44, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 12 CAR: How many men did you bring?  (thrown home, he looks up: there is another one behind every hill)
  {
    cam: [
      { t: 0, view: { lon: 4.4, lat: 40.6, zoom: 0.52 } },
      { t: 0.32, view: { ...V_END, zoom: 0.9 }, dur: 0.6 },
    ],
    actors: ({ t, proj, view }) => {
      const u = clamp01((t + 0.02) / 0.44);
      const e = t - 0.42;
      const b = e > 0 ? Math.exp(-e / 0.16) : 0;
      const c = on(proj, view, EN.car.ll, EN.car.R);
      const go = ease((t - 0.1) / 0.8);
      const r = on(proj, view, [lerp(ES.car.ll[0], EN.rom.ll[0], go), lerp(ES.car.ll[1], EN.rom.ll[1], go)], lerp(300, EN.rom.R, go));
      const arm = pop(t, said(12, "bring") + 0.2, 0.3);
      return [
        rome({ ...r, eyes: "smug", look: 0.6, blade: { phi: 36, hf: 0.86, hy: 0.15 } }),
        carthage({ ...c, y: c.y - 1300 * (1 - u * u) - (e > 0 ? Math.abs(Math.sin(e * 13)) * 60 * b : 0), face: -1, speaker: "CAR", eyes: arm > 0.5 ? "angry" : "shock", look: arm > 0.5 ? -0.7 : 0.8 * Math.sin(t * 7), lean: 400 * (1 - u) + Math.sin(t * 26) * 1.4, sx: 1 + 0.18 * b * Math.cos(e * 30), sy: 1 - 0.18 * b * Math.cos(e * 30), noShadow: e < 0, blade: arm > 0.02 ? { phi: 160 - 120 * arm, hf: 0.86, hy: 0.15, len: 1.62 * Math.min(1, arm) } : undefined }),
      ];
    },
  },
  // 13 WHO WINS? is the closing duel below
  {},
];

const CAR: Attacker = { name: "CARTHAGE", flag: "carthage", hat: "punic", color: CAR_C };
const ROM: Attacker = { name: "ROME", flag: "rome", hat: "galea", color: ROME_C };
/** Every takeover is a sword duel. Times come from carthage-timing.json (scripts/build_cb_audio.py). */
const DUELS: Record<string, DuelLook> = {
  SPAIN: { id: "es", view: V_SPAIN, side: 1, flag: "spain", ids: ["724"], attacker: CAR },
  FRANCE: { id: "fr", view: V_GAUL, side: -1, flag: "france", ids: ["250"], attacker: CAR },
  ROME: { id: "it", view: V_ROME, side: -1, flag: "rome", hat: "galea", ids: [], attacker: CAR, fall: "down", survives: true },
  HISPANIA: { id: "hi", view: V_SPAIN, side: 1, flag: "carthage", hat: "punic", ids: ["724"], attacker: ROM, survives: true },
};

const endStart = lineStart(timing.lines.length - 1);

export const CarthageVideo = makeDuelStory({
  timing,
  beat: BEAT,
  shots: SHOTS,
  duels: DUELS,
  endDuel: {
    view: V_END,
    side: -1,
    attacker: { flag: "rome", hat: "galea" },
    defender: { flag: "carthage", hat: "punic" },
  },
  scenery: ({ t, proj, view }) => (
    <>
      <Alps proj={proj} view={view} />
      <Army t={t} proj={proj} view={view} />
    </>
  ),
  paint: { under: carthageUnder, over: carthageOver },
  floods: [{ at: endStart + timing.endClashes[0], ids: ["250"], color: COL.france, dir: 1 }],
  crowd: [
    { flag: "spain", at: [-3.8, 39.9] },
    { flag: "france", at: [2.9, 45.6] },
    { flag: "germany", at: [12.8, 52.6] },
    { flag: "greece", at: [22.2, 39.4] },
    { flag: "poland", at: [19.4, 52.2] },
    { flag: "serbia", at: [20.9, 44.2], r: 60 },
    { flag: "rome", at: [12.6, 42.3], hat: "galea", r: 88 },
    { flag: "carthage", at: [9.6, 35.4], hat: "punic", r: 88 },
  ],
  tags: { ROM: { name: "ROME", flag: "rome" }, CAR: { name: "CARTHAGE", flag: "carthage" }, SPA: { name: "SPAIN", flag: "spain" }, FRA: { name: "FRANCE", flag: "france" } },
  base: BASE,
  voice: "vo-countryball/carthage.mp3",
  music: "music-carthage.wav",
  mix: "mix-carthage.wav",
});
