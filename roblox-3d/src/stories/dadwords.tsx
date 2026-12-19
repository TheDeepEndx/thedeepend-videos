import type React from "react";
import { BigLabel, ChatBubble, CurrencyCounter, Flash } from "../engine/Overlays";
import { between, travel } from "../engine/motion";
import type { Story } from "../engine/types";
import { Box, Character, Dog, TextPlane } from "../three/Character";
import type { Look } from "../three/Character";
import { DawnTownSet, FamilyHomeSet, Paper } from "../three/Sets2";
import { DAD, DURT, MOM } from "./cast";

type V3 = [number, number, number];
const ME_TAG = { name: "DURT", nameColor: "#ffd23f" };
const HUNGRY_TAG = { name: "HUNGRY", nameColor: "#ff9a3c" };
const DAD_TAG = { name: "DAD 🤓", nameColor: "#9be37a" };
/** Dad after "Do I look like I'm made of money?": green, dollar print. */
const MONEY_DAD: Look = {
  ...DAD,
  skin: "#9fdc8a",
  shirt: "#3f9a4c",
  pants: "#2f7a3a",
  hairColor: "#2f6a2a",
  print: "$1",
  printColor: "#e9ffe0",
  name: "DAD 💵",
  nameColor: "#7dff8a",
};

const CashStack: React.FC<{ position: V3; n?: number }> = ({ position, n = 3 }) => (
  <group position={position}>
    {Array.from({ length: n }, (_, i) => (
      <Box key={i} size={[0.9, 0.2, 0.5]} position={[0, 0.1 + i * 0.21, 0]} color={i % 2 ? "#3f9a4c" : "#4fb35c"} tex="none" />
    ))}
  </group>
);

/** Cats are small grey/orange dogs, close enough at this size. */
const PETS: { fur: string; s: number }[] = [
  { fur: "#b07a45", s: 1 },
  { fur: "#8c8c8c", s: 0.7 },
  { fur: "#f0f0f0", s: 0.95 },
  { fur: "#e38b2f", s: 0.7 },
  { fur: "#3a2a1a", s: 1.05 },
  { fur: "#d9b27a", s: 0.7 },
];

/** Pets dropping from the sky and landing on the lawn. */
const FallingPets: React.FC<{ time: number; n?: number }> = ({ time, n = 16 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const p = PETS[i % PETS.length];
      const x = -7 + ((i * 7.3) % 14);
      const z = 1 + ((i * 3.1) % 6);
      const t0 = (i % 8) * 0.22 + Math.floor(i / 8) * 0.1;
      const y = Math.max(0, 13 - Math.max(0, time - t0) * 7);
      return <Dog key={i} position={[x, y, z]} rotationY={i * 1.3} time={time + i} scale={p.s} fur={p.fur} />;
    })}
  </>
);

/** Pets sitting around the living room. */
const RoomPets: React.FC<{ time: number; n?: number }> = ({ time, n = 18 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const p = PETS[i % PETS.length];
      const x = -8 + ((i * 5.7) % 16);
      const z = -5 + ((i * 2.9) % 9);
      return <Dog key={i} position={[x, 0, z]} rotationY={i * 2.1} time={time + i * 0.3} scale={p.s} fur={p.fur} />;
    })}
  </>
);

const Bank: React.FC = () => (
  <group position={[0, 0, -6]}>
    <Box size={[14, 11, 1]} position={[0, 5.5, 0]} color="#d9d2c0" tex="concrete" />
    {[-4, 0, 4].map((x) => (
      <Box key={x} size={[1, 9, 1]} position={[x, 4.5, 1]} color="#f2efe8" tex="marble" />
    ))}
    <Box size={[3, 5, 0.3]} position={[-2, 2.5, 0.6]} color="#2a2a2a" tex="none" />
    <TextPlane text="TOWN BANK 🏦" position={[0, 9.6, 0.6]} width={7} height={1.2} color="#ffd23f" bg="#1c2a4a" />
  </group>
);

