import type React from "react";
import { BigLabel, ChatBubble, CurrencyCounter } from "../engine/Overlays";
import { between, travel } from "../engine/motion";
import type { Story } from "../engine/types";
import { Box, Character, TextPlane } from "../three/Character";
import type { Look } from "../three/Character";
import { LobbySet } from "../three/Sets";
import { BedroomSet, ComputerDesk, DawnTownSet, FamilyHomeSet, Paper } from "../three/Sets2";
import { ClassroomSet, PriceRing, StairsSet } from "../three/Sets5";
import { Car } from "../three/World";
import { BRO, DAD, DURT, MAX, MOM, SIS } from "./cast";

type V3 = [number, number, number];
const ME_TAG = { name: "DURT", nameColor: "#ffd23f" };
const GUEST_TAG = { name: "GUEST #4012", nameColor: "#bdbdbd" };
const RENEW: Look = {
  skin: "#f0c9a0",
  shirt: "#5b2a86",
  pants: "#2a1840",
  hair: "slick",
  hairColor: "#1a1a1a",
  print: "RENEW",
  printColor: "#7dff8a",
  shoes: "#111111",
  name: "MR. RENEW 🔁",
  nameColor: "#c48bff",
};
const TEACHER: Look = { skin: "#e8b98a", shirt: "#c86a3a", pants: "#4a3a2a", hair: "long", hairColor: "#9a9a9a", name: "MS. ROLL", nameColor: "#ffd9a0" };

/** Floating price screen (like a little UI pop-up in the world). */
const Price: React.FC<{ text: string; position: V3; w?: number; h?: number; bg?: string; color?: string; rotY?: number }> = ({
  text,
  position,
  w = 3.2,
  h = 0.9,
  bg = "#1c2a4a",
  color = "#7dff8a",
  rotY = 0,
}) => <TextPlane text={text} position={position} rotation={[0, rotY, 0]} width={w} height={h} color={color} bg={bg} />;

const Street: React.FC<{ time: number; sun?: number; children?: React.ReactNode }> = ({ time, sun = 1, children }) => (
  <DawnTownSet time={time} sun={sun} cars={false}>
    {children}
  </DawnTownSet>
);

const Home: React.FC<{ time: number; children?: React.ReactNode }> = ({ time, children }) => <FamilyHomeSet time={time}>{children}</FamilyHomeSet>;

const Office: React.FC<{ time: number; owner?: string; children?: React.ReactNode }> = ({ time, owner = "RENEW CO. 🔁", children }) => (
  <>
    <LobbySet time={time} />
    <pointLight position={[-4, 8, -14]} intensity={260} distance={28} color="#ffe6c0" />
    <ambientLight intensity={0.35} />
    <TextPlane text={owner} position={[-6, 9, -30.4]} width={9} height={1.6} color="#ffd23f" bg="#1a120c" />
    {children}
  </>
);

const Bank: React.FC = () => (
  <group position={[0, 0, -4]}>
    <Box size={[14, 11, 1]} position={[0, 5.5, 0]} color="#d9d2c0" tex="concrete" />
    {[-4, 0, 4].map((x) => (
      <Box key={x} size={[1, 9, 1]} position={[x, 4.5, 1]} color="#f2efe8" tex="marble" />
    ))}
    <TextPlane text="TOWN BANK 🏦" position={[0, 9.6, 0.6]} width={7} height={1.2} color="#ffd23f" bg="#1c2a4a" />
  </group>
);

/** A wide street establishing camera. */
const WIDE = { from: [0, 6.6, 16] as V3, to: [0, 6, 13.5] as V3, lookFrom: [0, 3, 2] as V3, fov: 50 };

