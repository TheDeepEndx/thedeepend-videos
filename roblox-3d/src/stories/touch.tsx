import { AbsoluteFill } from "remotion";
import { BigLabel, ChatBubble, CurrencyCounter } from "../engine/Overlays";
import { between, travel } from "../engine/motion";
import type { ShotCtx, Story } from "../engine/types";
import { Box, Character, Dog, TextPlane } from "../three/Character";
import type { Look } from "../three/Character";
import { DawnTownSet, FamilyHomeSet, Paper } from "../three/Sets2";
import { GarageSet } from "../three/Sets3";
import { CourtroomSet, SchoolBus, Toupee } from "../three/Sets5";
import { BRO, DAD, DURT, MAX, MAYOR, MOM } from "./cast";

type V3 = [number, number, number];
const ME_TAG = { name: "DURT", nameColor: "#ffd23f" };
const MAYOR_TAG = { name: "MAYOR 🎩", nameColor: "#ffd700" };
const BALD: Look = { ...MAYOR, hair: "none" };
const JUDGE: Look = { skin: "#d9a982", shirt: "#121212", pants: "#121212", hair: "long", hairColor: "#dcdcdc", print: "JUDGE", printColor: "#ffffff" };
const DRIVER: Look = { skin: "#b47a4e", shirt: "#f2b400", pants: "#2b3a5a", hair: "long", hairColor: "#2b1a10", cap: "#1d3fa8" };
const LAWYERS: Look[] = ["#7a7a7a", "#2b1a10", "#c9a14a", "#3b2314"].map((c) => ({
  skin: "#e8b98a",
  shirt: "#3a3d44",
  pants: "#2a2c31",
  hair: "slick" as const,
  hairColor: c,
  shades: true,
}));

/** Mayor crossing point, the lane the bus drives in, and where Durt waits on the curb. */
const LANE = 2.5;
const CURB: V3 = [0, 0, 5.4];
const SAFE: V3 = [1.3, 0, 4.4];
const ME2: V3 = [-1.3, 0, 4.8];
const M_FACE = -1.35;
const D_FACE = 1.35;

const CashStack: React.FC<{ position: V3; n?: number }> = ({ position, n = 3 }) => (
  <group position={position}>
    {Array.from({ length: n }, (_, i) => (
      <Box key={i} size={[0.6, 0.14, 0.32]} position={[0, 0.07 + i * 0.15, 0]} color={i % 2 ? "#3f9a4c" : "#4fb35c"} tex="none" />
    ))}
  </group>
);
const Calculator: React.FC<{ position: V3; rotation?: V3 }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <Box size={[0.6, 0.9, 0.12]} color="#262a33" tex="none" />
    <Box size={[0.46, 0.22, 0.02]} position={[0, 0.27, 0.07]} color="#b9f5a8" emissive="#6fdc5a" emissiveIntensity={0.5} tex="none" />
  </group>
);

const Street: React.FC<{ time: number; banner?: string; children?: React.ReactNode }> = ({ time, banner, children }) => (
  <DawnTownSet time={time} sun={1} banner={banner} cars={false}>
    {children}
  </DawnTownSet>
);
const Court: React.FC<{ time: number; screen?: string; children?: React.ReactNode; lawyers?: boolean; judge?: boolean }> = ({ time, screen, children, lawyers = true, judge = true }) => (
  <CourtroomSet time={time} screen={screen} screenOn={!!screen}>
    {judge ? <Character {...JUDGE} name="JUDGE ⚖️" nameColor="#ffffff" position={[0, 1.7, -8.3]} face="neutral" time={time} /> : null}
    {lawyers
      ? LAWYERS.map((l, i) => <Character key={i} {...l} position={[2.6 + i * 1.5, 0, -1.4]} rotationY={Math.PI} face="evil" time={time + i} />)
      : null}
    {children}
  </CourtroomSet>
);

