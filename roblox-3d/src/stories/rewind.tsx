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
  timings: [{ start: 0, end: 4.841 }, { start: 4.957, end: 7.837 }, { start: 7.93, end: 10.043 }, { start: 10.077, end: 14.721 }, { start: 14.93, end: 17.833 }, { start: 17.984, end: 20.607 }, { start: 20.735, end: 23.951 }, { start: 24.02, end: 27.608 }, { start: 27.736, end: 29.825 }, { start: 30.034, end: 32.6 }, { start: 32.927, end: 36.538 }, { start: 36.584, end: 38.221 }, { start: 38.256, end: 40.392 }, { start: 40.508, end: 42.064 }, { start: 42.145, end: 44.188 }, { start: 44.223, end: 45.756 }, { start: 45.802, end: 49.378 }, { start: 49.424, end: 51.839 }, { start: 51.886, end: 54.254 }, { start: 54.301, end: 55.949 }, { start: 56.019, end: 58.387 }, { start: 58.48, end: 60.141 }, { start: 60.222, end: 62.346 }, { start: 62.474, end: 66.189 }, { start: 66.271, end: 68.964 }, { start: 69.302, end: 70.835 }, { start: 71.043, end: 74.422 }, { start: 74.573, end: 76.837 }, { start: 76.988, end: 83.229 }, { start: 83.622, end: 85.433 }, { start: 85.456, end: 87.581 }, { start: 87.604, end: 89.31 }, { start: 89.427, end: 92.016 }, { start: 92.074, end: 93.502 }, { start: 93.537, end: 96.776 }, { start: 96.799, end: 99.47 }, { start: 99.825, end: 101.497 }, { start: 101.846, end: 102.659 }, { start: 102.985, end: 105.017 }, { start: 105.063, end: 106.491 }, { start: 106.572, end: 107.942 }, { start: 107.989, end: 110.497 }, { start: 110.566, end: 113.039 }, { start: 113.085, end: 115.407 }, { start: 115.431, end: 118.194 }, { start: 118.229, end: 120.818 }, { start: 120.841, end: 123.035 }, { start: 123.093, end: 125.868 }, { start: 125.914, end: 128.306 }, { start: 128.352, end: 130.036 }, { start: 130.094, end: 131.824 }, { start: 132.15, end: 134.484 }, { start: 134.658, end: 136.98 }],
  wordTimes: [[0, 0.116], [0.151, 0.29], [0.337, 0.708], [0.824, 0.882], [0.964, 1.068], [1.138, 1.463], [1.509, 1.73], [1.753, 1.858], [1.927, 2.09], [2.159, 2.612], [2.682, 2.821], [2.868, 3.053], [3.088, 3.262], [3.297, 3.32], [3.402, 3.495], [3.564, 3.704], [3.773, 3.82], [3.901, 4.017], [4.087, 4.214], [4.238, 4.377], [4.435, 4.841], [4.957, 5.097], [5.143, 5.317], [5.352, 5.793], [5.84, 5.968], [6.014, 6.548], [6.583, 6.699], [6.734, 6.85], [6.885, 7.024], [7.07, 7.245], [7.279, 7.338], [7.361, 7.837], [7.93, 8.173], [8.208, 8.255], [8.324, 8.626], [8.673, 8.719], [8.766, 8.893], [8.928, 8.975], [9.009, 9.079], [9.125, 9.3], [9.323, 10.043], [10.077, 10.205], [10.275, 10.461], [10.495, 10.542], [10.588, 10.774], [10.82, 10.89], [10.948, 11.18], [11.215, 11.517], [11.54, 12.004], [12.051, 12.179], [12.213, 12.434], [12.48, 12.701], [12.736, 13.014], [13.061, 13.572], [13.665, 13.781], [13.85, 14.013], [14.048, 14.106], [14.129, 14.234], [14.257, 14.361], [14.408, 14.721], [14.93, 15.487], [15.545, 15.778], [15.812, 15.94], [15.975, 16.149], [16.23, 16.521], [16.59, 17.055], [17.09, 17.287], [17.31, 17.333], [17.368, 17.833], [17.984, 18.134], [18.181, 18.819], [18.936, 19.04], [19.11, 19.354], [19.377, 19.458], [19.493, 19.702], [19.737, 19.76], [19.795, 19.992], [20.015, 20.166], [20.224, 20.607], [20.735, 20.991], [21.165, 21.234], [21.35, 21.513], [21.559, 21.71], [21.745, 22.07], [22.221, 22.465], [22.534, 22.952], [23.01, 23.115], [23.173, 23.498], [23.556, 23.951], [24.02, 24.299], [24.345, 24.485], [24.52, 24.647], [24.682, 24.729], [24.787, 24.868], [24.938, 25.135], [25.17, 25.251], [25.286, 25.483], [25.599, 25.832], [25.89, 26.029], [26.052, 26.157], [26.191, 26.215], [26.261, 26.784], [26.993, 27.608], [27.736, 27.91], [27.968, 28.165], [28.2, 28.27], [28.351, 28.664], [28.711, 28.989], [29.036, 29.21], [29.245, 29.291], [29.338, 29.407], [29.454, 29.825], [30.034, 30.301], [30.359, 30.743], [30.894, 31.184], [31.23, 31.578], [31.695, 31.753], [31.869, 31.996], [32.031, 32.101], [32.147, 32.6], [32.927, 33.066], [33.113, 33.322], [33.38, 33.6], [33.658, 33.891], [33.925, 34.216], [34.251, 34.576], [34.645, 34.785], [34.854, 35.052], [35.098, 35.191], [35.237, 35.377], [35.446, 35.69], [35.713, 35.922], [35.946, 36.213], [36.259, 36.329], [36.387, 36.538], [36.584, 36.642], [36.758, 37.153], [37.246, 37.362], [37.42, 37.583], [37.629, 37.734], [37.768, 37.838], [37.873, 38.221], [38.256, 38.651], [38.686, 39.045], [39.08, 39.196], [39.266, 39.475], [39.533, 39.777], [39.8, 39.87], [39.905, 40.392], [40.508, 40.566], [40.682, 40.857], [40.903, 41.275], [41.333, 41.518], [41.576, 41.751], [41.785, 42.064], [42.145, 42.203], [42.319, 42.865], [42.935, 43.202], [43.237, 43.562], [43.597, 43.747], [43.806, 44.188], [44.223, 44.339], [44.397, 44.606], [44.629, 45.024], [45.071, 45.198], [45.245, 45.756], [45.802, 45.918], [45.988, 46.197], [46.255, 46.51], [46.557, 46.626], [46.684, 46.847], [46.905, 46.986], [47.021, 47.474], [47.544, 47.66], [47.741, 47.985], [48.031, 48.287], [48.321, 48.403], [48.449, 48.635], [48.658, 48.879], [48.913, 49.378], [49.424, 49.564], [49.587, 49.691], [49.726, 49.749], [49.796, 50.005], [50.028, 50.411], [50.458, 50.574], [50.643, 50.91], [50.968, 51.201], [51.259, 51.352], [51.398, 51.839], [51.886, 51.944], [52.013, 52.118], [52.164, 52.466], [52.501, 52.814], [52.861, 53], [53.047, 53.105], [53.163, 53.372], [53.43, 53.592], [53.639, 53.685], [53.732, 54.254], [54.301, 54.417], [54.486, 54.509], [54.556, 54.823], [54.87, 55.369], [55.427, 55.949], [56.019, 56.112], [56.17, 56.367], [56.425, 56.669], [56.727, 56.785], [56.82, 56.843], [56.878, 57.064], [57.11, 57.563], [57.714, 58.387], [58.48, 58.562], [58.62, 58.829], [58.875, 59.386], [59.502, 60.141], [60.222, 60.303], [60.361, 60.628], [60.675, 60.826], [60.849, 61.035], [61.104, 61.511], [61.685, 62.346], [62.474, 62.741], [62.788, 63.043], [63.101, 63.275], [63.322, 63.38], [63.426, 63.507], [63.566, 63.949], [64.03, 64.692], [64.785, 65.446], [65.528, 66.189], [66.271, 66.34], [66.456, 66.642], [66.7, 67.107], [67.153, 67.176], [67.223, 67.525], [67.583, 67.838], [67.884, 68.082], [68.128, 68.372], [68.418, 68.442], [68.523, 68.964], [69.302, 69.465], [69.523, 69.906], [69.952, 69.987], [70.057, 70.15], [70.184, 70.3], [70.324, 70.475], [70.521, 70.835], [71.043, 71.136], [71.183, 71.369], [71.392, 71.473], [71.496, 72.007], [72.065, 72.17], [72.216, 72.437], [72.472, 72.692], [72.727, 73.04], [73.122, 73.238], [73.296, 73.458], [73.516, 73.691], [73.737, 73.969], [73.992, 74.062], [74.12, 74.422], [74.573, 74.933], [74.979, 75.153], [75.2, 75.502], [75.537, 75.711], [75.734, 75.931], [75.955, 76.198], [76.28, 76.314], [76.407, 76.837], [76.988, 77.139], [77.197, 77.626], [77.65, 77.742], [77.801, 77.94], [77.975, 78.184], [78.23, 78.474], [78.497, 78.567], [78.613, 78.845], [78.892, 79.02], [79.043, 79.066], [79.124, 79.612], [80.025, 80.188], [80.222, 80.443], [80.466, 80.536], [80.582, 80.64], [80.675, 80.71], [80.768, 81.023], [81.082, 81.407], [81.453, 81.511], [81.581, 81.72], [81.79, 82.022], [82.068, 82.51], [82.568, 82.707], [82.765, 82.986], [83.032, 83.229], [83.622, 83.726], [83.784, 84.051], [84.109, 84.388], [84.434, 84.55], [84.62, 84.783], [84.817, 84.91], [84.968, 85.433], [85.456, 85.607], [85.653, 85.723], [85.793, 86.269], [86.304, 86.35], [86.431, 86.582], [86.605, 86.629], [86.698, 86.988], [87.023, 87.081], [87.116, 87.186], [87.221, 87.581], [87.604, 87.755], [87.801, 87.824], [87.882, 88.126], [88.184, 88.567], [88.602, 88.73], [88.776, 88.8], [88.858, 89.31], [89.427, 89.543], [89.601, 89.868], [89.926, 90.019], [90.077, 90.367], [90.402, 90.495], [90.541, 90.564], [90.611, 90.936], [90.971, 91.098], [91.145, 91.249], [91.296, 91.516], [91.551, 91.772], [91.83, 92.016], [92.074, 92.12], [92.201, 92.329], [92.376, 92.735], [92.77, 92.875], [92.91, 92.933], [92.991, 93.107], [93.142, 93.189], [93.247, 93.502], [93.537, 93.676], [93.734, 93.758], [93.827, 93.932], [93.99, 94.315], [94.431, 94.605], [94.64, 94.791], [94.837, 95.232], [95.29, 95.383], [95.441, 95.534], [95.569, 95.65], [95.685, 96.045], [96.103, 96.358], [96.405, 96.776], [96.799, 97.008], [97.043, 97.113], [97.171, 97.589], [97.647, 97.856], [97.879, 98.297], [98.344, 98.46], [98.518, 98.645], [98.68, 98.75], [98.785, 99.005], [99.052, 99.47], [99.825, 100.011], [100.08, 100.289], [100.313, 100.533], [100.568, 100.638], [100.684, 100.905], [100.951, 101.497], [101.846, 101.905], [102.021, 102.659], [102.985, 103.194], [103.252, 103.507], [103.554, 103.96], [103.983, 104.088], [104.123, 104.216], [104.262, 104.552], [104.576, 104.645], [104.668, 105.017], [105.063, 105.168], [105.226, 105.388], [105.423, 105.516], [105.574, 105.899], [105.934, 106.062], [106.085, 106.108], [106.143, 106.491], [106.572, 106.631], [106.747, 106.944], [107.014, 107.095], [107.141, 107.211], [107.257, 107.408], [107.443, 107.501], [107.548, 107.942], [107.989, 108.117], [108.175, 108.477], [108.5, 108.778], [108.802, 109.127], [109.185, 109.487], [109.51, 109.614], [109.672, 109.87], [109.893, 109.951], [109.986, 110.067], [110.125, 110.497], [110.566, 110.833], [110.868, 110.891], [110.949, 111.054], [111.112, 111.391], [111.437, 111.692], [111.716, 111.82], [111.878, 111.901], [111.948, 112.052], [112.11, 112.377], [112.424, 112.447], [112.505, 112.714], [112.761, 113.039], [113.085, 113.213], [113.283, 113.492], [113.515, 113.585], [113.643, 113.84], [113.875, 114.142], [114.177, 114.363], [114.397, 114.537], [114.618, 114.908], [114.943, 115.071], [115.129, 115.407], [115.431, 115.616], [115.675, 115.93], [115.965, 116.011], [116.127, 116.313], [116.348, 116.418], [116.487, 116.696], [116.754, 116.824], [116.859, 116.986], [117.021, 117.103], [117.137, 117.277], [117.323, 117.428], [117.474, 117.52], [117.567, 117.695], [117.753, 117.927], [118.008, 118.194], [118.229, 118.345], [118.403, 118.809], [118.844, 118.914], [118.96, 119.216], [119.239, 119.366], [119.425, 119.854], [119.877, 120.063], [120.086, 120.295], [120.342, 120.818], [120.841, 121.154], [121.178, 121.329], [121.352, 121.596], [121.642, 121.886], [121.921, 122.037], [122.106, 122.188], [122.246, 122.385], [122.42, 123.035], [123.093, 123.221], [123.291, 123.418], [123.465, 123.569], [123.627, 123.859], [123.906, 124.207], [124.265, 124.498], [124.567, 124.834], [124.869, 125.078], [125.101, 125.171], [125.206, 125.275], [125.31, 125.531], [125.577, 125.868], [125.914, 126.135], [126.158, 126.204], [126.251, 126.32], [126.378, 126.611], [126.645, 126.796], [126.843, 126.947], [126.994, 127.214], [127.249, 127.481], [127.516, 127.609], [127.632, 127.656], [127.714, 128.306], [128.352, 128.445], [128.515, 128.782], [128.84, 129.049], [129.095, 129.165], [129.2, 129.246], [129.281, 129.525], [129.571, 129.734], [129.78, 130.036], [130.094, 130.21], [130.256, 130.419], [130.454, 130.651], [130.674, 130.802], [130.837, 130.895], [130.93, 131.057], [131.092, 131.162], [131.185, 131.382], [131.417, 131.824], [132.15, 132.394], [132.44, 132.8], [132.823, 132.905], [132.963, 133.125], [133.148, 133.218], [133.253, 133.532], [133.566, 133.683], [133.729, 133.868], [133.891, 133.961], [134.019, 134.484], [134.658, 134.948], [134.971, 135.064], [135.087, 135.215], [135.25, 135.436], [135.459, 135.552], [135.575, 135.645], [135.714, 136.016], [136.039, 136.155], [136.19, 136.98]],
  post: {
    hook: "I can rewind time 10 seconds… but every rewind makes me 1 year younger ⏪",
    caption: "Every rewind costs me a year. My sister still owes me $20… ⏪💀 #roblox #robloxstory #inthistown #superpower #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "superpower", "shorts"],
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
      text: "And once to catch my mom's favorite vase. It cost three thousand dollars. She loves it more than me.",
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
        overlay: (ctx) => <BigLabel ctx={ctx} text="SAVED 🏺 $3,000" start={0.6} />,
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
      text: "Because one year of my life is worth way more than a vase. Probably.",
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
        overlay: (ctx) => <BigLabel ctx={ctx} text="1 YEAR > 🏺 ?" color="#9fd0ff" />,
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
      text: "The clock showed three seconds left. My dad had bet five hundred dollars on us.",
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
      text: "Everyone groaned. My dad groaned the loudest.",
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
      text: "My coach lifted me onto his shoulders. My dad lifted his five hundred dollars.",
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
      text: "My voice was squeaky. My shoes didn't fit. My mom still charged me rent.",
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
      text: "At recess, the big kids carried me around like a puppy. They entered me in a dog show. I won fifty dollars. They kept it.",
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
        overlay: (ctx) => <BigLabel ctx={ctx} text="🏆 DOG SHOW: $50" />,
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
      text: "She's my sister. She's annoying. She owes me twenty dollars.",
      shot: {
        camera: { from: [-6.0, 5.0, 14.2], to: [-6.0, 4.8, 12.8], lookFrom: [-7.0, 2.6, 6.2], fov: 46 },
        world: ({ time }) => (
          <Home time={time}>
            <Character {...SIS} position={[-8.6, 0, 6.8]} rotationY={0.6} face="grin" time={time} rightArmUp={0.4} />
            <Character {...ME} position={[-5.6, 0, 6.8]} rotationY={-0.6} face="smile" time={time} />
          </Home>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="owes me $20 💸" />,
        blue: 0.35,
      },
    },
    {
      text: "I wasn't losing my twenty dollars.",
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
      text: "\"Also, you're seven now, so no more allowance.\"",
      shot: {
        camera: { from: [1.4, 6, 5], to: [1, 5.7, 4], lookFrom: [-2.4, 2.8, -3.6], fov: 48 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0}>
            <pointLight position={[0, 6, 2]} intensity={60} distance={14} color="#ffe2a8" />
            <Character {...ME} position={[-4, 2.4, -4.2]} scale={AGE[7]} face="smile" time={time} />
            <Character {...MOM} position={[-2.2, 0, -3]} rotationY={-1.2} face="smile" time={time} armsForward={0.7} />
          </BedroomSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="ALLOWANCE: $0" color="#ffd23f" />,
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
      text: "She still hasn't paid me back the twenty dollars.",
      shot: {
        camera: { from: [0.4, 5, 8], to: [0.3, 4.8, 7], lookFrom: [0, 4.2, 3], fov: 42 },
        world: ({ time }) => (
          <Street time={time} banner="SCHOOL">
            <Character {...SIS} position={[0, 0, 3]} face="smile" time={time} />
          </Street>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Sis" nameColor="#ff9ad5" text="still owes me $20 💸" start={0.2} />,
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
