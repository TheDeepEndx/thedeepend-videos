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
  timings: [{ start: 0, end: 2.856 }, { start: 2.914, end: 4.981 }, { start: 5.027, end: 7.895 }, { start: 7.964, end: 11.761 }, { start: 11.83, end: 16.777 }, { start: 17.121, end: 18.281 }, { start: 18.328, end: 20.278 }, { start: 20.622, end: 24.372 }, { start: 24.407, end: 26.845 }, { start: 26.891, end: 28.331 }, { start: 28.389, end: 31.733 }, { start: 31.791, end: 34.043 }, { start: 34.101, end: 35.994 }],
  wordTimes: [[0, 0.128], [0.163, 0.302], [0.372, 0.755], [0.813, 1.08], [1.138, 1.265], [1.312, 1.66], [1.695, 1.834], [1.881, 2.055], [2.101, 2.159], [2.206, 2.473], [2.531, 2.612], [2.67, 2.856], [2.914, 3.019], [3.077, 3.262], [3.32, 3.646], [3.692, 3.762], [3.796, 3.866], [3.913, 4.18], [4.203, 4.447], [4.481, 4.54], [4.586, 4.981], [5.027, 5.074], [5.155, 5.399], [5.422, 5.503], [5.561, 5.875], [5.944, 6.223], [6.258, 6.56], [6.594, 6.757], [6.792, 6.861], [6.931, 7.105], [7.152, 7.198], [7.256, 7.396], [7.465, 7.895], [7.964, 8.022], [8.104, 8.255], [8.301, 8.44], [8.487, 8.754], [8.789, 9.033], [9.079, 9.381], [9.404, 9.485], [9.543, 9.718], [9.764, 9.845], [9.903, 10.263], [10.344, 10.437], [10.495, 10.948], [10.983, 11.145], [11.192, 11.261], [11.285, 11.761], [11.83, 11.877], [11.958, 12.178], [12.213, 12.295], [12.341, 12.538], [12.585, 12.747], [12.782, 12.829], [12.852, 12.922], [12.956, 13.258], [13.305, 13.409], [13.467, 13.699], [13.746, 13.815], [13.874, 14.292], [14.641, 14.873], [14.92, 15.14], [15.21, 15.477], [15.523, 15.814], [15.86, 16.023], [16.046, 16.104], [16.162, 16.441], [16.499, 16.777], [17.121, 17.237], [17.307, 17.33], [17.423, 17.585], [17.62, 17.909], [17.944, 17.967], [18.025, 18.281], [18.328, 18.537], [18.572, 18.827], [18.851, 19.025], [19.06, 19.141], [19.211, 19.385], [19.431, 19.687], [19.72, 19.768], [19.813, 20.278], [20.622, 20.959], [21.005, 21.261], [21.307, 21.655], [21.702, 21.771], [21.841, 22.073], [22.108, 22.259], [22.294, 22.317], [22.363, 22.654], [22.712, 22.805], [22.851, 22.979], [23.037, 23.199], [23.257, 23.397], [23.455, 23.745], [23.792, 24.07], [24.117, 24.372], [24.407, 24.558], [24.616, 24.813], [24.871, 25.103], [25.15, 25.231], [25.289, 25.579], [25.603, 25.742], [25.8, 25.87], [25.939, 26.125], [26.195, 26.311], [26.369, 26.845], [26.891, 26.938], [27.031, 27.17], [27.193, 27.216], [27.275, 27.6], [27.634, 27.82], [27.855, 27.96], [28.006, 28.331], [28.389, 28.633], [28.679, 28.83], [28.865, 28.912], [28.958, 29.376], [29.422, 29.55], [29.597, 29.875], [29.922, 30.003], [30.073, 30.27], [30.328, 30.456], [30.525, 30.781], [30.816, 30.967], [31.025, 31.118], [31.164, 31.338], [31.373, 31.733], [31.791, 31.907], [31.954, 32.162], [32.209, 32.313], [32.371, 32.511], [32.557, 32.836], [32.871, 33.115], [33.149, 33.219], [33.277, 33.486], [33.509, 33.591], [33.637, 34.043], [34.101, 34.241], [34.31, 34.705], [34.728, 34.868], [34.902, 34.96], [34.984, 35.053], [35.088, 35.216], [35.239, 35.309], [35.344, 35.46], [35.483, 35.692], [35.738, 35.994]],
  post: {
    hook: "In this town, pets can talk… but only to snitch on you 🐶",
    caption: "My dog snitches on everyone… except Mom 💀🐶 #roblox #robloxstory #inthistown #dog #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "dog", "shorts"],
  },
  lines: [
    {
      text: "In this town, pets can talk, but only to snitch on you.",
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
      text: "I ate one cookie before dinner. He told my dad, my dentist, and the police.",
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
        overlay: (ctx) => <ChatBubble ctx={ctx} {...BISCUIT} text="COOKIE ALERT 🍪🚔" start={0.5} />,
      },
    },
    {
      text: "I stayed up until three in the morning. He called my grandma. She drove nine hours just to ground me.",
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
      text: "Fifty treats later, he hadn't said a word. The vet says he's mostly bacon now.",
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
      text: "Then last night, he waddled into my room and whispered.",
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
      text: "Every night at midnight, she sneaks in here and logs into your bank account.",
      shot: {
        camera: { from: [-3, 8.6, 4], to: [-3.6, 8.2, 2.4], lookFrom: [-8, 4.4, -6], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} night={1} pc="DINGUS BANK" pcColor="#2fbf71">
            <Character {...MOM} position={[-8, 0, -4.3]} rotationY={Math.PI} face="grin" time={time} armsForward={0.75 + Math.sin(time * 16) * 0.08} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="12:00 AM 🌙" color="#9fd0ff" />,
      },
    },
    {
      text: "She spent all four thousand dollars you saved for college.",
      shot: {
        camera: { from: [-4.2, 8.2, 1.6], to: [-4.8, 7.9, 0.4], lookFrom: [-8, 4.8, -6.6], fov: 46 },
        world: ({ time, dur }) => (
          <FamilyHomeSet time={time} night={1} pc={time > dur * 0.5 ? "$0.00" : "BALANCE"} pcColor={time > dur * 0.5 ? "#ff4f4f" : "#3aa0ff"}>
            <Character {...MOM} position={[-8, 0, -4.3]} rotationY={Math.PI} face="grin" time={time} armsForward={0.75} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={4000} to={0} countStart={0.15} countEnd={0.75} />,
      },
    },
    {
      text: "On bacon. Who do you think has been paying me?",
      shot: {
        camera: { from: [-6, 5.4, 4.6], to: [-6.6, 5.2, 3.4], lookFrom: [-8, 4.6, -4.3], fov: 42 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} night={1} pc="VICTORY #1" pcColor="#ffd23f">
            <Character {...MOM} shades position={[-8, 0, -4.3]} rotationY={0.3} face="evil" time={time} rightArmUp={1} />
            <Dog position={[-6.4, 0, -3.6]} rotationY={-0.4} time={time} scale={1.35} />
            <Bacon position={[-6.4, 1.9, -3.1]} rotationY={0.3} s={1.2} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => (
          <>
            <Flash ctx={ctx} at={0} />
            <BigLabel ctx={ctx} text="MOM + BISCUIT 🤝🥓" color="#ff4f4f" start={0.15} />
          </>
        ),
      },
    },
  ],
};
