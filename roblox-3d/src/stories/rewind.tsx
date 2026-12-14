import React from "react";
import { AbsoluteFill } from "remotion";
import { BigLabel, ChatBubble, Flash } from "../engine/Overlays";
import { between } from "../engine/motion";
import type { ShotCtx, Story } from "../engine/types";
import { Box, Character } from "../three/Character";
import type { Look } from "../three/Character";
import { BedroomSet, DawnTownSet, FamilyHomeSet, Paper } from "../three/Sets2";
import { BurgerInteriorSet, SoccerBall, SoccerFieldSet } from "../three/Sets3";
import { IceCream, Ladder, Pizza, Teddy, Vase } from "../three/Sets4";
import { TextPlane } from "../three/Character";
import { DURT, MOM, SIS } from "./cast";

const ME = { ...DURT, name: "DURT", nameColor: "#ffd23f" };
/** Durt's size at each age. */
const AGE: Record<number, number> = { 13: 1, 12: 0.93, 8: 0.72, 7: 0.64 };
const COACH: Look = { skin: "#c98f5e", shirt: "#d6342f", pants: "#1a1a1a", hair: "none", cap: "#d6342f" } as Look;
const TEACHER: Look = { skin: "#f2c79b", shirt: "#3b7a8f", pants: "#2a2a3a", hair: "long", hairColor: "#7a4a2a" };
const CRUSH: Look = { skin: "#e8b98a", shirt: "#ffd23f", pants: "#3b4a8c", hair: "long", hairColor: "#2b1a10" };
const KIDS: Look[] = [
  { skin: "#f2c79b", shirt: "#ff8a2a", pants: "#2a2a3a", hair: "spiky", hairColor: "#e0b050" },
  { skin: "#8d5a3b", shirt: "#7dff4f", pants: "#1b2f8c", hair: "slick", hairColor: "#1a1a1a" },
  { skin: "#e8b98a", shirt: "#4fe3ff", pants: "#3b2a5a", hair: "spiky", hairColor: "#5a3418" },
  { skin: "#f2d3b8", shirt: "#ff4fa8", pants: "#2a2a3a", hair: "long", hairColor: "#c8702a" },
];
const TEAM = "#1f2f86";
const RIVAL = "#d6342f";

