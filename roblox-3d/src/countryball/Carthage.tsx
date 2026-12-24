import React from "react";
import { Ball, ClashSparks, ConquerFill, TransformBurst } from "./Countryball";
import { makeClashState, makeDuelStory } from "./DuelStory";
import type { Attacker, DuelLook, Proj, Shot, StoryTiming } from "./DuelStory";
import timingJson from "./carthage-timing.json";
import music from "./carthage-music.json";

/* Carthage vs Rome (218-202 BC), built to the HOOK RULES (Dec 24 2026):
 * frame 0 = Rome close up and already armed, Carthage big at the frame edge, camera pushing in, caption from 0.00 s;
 * Carthage's flip by ~3.5 s with the helmet drop and the war elephant; duels from 7 s; "But" re-hook; the deadpan
 * "My elephants just did." right before the Cannae drop at ~52%; Rome takes Hispania back; loop line
 * "How many men did you bring?" is answered by line 1; the final clash is framed like frame 0. */

const timing = timingJson as StoryTiming;
export const CARTHAGE_FPS = 30;
export const CARTHAGE_SECONDS = timing.lines[timing.lines.length - 1].end;

type LL = [number, number];
const IT: LL = [12.6, 42.6];
const TN: LL = [9.6, 34.6];

const ROME_C = "#c8413a";
const CAR_C = "#7d4bc0";
const COL = { spain: "#e8b64e", france: "#5a86e0" };
const BASE: Record<string, string> = { "380": ROME_C, "788": CAR_C, "724": COL.spain, "250": COL.france };

const at = (proj: Proj, ll: LL) => proj(ll) as [number, number];
const lineStart = (i: number) => timing.lines[i].start;
const wordIn = (shot: number, w: number) => timing.words[w].start - lineStart(shot);
const findWord = (text: string, from = 0) => timing.words.findIndex((w, i) => i >= from && w.text.replace(/[^A-Za-z]/g, "") === text);

/** A country gearing up: the hat falls on (0.28 s), then light lines burst and the ball pops. */
const DROP = 0.28;
function change(t: number, start: number) {
  const u = Math.min(1, Math.max(0, (t - start) / DROP));
  const c1 = 1.70158,
    c3 = c1 + 1;
  const drop = u <= 0 ? 0 : 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
  const bt = t - start - DROP;
  const pop = bt >= 0 && bt < 0.3 ? Math.sin((Math.PI * bt) / 0.3) * 0.07 : 0;
  return { on: t >= start, drop, bt, scale: 1 + pop };
}

const { CLASHES, state: clashState } = makeClashState(timing);
const W_CLOSER = findWord("closer");

