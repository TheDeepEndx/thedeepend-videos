import type React from "react";
import { ChatBubble, CurrencyCounter, Flash } from "../engine/Overlays";
import { between, clamp01, lerp, travel } from "../engine/motion";
import type { Story } from "../engine/types";
import { Character } from "../three/Character";
import { ObbySet, TownSet } from "../three/Sets";
import { ME, MAX } from "./cast";

const SIS = { skin: "#f2c79b", shirt: "#ff4fa8", pants: "#5a2a6a", hair: "long" as const, hairColor: "#f2d13a", name: "Lily_Zoom", nameColor: "#ff9ad5" };
const FLYER = { ...MAX, name: "Max_Flies" };
const BRO = { ...ME, cap: "#2fa84f", print: "lil bro", shirt: "#2f9e4f", pants: "#1e6b35", scale: 0.8 };
const OPEN = { from: [-16, 5, 30] as [number, number, number], look: [0, 4, 6] as [number, number, number] };

/** Ghost "future" preview: translucent copy one step ahead. */
const Vision: React.FC<{ time: number; on: number; position: [number, number, number]; rotationY?: number }> = ({ time, on, position, rotationY = 0 }) =>
  on > 0 ? <Character {...ME} position={position} rotationY={rotationY} face="smile" ghost={1} time={time} /> : null;

