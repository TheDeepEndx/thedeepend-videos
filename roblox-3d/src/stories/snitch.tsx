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
  timings: [{ start: 0, end: 2.74 }, { start: 2.856, end: 5.271 }, { start: 5.352, end: 8.359 }, { start: 8.44, end: 10.704 }, { start: 10.739, end: 13.444 }, { start: 13.491, end: 14.664 }, { start: 14.71, end: 16.579 }, { start: 16.672, end: 18.553 }, { start: 18.599, end: 20.852 }, { start: 20.945, end: 22.256 }, { start: 22.326, end: 25.31 }, { start: 25.391, end: 27.272 }, { start: 27.307, end: 28.746 }],
  wordTimes: [[0, 0.128], [0.163, 0.313], [0.372, 0.755], [0.836, 1.08], [1.115, 1.219], [1.265, 1.591], [1.649, 1.788], [1.823, 1.974], [2.02, 2.067], [2.101, 2.345], [2.392, 2.461], [2.519, 2.74], [2.856, 3.053], [3.123, 3.344], [3.402, 3.773], [3.843, 3.971], [4.017, 4.087], [4.156, 4.458], [4.481, 4.714], [4.748, 4.807], [4.865, 5.271], [5.352, 5.41], [5.503, 5.747], [5.805, 5.886], [5.944, 6.258], [6.327, 6.618], [6.687, 7.024], [7.059, 7.198], [7.233, 7.303], [7.361, 7.57], [7.616, 7.663], [7.709, 7.86], [7.918, 8.359], [8.44, 8.498], [8.615, 8.766], [8.812, 8.928], [8.975, 9.207], [9.242, 9.474], [9.509, 9.81], [9.845, 9.961], [10.019, 10.182], [10.228, 10.31], [10.368, 10.704], [10.739, 10.797], [10.89, 11.088], [11.134, 11.517], [11.564, 11.761], [11.796, 11.982], [12.005, 12.051], [12.075, 12.144], [12.167, 12.481], [12.504, 12.609], [12.643, 12.841], [12.864, 12.934], [12.98, 13.444], [13.491, 13.607], [13.677, 13.7], [13.758, 13.897], [13.932, 14.222], [14.257, 14.28], [14.327, 14.664], [14.71, 14.896], [14.931, 15.174], [15.221, 15.407], [15.441, 15.523], [15.569, 15.732], [15.778, 16.045], [16.068, 16.115], [16.161, 16.579], [16.672, 16.951], [16.997, 17.229], [17.276, 17.612], [17.671, 17.74], [17.787, 17.996], [18.019, 18.147], [18.17, 18.193], [18.228, 18.553], [18.599, 18.762], [18.82, 19.017], [19.087, 19.342], [19.389, 19.458], [19.505, 19.725], [19.749, 19.865], [19.923, 19.993], [20.051, 20.225], [20.26, 20.329], [20.364, 20.852], [20.945, 20.991], [21.072, 21.188], [21.212, 21.235], [21.281, 21.548], [21.583, 21.746], [21.78, 21.873], [21.908, 22.256], [22.326, 22.547], [22.593, 22.721], [22.756, 22.802], [22.837, 23.209], [23.232, 23.336], [23.394, 23.685], [23.719, 23.789], [23.847, 23.963], [23.986, 24.056], [24.091, 24.311], [24.346, 24.404], [24.451, 24.544], [24.578, 24.927], [24.962, 25.31], [25.391, 25.507], [25.542, 25.739], [25.786, 25.914], [25.972, 26.134], [26.181, 26.506], [26.541, 26.587], [26.633, 26.726], [26.773, 27.272], [27.307, 27.423], [27.469, 27.644], [27.725, 27.957], [28.015, 28.212], [28.247, 28.352], [28.41, 28.746]],
  post: {
    hook: "In this world, pets can talk… but only to snitch on you 🐶",
    caption: "Pets can only snitch?! 🐶 Wait for the mom twist… #roblox #robloxstory #inthisworld #dog #fyp",
    tags: ["roblox", "robloxstory", "inthisworld", "dog", "shorts"],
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