/** Bus-camera look: tint, REC dot, timestamp, slow-motion badge. */
const DashcamOverlay: React.FC<{ ctx: ShotCtx; caption?: string }> = ({ ctx, caption }) => {
  const sec = 13 + Math.floor(ctx.time * 0.25);
  return (
    <AbsoluteFill style={{ background: "rgba(30,60,90,0.18)", fontFamily: "Arial Black, Arial, sans-serif" }}>
      <div style={{ position: "absolute", top: 230, left: 60, display: "flex", alignItems: "center", gap: 16, color: "#fff", fontSize: 48, fontWeight: 900 }}>
        <div style={{ width: 34, height: 34, borderRadius: 999, background: "#ff2a2a", opacity: Math.floor(ctx.time * 2) % 2 ? 0.4 : 1 }} />
        REC · BUS CAM
      </div>
      <div style={{ position: "absolute", top: 300, left: 60, color: "#e6f0ff", fontSize: 40, fontWeight: 800 }}>{`07:42:${String(sec).padStart(2, "0")}`}</div>
      <div style={{ position: "absolute", top: 230, right: 60, color: "#ffe14f", fontSize: 52, fontWeight: 900 }}>0.25x ⏪</div>
      {caption ? (
        <div style={{ position: "absolute", top: 1180, width: "100%", textAlign: "center", color: "#ffe14f", fontSize: 64, fontWeight: 900, textShadow: "0 4px 0 #000" }}>
          {caption}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const touchStory: Story = {
  id: "Touch",
  title: "Touch Tax",
  fps: 30,
  loop: true,
  voiceover: "vo/touch.mp3",
  timings: [{ start: 0, end: 2.635 }, { start: 2.752, end: 6.339 }, { start: 6.455, end: 10.461 }, { start: 10.53, end: 15.035 }, { start: 15.081, end: 17.554 }, { start: 17.612, end: 19.528 }, { start: 19.551, end: 21.49 }, { start: 21.583, end: 24.776 }, { start: 24.822, end: 26.169 }, { start: 26.227, end: 28.41 }, { start: 28.456, end: 30.662 }, { start: 30.72, end: 32.508 }, { start: 32.849, end: 35.032 }, { start: 35.067, end: 37.551 }, { start: 37.597, end: 39.258 }, { start: 39.293, end: 42.45 }, { start: 42.485, end: 45.898 }, { start: 46.107, end: 47.257 }, { start: 47.582, end: 52.063 }, { start: 52.098, end: 54.571 }, { start: 54.815, end: 57.149 }, { start: 57.323, end: 59.715 }, { start: 59.749, end: 62.791 }, { start: 62.826, end: 65.961 }, { start: 66.298, end: 69.468 }, { start: 69.502, end: 71.743 }, { start: 71.766, end: 72.997 }, { start: 73.02, end: 73.926 }, { start: 73.972, end: 75.644 }, { start: 75.679, end: 77.223 }, { start: 77.246, end: 79.417 }, { start: 79.452, end: 82.274 }, { start: 82.332, end: 84.154 }, { start: 84.212, end: 85.722 }, { start: 85.768, end: 88.113 }, { start: 88.159, end: 90.342 }, { start: 90.365, end: 93.001 }, { start: 93.059, end: 93.988 }, { start: 94.034, end: 96.391 }, { start: 96.717, end: 100.037 }, { start: 100.061, end: 101.744 }, { start: 101.791, end: 104.589 }, { start: 104.635, end: 108.072 }, { start: 108.095, end: 111.415 }, { start: 111.462, end: 113.319 }, { start: 113.342, end: 115.235 }, { start: 115.27, end: 116.64 }],
  wordTimes: [[0, 0.128], [0.174, 0.313], [0.372, 0.662], [0.685, 0.766], [0.801, 0.882], [0.952, 1.161], [1.207, 1.625], [1.741, 1.834], [1.904, 2.043], [2.078, 2.125], [2.183, 2.345], [2.415, 2.635], [2.752, 3.019], [3.077, 3.46], [3.518, 3.762], [3.808, 4.052], [4.122, 4.551], [4.574, 4.783], [4.818, 4.934], [5.027, 5.364], [5.422, 5.584], [5.619, 5.747], [5.805, 6.339], [6.455, 6.757], [6.803, 7.059], [7.129, 7.593], [7.663, 7.779], [7.837, 8.092], [8.115, 8.324], [8.348, 8.568], [8.603, 8.8], [8.824, 8.893], [8.928, 9.253], [9.288, 9.497], [9.52, 9.694], [9.741, 9.985], [10.031, 10.089], [10.136, 10.461], [10.53, 10.704], [10.774, 11.146], [11.215, 11.285], [11.401, 11.54], [11.575, 11.865], [11.912, 12.353], [12.411, 12.527], [12.609, 12.632], [12.713, 12.922], [13.038, 13.653], [13.7, 13.862], [13.897, 13.979], [14.048, 14.269], [14.304, 14.362], [14.396, 14.466], [14.524, 15.035], [15.081, 15.267], [15.337, 15.499], [15.534, 15.883], [15.941, 15.975], [16.045, 16.173], [16.208, 16.277], [16.335, 16.568], [16.626, 16.939], [16.985, 17.148], [17.206, 17.554], [17.612, 17.694], [17.729, 17.821], [17.879, 18.17], [18.205, 18.297], [18.344, 18.634], [18.669, 18.762], [18.808, 19.029], [19.052, 19.284], [19.342, 19.528], [19.551, 19.679], [19.725, 19.76], [19.818, 20.097], [20.143, 20.318], [20.364, 20.468], [20.527, 20.759], [20.828, 21.095], [21.142, 21.235], [21.281, 21.49], [21.583, 21.629], [21.711, 21.943], [21.978, 22.303], [22.361, 22.407], [22.523, 22.767], [22.814, 23.034], [23.069, 23.174], [23.22, 23.475], [23.499, 23.603], [23.65, 23.882], [23.905, 24.009], [24.068, 24.091], [24.137, 24.335], [24.358, 24.427], [24.462, 24.776], [24.822, 24.938], [24.985, 25.147], [25.205, 25.379], [25.403, 25.472], [25.507, 25.612], [25.693, 25.844], [25.89, 26.169], [26.227, 26.366], [26.413, 26.726], [26.784, 27.214], [27.26, 27.365], [27.411, 27.562], [27.609, 27.76], [27.794, 27.864], [27.899, 27.945], [27.992, 28.41], [28.456, 28.549], [28.595, 28.793], [28.828, 28.955], [29.002, 29.188], [29.234, 29.455], [29.513, 29.605], [29.652, 29.826], [29.849, 29.919], [29.954, 29.977], [30.012, 30.662], [30.72, 30.917], [30.975, 31.51], [31.568, 31.707], [31.765, 31.986], [32.009, 32.508], [32.849, 33.464], [33.488, 33.615], [33.65, 33.847], [33.871, 33.952], [33.998, 34.022], [34.068, 34.405], [34.474, 34.672], [34.707, 35.032], [35.067, 35.38], [35.426, 35.45], [35.496, 35.821], [35.879, 36.111], [36.169, 36.541], [36.564, 36.715], [36.738, 36.762], [36.796, 37.145], [37.214, 37.551], [37.597, 37.841], [37.876, 38.12], [38.155, 38.584], [38.666, 38.828], [38.863, 39.258], [39.293, 39.339], [39.432, 39.687], [39.757, 39.803], [39.896, 40.024], [40.047, 40.245], [40.268, 40.337], [40.384, 40.5], [40.546, 40.57], [40.604, 40.999], [41.057, 41.162], [41.208, 41.475], [41.51, 41.684], [41.719, 41.789], [41.824, 41.974], [41.998, 42.091], [42.125, 42.45], [42.485, 42.613], [42.671, 43.159], [43.193, 43.24], [43.356, 43.565], [43.611, 43.727], [43.785, 44.052], [44.099, 44.517], [44.54, 44.668], [44.714, 44.784], [44.819, 44.97], [45.028, 45.121], [45.179, 45.353], [45.388, 45.898], [46.107, 46.293], [46.351, 46.665], [46.711, 47.257], [47.582, 47.802], [47.872, 48.035], [48.058, 48.128], [48.162, 48.604], [48.778, 49.08], [49.138, 49.323], [49.347, 49.416], [49.451, 50.055], [50.206, 50.333], [50.38, 50.589], [50.647, 50.717], [50.751, 50.914], [50.972, 51.309], [51.39, 51.541], [51.622, 52.063], [52.098, 52.261], [52.296, 52.365], [52.388, 52.586], [52.644, 52.818], [52.853, 52.922], [52.969, 53.387], [53.433, 53.573], [53.619, 54.014], [54.06, 54.571], [54.815, 54.931], [54.977, 55.198], [55.256, 55.465], [55.523, 56.057], [56.173, 56.231], [56.301, 56.51], [56.557, 56.65], [56.708, 57.149], [57.323, 57.439], [57.497, 57.683], [57.741, 57.845], [57.869, 57.892], [57.938, 58.228], [58.263, 58.681], [58.716, 58.855], [58.89, 58.96], [58.995, 59.227], [59.273, 59.715], [59.749, 59.866], [59.912, 60.109], [60.144, 60.458], [60.516, 60.876], [60.922, 61.05], [61.085, 61.154], [61.201, 61.386], [61.444, 61.514], [61.549, 61.92], [62.037, 62.083], [62.153, 62.315], [62.362, 62.791], [62.826, 62.942], [63, 63.29], [63.348, 63.511], [63.546, 63.627], [63.697, 64.08], [64.173, 64.428], [64.451, 64.672], [64.695, 64.788], [64.846, 65.044], [65.067, 65.148], [65.206, 65.427], [65.462, 65.961], [66.298, 66.635], [66.693, 66.948], [66.983, 67.157], [67.192, 67.285], [67.355, 67.482], [67.563, 67.9], [67.947, 68.016], [68.063, 68.202], [68.26, 68.574], [68.632, 68.736], [68.783, 68.992], [69.038, 69.235], [69.27, 69.468], [69.502, 69.618], [69.677, 69.769], [69.804, 69.909], [69.944, 69.967], [70.002, 70.164], [70.199, 70.303], [70.35, 70.57], [70.605, 70.872], [70.907, 71.035], [71.081, 71.197], [71.267, 71.743], [71.766, 71.987], [72.01, 72.115], [72.149, 72.219], [72.254, 72.428], [72.475, 72.637], [72.695, 72.997], [73.02, 73.113], [73.136, 73.229], [73.252, 73.322], [73.345, 73.496], [73.531, 73.926], [73.972, 74.1], [74.146, 74.228], [74.251, 74.413], [74.471, 74.715], [74.75, 74.82], [74.855, 75.11], [75.156, 75.644], [75.679, 75.807], [75.865, 76.143], [76.19, 76.306], [76.364, 76.527], [76.561, 76.666], [76.701, 76.724], [76.77, 77.223], [77.246, 77.386], [77.421, 77.618], [77.653, 77.699], [77.734, 77.804], [77.839, 77.908], [77.943, 78.082], [78.14, 78.57], [78.593, 78.709], [78.767, 78.976], [79.023, 79.417], [79.452, 79.557], [79.603, 79.789], [79.847, 80.044], [80.079, 80.149], [80.184, 80.532], [80.567, 80.683], [80.741, 81.287], [81.321, 81.414], [81.461, 81.705], [81.751, 81.844], [81.914, 82.274], [82.332, 82.552], [82.587, 82.831], [82.866, 82.912], [82.959, 82.982], [83.028, 83.307], [83.353, 83.609], [83.643, 83.667], [83.736, 83.945], [83.992, 84.154], [84.212, 84.328], [84.363, 84.537], [84.572, 84.955], [85.002, 85.153], [85.199, 85.722], [85.768, 85.884], [85.931, 86.128], [86.163, 86.395], [86.429, 86.72], [86.766, 87.08], [87.149, 87.474], [87.59, 88.113], [88.159, 88.38], [88.438, 88.856], [88.879, 89.262], [89.286, 89.576], [89.622, 89.645], [89.68, 90.029], [90.075, 90.342], [90.365, 90.597], [90.667, 90.841], [90.876, 91.155], [91.19, 91.399], [91.48, 91.619], [91.666, 92.037], [92.084, 92.304], [92.397, 92.548], [92.583, 93.001], [93.059, 93.245], [93.279, 93.535], [93.57, 93.988], [94.034, 94.127], [94.173, 94.382], [94.429, 94.649], [94.673, 94.754], [94.8, 95.172], [95.23, 95.323], [95.358, 95.462], [95.508, 95.799], [95.857, 96.391], [96.717, 96.856], [96.903, 97.089], [97.135, 97.379], [97.448, 97.75], [97.774, 97.878], [97.924, 98.145], [98.18, 98.319], [98.354, 98.424], [98.458, 98.644], [98.702, 98.784], [98.842, 99.109], [99.167, 99.306], [99.376, 99.538], [99.585, 100.037], [100.061, 100.165], [100.212, 100.421], [100.444, 100.676], [100.711, 100.92], [100.943, 101.14], [101.175, 101.291], [101.361, 101.744], [101.791, 101.895], [101.965, 102.116], [102.174, 102.487], [102.534, 102.789], [102.824, 102.928], [103.01, 103.277], [103.311, 103.393], [103.451, 103.892], [103.938, 104.159], [104.205, 104.589], [104.635, 104.728], [104.786, 105.041], [105.076, 105.146], [105.204, 105.459], [105.506, 105.552], [105.599, 105.715], [105.773, 106.191], [106.272, 106.446], [106.481, 106.818], [106.853, 107.003], [107.038, 107.061], [107.096, 107.445], [107.491, 107.746], [107.805, 108.072], [108.095, 108.269], [108.304, 108.536], [108.571, 108.652], [108.722, 108.954], [108.989, 109.279], [109.302, 109.488], [109.511, 110.01], [110.045, 110.15], [110.208, 110.417], [110.463, 110.765], [110.788, 110.939], [110.974, 110.997], [111.044, 111.415], [111.462, 111.566], [111.624, 111.787], [111.81, 111.926], [111.961, 112.031], [112.065, 112.379], [112.437, 112.565], [112.599, 112.657], [112.704, 112.866], [112.89, 112.959], [112.994, 113.319], [113.342, 113.435], [113.493, 113.668], [113.702, 113.749], [113.784, 113.877], [113.923, 114.271], [114.306, 114.55], [114.585, 114.666], [114.724, 114.898], [114.956, 115.235], [115.27, 115.363], [115.409, 115.572], [115.618, 115.839], [115.862, 116.059], [116.082, 116.152], [116.187, 116.64]],
  post: {
    hook: "I Saved The Mayor From A Bus. He Billed ME $900. 💀",
    caption: "I Saved The Mayor From A Bus. He Billed ME $900. 💀 #roblox #robloxstory #inthistown #mayor #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "mayor", "shorts"],
  },
  lines: [
    {
      text: "In this town, if you touch someone, you have to pay them.",
      shot: {
        camera: { from: [0, 7.5, 22], to: [0, 6.8, 19], lookFrom: [0, 3.4, -6], fov: 50 },
        world: ({ time }) => (
          <Street time={time} banner="TOUCH = PAY 💵">
            <Character {...DURT} {...ME_TAG} position={[3.6, 0, 5.4]} rotationY={-0.2} face="neutral" time={time} />
            <Character {...BRO} position={[-5, 0, 4.6]} rotationY={0.6} face="frown" time={time + 1} />
            <Character {...MAX} position={[5, 0, 4.2]} rotationY={-0.6} face="frown" time={time + 2} />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="TOUCH = PAY 💵" color="#7dff8a" start={0.35} />,
      },
    },
    {
      text: "High fives cost ten dollars. That's why nobody here has friends.",
      shot: {
        camera: { from: [-2.4, 4.8, 13.5], to: [-2.4, 4.6, 12.4], lookFrom: [-2.4, 3.6, 3.4], fov: 46 },
        world: ({ time, dur }) => {
          const up = 1 - between(time, dur * 0.45, dur * 0.6);
          return (
            <Street time={time}>
              <Character {...BRO} position={[-4, 0, 3.4]} rotationY={1.2} face={up > 0.5 ? "grin" : "frown"} time={time} rightArmUp={up} />
              <Character {...MAX} position={[-0.8, 0, 3.4]} rotationY={-1.2} face={up > 0.5 ? "grin" : "frown"} time={time + 1} rightArmUp={up} />
            </Street>
          );
        },
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={10} to={10} label="PER HIGH FIVE ✋" />,
      },
    },
    {
      text: "Hugs cost fifty. My parents haven't hugged since the wedding. They're still paying it off.",
      shot: {
        camera: { from: [1.4, 6.4, 17], to: [1.4, 6, 15.6], lookFrom: [1.4, 3.6, 2.6], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MOM} position={[-1.6, 0, 2.6]} rotationY={0.4} face="sad" time={time} />
            <Character {...DAD} position={[4.4, 0, 2.6]} rotationY={-0.4} face="sad" time={time + 1} armsForward={0.5} />
            <Paper position={[4.1, 3.2, 3.5]} rotation={[0, -0.3, 0]} text={"HUG LOAN\n$50\nPAYMENT\n212 OF 600"} size={[1.5, 1.6]} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="HUG = $50 🫂" color="#ff9ad5" start={0.05} />,
      },
    },
    {
      text: "I'm Durt. I have eleven dollars, so I walk everywhere with my hands in my pockets.",
      shot: {
        camera: { from: [6, 4, 13], to: [4, 3.8, 12], lookFrom: [0, 2.8, 5], fov: 44 },
        world: ({ time, dur }) => {
          const g = travel(time, { from: [-4, 0, 5.4], to: [3, 0, 5.4], start: 0, end: dur });
          return (
            <Street time={time}>
              <Character {...DURT} {...ME_TAG} {...g} face="neutral" time={time} />
            </Street>
          );
        },
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={11} label="MY LIFE SAVINGS" countStart={0.1} countEnd={0.4} />,
      },
    },
    {
      text: "Then one morning, I saw the mayor crossing Main Street.",
      shot: {
        camera: { from: [-6, 5.5, 14], to: [-5, 5.2, 12.6], lookFrom: [0, 2.6, 0], fov: 48 },
        world: ({ time, dur }) => {
          const g = travel(time, { from: [0, 0, -5.5], to: [0, 0, LANE], start: 0, end: dur });
          return (
            <Street time={time}>
              <Character {...MAYOR} {...MAYOR_TAG} {...g} face="smile" time={time} armsForward={0.5} />
              <Character {...DURT} {...ME_TAG} position={CURB} rotationY={Math.PI - 0.3} face="neutral" time={time} />
            </Street>
          );
        },
      },
    },
    {
      text: "He was counting his money. He wasn't looking up.",
      shot: {
        camera: { from: [2.2, 4.8, 10], to: [1.8, 4.6, 9], lookFrom: [0, 3.6, LANE], fov: 42 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...MAYOR} {...MAYOR_TAG} position={[0, 0, LANE]} rotationY={0.3} face="grin" time={time} armsForward={0.6} headTilt={0.3} />
            <CashStack position={[0.25, 2.55, LANE + 1.05]} n={4 + (Math.floor(time * 3) % 3)} />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="💵 💵 💵" color="#7dff8a" start={0.1} />,
      },
    },
    {
      text: "And a school bus was coming straight at him.",
      shot: {
        camera: { from: [6, 2.4, LANE + 5], to: [5.5, 2.4, LANE + 4.6], lookFrom: [-10, 3.4, LANE], fov: 48 },
        world: ({ time, dur }) => (
          <Street time={time}>
            <Character {...MAYOR} {...MAYOR_TAG} position={[0, 0, LANE]} rotationY={0.3} face="grin" time={time} armsForward={0.6} headTilt={0.3} />
            <SchoolBus position={[-45 + 22 * (time / dur), 0, LANE]} />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="🚌 !!!" color="#ffcc00" start={0.4} />,
      },
    },
    {
      text: "I didn't think. I reached out, we grabbed each other, and I pulled him back.",
      shot: {
        camera: { from: [7, 5.4, 14], to: [6.2, 5.2, 13], lookFrom: [0, 3.2, 3.8], fov: 48 },
        world: ({ time, dur }) => {
          const p = between(time, dur * 0.55, dur * 0.85);
          const mz = LANE + (SAFE[2] - LANE) * p;
          return (
            <Street time={time}>
              <Character {...MAYOR} {...MAYOR_TAG} position={[0.3 * p, 0, mz]} rotationY={0.3 + 2.4 * p} face={p > 0.2 ? "shock" : "grin"} time={time} armsForward={0.9} />
              <Character {...DURT} {...ME_TAG} position={CURB} rotationY={Math.PI} face="shock" time={time} armsForward={between(time, dur * 0.2, dur * 0.45)} />
              <SchoolBus position={[-26 + 14 * (time / dur), 0, LANE]} />
            </Street>
          );
        },
      },
    },
    {
      text: "The bus missed him by one inch.",
      shot: {
        camera: { from: [0, 4.8, 16], to: [0, 4.6, 15], lookFrom: [0, 3.2, 3], fov: 50 },
        world: ({ time, dur }) => (
          <Street time={time}>
            <Character {...MAYOR} {...MAYOR_TAG} position={SAFE} rotationY={Math.PI * 0.85} face="shock" time={time} />
            <Character {...DURT} {...ME_TAG} position={CURB} rotationY={Math.PI} face="shock" time={time} armsForward={0.7} />
            <SchoolBus position={[-20 + 44 * (time / dur), 0, LANE - 0.3]} />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="1 INCH 😳" color="#ffffff" top={1180} start={0.3} />,
      },
    },
    {
      text: "His toupee didn't. The bus took it to school.",
      shot: {
        camera: { from: [16, 6, 13], to: [18, 6, 13], lookFrom: [24, 4, LANE], fov: 50 },
        world: ({ time, dur }) => (
          <Street time={time}>
            <group position={[14 + 18 * (time / dur), 0, LANE]}>
              <SchoolBus position={[0, 0, 0]} />
              <Toupee position={[6.12, 4.3, 0.2]} rotation={[0, 0, Math.PI / 2]} s={1.6} />
            </group>
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="BYE TOUPEE 👋" color="#ffcc00" start={0.45} />,
      },
    },
    {
      text: "He didn't say thank you. He pulled out a calculator.",
      shot: {
        camera: { from: [-2, 5, 13], to: [-1.6, 4.8, 12], lookFrom: [0.2, 3.6, 4.6], fov: 44 },
        world: ({ time, dur }) => {
          const calc = time > dur * 0.5;
          return (
            <Street time={time}>
              <Character {...BALD} {...MAYOR_TAG} position={SAFE} rotationY={M_FACE} face={calc ? "evil" : "frown"} time={time} rightArmUp={calc ? 0.45 : 0} />
              {calc ? <Calculator position={[0.5, 3.3, 4.7]} rotation={[0, 0.3, 0]} /> : null}
              <Character {...DURT} {...ME_TAG} position={ME2} rotationY={D_FACE} face="smile" time={time} />
            </Street>
          );
        },
      },
    },
    {
      text: "Arm contact. Two hundred dollars.",
      shot: {
        camera: { from: [4, 4.6, 11], to: [3.6, 4.5, 10.2], lookFrom: [0.6, 3.8, 4.6], fov: 40 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...BALD} {...MAYOR_TAG} position={SAFE} rotationY={M_FACE} face="evil" time={time} rightArmUp={0.45} />
            <Calculator position={[0.5, 3.3, 4.7]} rotation={[0, 0.3, 0]} />
            <Character {...DURT} {...ME_TAG} position={ME2} rotationY={D_FACE} face="frown" time={time} />
          </Street>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={200} label="ARM CONTACT 💪" color="#ff6b6b" countStart={0.15} countEnd={0.6} />,
      },
    },
    {
      text: "Pulling. That counts as a hug. Three hundred.",
      shot: {
        camera: { from: [-4.5, 4.2, 10.5], to: [-4, 4.1, 9.8], lookFrom: [0, 3.8, 4.6], fov: 42 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...BALD} {...MAYOR_TAG} position={SAFE} rotationY={M_FACE} face="evil" time={time} rightArmUp={0.45} />
            <Calculator position={[0.5, 3.3, 4.7]} rotation={[0, 0.3, 0]} />
            <Character {...DURT} {...ME_TAG} position={ME2} rotationY={D_FACE} face="frown" time={time} />
          </Street>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={200} to={500} label="PULLING = HUG 🫂" color="#ff6b6b" countStart={0.4} countEnd={0.8} />,
      },
    },
    {
      text: "Touching a mayor. Four hundred. It's a premium arm.",
      shot: {
        camera: { from: [0.5, 5.6, 10.5], to: [0.6, 5.4, 9.8], lookFrom: [1.2, 4, 4.4], fov: 34 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...BALD} {...MAYOR_TAG} position={SAFE} rotationY={M_FACE} face="grin" time={time} leftArmUp={0.7} />
            <Character {...DURT} {...ME_TAG} position={ME2} rotationY={D_FACE} face="blank" time={time} />
          </Street>
        ),
        overlay: (ctx) => (
          <>
            <CurrencyCounter ctx={ctx} from={500} to={900} label="PREMIUM ARM 💎" color="#ff6b6b" countStart={0.3} countEnd={0.6} />
          </>
        ),
      },
    },
    {
      text: "Nine hundred dollars, due Friday.",
      shot: {
        camera: { from: [0, 3.3, 10.2], to: [0, 3.2, 9.6], lookFrom: [0, 3.2, 5], fov: 40 },
        world: ({ time }) => (
          <Street time={time}>
            <Paper position={[0, 3.2, 5]} rotation={[0, 0, 0.04]} text={"INVOICE\nFOR: DURT\nTOUCHING\nTHE MAYOR\n$900\nDUE FRIDAY"} size={[2.2, 2.8]} />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="DUE FRIDAY 📅" color="#ff5a5a" top={1180} start={0.3} />,
      },
    },
    {
      text: "I said, I just saved you from a bus. He said, Then you should have yelled.",
      shot: {
        camera: { from: [0.4, 5.2, 13.5], to: [0.2, 5, 12.6], lookFrom: [0, 3.6, 4.6], fov: 44 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...BALD} {...MAYOR_TAG} position={SAFE} rotationY={M_FACE} face="evil" time={time} />
            <Character {...DURT} {...ME_TAG} position={ME2} rotationY={D_FACE} face="shock" time={time} armsOut={0.6} />
          </Street>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} {...ME_TAG} text="I just saved you from a bus 🚌" top={430} start={0.05} />
            <ChatBubble ctx={ctx} {...MAYOR_TAG} text="Then you should have yelled." top={560} start={0.55} />
          </>
        ),
      },
    },
    {
      text: "By Friday, I still had eleven dollars, and the bill had late fees.",
      shot: {
        camera: { from: [-7, 5.6, 9], to: [-7.4, 5.2, 7.8], lookFrom: [-7.4, 3.2, 1.6], fov: 44 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} dinner={false}>
            <Character {...DURT} {...ME_TAG} position={[-7.6, 0, 2.6]} rotationY={0.2} face="sad" time={time} armsForward={0.6} />
            <Paper position={[-7.4, 3.3, 3.7]} rotation={[0, 0.2, 0]} text={"LATE FEE\nLATE FEE\nLATE FEE\nLATE FEE"} size={[1.4, 1.6]} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={11} to={11} label="STILL $11 😐" />,
      },
    },
    {
      text: "Two thousand dollars.",
      shot: {
        camera: { from: [-7.2, 3.6, 5.6], to: [-7.3, 3.5, 5.1], lookFrom: [-7.4, 3.3, 3.7], fov: 40 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} dinner={false}>
            <Character {...DURT} {...ME_TAG} position={[-7.6, 0, 2.6]} rotationY={0.2} face="shock" time={time} armsForward={0.6} />
            <Paper position={[-7.4, 3.3, 3.7]} rotation={[0, 0.2, 0]} text={"TOTAL\n$2,000"} size={[1.4, 1.6]} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={900} to={2000} color="#ff5a5a" label="WITH LATE FEES 💀" countStart={0.05} countEnd={0.6} />,
      },
    },
    {
      text: "Mom sold the couch. Dad sold the TV. We watch the wall now. No ads.",
      shot: {
        camera: { from: [1.4, 7.4, 17], to: [1.2, 7.2, 15.6], lookFrom: [1, 3.8, 0], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            {[MOM, DURT, DAD].map((l, i) => (
              <Character key={i} {...l} {...(i === 1 ? ME_TAG : {})} position={[-2 + i * 2.6, 0, 3.2]} rotationY={Math.PI} face="neutral" time={time + i} />
            ))}
            <Paper position={[0.6, 4, -1.2]} rotation={[0, 0, 0]} text={"(WALL)"} size={[2.4, 1.4]} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => (
          <>
            <BigLabel ctx={ctx} text="COUCH: SOLD 🛋️" color="#ff9a5a" start={0.02} />
            <BigLabel ctx={ctx} text="NO ADS 📺" color="#9fd0ff" top={1180} start={0.7} />
          </>
        ),
      },
    },
    {
      text: "Then the mayor sued me anyway, for emotional damage.",
      shot: {
        camera: { from: [0, 8, 14], to: [0, 7.4, 12], lookFrom: [0, 3.2, -5], fov: 52 },
        world: ({ time }) => (
          <Court time={time} lawyers={false}>
            <Character {...BALD} {...MAYOR_TAG} position={[4, 0, -1.4]} rotationY={Math.PI - 0.3} face="sad" time={time} />
            <Character {...DURT} {...ME_TAG} position={[-4, 0, -1.4]} rotationY={Math.PI + 0.3} face="neutral" time={time} />
          </Court>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="EMOTIONAL DAMAGE 😭" color="#ff9ad5" start={0.45} />,
      },
    },
    {
      text: "He brought four lawyers. I brought my dog.",
      shot: {
        camera: { from: [-6.5, 7.4, -8.6], to: [-6.2, 7.2, -8.2], lookFrom: [0, 2.8, -1], fov: 58 },
        world: ({ time }) => (
          <Court time={time}>
            <Character {...BALD} {...MAYOR_TAG} position={[1.2, 0, -1.4]} rotationY={Math.PI} face="evil" time={time} />
            <Character {...DURT} {...ME_TAG} position={[-4, 0, -1.4]} rotationY={Math.PI} face="neutral" time={time} />
            <Dog position={[-5.8, 0, -1.8]} rotationY={Math.PI} time={time} scale={1.2} />
          </Court>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="4 LAWYERS vs 1 DOG 🐶" color="#ffe14f" start={0.5} />,
      },
    },
    {
      text: "My dog ate a lawyer's homework. That was another fifty.",
      shot: {
        camera: { from: [-2.8, 3, -4.4], to: [-3.2, 2.8, -4], lookFrom: [-5.4, 1.4, -1.6], fov: 44 },
        world: ({ time }) => (
          <Court time={time}>
            <Dog position={[-5.4, 0, -1.8]} rotationY={Math.PI - 0.6} time={time} scale={1.2} />
            <Paper position={[-5.2, 0.05, -3]} rotation={[-Math.PI / 2, 0, 0.6]} text={"LAWYER\nHOMEWO—"} size={[1.2, 1.2]} />
          </Court>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={2000} to={2050} color="#ff5a5a" label="+$50 SNACK 🐶" countStart={0.55} countEnd={0.8} />,
      },
    },
    {
      text: "The judge asked, Durt, did you touch the mayor? I said yes.",
      shot: {
        camera: { from: [-5, 4.6, 4], to: [-4.6, 4.5, 3.4], lookFrom: [-1, 4, -7], fov: 46 },
        world: ({ time }) => (
          <Court time={time}>
            <Character {...DURT} {...ME_TAG} position={[-4, 0, -1.4]} rotationY={Math.PI + 0.3} face="neutral" time={time} />
          </Court>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="JUDGE ⚖️" nameColor="#ffffff" text="Did you touch the mayor?" top={430} start={0.1} />
            <ChatBubble ctx={ctx} {...ME_TAG} text="Yes." top={560} start={0.8} />
          </>
        ),
      },
    },
    {
      text: "She said, Then you pay. Unless someone can prove who touched first.",
      shot: {
        camera: { from: [0, 6, -2.5], to: [0, 6, -3.2], lookFrom: [0, 5.2, -8.3], fov: 40 },
        world: ({ time }) => <Court time={time} lawyers={false} />,
        overlay: (ctx) => <ChatBubble ctx={ctx} name="JUDGE ⚖️" nameColor="#ffffff" text="Unless someone proves who touched FIRST ☝️" top={1100} start={0.35} />,
      },
    },
    {
      text: "Nobody could. There are no cameras on Main Street. The mayor sold them.",
      shot: {
        camera: { from: [-10, 6, 16], to: [-11, 6.4, 15], lookFrom: [-12, 7, 10.5], fov: 44 },
        world: ({ time }) => (
          <Street time={time}>
            <Box size={[1.2, 0.6, 0.8]} position={[-12, 8.6, 10.5]} color="#555" tex="none" />
            <TextPlane text="CAMERA SOLD 🏷️ $40" position={[-12, 7.2, 11]} width={4} height={0.8} color="#ffe14f" bg="#3a1f10" />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="NO CAMERAS 📵" color="#ff5a5a" start={0.25} />,
      },
    },
    {
      text: "So how does a kid with eleven dollars pay two thousand?",
      shot: {
        camera: { from: [-4, 4.6, -6], to: [-4, 4.5, -5.6], lookFrom: [-4, 4.1, -1.4], fov: 42 },
        world: ({ time }) => (
          <Court time={time}>
            <Character {...DURT} {...ME_TAG} position={[-4, 0, -1.4]} rotationY={Math.PI} face="sad" time={time} headTilt={0.2} />
          </Court>
        ),
        overlay: (ctx) => (
          <>
            <CurrencyCounter ctx={ctx} from={11} to={11} label="I OWE $2,050 😶" color="#ff6b6b" />
          </>
        ),
      },
    },
    {
      text: "That's when the back door opened.",
      shot: {
        camera: { from: [-6, 6, 10], to: [-5, 6, 9], lookFrom: [12, 3, 6], fov: 50 },
        world: ({ time }) => (
          <Court time={time}>
            <Character {...DURT} {...ME_TAG} position={[-4, 0, -1.4]} rotationY={1.4} face="shock" time={time} />
            <Character {...BALD} {...MAYOR_TAG} position={[1.2, 0, -1.4]} rotationY={1.6} face="shock" time={time} />
            <pointLight position={[12, 3, 7]} intensity={80} distance={12} color="#fff6d8" />
          </Court>
        ),
      },
    },
    {
      text: "It was the bus driver.",
      shot: {
        camera: { from: [5, 4.4, 2], to: [5.4, 4.2, 2.6], lookFrom: [11, 3, 7], fov: 44 },
        world: ({ time, dur }) => {
          const g = travel(time, { from: [13, 0, 7], to: [9, 0, 5], start: 0, end: dur * 0.9, face: -2.2 });
          return (
            <Court time={time} lawyers={false}>
              <Character {...DRIVER} name="BUS DRIVER 🚌" nameColor="#ffcc00" {...g} face="neutral" time={time} />
            </Court>
          );
        },
      },
    },
    {
      text: "She was still holding the mayor's toupee.",
      shot: {
        camera: { from: [5.2, 4.8, 0.2], to: [5.4, 4.7, 0.6], lookFrom: [9, 3.8, 5], fov: 42 },
        world: ({ time }) => (
          <Court time={time} lawyers={false}>
            <Character {...DRIVER} name="BUS DRIVER 🚌" nameColor="#ffcc00" position={[9, 0, 5]} rotationY={-2.4} face="neutral" time={time} rightArmUp={0.55} />
            <Toupee position={[8.3, 4.1, 4.2]} s={1.2} />
          </Court>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="THE TOUPEE 👀" color="#ffcc00" top={1180} start={0.4} />,
      },
    },
    {
      text: "She said, My bus has a camera.",
      shot: {
        camera: { from: [1, 5, 9], to: [1.6, 4.8, 8.4], lookFrom: [7, 3, 3], fov: 48 },
        world: ({ time }) => (
          <Court time={time}>
            <Character {...DRIVER} name="BUS DRIVER 🚌" nameColor="#ffcc00" position={[8, 0, 3.6]} rotationY={-2.2} face="smile" time={time} rightArmUp={0.8} />
            <Character {...BALD} {...MAYOR_TAG} position={[1.2, 0, -1.4]} rotationY={0.9} face="shock" time={time} />
          </Court>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="BUS DRIVER 🚌" nameColor="#ffcc00" text="My bus has a camera 📹" top={430} start={0.3} />,
      },
    },
    {
      text: "They played it on the big screen, in slow motion.",
      shot: {
        camera: { from: [-3, 6.4, 2], to: [-4, 6.4, 1], lookFrom: [-9, 6.4, -9.6], fov: 48 },
        world: ({ time }) => <Court time={time} screen={"▶ BUS CAM\n0.25x"} lawyers={false} />,
      },
    },
    {
      text: "The mayor sees the bus. He panics. He grabs my hand.",
      shot: {
        camera: { from: [-9, 4.4, LANE + 0.4], to: [-7, 4.3, LANE + 0.5], lookFrom: [0, 3, 3.6], fov: 48 },
        world: ({ time, dur }) => {
          const panic = time > dur * 0.3;
          return (
            <Street time={time}>
              <Character {...MAYOR} {...MAYOR_TAG} position={[0, 0, LANE]} rotationY={panic ? -1.2 : 0.3} face={panic ? "shock" : "grin"} time={time * 0.25} rightArmUp={between(time, dur * 0.55, dur * 0.8) * 0.4} armsForward={between(time, dur * 0.55, dur * 0.8)} />
              <Character {...DURT} {...ME_TAG} position={CURB} rotationY={Math.PI} face="shock" time={time * 0.25} />
            </Street>
          );
        },
        overlay: (ctx) => <DashcamOverlay ctx={ctx} />,
      },
    },
    {
      text: "One tenth of a second before I touch him.",
      shot: {
        camera: { from: [-6.5, 4.2, 4.2], to: [-6.2, 4.2, 4.2], lookFrom: [0, 3.6, 4], fov: 42 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...MAYOR} {...MAYOR_TAG} position={[0, 0, LANE]} rotationY={0} face="shock" time={0} armsForward={1} />
            <Character {...DURT} {...ME_TAG} position={CURB} rotationY={Math.PI} face="shock" time={0} armsForward={0.5} />
          </Street>
        ),
        overlay: (ctx) => <DashcamOverlay ctx={ctx} caption="MAYOR TOUCHED FIRST ☝️ (0.1s)" />,
      },
    },
    {
      text: "The whole courtroom went silent.",
      shot: {
        camera: { from: [0, 9, 13], to: [0, 9.2, 13.5], lookFrom: [0, 3, -4], fov: 54 },
        world: ({ time }) => (
          <Court time={time} screen={"MAYOR\nTOUCHED\nFIRST ☝️"}>
            <Character {...BALD} {...MAYOR_TAG} position={[1.2, 0, -1.4]} rotationY={Math.PI} face="blank" time={time} />
            <Character {...DURT} {...ME_TAG} position={[-4, 0, -1.4]} rotationY={Math.PI} face="blank" time={time} />
            <Character {...DRIVER} position={[8, 0, 3.6]} rotationY={-2.2} face="blank" time={time} />
          </Court>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="🤫" color="#ffffff" start={0.2} />,
      },
    },
    {
      text: "The rule says whoever touches first pays.",
      shot: {
        camera: { from: [0, 6.6, -4.6], to: [0, 6.5, -5.4], lookFrom: [0, 6.4, -9.7], fov: 42 },
        world: ({ time }) => <Court time={time} lawyers={false} judge={false} />,
        overlay: (ctx) => <BigLabel ctx={ctx} text="WHOEVER TOUCHES FIRST PAYS ☝️" color="#7dff8a" top={1180} start={0.2} />,
      },
    },
    {
      text: "Arm contact. Pulling. Touching a premium kid.",
      shot: {
        camera: { from: [-8.5, 5, 4], to: [-8, 4.9, 3.4], lookFrom: [-4, 3.8, -1.4], fov: 42 },
        world: ({ time }) => (
          <Court time={time}>
            <Character {...DURT} {...ME_TAG} position={[-4, 0, -1.4]} rotationY={-2.4} face="evil" time={time} rightArmUp={0.45} />
            <Calculator position={[-4.6, 3.3, -0.7]} rotation={[0, -2.4 + Math.PI, 0]} />
          </Court>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={900} color="#7dff8a" label="PREMIUM KID 💎" countStart={0.05} countEnd={0.9} />,
      },
    },
    {
      text: "Plus late fees. Plus one couch. Plus one TV.",
      shot: {
        camera: { from: [-6, 5.2, 5], to: [-6.2, 5.1, 4.4], lookFrom: [-4.2, 4.3, -1], fov: 42 },
        world: ({ time }) => (
          <Court time={time} lawyers={false}>
            <Character {...DURT} {...ME_TAG} position={[-4, 0, -1.4]} rotationY={-2.4} face="evil" time={time} rightArmUp={0.45} />
            <Calculator position={[-4.6, 3.3, -0.7]} rotation={[0, -2.4 + Math.PI, 0]} />
          </Court>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={900} to={4500} color="#7dff8a" label="+ FEES + COUCH + TV 🛋️📺" countStart={0.05} countEnd={0.95} />,
      },
    },
    {
      text: "Six thousand dollars.",
      shot: {
        camera: { from: [0.2, 5, 6.6], to: [0.4, 4.9, 5.4], lookFrom: [1.2, 4, -1.4], fov: 44 },
        world: ({ time }) => (
          <Court time={time}>
            <Character {...BALD} {...MAYOR_TAG} position={[1.2, 0, -1.4]} rotationY={0.2} face="shock" time={time} />
          </Court>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={4500} to={6000} color="#7dff8a" label="HE OWES ME 😈" countStart={0.05} countEnd={0.5} />,
      },
    },
    {
      text: "The mayor checked his wallet. He had eleven dollars.",
      shot: {
        camera: { from: [3.6, 5, 3.8], to: [3.4, 4.9, 3.2], lookFrom: [1.2, 3.8, -1.4], fov: 42 },
        world: ({ time }) => (
          <Court time={time} lawyers={false}>
            <Character {...BALD} {...MAYOR_TAG} position={[1.2, 0, -1.4]} rotationY={0.4} face="sad" time={time} armsForward={0.6} headTilt={0.3} />
            <Box size={[0.6, 0.12, 0.4]} position={[1.45, 2.55, -0.4]} color="#4a2c16" tex="none" />
          </Court>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={11} to={11} color="#ff6b6b" label="HIS WALLET 💀" />,
      },
    },
    {
      text: "The mayor turned red. He walked over and shook my hand. No hard feelings.",
      shot: {
        camera: { from: [-1.4, 5, 7], to: [-1.4, 4.8, 6], lookFrom: [-1.6, 3, -1.4], fov: 48 },
        world: ({ time, dur }) => {
          const g = travel(time, { from: [1.2, 0, -1.4], to: [-2.4, 0, -1.4], start: dur * 0.1, end: dur * 0.6, face: -Math.PI / 2 });
          const shake = time > dur * 0.6 ? 0.6 + 0.15 * Math.sin(time * 16) : 0;
          return (
            <Court time={time} lawyers={false}>
              <Character {...BALD} {...MAYOR_TAG} {...g} face="frown" time={time} armsForward={shake} />
              <Character {...DURT} {...ME_TAG} position={[-4, 0, -1.4]} rotationY={Math.PI / 2} face="neutral" time={time} armsForward={shake} />
            </Court>
          );
        },
        red: 0.35,
      },
    },
    {
      text: "The judge said, That's another two hundred.",
      shot: {
        camera: { from: [3, 7, -3], to: [2.6, 6.8, -3.6], lookFrom: [0, 5.4, -8.3], fov: 44 },
        world: ({ time }) => <Court time={time} lawyers={false} />,
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="JUDGE ⚖️" nameColor="#ffffff" text="That's another $200." top={1100} start={0.15} />
            <CurrencyCounter ctx={ctx} from={6000} to={6200} color="#7dff8a" countStart={0.4} countEnd={0.8} />
          </>
        ),
      },
    },
    {
      text: "He let go. Letting go counts as pulling. Three hundred.",
      shot: {
        camera: { from: [-3.2, 4.8, -5.8], to: [-3.2, 4.7, -5.4], lookFrom: [-3.2, 3.9, -1.4], fov: 46 },
        world: ({ time, dur }) => {
          const hold = 1 - between(time, dur * 0.05, dur * 0.3);
          return (
            <Court time={time} lawyers={false}>
              <Character {...BALD} {...MAYOR_TAG} position={[-2.4, 0, -1.4]} rotationY={-Math.PI / 2} face="shock" time={time} armsForward={0.6 * hold} />
              <Character {...DURT} {...ME_TAG} position={[-4, 0, -1.4]} rotationY={Math.PI / 2} face="grin" time={time} armsForward={0.6 * hold} />
            </Court>
          );
        },
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={6200} to={6500} color="#7dff8a" label="LETTING GO = PULLING" countStart={0.6} countEnd={0.9} />,
      },
    },
    {
      text: "He patted my shoulder to say sorry. Four hundred. I'm a premium shoulder now.",
      shot: {
        camera: { from: [-7.4, 5.6, -5.6], to: [-7, 5.4, -5.2], lookFrom: [-3.2, 3.9, -1.4], fov: 46 },
        world: ({ time, dur }) => (
          <Court time={time} lawyers={false}>
            <Character {...BALD} {...MAYOR_TAG} position={[-2.4, 0, -1.4]} rotationY={-Math.PI / 2} face="sad" time={time} leftArmUp={0.55 + (time < dur * 0.4 ? 0.1 * Math.abs(Math.sin(time * 10)) : 0)} />
            <Character {...DURT} {...ME_TAG} position={[-4, 0, -1.4]} rotationY={0.6} face="grin" time={time} />
          </Court>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={6500} to={6900} color="#7dff8a" label="PREMIUM SHOULDER 💎" countStart={0.3} countEnd={0.6} />,
      },
    },
    {
      text: "He's touched me nine times since breakfast. He can't stop. He's a hugger.",
      shot: {
        camera: { from: [-4, 6.4, 15], to: [-4.2, 6.2, 13.8], lookFrom: [-4.1, 3.8, 2.6], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DURT} {...ME_TAG} position={[-5, 0, 2.6]} rotationY={0.3} face="blank" time={time} />
            <Character {...BALD} {...MAYOR_TAG} position={[-3.2, 0, 2.6]} rotationY={-1.2} face="smile" time={time} armsOut={0.5 + 0.2 * Math.sin(time * 4)} armsForward={0.5} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="TOUCHES TODAY: 9 🫂" color="#ff9ad5" start={0.1} />,
      },
    },
    {
      text: "We bought back the couch. Then we bought his house.",
      shot: {
        camera: { from: [10, 7, 18], to: [8, 6.8, 17], lookFrom: [0, 4, -9.5], fov: 50 },
        world: ({ time }) => (
          <Street time={time} banner="SOLD TO DURT 🏠">
            {[MOM, DURT, DAD].map((l, i) => (
              <Character key={i} {...l} {...(i === 1 ? ME_TAG : {})} position={[-3 + i * 3, 0, 4.6]} rotationY={0} face="grin" time={time + i} rightArmUp={0.9} lift={0.5 * Math.abs(Math.sin(time * 7 + i))} />
            ))}
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="MAYOR'S HOUSE: OURS 🏠" color="#7dff8a" start={0.5} />,
      },
    },
    {
      text: "He lives in our garage now. He pays rent.",
      shot: {
        camera: { from: [-2, 6.4, 15], to: [-2.4, 6.2, 14], lookFrom: [-3, 3, 1], fov: 52 },
        world: ({ time }) => (
          <GarageSet time={time}>
            <Character {...BALD} {...MAYOR_TAG} position={[-4, 0, 5.4]} rotationY={0.2} face="sad" time={time} />
            <Paper position={[-1.2, 4.2, -8.7]} rotation={[0, 0, 0]} text={"RENT\n$500/MO\nNO TOUCHING"} size={[2, 2]} />
          </GarageSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="RENT: $500 🔑" color="#ffe14f" start={0.4} />,
      },
    },
    {
      text: "He still hasn't learned the rule.",
      shot: {
        camera: { from: [1.2, 5.4, 13], to: [1, 5.3, 12.4], lookFrom: [0.7, 3.8, 3], fov: 46 },
        world: ({ time, dur }) => (
          <GarageSet time={time}>
            <Character {...BALD} {...MAYOR_TAG} position={[1.6, 0, 3]} rotationY={-1.5} face="smile" time={time} leftArmUp={between(time, dur * 0.2, dur * 0.6) * 0.6} />
            <Character {...DURT} {...ME_TAG} position={[-0.2, 0, 3]} rotationY={0.5} face="neutral" time={time} />
          </GarageSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={6900} to={7300} color="#7dff8a" label="AGAIN 🫠" countStart={0.6} countEnd={0.9} />,
      },
    },
  ],
};
