
import { TransformBurst } from "./Countryball";
import type { View } from "./Countryball";
import { makeDuelStory } from "./DuelStory";
import type { Actor, Attacker, DuelLook, Proj, Shot, StoryTiming } from "./DuelStory";
import timingJson from "./armada-timing.json";
import music from "./armada-music.json";
import { ABOARD, ASHORE, BE, DU, L, LANDS, NE, PO, STUCK, V_BEL, V_DU, V_END, V_NED, V_POR, V_SEA, W, armadaOver, armadaUnder, englandAboard, spainAboard } from "./props/armadaProps";

/* The Spanish Armada, 1588: Spain's 130 ships against England's eight. One chain of reasons, the count of the ships all the way:
 *  "Count my ships, England! One hundred and thirty!" -> "I only need eight." (cap) -> "Eight? Portugal! Give me your ships!" -> "No!
 *  They are busy in India!" -> FIGHT Portugal -> the fleet sails up the Channel: "Belgium! Load my soldiers." -> "No! They will ruin my
 *  beach!" -> FIGHT -> "Your ships are too big for my water." (aground) -> "Then I will take your water." -> FIGHT Netherlands -> night:
 *  "Wait. What are those lights?" -> "My eight ships. On fire." -> "That is not fair!" -> "Was one hundred and thirty fair?" -> FIGHT at
 *  sea, England wins -> "I want my water back!" -> FIGHT, thrown over Scotland -> "Spain, may I count your ships again?" -> WHO WINS
 *  (line 1 answers it on the loop). */

const timing = timingJson as StoryTiming;
export const ARMADA_FPS = 30;
export const ARMADA_SECONDS = timing.lines[timing.lines.length - 1].end;

type LL = [number, number];
const SPA_C = "#e0a02c";
const ENG_C = "#c8323c";
const NED_C = "#ee6a1c";
const COL = { portugal: "#2f9e6b", belgium: "#8f55c8", france: "#4a78d6" };
const BASE: Record<string, string> = { "724": SPA_C, "826": ENG_C, "528": NED_C, "620": COL.portugal, "056": COL.belgium, "250": COL.france, "372": "#4f9a58", "276": "#8a8f5c", "208": "#b5566b", "578": "#5f8f9c", "442": "#c98a5a" };

const BEAT = music.beat;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** seconds into line i at which this word is said */
const said = (i: number, text: string) => W(i, text) - L(i);
const on = (proj: Proj, view: View, ll: LL, R: number) => {
  const [x, y] = proj(ll) as [number, number];
  return { x, y, r: R * view.zoom };
};
const pop = (t: number, at: number, d = 0.28) => {
  const u = clamp01((t - at) / d);
  return u <= 0 ? 0 : 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2);
};
const ease = (u: number) => {
  const k = clamp01(u);
  return k * k * (3 - 2 * k);
};
type Part = Partial<Actor> & { x: number; y: number; r: number };
const spain = (a: Part): Actor => ({ key: "spain", flag: "spain", hat: "morion", eyes: "angry", face: 1, ...a });
const england = (a: Part): Actor => ({ key: "england", flag: "england", hat: "tudor", eyes: "smug", face: -1, ...a });
const portugal = (a: Part): Actor => ({ key: "portugal", flag: "portugal", eyes: "angry", face: 1, ...a });
const belgium = (a: Part): Actor => ({ key: "belgium", flag: "belgium", eyes: "angry", face: -1, ...a });
const dutch = (a: Part): Actor => ({ key: "netherlands", flag: "netherlands", eyes: "angry", face: -1, ...a });
/** a sword that comes out: k = 0 not there .. 1 ready */
const draw = (k: number, phi = 40) => (k > 0.02 ? { phi: 160 - (160 - phi) * k, hf: 0.86, hy: 0.15, len: 1.62 * Math.min(1, k) } : undefined);

