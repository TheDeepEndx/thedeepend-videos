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
  timings: [{ start: 0, end: 3.878 }, { start: 4.319, end: 7.454 }, { start: 7.628, end: 10.031 }, { start: 10.24, end: 12.364 }, { start: 12.643, end: 15.058 }, { start: 15.093, end: 17.264 }, { start: 17.357, end: 20.445 }, { start: 20.491, end: 22.79 }, { start: 22.883, end: 24.996 }, { start: 25.17, end: 27.957 }, { start: 28.108, end: 29.78 }, { start: 29.896, end: 31.893 }, { start: 32.171, end: 33.042 }, { start: 33.251, end: 35.352 }, { start: 35.526, end: 38.266 }, { start: 38.596, end: 40.001 }, { start: 40.047, end: 43.043 }, { start: 43.089, end: 45.167 }, { start: 45.202, end: 47.327 }, { start: 47.373, end: 48.952 }, { start: 48.998, end: 51.216 }, { start: 51.25, end: 52.957 }, { start: 52.98, end: 55.105 }, { start: 55.175, end: 58.309 }, { start: 58.356, end: 60.805 }, { start: 60.875, end: 62.35 }, { start: 62.384, end: 65.798 }, { start: 65.891, end: 67.957 }, { start: 68.073, end: 71.103 }, { start: 71.444, end: 73.069 }, { start: 73.185, end: 75.113 }, { start: 75.264, end: 76.785 }, { start: 76.936, end: 79.327 }, { start: 79.478, end: 80.86 }, { start: 80.976, end: 84.168 }, { start: 84.192, end: 86.63 }, { start: 86.676, end: 87.315 }, { start: 87.431, end: 88.058 }, { start: 88.093, end: 90.078 }, { start: 90.148, end: 91.564 }, { start: 91.622, end: 92.969 }, { start: 93.003, end: 95.116 }, { start: 95.14, end: 97.345 }, { start: 97.462, end: 99.4 }, { start: 99.747, end: 102.568 }, { start: 102.626, end: 105.25 }, { start: 105.308, end: 107.363 }, { start: 107.572, end: 110.718 }, { start: 110.835, end: 113.412 }, { start: 113.923, end: 115.792 }, { start: 116.071, end: 117.835 }, { start: 118.277, end: 120.877 }, { start: 121.26, end: 124.871 }],
  wordTimes: [[0, 0.093], [0.163, 0.267], [0.313, 0.685], [0.72, 0.952], [0.975, 1.068], [1.126, 1.289], [1.358, 1.73], [1.753, 1.869], [1.916, 2.101], [2.148, 2.322], [2.357, 2.38], [2.473, 2.577], [2.647, 2.74], [2.763, 2.786], [2.868, 2.984], [3.042, 3.17], [3.204, 3.344], [3.413, 3.878], [4.319, 4.481], [4.539, 4.748], [4.807, 5.224], [5.259, 5.399], [5.457, 5.991], [6.014, 6.153], [6.211, 6.339], [6.374, 6.571], [6.629, 6.803], [6.838, 6.908], [6.931, 7.454], [7.628, 7.883], [7.918, 7.988], [8.081, 8.429], [8.487, 8.545], [8.603, 8.766], [8.8, 8.847], [8.882, 8.951], [8.986, 9.16], [9.183, 10.031], [10.24, 10.391], [10.472, 10.681], [10.716, 10.762], [10.82, 11.018], [11.064, 11.134], [11.192, 11.482], [11.529, 11.842], [11.865, 12.364], [12.643, 13.119], [13.166, 13.363], [13.398, 13.525], [13.549, 13.711], [13.758, 13.99], [14.025, 14.361], [14.385, 14.57], [14.594, 14.617], [14.652, 15.058], [15.093, 15.244], [15.302, 15.72], [15.743, 15.824], [15.882, 16.114], [16.138, 16.231], [16.254, 16.474], [16.509, 16.532], [16.567, 16.753], [16.776, 16.892], [16.95, 17.264], [17.357, 17.484], [17.566, 17.589], [17.659, 17.821], [17.868, 18.03], [18.065, 18.413], [18.587, 18.843], [18.912, 19.354], [19.412, 19.516], [19.563, 19.911], [19.981, 20.445], [20.491, 20.782], [20.828, 21.107], [21.153, 21.316], [21.351, 21.42], [21.467, 21.652], [21.699, 21.803], [21.85, 21.873], [21.908, 22.14], [22.186, 22.349], [22.395, 22.79], [22.883, 23.069], [23.139, 23.336], [23.371, 23.44], [23.487, 23.754], [23.789, 24.091], [24.149, 24.346], [24.381, 24.439], [24.474, 24.543], [24.613, 24.996], [25.17, 25.472], [25.53, 25.925], [26.076, 26.459], [26.529, 26.97], [27.051, 27.109], [27.202, 27.307], [27.341, 27.411], [27.469, 27.957], [28.108, 28.235], [28.282, 28.502], [28.549, 28.758], [28.781, 28.967], [29.013, 29.35], [29.396, 29.78], [29.896, 29.965], [30.093, 30.499], [30.581, 30.697], [30.743, 30.975], [31.045, 31.219], [31.266, 31.335], [31.393, 31.893], [32.171, 32.578], [32.612, 33.042], [33.251, 33.321], [33.437, 33.646], [33.704, 34.238], [34.447, 34.656], [34.725, 34.923], [34.969, 35.352], [35.526, 35.585], [35.701, 36.246], [36.42, 36.711], [36.757, 37.198], [37.407, 37.57], [37.628, 38.266], [38.596, 38.712], [38.735, 38.886], [38.909, 39.258], [39.293, 39.432], [39.478, 40.001], [40.047, 40.152], [40.221, 40.43], [40.488, 40.744], [40.79, 40.86], [40.918, 41.115], [41.185, 41.266], [41.29, 41.661], [41.684, 41.766], [41.824, 42.149], [42.172, 42.497], [42.543, 42.636], [42.706, 43.043], [43.089, 43.217], [43.252, 43.356], [43.403, 43.426], [43.472, 43.67], [43.693, 43.96], [44.018, 44.111], [44.169, 44.413], [44.471, 44.656], [44.691, 44.761], [44.807, 45.167], [45.202, 45.249], [45.318, 45.411], [45.457, 45.725], [45.759, 46.073], [46.096, 46.235], [46.282, 46.34], [46.375, 46.526], [46.56, 46.688], [46.723, 46.769], [46.816, 47.327], [47.373, 47.489], [47.559, 47.582], [47.629, 47.896], [47.942, 48.348], [48.394, 48.952], [48.998, 49.079], [49.137, 49.335], [49.393, 49.625], [49.672, 49.741], [49.776, 49.799], [49.846, 50.066], [50.113, 50.507], [50.624, 51.216], [51.25, 51.343], [51.413, 51.645], [51.692, 52.237], [52.353, 52.957], [52.98, 53.062], [53.131, 53.433], [53.48, 53.631], [53.665, 53.874], [53.932, 54.339], [54.455, 55.105], [55.175, 55.43], [55.477, 55.755], [55.802, 55.987], [56.022, 56.069], [56.127, 56.208], [56.266, 56.742], [56.823, 57.299], [57.323, 57.729], [57.764, 58.309], [58.356, 58.414], [58.495, 58.646], [58.704, 59.041], [59.087, 59.11], [59.157, 59.47], [59.517, 59.807], [59.9, 60.074], [60.109, 60.329], [60.364, 60.388], [60.469, 60.805], [60.875, 61.026], [61.084, 61.409], [61.432, 61.456], [61.514, 61.618], [61.676, 61.839], [61.862, 62.036], [62.094, 62.35], [62.384, 62.477], [62.547, 62.744], [62.779, 62.872], [62.907, 63.383], [63.441, 63.545], [63.603, 63.836], [63.882, 64.091], [64.126, 64.428], [64.509, 64.602], [64.672, 64.834], [64.892, 64.985], [65.02, 65.066], [65.101, 65.24], [65.298, 65.368], [65.438, 65.798], [65.891, 66.239], [66.285, 66.448], [66.506, 66.796], [66.831, 66.982], [67.005, 67.179], [67.203, 67.435], [67.493, 67.516], [67.586, 67.957], [68.073, 68.201], [68.271, 68.642], [68.665, 68.735], [68.781, 68.921], [68.967, 69.176], [69.223, 69.42], [69.443, 69.501], [69.548, 69.629], [69.675, 69.745], [69.78, 70.024], [70.047, 70.117], [70.151, 70.372], [70.407, 70.546], [70.569, 70.593], [70.651, 71.103], [71.444, 71.595], [71.653, 71.897], [71.955, 72.141], [72.164, 72.268], [72.338, 72.512], [72.559, 72.651], [72.709, 73.069], [73.185, 73.336], [73.394, 73.464], [73.511, 73.87], [73.894, 73.917], [73.975, 74.114], [74.138, 74.161], [74.207, 74.463], [74.509, 74.567], [74.602, 74.672], [74.706, 75.113], [75.264, 75.438], [75.484, 75.507], [75.566, 75.763], [75.821, 76.123], [76.146, 76.262], [76.309, 76.332], [76.378, 76.785], [76.936, 77.052], [77.11, 77.353], [77.4, 77.493], [77.528, 77.783], [77.806, 77.922], [77.969, 77.992], [78.05, 78.305], [78.329, 78.41], [78.445, 78.538], [78.596, 78.828], [78.863, 79.083], [79.13, 79.327], [79.478, 79.525], [79.606, 79.734], [79.78, 80.14], [80.175, 80.268], [80.314, 80.337], [80.407, 80.523], [80.558, 80.604], [80.651, 80.86], [80.976, 81.127], [81.173, 81.196], [81.278, 81.382], [81.44, 81.719], [81.928, 82.113], [82.148, 82.288], [82.334, 82.694], [82.74, 82.822], [82.88, 82.984], [83.019, 83.1], [83.147, 83.495], [83.53, 83.797], [83.843, 84.168], [84.192, 84.377], [84.424, 84.493], [84.563, 84.923], [84.969, 85.178], [85.202, 85.654], [85.689, 85.829], [85.863, 86.049], [86.096, 86.165], [86.235, 86.63], [86.676, 86.723], [86.792, 86.978], [87.013, 87.315], [87.431, 87.489], [87.605, 88.058], [88.093, 88.255], [88.313, 88.58], [88.615, 88.987], [89.01, 89.114], [89.161, 89.242], [89.288, 89.567], [89.602, 89.672], [89.706, 90.078], [90.148, 90.264], [90.322, 90.473], [90.496, 90.589], [90.647, 90.96], [91.007, 91.134], [91.158, 91.181], [91.216, 91.564], [91.622, 91.668], [91.761, 91.958], [92.016, 92.086], [92.144, 92.214], [92.26, 92.423], [92.458, 92.527], [92.562, 92.969], [93.003, 93.119], [93.177, 93.456], [93.479, 93.642], [93.665, 93.967], [94.025, 94.269], [94.292, 94.373], [94.42, 94.617], [94.652, 94.71], [94.745, 94.814], [94.873, 95.116], [95.14, 95.383], [95.418, 95.441], [95.499, 95.592], [95.639, 95.894], [95.929, 96.057], [96.08, 96.15], [96.196, 96.219], [96.266, 96.359], [96.405, 96.614], [96.66, 96.684], [96.73, 96.939], [96.986, 97.345], [97.462, 97.589], [97.636, 97.821], [97.845, 97.914], [97.961, 98.112], [98.135, 98.356], [98.379, 98.472], [98.495, 98.565], [98.599, 98.797], [98.82, 98.948], [98.994, 99.4], [99.747, 100.002], [100.049, 100.269], [100.304, 100.339], [100.432, 100.629], [100.676, 100.745], [100.804, 100.978], [101.036, 101.094], [101.129, 101.268], [101.303, 101.396], [101.465, 101.651], [101.697, 101.802], [101.837, 101.883], [101.93, 102.081], [102.127, 102.29], [102.359, 102.568], [102.626, 102.766], [102.824, 103.149], [103.172, 103.242], [103.288, 103.543], [103.567, 103.706], [103.799, 104.182], [104.205, 104.391], [104.437, 104.693], [104.763, 105.25], [105.308, 105.656], [105.691, 105.831], [105.877, 105.935], [105.982, 106.005], [106.063, 106.353], [106.376, 106.55], [106.585, 106.934], [106.968, 107.363], [107.572, 107.711], [107.769, 107.897], [107.955, 108.071], [108.141, 108.443], [108.489, 108.768], [108.826, 109.047], [109.128, 109.418], [109.465, 109.697], [109.732, 109.836], [109.871, 109.941], [109.987, 110.277], [110.324, 110.718], [110.835, 111.09], [111.113, 111.16], [111.206, 111.287], [111.345, 111.612], [111.647, 111.81], [111.856, 111.949], [111.996, 112.181], [112.216, 112.46], [112.495, 112.599], [112.646, 112.669], [112.727, 113.412], [113.923, 114.039], [114.097, 114.376], [114.422, 114.643], [114.689, 114.747], [114.782, 114.828], [114.863, 115.095], [115.153, 115.316], [115.362, 115.792], [116.071, 116.21], [116.268, 116.442], [116.489, 116.605], [116.628, 116.698], [116.744, 116.849], [116.895, 116.941], [116.988, 117.197], [117.255, 117.464], [117.522, 117.835], [118.277, 118.427], [118.497, 118.962], [118.985, 119.101], [119.182, 119.403], [119.438, 119.507], [119.565, 119.867], [119.902, 120.006], [120.041, 120.192], [120.227, 120.297], [120.355, 120.877], [121.26, 121.957], [122.236, 122.363], [122.398, 122.549], [122.607, 122.851], [122.886, 122.99], [123.025, 123.095], [123.164, 123.524], [123.559, 123.675], [123.722, 124.871]],
  post: {
    hook: "I can rewind time 10 seconds… but every rewind makes me 1 year younger ⏪",
    caption: "The Rewind ⏪ Every rewind costs a year… #roblox #robloxstory #superpower #sister #fyp",
    tags: ["roblox", "robloxstory", "superpower", "rewind", "shorts"],
  },
  lines: [
    {
      text: "I can rewind time by ten seconds, but every time I do it, I get one year younger.",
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
