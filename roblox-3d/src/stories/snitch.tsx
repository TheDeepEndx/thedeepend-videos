import { BigLabel, ChatBubble, CurrencyCounter, Flash } from "../engine/Overlays";
import { between } from "../engine/motion";
import type { Story } from "../engine/types";
import { Box, Character, Dog } from "../three/Character";
import { BedroomSet, FamilyHomeSet, Paper } from "../three/Sets2";
import { DAD, DURT, MOM } from "./cast";

type V3 = [number, number, number];
const BISCUIT = { name: "Biscuit 🐶", nameColor: "#ffb347" };
const ME_TAG = { name: "DURT", nameColor: "#ffd23f" };

/** Strip of bacon. */
const Bacon: React.FC<{ position: V3; rotationY?: number; s?: number }> = ({ position, rotationY = 0, s = 1 }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={s}>
    <Box size={[0.9, 0.08, 0.28]} color="#c4453a" tex="none" />
    <Box size={[0.9, 0.09, 0.07]} position={[0, 0.005, 0]} color="#f3c9a8" tex="none" />
  </group>
);
const Cookie: React.FC<{ position: V3 }> = ({ position }) => (
  <mesh position={position} rotation={[Math.PI / 2, 0, 0]}>
    <cylinderGeometry args={[0.32, 0.32, 0.1, 16]} />
    <meshStandardMaterial color="#b97a3a" roughness={0.9} />
  </mesh>
);

