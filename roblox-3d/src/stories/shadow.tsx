import { AbsoluteFill } from "remotion";
import { BigLabel, ChatBubble, CurrencyCounter } from "../engine/Overlays";
import { between, travel } from "../engine/motion";
import type { ShotCtx, Story } from "../engine/types";
import { Box, Character, Dog, TextPlane } from "../three/Character";
import type { Look } from "../three/Character";
import { LobbySet } from "../three/Sets";
import { DawnTownSet, FamilyHomeSet, Paper } from "../three/Sets2";
import { GarageSet } from "../three/Sets3";
import { CourtroomSet } from "../three/Sets5";
import { Car, Tree } from "../three/World";
import { BRO, DAD, DURT, MAX, MOM, SIS } from "./cast";

type V3 = [number, number, number];
const ME_TAG = { name: "DURT", nameColor: "#ffd23f" };
const PRESTON: Look = {
  skin: "#f2c79b",
  shirt: "#1f6f5c",
  pants: "#f2efe8",
  hair: "slick",
  hairColor: "#e8c34a",
  shades: true,
  print: "$$$",
  printColor: "#ffd700",
  shoes: "#ffffff",
  name: "PRESTON 💎",
  nameColor: "#7fd4ff",
};
const JUDGE: Look = { skin: "#d9a982", shirt: "#121212", pants: "#121212", hair: "long", hairColor: "#dcdcdc", print: "JUDGE", printColor: "#ffffff" };
const LAWYERS: Look[] = ["#7a7a7a", "#2b1a10", "#c9a14a", "#3b2314"].map((c) => ({
  skin: "#e8b98a",
  shirt: "#3a3d44",
  pants: "#2a2c31",
  hair: "slick" as const,
  hairColor: c,
  shades: true,
  print: "LAW",
  printColor: "#c9a14a",
}));
const NEIGHBOR: Look = { ...BRO, name: "NEIGHBOR", nameColor: "#bdbdbd" };

/** Where Durt waits at the bus stop, and where Preston parks his shadow. */
const STOP: V3 = [0, 0, 5];
const PARK: V3 = [2.2, 0, 4.2];

/** A flat dark patch on the ground: a Roblox-style shadow. */
const ShadowBlob: React.FC<{ position: V3; w?: number; d?: number; rotY?: number; opacity?: number }> = ({ position, w = 2.6, d = 4.2, rotY = 0, opacity = 0.62 }) => (
  <group position={[position[0], 0.03, position[2]]} rotation={[0, rotY, 0]}>
    <Box size={[w, 0.02, d]} color="#0a0a12" tex="none" opacity={opacity} />
  </group>
);

const BusStop: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <Box size={[0.2, 5, 0.2]} position={[-1.8, 2.5, -0.6]} color="#5a5f66" tex="none" />
    <TextPlane text="BUS STOP 🚏" position={[-1.8, 5.3, -0.5]} width={2.6} height={0.8} color="#ffffff" bg="#1d3fa8" />
    <Box size={[3, 0.25, 0.9]} position={[1.6, 1.1, -0.8]} color="#7a5232" tex="wood" />
    <Box size={[0.2, 1.1, 0.2]} position={[0.3, 0.55, -0.8]} color="#444" tex="none" />
    <Box size={[0.2, 1.1, 0.2]} position={[2.9, 0.55, -0.8]} color="#444" tex="none" />
  </group>
);

/** Little security camera on a pole above the bus stop. */
const StopCam: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <Box size={[0.7, 0.45, 0.9]} color="#e9e6df" tex="none" />
    <Box size={[0.3, 0.3, 0.1]} position={[0, 0, 0.5]} color="#111" tex="none" />
  </group>
);

const Ball: React.FC<{ position: V3 }> = ({ position }) => (
  <mesh position={position}>
    <sphereGeometry args={[0.28, 16, 12]} />
    <meshStandardMaterial color="#d9f23a" roughness={0.9} />
  </mesh>
);

const Bone: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <Box size={[0.7, 0.16, 0.16]} color="#f4ead2" tex="none" />
    <Box size={[0.22, 0.3, 0.22]} position={[-0.38, 0, 0]} color="#f4ead2" tex="none" />
    <Box size={[0.22, 0.3, 0.22]} position={[0.38, 0, 0]} color="#f4ead2" tex="none" />
  </group>
);

/** Pickles: a dog in a red tie. */
const Pickles: React.FC<{ position: V3; rotationY?: number; time: number; scale?: number }> = ({ position, rotationY = 0, time, scale = 1.3 }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
    <Dog time={time} fur="#c8924f" />
    <Box size={[0.18, 0.46, 0.05]} position={[0, 0.92, 0.77]} color="#d6342f" tex="none" />
    <Box size={[0.26, 0.14, 0.06]} position={[0, 1.17, 0.77]} color="#a82420" tex="none" />
    <TextPlane text="PICKLES ⚖️" position={[0, 2.35, 0.2]} width={1.8} height={0.42} color="#ffe14f" bg="#1c2a5a" />
  </group>
);

const Binders: React.FC<{ position: V3; n?: number }> = ({ position, n = 11 }) => (
  <group position={position}>
    {Array.from({ length: n }, (_, i) => (
      <Box key={i} size={[1, 0.28, 1.3]} position={[(i % 2) * 0.06, 0.14 + i * 0.29, 0]} color={["#c62f2f", "#2f5fc6", "#2f9a4f", "#d6a12a"][i % 4]} tex="none" />
    ))}
  </group>
);

const CashStack: React.FC<{ position: V3; n?: number }> = ({ position, n = 3 }) => (
  <group position={position}>
    {Array.from({ length: n }, (_, i) => (
      <Box key={i} size={[0.9, 0.2, 0.5]} position={[0, 0.1 + i * 0.21, 0]} color={i % 2 ? "#3f9a4c" : "#4fb35c"} tex="none" />
    ))}
  </group>
);

/** Rain falling from one small cloud. */
const RainCloud: React.FC<{ position: V3; time: number }> = ({ position, time }) => (
  <group position={position}>
    <Box size={[4.4, 1.1, 2.4]} color="#5d6470" tex="none" round={0.4} />
    <Box size={[2.6, 1, 1.8]} position={[0.6, 0.7, 0]} color="#6a717d" tex="none" round={0.4} />
    {Array.from({ length: 14 }, (_, i) => {
      const y = -0.6 - (((time * 9 + i * 0.73) % 6.4) + 0);
      return <Box key={i} size={[0.06, 0.4, 0.06]} position={[-1.9 + (i % 7) * 0.62, y, (i % 2) * 0.8 - 0.4]} color="#9fd0ff" tex="none" />;
    })}
  </group>
);

const Street: React.FC<{ time: number; children?: React.ReactNode; stop?: boolean }> = ({ time, children, stop = true }) => (
  <DawnTownSet time={time} sun={1} cars={false}>
    {stop ? <BusStop position={[STOP[0], 0, STOP[2]]} /> : null}
    {stop ? <StopCam position={[-1.8, 6.2, 4.6]} /> : null}
    {children}
  </DawnTownSet>
);

