import React from "react";
import { Ball, TransformBurst } from "./Countryball";
import type { View } from "./Countryball";
import { makeDuelStory } from "./DuelStory";
import type { Actor, Attacker, DuelLook, Proj, Shot, StoryTiming } from "./DuelStory";
import timingJson from "./carthage-timing.json";
import music from "./carthage-music.json";

/* Carthage vs Rome (218-202 BC). Version 2 (owner, Dec 24 2026: "a lot better, zooming in more to the battles, very
 * good editing, exactly like the video I sent you"): real terrain, one continuous world, close-up fights, and a camera
 * that moves to the face or the joke on every key word:
 *  Rome threatens (face, Carthage's face, back on "Kneel") -> helmet + the elephants are revealed -> Spain, France fall
 *  -> "But nobody crosses the Alps" -> Carthage rides over them -> Rome is knocked flat -> it gets up and the legion
 *  pops up on the beat -> Hispania -> "How many men did you bring?" -> WHO WINS (and line 1 answers it on the loop). */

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

const rome = (a: Partial<Actor> & { x: number; y: number; r: number }): Actor => ({ key: "rome", flag: "rome", hat: "galea", eyes: "angry", face: 1, ...a });
const carthage = (a: Partial<Actor> & { x: number; y: number; r: number }): Actor => ({ key: "carthage", flag: "carthage", hat: "punic", eyes: "angry", face: 1, ...a });