export const powersStory: Story = {
  id: "Powers",
  title: "The Most Useless Power",
  loop: true,
  voiceover: "vo/powers.mp3",
  timings: [{ start: 0, end: 4.714 }, { start: 5.666, end: 9.497 }, { start: 9.88, end: 13.061 }, { start: 13.758, end: 17.728 }, { start: 18.843, end: 20.526 }, { start: 20.77, end: 26.946 }, { start: 28.061, end: 32.717 }, { start: 33.227, end: 36.281 }, { start: 36.722, end: 39.392 }, { start: 40.089, end: 43.061 }, { start: 43.665, end: 45.905 }, { start: 46.289, end: 47.333 }, { start: 47.775, end: 50.968 }, { start: 51.119, end: 54.799 }],
  post: {
    hook: "In this town, every kid gets ONE superpower on their 13th birthday ⚡",
    caption: "Everyone laughed at my power… until the obby tournament 😳 #roblox #robloxstory #inthistown #obby #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "obby", "shorts"],
  },
  lines: [
    {
      text: "In this town, every kid gets one superpower on their 13th birthday.",
      shot: {
        camera: { from: OPEN.from, to: [-8, 5.5, 25], lookFrom: OPEN.look, lookTo: [2, 5, 6], fov: 46 },
        world: ({ time }) => (
          <TownSet time={time} hoop={false}>
            <Character {...SIS} position={[lerp(-24, 24, clamp01(time / 2.6)), 0, 9]} rotationY={Math.PI / 2} run walk={time * 22} walkAmount={1} time={time} />
            <Character {...FLYER} position={[4, 6 + Math.sin(time * 2) * 0.6, 4]} rotationY={-0.6} armsOut={0.9} face="grin" time={time} />
          </TownSet>
        ),
      },
    },
    {
      text: "My sister got super speed. My best friend got flight.",
      shot: {
        camera: { from: [-2, 5, 22], to: [2, 7, 20], lookFrom: [-2, 3, 8], lookTo: [4, 9, 6], fov: 48 },
        world: ({ time, dur }) => {
          const g = travel(time, { from: [-26, 0, 9], to: [-2, 0, 9], start: 0, end: dur * 0.4, run: true, face: 0.3 });
          return (
            <TownSet time={time} hoop={false}>
              <Character {...SIS} {...g} face="grin" time={time} />
              <Character {...FLYER} position={[4, lerp(1, 9, between(time, dur * 0.45, dur * 0.9)), 6]} rotationY={-0.3} armsOut={between(time, dur * 0.45, dur * 0.6)} rightArmUp={between(time, dur * 0.45, dur * 0.6) * 0.6} face="grin" time={time} />
            </TownSet>
          );
        },
      },
    },
    {
      text: "I got the power to see one second into the future.",
      shot: {
        camera: { from: [-5.4, 4.95, 17], to: [-5.7, 4.85, 15.2], lookFrom: [-6, 4.4, 10], fov: 40 },
        world: ({ time, dur }) => (
          <TownSet time={time} hoop={false}>
            <Character {...ME} position={[-6, 0, 10]} face="neutral" time={time} />
            <Vision time={time} on={between(time, dur * 0.5, dur * 0.7)} position={[-4.2, 0, 10.6]} rotationY={0.3} />
          </TownSet>
        ),
        blue: ({ t }) => (t > 0.5 ? 0.25 : 0),
      },
    },
    {
      text: "Everyone laughed. They called it the most useless power in town.",
      shot: {
        camera: { from: [-6, 6, 24], to: [-6, 5.4, 21], lookFrom: [-6, 4, 10], fov: 46 },
        world: ({ time }) => (
          <TownSet time={time} hoop={false}>
            <Character {...ME} position={[-6, 0, 10]} face="sad" time={time} headTilt={0.15} />
            <Character {...SIS} position={[-10, 0, 11.5]} rotationY={0.8} face="grin" laugh={1} time={time} />
            <Character {...FLYER} position={[-2, 0, 11.5]} rotationY={-0.8} face="grin" laugh={1} time={time + 0.3} />
          </TownSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Max_Flies" text="LOL one second?? 😂😂" start={0.35} />,
      },
    },
    {
      text: "Then the obby tournament happened.",
      minSec: 1.8,
      shot: {
        camera: { from: [0, 30, 40], to: [0, 18, 26], lookFrom: [0, 6, -20], lookTo: [0, 8, -30], fov: 50 },
        world: ({ time }) => <ObbySet time={time} />,
        overlay: (ctx) => <Flash ctx={ctx} at={0} />,
      },
    },
    {
      text: "100 players. Lava floors. Spinning blades. The winner gets 1 million Robux.",
      shot: {
        camera: { from: [10, 8, 18], to: [4, 9, 2], lookFrom: [0, 3, -4], lookTo: [0, 9, -40], fov: 50 },
        world: ({ time }) => (
          <>
            <ObbySet time={time} />
            {Array.from({ length: 8 }, (_, i) => (
              <Character
                key={i}
                {...[ME, SIS, FLYER, MAX][i % 4]}
                name={undefined}
                position={[-3 + (i % 4) * 2, 1 + Math.abs(Math.sin(time * 4 + i)) * 0.8, 8 + Math.floor(i / 4) * 2.5]}
                rotationY={Math.PI}
                run
                walk={time * 14 + i}
                walkAmount={0.6}
                time={time}
                scale={0.7}
              />
            ))}
          </>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={1000000} countStart={0.55} countEnd={0.95} color="#ffe14d" />,
      },
    },
    {
      text: "The speed kids slipped off the edges. The flyers hit the invisible ceiling.",
      shot: {
        camera: { from: [18, 10, 10], to: [16, 12, 2], lookFrom: [0, 3, -6], lookTo: [0, 8, -12], fov: 50 },
        world: ({ time, dur }) => {
          const fall = between(time, dur * 0.2, dur * 0.6);
          const bonk = between(time, dur * 0.55, dur * 0.75);
          return (
            <>
              <ObbySet time={time} />
              <Character {...SIS} name={undefined} position={[lerp(-2, 3.5, fall), 3 - fall * fall * 9, -4]} rotationY={Math.PI / 2} armsOut={fall} face="shock" time={time} />
              <Character {...FLYER} name={undefined} position={[2, 9 + bonk * 4 - between(time, dur * 0.75, dur) * 14, -12]} rotationY={Math.PI} armsOut={1} face={bonk > 0.5 ? "shock" : "grin"} time={time} />
            </>
          );
        },
      },
    },
    {
      text: "But I always knew exactly which platform would disappear next.",
      shot: {
        camera: { from: [-16, 12, -6], to: [-14, 13, -16], lookFrom: [2, 6, -16], lookTo: [-1, 7, -24], fov: 48 },
        world: ({ time, dur }) => {
          const v = between(time, dur * 0.35, dur * 0.65);
          const g = travel(time, { from: [5, 5, -14], to: [-2, 7, -24], start: dur * 0.1, end: dur * 0.6, run: true });
          return (
            <>
              <ObbySet time={time} vanish={[0, 0, v, 0, 0, 0]} />
              <Character {...ME} {...g} position={[g.position[0], g.position[1] + Math.sin(clamp01((time - dur * 0.1) / (dur * 0.5)) * Math.PI) * 2.5, g.position[2]]} face="smile" time={time} />
              <Vision time={time} on={time < dur * 0.35 ? 1 : 0} position={[-2, 7, -24]} />
            </>
          );
        },
        blue: 0.15,
      },
    },
    {
      text: "Final stage. Just me and my sister.",
      shot: {
        camera: { from: [0, 16, -25], to: [0, 14.5, -30], lookFrom: [0, 12, -46], fov: 46 },
        world: ({ time }) => (
          <>
            <ObbySet time={time} />
            <Character {...ME} position={[-1.8, 10.5, -44]} rotationY={Math.PI} face="neutral" time={time} />
            <Character {...SIS} position={[1.8, 10.5, -44]} rotationY={Math.PI} face="frown" time={time} />
          </>
        ),
      },
    },
    {
      text: "One second before the last jump, I saw her fall.",
      shot: {
        camera: { from: [13, 15, -33], to: [11, 14, -36], lookFrom: [2, 10, -46], fov: 44, shake: 0.03 },
        world: ({ time, dur }) => {
          const f = between(time, dur * 0.45, dur);
          return (
            <>
              <ObbySet time={time} />
              <Character {...SIS} position={[1.8 + f * 2.5, 10.5 - f * f * 6, -46 - f * 2]} rotationY={Math.PI / 2} armsOut={f} face="shock" ghost={time < dur * 0.45 ? 0 : 0.7} time={time} />
            </>
          );
        },
        blue: 0.35,
      },
    },
    {
      text: "So I grabbed her hand instead of the trophy.",
      shot: {
        camera: { from: [15, 13, -35], to: [13, 13, -38], lookFrom: [2.5, 10, -46], fov: 46 },
        world: ({ time, dur }) => {
          const pull = between(time, dur * 0.4, dur * 0.9);
          return (
            <>
              <ObbySet time={time} />
              <Character {...ME} position={[1.2, 10.5, -46]} rotationY={Math.PI / 2} armsForward={1} face="frown" time={time} />
              <Character {...SIS} position={[3.8, lerp(7.6, 10.5, pull), -46]} rotationY={-Math.PI / 2} rightArmUp={1 - pull * 0.6} face="shock" time={time} />
            </>
          );
        },
      },
    },
    {
      text: "We both lost.",
      minSec: 1.4,
      shot: {
        camera: { from: [0, 16, -32], to: [0, 18, -28], lookFrom: [0, 11, -46], fov: 50 },
        world: ({ time }) => (
          <>
            <ObbySet time={time} trophy={false} />
            <Character {...FLYER} name="Max_Flies 🏆" position={[0, 10.5, -47]} rotationY={0} rightArmUp={1} face="grin" time={time} />
            <Character {...ME} position={[-2.5, 10.5, -44]} face="sad" time={time} />
            <Character {...SIS} position={[2.5, 10.5, -44]} face="smile" time={time} />
          </>
        ),
      },
    },
    {
      text: "But the next day, every kid in town wanted my power.",
      shot: {
        camera: { from: [-6, 8, 26], to: [-6, 6, 19], lookFrom: [-6, 4, 10], fov: 46 },
        world: ({ time }) => (
          <TownSet time={time} hoop={false}>
            <Character {...ME} position={[-6, 0, 10]} face="grin" time={time} />
            {Array.from({ length: 6 }, (_, i) => {
              const a = (i / 6) * Math.PI * 1.4 - Math.PI * 0.2;
              return <Character key={i} {...[SIS, FLYER, MAX][i % 3]} name={undefined} shirt={["#ff4fa8", "#d6342f", "#4fe3ff", "#ffe14f", "#7dff4f", "#ff7a4f"][i]} position={[-6 + Math.cos(a) * 4.5, 0, 10 - Math.sin(a) * 3.5]} rotationY={Math.atan2(Math.cos(a) * -1, Math.sin(a))} rightArmUp={0.6 + Math.sin(time * 6 + i) * 0.3} face="grin" time={time + i} scale={0.85} />;
            })}
          </TownSet>
        ),
      },
    },
    {
      text: "Tomorrow is my little brother's 13th birthday. And…",
      shot: {
        camera: { from: [-6, 6, 18], to: OPEN.from, lookFrom: [-6, 3.5, 9], lookTo: OPEN.look, fov: 46 },
        world: ({ time }) => (
          <TownSet time={time} hoop={false}>
            <Character {...BRO} position={[-6, 0, 9]} face="grin" time={time} />
          </TownSet>
        ),
      },
    },
  ],
};
