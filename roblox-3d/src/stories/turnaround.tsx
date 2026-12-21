import type React from "react";
import { BigLabel, ChatBubble, CurrencyCounter } from "../engine/Overlays";
import type { ShotCtx, Story } from "../engine/types";
import { Box, Character, TextPlane } from "../three/Character";
import type { Look } from "../three/Character";
import { Car } from "../three/World";
import { BedroomSet, DawnTownSet, Paper, Pig } from "../three/Sets2";
import { DAD, DURT, SIS } from "./cast";

type V3 = [number, number, number];
const ME_TAG = { name: "DURT", nameColor: "#ffd23f" };
const DAD_TAG = { name: "DAD", nameColor: "#7dff8a" };
const SIS_TAG = { name: "SIS", nameColor: "#ff9ad5" };
const COP: Look = { skin: "#e8b98a", shirt: "#1b2f6b", pants: "#14204a", hair: "slick", hairColor: "#2b1a10", cap: "#14204a", print: "POLICE", printColor: "#ffd23f" };
const CAR_RED = "#c8342f";

/** Open-top family car with Dad driving and the kids in the back. Faces +x. */
const FamilyCar: React.FC<{ position: V3; spin?: number; lift?: number; tilt?: number; time: number; kick?: boolean; dadYell?: boolean; tags?: boolean }> = ({
  position,
  spin = 0,
  lift = 0,
  tilt = 0,
  time,
  kick = false,
  dadYell = false,
  tags = true,
}) => (
  <group position={[position[0], position[1] + lift, position[2]]} rotation={[tilt, spin, tilt * 0.6]}>
    <Box size={[6.6, 1.5, 3.1]} position={[0, 1.2, 0]} color={CAR_RED} round={0.35} metalness={0.4} roughness={0.35} tex="none" />
    <Box size={[0.3, 1, 3]} position={[1.6, 2.3, 0]} color="#16202c" metalness={0.6} roughness={0.1} tex="none" />
    <Box size={[6.7, 0.25, 3.2]} position={[0, 0.5, 0]} color="#1c1c1f" tex="none" />
    {[-2.2, 2.2].flatMap((x) =>
      [-1.5, 1.5].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 0.55, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.55, 0.55, 0.4, 18]} />
          <meshStandardMaterial color="#111" />
        </mesh>
      )),
    )}
    <Character {...DAD} {...(tags ? DAD_TAG : {})} position={[0.6, 0.3, -0.7]} rotationY={dadYell ? Math.PI / 2 + 0.9 : Math.PI / 2} face={dadYell ? "frown" : "neutral"} time={time} scale={0.6} rightArmUp={dadYell ? 0.8 : 0} />
    <Character {...DURT} {...(tags ? ME_TAG : {})} position={[-1.6, 0.3, -0.7]} rotationY={Math.PI / 2} face={kick ? "frown" : "neutral"} time={time} scale={0.55} />
    <Character {...SIS} {...(tags ? SIS_TAG : {})} position={[-1.6, 0.3, 0.7]} rotationY={Math.PI / 2 - 0.5} face={kick ? "evil" : "grin"} time={time} scale={0.55} armsForward={kick ? 0.5 + Math.abs(Math.sin(time * 12)) * 0.5 : 0} />
  </group>
);

/** Road sign on a post. */
const Sign: React.FC<{ position: V3; text: string; bg?: string; rotationY?: number }> = ({ position, text, bg = "#1d7a3a", rotationY = 0 }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <Box size={[0.25, 5, 0.25]} position={[0, 2.5, 0]} color="#777" tex="none" />
    <TextPlane text={text} position={[0, 5.4, 0.15]} width={4.4} height={1.4} color="#ffffff" bg={bg} />
  </group>
);

/** Flying junk around the car tornado. */
const Debris: React.FC<{ time: number; center: V3 }> = ({ time, center }) => (
  <>
    {Array.from({ length: 18 }).map((_, i) => {
      const a = time * 5 + (i / 18) * Math.PI * 2;
      const r = 3.6 + (i % 3) * 1.2;
      const y = center[1] + ((i * 0.7 + time * 3) % 9) - 2;
      return <Box key={i} size={[0.5, 0.5, 0.5]} position={[center[0] + Math.cos(a) * r, y, center[2] + Math.sin(a) * r]} color={i % 2 ? "#9a9a9a" : "#6f8a4a"} tex="none" />;
    })}
  </>
);

const spinIn = (time: number, start: number, turns: number, secs: number) => Math.min(1, Math.max(0, (time - start) / secs)) * turns * Math.PI * 2;
const DAY = (text: string, color = "#ffe14f") => (ctx: ShotCtx) => <BigLabel ctx={ctx} text={text} color={color} start={0} />;

