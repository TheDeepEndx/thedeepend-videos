import { Ball, COLORS, ClashSparks, ConquerFill, TransformBurst } from "./Countryball";
import { makeClashState, makeDuelStory } from "./DuelStory";
import type { Attacker, DuelLook, Proj, Shot, StoryTiming } from "./DuelStory";
import timingJson from "./ww1-timing.json";

const timing = timingJson as StoryTiming;
import music from "./ww1-music.json";

export const WW1_FPS = 30;
export const WW1_SECONDS = timing.lines[timing.lines.length - 1].end;


const AH: [number, number] = [17.2, 47.4]; // Austria-Hungary (between Vienna and Budapest)
const RS: [number, number] = [20.8, 44.0]; // Serbia
const RU: [number, number] = [32.0, 54.0];
const DE: [number, number] = [10.2, 51.2];
const FR: [number, number] = [2.4, 46.8];
const BE: [number, number] = [4.6, 50.6];
const UK: [number, number] = [-1.9, 52.9];

/** 1914 map: Austria-Hungary as one gold empire over today's countries it ruled. */
const AH_IDS = ["040", "348", "203", "703", "705", "191", "070"];
const AH_COLOR = "#c9a227";
const BASE: Record<string, string> = {
  ...Object.fromEntries(AH_IDS.map((id) => [id, AH_COLOR])),
  "688": "#c9474d", // Serbia
  "056": "#f7e36b", // Belgium
};

const at = (proj: Proj, ll: [number, number]) => proj(ll) as [number, number];
const lineStart = (i: number) => timing.lines[i].start;
const wordIn = (shot: number, w: number) => timing.words[w].start - lineStart(shot);
const findWord = (text: string, from = 0) => timing.words.findIndex((w, i) => i >= from && w.text.replace(/[^A-Za-z]/g, "") === text);

/** A country gearing up: the helmet falls on (0.28 s), then light lines burst and the ball pops. */
const DROP = 0.28;
function change(t: number, start: number) {
  const u = Math.min(1, Math.max(0, (t - start) / DROP));
  const c1 = 1.70158, c3 = c1 + 1;
  const drop = u <= 0 ? 0 : 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
  const bt = t - start - DROP;
  const pop = bt >= 0 && bt < 0.3 ? Math.sin((Math.PI * bt) / 0.3) * 0.07 : 0;
  return { on: t >= start, drop, bt, scale: 1 + pop };
}

const { CLASHES, state: clashState } = makeClashState(timing);

const W_ALMOST = findWord("Almost");
const W_ENOUGH = findWord("enough");
const W_SCRAP = findWord("scrap");
const W_ME_DE = findWord("me", findWord("Austria"));
const W_TOO = findWord("too");
const W_BELGIUM_DE = findWord("Belgium", findWord("Fine"));
const W_YES = findWord("Yes");

