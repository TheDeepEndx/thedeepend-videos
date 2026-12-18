import type React from "react";
import { BigLabel, ChatBubble, CurrencyCounter } from "../engine/Overlays";
import type { Story } from "../engine/types";
import { Character, TextPlane } from "../three/Character";
import type { Look } from "../three/Character";
import { DawnTownSet, FamilyHomeSet, Paper } from "../three/Sets2";
import { ClassroomSet } from "../three/Sets5";
import { BRO, DAD, DURT, MAX, SIS } from "./cast";

type V3 = [number, number, number];
const ME_TAG = { name: "DURT", nameColor: "#ffd23f" };
const CHASE: Look = {
  skin: "#f0c9a0",
  shirt: "#f4f4f4",
  pants: "#1a1a1a",
  hair: "spiky",
  hairColor: "#d9a441",
  print: "CHASE $",
  printColor: "#c9a227",
  shoes: "#c9a227",
  shades: true,
  name: "CHASE 💎",
  nameColor: "#7fe3ff",
};

/** Floating "-$1" chips that pop over a talker's head, one per word. */
const WordCost: React.FC<{ time: number; position: V3; every?: number }> = ({ time, position, every = 0.35 }) => {
  const k = Math.floor(time / every);
  const age = time - k * every;
  return (
    <TextPlane
      text="-$1"
      position={[position[0] + ((k % 3) - 1) * 0.5, position[1] + age * 2.2, position[2]]}
      width={1.3}
      height={0.6}
      color="#ff5a5a"
      bg="#1a1a1a"
    />
  );
};

/** Classroom with the class in its seats; Chase stands at the front facing the class. */
const Class: React.FC<{ time: number; turn?: boolean; chaseFace?: "grin" | "evil" | "shock" | "sad" | "frown"; phone?: boolean; chaseRot?: number; children?: React.ReactNode }> = ({
  time,
  turn = false,
  chaseFace = "grin",
  phone = false,
  chaseRot = -0.6,
  children,
}) => (
  <ClassroomSet time={time} board="EVERY WORD = $1 💵">
    <Character {...CHASE} position={[4, 0, -5.4]} rotationY={chaseRot} face={chaseFace} time={time} rightArmUp={phone ? 0 : 0.7} phone={phone} />
    <Character {...DURT} {...ME_TAG} position={[0, 0, 0.2]} rotationY={Math.PI} face="neutral" time={time} />
    <Character {...SIS} position={[-5, 0, 0.2]} rotationY={turn ? Math.PI / 2 : Math.PI} face={turn ? "shock" : "grin"} time={time + 1} />
    <Character {...MAX} position={[5, 0, 0.2]} rotationY={turn ? -Math.PI / 2 : Math.PI} face={turn ? "shock" : "grin"} time={time + 2} />
    <Character {...BRO} position={[-5, 0, 4.7]} rotationY={turn ? Math.PI * 0.75 : Math.PI} face={turn ? "shock" : "grin"} time={time + 3} />
    {children}
  </ClassroomSet>
);

const Street: React.FC<{ time: number; children?: React.ReactNode }> = ({ time, children }) => (
  <DawnTownSet time={time} sun={1} cars={false} banner="EVERY WORD = $1 💵">
    {children}
  </DawnTownSet>
);

const nod = (time: number) => Math.max(0, Math.sin(time * 6)) * 0.35;