export const subscriptionStory: Story = {
  id: "Subscription",
  title: "Free Trial",
  fps: 30,
  loop: true,
  voiceover: "vo/subscription.mp3",
  timings: [{ start: 0, end: 1.823 }, { start: 2.032, end: 5.956 }, { start: 6.049, end: 8.371 }, { start: 8.417, end: 11.181 }, { start: 11.215, end: 14.002 }, { start: 14.095, end: 16.347 }, { start: 16.393, end: 20.446 }, { start: 20.492, end: 23.743 }, { start: 23.824, end: 27.4 }, { start: 27.729, end: 30.492 }, { start: 30.736, end: 32.791 }, { start: 33.174, end: 36.402 }, { start: 36.727, end: 40.697 }, { start: 40.848, end: 43.914 }, { start: 44.239, end: 46.456 }, { start: 46.63, end: 49.243 }, { start: 49.359, end: 52.261 }, { start: 52.435, end: 55.697 }, { start: 55.756, end: 58.147 }, { start: 58.194, end: 61.572 }, { start: 61.63, end: 64.138 }, { start: 64.469, end: 68.01 }, { start: 68.068, end: 71.574 }, { start: 71.609, end: 72.491 }, { start: 72.608, end: 75.185 }, { start: 75.231, end: 78.459 }, { start: 78.517, end: 79.562 }, { start: 79.643, end: 82.917 }, { start: 82.952, end: 85.39 }, { start: 85.436, end: 87.085 }, { start: 87.131, end: 90.092 }, { start: 90.127, end: 92.24 }, { start: 92.286, end: 94.004 }, { start: 94.34, end: 97.01 }, { start: 97.184, end: 98.81 }, { start: 98.984, end: 101.678 }, { start: 101.712, end: 103.837 }, { start: 103.895, end: 106.078 }, { start: 106.206, end: 109.259 }, { start: 109.317, end: 111.442 }, { start: 111.5, end: 114.367 }, { start: 114.402, end: 116.387 }, { start: 116.446, end: 117.792 }],
  wordTimes: [[0, 0.104], [0.139, 0.267], [0.313, 0.604], [0.639, 0.964], [0.998, 1.08], [1.126, 1.149], [1.196, 1.823], [2.032, 2.171], [2.229, 2.612], [2.647, 2.717], [2.798, 2.972], [3.042, 3.262], [3.309, 3.46], [3.483, 3.506], [3.553, 3.901], [4.017, 4.214], [4.238, 4.261], [4.307, 4.609], [4.632, 4.702], [4.748, 4.807], [4.853, 5.039], [5.085, 5.306], [5.341, 5.41], [5.445, 5.619], [5.654, 5.956], [6.049, 6.177], [6.246, 6.548], [6.594, 6.734], [6.792, 6.873], [6.896, 6.966], [7.001, 7.268], [7.314, 7.663], [7.721, 7.86], [7.906, 8.022], [8.081, 8.162], [8.208, 8.371], [8.417, 8.557], [8.603, 8.673], [8.707, 8.777], [8.812, 8.975], [9.009, 9.392], [9.439, 9.601], [9.625, 9.741], [9.776, 9.822], [9.845, 9.915], [9.938, 10.089], [10.124, 10.368], [10.414, 10.507], [10.565, 10.797], [10.844, 11.181], [11.215, 11.332], [11.378, 11.668], [11.738, 11.773], [11.854, 11.958], [12.005, 12.284], [12.342, 12.458], [12.493, 12.852], [12.922, 13.189], [13.212, 13.317], [13.352, 13.561], [13.607, 14.002], [14.095, 14.327], [14.362, 14.629], [14.664, 14.722], [14.791, 14.931], [14.977, 15.151], [15.174, 15.395], [15.441, 15.662], [15.708, 15.906], [15.929, 15.987], [16.034, 16.347], [16.393, 16.463], [16.51, 16.637], [16.684, 16.707], [16.742, 17.183], [17.206, 17.253], [17.322, 17.462], [17.508, 17.845], [17.868, 17.972], [18.019, 18.042], [18.089, 18.216], [18.251, 18.356], [18.39, 18.553], [18.599, 18.797], [18.843, 19.075], [19.133, 19.226], [19.261, 19.389], [19.435, 19.505], [19.54, 19.737], [19.784, 19.807], [19.842, 20.446], [20.492, 20.69], [20.724, 21.073], [21.108, 21.142], [21.212, 21.317], [21.375, 21.642], [21.676, 21.723], [21.758, 22.083], [22.106, 22.234], [22.292, 22.373], [22.419, 22.652], [22.675, 23.116], [23.197, 23.371], [23.418, 23.743], [23.824, 23.894], [23.952, 24.149], [24.184, 24.428], [24.474, 24.532], [24.579, 24.66], [24.707, 24.904], [24.95, 25.276], [25.368, 25.624], [25.67, 26.1], [26.181, 26.413], [26.448, 26.669], [26.727, 26.889], [26.913, 26.936], [26.982, 27.4], [27.729, 27.81], [27.868, 27.95], [27.973, 28.251], [28.286, 28.333], [28.356, 28.426], [28.449, 28.646], [28.681, 28.727], [28.762, 28.832], [28.878, 29.308], [29.691, 29.842], [29.923, 29.947], [30.028, 30.492], [30.736, 30.899], [30.945, 31.409], [31.525, 31.63], [31.676, 31.967], [32.013, 32.106], [32.141, 32.164], [32.21, 32.791], [33.174, 33.685], [33.859, 34.44], [34.567, 34.881], [34.939, 35.299], [35.392, 35.693], [35.74, 35.891], [35.914, 35.937], [35.972, 36.402], [36.727, 37.029], [37.272, 37.377], [37.423, 37.516], [37.551, 37.702], [37.725, 37.795], [37.841, 38.015], [38.062, 38.457], [38.84, 38.956], [39.002, 39.2], [39.234, 39.443], [39.525, 39.629], [39.71, 39.931], [39.978, 40.256], [40.303, 40.697], [40.848, 40.918], [41.011, 41.487], [41.812, 41.87], [41.963, 42.102], [42.183, 42.346], [42.381, 42.683], [42.764, 42.927], [42.973, 43.171], [43.205, 43.426], [43.472, 43.914], [44.239, 44.424], [44.483, 44.564], [44.622, 44.854], [44.889, 45.109], [45.168, 45.644], [45.922, 46.456], [46.63, 46.712], [46.77, 47.025], [47.072, 47.304], [47.327, 47.408], [47.455, 47.594], [47.652, 47.722], [47.78, 48.105], [48.314, 48.581], [48.627, 49.243], [49.359, 49.452], [49.51, 49.661], [49.707, 49.777], [49.812, 49.974], [50.009, 50.346], [50.415, 50.601], [50.647, 50.798], [50.833, 51.042], [51.077, 51.298], [51.344, 51.495], [51.53, 51.797], [51.832, 51.855], [51.901, 52.261], [52.435, 52.493], [52.586, 52.853], [52.888, 53.283], [53.492, 53.608], [53.666, 53.771], [53.829, 53.898], [53.968, 54.142], [54.177, 54.27], [54.339, 54.56], [54.618, 54.769], [54.827, 55.14], [55.187, 55.256], [55.291, 55.697], [55.756, 55.872], [55.941, 56.069], [56.115, 56.266], [56.324, 56.522], [56.568, 56.638], [56.684, 56.893], [56.94, 57.16], [57.218, 57.346], [57.381, 57.543], [57.59, 57.718], [57.764, 58.147], [58.194, 58.461], [58.507, 58.751], [58.797, 58.96], [59.006, 59.401], [59.436, 59.506], [59.552, 59.831], [59.854, 59.947], [59.993, 60.434], [60.469, 60.667], [60.69, 60.713], [60.759, 60.957], [60.992, 61.177], [61.212, 61.572], [61.63, 61.758], [61.804, 61.874], [61.897, 61.944], [61.99, 62.06], [62.106, 62.246], [62.28, 62.304], [62.35, 62.478], [62.513, 62.617], [62.675, 63.035], [63.07, 63.139], [63.198, 63.302], [63.36, 63.476], [63.534, 63.674], [63.732, 64.138], [64.469, 64.701], [64.748, 65.015], [65.073, 65.119], [65.2, 65.328], [65.351, 65.421], [65.456, 65.7], [65.723, 65.793], [65.839, 66.489], [66.536, 66.768], [66.849, 67.035], [67.093, 67.418], [67.464, 68.01], [68.068, 68.312], [68.347, 68.532], [68.567, 68.869], [68.916, 68.985], [69.032, 69.461], [69.531, 69.902], [69.937, 70.03], [70.065, 70.228], [70.251, 70.274], [70.309, 70.878], [70.947, 71.087], [71.145, 71.574], [71.609, 71.714], [71.772, 71.795], [71.853, 72.12], [72.19, 72.491], [72.608, 72.933], [72.967, 73.176], [73.235, 73.397], [73.455, 73.606], [73.641, 73.687], [73.745, 74.059], [74.105, 74.291], [74.349, 74.57], [74.616, 74.767], [74.79, 74.825], [74.86, 75.185], [75.231, 75.44], [75.475, 75.87], [75.916, 76.125], [76.172, 76.648], [76.683, 76.938], [77.008, 77.391], [77.484, 77.658], [77.727, 78.041], [78.087, 78.459], [78.517, 78.575], [78.668, 78.865], [78.888, 79.005], [79.039, 79.109], [79.155, 79.562], [79.643, 79.759], [79.806, 79.991], [80.049, 80.374], [80.421, 80.7], [80.758, 81.036], [81.106, 81.303], [81.338, 81.396], [81.443, 81.837], [81.872, 81.965], [82.023, 82.255], [82.29, 82.453], [82.488, 82.557], [82.604, 82.65], [82.708, 82.917], [82.952, 83.196], [83.254, 83.741], [83.788, 84.136], [84.171, 84.345], [84.38, 84.542], [84.577, 84.821], [84.868, 84.972], [85.042, 85.39], [85.436, 85.541], [85.599, 85.959], [86.017, 86.168], [86.214, 86.307], [86.353, 86.678], [86.736, 87.085], [87.131, 87.247], [87.317, 87.688], [87.746, 87.897], [87.944, 88.025], [88.083, 88.315], [88.362, 88.478], [88.524, 88.919], [88.966, 89.267], [89.349, 89.465], [89.534, 89.558], [89.627, 89.918], [89.941, 90.092], [90.127, 90.219], [90.266, 90.335], [90.37, 90.719], [90.753, 90.858], [90.916, 90.997], [91.055, 91.404], [91.45, 91.555], [91.613, 91.694], [91.729, 91.914], [91.949, 92.24], [92.286, 92.507], [92.553, 92.797], [92.82, 92.925], [92.971, 93.319], [93.354, 93.563], [93.586, 94.004], [94.34, 94.677], [94.746, 95.129], [95.153, 95.35], [95.385, 95.617], [95.675, 95.849], [95.884, 95.965], [96.023, 96.256], [96.29, 96.558], [96.592, 97.01], [97.184, 97.324], [97.382, 97.684], [97.707, 97.765], [97.823, 97.974], [97.997, 98.067], [98.113, 98.345], [98.392, 98.81], [98.984, 99.1], [99.147, 99.344], [99.367, 99.414], [99.46, 99.866], [99.89, 100.075], [100.11, 100.18], [100.226, 100.296], [100.366, 100.667], [100.702, 100.981], [101.004, 101.097], [101.155, 101.329], [101.364, 101.422], [101.457, 101.678], [101.712, 101.817], [101.875, 102.072], [102.107, 102.188], [102.223, 102.595], [102.618, 102.757], [102.792, 102.873], [102.931, 103.245], [103.268, 103.419], [103.454, 103.523], [103.558, 103.837], [103.895, 104.034], [104.069, 104.116], [104.162, 104.336], [104.359, 104.429], [104.452, 104.603], [104.627, 105.079], [105.126, 105.509], [105.544, 105.66], [105.73, 106.078], [106.206, 106.345], [106.391, 106.461], [106.496, 106.751], [106.786, 106.879], [106.902, 107.25], [107.285, 107.39], [107.436, 107.68], [107.715, 107.808], [107.843, 108.191], [108.261, 108.365], [108.423, 108.551], [108.586, 108.655], [108.702, 108.911], [108.934, 109.259], [109.317, 109.514], [109.561, 109.712], [109.747, 109.944], [109.99, 110.06], [110.118, 110.548], [110.571, 110.745], [110.803, 110.966], [111.012, 111.082], [111.14, 111.442], [111.5, 111.755], [111.802, 112.034], [112.08, 112.138], [112.173, 112.336], [112.37, 112.672], [112.707, 112.893], [112.916, 112.963], [113.021, 113.206], [113.264, 113.45], [113.508, 113.729], [113.787, 113.961], [113.996, 114.019], [114.054, 114.367], [114.402, 114.518], [114.565, 114.611], [114.669, 114.913], [114.948, 115.285], [115.354, 115.459], [115.505, 115.749], [115.807, 116.086], [116.144, 116.387], [116.446, 116.62], [116.666, 116.817], [116.852, 117.096], [117.142, 117.247], [117.305, 117.792]],
  post: {
    hook: "Everything Here Is A Subscription. Even MY Name.",
    caption: "Everything Here Is A Subscription. Even MY Name. 💀 #roblox #robloxstory #inthistown #subscription #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "subscription", "shorts"],
  },
  lines: [
    {
      text: "In this town, everything is a subscription.",
      shot: {
        camera: WIDE,
        world: ({ time }) => (
          <Street time={time}>
            <Price text="HOUSE $899/mo" position={[-7, 7.5, -6]} w={3.6} />
            <Price text="SKY $1.99/mo" position={[5, 10, -8]} w={3.4} />
            <Price text="SIDEWALK $3.99/mo" position={[3.5, 1.2, 5.5]} w={4} />
            <Character {...DURT} {...ME_TAG} position={[0, 0, 3]} face="neutral" time={time} />
            <Character {...MAX} position={[-4, 0, 2]} rotationY={0.4} face="frown" time={time + 1} phone />
            <Character {...SIS} position={[4, 0, 1.5]} rotationY={-0.4} face="frown" time={time + 2} phone />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="EVERYTHING = SUBSCRIPTION 💳" color="#7dff8a" start={0.35} />,
      },
    },
    {
      text: "My toothbrush is four ninety nine a month. Miss a payment, and it only cleans the front teeth.",
      shot: {
        camera: { from: [-0.94, 5.01, 10.62], to: [-0.22, 4.97, 10.46], lookFrom: [-2.4, 4.1, 2.6], fov: 44 },
        world: ({ time, dur }) => (
          <Home time={time}>
            <Character {...DURT} {...ME_TAG} position={[-2.4, 0, 2.6]} rotationY={0.25} face={time > dur * 0.45 ? "grin" : "neutral"} time={time} rightArmUp={0.55} />
            <Box size={[0.15, 0.9, 0.15]} position={[-1.6, 4.15, 3.3]} rotation={[0, 0, 0.6]} color="#3fa9ff" tex="none" />
            <Price text="TOOTHBRUSH $4.99/mo" position={[-0.2, 6.2, 2.6]} w={4} />
          </Home>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="FRONT TEETH ONLY 🦷" color="#ffffff" start={0.5} />,
      },
    },
    {
      text: "My parents pay for the family plan. I'm not on it.",
      shot: {
        camera: { from: [0, 5.6, 14], to: [0, 5.3, 12.4], lookFrom: [0, 3.4, 2.4], fov: 48 },
        world: ({ time, dur }) => (
          <Home time={time}>
            <Character {...MOM} position={[-1.2, 0, 2]} face="smile" time={time} armsForward={0.5} />
            <Character {...DAD} position={[1.2, 0, 2]} face="smile" time={time + 1} armsForward={0.5} />
            <Paper position={[0, 4.4, 3]} rotation={[0, 0, 0]} text={"FAMILY PLAN\nMOM ✅ DAD ✅\nDOG ✅"} size={[2.2, 1.4]} />
            <Character {...DURT} {...ME_TAG} position={[5.4, 0, 3.4]} rotationY={-0.6} face={time > dur * 0.55 ? "sad" : "neutral"} time={time} />
          </Home>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="DURT ❌" color="#ff5a5a" start={0.6} />,
      },
    },
    {
      text: "I'm on the free trial. I've been on the free trial for eleven years.",
      shot: {
        camera: { from: [0.87, 4.64, 8.14], to: [0.82, 4.53, 8.15], lookFrom: [0, 3.3, 0], fov: 44 },
        world: ({ time }) => (
          <Home time={time}>
            <Character {...DURT} {...ME_TAG} position={[0, 0, 0]} face="neutral" time={time} />
            <Price text="FREE TRIAL: DAY 4,015" position={[0, 6.4, 0]} w={4.4} bg="#2f9a4f" color="#ffffff" />
          </Home>
        ),
      },
    },
    {
      text: "I'm Durt. I had sixty one dollars, saved from mowing lawns.",
      shot: {
        camera: { from: [5, 5, 12], to: [4.4, 4.8, 11], lookFrom: [0, 3, 3], fov: 48 },
        world: ({ time }) => {
          const g = travel(time, { from: [-4, 0, 3], to: [3, 0, 3], start: 0, end: 3.5 });
          return (
            <Street time={time}>
              <Character {...DURT} {...ME_TAG} {...g} face="grin" time={time} armsForward={0.7} />
              <group position={[g.position[0] + 1.6, 0, 3]}>
                <Box size={[1.4, 0.7, 1]} position={[0, 0.55, 0]} color="#d6342f" tex="none" round={0.1} />
                <Box size={[0.12, 1.6, 0.12]} position={[-0.8, 1.3, 0]} rotation={[0, 0, 0.6]} color="#222" tex="none" />
              </group>
            </Street>
          );
        },
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={61} label="MY SAVINGS" color="#7dff8a" countStart={0.4} countEnd={0.85} />,
      },
    },
    {
      text: "Every month, a man named Mister Renew comes to collect.",
      shot: {
        camera: { from: [-5, 5, 13], to: [-4.4, 4.8, 12], lookFrom: [0, 3.2, 2], fov: 48 },
        world: ({ time, dur }) => {
          const g = travel(time, { from: [10, 0, 3], to: [1.2, 0, 3], start: 0, end: dur * 0.8 });
          return (
            <Street time={time}>
              <Character {...RENEW} {...g} face="grin" time={time} phone />
              <Character {...DURT} {...ME_TAG} position={[-1.4, 0, 3]} rotationY={Math.PI / 2} face="frown" time={time} />
            </Street>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="MR. RENEW 🔁" color="#c48bff" start={0.35} />,
      },
    },
    {
      text: "He has a tablet, a big smile, and a pen that never runs out. The pen is also a subscription.",
      shot: {
        camera: { from: [1.49, 4.7, 8.04], to: [1.35, 4.6, 8.07], lookFrom: [0, 4.1, 0], fov: 44 },
        world: ({ time, dur }) => (
          <Street time={time}>
            <Character {...RENEW} position={[0, 0, 0]} face="grin" time={time} phone />
            {time > dur * 0.6 ? <Price text="PEN $2.99/mo" position={[1.6, 5.8, 0.4]} w={2.8} /> : null}
          </Street>
        ),
      },
    },
    {
      text: "One Monday, I was walking to school, and my shoes stopped. Mid step.",
      shot: {
        camera: { from: [8, 4.8, 9], to: [7.4, 4.6, 8.4], lookFrom: [0, 3, 1], fov: 48 },
        world: ({ time, dur }) => {
          const stopAt = dur * 0.62;
          const tt = Math.min(time, stopAt);
          return (
            <Street time={time}>
              <Character {...DURT} {...ME_TAG} position={[-4 + tt * 1.6, 0, 1]} rotationY={Math.PI / 2} walk={tt * 7} walkAmount={1} face={time > stopAt ? "shock" : "neutral"} time={time} />
            </Street>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="MONDAY 📅" color="#ffd23f" start={0.05} />,
      },
    },
    {
      text: "A little screen on my shoe said, Shoes Premium. Nine ninety nine a month.",
      shot: {
        camera: { from: [2.24, 1.83, 7.83], to: [2.08, 1.73, 7.89], lookFrom: [0, 0.9, 0], fov: 44 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...DURT} {...ME_TAG} position={[0, 0, 0]} rotationY={0.3} face="shock" time={time} />
            <Price text={"SHOES PREMIUM\n$9.99/mo"} position={[1.5, 1.1, 1]} w={2} h={0.95} bg="#111111" />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="SHOES PREMIUM 👟" color="#7dff8a" start={0.45} />,
      },
    },
    {
      text: "I was standing in the middle of the road. So I paid.",
      shot: {
        camera: { from: [0, 8, 18], to: [0, 7.4, 16], lookFrom: [0, 2.4, 2], fov: 50 },
        world: ({ time, dur }) => (
          <Street time={time}>
            <Character {...DURT} {...ME_TAG} position={[0, 0, 4.5]} face="shock" time={time} />
            <Car position={[-17 + between(time, 0, dur * 0.7) * 11, 0, 4.5]} rotationY={Math.PI / 2} color="#d6342f" />
          </Street>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={61} to={51.01} cents label="MY SAVINGS" color="#ff7a7a" countStart={0.6} countEnd={0.85} />,
      },
    },
    {
      text: "At school, the stairs had a paywall.",
      shot: {
        camera: { from: [0, 6.5, 16], to: [0, 6.2, 14], lookFrom: [0, 4, -4], fov: 52 },
        world: ({ time }) => (
          <StairsSet time={time}>
            <Character {...DURT} {...ME_TAG} position={[1.2, 0, 3]} rotationY={Math.PI} face="shock" time={time} />
            <Character {...BRO} position={[-3, 0, 4]} rotationY={Math.PI - 0.3} face="frown" time={time + 1} />
          </StairsSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="PAYWALL 🔒" color="#ff5a5a" start={0.4} />,
      },
    },
    {
      text: "Stairs Plus. Forty nine ninety nine a month.",
      shot: {
        camera: { from: [-3, 6.6, 6], to: [-2.6, 6.8, 5], lookFrom: [0, 7.6, -1], fov: 46 },
        world: ({ time }) => <StairsSet time={time} />,
        overlay: (ctx) => <BigLabel ctx={ctx} text="$49.99/MONTH 💀" color="#ffd23f" top={1350} start={0.5} />,
      },
    },
    {
      text: "Or you can take the free ramp. The free ramp is three miles long.",
      shot: {
        camera: { from: [4, 5, 9], to: [4.6, 5, 8], lookFrom: [9, 4, 0], fov: 48 },
        world: ({ time }) => (
          <StairsSet time={time}>
            <Character {...DURT} {...ME_TAG} position={[6.4, 0, 1.6]} rotationY={0.9} face="frown" time={time} />
          </StairsSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="3 MILES 🥵" color="#ffffff" start={0.6} />,
      },
    },
    {
      text: "I paid. I had one dollar and three cents left.",
      shot: {
        camera: { from: [-1.2, 4.7, 8.09], to: [-1.02, 4.61, 8.12], lookFrom: [0, 4.1, 0], fov: 44 },
        world: ({ time }) => (
          <StairsSet time={time} paywall>
            <Character {...DURT} {...ME_TAG} position={[0, 0, 0]} face="sad" time={time} />
          </StairsSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={51.01} to={1.03} cents label="MY SAVINGS" color="#ff7a7a" countStart={0.1} countEnd={0.55} />,
      },
    },
    {
      text: "Then my teacher called roll. Durt?",
      shot: {
        camera: { from: [4, 6, 12], to: [3.6, 5.8, 11], lookFrom: [-2, 3.2, -2], fov: 50 },
        world: ({ time }) => (
          <ClassroomSet time={time}>
            <Character {...TEACHER} position={[-6, 0, -4]} face="neutral" time={time} rightArmUp={0.4} />
            <Character {...DURT} {...ME_TAG} position={[0, 0, 0]} rotationY={Math.PI} face="neutral" time={time} />
            <Character {...SIS} position={[-5, 0, 0]} rotationY={Math.PI} face="neutral" time={time + 1} />
            <Character {...MAX} position={[5, 0, 0]} rotationY={Math.PI} face="neutral" time={time + 2} />
          </ClassroomSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="MS. ROLL" nameColor="#ffd9a0" text="Durt?" start={0.55} />,
      },
    },
    {
      text: "A screen popped up over my head. Name expired.",
      shot: {
        camera: { from: [0.74, 5, 8.17], to: [0.68, 5, 8.17], lookFrom: [0, 5, 0], fov: 46 },
        world: ({ time, dur }) => (
          <ClassroomSet time={time}>
            <Character {...DURT} {...ME_TAG} position={[0, 0, 0]} face="shock" time={time} />
            {time > dur * 0.15 ? <Price text="NAME EXPIRED ❌" position={[0, 6.9, 0.2]} w={3.8} bg="#b3261e" color="#ffffff" /> : null}
          </ClassroomSet>
        ),
      },
    },
    {
      text: "To keep the name Durt, it's one hundred ninety nine dollars a month.",
      shot: {
        camera: { from: [-3.6, 5.6, 6], to: [-3.2, 5.4, 5.4], lookFrom: [0, 5.2, 0], fov: 46 },
        world: ({ time }) => (
          <ClassroomSet time={time}>
            <Character {...DURT} {...ME_TAG} position={[0, 0, 0]} face="frown" time={time} />
            <Price text={"NAME: DURT\n$199/mo"} position={[0, 7, 0.2]} w={3.4} h={1.4} bg="#1c2a4a" />
          </ClassroomSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="$199/MONTH 💀" color="#ff5a5a" start={0.55} />,
      },
    },
    {
      text: "I couldn't pay. So now my name is Guest four thousand and twelve.",
      shot: {
        camera: { from: [0, 6, 13], to: [0, 5.6, 11.6], lookFrom: [0, 3.6, 0], fov: 48 },
        world: ({ time, dur }) => (
          <ClassroomSet time={time} board={time > dur * 0.4 ? "WELCOME GUEST #4012" : "ROLL CALL 📋"}>
            <Character {...DURT} {...(time > dur * 0.4 ? GUEST_TAG : ME_TAG)} position={[0, 0, 0]} rotationY={Math.PI} face="sad" time={time} />
            <Character {...SIS} position={[-5, 0, 0]} rotationY={Math.PI + 0.6} face="grin" time={time + 1} />
            <Character {...MAX} position={[5, 0, 0]} rotationY={Math.PI - 0.6} face="grin" time={time + 2} laugh={1} />
          </ClassroomSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="GUEST #4012" color="#bdbdbd" start={0.55} />,
      },
    },
    {
      text: "My own mom calls me Guest now. She says it's easier.",
      shot: {
        camera: { from: [-2, 5.6, 14], to: [-2, 5.2, 12], lookFrom: [-2, 3.4, 2.6], fov: 48 },
        world: ({ time }) => (
          <Home time={time}>
            <Character {...MOM} position={[0.2, 0, 2.6]} rotationY={-0.8} face="smile" time={time} armsForward={0.4} />
            <Character {...DURT} {...GUEST_TAG} position={[-4.4, 0, 2.6]} rotationY={0.8} face="sad" time={time} />
          </Home>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="MOM" nameColor="#d9a0ff" text="Dinner's ready, Guest! 🍝" start={0.1} />,
      },
    },
    {
      text: "Mister Renew just smiled and tapped his tablet. Have a nice day, Guest.",
      shot: {
        camera: { from: [-1.54, 4.72, 8.03], to: [-1.37, 4.61, 8.07], lookFrom: [0, 4.1, 0], fov: 44 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...RENEW} position={[0, 0, 0]} face="evil" time={time} phone />
          </Street>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="MR. RENEW 🔁" nameColor="#c48bff" text="Have a nice day, Guest 😁" start={0.55} />,
      },
    },
    {
      text: "So how do you beat a man who charges you for your own name?",
      shot: {
        camera: { from: [0, 1.6, 7], to: [0, 1.8, 6], lookFrom: [0, 4.4, 0], fov: 50 },
        world: ({ time }) => (
          <Street time={time} sun={0.3}>
            <Character {...DURT} {...GUEST_TAG} position={[0, 0, 0]} face="frown" time={time} />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="HOW? 🤔" color="#ffd23f" start={0.5} />,
      },
    },
    {
      text: "That night, I read the terms and conditions. All four thousand pages.",
      shot: {
        camera: { from: [3, 6, 10], to: [2.6, 5.8, 9], lookFrom: [-1, 3, -1], fov: 50 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0}>
            <pointLight position={[2, 7, 5]} intensity={220} distance={30} color="#ffe6c0" />
            <Character {...DURT} {...GUEST_TAG} position={[1.2, 0, 0.5]} rotationY={-0.5} face="neutral" time={time} armsForward={0.6} />
            {Array.from({ length: 14 }, (_, i) => (
              <Box key={i} size={[1.4, 0.32, 1.8]} position={[-1.4 + (i % 2) * 0.05, 0.16 + i * 0.33, 0]} color={i % 2 ? "#ffffff" : "#f2f2f2"} tex="none" />
            ))}
            <Price text="TERMS & CONDITIONS" position={[-1.4, 5.4, 0]} w={3.6} bg="#ffffff" color="#1a1a1a" />
          </BedroomSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="4,000 PAGES 📜" color="#ffffff" start={0.55} />,
      },
    },
    {
      text: "Page three thousand and nine. Anyone can start a subscription. For anything.",
      shot: {
        camera: { from: [0, 4.48, 8.19], to: [0, 4.27, 8.2], lookFrom: [0, 3.2, 0], fov: 42 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0}>
            <pointLight position={[2, 7, 5]} intensity={220} distance={30} color="#ffe6c0" />
            <Paper position={[0, 4, 0]} rotation={[0, 0, 0]} text={"PAGE 3,009\nANYONE CAN START\nA SUBSCRIPTION.\nFOR ANYTHING."} size={[2.6, 2]} />
          </BedroomSet>
        ),
      },
    },
    {
      text: "So I started one.",
      shot: {
        camera: { from: [5.5, 5, 4.5], to: [5, 4.9, 4], lookFrom: [0, 3.4, -0.6], fov: 48 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0}>
            <pointLight position={[2, 7, 5]} intensity={220} distance={30} color="#ffe6c0" />
            <ComputerDesk position={[0, 0, -1.6]} screen="NEW SUBSCRIPTION +" screenColor="#7dff8a" time={time} />
            <Character {...DURT} {...GUEST_TAG} position={[0, 0, 0.6]} rotationY={Math.PI + 0.3} face="evil" time={time} armsForward={0.8} />
          </BedroomSet>
        ),
      },
    },
    {
      text: "Standing within ten feet of Durt. Four ninety nine a minute.",
      shot: {
        camera: { from: [0, 8.5, 11], to: [0, 8, 10], lookFrom: [0, 1.5, 2], fov: 50 },
        world: ({ time }) => (
          <Street time={time}>
            <PriceRing position={[0, 0, 2]} r={3.2} label="$4.99/MIN" />
            <Character {...DURT} {...ME_TAG} position={[0, 0, 2]} face="grin" time={time} armsOut={0.5} />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="NEAR DURT = $4.99/MIN" color="#7dff8a" start={0.35} />,
      },
    },
    {
      text: "Free trial, three seconds. Auto renew. No cancel button.",
      shot: {
        camera: { from: [0, 4.61, 8.19], to: [0, 4.43, 8.2], lookFrom: [0, 3.3, 0], fov: 44 },
        world: ({ time, dur }) => (
          <BedroomSet time={time} sun={0}>
            <pointLight position={[2, 7, 5]} intensity={220} distance={30} color="#ffe6c0" />
            <Paper
              position={[0, 4.2, 0]}
              rotation={[0, 0, 0]}
              text={["FREE TRIAL: 3 SEC", "FREE TRIAL: 3 SEC\nAUTO RENEW ✅", "FREE TRIAL: 3 SEC\nAUTO RENEW ✅\nCANCEL ❌"][time < dur * 0.4 ? 0 : time < dur * 0.62 ? 1 : 2]}
              size={[2.8, 2]}
            />
          </BedroomSet>
        ),
      },
    },
    {
      text: "I learned from the best.",
      shot: {
        camera: { from: [-1.13, 4.69, 8.11], to: [-1.06, 4.55, 8.12], lookFrom: [0, 3.3, 0], fov: 44 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0}>
            <pointLight position={[2, 7, 5]} intensity={220} distance={30} color="#ffe6c0" />
            <Character {...DURT} {...GUEST_TAG} position={[0, 0, 0]} face="wink" time={time} />
          </BedroomSet>
        ),
      },
    },
    {
      text: "The next morning, Mister Renew came to collect. He walked right up to me.",
      shot: {
        camera: { from: [7, 5.4, 12], to: [6.4, 5.2, 11], lookFrom: [0, 3, 2], fov: 48 },
        world: ({ time, dur }) => {
          const g = travel(time, { from: [10, 0, 2], to: [1.4, 0, 2], start: dur * 0.2, end: dur * 0.85 });
          return (
            <Street time={time}>
              <PriceRing position={[0, 0, 2]} r={3.2} />
              <Character {...DURT} {...GUEST_TAG} position={[-0.6, 0, 2]} rotationY={Math.PI / 2} face="neutral" time={time} />
              <Character {...RENEW} {...g} face="grin" time={time} phone />
            </Street>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="NEXT MORNING ☀️" color="#ffd23f" start={0.05} />,
      },
    },
    {
      text: "Three seconds. Ding. Your free trial has ended.",
      shot: {
        camera: { from: [5.12, 4.97, 8.78], to: [5.2, 4.89, 8.73], lookFrom: [0.6, 4, 2], fov: 46 },
        world: ({ time, dur }) => (
          <Street time={time}>
            <PriceRing position={[0, 0, 2]} r={3.2} />
            <Character {...DURT} {...GUEST_TAG} position={[-0.6, 0, 2]} rotationY={Math.PI / 2} face={time > dur * 0.4 ? "evil" : "neutral"} time={time} />
            <Character {...RENEW} position={[1.4, 0, 2]} rotationY={-Math.PI / 2} face="grin" time={time} phone />
            {time > dur * 0.35 ? <Price text="⏰ TRIAL ENDED" position={[1.4, 6.4, 2]} w={3.4} bg="#b3261e" color="#ffffff" rotY={0.5} /> : null}
          </Street>
        ),
      },
    },
    {
      text: "He laughed. Then his tablet beeped.",
      shot: {
        camera: { from: [1.54, 4.72, 8.03], to: [1.35, 4.6, 8.07], lookFrom: [0, 4.1, 0], fov: 44 },
        world: ({ time, dur }) => (
          <Street time={time}>
            <Character {...RENEW} position={[0, 0, 0]} face={time > dur * 0.45 ? "shock" : "grin"} laugh={time < dur * 0.4 ? 1 : 0} time={time} phone />
            {time > dur * 0.45 ? <Price text="-$4.99 📉" position={[1.4, 6, 0.4]} w={2.6} bg="#b3261e" color="#ffffff" /> : null}
          </Street>
        ),
      },
    },
    {
      text: "He ran. But my shoes have Premium now. So I followed him.",
      shot: {
        camera: { from: [0, 6, 16], to: [0, 5.8, 15], lookFrom: [0, 3, 3], fov: 52 },
        world: ({ time, dur }) => {
          const r = travel(time, { from: [-1, 0, 3], to: [14, 0, 3], start: 0, end: dur, run: true });
          const d = travel(time, { from: [-9, 0, 3], to: [8, 0, 3], start: dur * 0.3, end: dur, run: true });
          return (
            <Street time={time}>
              <Character {...RENEW} {...r} face="shock" time={time} phone />
              <Character {...DURT} {...GUEST_TAG} {...d} face="grin" time={time} />
              <PriceRing position={[d.position[0], 0, 3]} r={3.2} />
            </Street>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="PREMIUM SHOES 👟💨" color="#7dff8a" start={0.4} />,
      },
    },
    {
      text: "To the bank. To his car. To his front door.",
      shot: {
        camera: { from: [5, 5.4, 13], to: [4.6, 5.2, 12], lookFrom: [0, 3.4, 0], fov: 50 },
        world: ({ time, dur }) => {
          const step = time < dur * 0.28 ? 0 : time < dur * 0.6 ? 1 : 2;
          return (
            <Street time={time}>
              {step === 0 ? <Bank /> : null}
              {step === 1 ? <Car position={[1.6, 0, 0]} rotationY={0.3} color="#5b2a86" /> : null}
              {step === 2 ? <Price text="RENEW'S HOUSE 🏠" position={[0, 7.2, -4]} w={4.4} bg="#5b2a86" color="#ffffff" /> : null}
              <Character {...RENEW} position={[-1.4, 0, 2.4]} rotationY={0.4} face="shock" time={time} phone />
              <Character {...DURT} {...GUEST_TAG} position={[1.4, 0, 3.6]} rotationY={-0.5} face="grin" time={time} />
              <PriceRing position={[1.4, 0, 3.6]} r={3.2} />
            </Street>
          );
        },
      },
    },
    {
      text: "Every minute, his tablet beeped again.",
      shot: {
        camera: { from: [-1.54, 4.72, 8.03], to: [-1.35, 4.6, 8.07], lookFrom: [0, 4.1, 0], fov: 44 },
        world: ({ time }) => (
          <Street time={time} sun={0.6}>
            <Character {...RENEW} position={[0, 0, 0]} face="sad" time={time} phone headTilt={0.2} />
          </Street>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={499} label="RENEW OWES DURT" color="#7dff8a" countStart={0.05} countEnd={0.95} />,
      },
    },
    {
      text: "By midnight, Mister Renew owed me seven thousand dollars.",
      shot: {
        camera: { from: [4, 4.8, 9], to: [3.6, 4.6, 8.2], lookFrom: [0, 3.2, 1], fov: 48 },
        world: ({ time }) => (
          <Street time={time} sun={0}>
            <PriceRing position={[1.4, 0, 1.6]} r={3.2} />
            <Character {...RENEW} position={[-1, 0, 1]} rotationY={0.6} face="sad" time={time} phone />
            <Character {...DURT} {...GUEST_TAG} position={[1.4, 0, 1.6]} rotationY={-0.6} face="grin" time={time} />
          </Street>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={499} to={7000} label="MIDNIGHT 🌙" color="#7dff8a" countStart={0.2} countEnd={0.9} />,
      },
    },
    {
      text: "By Friday, he owed me ninety thousand.",
      shot: {
        camera: { from: [0, 4.83, 8.17], to: [0, 4.75, 8.17], lookFrom: [0, 4.1, 0], fov: 44 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...DURT} {...GUEST_TAG} position={[0, 0, 0]} face="grin" time={time} rightArmUp={0.9} />
          </Street>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={7000} to={90000} label="FRIDAY 📅" color="#7dff8a" countStart={0.15} countEnd={0.85} />,
      },
    },
    {
      text: "He tried to cancel. There is no cancel button. He taught me that.",
      shot: {
        camera: { from: [5, 5, -4.5], to: [4.6, 4.9, -5.2], lookFrom: [0, 3.9, -12], fov: 46 },
        world: ({ time, dur }) => (
          <Office time={time}>
            <group position={[0, 0, -12]}>
              <Character {...RENEW} position={[0, 0, 0]} face={time > dur * 0.35 ? "shock" : "frown"} time={time} phone />
              <Price text={time > dur * 0.35 ? "CANCEL ❌ NOT AVAILABLE" : "CANCEL?"} position={[0.4, 6.4, 0.8]} w={3.6} bg="#111111" color="#ff5a5a" rotY={-0.3} />
            </group>
          </Office>
        ),
      },
    },
    {
      text: "He sold his tablet. Then his car. Then the pen.",
      shot: {
        camera: { from: [0, 6, 14], to: [0, 5.6, 12.6], lookFrom: [0, 3.2, 1], fov: 50 },
        world: ({ time, dur }) => {
          const step = time < dur * 0.32 ? 0 : time < dur * 0.62 ? 1 : 2;
          return (
            <Street time={time}>
              {step === 1 ? <Car position={[4, 0, 1]} rotationY={-0.4} color="#5b2a86" /> : null}
              <Character {...RENEW} position={[-2, 0, 2]} rotationY={0.3} face="sad" time={time} phone={step === 0} />
              <TextPlane text={["TABLET: SOLD", "CAR: SOLD", "PEN: SOLD"][step]} position={[1, 6.2, 2]} width={3} height={0.9} color="#ffffff" bg="#c41e1e" />
            </Street>
          );
        },
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={90000} to={2} label="RENEW'S BANK ACCOUNT" color="#ff7a7a" countStart={0.1} countEnd={0.95} />,
      },
    },
    {
      text: "Then he sold the whole subscription company. To me.",
      shot: {
        camera: { from: [4, 5, 0], to: [3.6, 5, -1], lookFrom: [-2, 4, -14], fov: 52 },
        world: ({ time, dur }) => {
          const mine = time > dur * 0.62;
          return (
            <Office time={time} owner={mine ? "DURT CO. 🏢" : "RENEW CO. 🔁"}>
              <Character {...RENEW} position={[-3, 0, -12]} rotationY={0.6} face="sad" time={time} armsForward={0.7} />
              <Character {...DURT} {...(mine ? ME_TAG : GUEST_TAG)} position={[0.4, 0, -11]} rotationY={-0.6} face="grin" time={time} rightArmUp={mine ? 1 : 0} />
              <Paper position={[-1.4, 4, -11.2]} rotation={[0, 0.3, 0]} text={"DEED\nRENEW CO.\n➡️ DURT"} size={[1.4, 1.1]} />
            </Office>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="NEW CEO: DURT 🏢" color="#ffd23f" start={0.65} />,
      },
    },
    {
      text: "Now the stairs are free. The shoes are free. My name is Durt again.",
      shot: {
        camera: { from: [6, 6, 12], to: [5.4, 6.4, 10.6], lookFrom: [0, 4, -4], fov: 50 },
        world: ({ time, dur }) => {
          const up = between(time, dur * 0.15, dur);
          return (
            <StairsSet time={time} paywall={false}>
              <Character {...DURT} {...ME_TAG} position={[0, 0.9 * up * 6, 2 - up * 7.6]} rotationY={Math.PI} walk={time * 7} walkAmount={up > 0 && up < 1 ? 1 : 0} face="grin" time={time} />
              {[BRO, SIS, MAX].map((k, i) => (
                <Character key={i} {...k} position={[[-6, 6, -7][i], 0, [4, 4, 1][i]]} rotationY={Math.PI} face="grin" time={time + i} />
              ))}
            </StairsSet>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="FREE ✅" color="#7dff8a" start={0.1} />,
      },
    },
    {
      text: "Mom still calls me Guest. That one's on her.",
      shot: {
        camera: { from: [2, 5.4, 12], to: [1.8, 5.1, 10.6], lookFrom: [-2, 3.4, 2.6], fov: 48 },
        world: ({ time }) => (
          <Home time={time}>
            <Character {...MOM} position={[0.2, 0, 2.6]} rotationY={-0.8} face="smile" time={time} armsForward={0.4} />
            <Character {...DURT} {...ME_TAG} position={[-4.4, 0, 2.6]} rotationY={0.8} face="neutral" time={time} />
          </Home>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="MOM" nameColor="#d9a0ff" text="Morning, Guest! ☕" start={0.05} />,
      },
    },
    {
      text: "Mister Renew is still standing next to me. Four ninety nine a minute.",
      shot: {
        camera: { from: [-5, 5.4, 12], to: [-4.4, 5.2, 11], lookFrom: [0, 3.2, 2], fov: 48 },
        world: ({ time }) => (
          <Street time={time}>
            <PriceRing position={[0, 0, 2]} r={3.2} />
            <Character {...DURT} {...ME_TAG} position={[-0.8, 0, 2]} rotationY={0.3} face="grin" time={time} />
            <Character {...RENEW} position={[1.2, 0, 2]} rotationY={-0.3} face="sad" time={time} phone />
          </Street>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={4.99} cents label="EVERY MINUTE" color="#7dff8a" countStart={0.4} countEnd={0.9} />,
      },
    },
    {
      text: "If he walks away, my shoes follow him.",
      shot: {
        camera: { from: [0, 5.6, 15], to: [0, 5.4, 14], lookFrom: [0, 3, 2], fov: 50 },
        world: ({ time, dur }) => {
          const r = travel(time, { from: [1.2, 0, 2], to: [8, 0, 2], start: 0, end: dur * 0.8 });
          const d = travel(time, { from: [-0.8, 0, 2], to: [6, 0, 2], start: dur * 0.15, end: dur * 0.95 });
          return (
            <Street time={time}>
              <Character {...RENEW} {...r} face="frown" time={time} phone />
              <Character {...DURT} {...ME_TAG} {...d} face="grin" time={time} />
              <PriceRing position={[d.position[0], 0, 2]} r={3.2} />
            </Street>
          );
        },
      },
    },
    {
      text: "Your free trial has ended.",
      shot: {
        camera: { from: [0.75, 4.7, 8.14], to: [0.68, 4.61, 8.16], lookFrom: [0, 4.1, 0], fov: 44 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...DURT} {...ME_TAG} position={[0, 0, 0]} face="evil" time={time} />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="⏰ FREE TRIAL ENDED" color="#ff5a5a" start={0.2} />,
      },
    },
  ],
};