/** Spain in seconds of the video: on his ship; a leap ashore, a run to Portugal; back; a leap on board; at last out of the sky */
const spainBall = (T: number, proj: Proj, view: View): Part => {
  const s = view.zoom;
  const leap = (a: Part, b: Part, u: number, h: number): Part => ({ ...b, x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) - Math.sin(Math.PI * u) * h * s, r: lerp(a.r, b.r, u), lean: 0, noShadow: true });
  const run = (a: LL, b: LL, Ra: number, Rb: number, t0: number, t1: number): Part => {
    const u = clamp01((T - t0) / (t1 - t0));
    const q = on(proj, view, [lerp(a[0], b[0], ease(u)), lerp(a[1], b[1], ease(u))], lerp(Ra, Rb, u));
    const go = u <= 0 || u >= 1 ? 0 : 1;
    return { ...q, y: q.y - Math.abs(Math.sin(((T - t0) * Math.PI) / (BEAT / 2))) * 0.24 * q.r * go, lean: Math.sign(b[0] - a[0]) * 8 * go, noShadow: false };
  };
  const shore1: LL = [-5.6, 42.5];
  const shore2: LL = [-3.6, 42.6];
  if (T < ASHORE) return spainAboard(T, view);
  if (T < ASHORE + 0.42) return leap(spainAboard(T, view), on(proj, view, shore1, 172), (T - ASHORE) / 0.42, 150);
  if (T < 11.9) return run(shore1, PO.spa.ll, 172, PO.spa.R, ASHORE + 0.42, ASHORE + 1.0);
  if (T < ABOARD - 0.4) return run(PO.spa.ll, shore2, PO.spa.R, 160, 11.9, ABOARD - 0.4);
  if (T < ABOARD) return leap(on(proj, view, shore2, 160), spainAboard(T, view), (T - ABOARD + 0.4) / 0.4, 140);
  if (T < 41.9) return spainAboard(T, view);
  const u = clamp01((T - LANDS + 0.46) / 0.46);
  const e = T - LANDS;
  const b = e > 0 ? Math.exp(-e / 0.15) : 0;
  const c = spainAboard(T, view);
  return { ...c, y: c.y - 1900 * (1 - u * u) - (e > 0 ? Math.abs(Math.sin(e * 13)) * 46 * s * b : 0), lean: 420 * (1 - u) + (c.lean ?? 0), sx: 1 + 0.2 * b * Math.cos(e * 30), sy: 1 - 0.2 * b * Math.cos(e * 30) };
};

