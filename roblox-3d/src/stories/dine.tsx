import type React from "react";
import { BigLabel, ChatBubble, CurrencyCounter, Flash } from "../engine/Overlays";
import { between, travel } from "../engine/motion";
import type { ShotCtx, Story } from "../engine/types";
import { Box, Character, TextPlane } from "../three/Character";
import { Car } from "../three/World";
import { BedroomSet, DawnTownSet, FamilyHomeSet, Paper } from "../three/Sets2";
import { BurgerShop } from "../three/Sets3";
import { Pizza } from "../three/Sets4";
import type { Look } from "../three/Character";
import { DURT, MOM } from "./cast";

type V3 = [number, number, number];
const ME_TAG = { name: "DURT", nameColor: "#ffd23f" };
const CHEF: Look = { skin: "#e8b98a", shirt: "#f4f4f4", pants: "#2a2a3a", hair: "slick", hairColor: "#2b1a10", print: "CHEF", printColor: "#d6342f" };

/** A little restaurant counter with a sign: drops into any room. */
const Stall: React.FC<{ position: V3; sign: string; color: string; rotationY?: number; s?: number }> = ({ position, sign, color, rotationY = 0, s = 1 }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={s}>
    <Box size={[5, 2.6, 1.6]} position={[0, 1.3, 0]} color={color} tex="none" />
    <Box size={[5.3, 0.25, 1.9]} position={[0, 2.72, 0]} color="#efefef" tex="marble" />
    <Box size={[0.2, 4.6, 0.2]} position={[-2.4, 5, -0.6]} color="#333" tex="none" />
    <Box size={[0.2, 4.6, 0.2]} position={[2.4, 5, -0.6]} color="#333" tex="none" />
    <TextPlane text={sign} position={[0, 6.6, -0.5]} width={5.4} height={1.4} color="#ffe14f" bg={color} glow />
    <Box size={[1, 0.8, 0.8]} position={[-1.4, 3.25, 0]} color="#222" tex="none" />
  </group>
);

/** Small bathroom with a pizza oven where the bathtub was. */
const PizzaBathroom: React.FC<{ time: number; children?: React.ReactNode }> = ({ children }) => (
  <>
    <color attach="background" args={["#1a2230"]} />
    <ambientLight intensity={0.6} color="#f4fbff" />
    <hemisphereLight args={["#eaf6ff", "#30343a", 0.6]} />
    <directionalLight position={[6, 14, 12]} intensity={1.8} color="#fff4e0" castShadow />
    <pointLight position={[3, 6, -3]} intensity={40} distance={14} color="#ff8a3a" />
    <Box size={[20, 0.2, 16]} position={[0, -0.1, 0]} color="#e9eef2" tex="marble" rep={[5, 4]} />
    <Box size={[20, 10, 0.4]} position={[0, 5, -7]} color="#9fd6d2" tex="plaster" rep={[4, 2]} />
    <Box size={[0.4, 10, 16]} position={[-9, 5, 0]} color="#8ecbc6" tex="plaster" rep={[3, 2]} />
    <Box size={[0.4, 10, 16]} position={[9, 5, 0]} color="#8ecbc6" tex="plaster" rep={[3, 2]} />
    {/* toilet */}
    <group position={[-5, 0, -4.8]}>
      <Box size={[1.8, 1.6, 2.2]} position={[0, 0.8, 0.6]} color="#ffffff" round={0.3} tex="none" />
      <Box size={[1.9, 2.2, 0.8]} position={[0, 2.2, -0.6]} color="#ffffff" round={0.2} tex="none" />
      <Box size={[0.4, 0.3, 0.8]} position={[1.4, 1.6, 0.2]} color="#ffd23f" tex="none" />
    </group>
    <Paper position={[-5, 5.2, -6.75]} rotation={[0, 0, 0]} text={"TOILET\n$2 🪙"} size={[2.6, 1.6]} />
    {/* pizza oven */}
    <group position={[3.5, 0, -5.2]}>
      <Box size={[5.6, 4.6, 3]} position={[0, 2.3, 0]} color="#a8553a" tex="brick" rep={[2, 2]} />
      <mesh position={[0, 2.4, 1.52]}>
        <circleGeometry args={[1.3, 24]} />
        <meshBasicMaterial color="#ff7a2a" />
      </mesh>
      <TextPlane text="PIZZA 🍕" position={[0, 5.6, 1.4]} width={4.4} height={1.2} color="#ffffff" bg="#1d7a3a" glow />
    </group>
    <Pizza position={[0.4, 2.9, -2]} />
    <Box size={[3, 2.8, 1.6]} position={[0.4, 1.4, -2]} color="#1d7a3a" tex="none" />
    {children}
  </>
);

