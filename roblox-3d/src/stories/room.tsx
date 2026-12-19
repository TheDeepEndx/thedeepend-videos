import type React from "react";
import { BigLabel, ChatBubble, CurrencyCounter, Flash } from "../engine/Overlays";
import { travel } from "../engine/motion";
import type { ShotCtx, Story } from "../engine/types";
import { Box, Character, TextPlane } from "../three/Character";
import { FamilyHomeSet, Paper } from "../three/Sets2";
import { DURT, GRANDMA, MOM } from "./cast";

type V3 = [number, number, number];
const ME_TAG = { name: "DURT", nameColor: "#ffd23f" };
const GRANDMA_TAG = { name: "GRANDMA 👵", nameColor: "#ff9ad5" };

/** Open-top cardboard shoebox with a label on the front. */
const Shoebox: React.FC<{ position: V3; s?: number; label?: string; rotationY?: number }> = ({ position, s = 1, label = "DURT'S ROOM", rotationY = 0 }) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={s}>
    <Box size={[2.4, 0.1, 1.4]} position={[0, 0.05, 0]} color="#c79a5c" tex="none" />
    <Box size={[2.4, 1.1, 0.1]} position={[0, 0.55, 0.65]} color="#d6a868" tex="none" />
    <Box size={[2.4, 1.1, 0.1]} position={[0, 0.55, -0.65]} color="#c79a5c" tex="none" />
    <Box size={[0.1, 1.1, 1.4]} position={[1.15, 0.55, 0]} color="#c08f52" tex="none" />
    <Box size={[0.1, 1.1, 1.4]} position={[-1.15, 0.55, 0]} color="#c08f52" tex="none" />
    <Box size={[2.6, 0.12, 1.6]} position={[0, 0.06, -1.5]} color="#b5854a" tex="none" />
    <TextPlane text={label} position={[0, 0.6, 0.71]} width={2} height={0.5} color="#3a2410" bg="#f2e2c4" />
  </group>
);

/** Durt's bedroom at scale s (1 = normal). Durt himself stays full size. */
const ShrinkRoom: React.FC<{ s: number; children?: React.ReactNode; rent?: boolean }> = ({ s, children, rent = false }) => {
  const w = 20 * s;
  const h = 10 * s;
  const d = 14 * s;
  return (
    <>
      <color attach="background" args={["#2a2f45"]} />
      <ambientLight intensity={0.6} color="#fff1dc" />
      <hemisphereLight args={["#ffe6b8", "#3a2a20", 0.6]} />
      <directionalLight position={[6, 16, 14]} intensity={2} color="#ffe2b0" castShadow />
      {/* the hallway floor outside the room */}
      <Box size={[60, 0.2, 40]} position={[0, -0.12, 0]} color="#8a6a4a" tex="wood" rep={[8, 6]} />
      <Box size={[60, 18, 0.4]} position={[0, 9, -14]} color="#c9b89a" tex="plaster" rep={[6, 2]} />
      {s > 0.05 ? (
      <group position={[0, 0, -d / 2]}>
        <Box size={[w, 0.06, d]} position={[0, 0.03, 0]} color="#5e7fae" tex="carpet" />
        <Box size={[w, h, 0.3]} position={[0, h / 2, -d / 2]} color="#8fb3d9" tex="plaster" />
        <Box size={[0.3, h, d]} position={[-w / 2, h / 2, 0]} color="#86a9cf" tex="plaster" />
        <Box size={[0.3, h, d]} position={[w / 2, h / 2, 0]} color="#86a9cf" tex="plaster" />
        <group scale={s}>
          <TextPlane text="DURT'S ROOM" position={[0, 7.6, -6.8]} width={5} height={1.2} color="#ffe14f" bg="#d6342f" />
          <group position={[-4.5, 0, -3.2]}>
            <Box size={[4.2, 1.2, 6]} position={[0, 1.4, 0]} color="#6a3f22" tex="wood" />
            <Box size={[4.4, 0.8, 5.6]} position={[0, 2.4, 0.2]} color="#2f6fd6" tex="shirt" />
            <Box size={[3, 0.6, 1.4]} position={[0, 3.0, -2.3]} color="#f2f2f2" round={0.2} />
          </group>
        </group>
        {rent ? <Paper position={[w / 2 - 0.3, Math.min(h * 0.6, 4.6), 0.4]} rotation={[0, -Math.PI / 2, 0]} text={"RENT\n$200 / MONTH"} size={[2.2, 1.4]} /> : null}
      </group>
      ) : null}
      {children}
    </>
  );
};

