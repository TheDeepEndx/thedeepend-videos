import { BannedPanel, ChatBubble, ClockHud, CurrencyCounter, Flash } from "../engine/Overlays";
import { between, travel } from "../engine/motion";
import type { Story } from "../engine/types";
import { Character, Dog } from "../three/Character";
import { CorridorSet, HotelExteriorSet, LobbySet, MansionSet, TownSet } from "../three/Sets";
import { BACON, RICH } from "./cast";

const JAKE = { ...BACON, name: "Jake_noob", nameColor: "#ffffff" };
const KING = { ...RICH, name: "RichKing", nameColor: "#ffe14d" };
const HOOK_CAM = { from: [0.4, 4.85, -1.6] as [number, number, number], look: [0, 4.6, -8] as [number, number, number] };

export const jakeStory: Story = {
  id: "Jake",
  title: "The Abandoned Hotel",
  loop: true,
  voiceover: "vo/jake.mp3",
  timings: [{ start: 0, end: 4.13 }, { start: 4.75, end: 8.7 }, { start: 9.63, end: 15.37 }, { start: 16.73, end: 24.05 }, { start: 25.11, end: 29.39 }, { start: 30.45, end: 37.02 }, { start: 38.04, end: 39.22 }, { start: 39.88, end: 43.6 }, { start: 44.31, end: 46.72 }, { start: 47.6, end: 50.43 }, { start: 51.36, end: 52.41 }, { start: 53.93, end: 55.75 }, { start: 56.97, end: 60.73 }, { start: 61.99, end: 63.64 }, { start: 64.58, end: 66.75 }, { start: 67.59, end: 69.62 }],
  post: {
    hook: "He begged a rich player for 100 Robux… it cost him everything 😨",
    caption: "He survived one night in the abandoned hotel… but at what cost? 😳 #roblox #robloxstory #robux #scary #fyp",
    tags: ["roblox", "robloxstory", "robux", "scary", "shorts"],
  },
  lines: [
    {
      text: "He begged a rich player for 100 Robux… and it cost him everything.",
      shot: {
        camera: { from: HOOK_CAM.from, to: [0.1, 4.8, -3.4], lookFrom: HOOK_CAM.look, fov: 40, shake: 0.02 },
        world: ({ time, dur }) => (
          <>
            <LobbySet time={time} red={time > dur * 0.55 ? 0.8 : 0.2} />
            <Character {...KING} name={undefined} position={[0, 0, -8]} crown={false} shades={false} face={time > dur * 0.55 ? "evil" : "smile"} glowEyes={between(time, dur * 0.55, dur * 0.8)} time={time} />
          </>
        ),
        red: ({ t }) => (t > 0.55 ? 0.5 : 0.1),
      },
    },
    {
      text: "There was once a Roblox player named Jake who had absolutely nothing.",
      shot: {
        camera: { from: [-8, 15, 50], to: [-1, 7, 26], lookFrom: [0, 5, -18], lookTo: [0, 4, 8], fov: 45 },
        world: ({ time, dur }) => {
          const g = travel(time, { from: [-12, 0, 9], to: [0, 0, 9], start: 0, end: dur });
          return (
            <TownSet time={time}>
              <Character {...JAKE} {...g} rotationY={0.9} face="sad" time={time} />
            </TownSet>
          );
        },
      },
    },
    {
      text: "His avatar was a bacon hair, he had zero Robux, and his only pet was a common dog.",
      shot: {
        camera: { from: [0.4, 4.95, 14.5], to: [2.4, 2.6, 15], lookFrom: [0.2, 4.6, 8], lookTo: [2.6, 1.4, 9], fov: 40 },
        world: ({ time }) => (
          <TownSet time={time} hoop={false}>
            <Character {...JAKE} name={undefined} position={[0, 0, 8]} face="sad" time={time} />
            <Dog position={[3, 0, 9]} rotationY={-0.4} time={time} />
          </TownSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={0} label="Jake's Robux" color="#ff6b6b" />,
      },
    },
    {
      text: "One day, he joined a rich player's server and saw someone with a mansion, expensive cars, and 500 million Robux.",
      shot: {
        camera: { from: [0, 32, 80], to: [0, 7, 34], lookFrom: [0, 10, -10], lookTo: [0, 5, 10], fov: 45 },
        world: ({ time }) => (
          <>
            <MansionSet time={time} />
            <Character {...KING} position={[0, 0, 16]} face="smile" time={time} />
          </>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={500000000} countStart={0.45} countEnd={0.92} color="#ffe14d" />,
      },
    },
    {
      text: "Jake walked up to him and asked, “Can you please donate me 100 Robux?”",
      shot: {
        camera: { from: [-2, 6, 36], to: [-1, 5.5, 30], lookFrom: [-1, 4, 18], fov: 42 },
        world: ({ time, dur }) => {
          const g = travel(time, { from: [-13, 0, 19.5], to: [-3, 0, 18.5], start: 0, end: dur * 0.45, face: 1.35 });
          return (
            <>
              <MansionSet time={time} />
              <Character {...KING} position={[3, 0, 17]} rotationY={-1.1} face="smile" time={time} />
              <Character {...JAKE} {...g} face="smile" time={time} />
            </>
          );
        },
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Jake_noob" text="Can you please donate me 100 Robux? 🙏" start={0.45} />,
      },
    },
    {
      text: "The rich player laughed and said, “I'll give you 10,000 Robux if you can survive one night in my abandoned hotel.”",
      shot: {
        camera: { from: [0.8, 5.2, 23.5], to: [0.4, 5.1, 22], lookFrom: [0, 4.8, 15], fov: 40, shake: 0.03 },
        world: ({ time, dur }) => (
          <>
            <MansionSet time={time} />
            <Character {...KING} name={undefined} position={[0, 0, 15]} face="grin" laugh={time < dur * 0.35 ? 1 : 0.15} time={time} />
          </>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="RichKing" nameColor="#ffe14d" text="10,000 Robux if you survive ONE night in my abandoned hotel 😈" start={0.3} />,
      },
    },
    {
      text: "Jake immediately accepted.",
      minSec: 1.5,
      shot: {
        camera: { from: [0.3, 4.95, 14.5], to: [0.3, 4.85, 13.2], lookFrom: [0, 4.4, 8], fov: 42 },
        world: ({ time, dur }) => (
          <>
            <MansionSet time={time} />
            <Character {...JAKE} name={undefined} position={[0, 0, 8]} face="grin" rightArmUp={between(time, 0, dur * 0.35)} time={time} />
          </>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Jake_noob" text="DEAL!!" start={0.15} />,
      },
    },
    {
      text: "He entered the hotel, and everything seemed normal until midnight.",
      shot: {
        camera: { from: [4, 5, 32], to: [1, 8, 18], lookFrom: [0, 6, 0], lookTo: [0, 14, -10], fov: 48 },
        world: ({ time, dur }) => {
          const g = travel(time, { from: [0, 0, 14], to: [0, 0, -7], start: 0, end: dur * 0.75 });
          return (
            <>
              <HotelExteriorSet time={time} doorOpen={between(time, dur * 0.1, dur * 0.45)} />
              <Character {...JAKE} {...g} time={time} />
            </>
          );
        },
        overlay: (ctx) => <ClockHud ctx={ctx} midnightAt={0.8} />,
      },
    },
    {
      text: "Suddenly, every door started opening by itself.",
      minSec: 2.8,
      shot: {
        camera: { from: [2.2, 6.2, 7], to: [1.4, 5.6, -1], lookFrom: [0, 4.5, -40], fov: 52, shake: 0.05 },
        world: ({ time, dur }) => (
          <>
            <CorridorSet time={time} open={Array.from({ length: 8 }, (_, i) => between(time, dur * (0.08 + i * 0.08), dur * (0.2 + i * 0.08)))} />
            <Character {...JAKE} name={undefined} position={[0, 0, -4]} rotationY={Math.PI} face="shock" time={time} />
          </>
        ),
        red: ({ t }) => t * 0.5,
      },
    },
    {
      text: "He ran downstairs and found the rich player standing in the lobby.",
      shot: {
        camera: { from: [-6, 14, 30], to: [-3, 9, 22], lookFrom: [4, 5, -6], lookTo: [0, 4, -6], fov: 48 },
        world: ({ time, dur }) => {
          const g = travel(time, { from: [14, 7.2, -20], to: [5, 0, 2], start: 0, end: dur * 0.6, run: true });
          const onStairs = g.position[2] < -12 ? 1 : Math.max(0, (g.position[2] + 12) / -8 + 1);
          return (
            <>
              <LobbySet time={time} />
              <Character {...KING} crown={false} position={[0, 0, -8]} face="neutral" time={time} />
              <Character {...JAKE} {...g} position={[g.position[0], 7.2 * Math.min(1, onStairs), g.position[2]]} face="shock" time={time} />
            </>
          );
        },
      },
    },
    {
      text: "But something was wrong.",
      minSec: 1.6,
      shot: {
        camera: { from: [0, 6, 14], to: [0, 5.4, 6], lookFrom: [0, 4.2, -8], fov: 44, shake: 0.03 },
        world: ({ time }) => (
          <>
            <LobbySet time={time} red={0.4} />
            <Character {...KING} crown={false} position={[0, 0, -8]} face="neutral" time={time} />
          </>
        ),
        red: 0.3,
      },
    },
    {
      text: "The rich player wasn't smiling anymore.",
      minSec: 1.8,
      shot: {
        camera: { from: [0, 4.8, -1.5], to: [0, 4.75, -3.4], lookFrom: [0, 4.6, -8], fov: 40 },
        world: ({ time }) => (
          <>
            <LobbySet time={time} red={0.7} />
            <Character {...KING} name={undefined} crown={false} shades={false} position={[0, 0, -8]} face="frown" time={time} />
          </>
        ),
        red: 0.55,
      },
    },
    {
      text: "He looked at Jake and said, “You weren't supposed to make it this far.”",
      shot: {
        camera: { from: [0.3, 4.8, -3.6], to: [0, 4.7, -5], lookFrom: [0, 4.6, -8], fov: 38, shake: 0.05 },
        world: ({ time, dur }) => (
          <>
            <LobbySet time={time} red={1} />
            <Character {...KING} name={undefined} crown={false} shades={false} position={[0, 0, -8]} face="evil" glowEyes={between(time, dur * 0.3, dur * 0.6)} time={time} />
          </>
        ),
        red: 0.9,
        overlay: (ctx) => <ChatBubble ctx={ctx} name="RichKing" nameColor="#ff4d4d" text="You weren't supposed to make it this far." start={0.3} />,
      },
    },
    {
      text: "Jake checked his Robux balance.",
      minSec: 1.8,
      shot: {
        camera: { from: [0, 4.95, 14], to: [0, 4.85, 12.6], lookFrom: [0, 4.2, 6], fov: 42 },
        world: ({ time }) => (
          <>
            <LobbySet time={time} red={0.5} />
            <Character {...JAKE} name={undefined} position={[0, 0, 6]} face="neutral" phone headTilt={0.25} time={time} />
          </>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={0} label="Balance" />,
      },
    },
    {
      text: "He had just received 10,000 Robux.",
      minSec: 2,
      shot: {
        camera: { from: [0, 4.9, 12.6], to: [0, 4.85, 11.6], lookFrom: [0, 4.4, 6], fov: 40 },
        world: ({ time, dur }) => (
          <>
            <LobbySet time={time} red={0.3} />
            <Character {...JAKE} name={undefined} position={[0, 0, 6]} face={time > dur * 0.45 ? "grin" : "neutral"} phone headTilt={0.15} time={time} />
          </>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={10000} countStart={0.1} countEnd={0.5} label="+10,000 received" color="#6bff8a" />,
      },
    },
    {
      text: "But his account was now permanently banned.",
      minSec: 2.4,
      shot: {
        camera: (ctx) => ({ from: [0, 4.9, 11.6], to: [0, 4.85, 10.6], lookFrom: [0, 4.4, 6], fov: 40, shake: ctx.t > 0.25 ? 0.08 : 0 }),
        world: ({ time, dur }) => (
          <>
            <LobbySet time={time} red={1} />
            <Character {...JAKE} name={undefined} position={[0, 0, 6]} face={time > dur * 0.25 ? "shock" : "grin"} phone time={time} />
          </>
        ),
        red: ({ t }) => (t > 0.25 ? 0.8 : 0.2),
        overlay: (ctx) => (
          <>
            <Flash ctx={ctx} at={0.25} />
            <BannedPanel ctx={ctx} start={0.25} />
          </>
        ),
      },
    },
  ],
};
