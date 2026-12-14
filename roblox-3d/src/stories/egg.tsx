import { BigLabel, ChatBubble, Flash } from "../engine/Overlays";
import { between } from "../engine/motion";
import type { Story } from "../engine/types";
import { Box, Character, Dog } from "../three/Character";
import type { Look } from "../three/Character";
import { BedroomSet, DawnTownSet, FamilyHomeSet, Paper } from "../three/Sets2";
import { Cake, GarageSet } from "../three/Sets3";
import { Cage, Dino, Egg, Footprint, Truck } from "../three/Sets4";
import { Car } from "../three/World";
import { DAD, DURT, MAX, MOM, SIS } from "./cast";

type V3 = [number, number, number];
const ME = { ...DURT, name: "DURT", nameColor: "#ffd23f" };
const AGENT: Look = { skin: "#e8b98a", shirt: "#111216", pants: "#111216", hair: "slick", hairColor: "#141414", shades: true };
const GUARD: Look = { skin: "#d9a77a", shirt: "#23262e", pants: "#23262e", hair: "none", cap: "#111", shades: true } as Look;
const KIDS: Look[] = [
  { skin: "#f2c79b", shirt: "#ff8a2a", pants: "#2a2a3a", hair: "spiky", hairColor: "#e0b050" },
  { skin: "#8d5a3b", shirt: "#7dff4f", pants: "#1b2f8c", hair: "long", hairColor: "#1a1a1a" },
  { skin: "#e8b98a", shirt: "#4fe3ff", pants: "#3b2a5a", hair: "slick", hairColor: "#5a3418" },
  { skin: "#f2d3b8", shirt: "#ff4fa8", pants: "#2a2a3a", hair: "long", hairColor: "#c8702a" },
];
const MAILMAN: Look = { skin: "#e8b98a", shirt: "#2f5fa8", pants: "#2f5fa8", hair: "none", cap: "#2f5fa8" } as Look;

/** Kitten = tiny grey dog; unicorn = white dog with a horn. */
const Unicorn: React.FC<{ position: V3; rotationY?: number; time: number }> = ({ position, rotationY = 0, time }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <Dog time={time} scale={0.8} fur="#f4f0ff" />
    <mesh position={[0, 1.65, 1.05]} rotation={[0.5, 0, 0]}>
      <coneGeometry args={[0.1, 0.45, 8]} />
      <meshStandardMaterial color="#ffd23f" emissive="#ffb300" emissiveIntensity={0.4} />
    </mesh>
  </group>
);

const Day: React.FC<{ time: number; banner?: string; children?: React.ReactNode }> = ({ time, banner, children }) => (
  <DawnTownSet time={time} sun={1} banner={banner}>
    {children}
  </DawnTownSet>
);
const Night: React.FC<{ time: number; children?: React.ReactNode }> = ({ time, children }) => (
  <DawnTownSet time={time} sun={0}>
    <pointLight position={[0, 9, 10]} intensity={120} distance={40} color="#bcc8ff" />
    {children}
  </DawnTownSet>
);
const Storm: React.FC<{ time: number; children?: React.ReactNode }> = ({ time, children }) => {
  const bolt = (time * 1.3) % 1 < 0.07 ? 1 : 0;
  return (
    <BedroomSet time={time} sun={0}>
      <pointLight position={[1.5, 6, 5]} intensity={55} distance={16} color="#b8c6ff" />
      <pointLight position={[4.5, 6, -6]} intensity={260 * bolt} distance={30} color="#dfe8ff" />
      {children}
    </BedroomSet>
  );
};
/** The night-street standoff: agent, guards, cage, truck, Pickles. */
const Standoff: React.FC<{ time: number; open?: number; sit?: number; dinoTurn?: number; crowd?: boolean; children?: React.ReactNode }> = ({
  time,
  open = 0,
  sit = 0,
  dinoTurn = 0,
  crowd = true,
  children,
}) => (
  <Night time={time}>
    <Truck position={[-16, 0, -3]} />
    <Cage position={[-6, 0, 2]} open={open} rotationY={0.3} />
    {Array.from({ length: 5 }, (_, i) => (
      <Character key={i} {...GUARD} position={[-12 + i * 2.2, 0, 7]} rotationY={0.5} face="neutral" time={time + i} />
    ))}
    <Dino position={[6, 0, -4]} rotationY={-0.6 + dinoTurn} s={2.3} time={time} sit={sit} />
    {crowd
      ? KIDS.map((k, i) => <Character key={i} {...k} position={[12 + i * 2, 0, 6 + (i % 2)]} rotationY={-0.9} face="shock" time={time + i} />)
      : null}
    {children}
  </Night>
);

