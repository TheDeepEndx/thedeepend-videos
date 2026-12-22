import { Ball, ClashSparks, ConquerFill, TransformBurst } from "./Countryball";
import { makeClashState, makeDuelStory } from "./DuelStory";
import type { Attacker, DuelLook, Proj, Shot, StoryTiming } from "./DuelStory";
import timingJson from "./napoleon-timing.json";
import music from "./napoleon-music.json";

/* Napoleon's France vs Britain. Britain says France's empire is gone; Napoleon takes Spain, Italy,
 * Austria and Prussia in sword duels; Russia invites him in; he declines; Britain: "Waterloo is right there."
 * WHO WINS? */

const timing = timingJson as StoryTiming;
export const NAPOLEON_FPS = 30;
export const NAPOLEON_SECONDS = timing.lines[timing.lines.length - 1].end;

type LL = [number, number];
const FR: LL = [2.4, 46.7];
const UK: LL = [-1.6, 52.7];
const AT: LL = [14.7, 47.6];
const RU: LL = [33.5, 55.4];
const DE: LL = [10.2, 51.2];
const BE: LL = [4.4, 50.8]; // Waterloo

const FR_C = "#4f7fdc";
const COL = {
  uk: "#d0463f",
  spain: "#e8b64e",
  italy: "#45a85f",
  austria: "#f0eadc",
  prussia: "#d3d6dd",
  russia: "#5fa77a",
};
const BASE: Record<string, string> = {
  "250": FR_C,
  "826": COL.uk,
  "724": COL.spain,
  "380": COL.italy,
  "040": COL.austria,
  "276": COL.prussia,
  "643": COL.russia,
};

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

const W_NAPOLEON = findWord("Napoleon");
const W_WATERLOO_Q = findWord("Waterloo", findWord("What"));