/** Blue VHS-style rewind overlay: tint, scan lines and a ⏪ badge. strength 0..1. */
const RewindFX: React.FC<{ ctx: ShotCtx; strength: number; label?: string }> = ({ ctx, strength, label = "⏪ -10s" }) => {
  if (strength <= 0.01) return null;
  const jitter = Math.sin(ctx.frame * 1.7) * 6 * strength;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `rgba(40,110,255,${0.28 * strength})`, mixBlendMode: "screen" }} />
      <AbsoluteFill
        style={{
          opacity: 0.35 * strength,
          backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.25) 0px, rgba(255,255,255,0.25) 2px, transparent 2px, transparent 9px)",
          transform: `translateY(${jitter}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 70,
          fontFamily: "Arial Black, sans-serif",
          fontSize: 92,
          color: "#ffffff",
          opacity: strength,
          textShadow: "0 0 18px #3a7bff, 4px 4px 0 #000",
        }}
      >
        {label}
      </div>
    </AbsoluteFill>
  );
};
const AgeLabel: React.FC<{ ctx: ShotCtx; age: number | string; color?: string }> = ({ ctx, age, color = "#9fd0ff" }) => (
  <BigLabel ctx={ctx} text={`AGE ${age}`} color={color} />
);
/** Pulses the rewind look over the [a, b] part of a shot. */
const pulse = (t: number, a: number, b: number) => (t < a || t > b ? 0 : Math.sin(((t - a) / (b - a)) * Math.PI));

const Home: React.FC<{ time: number; night?: number; children?: React.ReactNode }> = ({ time, night = 0, children }) => (
  <FamilyHomeSet time={time} night={night}>
    {children}
  </FamilyHomeSet>
);
const Street: React.FC<{ time: number; banner?: string; children?: React.ReactNode }> = ({ time, banner, children }) => (
  <DawnTownSet time={time} sun={1} banner={banner}>
    {children}
  </DawnTownSet>
);
const Field: React.FC<{ time: number; crowd?: number; children?: React.ReactNode }> = ({ time, crowd = 0, children }) => (
  <SoccerFieldSet time={time}>
    {Array.from({ length: 8 }, (_, i) => (
      <Character key={i} {...KIDS[i % 4]} position={[-14 + i * 4, 0, 14]} rotationY={Math.PI} face={crowd > 0 ? "grin" : "frown"} time={time + i} lift={crowd * Math.abs(Math.sin(time * 9 + i)) * 0.8} rightArmUp={crowd} />
    ))}
    {children}
  </SoccerFieldSet>
);
const Cafeteria: React.FC<{ time: number; children?: React.ReactNode }> = ({ time, children }) => (
  <BurgerInteriorSet time={time}>
    <TextPlane text="CAFETERIA" position={[0, 9.6, -8.7]} width={6} height={1} color="#ffffff" bg="#1f2f86" />
    {children}
  </BurgerInteriorSet>
);

export const rewindStory: Story = {
  id: "Rewind",
  title: "The Rewind",
  fps: 30,
  loop: true,
  voiceover: "vo/rewind.mp3",
  timings: [{ start: 0, end: 4.737 }, { start: 4.783, end: 7.721 }, { start: 7.767, end: 9.973 }, { start: 10.008, end: 12.121 }, { start: 12.167, end: 14.919 }, { start: 14.942, end: 17.067 }, { start: 17.102, end: 19.934 }, { start: 19.958, end: 22.221 }, { start: 22.256, end: 24.148 }, { start: 24.218, end: 26.215 }, { start: 26.238, end: 27.655 }, { start: 27.701, end: 29.268 }, { start: 29.303, end: 30.139 }, { start: 30.174, end: 31.811 }, { start: 32.143, end: 34.047 }, { start: 34.256, end: 35.638 }, { start: 35.696, end: 38.633 }, { start: 38.656, end: 40.943 }, { start: 40.978, end: 43.068 }, { start: 43.161, end: 44.682 }, { start: 44.705, end: 46.83 }, { start: 46.853, end: 48.281 }, { start: 48.305, end: 50.174 }, { start: 50.255, end: 53.599 }, { start: 53.645, end: 56.072 }, { start: 56.165, end: 57.767 }, { start: 57.883, end: 61.111 }, { start: 61.227, end: 63.584 }, { start: 63.921, end: 67.276 }, { start: 67.311, end: 69.018 }, { start: 69.053, end: 71.131 }, { start: 71.166, end: 72.698 }, { start: 72.733, end: 75.113 }, { start: 75.171, end: 76.646 }, { start: 76.692, end: 79.873 }, { start: 79.955, end: 82.579 }, { start: 82.671, end: 83.403 }, { start: 83.472, end: 84.216 }, { start: 84.285, end: 86.34 }, { start: 86.41, end: 87.896 }, { start: 87.954, end: 89.428 }, { start: 89.486, end: 91.994 }, { start: 92.052, end: 94.572 }, { start: 94.915, end: 97.341 }, { start: 97.62, end: 100.488 }, { start: 100.697, end: 103.239 }, { start: 103.286, end: 105.155 }, { start: 105.236, end: 108.36 }, { start: 108.452, end: 111.1 }, { start: 111.169, end: 112.853 }, { start: 112.911, end: 114.478 }, { start: 114.513, end: 117.369 }, { start: 117.52, end: 120.504 }],
  wordTimes: [[0, 0.139], [0.186, 0.337], [0.395, 0.72], [0.766, 0.824], [0.917, 1.022], [1.08, 1.393], [1.428, 1.614], [1.649, 1.741], [1.8, 1.997], [2.067, 2.415], [2.438, 2.577], [2.635, 2.868], [2.914, 3.1], [3.135, 3.158], [3.239, 3.344], [3.425, 3.587], [3.646, 3.692], [3.808, 3.924], [3.994, 4.133], [4.168, 4.296], [4.354, 4.737], [4.783, 4.934], [4.981, 5.155], [5.213, 5.677], [5.712, 5.863], [5.921, 6.432], [6.467, 6.583], [6.629, 6.745], [6.769, 6.931], [6.989, 7.163], [7.198, 7.256], [7.279, 7.721], [7.767, 8.057], [8.081, 8.15], [8.231, 8.591], [8.638, 8.696], [8.742, 8.87], [8.893, 8.94], [8.963, 9.033], [9.056, 9.218], [9.242, 9.973], [10.008, 10.147], [10.217, 10.449], [10.484, 10.542], [10.588, 10.786], [10.832, 10.902], [10.971, 11.25], [11.297, 11.622], [11.645, 12.121], [12.167, 12.667], [12.725, 12.945], [12.992, 13.166], [13.201, 13.421], [13.491, 13.758], [13.804, 14.153], [14.187, 14.385], [14.408, 14.443], [14.478, 14.919], [14.942, 15.07], [15.116, 15.511], [15.534, 15.604], [15.662, 15.917], [15.941, 16.022], [16.057, 16.312], [16.347, 16.37], [16.405, 16.579], [16.602, 16.707], [16.765, 17.067], [17.102, 17.229], [17.299, 17.322], [17.392, 17.554], [17.612, 17.763], [17.798, 18.146], [18.274, 18.53], [18.588, 18.982], [19.04, 19.133], [19.18, 19.493], [19.551, 19.934], [19.958, 20.225], [20.271, 20.538], [20.585, 20.724], [20.759, 20.817], [20.863, 21.095], [21.153, 21.281], [21.328, 21.362], [21.397, 21.617], [21.675, 21.826], [21.861, 22.221], [22.256, 22.419], [22.477, 22.639], [22.662, 22.732], [22.767, 23.022], [23.057, 23.371], [23.417, 23.603], [23.638, 23.684], [23.73, 23.8], [23.847, 24.148], [24.218, 24.45], [24.508, 24.822], [24.845, 25.1], [25.147, 25.507], [25.565, 25.634], [25.751, 25.855], [25.89, 25.96], [25.994, 26.215], [26.238, 26.331], [26.366, 26.563], [26.598, 26.784], [26.807, 26.993], [27.039, 27.318], [27.364, 27.655], [27.701, 27.771], [27.887, 28.247], [28.27, 28.374], [28.421, 28.572], [28.618, 28.734], [28.769, 28.839], [28.874, 29.268], [29.303, 29.675], [29.721, 30.139], [30.174, 30.22], [30.313, 30.487], [30.534, 30.917], [30.952, 31.149], [31.207, 31.405], [31.451, 31.811], [32.143, 32.224], [32.34, 32.782], [32.805, 33.025], [33.049, 33.35], [33.374, 33.49], [33.548, 34.047], [34.256, 34.384], [34.43, 34.616], [34.639, 34.976], [35.022, 35.15], [35.185, 35.638], [35.696, 35.8], [35.858, 36.056], [36.102, 36.334], [36.369, 36.439], [36.485, 36.671], [36.729, 36.822], [36.845, 37.263], [37.286, 37.402], [37.46, 37.797], [37.832, 38.122], [38.169, 38.25], [38.32, 38.633], [38.656, 38.784], [38.807, 38.912], [38.958, 38.981], [39.028, 39.225], [39.248, 39.597], [39.655, 39.748], [39.817, 40.073], [40.142, 40.351], [40.386, 40.456], [40.502, 40.943], [40.978, 41.025], [41.094, 41.199], [41.234, 41.501], [41.535, 41.849], [41.884, 42], [42.046, 42.093], [42.128, 42.29], [42.325, 42.464], [42.499, 42.546], [42.581, 43.068], [43.161, 43.266], [43.335, 43.359], [43.405, 43.661], [43.695, 44.16], [44.218, 44.682], [44.705, 44.775], [44.833, 45.019], [45.077, 45.309], [45.356, 45.414], [45.448, 45.472], [45.507, 45.681], [45.716, 46.099], [46.273, 46.83], [46.853, 46.888], [46.935, 47.132], [47.178, 47.596], [47.678, 48.281], [48.305, 48.351], [48.409, 48.676], [48.711, 48.85], [48.873, 49.059], [49.129, 49.477], [49.593, 50.174], [50.255, 50.51], [50.557, 50.824], [50.882, 51.068], [51.114, 51.161], [51.207, 51.277], [51.335, 51.729], [51.846, 52.414], [52.473, 52.972], [53.041, 53.599], [53.645, 53.692], [53.784, 53.959], [54.005, 54.377], [54.423, 54.446], [54.493, 54.795], [54.841, 55.108], [55.155, 55.329], [55.364, 55.561], [55.596, 55.619], [55.689, 56.072], [56.165, 56.292], [56.35, 56.792], [56.838, 56.873], [56.943, 57.035], [57.082, 57.21], [57.233, 57.395], [57.453, 57.767], [57.883, 57.976], [58.034, 58.208], [58.231, 58.313], [58.347, 58.789], [58.823, 58.928], [58.974, 59.218], [59.265, 59.497], [59.532, 59.81], [59.845, 59.95], [60.019, 60.205], [60.263, 60.356], [60.379, 60.426], [60.46, 60.577], [60.623, 60.693], [60.762, 61.111], [61.227, 61.587], [61.633, 61.807], [61.854, 62.167], [62.214, 62.388], [62.423, 62.608], [62.631, 62.864], [62.922, 62.945], [63.026, 63.584], [63.921, 64.06], [64.118, 64.594], [64.664, 64.757], [64.803, 64.943], [64.989, 65.198], [65.245, 65.454], [65.488, 65.57], [65.628, 65.732], [65.779, 65.848], [65.895, 66.197], [66.231, 66.313], [66.347, 66.603], [66.649, 66.777], [66.8, 66.835], [66.882, 67.276], [67.311, 67.416], [67.485, 67.776], [67.834, 68.077], [68.112, 68.228], [68.298, 68.449], [68.484, 68.565], [68.623, 69.018], [69.053, 69.204], [69.25, 69.32], [69.366, 69.865], [69.912, 69.958], [70.028, 70.167], [70.202, 70.225], [70.272, 70.515], [70.55, 70.608], [70.643, 70.713], [70.748, 71.131], [71.166, 71.317], [71.363, 71.386], [71.433, 71.618], [71.688, 72.002], [72.025, 72.129], [72.164, 72.187], [72.245, 72.698], [72.733, 72.826], [72.884, 73.116], [73.174, 73.255], [73.302, 73.557], [73.592, 73.697], [73.743, 73.766], [73.824, 74.103], [74.126, 74.208], [74.254, 74.335], [74.382, 74.591], [74.626, 74.846], [74.904, 75.113], [75.171, 75.218], [75.287, 75.415], [75.462, 75.88], [75.914, 76.03], [76.065, 76.089], [76.158, 76.286], [76.321, 76.367], [76.425, 76.646], [76.692, 76.832], [76.866, 76.89], [76.936, 77.041], [77.122, 77.528], [77.644, 77.818], [77.842, 77.993], [78.039, 78.445], [78.503, 78.596], [78.643, 78.747], [78.782, 78.863], [78.898, 79.223], [79.27, 79.49], [79.525, 79.873], [79.955, 80.164], [80.198, 80.268], [80.326, 80.698], [80.756, 80.976], [81.011, 81.499], [81.557, 81.708], [81.731, 81.905], [81.952, 82.021], [82.091, 82.579], [82.671, 82.718], [82.799, 83.008], [83.043, 83.403], [83.472, 83.542], [83.658, 84.216], [84.285, 84.483], [84.552, 84.831], [84.877, 85.249], [85.284, 85.388], [85.423, 85.516], [85.562, 85.853], [85.887, 85.957], [85.992, 86.34], [86.41, 86.526], [86.596, 86.77], [86.816, 86.909], [86.967, 87.304], [87.35, 87.478], [87.501, 87.524], [87.559, 87.896], [87.954, 88.012], [88.128, 88.349], [88.418, 88.523], [88.604, 88.685], [88.732, 88.883], [88.929, 88.987], [89.022, 89.428], [89.486, 89.614], [89.661, 89.951], [89.974, 90.23], [90.264, 90.601], [90.659, 91.019], [91.042, 91.182], [91.228, 91.414], [91.437, 91.483], [91.518, 91.576], [91.623, 91.994], [92.052, 92.308], [92.343, 92.366], [92.435, 92.54], [92.586, 92.842], [92.888, 93.19], [93.225, 93.353], [93.411, 93.434], [93.492, 93.585], [93.631, 93.863], [93.898, 93.933], [93.968, 94.165], [94.2, 94.572], [94.915, 95.066], [95.124, 95.31], [95.345, 95.414], [95.461, 95.739], [95.821, 96.088], [96.134, 96.343], [96.401, 96.529], [96.564, 96.784], [96.807, 96.924], [96.97, 97.341], [97.62, 97.841], [97.899, 98.166], [98.235, 98.282], [98.398, 98.607], [98.642, 98.711], [98.77, 98.932], [98.978, 99.037], [99.06, 99.187], [99.211, 99.292], [99.35, 99.513], [99.559, 99.675], [99.722, 99.768], [99.814, 99.965], [100.023, 100.186], [100.256, 100.488], [100.697, 100.824], [100.871, 101.242], [101.277, 101.347], [101.405, 101.684], [101.73, 101.869], [101.927, 102.287], [102.322, 102.485], [102.508, 102.752], [102.821, 103.239], [103.286, 103.541], [103.564, 103.704], [103.739, 103.797], [103.831, 103.866], [103.913, 104.215], [104.261, 104.424], [104.458, 104.76], [104.795, 105.155], [105.236, 105.364], [105.422, 105.573], [105.666, 105.817], [105.886, 106.119], [106.154, 106.479], [106.537, 106.769], [106.85, 107.117], [107.152, 107.442], [107.489, 107.605], [107.64, 107.709], [107.744, 107.988], [108.034, 108.36], [108.452, 108.65], [108.685, 108.731], [108.766, 108.836], [108.882, 109.114], [109.149, 109.288], [109.335, 109.451], [109.567, 109.822], [109.869, 110.171], [110.217, 110.31], [110.356, 110.38], [110.438, 111.1], [111.169, 111.262], [111.32, 111.541], [111.587, 111.784], [111.819, 111.889], [111.912, 111.959], [111.993, 112.214], [112.284, 112.504], [112.551, 112.853], [112.911, 113.015], [113.062, 113.189], [113.224, 113.329], [113.363, 113.445], [113.503, 113.607], [113.654, 113.7], [113.747, 113.956], [114.014, 114.199], [114.257, 114.478], [114.513, 114.641], [114.71, 115.256], [115.302, 115.43], [115.5, 115.732], [115.755, 115.836], [115.894, 116.243], [116.278, 116.382], [116.44, 116.614], [116.649, 116.742], [116.835, 117.369], [117.52, 117.961], [118.054, 118.205], [118.251, 118.414], [118.472, 118.762], [118.797, 118.913], [118.936, 119.006], [119.087, 119.47], [119.505, 119.61], [119.656, 120.504]],
  post: {
    hook: "I can rewind time 10 seconds… but every rewind makes me 1 year younger ⏪",
    caption: "The Rewind ⏪ Every rewind costs a year… #roblox #robloxstory #superpower #sister #fyp",
    tags: ["roblox", "robloxstory", "superpower", "rewind", "shorts"],
  },
  lines: [
    {
      text: "In this town, I can rewind time by ten seconds, but every time I do it, I get one year younger.",
      shot: {
        camera: { from: [0, 5.4, 15], to: [0, 5, 12.5], lookFrom: [0, 3.2, 4], fov: 48 },
        world: ({ time, dur }) => (
          <Street time={time}>
            <Character {...ME} position={[0, 0, 4]} face="grin" time={time} scale={1 - 0.07 * between(time, dur * 0.6, dur * 0.85)} />
          </Street>
        ),
        overlay: (ctx) => (
          <>
            <RewindFX ctx={ctx} strength={pulse(ctx.t, 0.55, 0.95)} label="⏪ = -1 YEAR" />
            <BigLabel ctx={ctx} text="⏪ 10 SECONDS" color="#9fd0ff" />
          </>
        ),
      },
    },
    {
      text: "I'm Durt Dingus, I'm thirteen, and I've only used it twice.",
      shot: {
        camera: { from: [1.4, 6, 9.5], to: [1, 5.6, 8], lookFrom: [-0.5, 3.6, 0], fov: 46 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0.9}>
            <Character {...ME} position={[-0.5, 0, 0]} rotationY={0.3} face="grin" time={time} rightArmUp={0.5} />
          </BedroomSet>
        ),
        overlay: (ctx) => <AgeLabel ctx={ctx} age={13} color="#ffd23f" />,
      },
    },
    {
      text: "Once to un-trip in front of the whole cafeteria.",
      shot: {
        camera: { from: [3.4, 6, 10.2], to: [3, 5.7, 9.2], lookFrom: [0, 3, 1], fov: 54 },
        world: ({ time, dur }) => {
          const t = time / dur;
          const fall = t < 0.5 ? between(t, 0.1, 0.45) : 1 - between(t, 0.55, 0.8);
          return (
            <Cafeteria time={time}>
              <group position={[0, 0, 2]} rotation={[fall * 1.2, 0, 0]}>
                <Character {...ME} position={[0, 0, 0]} face={fall > 0.3 ? "shock" : "neutral"} time={time} armsForward={0.6} />
                <Box size={[1.6, 0.1, 1]} position={[0, 3.1, 1.1]} color="#c04040" tex="none" />
              </group>
              {KIDS.map((k, i) => (
                <Character key={i} {...k} position={[-6 + i * 4 + (i > 1 ? 1.5 : 0), 0, -0.6]} rotationY={i < 2 ? 0.4 : -0.4} face={fall > 0.3 ? "grin" : "neutral"} time={time + i} laugh={fall} />
              ))}
            </Cafeteria>
          );
        },
        overlay: (ctx) => <RewindFX ctx={ctx} strength={pulse(ctx.t, 0.45, 0.85)} />,
      },
    },
    {
      text: "And once to catch my mom's favorite vase.",
      shot: {
        camera: { from: [-1.6, 5.6, 13], to: [-1.8, 5.3, 11.6], lookFrom: [-2.4, 3, 2], fov: 46 },
        world: ({ time, dur }) => {
          const k = between(time, 0, dur * 0.55);
          return (
            <Home time={time}>
              <Box size={[1.6, 3, 1.2]} position={[-4.4, 1.5, 1]} color="#7a4b2a" tex="wood" />
              <Vase position={[-4.4 + k * 2, 3 - k * 0.5, 1.6 + k * 0.8]} tilt={k * 1.2} />
              <Character {...ME} position={[-0.6, 0, 2.6]} rotationY={-1.1} face={k > 0.9 ? "grin" : "shock"} time={time} armsForward={1} />
            </Home>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="SAVED 🏺" start={0.6} />,
      },
    },
    {
      text: "Rewinding feels like being sucked backwards through a straw.",
      shot: {
        camera: { from: [0, 4.6, 11], to: [0, 4.4, 6], lookFrom: [0, 3, -2], fov: 60, shake: 0.08 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...ME} position={[0, 0.6, 4 - time * 6]} rotationY={Math.PI} face="shock" time={time} armsOut={1} />
            {Array.from({ length: 14 }, (_, i) => (
              <Box key={i} size={[0.06, 0.06, 6]} position={[-5 + (i % 7) * 1.6, 1 + Math.floor(i / 7) * 4.5, 2 - ((time * 30 + i * 3) % 30)]} color="#bfe0ff" emissive="#8fc0ff" emissiveIntensity={2} tex="none" />
            ))}
          </Street>
        ),
        overlay: (ctx) => <RewindFX ctx={ctx} strength={1} label="⏪⏪⏪" />,
      },
    },
    {
      text: "And afterwards, my clothes are always a little too big.",
      shot: {
        camera: { from: [0.6, 4.6, 9], to: [0.4, 4.3, 7.6], lookFrom: [0, 2.8, 2], fov: 46 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0.9}>
            <Character {...ME} position={[0, 0, 2]} face="frown" time={time} scale={0.93} headTilt={0.35} />
            <Box size={[1.9, 0.5, 1.2]} position={[0, 1.95, 2]} color="#1f2f86" tex="none" />
          </BedroomSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="👕 TOO BIG" />,
      },
    },
    {
      text: "So I made one rule: never rewind for anything small.",
      shot: {
        camera: { from: [-1.6, 6.4, 3], to: [-1.8, 6.2, 1.8], lookFrom: [-2.5, 4.7, -8.6], fov: 44 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0.9}>
            <Paper position={[-2.5, 6, -8.7]} rotation={[0, 0, 0]} text={"RULE #1\nNEVER REWIND\nFOR SMALL STUFF"} size={[3.2, 2.6]} />
          </BedroomSet>
        ),
      },
    },
    {
      text: "Because nobody else in town has a power like mine.",
      shot: {
        camera: { from: [3, 6, 18], to: [2.6, 5.6, 16], lookFrom: [0, 3.4, 4], fov: 50 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...ME} position={[0, 0, 4]} face="evil" time={time} scale={0.93} glowEyes={0.6} />
            {KIDS.map((k, i) => (
              <Character key={i} {...k} position={[-9 + i * 5 + (i > 1 ? 3 : 0), 0, 2]} rotationY={i > 1 ? -0.5 : 0.5} face="neutral" time={time + i} />
            ))}
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="⏪ ONLY ME" color="#9fd0ff" />,
      },
    },
    {
      text: "Then came the biggest soccer game of the year.",
      shot: {
        camera: { from: [0, 14, 30], to: [0, 12, 24], lookFrom: [0, 2, -10], fov: 56 },
        world: ({ time }) => (
          <Field time={time}>
            {[TEAM, TEAM, RIVAL, RIVAL].map((c, i) => (
              <Character key={i} skin="#e8b98a" shirt={c} pants="#f2f2f2" hair="spiky" hairColor="#2b1a10" position={[-8 + i * 5, 0, -4 + (i % 2) * 3]} rotationY={Math.PI} face="neutral" time={time + i} />
            ))}
          </Field>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="THE FINAL ⚽" />,
      },
    },
    {
      text: "Last minute. Tie game. I had the ball.",
      shot: {
        camera: { from: [-8, 5, 10], to: [-6, 4.8, 8], lookFrom: [0, 2.4, -4 - 0], fov: 50 },
        world: ({ time }) => {
          const z = 2 - time * 2.5;
          return (
            <Field time={time}>
              <Character {...ME} scale={0.93} position={[0, 0, z]} rotationY={Math.PI} face="evil" time={time} walk={time * 12} walkAmount={1} run />
              <SoccerBall position={[0, 0.35, z - 1]} />
              <Character skin="#e8b98a" shirt={RIVAL} pants="#f2f2f2" hair="spiky" position={[3, 0, z - 2]} rotationY={-2.6} face="frown" time={time} walk={time * 12} walkAmount={1} run />
            </Field>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="1 – 1" color="#ffffff" />,
      },
    },
    {
      text: "The clock showed three seconds left.",
      shot: {
        camera: { from: [0, 6, 6], to: [0, 5.6, 4], lookFrom: [0, 3, -12], fov: 50 },
        world: ({ time }) => (
          <Field time={time}>
            <Character {...ME} scale={0.93} position={[0, 0, -8]} rotationY={Math.PI} time={time} />
            <SoccerBall position={[0, 0.35, -9]} />
          </Field>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text={`0:0${Math.max(1, 3 - Math.floor(ctx.t * 3))}`} color="#ff4f4f" />,
      },
    },
    {
      text: "I kicked. The ball hit the post.",
      shot: {
        camera: { from: [2.6, 4.4, -1.6], to: [2.2, 4.1, -2.8], lookFrom: [0, 2, -16], fov: 52 },
        world: ({ time, dur }) => {
          const k = between(time, dur * 0.1, dur * 0.6);
          const back = between(time, dur * 0.6, dur);
          return (
            <Field time={time}>
              <Character {...ME} scale={0.93} position={[0, 0, -9]} rotationY={Math.PI} face={back > 0 ? "shock" : "evil"} time={time} />
              <SoccerBall position={[k * 3.6 - back * 2, 0.4 + Math.sin(k * Math.PI) * 2, -10 - k * 10 + back * 4]} />
            </Field>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="CLANG 🥅" color="#ff4f4f" start={0.55} />,
      },
    },
    {
      text: "Everyone groaned.",
      shot: {
        camera: { from: [0, 4.5, 2], to: [0, 4.3, 3.5], lookFrom: [0, 3.5, 14], fov: 56 },
        world: ({ time }) => <Field time={time} />,
      },
    },
    {
      text: "I told myself, just once more.",
      shot: {
        camera: { from: [0.4, 4.4, -4.5], to: [0.3, 4.3, -5.2], lookFrom: [0, 4, -9], fov: 40 },
        world: ({ time }) => (
          <Field time={time}>
            <Character {...ME} scale={0.93} position={[0, 0, -9]} rotationY={0} face="evil" time={time} />
          </Field>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="DURT" nameColor="#ffd23f" text="just ONE more ⏪" start={0.15} />,
      },
    },
    {
      text: "I rewound, kicked again, and scored.",
      shot: {
        camera: { from: [2.6, 4.4, -1.6], to: [2.2, 4.1, -2.8], lookFrom: [0, 2, -16], fov: 52 },
        world: ({ time, dur }) => {
          const k = between(time, dur * 0.4, dur * 0.85);
          return (
            <Field time={time}>
              <Character {...ME} scale={0.93} position={[0, 0, -9]} rotationY={Math.PI} face="evil" time={time} />
              <SoccerBall position={[k * 1.2, 0.4 + Math.sin(k * Math.PI) * 1.8, -10 - k * 11]} />
            </Field>
          );
        },
        overlay: (ctx) => (
          <>
            <RewindFX ctx={ctx} strength={pulse(ctx.t, 0, 0.35)} />
            <BigLabel ctx={ctx} text="GOOOAL ⚽" start={0.8} />
          </>
        ),
      },
    },
    {
      text: "The whole stadium went crazy.",
      shot: {
        camera: { from: [0, 5, 2], to: [0, 5.2, 4], lookFrom: [0, 3.5, 14], fov: 58, shake: 0.05 },
        world: ({ time }) => <Field time={time} crowd={1} />,
      },
    },
    {
      text: "My coach lifted me onto his shoulders, and everyone chanted my name.",
      shot: {
        camera: { from: [3, 7, 12], to: [2.6, 6.8, 10], lookFrom: [0, 5.6, 0], fov: 50 },
        world: ({ time }) => (
          <Field time={time} crowd={1}>
            <Character {...COACH} position={[0, 0, 0]} face="grin" time={time} rightArmUp={1} leftArmUp={1} />
            <Character {...ME} scale={0.93} position={[0, 4.3, 0.2]} face="grin" time={time} rightArmUp={1} leftArmUp={1} />
          </Field>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="DURT! DURT! DURT!" />,
      },
    },
    {
      text: "But when I looked down, my jersey reached my knees.",
      shot: {
        camera: { from: [0.6, 4.2, 10], to: [0.4, 4, 9], lookFrom: [0, 2.8, 2], fov: 44 },
        world: ({ time }) => (
          <Field time={time}>
            <Character {...ME} position={[0, 0, 2]} scale={0.86} face="shock" time={time} headTilt={0.4} />
            <Box size={[2.05, 1.1, 1.15]} position={[0, 1.45, 2]} color="#1f2f86" tex="none" />
            {[-0.62, 0, 0.62].map((x) => (
              <Box key={x} size={[0.28, 1.1, 1.17]} position={[x, 1.45, 2]} color="#8e1b3a" tex="none" />
            ))}
          </Field>
        ),
      },
    },
    {
      text: "I was twelve now. And it felt kind of amazing.",
      shot: {
        camera: { from: [0.8, 4.4, 8.5], to: [0.6, 4.2, 7.2], lookFrom: [0, 3, 2], fov: 44 },
        world: ({ time }) => (
          <Field time={time}>
            <Character {...ME} position={[0, 0, 2]} scale={AGE[12]} face="grin" time={time} shades rightArmUp={0.7} />
          </Field>
        ),
        overlay: (ctx) => <AgeLabel ctx={ctx} age={12} />,
      },
    },
    {
      text: "So I started rewinding everything.",
      shot: {
        camera: { from: [0, 5, 14], to: [0, 4.6, 12], lookFrom: [0, 3, 3], fov: 48 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...ME} position={[0, 0, 3]} scale={AGE[12]} face="evil" time={time} rightArmUp={1} />
          </Street>
        ),
        overlay: (ctx) => <RewindFX ctx={ctx} strength={0.6 + 0.4 * Math.abs(Math.sin(ctx.t * 9))} label="⏪⏪⏪⏪" />,
      },
    },
    {
      text: "A wrong answer on a math test. Rewind.",
      shot: {
        camera: { from: [5, 7.4, -2.2], to: [5, 7, -2.8], lookFrom: [5, 3.15, -4.5], fov: 44 },
        world: ({ time, dur }) => (
          <BedroomSet time={time} sun={0.9}>
            <Paper position={[5, 3.15, -5.8]} text={time < dur * 0.6 ? "MATH TEST\n2 + 2 = 5 ❌" : "MATH TEST\n2 + 2 = 4 ✔"} size={[2.4, 1.6]} />
          </BedroomSet>
        ),
        overlay: (ctx) => <RewindFX ctx={ctx} strength={pulse(ctx.t, 0.5, 0.9)} />,
      },
    },
    {
      text: "A burnt pizza. Rewind.",
      shot: {
        camera: { from: [9, 6.6, -4], to: [9, 6.4, -4.6], lookFrom: [9, 3.7, -8.4], fov: 44 },
        world: ({ time, dur }) => (
          <Home time={time}>
            <Pizza position={[9, 3.75, -8.3]} burnt={time < dur * 0.55 ? 1 : 0} />
          </Home>
        ),
        overlay: (ctx) => <RewindFX ctx={ctx} strength={pulse(ctx.t, 0.45, 0.9)} />,
      },
    },
    {
      text: "A dropped ice cream cone. Rewind.",
      shot: {
        camera: { from: [1.2, 4.8, 11.5], to: [1, 4.6, 10.4], lookFrom: [0.6, 3, 3], fov: 44 },
        world: ({ time, dur }) => {
          const drop = time < dur * 0.55 ? between(time, 0, dur * 0.3) : 0;
          return (
            <Street time={time}>
              <Character {...ME} position={[0, 0, 3]} scale={AGE[12]} face={drop > 0.5 ? "sad" : "grin"} time={time} rightArmUp={0.3} />
              <IceCream position={[0.9, 2.9 - drop * 2.8, 3.8]} s={0.9} />
            </Street>
          );
        },
        overlay: (ctx) => <RewindFX ctx={ctx} strength={pulse(ctx.t, 0.45, 0.9)} />,
      },
    },
    {
      text: "Saying something dumb to my crush. Rewind, rewind, rewind.",
      shot: {
        camera: { from: [0, 4.6, 11], to: [0, 4.4, 9.6], lookFrom: [0, 3, 3], fov: 46 },
        world: ({ time, dur }) => (
          <Street time={time}>
            <Character {...ME} position={[-1.6, 0, 3]} rotationY={0.9} scale={AGE[12] - 0.08 * between(time, dur * 0.4, dur)} face="shock" time={time} />
            <Character {...CRUSH} position={[1.8, 0, 3]} rotationY={-0.9} face="frown" time={time} />
          </Street>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="DURT" nameColor="#ffd23f" text="u look like a potato 🥔" start={0.02} />
            <RewindFX ctx={ctx} strength={ctx.t > 0.4 ? Math.abs(Math.sin(ctx.t * 14)) : 0} />
          </>
        ),
      },
    },
    {
      text: "I even rewound a sneeze once, just because I could.",
      shot: {
        camera: { from: [0.4, 3.8, 6], to: [0.3, 3.7, 5.2], lookFrom: [0, 3.2, 1.5], fov: 40 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0.9}>
            <Character {...ME} position={[0, 0, 1.5]} scale={0.8} face="shock" time={time} headTilt={-0.2} />
          </BedroomSet>
        ),
        overlay: (ctx) => (
          <>
            <BigLabel ctx={ctx} text="ACHOO 🤧" />
            <RewindFX ctx={ctx} strength={pulse(ctx.t, 0.4, 0.8)} />
          </>
        ),
      },
    },
    {
      text: "By Friday, I was eight years old.",
      shot: {
        camera: { from: [0.8, 4, 8.6], to: [0.6, 3.8, 7.4], lookFrom: [0, 2.2, 1.5], fov: 46 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0.9}>
            <Character {...ME} position={[0, 0, 1.5]} scale={AGE[8]} face="shock" time={time} />
          </BedroomSet>
        ),
        overlay: (ctx) => <AgeLabel ctx={ctx} age={8} color="#ff9f2a" />,
      },
    },
    {
      text: "My voice was squeaky. My shoes didn't fit. My mom had to cut my food.",
      shot: {
        camera: { from: [3, 6.2, 9], to: [3, 5.8, 7.6], lookFrom: [3, 3.3, -1], fov: 46 },
        world: ({ time }) => (
          <Home time={time}>
            <Character {...ME} position={[2, 0, 1.2]} rotationY={Math.PI} scale={AGE[8]} face="sad" time={time} />
            <Character {...MOM} position={[4.4, 0, -2.6]} rotationY={-0.3} face="smile" time={time} armsForward={0.8} />
          </Home>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text={ctx.t < 0.3 ? "🐭 squeak" : ctx.t < 0.6 ? "👟 TOO BIG" : "🍽️ ✂️"} />,
      },
    },
    {
      text: "Teachers kept asking whose little brother I was.",
      shot: {
        camera: { from: [1, 5.2, 13], to: [0.8, 4.9, 11.4], lookFrom: [0, 3, 3], fov: 48 },
        world: ({ time }) => (
          <Street time={time} banner="SCHOOL">
            <Character {...TEACHER} position={[2, 0, 3]} rotationY={-0.8} face="neutral" time={time} />
            <Character {...ME} position={[-1.2, 0, 3.4]} rotationY={0.7} scale={AGE[8]} face="frown" time={time} />
          </Street>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Teacher" nameColor="#4fe3ff" text="Whose little brother are you? 🤔" start={0.1} />,
      },
    },
    {
      text: "At recess, the big kids picked me up and carried me around like a puppy.",
      shot: {
        camera: { from: [-6, 5.2, 10.5], to: [1, 5.2, 10.5], lookFrom: [-6, 3, 2], lookTo: [1, 3, 2], fov: 50 },
        world: ({ time, t }) => {
          const x = -7 + 7 * t;
          return (
            <Field time={time}>
              <Character {...KIDS[0]} position={[x, 0, 2]} rotationY={Math.PI / 2} face="grin" time={time} walk={time * 9} walkAmount={1} armsForward={1} />
              <Character {...ME} position={[x + 1.3, 1.6, 2]} rotationY={Math.PI / 2} scale={AGE[8]} face="frown" time={time} armsOut={0.6} />
              <Character {...KIDS[2]} position={[x - 2.6, 0, 3]} rotationY={Math.PI / 2} face="grin" time={time} walk={time * 9} walkAmount={1} laugh={1} />
            </Field>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="🐶 ?!" />,
      },
    },
    {
      text: "My sister laughed so hard she cried.",
      shot: {
        camera: { from: [-5.0, 5.0, 15.2], to: [-5.0, 4.8, 13.6], lookFrom: [-6.0, 3.0, 6.2], fov: 46 },
        world: ({ time }) => (
          <Home time={time}>
            <Character {...SIS} position={[-7.4, 0, 6.8]} rotationY={0.5} face="grin" time={time} laugh={1} />
            <Character {...ME} position={[-4, 0, 6.8]} rotationY={-0.6} scale={AGE[8]} face="frown" time={time} />
          </Home>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="😂😂😂" />,
      },
    },
    {
      text: "Then on Saturday, I heard a crash in the kitchen.",
      shot: {
        camera: { from: [-5.4, 4.2, 13.2], to: [-5.6, 4.0, 12.2], lookFrom: [-7.0, 2.6, 6.2], fov: 44, shake: 0.05 },
        world: ({ time }) => (
          <Home time={time}>
            <Character {...ME} position={[-7, 0, 6.8]} rotationY={0.25} scale={AGE[8]} face="shock" time={time} headTurn={0.3} />
          </Home>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="SATURDAY 💥" color="#ff9f2a" />,
      },
    },
    {
      text: "Then a loud thud, and a scream.",
      shot: {
        camera: { from: [9, 6, 12.5], to: [9, 5.8, 11.2], lookFrom: [9, 2, 3], fov: 50, shake: 0.1 },
        world: ({ time }) => (
          <Home time={time}>
            <Ladder position={[9, 0, 3]} tip={1} />
          </Home>
        ),
        overlay: (ctx) => (
          <>
            <Flash ctx={ctx} at={0} />
            <BigLabel ctx={ctx} text="AAAAH!" color="#ff4f4f" start={0.3} />
          </>
        ),
      },
    },
    {
      text: "My sister had fallen off a ladder, and she wasn't getting up.",
      shot: {
        camera: { from: [8, 10.5, 9.6], to: [8, 9.9, 9], lookFrom: [8, 0.6, 4], fov: 50 },
        world: ({ time }) => (
          <Home time={time}>
            <Ladder position={[12, 0, 2]} tip={1} />
            <group position={[10.2, 0.6, 4]} rotation={[0, 0, Math.PI / 2]}>
              <Character {...SIS} position={[0, 0, 0]} face="sad" time={time} />
            </group>
          </Home>
        ),
      },
    },
    {
      text: "I knew exactly what I had to do.",
      shot: {
        camera: { from: [-1.7, 3.2, 11.0], to: [-1.8, 3.1, 10.3], lookFrom: [-2.0, 2.8, 6.0], fov: 40 },
        world: ({ time }) => (
          <Home time={time}>
            <Character {...ME} position={[-2, 0, 6]} scale={AGE[8]} face="frown" time={time} />
          </Home>
        ),
      },
    },
    {
      text: "But I was eight. One more rewind and I'd be seven. Maybe younger.",
      shot: {
        camera: { from: [-1.4, 3.4, 12.5], to: [-1.6, 3.2, 11.5], lookFrom: [-2.0, 2.4, 6.0], fov: 44 },
        world: ({ time }) => (
          <Home time={time}>
            <Character {...ME} position={[-2, 0, 6]} scale={AGE[8]} face="sad" time={time} />
          </Home>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text={ctx.t < 0.4 ? "AGE 8" : ctx.t < 0.75 ? "AGE 7 ?" : "AGE 6 ?!"} color="#ff9f2a" />,
      },
    },
    {
      text: "She's my sister. She's annoying. But she's my sister.",
      shot: {
        camera: { from: [-6.0, 5.0, 14.2], to: [-6.0, 4.8, 12.8], lookFrom: [-7.0, 2.6, 6.2], fov: 46 },
        world: ({ time }) => (
          <Home time={time}>
            <Character {...SIS} position={[-8.6, 0, 6.8]} rotationY={0.6} face="grin" time={time} rightArmUp={0.4} />
            <Character {...ME} position={[-5.6, 0, 6.8]} rotationY={-0.6} face="smile" time={time} />
          </Home>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="💖" />,
        blue: 0.35,
      },
    },
    {
      text: "I didn't care.",
      shot: {
        camera: { from: [-1.7, 2.9, 10.2], to: [-1.8, 2.9, 9.6], lookFrom: [-2.0, 2.7, 6.0], fov: 38 },
        world: ({ time }) => (
          <Home time={time}>
            <Character {...ME} position={[-2, 0, 6]} scale={AGE[8]} face="frown" time={time} />
          </Home>
        ),
      },
    },
    {
      text: "I rewound.",
      shot: {
        camera: { from: [-2.0, 3.2, 13.0], to: [-2.0, 3.0, 10.0], lookFrom: [-2.0, 2.2, 6.0], fov: 50, shake: 0.08 },
        world: ({ time, dur }) => (
          <Home time={time}>
            <Character {...ME} position={[-2, 0, 6]} scale={AGE[8] - 0.08 * between(time, 0, dur)} face="shock" time={time} armsOut={1} />
          </Home>
        ),
        overlay: (ctx) => (
          <>
            <Flash ctx={ctx} at={0} />
            <RewindFX ctx={ctx} strength={1} label="⏪ -10s" />
          </>
        ),
      },
    },
    {
      text: "Ten seconds earlier, she was climbing the ladder.",
      shot: {
        camera: { from: [12.6, 6.6, 12.4], to: [12.2, 6.4, 11.4], lookFrom: [9, 4, 3], fov: 50 },
        world: ({ time }) => (
          <Home time={time}>
            <Ladder position={[9, 0, 3]} />
            <Character {...SIS} position={[9, 2.1 + time * 0.3, 3.5]} rotationY={Math.PI} face="neutral" time={time} rightArmUp={0.9} leftArmUp={0.6} />
          </Home>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="⏪ 10 SECONDS AGO" color="#9fd0ff" />,
      },
    },
    {
      text: "My heart was pounding like a drum.",
      shot: {
        camera: { from: [-1.7, 2.7, 10.0], to: [-1.8, 2.6, 9.4], lookFrom: [-2.0, 2.4, 6.0], fov: 38, shake: 0.06 },
        world: ({ time }) => (
          <Home time={time}>
            <Character {...ME} position={[-2, 0, 6]} scale={AGE[7]} face="shock" time={time} />
          </Home>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text={Math.sin(ctx.time * 12) > 0 ? "💓" : "❤️"} />,
      },
    },
    {
      text: "I ran in and held it steady.",
      shot: {
        camera: { from: [4, 5.6, 13.4], to: [4.4, 5.4, 12.4], lookFrom: [8, 3, 4], fov: 52 },
        world: ({ time, dur }) => {
          const k = between(time, 0, dur * 0.6);
          return (
            <Home time={time}>
              <Ladder position={[9, 0, 3]} />
              <Character {...SIS} position={[9, 3.6, 3.5]} rotationY={Math.PI} face="neutral" time={time} rightArmUp={0.9} />
              <Character {...ME} position={[4.4 + k * 4, 0, 8.4 - k * 3.8]} rotationY={k < 1 ? 2.3 : Math.PI} scale={AGE[7]} face="frown" time={time} walk={time * 14} walkAmount={1 - k} run armsForward={k} />
            </Home>
          );
        },
      },
    },
    {
      text: "She climbed down, totally fine, and looked at me weird.",
      shot: {
        camera: { from: [8.8, 4.8, 12.4], to: [8.6, 4.6, 11.2], lookFrom: [8.6, 2.8, 5], fov: 46 },
        world: ({ time }) => (
          <Home time={time}>
            <Ladder position={[9.8, 0, 2.6]} />
            <Character {...SIS} position={[9.8, 0, 4.8]} rotationY={-0.9} face="neutral" time={time} headTilt={0.3} />
            <Character {...ME} position={[7.4, 0, 5.4]} rotationY={0.9} scale={AGE[7]} face="smile" time={time} />
          </Home>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="🤨" />,
      },
    },
    {
      text: "Because I was seven now, and I was holding a teddy bear.",
      shot: {
        camera: { from: [7.7, 4, 10.6], to: [7.6, 3.8, 9.8], lookFrom: [7.4, 2.4, 5.4], fov: 46 },
        world: ({ time }) => (
          <Home time={time}>
            <Character {...ME} position={[7.4, 0, 5.4]} rotationY={0.1} scale={AGE[7]} face="smile" time={time} armsForward={0.7} />
            <Teddy position={[7.5, 1.5, 6.1]} s={0.9} />
          </Home>
        ),
        overlay: (ctx) => <AgeLabel ctx={ctx} age="7 🧸" color="#ff9ad5" />,
      },
    },
    {
      text: "She picked me up, hugged me, and wouldn't let go.",
      shot: {
        camera: { from: [5.2, 5.6, 11.6], to: [5.6, 5.4, 10.6], lookFrom: [8.6, 3.6, 5.2], fov: 48 },
        world: ({ time }) => (
          <Home time={time}>
            <Character {...SIS} position={[8.6, 0, 5]} rotationY={-0.5} face="sad" time={time} armsForward={1} />
            <Character {...ME} position={[8.2, 2, 5.8]} rotationY={Math.PI - 0.5} scale={AGE[7]} face="smile" time={time} armsForward={1} />
          </Home>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="🤗" />,
      },
    },
    {
      text: "That night, I asked my mom if there was any way to grow back up.",
      shot: {
        camera: { from: [1.4, 6, 5], to: [0.8, 5.6, 3.6], lookFrom: [-3.2, 2.6, -4], fov: 48 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0}>
            <pointLight position={[0, 6, 2]} intensity={60} distance={14} color="#ffe2a8" />
            <Character {...ME} position={[-4, 2.4, -4.2]} scale={AGE[7]} face="sad" time={time} />
            <Character {...MOM} position={[-0.8, 0, -2.8]} rotationY={-1} face="smile" time={time} />
          </BedroomSet>
        ),
      },
    },
    {
      text: "She smiled and said, \"Of course. It's called waiting.\"",
      shot: {
        camera: { from: [0.4, 5, 0.6], to: [0.2, 4.9, -0.2], lookFrom: [-0.8, 4.6, -2.8], fov: 40 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0}>
            <pointLight position={[0, 6, 2]} intensity={60} distance={14} color="#ffe2a8" />
            <Character {...MOM} position={[-0.8, 0, -2.8]} rotationY={0.2} face="smile" time={time} />
          </BedroomSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Mom" nameColor="#c89bff" text="Of course. It's called waiting 💜" start={0.25} />,
      },
    },
    {
      text: "\"One year at a time, like everyone else.\"",
      shot: {
        camera: { from: [1.4, 6, 5], to: [1, 5.7, 4], lookFrom: [-2.4, 2.8, -3.6], fov: 48 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0}>
            <pointLight position={[0, 6, 2]} intensity={60} distance={14} color="#ffe2a8" />
            <Character {...ME} position={[-4, 2.4, -4.2]} scale={AGE[7]} face="smile" time={time} />
            <Character {...MOM} position={[-2.2, 0, -3]} rotationY={-1.2} face="smile" time={time} armsForward={0.7} />
          </BedroomSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="1 YEAR AT A TIME" color="#ffd23f" />,
      },
    },
    {
      text: "So now I'm seven again, doing second grade for the second time.",
      shot: {
        camera: { from: [0, 5, 15], to: [0, 4.6, 13], lookFrom: [0, 2.4, 3], fov: 48 },
        world: ({ time }) => (
          <Street time={time} banner="GRADE 2">
            <Character {...ME} position={[0, 0, 3]} scale={AGE[7]} face="neutral" time={time} />
            {KIDS.map((k, i) => (
              <Character key={i} {...k} position={[-6 + i * 3.5 + (i > 1 ? 1.5 : 0), 0, 2]} scale={0.62} face="grin" time={time + i} />
            ))}
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="2ND GRADE (AGAIN)" />,
      },
    },
    {
      text: "Kids in my class think I'm really smart for a seven-year-old.",
      shot: {
        camera: { from: [0.6, 4, 9], to: [0.4, 3.8, 7.8], lookFrom: [0, 2.4, 3], fov: 46 },
        world: ({ time }) => (
          <Street time={time} banner="GRADE 2">
            <Character {...ME} position={[0, 0, 3]} scale={AGE[7]} face="grin" time={time} shades />
            <Paper position={[0.9, 2.6, 3.7]} rotation={[0, 0, 0]} text="A+" size={[1, 1.2]} color="#1a8f3a" />
            <Character {...KIDS[1]} position={[-2.6, 0, 3.4]} rotationY={0.8} scale={0.62} face="shock" time={time} />
            <Character {...KIDS[3]} position={[2.8, 0, 3.4]} rotationY={-0.8} scale={0.62} face="shock" time={time} />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="🧠 GENIUS?!" />,
      },
    },
    {
      text: "My sister walks me to school every day.",
      shot: {
        camera: { from: [-5, 5.6, 17.5], to: [1, 5.6, 17.5], lookFrom: [-5, 3, 4.5], lookTo: [1, 3, 4.5], fov: 48 },
        world: ({ time, t }) => {
          const x = -5.5 + 6 * t;
          return (
            <Street time={time} banner="SCHOOL">
              <Character {...SIS} position={[x, 0, 4]} rotationY={Math.PI / 2} face="smile" time={time} walk={time * 8} walkAmount={1} />
              <Character {...ME} position={[x + 0.4, 0, 5.6]} rotationY={Math.PI / 2} scale={AGE[7]} face="grin" time={time} walk={time * 11} walkAmount={1} />
            </Street>
          );
        },
      },
    },
    {
      text: "She says it's her way of saying thank you.",
      shot: {
        camera: { from: [0.4, 5, 8], to: [0.3, 4.8, 7], lookFrom: [0, 4.2, 3], fov: 42 },
        world: ({ time }) => (
          <Street time={time} banner="SCHOOL">
            <Character {...SIS} position={[0, 0, 3]} face="smile" time={time} />
          </Street>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Sis" nameColor="#ff9ad5" text="thank you 💖" start={0.2} />,
      },
    },
    {
      text: "And yesterday, she asked me something that made me freeze.",
      shot: {
        camera: { from: [0.3, 3.6, 7], to: [0.2, 3.2, 4.8], lookFrom: [0, 2.6, 3], fov: 42 },
        world: ({ time }) => (
          <Street time={time} banner="SCHOOL">
            <Character {...ME} position={[0, 0, 3]} scale={AGE[7]} face="shock" time={time} frozen />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="🥶" />,
      },
    },
    {
      text: "\"Durt, how many times have you rewound this conversation?\"",
      shot: {
        camera: { from: [0.4, 4.9, 6.4], to: [0.3, 4.8, 5.4], lookFrom: [0, 4.5, 3], fov: 40 },
        world: ({ time }) => (
          <Street time={time} banner="SCHOOL">
            <Character {...SIS} position={[0, 0, 3]} face="evil" time={time} />
          </Street>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="Sis" nameColor="#ff9ad5" text="how many times have you rewound this? ⏪" start={0.05} />
            <RewindFX ctx={ctx} strength={pulse(ctx.t, 0.75, 1.25)} label="⏪ ?" />
          </>
        ),
      },
    },
  ],
};
