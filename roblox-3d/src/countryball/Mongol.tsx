import { Ball, ClashSparks, ConquerFill, TransformBurst } from "./Countryball";
import { makeClashState, makeDuelStory } from "./DuelStory";
import type { Attacker, DuelLook, Proj, Shot, StoryTiming } from "./DuelStory";
import timingJson from "./mongol-timing.json";
import music from "./mongol-music.json";

/* Mongol Empire vs Japan. China mocks Mongolia; the Mongols take China, Russia, Persia and Poland in
 * sword duels; Japan offers "a wind"; the thousand ships sail into the storm (1274/1281). WHO WINS? */

const timing = timingJson as StoryTiming;
export const MONGOL_FPS = 30;
export const MONGOL_SECONDS = timing.lines[timing.lines.length - 1].end;

type LL = [number, number];
const MN: LL = [103.0, 46.8];
const CN: LL = [106.0, 33.5];
const IR: LL = [53.5, 32.8];
const JP: LL = [138.2, 36.4];
const KR: LL = [127.6, 36.6];

const MN_C = "#2fa9dc";
const COL = {
  china: "#e05a4c",
  russia: "#5fa77a",
  persia: "#d9b44a",
  poland: "#ec8fa6",
  japan: "#f4f2ee",
};
const BASE: Record<string, string> = {
  "496": MN_C,
  "156": COL.china,
  "643": COL.russia,
  "364": COL.persia,
  "616": COL.poland,
  "392": COL.japan,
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
const W_WORLD = findWord("world");
const STORM_START = lineStart(6);

/** Little wooden ships with white sails; `toss` rocks them in the storm. */
const Fleet: React.FC<{ proj: Proj; t: number; from: LL; to: LL; k: number; toss: number }> = ({ proj, t, from, to, k, toss }) => (
  <>
    {Array.from({ length: 12 }, (_, i) => {
      const row = i % 4;
      const col = Math.floor(i / 4);
      const lon = from[0] + (to[0] - from[0]) * k + col * 0.9 - row * 0.35;
      const lat = from[1] + (to[1] - from[1]) * k - row * 0.55 + col * 0.25;
      const [x, y] = proj([lon, lat]) as [number, number];
      const rock = Math.sin(t * (2 + toss * 6) + i) * (4 + toss * 26);
      return (
        <g key={i} transform={`translate(${x} ${y + Math.sin(t * 3 + i) * (2 + toss * 10)}) rotate(${rock})`}>
          <path d="M -30 0 L 30 0 L 20 14 L -20 14 Z" fill="#7a4e2a" stroke="#2b1a0c" strokeWidth={3} />
          <rect x={-2} y={-40} width={4} height={40} fill="#3a2414" />
          <path d="M 2 -38 Q 26 -22 2 -6 Z" fill="#f4efe3" stroke="#6b6355" strokeWidth={2} />
        </g>
      );
    })}
  </>
);

/** Dark sky, rain and wind streaks over everything once the storm comes. */
const Storm: React.FC<{ t: number; k: number }> = ({ t, k }) =>
  k <= 0 ? null : (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="#0d1424" opacity={0.42 * k} />
      {Array.from({ length: 70 }, (_, i) => {
        const x = ((i * 137 + t * 900) % 1300) - 110;
        const y = ((i * 263 + t * 1500) % 2100) - 90;
        return <line key={i} x1={x} y1={y} x2={x - 38} y2={y + 70} stroke="#cfe0ff" strokeWidth={3} opacity={0.55 * k} />;
      })}
      {Array.from({ length: 8 }, (_, i) => {
        const y = 220 + i * 210 + Math.sin(t * 2 + i) * 30;
        const x = ((i * 311 + t * 1400) % 1600) - 300;
        return <path key={`w${i}`} d={`M ${x} ${y} q 120 -30 240 0`} fill="none" stroke="#ffffff" strokeWidth={5} opacity={0.35 * k} strokeLinecap="round" />;
      })}
    </g>
  );

const SHOTS: Shot[] = [
  // 0 CHN: Mongolia, you are just grass and horses.
  {
    from: { lon: 104.5, lat: 40.5, zoom: 0.62 },
    to: { lon: 104.5, lat: 40.0, zoom: 0.68 },
    draw: ({ proj }) => (
      <>
        <Ball id="mn0" x={at(proj, MN)[0]} y={at(proj, MN)[1]} r={110} flag="mongolia" eyes="flat" look={0.3} />
        <Ball id="cn0" speaker="CHN" x={at(proj, CN)[0]} y={at(proj, CN)[1]} r={225} flag="china" eyes="smug" look={-0.3} />
      </>
    ),
  },
  // 1 MON: Grass and horses took the world. (Mongol helmet drops on, sword out)
  {
    from: { lon: 103.0, lat: 45.0, zoom: 0.95 },
    to: { lon: 103.0, lat: 45.3, zoom: 1.05 },
    draw: ({ t, proj }) => {
      const [x, y] = at(proj, MN);
      const c = change(t, wordIn(1, W_WORLD) - 0.05);
      return (
        <>
          <TransformBurst x={x} y={y + 60} r={235} t={c.bt} />
          <Ball id="mn1" speaker="MON" x={x} y={y + 60} r={235} flag="mongolia" eyes={c.on ? "smug" : "angry"} hat={c.on ? "mongol" : "none"} hatDrop={c.drop} scale={c.scale} look={0.2} sword={c.bt >= 0 ? -28 : undefined} />
        </>
      );
    },
  },
  // (duels: MONGOLIA VS CHINA, VS RUSSIA)
  // 2 IRN: Stop. Persia has stopped empires before.
  {
    from: { lon: 57.0, lat: 37.0, zoom: 0.7 },
    to: { lon: 57.0, lat: 36.6, zoom: 0.78 },
    draw: ({ proj }) => (
      <>
        <Ball id="mn2" x={at(proj, [61.5, 41.5])[0]} y={at(proj, [61.5, 41.5])[1]} r={105} flag="mongolia" hat="mongol" eyes="smug" look={-0.6} sword={-25} />
        <Ball id="ir2" speaker="IRN" x={at(proj, IR)[0]} y={at(proj, IR)[1]} r={225} flag="persia" eyes="angry" look={0.6} sword={-30} />
      </>
    ),
  },
  // (duels: MONGOLIA VS PERSIA, VS POLAND)
  // 3 MON: Everything is mine. Except one island. (the camera sweeps the whole blue empire east to Japan)
  {
    from: { lon: 62.0, lat: 47.0, zoom: 0.2 },
    to: { lon: 112.0, lat: 42.0, zoom: 0.26 },
    draw: ({ t, proj }) => (
      <>
        <Ball id="jp3" x={at(proj, JP)[0]} y={at(proj, JP)[1]} r={70} flag="japan" eyes="flat" look={-0.6} />
        <Ball id="mn3" speaker="MON" x={at(proj, [92.0, 48.0])[0]} y={at(proj, [92.0, 48.0])[1]} r={215} flag="mongolia" hat="mongol" eyes={t > 1.4 ? "angry" : "smug"} look={t > 1.4 ? 0.9 : 0} sword={-25} />
      </>
    ),
  },
  // 4 JPN: Come by sea. I have a wind for you.
  {
    from: { lon: 135.5, lat: 36.2, zoom: 1.0 },
    to: { lon: 135.5, lat: 36.2, zoom: 1.1 },
    draw: ({ proj }) => (
      <Ball id="jp4" speaker="JPN" x={at(proj, JP)[0]} y={at(proj, JP)[1]} r={225} flag="japan" eyes="smug" look={-0.6} />
    ),
  },
  // 5 MON: [laughs] Wind? I have a thousand ships. (the fleet sets out from Korea)
  {
    from: { lon: 132.0, lat: 36.0, zoom: 0.85 },
    to: { lon: 132.5, lat: 35.6, zoom: 0.9 },
    draw: ({ t, proj }) => {
      const k = Math.min(1, t / (lineStart(6) - lineStart(5))) * 0.35;
      return (
        <>
          <Fleet proj={proj} t={t} from={[128.4, 34.6]} to={[131.5, 34.2]} k={k} toss={0} />
          <Ball id="jp5" x={at(proj, JP)[0]} y={at(proj, JP)[1]} r={95} flag="japan" eyes="flat" look={-0.7} />
          <Ball id="mn5" speaker="MON" x={at(proj, KR)[0]} y={at(proj, KR)[1]} r={215} flag="mongolia" hat="mongol" eyes={t < 1.0 ? "happy" : "smug"} look={0.6} bob={t < 1.0 ? t * 14 : 0} sword={-25} />
        </>
      );
    },
  },
  // 6 JPN: That is the wind. (the storm hits the fleet)
  {
    from: { lon: 133.5, lat: 35.2, zoom: 0.95 },
    to: { lon: 133.5, lat: 35.2, zoom: 1.0 },
    draw: ({ t, proj }) => {
      const k = Math.min(1, t / 0.6);
      return (
        <>
          <Fleet proj={proj} t={t} from={[128.4, 34.6]} to={[131.5, 34.2]} k={0.35 + t * 0.05} toss={k} />
          <Storm t={t} k={k} />
          <Ball id="jp6" speaker="JPN" x={at(proj, [136.2, 36.6])[0]} y={at(proj, [136.2, 36.6])[1]} r={190} flag="japan" eyes="smug" look={-0.6} />
        </>
      );
    },
  },
  // 7 WHO WINS? Mongol Empire vs Japan in the storm; the first clashes free Poland, Persia, Russia and China.
  {
    from: { lon: 98.0, lat: 44.0, zoom: 0.26 },
    to: { lon: 98.0, lat: 44.0, zoom: 0.28 },
    draw: ({ t, proj }) => {
      const { pull, since, n } = clashState(t);
      const ang = 38 - 58 * pull;
      const lunge = (1 - pull) * 14;
      return (
        <>
          <ConquerFill proj={proj} ids={["616"]} color={COL.poland} k={(t - CLASHES[0]) / 0.2} />
          <ConquerFill proj={proj} ids={["364"]} color={COL.persia} k={(t - CLASHES[1]) / 0.2} />
          <ConquerFill proj={proj} ids={["643"]} color={COL.russia} k={(t - CLASHES[2]) / 0.2} />
          <ConquerFill proj={proj} ids={["156"]} color={COL.china} k={(t - CLASHES[3]) / 0.2} />
          <Storm t={t + STORM_START} k={0.6} />
          <Ball id="mn10" x={230 + lunge} y={1180} r={190} flag="mongolia" eyes="angry" hat="mongol" look={1} sword={ang} />
          <Ball id="jp10" x={850 - lunge} y={1180} r={190} flag="japan" eyes="angry" look={-1} sword={ang} swordSide={-1} />
          {n >= 0 ? <ClashSparks x={540} y={1084} t={since} seed={n + 1} /> : null}
        </>
      );
    },
  },
];

const MON: Attacker = { name: "MONGOLIA", flag: "mongolia", hat: "mongol", color: MN_C };
/** Every takeover is a sword duel. Times come from mongol-timing.json (scripts/build_cb_audio.py). */
const DUELS: Record<string, DuelLook> = {
  CHINA: { id: "cn", view: { lon: 106.0, lat: 36.0, zoom: 0.8 }, side: 1, flag: "china", ids: ["156"], attacker: MON },
  RUSSIA: { id: "ru", view: { lon: 40.0, lat: 55.0, zoom: 0.62 }, side: 1, flag: "russia", ids: ["643"], attacker: MON },
  PERSIA: { id: "ir", view: { lon: 54.0, lat: 33.5, zoom: 0.95 }, side: 1, flag: "persia", ids: ["364"], attacker: MON },
  POLAND: { id: "pl", view: { lon: 19.6, lat: 52.0, zoom: 1.4 }, side: 1, flag: "poland", ids: ["616"], attacker: MON },
};

export const MongolVideo = makeDuelStory({
  timing,
  beat: music.beat,
  shots: SHOTS,
  duels: DUELS,
  base: BASE,
  voice: "vo-countryball/mongol.mp3",
  music: "music-mongol.wav",
  mix: "mix-mongol.wav",
});