/** A war elephant with a purple saddle cloth and a gold headpiece; walks when `walk` grows; dir 1 = faces left. */
const Elephant: React.FC<{ x: number; y: number; s: number; walk: number; dir?: 1 | -1; id: string }> = ({ x, y, s, walk, dir = 1, id }) => {
  const sway = Math.sin(walk) * 9;
  const bob = Math.abs(Math.sin(walk)) * -7;
  const O = "#17181d";
  const leg = (lx: number, ph: number, c: string) => {
    const a = Math.sin(walk + ph) * 11;
    return (
      <g transform={`rotate(${a} ${lx} 40)`}>
        <path d={`M ${lx - 21} 24 L ${lx - 19} 112 Q ${lx} 122 ${lx + 19} 112 L ${lx + 21} 24 Z`} fill={c} stroke={O} strokeWidth={7} strokeLinejoin="round" />
        {[-10, 0, 10].map((k) => (
          <ellipse key={k} cx={lx + k} cy={110} rx={5} ry={6} fill="#e9e2d2" stroke={O} strokeWidth={2} />
        ))}
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      <defs>
        <linearGradient id={`el${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b3b9c4" />
          <stop offset="0.55" stopColor="#8b929f" />
          <stop offset="1" stopColor="#5c626e" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={124} rx={150} ry={20} fill="rgba(4,4,14,0.45)" />
      <g transform={`translate(0 ${bob})`}>
        {leg(-52, Math.PI, "#6b717d")}
        {leg(72, 0, "#6b717d")}
        <path d="M 126 -20 Q 158 10 144 56" fill="none" stroke={O} strokeWidth={9} strokeLinecap="round" />
        <ellipse cx={8} cy={0} rx={134} ry={92} fill={`url(#el${id})`} stroke={O} strokeWidth={8} />
        {leg(-84, 0, "#8b929f")}
        {leg(98, Math.PI, "#8b929f")}
        <path d="M -58 -84 Q 10 -112 82 -80 L 92 22 Q 18 48 -66 20 Z" fill="#6a2fa8" stroke={O} strokeWidth={7} strokeLinejoin="round" />
        <path d="M -65 8 Q 18 36 91 10" fill="none" stroke="#f2c24a" strokeWidth={10} />
        {[-46, -18, 12, 42, 70].map((k) => (
          <circle key={k} cx={k} cy={34 - Math.abs(k - 12) * 0.12} r={6} fill="#f2c24a" stroke={O} strokeWidth={3} />
        ))}
        <g transform={`rotate(${sway * 0.35} -110 -40)`}>
          <path d={`M -168 -18 Q -214 34 ${-196 + sway} 98 Q ${-182 + sway} 112 ${-168 + sway} 96 Q -184 44 -138 8 Z`} fill={`url(#el${id})`} stroke={O} strokeWidth={7} strokeLinejoin="round" />
          {[24, 44, 64, 82].map((k) => (
            <path key={k} d={`M ${-196 + (k > 60 ? sway * 0.7 : 0) + k * 0.03} ${k} q 10 5 18 1`} fill="none" stroke="#4d525d" strokeWidth={3} />
          ))}
          <circle cx={-122} cy={-42} r={66} fill={`url(#el${id})`} stroke={O} strokeWidth={8} />
          <path d="M -176 -78 Q -122 -118 -72 -84 L -80 -64 Q -122 -92 -168 -60 Z" fill="#f2c24a" stroke={O} strokeWidth={5} strokeLinejoin="round" />
          <path d="M -154 10 Q -206 30 -216 -14 Q -190 6 -150 -10 Z" fill="#fdf6e4" stroke={O} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M -100 -92 Q ${-44 + sway * 0.6} -104 ${-48 + sway * 0.6} -34 Q -60 18 -104 6 Q -84 -40 -100 -92 Z`} fill="#7a808c" stroke={O} strokeWidth={7} strokeLinejoin="round" />
          <path d="M -160 -58 L -132 -46 L -134 -36 Q -148 -32 -157 -42 Z" fill="#fff" stroke={O} strokeWidth={4} strokeLinejoin="round" />
        </g>
      </g>
    </g>
  );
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

const LEGION: { ll: LL; r: number }[] = [
  { ll: [9.0, 43.6], r: 82 }, { ll: [16.0, 43.0], r: 80 }, { ll: [8.6, 41.4], r: 86 }, { ll: [16.4, 40.6], r: 88 }, { ll: [10.4, 39.6], r: 92 }, { ll: [14.6, 38.9], r: 94 }, { ll: [12.5, 38.7], r: 98 },
];
const legion = (proj: Proj, view: View, t: number, at: (i: number) => number, shift: LL = [0, 0]): Actor[] =>
  LEGION.map(({ ll, r }, i) => {
    const k = pop(t, at(i));
    return rome({ key: `rome#${i}`, ...on(proj, view, [ll[0] + shift[0], ll[1] + shift[1]], Math.max(0.01, r * k)), eyes: "angry", look: 0, lean: Math.sin(t * 7 + i) * 4, blade: { phi: 14, hf: 0.86, hy: 0.2, len: 1.35 } });
  }).filter((a) => a.r > 2);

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
      { t: said(1, "together") + 0.42, view: { lon: 13.0, lat: 36.6, zoom: 0.98 }, dur: 0.7 },
    ],
    behind: ({ t, proj, view }) => {
      const s = view.zoom;
      const [bx, by] = proj([10.2, 36.0]) as [number, number];
      return (
        <>
          {([[14.0, 34.4, 1.12], [18.6, 34.9, 1.0], [16.6, 32.0, 1.2]] as const).map(([lon, lat, k], i) => {
            const go = ease((t - 0.8 - i * 0.12) / 2.2);
            const [x, y] = proj([lon + 7.5 * (1 - go), lat]) as [number, number];
            return <Elephant key={i} id={`a${i}`} x={x} y={y} s={k * s} walk={t * 8 + i} />;
          })}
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
        rome({ ...on(proj, view, [14.0, 40.7], 112), eyes: t > said(1, "together") + 0.5 ? "shock" : "smug", look: -0.5 }),
        carthage({ ...on(proj, view, [10.2, 36.0], 214), speaker: "CAR", hat: t >= at ? "punic" : "none", hatDrop: u * u, eyes: hit > 0 ? "angry" : "flat", look: 0.3, sx: 1 + sq, sy: 1 - sq, blade: out > 0.02 ? { phi: 160 - 126 * out, hf: 0.86, hy: 0.2, len: 1.62 * Math.min(1, out) } : undefined }),
      ];
    },
  },
  // 2 ROM: But nobody crosses the Alps.
  {
    cam: [
      { t: 0, view: { lon: 10.9, lat: 45.4, zoom: 1.5 } },
      { t: said(2, "the") - 0.12, view: { lon: 9.4, lat: 46.0, zoom: 1.2 }, dur: 0.42 },
    ],
    behind: ({ proj, view }) => <Alps proj={proj} view={view} />,
    actors: ({ t, proj, view }) => [
      carthage({ ...on(proj, view, [3.7, 45.5], 120), eyes: "flat", look: 0.8, blade: { phi: 30, hf: 0.86, hy: 0.2 } }),
      rome({ ...on(proj, view, [11.0, 44.2], 196), speaker: "ROM", eyes: "smug", look: -0.6, face: -1, blade: { phi: 58 + Math.sin(t * 4) * 3, hf: 0.86, hy: 0.1 } }),
    ],
  },
  // 3 CAR: My elephants just did.  (Carthage rides over the peaks; on "did" we see Rome's face)
  {
    cam: [
      { t: 0, view: { lon: 7.7, lat: 46.8, zoom: 1.42 } },
      { t: said(3, "just") + 0.02, view: { lon: 11.2, lat: 45.6, zoom: 1.5 }, dur: 0.36 },
      { t: said(3, "did") + 0.62, view: { lon: 9.6, lat: 45.5, zoom: 1.2 }, dur: 0.4 },
    ],
    behind: ({ t, proj, view }) => {
      const s = view.zoom;
      return (
        <>
          <Alps proj={proj} view={view} />
          {([[4.3, 46.35, 0.86], [7.2, 46.2, 1.18]] as const).map(([lon, lat, k], i) => {
            const [x, y] = proj([lon + 0.62 * t, lat - 0.12 * t]) as [number, number];
            return <Elephant key={i} id={`b${i}`} x={x} y={y - Math.abs(Math.sin(t * 4 + i)) * 8 * s} s={k * s} walk={t * 9 + i * 2} dir={-1} />;
          })}
        </>
      );
    },
    actors: ({ t, proj, view }) => {
      const s = view.zoom;
      const [x, y] = proj([7.2 + 0.62 * t, 46.2 - 0.12 * t]) as [number, number];
      const seen = t > said(3, "just") - 0.1;
      return [
        rome({ ...on(proj, view, [12.9, 43.5], 178), eyes: seen ? "shock" : "smug", look: -0.7, face: -1, lean: seen ? 7 : 0, blade: { phi: seen ? 30 : 56, hf: 0.86, hy: 0.15 } }),
        carthage({ x: x - 10 * s, y: y - 205 * s - Math.abs(Math.sin(t * 4 + 1)) * 8 * s, r: 142 * s, speaker: "CAR", eyes: "smug", look: 0.6, noShadow: true, blade: { phi: 26 + Math.sin(t * 5) * 5, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 4 ROM: Rome does not count losses.  (it gets up; the legion pops up around it on the half-beats)
  {
    cam: [
      { t: 0, view: { lon: 12.8, lat: 42.4, zoom: 1.12 } },
      { t: 0.15, view: { lon: 12.7, lat: 42.6, zoom: 1.6 }, dur: 2.0 },
      { t: said(4, "losses") + 0.35, view: { lon: 12.5, lat: 41.2, zoom: 1.0 }, dur: 0.55 },
    ],
    actors: ({ t, proj, view }) => {
      const first = Math.ceil((lineStart(4) + said(4, "losses") + 0.4) / (BEAT / 2)) * (BEAT / 2) - lineStart(4);
      const out = pop(t, said(4, "losses") - 0.05, 0.3);
      return [
        ...legion(proj, view, t, (i) => first + (i * BEAT) / 2),
        rome({ ...on(proj, view, [12.5, 41.9], 210), speaker: "ROM", eyes: t < 0.2 ? "flat" : "angry", look: 0.1, lean: 0, blade: { phi: lerp(70, 12, out), hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 5 CAR: How many men did you bring?  (his face, then what he is looking at)
  {
    cam: [
      { t: 0, view: { lon: 10.0, lat: 36.5, zoom: 1.5 } },
      { t: said(5, "men") - 0.02, view: { lon: 12.0, lat: 38.3, zoom: 0.98 }, dur: 0.55 },
    ],
    actors: ({ t, proj, view }) => [
      ...legion(proj, view, t + 9, () => 0, [0.2, 0.6]),
      rome({ ...on(proj, view, [12.6, 42.3], 150), eyes: "smug", look: -0.2, blade: { phi: 20, hf: 0.86, hy: 0.15 } }),
      carthage({ ...on(proj, view, [9.8, 35.7], 206), speaker: "CAR", eyes: "shock", look: 0.4, lean: Math.sin(t * 26) * 1.6, blade: { phi: 46, hf: 0.86, hy: 0.2 } }),
    ],
  },
  // 6 WHO WINS? is the closing duel below
  {},
];

function lerp(a: number, b: number, k: number) {
  return a + (b - a) * k;
}

const CAR: Attacker = { name: "CARTHAGE", flag: "carthage", hat: "punic", color: CAR_C };
const ROM: Attacker = { name: "ROME", flag: "rome", hat: "galea", color: ROME_C };
/** Every takeover is a sword duel. Times come from carthage-timing.json (scripts/build_cb_audio.py). */
const DUELS: Record<string, DuelLook> = {
  SPAIN: { id: "es", view: { lon: -3.4, lat: 39.9, zoom: 1.05 }, side: 1, flag: "spain", ids: ["724"], attacker: CAR },
  FRANCE: { id: "fr", view: { lon: 2.4, lat: 46.2, zoom: 1.0 }, side: -1, flag: "france", ids: ["250"], attacker: CAR },
  ROME: { id: "it", view: { lon: 12.4, lat: 42.4, zoom: 1.05 }, side: -1, flag: "rome", hat: "galea", ids: [], attacker: CAR, fall: "down", survives: true },
  HISPANIA: { id: "hi", view: { lon: -3.4, lat: 39.9, zoom: 1.05 }, side: 1, flag: "carthage", hat: "punic", ids: ["724"], attacker: ROM, survives: true },
};

const endStart = lineStart(timing.lines.length - 1);

export const CarthageVideo = makeDuelStory({
  timing,
  beat: BEAT,
  shots: SHOTS,
  duels: DUELS,
  endDuel: {
    view: { lon: 12.0, lat: 39.2, zoom: 1.05 },
    side: -1,
    attacker: { flag: "rome", hat: "galea" },
    defender: { flag: "carthage", hat: "punic" },
    behind: ({ t }) => (
      <>
        <Elephant id="e0" x={1010} y={1440} s={1.05} walk={t * 5} />
        <Elephant id="e1" x={760} y={1530} s={0.9} walk={t * 5 + 2} />
        {([[60, 1370, 84], [215, 1440, 92], [385, 1485, 88], [90, 1540, 90]] as const).map(([x, y, r], i) => (
          <Ball key={i} id={`lg${i}`} x={x} y={y - Math.abs(Math.sin(t * 6.7 + i)) * 14} r={r} flag="rome" hat="galea" eyes="angry" look={0.6} />
        ))}
      </>
    ),
  },
  floods: [{ at: endStart + timing.endClashes[0], ids: ["250"], color: COL.france, dir: 1 }],
  crowd: [
    { flag: "spain", at: [-3.8, 39.9] },
    { flag: "france", at: [2.6, 46.9] },
    { flag: "uk", at: [-1.6, 53.0] },
    { flag: "germany", at: [12.8, 52.6] },
    { flag: "greece", at: [22.2, 39.4] },
    { flag: "poland", at: [19.4, 52.2] },
    { flag: "serbia", at: [20.9, 44.2], r: 60 },
    { flag: "rome", at: [12.6, 42.3], hat: "galea", r: 88 },
    { flag: "carthage", at: [9.6, 35.4], hat: "punic", r: 88 },
  ],
  tags: { ROM: { name: "ROME", flag: "rome" }, CAR: { name: "CARTHAGE", flag: "carthage" } },
  base: BASE,
  voice: "vo-countryball/carthage.mp3",
  music: "music-carthage.wav",
  mix: "mix-carthage.wav",
});