export const turnAroundStory: Story = {
  id: "TurnAround",
  title: "I'll Turn This Car Around",
  fps: 30,
  loop: true,
  voiceover: "vo/turnaround.mp3",
  timings: [{ start: 0, end: 3.355 }, { start: 3.679, end: 5.861 }, { start: 6.184, end: 7.81 }, { start: 8.145, end: 9.84 }, { start: 10.198, end: 13.112 }, { start: 13.459, end: 14.631 }, { start: 14.978, end: 17.358 }, { start: 17.692, end: 20.85 }, { start: 21.185, end: 23.519 }, { start: 23.865, end: 26.536 }, { start: 26.882, end: 28.496 }, { start: 28.831, end: 30.096 }],
  wordTimes: [[0, 0.139], [0.186, 0.348], [0.406, 0.755], [0.778, 0.929], [0.964, 0.987], [1.033, 1.219], [1.265, 1.416], [1.451, 1.579], [1.602, 1.765], [1.8, 1.904], [1.95, 2.113], [2.148, 2.368], [2.392, 2.461], [2.508, 2.67], [2.728, 3.007], [3.042, 3.355], [3.679, 3.783], [3.818, 3.934], [3.957, 4.213], [4.247, 4.294], [4.34, 4.41], [4.433, 4.712], [4.747, 4.851], [4.898, 5.141], [5.199, 5.408], [5.455, 5.524], [5.594, 5.861], [6.184, 6.428], [6.486, 6.66], [6.695, 6.811], [6.835, 6.927], [6.962, 7.113], [7.16, 7.38], [7.438, 7.81], [8.145, 8.214], [8.284, 8.446], [8.493, 8.644], [8.667, 8.748], [8.783, 8.806], [8.853, 8.969], [9.015, 9.224], [9.248, 9.457], [9.503, 9.84], [10.198, 10.337], [10.395, 10.616], [10.651, 10.709], [10.744, 11.069], [11.127, 11.254], [11.301, 11.498], [11.545, 11.8], [11.835, 12.009], [12.056, 12.299], [12.346, 12.497], [12.52, 12.717], [12.741, 13.112], [13.459, 13.586], [13.621, 13.691], [13.726, 13.911], [13.935, 13.993], [14.027, 14.19], [14.248, 14.631], [14.978, 15.221], [15.268, 15.465], [15.5, 15.546], [15.57, 15.721], [15.779, 16.139], [16.185, 16.29], [16.336, 16.475], [16.533, 16.754], [16.777, 16.8], [16.847, 17.358], [17.692, 17.809], [17.867, 18.145], [18.192, 18.238], [18.285, 18.366], [18.412, 18.517], [18.54, 19.051], [19.086, 19.213], [19.283, 19.608], [19.631, 19.84], [19.864, 20.096], [20.131, 20.351], [20.386, 20.432], [20.467, 20.85], [21.185, 21.383], [21.417, 21.545], [21.568, 21.638], [21.661, 21.801], [21.847, 21.894], [21.952, 22.021], [22.079, 22.451], [22.486, 22.602], [22.648, 22.741], [22.788, 23.055], [23.101, 23.519], [23.865, 23.982], [24.028, 24.109], [24.167, 24.33], [24.365, 24.434], [24.492, 24.609], [24.632, 24.864], [24.899, 24.922], [24.968, 25.259], [25.305, 25.456], [25.537, 25.816], [25.886, 26.095], [26.153, 26.536], [26.882, 27.091], [27.114, 27.428], [27.463, 27.637], [27.66, 27.799], [27.823, 27.869], [27.904, 27.974], [27.997, 28.183], [28.217, 28.496], [28.831, 29.017], [29.051, 29.272], [29.318, 29.562], [29.597, 29.678], [29.736, 30.096]],
  post: {
    hook: "Every Time Dad Says I'll Turn This Car Around, It Spins 🌀",
    caption: "Every Time Dad Says I'll Turn This Car Around, It Spins 🌀 #roblox #robloxstory #inthistown #dad #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "dad", "shorts"],
  },
  lines: [
    {
      text: "In this town, when a dad says I'll turn this car around, the car spins around.",
      shot: {
        camera: { from: [-1, 5.4, 12.5], to: [0, 5.2, 11.5], lookFrom: [0, 2.6, 0], fov: 48 },
        world: ({ time, dur }) => (
          <DawnTownSet time={time} sun={1} cars={false}>
            <FamilyCar position={[-3 + time * 1.2, 0, 0]} time={time} spin={spinIn(time, dur * 0.72, 1, 0.8)} dadYell={time > dur * 0.4} kick />
          </DawnTownSet>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="Dad" nameColor="#7dff8a" text="I'll turn this car around! 😡" start={0.3} />
            <BigLabel ctx={ctx} text="CAR SPINS 🌀" color="#47b3ff" start={0.72} />
          </>
        ),
      },
    },
    {
      text: "We were driving to the beach. My sister kicked my seat.",
      shot: {
        camera: { from: [14, 4.4, 7], to: [12, 4.2, 6], lookFrom: [0, 2, 0], fov: 44 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={1} cars={false}>
            <Sign position={[9, 0, -5]} text="BEACH 40 MI 🏖️" />
            <FamilyCar position={[-2 + time * 1.4, 0, 0]} time={time} kick={time > 1.6} />
          </DawnTownSet>
        ),
        overlay: DAY("BEACH TRIP 🏖️"),
      },
    },
    {
      text: "Dad said it. The car spun twice.",
      shot: {
        camera: { from: [0, 12, 15], to: [0, 11, 13], lookFrom: [0, 1, 0], fov: 50 },
        world: ({ time, dur }) => (
          <DawnTownSet time={time} sun={1} cars={false}>
            <FamilyCar position={[0, 0, 0]} time={time} dadYell spin={spinIn(time, dur * 0.35, 2, dur * 0.55)} />
          </DawnTownSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="SPIN x2 🌀" color="#47b3ff" start={0.4} />,
      },
    },
    {
      text: "A cop gave him a two hundred dollar ticket.",
      shot: {
        camera: { from: [9, 5.6, 13], to: [8, 5.4, 11.6], lookFrom: [0.5, 2.8, 0.5], fov: 48 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={1} cars={false}>
            <FamilyCar position={[2, 0, 0]} time={time} />
            <Car position={[-6, 0, 0.5]} color="#f0f0f0" />
            <Box size={[1.6, 0.4, 0.6]} position={[-5.6, 3.1, 0.5]} color={Math.floor(time * 4) % 2 ? "#ff2a2a" : "#2a5aff"} emissive={Math.floor(time * 4) % 2 ? "#ff2a2a" : "#2a5aff"} emissiveIntensity={0.6} tex="none" />
            <Character {...COP} position={[5.4, 0, 1.4]} rotationY={-Math.PI / 2 - 0.3} face="frown" time={time} armsForward={0.9} />
            <Paper position={[4.4, 3.3, 1.6]} rotation={[0, 0.9, 0]} text={"TICKET\n$200"} size={[1.4, 1]} />
          </DawnTownSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={-200} label="DAD'S TICKETS 🚔" color="#ff5a5a" countStart={0.5} countEnd={0.8} />,
      },
    },
    {
      text: "She kicked it again. We spun across three lanes. Eight hundred dollars.",
      shot: {
        camera: { from: [0, 16, 18], to: [3, 15, 16], lookFrom: [2, 0, 0], fov: 52 },
        world: ({ time, dur }) => (
          <DawnTownSet time={time} sun={1} cars={false}>
            <Car position={[-10, 0, -3]} color="#3fae5a" />
            <Car position={[14, 0, 3]} color="#d8d8d8" rotationY={Math.PI} />
            <FamilyCar position={[Math.max(0, time - dur * 0.25) * 2.2 - 2, 0, Math.sin(Math.max(0, time - dur * 0.25) * 1.6) * 3.5]} time={time} kick={time < dur * 0.3} spin={spinIn(time, dur * 0.25, 4, dur * 0.6)} />
          </DawnTownSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={-200} to={-1000} label="DAD'S TICKETS 🚔" color="#ff5a5a" countStart={0.7} countEnd={0.92} />,
      },
    },
    {
      text: "Then she kicked it ten times.",
      shot: {
        camera: { from: [-8, 4.4, 8], to: [-7.2, 4.2, 7], lookFrom: [-1.4, 2.6, 0.4], fov: 40 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={1} cars={false}>
            <FamilyCar position={[0, 0, 0]} time={time} kick tags={false} />
          </DawnTownSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="KICK x10 🦶" color="#ff9ad5" start={0.2} />,
      },
    },
    {
      text: "Dad yelled it ten times. The car became a tornado.",
      shot: {
        camera: { from: [0, 7, 19], to: [0, 8, 17], lookFrom: [0, 5, 0], fov: 52 },
        world: ({ time, dur }) => {
          const up = Math.max(0, time - dur * 0.4);
          return (
            <DawnTownSet time={time} sun={1} cars={false}>
              <FamilyCar position={[0, 0, 0]} time={time} dadYell spin={time * (2 + up * 6)} lift={up * 3} tilt={up > 0 ? 0.25 : 0} tags={false} />
              {up > 0 ? <Debris time={time} center={[0, 3 + up * 3, 0]} /> : null}
            </DawnTownSet>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="TORNADO 🌪️" color="#bfe0ff" start={0.45} />,
      },
    },
    {
      text: "We landed in our own driveway. No beach. Five thousand dollars in tickets.",
      shot: {
        camera: { from: [10, 7, 6], to: [9, 6.6, 5], lookFrom: [0, 3, -9], fov: 50 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={1} cars={false}>
            <Box size={[5, 0.1, 9]} position={[0, 0.05, -10]} color="#9a9a9a" tex="concrete" />
            <FamilyCar position={[0, Math.max(0, 6 - time * 12), -10]} spin={Math.PI / 2 + Math.max(0, 0.5 - time) * 6} time={time} tags={false} />
            <TextPlane text="HOME 🏠" position={[0, 7.5, -16]} width={3.6} height={1.2} color="#ffffff" bg="#5b2e2a" />
          </DawnTownSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={-1000} to={-5000} label="DAD'S TICKETS 🚔" color="#ff5a5a" countStart={0.6} countEnd={0.9} />,
      },
    },
    {
      text: "Dad sent the bill to my sister. She had eleven dollars.",
      shot: {
        camera: { from: [5, 6.6, 14], to: [4.4, 6.2, 12.6], lookFrom: [0.6, 3.6, -0.6], fov: 50 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={1}>
            <Character {...DAD} {...DAD_TAG} position={[2.3, 0, -0.5]} rotationY={-1.2} face="evil" time={time} armsForward={0.9} />
            <Paper position={[1.6, 3.6, -0.2]} rotation={[0, -1, 0]} text={"BILL\n$5,000"} size={[1.4, 1]} />
            <Character {...SIS} {...SIS_TAG} position={[-1.4, 0, 0]} rotationY={0.9} face="shock" time={time} />
            <Pig position={[-2.6, 0, 1.6]} rotationY={0.6} time={time} scale={0.8} />
          </BedroomSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={11} label="SIS'S PIGGY BANK 🐷" color="#7dff8a" countStart={0.6} countEnd={0.85} />,
      },
    },
    {
      text: "So she pays him one dollar a week. For ninety six years.",
      shot: {
        camera: { from: [0.6, 5.6, 13], to: [0.6, 5.4, 11.6], lookFrom: [0.6, 3.4, -0.4], fov: 48 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={1}>
            <Character {...SIS} {...SIS_TAG} position={[-1, 0, 0]} rotationY={1.3} face="sad" time={time} armsForward={0.8} />
            <Character {...DAD} {...DAD_TAG} position={[2.4, 0, -0.6]} rotationY={-1.6} face="grin" time={time} armsForward={0.6} />
            <Paper position={[0.7, 3, -0.2]} rotation={[0, -1.4, 0]} text={"$1"} size={[0.9, 0.5]} />
          </BedroomSet>
        ),
        overlay: (ctx) => (
          <>
            <CurrencyCounter ctx={ctx} from={11} to={10} label="SIS'S PIGGY BANK 🐷" color="#7dff8a" countStart={0.25} countEnd={0.35} />
            <BigLabel ctx={ctx} text="96 YEARS 📅" color="#ffe14f" start={0.6} />
          </>
        ),
      },
    },
    {
      text: "Next summer, we're going to the beach again.",
      shot: {
        camera: { from: [7, 6.6, 15], to: [6, 6.2, 13], lookFrom: [3, 2.4, 0], fov: 48 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={1} cars={false}>
            <Sign position={[8, 0, -5]} text="BEACH 40 MI 🏖️" />
            <FamilyCar position={[0.5 + time * 1.4, 0, 0]} time={time} />
          </DawnTownSet>
        ),
        overlay: DAY("NEXT SUMMER ☀️"),
      },
    },
    {
      text: "She's already kicking my seat.",
      shot: {
        camera: { from: [-1, 5.4, 12.5], to: [0, 5.2, 11.5], lookFrom: [0, 2.6, 0], fov: 48 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={1} cars={false}>
            <FamilyCar position={[-3 + time * 1.2, 0, 0]} time={time} kick />
          </DawnTownSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="HERE WE GO 🙃" color="#ff9ad5" start={0.35} />,
      },
    },
  ],
};
