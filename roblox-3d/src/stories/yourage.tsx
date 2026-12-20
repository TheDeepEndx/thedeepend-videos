import type React from "react";
import { BigLabel, ChatBubble, CurrencyCounter, Flash } from "../engine/Overlays";
import type { ShotCtx, Story } from "../engine/types";
import { Box, Character, TextPlane } from "../three/Character";
import type { Look } from "../three/Character";
import { BedroomSet, FamilyHomeSet, Paper } from "../three/Sets2";
import { ClassroomSet } from "../three/Sets5";
import { DAD, DURT, MOM, SIS } from "./cast";

type V3 = [number, number, number];
const ME_TAG = { name: "DURT", nameColor: "#ffd23f" };
const DAD_TAG = { name: "DAD", nameColor: "#8fe38f" };
const BOSS: Look = { skin: "#e8b98a", shirt: "#1a1a2e", pants: "#1a1a2e", hair: "slick", hairColor: "#9a9a9a", print: "BOSS", printColor: "#ffd700" };
const TEACHER: Look = { skin: "#f2c79b", shirt: "#c9a227", pants: "#3a2a1a", hair: "long", hairColor: "#7a4a22" };
const SUIT_DAD: Look = { ...DAD, shirt: "#2a2f3a", pants: "#2a2f3a", print: "👔", printColor: "#d6342f" };

/** Dad's size: 1 = adult, 0.75 = twelve, 0.4 = one year old. Pops over 0.25 s at `at`. */
const pop = (time: number, at: number, from: number, to: number) => from + (to - from) * Math.min(1, Math.max(0, (time - at) / 0.25));

const Office: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <>
    <color attach="background" args={["#1d2530"]} />
    <ambientLight intensity={0.65} color="#f2f6ff" />
    <hemisphereLight args={["#eef4ff", "#2a3040", 0.6]} />
    <directionalLight position={[6, 14, 12]} intensity={1.8} color="#ffffff" castShadow />
    <Box size={[26, 0.2, 22]} position={[0, -0.1, 0]} color="#59606b" tex="carpet" rep={[5, 5]} />
    <Box size={[26, 11, 0.4]} position={[0, 5.5, -8]} color="#d9dde3" tex="plaster" rep={[4, 2]} />
    <Box size={[0.4, 11, 22]} position={[-13, 5.5, 0]} color="#cfd4db" tex="plaster" />
    <Box size={[0.4, 11, 22]} position={[13, 5.5, 0]} color="#cfd4db" tex="plaster" />
    <TextPlane text="DAD'S JOB 💼" position={[0, 8.6, -7.7]} width={6} height={1.4} color="#ffffff" bg="#2a4fd6" />
    <Box size={[6, 0.3, 3]} position={[-2, 2.6, -3]} color="#6a3f22" tex="wood" />
    <Box size={[0.3, 2.5, 2.6]} position={[-4.7, 1.3, -3]} color="#5a3518" tex="wood" />
    <Box size={[0.3, 2.5, 2.6]} position={[0.7, 1.3, -3]} color="#5a3518" tex="wood" />
    <Box size={[2.4, 1.6, 0.2]} position={[-2, 3.7, -3.8]} color="#111" tex="none" />
    <mesh position={[-2, 3.7, -3.68]}>
      <planeGeometry args={[2.2, 1.4]} />
      <meshBasicMaterial color="#3f8fe8" />
    </mesh>
    <Box size={[2.6, 0.4, 1.4]} position={[5, 3, -6]} color="#2f9a4f" tex="none" />
    <TextPlane text={"SALES ↑"} position={[5, 4.2, -7.7]} width={3} height={1} color="#2f9a4f" bg="#ffffff" />
    {children}
  </>
);

/** Baby high chair. */
const HighChair: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    {[
      [-0.7, -0.7],
      [0.7, -0.7],
      [-0.7, 0.7],
      [0.7, 0.7],
    ].map(([x, z]) => (
      <Box key={`${x}${z}`} size={[0.18, 2.4, 0.18]} position={[x, 1.2, z]} color="#f4f4f4" tex="none" />
    ))}
    <Box size={[1.7, 0.2, 1.7]} position={[0, 2.45, 0]} color="#ff7ab8" tex="none" />
    <Box size={[2.2, 0.15, 1.2]} position={[0, 3.3, 1]} color="#ffffff" tex="none" />
  </group>
);

const LABEL = (text: string, color = "#ffe14f", start = 0) => (ctx: ShotCtx) => <BigLabel ctx={ctx} text={text} color={color} start={start} />;