/** Mom's bedroom: king bed, giant TV, snack drawer. */
const MomRoom: React.FC<{ time: number; drawer?: number; children?: React.ReactNode }> = ({ time, drawer = 0, children }) => (
  <>
    <color attach="background" args={["#1a1426"]} />
    <ambientLight intensity={0.55} color="#ffe9f2" />
    <hemisphereLight args={["#ffd9ec", "#2a1a2a", 0.6]} />
    <directionalLight position={[6, 16, 14]} intensity={2} color="#ffe2c8" castShadow />
    <pointLight position={[0, 8, 0]} intensity={40} distance={24} color="#ffd59a" />
    <Box size={[26, 0.2, 20]} position={[0, -0.1, 0]} color="#d8c4e6" tex="carpet" rep={[4, 4]} />
    <Box size={[26, 12, 0.4]} position={[0, 6, -9]} color="#7a4fb0" tex="plaster" rep={[3, 2]} />
    <Box size={[0.4, 12, 20]} position={[-13, 6, 0]} color="#6c45a0" tex="plaster" rep={[3, 2]} />
    <Box size={[0.4, 12, 20]} position={[13, 6, 0]} color="#6c45a0" tex="plaster" rep={[3, 2]} />
    <TextPlane text="MOM'S ROOM 👑" position={[0, 10.2, -8.7]} width={6.4} height={1.3} color="#ffd700" bg="#2a1840" />
    {/* king bed */}
    <group position={[-4, 0, -4]}>
      <Box size={[8, 1.4, 8]} position={[0, 1.5, 0]} color="#c9a227" tex="wood" />
      <Box size={[8.2, 1, 7.6]} position={[0, 2.7, 0.2]} color="#f4f0ff" tex="shirt" />
      <Box size={[2.6, 0.7, 1.3]} position={[-2, 3.5, -2.9]} color="#ffffff" round={0.25} />
      <Box size={[2.6, 0.7, 1.3]} position={[2, 3.5, -2.9]} color="#ffffff" round={0.25} />
      <Box size={[8, 5, 0.5]} position={[0, 3.6, -4]} color="#c9a227" tex="wood" />
    </group>
    {/* 70 inch TV */}
    <group position={[7.5, 0, -8.4]}>
      <Box size={[7, 4, 0.3]} position={[0, 6, 0]} color="#0a0a0a" tex="none" />
      <mesh position={[0, 6, 0.17]}>
        <planeGeometry args={[6.6, 3.6]} />
        <meshBasicMaterial color={time % 2 < 1 ? "#2a7fff" : "#ff4fa0"} />
      </mesh>
      <TextPlane text="70 INCH 📺" position={[0, 8.4, 0.2]} width={3} height={0.6} color="#ffffff" bg="#0a0a0a" />
    </group>
    {/* snack drawer */}
    <group position={[8, 0, -3]}>
      <Box size={[3.6, 3, 2.4]} position={[0, 1.5, 0]} color="#8a5a32" tex="wood" />
      <group position={[0, 2.2, 1.2 + drawer * 1.8]}>
        <Box size={[3.2, 1, 2.2]} position={[0, 0, -1.1]} color="#a06a3a" tex="wood" />
        {drawer > 0.3
          ? ["#ff3b3b", "#ffd23f", "#3bc1ff", "#7dff8a"].map((c, i) => (
              <Box key={c} size={[0.6, 0.9, 0.3]} position={[-1.1 + i * 0.72, 0.7, -0.9]} color={c} tex="none" />
            ))
          : null}
      </group>
      <TextPlane text="SECRET SNACKS 🤫" position={[0, 3.5, 1.3]} width={3.2} height={0.6} color="#ffe14f" bg="#3a2410" />
    </group>
    {children}
  </>
);

const DAY = (text: string, color = "#ffe14f") => (ctx: ShotCtx) => (
  <BigLabel ctx={ctx} text={text} color={color} start={0} />
);