/** Mom's room, wall to wall restaurant signs. */
const SIGNS: [string, string][] = [
  ["TACOS 🌮", "#e08a1e"],
  ["SUSHI 🍣", "#2a4fd6"],
  ["WINGS 🍗", "#b3121b"],
  ["NOODLES 🍜", "#7a2ab0"],
  ["DONUTS 🍩", "#e0559a"],
  ["BBQ 🔥", "#5a2a14"],
  ["SUBS 🥖", "#1d7a3a"],
  ["CURRY 🍛", "#c9a227"],
  ["PANCAKES 🥞", "#d6342f"],
];
const FortyRoom: React.FC<{ time: number; children?: React.ReactNode }> = ({ children }) => (
  <>
    <color attach="background" args={["#1a1426"]} />
    <ambientLight intensity={0.6} color="#ffe9f2" />
    <hemisphereLight args={["#ffd9ec", "#2a1a2a", 0.6]} />
    <directionalLight position={[6, 16, 14]} intensity={2} color="#ffe2c8" castShadow />
    <Box size={[34, 0.2, 26]} position={[0, -0.1, 0]} color="#d8c4e6" tex="carpet" rep={[4, 4]} />
    <Box size={[34, 16, 0.4]} position={[0, 8, -12]} color="#7a4fb0" tex="plaster" rep={[3, 2]} />
    <Box size={[0.4, 16, 26]} position={[-17, 8, 0]} color="#6c45a0" tex="plaster" />
    <Box size={[0.4, 16, 26]} position={[17, 8, 0]} color="#6c45a0" tex="plaster" />
    <TextPlane text="MOM'S ROOM 👑" position={[0, 14.4, -11.7]} width={7} height={1.4} color="#ffd700" bg="#2a1840" />
    {SIGNS.map(([t, c], i) => (
      <Stall key={t} sign={t} color={c} position={[-11 + (i % 3) * 11, 0, -8 + Math.floor(i / 3) * 6]} s={0.95} />
    ))}
    {children}
  </>
);

const BALLS = Array.from({ length: 190 }, (_, i) => {
  const r = (k: number) => {
    const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return { p: [-4.6 + r(1) * 9.2, 0.4 + r(2) * 1.5, -3.6 + r(3) * 7.2] as V3, c: ["#ff3b3b", "#ffd23f", "#3bc1ff", "#7dff8a", "#ff7ad9"][i % 5] };
});
/** A kiddie ball pit in the garage: Mom's bed now. */
const BallPit: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <>
    <color attach="background" args={["#1c1e24"]} />
    <ambientLight intensity={0.55} color="#fff2dc" />
    <hemisphereLight args={["#fff1d8", "#30303a", 0.6]} />
    <directionalLight position={[6, 14, 12]} intensity={1.9} color="#fff0d8" castShadow />
    <Box size={[30, 0.2, 24]} position={[0, -0.1, 0]} color="#8a8a8a" tex="concrete" rep={[5, 4]} />
    <Box size={[30, 12, 0.4]} position={[0, 6, -9]} color="#b9b3a6" tex="plaster" rep={[4, 2]} />
    <TextPlane text="MOM'S NEW BED 🛏️" position={[0, 8.6, -8.7]} width={7} height={1.4} color="#ffe14f" bg="#d6342f" />
    <Box size={[10.4, 2, 0.4]} position={[0, 1, 4]} color="#2a4fd6" tex="none" />
    <Box size={[10.4, 2, 0.4]} position={[0, 1, -4]} color="#2a4fd6" tex="none" />
    <Box size={[0.4, 2, 8.4]} position={[5.1, 1, 0]} color="#2a4fd6" tex="none" />
    <Box size={[0.4, 2, 8.4]} position={[-5.1, 1, 0]} color="#2a4fd6" tex="none" />
    {BALLS.map((b, i) => (
      <mesh key={i} position={b.p}>
        <sphereGeometry args={[0.42, 12, 10]} />
        <meshStandardMaterial color={b.c} roughness={0.35} />
      </mesh>
    ))}
    {children}
  </>
);