export const eggStory: Story = {
  id: "Egg",
  title: "The Egg",
  fps: 30,
  loop: true,
  voiceover: "vo/egg.mp3",
  timings: [{ start: 0, end: 2.485 }, { start: 2.531, end: 4.133 }, { start: 4.191, end: 7.465 }, { start: 7.581, end: 10.066 }, { start: 10.182, end: 12.655 }, { start: 12.701, end: 14.385 }, { start: 14.431, end: 15.859 }, { start: 15.906, end: 18.123 }, { start: 18.193, end: 21.327 }, { start: 21.362, end: 22.999 }, { start: 23.034, end: 26.006 }, { start: 26.087, end: 26.958 }, { start: 27.016, end: 30.604 }, { start: 30.942, end: 33.368 }, { start: 33.543, end: 35.4 }, { start: 35.516, end: 37.467 }, { start: 37.618, end: 39.661 }, { start: 39.87, end: 43.945 }, { start: 43.992, end: 46.778 }, { start: 46.871, end: 49.948 }, { start: 50.006, end: 52.235 }, { start: 52.27, end: 54.162 }, { start: 54.208, end: 57.958 }, { start: 58.016, end: 61.035 }, { start: 61.361, end: 64.844 }, { start: 65.018, end: 67.178 }, { start: 67.352, end: 69.581 }, { start: 69.697, end: 73.099 }, { start: 73.273, end: 75.351 }, { start: 75.595, end: 79.693 }, { start: 79.809, end: 82.886 }, { start: 83.06, end: 84.988 }, { start: 85.231, end: 87.147 }, { start: 87.275, end: 90.317 }, { start: 90.561, end: 91.605 }, { start: 91.722, end: 94.531 }, { start: 94.682, end: 97.794 }, { start: 97.968, end: 100.185 }, { start: 100.531, end: 102.76 }, { start: 102.795, end: 104.954 }, { start: 105.163, end: 107.358 }, { start: 107.567, end: 110.005 }, { start: 110.156, end: 112.025 }, { start: 112.048, end: 113.522 }, { start: 113.604, end: 115.008 }, { start: 115.032, end: 117.075 }, { start: 117.133, end: 118.097 }, { start: 118.12, end: 119.153 }],
  wordTimes: [[0, 0.104], [0.139, 0.279], [0.325, 0.534], [0.557, 0.72], [0.755, 0.894], [0.94, 1.08], [1.115, 1.138], [1.184, 1.335], [1.37, 1.474], [1.521, 1.579], [1.614, 1.741], [1.776, 2.009], [2.055, 2.485], [2.531, 2.74], [2.763, 2.856], [2.891, 2.961], [3.007, 3.158], [3.216, 3.32], [3.344, 3.448], [3.483, 3.657], [3.715, 4.133], [4.191, 4.342], [4.389, 4.551], [4.586, 5.085], [5.108, 5.236], [5.283, 5.375], [5.41, 5.433], [5.468, 5.642], [5.677, 5.875], [5.898, 5.921], [6.002, 6.246], [6.269, 6.293], [6.339, 6.536], [6.571, 6.734], [6.769, 6.896], [6.954, 7.465], [7.581, 7.906], [7.93, 8.069], [8.092, 8.231], [8.278, 8.603], [8.626, 8.963], [8.998, 9.172], [9.207, 9.23], [9.276, 9.509], [9.567, 10.066], [10.182, 10.287], [10.345, 10.519], [10.565, 10.751], [10.797, 10.913], [10.948, 10.972], [11.006, 11.273], [11.32, 11.703], [11.738, 11.842], [11.877, 11.97], [12.016, 12.098], [12.156, 12.655], [12.701, 12.829], [12.91, 13.073], [13.131, 13.282], [13.317, 13.503], [13.549, 13.735], [13.77, 13.967], [14.013, 14.385], [14.431, 14.547], [14.594, 14.849], [14.872, 14.977], [15.012, 15.209], [15.232, 15.314], [15.372, 15.511], [15.557, 15.859], [15.906, 16.138], [16.184, 16.254], [16.312, 16.568], [16.614, 16.765], [16.8, 16.846], [16.881, 16.962], [17.009, 17.345], [17.392, 17.543], [17.578, 17.612], [17.647, 18.123], [18.193, 18.355], [18.425, 18.564], [18.599, 18.797], [18.82, 19.064], [19.11, 19.133], [19.203, 19.446], [19.481, 20.12], [20.236, 20.34], [20.41, 20.561], [20.607, 20.909], [20.944, 21.327], [21.362, 21.432], [21.501, 21.734], [21.792, 21.943], [22.001, 22.128], [22.175, 22.244], [22.279, 22.384], [22.442, 22.593], [22.628, 22.697], [22.72, 22.999], [23.034, 23.173], [23.231, 23.347], [23.382, 23.649], [23.684, 23.707], [23.754, 24.009], [24.067, 24.265], [24.311, 24.857], [24.915, 25.019], [25.077, 25.263], [25.298, 25.414], [25.46, 25.553], [25.623, 26.006], [26.087, 26.145], [26.227, 26.412], [26.436, 26.505], [26.552, 26.958], [27.016, 27.341], [27.388, 27.504], [27.539, 27.957], [27.991, 28.096], [28.166, 28.56], [28.595, 28.711], [28.769, 29.222], [29.28, 29.396], [29.454, 29.698], [29.744, 30], [30.151, 30.604], [30.942, 31.186], [31.232, 31.522], [31.546, 31.627], [31.697, 31.836], [31.871, 31.975], [32.033, 32.312], [32.347, 32.405], [32.451, 32.718], [32.765, 33.368], [33.543, 33.682], [33.752, 34.112], [34.135, 34.193], [34.228, 34.332], [34.367, 34.437], [34.471, 34.692], [34.715, 34.773], [34.808, 34.889], [34.947, 35.4], [35.516, 35.667], [35.725, 36.016], [36.039, 36.085], [36.132, 36.375], [36.41, 36.55], [36.573, 36.759], [36.782, 36.851], [36.886, 37.072], [37.119, 37.467], [37.618, 37.745], [37.827, 37.85], [37.92, 38.059], [38.094, 38.163], [38.198, 38.256], [38.291, 38.361], [38.396, 38.721], [38.744, 38.814], [38.86, 39.057], [39.104, 39.661], [39.87, 40.009], [40.067, 40.265], [40.311, 40.485], [40.509, 40.613], [40.671, 40.741], [40.776, 41.124], [41.147, 41.414], [41.449, 41.588], [41.623, 41.646], [41.716, 42.099], [42.25, 42.308], [42.401, 42.552], [42.587, 42.61], [42.668, 42.761], [42.807, 42.993], [43.04, 43.063], [43.109, 43.446], [43.481, 43.945], [43.992, 44.119], [44.154, 44.27], [44.305, 44.502], [44.549, 44.711], [44.735, 44.781], [44.828, 44.99], [45.025, 45.048], [45.106, 45.559], [45.594, 45.687], [45.756, 46.012], [46.058, 46.116], [46.151, 46.221], [46.267, 46.778], [46.871, 47.01], [47.057, 47.335], [47.359, 47.428], [47.486, 47.753], [47.788, 47.881], [47.916, 48.148], [48.171, 48.241], [48.287, 48.357], [48.427, 48.752], [48.775, 48.937], [48.984, 49.158], [49.205, 49.472], [49.506, 49.576], [49.611, 49.948], [50.006, 50.203], [50.273, 50.54], [50.563, 50.621], [50.679, 50.911], [50.958, 51.12], [51.19, 51.422], [51.457, 51.794], [51.828, 51.91], [51.956, 52.235], [52.27, 52.374], [52.42, 52.711], [52.746, 52.862], [52.896, 53.001], [53.059, 53.361], [53.407, 53.512], [53.547, 53.674], [53.721, 54.162], [54.208, 54.278], [54.348, 54.51], [54.568, 54.626], [54.661, 54.684], [54.731, 54.963], [55.009, 55.218], [55.265, 55.509], [55.544, 55.602], [55.636, 55.706], [55.741, 55.892], [55.927, 55.996], [56.043, 56.345], [56.391, 56.623], [56.681, 56.832], [56.879, 57.215], [57.25, 57.32], [57.39, 57.459], [57.494, 57.958], [58.016, 58.713], [58.748, 58.841], [58.876, 59.143], [59.177, 59.247], [59.294, 59.642], [59.688, 59.886], [59.909, 60.153], [60.199, 60.28], [60.327, 60.385], [60.443, 61.035], [61.361, 61.605], [61.674, 62.15], [62.325, 62.603], [62.673, 63.23], [63.346, 63.462], [63.52, 63.799], [63.869, 64.287], [64.322, 64.565], [64.612, 64.844], [65.018, 65.076], [65.192, 65.32], [65.39, 65.61], [65.68, 65.982], [66.017, 66.086], [66.156, 66.353], [66.388, 66.458], [66.527, 66.725], [66.771, 67.178], [67.352, 67.468], [67.549, 67.572], [67.654, 67.897], [67.921, 67.99], [68.014, 68.211], [68.234, 68.385], [68.42, 68.536], [68.571, 68.652], [68.722, 68.977], [69.024, 69.581], [69.697, 69.836], [69.894, 69.964], [69.999, 70.068], [70.115, 70.336], [70.405, 70.626], [70.672, 71.02], [71.044, 71.125], [71.183, 71.473], [71.531, 71.903], [71.938, 72.065], [72.123, 72.321], [72.39, 72.611], [72.657, 73.099], [73.273, 73.377], [73.47, 73.668], [73.714, 74.051], [74.086, 74.144], [74.19, 74.527], [74.597, 74.666], [74.701, 75.351], [75.595, 75.746], [75.816, 76.303], [76.373, 76.477], [76.535, 76.721], [76.779, 76.837], [76.872, 76.942], [76.988, 77.209], [77.279, 77.464], [77.499, 77.65], [77.696, 77.824], [77.871, 78.091], [78.161, 78.474], [78.521, 78.625], [78.683, 78.707], [78.776, 79.136], [79.194, 79.693], [79.809, 79.972], [80.018, 80.135], [80.216, 80.587], [80.703, 81.075], [81.11, 81.249], [81.307, 81.33], [81.377, 81.609], [81.69, 81.853], [81.899, 82.108], [82.143, 82.236], [82.294, 82.352], [82.41, 82.886], [83.06, 83.188], [83.246, 83.432], [83.467, 83.734], [83.792, 83.977], [84.001, 84.384], [84.419, 84.488], [84.558, 84.988], [85.231, 85.487], [85.522, 85.591], [85.626, 85.835], [85.858, 85.951], [86.009, 86.253], [86.288, 86.439], [86.532, 86.718], [86.764, 87.147], [87.275, 87.391], [87.449, 87.646], [87.716, 87.995], [88.018, 88.088], [88.122, 88.436], [88.471, 88.587], [88.645, 89.016], [89.144, 89.632], [89.667, 90.317], [90.561, 90.909], [90.955, 91.211], [91.257, 91.605], [91.722, 91.838], [91.896, 92.093], [92.151, 92.256], [92.302, 92.325], [92.372, 92.616], [92.65, 92.697], [92.743, 93.161], [93.254, 93.626], [93.672, 93.916], [93.962, 94.148], [94.218, 94.531], [94.682, 94.81], [94.856, 95.112], [95.146, 95.17], [95.216, 95.646], [95.773, 95.855], [95.948, 96.238], [96.296, 96.725], [96.807, 96.876], [96.946, 97.318], [97.376, 97.794], [97.968, 98.153], [98.212, 98.235], [98.304, 98.792], [98.873, 99.523], [99.698, 100.185], [100.531, 100.775], [100.81, 100.879], [100.914, 101.146], [101.216, 101.425], [101.471, 101.529], [101.576, 101.622], [101.669, 101.843], [101.901, 102.052], [102.098, 102.249], [102.284, 102.54], [102.586, 102.76], [102.795, 102.888], [102.934, 103.05], [103.097, 103.225], [103.259, 103.468], [103.492, 103.561], [103.596, 103.724], [103.747, 103.817], [103.851, 104.049], [104.072, 104.165], [104.211, 104.386], [104.42, 104.954], [105.163, 105.326], [105.442, 105.674], [105.744, 106.081], [106.115, 106.173], [106.22, 106.557], [106.615, 106.684], [106.719, 107.358], [107.567, 107.66], [107.706, 107.961], [107.985, 108.054], [108.089, 108.391], [108.414, 108.553], [108.6, 108.739], [108.786, 108.844], [108.879, 108.96], [109.018, 109.238], [109.262, 109.331], [109.355, 109.564], [109.598, 110.005], [110.156, 110.341], [110.423, 110.748], [110.783, 111.003], [111.038, 111.108], [111.154, 111.212], [111.247, 111.479], [111.537, 111.688], [111.734, 112.025], [112.048, 112.141], [112.176, 112.361], [112.385, 112.605], [112.652, 112.814], [112.837, 112.884], [112.93, 113.012], [113.046, 113.139], [113.197, 113.522], [113.604, 113.859], [113.894, 114.103], [114.138, 114.207], [114.265, 114.382], [114.428, 114.579], [114.625, 115.008], [115.032, 115.171], [115.206, 115.368], [115.415, 115.577], [115.601, 115.624], [115.705, 115.868], [115.914, 116.181], [116.239, 116.436], [116.471, 116.518], [116.553, 116.622], [116.645, 117.075], [117.133, 117.435], [117.47, 117.551], [117.609, 117.76], [117.795, 117.841], [117.888, 118.097], [118.12, 118.248], [118.294, 118.41], [118.445, 118.7], [118.735, 119.153]],
  post: {
    hook: "In this town, every kid gets a pet egg on their tenth birthday 🥚",
    caption: "The Egg 🥚 Mine never hatched… until it did. #roblox #robloxstory #dinosaur #pet #fyp",
    tags: ["roblox", "robloxstory", "dinosaur", "pet", "shorts"],
  },
  lines: [
    {
      text: "In this town, every kid gets a pet egg on their tenth birthday.",
      shot: {
        camera: { from: [3, 6.2, 12], to: [3, 5.8, 10], lookFrom: [3, 3.6, -0.5], fov: 48 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} dinner={false}>
            <Cake position={[1.2, 3.18, -0.6]} />
            <Egg position={[4.4, 3.18, -0.4]} s={1.1} time={time} />
            <Character {...ME} position={[3, 0, -3.6]} face="grin" time={time} armsOut={0.4} />
            <Character {...MOM} position={[-0.6, 0, -3]} rotationY={0.4} face="smile" time={time} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="10TH BIRTHDAY 🎂" />,
      },
    },
    {
      text: "Mine was the only one that never hatched.",
      shot: {
        camera: { from: [4.6, 4.6, 5.2], to: [4.5, 4.3, 3.8], lookFrom: [4.3, 3.9, -0.4], fov: 40 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} dinner={false}>
            <Egg position={[4.4, 3.18, -0.4]} s={1.1} time={time} />
            <Character {...ME} position={[4.4, 0, -3.4]} face="sad" time={time} headTilt={0.25} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="0 CRACKS 😐" color="#cfcfcf" />,
      },
    },
    {
      text: "I'm Durt Dingus, and for a whole year, I carried a cold gray egg everywhere.",
      shot: {
        camera: { from: [-6, 5.4, 21], to: [2, 5.4, 21], lookFrom: [-6, 3, 5], lookTo: [2, 3, 5], fov: 50 },
        world: ({ time }) => {
          const x = -9 + time * 3.2;
          return (
            <Day time={time}>
              <Character {...ME} position={[x, 0, 5]} rotationY={Math.PI / 2} face="neutral" time={time} walk={time * 8} walkAmount={1} armsForward={0.7} />
              <Egg position={[x + 0.95, 2.35, 5]} s={0.85} time={time} />
            </Day>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="DURT DINGUS" color="#ffd23f" />,
      },
    },
    {
      text: "Everyone else got puppies, kittens, even a tiny unicorn.",
      shot: {
        camera: { from: [0, 5.4, 20], to: [0, 5, 17.5], lookFrom: [0, 2.4, 5], fov: 50 },
        world: ({ time }) => (
          <Day time={time}>
            <Character {...KIDS[0]} position={[-6, 0, 4]} rotationY={0.3} face="grin" time={time} />
            <Dog position={[-4.2, 0, 5]} rotationY={-0.4} time={time} />
            <Character {...KIDS[1]} position={[-0.6, 0, 3.5]} face="grin" time={time + 1} />
            <Dog position={[1, 0, 5]} rotationY={-0.6} time={time + 2} scale={0.6} fur="#8f8f99" />
            <Character {...KIDS[3]} position={[5, 0, 4]} rotationY={-0.3} face="grin" time={time + 2} />
            <Unicorn position={[6.8, 0, 5.4]} rotationY={-0.7} time={time} />
          </Day>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="🐶 🐱 🦄" start={0.1} />,
      },
    },
    {
      text: "My best friend got a golden retriever that can do backflips.",
      shot: {
        camera: { from: [1.4, 5, 18], to: [1.2, 4.7, 16], lookFrom: [0.8, 2.8, 4.5], fov: 50 },
        world: ({ time }) => {
          const flip = (time * 1.1) % 1;
          const up = Math.sin(flip * Math.PI) * 2.6;
          return (
            <Day time={time}>
              <Character {...MAX} position={[-1.5, 0, 4]} rotationY={0.5} face="grin" time={time} rightArmUp={0.8} />
              <group position={[2.6, up, 5]} rotation={[-flip * Math.PI * 2, 0, 0]}>
                <group position={[0, -1, 0]}>
                  <Dog position={[0, 0, 0]} rotationY={-1.2} time={time} fur="#e0b050" />
                </group>
              </group>
            </Day>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="BACKFLIP DOG 🐕" />,
      },
    },
    {
      text: "My egg just sat there, doing nothing.",
      shot: {
        camera: { from: [0.8, 1.6, 9], to: [0.5, 1.4, 7.4], lookFrom: [0, 0.8, 4.5], fov: 38 },
        world: ({ time }) => (
          <Day time={time}>
            <Egg position={[0, 0, 4.5]} s={1.3} time={time} />
          </Day>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="…" color="#cfcfcf" />,
      },
    },
    {
      text: "At school, they called me Egg Boy.",
      shot: {
        camera: { from: [1, 5.2, 18], to: [1, 4.9, 15.5], lookFrom: [1, 3, 4], fov: 50 },
        world: ({ time }) => (
          <Day time={time} banner="SCHOOL">
            <Character {...ME} position={[1, 0, 2.5]} face="sad" time={time} armsForward={0.7} />
            <Egg position={[1, 2.35, 3.45]} s={0.85} time={time} />
            {KIDS.map((k, i) => (
              <Character key={i} {...k} position={[-7 + i * 4 + (i > 1 ? 4 : 0), 0, 5.5]} rotationY={i > 1 ? -0.8 : 0.8} face="grin" time={time + i} laugh={1} armsForward={i % 2 ? 0.8 : 0} />
            ))}
          </Day>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Kids" nameColor="#ff8a2a" text="EGG BOY 🥚😂" start={0.15} />,
      },
    },
    {
      text: "Even my sister said it was probably just a potato.",
      shot: {
        camera: { from: [-4.4, 5.8, 16.5], to: [-4.4, 5.5, 14.5], lookFrom: [-4.4, 3.4, 3.6], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...SIS} position={[-2.4, 0, 3.6]} rotationY={-0.6} face="grin" time={time} laugh={1} />
            <Character {...ME} position={[-6.4, 0, 3.6]} rotationY={0.6} face="frown" time={time} armsForward={0.7} />
            <Egg position={[-5.85, 2.35, 4.35]} s={0.85} time={time} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Sis" nameColor="#ff9ad5" text="it's a potato 🥔" start={0.2} />,
      },
    },
    {
      text: "Then one night, during a huge thunderstorm, my egg started glowing.",
      shot: {
        camera: { from: [1.5, 6, 6], to: [0.6, 5.5, 4.4], lookFrom: [-3.6, 3, -3], fov: 48 },
        world: ({ time, dur }) => (
          <Storm time={time}>
            <Egg position={[-3.6, 2.8, -2.5]} s={1.2} glow={between(time, dur * 0.4, dur * 0.9)} time={time} />
          </Storm>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="⛈️ 2:00 AM" color="#9fd0ff" />,
      },
    },
    {
      text: "A crack ran all the way down the middle.",
      shot: {
        camera: { from: [-3.2, 4.2, 1.2], to: [-3.4, 4, 0.2], lookFrom: [-3.6, 3.6, -2.5], fov: 40, shake: 0.03 },
        world: ({ time, dur }) => (
          <Storm time={time}>
            <Egg position={[-3.6, 2.8, -2.5]} s={1.2} glow={1} crack={between(time, 0, dur * 0.85)} time={time} />
          </Storm>
        ),
      },
    },
    {
      text: "And out climbed a tiny green dinosaur, no bigger than my hand.",
      shot: {
        camera: { from: [-1.4, 4.8, 3.4], to: [-1.8, 4.5, 2.2], lookFrom: [-3.6, 3, -2.5], fov: 44 },
        world: ({ time, dur }) => {
          const k = between(time, 0, dur * 0.5);
          return (
            <Storm time={time}>
              <Dino position={[-3.6, 2.8, -2.3]} rotationY={0.4} s={0.22 + k * 0.08} time={time} roar={Math.max(0, Math.sin(time * 6)) * 0.6} />
              <Character {...ME} position={[0.2, 0, -1.6]} rotationY={-0.9} face="shock" time={time} />
            </Storm>
          );
        },
        overlay: (ctx) => <Flash ctx={ctx} at={0} />,
      },
    },
    {
      text: "I named him Pickles.",
      shot: {
        camera: { from: [-3.2, 3.9, 0.4], to: [-3.3, 3.8, -0.2], lookFrom: [-3.6, 3.2, -2.4], fov: 40 },
        world: ({ time }) => (
          <Storm time={time}>
            <Dino position={[-3.6, 2.8, -2.4]} rotationY={0.2} s={0.3} time={time} />
          </Storm>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="PICKLES 🦖" color="#7dff4f" />,
      },
    },
    {
      text: "Pickles ate everything. My socks. My homework. My dad's TV remote.",
      shot: {
        camera: { from: [-3, 4.8, 13], to: [-3.4, 4.5, 11.4], lookFrom: [-4.6, 2.2, 4.5], fov: 46 },
        world: ({ time, dur }) => {
          const t = time / dur;
          const item = t < 0.4 ? 0 : t < 0.68 ? 1 : 2;
          return (
            <FamilyHomeSet time={time}>
              <Dino position={[-4.6, 0, 5]} rotationY={0.4} s={0.55} time={time} roar={Math.max(0, Math.sin(time * 10))} />
              {item === 0 ? <Box size={[0.5, 0.12, 0.9]} position={[-4.3, 0.1, 6.6]} color="#ffffff" tex="none" /> : null}
              {item === 1 ? <Paper position={[-4.3, 0.08, 6.6]} text="HOMEWORK" size={[1.2, 1.5]} /> : null}
              {item === 2 ? <Box size={[0.4, 0.15, 1]} position={[-4.3, 0.12, 6.6]} color="#151515" tex="none" /> : null}
              <Character {...DAD} position={[-0.8, 0, 3.6]} rotationY={-0.8} face={item === 2 ? "shock" : "neutral"} time={time} />
            </FamilyHomeSet>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text={ctx.t < 0.4 ? "🧦" : ctx.t < 0.68 ? "📚" : "📺"} />,
      },
    },
    {
      text: "Every morning, my room was covered in tiny footprints.",
      shot: {
        camera: { from: [3, 8, 8], to: [2.4, 7.4, 6.6], lookFrom: [0, 0, -1], fov: 50 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0.9}>
            {Array.from({ length: 26 }, (_, i) => (
              <Footprint key={i} position={[-6 + ((i * 2.3) % 12), 0.02, -3 + ((i * 1.7) % 8)]} rotationY={i * 0.8} />
            ))}
            <Character {...ME} position={[2.5, 0, 1.5]} rotationY={-0.6} face="shock" time={time} />
          </BedroomSet>
        ),
      },
    },
    {
      text: "By Friday, he was the size of our couch.",
      shot: {
        camera: { from: [-4, 5.6, 16], to: [-4.4, 5.3, 14], lookFrom: [-7, 2.8, 3], fov: 48 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Dino position={[-7.5, 0, 7.5]} rotationY={0.5} s={1.05} time={time} />
            <Character {...ME} position={[-2.6, 0, 6]} rotationY={-1} face="shock" time={time} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="FRIDAY" />,
      },
    },
    {
      text: "By Sunday, he couldn't fit through the front door.",
      shot: {
        camera: { from: [2, 5.6, 6], to: [2, 5.4, 4], lookFrom: [2, 5, -10], fov: 52, shake: 0.03 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Dino position={[2, 0, -12.5]} s={2.3} time={time} roar={Math.max(0, Math.sin(time * 4)) * 0.5} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="SUNDAY" color="#ff9f2a" />,
      },
    },
    {
      text: "So I hid him in the garage and told nobody.",
      shot: {
        camera: { from: [6, 6, 13], to: [5.4, 5.6, 11], lookFrom: [-1, 2.6, -1], fov: 50 },
        world: ({ time }) => (
          <GarageSet time={time}>
            <Dino position={[-2, 0, -3]} rotationY={0.6} s={2} time={time} sit={1} />
            <Character {...ME} position={[3, 0, 3]} rotationY={-0.2} face="wink" time={time} rightArmUp={0.9} />
          </GarageSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="🤫 SHHH" />,
      },
    },
    {
      text: "My dad asked why the garage smelled like a zoo. I said I was doing a science project.",
      shot: {
        camera: { from: [5, 5.4, 14], to: [4.8, 5.1, 12.2], lookFrom: [4.4, 3.6, 2.5], fov: 46 },
        world: ({ time, dur }) => (
          <FamilyHomeSet time={time}>
            <Character {...DAD} position={[6.6, 0, 2.6]} rotationY={-0.7} face="frown" time={time} />
            <Character {...ME} position={[2.4, 0, 3]} rotationY={0.6} face={time > dur * 0.55 ? "grin" : "neutral"} time={time} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) =>
          ctx.t < 0.55 ? (
            <ChatBubble ctx={ctx} name="Dad" nameColor="#7dff4f" text="Why does the garage smell like a ZOO? 🦓" start={0.05} />
          ) : (
            <ChatBubble ctx={{ ...ctx, t: (ctx.t - 0.55) / 0.45 }} name="DURT" nameColor="#ffd23f" text="science project 🧪" start={0} />
          ),
      },
    },
    {
      text: "But it's really hard to hide a dinosaur who roars at the mailman.",
      shot: {
        camera: { from: [10, 6, 22], to: [9, 5.6, 19.5], lookFrom: [2, 4, 0], fov: 52, shake: 0.04 },
        world: ({ time }) => (
          <Day time={time}>
            <Dino position={[-1, 0, -6]} rotationY={0.5} s={2.4} time={time} roar={Math.min(1, time * 1.5)} />
            <Character {...MAILMAN} position={[6 + time * 2.4, 0, 6]} rotationY={Math.PI / 2} face="shock" time={time} walk={time * 14} walkAmount={1} run />
          </Day>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="ROAAAR 🦖" color="#7dff4f" />,
      },
    },
    {
      text: "On Monday, he wagged his tail, and our garage door flew across the street.",
      shot: {
        camera: { from: [0, 7, 26], to: [0, 6.6, 23], lookFrom: [0, 4, 0], fov: 56 },
        world: ({ time, dur }) => {
          const fly = between(time, dur * 0.35, dur * 0.85);
          return (
            <Day time={time}>
              <Dino position={[-2, 0, -10]} rotationY={Math.PI * 0.85} s={2.4} time={time * 3} />
              <group position={[2 + fly * 6, 3.5 + Math.sin(fly * Math.PI) * 6, -4 + fly * 22]} rotation={[fly * 5, fly * 3, 0]}>
                <Box size={[6, 4, 0.3]} color="#e9e6df" tex="none" />
              </group>
            </Day>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="MONDAY 💥" color="#ff9f2a" />,
      },
    },
    {
      text: "That night, a black car parked outside our house.",
      shot: {
        camera: { from: [10, 4, 18], to: [8, 3.8, 16], lookFrom: [0, 2, 3], fov: 48 },
        world: ({ time, dur }) => (
          <Night time={time}>
            <Car position={[-20 + between(time, 0, dur * 0.8) * 20, 0, 4]} rotationY={Math.PI / 2} color="#0d0d10" shiny />
          </Night>
        ),
      },
    },
    {
      text: "The neighbors were all filming from their windows.",
      shot: {
        camera: { from: [0, 5, 17], to: [0, 4.8, 15], lookFrom: [0, 3, 2], fov: 50 },
        world: ({ time }) => (
          <Night time={time}>
            {KIDS.concat([MOM, DAD]).map((k, i) => (
              <Character key={i} {...k} position={[-10 + i * 4, 0, 1 + (i % 2) * 1.5]} rotationY={0} face="shock" time={time + i} phone />
            ))}
          </Night>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="🔴 LIVE" color="#ff4f4f" />,
      },
    },
    {
      text: "A man in a black suit knocked on the door and said, \"That egg belongs to the town.\"",
      shot: {
        camera: { from: [7.5, 5.8, 2], to: [7, 5.5, 0.8], lookFrom: [2, 4, -8], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} night={0.8}>
            <pointLight position={[2, 6, -6.5]} intensity={60} distance={10} color="#ffe2b0" />
            <Character {...AGENT} position={[2, 0, -9.4]} face="neutral" time={time} />
            <Character {...ME} position={[0, 0, -4]} rotationY={Math.PI - 0.3} time={time} />
            <Character {...MOM} position={[4.2, 0, -4.4]} rotationY={Math.PI + 0.3} time={time} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Agent" nameColor="#bfbfbf" text="That egg belongs to the TOWN." start={0.45} />,
      },
    },
    {
      text: "\"Dinosaurs are against the rules. We're taking him at midnight.\"",
      shot: {
        camera: { from: [2, 5.2, -4.4], to: [2, 5.1, -5.4], lookFrom: [2, 4.7, -9.4], fov: 40 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} night={0.8}>
            <Character {...AGENT} position={[2, 0, -9.4]} face="evil" time={time} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="MIDNIGHT ⏰" color="#ff4f4f" start={0.4} />,
      },
    },
    {
      text: "Mom cried. Dad paced. My sister actually hugged me.",
      shot: {
        camera: { from: [3, 6, 15], to: [3, 5.6, 13], lookFrom: [3, 3.4, 2], fov: 50 },
        world: ({ time, dur }) => (
          <FamilyHomeSet time={time} night={0.8}>
            <Character {...MOM} position={[-1, 0, 2.5]} rotationY={0.4} face="sad" time={time} />
            <Character {...DAD} position={[3 + Math.sin(time * 2.5) * 2, 0, 1]} rotationY={Math.cos(time * 2.5) > 0 ? Math.PI / 2 : -Math.PI / 2} face="frown" time={time} walk={time * 9} walkAmount={1} />
            <Character {...ME} position={[6, 0, 3]} rotationY={-0.6} face="sad" time={time} />
            <Character {...SIS} position={[7.3, 0, 3.6]} rotationY={-1.6} face="sad" time={time} armsForward={time > dur * 0.6 ? 1 : 0} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "I had six hours to save my best friend.",
      shot: {
        camera: { from: [3, 5, 9], to: [2.6, 4.8, 7.6], lookFrom: [0, 4, -1.5], fov: 46 },
        world: ({ time }) => (
          <GarageSet time={time}>
            <Dino position={[-1.5, 0, -3]} rotationY={0.6} s={2} time={time} sit={1} />
            <Character {...ME} position={[1, 0, 1]} rotationY={-0.8} face="sad" time={time} armsForward={1} />
          </GarageSet>
        ),
        overlay: (ctx) => {
          const left = 6 * 3600 - Math.floor(ctx.t * 7);
          const h = Math.floor(left / 3600);
          const m = Math.floor((left % 3600) / 60);
          const s = left % 60;
          return <BigLabel ctx={ctx} text={`⏳ ${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`} color="#ff4f4f" />;
        },
      },
    },
    {
      text: "So I opened the rule book from my tenth birthday.",
      shot: {
        camera: { from: [0.8, 8, 2.8], to: [1.3, 7.6, 1.8], lookFrom: [4.8, 3.4, -5], fov: 48 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0}>
            <pointLight position={[5, 6, -3]} intensity={50} distance={10} color="#ffe2a8" />
            <Paper position={[5, 3.15, -5.4]} text={"RULE BOOK\n📖"} size={[2, 1.4]} />
            <Character {...ME} position={[5, 0, -3.4]} rotationY={Math.PI} time={time} armsForward={0.6} />
          </BedroomSet>
        ),
      },
    },
    {
      text: "And on the very last page, in tiny letters, it said one thing.",
      shot: {
        camera: { from: [5, 9.4, -2.6], to: [5, 8.8, -3.2], lookFrom: [5, 3.15, -4.1], fov: 40 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0}>
            <pointLight position={[5, 6, -3]} intensity={50} distance={10} color="#ffe2a8" />
            <Paper position={[5, 3.15, -5.4]} text={"PAGE 99\n\nrule #1000:"} size={[2, 1.4]} />
          </BedroomSet>
        ),
      },
    },
    {
      text: "\"A pet belongs to whoever it chooses.\"",
      shot: {
        camera: { from: [5, 8.8, -3.2], to: [5, 8.4, -3.6], lookFrom: [5, 3.15, -4.2], fov: 40 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0}>
            <pointLight position={[5, 6, -3]} intensity={50} distance={10} color="#ffe2a8" />
            <Paper position={[5, 3.15, -5.4]} text={"A PET BELONGS TO\nWHOEVER IT CHOOSES."} size={[2, 1.4]} glow />
          </BedroomSet>
        ),
      },
    },
    {
      text: "At midnight, the man in the suit came back with ten guards and a giant cage.",
      shot: {
        camera: { from: [-2, 8, 26], to: [-3, 7.4, 23], lookFrom: [-4, 3, 2], fov: 54 },
        world: ({ time }) => (
          <Standoff time={time} crowd={false}>
            <Character {...AGENT} position={[-2, 0, 7]} rotationY={0.2} face="evil" time={time} />
          </Standoff>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="12:00 AM" color="#ff4f4f" />,
      },
    },
    {
      text: "They had nets, ropes, and a truck big enough for an elephant.",
      shot: {
        camera: { from: [-6, 5, 16], to: [-9, 4.8, 15], lookFrom: [-15, 4, -3], fov: 50 },
        world: ({ time }) => <Standoff time={time} crowd={false} />,
        overlay: (ctx) => <BigLabel ctx={ctx} text="🕸️ 🪢 🚚" start={0.1} />,
      },
    },
    {
      text: "The whole street came outside to watch.",
      shot: {
        camera: { from: [20, 6, 18], to: [18, 5.6, 16], lookFrom: [12, 3, 5], fov: 52 },
        world: ({ time }) => (
          <Standoff time={time}>
            {[MOM, DAD, SIS].map((k, i) => (
              <Character key={i} {...k} position={[16 + i * 2.2, 0, 9]} rotationY={-1.1} face="shock" time={time + i} phone={i === 1} />
            ))}
          </Standoff>
        ),
      },
    },
    {
      text: "Even the kids who called me Egg Boy.",
      shot: {
        camera: { from: [5.5, 5, 11], to: [6.5, 4.8, 10.4], lookFrom: [15, 3.8, 6.5], fov: 46 },
        world: ({ time }) => <Standoff time={time} />,
      },
    },
    {
      text: "The man opened the cage and yelled, \"Pickles, come!\"",
      shot: {
        camera: { from: [-1, 6, 18], to: [-1, 5.6, 16], lookFrom: [-2, 3.5, 2], fov: 52 },
        world: ({ time, dur }) => (
          <Standoff time={time} open={between(time, 0, dur * 0.5)} crowd={false}>
            <Character {...AGENT} position={[-1.5, 0, 6]} rotationY={0.6} face="evil" time={time} rightArmUp={1} />
          </Standoff>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Agent" nameColor="#bfbfbf" text="PICKLES, COME!" start={0.4} />,
      },
    },
    {
      text: "Pickles didn't move.",
      shot: {
        camera: { from: [3, 6.6, 9], to: [3.4, 6.4, 8], lookFrom: [6, 6, -3], fov: 44 },
        world: ({ time }) => <Standoff time={time} open={1} crowd={false} />,
      },
    },
    {
      text: "He held out a bucket of steaks. Pickles didn't even look.",
      shot: {
        camera: { from: [-2, 5.4, 16], to: [-1, 5.1, 14], lookFrom: [2, 3.4, 1], fov: 50 },
        world: ({ time, dur }) => (
          <Standoff time={time} open={1} crowd={false} dinoTurn={time > dur * 0.5 ? 1.6 : 0}>
            <Character {...AGENT} position={[1, 0, 4]} rotationY={1} face="grin" time={time} armsForward={1} />
            <Box size={[1, 0.9, 1]} position={[2.4, 2.7, 4.6]} color="#b3262f" tex="none" />
          </Standoff>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="🥩🥩🥩" />,
      },
    },
    {
      text: "He tried a whistle. A laser pointer. A squeaky toy.",
      shot: {
        camera: { from: [0, 5.2, 15], to: [0.6, 5, 13.4], lookFrom: [2, 3.2, 1], fov: 48 },
        world: ({ time }) => (
          <Standoff time={time} open={1} crowd={false} dinoTurn={1.6}>
            <Character {...AGENT} position={[1, 0, 4]} rotationY={1} face="frown" time={time} rightArmUp={0.8} />
            <mesh position={[3 + Math.sin(time * 5) * 1.5, 0.05, 6 + Math.cos(time * 4)]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.18, 12]} />
              <meshBasicMaterial color="#ff2020" toneMapped={false} />
            </mesh>
          </Standoff>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text={ctx.t < 0.33 ? "🎵" : ctx.t < 0.66 ? "🔴" : "🧸"} />,
      },
    },
    {
      text: "Then I whispered, \"Pickles, sit.\"",
      shot: {
        camera: { from: [9.8, 5, 11.5], to: [9.6, 4.9, 10.4], lookFrom: [9, 4.4, 4], fov: 42 },
        world: ({ time }) => (
          <Standoff time={time} open={1} crowd={false}>
            <Character {...ME} position={[9, 0, 4]} rotationY={0.2} face="neutral" time={time} />
          </Standoff>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="DURT" nameColor="#ffd23f" text="Pickles… sit." start={0.2} />,
      },
    },
    {
      text: "And the ground shook as he sat down right behind me.",
      shot: {
        camera: { from: [10, 6, 22], to: [10, 5.6, 19], lookFrom: [8, 4.5, 0], fov: 50, shake: 0.08 },
        world: ({ time, dur }) => (
          <Standoff time={time} open={1} crowd={false} sit={between(time, 0, dur * 0.5)}>
            <Character {...ME} position={[9, 0, 5]} rotationY={0} face="grin" time={time} />
          </Standoff>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="💥 THUD" />,
      },
    },
    {
      text: "The man went pale and read the rule out loud himself.",
      shot: {
        camera: { from: [1.4, 5, 9], to: [1.2, 4.9, 8], lookFrom: [1, 4.4, 4], fov: 42 },
        world: ({ time }) => (
          <Standoff time={time} open={1} crowd={false} sit={1}>
            <Character {...AGENT} position={[1, 0, 4]} rotationY={0.1} face="shock" time={time} armsForward={0.6} />
            <Paper position={[1.1, 3.2, 5.2]} rotation={[-0.3, 0, 0]} text="RULE BOOK" size={[1.4, 1]} />
          </Standoff>
        ),
      },
    },
    {
      text: "\"A pet belongs to whoever it chooses.\"",
      shot: {
        camera: { from: [1.1, 4.4, 11.8], to: [1.1, 4.3, 11.2], lookFrom: [1.1, 2.1, 5.2], fov: 40 },
        world: ({ time }) => (
          <Standoff time={time} open={1} crowd={false} sit={1}>
            <Paper position={[1.1, 3.2, 5.2]} rotation={[-0.3, 0, 0]} text={"A PET BELONGS TO\nWHOEVER IT CHOOSES."} size={[2, 1.4]} glow />
          </Standoff>
        ),
      },
    },
    {
      text: "He closed the cage, got back in his car, and drove away.",
      shot: {
        camera: { from: [4, 5, 20], to: [4, 4.8, 18], lookFrom: [0, 2.5, 4], fov: 52 },
        world: ({ time, dur }) => (
          <Night time={time}>
            <Dino position={[6, 0, -4]} rotationY={-0.6} s={2.3} time={time} sit={1} />
            <Character {...ME} position={[9, 0, 5]} face="grin" time={time} />
            <Car position={[0 - between(time, dur * 0.3, dur) * 30, 0, 4]} rotationY={-Math.PI / 2} color="#0d0d10" shiny />
          </Night>
        ),
      },
    },
    {
      text: "Now Pickles walks me to school every morning.",
      shot: {
        camera: { from: [-4, 6, 22], to: [4, 6, 22], lookFrom: [-4, 4, 4], lookTo: [4, 4, 4], fov: 52 },
        world: ({ time }) => {
          const x = -8 + time * 3.4;
          return (
            <Day time={time} banner="SCHOOL">
              <Character {...ME} position={[x + 2.5, 0, 6]} rotationY={Math.PI / 2} face="grin" time={time} walk={time * 8} walkAmount={1} />
              <Dino position={[x - 2, 0, 3]} rotationY={Math.PI / 2} s={2.2} time={time} walk={time * 5} />
            </Day>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="BEST FRIEND 🦖" color="#7dff4f" />,
      },
    },
    {
      text: "The whole school wants to be my friend.",
      shot: {
        camera: { from: [0, 6, 20], to: [0, 5.6, 17.5], lookFrom: [0, 3.5, 3], fov: 52 },
        world: ({ time }) => (
          <Day time={time} banner="SCHOOL">
            <Dino position={[-5, 0, -2]} rotationY={0.5} s={2.2} time={time} />
            <Character {...ME} position={[0, 0, 4]} face="grin" time={time} />
            {KIDS.map((k, i) => (
              <Character key={i} {...k} position={[-6 + i * 3.5 + (i > 1 ? 2 : 0), 0, 7]} rotationY={i > 1 ? -0.6 : 0.6} face="grin" time={time + i} rightArmUp={0.6 + Math.sin(time * 8 + i) * 0.3} />
            ))}
          </Day>
        ),
      },
    },
    {
      text: "Nobody calls me Egg Boy anymore.",
      shot: {
        camera: { from: [0.6, 5, 9], to: [0.4, 4.8, 7.8], lookFrom: [0, 4.2, 4], fov: 42 },
        world: ({ time }) => (
          <Day time={time} banner="SCHOOL">
            <Character {...ME} position={[0, 0, 4]} face="grin" time={time} shades />
          </Day>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="EGG BOY ❌" color="#ff4f4f" />,
      },
    },
    {
      text: "But last night, I found something weird in the garage.",
      shot: {
        camera: { from: [6, 6, 13], to: [5.2, 5.6, 11], lookFrom: [-1, 2.6, -1], fov: 50 },
        world: ({ time }) => (
          <GarageSet time={time}>
            <Dino position={[-3, 0, -3]} rotationY={0.6} s={2} time={time} sit={1} />
            <Character {...ME} position={[4 - time * 0.8, 0, 4]} rotationY={-2.4} face="neutral" time={time} walk={time * 7} walkAmount={1} />
          </GarageSet>
        ),
      },
    },
    {
      text: "Pickles had laid an egg.",
      shot: {
        camera: { from: [1.6, 3.4, 4.6], to: [1.4, 3.2, 3.8], lookFrom: [0.2, 1.2, 0.2], fov: 44 },
        world: ({ time }) => (
          <GarageSet time={time}>
            <Dino position={[-3, 0, -3]} rotationY={0.6} s={2} time={time} sit={1} />
            <Egg position={[0.2, 0, 0.2]} s={1.3} color="#8fbf6a" time={time} />
          </GarageSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="🥚 ?!" />,
      },
    },
    {
      text: "And it's already glowing.",
      shot: {
        camera: { from: [0.9, 1.8, 3.4], to: [0.7, 1.6, 2.8], lookFrom: [0.2, 1, 0.2], fov: 40 },
        world: ({ time, dur }) => (
          <GarageSet time={time}>
            <Egg position={[0.2, 0, 0.2]} s={1.3} color="#8fbf6a" glow={between(time, 0, dur * 0.6)} time={time} />
          </GarageSet>
        ),
      },
    },
  ],
};