export const wordsStory: Story = {
  id: "Words",
  title: "Every Word Costs $1",
  fps: 30,
  loop: true,
  voiceover: "vo/words.mp3",
  timings: [{ start: 0, end: 2.821 }, { start: 3.03, end: 6.792 }, { start: 6.838, end: 9.404 }, { start: 9.474, end: 11.61 }, { start: 11.633, end: 13.712 }, { start: 13.781, end: 16.359 }, { start: 16.428, end: 18.994 }, { start: 19.029, end: 20.945 }, { start: 21.014, end: 22.698 }, { start: 22.744, end: 24.335 }, { start: 24.486, end: 25.798 }, { start: 25.856, end: 26.808 }, { start: 26.854, end: 27.504 }, { start: 27.528, end: 28.015 }, { start: 28.131, end: 31.893 }, { start: 32.009, end: 34.737 }],
  wordTimes: [[0, 0.128], [0.174, 0.313], [0.372, 0.708], [0.743, 1.045], [1.091, 1.289], [1.335, 1.405], [1.474, 1.602], [1.672, 1.939], [2.032, 2.299], [2.345, 2.821], [3.03, 3.158], [3.216, 3.286], [3.332, 3.518], [3.564, 3.75], [3.82, 3.855], [3.971, 4.11], [4.145, 4.214], [4.296, 4.481], [4.505, 4.54], [4.586, 4.946], [5.074, 5.201], [5.248, 5.317], [5.375, 5.933], [5.979, 6.142], [6.165, 6.211], [6.246, 6.316], [6.362, 6.792], [6.838, 7.001], [7.059, 7.43], [7.477, 7.523], [7.605, 7.709], [7.732, 7.918], [7.953, 8.429], [8.487, 8.615], [8.684, 8.707], [8.789, 8.951], [8.986, 9.009], [9.056, 9.404], [9.474, 9.752], [9.787, 9.868], [9.95, 10.298], [10.391, 10.658], [10.681, 10.844], [10.879, 11.122], [11.157, 11.61], [11.633, 11.749], [11.796, 12.202], [12.249, 12.33], [12.4, 12.713], [12.76, 12.853], [12.899, 13.004], [13.038, 13.062], [13.12, 13.294], [13.352, 13.712], [13.781, 13.967], [14.025, 14.292], [14.339, 14.443], [14.478, 14.722], [14.768, 14.873], [14.908, 14.977], [15.012, 15.43], [15.476, 15.685], [15.72, 15.929], [15.952, 16.359], [16.428, 16.579], [16.626, 16.8], [16.823, 16.986], [17.009, 17.137], [17.16, 17.183], [17.241, 17.45], [17.508, 17.926], [18.042, 18.263], [18.298, 18.518], [18.541, 18.994], [19.029, 19.122], [19.18, 19.331], [19.366, 19.726], [19.9, 20.12], [20.155, 20.469], [20.515, 20.945], [21.014, 21.177], [21.212, 21.305], [21.351, 21.56], [21.607, 21.955], [22.024, 22.698], [22.744, 22.907], [22.965, 23.232], [23.278, 23.673], [23.731, 24.335], [24.486, 24.602], [24.648, 24.811], [24.834, 25.113], [25.159, 25.368], [25.391, 25.438], [25.496, 25.798], [25.856, 25.914], [25.995, 26.1], [26.146, 26.332], [26.367, 26.808], [26.854, 26.912], [26.994, 27.226], [27.284, 27.504], [27.528, 28.015], [28.131, 28.294], [28.352, 28.572], [28.607, 28.77], [28.816, 28.886], [28.921, 29.13], [29.211, 29.443], [29.478, 29.792], [29.838, 30.233], [30.279, 30.395], [30.442, 30.5], [30.535, 30.709], [30.732, 30.964], [30.999, 31.045], [31.103, 31.429], [31.487, 31.893], [32.009, 32.264], [32.299, 32.59], [32.624, 32.74], [32.775, 32.903], [32.961, 33.321], [33.379, 33.425], [33.518, 33.692], [33.739, 33.867], [33.901, 34.18], [34.238, 34.737]],
  post: {
    hook: "Every Word Costs $1. The Rich Kid Couldn't Shut Up.",
    caption: "Every Word Costs $1. The Rich Kid Couldn't SHUT UP. 💀 #roblox #robloxstory #inthistown #rich #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "rich", "shorts"],
  },
  lines: [
    {
      text: "In this town, every word you say costs one dollar.",
      shot: {
        camera: { from: [0, 6.6, 16], to: [0, 6, 13.5], lookFrom: [0, 3, 2], fov: 50 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...MAX} position={[-4, 0, 2]} rotationY={0.6} face="grin" time={time} armsOut={0.3} />
            <WordCost time={time} position={[-4, 6, 2]} />
            <Character {...SIS} position={[4, 0, 1.5]} rotationY={-0.6} face="smile" time={time + 1} />
            <WordCost time={time + 0.17} position={[4, 6, 1.5]} every={0.4} />
            <Character {...DURT} {...ME_TAG} position={[0, 0, 3.4]} face="neutral" time={time} headTilt={nod(time)} />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="1 WORD = $1 💵" color="#7dff8a" start={0.4} />,
      },
    },
    {
      text: "So my dad says I love you once a year. On my birthday. It's on the receipt.",
      shot: {
        camera: { from: [-2, 6, 17], to: [-2, 5.6, 15.4], lookFrom: [-2, 3.4, 2.6], fov: 48 },
        world: ({ time, dur }) => (
          <FamilyHomeSet time={time}>
            <Character {...DAD} position={[0.4, 0, 2.6]} rotationY={-0.8} face="neutral" time={time} armsForward={0.5} />
            <Character {...DURT} {...ME_TAG} position={[-4.4, 0, 2.6]} rotationY={0.8} face="smile" time={time} />
            {time > dur * 0.6 ? (
              <Paper position={[-2, 4.4, 3.2]} rotation={[0, 0, 0]} text={"RECEIPT 🧾\nI LOVE YOU\n3 WORDS: $3.00"} size={[2.2, 1.6]} />
            ) : null}
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="DAD" nameColor="#7dd67d" text="I love you. 🎂" start={0.05} />,
      },
    },
    {
      text: "I'm Durt. I have three dollars. So I nod a lot.",
      shot: {
        camera: { from: [1.6, 5, 8.4], to: [1.3, 4.9, 7.8], lookFrom: [0, 3.8, 0], fov: 46 },
        world: ({ time, dur }) => (
          <Street time={time}>
            <Character {...DURT} {...ME_TAG} position={[0, 0, 0]} face="neutral" time={time} headTilt={time > dur * 0.6 ? nod(time) : 0} />
          </Street>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={3} label="MY MONEY" color="#7dff8a" countStart={0.2} countEnd={0.5} />,
      },
    },
    {
      text: "Chase is rich. Chase never stops talking.",
      shot: {
        camera: { from: [-1.6, 5, 8.6], to: [-1.3, 4.9, 8], lookFrom: [0, 3.8, 0], fov: 46 },
        world: ({ time, dur }) => (
          <Street time={time}>
            <Character {...CHASE} position={[0, 0, 0]} face="grin" time={time} armsOut={0.4} laugh={time > dur * 0.5 ? 1 : 0} />
            {time > dur * 0.45 ? <WordCost time={time} position={[0, 6.2, 0.3]} every={0.22} /> : null}
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="RICH + LOUD 💎" color="#7fe3ff" start={0.1} />,
      },
    },
    {
      text: "In class, he roasted me for a full minute.",
      shot: {
        camera: { from: [-3, 6.4, -8.6], to: [-2.6, 6.2, -8.4], lookFrom: [3, 3.6, -4], fov: 54 },
        world: ({ time }) => (
          <Class time={time}>
            <WordCost time={time} position={[4, 6.2, -5.2]} every={0.25} />
          </Class>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="ROAST ⏱️ 1:00" color="#ff9a3c" start={0.4} />,
      },
    },
    {
      text: "Your shoes are older than the teacher. Three hundred dollars.",
      shot: {
        camera: { from: [2.4, 5, 2.4], to: [2.6, 4.9, 1.9], lookFrom: [4, 3.9, -5.4], fov: 46 },
        world: ({ time }) => (
          <Class time={time} chaseFace="evil">
            <WordCost time={time} position={[4, 6.2, -5.2]} every={0.25} />
          </Class>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="CHASE 💎" nameColor="#7fe3ff" text="Your shoes are older than the teacher 👟" start={0} top={1300} />
            <CurrencyCounter ctx={ctx} from={0} to={300} label="CHASE SPENT" color="#ff7a7a" countStart={0.1} countEnd={0.75} />
          </>
        ),
      },
    },
    {
      text: "Your house looks like a sad box. Nine hundred dollars.",
      shot: {
        camera: { from: [-3.4, 5.4, -2.6], to: [-3.1, 5.3, -2.9], lookFrom: [4, 3.9, -5.4], fov: 46 },
        world: ({ time }) => (
          <Class time={time} chaseFace="grin">
            <WordCost time={time} position={[4, 6.2, -5.2]} every={0.2} />
          </Class>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="CHASE 💎" nameColor="#7fe3ff" text="Your house looks like a sad box 📦" start={0} top={1300} />
            <CurrencyCounter ctx={ctx} from={300} to={900} label="CHASE SPENT" color="#ff7a7a" countStart={0.1} countEnd={0.75} />
          </>
        ),
      },
    },
    {
      text: "He kept going. Nine thousand dollars.",
      shot: {
        camera: { from: [0, 7.4, 15], to: [0, 7, 13], lookFrom: [1.5, 3, -3], fov: 52 },
        world: ({ time }) => (
          <Class time={time} chaseFace="evil">
            <WordCost time={time} position={[4, 6.2, -5.2]} every={0.12} />
            <WordCost time={time + 0.06} position={[4.6, 6.6, -5.2]} every={0.12} />
          </Class>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={900} to={9000} label="CHASE SPENT" color="#ff7a7a" countStart={0.15} countEnd={0.9} />,
      },
    },
    {
      text: "Then his card beeped. Declined.",
      shot: {
        camera: { from: [9.6, 5.3, -0.8], to: [9.3, 5.2, -1.2], lookFrom: [4, 3.9, -5.4], fov: 46 },
        world: ({ time, dur }) => (
          <Class time={time} chaseFace={time > dur * 0.5 ? "shock" : "grin"} phone chaseRot={1.1}>
            {time > dur * 0.5 ? (
              <TextPlane text="CARD DECLINED ❌" position={[4.4, 6.6, -5]} rotation={[0, -0.2, 0]} width={3.6} height={0.9} color="#ffffff" bg="#b3261e" />
            ) : null}
          </Class>
        ),
      },
    },
    {
      text: "His dad's card. Declined.",
      shot: {
        camera: { from: [1.8, 5.2, 2.4], to: [2.1, 5.1, 1.9], lookFrom: [4, 4, -5.4], fov: 46 },
        world: ({ time, dur }) => (
          <Class time={time} chaseFace="shock" phone>
            {time > dur * 0.45 ? (
              <TextPlane text="DAD'S CARD DECLINED ❌" position={[4, 6.8, -5]} rotation={[0, -0.3, 0]} width={4.2} height={0.9} color="#ffffff" bg="#b3261e" />
            ) : null}
          </Class>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="DECLINED x2 💳" color="#ff5a5a" start={0.5} />,
      },
    },
    {
      text: "The whole class turned to me.",
      shot: {
        camera: { from: [0, 15, -6], to: [0, 14.4, -5.6], lookFrom: [0, 0, 1.6], fov: 60 },
        world: ({ time }) => <Class time={time} turn chaseFace="shock" />,
      },
    },
    {
      text: "I had three dollars.",
      shot: {
        camera: { from: [-1.2, 4.8, -7.8], to: [-1, 4.8, -7.2], lookFrom: [0, 4, 0.2], fov: 46 },
        world: ({ time }) => <Class time={time} turn chaseFace="sad" />,
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={3} to={3} label="MY MONEY" color="#7dff8a" countStart={0} countEnd={0.1} />,
      },
    },
    {
      text: "I spent one.",
      shot: {
        camera: { from: [1, 4.4, -7.4], to: [0.8, 4.4, -7], lookFrom: [0, 4.3, 0.2], fov: 42 },
        world: ({ time }) => <Class time={time} turn chaseFace="sad" />,
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={3} to={2} label="MY MONEY" color="#ff7a7a" countStart={0.4} countEnd={0.8} />,
      },
    },
    {
      text: "Broke.",
      shot: {
        camera: { from: [5.6, 6, -8.4], to: [5.4, 5.9, -8.2], lookFrom: [0, 4, 0.2], fov: 46 },
        world: ({ time }) => <Class time={time} turn chaseFace="sad" />,
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="DURT" nameColor="#ffd23f" text="Broke." start={0} />
            <BigLabel ctx={ctx} text="BROKE. 💀" color="#ff5a5a" start={0.1} />
          </>
        ),
      },
    },
    {
      text: "Now Chase owes the town nine thousand dollars, and he can't afford to explain why.",
      shot: {
        camera: { from: [0.8, 5, 8.6], to: [0.6, 4.9, 8], lookFrom: [0, 3.8, 0], fov: 46 },
        world: ({ time, dur }) => (
          <Street time={time}>
            <Character {...CHASE} position={[0, 0, 0]} face={time > dur * 0.55 ? "blank" : "sad"} time={time} armsOut={time > dur * 0.55 ? 0.5 : 0} />
            <TextPlane text="OWES TOWN: $9,000" position={[0, 6.6, 0.3]} width={4} height={0.9} color="#ffffff" bg="#b3261e" />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="CAN'T AFFORD WORDS 🤐" color="#ffd23f" start={0.6} />,
      },
    },
    {
      text: "That's why, in this town, I never say anything else.",
      shot: {
        camera: { from: [0, 6.6, 16], to: [0, 6.1, 14], lookFrom: [0, 3, 2], fov: 50 },
        world: ({ time }) => (
          <Street time={time}>
            <Character {...MAX} position={[-4, 0, 2]} rotationY={0.6} face="grin" time={time} armsOut={0.3} />
            <WordCost time={time} position={[-4, 6, 2]} />
            <Character {...SIS} position={[4, 0, 1.5]} rotationY={-0.6} face="smile" time={time + 1} />
            <Character {...DURT} {...ME_TAG} position={[0, 0, 3.4]} face="neutral" time={time} headTilt={nod(time)} />
          </Street>
        ),
      },
    },
  ],
};
