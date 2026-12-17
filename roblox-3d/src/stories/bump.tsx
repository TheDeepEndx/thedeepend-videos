import { BigLabel, ChatBubble, CurrencyCounter } from "../engine/Overlays";
import { between, travel } from "../engine/motion";
import type { Story } from "../engine/types";
import { Box, Character, TextPlane } from "../three/Character";
import type { Look } from "../three/Character";
import { LobbySet, MansionSet } from "../three/Sets";
import { DawnTownSet, FamilyHomeSet, Paper } from "../three/Sets2";
import { BurgerInteriorSet } from "../three/Sets3";
import { Broom, RevolvingDoor, SchoolHallSet } from "../three/Sets5";
import { Car } from "../three/World";
import { BRO, DURT, MAX, MOM, SIS } from "./cast";

type V3 = [number, number, number];
const ME_TAG = { name: "DURT", nameColor: "#ffd23f" };
const BRICK: Look = {
  skin: "#e8b98a",
  shirt: "#f4f4f4",
  pants: "#c9a227",
  hair: "spiky",
  hairColor: "#e8c35a",
  shades: true,
  print: "$$$",
  printColor: "#2f9a4f",
  shoes: "#c9a227",
  name: "BRICK 💰",
  nameColor: "#7dff8a",
};
const BRICK_DAD: Look = { skin: "#e8b98a", shirt: "#121212", pants: "#121212", hair: "slick", hairColor: "#9a9a9a", crown: true, name: "BRICK'S DAD", nameColor: "#c9c9c9" };

/** A flying $100 bill. */
const Bill: React.FC<{ position: V3; spin?: number }> = ({ position, spin = 0 }) => (
  <group position={position} rotation={[spin * 0.6, spin, spin * 0.3]}>
    <Box size={[0.9, 0.45, 0.03]} color="#4fb35c" tex="none" />
    <TextPlane text="$100" position={[0, 0, 0.02]} width={0.8} height={0.36} color="#0f4a1a" bg="#8fdc8f" />
  </group>
);

/** A bump: the mover walks into the stander, stopping at contact, then a small knock-back. */
const bumpGait = (time: number, from: V3, to: V3, start: number, end: number) => travel(time, { from, to, start, end, run: true });

const Street: React.FC<{ time: number; children?: React.ReactNode }> = ({ time, children }) => (
  <DawnTownSet time={time} sun={1} cars={false}>
    {children}
  </DawnTownSet>
);

const Hall: React.FC<{ time: number; children?: React.ReactNode }> = ({ time, children }) => <SchoolHallSet time={time}>{children}</SchoolHallSet>;

const Mansion: React.FC<{ time: number; children?: React.ReactNode }> = ({ time, children }) => (
  <>
    <LobbySet time={time} />
    <pointLight position={[3, 8, -9]} intensity={260} distance={26} color="#ffe6c0" />
    <ambientLight intensity={0.35} />
    <TextPlane text="DURT'S MANSION 🏠" position={[-6, 9, -30.4]} width={9} height={1.6} color="#ffd23f" bg="#1a120c" />
    {children}
  </>
);

