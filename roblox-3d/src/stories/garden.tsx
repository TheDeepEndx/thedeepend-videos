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
  timings: [{ start: 0, end: 2.821 }, { start: 2.914, end: 6.792 }, { start: 6.943, end: 8.591 }, { start: 8.719, end: 11.378 }, { start: 11.552, end: 15.452 }, { start: 16.265, end: 18.088 }, { start: 18.413, end: 20.213 }, { start: 20.816, end: 24.357 }, { start: 24.566, end: 26.006 }, { start: 26.331, end: 29.512 }, { start: 29.686, end: 33.251 }, { start: 33.425, end: 35.782 }, { start: 36.734, end: 40.263 }, { start: 40.391, end: 41.47 }],
  wordTimes: [[0, 0.174], [0.221, 0.36], [0.418, 0.824], [0.975, 1.138], [1.196, 1.463], [1.509, 1.579], [1.625, 1.823], [1.892, 2.078], [2.113, 2.229], [2.287, 2.403], [2.461, 2.821], [2.914, 3.053], [3.111, 3.135], [3.204, 3.32], [3.355, 3.425], [3.541, 3.924], [3.959, 4.214], [4.272, 4.354], [4.4, 4.47], [4.528, 4.807], [4.853, 5.248], [5.422, 5.492], [5.608, 6.002], [6.06, 6.269], [6.339, 6.792], [6.943, 7.059], [7.094, 7.233], [7.279, 7.361], [7.419, 7.581], [7.616, 8.092], [8.127, 8.197], [8.255, 8.591], [8.719, 8.835], [8.905, 9.079], [9.114, 9.311], [9.369, 9.694], [9.741, 9.927], [9.95, 10.031], [10.077, 10.321], [10.368, 10.426], [10.495, 10.739], [10.786, 11.053], [11.088, 11.378], [11.552, 11.703], [11.761, 11.9], [11.969, 12.596], [12.724, 12.805], [12.875, 13.049], [13.072, 13.119], [13.165, 13.398], [13.456, 13.525], [13.583, 13.839], [13.885, 14.257], [14.5, 14.686], [14.721, 14.826], [14.907, 15.058], [15.093, 15.452], [16.265, 16.381], [16.439, 16.613], [16.672, 16.95], [16.973, 17.066], [17.124, 17.438], [17.484, 17.589], [17.647, 18.088], [18.413, 18.541], [18.599, 18.959], [18.982, 19.226], [19.261, 19.353], [19.4, 19.679], [19.725, 20.213], [20.816, 20.944], [21.014, 21.234], [21.269, 21.316], [21.35, 21.455], [21.513, 21.78], [21.826, 22.117], [22.186, 22.848], [23.092, 23.243], [23.359, 23.626], [23.661, 23.707], [23.754, 23.846], [23.916, 24.357], [24.566, 24.717], [24.764, 25.042], [25.1, 25.379], [25.449, 25.611], [25.646, 26.006], [26.331, 26.424], [26.517, 26.877], [26.923, 27.109], [27.19, 27.504], [27.573, 27.747], [27.794, 28.142], [28.189, 28.293], [28.328, 28.398], [28.432, 28.723], [28.758, 28.85], [28.897, 29.234], [29.28, 29.512], [29.686, 29.826], [29.895, 30.313], [30.337, 30.464], [30.522, 30.824], [30.882, 31.138], [31.172, 31.602], [31.718, 31.846], [31.915, 32.043], [32.101, 32.206], [32.252, 32.345], [32.391, 32.763], [32.809, 33.251], [33.425, 33.703], [33.773, 34.168], [34.237, 34.516], [34.586, 35.05], [35.329, 35.782], [36.734, 36.85], [36.908, 37.128], [37.198, 37.593], [37.639, 37.709], [37.779, 38.104], [38.15, 38.44], [38.487, 38.789], [38.823, 38.928], [38.974, 39.23], [39.253, 39.299], [39.346, 39.427], [39.497, 39.764], [39.799, 40.263], [40.391, 40.577], [40.646, 40.855], [40.902, 41.47]],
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
