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
  timings: [{ start: 0, end: 3.576 }, { start: 3.75, end: 7.082 }, { start: 7.198, end: 11.599 }, { start: 11.808, end: 17.833 }, { start: 18.217, end: 21.85 }, { start: 22.025, end: 27.585 }, { start: 27.985, end: 29.425 }, { start: 29.668, end: 32.629 }, { start: 33.012, end: 35.218 }, { start: 35.462, end: 38.411 }, { start: 38.689, end: 39.827 }, { start: 40.001, end: 41.859 }, { start: 42.033, end: 45.272 }, { start: 45.597, end: 47.211 }, { start: 47.42, end: 49.37 }, { start: 49.498, end: 51.576 }],
  wordTimes: [[0, 0.116], [0.174, 0.395], [0.418, 0.441], [0.499, 0.673], [0.708, 0.964], [1.01, 1.103], [1.173, 1.277], [1.312, 2.113], [2.136, 2.299], [2.357, 2.415], [2.461, 2.74], [2.786, 2.879], [2.949, 3.576], [3.75, 3.924], [3.959, 4.063], [4.133, 4.319], [4.354, 4.377], [4.435, 4.841], [4.888, 5.132], [5.178, 5.375], [5.422, 5.666], [5.689, 5.782], [5.828, 5.933], [6.002, 6.583], [6.641, 7.082], [7.198, 7.372], [7.43, 7.779], [7.837, 7.93], [7.988, 8.011], [8.069, 8.348], [8.394, 8.638], [8.673, 8.754], [8.812, 8.928], [8.975, 9.265], [9.334, 9.857], [9.903, 10.043], [10.089, 10.17], [10.217, 10.391], [10.449, 10.6], [10.646, 10.751], [10.786, 10.809], [10.855, 11.123], [11.158, 11.599], [11.808, 12.005], [12.04, 12.353], [12.47, 12.551], [12.621, 12.853], [12.888, 12.911], [12.957, 13.12], [13.155, 13.433], [13.456, 13.747], [13.805, 13.909], [13.979, 14.153], [14.223, 14.467], [14.49, 14.594], [14.629, 14.652], [14.699, 15.163], [15.198, 15.697], [15.732, 16.138], [16.173, 16.324], [16.394, 16.603], [16.638, 17.148], [17.206, 17.833], [18.217, 18.46], [18.484, 18.704], [18.739, 18.82], [18.855, 18.913], [18.971, 19.064], [19.099, 19.169], [19.227, 19.587], [19.865, 20.004], [20.063, 20.132], [20.179, 20.422], [20.446, 20.713], [20.736, 20.817], [20.875, 20.98], [21.003, 21.85], [22.025, 22.152], [22.21, 22.361], [22.396, 22.617], [22.675, 22.918], [22.953, 23.023], [23.081, 23.417], [23.545, 23.719], [23.754, 23.882], [23.917, 23.998], [24.044, 24.59], [24.648, 25.031], [25.078, 25.147], [25.194, 25.263], [25.31, 25.426], [25.472, 25.914], [25.972, 26.123], [26.157, 26.32], [26.343, 26.39], [26.436, 26.517], [26.575, 26.982], [27.028, 27.585], [27.985, 28.31], [28.333, 28.774], [28.821, 29.425], [29.668, 29.773], [29.831, 30.052], [30.075, 30.144], [30.203, 30.644], [30.679, 30.818], [30.876, 31.178], [31.224, 31.456], [31.503, 31.781], [31.84, 32.048], [32.107, 32.629], [33.012, 33.384], [33.407, 33.593], [33.627, 33.802], [33.86, 34.15], [34.196, 34.452], [34.498, 34.591], [34.649, 35.218], [35.462, 35.566], [35.636, 35.81], [35.868, 36.391], [36.425, 36.507], [36.553, 36.727], [36.762, 36.832], [36.867, 37.041], [37.076, 37.354], [37.401, 37.737], [37.772, 37.819], [37.853, 37.923], [37.958, 38.411], [38.689, 38.852], [38.887, 39.165], [39.212, 39.316], [39.362, 39.827], [40.001, 40.117], [40.175, 40.338], [40.373, 40.616], [40.674, 40.918], [40.953, 41.325], [41.359, 41.859], [42.033, 42.126], [42.172, 42.369], [42.404, 42.462], [42.509, 42.706], [42.729, 42.799], [42.845, 43.194], [43.403, 43.554], [43.623, 43.856], [43.89, 44.215], [44.239, 44.285], [44.332, 44.482], [44.517, 44.575], [44.61, 44.749], [44.808, 45.272], [45.597, 45.829], [45.864, 46.119], [46.154, 46.236], [46.305, 46.665], [46.712, 47.211], [47.42, 47.524], [47.571, 47.64], [47.687, 47.826], [47.873, 48.221], [48.256, 48.79], [48.836, 49.37], [49.498, 49.649], [49.684, 49.788], [49.823, 50.125], [50.171, 50.276], [50.322, 50.438], [50.52, 50.961], [51.019, 51.576]],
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
