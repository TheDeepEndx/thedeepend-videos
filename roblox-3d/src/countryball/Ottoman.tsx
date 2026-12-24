import { Ball, ClashSparks, ConquerFill, TransformBurst } from "./Countryball";
import { makeClashState, makeDuelStory } from "./DuelStory";
import type { Attacker, DuelLook, Proj, Shot, StoryTiming } from "./DuelStory";
import timingJson from "./ottoman-timing.json";
import music from "./ottoman-music.json";

/* Ottoman Empire vs Austria (Siege of Vienna, 1683). Greece dares Turkey; the Ottomans take Greece,
 * Bulgaria, Serbia and Hungary in sword duels; Austria calls Poland's winged hussars; WHO WINS? */

const timing = timingJson as StoryTiming;
export const OTTOMAN_FPS = 30;
export const OTTOMAN_SECONDS = timing.lines[timing.lines.length - 1].end;

type LL = [number, number];
const TR: LL = [31.0, 39.4];
const GR: LL = [22.2, 39.6];
const HU: LL = [19.3, 47.1];
const AT: LL = [14.9, 47.6];
const PL: LL = [19.4, 52.0];
const OT_HU: LL = [20.2, 46.7]; // the Ottoman ball once it has reached Hungary

const OT_C = "#c8443f";
const COL = {
  greece: "#5aa9e6",
  bulgaria: "#62b874",
  serbia: "#8a7fd6",
  hungary: "#e3b448",
  austria: "#f1ede4",
  poland: "#ec8fa6",
};
const BASE: Record<string, string> = {
  "792": OT_C,
  "300": COL.greece,
  "100": COL.bulgaria,
  "688": COL.serbia,
  "348": COL.hungary,
  "040": COL.austria,
  "616": COL.poland,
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

const W_OTTOMAN = findWord("Ottoman");
const W_PROVE = findWord("prove");
const W_WINGS = findWord("wings");
const W_HUSSARS = findWord("hussars");

const SHOTS: Shot[] = [
  // 0 GRE: Turkey, your empire is long gone.
  {
    from: { lon: 26.4, lat: 39.6, zoom: 0.95 },
    to: { lon: 26.2, lat: 39.6, zoom: 1.02 },
    draw: ({ proj }) => (
      <>
        <Ball id="tr0" x={at(proj, TR)[0]} y={at(proj, TR)[1]} r={110} flag="ottoman" eyes="flat" look={-0.8} />
        <Ball id="gr0" speaker="GRE" x={at(proj, GR)[0]} y={at(proj, GR)[1]} r={225} flag="greece" eyes="smug" look={0.7} />
      </>
    ),
  },
  // 1 TUR: Long gone? I was the Ottoman Empire. (the janissary hat drops on, sword out)
  {
    from: { lon: 30.0, lat: 39.6, zoom: 0.95 },
    to: { lon: 29.6, lat: 39.6, zoom: 1.08 },
    draw: ({ t, proj }) => {
      const [x, y] = at(proj, TR);
      const c = change(t, wordIn(1, W_OTTOMAN) - 0.05);
      return (
        <>
          <TransformBurst x={x} y={y} r={235} t={c.bt} />
          <Ball id="tr1" speaker="TUR" x={x} y={y} r={235} flag="ottoman" eyes={c.on ? "smug" : "angry"} hat={c.on ? "janissary" : "none"} hatDrop={c.drop} scale={c.scale} look={-0.5} sword={c.bt >= 0 ? -28 : undefined} />
        </>
      );
    },
  },
  // 2 GRE: [laughs] Then prove it.
  {
    from: { lon: 22.4, lat: 39.8, zoom: 1.7 },
    to: { lon: 22.4, lat: 39.8, zoom: 1.82 },
    draw: ({ t, proj }) => (
      <Ball id="gr2" speaker="GRE" x={at(proj, GR)[0]} y={at(proj, GR)[1]} r={235} flag="greece" eyes={t < wordIn(2, W_PROVE) ? "happy" : "smug"} look={0.5} bob={t < wordIn(2, W_PROVE) ? t * 14 : 0} />
    ),
  },
  // (duels: OTTOMAN EMPIRE VS GREECE, VS BULGARIA, VS SERBIA)
  // 3 HUN: Stop. Nobody gets past Hungary.
  {
    from: { lon: 19.6, lat: 46.2, zoom: 1.35 },
    to: { lon: 19.6, lat: 46.4, zoom: 1.45 },
    draw: ({ proj }) => (
      <>
        <Ball id="ot3" x={at(proj, [21.0, 44.0])[0]} y={at(proj, [21.0, 44.0])[1]} r={100} flag="ottoman" hat="janissary" eyes="smug" look={-0.5} sword={-25} />
        <Ball id="hu3" speaker="HUN" x={at(proj, HU)[0]} y={at(proj, HU)[1]} r={230} flag="hungary" eyes="angry" look={0.5} sword={-30} />
      </>
    ),
  },
  // (duel: OTTOMAN EMPIRE VS HUNGARY)
  // 4 TUR: Vienna. I am back.
  {
    from: { lon: 17.8, lat: 47.3, zoom: 1.5 },
    to: { lon: 17.5, lat: 47.4, zoom: 1.62 },
    draw: ({ t, proj }) => (
      <>
        <Ball id="at4" x={at(proj, AT)[0]} y={at(proj, AT)[1]} r={100} flag="austria" eyes={t > 0.6 ? "shock" : "flat"} look={0.8} />
        <Ball id="ot4" speaker="TUR" x={at(proj, OT_HU)[0]} y={at(proj, OT_HU)[1]} r={230} flag="ottoman" hat="janissary" eyes="smug" look={-0.8} sword={-25 + Math.sin(t * 5) * 6} />
      </>
    ),
  },
  // 5 AUT: [smug] You already lost here once.
  {
    from: { lon: 15.6, lat: 47.6, zoom: 1.9 },
    to: { lon: 15.6, lat: 47.6, zoom: 2.02 },
    draw: ({ proj }) => (
      <>
        <Ball id="ot5" x={at(proj, [18.6, 47.0])[0]} y={at(proj, [18.6, 47.0])[1]} r={100} flag="ottoman" hat="janissary" eyes="angry" look={-0.8} />
        <Ball id="at5" speaker="AUT" x={at(proj, AT)[0]} y={at(proj, AT)[1]} r={235} flag="austria" eyes="smug" look={0.6} />
      </>
    ),
  },
  // 6 TUR: This time, I brought everyone. (pulls back over the whole red empire)
  {
    from: { lon: 19.6, lat: 45.2, zoom: 0.92 },
    to: { lon: 20.0, lat: 44.6, zoom: 0.8 },
    draw: ({ t, proj }) => (
      <>
        <Ball id="at6" x={at(proj, AT)[0]} y={at(proj, AT)[1]} r={80} flag="austria" eyes="shock" look={0.8} />
        <Ball id="ot6" speaker="TUR" x={at(proj, [21.6, 45.6])[0]} y={at(proj, [21.6, 45.6])[1]} r={230} flag="ottoman" hat="janissary" eyes="smug" look={-0.7} sword={-28 + Math.sin(t * 5) * 6} />
      </>
    ),
  },
  // 7 AUT: [calmly] Then I brought a friend. (the camera finds Poland to the north)
  {
    from: { lon: 16.2, lat: 48.4, zoom: 1.4 },
    to: { lon: 17.2, lat: 49.8, zoom: 1.12 },
    draw: ({ proj }) => (
      <>
        <Ball id="pl7" x={at(proj, PL)[0]} y={at(proj, PL)[1]} r={95} flag="poland" eyes="smug" look={-0.5} />
        <Ball id="at7" speaker="AUT" x={at(proj, AT)[0]} y={at(proj, AT)[1]} r={220} flag="austria" eyes="smug" look={0.6} />
      </>
    ),
  },
  // 8 POL: Did someone call for wings? (the winged hussar helmet drops on)
  {
    from: { lon: 19.4, lat: 51.4, zoom: 1.45 },
    to: { lon: 19.4, lat: 51.5, zoom: 1.58 },
    draw: ({ t, proj }) => {
      const [x, y] = at(proj, PL);
      const c = change(t, wordIn(8, W_WINGS) - 0.08);
      return (
        <>
          <TransformBurst x={x} y={y + 40} r={215} t={c.bt} />
          <Ball id="pl8" speaker="POL" x={x} y={y + 40} r={215} flag="poland" eyes="smug" hat={c.on ? "hussar" : "none"} hatDrop={c.drop} scale={c.scale} look={0.3} sword={c.bt >= 0 ? -30 : undefined} />
        </>
      );
    },
  },
  // 9 TUR: [nervous] Oh no. Not the hussars.
  {
    from: { lon: 20.0, lat: 47.6, zoom: 1.4 },
    to: { lon: 20.0, lat: 47.6, zoom: 1.5 },
    draw: ({ t, proj }) => (
      <>
        <Ball id="pl9" x={at(proj, [19.4, 50.3])[0]} y={at(proj, [19.4, 50.3])[1]} r={110} flag="poland" hat="hussar" eyes="smug" look={0.5} sword={-30} />
        <Ball id="ot9" speaker="TUR" x={at(proj, OT_HU)[0]} y={at(proj, OT_HU)[1]} r={230} flag="ottoman" hat="janissary" eyes={t > wordIn(9, W_HUSSARS) - 0.1 ? "shock" : "flat"} look={-0.3} />
      </>
    ),
  },
  // 10 WHO WINS? Poland's hussars against the Ottomans at Vienna: a clash on every clang of the end fight;
  // each of the first clashes frees one land again (Hungary, Serbia, Bulgaria, Greece, as after 1683).
  {
    from: { lon: 19.6, lat: 45.6, zoom: 0.92 },
    to: { lon: 19.6, lat: 45.6, zoom: 0.98 },
    draw: ({ t, proj }) => {
      const { pull, since, n } = clashState(t);
      const ang = 38 - 58 * pull;
      const lunge = (1 - pull) * 14;
      return (
        <>
          <ConquerFill proj={proj} ids={["348"]} color={COL.hungary} k={(t - CLASHES[0]) / 0.2} />
          <ConquerFill proj={proj} ids={["688"]} color={COL.serbia} k={(t - CLASHES[1]) / 0.2} />
          <ConquerFill proj={proj} ids={["100"]} color={COL.bulgaria} k={(t - CLASHES[2]) / 0.2} />
          <ConquerFill proj={proj} ids={["300"]} color={COL.greece} k={(t - CLASHES[3]) / 0.2} />
          <Ball id="pl10" x={230 + lunge} y={1180} r={190} flag="poland" eyes="angry" hat="hussar" look={1} sword={ang} />
          <Ball id="ot10" x={850 - lunge} y={1180} r={190} flag="ottoman" eyes="angry" hat="janissary" look={-1} sword={ang} swordSide={-1} />
          {n >= 0 ? <ClashSparks x={540} y={1084} t={since} seed={n + 1} /> : null}
        </>
      );
    },
  },
];

const OTT: Attacker = { name: "OTTOMAN EMPIRE", flag: "ottoman", hat: "janissary", color: OT_C };
/** Every takeover is a sword duel. Times come from ottoman-timing.json (scripts/build_cb_audio.py). */
const DUELS: Record<string, DuelLook> = {
  GREECE: { id: "gr", view: { lon: 24.5, lat: 40.6, zoom: 2.0 }, side: 1, flag: "greece", ids: ["300"], attacker: OTT },
  BULGARIA: { id: "bg", view: { lon: 25.7, lat: 41.9, zoom: 2.4 }, side: 1, flag: "bulgaria", ids: ["100"], attacker: OTT },
  SERBIA: { id: "rs", view: { lon: 21.9, lat: 43.6, zoom: 2.4 }, side: 1, flag: "serbia", ids: ["688"], attacker: OTT },
  HUNGARY: { id: "hu", view: { lon: 20.0, lat: 46.6, zoom: 2.2 }, side: 1, flag: "hungary", ids: ["348"], attacker: OTT },
};

export const OttomanVideo = makeDuelStory({
  timing,
  beat: music.beat,
  shots: SHOTS,
  duels: DUELS,
  base: BASE,
  voice: "vo-countryball/ottoman.mp3",
  music: "music-ottoman.wav",
  mix: "mix-ottoman.wav",
});