/** Inside the vault: steel walls, cash shelves, a big round door. */
const Vault: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <>
    <color attach="background" args={["#14161c"]} />
    <ambientLight intensity={0.55} color="#dfe8ff" />
    <directionalLight position={[4, 12, 10]} intensity={1.4} castShadow />
    <pointLight position={[0, 9, 2]} intensity={60} color="#ffe9b0" distance={30} />
    <Box size={[30, 0.4, 24]} position={[0, -0.2, 0]} color="#5a5f68" tex="concrete" />
    <Box size={[30, 14, 0.6]} position={[0, 7, -8]} color="#7c828c" tex="none" />
    <Box size={[0.6, 14, 24]} position={[-12, 7, 0]} color="#6f757f" tex="none" />
    <Box size={[0.6, 14, 24]} position={[12, 7, 0]} color="#6f757f" tex="none" />
    {[-8, -3, 3, 8].map((x) =>
      [1.2, 3.4, 5.6].map((y) => (
        <group key={`${x}-${y}`}>
          <Box size={[4, 0.2, 1.6]} position={[x, y, -7]} color="#3b3f46" tex="none" />
          <CashStack position={[x - 1.1, y + 0.1, -7]} n={3} />
          <CashStack position={[x + 0.1, y + 0.1, -7]} n={2 + ((x + y) > 3 ? 1 : 0)} />
          <CashStack position={[x + 1.2, y + 0.1, -7]} n={3} />
        </group>
      )),
    )}
    <TextPlane text="VAULT · 2% INTEREST 📈" position={[0, 11.6, -7.6]} width={9} height={1.1} color="#ffd23f" bg="#1c1f26" />
    {children}
  </>
);

/** Outside the vault: the round steel door. */
const VaultDoor: React.FC<{ time: number; open?: number; children?: React.ReactNode }> = ({ time, open = 0, children }) => (
  <>
    <color attach="background" args={["#14161c"]} />
    <ambientLight intensity={0.5} color="#dfe8ff" />
    <directionalLight position={[4, 12, 12]} intensity={1.5} castShadow />
    <pointLight position={[0, 8, 6]} intensity={50} color="#ffe9b0" distance={30} />
    <Box size={[30, 0.4, 24]} position={[0, -0.2, 0]} color="#5a5f68" tex="concrete" />
    <Box size={[30, 14, 0.6]} position={[0, 7, -4]} color="#8a8f98" tex="none" />
    <group position={[-4.2, 5.2, -3.4]} rotation={[0, -open * 1.3, 0]}>
      <group position={[4.2, 0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[4.2, 4.2, 0.9, 48]} />
          <meshStandardMaterial color="#b9bec7" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.5]}>
          <cylinderGeometry args={[3.2, 3.2, 0.2, 48]} />
          <meshStandardMaterial color="#9aa0aa" metalness={0.8} roughness={0.35} />
        </mesh>
        <group position={[0, 0, 0.75]} rotation={[0, 0, time * 1.2]}>
          {[0, 1, 2].map((k) => (
            <Box key={k} size={[3.6, 0.22, 0.22]} rotation={[0, 0, (k * Math.PI) / 3]} color="#5c616b" tex="none" />
          ))}
        </group>
      </group>
    </group>
    {children}
  </>
);

const WIDE_HOME = { from: [0, 7, 16] as V3, to: [0.6, 6, 12] as V3, lookFrom: [0.5, 3.6, -1] as V3, fov: 48 };

