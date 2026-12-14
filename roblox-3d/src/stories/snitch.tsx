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
  timings: [{ start: 0, end: 2.856 }, { start: 2.914, end: 4.981 }, { start: 5.027, end: 7.895 }, { start: 7.964, end: 11.761 }, { start: 11.83, end: 16.463 }, { start: 16.486, end: 17.647 }, { start: 17.693, end: 19.644 }, { start: 19.97, end: 23.72 }, { start: 23.755, end: 26.193 }, { start: 26.239, end: 27.679 }, { start: 27.737, end: 31.081 }, { start: 31.139, end: 33.391 }, { start: 33.449, end: 35.342 }],
  wordTimes: [[0, 0.128], [0.163, 0.302], [0.372, 0.755], [0.813, 1.08], [1.138, 1.265], [1.312, 1.66], [1.695, 1.834], [1.881, 2.055], [2.101, 2.159], [2.206, 2.473], [2.531, 2.612], [2.67, 2.856], [2.914, 3.019], [3.077, 3.262], [3.32, 3.646], [3.692, 3.762], [3.796, 3.866], [3.913, 4.18], [4.203, 4.447], [4.481, 4.54], [4.586, 4.981], [5.027, 5.074], [5.155, 5.399], [5.422, 5.503], [5.561, 5.875], [5.944, 6.223], [6.258, 6.56], [6.594, 6.757], [6.792, 6.861], [6.931, 7.105], [7.152, 7.198], [7.256, 7.396], [7.465, 7.895], [7.964, 8.022], [8.104, 8.255], [8.301, 8.44], [8.487, 8.754], [8.789, 9.033], [9.079, 9.381], [9.404, 9.485], [9.543, 9.718], [9.764, 9.845], [9.903, 10.263], [10.344, 10.437], [10.495, 10.948], [10.983, 11.145], [11.192, 11.261], [11.285, 11.761], [11.83, 11.877], [11.958, 12.178], [12.213, 12.295], [12.341, 12.538], [12.585, 12.747], [12.782, 12.829], [12.852, 12.922], [12.956, 13.258], [13.305, 13.409], [13.467, 13.699], [13.746, 13.815], [13.874, 14.292], [14.326, 14.524], [14.559, 14.675], [14.709, 14.849], [14.884, 14.965], [15.011, 15.197], [15.267, 15.615], [15.661, 15.778], [15.824, 15.987], [16.033, 16.23], [16.277, 16.463], [16.486, 16.602], [16.672, 16.695], [16.788, 16.95], [16.985, 17.275], [17.31, 17.333], [17.391, 17.647], [17.693, 17.902], [17.937, 18.192], [18.216, 18.39], [18.425, 18.506], [18.576, 18.75], [18.796, 19.052], [19.086, 19.133], [19.179, 19.644], [19.97, 20.307], [20.353, 20.609], [20.655, 21.003], [21.05, 21.119], [21.189, 21.421], [21.456, 21.607], [21.642, 21.665], [21.711, 22.002], [22.06, 22.153], [22.199, 22.327], [22.385, 22.547], [22.605, 22.745], [22.803, 23.093], [23.14, 23.418], [23.465, 23.72], [23.755, 23.906], [23.964, 24.161], [24.219, 24.451], [24.498, 24.579], [24.637, 24.927], [24.951, 25.09], [25.148, 25.218], [25.287, 25.473], [25.543, 25.659], [25.717, 26.193], [26.239, 26.286], [26.379, 26.518], [26.541, 26.564], [26.623, 26.948], [26.982, 27.168], [27.203, 27.308], [27.354, 27.679], [27.737, 27.981], [28.027, 28.178], [28.213, 28.26], [28.306, 28.724], [28.77, 28.898], [28.945, 29.223], [29.27, 29.351], [29.421, 29.618], [29.676, 29.804], [29.873, 30.129], [30.164, 30.315], [30.373, 30.466], [30.512, 30.686], [30.721, 31.081], [31.139, 31.255], [31.302, 31.51], [31.557, 31.661], [31.719, 31.859], [31.905, 32.184], [32.219, 32.463], [32.497, 32.567], [32.625, 32.834], [32.857, 32.939], [32.985, 33.391], [33.449, 33.589], [33.658, 34.053], [34.076, 34.216], [34.25, 34.308], [34.332, 34.401], [34.436, 34.564], [34.587, 34.657], [34.692, 34.808], [34.831, 35.04], [35.086, 35.342]],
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
      text: "I stayed up until three in the morning. He called my grandma. She's been dead for six years. She still picked up.",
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