const SHOTS: Shot[] = [
  // 0 AUT: Serbia. You have forty-eight hours.
  {
    from: { lon: 18.6, lat: 46.0, zoom: 1.15 },
    to: { lon: 18.6, lat: 46.0, zoom: 1.25 },
    draw: ({ t, proj }) => (
      <>
        <Ball id="rs0" x={at(proj, RS)[0]} y={at(proj, RS)[1]} r={95} flag="serbia" eyes={t > 0.9 ? "shock" : "flat"} look={-0.7} />
        <Ball id="ah0" speaker="AUT" x={at(proj, AH)[0]} y={at(proj, AH)[1]} r={225} flag="austriaHungary" eyes="smug" look={0.6} />
      </>
    ),
  },
  // 1 SRB: We accept... almost everything.
  {
    from: { lon: 20.6, lat: 44.3, zoom: 2.0 },
    to: { lon: 20.6, lat: 44.3, zoom: 2.15 },
    draw: ({ t, proj }) => (
      <Ball id="rs1" speaker="SRB" x={at(proj, RS)[0]} y={at(proj, RS)[1]} r={235} flag="serbia" eyes={t > 1.3 ? "smug" : "flat"} look={-0.3} />
    ),
  },
  // 2 AUT: Almost is not enough.
  {
    from: { lon: 18.9, lat: 45.7, zoom: 1.15 },
    to: { lon: 18.9, lat: 45.7, zoom: 1.22 },
    draw: ({ t, proj }) => {
      const s = wordIn(2, W_ALMOST) + 0.3;
      const [ax, ay] = at(proj, AH);
      const [sx, sy] = at(proj, RS);
      return (
        <>
          <Ball id="rs2" x={sx} y={sy} r={95} flag="serbia" eyes={t > wordIn(2, W_ENOUGH) ? "shock" : "flat"} look={-0.7} />
          <Ball id="ah2" speaker="AUT" x={ax} y={ay} r={205} flag="austriaHungary" eyes="angry" look={0.8} sword={t > s ? -30 : undefined} />
        </>
      );
    },
  },
  // 3 RUS: Touch Serbia, and you deal with me.
  {
    from: { lon: 27.0, lat: 49.5, zoom: 0.72 },
    to: { lon: 27.5, lat: 50.0, zoom: 0.78 },
    draw: ({ proj }) => (
      <>
        <Ball id="ah3" x={at(proj, [19.6, 47.2])[0]} y={at(proj, [19.6, 47.2])[1]} r={85} flag="austriaHungary" eyes="shock" look={0.8} />
        <Ball id="ru3" speaker="RUS" x={at(proj, RU)[0]} y={at(proj, RU)[1]} r={230} flag="russia" eyes="angry" look={-0.8} />
      </>
    ),
  },
  // 4 GER: Touch Austria, and you deal with me. (puts the Pickelhaube on)
  {
    from: { lon: 12.0, lat: 50.4, zoom: 1.05 },
    to: { lon: 11.6, lat: 50.6, zoom: 1.18 },
    draw: ({ t, proj }) => {
      const [gx, gy] = at(proj, DE);
      const c = change(t, wordIn(4, W_ME_DE) - 0.05);
      return (
        <>
          <Ball id="ah4" x={at(proj, AH)[0]} y={at(proj, AH)[1]} r={95} flag="austriaHungary" eyes="smug" look={-0.6} />
          <TransformBurst x={gx} y={gy} r={230} t={c.bt} />
          <Ball id="de4" speaker="GER" x={gx} y={gy} r={230} flag="germanEmpire" eyes={c.on ? "smug" : "flat"} hat={c.on ? "pickelhaube" : "none"} hatDrop={c.drop} scale={c.scale} look={0.4} sword={c.bt >= 0 ? -28 : undefined} />
        </>
      );
    },
  },
  // 5 FRA: [sighs] Then you deal with me too. (puts the Adrian helmet on)
  {
    from: { lon: 3.4, lat: 47.6, zoom: 1.2 },
    to: { lon: 3.4, lat: 47.6, zoom: 1.32 },
    draw: ({ t, proj }) => {
      const [fx, fy] = at(proj, FR);
      const c = change(t, wordIn(5, W_TOO) - 0.05);
      return (
        <>
          <Ball id="de5" x={at(proj, DE)[0]} y={at(proj, DE)[1]} r={95} flag="germanEmpire" eyes="shock" hat="pickelhaube" look={-0.7} />
          <TransformBurst x={fx} y={fy} r={230} t={c.bt} />
          <Ball id="fr5" speaker="FRA" x={fx} y={fy} r={230} flag="france" eyes={c.on ? "smug" : "flat"} hat={c.on ? "adrian" : "none"} hatDrop={c.drop} scale={c.scale} look={0.5} sword={c.bt >= 0 ? -28 : undefined} />
        </>
      );
    },
  },
  // 6 GER: Fine. I will go through Belgium. (ALL of Belgium turns German at once)
  {
    from: { lon: 6.6, lat: 50.6, zoom: 1.75 },
    to: { lon: 6.2, lat: 50.6, zoom: 1.9 },
    draw: ({ t, proj }) => {
      const c0 = wordIn(6, W_BELGIUM_DE);
      return (
        <>
          <Ball id="be6" x={at(proj, BE)[0]} y={at(proj, BE)[1]} r={80} flag="belgium" eyes={t > c0 ? "shock" : "happy"} look={0.8} />
          <Ball id="de6" speaker="GER" x={at(proj, [8.6, 50.9])[0]} y={at(proj, [8.6, 50.9])[1]} r={215} flag="germanEmpire" eyes="smug" hat="pickelhaube" look={-0.8} sword={-20 + Math.sin(t * 6) * 8} />
        </>
      );
    },
  },
  // 7 BEL: Excuse me?
  {
    from: { lon: 4.6, lat: 50.6, zoom: 2.6 },
    to: { lon: 4.6, lat: 50.6, zoom: 2.75 },
    draw: ({ proj }) => <Ball id="be7" speaker="BEL" x={at(proj, BE)[0]} y={at(proj, BE)[1]} r={230} flag="belgium" eyes="shock" look={0.4} />,
  },
  // 8 GBR: Nobody touches Belgium. We signed a treaty.
  {
    from: { lon: 0.6, lat: 52.2, zoom: 1.25 },
    to: { lon: 0.2, lat: 52.4, zoom: 1.38 },
    draw: ({ proj }) => (
      <>
        <Ball id="be8" x={at(proj, BE)[0]} y={at(proj, BE)[1]} r={80} flag="belgium" eyes="happy" look={-0.8} />
        <Ball id="uk8" speaker="GBR" x={at(proj, UK)[0]} y={at(proj, UK)[1]} r={225} flag="uk" eyes="flat" look={0.7} />
      </>
    ),
  },
  // 9 GER: [laughs] You would go to war over a scrap of paper?
  {
    from: { lon: 6.4, lat: 49.2, zoom: 1.0 },
    to: { lon: 6.4, lat: 49.2, zoom: 1.07 },
    draw: ({ t, proj }) => {
      const tk = wordIn(9, W_SCRAP);
      const [dx, dy] = at(proj, [10.6, 51.0]);
      const [fx, fy] = at(proj, FR);
      return (
        <>
          <Ball id="fr9" x={fx} y={fy} r={120} flag="france" eyes={t > tk ? "shock" : "flat"} hat="adrian" look={0.7} />
          <Ball id="de9" speaker="GER" x={dx} y={dy} r={200} flag="germanEmpire" eyes={t < 0.9 ? "happy" : "smug"} hat="pickelhaube" look={-0.6} bob={t < 0.9 ? t * 14 : 0} sword={t > tk ? -25 : undefined} />
        </>
      );
    },
  },
  // 10 GBR: Yes. (puts the Brodie helmet on)
  {
    from: { lon: -1.9, lat: 53.0, zoom: 1.9 },
    to: { lon: -1.9, lat: 53.0, zoom: 2.0 },
    draw: ({ t, proj }) => {
      const [ux, uy] = at(proj, UK);
      const c = change(t, Math.max(0.02, wordIn(10, W_YES) + 0.1));
      return (
        <>
          <TransformBurst x={ux} y={uy} r={235} t={c.bt} />
          <Ball id="uk10" speaker="GBR" x={ux} y={uy} r={235} flag="uk" eyes={c.on ? "smug" : "flat"} hat={c.on ? "brodie" : "none"} hatDrop={c.drop} scale={c.scale} sword={c.bt >= 0 ? -30 : undefined} />
        </>
      );
    },
  },
  // 11 WHO WINS? Germany against Britain: a clash on every clang of the end fight, then the swords stay crossed.
  {
    from: { lon: 4.0, lat: 51.2, zoom: 0.95 },
    to: { lon: 4.0, lat: 51.2, zoom: 1.02 },
    draw: ({ t, proj }) => {
      const { pull, since, n } = clashState(t);
      const ang = 38 - 58 * pull;
      const lunge = (1 - pull) * 14;
      return (
        <>
          <ConquerFill proj={proj} ids={["056"]} color="#f7e36b" k={(t - CLASHES[0]) / 0.2} />
          <ConquerFill proj={proj} ids={["442"]} color={COLORS["442"]} k={(t - CLASHES[1]) / 0.2} />
          <ConquerFill proj={proj} ids={["250"]} color={COLORS["250"]} k={(t - CLASHES[2]) / 0.2} />
          <Ball id="de11" x={230 + lunge} y={1180} r={190} flag="germanEmpire" eyes="angry" hat="pickelhaube" look={1} sword={ang} />
          <Ball id="uk11" x={850 - lunge} y={1180} r={190} flag="uk" eyes="angry" hat="brodie" look={-1} sword={ang} swordSide={-1} />
          {n >= 0 ? <ClashSparks x={540} y={1084} t={since} seed={n + 1} /> : null}
        </>
      );
    },
  },
];

