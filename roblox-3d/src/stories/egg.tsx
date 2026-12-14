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
  timings: [{ start: 0, end: 3.216 }, { start: 3.367, end: 5.05 }, { start: 5.108, end: 9.067 }, { start: 9.16, end: 12.248 }, { start: 12.306, end: 15.22 }, { start: 15.255, end: 17.217 }, { start: 17.252, end: 19.028 }, { start: 19.063, end: 21.409 }, { start: 21.443, end: 24.566 }, { start: 24.601, end: 26.401 }, { start: 26.424, end: 29.361 }, { start: 29.408, end: 30.476 }, { start: 30.522, end: 34.272 }, { start: 34.599, end: 37.072 }, { start: 37.107, end: 38.941 }, { start: 38.976, end: 41.135 }, { start: 41.193, end: 43.156 }, { start: 43.237, end: 46.859 }, { start: 46.906, end: 49.889 }, { start: 50.005, end: 53.558 }, { start: 53.616, end: 55.939 }, { start: 55.985, end: 57.982 }, { start: 58.017, end: 61.697 }, { start: 61.767, end: 64.646 }, { start: 64.992, end: 68.301 }, { start: 68.417, end: 70.484 }, { start: 70.6, end: 72.736 }, { start: 72.771, end: 76.149 }, { start: 76.393, end: 78.552 }, { start: 78.68, end: 82.337 }, { start: 82.383, end: 85.193 }, { start: 85.251, end: 86.993 }, { start: 87.051, end: 88.746 }, { start: 88.792, end: 91.242 }, { start: 91.289, end: 92.345 }, { start: 92.391, end: 94.911 }, { start: 94.969, end: 97.477 }, { start: 97.5, end: 99.45 }, { start: 99.8, end: 102.389 }, { start: 102.424, end: 105.036 }, { start: 105.083, end: 107.138 }, { start: 107.196, end: 110.098 }, { start: 110.179, end: 112.293 }, { start: 112.328, end: 114.243 }, { start: 114.29, end: 115.869 }, { start: 115.903, end: 118.33 }, { start: 118.4, end: 119.595 }, { start: 119.619, end: 120.838 }],
  wordTimes: [[0, 0.128], [0.163, 0.302], [0.36, 0.72], [0.871, 1.138], [1.196, 1.37], [1.428, 1.591], [1.625, 1.649], [1.707, 1.904], [1.95, 2.09], [2.148, 2.206], [2.241, 2.368], [2.415, 2.624], [2.67, 3.216], [3.367, 3.669], [3.704, 3.82], [3.855, 3.924], [3.971, 4.122], [4.18, 4.284], [4.307, 4.4], [4.435, 4.598], [4.656, 5.05], [5.108, 5.294], [5.352, 5.561], [5.608, 6.06], [6.084, 6.223], [6.281, 6.385], [6.444, 6.467], [6.513, 6.722], [6.769, 7.036], [7.094, 7.14], [7.256, 7.546], [7.57, 7.605], [7.663, 7.93], [7.976, 8.185], [8.243, 8.429], [8.487, 9.067], [9.16, 9.509], [9.532, 9.683], [9.718, 9.868], [9.927, 10.368], [10.403, 10.913], [10.971, 11.238], [11.273, 11.308], [11.354, 11.621], [11.691, 12.248], [12.306, 12.434], [12.504, 12.689], [12.736, 12.968], [13.038, 13.177], [13.212, 13.235], [13.293, 13.56], [13.607, 14.048], [14.117, 14.268], [14.303, 14.419], [14.466, 14.547], [14.605, 15.22], [15.255, 15.383], [15.464, 15.662], [15.731, 15.894], [15.929, 16.114], [16.161, 16.439], [16.556, 16.799], [16.846, 17.217], [17.252, 17.38], [17.426, 17.693], [17.717, 17.833], [17.879, 18.088], [18.123, 18.274], [18.402, 18.611], [18.669, 19.028], [19.063, 19.284], [19.33, 19.4], [19.47, 19.748], [19.795, 19.946], [19.98, 20.027], [20.062, 20.143], [20.189, 20.526], [20.573, 20.747], [20.782, 20.816], [20.863, 21.409], [21.443, 21.617], [21.687, 21.826], [21.861, 22.117], [22.152, 22.384], [22.419, 22.453], [22.511, 22.743], [22.778, 23.347], [23.405, 23.521], [23.603, 23.765], [23.823, 24.113], [24.148, 24.566], [24.601, 24.682], [24.764, 25.065], [25.135, 25.309], [25.379, 25.565], [25.623, 25.692], [25.727, 25.82], [25.867, 26.017], [26.052, 26.122], [26.145, 26.401], [26.424, 26.528], [26.586, 26.726], [26.772, 27.028], [27.062, 27.086], [27.144, 27.422], [27.48, 27.678], [27.736, 28.27], [28.316, 28.421], [28.479, 28.676], [28.711, 28.815], [28.862, 28.943], [29.013, 29.361], [29.408, 29.466], [29.582, 29.791], [29.826, 29.942], [30.023, 30.476], [30.522, 30.847], [30.894, 31.056], [31.091, 31.555], [31.602, 31.718], [31.788, 32.206], [32.24, 32.368], [32.438, 32.856], [32.879, 32.983], [33.041, 33.309], [33.378, 33.668], [33.819, 34.272], [34.599, 35.029], [35.087, 35.377], [35.4, 35.481], [35.551, 35.69], [35.725, 35.806], [35.864, 36.108], [36.132, 36.19], [36.259, 36.573], [36.631, 37.072], [37.107, 37.211], [37.269, 37.652], [37.687, 37.734], [37.769, 37.861], [37.896, 37.966], [38.001, 38.245], [38.268, 38.314], [38.361, 38.454], [38.523, 38.941], [38.976, 39.115], [39.197, 39.638], [39.684, 39.754], [39.8, 40.021], [40.056, 40.195], [40.23, 40.427], [40.462, 40.532], [40.567, 40.752], [40.787, 41.135], [41.193, 41.321], [41.391, 41.414], [41.472, 41.588], [41.611, 41.681], [41.716, 41.762], [41.786, 41.855], [41.878, 42.25], [42.285, 42.354], [42.401, 42.61], [42.68, 43.156], [43.237, 43.33], [43.388, 43.585], [43.62, 43.794], [43.817, 43.91], [43.957, 44.026], [44.061, 44.386], [44.409, 44.63], [44.653, 44.781], [44.804, 44.827], [44.897, 45.315], [45.373, 45.419], [45.489, 45.628], [45.663, 45.687], [45.721, 45.814], [45.849, 46.012], [46.046, 46.07], [46.116, 46.406], [46.43, 46.859], [46.906, 47.022], [47.056, 47.173], [47.207, 47.428], [47.474, 47.649], [47.683, 47.73], [47.776, 47.927], [47.95, 47.974], [48.02, 48.485], [48.543, 48.659], [48.752, 49.053], [49.088, 49.146], [49.17, 49.239], [49.286, 49.889], [50.005, 50.133], [50.191, 50.609], [50.644, 50.725], [50.795, 51.039], [51.062, 51.143], [51.19, 51.561], [51.584, 51.712], [51.759, 51.84], [51.886, 52.211], [52.235, 52.432], [52.502, 52.711], [52.745, 53.012], [53.047, 53.117], [53.152, 53.558], [53.616, 53.802], [53.86, 54.162], [54.197, 54.243], [54.313, 54.533], [54.568, 54.754], [54.824, 55.056], [55.091, 55.381], [55.405, 55.486], [55.532, 55.939], [55.985, 56.09], [56.136, 56.426], [56.473, 56.6], [56.635, 56.763], [56.821, 57.134], [57.181, 57.297], [57.332, 57.459], [57.506, 57.982], [58.017, 58.086], [58.156, 58.365], [58.423, 58.481], [58.528, 58.551], [58.597, 58.818], [58.888, 59.131], [59.189, 59.445], [59.48, 59.538], [59.573, 59.642], [59.677, 59.851], [59.898, 59.967], [60.014, 60.281], [60.304, 60.501], [60.548, 60.687], [60.733, 61.024], [61.059, 61.105], [61.175, 61.244], [61.291, 61.697], [61.767, 62.312], [62.336, 62.44], [62.475, 62.754], [62.788, 62.858], [62.905, 63.334], [63.369, 63.566], [63.59, 63.845], [63.88, 63.949], [63.996, 64.054], [64.112, 64.646], [64.992, 65.247], [65.317, 65.7], [65.874, 66.141], [66.199, 66.606], [66.722, 66.85], [66.919, 67.233], [67.302, 67.744], [67.79, 68.011], [68.057, 68.301], [68.417, 68.475], [68.568, 68.672], [68.754, 68.974], [69.044, 69.346], [69.392, 69.439], [69.497, 69.682], [69.706, 69.775], [69.833, 70.019], [70.066, 70.484], [70.6, 70.727], [70.785, 70.809], [70.878, 71.122], [71.145, 71.215], [71.273, 71.482], [71.517, 71.656], [71.691, 71.795], [71.83, 71.9], [71.97, 72.202], [72.248, 72.736], [72.771, 72.91], [72.968, 73.038], [73.073, 73.142], [73.2, 73.409], [73.467, 73.688], [73.734, 74.129], [74.222, 74.361], [74.419, 74.71], [74.768, 75.139], [75.174, 75.302], [75.348, 75.522], [75.592, 75.766], [75.801, 76.149], [76.393, 76.544], [76.625, 76.857], [76.973, 77.368], [77.403, 77.449], [77.507, 77.809], [77.856, 77.925], [77.96, 78.552], [78.68, 78.819], [78.9, 79.376], [79.423, 79.516], [79.574, 79.713], [79.76, 79.818], [79.841, 79.911], [79.945, 80.154], [80.212, 80.398], [80.433, 80.607], [80.654, 80.77], [80.816, 80.99], [81.048, 81.339], [81.385, 81.478], [81.524, 81.548], [81.606, 81.873], [81.919, 82.337], [82.383, 82.523], [82.558, 82.65], [82.72, 83.045], [83.126, 83.44], [83.463, 83.591], [83.637, 83.672], [83.707, 83.951], [84.032, 84.195], [84.241, 84.438], [84.473, 84.578], [84.624, 84.682], [84.729, 85.193], [85.251, 85.356], [85.402, 85.576], [85.599, 85.843], [85.901, 86.075], [86.099, 86.447], [86.47, 86.528], [86.598, 86.993], [87.051, 87.271], [87.294, 87.364], [87.399, 87.608], [87.631, 87.712], [87.77, 87.991], [88.026, 88.119], [88.177, 88.305], [88.351, 88.746], [88.792, 88.897], [88.955, 89.164], [89.245, 89.489], [89.512, 89.582], [89.605, 89.86], [89.884, 89.953], [89.988, 90.313], [90.371, 90.778], [90.813, 91.242], [91.289, 91.625], [91.672, 91.892], [91.939, 92.345], [92.391, 92.496], [92.554, 92.728], [92.775, 92.879], [92.914, 92.937], [92.984, 93.216], [93.251, 93.297], [93.343, 93.808], [93.843, 94.156], [94.191, 94.377], [94.412, 94.574], [94.621, 94.911], [94.969, 95.062], [95.108, 95.317], [95.34, 95.364], [95.41, 95.828], [95.851, 95.909], [95.979, 96.234], [96.269, 96.606], [96.641, 96.71], [96.78, 97.094], [97.14, 97.477], [97.5, 97.651], [97.697, 97.72], [97.778, 98.162], [98.185, 98.789], [98.963, 99.45], [99.8, 99.928], [99.974, 100.044], [100.102, 100.415], [100.485, 100.74], [100.787, 100.845], [100.891, 100.938], [100.996, 101.17], [101.228, 101.414], [101.53, 101.75], [101.797, 102.087], [102.145, 102.389], [102.424, 102.528], [102.563, 102.691], [102.749, 102.9], [102.97, 103.341], [103.376, 103.457], [103.515, 103.643], [103.678, 103.747], [103.794, 104.014], [104.049, 104.165], [104.223, 104.444], [104.49, 105.036], [105.083, 105.199], [105.292, 105.512], [105.57, 105.907], [105.942, 106.011], [106.058, 106.371], [106.429, 106.499], [106.545, 107.138], [107.196, 107.288], [107.335, 107.614], [107.637, 107.706], [107.741, 108.124], [108.182, 108.357], [108.403, 108.554], [108.6, 108.658], [108.693, 108.775], [108.821, 109.169], [109.192, 109.332], [109.39, 109.645], [109.68, 110.098], [110.179, 110.353], [110.435, 110.771], [110.818, 111.05], [111.096, 111.178], [111.213, 111.259], [111.306, 111.596], [111.666, 111.863], [111.921, 112.293], [112.328, 112.455], [112.513, 112.734], [112.769, 113.094], [113.163, 113.384], [113.419, 113.477], [113.535, 113.628], [113.674, 113.767], [113.837, 114.243], [114.29, 114.58], [114.626, 114.824], [114.859, 114.94], [114.998, 115.137], [115.184, 115.369], [115.416, 115.869], [115.903, 116.031], [116.066, 116.263], [116.321, 116.588], [116.635, 116.693], [116.786, 116.96], [116.995, 117.273], [117.331, 117.575], [117.61, 117.657], [117.691, 117.761], [117.784, 118.33], [118.4, 118.748], [118.783, 118.887], [118.957, 119.131], [119.166, 119.224], [119.294, 119.595], [119.619, 119.746], [119.804, 119.932], [119.979, 120.304], [120.35, 120.838]],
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