/** A war elephant with a purple saddle cloth; `s` scales it, `walk` swings the legs, `dir` 1 faces right. */
const Elephant: React.FC<{ x: number; y: number; s: number; walk: number; dir?: 1 | -1 }> = ({ x, y, s, walk, dir = -1 }) => {
  const sw = Math.sin(walk) * 10;
  const leg = (lx: number, ph: number) => (
    <rect x={lx - 16} y={40 + Math.max(0, Math.sin(walk + ph)) * -6} width={32} height={78} rx={10} fill="#7f8389" stroke="#33363b" strokeWidth={5} />
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      {leg(-70, 0)}
      {leg(-25, Math.PI)}
      {leg(40, Math.PI)}
      {leg(85, 0)}
      <ellipse cx={0} cy={0} rx={130} ry={88} fill="#8d9197" stroke="#33363b" strokeWidth={6} />
      <path d="M -70 -70 Q 0 -110 70 -70 L 80 10 Q 0 30 -80 10 Z" fill="#5b2a86" stroke="#2e1146" strokeWidth={5} />
      <path d="M -78 4 Q 0 24 78 4" fill="none" stroke="#e2b53c" strokeWidth={8} />
      <circle cx={-125} cy={-40} r={62} fill="#8d9197" stroke="#33363b" strokeWidth={6} />
      <path d="M -112 -78 Q -70 -96 -66 -40 Q -72 10 -110 2 Z" fill="#7a7e84" stroke="#33363b" strokeWidth={5} />
      <path d={`M -170 -20 Q -205 30 ${-190 + sw} 95 Q ${-178 + sw} 104 ${-170 + sw} 92 Q -182 35 -150 0 Z`} fill="#8d9197" stroke="#33363b" strokeWidth={5} />
      <path d="M -160 2 Q -190 18 -196 -4" fill="none" stroke="#f4efe3" strokeWidth={9} strokeLinecap="round" />
      <circle cx={-140} cy={-52} r={7} fill="#1b1b1f" />
      <path d="M 125 -10 Q 150 10 140 40" fill="none" stroke="#33363b" strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

/** White-capped Alps across the frame. */
const Alps: React.FC<{ proj: Proj }> = ({ proj }) => (
  <g>
    {Array.from({ length: 9 }, (_, i) => {
      const lon = 6.2 + i * 0.95;
      const lat = 46.0 + (i % 2) * 0.55 + (i === 4 ? 0.35 : 0);
      const [x, y] = proj([lon, lat]) as [number, number];
      const h = 150 + (i % 3) * 45;
      return (
        <g key={i}>
          <path d={`M ${x - h * 0.75} ${y + h * 0.3} L ${x} ${y - h * 0.7} L ${x + h * 0.75} ${y + h * 0.3} Z`} fill="#8b9198" stroke="#3d4249" strokeWidth={5} strokeLinejoin="round" />
          <path d={`M ${x - h * 0.27} ${y - h * 0.34} L ${x} ${y - h * 0.7} L ${x + h * 0.27} ${y - h * 0.34} L ${x + h * 0.1} ${y - h * 0.26} L ${x - h * 0.06} ${y - h * 0.36} Z`} fill="#f7f9fb" />
        </g>
      );
    })}
  </g>
);

/* Frame-0 layout, reused by the final clash so the loop lands where it started. */
const OPEN = { rome: { x: 395, y: 1010, r: 225 }, car: { x: 960, y: 1330, r: 180 } };

const SHOTS: Shot[] = [
  // 0 ROM: Eighty thousand men, Carthage. Kneel.  (Rome close and armed; Carthage big at the right edge; push-in 22%)
  {
    from: { lon: 11.4, lat: 39.4, zoom: 0.95 },
    to: { lon: 11.4, lat: 39.4, zoom: 1.16 },
    draw: ({ t }) => (
      <>
        <Ball id="car0" x={OPEN.car.x} y={OPEN.car.y} r={OPEN.car.r} flag="carthage" eyes={t > 0.7 ? "angry" : "flat"} look={-0.8} />
        <Ball id="rom0" speaker="ROM" x={OPEN.rome.x} y={OPEN.rome.y} r={OPEN.rome.r} flag="rome" hat="galea" eyes="smug" look={0.7} sword={-30 + Math.sin(t * 5) * 4} />
      </>
    ),
  },
  // 1 CAR: Then stand closer together.  (helmet drops on "closer", the elephant marches in)
  {
    from: { lon: 9.7, lat: 35.6, zoom: 1.15 },
    to: { lon: 9.7, lat: 35.6, zoom: 1.3 },
    draw: ({ t, proj }) => {
      const [x, y] = at(proj, TN);
      const c = change(t, wordIn(1, W_CLOSER) - 0.05);
      const k = Math.min(1, Math.max(0, (t - wordIn(1, W_CLOSER)) / 0.9));
      return (
        <>
          <Elephant x={1360 - 490 * (1 - Math.pow(1 - k, 3))} y={y - 40} s={1.15} walk={t * 9} dir={1} />
          <TransformBurst x={x - 110} y={y + 40} r={225} t={c.bt} />
          <Ball id="car1" speaker="CAR" x={x - 110} y={y + 40} r={225} flag="carthage" eyes={c.on ? "smug" : "flat"} hat={c.on ? "punic" : "none"} hatDrop={c.drop} scale={c.scale} look={0.4} sword={c.bt >= 0 ? -28 : undefined} />
        </>
      );
    },
  },
  // (duels: CARTHAGE VS SPAIN, VS FRANCE)
  // 2 ROM: But nobody crosses the Alps.
  {
    from: { lon: 9.4, lat: 45.0, zoom: 1.0 },
    to: { lon: 9.4, lat: 45.2, zoom: 1.1 },
    draw: ({ proj }) => (
      <>
        <Alps proj={proj} />
        <Ball id="car2" x={at(proj, [4.8, 45.6])[0]} y={at(proj, [4.8, 45.6])[1]} r={110} flag="carthage" hat="punic" eyes="flat" look={0.8} sword={-25} />
        <Ball id="rom2" speaker="ROM" x={at(proj, [11.8, 44.1])[0]} y={at(proj, [11.8, 44.1])[1]} r={215} flag="rome" hat="galea" eyes="smug" look={-0.6} sword={-30} />
      </>
    ),
  },
  // 3 CAR: My elephants just did.  (the elephant comes over the peaks behind Carthage)
  {
    from: { lon: 9.6, lat: 45.4, zoom: 1.1 },
    to: { lon: 9.9, lat: 45.3, zoom: 1.18 },
    draw: ({ t, proj }) => {
      const k = Math.min(1, t / 1.6);
      const [ex, ey] = at(proj, [8.0 + k * 1.8, 47.0 - k * 0.9]);
      return (
        <>
          <Alps proj={proj} />
          <Elephant x={ex} y={ey - 60 + Math.sin(t * 9) * 4} s={0.9} walk={t * 9} dir={-1} />
          <Ball id="rom3" x={at(proj, [12.4, 43.9])[0]} y={at(proj, [12.4, 43.9])[1]} r={120} flag="rome" hat="galea" eyes="shock" look={-0.8} sword={-25} />
          <Ball id="car3" speaker="CAR" x={at(proj, [7.0, 44.7])[0]} y={at(proj, [7.0, 44.7])[1]} r={205} flag="carthage" hat="punic" eyes="smug" look={0.7} sword={-28} />
        </>
      );
    },
  },
  // (duel: CARTHAGE VS ROME at Cannae — Rome is knocked flat, but Italy does not fall)
  // 4 ROM: Rome does not count losses.  (Rome climbs back up, then turns its sword toward Hispania)
  {
    from: { lon: 12.8, lat: 42.4, zoom: 1.05 },
    to: { lon: 11.4, lat: 41.4, zoom: 0.9 },
    draw: ({ t, proj }) => {
      const up = Math.min(1, t / 0.5);
      const [x, y] = at(proj, IT);
      return (
        <>
          <Ball id="car4" x={at(proj, [16.0, 40.6])[0]} y={at(proj, [16.0, 40.6])[1]} r={105} flag="carthage" hat="punic" eyes="smug" look={-0.8} sword={-25} />
          <Ball id="rom4" speaker="ROM" x={x - 40} y={y + 60 + (1 - up) * 160} r={215} flag="rome" hat="galea" eyes={t > 2.4 ? "angry" : "flat"} look={t > 2.4 ? -1 : 0.3} sword={-30} />
        </>
      );
    },
  },
  // (duel: ROME VS HISPANIA — Spain floods back to Rome)
  // 5 CAR: How many men did you bring?  (Rome lands in Africa)
  {
    from: { lon: 10.6, lat: 36.4, zoom: 1.1 },
    to: { lon: 10.6, lat: 36.4, zoom: 1.2 },
    draw: ({ t, proj }) => {
      const [x, y] = at(proj, TN);
      const k = Math.min(1, t / 0.6);
      return (
        <>
          <Ball id="rom5" x={at(proj, [13.6, 38.6])[0] + (1 - k) * 260} y={at(proj, [13.6, 38.6])[1]} r={150} flag="rome" hat="galea" eyes="smug" look={-0.8} sword={-28} />
          <Ball id="car5" speaker="CAR" x={x - 60} y={y + 30} r={215} flag="carthage" hat="punic" eyes="shock" look={0.7} sword={-28} />
        </>
      );
    },
  },
  // 6 WHO WINS? Rome vs Carthage at Zama, framed like frame 0; the first clash frees France.
  {
    from: { lon: 11.4, lat: 39.4, zoom: 1.1 },
    to: { lon: 11.4, lat: 39.4, zoom: 1.16 },
    draw: ({ t, proj }) => {
      const { pull, since, n } = clashState(t);
      const ang = 38 - 58 * pull;
      const lunge = (1 - pull) * 14;
      return (
        <>
          <ConquerFill proj={proj} ids={["250"]} color={COL.france} k={(t - CLASHES[0]) / 0.2} />
          <Ball id="rom10" x={250 + lunge} y={1180} r={195} flag="rome" eyes="angry" hat="galea" look={1} sword={ang} />
          <Ball id="car10" x={830 - lunge} y={1180} r={195} flag="carthage" eyes="angry" hat="punic" look={-1} sword={ang} swordSide={-1} />
          {n >= 0 ? <ClashSparks x={540} y={1084} t={since} seed={n + 1} /> : null}
        </>
      );
    },
  },
];

const CAR: Attacker = { name: "CARTHAGE", flag: "carthage", hat: "punic", color: CAR_C };
const ROM: Attacker = { name: "ROME", flag: "rome", hat: "galea", color: ROME_C };
/** Every takeover is a sword duel. Times come from carthage-timing.json (scripts/build_cb_audio.py). */
const DUELS: Record<string, DuelLook> = {
  SPAIN: { id: "es", view: { lon: -3.6, lat: 39.4, zoom: 1.05 }, side: 1, flag: "spain", ids: ["724"], attacker: CAR },
  FRANCE: { id: "fr", view: { lon: 2.4, lat: 45.6, zoom: 0.95 }, side: -1, flag: "france", ids: ["250"], attacker: CAR },
  ROME: { id: "it", view: { lon: 13.2, lat: 42.0, zoom: 1.0 }, side: -1, flag: "rome", hat: "galea", ids: [], attacker: CAR },
  HISPANIA: { id: "hi", view: { lon: -3.6, lat: 39.4, zoom: 1.05 }, side: 1, flag: "carthage", hat: "punic", ids: ["724"], attacker: ROM },
};

export const CarthageVideo = makeDuelStory({
  timing,
  beat: music.beat,
  shots: SHOTS,
  duels: DUELS,
  base: BASE,
  voice: "vo-countryball/carthage.mp3",
  music: "music-carthage.wav",
});