const Court: React.FC<{ time: number; screen?: string; children?: React.ReactNode; lawyers?: boolean; judge?: boolean; judgeFace?: "smile" | "neutral" | "frown" | "shock" | "evil"; lawyerFace?: "evil" | "shock" | "laugh"; lawyerRot?: number; phones?: boolean }> = ({
  time,
  screen,
  children,
  lawyers = true,
  judge = true,
  judgeFace = "neutral",
  lawyerFace = "evil",
  lawyerRot = Math.PI,
  phones = false,
}) => (
  <CourtroomSet time={time} screen={screen} screenOn={!!screen}>
    <TextPlane text="SUE ANYONE ⚖️" position={[0, 6.4, -9.55]} width={6.2} height={0.9} color="#ffe14f" bg="#3a1f10" />
    {judge ? <Character {...JUDGE} name="JUDGE ⚖️" nameColor="#ffffff" position={[0, 1.7, -8.3]} face={judgeFace} time={time} /> : null}
    {lawyers
      ? LAWYERS.map((l, i) => (
          <Character
            key={i}
            {...l}
            position={[3.6 + i * 1.5, 0, 1.6]}
            rotationY={lawyerRot}
            face={lawyerFace === "laugh" ? "grin" : lawyerFace}
            laugh={lawyerFace === "laugh" ? 1 : 0}
            phone={phones}
            time={time + i}
          />
        ))
      : null}
    {children}
  </CourtroomSet>
);

/** Bus-stop camera look: tint, REC dot and the clock. */
const CamOverlay: React.FC<{ ctx: ShotCtx; clock: string; caption?: string }> = ({ ctx, clock, caption }) => (
  <AbsoluteFill style={{ background: "rgba(30,60,90,0.2)", fontFamily: "Arial Black, Arial, sans-serif" }}>
    <div style={{ position: "absolute", top: 230, left: 60, display: "flex", alignItems: "center", gap: 16, color: "#fff", fontSize: 48, fontWeight: 900 }}>
      <div style={{ width: 34, height: 34, borderRadius: 999, background: "#ff2a2a", opacity: Math.floor(ctx.time * 2) % 2 ? 0.4 : 1 }} />
      REC · BUS STOP CAM
    </div>
    <div style={{ position: "absolute", top: 300, left: 60, color: "#e6f0ff", fontSize: 44, fontWeight: 800 }}>{clock}</div>
    {caption ? (
      <div style={{ position: "absolute", top: 1180, width: "100%", textAlign: "center", color: "#ffe14f", fontSize: 64, fontWeight: 900, textShadow: "0 4px 0 #000" }}>{caption}</div>
    ) : null}
  </AbsoluteFill>
);

const WIDE = { from: [0, 6.6, 18] as V3, to: [0, 6.2, 16] as V3, lookFrom: [0, 3, 3] as V3, fov: 50 };
const COURT_WIDE = { from: [0, 8, 14] as V3, to: [0, 7.4, 12] as V3, lookFrom: [0, 3.2, -4] as V3, fov: 52 };
const STOP_CAM = { from: [-1.8, 8.4, 14.4] as V3, to: [-1.6, 8.2, 14] as V3, lookFrom: [0.6, 1.9, 4.4] as V3, fov: 50 };

