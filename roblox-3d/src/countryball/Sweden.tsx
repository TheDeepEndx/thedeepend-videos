import { TransformBurst } from "./Countryball";
import type { View } from "./Countryball";
import { makeDuelStory } from "./DuelStory";
import type { Actor, Attacker, DuelLook, Shot, StoryTiming } from "./DuelStory";
import timingJson from "./sweden-timing.json";
import music from "./sweden-music.json";
import { DE, EC, FLY_IN, GROW, L, P0, V_DEN, V_END, V_NAR, V_POL, V_RUS, W, inView, polandAt, russiaAt, stands, swedenAt, swedenOver, swedenUnder } from "./props/swedenProps";

/* The Great Northern War, 1700-1709: three kings attack Sweden because its king is a teenager. He is not scared, he is BORED.
 *  Russia: "Your king is eighteen, Sweden. Give up!" -> Sweden: "Eighteen. And he is bored." (the hat drops) -> Denmark: "Three against
 *  one. I will go first." -> "Good. You are the closest." -> FIGHT -> by ship over the Baltic -> Russia: "I have four soldiers for
 *  every Swede!" -> "Can they see in the snow?" -> FIGHT in the blizzard (Narva) -> "Poland! Keep him busy!" -> "Busy? He is on my
 *  throne!" -> "Nice chair. I will keep it." -> FIGHT, the throne is carried along -> "Thank you, Poland. I built a navy." -> "On my
 *  beach? I am coming!" -> "Please come. I burned all the food." -> "All of it? He is still growing!" -> FIGHT, Sweden is knocked all the
 *  way home -> "Is your king still bored?" -> "No. Say his age again." -> WHO WINS (line 1 says his age again). */

const timing = timingJson as StoryTiming;
export const SWEDEN_FPS = 30;
export const SWEDEN_SECONDS = timing.lines[timing.lines.length - 1].end;

const SWE_C = "#2f86ee";
const DEN_C = "#d8455a";
const RUS_C = "#4f9a5e";
const POL_C = "#d58f9f";
const BASE: Record<string, string> = {
  "752": SWE_C, "246": SWE_C, "233": SWE_C, "428": SWE_C,
  "208": DEN_C, "643": RUS_C,
  "616": POL_C, "440": POL_C, "112": POL_C,
  "578": "#8a6fc0", "804": "#cfa348", "276": "#a99a62", "528": "#e07a4a", "056": "#7d6bb5", "040": "#b98a5a", "203": "#b98a5a", "703": "#b98a5a", "348": "#b98a5a", "642": "#9c7c4f", "498": "#9c7c4f", "250": "#5f7fb8", "826": "#c8607a", "756": "#c95f5f", "398": "#b9a468", "268": "#b9a468",
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const said = (i: number, text: string) => W(i, text) - L(i);
const pop = (t: number, at: number, d = 0.28) => {
  const u = clamp01((t - at) / d);
  return u <= 0 ? 0 : 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2);
};
type Part = Partial<Actor> & { x: number; y: number; r: number };
const sweden = (a: Part): Actor => ({ key: "sweden", flag: "sweden", hat: "tricorne", eyes: "angry", face: 1, ...a });
const russia = (a: Part): Actor => ({ key: "russia", flag: "russia", hat: "tsar", eyes: "angry", face: -1, ...a });
const denmark = (a: Part): Actor => ({ key: "denmark", flag: "denmark", eyes: "smug", face: 1, ...a });
const poland = (a: Part): Actor => ({ key: "poland", flag: "poland", hat: "kingcrown", eyes: "angry", face: 1, ...a });
/** a sword that comes out: k = 0 not there .. 1 ready */
const draw = (k: number, phi = 40) => (k > 0.02 ? { phi: 160 - (160 - phi) * k, hf: 0.86, hy: 0.15, len: 1.62 * Math.min(1, k) } : undefined);
const HOLD = (phi: number) => ({ phi, hf: 0.86, hy: 0.15 });