const EIGHT_AT = said(1, "eight") - 0.05;
const SHOTS: Shot[] = [
  // 0 SPA: Count my ships, England! One hundred and thirty!  (close on him, armed; then the whole sea is full of them)
  {
    cam: [
      { t: 0, view: { lon: -11.6, lat: 48.7, zoom: 1.04 } },
      { t: 0.15, view: { lon: -12.1, lat: 48.3, zoom: 1.32 }, dur: 1.0 },
      { t: said(0, "One") - 0.12, view: { lon: -14.2, lat: 47.0, zoom: 0.7 }, dur: 0.7 },
    ],
    actors: ({ t, proj, view }) => {
      const point = pop(t, said(0, "One") - 0.1, 0.3);
      return [
        england({ ...englandAboard(t, view), hat: "none", eyes: "flat", look: -0.8, lean: Math.sin(t * 2.6) * 2 }),
        spain({ ...spainBall(t, proj, view), speaker: "SPA", eyes: point > 0.4 ? "smug" : "angry", look: lerp(0.75, 0.4, point), blade: { phi: 58 + Math.sin(t * 5) * 4 - 34 * point, hf: 0.86, hy: 0.16 } }),
      ];
    },
  },
  // 1 ENG: I only need eight.  (the sea captain's cap drops on "eight", the sword comes out)
  {
    cam: [
      { t: 0, view: { lon: -7.6, lat: 49.9, zoom: 1.3 } },
      { t: said(1, "need") - 0.02, view: { lon: -6.4, lat: 50.3, zoom: 1.62 }, dur: 0.42 },
    ],
    behind: ({ t, view }) => {
      const b = englandAboard(t + L(1), view);
      return <TransformBurst x={b.x} y={b.y} r={b.r} t={t - EIGHT_AT - 0.22} />;
    },
    actors: ({ t, proj, view }) => {
      const u = clamp01((t - EIGHT_AT) / 0.26);
      const hit = t - EIGHT_AT - 0.26;
      const sq = hit >= 0 ? 0.13 * Math.exp(-hit / 0.09) * Math.cos(hit * 30) : 0;
      return [
        spain({ ...spainBall(t + L(1), proj, view), eyes: hit > 0.05 ? "flat" : "smug", look: 0.75, blade: { phi: 24, hf: 0.86, hy: 0.16 } }),
        england({ ...englandAboard(t + L(1), view), speaker: "ENG", hat: t >= EIGHT_AT ? "tudor" : "none", hatDrop: u * u, eyes: hit > 0 ? "smug" : "flat", look: -0.7, sx: 1 + sq, sy: 1 - sq, blade: draw(pop(t, EIGHT_AT + 0.16, 0.26), 34) }),
      ];
    },
  },
  // 2 SPA: Eight? Portugal! Give me your ships!  (he sails home, leaps ashore and runs at Portugal)
  {
    cam: [
      { t: 0, view: { lon: -11.9, lat: 48.2, zoom: 1.2 } },
      { t: said(2, "Portugal") - 0.12, view: { lon: -8.4, lat: 43.6, zoom: 0.6 }, dur: 0.75 },
      { t: said(2, "Give") + 0.1, view: { ...V_POR, zoom: 1.12 }, dur: 0.62 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(2);
      const big = ease((t - 0.55) / 0.9);
      const mad = t > said(2, "Give");
      return [
        england({ ...englandAboard(T, view), look: -0.6, blade: { phi: 30, hf: 0.86, hy: 0.15 } }),
        portugal({ ...on(proj, view, [lerp(-8.1, PO.por.ll[0], big), lerp(39.9, PO.por.ll[1], big)], lerp(100, PO.por.R, big)), eyes: mad ? "angry" : "shock", look: 0.7 }),
        spain({ ...spainBall(T, proj, view), speaker: "SPA", eyes: t < said(2, "Portugal") - 0.05 ? "flat" : "angry", look: t < 0.5 ? 0.6 : t > 1.9 ? -0.7 : 0.2, face: t > 1.9 ? -1 : 1, blade: { phi: 36, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 3 POR: No! They are busy in India!  (and there they go)
  {
    cam: [
      { t: 0, view: { ...V_POR, zoom: 1.14 } },
      { t: said(3, "They") - 0.02, view: { lon: -9.6, lat: 37.9, zoom: 1.06 }, dur: 0.45 },
      { t: said(3, "India") + 0.18, view: { ...V_POR, zoom: 1.12 }, dur: 0.4 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(3);
      const away = ease((t - said(3, "They")) / 0.25) * (1 - ease((t - said(3, "India") - 0.2) / 0.25));
      const arm = pop(t, 0.05, 0.3);
      return [
        portugal({ ...on(proj, view, PO.por.ll, PO.por.R), speaker: "POR", eyes: away > 0.5 ? "smug" : "angry", look: lerp(0.7, -0.6, away), blade: draw(arm) }),
        spain({ ...spainBall(T, proj, view), eyes: away > 0.5 ? "flat" : "angry", look: -0.75, face: -1, blade: { phi: 38, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 4 SPA: Belgium! Load my soldiers.  (all of Iberia is his; the whole fleet sails up the Channel)
  {
    cam: [
      { t: 0, view: { lon: -5.6, lat: 43.6, zoom: 0.52 } },
      { t: 0.75, view: { lon: -4.2, lat: 47.6, zoom: 0.6 }, dur: 0.7 },
      { t: 1.35, view: { lon: 0.2, lat: 50.2, zoom: 0.78 }, dur: 0.7 },
      { t: 2.1, view: { ...V_BEL, zoom: 1.46 }, dur: 0.55 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(4);
      return [
        belgium({ ...on(proj, view, BE.bel.ll, lerp(92, BE.bel.R, ease((t - 1.6) / 0.6))), eyes: t > said(4, "Belgium") ? "shock" : "flat", look: -0.7 }),
        spain({ ...spainBall(T, proj, view), speaker: "SPA", eyes: t < 0.6 ? "smug" : "angry", look: 0.75, blade: { phi: 34, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 5 BEL: No! They will ruin my beach!  (his sandcastle)
  {
    cam: [
      { t: 0, view: { ...V_BEL, zoom: 1.5 } },
      { t: said(5, "ruin") - 0.05, view: { lon: 3.5, lat: 51.4, zoom: 2.0 }, dur: 0.42 },
      { t: said(5, "beach") + 0.42, view: { ...V_BEL, zoom: 1.5 }, dur: 0.4 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(5);
      const sad = t > said(5, "ruin") - 0.1 && t < said(5, "beach") + 0.4;
      return [
        spain({ ...spainBall(T, proj, view), eyes: sad ? "flat" : "angry", look: sad ? 0.5 : 0.75, blade: { phi: 38, hf: 0.86, hy: 0.15 } }),
        belgium({ ...on(proj, view, BE.bel.ll, BE.bel.R), speaker: "BEL", eyes: sad ? "shock" : "angry", look: sad ? -0.5 : -0.75, blade: draw(pop(t, 0.05, 0.3)) }),
      ];
    },
  },
  // 6 NED: Your ships are too big for my water.  (and the flagship sits on the sand)
  {
    cam: [
      { t: 0, view: { lon: 2.6, lat: 51.4, zoom: 0.62 } },
      { t: 0.45, view: { ...V_NED, zoom: 1.4 }, dur: 0.7 },
      { t: said(6, "big") - 0.2, view: { lon: 2.9, lat: 52.7, zoom: 1.62 }, dur: 0.36 },
      { t: said(6, "water") + 0.05, view: { ...V_NED, zoom: 1.4 }, dur: 0.45 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(6);
      const oh = T > STUCK;
      return [
        spain({ ...spainBall(T, proj, view), eyes: oh ? "shock" : "smug", look: oh ? 0.2 : 0.75, blade: { phi: oh ? 70 : 34, hf: 0.86, hy: 0.15 } }),
        dutch({ ...on(proj, view, NE.ned.ll, lerp(96, NE.ned.R, ease((t - 0.2) / 0.7))), speaker: "NED", eyes: "smug", look: -0.7 }),
      ];
    },
  },
  // 7 SPA: Then I will take your water.
  {
    cam: [
      { t: 0, view: { ...V_NED, zoom: 1.36 } },
      { t: said(7, "I") - 0.05, view: { lon: 3.0, lat: 53.3, zoom: 1.72 }, dur: 0.45 },
      { t: said(7, "water") + 0.12, view: { ...V_NED, zoom: 1.42 }, dur: 0.4 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(7);
      const go = t > said(7, "I") - 0.05;
      return [
        dutch({ ...on(proj, view, NE.ned.ll, NE.ned.R), eyes: t > said(7, "water") ? "angry" : go ? "flat" : "smug", look: -0.75, blade: draw(pop(t, said(7, "water") - 0.1, 0.3)) }),
        spain({ ...spainBall(T, proj, view), speaker: "SPA", eyes: go ? "smug" : "flat", look: 0.75, blade: { phi: lerp(70, 38, ease((t - 0.2) / 0.4)), hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 8 SPA: Wait. What are those lights?  (night; far away in the Channel something burns)
  {
    cam: [
      { t: 0, view: { lon: 0.6, lat: 50.4, zoom: 0.52 } },
      { t: 0.42, view: { lon: 1.9, lat: 53.1, zoom: 1.46 }, dur: 0.6 },
      { t: said(8, "those") - 0.06, view: { lon: -1.4, lat: 51.0, zoom: 0.72 }, dur: 0.55 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(8);
      const see = ease((t - said(8, "Wait") + 0.05) / 0.2);
      return [
        england({ ...englandAboard(T, view), face: 1, look: 0.7, blade: { phi: 30, hf: 0.86, hy: 0.15 } }),
        spain({ ...spainBall(T, proj, view), speaker: "SPA", eyes: see > 0.5 ? (t > said(8, "lights") ? "shock" : "flat") : "smug", look: lerp(0.7, -0.8, see), face: see > 0.5 ? -1 : 1, blade: { phi: 46, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 9 ENG: My eight ships. On fire.
  {
    cam: [
      { t: 0, view: { lon: -3.6, lat: 50.5, zoom: 1.12 } },
      { t: said(9, "ships") + 0.1, view: { lon: -3.2, lat: 50.4, zoom: 1.24 }, dur: 0.6 },
      { t: said(9, "On") + 0.02, view: { lon: 0.4, lat: 51.3, zoom: 0.86 }, dur: 0.65 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(9);
      return [
        spain({ ...spainBall(T, proj, view), eyes: "shock", look: -0.8, face: -1, blade: { phi: 60, hf: 0.86, hy: 0.15 } }),
        england({ ...englandAboard(T, view), speaker: "ENG", face: 1, look: 0.6, blade: { phi: t > said(9, "On") ? 62 : 32, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 10 SPA: That is not fair!  (they drift in among his ships; everybody runs)
  {
    cam: [
      { t: 0, view: { lon: 2.3, lat: 52.8, zoom: 1.2 } },
      { t: said(10, "fair") + 0.05, view: { lon: 2.9, lat: 54.0, zoom: 0.84 }, dur: 0.5 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(10);
      return [
        england({ ...englandAboard(T, view), face: 1, look: 0.7, blade: { phi: 50, hf: 0.86, hy: 0.15 } }),
        spain({ ...spainBall(T, proj, view), speaker: "SPA", eyes: "shock", look: -0.7, face: -1, blade: { phi: 66 + Math.sin(t * 20) * 6, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 11 ENG: Was one hundred and thirty fair?  (it has caught up; nose to nose among the burning ships)
  {
    cam: [
      { t: 0, view: { lon: 2.8, lat: 54.6, zoom: 0.8 } },
      { t: 0.45, view: { ...V_SEA, zoom: 1.02 }, dur: 0.6 },
      { t: said(11, "thirty") - 0.05, view: { lon: 1.4, lat: 56.2, zoom: 1.3 }, dur: 0.4 },
      { t: said(11, "fair") + 0.36, view: { ...V_SEA, zoom: 1.04 }, dur: 0.4 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(11);
      const turned = t > 0.62;
      const oh = t > said(11, "fair") + 0.1;
      return [
        spain({ ...spainBall(T, proj, view), eyes: oh ? "angry" : turned ? "flat" : "shock", look: -0.75, face: -1, blade: { phi: lerp(64, 40, ease((t - 0.7) / 0.4)), hf: 0.86, hy: 0.15 } }),
        england({ ...englandAboard(T, view), speaker: "ENG", face: 1, eyes: oh ? "angry" : "smug", look: 0.7, blade: { phi: 36, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 12 NED: I want my water back!  (it comes running home; he has no ships left to hide behind)
  {
    cam: [
      { t: 0, view: { lon: 4.6, lat: 54.6, zoom: 0.72 } },
      { t: 0.6, view: { ...V_DU, zoom: 1.2 }, dur: 0.7 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(12);
      const u = clamp01((t - 0.05) / 0.95);
      const q = on(proj, view, [lerp(19.5, DU.ned.ll[0], ease(u)), lerp(51.6, DU.ned.ll[1], ease(u))], DU.ned.R);
      const seen = t > 0.9;
      return [
        england({ ...englandAboard(T, view), face: 1, look: 0.6, blade: { phi: 30, hf: 0.86, hy: 0.15 } }),
        dutch({ ...q, y: q.y - (u < 1 ? Math.abs(Math.sin(t * 13.4)) * 0.26 * q.r : 0), lean: u < 1 ? -9 : 0, speaker: "NED", look: -0.75, blade: { phi: 40, hf: 0.86, hy: 0.15 } }),
        spain({ ...spainBall(T, proj, view), eyes: seen ? "angry" : "shock", look: seen ? 0.75 : -0.5, face: seen ? 1 : -1, lean: 74 * (1 - pop(t, 0.12, 0.4)), blade: draw(pop(t, 0.9, 0.3)) }),
      ];
    },
  },
  // 13 ENG: Spain, may I count your ships again?  (thrown right over Scotland, he lands on what is left of them)
  {
    cam: [
      { t: 0, view: { lon: -5.4, lat: 52.5, zoom: 0.56 } },
      { t: LANDS - L(13) - 0.62, view: { ...V_END, zoom: 0.96 }, dur: 0.62 },
      { t: said(13, "your") + 0.02, view: { lon: -13.6, lat: 49.6, zoom: 1.04 }, dur: 0.45 },
      { t: said(13, "again") + 0.3, view: { ...V_END, zoom: 1.0 }, dur: 0.45 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(13);
      const look = t - LANDS + L(13);
      const count = look > 0.35 && t < said(13, "again") + 0.35;
      return [
        england({ ...englandAboard(T, view), speaker: "ENG", eyes: "smug", look: -0.7, face: t < 0.6 ? 1 : -1, blade: { phi: 36, hf: 0.86, hy: 0.15 } }),
        spain({ ...spainBall(T, proj, view), eyes: count ? "flat" : look > 0.3 ? "angry" : "shock", look: count ? 0.85 * Math.sin(look * 5.2 + 2.4) : 0.7, blade: look > 0 ? draw(pop(t, said(13, "again") + 0.28, 0.3)) : undefined }),
      ];
    },
  },
  // 14 WHO WINS? is the closing duel below
  {},
];

const SPA: Attacker = { name: "SPAIN", flag: "spain", hat: "morion", color: SPA_C };
const ENG: Attacker = { name: "ENGLAND", flag: "england", hat: "tudor", color: ENG_C };
const NED: Attacker = { name: "NETHERLANDS", flag: "netherlands", hat: "none", color: NED_C };
const DUELS: Record<string, DuelLook> = {
  PORTUGAL: { id: "pt", view: V_POR, side: 1, flag: "portugal", ids: ["620"], attacker: SPA },
  BELGIUM: { id: "be", view: V_BEL, side: -1, flag: "belgium", ids: ["056"], attacker: SPA, deck: { attacker: true } },
  NETHERLANDS: { id: "nl", view: V_NED, side: -1, flag: "netherlands", ids: ["528"], attacker: SPA, deck: { attacker: true } },
  CHANNEL: { id: "ch", view: V_SEA, side: -1, flag: "spain", hat: "morion", ids: [], attacker: ENG, fall: "down", survives: true, deck: { attacker: true, defender: true } },
  DUTCH: { id: "du", view: V_DU, side: 1, flag: "spain", hat: "morion", ids: ["528"], attacker: NED, survives: true, deck: { defender: true } },
};

export const ArmadaVideo = makeDuelStory({
  timing,
  beat: BEAT,
  shots: SHOTS,
  duels: DUELS,
  endDuel: { view: V_END, side: -1, attacker: { flag: "spain", hat: "morion" }, defender: { flag: "england", hat: "tudor" }, deck: { attacker: true, defender: true } },
  paint: { under: armadaUnder, over: armadaOver },
  floods: [
    { at: L(14) + timing.endClashes[0], ids: ["620"], color: COL.portugal, dir: 1 },
    { at: L(14) + timing.endClashes[1], ids: ["056"], color: COL.belgium, dir: 1 },
  ],
  crowd: [
    { flag: "ireland", at: [-9.0, 53.8], r: 60 },
    { flag: "england", at: [-1.4, 52.9], hat: "tudor", r: 84 },
    { flag: "france", at: [2.5, 46.7], r: 88 },
    { flag: "portugal", at: [-8.1, 39.9], r: 74 },
    { flag: "belgium", at: [4.7, 50.4], r: 56 },
    { flag: "netherlands", at: [6.3, 52.9], r: 60 },
    { flag: "germany", at: [10.6, 50.9], r: 84 },
    { flag: "denmark", at: [10.6, 55.9], r: 60 },
    { flag: "norway", at: [9.4, 61.2], r: 80 },
    { flag: "italy", at: [11.6, 44.4], r: 70 },
    { flag: "poland", at: [18.6, 52.3] },
  ],
  tags: { SPA: { name: "SPAIN", flag: "spain" }, ENG: { name: "ENGLAND", flag: "england" }, POR: { name: "PORTUGAL", flag: "portugal" }, BEL: { name: "BELGIUM", flag: "belgium" }, NED: { name: "NETHERLANDS", flag: "netherlands" } },
  base: BASE,
  voice: "vo-countryball/armada.mp3",
  music: "music-armada.wav",
  mix: "mix-armada.wav",
});
