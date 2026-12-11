import { BigLabel, CurrencyCounter, Flash } from "../engine/Overlays";
import { between } from "../engine/motion";
import type { Story } from "../engine/types";
import { Box, Character, TextPlane } from "../three/Character";
import { BedroomSet, DawnTownSet, Mushroom, Paper } from "../three/Sets2";
import { DAD, MAYOR, ME, MOM } from "./cast";

type V3 = [number, number, number];
const KIDS = ["#e0566b", "#4fe3ff", "#ffe14f", "#7dff4f", "#ff9a1f"];
const crowd = (time: number, cheer = 0, mush = false, faces: "frown" | "grin" | "shock" = "frown") =>
  [-9, -5.5, -2, 1.5, 5, 8.5].map((x, i) => (
    <group key={i}>
      <Character
        position={[x, cheer * Math.abs(Math.sin(time * 6 + i)) * 0.6, -9 + (i % 2) * 1.6]}
        rotationY={(i % 2 ? -0.2 : 0.2) + Math.sin(time + i) * 0.05}
        shirt={KIDS[i % KIDS.length]}
        pants="#2a2a3a"
        hair={i % 3 === 0 ? "long" : i % 3 === 1 ? "spiky" : "slick"}
        hairColor={i % 2 ? "#3b2314" : "#1a1a1a"}
        face={faces}
        time={time + i}
        leftArmUp={cheer * (0.8 + Math.sin(time * 6 + i) * 0.2)}
        rightArmUp={cheer * (0.8 + Math.cos(time * 6 + i) * 0.2)}
        headTilt={cheer ? 0 : -0.25}
      />
      {mush ? <Mushroom position={[x, 5.15, -9 + (i % 2) * 1.6]} scale={0.8 + (i % 3) * 0.25} /> : null}
    </group>
  ));

const Podium: React.FC<{ reward?: boolean }> = ({ reward = true }) => (
  <group position={[0, 0, -12]}>
    <Box size={[3, 3, 1.6]} position={[0, 1.5, 0]} color="#5a3420" tex="wood" />
    {reward ? <TextPlane text={"REWARD\nR$ 1,000,000"} position={[0, 7.6, -1.5]} width={6} height={2.4} color="#1f9b3a" bg="#fff7d6" /> : null}
  </group>
);

const OPEN_CAM = { from: [-4, 7, 30] as V3, to: [0, 6, 22] as V3, lookFrom: [10, 12, -60] as V3, lookTo: [6, 8, -40] as V3, fov: 50 };