export const yourAgeStory: Story = {
  id: "YourAge",
  title: "When I Was Your Age",
  fps: 30,
  loop: true,
  voiceover: "vo/yourage.mp3",
  timings: [{ start: 0, end: 4.307 }, { start: 4.481, end: 5.793 }, { start: 5.828, end: 8.162 }, { start: 8.197, end: 10.182 }, { start: 10.205, end: 12.945 }, { start: 13.015, end: 14.617 }, { start: 14.675, end: 17.647 }, { start: 17.705, end: 18.866 }, { start: 18.959, end: 21.711 }, { start: 21.746, end: 23.046 }, { start: 23.081, end: 24.637 }, { start: 24.66, end: 25.6 }, { start: 25.647, end: 27.771 }],
  wordTimes: [[0, 0.139], [0.186, 0.325], [0.383, 0.778], [0.894, 1.149], [1.184, 1.347], [1.382, 1.405], [1.451, 1.66], [1.707, 1.881], [1.916, 2.009], [2.055, 2.078], [2.136, 2.229], [2.264, 2.38], [2.426, 2.659], [2.717, 2.821], [2.879, 3.158], [3.204, 3.344], [3.402, 3.425], [3.495, 3.704], [3.738, 3.889], [3.947, 4.307], [4.481, 4.586], [4.644, 4.83], [4.876, 5.05], [5.097, 5.155], [5.213, 5.41], [5.457, 5.793], [5.828, 5.968], [6.002, 6.026], [6.06, 6.153], [6.188, 6.304], [6.351, 6.525], [6.548, 6.571], [6.641, 6.827], [6.85, 6.896], [6.931, 7.256], [7.291, 7.686], [7.732, 8.162], [8.197, 8.324], [8.382, 8.429], [8.475, 8.673], [8.696, 8.742], [8.777, 9.125], [9.218, 9.659], [9.706, 9.799], [9.857, 10.182], [10.205, 10.356], [10.391, 10.414], [10.472, 10.565], [10.611, 10.739], [10.797, 11.029], [11.076, 11.11], [11.192, 11.296], [11.331, 11.354], [11.401, 11.807], [11.865, 12.248], [12.295, 12.573], [12.597, 12.945], [13.015, 13.154], [13.2, 13.409], [13.456, 13.711], [13.734, 13.804], [13.85, 13.932], [13.967, 14.129], [14.176, 14.617], [14.675, 14.814], [14.849, 14.895], [14.93, 15.128], [15.151, 15.197], [15.232, 15.302], [15.36, 15.557], [15.615, 16.022], [16.045, 16.196], [16.242, 16.265], [16.323, 16.428], [16.486, 16.648], [16.707, 16.915], [16.939, 16.962], [17.032, 17.171], [17.229, 17.647], [17.705, 18.123], [18.146, 18.378], [18.425, 18.494], [18.564, 18.866], [18.959, 19.145], [19.203, 19.435], [19.47, 19.551], [19.586, 19.644], [19.679, 19.748], [19.795, 20.143], [20.189, 20.422], [20.468, 20.619], [20.666, 20.944], [20.979, 21.2], [21.234, 21.711], [21.746, 21.931], [21.966, 22.129], [22.164, 22.245], [22.291, 22.361], [22.384, 22.512], [22.558, 22.605], [22.64, 22.709], [22.756, 23.046], [23.081, 23.127], [23.22, 23.348], [23.394, 23.499], [23.545, 23.882], [23.905, 23.94], [24.021, 24.091], [24.149, 24.23], [24.265, 24.637], [24.66, 24.811], [24.857, 25.008], [25.043, 25.113], [25.159, 25.229], [25.275, 25.6], [25.647, 25.763], [25.832, 25.856], [25.914, 26.099], [26.123, 26.181], [26.204, 26.297], [26.332, 26.401], [26.436, 26.668], [26.703, 26.854], [26.889, 26.912], [26.982, 27.075], [27.133, 27.272], [27.33, 27.771]],
  post: {
    hook: "Every Time Dad Says When I Was Your Age, He Shrinks 👶",
    caption: "Every Time Dad Says When I Was Your Age, He Shrinks 👶 #roblox #robloxstory #inthistown #dad #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "dad", "shorts"],
  },
  lines: [
    {
      text: "In this town, every time a dad says when I was your age, he turns into a kid that age.",
      shot: {
        camera: { from: [0, 7, 16], to: [0.4, 6.4, 13], lookFrom: [0.3, 3.8, -1], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DAD} {...DAD_TAG} position={[2.4, 0, -1.2]} rotationY={-0.7} face={time > 2.9 ? "shock" : "frown"} time={time} rightArmUp={time < 2.9 ? 0.7 : 0} scale={pop(time, 2.9, 1, 0.75)} />
            <Character {...DURT} {...ME_TAG} position={[-2, 0, 0.8]} rotationY={0.7} face={time > 2.9 ? "grin" : "sad"} time={time + 2} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="Dad" nameColor="#8fe38f" text="When I was your age..." start={0.02} />
            <BigLabel ctx={ctx} text="POOF 👶" color="#ff9ad5" start={0.7} />
          </>
        ),
      },
    },
    {
      text: "My dad says it every morning.",
      shot: {
        camera: { from: [14, 7, 11], to: [13, 6.6, 10], lookFrom: [8.5, 4, -2], fov: 46 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DAD} {...DAD_TAG} position={[8.5, 0, -2]} rotationY={0.3} face="frown" time={time} armsForward={0.5} />
            <Box size={[0.5, 0.6, 0.5]} position={[8.1, 3.3, -0.9]} color="#ffffff" tex="none" />
          </FamilyHomeSet>
        ),
        overlay: LABEL("EVERY. MORNING. ☕"),
      },
    },
    {
      text: "When I was your age, I walked to school. Poof. Twelve.",
      shot: {
        camera: { from: [-4, 6, 13], to: [-3.4, 5.6, 11.4], lookFrom: [0.5, 3.6, -1.5], fov: 46 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DAD} {...DAD_TAG} position={[0.8, 0, -1.5]} rotationY={-0.3} face={time > 1.45 ? "shock" : "smile"} time={time} rightArmUp={time < 1.45 ? 0.8 : 0} scale={pop(time, 1.45, 1, 0.75)} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="Dad" nameColor="#8fe38f" text="I walked to school 😤" start={0.02} />
            <BigLabel ctx={ctx} text="AGE: 12 👦" color="#ff9ad5" start={0.65} />
          </>
        ),
      },
    },
    {
      text: "So he walked to school. Detention by lunch.",
      shot: {
        camera: { from: [5, 6.4, 14], to: [4.4, 6, 12.6], lookFrom: [0, 3.8, -3], fov: 52 },
        world: ({ time }) => (
          <ClassroomSet time={time} board="DETENTION 📝">
            <Character {...TEACHER} position={[-6, 0, -4]} face="frown" time={time} rightArmUp={0.6} />
            <Character {...DAD} {...DAD_TAG} position={[3, 0, 3.5]} rotationY={0.3} face="sad" time={time} scale={0.75} />
          </ClassroomSet>
        ),
        overlay: LABEL("DETENTION 😭", "#ff5a5a", 0.5),
      },
    },
    {
      text: "When I was your age, I had a job. Poof. Twelve again.",
      shot: {
        camera: { from: [6, 6, 12], to: [5.2, 5.6, 10.6], lookFrom: [0.5, 3.8, -1], fov: 46 },
        world: ({ time }) => (
          <Office>
            <Character {...SUIT_DAD} {...DAD_TAG} position={[1, 0, -0.5]} rotationY={-0.4} face={time > 1.66 ? "shock" : "smile"} time={time} armsOut={time < 1.66 ? 0.5 : 0} scale={pop(time, 1.66, 1, 0.75)} />
          </Office>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="Dad" nameColor="#8fe38f" text="I had a JOB at your age 💼" start={0.02} />
            <BigLabel ctx={ctx} text="AGE: 12 AGAIN 👦" color="#ff9ad5" start={0.65} />
          </>
        ),
      },
    },
    {
      text: "His boss fired him for being twelve.",
      shot: {
        camera: { from: [-6, 6.4, 11], to: [-5.2, 6, 10], lookFrom: [0.5, 3.6, -1], fov: 48 },
        world: ({ time }) => (
          <Office>
            <Character {...BOSS} position={[-1.8, 0, -1]} rotationY={0.7} face="frown" time={time} rightArmUp={0.9} />
            <Character {...SUIT_DAD} {...DAD_TAG} position={[1.8, 0, 0.4]} rotationY={-1} face="sad" time={time} scale={0.75} />
          </Office>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="Boss" nameColor="#ffd700" text="You're FIRED. You're 12." start={0.05} />
            <CurrencyCounter ctx={ctx} from={5000} to={0} label="DAD'S PAYCHECK" color="#ff5a5a" top={420} countStart={0.4} countEnd={0.85} />
          </>
        ),
      },
    },
    {
      text: "Then he yelled at my baby sister. When I was your age, I could walk.",
      shot: {
        camera: { from: [5, 6, 14], to: [4.4, 5.6, 12.6], lookFrom: [1.6, 3, 1], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...SIS} position={[-0.8, 0, 2]} rotationY={0.6} face="blank" time={time} scale={0.4} />
            <Character {...DAD} {...DAD_TAG} position={[3, 0, 1.4]} rotationY={-0.9} face="frown" time={time} rightArmUp={0.9} scale={0.75} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Dad" nameColor="#8fe38f" text="At your age I could WALK 😤" start={0.4} />,
      },
    },
    {
      text: "Poof. Dad is one.",
      shot: {
        camera: { from: [0, 3.6, 8.5], to: [0, 3.4, 7.8], lookFrom: [0.6, 1.4, -0.5], fov: 46 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...SIS} position={[-1, 0, 0.5]} rotationY={0.6} face="smile" time={time} scale={0.4} />
            <Character {...DAD} {...DAD_TAG} position={[1.4, 0, -0.2]} rotationY={-0.5} face="shock" time={time} scale={pop(time, 0, 0.75, 0.4)} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => (
          <>
            <Flash ctx={ctx} at={0} />
            <BigLabel ctx={ctx} text="DAD: AGE 1 👶" color="#ff9ad5" start={0.15} />
          </>
        ),
      },
    },
    {
      text: "Mom claims him on her taxes now. Two thousand dollar refund.",
      shot: {
        camera: { from: [-2, 6.4, 12], to: [-1.4, 6, 10.6], lookFrom: [1.5, 3.4, -1.5], fov: 48 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <HighChair position={[0, 0, -0.8]} />
            <Character {...DAD} {...DAD_TAG} position={[0, 2.5, -0.8]} face="sad" time={time} scale={0.4} />
            <Character {...MOM} position={[3.2, 0, -1.6]} rotationY={-0.6} face="grin" time={time} armsForward={0.9} />
            <Paper position={[2.1, 3.8, -0.9]} rotation={[0, -0.5, 0]} text={"TAX REFUND\n$2,000 ✅"} size={[1.8, 1.1]} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={2000} label="MOM'S REFUND 😏" color="#7dff8a" countStart={0.5} countEnd={0.9} />,
      },
    },
    {
      text: "Which makes me the man of the house.",
      shot: {
        camera: { from: [-3, 4.8, 14], to: [-3, 4.6, 12.4], lookFrom: [-3, 4.2, 2], fov: 44 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DURT} {...ME_TAG} position={[-3, 0, 2]} face="grin" time={time} armsOut={0.6} />
          </FamilyHomeSet>
        ),
        overlay: LABEL("MAN OF THE HOUSE 👔", "#ffd700", 0.1),
      },
    },
    {
      text: "I pay his bills. I do his homework.",
      shot: {
        camera: { from: [6, 6.4, 11], to: [5.2, 6, 10], lookFrom: [0, 3.6, -2], fov: 48 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={1}>
            <Box size={[4, 0.3, 2.4]} position={[0, 2.6, -2.5]} color="#6a3f22" tex="wood" />
            <Paper position={[-0.8, 2.8, -2.4]} text={"ELECTRIC\n$214"} size={[1.2, 0.9]} />
            <Paper position={[0.8, 2.8, -2.4]} text={"DAD'S MATH\nHOMEWORK"} size={[1.2, 0.9]} />
            <Character {...DURT} {...ME_TAG} position={[0, 0, -0.6]} rotationY={Math.PI} face="frown" time={time} armsForward={0.7} />
          </BedroomSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={-1840} label="DAD'S BILLS" color="#ff5a5a" countStart={0.1} countEnd={0.5} />,
      },
    },
    {
      text: "Which makes me the dad.",
      shot: {
        camera: { from: [-4, 5, 13.5], to: [-3.6, 4.8, 12.5], lookFrom: [-0.6, 3.2, 2.4], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DURT} {...ME_TAG} position={[-1.6, 0, 2.2]} rotationY={-0.3} face="neutral" time={time} />
            <Character {...DAD} {...DAD_TAG} position={[0.8, 0, 3]} rotationY={0.2} face="shock" time={time} scale={0.4} />
          </FamilyHomeSet>
        ),
        overlay: LABEL("THE DAD 👨", "#ffe14f", 0.3),
      },
    },
    {
      text: "So I looked at him and said, When I was your age...",
      shot: {
        camera: { from: [0.4, 6.4, 13], to: [0, 7, 16], lookFrom: [0.3, 3.8, -1], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DAD} {...DAD_TAG} position={[2.4, 0, -1.2]} rotationY={-0.7} face="shock" time={time} scale={0.4} />
            <Character {...DURT} {...ME_TAG} position={[-2, 0, 0.8]} rotationY={0.7} face="evil" time={time + 2} rightArmUp={0.7} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Durt" nameColor="#ffd23f" text="When I was your age... 😏" start={0.45} />,
      },
    },
  ],
};
