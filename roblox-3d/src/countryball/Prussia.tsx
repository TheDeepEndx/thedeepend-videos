import { TransformBurst } from "./Countryball";
import type { View } from "./Countryball";
import { makeDuelStory } from "./DuelStory";
import type { Actor, Attacker, DuelLook, Proj, Shot, StoryTiming } from "./DuelStory";
import timingJson from "./prussia-timing.json";
import music from "./prussia-music.json";
import { AU, DE, DUCHIES, F0, GOLD, L, LAND, NORTH, SE, SOUTH, V_AUS, V_BACK, V_DEN, V_END, V_SED, W, bavariaAt, franceUp, inView, pieces, prussiaAt, prussiaMid, prussiaOver, prussiaUnder } from "./props/prussiaProps";

/* Prussia puts Germany together, 1864-1871: a jigsaw puzzle whose pieces have eyes. One chain of reasons:
 *  France: "Thirty-nine little pieces! That is not a country!" -> Prussia: "Then I will collect them all." (spiked helmet, a train) ->
 *  "Denmark! You are sitting on two pieces." -> "They are very comfortable." -> FIGHT, two pieces click in -> Austria: "Stop! The
 *  pieces listen to me!" -> "They can not hear you over my trains." -> FIGHT, the whole north clicks in -> "Bavaria! Get on my train!"
 *  -> "Only if France attacks you first." -> "France! I did not read your letter." (stuck on his spike) -> "This is war! Berlin in one
 *  month!" -> "He attacked! Save me a seat!" -> "Bring your emperor. I will keep him." -> FIGHT, all of France -> "You forgot my
 *  balloon!" -> FIGHT, France is free -> he falls on Germany and it becomes ONE piece: "So, how many pieces am I now?" -> WHO WINS: every
 *  blow knocks pieces out again (line 1 answers him on the loop). */

const timing = timingJson as StoryTiming;
export const PRUSSIA_FPS = 30;
export const PRUSSIA_SECONDS = timing.lines[timing.lines.length - 1].end;

type LL = [number, number];
const FRA_C = "#3f74d8";
const DEN_C = "#d8455a";
const AUS_C = "#a877d0";
const RUS_C = "#5f8f6b";
const BASE: Record<string, string> = {
  "250": FRA_C, "208": DEN_C, "276": GOLD, "G-PR": GOLD, "G-RH": GOLD,
  "040": AUS_C, "348": AUS_C, "203": AUS_C, "703": AUS_C, "705": AUS_C, "191": AUS_C,
  "616": RUS_C, "643": RUS_C, "112": RUS_C, "804": RUS_C, "440": RUS_C, "428": RUS_C, "233": RUS_C, "246": RUS_C,
  "528": "#e07a4a", "056": "#7d6bb5", "442": "#cf7a9a", "756": "#c95f5f", "380": "#45a85f", "826": "#c8607a", "372": "#c8607a", "752": "#6aa0a8", "578": "#7f8fb0", "724": "#c9704a", "642": "#8a7f5c",
};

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
const france = (a: Part): Actor => ({ key: "france", flag: "france", hat: "kepi", eyes: "angry", face: 1, ...a });
const prussia = (a: Part): Actor => ({ key: "prussia", flag: "prussia", hat: "spike", eyes: "smug", face: -1, ...a });
const denmark = (a: Part): Actor => ({ key: "denmark", flag: "denmark", eyes: "smug", face: 1, ...a });
const austria = (a: Part): Actor => ({ key: "austria", flag: "austria", hat: "kaiserkrone", eyes: "angry", face: -1, ...a });
const bavaria = (a: Part): Actor => ({ key: "bavaria", flag: "bavaria", hat: "raupenhelm", eyes: "flat", face: -1, ...a });
/** a sword that comes out: k = 0 not there .. 1 ready */
const draw = (k: number, phi = 40) => (k > 0.02 ? { phi: 160 - (160 - phi) * k, hf: 0.86, hy: 0.15, len: 1.62 * Math.min(1, k) } : undefined);
const HOLD = (phi: number) => ({ phi, hf: 0.86, hy: 0.15 });

