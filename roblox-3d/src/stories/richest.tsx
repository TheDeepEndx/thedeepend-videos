import { BannedPanel, ChatBubble, ClockHud, CurrencyCounter, Flash } from "../engine/Overlays";
import { between, travel } from "../engine/motion";
import type { Story } from "../engine/types";
import { Character } from "../three/Character";
import { InteriorSet, MansionSet, TownSet } from "../three/Sets";
import { ME, RICH } from "./cast";

const TYLER = { ...RICH, name: "Tyler_Rich", nameColor: "#ffe14d" };
const MY_NAME = "inthistown_kid";
const NAMES = [MY_NAME, "noob_2014", "lilyy_x", "BaconBoi", "Sam_Plays", "zoe_xo", "maxwell77", "ItzJordan", "kai_ninja"];
const OPEN = { from: [0, 30, 78] as [number, number, number], look: [0, 10, -10] as [number, number, number] };

export const richestStory: Story = {
  id: "Richest",
  title: "The Richest Kid In Town",
  loop: true,
  voiceover: "vo/richest.mp3",
  timings: [{ start: 0, end: 2.601 }, { start: 2.775, end: 4.342 }, { start: 4.423, end: 7.465 }, { start: 7.581, end: 9.497 }, { start: 9.625, end: 12.864 }, { start: 12.946, end: 15.059 }, { start: 15.175, end: 17.148 }, { start: 17.276, end: 19.633 }, { start: 19.726, end: 21.514 }, { start: 21.572, end: 23.244 }, { start: 23.325, end: 25.276 }, { start: 25.403, end: 27.342 }, { start: 27.435, end: 29.455 }, { start: 29.734, end: 30.233 }, { start: 30.477, end: 33.542 }, { start: 33.786, end: 34.691 }],
  wordTimes: [[0, 0.209], [0.255, 0.383], [0.441, 0.72], [0.743, 0.813], [0.871, 1.138], [1.173, 1.335], [1.37, 1.44], [1.498, 1.741], [1.776, 1.846], [1.881, 2.159], [2.194, 2.601], [2.775, 2.914], [2.961, 3.17], [3.204, 3.413], [3.437, 3.553], [3.599, 3.75], [3.785, 3.878], [3.924, 4.342], [4.423, 4.528], [4.574, 4.69], [4.725, 4.748], [4.807, 5.201], [5.236, 5.283], [5.364, 5.573], [5.596, 5.898], [5.933, 6.177], [6.2, 6.327], [6.374, 6.525], [6.594, 6.861], [6.908, 7.465], [7.581, 7.639], [7.721, 7.825], [7.848, 8.139], [8.185, 8.591], [8.649, 8.719], [8.766, 8.789], [8.835, 9.114], [9.16, 9.497], [9.625, 9.834], [9.868, 10.066], [10.089, 10.368], [10.426, 10.681], [10.728, 10.809], [10.89, 11.425], [11.459, 11.796], [11.843, 11.901], [11.959, 12.156], [12.191, 12.272], [12.33, 12.864], [12.946, 13.073], [13.12, 13.549], [13.596, 13.654], [13.723, 13.863], [13.886, 13.909], [13.967, 14.199], [14.234, 14.455], [14.49, 14.571], [14.617, 15.059], [15.175, 15.291], [15.349, 15.627], [15.651, 15.86], [15.906, 16.254], [16.312, 16.51], [16.568, 16.672], [16.73, 17.148], [17.276, 17.706], [17.729, 17.833], [17.88, 17.903], [17.961, 18.263], [18.309, 18.542], [18.6, 18.89], [18.913, 18.971], [19.041, 19.633], [19.726, 20.004], [20.051, 20.225], [20.283, 20.585], [20.631, 20.724], [20.794, 21.003], [21.049, 21.514], [21.572, 21.699], [21.769, 21.874], [21.955, 22.129], [22.152, 22.257], [22.303, 22.384], [22.419, 22.489], [22.559, 22.803], [22.861, 23.244], [23.325, 23.441], [23.523, 23.546], [23.604, 23.755], [23.79, 23.813], [23.848, 24.405], [24.428, 24.521], [24.567, 24.974], [25.02, 25.276], [25.403, 25.519], [25.554, 25.74], [25.798, 26.123], [26.158, 26.495], [26.518, 26.773], [26.808, 26.901], [26.959, 27.342], [27.435, 27.586], [27.632, 27.725], [27.772, 28.05], [28.085, 28.213], [28.236, 28.283], [28.317, 28.387], [28.434, 28.573], [28.608, 28.689], [28.747, 29.13], [29.188, 29.455], [29.734, 30.233], [30.477, 30.651], [30.709, 31.023], [31.092, 31.266], [31.336, 31.568], [31.591, 31.708], [31.766, 31.789], [31.87, 32.033], [32.079, 32.242], [32.276, 32.404], [32.462, 32.776], [32.81, 32.996], [33.054, 33.542], [33.786, 34.691]],
  post: {
    hook: "In this town, the richest kid is always the biggest thief 💰",
    caption: "He scammed every kid in town… until I found his secret room 😳 #roblox #robloxstory #inthistown #karma #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "karma", "shorts"],
  },
  lines: [
    {
      text: "In this town, the richest kid is always the biggest thief.",
      shot: {
        camera: { from: OPEN.from, to: [0, 9, 38], lookFrom: OPEN.look, lookTo: [0, 5, 10], fov: 46 },
        world: ({ time }) => (
          <>
            <MansionSet time={time} />
            <Character {...TYLER} position={[0, 0, 17]} face="smile" time={time} />
          </>
        ),
      },
    },
    {
      text: "For three years, that kid was Tyler.",
      shot: {
        camera: { from: [0.8, 5.3, 26.5], to: [0.3, 5.2, 24.5], lookFrom: [0, 4.9, 17], fov: 40 },
        world: ({ time }) => (
          <>
            <MansionSet time={time} />
            <Character {...TYLER} position={[0, 0, 17]} face="grin" laugh={between(time, 0.6, 0.9) * 0.8} time={time} />
          </>
        ),
      },
    },
    {
      text: "He had a mansion, a gold sports car, and 2 million Robux.",
      shot: {
        camera: { from: [-24, 7, 30], to: [-8, 6, 30], lookFrom: [0, 6, -6], lookTo: [6, 4, 0], fov: 50 },
        world: ({ time }) => (
          <>
            <MansionSet time={time} />
            <Character {...TYLER} position={[7.5, 0, 3]} rotationY={-0.6} face="smile" time={time} rightArmUp={0.35} />
          </>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={2000000} countStart={0.45} countEnd={0.9} color="#ffe14d" />,
      },
    },
    {
      text: "I had 12 Robux and a broken bike.",
      shot: {
        camera: { from: [-5, 4.9, 17], to: [-5.6, 4.8, 15.4], lookFrom: [-6, 4.2, 10], fov: 42 },
        world: ({ time }) => (
          <TownSet time={time} hoop={false}>
            <Character {...ME} position={[-6, 0, 10]} face="sad" time={time} headTilt={0.12} />
          </TownSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={12} countStart={0.1} countEnd={0.4} color="#ff6b6b" />,
      },
    },
    {
      text: "One night, Tyler offered me 500 Robux to watch his mansion.",
      shot: {
        camera: { from: [-1, 6, 31], to: [-0.5, 5.4, 27], lookFrom: [0, 4, 17], fov: 44 },
        world: ({ time, dur }) => {
          const g = travel(time, { from: [-9, 0, 21], to: [-2.6, 0, 18.5], start: 0, end: dur * 0.45, face: 1.2 });
          return (
            <>
              <MansionSet time={time} />
              <Character {...TYLER} position={[2.4, 0, 17.5]} rotationY={-1.1} face="smile" time={time} rightArmUp={time > dur * 0.5 ? 0.3 : 0} />
              <Character {...ME} name={MY_NAME} {...g} face="neutral" time={time} />
            </>
          );
        },
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Tyler_Rich" nameColor="#ffe14d" text="watch my mansion tonight. 500 Robux 😎" start={0.45} />,
      },
    },
    {
      text: "At midnight, I heard a noise behind his fridge.",
      shot: {
        camera: { from: [-2, 6.5, 8], to: [2, 5.6, 4], lookFrom: [9.6, 3.6, -8.5], fov: 46, shake: 0.02 },
        world: ({ time, dur }) => (
          <>
            <InteriorSet time={time} lightsOn={0.45} outsideParty={0} fridgeSlide={time > dur * 0.6 ? Math.abs(Math.sin(time * 40)) * 0.015 : 0} />
            <Character {...ME} position={[2, 0, 0]} rotationY={2.4} face={time > dur * 0.6 ? "shock" : "neutral"} time={time} />
          </>
        ),
        overlay: (ctx) => <ClockHud ctx={ctx} midnightAt={0.35} />,
        blue: 0.3,
      },
    },
    {
      text: "The fridge slid open… all by itself.",
      shot: {
        camera: { from: [5, 5.4, 2], to: [7, 5, -1.5], lookFrom: [9.8, 3.8, -9.5], fov: 46, shake: 0.03 },
        world: ({ time, dur }) => <InteriorSet time={time} lightsOn={0.4} outsideParty={0} fridgeSlide={between(time, dur * 0.25, dur * 0.85)} wallNames={NAMES} />,
        red: ({ t }) => t * 0.4,
      },
    },
    {
      text: "Inside was a secret room, covered in usernames.",
      shot: {
        camera: { from: [9.4, 4.6, -1], to: [9.5, 4.6, -4.5], lookFrom: [9.6, 4.4, -9.4], fov: 48 },
        world: ({ time }) => <InteriorSet time={time} lightsOn={0.4} outsideParty={0} fridgeSlide={1} wallNames={NAMES} />,
        red: 0.3,
      },
    },
    {
      text: "Every kid Tyler had ever scammed.",
      minSec: 2,
      shot: {
        camera: { from: [8.4, 4.6, -6], to: [10.6, 4.8, -6], lookFrom: [8.6, 4.6, -9.4], lookTo: [10.6, 4.6, -9.4], fov: 42 },
        world: ({ time }) => <InteriorSet time={time} lightsOn={0.4} outsideParty={0} fridgeSlide={1} wallNames={NAMES} />,
        red: 0.35,
      },
    },
    {
      text: "And my name was at the very top.",
      minSec: 2,
      shot: {
        camera: { from: [8.7, 5.8, -6.4], to: [8.6, 5.8, -7.6], lookFrom: [8.55, 5.8, -9.4], fov: 36, shake: 0.02 },
        world: ({ time }) => <InteriorSet time={time} lightsOn={0.4} outsideParty={0} fridgeSlide={1} wallNames={NAMES} />,
        red: 0.55,
      },
    },
    {
      text: "So I took a screenshot… and reported him.",
      shot: {
        camera: { from: [2, 4.9, 6.5], to: [2, 4.8, 5], lookFrom: [2, 4.2, 0], fov: 40 },
        world: ({ time }) => (
          <>
            <InteriorSet time={time} lightsOn={0.5} outsideParty={0} fridgeSlide={1} wallNames={NAMES} />
            <Character {...ME} position={[2, 0, 0]} rotationY={0.2} face="frown" phone time={time} />
          </>
        ),
        overlay: (ctx) => (
          <>
            <Flash ctx={ctx} at={0.35} />
            <ChatBubble ctx={ctx} name="System" nameColor="#6bff8a" text="Report sent ✅" start={0.65} />
          </>
        ),
      },
    },
    {
      text: "The next morning, Tyler's account was gone.",
      shot: {
        camera: { from: [0.3, 4.9, 23], to: [0, 4.8, 21.8], lookFrom: [0, 4.5, 17], fov: 40, shake: 0.04 },
        world: ({ time }) => (
          <>
            <MansionSet time={time} lightsOn={0.3} />
            <Character {...TYLER} position={[0, 0, 17]} face="shock" time={time} />
          </>
        ),
        overlay: (ctx) => <BannedPanel ctx={ctx} start={0.3} title="ACCOUNT DELETED" sub="Reason: Scamming" />,
        red: ({ t }) => (t > 0.3 ? 0.4 : 0),
      },
    },
    {
      text: "And his mansion went to the kid who reported him.",
      shot: {
        camera: { from: [0, 22, 64], to: [0, 7, 32], lookFrom: [0, 10, -10], lookTo: [0, 4.5, 17], fov: 46 },
        world: ({ time }) => (
          <>
            <MansionSet time={time} />
            <Character {...ME} crown position={[0, 0, 17]} face="grin" time={time} armsOut={0.4} />
          </>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={12} to={2000000} countStart={0.3} countEnd={0.8} color="#6bff8a" />,
      },
    },
    {
      text: "Me.",
      minSec: 1,
      shot: {
        camera: { from: [0.4, 4.95, 22.4], to: [0.2, 4.9, 21.4], lookFrom: [0, 4.6, 17], fov: 40 },
        world: ({ time }) => (
          <>
            <MansionSet time={time} />
            <Character {...ME} crown position={[0, 0, 17]} face="wink" time={time} />
          </>
        ),
      },
    },
    {
      text: "But nobody ever asked how I knew where that secret door was…",
      pause: 0.3,
      shot: {
        camera: { from: [0.2, 4.8, 21.4], to: [0, 4.7, 20.2], lookFrom: [0, 4.6, 17], fov: 38 },
        world: ({ time, dur }) => (
          <>
            <MansionSet time={time} lightsOn={0.5} />
            <Character {...ME} crown position={[0, 0, 17]} face={time > dur * 0.5 ? "evil" : "neutral"} glowEyes={between(time, dur * 0.55, dur * 0.85)} time={time} />
          </>
        ),
        red: ({ t }) => (t > 0.5 ? 0.6 : 0.1),
      },
    },
    {
      text: "Because…",
      minSec: 1.1,
      shot: {
        camera: { from: [0, 12, 46], to: OPEN.from, lookFrom: [0, 6, 6], lookTo: OPEN.look, fov: 46 },
        world: ({ time }) => (
          <>
            <MansionSet time={time} />
            <Character {...TYLER} position={[0, 0, 17]} face="smile" time={time} />
          </>
        ),
      },
    },
  ],
};