export const shadowStory: Story = {
  id: "Shadow",
  title: "Shadow Rent",
  fps: 30,
  loop: true,
  voiceover: "vo/shadow.mp3",
  timings: [{ start: 0, end: 2.159 }, { start: 2.194, end: 5.259 }, { start: 5.283, end: 8.928 }, { start: 8.951, end: 11.61 }, { start: 11.634, end: 14.792 }, { start: 14.85, end: 16.963 }, { start: 16.986, end: 19.192 }, { start: 19.227, end: 20.829 }, { start: 20.887, end: 23.232 }, { start: 23.267, end: 24.3 }, { start: 24.324, end: 26.297 }, { start: 26.332, end: 29.211 }, { start: 29.557, end: 33.017 }, { start: 33.133, end: 35.734 }, { start: 35.78, end: 38.381 }, { start: 38.497, end: 42.502 }, { start: 42.572, end: 46.206 }, { start: 46.276, end: 48.342 }, { start: 48.4, end: 51.175 }, { start: 51.326, end: 53.381 }, { start: 53.497, end: 54.53 }, { start: 54.646, end: 58.257 }, { start: 58.303, end: 61.241 }, { start: 61.357, end: 62.715 }, { start: 63.059, end: 66.066 }, { start: 66.147, end: 70.582 }, { start: 70.698, end: 71.72 }, { start: 71.778, end: 74.982 }, { start: 75.099, end: 79.406 }, { start: 79.58, end: 82.448 }, { start: 82.564, end: 85.35 }, { start: 85.466, end: 88.125 }, { start: 88.171, end: 90.76 }, { start: 90.935, end: 94.847 }, { start: 94.917, end: 96.542 }, { start: 96.577, end: 97.61 }, { start: 97.945, end: 100.859 }, { start: 100.917, end: 103.483 }, { start: 103.529, end: 106.142 }, { start: 106.188, end: 109.764 }, { start: 109.822, end: 113.119 }, { start: 113.154, end: 114.524 }],
  wordTimes: [[0, 0.128], [0.174, 0.302], [0.348, 0.569], [0.604, 0.685], [0.743, 0.848], [0.906, 1.103], [1.149, 1.533], [1.579, 1.683], [1.753, 2.159], [2.194, 2.299], [2.357, 2.589], [2.647, 2.844], [2.868, 2.937], [2.995, 3.286], [3.355, 3.471], [3.529, 3.808], [3.878, 4.029], [4.087, 4.156], [4.203, 4.365], [4.435, 4.644], [4.69, 4.76], [4.818, 4.934], [5.004, 5.259], [5.283, 5.41], [5.468, 5.724], [5.747, 6.095], [6.153, 6.177], [6.269, 6.432], [6.502, 6.699], [6.734, 6.78], [6.838, 6.966], [7.001, 7.454], [7.477, 7.848], [7.895, 8.197], [8.243, 8.324], [8.359, 8.382], [8.429, 8.626], [8.684, 8.928], [8.951, 9.334], [9.392, 9.474], [9.52, 9.59], [9.683, 9.996], [10.031, 10.182], [10.217, 10.275], [10.322, 10.6], [10.635, 10.716], [10.774, 10.879], [10.949, 11.123], [11.181, 11.61], [11.634, 11.773], [11.843, 12.075], [12.11, 12.191], [12.237, 12.678], [12.737, 12.969], [12.992, 13.05], [13.096, 13.166], [13.201, 13.619], [13.642, 13.793], [13.851, 14.188], [14.223, 14.304], [14.35, 14.42], [14.455, 14.792], [14.85, 15.047], [15.093, 15.314], [15.372, 15.709], [15.755, 15.802], [15.871, 15.964], [16.022, 16.278], [16.301, 16.359], [16.382, 16.452], [16.487, 16.626], [16.649, 16.963], [16.986, 17.346], [17.404, 17.624], [17.659, 17.961], [17.984, 18.112], [18.147, 18.216], [18.24, 18.518], [18.576, 18.843], [18.89, 18.959], [19.006, 19.192], [19.227, 19.377], [19.424, 19.61], [19.656, 19.946], [19.993, 20.202], [20.225, 20.306], [20.341, 20.388], [20.434, 20.457], [20.504, 20.829], [20.887, 21.038], [21.061, 21.108], [21.142, 21.247], [21.293, 21.584], [21.618, 21.723], [21.781, 21.862], [21.885, 22.187], [22.222, 22.269], [22.303, 22.385], [22.431, 22.803], [22.826, 23.232], [23.267, 23.522], [23.569, 24.3], [24.324, 24.37], [24.44, 24.602], [24.625, 24.672], [24.707, 24.869], [24.927, 25.02], [25.055, 25.101], [25.136, 25.229], [25.252, 25.589], [25.647, 25.902], [25.937, 26.065], [26.111, 26.297], [26.332, 26.425], [26.46, 26.646], [26.692, 26.855], [26.913, 27.087], [27.122, 27.249], [27.296, 27.54], [27.621, 27.923], [27.981, 28.236], [28.271, 28.48], [28.503, 28.712], [28.735, 29.211], [29.557, 29.627], [29.685, 29.87], [29.905, 30.312], [30.405, 30.521], [30.579, 30.648], [30.695, 30.904], [30.939, 31.148], [31.206, 31.391], [31.426, 31.856], [31.972, 32.216], [32.239, 32.518], [32.552, 33.017], [33.133, 33.295], [33.365, 33.748], [33.818, 34.027], [34.097, 34.247], [34.282, 34.398], [34.445, 34.665], [34.723, 34.828], [34.863, 35.083], [35.107, 35.153], [35.199, 35.362], [35.432, 35.734], [35.78, 36.093], [36.14, 36.268], [36.314, 36.337], [36.372, 36.732], [36.778, 37.092], [37.208, 37.487], [37.521, 37.812], [37.847, 38.381], [38.497, 38.601], [38.671, 38.822], [38.891, 39.008], [39.042, 39.112], [39.147, 39.379], [39.402, 39.495], [39.553, 39.727], [39.774, 39.843], [39.901, 40.041], [40.076, 40.203], [40.25, 40.319], [40.354, 40.865], [40.958, 41.074], [41.121, 41.283], [41.33, 41.388], [41.423, 41.516], [41.562, 41.62], [41.69, 41.945], [41.98, 42.061], [42.131, 42.502], [42.572, 42.677], [42.723, 42.874], [42.92, 43.095], [43.129, 43.199], [43.257, 43.431], [43.454, 43.559], [43.605, 43.849], [43.896, 44.186], [44.232, 44.395], [44.43, 44.476], [44.499, 44.708], [44.743, 44.79], [44.836, 44.894], [44.929, 44.964], [45.022, 45.498], [45.567, 45.684], [45.718, 45.788], [45.823, 46.206], [46.276, 46.322], [46.403, 46.496], [46.578, 46.996], [47.042, 47.413], [47.46, 47.599], [47.646, 47.669], [47.75, 47.959], [48.017, 48.342], [48.4, 48.656], [48.83, 48.958], [48.992, 49.05], [49.085, 49.155], [49.201, 49.352], [49.41, 49.585], [49.643, 50.037], [50.061, 50.211], [50.246, 50.316], [50.351, 50.513], [50.537, 50.838], [50.908, 51.175], [51.326, 51.454], [51.535, 51.744], [51.779, 51.848], [51.906, 52.092], [52.15, 52.382], [52.417, 52.51], [52.557, 52.742], [52.777, 52.87], [52.905, 53.381], [53.497, 53.601], [53.659, 53.973], [54.031, 54.53], [54.646, 55.041], [55.111, 55.215], [55.273, 55.401], [55.436, 55.459], [55.505, 55.668], [55.714, 56.063], [56.109, 56.249], [56.283, 56.33], [56.365, 56.457], [56.504, 56.527], [56.562, 56.933], [56.968, 57.108], [57.154, 57.224], [57.27, 57.479], [57.514, 57.595], [57.63, 57.653], [57.688, 57.862], [57.92, 58.257], [58.303, 58.42], [58.454, 58.524], [58.559, 58.663], [58.698, 58.745], [58.779, 58.849], [58.884, 59.209], [59.267, 59.673], [59.708, 60.022], [60.103, 60.347], [60.416, 60.73], [60.776, 61.241], [61.357, 61.67], [61.705, 61.903], [61.949, 62.077], [62.112, 62.344], [62.39, 62.715], [63.059, 63.477], [63.512, 63.779], [63.814, 64.023], [64.046, 64.15], [64.185, 64.22], [64.266, 64.441], [64.475, 64.812], [64.905, 65.056], [65.091, 65.195], [65.253, 65.474], [65.509, 65.59], [65.648, 65.787], [65.857, 66.066], [66.147, 66.298], [66.356, 66.635], [66.67, 66.902], [66.925, 66.972], [67.006, 67.064], [67.099, 67.169], [67.215, 67.506], [67.552, 67.982], [68.133, 68.26], [68.318, 68.574], [68.609, 68.632], [68.678, 69.061], [69.177, 69.294], [69.34, 69.456], [69.514, 69.584], [69.63, 69.781], [69.816, 70.06], [70.129, 70.582], [70.698, 70.814], [70.873, 71.07], [71.105, 71.349], [71.383, 71.72], [71.778, 72.01], [72.057, 72.614], [72.707, 72.846], [72.893, 73.218], [73.264, 73.311], [73.345, 73.415], [73.462, 73.798], [73.914, 74.239], [74.286, 74.367], [74.425, 74.982], [75.099, 75.377], [75.435, 76.085], [76.236, 76.654], [76.724, 76.991], [77.049, 77.351], [77.386, 77.537], [77.606, 77.862], [77.897, 77.989], [78.024, 78.303], [78.419, 78.628], [78.663, 78.733], [78.791, 78.976], [79.023, 79.081], [79.15, 79.406], [79.58, 79.743], [79.812, 80.358], [80.509, 80.671], [80.741, 80.985], [81.031, 81.519], [81.635, 81.728], [81.786, 81.972], [82.018, 82.448], [82.564, 82.68], [82.738, 82.993], [83.028, 83.249], [83.272, 83.318], [83.365, 83.853], [83.922, 84.329], [84.387, 84.63], [84.654, 84.7], [84.758, 84.839], [84.874, 85.35], [85.466, 85.629], [85.675, 85.954], [85.989, 86.209], [86.233, 86.279], [86.325, 86.476], [86.523, 86.929], [86.964, 87.103], [87.173, 87.405], [87.44, 87.533], [87.591, 87.695], [87.742, 88.125], [88.171, 88.264], [88.334, 88.543], [88.566, 88.891], [88.984, 89.147], [89.193, 89.483], [89.53, 90.052], [90.087, 90.157], [90.192, 90.308], [90.366, 90.76], [90.935, 91.225], [91.271, 91.608], [91.654, 92.177], [92.351, 92.618], [92.699, 92.966], [93.001, 93.547], [93.593, 93.837], [93.895, 94.29], [94.336, 94.847], [94.917, 95.114], [95.149, 95.439], [95.497, 95.95], [95.997, 96.124], [96.182, 96.542], [96.577, 96.902], [96.949, 97.076], [97.111, 97.134], [97.181, 97.61], [97.945, 98.34], [98.386, 98.549], [98.595, 98.642], [98.688, 99.176], [99.21, 99.373], [99.419, 99.466], [99.512, 99.977], [100.035, 100.221], [100.267, 100.313], [100.337, 100.406], [100.441, 100.859], [100.917, 101.022], [101.091, 101.3], [101.347, 101.486], [101.509, 101.579], [101.625, 101.649], [101.707, 102.008], [102.067, 102.183], [102.241, 102.287], [102.345, 102.461], [102.496, 102.543], [102.589, 102.763], [102.81, 102.879], [102.937, 103.03], [103.065, 103.483], [103.529, 103.68], [103.762, 104.168], [104.226, 104.354], [104.412, 104.493], [104.563, 104.969], [104.992, 105.166], [105.201, 105.399], [105.468, 105.712], [105.747, 105.793], [105.84, 106.142], [106.188, 106.327], [106.397, 106.711], [106.792, 106.85], [106.966, 107.105], [107.14, 107.245], [107.268, 107.396], [107.442, 107.93], [107.988, 108.22], [108.255, 108.498], [108.533, 108.58], [108.626, 108.94], [108.998, 109.299], [109.323, 109.381], [109.427, 109.764], [109.822, 109.938], [110.008, 110.135], [110.193, 110.356], [110.402, 110.46], [110.518, 110.658], [110.693, 110.739], [110.762, 110.832], [110.855, 111.029], [111.064, 111.308], [111.366, 111.412], [111.529, 111.703], [111.738, 111.9], [111.97, 112.26], [112.283, 112.353], [112.388, 112.411], [112.446, 112.806], [112.864, 113.119], [113.154, 113.479], [113.537, 113.595], [113.63, 113.874], [113.909, 113.978], [114.001, 114.152], [114.21, 114.524]],
  post: {
    hook: "He Sued ME For Standing In His Shadow 💀",
    caption: "He Sued ME For Standing In His Shadow 💀 Who would you hire, 4 lawyers or Pickles? 👇 #roblox #robloxstory #inthistown #lawsuit #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "lawsuit", "shorts"],
  },
  lines: [
    {
      text: "In this town, you can sue anyone for anything.",
      shot: {
        camera: COURT_WIDE,
        world: ({ time }) => (
          <Court time={time} screen={"NEXT CASE:\nMAN vs\nHIS OWN FEET"}>
            <Character {...MAX} position={[-4, 0, 1.6]} rotationY={Math.PI} face="frown" time={time} />
            <Character {...SIS} position={[-6, 0, 1.6]} rotationY={Math.PI} face="shock" time={time + 1} />
          </Court>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="SUE ANYONE FOR ANYTHING ⚖️" color="#ffe14f" start={0.3} />,
      },
    },
    {
      text: "My neighbor sued the rain. He won. Now it only rains on my house.",
      shot: {
        camera: { from: [-1, 6.4, 16], to: [-1, 6, 14.4], lookFrom: [-1.5, 3.6, 2], fov: 50 },
        world: ({ time, dur }) => (
          <Street time={time} stop={false}>
            <Character {...NEIGHBOR} position={[-5, 0, 2.6]} rotationY={0.3} face="grin" time={time} rightArmUp={0.6} />
            <Paper position={[-5.2, 6.2, 3]} rotation={[0, 0.3, 0]} text={"NEIGHBOR vs RAIN\nWINNER ✅"} size={[2.6, 1.2]} />
            <Character {...DURT} {...ME_TAG} position={[1, 0, 2.6]} rotationY={-0.2} face={time > dur * 0.6 ? "sad" : "neutral"} time={time} />
            {time > dur * 0.55 ? <RainCloud position={[1, 9, 2.6]} time={time} /> : null}
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="RAIN: GUILTY 🌧️" color="#9fd0ff" start={0.3} />,
      },
    },
    {
      text: "I'm Durt. Everything I own fits in one backpack. Fourteen dollars and a cool rock.",
      shot: {
        camera: { from: [4, 5.4, 12], to: [3.4, 5.2, 11], lookFrom: [0, 3.6, 2.6], fov: 46 },
        world: ({ time, dur }) => (
          <Street time={time} stop={false}>
            <Character {...DURT} {...ME_TAG} position={[0, 0, 2.6]} rotationY={0.3} face="grin" time={time} rightArmUp={time > dur * 0.6 ? 0.55 : 0} />
            {time > dur * 0.6 ? <Box size={[0.6, 0.45, 0.5]} position={[1.2, 5.6, 3]} color="#8a8a8a" tex="concrete" round={0.15} /> : null}
          </Street>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={14} label="+ 1 COOL ROCK 🪨" color="#7dff8a" countStart={0.6} countEnd={0.85} />,
      },
    },
    {
      text: "Preston is the richest kid in town. He has four lawyers.",
      shot: {
        camera: { from: [0, 5.8, 15], to: [0, 5.5, 13.4], lookFrom: [0, 3.4, 1.4], fov: 50 },
        world: ({ time, dur }) => (
          <Street time={time} stop={false}>
            <Character {...PRESTON} position={[0, 0, 2.6]} face="grin" time={time} armsOut={0.5} />
            {time > dur * 0.5
              ? LAWYERS.map((l, i) => <Character key={i} {...l} position={[-4.5 + i * 3, 0, -1]} face="evil" time={time + i} />)
              : null}
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text={ctx.time > ctx.dur * 0.5 ? "4 LAWYERS 💼💼💼💼" : "RICHEST KID 💎"} color="#7fd4ff" start={0.1} />,
      },
    },
    {
      text: "They follow him everywhere. Even to the bathroom. They charge by the minute.",
      shot: {
        camera: { from: [-1, 6, 16], to: [1, 5.8, 15], lookFrom: [2, 3.2, 2], fov: 50 },
        world: ({ time, dur }) => {
          const p = travel(time, { from: [-8, 0, 2.6], to: [4, 0, 2.6], start: 0, end: dur * 0.75 });
          return (
            <Street time={time} stop={false}>
              <group position={[7.5, 0, 1]}>
                <Box size={[2.6, 5.4, 2.6]} position={[0, 2.7, 0]} color="#3f7fd0" tex="none" round={0.2} />
                <TextPlane text="🚽" position={[0, 4.2, 1.32]} width={1.4} height={1} color="#ffffff" bg="#2a5fa8" />
              </group>
              <Character {...PRESTON} {...p} face="neutral" time={time} />
              {LAWYERS.map((l, i) => {
                const g = travel(time, { from: [-10.5 - i * 1.6, 0, 2.6 + (i % 2) * 1.2], to: [1.6 - i * 1.6, 0, 2.6 + (i % 2) * 1.2], start: 0, end: dur * 0.75 });
                return <Character key={i} {...l} {...g} face="evil" time={time + i} phone />;
              })}
            </Street>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="$$$ PER MINUTE ⏱️" color="#7dff8a" start={0.6} />,
      },
    },
    {
      text: "One sunny morning, I was waiting at the bus stop.",
      shot: {
        camera: { from: [6, 6.4, 19], to: [5, 6.2, 17.6], lookFrom: [0.5, 2.6, 4.6], fov: 48 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...DURT} {...ME_TAG} position={STOP} face="smile" time={time} />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="9:15 AM ☀️" color="#ffe14f" start={0.15} />,
      },
    },
    {
      text: "Preston walked by, and his shadow landed on me.",
      shot: {
        camera: { from: [5, 8, 18], to: [4.4, 7.6, 16.6], lookFrom: [1, 1.6, 4.6], fov: 50 },
        world: ({ time, dur }) => {
          const p = travel(time, { from: [12, 0, 4.2], to: PARK, start: 0, end: dur * 0.5 });
          const reach = between(time, dur * 0.45, dur * 0.75);
          return (
            <Street time={time}>
              <Character {...PRESTON} {...p} face="grin" time={time} />
              <ShadowBlob position={[p.position[0] - 1.1 * reach, 0, 4.6]} w={2.6 + 2.2 * reach} d={2.6} />
              <Character {...DURT} {...ME_TAG} position={STOP} rotationY={0.5} face={reach > 0.5 ? "shock" : "neutral"} time={time} />
            </Street>
          );
        },
      },
    },
    {
      text: "His four lawyers jumped out of a bush.",
      shot: {
        camera: { from: [-4, 5.4, 16], to: [-3.6, 5.2, 14.6], lookFrom: [-3, 2.8, 2], fov: 48 },
        world: ({ time, dur }) => {
          const up = between(time, dur * 0.2, dur * 0.45);
          return (
            <Street time={time}>
              {LAWYERS.map((l, i) => (
                <Character key={i} {...l} position={[-6.6 + i * 1.6, -3.6 * (1 - up) + Math.sin(up * Math.PI) * 1.2, 1.4]} face="evil" time={time + i} armsOut={0.6} />
              ))}
              {[-6.6, -4.4, -2.2, -0.4].map((x, i) => (
                <Box key={i} size={[2.6, 2.4, 2.2]} position={[x, 1.2, 2.6]} color="#3f8a3a" tex="grass" round={0.6} />
              ))}
            </Street>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="AMBUSH 🌳💼" color="#7dff8a" start={0.4} />,
      },
    },
    {
      text: "One of them yelled, You are standing in my client's shadow.",
      shot: {
        camera: { from: [-2, 5, 13.6], to: [-1.8, 4.9, 12.8], lookFrom: [-0.6, 3.8, 4.6], fov: 46 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...LAWYERS[1]} position={[-1.6, 0, 4]} rotationY={1.2} face="evil" time={time} rightArmUp={0.7} />
            <Character {...DURT} {...ME_TAG} position={STOP} rotationY={-1.2} face="shock" time={time} />
            <ShadowBlob position={[1, 0, 4.6]} w={4.8} d={2.6} />
          </Street>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="LAWYER 💼" nameColor="#c9a14a" text="You're standing in my client's SHADOW." top={430} start={0.3} />,
      },
    },
    {
      text: "That's trespassing.",
      shot: {
        camera: { from: [1.4, 7, 17], to: [1.2, 6.8, 16], lookFrom: [0.6, 2, 4.6], fov: 48 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...DURT} {...ME_TAG} position={STOP} face="shock" time={time} />
            <ShadowBlob position={[1, 0, 4.6]} w={4.8} d={2.6} />
            <Character {...PRESTON} position={PARK} rotationY={-0.6} face="grin" time={time} />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="TRESPASSING 🚨" color="#ff5a5a" start={0.05} />,
        red: 0.25,
      },
    },
    {
      text: "I tried to step out of it. Preston stepped with me.",
      shot: {
        camera: WIDE,
        world: ({ time, dur }) => {
          const k = between(time, dur * 0.1, dur * 0.8);
          const dx = Math.round(k * 3) * 2;
          const step = between(time, dur * 0.1, dur * 0.8) * 3 - Math.floor(between(time, dur * 0.1, dur * 0.8) * 3);
          return (
            <Street time={time}>
              <Character {...DURT} {...ME_TAG} position={[STOP[0] - dx, 0, STOP[2]]} rotationY={-Math.PI / 2} walk={step * 6} walkAmount={0.8} face="frown" time={time} />
              <Character {...PRESTON} position={[PARK[0] - dx, 0, PARK[2]]} rotationY={-Math.PI / 2} walk={step * 6} walkAmount={0.8} face="grin" time={time} />
              <ShadowBlob position={[1 - dx, 0, 4.6]} w={4.8} d={2.6} />
            </Street>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="HE FOLLOWED ME 😐" color="#ffffff" start={0.6} />,
      },
    },
    {
      text: "The first bill came that night. Shadow rent. Five hundred dollars.",
      shot: {
        camera: { from: [0, 5.4, 12.6], to: [0, 5.2, 11.6], lookFrom: [0, 3.8, 2.6], fov: 46 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DURT} {...ME_TAG} position={[0, 0, 2.6]} face="shock" time={time} armsForward={0.55} />
            <Paper position={[0, 2.7, 3.7]} rotation={[0, 0, 0]} text={"SHADOW RENT\n$500 💸"} size={[1.9, 1.1]} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={500} label="SHADOW RENT 🧾" color="#ff6b6b" countStart={0.55} countEnd={0.85} />,
      },
    },
    {
      text: "I didn't pay, so the judge added late fees. Five thousand dollars.",
      shot: {
        camera: { from: [2.4, 7.2, 1.2], to: [2, 7, 0.4], lookFrom: [0, 5.2, -8.3], fov: 46 },
        world: ({ time }) => <Court time={time} lawyers={false} judgeFace="frown" />,
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={500} to={5000} label="LATE FEES ⏰" color="#ff6b6b" countStart={0.45} countEnd={0.9} />,
      },
    },
    {
      text: "Then Preston said I'd been using his shade to stay cool.",
      shot: {
        camera: { from: [-1.4, 6, 15.4], to: [-1.4, 5.8, 14.4], lookFrom: [-1.4, 3.6, 2.4], fov: 50 },
        world: ({ time }) => (
          <Court time={time} lawyers={false}>
            <Character {...PRESTON} position={[0.2, 0, 2.4]} rotationY={-1.1} face="evil" time={time} rightArmUp={0.7} />
            <Character {...DURT} {...ME_TAG} position={[-3, 0, 2.4]} rotationY={0.9} face="shock" time={time} />
          </Court>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="PRESTON 💎" nameColor="#7fd4ff" text="He used my shade to stay COOL 😤" top={430} start={0.3} />,
      },
    },
    {
      text: "Shade is a luxury item. Fifty thousand dollars.",
      shot: {
        camera: { from: [-6.4, 5.6, -9.2], to: [-6, 5.5, -8.8], lookFrom: [-4, 3.9, -1.4], fov: 46 },
        world: ({ time }) => (
          <Court time={time} lawyers={false}>
            <Character {...DURT} {...ME_TAG} position={[-4, 0, -1.4]} rotationY={Math.PI} face="shock" time={time} />
          </Court>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={5000} to={50000} label="LUXURY SHADE 🕶️" color="#ff6b6b" countStart={0.4} countEnd={0.9} />,
      },
    },
    {
      text: "My mom read the bill, and moved my bed into the garage. She said it was to save on shade.",
      shot: {
        camera: { from: [0, 6.2, 16.4], to: [0, 6, 15.2], lookFrom: [0, 3, 2.6], fov: 50 },
        world: ({ time, dur }) => (
          <GarageSet time={time}>
            {time > dur * 0.3 ? (
              <group position={[-3.4, 0, 2.6]}>
                <Box size={[2.2, 0.8, 4]} position={[0, 0.4, 0]} color="#5a7ab0" tex="none" round={0.1} />
                <Box size={[1.6, 0.35, 1]} position={[0, 0.95, -1.3]} color="#f2efe8" tex="none" round={0.1} />
              </group>
            ) : null}
            <Character {...MOM} position={[0, 0, 3]} rotationY={-0.5} face="smile" time={time} rightArmUp={time > dur * 0.6 ? 0.6 : 0} />
            <Character {...DURT} {...ME_TAG} position={[3.2, 0, 3.4]} rotationY={-0.4} face="sad" time={time} />
          </GarageSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="NEW ROOM: GARAGE 🚗" color="#ffffff" start={0.55} />,
      },
    },
    {
      text: "My dad sold my bike for lawyer money. Then he spent it on a hammock. In the shade.",
      shot: {
        camera: { from: [2, 6, 15.6], to: [1.4, 5.8, 14.6], lookFrom: [-1.6, 3, 1.6], fov: 50 },
        world: ({ time, dur }) => (
          <Street time={time} stop={false}>
            <Tree position={[-5.4, 0, -0.6]} s={1.5} />
            <ShadowBlob position={[-3.4, 0, 1.6]} w={7} d={5} opacity={0.5} />
            <Box size={[0.3, 3.4, 0.3]} position={[-6, 1.7, 1.6]} color="#5a3a20" tex="wood" />
            <Box size={[0.3, 3.4, 0.3]} position={[0.2, 1.7, 1.6]} color="#5a3a20" tex="wood" />
            <Box size={[5.6, 0.25, 1.6]} position={[-2.9, 1.9, 1.6]} color="#e07a3a" tex="none" round={0.1} />
            {time > dur * 0.42 ? (
              <group position={[-1.2, 2.5, 1.6]} rotation={[0, 0, Math.PI / 2]}>
                <Character {...DAD} position={[0, 0, 0]} face="smile" time={time} />
              </group>
            ) : (
              <>
                <Character {...DAD} position={[3, 0, 3.4]} rotationY={-0.4} face="grin" time={time} rightArmUp={0.6} />
                <CashStack position={[4.3, 5.3, 3.6]} n={2} />
              </>
            )}
          </Street>
        ),
        overlay: (ctx) => (
          <>
            {ctx.time < ctx.dur * 0.42 ? <BigLabel ctx={ctx} text="BIKE SOLD 🚲💸" color="#ff6b6b" start={0.05} /> : <BigLabel ctx={ctx} text="IN THE SHADE 😎" color="#7dff8a" start={0.75} />}
          </>
        ),
      },
    },
    {
      text: "I had fourteen dollars and a cool rock.",
      shot: {
        camera: { from: [1.2, 5.4, 12.6], to: [1, 5.3, 12], lookFrom: [0.4, 3.6, 3], fov: 46 },
        world: ({ time }) => (
          <GarageSet time={time}>
            <Box size={[2.2, 0.8, 4]} position={[-2.6, 0.4, 2.4]} color="#5a7ab0" tex="none" round={0.1} />
            <Character {...DURT} {...ME_TAG} position={[0.4, 0, 3]} rotationY={-0.2} face="sad" time={time} headTilt={0.2} rightArmUp={0.5} />
            <Box size={[0.6, 0.45, 0.5]} position={[1.6, 5.4, 3.3]} color="#8a8a8a" tex="concrete" round={0.15} />
          </GarageSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={14} to={14} label="I OWE $50,000 💀" color="#ff6b6b" />,
      },
    },
    {
      text: "So how do you beat four lawyers, when you can't afford one?",
      shot: {
        camera: { from: [0, 5.6, 14], to: [0, 5.4, 12.6], lookFrom: [0, 3.6, 1], fov: 50 },
        world: ({ time }) => (
          <Street time={time} stop={false}>
            {LAWYERS.map((l, i) => (
              <Character key={i} {...l} position={[-4.5 + i * 3, 0, 1]} face="evil" time={time + i} armsOut={0.3} />
            ))}
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="HOW?? 🤔" color="#ffe14f" start={0.3} />,
      },
    },
    {
      text: "You hire the only lawyer who works for treats.",
      shot: {
        camera: { from: [0.6, 4.4, 11], to: [0.4, 4.2, 10.2], lookFrom: [0, 2, 2.6], fov: 44 },
        world: ({ time, dur }) => (
          <GarageSet time={time}>
            <Pickles position={[0, 0, 2.6]} time={time} scale={1.5} />
            {time > dur * 0.5 ? <Bone position={[1.6, 1.6, 3.4]} /> : null}
          </GarageSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="WORKS FOR TREATS 🦴" color="#7dff8a" start={0.5} />,
      },
    },
    {
      text: "My dog, Pickles.",
      shot: {
        camera: { from: [-2.4, 4.4, 10.4], to: [-2, 4.2, 9.8], lookFrom: [0, 2.2, 2.6], fov: 42 },
        world: ({ time }) => (
          <GarageSet time={time}>
            <Pickles position={[0, 0, 2.6]} rotationY={-0.3} time={time} scale={1.5} />
          </GarageSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="PICKLES, ATTORNEY AT LAW 🐶⚖️" color="#ffe14f" start={0.1} />,
      },
    },
    {
      text: "Pickles is not a real lawyer. But he has a tie, and the judge is a dog person.",
      shot: {
        camera: { from: [0, 6.6, 13.4], to: [0, 6.4, 12.4], lookFrom: [0, 3.4, -3], fov: 52 },
        world: ({ time, dur }) => (
          <Court time={time} lawyers={false} judgeFace={time > dur * 0.6 ? "smile" : "neutral"}>
            <Pickles position={[0, 0, 2.4]} rotationY={0} time={time} />
            <Character {...DURT} {...ME_TAG} position={[-1.8, 0, 1.6]} rotationY={Math.PI} face="neutral" time={time} />
          </Court>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text={ctx.time > ctx.dur * 0.6 ? "JUDGE ❤️ DOGS" : "HE HAS A TIE 👔"} color="#ff9ad5" start={0.25} />,
      },
    },
    {
      text: "On the day of the trial, Preston's lawyers brought eleven binders.",
      shot: {
        camera: { from: [4.6, 6, 14.4], to: [4.6, 5.8, 13.4], lookFrom: [4.6, 3.4, 0], fov: 50 },
        world: ({ time, dur }) => (
          <Court time={time} lawyers={false}>
            <Character {...PRESTON} position={[2.2, 0, -1.6]} face="grin" time={time} />
            {LAWYERS.map((l, i) => (
              <Character key={i} {...l} position={[3.6 + i * 1.3, 0, -1.8 - (i % 2) * 0.6]} face="evil" time={time + i} />
            ))}
            <Binders position={[4.8, 2.1, 0]} n={Math.max(1, Math.round(between(time, 0, dur * 0.8) * 11))} />
          </Court>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="11 BINDERS 📚" color="#ffffff" start={0.6} />,
      },
    },
    {
      text: "Pickles brought one tennis ball.",
      shot: {
        camera: { from: [0.4, 4.8, 12.4], to: [0.3, 4.6, 11.6], lookFrom: [0, 2, 2.6], fov: 46 },
        world: ({ time }) => (
          <Court time={time} lawyers={false}>
            <Pickles position={[0, 0, 2.6]} rotationY={0.1} time={time} />
            <Ball position={[0.15, 1.7, 4.1]} />
          </Court>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="1 TENNIS BALL 🎾" color="#d9f23a" start={0.4} />,
      },
    },
    {
      text: "Preston's lawyers laughed for a full minute. Then they billed him for it.",
      shot: {
        camera: { from: [5, 5.6, 11], to: [5, 5.4, 10], lookFrom: [5, 3.6, 1.6], fov: 48 },
        world: ({ time }) => <Court time={time} lawyerFace="laugh" lawyerRot={0} />,
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={2400} label="LAUGHING FEE 😂 (BILLED TO PRESTON)" color="#7dff8a" countStart={0.55} countEnd={0.9} />,
      },
    },
    {
      text: "Then Pickles dropped it on the judge's desk. It wasn't a ball. It was the bus stop camera.",
      shot: {
        camera: { from: [-5, 7.4, 5], to: [-4.6, 7.2, 4.2], lookFrom: [-1, 3.4, -6], fov: 50 },
        world: ({ time, dur }) => {
          const d = travel(time, { from: [-4, 0, 1.4], to: [-1.2, 0, -4.8], start: 0, end: dur * 0.3 });
          const isCam = time > dur * 0.5;
          return (
            <Court time={time} lawyers={false} judgeFace={isCam ? "shock" : "smile"}>
              <Pickles position={d.position} rotationY={d.rotationY} time={time} />
              {time > dur * 0.3 ? isCam ? <StopCam position={[-1.2, 4.1, -6.8]} /> : <Ball position={[-1.2, 4.1, -6.8]} /> : null}
            </Court>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text={ctx.time > ctx.dur * 0.5 ? "BUS STOP CAMERA 📹" : "...A BALL? 🎾"} color="#ffe14f" start={0.3} />,
      },
    },
    {
      text: "The judge pressed play.",
      shot: {
        camera: { from: [-3, 6.4, 2], to: [-4, 6.4, 1], lookFrom: [-9, 6.4, -9.6], fov: 48 },
        world: ({ time, dur }) => <Court time={time} lawyers={false} screen={time > dur * 0.4 ? "▶ BUS STOP CAM\n9:15 AM" : undefined} />,
        overlay: (ctx) => <BigLabel ctx={ctx} text="▶ PLAY" color="#ffffff" start={0.35} />,
      },
    },
    {
      text: "Nine fifteen. I'm standing in the sun, minding my business.",
      shot: {
        camera: STOP_CAM,
        world: ({ time }) => (
          <Street time={time}>
            <Character {...DURT} {...ME_TAG} position={STOP} face="smile" time={time} />
          </Street>
        ),
        overlay: (ctx) => <CamOverlay ctx={ctx} clock={`09:15:${String(2 + Math.floor(ctx.time)).padStart(2, "0")}`} caption="MINDING MY BUSINESS ☀️" />,
      },
    },
    {
      text: "Nine sixteen. Preston walks over, and parks his shadow right on top of me.",
      shot: {
        camera: STOP_CAM,
        world: ({ time, dur }) => {
          const p = travel(time, { from: [12, 0, 4.2], to: PARK, start: 0, end: dur * 0.5 });
          const reach = between(time, dur * 0.45, dur * 0.8);
          return (
            <Street time={time}>
              <Character {...PRESTON} {...p} face="evil" time={time} />
              <ShadowBlob position={[p.position[0] - 1.1 * reach, 0, 4.6]} w={2.6 + 2.2 * reach} d={2.6} />
              <Character {...DURT} {...ME_TAG} position={STOP} face={reach > 0.5 ? "frown" : "smile"} time={time} />
            </Street>
          );
        },
        overlay: (ctx) => <CamOverlay ctx={ctx} clock={`09:16:${String(Math.floor(ctx.time * 3)).padStart(2, "0")}`} caption="PARKED HIS SHADOW 🅿️" />,
      },
    },
    {
      text: "On purpose. For forty minutes. He even waved.",
      shot: {
        camera: STOP_CAM,
        world: ({ time, dur }) => (
          <Street time={time}>
            <Character {...PRESTON} position={PARK} rotationY={0.3} face="grin" time={time} rightArmUp={time > dur * 0.65 ? 0.85 + 0.12 * Math.sin(time * 14) : 0} />
            <ShadowBlob position={[1, 0, 4.6]} w={4.8} d={2.6} />
            <Character {...DURT} {...ME_TAG} position={STOP} face="frown" time={time} />
          </Street>
        ),
        overlay: (ctx) => {
          const m = Math.min(56, 16 + Math.floor(between(ctx.time, ctx.dur * 0.25, ctx.dur * 0.6) * 40));
          return <CamOverlay ctx={ctx} clock={`09:${m}:00`} caption={ctx.time > ctx.dur * 0.65 ? "HE WAVED 👋" : "40 MINUTES ⏱️"} />;
        },
      },
    },
    {
      text: "The judge turned to Preston. Preston turned to his lawyers.",
      shot: {
        camera: COURT_WIDE,
        world: ({ time, dur }) => {
          const turn2 = between(time, dur * 0.5, dur * 0.65);
          return (
            <Court time={time} judgeFace="frown">
              <Character {...PRESTON} position={[2, 0, -1.4]} rotationY={Math.PI - turn2 * 2.2} face="shock" time={time} />
              <Character {...DURT} {...ME_TAG} position={[-5, 0, -1.4]} rotationY={Math.PI} face="neutral" time={time} />
              <Pickles position={[-3.2, 0, -1.6]} rotationY={Math.PI} time={time} />
            </Court>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="👀" color="#ffffff" start={0.1} />,
      },
    },
    {
      text: "His lawyers turned to their phones, and billed him for turning.",
      shot: {
        camera: { from: [5, 5.6, 11], to: [5, 5.4, 10], lookFrom: [5, 3.6, 1.6], fov: 48 },
        world: ({ time }) => <Court time={time} lawyerRot={0} phones />,
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={2400} to={3100} label="TURNING FEE 🔄" color="#7dff8a" countStart={0.6} countEnd={0.9} />,
      },
    },
    {
      text: "The judge said, Your shadow trespassed on this boy.",
      shot: {
        camera: { from: [2, 7, 0], to: [1.6, 6.8, -0.6], lookFrom: [0, 5.2, -8.3], fov: 44 },
        world: ({ time }) => <Court time={time} lawyers={false} judgeFace="frown" />,
        overlay: (ctx) => <ChatBubble ctx={ctx} name="JUDGE ⚖️" nameColor="#ffffff" text="Your shadow TRESPASSED on this boy." top={1100} start={0.3} />,
      },
    },
    {
      text: "Fifty thousand dollars. Plus shade damages. Plus emotional sunburn.",
      shot: {
        camera: { from: [-8.6, 5.8, 9.6], to: [-8.2, 5.6, 8.8], lookFrom: [-3.6, 3.4, 0], fov: 46 },
        world: ({ time }) => (
          <Court time={time} lawyers={false}>
            <Character {...DURT} {...ME_TAG} position={[-4, 0, -1.4]} rotationY={-0.5} face="evil" time={time} />
            <Pickles position={[-2.4, 0, 2.2]} rotationY={-0.5} time={time} />
          </Court>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={50000} to={400000} label="+ EMOTIONAL SUNBURN ☀️" color="#7dff8a" countStart={0.05} countEnd={0.95} />,
      },
    },
    {
      text: "One million dollars. To Durt.",
      shot: {
        camera: { from: [-4, 5.4, 8], to: [-4, 5.2, 7], lookFrom: [-4, 3.8, -1.4], fov: 46 },
        world: ({ time, dur }) => (
          <Court time={time} lawyers={false}>
            <Character {...DURT} {...ME_TAG} position={[-4, 0, -1.4]} face="grin" time={time} rightArmUp={time > dur * 0.5 ? 1 : 0} leftArmUp={time > dur * 0.5 ? 1 : 0} />
          </Court>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={400000} to={1000000} label="TO DURT 🤑" color="#7dff8a" countStart={0.05} countEnd={0.6} />,
      },
    },
    {
      text: "Pickles got a treat.",
      shot: {
        camera: { from: [0.4, 4.6, 12.4], to: [0.3, 4.4, 11.6], lookFrom: [0, 2.2, 2.6], fov: 44 },
        world: ({ time }) => (
          <Court time={time} lawyers={false} judge={false}>
            <Pickles position={[0, 0, 2.6]} rotationY={0.1} time={time * 1.6} />
            <Bone position={[0.1, 3.4, 4.2]} />
          </Court>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="GOOD BOY 🦴" color="#7dff8a" start={0.3} />,
      },
    },
    {
      text: "Preston paid in cash. Then in cars. Then in the mansion.",
      shot: {
        camera: { from: [0, 6.6, 17], to: [0, 6.2, 15.4], lookFrom: [0, 3.6, 1], fov: 52 },
        world: ({ time, dur }) => (
          <Street time={time} stop={false}>
            <Character {...PRESTON} position={[3.6, 0, 3]} rotationY={-0.8} face="sad" time={time} />
            <Character {...DURT} {...ME_TAG} position={[-1.6, 0, 3]} rotationY={0.6} face="grin" time={time} />
            <CashStack position={[-3.2, 0, 4]} n={Math.max(1, Math.round(between(time, 0, dur * 0.3) * 6))} />
            {time > dur * 0.33 ? <Car position={[-6.6, 0, 0.4]} rotationY={0} color="#ffd23f" /> : null}
            {time > dur * 0.33 ? <Car position={[6.6, 0, 0.4]} rotationY={0} color="#d6342f" /> : null}
            {time > dur * 0.66 ? (
              <TextPlane text="PRESTON'S MANSION 🏰 → DURT" position={[0, 8.4, -2]} width={9} height={1.4} color="#ffe14f" bg="#1c2a5a" />
            ) : null}
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text={ctx.time < ctx.dur * 0.33 ? "CASH 💵" : ctx.time < ctx.dur * 0.66 ? "CARS 🚗🚗" : "MANSION 🏰"} color="#7dff8a" start={0.05} />,
      },
    },
    {
      text: "He still owed me a little, so he had to sell me his shadow.",
      shot: {
        camera: { from: [0, 6, 15], to: [0, 5.8, 13.8], lookFrom: [0, 3, 2.4], fov: 50 },
        world: ({ time, dur }) => {
          const k = between(time, dur * 0.55, dur * 0.95);
          return (
            <Street time={time} stop={false}>
              <Character {...PRESTON} position={[3, 0, 2.4]} rotationY={-0.6} face="sad" time={time} armsForward={time < dur * 0.55 ? 0.5 : 0} />
              {time < dur * 0.55 ? <Paper position={[1.8, 4.2, 3.2]} rotation={[0, -0.3, 0]} text={"SHADOW SALE ✍️\nPRESTON → DURT"} size={[2.4, 1.2]} /> : null}
              <ShadowBlob position={[3 - 6 * k, 0, 3.6]} w={2.6} d={3} />
              <Character {...DURT} {...ME_TAG} position={[-3, 0, 2.4]} rotationY={0.6} face="grin" time={time} />
            </Street>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="SOLD 🏷️" color="#ffe14f" start={0.6} />,
      },
    },
    {
      text: "Now Preston has no shadow. It's very weird at noon.",
      shot: {
        camera: { from: [-3, 6.4, 15], to: [-2.4, 6.2, 13.8], lookFrom: [0, 3, 2], fov: 50 },
        world: ({ time }) => (
          <Street time={time} stop={false}>
            <Character {...PRESTON} position={[0, 0, 2]} face="blank" time={time} />
            <Character {...MAX} position={[-4, 0, 1.4]} rotationY={0.5} face="shock" time={time + 1} />
            <ShadowBlob position={[-4, 0, 2.6]} w={2.2} d={2.6} />
            <Character {...SIS} position={[4, 0, 1.4]} rotationY={-0.5} face="shock" time={time + 2} />
            <ShadowBlob position={[4, 0, 2.6]} w={2.2} d={2.6} />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="NO SHADOW 👻 12:00 PM" color="#ffffff" start={0.3} />,
      },
    },
    {
      text: "And me? I rent out two shadows. Five dollars an hour. Huge in summer.",
      shot: {
        camera: { from: [0, 6.4, 16], to: [0, 6, 14.6], lookFrom: [0, 3, 2], fov: 50 },
        world: ({ time, dur }) => (
          <Street time={time} stop={false}>
            <Character {...DURT} {...ME_TAG} position={[0, 0, 3]} face="grin" time={time} />
            <ShadowBlob position={[-3.6, 0, 3.4]} w={3} d={3} />
            <ShadowBlob position={[3.6, 0, 3.4]} w={3} d={3} />
            <TextPlane text="SHADE $5/HR 🕶️" position={[0, 6.6, 3]} width={4.6} height={1} color="#7dff8a" bg="#1c2a4a" />
            {time > dur * 0.35 ? <Character {...MAX} position={[-3.6, 0, 3.4]} face="smile" time={time + 1} /> : null}
            {time > dur * 0.55 ? <Character {...SIS} position={[3.6, 0, 3.4]} face="smile" time={time + 2} /> : null}
          </Street>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={10} label="PER HOUR ☀️" color="#7dff8a" countStart={0.4} countEnd={0.7} />,
      },
    },
    {
      text: "My mom wants me back in the house now. I told her, shade is a luxury item.",
      shot: {
        camera: { from: [4, 5.6, -3.4], to: [4.4, 5.4, -4.4], lookFrom: [0, 3.8, -13], fov: 50 },
        world: ({ time }) => (
          <>
            <LobbySet time={time} />
            <pointLight position={[-4, 8, -14]} intensity={260} distance={28} color="#ffe6c0" />
            <ambientLight intensity={0.35} />
            <TextPlane text="DURT'S MANSION 🏰" position={[-6, 9, -30.4]} width={9} height={1.6} color="#ffd23f" bg="#1a120c" />
            <Character {...DURT} {...ME_TAG} position={[1.4, 0, -12]} rotationY={-0.4} face="evil" time={time} shades />
            <Character {...MOM} position={[-2, 0, -13]} rotationY={0.6} face="sad" time={time + 1} armsForward={0.5} />
          </>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="MOM" nameColor="#c9a2ff" text="Can I come in? 🥺" top={430} start={0.05} />
            <ChatBubble ctx={ctx} {...ME_TAG} text="Shade is a luxury item 🕶️" top={560} start={0.55} />
          </>
        ),
      },
    },
    {
      text: "Preston is suing the sun now.",
      shot: {
        camera: COURT_WIDE,
        world: ({ time }) => (
          <Court time={time} screen={"PRESTON\nvs\nTHE SUN ☀️"}>
            <Character {...PRESTON} position={[2, 0, -1.4]} rotationY={Math.PI} face="evil" time={time} rightArmUp={0.8} />
          </Court>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="PRESTON vs THE SUN ☀️" color="#ffb35c" start={0.2} />,
      },
    },
  ],
};