const HAT_AT = said(1, "collect") - 0.05;
const SHOTS: Shot[] = [
  // 0 FRA: Thirty-nine little pieces! That is not a country!  (close, armed; the puzzle lies between the two and stares at him)
  {
    cam: [
      { t: 0, view: { lon: 8.8, lat: 50.75, zoom: 0.8 } },
      { t: 0.1, view: { lon: 8.1, lat: 50.5, zoom: 0.97 }, dur: 1.15 },
      { t: said(0, "That") - 0.05, view: { lon: 6.6, lat: 50.0, zoom: 1.16 }, dur: 0.6 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(0);
      const poke = pop(t, said(0, "little") - 0.05, 0.3);
      return [
        prussia({ ...inView(prussiaAt(T), view), hat: "none", eyes: "flat", look: -0.8, lean: Math.sin(t * 2.6) * 2 }),
        france({ ...on(proj, view, F0.ll, F0.R), speaker: "FRA", eyes: poke > 0.4 && t < said(0, "country") ? "smug" : "angry", look: 0.6, blade: { phi: 62 + Math.sin(t * 5) * 4 - 30 * poke, hf: 0.86, hy: 0.16 } }),
      ];
    },
  },
  // 1 PRU: Then I will collect them all.  (the spiked helmet drops on "collect"; then his train comes and he jumps on it)
  {
    cam: [
      { t: 0, view: { lon: 15.3, lat: 52.3, zoom: 1.12 } },
      { t: HAT_AT - 0.2, view: { lon: 16.0, lat: 52.7, zoom: 1.4 }, dur: 0.42 },
      { t: said(1, "all") + 0.28, view: { lon: 14.6, lat: 52.7, zoom: 0.98 }, dur: 0.6 },
    ],
    behind: ({ t, view }) => {
      const b = inView(prussiaAt(t + L(1)), view);
      return <TransformBurst x={b.x} y={b.y} r={b.r} t={t - HAT_AT - 0.22} />;
    },
    actors: ({ t, view }) => {
      const u = clamp01((t - HAT_AT) / 0.26);
      const hit = t - HAT_AT - 0.26;
      const sq = hit >= 0 ? 0.13 * Math.exp(-hit / 0.09) * Math.cos(hit * 30) : 0;
      return [prussia({ ...inView(prussiaAt(t + L(1)), view), speaker: "PRU", hat: t >= HAT_AT ? "spike" : "none", hatDrop: u * u, eyes: hit > 0 ? "smug" : "flat", look: -0.7, sx: 1 + sq, sy: 1 - sq, blade: draw(pop(t, HAT_AT + 0.16, 0.26), 34) })];
    },
  },
  // 2 PRU: Denmark! You are sitting on two pieces.
  {
    cam: [
      { t: 0, view: { lon: 13.0, lat: 53.9, zoom: 1.05 } },
      { t: 0.35, view: { ...V_DEN, lat: 55.2, zoom: 1.6 }, dur: 0.65 },
      { t: said(2, "sitting") - 0.02, view: { lon: 9.9, lat: 54.75, zoom: 2.5 }, dur: 0.42 },
      { t: said(2, "pieces") + 0.42, view: { ...V_DEN, zoom: 1.82 }, dur: 0.4 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(2);
      const seen = t > said(2, "sitting") && t < said(2, "pieces") + 0.5;
      return [
        denmark({ ...on(proj, view, DE.den.ll, DE.den.R), eyes: seen ? "flat" : "smug", look: 0.7 }),
        prussia({ ...inView(prussiaAt(T), view), speaker: "PRU", eyes: "angry", look: -0.75, blade: HOLD(36) }),
      ];
    },
  },
  // 3 DEN: They are very comfortable.  (he bounces on them)
  {
    cam: [
      { t: 0, view: { ...V_DEN, zoom: 1.84 } },
      { t: said(3, "very") - 0.05, view: { lon: 10.3, lat: 55.1, zoom: 2.2 }, dur: 0.45 },
      { t: said(3, "comfortable") + 0.55, view: { ...V_DEN, zoom: 1.94 }, dur: 0.36 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(3);
      const go = ease((t - 0.1) / 0.2) * (1 - ease((t - said(3, "comfortable") - 0.55) / 0.2));
      const b = Math.abs(Math.sin(t * 9.4)) * go;
      const q = on(proj, view, DE.den.ll, DE.den.R);
      return [
        denmark({ ...q, y: q.y - b * 0.16 * q.r, sx: 1 + 0.05 * (go - b), sy: 1 - 0.06 * (go - b), speaker: "DEN", eyes: t > said(3, "comfortable") + 0.55 ? "angry" : "happy", look: 0.6, blade: draw(pop(t, said(3, "comfortable") + 0.5, 0.3)) }),
        prussia({ ...inView(prussiaAt(T), view), eyes: "angry", look: -0.75, blade: HOLD(38) }),
      ];
    },
  },
  // 4 AUS: Stop! The pieces listen to me!  (they all jump and stare at him)
  {
    cam: [
      { t: 0, view: { lon: 11.6, lat: 53.0, zoom: 0.84 } },
      { t: said(4, "Stop") - 0.42, view: { lon: 15.4, lat: 50.2, zoom: 1.62 }, dur: 0.46 },
      { t: said(4, "The") - 0.12, view: { lon: 11.9, lat: 51.2, zoom: 1.02 }, dur: 0.5 },
      { t: said(4, "me") - 0.05, view: { lon: 14.6, lat: 50.6, zoom: 1.45 }, dur: 0.4 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(4);
      const u = clamp01(t / 0.6);
      const q = on(proj, view, [lerp(15.4, AU.aus.ll[0], ease(u)), lerp(47.2, AU.aus.ll[1], ease(u))], lerp(84, AU.aus.R, u));
      const wide = t > said(4, "The") - 0.1 && t < said(4, "me");
      return [
        prussia({ ...inView(prussiaAt(T), view), eyes: t < 0.6 ? "smug" : "flat", look: t < 0.6 ? -0.3 : 0.8, face: 1, blade: HOLD(40) }),
        austria({ ...q, r: q.r * (wide ? 1.18 : 1), y: q.y - (u < 1 ? Math.abs(Math.sin(t * 13.4)) * 0.26 * q.r : 0), speaker: "AUS", eyes: t > said(4, "pieces") ? "smug" : "angry", look: -0.75, blade: draw(pop(t, 0.35, 0.3), 36) }),
      ];
    },
  },
  // 5 PRU: They can not hear you over my trains.
  {
    cam: [
      { t: 0, view: { lon: 13.6, lat: 50.4, zoom: 1.46 } },
      { t: said(5, "over") - 0.3, view: { lon: 14.0, lat: 50.1, zoom: 1.02 }, dur: 0.55 },
      { t: said(5, "trains") + 0.3, view: { ...V_AUS, zoom: 1.7 }, dur: 0.5 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(5);
      const oh = t > said(5, "hear");
      return [
        austria({ ...on(proj, view, AU.aus.ll, AU.aus.R), eyes: t > said(5, "trains") + 0.35 ? "angry" : oh ? "shock" : "flat", look: oh && t < said(5, "trains") + 0.35 ? 0.8 * Math.sin(t * 6) : -0.75, blade: HOLD(38) }),
        prussia({ ...inView(prussiaAt(T), view), speaker: "PRU", face: 1, eyes: "smug", look: 0.75, blade: HOLD(36) }),
      ];
    },
  },
  // 6 PRU: Bavaria! Get on my train!  (the whole north is his)
  {
    cam: [
      { t: 0, view: { lon: 11.6, lat: 51.0, zoom: 0.78 } },
      { t: 0.5, view: { lon: 12.2, lat: 49.4, zoom: 1.24 }, dur: 0.7 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(6);
      const called = t > said(6, "Bavaria") + 0.1;
      return [
        bavaria({ ...inView(bavariaAt(T), view), eyes: called ? "shock" : "flat", look: -0.75 }),
        prussia({ ...inView(prussiaAt(T), view), speaker: "PRU", face: 1, eyes: called ? "angry" : "smug", look: 0.75, blade: HOLD(34) }),
      ];
    },
  },
  // 7 BAV: Only if France attacks you first.  (and there France stands, doing nothing)
  {
    cam: [
      { t: 0, view: { lon: 12.9, lat: 49.3, zoom: 1.36 } },
      { t: said(7, "France") - 0.12, view: { lon: 6.6, lat: 49.4, zoom: 0.86 }, dur: 0.5 },
      { t: said(7, "first") + 0.12, view: { lon: 12.0, lat: 49.5, zoom: 1.2 }, dur: 0.5 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(7);
      const away = t > said(7, "France") - 0.05 && t < said(7, "first") + 0.15;
      return [
        france({ ...on(proj, view, [1.9, 48.6], 150), eyes: "happy", look: 0.5, lean: Math.sin(t * 3) * 4 }),
        bavaria({ ...inView(bavariaAt(T), view), speaker: "BAV", eyes: "angry", look: away ? -0.9 : -0.7 }),
        prussia({ ...inView(prussiaAt(T), view), face: away ? -1 : 1, eyes: away ? "smug" : "flat", look: away ? -0.85 : 0.75, blade: HOLD(34) }),
      ];
    },
  },
  // 8 PRU: France! I did not read your letter.  (it comes flying from Paris and ends on his spike)
  {
    cam: [
      { t: 0, view: { lon: 7.8, lat: 50.0, zoom: 0.94 } },
      { t: said(8, "I") - 0.1, view: { lon: 9.6, lat: 50.7, zoom: 1.42 }, dur: 0.5 },
      { t: said(8, "letter") + 0.12, view: { lon: 6.4, lat: 49.7, zoom: 0.98 }, dur: 0.42 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(8);
      const hit = t - said(8, "not") - 0.08;
      const mad = t > said(8, "letter") + 0.1;
      const sq = hit >= 0 ? 0.1 * Math.exp(-hit / 0.09) * Math.cos(hit * 30) : 0;
      return [
        bavaria({ ...inView(bavariaAt(T), view), eyes: hit > 0 ? "shock" : "flat", look: -0.7 }),
        france({ ...on(proj, view, [1.9, 48.6], 156), eyes: mad ? "angry" : hit > 0 ? "shock" : "flat", look: 0.75, blade: draw(pop(t, said(8, "letter") + 0.15, 0.3)) }),
        prussia({ ...inView(prussiaAt(T), view), speaker: "PRU", face: -1, eyes: "smug", look: -0.75, sy: 1 - sq, sx: 1 + sq, blade: HOLD(34) }),
      ];
    },
  },
  // 9 FRA: This is war! Berlin in one month!
  {
    cam: [
      { t: 0, view: { lon: 3.6, lat: 48.9, zoom: 1.2 } },
      { t: said(9, "war") - 0.05, view: { lon: 2.7, lat: 48.7, zoom: 1.5 }, dur: 0.35 },
      { t: said(9, "Berlin") - 0.1, view: { lon: 7.6, lat: 50.1, zoom: 0.8 }, dur: 0.6 },
      { t: said(9, "month") + 0.05, view: { lon: 5.0, lat: 49.2, zoom: 1.02 }, dur: 0.5 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(9);
      const point = pop(t, said(9, "Berlin") - 0.08, 0.3);
      const q = on(proj, view, [lerp(1.9, 2.2, ease(t / 0.4)), lerp(48.6, 48.8, ease(t / 0.4))], lerp(156, 164, ease(t / 0.4)));
      return [
        bavaria({ ...inView(bavariaAt(T), view), eyes: "smug", look: -0.7 }),
        france({ ...q, speaker: "FRA", look: 0.7, blade: { phi: 30 + 42 * point + Math.sin(t * 22) * 2 * (1 - point), hf: 0.86, hy: 0.15 } }),
        prussia({ ...inView(prussiaAt(T), view), face: -1, eyes: "smug", look: -0.8, blade: HOLD(34) }),
      ];
    },
  },
  // 10 BAV: He attacked! Save me a seat!  (up on the wagon; the south clicks in)
  {
    cam: [
      { t: 0, view: { lon: 11.6, lat: 49.4, zoom: 1.12 } },
      { t: 0.1, view: { lon: 13.2, lat: 49.3, zoom: 1.42 }, dur: 0.45 },
      { t: said(10, "seat") + 0.02, view: { lon: 10.6, lat: 49.3, zoom: 0.98 }, dur: 0.5 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(10);
      const q = inView(bavariaAt(T), view);
      const joy = t < said(10, "Save") ? Math.abs(Math.sin(t * 11)) * 0.2 : 0;
      return [
        prussia({ ...inView(prussiaAt(T), view), face: t > said(10, "seat") ? -1 : 1, eyes: "smug", look: t > said(10, "seat") + 0.2 ? -0.7 : 0.75, blade: HOLD(34) }),
        bavaria({ ...q, y: q.y - joy * q.r, speaker: "BAV", eyes: "happy", look: -0.6, blade: draw(pop(t, said(10, "seat") + 0.1, 0.3), 30) }),
      ];
    },
  },
  // 11 PRU: Bring your emperor. I will keep him.
  {
    cam: [
      { t: 0, view: { lon: 5.8, lat: 49.2, zoom: 0.98 } },
      { t: 0.25, view: { ...V_SED, zoom: 1.24 }, dur: 0.5 },
      { t: said(11, "emperor") - 0.05, view: { lon: 3.7, lat: 48.0, zoom: 1.7 }, dur: 0.4 },
      { t: said(11, "I") - 0.02, view: { ...V_SED, zoom: 1.3 }, dur: 0.45 },
    ],
    actors: ({ t, proj, view }) => {
      const T = t + L(11);
      const oh = t > said(11, "keep");
      return [
        france({ ...on(proj, view, SE.fra.ll, SE.fra.R), eyes: oh ? "angry" : t > said(11, "emperor") ? "flat" : "angry", look: t > said(11, "emperor") - 0.05 && !oh ? 0.4 : 0.75, blade: HOLD(38) }),
        bavaria({ ...inView(bavariaAt(T), view), eyes: "angry", look: -0.7, blade: HOLD(30) }),
        prussia({ ...inView(prussiaAt(T), view), speaker: "PRU", eyes: "smug", look: -0.75, blade: HOLD(36) }),
      ];
    },
  },
  // 12 FRA: You forgot my balloon!  (all of France is Prussian; he comes over in a balloon and leaps down)
  {
    cam: [
      { t: 0, view: { lon: 5.6, lat: 48.6, zoom: 0.72 } },
      { t: 0.55, view: { lon: 2.6, lat: 50.6, zoom: 0.92 }, dur: 0.7 },
      { t: said(12, "balloon") - 0.05, view: { lon: 2.2, lat: 52.0, zoom: 0.86 }, dur: 0.45 },
      { t: said(12, "balloon") + 0.62, view: { ...V_BACK, zoom: 1.12 }, dur: 0.5 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(12);
      const sees = t > said(12, "You") - 0.1;
      return [
        bavaria({ ...inView(bavariaAt(T), view), eyes: "happy", look: 0.6 }),
        prussia({ ...inView(prussiaAt(T), view), eyes: sees ? (t > said(12, "balloon") + 0.6 ? "angry" : "shock") : "smug", look: -0.7, blade: HOLD(sees ? 44 : 30) }),
        france({ ...inView(franceUp(T), view), noShadow: true, solid: true, speaker: "FRA", eyes: t > said(12, "balloon") + 0.6 ? "angry" : "smug", look: 0.7, blade: HOLD(38) }),
      ];
    },
  },
  // 13 GER: So, how many pieces am I now?  (he falls on Germany: it clicks into ONE piece, and Prussia is the German Empire)
  {
    cam: [
      { t: 0, view: { lon: 10.4, lat: 51.0, zoom: 0.66 } },
      { t: LAND - L(13) + 0.25, view: { lon: 11.4, lat: 51.0, zoom: 0.86 }, dur: 0.6 },
      { t: said(13, "now") - 0.1, view: { ...V_END, zoom: 0.7 }, dur: 0.6 },
    ],
    behind: ({ t, view }) => {
      const b = inView(prussiaAt(t + L(13)), view);
      return <TransformBurst x={b.x} y={b.y} r={b.r} t={t - LAND + L(13)} />;
    },
    actors: ({ t, proj, view }) => {
      const T = t + L(13);
      const e = T - LAND;
      const u = clamp01((t - 0.5) / 1.3);
      const q = on(proj, view, [lerp(0.6, 4.55, ease(u)), lerp(47.4, 50.77, ease(u))], lerp(166, 260, ease(u)));
      return [
        france({ ...q, y: q.y - (u > 0 && u < 1 ? Math.abs(Math.sin(t * 13.4)) * 0.2 * q.r : 0), eyes: t > said(13, "now") ? "angry" : e > 0.2 ? "shock" : "smug", look: 0.75, blade: HOLD(40) }),
        { ...prussia({ ...inView(prussiaAt(T), view), speaker: "GER", eyes: e > 0.35 ? "smug" : "shock", look: -0.7, blade: e > 0 ? draw(pop(t, LAND - L(13) + 0.35, 0.3), 36) : undefined }), key: "germany", flag: e >= 0 ? "germanEmpire" : "prussia" },
      ];
    },
  },
  // 14 WHO WINS? is the closing duel below
  {},
];

const PRU: Attacker = { name: "PRUSSIA", flag: "prussia", hat: "spike", color: GOLD };
const FRA: Attacker = { name: "FRANCE", flag: "france", hat: "kepi", color: FRA_C };
const DUELS: Record<string, DuelLook> = {
  DENMARK: { id: "dk", view: V_DEN, side: 1, flag: "denmark", ids: DUCHIES, attacker: PRU },
  AUSTRIA: { id: "at", view: V_AUS, side: -1, flag: "austria", hat: "kaiserkrone", ids: NORTH, attacker: PRU },
  SEDAN: { id: "se", view: V_SED, side: 1, flag: "france", hat: "kepi", ids: ["250"], attacker: PRU },
  BACK: { id: "ba", view: V_BACK, side: -1, flag: "prussia", hat: "spike", ids: ["250"], attacker: FRA, survives: true },
};

export const PrussiaVideo = makeDuelStory({
  timing,
  beat: BEAT,
  shots: SHOTS,
  duels: DUELS,
  endDuel: { view: V_END, side: -1, attacker: { flag: "france", hat: "kepi" }, defender: { flag: "germanEmpire", hat: "spike" } },
  paint: { under: prussiaUnder, over: prussiaOver, mid: prussiaMid },
  pieces,
  same: { germanEmpire: "prussia" },
  floods: [{ at: LAND, ids: SOUTH, color: GOLD, dir: 1 }],
  crowd: [
    { flag: "uk", at: [-1.4, 52.9], r: 84 },
    { flag: "france", at: [2.4, 47.0], hat: "kepi", r: 88 },
    { flag: "netherlands", at: [5.6, 52.4], r: 46 },
    { flag: "belgium", at: [4.5, 50.75], r: 42 },
    { flag: "denmark", at: [9.3, 56.1], r: 60 },
    { flag: "bavaria", at: [12.75, 49.4], hat: "raupenhelm", r: 44 },
    { flag: "austria", at: [15.4, 47.2], hat: "kaiserkrone", r: 72 },
    { flag: "italy", at: [11.6, 44.2], r: 70 },
    { flag: "spain", at: [-3.7, 40.4], r: 88 },
    { flag: "sweden", at: [15.2, 59.2], r: 84 },
    { flag: "norway", at: [9.0, 61.0], r: 80 },
    { flag: "russia", at: [23.4, 53.2], r: 84 },
  ],
  tags: { FRA: { name: "FRANCE", flag: "france" }, PRU: { name: "PRUSSIA", flag: "prussia" }, DEN: { name: "DENMARK", flag: "denmark" }, AUS: { name: "AUSTRIA", flag: "austria" }, BAV: { name: "BAVARIA", flag: "bavaria" }, GER: { name: "GERMANY", flag: "germanEmpire" } },
  base: BASE,
  voice: "vo-countryball/prussia.mp3",
  music: "music-prussia.wav",
  mix: "mix-prussia.wav",
});