export const dadWordsStory: Story = {
  id: "DadWords",
  title: "Dad's Words Come True",
  fps: 30,
  loop: true,
  voiceover: "vo/dadwords.mp3",
  timings: [{ start: 0, end: 2.473 }, { start: 2.589, end: 4.226 }, { start: 4.272, end: 7.105 }, { start: 7.175, end: 9.601 }, { start: 9.671, end: 12.075 }, { start: 12.11, end: 14.954 }, { start: 14.989, end: 16.487 }, { start: 16.521, end: 18.414 }, { start: 18.483, end: 19.11 }, { start: 19.192, end: 20.701 }, { start: 20.771, end: 22.129 }, { start: 22.245, end: 25.147 }, { start: 25.24, end: 28.143 }],
  wordTimes: [[0, 0.128], [0.174, 0.302], [0.348, 0.697], [0.755, 1.126], [1.173, 1.196], [1.254, 1.463], [1.521, 1.718], [1.776, 1.974], [2.02, 2.473], [2.589, 2.694], [2.752, 2.914], [2.961, 3.111], [3.158, 3.39], [3.437, 3.495], [3.553, 3.727], [3.773, 4.226], [4.272, 4.319], [4.435, 4.725], [4.772, 4.923], [4.969, 5.375], [5.399, 5.492], [5.55, 5.782], [5.817, 5.979], [6.049, 6.444], [6.49, 6.641], [6.699, 7.105], [7.175, 7.279], [7.338, 7.477], [7.512, 7.581], [7.639, 7.906], [7.964, 8.231], [8.266, 8.429], [8.475, 8.545], [8.603, 8.673], [8.742, 8.94], [8.975, 9.601], [9.671, 9.764], [9.81, 10.008], [10.031, 10.344], [10.368, 10.437], [10.472, 10.681], [10.704, 10.867], [10.913, 11.157], [11.204, 11.471], [11.494, 11.575], [11.634, 12.075], [12.11, 12.226], [12.26, 12.377], [12.423, 12.678], [12.736, 12.887], [12.934, 13.201], [13.247, 13.561], [13.677, 13.886], [13.944, 14.037], [14.083, 14.188], [14.223, 14.501], [14.536, 14.954], [14.989, 15.151], [15.198, 15.221], [15.302, 15.488], [15.511, 15.604], [15.651, 15.755], [15.802, 16.011], [16.034, 16.487], [16.521, 16.614], [16.684, 17.055], [17.113, 17.218], [17.288, 17.311], [17.369, 17.508], [17.543, 17.671], [17.706, 17.775], [17.81, 17.961], [17.984, 18.031], [18.065, 18.414], [18.483, 18.576], [18.634, 18.762], [18.809, 19.11], [19.192, 19.377], [19.401, 19.598], [19.621, 20.016], [20.039, 20.225], [20.306, 20.701], [20.771, 20.991], [21.049, 21.189], [21.223, 21.305], [21.351, 21.572], [21.595, 21.641], [21.688, 21.757], [21.792, 22.129], [22.245, 22.349], [22.396, 22.593], [22.651, 22.791], [22.86, 23.162], [23.22, 23.801], [23.87, 24.103], [24.149, 24.37], [24.416, 24.544], [24.59, 24.729], [24.788, 25.147], [25.24, 25.484], [25.531, 25.682], [25.74, 26.053], [26.076, 26.146], [26.181, 26.459], [26.494, 26.552], [26.599, 26.959], [27.168, 27.342], [27.377, 27.446], [27.481, 27.644], [27.678, 28.143]],
  post: {
    hook: "Everything Dad Says Comes True. He Only Tells Dad Jokes 😳",
    caption: "Everything Dad Says Comes True. He Only Tells Dad Jokes 😳 #roblox #robloxstory #inthistown #dadjokes #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "dadjokes", "shorts"],
  },
  lines: [
    {
      text: "In this town, everything a dad says comes true.",
      shot: {
        camera: WIDE_HOME,
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DAD} {...DAD_TAG} position={[1.5, 0, -2]} rotationY={-0.1} face="grin" time={time} rightArmUp={0.8} />
            <Character {...MOM} position={[5, 0, -1]} rotationY={-0.6} face="frown" time={time + 1} />
            <Character {...DURT} {...ME_TAG} position={[-2.5, 0, 0.5]} rotationY={0.6} face="shock" time={time + 2} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="DAD SAYS IT = IT HAPPENS 😳" color="#ffe14f" start={0.3} />,
      },
    },
    {
      text: "My dad only talks in dad jokes.",
      shot: {
        camera: { from: [1.8, 5.2, 8.6], to: [1.6, 5, 7.6], lookFrom: [1.5, 4.3, -2], fov: 40 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DAD} {...DAD_TAG} position={[1.5, 0, -2]} rotationY={0} face="grin" time={time} laugh={1} armsOut={0.3} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="100% DAD JOKES 🤓" color="#9be37a" start={0.15} />,
      },
    },
    {
      text: "I said, I'm hungry. He said, Hi Hungry, I'm Dad.",
      shot: {
        camera: { from: [9, 6.2, 10], to: [8, 5.8, 8.6], lookFrom: [9.5, 3.8, -3], fov: 44 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DURT} {...ME_TAG} position={[7.5, 0, -2.5]} rotationY={0.9} face="frown" time={time} />
            <Character {...DAD} {...DAD_TAG} position={[11, 0, -3]} rotationY={-1} face="grin" time={time + 1} rightArmUp={time > 1.2 ? 0.7 : 0} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => (
          <>
            {ctx.t < 0.42 ? <ChatBubble ctx={ctx} name="Durt" nameColor="#ffd23f" text="I'm hungry 😩" start={0.02} /> : null}
            {ctx.t >= 0.42 ? <ChatBubble ctx={ctx} name="Dad" nameColor="#9be37a" text="Hi Hungry, I'm Dad 😎" start={0.42} /> : null}
          </>
        ),
      },
    },
    {
      text: "My name is Hungry now. It's on my birth certificate.",
      shot: {
        camera: { from: [-4.8, 5.6, 11.5], to: [-4.3, 5.4, 10.5], lookFrom: [-3.2, 3.9, 0], fov: 44 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DURT} {...HUNGRY_TAG} position={[-3.2, 0, 0]} rotationY={0.25} face="sad" time={time} armsForward={0.7} />
            <Paper position={[-2.75, 3.3, 1.3]} rotation={[-0.15, 0.25, 0]} text={"BIRTH CERTIFICATE\nNAME: HUNGRY"} size={[2.6, 1.7]} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "He looked outside and said, It's raining cats and dogs.",
      shot: {
        camera: { from: [0, 7.5, 20], to: [0, 7.8, 18], lookFrom: [0, 5.5, 0], fov: 52 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={0.75} cars={false}>
            <Character {...DAD} {...DAD_TAG} position={[0, 0, 4]} rotationY={0.2} face="grin" time={time} rightArmUp={0.9} />
            {time > 0.6 ? <FallingPets time={time - 0.6} n={20} /> : null}
          </DawnTownSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Dad" nameColor="#9be37a" text="It's raining cats and dogs 🌧️" start={0.05} />,
      },
    },
    {
      text: "We have forty one pets now. Mom has not spoken since.",
      shot: {
        camera: { from: [-6, 8.5, 13], to: [-4.5, 7.5, 11], lookFrom: [1, 2.2, -1], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <RoomPets time={time} />
            <Character {...MOM} position={[-0.5, 0, 2.6]} rotationY={-0.3} face="neutral" time={0} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="PETS: 41 🐶🐱" color="#ffffff" start={0.05} />,
      },
    },
    {
      text: "Then I asked him for five dollars.",
      shot: {
        camera: { from: [-1, 5.4, 10.5], to: [-0.5, 5.2, 9.4], lookFrom: [0.4, 4, -1], fov: 42 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DURT} {...ME_TAG} position={[-0.9, 0, 0.4]} rotationY={0.9} face="smile" time={time} armsForward={0.6} />
            <Character {...DAD} {...DAD_TAG} position={[2.2, 0, -1.2]} rotationY={-1.1} face="neutral" time={time + 1} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Durt" nameColor="#ffd23f" text="Can I have $5? 🥺" start={0.05} />,
      },
    },
    {
      text: "He said, Do I look like I'm made of money?",
      shot: {
        camera: { from: [5.6, 5.2, 7.4], to: [5, 5, 6.6], lookFrom: [2.2, 4.3, -1.2], fov: 40 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DAD} {...DAD_TAG} position={[2.2, 0, -1.2]} rotationY={0.5} face="grin" time={time} armsOut={0.8} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Dad" nameColor="#9be37a" text="Do I look like I'm made of money?! 💸" start={0.05} />,
      },
    },
    {
      text: "He did now.",
      shot: {
        camera: { from: [2.2, 5.4, 9.5], to: [2.2, 5.3, 8.6], lookFrom: [2.2, 4.2, -1.2], fov: 40 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MONEY_DAD} position={[2.2, 0, -1.2]} rotationY={0} face="shock" time={time} armsOut={0.4} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <Flash ctx={ctx} at={0} />,
      },
    },
    {
      text: "Four hundred dollars. All ones.",
      shot: {
        camera: { from: [-3, 7, 9], to: [-2.2, 6.4, 8], lookFrom: [1.5, 2.2, -1], fov: 46 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MONEY_DAD} position={[2.2, 0, -1.2]} rotationY={-0.4} face="sad" time={time} />
            {Array.from({ length: 6 }, (_, i) => (
              <CashStack key={i} position={[-1 + (i % 3) * 1.1, 0, 0.6 + Math.floor(i / 3) * 0.8]} n={2 + (i % 3)} />
            ))}
            <Character {...MOM} position={[-2.6, 0, -0.8]} rotationY={0.7} face="grin" time={time + 1} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={400} label="DAD (ALL $1 BILLS)" color="#7dff8a" countStart={0.05} countEnd={0.5} />,
      },
    },
    {
      text: "Mom took him straight to the bank.",
      shot: {
        camera: { from: [9, 5.6, 13], to: [8, 5.6, 12], lookFrom: [0, 4, -2], fov: 50 },
        world: ({ time, dur }) => {
          const mom = travel(time, { from: [7, 0, 4], to: [-1.4, 0, -1.6], start: 0, end: dur });
          const dad = travel(time, { from: [8.8, 0, 4.4], to: [0.6, 0, -1.2], start: 0, end: dur });
          return (
            <DawnTownSet time={time} sun={1} cars={false}>
              <Bank />
              <Character {...MOM} {...mom} face="grin" time={time} />
              <Character {...MONEY_DAD} {...dad} face="sad" time={time} />
            </DawnTownSet>
          );
        },
      },
    },
    {
      text: "He earns two percent interest. Best job he's ever had.",
      shot: {
        camera: { from: [0, 6.2, 12], to: [0, 5.8, 10.5], lookFrom: [0, 4, -4], fov: 48 },
        world: ({ time }) => (
          <Vault>
            <Character {...MONEY_DAD} position={[0, 0, -2]} rotationY={0} face="grin" time={time} rightArmUp={0.5 + 0.2 * Math.sin(time * 4)} />
            <CashStack position={[-2, 0, -1.5]} n={5} />
            <CashStack position={[2, 0, -1.5]} n={4} />
          </Vault>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={400} to={408} label="+2% INTEREST 📈" color="#7dff8a" countStart={0.1} countEnd={0.8} />,
      },
    },
    {
      text: "Then, from inside the vault, he said, I'll be right back.",
      shot: {
        camera: { from: [1.5, 6.2, 18], to: [1, 6, 16], lookFrom: [0, 4.6, -2], fov: 50 },
        world: ({ time, dur }) => (
          <VaultDoor time={time} open={between(time, dur * 0.82, dur)}>
            <Character {...DURT} {...ME_TAG} position={[2.8, 0, 3.2]} rotationY={-0.35} face="shock" time={time} />
            <Character {...MOM} position={[-2.8, 0, 3.4]} rotationY={0.35} face="shock" time={time + 1} />
          </VaultDoor>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Dad (vault)" nameColor="#7dff8a" text="I'll be right back 👋" start={0.35} />,
      },
    },
  ],
};