const HAT_AT = said(1, "bored") - 0.06;
const SHOTS: Shot[] = [
  // 0 RUS: Your king is eighteen, Sweden. Give up!  (armed and close; the king tosses his apple)
  {
    cam: [
      { t: 0, view: { lon: 26.2, lat: 59.0, zoom: 0.92 } },
      { t: 0.05, view: { lon: 24.6, lat: 59.1, zoom: 0.98 }, dur: 0.6 },
      { t: said(0, "eighteen") - 0.12, view: { lon: 22.1, lat: 58.7, zoom: 1.2 }, dur: 0.45 },
      { t: said(0, "Give") - 0.22, view: { lon: 25.9, lat: 59.2, zoom: 1.06 }, dur: 0.45 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(0);
      const poke = pop(t, said(0, "eighteen") - 0.08, 0.3) * (1 - clamp01((t - said(0, "Sweden") - 0.4) / 0.2));
      const big = pop(t, said(0, "Give") - 0.05, 0.3);
      return [
        sweden({ ...inView(swedenAt(T), view), hat: "none", eyes: "flat", look: 0.8, lean: Math.sin(t * 2.4) * 2 }),
        russia({ ...inView(russiaAt(T), view), speaker: "RUS", eyes: poke > 0.5 ? "smug" : "angry", look: -0.75, blade: { phi: 42 + 70 * poke + 18 * big + Math.sin(t * 5) * 4, hf: 0.86, hy: 0.15 } }),
      ];
    },
  },
  // 1 SWE: Eighteen. And he is bored.  (the hat falls on "bored", the sword comes out)
  {
    cam: [
      { t: 0, view: { lon: 20.6, lat: 59.2, zoom: 1.1 } },
      { t: said(1, "And") - 0.12, view: { lon: 21.4, lat: 58.7, zoom: 1.34 }, dur: 0.4 },
      { t: HAT_AT - 0.16, view: { lon: 19.8, lat: 59.7, zoom: 1.28 }, dur: 0.34 },
    ],
    behind: ({ t, view }) => {
      const b = inView(swedenAt(t + L(1)), view);
      return <TransformBurst x={b.x} y={b.y} r={b.r} t={t - HAT_AT - 0.22} />;
    },
    actors: ({ t, view }) => {
      const T = t + L(1);
      const u = clamp01((t - HAT_AT) / 0.24);
      const hit = t - HAT_AT - 0.24;
      const sq = hit >= 0 ? 0.13 * Math.exp(-hit / 0.09) * Math.cos(hit * 30) : 0;
      return [
        russia({ ...inView(russiaAt(T), view), eyes: hit > 0 ? "shock" : "smug", look: -0.75, blade: HOLD(46) }),
        sweden({ ...inView(swedenAt(T), view), speaker: "SWE", hat: t >= HAT_AT ? "tricorne" : "none", hatDrop: u * u, eyes: hit > 0 ? "smug" : "flat", look: 0.7, sx: 1 + sq, sy: 1 - sq, blade: draw(pop(t, HAT_AT + 0.14, 0.26), 34) }),
      ];
    },
  },
  // 2 DEN: Three against one. I will go first.  (from above: all three point their swords at him)
  {
    cam: [
      { t: 0, view: { lon: 19.3, lat: 57.4, zoom: 0.5 } },
      { t: said(2, "I") - 0.22, view: { lon: 10.9, lat: 56.0, zoom: 1.72 }, dur: 0.75 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(2);
      const near = clamp01((t - said(2, "I") + 0.22) / 0.75);
      const k = near * near * (3 - 2 * near);
      const d = inView({ ...stands(DE.den), R: lerp(196, DE.den.R, k) }, view);
      const three = Math.abs(Math.sin(t * 7)) * 5;
      return [
        poland({ ...inView(polandAt(T), view), look: 0, face: 1, blade: HOLD(8 + three) }),
        russia({ ...inView(russiaAt(T), view), look: -0.8, blade: HOLD(66 + three) }),
        sweden({ ...inView(swedenAt(T), view), eyes: "flat", look: -0.6, blade: HOLD(20) }),
        denmark({ ...d, speaker: "DEN", look: k > 0.6 ? 0.5 : 0.8, blade: HOLD(k > 0.6 ? 30 : 62 + three) }),
      ];
    },
  },
  // 3 SWE: Good. You are the closest.
  {
    cam: [
      { t: 0, view: { ...V_DEN, zoom: 1.7 } },
      { t: said(3, "closest") - 0.3, view: { lon: 10.9, lat: 56.0, zoom: 2.2 }, dur: 0.36 },
      { t: said(3, "closest") + 0.36, view: { ...V_DEN, zoom: 1.94 }, dur: 0.36 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(3);
      const oh = t > said(3, "closest") - 0.1;
      return [
        denmark({ ...inView(stands(DE.den), view), eyes: oh ? "shock" : t > said(3, "Good") + 0.3 ? "flat" : "smug", look: 0.75, lean: oh ? -7 : 0, blade: HOLD(38) }),
        sweden({ ...inView(swedenAt(T), view), speaker: "SWE", face: -1, eyes: "smug", look: -0.75, blade: HOLD(36) }),
      ];
    },
  },
  // 4 RUS: I have four soldiers for every Swede!  (from above: Denmark is blue, Sweden sails to Estonia, Russia marches in)
  {
    cam: [
      { t: 0, view: { lon: 20.6, lat: 57.5, zoom: 0.6 } },
      { t: said(4, "four") - 0.14, view: { lon: 28.6, lat: 57.9, zoom: 1.08 }, dur: 0.85 },
      { t: said(4, "every") - 0.05, view: { ...V_NAR, zoom: 1.2 }, dur: 0.5 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(4);
      return [
        sweden({ ...inView(swedenAt(T), view), eyes: "angry", look: 0.75, blade: HOLD(34) }),
        russia({ ...inView(russiaAt(T), view), speaker: "RUS", eyes: t > said(4, "every") ? "angry" : "smug", look: -0.75, blade: HOLD(40) }),
      ];
    },
  },
  // 5 SWE: Can they see in the snow?  (and there it comes, from behind him)
  {
    cam: [
      { t: 0, view: { lon: 24.9, lat: 58.15, zoom: 1.5 } },
      { t: said(5, "see") - 0.1, view: { lon: 25.6, lat: 58.1, zoom: 1.36 }, dur: 0.4 },
      { t: said(5, "snow") - 0.14, view: { ...V_NAR, zoom: 1.22 }, dur: 0.5 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(5);
      const cold = t > said(5, "snow") + 0.3;
      return [
        sweden({ ...inView(swedenAt(T), view), speaker: "SWE", eyes: "smug", look: 0.75, blade: HOLD(36) }),
        russia({ ...inView(russiaAt(T), view), eyes: cold ? "shock" : "flat", look: cold ? Math.sin(t * 11) * 0.8 : -0.75, lean: cold ? 6 : 0, blade: HOLD(cold ? 54 : 40) }),
      ];
    },
  },
  // 6 RUS: Poland! Keep him busy!  (he runs home; Sweden is already on his way to Poland)
  {
    cam: [
      { t: 0, view: { lon: 29.6, lat: 57.4, zoom: 0.84 } },
      { t: 0.3, view: { lon: 27.2, lat: 55.3, zoom: 0.6 }, dur: 0.75 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(6);
      const q = polandAt(T);
      return [
        poland({ ...inView({ ...q, R: lerp(196, q.R, clamp01((t - 1.3) / 0.5)) }, view), eyes: t > said(6, "Poland") + 0.15 ? "shock" : "flat", look: 0.75 }),
        sweden({ ...inView(swedenAt(T), view), eyes: "smug", look: 0.2, blade: HOLD(30) }),
        russia({ ...inView(russiaAt(T), view), speaker: "RUS", eyes: "shock", look: -0.8, face: -1 }),
      ];
    },
  },
  // 7 POL: Busy? He is on my throne!
  {
    cam: [
      { t: 0, view: { lon: 18.7, lat: 52.8, zoom: 1.36 } },
      { t: said(7, "He") - 0.12, view: { lon: 20.2, lat: 53.4, zoom: 1.5 }, dur: 0.42 },
      { t: said(7, "my") - 0.02, view: { lon: 20.5, lat: 54.1, zoom: 2.05 }, dur: 0.42 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(7);
      const sees = t > said(7, "He");
      return [
        poland({ ...inView(polandAt(T), view), speaker: "POL", eyes: sees ? "shock" : "flat", look: sees ? 0.8 : 0.3, lean: sees ? 5 : 0 }),
        sweden({ ...inView(swedenAt(T), view), face: -1, eyes: "smug", look: -0.75, blade: HOLD(30) }),
        russia({ ...inView(russiaAt(T), view), eyes: "smug" }),
      ];
    },
  },
  // 8 SWE: Nice chair. I will keep it.
  {
    cam: [
      { t: 0, view: { lon: 21.3, lat: 53.4, zoom: 1.6 } },
      { t: said(8, "I") - 0.1, view: { ...V_POL, lon: 21.2, zoom: 1.42 }, dur: 0.45 },
      { t: said(8, "it") + 0.05, view: { ...V_POL, zoom: 1.44 }, dur: 0.4 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(8);
      const mad = t > said(8, "will");
      return [
        poland({ ...inView(polandAt(T), view), eyes: mad ? "angry" : "shock", look: 0.75, blade: draw(pop(t, said(8, "will"), 0.3)) }),
        sweden({ ...inView(swedenAt(T), view), speaker: "SWE", face: -1, eyes: "smug", look: t < said(8, "chair") + 0.4 ? -0.4 : -0.75, blade: HOLD(36) }),
      ];
    },
  },
  // 9 RUS: Thank you, Poland. I built a navy.  (Poland is all blue; up in the north the ships slide into the sea)
  {
    cam: [
      { t: 0, view: { lon: 24.6, lat: 55.6, zoom: 0.64 } },
      { t: said(9, "Poland") + 0.06, view: { lon: 29.0, lat: 59.2, zoom: 1.14 }, dur: 0.66 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(9);
      const q = polandAt(T);
      return [
        poland({ ...inView(q, view), eyes: "flat", look: 0.6 }),
        sweden({ ...inView(swedenAt(T), view), eyes: t > said(9, "Thank") ? "flat" : "smug", look: 0.6, blade: HOLD(30) }),
        russia({ ...inView(russiaAt(T), view), solid: true, speaker: "RUS", eyes: "smug", look: -0.75, blade: HOLD(34) }),
      ];
    },
  },
  // 10 SWE: On my beach? I am coming!
  {
    cam: [
      { t: 0, view: { lon: 23.1, lat: 53.4, zoom: 1.36 } },
      { t: said(10, "beach") - 0.05, view: { lon: 23.3, lat: 53.2, zoom: 1.6 }, dur: 0.35 },
      { t: said(10, "I") - 0.05, view: { lon: 26.3, lat: 53.7, zoom: 1.06 }, dur: 0.45 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(10);
      const mad = t > said(10, "beach") + 0.35;
      return [russia({ ...inView(russiaAt(T), view), eyes: "smug", blade: HOLD(34) }), sweden({ ...inView(swedenAt(T), view), speaker: "SWE", eyes: mad ? "angry" : "shock", look: 0.7, blade: HOLD(mad ? 30 : 46) })];
    },
  },
  // 11 RUS: Please come. I burned all the food.
  {
    cam: [
      { t: 0, view: { lon: 36.5, lat: 53.9, zoom: 1.06 } },
      { t: 0.3, view: { lon: 38.3, lat: 53.8, zoom: 1.24 }, dur: 0.5 },
      { t: said(11, "burned") - 0.3, view: { lon: 37.6, lat: 53.3, zoom: 0.94 }, dur: 0.55 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(11);
      return [
        sweden({ ...inView(swedenAt(T), view), eyes: t > said(11, "burned") + 0.15 ? "shock" : "angry", look: 0.7, blade: HOLD(36) }),
        russia({ ...inView(russiaAt(T), view), speaker: "RUS", eyes: "smug", look: -0.75, blade: HOLD(t > said(11, "burned") - 0.05 ? 62 : 36) }),
      ];
    },
  },
  // 12 SWE: All of it? He is still growing!  (hungry, on his stolen throne, he pops bigger three times)
  {
    cam: [
      { t: 0, view: { lon: 33.6, lat: 54.4, zoom: 1.3 } },
      { t: said(12, "He") - 0.12, view: { lon: 31.7, lat: 56.55, zoom: 1.9 }, dur: 0.42 },
      { t: GROW - L(12) + 0.66, view: { ...V_RUS, zoom: 1.16 }, dur: 0.44 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(12);
      const g = t > said(12, "He");
      return [
        sweden({ ...inView(swedenAt(T), view), speaker: "SWE", eyes: g ? "angry" : "shock", look: 0.7, blade: HOLD(38) }),
        russia({ ...inView(russiaAt(T), view), eyes: g ? "angry" : "smug", look: -0.75, blade: HOLD(38) }),
      ];
    },
  },
  // 13 RUS: Is your king still bored?  (from above: Sweden lands at home, the whole Baltic coast turns Russian)
  {
    cam: [
      { t: 0, view: { lon: 27.0, lat: 57.5, zoom: 0.62 } },
      { t: said(13, "king") - 0.1, view: { lon: 22.0, lat: 59.0, zoom: 1.02 }, dur: 0.6 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(13);
      const r = russia({ ...inView(russiaAt(T), view), speaker: "RUS", eyes: "smug", look: -0.75, blade: HOLD(36) });
      if (T < FLY_IN) return [r];
      return [sweden({ ...inView(swedenAt(T), view), solid: true, eyes: T > L(13) + 1.1 ? "flat" : "shock", look: 0.7 }), r];
    },
  },
  // 14 SWE: No. Say his age again.
  {
    cam: [
      { t: 0, view: { lon: 20.6, lat: 59.1, zoom: 1.16 } },
      { t: said(14, "Say") - 0.1, view: { lon: 20.2, lat: 59.4, zoom: 1.34 }, dur: 0.4 },
      { t: said(14, "again") - 0.05, view: { ...V_END, zoom: 0.84 }, dur: 0.55 },
    ],
    actors: ({ t, view }) => {
      const T = t + L(14);
      const mad = t > said(14, "Say") - 0.05;
      return [
        sweden({ ...inView(swedenAt(T), view), speaker: "SWE", eyes: mad ? "angry" : "flat", look: 0.75, blade: draw(pop(t, said(14, "Say") - 0.05, 0.28), 38) }),
        russia({ ...inView(russiaAt(T), view), eyes: t > said(14, "age") ? "angry" : "smug", look: -0.75, blade: HOLD(40) }),
      ];
    },
  },
  // 15 WHO WINS? is the closing duel below
  {},
];

const SWE: Attacker = { name: "SWEDEN", flag: "sweden", hat: "tricorne", color: SWE_C };
const RUS: Attacker = { name: "RUSSIA", flag: "russia", hat: "tsar", color: RUS_C };
const DUELS: Record<string, DuelLook> = {
  DENMARK: { id: "dk", view: V_DEN, side: 1, flag: "denmark", ids: ["208"], attacker: SWE },
  NARVA: { id: "na", view: V_NAR, side: -1, flag: "russia", hat: "tsar", ids: ["233"], attacker: SWE, fall: "down", survives: true },
  POLAND: { id: "pl", view: V_POL, side: 1, flag: "poland", hat: "kingcrown", ids: ["616", "440", "112"], attacker: SWE, fall: "down", survives: true },
  RUSSIA: { id: "ru", view: V_RUS, side: 1, flag: "sweden", hat: "tricorne", ids: ["112", "440"], attacker: RUS, survives: true },
};

export const SwedenVideo = makeDuelStory({
  timing,
  beat: music.beat,
  shots: SHOTS,
  duels: DUELS,
  endDuel: { view: V_END, side: 1, attacker: { flag: "russia", hat: "tsar" }, defender: { flag: "sweden", hat: "tricorne" } },
  region: "north",
  paint: { under: swedenUnder, over: swedenOver },
  floods: [
    { at: L(4) + 0.72, ids: ["233"], color: RUS_C, dir: 1 },
    { at: L(13) + 0.5, ids: ["233", "428"], color: RUS_C, dir: 1 },
    { at: L(13) + 0.62, ids: ["616"], color: POL_C, dir: -1 },
    { at: L(13) + 0.62, ids: ["208"], color: DEN_C, dir: -1 },
    { at: EC[1], ids: ["233", "428"], color: SWE_C, dir: -1 },
    { at: EC[3], ids: ["112", "440"], color: POL_C, dir: -1 },
  ],
  crowd: [
    { flag: "norway", at: [8.8, 61.2], r: 84 },
    { flag: "denmark", at: [9.3, 56.1], r: 62 },
    { flag: "prussia", at: [12.9, 52.5], r: 64 },
    { flag: "poland", at: P0.ll, hat: "kingcrown", r: P0.R },
    { flag: "austria", at: [15.4, 47.9], r: 74 },
    { flag: "netherlands", at: [5.6, 52.3], r: 44 },
    { flag: "hungary", at: [19.2, 47.1], r: 66 },
  ],
  tags: { RUS: { name: "RUSSIA", flag: "russia" }, SWE: { name: "SWEDEN", flag: "sweden" }, DEN: { name: "DENMARK", flag: "denmark" }, POL: { name: "POLAND", flag: "poland" } },
  base: BASE,
  voice: "vo-countryball/sweden.mp3",
  music: "music-sweden.wav",
  mix: "mix-sweden.wav",
});
export type { View };