export const snitchStory: Story = {
  id: "Snitch",
  title: "Pets Can Only Snitch",
  loop: true,
  voiceover: "vo/snitch.mp3",
  timings: [{ start: 0, end: 2.775 }, { start: 2.926, end: 5.097 }, { start: 5.19, end: 8.069 }, { start: 8.115, end: 10.391 }, { start: 10.414, end: 13.13 }, { start: 13.154, end: 14.233 }, { start: 14.257, end: 16.23 }, { start: 16.346, end: 18.309 }, { start: 18.39, end: 20.607 }, { start: 20.723, end: 22.163 }, { start: 22.29, end: 25.379 }, { start: 25.471, end: 27.376 }, { start: 27.399, end: 28.745 }],
  wordTimes: [[0, 0.116], [0.163, 0.29], [0.348, 0.615], [0.662, 0.882], [0.917, 1.033], [1.091, 1.405], [1.428, 1.579], [1.625, 1.834], [1.881, 1.95], [1.997, 2.276], [2.334, 2.438], [2.496, 2.775], [2.926, 3.065], [3.123, 3.309], [3.355, 3.669], [3.727, 3.808], [3.855, 3.924], [4.005, 4.307], [4.331, 4.574], [4.621, 4.679], [4.737, 5.097], [5.19, 5.236], [5.329, 5.608], [5.631, 5.7], [5.759, 6.072], [6.142, 6.397], [6.432, 6.745], [6.769, 6.931], [6.978, 7.047], [7.105, 7.291], [7.349, 7.407], [7.454, 7.581], [7.651, 8.069], [8.115, 8.173], [8.255, 8.394], [8.429, 8.557], [8.591, 8.847], [8.882, 9.149], [9.183, 9.509], [9.543, 9.671], [9.729, 9.915], [9.961, 10.043], [10.101, 10.391], [10.414, 10.449], [10.565, 10.762], [10.797, 11.18], [11.238, 11.47], [11.517, 11.691], [11.714, 11.761], [11.795, 11.865], [11.9, 12.213], [12.237, 12.306], [12.364, 12.562], [12.596, 12.666], [12.724, 13.13], [13.154, 13.247], [13.316, 13.339], [13.409, 13.548], [13.572, 13.862], [13.897, 13.92], [13.978, 14.233], [14.257, 14.442], [14.477, 14.733], [14.767, 14.953], [15, 15.093], [15.139, 15.302], [15.348, 15.615], [15.65, 15.708], [15.766, 16.23], [16.346, 16.637], [16.695, 16.939], [16.973, 17.298], [17.345, 17.415], [17.484, 17.705], [17.728, 17.856], [17.891, 17.914], [17.96, 18.309], [18.39, 18.552], [18.622, 18.831], [18.889, 19.098], [19.121, 19.179], [19.237, 19.481], [19.516, 19.667], [19.737, 19.806], [19.864, 20.015], [20.05, 20.12], [20.155, 20.607], [20.723, 20.769], [20.862, 21.002], [21.025, 21.048], [21.106, 21.396], [21.431, 21.617], [21.652, 21.756], [21.803, 22.163], [22.29, 22.511], [22.546, 22.697], [22.72, 22.778], [22.824, 23.184], [23.208, 23.3], [23.347, 23.637], [23.672, 23.742], [23.8, 23.927], [23.962, 24.032], [24.067, 24.276], [24.322, 24.392], [24.438, 24.531], [24.578, 24.961], [25.007, 25.379], [25.471, 25.599], [25.657, 25.866], [25.913, 26.064], [26.122, 26.284], [26.331, 26.644], [26.679, 26.725], [26.76, 26.853], [26.9, 27.376], [27.399, 27.538], [27.596, 27.782], [27.828, 27.956], [28.002, 28.211], [28.246, 28.362], [28.409, 28.745]],
  post: {
    hook: "In this world, pets can talk… but only to snitch on you 🐶",
    caption: "Pets can only snitch?! 🐶 Wait for the mom twist… #roblox #robloxstory #inthisworld #dog #fyp",
    tags: ["roblox", "robloxstory", "inthisworld", "dog", "shorts"],
  },
  lines: [
    {
      text: "In this world, pets can talk, but only to snitch on you.",
      shot: {
        camera: { from: [-4, 6.4, 19], to: [-4, 6, 16.5], lookFrom: [-4.4, 3.4, 4.5], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DURT} {...ME_TAG} position={[-6.5, 0, 5.5]} rotationY={0.9} face="shock" time={time} armsForward={0.4} />
            <Dog position={[-2.2, 0, 6]} rotationY={-1.3} time={time} scale={1.3} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} {...BISCUIT} text="I'm telling 😤" start={0.45} />,
      },
    },
    {
      text: "My dog Biscuit is the biggest snitch in town.",
      shot: {
        camera: { from: [-0.6, 3.2, 11], to: [-1.2, 2.8, 8.6], lookFrom: [-2, 1.9, 4], fov: 40 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Dog position={[-2, 0, 4]} rotationY={0.25} time={time} scale={1.5} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="#1 SNITCH 🏆" start={0.15} />,
      },
    },
    {
      text: "I skipped my homework once. Biscuit told my mom in two seconds.",
      shot: {
        camera: { from: [3.2, 7, 17.5], to: [3.2, 6.6, 15.5], lookFrom: [3.2, 3.8, 2.5], fov: 52 },
        world: ({ time, dur }) => {
          const told = time > dur * 0.5;
          return (
            <FamilyHomeSet time={time} dinner={false}>
              <Paper position={[1.5, 3.2, -0.6]} rotation={[-Math.PI / 2, 0, 0.2]} text={"HOMEWORK\n0/20"} />
              <Character {...DURT} {...ME_TAG} position={[0.5, 0, 2.6]} rotationY={0.5} face={told ? "shock" : "grin"} time={time} />
              <Dog position={[3.2, 0, 4]} rotationY={told ? 1.4 : -0.4} time={time} scale={1.1} />
              <Character {...MOM} position={[6, 0, 2.6]} rotationY={-0.7} face={told ? "frown" : "neutral"} time={time} armsForward={told ? 0.5 : 0} />
            </FamilyHomeSet>
          );
        },
        overlay: (ctx) => <ChatBubble ctx={ctx} {...BISCUIT} text="He skipped homework 📚" start={0.4} />,
      },
    },
    {
      text: "I ate one cookie before dinner. He told my dad.",
      shot: {
        camera: { from: [7.5, 6.6, 9.5], to: [7.8, 6.2, 7.6], lookFrom: [7.9, 3.8, -3.8], fov: 54 },
        world: ({ time, dur }) => {
          const told = time > dur * 0.55;
          return (
            <FamilyHomeSet time={time}>
              <Character {...DURT} {...ME_TAG} position={[5.4, 0, -4.4]} rotationY={0.4} face={told ? "shock" : "grin"} time={time} rightArmUp={0.9} />
              {!told ? <Cookie position={[6.2, 4.9, -3.6]} /> : null}
              <Dog position={[8, 0, -2.4]} rotationY={told ? 1.2 : -0.9} time={time} scale={1.1} />
              <Character {...DAD} position={[10.5, 0, -4]} rotationY={-0.8} face={told ? "frown" : "neutral"} time={time} />
            </FamilyHomeSet>
          );
        },
        overlay: (ctx) => <ChatBubble ctx={ctx} {...BISCUIT} text="COOKIE ALERT 🍪" start={0.5} />,
      },
    },
    {
      text: "I played Roblox until three in the morning. He called my grandma.",
      shot: {
        camera: { from: [-4, 6.8, 4], to: [-4.8, 6.4, 2.6], lookFrom: [-8, 4.8, -6.5], fov: 48 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} night={1} pc="ROBLOX" pcColor="#3aa0ff">
            <Character {...DURT} position={[-8, 0, -4.3]} rotationY={Math.PI} face="grin" time={time} armsForward={0.7 + Math.sin(time * 14) * 0.08} />
            <Dog position={[-4.6, 0, -3.4]} rotationY={-1.2} time={time} scale={1.1} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => (
          <>
            <BigLabel ctx={ctx} text="3:00 AM 🌙" color="#9fd0ff" />
            <ChatBubble ctx={ctx} {...BISCUIT} text="Grandma? He's STILL up 📞" top={520} start={0.5} />
          </>
        ),
      },
    },
    {
      text: "So I made Biscuit a deal.",
      shot: {
        camera: { from: [-4.4, 5.4, 15], to: [-4.4, 5.1, 13.2], lookFrom: [-4.4, 3, 4], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DURT} {...ME_TAG} position={[-6.2, 0, 4]} rotationY={1.3} face="evil" time={time} armsForward={0.55} />
            <Dog position={[-2.6, 0, 4.2]} rotationY={-1.4} time={time} scale={1.2} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="DEAL? 🤝" start={0.2} />,
      },
    },
    {
      text: "One bacon treat for every secret he keeps.",
      shot: {
        camera: { from: [-1.8, 3, 9.6], to: [-2.2, 2.7, 8], lookFrom: [-2.6, 2, 4.2], fov: 38 },
        world: ({ time, dur }) => {
          const eat = between(time, dur * 0.2, dur * 0.7);
          return (
            <FamilyHomeSet time={time}>
              <Dog position={[-2.6, 0, 4.2]} rotationY={-0.2} time={time} scale={1.3} />
              <Bacon position={[-2.85, 2.1 - eat * 0.3, 5.9 - eat * 0.4]} s={1.3} rotationY={0.3} />
            </FamilyHomeSet>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="1 SECRET = 1 🥓" />,
      },
    },
    {
      text: "Fifty treats later, he hadn't said a word.",
      shot: {
        camera: { from: [-1, 4.4, 12], to: [-1.6, 4, 10], lookFrom: [-2.4, 1.8, 4], fov: 44 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Dog position={[-2.4, 0, 4]} rotationY={0.3} time={time} scale={1.75} />
            {Array.from({ length: 14 }, (_, i) => (
              <Bacon key={i} position={[-5 + (i % 7) * 0.9, 0.06 + Math.floor(i / 7) * 0.1, 6.4 + Math.floor(i / 7) * 0.7]} rotationY={i * 0.9} />
            ))}
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text={`🥓 x${Math.min(50, Math.max(1, Math.ceil(ctx.t * 60)))}`} />,
      },
    },
    {
      text: "Then last night, he walked into my room and whispered.",
      shot: {
        camera: { from: [2.4, 5.8, 12], to: [2, 5.4, 10.4], lookFrom: [0, 3, 1], fov: 50 },
        world: ({ time, dur }) => {
          const k = between(time, 0, dur * 0.8);
          return (
            <BedroomSet time={time} sun={0}>
              <pointLight position={[1.5, 6, 5]} intensity={70} distance={16} color="#b8c6ff" />
              <Character {...DURT} {...ME_TAG} position={[-2, 0, 0.5]} rotationY={0.7} face="neutral" time={time} />
              <Dog position={[6.5 - k * 5.3, 0, 4.5 - k * 3]} rotationY={-2.2} time={time} scale={1.1} />
            </BedroomSet>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="LAST NIGHT…" color="#9fd0ff" />,
      },
    },
    {
      text: "I have a secret about your mom.",
      shot: {
        camera: { from: [3.2, 3.6, 8.5], to: [2.8, 3.4, 7.2], lookFrom: [0, 2.6, 1.2], fov: 46 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0}>
              <pointLight position={[1.5, 6, 5]} intensity={70} distance={16} color="#b8c6ff" />
            <Character {...DURT} position={[-2, 0, 0.5]} rotationY={0.9} face="shock" time={time} />
            <Dog position={[1.2, 0, 1.5]} rotationY={-1.6} time={time} scale={1.1} />
          </BedroomSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} {...BISCUIT} text="psst… it's about your MOM 👀" start={0.05} />,
      },
    },
    {
      text: "Every night at midnight, she sneaks in here and plays on your Roblox account.",
      shot: {
        camera: { from: [-3, 8.6, 4], to: [-3.6, 8.2, 2.4], lookFrom: [-8, 4.4, -6], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} night={1} pc="DINGUS67" pcColor="#3aa0ff">
            <Character {...MOM} position={[-8, 0, -4.3]} rotationY={Math.PI} face="grin" time={time} armsForward={0.75 + Math.sin(time * 16) * 0.08} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="12:00 AM 🌙" color="#9fd0ff" />,
      },
    },
    {
      text: "She spent all four thousand of your Robux.",
      shot: {
        camera: { from: [-4.2, 8.2, 1.6], to: [-4.8, 7.9, 0.4], lookFrom: [-8, 4.8, -6.6], fov: 46 },
        world: ({ time, dur }) => (
          <FamilyHomeSet time={time} night={1} pc={time > dur * 0.5 ? "SOLD OUT" : "ITEM SHOP"} pcColor={time > dur * 0.5 ? "#ff4f4f" : "#3aa0ff"}>
            <Character {...MOM} position={[-8, 0, -4.3]} rotationY={Math.PI} face="grin" time={time} armsForward={0.75} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={4000} to={0} countStart={0.15} countEnd={0.75} />,
      },
    },
    {
      text: "And she's way better than you.",
      shot: {
        camera: { from: [-6, 5.4, 4.6], to: [-6.6, 5.2, 3.4], lookFrom: [-8, 4.6, -4.3], fov: 42 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} night={1} pc="VICTORY #1" pcColor="#ffd23f">
            <Character {...MOM} shades position={[-8, 0, -4.3]} rotationY={0.3} face="evil" time={time} rightArmUp={1} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => (
          <>
            <Flash ctx={ctx} at={0} />
            <BigLabel ctx={ctx} text="MOM 1 – DURT 0" color="#ff4f4f" start={0.15} />
          </>
        ),
      },
    },
  ],
};
