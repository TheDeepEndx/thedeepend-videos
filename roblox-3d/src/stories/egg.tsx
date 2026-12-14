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
  timings: [{ start: 0, end: 2.949 }, { start: 3.042, end: 4.865 }, { start: 4.946, end: 9.497 }, { start: 9.648, end: 12.701 }, { start: 12.782, end: 16.567 }, { start: 16.637, end: 19.551 }, { start: 19.621, end: 21.13 }, { start: 21.176, end: 24.125 }, { start: 24.16, end: 27.329 }, { start: 27.353, end: 29.036 }, { start: 29.059, end: 32.194 }, { start: 32.217, end: 33.39 }, { start: 33.737, end: 37.717 }, { start: 38.086, end: 40.572 }, { start: 40.617, end: 42.533 }, { start: 42.592, end: 44.658 }, { start: 44.727, end: 46.573 }, { start: 46.631, end: 50.16 }, { start: 50.195, end: 55.06 }, { start: 55.106, end: 60.749 }, { start: 60.807, end: 63.106 }, { start: 63.14, end: 65.173 }, { start: 65.513, end: 71.724 }, { start: 71.898, end: 73.837 }, { start: 73.919, end: 79.192 }, { start: 79.598, end: 82.106 }, { start: 82.152, end: 84.253 }, { start: 84.288, end: 87.493 }, { start: 87.551, end: 89.501 }, { start: 89.617, end: 93.263 }, { start: 93.309, end: 96.154 }, { start: 96.2, end: 97.825 }, { start: 97.883, end: 100.716 }, { start: 101.052, end: 104.094 }, { start: 104.303, end: 105.383 }, { start: 105.592, end: 108.726 }, { start: 108.877, end: 112.546 }, { start: 112.755, end: 115.135 }, { start: 115.344, end: 117.782 }, { start: 117.898, end: 120.487 }, { start: 120.603, end: 122.658 }, { start: 122.832, end: 127.731 }, { start: 127.882, end: 129.728 }, { start: 129.798, end: 132.619 }, { start: 132.677, end: 135.15 }, { start: 135.22, end: 137.925 }, { start: 138.263, end: 139.424 }, { start: 139.447, end: 140.957 }],
  wordTimes: [[0, 0.128], [0.163, 0.302], [0.372, 0.731], [0.789, 1.045], [1.091, 1.242], [1.289, 1.44], [1.474, 1.498], [1.544, 1.707], [1.765, 1.892], [1.95, 2.009], [2.032, 2.159], [2.194, 2.403], [2.438, 2.949], [3.042, 3.32], [3.344, 3.448], [3.483, 3.553], [3.611, 3.762], [3.82, 3.936], [3.959, 4.075], [4.145, 4.365], [4.423, 4.865], [4.946, 5.108], [5.19, 5.41], [5.457, 5.933], [5.968, 6.072], [6.118, 6.223], [6.269, 6.304], [6.362, 6.641], [6.699, 7.047], [7.117, 7.163], [7.279, 7.605], [7.639, 7.663], [7.755, 8.104], [8.173, 8.429], [8.545, 8.766], [8.847, 9.497], [9.648, 10.008], [10.031, 10.182], [10.217, 10.356], [10.414, 10.82], [10.89, 11.355], [11.424, 11.668], [11.714, 11.749], [11.795, 12.074], [12.155, 12.701], [12.782, 12.898], [12.956, 13.119], [13.165, 13.386], [13.421, 13.676], [13.723, 14.094], [14.152, 14.454], [14.501, 14.628], [14.675, 14.71], [14.756, 15.081], [15.139, 15.244], [15.302, 15.453], [15.511, 15.662], [15.696, 15.882], [15.917, 16.021], [16.056, 16.138], [16.196, 16.567], [16.637, 16.753], [16.823, 16.985], [17.055, 17.252], [17.38, 17.612], [17.658, 17.972], [18.042, 18.274], [18.355, 18.773], [18.808, 18.994], [19.028, 19.11], [19.168, 19.551], [19.621, 19.748], [19.783, 20.039], [20.062, 20.166], [20.201, 20.41], [20.445, 20.526], [20.584, 20.735], [20.782, 21.13], [21.176, 21.269], [21.327, 21.594], [21.629, 21.792], [21.815, 21.861], [21.896, 22.047], [22.093, 22.152], [22.198, 22.488], [22.511, 22.616], [22.674, 22.883], [22.918, 23.382], [23.428, 23.696], [23.742, 23.951], [23.986, 24.125], [24.16, 24.311], [24.381, 24.497], [24.531, 24.74], [24.764, 25.007], [25.054, 25.077], [25.158, 25.483], [25.518, 26.087], [26.134, 26.25], [26.331, 26.517], [26.563, 26.877], [26.923, 27.329], [27.353, 27.422], [27.515, 27.829], [27.91, 28.107], [28.154, 28.258], [28.293, 28.363], [28.386, 28.479], [28.525, 28.665], [28.688, 28.757], [28.781, 29.036], [29.059, 29.187], [29.257, 29.408], [29.454, 29.733], [29.768, 29.791], [29.849, 30.174], [30.244, 30.453], [30.511, 31.114], [31.184, 31.288], [31.346, 31.532], [31.567, 31.66], [31.706, 31.776], [31.846, 32.194], [32.217, 32.275], [32.368, 32.577], [32.612, 32.705], [32.763, 33.39], [33.737, 34.097], [34.132, 34.271], [34.306, 34.84], [34.898, 35.026], [35.095, 35.595], [35.641, 35.757], [35.815, 36.291], [36.649, 36.916], [36.962, 37.16], [37.195, 37.717], [38.086, 38.307], [38.365, 38.655], [38.678, 38.771], [38.83, 38.969], [39.003, 39.096], [39.154, 39.456], [39.492, 39.549], [39.607, 39.851], [39.897, 40.572], [40.617, 40.745], [40.803, 41.186], [41.221, 41.279], [41.325, 41.431], [41.488, 41.558], [41.604, 41.871], [41.894, 41.941], [41.987, 42.08], [42.128, 42.533], [42.592, 42.719], [42.778, 43.253], [43.311, 43.369], [43.416, 43.637], [43.671, 43.81], [43.833, 43.996], [44.019, 44.089], [44.112, 44.286], [44.333, 44.658], [44.727, 44.843], [44.913, 44.948], [45.017, 45.134], [45.157, 45.227], [45.262, 45.307], [45.342, 45.413], [45.435, 45.76], [45.783, 45.853], [45.888, 46.062], [46.109, 46.573], [46.631, 46.724], [46.759, 46.968], [47.026, 47.201], [47.224, 47.328], [47.387, 47.455], [47.503, 47.827], [47.85, 48.129], [48.164, 48.304], [48.339, 48.362], [48.432, 48.826], [48.942, 48.988], [49.07, 49.208], [49.243, 49.314], [49.349, 49.407], [49.429, 49.522], [49.568, 49.661], [49.708, 50.16], [50.195, 50.336], [50.358, 50.462], [50.497, 50.684], [50.73, 50.881], [50.916, 50.963], [51.009, 51.182], [51.205, 51.23], [51.288, 51.728], [51.763, 51.867], [51.937, 52.193], [52.239, 52.309], [52.344, 52.413], [52.448, 53.028], [53.109, 53.225], [53.26, 53.376], [53.4, 53.493], [53.527, 53.69], [53.748, 54.201], [54.27, 54.41], [54.456, 54.48], [54.514, 55.06], [55.106, 55.27], [55.328, 55.78], [55.849, 55.932], [55.99, 56.257], [56.279, 56.373], [56.419, 56.767], [56.791, 56.907], [56.953, 57.035], [57.081, 57.393], [57.417, 57.602], [57.673, 57.87], [57.904, 58.172], [58.206, 58.276], [58.312, 58.672], [58.706, 58.996], [59.03, 59.448], [59.484, 59.612], [59.646, 59.773], [59.809, 60.017], [60.075, 60.749], [60.807, 61.017], [61.063, 61.365], [61.387, 61.457], [61.515, 61.724], [61.77, 61.922], [61.992, 62.224], [62.246, 62.548], [62.572, 62.676], [62.722, 63.106], [63.14, 63.246], [63.291, 63.582], [63.617, 63.745], [63.779, 63.907], [63.965, 64.221], [64.255, 64.371], [64.407, 64.535], [64.569, 65.173], [65.513, 65.594], [65.676, 65.885], [65.943, 66.012], [66.047, 66.07], [66.117, 66.326], [66.384, 66.593], [66.651, 66.883], [66.918, 66.976], [67.011, 67.08], [67.115, 67.278], [67.324, 67.405], [67.452, 67.777], [67.928, 68.218], [68.288, 68.729], [68.787, 69.077], [69.124, 69.182], [69.24, 69.309], [69.368, 69.867], [69.936, 70.215], [70.25, 70.32], [70.378, 70.517], [70.575, 70.807], [70.842, 71.109], [71.155, 71.724], [71.898, 72.734], [72.909, 73.106], [73.234, 73.837], [73.919, 74.139], [74.209, 74.58], [74.662, 74.882], [74.917, 75.138], [75.161, 75.242], [75.289, 75.428], [75.463, 75.683], [75.718, 75.788], [75.823, 76.055], [76.113, 76.519], [76.916, 77.171], [77.218, 77.462], [77.496, 77.74], [77.775, 77.798], [77.833, 78.425], [78.507, 78.623], [78.669, 79.192], [79.598, 79.644], [79.737, 79.83], [79.876, 80.062], [80.12, 80.352], [80.387, 80.434], [80.492, 80.678], [80.77, 81.096], [81.154, 81.525], [81.572, 82.106], [82.152, 82.28], [82.349, 82.373], [82.454, 82.686], [82.709, 82.779], [82.825, 83.011], [83.046, 83.185], [83.22, 83.325], [83.371, 83.441], [83.499, 83.719], [83.754, 84.253], [84.288, 84.416], [84.462, 84.532], [84.567, 84.637], [84.683, 84.892], [84.95, 85.159], [85.205, 85.565], [85.589, 85.681], [85.74, 86.03], [86.088, 86.517], [86.564, 86.692], [86.726, 86.889], [86.959, 87.121], [87.168, 87.493], [87.551, 87.667], [87.736, 87.945], [88.003, 88.329], [88.363, 88.421], [88.468, 88.781], [88.839, 88.897], [88.932, 89.501], [89.617, 89.745], [89.814, 90.232], [90.267, 90.36], [90.418, 90.569], [90.627, 90.685], [90.708, 90.778], [90.813, 91.01], [91.068, 91.243], [91.266, 91.428], [91.475, 91.591], [91.626, 91.811], [91.881, 92.148], [92.183, 92.253], [92.299, 92.334], [92.427, 92.74], [92.787, 93.263], [93.309, 93.46], [93.506, 93.634], [93.727, 94.11], [94.191, 94.598], [94.621, 94.76], [94.807, 94.842], [94.888, 95.109], [95.167, 95.294], [95.341, 95.515], [95.538, 95.631], [95.666, 95.724], [95.77, 96.154], [96.2, 96.304], [96.351, 96.537], [96.56, 96.769], [96.804, 96.955], [96.989, 97.326], [97.361, 97.407], [97.465, 97.825], [97.883, 98.069], [98.104, 98.174], [98.209, 98.371], [98.394, 98.476], [98.51, 98.719], [98.754, 98.847], [98.917, 99.091], [99.126, 99.474], [99.509, 99.648], [99.683, 99.787], [99.811, 100.043], [100.089, 100.716], [101.052, 101.203], [101.249, 101.412], [101.47, 101.702], [101.725, 101.795], [101.83, 102.132], [102.167, 102.236], [102.294, 102.701], [102.817, 103.467], [103.583, 104.094], [104.303, 104.639], [104.686, 104.907], [104.953, 105.383], [105.592, 105.696], [105.742, 105.905], [105.951, 106.044], [106.079, 106.102], [106.149, 106.381], [106.416, 106.462], [106.52, 107.136], [107.379, 107.774], [107.844, 108.064], [108.099, 108.273], [108.343, 108.726], [108.877, 108.993], [109.04, 109.295], [109.33, 109.353], [109.4, 109.922], [109.98, 110.05], [110.143, 110.456], [110.526, 110.955], [111.002, 111.083], [111.153, 111.362], [111.42, 111.524], [111.571, 111.594], [111.629, 111.919], [111.965, 112.546], [112.755, 112.941], [112.999, 113.022], [113.092, 113.579], [113.695, 114.38], [114.589, 115.135], [115.344, 115.471], [115.518, 115.587], [115.622, 115.866], [115.924, 116.156], [116.214, 116.284], [116.342, 116.4], [116.47, 116.679], [116.737, 116.957], [117.015, 117.178], [117.213, 117.468], [117.526, 117.782], [117.898, 118.014], [118.06, 118.2], [118.258, 118.409], [118.467, 118.78], [118.827, 118.92], [118.978, 119.105], [119.128, 119.198], [119.233, 119.465], [119.512, 119.651], [119.697, 119.883], [119.93, 120.487], [120.603, 120.742], [120.835, 121.044], [121.102, 121.439], [121.474, 121.532], [121.578, 121.868], [121.915, 121.985], [122.019, 122.658], [122.832, 122.937], [122.983, 123.25], [123.273, 123.343], [123.378, 123.703], [123.761, 123.923], [123.97, 124.109], [124.156, 124.214], [124.248, 124.33], [124.376, 124.69], [124.713, 124.829], [124.875, 125.084], [125.119, 125.572], [125.746, 125.909], [125.967, 126.048], [126.141, 126.512], [126.547, 126.628], [126.675, 126.698], [126.745, 126.907], [126.965, 127.058], [127.093, 127.162], [127.197, 127.731], [127.882, 128.033], [128.103, 128.382], [128.428, 128.614], [128.649, 128.718], [128.753, 128.8], [128.834, 129.078], [129.136, 129.31], [129.357, 129.728], [129.798, 129.902], [129.961, 130.123], [130.169, 130.471], [130.506, 130.692], [130.738, 130.947], [130.982, 131.238], [131.272, 131.319], [131.365, 131.505], [131.551, 131.748], [131.83, 132.015], [132.05, 132.248], [132.306, 132.619], [132.677, 132.921], [132.956, 133.153], [133.2, 133.269], [133.327, 133.478], [133.525, 133.711], [133.757, 134.175], [134.245, 134.384], [134.407, 134.546], [134.604, 134.686], [134.744, 135.15], [135.22, 135.359], [135.394, 135.591], [135.649, 135.951], [136.009, 136.056], [136.172, 136.334], [136.381, 136.671], [136.752, 136.996], [137.031, 137.077], [137.112, 137.182], [137.217, 137.925], [138.263, 138.658], [138.704, 138.797], [138.855, 139.018], [139.052, 139.111], [139.169, 139.424], [139.447, 139.54], [139.587, 139.668], [139.737, 140.004], [140.063, 140.341], [140.411, 140.689], [140.736, 140.957]],
  post: {
    hook: "My egg never hatched. Then the town wanted $50,000 for it 🥚",
    caption: "My egg finally hatched. Then the town billed us $50,000… 🥚💀 #roblox #robloxstory #inthistown #dinosaur #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "dinosaur", "shorts"],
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
      text: "My best friend's golden retriever already has a job. He makes more money than my dad.",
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
        overlay: (ctx) => <BigLabel ctx={ctx} text="DOG SALARY: $85K 💼" />,
      },
    },
    {
      text: "My egg just sat there, doing nothing. Like my dad.",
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
      text: "My sister tried to sell it online for five dollars. Nobody bought it.",
      shot: {
        camera: { from: [-4.4, 5.8, 16.5], to: [-4.4, 5.5, 14.5], lookFrom: [-4.4, 3.4, 3.6], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...SIS} position={[-2.4, 0, 3.6]} rotationY={-0.6} face="grin" time={time} laugh={1} />
            <Character {...ME} position={[-6.4, 0, 3.6]} rotationY={0.6} face="frown" time={time} armsForward={0.7} />
            <Egg position={[-5.85, 2.35, 4.35]} s={0.85} time={time} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Sis" nameColor="#ff9ad5" text="EGG 4 SALE: $5 🥔" start={0.2} />,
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
      text: "Pickles ate everything. My socks. My homework. My dad's wallet.",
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
      text: "My dad asked why the garage smelled like a zoo. I told him it was his cologne.",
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
            <ChatBubble ctx={{ ...ctx, t: (ctx.t - 0.55) / 0.45 }} name="DURT" nameColor="#ffd23f" text="it's your cologne 🧴" start={0} />
          ),
      },
    },
    {
      text: "But it's really hard to hide a dinosaur who roars at the mailman. We don't get mail anymore. Or a mailman.",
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
      text: "On Monday, he wagged his tail, and our garage door flew across the street. Dad's insurance does not cover dinosaurs.",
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
      text: "A man in a black suit knocked on the door and said, \"That dinosaur belongs to the town. Unless you pay fifty thousand dollars.\"",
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
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Agent" nameColor="#bfbfbf" text="Pay $50,000. Or he is OURS." start={0.45} />,
      },
    },
    {
      text: "\"Cash. By midnight.\"",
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
      text: "Mom cried. Dad checked his bank account and cried harder. My sister started a GoFundMe. For herself.",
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
      text: "I had six hours to find fifty thousand dollars.",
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
      text: "Even the kids who called me Egg Boy. They were selling popcorn.",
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
      text: "He tried a whistle. A laser pointer. A check for a million dollars.",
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
      text: "He closed the cage, got back in his car, and drove away. Then he emailed us a bill for the cage.",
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
      text: "My dad charges kids five dollars to pet him. We're rich now.",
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
      text: "Nobody calls me Egg Boy anymore. They call me sir.",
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
      text: "And my sister already sold it.",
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