export const roomStory: Story = {
  id: "Room",
  title: "Go To Your Room",
  fps: 30,
  loop: true,
  voiceover: "vo/room.mp3",
  timings: [{ start: 0, end: 3.402 }, { start: 3.46, end: 4.981 }, { start: 5.062, end: 7.303 }, { start: 7.326, end: 10.112 }, { start: 10.182, end: 11.563 }, { start: 11.679, end: 14.547 }, { start: 14.721, end: 16.625 }, { start: 16.695, end: 18.541 }, { start: 18.61, end: 19.052 }, { start: 19.11, end: 22.14 }, { start: 22.187, end: 23.208 }, { start: 23.266, end: 25.461 }, { start: 25.577, end: 28.235 }],
  wordTimes: [[0, 0.128], [0.151, 0.279], [0.325, 0.662], [0.708, 0.94], [0.964, 1.115], [1.149, 1.173], [1.231, 1.416], [1.498, 1.672], [1.741, 1.846], [1.892, 1.939], [1.985, 2.09], [2.125, 2.368], [2.426, 2.577], [2.612, 2.752], [2.81, 2.949], [2.984, 3.402], [3.46, 3.564], [3.622, 3.773], [3.843, 3.994], [4.04, 4.11], [4.168, 4.354], [4.377, 4.586], [4.621, 4.644], [4.69, 4.981], [5.062, 5.399], [5.433, 5.515], [5.573, 5.7], [5.747, 5.991], [6.014, 6.339], [6.397, 6.455], [6.536, 6.745], [6.792, 7.082], [7.129, 7.303], [7.326, 7.825], [7.848, 7.941], [7.976, 8.057], [8.092, 8.115], [8.162, 8.557], [8.58, 8.696], [8.742, 8.986], [9.021, 9.091], [9.125, 9.23], [9.276, 9.474], [9.497, 9.752], [9.798, 10.112], [10.182, 10.658], [10.681, 10.774], [10.809, 10.89], [10.936, 10.959], [10.994, 11.563], [11.679, 12.202], [12.237, 12.271], [12.353, 12.457], [12.492, 12.515], [12.55, 12.585], [12.701, 13.189], [13.305, 13.432], [13.49, 13.792], [13.839, 13.955], [14.001, 14.048], [14.083, 14.175], [14.21, 14.547], [14.721, 14.86], [14.93, 14.953], [15.011, 15.313], [15.348, 15.487], [15.534, 15.603], [15.673, 15.836], [15.882, 15.975], [16.021, 16.079], [16.126, 16.196], [16.254, 16.625], [16.695, 16.799], [16.869, 16.892], [16.939, 17.078], [17.113, 17.159], [17.206, 17.275], [17.333, 17.519], [17.566, 17.716], [17.751, 17.856], [17.891, 18.065], [18.111, 18.25], [18.297, 18.541], [18.61, 19.052], [19.11, 19.319], [19.377, 19.609], [19.644, 19.899], [20.015, 20.34], [20.375, 20.549], [20.596, 21.107], [21.153, 21.281], [21.327, 21.583], [21.606, 21.815], [21.861, 22.14], [22.187, 22.349], [22.407, 22.697], [22.755, 22.918], [22.953, 23.208], [23.266, 23.429], [23.487, 23.673], [23.696, 23.847], [23.928, 24.16], [24.218, 24.485], [24.543, 24.752], [24.787, 24.892], [24.927, 24.973], [25.019, 25.112], [25.159, 25.461], [25.577, 25.739], [25.797, 25.96], [25.983, 26.041], [26.064, 26.134], [26.157, 26.529], [26.587, 26.819], [26.865, 26.912], [26.993, 27.19], [27.214, 27.283], [27.318, 27.411], [27.446, 27.678], [27.701, 27.725], [27.759, 28.235]],
  post: {
    hook: "Every Time Mom Says Go To Your Room, It Shrinks 📉",
    caption: "Every Time Mom Says Go To Your Room, It Shrinks 📉 #roblox #robloxstory #inthistown #mom #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "mom", "shorts"],
  },
  lines: [
    {
      text: "In this town, every time a mom says go to your room, your room gets smaller.",
      shot: {
        camera: { from: [0, 7, 16], to: [0.6, 6.2, 12.5], lookFrom: [0.5, 3.6, -1], fov: 48 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MOM} position={[2.5, 0, -1.5]} rotationY={-0.7} face="frown" time={time} armsForward={0.9} />
            <Character {...DURT} {...ME_TAG} position={[-2, 0, 0.8]} rotationY={0.7} face="sad" time={time + 2} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} name="Mom" nameColor="#d59bff" text="GO TO YOUR ROOM! 😤" start={0.02} />
            <BigLabel ctx={ctx} text="ROOM = SMALLER 📉" color="#ff8a5c" start={0.5} />
          </>
        ),
      },
    },
    {
      text: "My mom says it nine times a day.",
      shot: {
        camera: { from: [3, 5.2, 8.4], to: [2.8, 5, 7.6], lookFrom: [2.5, 4.4, -1.5], fov: 40 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MOM} position={[2.5, 0, -1.5]} rotationY={0} face="frown" time={time} armsForward={0.5 + 0.3 * Math.abs(Math.sin(time * 6))} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text={`x${Math.min(9, 1 + Math.floor(ctx.t * 12))} TODAY 😤`} color="#ffe14f" start={0} />,
      },
    },
    {
      text: "Monday, my bed stopped fitting. I sleep standing up.",
      shot: {
        camera: { from: [4, 8, 14], to: [3, 7.4, 12.5], lookFrom: [-1, 2.6, -5], fov: 46 },
        world: ({ time }) => (
          <ShrinkRoom s={0.7}>
            <Character {...DURT} {...ME_TAG} position={[0.6, 0, -4]} rotationY={0.2} face="blank" time={0} />
            <TextPlane text="Zzz 💤" position={[1.8, 6.6 + Math.sin(time * 3) * 0.2, -4]} width={2} height={0.7} color="#ffffff" bg="#2a2f45" />
          </ShrinkRoom>
        ),
        overlay: DAY("MONDAY 🛏️"),
      },
    },
    {
      text: "Tuesday, it was a closet. She charged me two hundred dollars rent.",
      shot: {
        camera: { from: [-3.5, 7.4, 11], to: [-3, 7, 10], lookFrom: [0, 3.2, -2.6], fov: 44 },
        world: () => (
          <ShrinkRoom s={0.4} rent>
            <Character {...DURT} {...ME_TAG} position={[0, 0, -2.6]} rotationY={0} face="sad" time={0} />
          </ShrinkRoom>
        ),
        overlay: (ctx) => (
          <>
            <BigLabel ctx={ctx} text="TUESDAY 🚪" color="#ffe14f" start={0} />
            <CurrencyCounter ctx={ctx} from={0} to={-200} label="RENT TO MOM" color="#ff5a5a" top={420} countStart={0.45} countEnd={0.85} />
          </>
        ),
      },
    },
    {
      text: "Wednesday, it was a shoebox.",
      shot: {
        camera: { from: [1.2, 5.6, 8], to: [1, 5, 7], lookFrom: [0, 1.6, 0.5], fov: 42 },
        world: () => (
          <ShrinkRoom s={0}>
            <Shoebox position={[0, 0, 1]} s={1.2} />
            <Character {...DURT} {...ME_TAG} position={[2.6, 0, -0.8]} rotationY={-0.7} face="shock" time={0} />
          </ShrinkRoom>
        ),
        overlay: DAY("WEDNESDAY 📦"),
      },
    },
    {
      text: "Thursday, I got a B minus. She yelled, Go to your room!",
      shot: {
        camera: { from: [9, 6.2, 10], to: [8.2, 5.8, 8.8], lookFrom: [9.5, 3.8, -3], fov: 44 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DURT} {...ME_TAG} position={[7.4, 0, -2.4]} rotationY={0.9} face="sad" time={time} />
            <Character {...MOM} position={[11, 0, -3]} rotationY={-1} face="frown" time={time + 1} armsForward={0.7} />
            <Paper position={[10.1, 3.5, -1.8]} rotation={[0, -0.9, 0]} text={"REPORT CARD\nMATH: B-"} size={[2, 1.3]} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => (
          <>
            <BigLabel ctx={ctx} text="THURSDAY 📝" color="#ffe14f" start={0} />
            {ctx.t > 0.45 ? <ChatBubble ctx={ctx} name="Mom" nameColor="#d59bff" text="GO TO YOUR ROOM! 😡" start={0.45} /> : null}
          </>
        ),
      },
    },
    {
      text: "So I did. But my room was in my pocket.",
      shot: {
        camera: { from: [-1.8, 5.4, 9.5], to: [-1.6, 5.2, 8.6], lookFrom: [-2, 3.6, 0], fov: 40 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...DURT} {...ME_TAG} position={[-2, 0, 0]} rotationY={0} face="neutral" time={time} armsForward={0.75} />
            <Shoebox position={[-2, 3.1, 1.5]} s={0.45} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "So I went to the only room that still fit me.",
      shot: {
        camera: { from: [0, 6, 17], to: [0, 6, 15], lookFrom: [0, 4, -4], fov: 50 },
        world: ({ time, dur }) => {
          const g = travel(time, { from: [0, 0, 9], to: [0, 0, 1.5], start: 0, end: dur * 0.9 });
          return (
            <MomRoom time={time}>
              <Character {...DURT} {...ME_TAG} {...g} face="evil" time={time} />
            </MomRoom>
          );
        },
      },
    },
    {
      text: "Hers.",
      shot: {
        camera: { from: [-1, 7.4, 13], to: [-1.4, 7, 12], lookFrom: [-4, 4, -4], fov: 46 },
        world: ({ time }) => (
          <MomRoom time={time}>
            <Character {...DURT} {...ME_TAG} position={[-4, 3.2, -2.6]} rotationY={0.1} face="grin" time={time} armsOut={0.9} />
          </MomRoom>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="NEW ROOM 👑" color="#ffd700" start={0.1} />,
      },
    },
    {
      text: "King size bed. Seventy inch TV. Her secret snack drawer.",
      shot: {
        camera: { from: [1.5, 6.2, 11], to: [3, 5.8, 9.5], lookFrom: [7, 4, -5], fov: 46 },
        world: ({ time, dur }) => (
          <MomRoom time={time} drawer={Math.min(1, Math.max(0, (time - dur * 0.62) / (dur * 0.2)))}>
            <Character {...DURT} {...ME_TAG} position={[4.6, 0, 0.6]} rotationY={0.9} face="grin" time={time} armsForward={time > dur * 0.65 ? 0.6 : 0} />
          </MomRoom>
        ),
      },
    },
    {
      text: "Then Grandma came over.",
      shot: {
        camera: { from: [-6, 6.4, 14], to: [-5, 6, 12.5], lookFrom: [0, 4, -1], fov: 46 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...GRANDMA} {...GRANDMA_TAG} position={[-1.5, 0, 0.5]} rotationY={0.5} face="frown" time={time} />
            <Character {...MOM} position={[2.5, 0, -1]} rotationY={-0.9} face="shock" time={time + 1} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "Mom talked back once. Grandma yelled, Go to your room!",
      shot: {
        camera: { from: [-3.6, 5.2, 10.4], to: [-3.2, 5.0, 9.6], lookFrom: [-1.5, 4.3, 0.5], fov: 40 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...GRANDMA} {...GRANDMA_TAG} position={[-1.5, 0, 0.5]} rotationY={0.6} face="frown" time={time} armsForward={time > 1.2 ? 0.9 : 0} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => (
          <>
            {ctx.t < 0.5 ? <ChatBubble ctx={ctx} name="Mom" nameColor="#d59bff" text="Mom, I'm an ADULT 🙄" start={0.02} top={420} /> : null}
            {ctx.t >= 0.5 ? <ChatBubble ctx={ctx} name="Grandma" nameColor="#ff9ad5" text="GO TO YOUR ROOM! 👵" start={0.5} top={420} /> : null}
            {ctx.t >= 0.5 ? <Flash ctx={ctx} at={0.55} /> : null}
          </>
        ),
      },
    },
    {
      text: "Mom lives in the shoebox now. I charge her two hundred a month.",
      shot: {
        camera: { from: [0.6, 5.2, 7.6], to: [0.4, 4.6, 6.6], lookFrom: [0, 1.6, 0.6], fov: 42 },
        world: ({ time }) => (
          <ShrinkRoom s={0}>
            <Shoebox position={[0, 0, 1]} s={1.3} label="MOM'S ROOM" />
            <Character {...MOM} position={[0, 0.15, 0.9]} rotationY={0} face="sad" time={time} scale={0.18} />
            <Character {...DURT} {...ME_TAG} position={[2.8, 0, -0.6]} rotationY={-0.6} face="grin" time={time} armsForward={0.6} />
            <Paper position={[2.1, 3.3, 0.5]} rotation={[-0.2, -0.6, 0]} text={"RENT\n$200 / MONTH"} size={[1.8, 1.2]} />
          </ShrinkRoom>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={200} label="RENT FROM MOM 😏" color="#7dff8a" countStart={0.5} countEnd={0.85} />,
      },
    },
  ],
};