export const bumpStory: Story = {
  id: "Bump",
  title: "Bump Tax",
  fps: 30,
  loop: true,
  voiceover: "vo/bump.mp3",
  timings: [{ start: 0, end: 3.762 }, { start: 3.831, end: 6.223 }, { start: 6.246, end: 9.044 }, { start: 9.091, end: 12.434 }, { start: 12.481, end: 14.06 }, { start: 14.095, end: 16.846 }, { start: 16.881, end: 18.332 }, { start: 18.448, end: 20.422 }, { start: 20.48, end: 22.57 }, { start: 22.605, end: 24.822 }, { start: 24.997, end: 27.597 }, { start: 27.748, end: 29.745 }, { start: 29.791, end: 31.603 }, { start: 31.649, end: 32.775 }, { start: 32.891, end: 33.634 }, { start: 33.727, end: 34.552 }],
  wordTimes: [[0, 0.128], [0.163, 0.302], [0.36, 0.673], [0.697, 0.789], [0.824, 0.906], [0.998, 1.184], [1.242, 1.382], [1.428, 1.718], [1.765, 1.881], [1.962, 2.09], [2.136, 2.252], [2.299, 2.322], [2.415, 2.694], [2.728, 3.007], [3.03, 3.077], [3.135, 3.262], [3.332, 3.762], [3.831, 3.947], [4.005, 4.307], [4.354, 4.505], [4.54, 4.76], [4.876, 5.155], [5.201, 5.631], [5.666, 6.223], [6.246, 6.571], [6.641, 6.989], [7.012, 7.233], [7.279, 7.361], [7.43, 7.721], [7.744, 7.86], [7.906, 7.953], [7.999, 8.197], [8.231, 8.371], [8.417, 8.487], [8.533, 8.591], [8.638, 9.044], [9.091, 9.23], [9.265, 9.311], [9.346, 9.555], [9.59, 9.625], [9.671, 9.892], [9.915, 10.159], [10.194, 10.252], [10.298, 10.356], [10.414, 10.623], [10.658, 10.728], [10.763, 11.053], [11.169, 11.668], [11.738, 12.016], [12.04, 12.434], [12.481, 12.574], [12.632, 12.759], [12.829, 13.05], [13.096, 13.154], [13.189, 13.235], [13.27, 13.375], [13.41, 13.479], [13.514, 13.816], [13.851, 14.06], [14.095, 14.199], [14.257, 14.28], [14.315, 14.547], [14.571, 14.977], [15, 15.047], [15.128, 15.267], [15.302, 15.546], [15.604, 15.836], [15.894, 16.196], [16.242, 16.405], [16.463, 16.846], [16.881, 17.334], [17.392, 17.729], [17.763, 17.938], [17.972, 18.332], [18.448, 18.681], [18.727, 19.017], [19.087, 19.412], [19.458, 19.795], [19.888, 20.051], [20.109, 20.422], [20.48, 20.852], [20.886, 21.142], [21.2, 21.456], [21.502, 21.862], [21.908, 22.094], [22.141, 22.57], [22.605, 22.721], [22.779, 23.185], [23.243, 23.441], [23.487, 23.615], [23.65, 23.719], [23.789, 24.01], [24.045, 24.312], [24.346, 24.822], [24.997, 25.147], [25.194, 25.391], [25.438, 25.6], [25.624, 25.693], [25.728, 26.076], [26.111, 26.262], [26.308, 26.378], [26.401, 26.75], [26.796, 26.97], [27.028, 27.237], [27.272, 27.597], [27.748, 27.911], [27.945, 28.015], [28.05, 28.503], [28.572, 28.63], [28.723, 28.909], [28.932, 28.979], [29.002, 29.106], [29.13, 29.211], [29.246, 29.745], [29.791, 29.954], [30.024, 30.209], [30.256, 30.511], [30.558, 30.639], [30.697, 30.999], [31.045, 31.219], [31.266, 31.603], [31.649, 31.765], [31.823, 32.021], [32.067, 32.264], [32.311, 32.462], [32.52, 32.775], [32.891, 33.054], [33.112, 33.634], [33.727, 34.041], [34.064, 34.552]],
  post: {
    hook: "He Bumped Into Me On Purpose. Now He OWES Me $40,000.",
    caption: "He Bumped Into Me On Purpose. Now He OWES Me $40,000. 💀 #roblox #robloxstory #inthistown #bully #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "bully", "shorts"],
  },
  lines: [
    {
      text: "In this town, if you bump into someone, you pay them a hundred dollars to say sorry.",
      shot: {
        camera: { from: [0, 6.4, 16], to: [0, 5.8, 13.5], lookFrom: [0, 2.8, 2], fov: 50 },
        world: ({ time, dur }) => {
          const g = bumpGait(time, [-6, 0, 3], [-1.1, 0, 3], 0, dur * 0.3);
          const paid = time > dur * 0.5;
          return (
            <Street time={time}>
              <Character {...MAX} {...g} face={time > dur * 0.3 ? "shock" : "smile"} time={time} armsForward={paid ? 0.9 : 0} />
              <Character {...SIS} position={[0.6, 0, 3]} rotationY={-Math.PI / 2} face={time > dur * 0.3 ? (paid ? "grin" : "shock") : "neutral"} time={time} />
              {paid ? <Bill position={[-0.2, 3.3, 3.6]} spin={time * 2} /> : null}
            </Street>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="BUMP = $100 SORRY 💀" color="#ff5a5a" start={0.25} />,
      },
    },
    {
      text: "So everybody here walks very slowly. Sideways.",
      shot: {
        camera: { from: [-1, 5.4, 18], to: [0, 5.2, 16.5], lookFrom: [0, 3, 2.5], fov: 48 },
        world: ({ time }) => (
          <Street time={time}>
            {[BRO, MOM, MAX, SIS].map((k, i) => (
              <Character
                key={i}
                {...k}
                position={[-6 + i * 3.6 + time * 0.35, 0, 1.5 + (i % 2) * 2.4]}
                rotationY={0.15}
                walk={time * 3}
                walkAmount={0.5}
                armsOut={0.6}
                face={i % 2 ? "frown" : "neutral"}
                time={time + i}
              />
            ))}
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="WALK SLOW 🐢" color="#7fd4ff" start={0.5} />,
      },
    },
    {
      text: "Except Brick. Brick is rich, and he bumps into me on purpose.",
      shot: {
        camera: { from: [6.1, 4.8, -0.4], to: [5.9, 4.7, -0.7], lookFrom: [-5, 4.4, -0.9], fov: 50 },
        world: ({ time, dur }) => {
          const g = bumpGait(time, [-5, 0, -14], [-5, 0, -1.3], dur * 0.15, dur * 0.7);
          const hit = time > dur * 0.7;
          return (
            <Hall time={time}>
              <Character {...BRICK} {...g} face="evil" time={time} armsOut={0.3} />
              <Character {...DURT} {...ME_TAG} position={[-5, 0, hit ? 0.5 : 0]} rotationY={Math.PI} face={hit ? "shock" : "neutral"} time={time} headTilt={hit ? 0.25 : 0} />
            </Hall>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="ON PURPOSE 😤" color="#ffd23f" start={0.72} />,
      },
    },
    {
      text: "Then he throws a hundred dollars at my face and says, Sorry, broke boy.",
      shot: {
        camera: { from: [6.1, 4.6, -0.6], to: [5.9, 4.5, -0.8], lookFrom: [-5, 4.5, -1], fov: 48 },
        world: ({ time, dur }) => {
          const f = between(time, dur * 0.12, dur * 0.42);
          return (
            <Hall time={time}>
              <Character {...BRICK} position={[-5, 0, -2.4]} face="evil" time={time} rightArmUp={f < 1 ? 0.9 * (1 - f) + 0.3 : 0.3} laugh={time > dur * 0.6 ? 1 : 0} />
              <Character {...DURT} {...ME_TAG} position={[-5, 0, 0.4]} rotationY={Math.PI} face={f >= 1 ? "frown" : "neutral"} time={time} />
              <Bill position={[-4.6, 4.5 - f * 0.2, -2 + f * 2.2]} spin={time * 6} />
            </Hall>
          );
        },
        overlay: (ctx) => (
          <>
            <CurrencyCounter ctx={ctx} from={0} to={100} label="SORRY MONEY" color="#7dff8a" countStart={0.3} countEnd={0.45} />
            <ChatBubble ctx={ctx} name="BRICK 💰" nameColor="#7dff8a" text="Sorry, broke boy 😏" start={0.6} />
          </>
        ),
      },
    },
    {
      text: "My mom uses it to pay the electric bill.",
      shot: {
        camera: { from: [-2, 5.6, 14], to: [-2, 5.2, 12], lookFrom: [-2, 3.4, 2.6], fov: 48 },
        world: ({ time, dur }) => (
          <FamilyHomeSet time={time}>
            <Character {...MOM} position={[0.2, 0, 2.6]} rotationY={-0.8} face="smile" time={time} armsForward={0.7} />
            <Character {...DURT} {...ME_TAG} position={[-4.4, 0, 2.6]} rotationY={0.8} face="sad" time={time} />
            <Paper position={[-1.3, 3.6, 3.4]} rotation={[0, 0.2, 0]} text={time > dur * 0.45 ? "ELECTRIC\nBILL\nPAID ✅" : "ELECTRIC\nBILL\n$100"} size={[1.4, 1.1]} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="THANKS BRICK 🔌" color="#ffe14f" start={0.5} />,
      },
    },
    {
      text: "So I stopped dodging. I just stand still wherever Brick walks.",
      shot: {
        camera: { from: [3.4, 4.2, 8], to: [3, 4.2, 6.8], lookFrom: [-0.6, 3.4, -6], fov: 50 },
        world: ({ time, dur }) => {
          const g = travel(time, { from: [0, 0, -24], to: [0, 0, -8], start: dur * 0.3, end: dur });
          return (
            <Hall time={time}>
              <Character {...DURT} {...ME_TAG} position={[-0.6, 0, 0]} rotationY={Math.PI - 0.5} face="grin" time={time} armsOut={0.15} />
              <Character {...BRICK} {...g} face="evil" time={time} />
            </Hall>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="STAND STILL 🧍" color="#ffd23f" start={0.2} />,
      },
    },
    {
      text: "Hallway. Bump. One hundred.",
      shot: {
        camera: { from: [6.1, 4.6, -0.6], to: [5.9, 4.5, -0.9], lookFrom: [-5, 4.4, -1], fov: 50 },
        world: ({ time, dur }) => {
          const g = bumpGait(time, [-5, 0, -12], [-5, 0, -1.4], 0, dur * 0.45);
          const hit = time > dur * 0.45;
          return (
            <Hall time={time}>
              <Character {...DURT} {...ME_TAG} position={[-5, 0, 0]} rotationY={Math.PI} face="grin" time={time} />
              <Character {...BRICK} {...g} position={hit ? [-5, 0, -1.8] : g.position} face={hit ? "shock" : "evil"} time={time} rightArmUp={hit ? 0.7 : 0} />
            </Hall>
          );
        },
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={100} label="HALLWAY" color="#7dff8a" countStart={0.45} countEnd={0.6} />,
      },
    },
    {
      text: "Lunch line. Bump, bump. Two hundred.",
      shot: {
        camera: { from: [-1, 5.2, 11], to: [-0.8, 5, 10], lookFrom: [-1, 3.3, 1.2], fov: 50 },
        world: ({ time, dur }) => {
          const k = time < dur * 0.45 ? 0 : 1;
          const g = bumpGait(time, [-7, 0, 1.2], [-1.3, 0, 1.2], k ? dur * 0.4 : 0, k ? dur * 0.62 : dur * 0.3);
          return (
            <BurgerInteriorSet time={time}>
              <TextPlane text="CAFETERIA" position={[0, 9.6, -8.7]} width={6} height={1} color="#ffffff" bg="#1f2f86" />
              <Character {...SIS} position={[2.2, 0, 1.2]} rotationY={0.4} face="neutral" time={time} />
              <Character {...DURT} {...ME_TAG} position={[0, 0, 1.2]} rotationY={0.3} face="grin" time={time} />
              <Character {...BRICK} {...g} face={time > dur * 0.62 ? "frown" : "evil"} time={time} />
            </BurgerInteriorSet>
          );
        },
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={200} label="LUNCH LINE" color="#7dff8a" countStart={0.6} countEnd={0.8} />,
      },
    },
    {
      text: "Revolving door. Forty laps. Four thousand.",
      shot: {
        camera: { from: [0, 6.4, 15], to: [0, 6, 13], lookFrom: [0, 3.4, 0], fov: 50 },
        world: ({ time }) => {
          const spin = time * time * 2.2;
          return (
            <Street time={time}>
              <Box size={[16, 12, 1]} position={[0, 6, -3.6]} color="#d9d2c0" tex="concrete" />
              <Box size={[16.4, 0.8, 1.6]} position={[0, 12.2, -3.4]} color="#2a3a5a" tex="none" />
              <TextPlane text="TOWN BANK 🏦" position={[0, 10.2, -3]} width={7} height={1.2} color="#ffd23f" bg="#1c2a4a" />
              <RevolvingDoor position={[0, 0, 0]} spin={spin} label="IN / OUT" />
              <group rotation={[0, spin, 0]}>
                <Character {...BRICK} position={[1.6, 0, 0]} face="shock" time={time} armsOut={0.8} scale={0.8} />
              </group>
              <Character {...DURT} {...ME_TAG} position={[-4.6, 0, 2.2]} rotationY={0.5} face="grin" time={time} />
            </Street>
          );
        },
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={4000} label="40 LAPS 🌀" color="#7dff8a" countStart={0.2} countEnd={0.85} />,
      },
    },
    {
      text: "By Friday, Brick owed me forty thousand dollars.",
      shot: {
        camera: { from: [0, 4.6, 5.6], to: [0, 4.4, 4.8], lookFrom: [0, 4.1, 0], fov: 44 },
        world: ({ time }) => (
          <Hall time={time}>
            <Character {...DURT} {...ME_TAG} position={[0, 0, 0]} face="grin" time={time} rightArmUp={0.9} />
            <Paper position={[1.6, 5.4, 0.4]} text={"BRICK\nOWES\n$40,000"} size={[1.4, 1.1]} />
          </Hall>
        ),
        overlay: (ctx) => (
          <>
            <CurrencyCounter ctx={ctx} from={4000} to={40000} label="FRIDAY 📅" color="#7dff8a" countStart={0.1} countEnd={0.75} />
          </>
        ),
      },
    },
    {
      text: "His dad sold the car. Then the pool. Then Brick's bed.",
      shot: {
        camera: { from: [0, 6.6, 21], to: [0, 6.2, 19.5], lookFrom: [0, 3, 1.5], fov: 50 },
        world: ({ time, dur }) => {
          const step = time < dur * 0.34 ? 0 : time < dur * 0.6 ? 1 : 2;
          return (
            <>
              <MansionSet time={time} />
              <Character {...BRICK_DAD} position={[-2.4, 0, 2]} rotationY={0.5} face="sad" time={time} />
              <Character {...BRICK} position={[-4.6, 0, 1]} rotationY={0.6} face="sad" time={time} />
              {step === 0 ? <Car position={[3.5, 0, 2]} color="#c9a227" rotationY={-0.4} /> : null}
              {step === 2 ? (
                <group position={[3.4, 0, 2.4]} rotation={[0, -0.4, 0]}>
                  <Box size={[3.2, 0.9, 5]} position={[0, 0.8, 0]} color="#c9a227" tex="none" />
                  <Box size={[3, 0.5, 4.6]} position={[0, 1.45, 0]} color="#ffffff" tex="none" />
                  <Box size={[3.2, 1.8, 0.3]} position={[0, 1.6, -2.4]} color="#8a5a2b" tex="wood" />
                </group>
              ) : null}
              <TextPlane
                text={["CAR: SOLD", "POOL: SOLD", "BED: SOLD"][step]}
                position={[3.4, 4.6, 2.6]}
                width={4.4}
                height={1}
                color="#ffffff"
                bg="#c41e1e"
              />
            </>
          );
        },
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={40000} to={0} label="BRICK OWES" color="#ff7a7a" countStart={0.1} countEnd={0.95} />,
      },
    },
    {
      text: "Then the mansion. I bought it with his sorries.",
      shot: {
        camera: { from: [4, 4.4, 15], to: [4.2, 5.2, 13], lookFrom: [3.6, 4.6, -2], fov: 54 },
        world: ({ time, dur }) => (
          <>
            <MansionSet time={time} />
            <Character {...DURT} {...ME_TAG} position={[4.2, 0, 5]} rotationY={-0.25} face="grin" time={time} rightArmUp={time > dur * 0.4 ? 1 : 0} />
            {time > dur * 0.4 ? <Paper position={[5.4, 5.6, 5.4]} text={"DEED\nOWNER:\nDURT"} size={[1.3, 1.1]} /> : null}
          </>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="NEW OWNER: DURT 🏠" color="#ffd23f" start={0.4} />,
      },
    },
    {
      text: "Now Brick sweeps my hallway every morning.",
      shot: {
        camera: { from: [6, 5.2, -6], to: [5.4, 5, -7], lookFrom: [0, 2.8, -14], fov: 48 },
        world: ({ time }) => {
          const x = Math.sin(time * 2.4) * 0.6;
          return (
            <Mansion time={time}>
              <Character {...BRICK} name="BRICK 🧹" position={[x, 0, -14]} rotationY={0.3} face="sad" time={time} armsForward={0.9} shades={false} />
              <Broom position={[x + 0.4, 0, -12.6]} rotation={[0, 0.3, 0]} />
            </Mansion>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="EVERY MORNING ☀️" color="#7fd4ff" start={0.3} />,
      },
    },
    {
      text: "He still bumps into me.",
      shot: {
        camera: { from: [11, 4.8, -12.6], to: [10.6, 4.7, -12.7], lookFrom: [0, 3.7, -12.9], fov: 46 },
        world: ({ time, dur }) => {
          const g = bumpGait(time, [0, 0, -20], [0, 0, -13.4], 0, dur * 0.55);
          return (
            <Mansion time={time}>
              <Character {...DURT} {...ME_TAG} position={[0, 0, -12]} rotationY={Math.PI} face={time > dur * 0.55 ? "frown" : "neutral"} time={time} />
              <Character {...BRICK} {...g} shades={false} face="evil" time={time} />
            </Mansion>
          );
        },
      },
    },
    {
      text: "On purpose.",
      shot: {
        camera: { from: [0.8, 4.3, -9.2], to: [0.7, 4.3, -9.5], lookFrom: [0, 4.1, -13.4], fov: 42 },
        world: ({ time }) => (
          <Mansion time={time}>
            <Character {...BRICK} position={[0, 0, -13.4]} shades={false} face="evil" time={time} headTilt={0.15} />
          </Mansion>
        ),
      },
    },
    {
      text: "Sorry, boss.",
      shot: {
        camera: { from: [10.4, 4.8, -11.4], to: [10, 4.7, -11.6], lookFrom: [0, 3.8, -12.8], fov: 46 },
        world: ({ time, dur }) => (
          <Mansion time={time}>
            <Character {...DURT} {...ME_TAG} position={[0, 0, -12]} rotationY={Math.PI} face="grin" time={time} armsForward={0.6} />
            <Character {...BRICK} position={[0, 0, -13.6]} shades={false} face="frown" time={time} armsForward={0.8} />
            <Bill position={[0, 3.2, -12.8 + between(time, 0, dur * 0.6) * 0.3]} spin={0.2} />
          </Mansion>
        ),
        overlay: (ctx) => (
          <>
            <CurrencyCounter ctx={ctx} from={0} to={100} label="SORRY MONEY" color="#7dff8a" countStart={0.2} countEnd={0.5} />
            <ChatBubble ctx={ctx} name="BRICK 🧹" nameColor="#7dff8a" text="Sorry, boss 💵" start={0.15} />
          </>
        ),
      },
    },
  ],
};