const GER: Attacker = { name: "GERMANY", flag: "germanEmpire", hat: "pickelhaube", color: COLORS["276"] };
const AUH: Attacker = { name: "AUSTRIA-HUNGARY", flag: "austriaHungary", hat: "none", color: AH_COLOR };
/** Every takeover is a sword duel (owner: "a lot of sword fights"). Times come from ww1-timing.json. */
const DUELS: Record<string, DuelLook> = {
  SERBIA: { id: "rs", view: { lon: 20.2, lat: 45.3, zoom: 2.3 }, side: -1, flag: "serbia", ids: ["688"], attacker: AUH },
  LUXEMBOURG: { id: "lu", view: { lon: 6.4, lat: 49.7, zoom: 4.2 }, side: 1, flag: "luxembourg", ids: ["442"], attacker: GER },
  BELGIUM: { id: "be", view: { lon: 5.6, lat: 50.4, zoom: 3.0 }, side: 1, flag: "belgium", ids: ["056"], attacker: GER },
  FRANCE: { id: "fr", view: { lon: 4.6, lat: 48.2, zoom: 1.45 }, side: 1, flag: "france", hat: "adrian", ids: ["250"], attacker: GER },
};

export const WW1Video = makeDuelStory({
  timing,
  beat: music.beat,
  shots: SHOTS,
  duels: DUELS,
  base: BASE,
  voice: "vo-countryball/ww1.mp3",
  music: "music-ww1.wav",
});