/** Drive-thru window at the burger place, with Mom's car parked at it. */
const DriveThru: React.FC<{ time: number; carX?: number; sign?: string; children?: React.ReactNode }> = ({ time, carX = 2, sign, children }) => (
  <DawnTownSet time={time} sun={1} cars={false}>
    <BurgerShop position={[0, 0, -9]} />
    {sign ? <TextPlane text={sign} position={[-7, 5.2, -3.6]} width={5} height={1.6} color="#ffffff" bg="#1d7a3a" /> : null}
    <Car position={[carX, 0, 0.5]} color="#8f5bd6" />
    {children}
  </DawnTownSet>
);

const DAY = (text: string, color = "#ffe14f") => (ctx: ShotCtx) => <BigLabel ctx={ctx} text={text} color={color} start={0} />;

export const dineStory: Story = {
  id: "Dine",
  title: "We Have Food At Home",
  fps: 30,
  loop: true,
  voiceover: "vo/dine.mp3",
  timings: [{ start: 0, end: 3.727 }, { start: 3.796, end: 5.132 }, { start: 5.19, end: 7.256 }, { start: 7.291, end: 10.158 }, { start: 10.205, end: 12.469 }, { start: 12.504, end: 15.336 }, { start: 15.383, end: 16.335 }, { start: 16.358, end: 18.204 }, { start: 18.239, end: 20.944 }, { start: 20.991, end: 22.918 }, { start: 22.988, end: 24.23 }, { start: 24.253, end: 25.89 }, { start: 25.925, end: 27.028 }],
  wordTimes: [[0, 0.116], [0.151, 0.267], [0.313, 0.627], [0.662, 0.813], [0.836, 0.859], [0.906, 1.045], [1.103, 1.231], [1.265, 1.324], [1.37, 1.474], [1.498, 1.66], [1.695, 1.741], [1.776, 2.055], [2.113, 2.206], [2.252, 2.624], [2.659, 2.763], [2.81, 2.856], [2.902, 3.042], [3.065, 3.181], [3.228, 3.344], [3.379, 3.727], [3.796, 3.889], [3.947, 4.063], [4.122, 4.261], [4.296, 4.354], [4.389, 4.447], [4.481, 4.621], [4.656, 5.132], [5.19, 5.608], [5.631, 5.689], [5.747, 5.979], [6.026, 6.235], [6.281, 6.455], [6.478, 6.594], [6.653, 6.722], [6.769, 6.978], [7.012, 7.256], [7.291, 7.837], [7.86, 7.918], [7.976, 8.208], [8.243, 8.44], [8.464, 8.591], [8.626, 8.696], [8.731, 9.16], [9.207, 9.369], [9.415, 9.694], [9.729, 9.775], [9.833, 10.158], [10.205, 10.704], [10.727, 10.785], [10.855, 11.459], [11.517, 11.737], [11.76, 11.9], [11.958, 12.016], [12.086, 12.469], [12.504, 12.643], [12.701, 13.084], [13.119, 13.247], [13.316, 13.606], [13.63, 13.862], [13.897, 14.175], [14.222, 14.512], [14.547, 14.582], [14.628, 14.884], [14.918, 15.034], [15.093, 15.336], [15.383, 15.615], [15.673, 15.894], [15.917, 16.033], [16.079, 16.335], [16.358, 16.474], [16.532, 16.637], [16.706, 16.985], [17.02, 17.066], [17.136, 17.31], [17.345, 17.705], [17.751, 17.809], [17.856, 18.204], [18.239, 18.343], [18.39, 18.529], [18.552, 18.726], [18.761, 18.819], [18.866, 19.144], [19.179, 19.295], [19.342, 19.458], [19.481, 19.644], [19.679, 19.725], [19.772, 20.074], [20.12, 20.224], [20.259, 20.364], [20.399, 20.55], [20.573, 20.631], [20.677, 20.944], [20.991, 21.235], [21.293, 21.687], [21.722, 21.92], [21.978, 22.21], [22.233, 22.454], [22.512, 22.593], [22.639, 22.918], [22.988, 23.127], [23.185, 23.359], [23.406, 23.626], [23.649, 23.707], [23.731, 23.8], [23.824, 23.986], [24.021, 24.23], [24.253, 24.346], [24.381, 24.451], [24.497, 24.787], [24.822, 24.892], [24.95, 25.182], [25.217, 25.461], [25.495, 25.577], [25.623, 25.89], [25.925, 26.146], [26.169, 26.227], [26.262, 26.355], [26.378, 26.529], [26.552, 26.61], [26.656, 27.028]],
  post: {
    hook: "Mom Said We Have Food At Home. Now 40 Restaurants LIVE Here 💀",
    caption: "Mom Said We Have Food At Home. Now 40 Restaurants LIVE Here 💀 #roblox #robloxstory #inthistown #mom #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "mom", "shorts"],
  },
  lines: [
    {
      text: "In this town, when a mom says we have food at home, the restaurant has to move into your house.",
      shot: {
        camera: { from: [0, 7, 16], to: [0.6, 6.2, 12.5], lookFrom: [0.5, 3.8, -1], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MOM} position={[2.5, 0, -1.5]} rotationY={-0.7} face="smile" time={time} armsForward={0.6} />
            <Character {...DURT} {...ME_TAG} position={[-2, 0, 0.8]} rotationY={0.7} face="sad" time={time + 2} />
            {time > 2.2 ? <Stall position={[-4, 0, -6]} sign="BURGERS 🍔" color="#b3121b" s={Math.min(1, (time - 2.2) * 2.5)} /> : null}
          </FamilyHomeSet>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="Mom" nameColor="#d59bff" text="We have food at home 🙄" start={0.02} />
            <BigLabel ctx={ctx} text="RESTAURANT MOVES IN 🏠" color="#ff8a5c" start={0.6} />
          </>
        ),
      },
    },
    {
      text: "My mom says it at every drive-thru.",
      shot: {
        camera: { from: [9, 4.6, 13], to: [7.5, 4.4, 11], lookFrom: [2, 2.8, 0.5], fov: 46 },
        world: ({ time }) => (
          <DriveThru time={time}>
            <Character {...MOM} position={[2.6, -0.6, 2.4]} rotationY={0.2} face="frown" time={time} scale={0.7} />
          </DriveThru>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="Mom" nameColor="#d59bff" text="We have food at home." start={0.05} />
            <BigLabel ctx={ctx} text={`x${Math.min(47, 1 + Math.floor(ctx.t * 60))} THIS WEEK`} color="#ffe14f" top={1300} start={0} />
          </>
        ),
      },
    },
    {
      text: "Monday, a burger place moved into our living room.",
      shot: {
        camera: { from: [-3, 7.4, 17], to: [-2, 7, 15], lookFrom: [1, 4.2, -5], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} dinner={false}>
            <Stall position={[1.5, 0, -5]} sign="BURGERS 🍔" color="#b3121b" />
            <Character {...CHEF} position={[1.5, 0, -6.6]} face="smile" time={time} />
            <Character {...DURT} {...ME_TAG} position={[-4.5, 0, 1]} rotationY={0.5} face="shock" time={time} />
          </FamilyHomeSet>
        ),
        overlay: DAY("MONDAY 🍔"),
      },
    },
    {
      text: "Tuesday, a pizza place took the bathroom. Two dollars to pee.",
      shot: {
        camera: { from: [0, 7.6, 17], to: [-0.5, 7, 15], lookFrom: [-0.5, 3.6, -3.5], fov: 56 },
        world: ({ time }) => (
          <PizzaBathroom time={time}>
            <Character {...CHEF} position={[3.5, 0, -2.6]} rotationY={-0.3} face="grin" time={time} armsForward={0.5} />
            <Character {...DURT} {...ME_TAG} position={[-2.5, 0, 1]} rotationY={-0.4} face="sad" time={time} />
          </PizzaBathroom>
        ),
        overlay: (ctx) => (
          <>
            <BigLabel ctx={ctx} text="TUESDAY 🍕" color="#ffe14f" start={0} />
            <CurrencyCounter ctx={ctx} from={0} to={-2} label="TO PEE 🚽" color="#ff5a5a" top={420} countStart={0.6} countEnd={0.8} />
          </>
        ),
      },
    },
    {
      text: "Wednesday, a steakhouse moved into my bedroom.",
      shot: {
        camera: { from: [7, 7, 13], to: [5, 6.4, 11.5], lookFrom: [-1, 3.6, -3], fov: 50 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={1}>
            <Stall position={[-2, 0, -5]} sign="STEAKHOUSE 🥩" color="#5a2a14" />
            <Character {...CHEF} position={[-2, 0, -6.6]} face="smile" time={time} />
            <Character {...DURT} {...ME_TAG} position={[3, 0, 1]} rotationY={-0.6} face="frown" time={time} />
          </BedroomSet>
        ),
        overlay: DAY("WEDNESDAY 🥩"),
      },
    },
    {
      text: "But restaurants pay rent. Three thousand dollars a month. To me.",
      shot: {
        camera: { from: [-1, 5.6, 11], to: [-0.4, 5.2, 9.6], lookFrom: [0.4, 4, 0], fov: 46 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={1}>
            <Character {...CHEF} position={[2.2, 0, -0.6]} rotationY={-0.8} face="smile" time={time} armsForward={0.9} />
            <Paper position={[1.1, 3.6, 0.2]} rotation={[0, -0.6, 0]} text={"RENT\n$3,000"} size={[1.6, 1]} />
            <Character {...DURT} {...ME_TAG} position={[-1.8, 0, 0.6]} rotationY={0.7} face={time > 1.4 ? "grin" : "shock"} time={time} />
          </BedroomSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={3000} label="RENT TO DURT 😎" color="#7dff8a" countStart={0.3} countEnd={0.75} />,
      },
    },
    {
      text: "Mom wanted that money.",
      shot: {
        camera: { from: [5, 5.8, 9], to: [4.4, 5.4, 8.2], lookFrom: [1.5, 4.4, -1], fov: 42 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MOM} position={[1.5, 0, -1]} rotationY={0.4} face="evil" time={time} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="💰👀" color="#7dff8a" start={0.2} />,
      },
    },
    {
      text: "So she drove to every drive-thru in town.",
      shot: {
        camera: ({ time, dur }) => {
          const x = -30 + 60 * between(time, 0, dur);
          return { from: [x - 6, 6, 18], to: [x + 2, 6, 18], lookFrom: [x, 2, 0], lookTo: [x + 4, 2, 0], fov: 52 };
        },
        world: ({ time, dur }) => (
          <DawnTownSet time={time} sun={1} cars={false}>
            <BurgerShop position={[-22, 0, -10]} />
            <BurgerShop position={[0, 0, -10]} />
            <BurgerShop position={[22, 0, -10]} />
            <Car position={[-30 + 60 * between(time, 0, dur), 0, 3]} color="#8f5bd6" />
          </DawnTownSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="EVERY. DRIVE-THRU. 🚗💨" color="#ffe14f" start={0.1} />,
      },
    },
    {
      text: "We have food at home. We have food at home. We have food at home.",
      shot: {
        camera: { from: [12, 5, 12], to: [10.5, 4.8, 10.5], lookFrom: [1, 3.4, 0], fov: 46 },
        world: ({ time }) => (
          <DriveThru time={time} sign={["TACOS 🌮", "SUSHI 🍣", "WINGS 🍗"][Math.min(2, Math.floor(time / 0.9))]}>
            <Character {...MOM} position={[2.6, -0.6, 2.4]} rotationY={0.5} face="evil" time={time} scale={0.7} />
          </DriveThru>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="Mom" nameColor="#d59bff" text={["We have food at home.", "WE HAVE FOOD AT HOME.", "WE. HAVE. FOOD. AT. HOME. 😈"][Math.min(2, Math.floor(ctx.t * 3))]} start={0} />
            <BigLabel ctx={ctx} text={`${Math.min(40, 1 + Math.floor(ctx.t * 45))} RESTAURANTS`} color="#ff8a5c" top={1300} start={0} />
          </>
        ),
      },
    },
    {
      text: "Forty restaurants moved in. Into her room.",
      shot: {
        camera: { from: [0, 22, 36], to: [0, 19, 31], lookFrom: [0, 4, -3], fov: 58 },
        world: ({ time }) => <FortyRoom time={time} />,
        overlay: (ctx) => (
          <>
            <Flash ctx={ctx} at={0} />
            <BigLabel ctx={ctx} text="40 RESTAURANTS 🍔🌮🍣" color="#ffd700" start={0.05} />
          </>
        ),
      },
    },
    {
      text: "Now Mom sleeps in the ball pit.",
      shot: {
        camera: { from: [4, 7.5, 12], to: [3, 6.8, 10.5], lookFrom: [0, 2.4, 0], fov: 44 },
        world: ({ time }) => (
          <BallPit>
            <Character {...MOM} position={[0, -2.2, 0]} rotationY={0.2} face="sad" time={time} />
          </BallPit>
        ),
        overlay: DAY("MOM'S ROOM NOW 🟡🔴🔵", "#ff9ad5"),
      },
    },
    {
      text: "And she charges me five dollars for dinner.",
      shot: {
        camera: { from: [-6, 6, 10], to: [-5, 5.6, 8.8], lookFrom: [1, 4, -1.5], fov: 46 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MOM} position={[2.8, 0, -2.4]} rotationY={-0.6} face="smile" time={time} armsForward={0.9} />
            <Paper position={[1.6, 3.6, -1.6]} rotation={[0, -0.5, 0]} text={"DINNER\n$5"} size={[1.4, 0.9]} />
            <Character {...DURT} {...ME_TAG} position={[-1.4, 0, 0.6]} rotationY={0.8} face="frown" time={time} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={-5} label="DINNER 🍽️" color="#ff5a5a" countStart={0.5} countEnd={0.75} />,
      },
    },
    {
      text: "Because we have food at home.",
      shot: {
        camera: { from: [0.6, 6.4, 13], to: [0, 7, 16], lookFrom: [0.5, 3.8, -1], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MOM} position={[2.5, 0, -1.5]} rotationY={-0.7} face="smile" time={time} armsForward={0.6} />
            <Character {...DURT} {...ME_TAG} position={[-2, 0, 0.8]} rotationY={0.7} face="sad" time={time + 2} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Mom" nameColor="#d59bff" text="We have food at home 😌" start={0.05} />,
      },
    },
  ],
};

void travel;