export const sunStory: Story = {
  id: "Sun",
  title: "No Homework No Sun",
  loop: true,
  voiceover: "vo/sun.mp3",
  timings: [{ start: 0, end: 3.413 }, { start: 3.506, end: 5.759 }, { start: 6.084, end: 8.336 }, { start: 8.545, end: 9.172 }, { start: 9.346, end: 11.877 }, { start: 12.051, end: 12.794 }, { start: 12.91, end: 14.954 }, { start: 15.128, end: 15.813 }, { start: 15.964, end: 18.32 }, { start: 18.367, end: 19.795 }, { start: 19.946, end: 21.362 }, { start: 21.397, end: 23.069 }, { start: 23.348, end: 23.812 }, { start: 24.09, end: 25.704 }, { start: 25.82, end: 27.306 }, { start: 27.364, end: 28.595 }, { start: 28.618, end: 30.488 }, { start: 30.522, end: 33.506 }, { start: 33.889, end: 34.365 }],
  wordTimes: [[0, 0.186], [0.232, 0.395], [0.453, 0.813], [0.848, 0.964], [1.022, 1.173], [1.231, 1.405], [1.474, 1.834], [1.881, 1.95], [2.009, 2.183], [2.218, 2.38], [2.415, 2.763], [2.81, 2.949], [2.995, 3.413], [3.506, 3.82], [3.878, 4.029], [4.052, 4.133], [4.156, 4.423], [4.447, 4.795], [4.841, 4.899], [4.934, 4.957], [5.016, 5.283], [5.329, 5.759], [6.084, 6.385], [6.444, 6.664], [6.734, 7.07], [7.094, 7.221], [7.256, 7.326], [7.372, 7.546], [7.593, 7.814], [7.848, 8.022], [8.069, 8.336], [8.545, 8.754], [8.812, 9.172], [9.346, 9.462], [9.52, 9.776], [9.845, 10.136], [10.17, 10.194], [10.252, 10.553], [10.623, 10.995], [11.053, 11.111], [11.169, 11.378], [11.413, 11.482], [11.517, 11.877], [12.051, 12.26], [12.33, 12.794], [12.91, 13.386], [13.409, 13.7], [13.758, 14.025], [14.083, 14.164], [14.222, 14.524], [14.57, 14.954], [15.128, 15.325], [15.395, 15.813], [15.964, 16.103], [16.161, 16.37], [16.405, 16.66], [16.695, 16.962], [17.02, 17.09], [17.125, 17.531], [17.566, 17.659], [17.717, 17.903], [17.949, 18.32], [18.367, 18.413], [18.495, 18.75], [18.808, 19.064], [19.11, 19.249], [19.284, 19.342], [19.4, 19.795], [19.946, 20.225], [20.271, 20.538], [20.584, 20.724], [20.747, 20.851], [20.886, 21.362], [21.397, 21.734], [21.792, 21.943], [21.989, 22.221], [22.256, 22.279], [22.349, 22.535], [22.593, 23.069], [23.348, 23.812], [24.09, 24.311], [24.369, 24.462], [24.532, 24.683], [24.741, 24.845], [24.892, 24.915], [24.973, 25.182], [25.217, 25.704], [25.82, 26.041], [26.087, 26.285], [26.343, 26.668], [26.703, 26.877], [26.912, 27.306], [27.364, 27.411], [27.527, 27.817], [27.852, 27.91], [27.945, 27.991], [28.038, 28.189], [28.235, 28.595], [28.618, 28.734], [28.781, 28.967], [29.036, 29.234], [29.28, 29.373], [29.431, 29.512], [29.559, 29.628], [29.652, 29.837], [29.861, 30.07], [30.116, 30.488], [30.522, 30.627], [30.673, 30.743], [30.778, 30.987], [31.033, 31.196], [31.219, 31.289], [31.323, 31.602], [31.66, 32.02], [32.067, 32.125], [32.194, 32.264], [32.299, 32.45], [32.484, 32.566], [32.624, 32.879], [32.902, 32.972], [33.007, 33.506], [33.889, 34.365]],
  post: {
    hook: "In this town, the sun only rises if every kid does their homework ☀️",
    caption: "No homework = no sun?! ☀️ I solved the case… #roblox #robloxstory #inthistown #homework #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "homework", "shorts"],
  },
  lines: [
    {
      text: "In this town, the sun only rises if every kid finishes their homework.",
      shot: {
        camera: OPEN_CAM,
        world: ({ time, dur }) => <DawnTownSet time={time} sun={0.15 + 0.85 * between(time, 0, dur)} />,
      },
    },
    {
      text: "Nobody here has skipped homework in a hundred years.",
      shot: {
        camera: { from: [-2, 5, 6], to: [0, 5.4, 3], lookFrom: [0, 5, -9.5], fov: 46 },
        world: ({ time }) => <DawnTownSet time={time} sun={1} banner={"100-YEAR STREAK"} />,
      },
    },
    {
      text: "Until last Monday, when the sun didn't come up.",
      shot: {
        camera: { from: [0, 4.2, 9], to: [0, 3.6, 14], lookFrom: [0, 5, -9], lookTo: [8, 14, -60], fov: 50 },
        world: ({ time, dur }) => (
          <DawnTownSet time={time} sun={0.35 - 0.35 * between(time, 0, dur * 0.6)}>
            {crowd(time, 0, false, "shock")}
          </DawnTownSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="MONDAY" color="#ffffff" />,
      },
    },
    {
      text: "Day two.",
      shot: {
        camera: { from: [-14, 9, 20], to: [-10, 8, 18], lookFrom: [0, 3, -10], fov: 50 },
        world: ({ time }) => <DawnTownSet time={time} sun={0}>{crowd(time)}</DawnTownSet>,
        overlay: (ctx) => <BigLabel ctx={ctx} text="DAY 2" />,
      },
    },
    {
      text: "The mayor offered a million Robux to find the kid.",
      shot: {
        camera: { from: [0, 4.2, 4], to: [0, 4.4, 1], lookFrom: [0, 3.2, -12], fov: 46 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={0}>
            <Podium />
            <Character {...MAYOR} position={[0, 0, -13.2]} face="frown" time={time} rightArmUp={0.6 + Math.sin(time * 5) * 0.1} />
          </DawnTownSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={1000000} countStart={0.15} countEnd={0.8} />,
      },
    },
    {
      text: "Day five.",
      shot: {
        camera: { from: [-6, 7, 6], to: [-4, 6.5, 4], lookFrom: [0, 4.5, -9], fov: 46 },
        world: ({ time }) => <DawnTownSet time={time} sun={0}>{crowd(time, 0, true)}</DawnTownSet>,
        overlay: (ctx) => <BigLabel ctx={ctx} text="DAY 5" />,
      },
    },
    {
      text: "Mushrooms started growing on people's heads.",
      shot: {
        camera: { from: [1.5, 6.6, -2.5], to: [1.6, 6.4, -3.6], lookFrom: [1.5, 5.6, -9], fov: 40 },
        world: ({ time }) => <DawnTownSet time={time} sun={0}>{crowd(time, 0, true)}</DawnTownSet>,
      },
    },
    {
      text: "Day nine.",
      shot: {
        camera: { from: [16, 7, 20], to: [14, 6.5, 18], lookFrom: [12, 4, 10.5], fov: 48 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={0}>
            <Character {...DAD} position={[12.8, 0, 11.2]} rotationY={-1.2} face="smile" time={time} armsForward={0.6} />
          </DawnTownSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="DAY 9" />,
      },
    },
    {
      text: "My dad started calling the streetlight his best friend.",
      shot: {
        camera: { from: [15.5, 5.2, 17], to: [14.8, 5, 15.8], lookFrom: [12.5, 4.6, 11], fov: 40 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={0}>
            <Character {...DAD} position={[12.9, 0, 11.3]} rotationY={-1.4} face="grin" time={time} armsForward={0.8} armsOut={0.15} headTilt={0.2} />
            <TextPlane text="♥" position={[11.6, 7.8, 10.5]} width={1.2} height={1.2} color="#ff4f6d" glow />
          </DawnTownSet>
        ),
      },
    },
    {
      text: "I checked every kid in town.",
      shot: {
        camera: { from: [-12, 5, 10], to: [4, 5, 10], lookFrom: [-14, 3.5, 4], lookTo: [2, 3.5, 4], fov: 46 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={0}>
            <Character {...ME} position={[-13 + time * 6, 0, 4]} rotationY={Math.PI / 2} walk={time * 9} walkAmount={1} face="frown" time={time} />
            <Paper position={[-13 + time * 6 + 1.4, 3.6, 5]} rotation={[0, 0.4, 0]} text={"KIDS ✔"} size={[1.2, 1.4]} />
          </DawnTownSet>
        ),
      },
    },
    {
      text: "Every single one had finished.",
      shot: {
        camera: { from: [0, 6, 4], to: [0, 5.6, 1], lookFrom: [0, 4, -9], fov: 48 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={0}>
            {crowd(time, 0, true, "frown")}
            {[-9, -5.5, -2, 1.5, 5, 8.5].map((x, i) => (
              <Paper key={x} position={[x + 1.2, 3.4, -8.2 + (i % 2) * 1.6]} rotation={[0, 0, 0]} text={"✔ DONE"} size={[1.4, 1.1]} color="#1f9b3a" />
            ))}
          </DawnTownSet>
        ),
      },
    },
    {
      text: "Except one house I never checked.",
      shot: {
        camera: { from: [-20, 6, 12], to: [-14, 6.5, 8], lookFrom: [-26, 5, -16], lookTo: [-32, 5, -20], fov: 46 },
        world: ({ time }) => <DawnTownSet time={time} sun={0} />,
      },
    },
    {
      text: "Mine.",
      shot: {
        camera: { from: [0, 4.9, 5.4], to: [0, 4.85, 4.4], lookFrom: [0, 4.6, 0], fov: 34, shake: 0.02 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={0}>
            <Character {...ME} position={[0, 0, 0]} face="shock" time={time} />
          </DawnTownSet>
        ),
      },
    },
    {
      text: "Under my bed was a math worksheet.",
      shot: {
        camera: { from: [-1.5, 2.2, 6], to: [-2.6, 1.4, 2.8], lookFrom: [-3.6, 0.2, -2.9], fov: 44 },
        world: ({ time }) => <BedroomSet time={time} sun={0} worksheet={1} />,
      },
    },
    {
      text: "Due last Monday. Not started.",
      shot: {
        camera: { from: [-3.4, 2.6, -1.4], to: [-3.55, 2.0, -2.0], lookFrom: [-3.6, 0.05, -2.9], fov: 40 },
        world: ({ time }) => <BedroomSet time={time} sun={0} worksheet={1} />,
        overlay: (ctx) => <BigLabel ctx={ctx} text="NOT STARTED ❌" color="#ff4f4f" top={1280} start={0.45} />,
      },
    },
    {
      text: "I finished it in four minutes.",
      shot: {
        camera: { from: [1.5, 5.6, 1], to: [2.5, 5.2, -1.5], lookFrom: [5, 3.8, -6], fov: 44 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0}>
            <Character {...ME} position={[5, -0.9, -3.6]} rotationY={Math.PI} face="frown" time={time} armsForward={0.75 + Math.sin(time * 30) * 0.06} />
            <Paper position={[5.3, 3.16, -5.6]} rotation={[-Math.PI / 2, 0, 0]} text={"2+2=4 ✔"} size={[1.4, 1.1]} />
          </BedroomSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={4} label="min" countStart={0.05} countEnd={0.85} />,
      },
    },
    {
      text: "The sun came up and the whole town cheered.",
      shot: {
        camera: { from: [-6, 4, 12], to: [-2, 5, 18], lookFrom: [0, 4, -9], lookTo: [10, 10, -60], fov: 50 },
        world: ({ time, dur }) => (
          <DawnTownSet time={time} sun={0.1 + 0.9 * between(time, 0, dur * 0.7)}>
            {crowd(time, between(time, dur * 0.3, dur * 0.5), false, "grin")}
          </DawnTownSet>
        ),
        overlay: (ctx) => <Flash ctx={ctx} at={0.45} />,
      },
    },
    {
      text: "And the mayor gave the million Robux to the kid who solved the case.",
      shot: {
        camera: { from: [5, 5.4, 2], to: [3.5, 5.2, -1], lookFrom: [0, 4.4, -12], fov: 44 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={1}>
            <Podium reward={false} />
            <Character {...MAYOR} position={[-1.6, 0, -10.5]} rotationY={0.9} face="grin" time={time} armsForward={0.6} />
            <Character {...ME} position={[2, 0, -9.5]} rotationY={-0.9} face="grin" time={time} armsForward={0.5} />
            <TextPlane text="R$ 1,000,000" position={[0.2, 3.6, -9.4]} rotation={[0, 0, 0]} width={3} height={1.3} color="#1f9b3a" bg="#fff7d6" />
            <Character {...MOM} position={[-6, 0, -7]} rotationY={0.5} face="grin" time={time} leftArmUp={0.8} rightArmUp={0.8} />
          </DawnTownSet>
        ),
      },
    },
    {
      text: "Me.",
      shot: {
        camera: { from: [0.4, 5, -3.8], to: [0.3, 4.95, -4.6], lookFrom: [2, 4.5, -9.5], fov: 34 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={1}>
            <Character {...ME} position={[2, 0, -9.5]} rotationY={-0.25} face="wink" time={time} />
          </DawnTownSet>
        ),
      },
    },
  ],
};