const SHOTS: Shot[] = [
  // 0 UK: France, your empire is gone.
  {
    from: { lon: -0.6, lat: 50.2, zoom: 1.15 },
    to: { lon: -0.4, lat: 50.0, zoom: 1.24 },
    draw: ({ proj }) => (
      <>
        <Ball id="fr0" x={at(proj, FR)[0]} y={at(proj, FR)[1]} r={110} flag="france" eyes="flat" look={-0.6} />
        <Ball id="uk0" speaker="UK" x={at(proj, UK)[0]} y={at(proj, UK)[1]} r={215} flag="uk" eyes="smug" look={0.6} />
      </>
    ),
  },
  // 1 FRA: Gone? I used to be Napoleon. (bicorne drops on, sword out)
  {
    from: { lon: 2.4, lat: 46.4, zoom: 1.45 },
    to: { lon: 2.4, lat: 46.5, zoom: 1.58 },
    draw: ({ t, proj }) => {
      const [x, y] = at(proj, FR);
      const c = change(t, wordIn(1, W_NAPOLEON) - 0.05);
      return (
        <>
          <TransformBurst x={x} y={y} r={235} t={c.bt} />
          <Ball id="fr1" speaker="FRA" x={x} y={y} r={235} flag="france" eyes={c.on ? "smug" : "angry"} hat={c.on ? "bicorne" : "none"} hatDrop={c.drop} scale={c.scale} look={-0.4} sword={c.bt >= 0 ? -28 : undefined} />
        </>
      );
    },
  },
  // 2 UK: [laughs] Then go and take it back.
  {
    from: { lon: -1.6, lat: 52.4, zoom: 1.6 },
    to: { lon: -1.6, lat: 52.4, zoom: 1.72 },
    draw: ({ t, proj }) => (
      <Ball id="uk2" speaker="UK" x={at(proj, UK)[0]} y={at(proj, UK)[1]} r={235} flag="uk" eyes={t < 0.9 ? "happy" : "smug"} look={0.5} bob={t < 0.9 ? t * 14 : 0} />
    ),
  },
  // (duels: FRANCE VS SPAIN, VS ITALY)
  // 3 AUT: Stop. Austria and Prussia will stop you.
  {
    from: { lon: 12.4, lat: 49.2, zoom: 1.2 },
    to: { lon: 12.6, lat: 49.3, zoom: 1.3 },
    draw: ({ proj }) => (
      <>
        <Ball id="de3" x={at(proj, DE)[0]} y={at(proj, DE)[1]} r={115} flag="prussia" eyes="angry" look={0.3} sword={-28} />
        <Ball id="fr3" x={at(proj, FR)[0]} y={at(proj, FR)[1]} r={105} flag="france" hat="bicorne" eyes="smug" look={0.6} sword={-25} />
        <Ball id="at3" speaker="AUT" x={at(proj, AT)[0]} y={at(proj, AT)[1]} r={215} flag="austria" eyes="angry" look={-0.6} sword={-30} />
      </>
    ),
  },
  // (duels: FRANCE VS AUSTRIA, VS PRUSSIA)
  // 4 RUS: France. Come visit me. Bring a coat. (snow over Russia)
  {
    from: { lon: 31.0, lat: 54.0, zoom: 0.72 },
    to: { lon: 31.8, lat: 54.2, zoom: 0.8 },
    draw: ({ t, proj }) => (
      <>
        {Array.from({ length: 46 }, (_, i) => {
          const sx = ((i * 197) % 1080) + Math.sin(t * 1.3 + i) * 20;
          const sy = ((i * 331 + t * 180) % 1920);
          return <circle key={i} cx={sx} cy={sy} r={5 + (i % 4)} fill="#fff" opacity={0.75} />;
        })}
        <Ball id="fr4" x={at(proj, [10.0, 50.0])[0]} y={at(proj, [10.0, 50.0])[1]} r={95} flag="france" hat="bicorne" eyes="flat" look={0.8} />
        <Ball id="ru4" speaker="RUS" x={at(proj, RU)[0]} y={at(proj, RU)[1]} r={225} flag="russia" eyes="smug" hat="ushanka" look={-0.6} />
      </>
    ),
  },
  // 5 FRA: [smug] No thank you. I know how that ends.
  {
    from: { lon: 8.0, lat: 49.4, zoom: 1.0 },
    to: { lon: 8.0, lat: 49.4, zoom: 1.08 },
    draw: ({ t, proj }) => (
      <Ball id="fr5" speaker="FRA" x={at(proj, [9.0, 49.6])[0]} y={at(proj, [9.0, 49.6])[1]} r={235} flag="france" hat="bicorne" eyes="smug" look={0.2 - Math.min(1, t / 1.2) * 0.9} sword={-25} />
    ),
  },
  // 6 FRA: Now, Britain. You are next. (turns west, the camera follows to the Channel)
  {
    from: { lon: 2.0, lat: 50.0, zoom: 0.95 },
    to: { lon: 0.6, lat: 50.8, zoom: 1.05 },
    draw: ({ t, proj }) => (
      <>
        <Ball id="uk6" x={at(proj, UK)[0]} y={at(proj, UK)[1]} r={110} flag="uk" eyes="flat" look={0.6} />
        <Ball id="fr6" speaker="FRA" x={at(proj, [4.0, 48.6])[0]} y={at(proj, [4.0, 48.6])[1]} r={230} flag="france" hat="bicorne" eyes="angry" look={-0.8} sword={-28 + Math.sin(t * 5) * 6} />
      </>
    ),
  },
  // 7 UK: [calmly] Waterloo is right there. (a little marker on Waterloo, Belgium)
  {
    from: { lon: 2.0, lat: 51.6, zoom: 1.5 },
    to: { lon: 2.2, lat: 51.4, zoom: 1.6 },
    draw: ({ t, proj }) => {
      const [wx, wy] = at(proj, BE);
      const p = Math.min(1, Math.max(0, (t - 0.25) / 0.25));
      return (
        <>
          <g opacity={p} transform={`translate(${wx} ${wy}) scale(${0.6 + 0.4 * p})`}>
            <circle r={34} fill="none" stroke="#fff" strokeWidth={9} />
            <circle r={34} fill="none" stroke="#c0392b" strokeWidth={3} />
            <circle r={9} fill="#fff" />
          </g>
          <Ball id="uk7" speaker="UK" x={at(proj, [-0.4, 52.2])[0]} y={at(proj, [-0.4, 52.2])[1]} r={225} flag="uk" eyes="smug" look={0.8} />
        </>
      );
    },
  },
  // 8 FRA: [confused] What is a Waterloo?
  {
    from: { lon: 2.6, lat: 47.6, zoom: 1.55 },
    to: { lon: 2.6, lat: 47.6, zoom: 1.65 },
    draw: ({ t, proj }) => (
      <Ball id="fr8" speaker="FRA" x={at(proj, [2.6, 47.2])[0]} y={at(proj, [2.6, 47.2])[1]} r={235} flag="france" hat="bicorne" eyes={t > wordIn(8, W_WATERLOO_Q) ? "shock" : "flat"} look={-0.3} sword={-25} />
    ),
  },
  // 9 UK: [smug] You will find out. (both on the map, Britain draws)
  {
    from: { lon: 0.6, lat: 50.4, zoom: 1.0 },
    to: { lon: 0.6, lat: 50.4, zoom: 1.08 },
    draw: ({ t, proj }) => (
      <>
        <Ball id="fr9" x={at(proj, [3.4, 47.6])[0]} y={at(proj, [3.4, 47.6])[1]} r={130} flag="france" hat="bicorne" eyes="shock" look={-0.6} sword={-25} />
        <Ball id="uk9" speaker="UK" x={at(proj, UK)[0]} y={at(proj, UK)[1]} r={220} flag="uk" eyes="smug" look={0.6} sword={t > 0.3 ? -30 : undefined} />
      </>
    ),
  },
  // 10 WHO WINS? Britain vs Napoleon: a clash on every clang; the first clashes free Spain, Italy,
  // Austria and Prussia again (as after 1814-15).
  {
    from: { lon: 6.0, lat: 47.0, zoom: 0.86 },
    to: { lon: 6.0, lat: 47.0, zoom: 0.92 },
    draw: ({ t, proj }) => {
      const { pull, since, n } = clashState(t);
      const ang = 38 - 58 * pull;
      const lunge = (1 - pull) * 14;
      return (
        <>
          <ConquerFill proj={proj} ids={["724"]} color={COL.spain} k={(t - CLASHES[0]) / 0.2} />
          <ConquerFill proj={proj} ids={["380"]} color={COL.italy} k={(t - CLASHES[1]) / 0.2} />
          <ConquerFill proj={proj} ids={["040"]} color={COL.austria} k={(t - CLASHES[2]) / 0.2} />
          <ConquerFill proj={proj} ids={["276"]} color={COL.prussia} k={(t - CLASHES[3]) / 0.2} />
          <Ball id="uk10" x={230 + lunge} y={1180} r={190} flag="uk" eyes="angry" look={1} sword={ang} />
          <Ball id="fr10" x={850 - lunge} y={1180} r={190} flag="france" eyes="angry" hat="bicorne" look={-1} sword={ang} swordSide={-1} />
          {n >= 0 ? <ClashSparks x={540} y={1084} t={since} seed={n + 1} /> : null}
        </>
      );
    },
  },
];

const NAP: Attacker = { name: "FRANCE", flag: "france", hat: "bicorne", color: FR_C };
/** Every takeover is a sword duel. Times come from napoleon-timing.json (scripts/build_cb_audio.py). */
const DUELS: Record<string, DuelLook> = {
  SPAIN: { id: "es", view: { lon: -2.2, lat: 41.6, zoom: 1.9 }, side: 1, flag: "spain", ids: ["724"], attacker: NAP },
  ITALY: { id: "it", view: { lon: 10.4, lat: 44.2, zoom: 1.9 }, side: -1, flag: "italy", ids: ["380"], attacker: NAP },
  AUSTRIA: { id: "at", view: { lon: 13.6, lat: 47.6, zoom: 2.2 }, side: -1, flag: "austria", ids: ["040"], attacker: NAP },
  PRUSSIA: { id: "pr", view: { lon: 10.0, lat: 51.4, zoom: 1.8 }, side: -1, flag: "prussia", ids: ["276"], attacker: NAP },
};

export const NapoleonVideo = makeDuelStory({
  timing,
  beat: music.beat,
  shots: SHOTS,
  duels: DUELS,
  base: BASE,
  voice: "vo-countryball/napoleon.mp3",
  music: "music-napoleon.wav",
});
