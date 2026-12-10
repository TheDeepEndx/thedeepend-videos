import { ChatBubble, ClockHud, CurrencyCounter, Flash } from "../engine/Overlays";
import { travel } from "../engine/motion";
import type { Story } from "../engine/types";
import { Character } from "../three/Character";
import { GardenSet } from "../three/Sets";
import { ME } from "./cast";

const RYAN = { skin: "#d9a066", shirt: "#f08a24", pants: "#3a2a1a", hair: "slick" as const, hairColor: "#3b2314" };
const TAG = { name: "Ryan_Gardens", nameColor: "#ffb36b" };
const OPEN = { from: [-10, 12, 30] as [number, number, number], look: [0, 3, 0] as [number, number, number] };

export const gardenStory: Story = {
  id: "Garden",
  title: "The Golden Moon Flower",
  loop: true,
  voiceover: "vo/garden.mp3",
  timings: [{ start: 0, end: 3.274 }, { start: 3.715, end: 8.22 }, { start: 8.661, end: 10.6 }, { start: 11.413, end: 14.338 }, { start: 15.035, end: 19.784 }, { start: 20.596, end: 22.593 }, { start: 22.976, end: 25.008 }, { start: 25.391, end: 29.292 }, { start: 29.676, end: 31.301 }, { start: 32.416, end: 35.852 }, { start: 36.363, end: 40.705 }, { start: 41.216, end: 44.478 }, { start: 45.082, end: 49.226 }, { start: 49.377, end: 50.341 }],
  post: {
    hook: "In this town, your garden is worth more than your house 🌻",
    caption: "My best friend stole my rarest plant… but karma hit back 😳 #roblox #robloxstory #inthistown #karma #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "garden", "shorts"],
  },
  lines: [
    {
      text: "In this town, your garden is worth more than your house.",
      shot: {
        camera: { from: OPEN.from, to: [-4, 7, 16], lookFrom: OPEN.look, lookTo: [0, 3, 0], fov: 46 },
        world: ({ time }) => (
          <>
            <GardenSet time={time} />
            <Character {...ME} position={[-2.5, 0.5, 1.5]} rotationY={0.6} face="smile" time={time} />
          </>
        ),
      },
    },
    {
      text: "And I had the rarest plant in the whole game: a golden moon flower.",
      shot: {
        camera: { from: [2.2, 5.6, 12], to: [1.4, 5, 9], lookFrom: [0, 3.4, 0], fov: 42 },
        world: ({ time }) => <GardenSet time={time} />,
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Item" nameColor="#ffe14d" text="🌟 Golden Moon Flower — Rarity: 1 in 1,000,000" start={0.45} />,
      },
    },
    {
      text: "It took me 100 days to grow.",
      minSec: 1.8,
      shot: {
        camera: { from: [-8, 6, 12], to: [-6, 5, 10], lookFrom: [0, 2.5, 0], fov: 46 },
        world: ({ time }) => (
          <>
            <GardenSet time={time} />
            <Character {...ME} position={[-2.5, 0.5, 1.5]} rotationY={0.9} armsForward={0.6 + Math.sin(time * 3) * 0.1} face="smile" time={time} />
          </>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={1} to={100} label="days" countStart={0.05} countEnd={0.85} />,
      },
    },
    {
      text: "My best friend Ryan helped me water it every single night.",
      shot: {
        camera: { from: [0, 6.2, 16], to: [0, 5.8, 14], lookFrom: [0, 4.4, 1], fov: 46 },
        world: ({ time }) => (
          <>
            <GardenSet time={time} />
            <Character {...ME} position={[-2.5, 0.5, 1.5]} rotationY={0.7} face="smile" time={time} />
            <Character {...RYAN} {...TAG} position={[2.5, 0.5, 1.5]} rotationY={-0.7} armsForward={0.6} face="grin" time={time} />
          </>
        ),
      },
    },
    {
      text: "On day 99, he asked to borrow my garden key. Just for one night.",
      shot: {
        camera: { from: [1.8, 5.6, 13], to: [2.0, 5.6, 11.5], lookFrom: [2.5, 5.2, 1.5], fov: 40 },
        world: ({ time }) => (
          <>
            <GardenSet time={time} />
            <Character {...RYAN} position={[2.5, 0.5, 1.5]} rotationY={-0.25} face="smile" time={time} rightArmUp={0.3} />
          </>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Ryan_Gardens" nameColor="#ffb36b" text="can I borrow your garden key? just tonight 🙏" start={0.4} />,
      },
    },
    {
      text: "The next morning, my flower was gone.",
      shot: {
        camera: { from: [2, 5.5, 11], to: [1.2, 5.2, 9], lookFrom: [-1, 3.6, 1.2], fov: 44, shake: 0.02 },
        world: ({ time }) => (
          <>
            <GardenSet time={time} flower="none" />
            <Character {...ME} position={[-2.2, 0.5, 2.2]} rotationY={0.5} face="shock" time={time} />
          </>
        ),
        overlay: (ctx) => <Flash ctx={ctx} at={0} />,
      },
    },
    {
      text: "And Ryan's garden was glowing gold.",
      minSec: 2,
      shot: {
        camera: { from: [4, 7, 12], to: [10, 6.5, 8], lookFrom: [12, 3, -2], lookTo: [16, 3, -4], fov: 46 },
        world: ({ time }) => (
          <>
            <GardenSet time={time} flower="gold" flowerPos={[16, 0.5, -4]} rivalGold={1} />
            <Character {...RYAN} {...TAG} position={[13, 0.5, -1]} rotationY={0.4} face="grin" time={time} />
          </>
        ),
      },
    },
    {
      text: "He sold it for 5 million coins… and laughed in my face.",
      shot: {
        camera: { from: [13.6, 5.6, 11], to: [13.3, 5.6, 9.5], lookFrom: [13, 5.2, -1], fov: 40 },
        world: ({ time, dur }) => (
          <>
            <GardenSet time={time} flower="gold" flowerPos={[16, 0.5, -4]} rivalGold={1} />
            <Character {...RYAN} position={[13, 0.5, -1]} rotationY={0} face="grin" laugh={time > dur * 0.55 ? 1 : 0} time={time} />
          </>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={5000000} countStart={0.1} countEnd={0.5} color="#ffe14d" />,
      },
    },
    {
      text: "But Ryan forgot one thing.",
      minSec: 1.6,
      shot: {
        camera: { from: [-2.2, 5.4, 8.6], to: [-2.2, 5.35, 7.6], lookFrom: [-2.2, 5.05, 2.2], fov: 38 },
        world: ({ time }) => (
          <>
            <GardenSet time={time} flower="none" />
            <Character {...ME} position={[-2.2, 0.5, 2.2]} face="evil" time={time} />
          </>
        ),
      },
    },
    {
      text: "A golden moon flower only blooms for the person who planted it.",
      shot: {
        camera: { from: [18, 5, 6], to: [17, 4.5, 2], lookFrom: [16, 3.5, -4], fov: 42 },
        world: ({ time }) => <GardenSet time={time} flower="gold" flowerPos={[16, 0.5, -4]} rivalGold={1} />,
      },
    },
    {
      text: "At midnight, his flower turned black… and so did his entire garden.",
      shot: {
        camera: { from: [8, 9, 10], to: [10, 7, 6], lookFrom: [16, 2.5, -4], fov: 48, shake: 0.03 },
        world: ({ time, dur }) => {
          const dead = time > dur * 0.4 ? 1 : 0;
          return (
            <>
              <GardenSet time={time} flower={dead ? "black" : "gold"} flowerPos={[16, 0.5, -4]} rivalGold={1} rivalDead={dead} />
              <Character {...RYAN} {...TAG} position={[12.5, 0.5, -0.5]} rotationY={0.6} face={dead ? "shock" : "grin"} time={time} />
            </>
          );
        },
        overlay: (ctx) => (
          <>
            <ClockHud ctx={ctx} midnightAt={0.35} />
            <Flash ctx={ctx} at={0.4} />
          </>
        ),
        red: ({ t }) => (t > 0.4 ? 0.45 : 0),
      },
    },
    {
      text: "Every seed. Every coin. Gone.",
      minSec: 2,
      shot: {
        camera: { from: [13.5, 5.6, 11], to: [13.3, 5.6, 9.6], lookFrom: [13, 5.2, -1], fov: 40 },
        world: ({ time }) => (
          <>
            <GardenSet time={time} flower="black" flowerPos={[16, 0.5, -4]} rivalGold={1} rivalDead={1} />
            <Character {...RYAN} position={[13, 0.5, -1]} face="sad" time={time} />
          </>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={5000000} to={0} countStart={0.1} countEnd={0.6} color="#ff6b6b" />,
        red: 0.3,
      },
    },
    {
      text: "The next morning, a tiny golden sprout was growing in my garden again.",
      shot: {
        camera: { from: [3, 4.2, 11], to: [2, 3.6, 8.5], lookFrom: [-1, 2.4, 0.8], fov: 44 },
        world: ({ time, dur }) => {
          const g = travel(time, { from: [-7, 0.5, -2.5], to: [-2.2, 0.5, -1], start: dur * 0.25, end: dur * 0.8, face: 0.6 });
          return (
            <>
              <GardenSet time={time} flower="sprout" />
              <Character {...ME} {...g} face="grin" time={time} />
            </>
          );
        },
      },
    },
    {
      text: "And that's why…",
      minSec: 1.2,
      shot: {
        camera: { from: [-6, 8, 20], to: OPEN.from, lookFrom: [0, 2.5, 0], lookTo: OPEN.look, fov: 46 },
        world: ({ time }) => (
          <>
            <GardenSet time={time} />
            <Character {...ME} position={[-2.5, 0.5, 1.5]} rotationY={0.6} face="smile" time={time} />
          </>
        ),
      },
    },
  ],
};
