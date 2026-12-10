import { ChatBubble, ClockHud, Flash } from "../engine/Overlays";
import { between, clamp01 } from "../engine/motion";
import type { Story } from "../engine/types";
import { Basketball, Character } from "../three/Character";
import { InteriorSet, TownSet } from "../three/Sets";
import { ME, MAX, MOM } from "./cast";

const OPEN = { from: [-9, 15, 48] as [number, number, number], look: [0, 4, -14] as [number, number, number] };

const knockPulse = (time: number, starts: number[]) => Math.max(...starts.map((s) => (time > s && time < s + 0.25 ? 1 - (time - s) / 0.25 : 0)));

export const midnightStory: Story = {
  id: "Midnight",
  title: "Never Open The Door After Midnight",
  loop: true,
  voiceover: "vo/midnight.mp3",
  timings: [{ start: 0, end: 1.95 }, { start: 1.997, end: 2.624 }, { start: 2.798, end: 4.795 }, { start: 4.923, end: 7.628 }, { start: 7.744, end: 9.88 }, { start: 10.205, end: 11.227 }, { start: 11.436, end: 14.118 }, { start: 14.245, end: 17.496 }, { start: 17.67, end: 18.738 }, { start: 18.913, end: 21.966 }, { start: 22.082, end: 23.661 }, { start: 23.777, end: 25.101 }, { start: 25.217, end: 27.725 }, { start: 28.108, end: 31.695 }, { start: 32.206, end: 34.18 }],
  wordTimes: [[0, 0.139], [0.174, 0.313], [0.36, 0.592], [0.639, 0.94], [0.964, 1.091], [1.126, 1.231], [1.277, 1.556], [1.591, 1.649], [1.707, 1.95], [1.997, 2.31], [2.345, 2.624], [2.798, 3.019], [3.053, 3.228], [3.262, 3.286], [3.344, 3.529], [3.564, 3.773], [3.808, 4.029], [4.052, 4.168], [4.191, 4.284], [4.331, 4.795], [4.923, 5.039], [5.097, 5.236], [5.294, 5.422], [5.492, 5.654], [5.689, 6.026], [6.177, 6.397], [6.455, 6.629], [6.676, 6.745], [6.769, 6.908], [6.954, 7.14], [7.187, 7.628], [7.744, 8.104], [8.127, 8.208], [8.255, 8.591], [8.626, 9.16], [9.183, 9.439], [9.474, 9.88], [10.205, 10.472], [10.507, 10.716], [10.762, 11.227], [11.436, 11.668], [11.691, 11.761], [11.784, 12.097], [12.132, 12.179], [12.272, 12.446], [12.504, 12.573], [12.632, 12.794], [12.829, 13.003], [13.061, 13.351], [13.375, 13.676], [13.723, 13.781], [13.816, 14.118], [14.245, 14.408], [14.477, 14.71], [14.756, 14.861], [14.919, 15.012], [15.058, 15.128], [15.174, 15.627], [15.743, 15.801], [15.882, 16.022], [16.056, 16.173], [16.207, 16.289], [16.347, 16.649], [16.695, 16.985], [17.02, 17.09], [17.125, 17.496], [17.67, 17.775], [17.821, 18.123], [18.169, 18.309], [18.367, 18.738], [18.913, 19.04], [19.11, 19.284], [19.33, 19.4], [19.435, 19.505], [19.539, 19.69], [19.748, 19.853], [19.911, 20.248], [20.306, 20.782], [20.898, 21.06], [21.118, 21.234], [21.327, 21.966], [22.082, 22.256], [22.326, 22.558], [22.605, 22.756], [22.79, 22.849], [22.872, 22.941], [22.976, 23.208], [23.267, 23.406], [23.452, 23.661], [23.777, 23.905], [23.94, 24.137], [24.16, 24.381], [24.416, 24.567], [24.613, 25.101], [25.217, 25.38], [25.426, 25.449], [25.496, 25.681], [25.705, 25.856], [25.902, 25.948], [25.983, 26.053], [26.088, 26.506], [26.889, 27.167], [27.214, 27.318], [27.365, 27.725], [28.108, 28.259], [28.294, 28.363], [28.398, 28.468], [28.514, 28.863], [28.886, 29.013], [29.037, 29.118], [29.164, 29.188], [29.246, 29.362], [29.42, 29.629], [29.675, 30.232], [30.558, 30.848], [30.894, 30.976], [31.045, 31.695], [32.206, 32.357], [32.415, 32.554], [32.624, 32.647], [32.729, 33.054], [33.1, 33.541], [33.599, 34.18]],
  post: {
    hook: "In this town, everyone parties at night… except me 🌙",
    caption: "Never open the door after midnight 😨 #roblox #robloxstory #inthistown #scary #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "scary", "shorts"],
  },
  lines: [
    {
      text: "In this town, everyone goes out partying at night.",
      shot: {
        camera: { from: OPEN.from, to: [-3, 9, 30], lookFrom: OPEN.look, lookTo: [0, 4, -12], fov: 46 },
        world: ({ time }) => <TownSet time={time} />,
      },
    },
    {
      text: "Except me.",
      minSec: 1.3,
      shot: {
        camera: { from: [-6.5, 5.0, 16.5], to: [-6.2, 4.9, 15], lookFrom: [-6, 4.4, 10], fov: 40 },
        world: ({ time }) => (
          <TownSet time={time} hoop={false}>
            <Character {...ME} position={[-6, 0, 10]} rotationY={0.1} face={time > 0.35 ? "wink" : "smile"} time={time} />
          </TownSet>
        ),
      },
    },
    {
      text: "Every night, I shoot hoops alone while they dance.",
      shot: {
        camera: { from: [-9, 1.6, 30], to: [-10.5, 2.2, 26.5], lookFrom: [-11.5, 4.5, 17], lookTo: [-11.8, 5.2, 16], fov: 50 },
        world: ({ time }) => (
          <TownSet time={time}>
            <Character {...ME} position={[-11.4, 0, 19]} rotationY={0.15} face="smile" time={time} rightArmUp={0.08 + Math.max(0, Math.sin(time * 2.2 * Math.PI * 2)) * 0.12} />
            <Basketball position={[-10.3, 0, 19.6]} time={time} height={1.5} speed={2.2} />
          </TownSet>
        ),
      },
    },
    {
      text: "My mom has one rule: never open the door after midnight.",
      shot: {
        camera: { from: [-1.5, 5.6, 15], to: [-2.5, 5.2, 12.5], lookFrom: [-3, 3.6, 4], fov: 46 },
        world: ({ time }) => (
          <>
            <InteriorSet time={time} />
            <Character {...MOM} position={[-1, 0, 4]} rotationY={-0.9} face="frown" time={time} rightArmUp={0.25 + Math.sin(time * 4) * 0.05} />
            <Character {...ME} position={[-5, 0, 3.5]} rotationY={0.9} face="neutral" time={time} />
          </>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Mom" nameColor="#d8a6ff" text="NEVER open the door after midnight." start={0.3} />,
      },
    },
    {
      text: "Tonight, at exactly 12:00, someone knocked.",
      shot: {
        camera: { from: [-3, 6.5, 9], to: [0, 5.6, 7.5], lookFrom: [11.5, 3.8, 3], fov: 48, shake: 0.03 },
        world: ({ time, dur }) => (
          <>
            <InteriorSet time={time} lightsOn={0.6} knock={knockPulse(time, [dur * 0.75, dur * 0.75 + 0.45])} />
          </>
        ),
        overlay: (ctx) => <ClockHud ctx={ctx} midnightAt={0.55} />,
        blue: 0.3,
      },
    },
    {
      text: "Three slow knocks.",
      minSec: 2.2,
      shot: {
        camera: { from: [1, 5, 6], to: [4, 4.8, 5], lookFrom: [11.6, 4, 3], fov: 44, shake: 0.02 },
        world: ({ time }) => <InteriorSet time={time} lightsOn={0.5} knock={knockPulse(time, [0.3, 1.0, 1.7])} />,
        blue: 0.35,
      },
    },
    {
      text: "Through the window, I saw my best friend Max, waving at me.",
      shot: {
        camera: { from: [10, 6.5, 28], to: [9, 6.2, 22], lookFrom: [8, 5.5, 12], fov: 42 },
        world: ({ time }) => (
          <TownSet time={time} hoop={false}>
            <Character {...MAX} name="Max_Playz" position={[8, 0, 12]} rotationY={-0.15} face="smile" time={time} rightArmUp={0.75 + Math.sin(time * 9) * 0.2} />
          </TownSet>
        ),
        blue: 0.35,
      },
    },
    {
      text: "But Max was at the party. I could see him dancing across the street.",
      shot: {
        camera: { from: [3, 8, 6], to: [1.5, 6.5, -1], lookFrom: [0, 4, -12.5], fov: 44 },
        world: ({ time }) => (
          <TownSet time={time} hoop={false}>
            <Character {...MAX} name="Max_Playz" position={[0.2, Math.abs(Math.sin(time * 5)) * 0.5, -10.5]} rotationY={Math.sin(time * 2) * 0.4} face="grin" time={time} rightArmUp={0.5 + Math.sin(time * 5) * 0.5} leftArmUp={0.5 + Math.cos(time * 5) * 0.5} scale={0.85} />
          </TownSet>
        ),
        overlay: (ctx) => <Flash ctx={ctx} at={0.02} />,
      },
    },
    {
      text: "The knocking got louder.",
      minSec: 1.8,
      shot: {
        camera: { from: [2, 5.5, 7], to: [4.5, 5.2, 5.5], lookFrom: [11.6, 4, 3], fov: 46, shake: 0.12 },
        world: ({ time }) => <InteriorSet time={time} lightsOn={0.5} knock={clamp01(0.6 + Math.sin(time * 9) * 0.4)} />,
        red: 0.35,
      },
    },
    {
      text: "The thing at the door had Max's face… but no username.",
      shot: {
        camera: { from: [0.2, 4.9, 6.4], to: [0, 4.75, 4.6], lookFrom: [0, 4.55, 0], fov: 38, shake: 0.03 },
        world: ({ time, dur }) => (
          <TownSet time={time} hoop={false} party={0.6}>
            <Character {...MAX} name="???" nameColor="#ff4d4d" position={[0, 0, 0]} face={time > dur * 0.55 ? "evil" : "smile"} glowEyes={between(time, dur * 0.55, dur * 0.8)} time={time} rightArmUp={time < dur * 0.4 ? 0.75 + Math.sin(time * 9) * 0.2 : 0} />
          </TownSet>
        ),
        red: ({ t }) => (t > 0.55 ? 0.7 : 0.15),
      },
    },
    {
      text: "Then every light at the party went out.",
      shot: {
        camera: { from: [-4, 12, 40], to: [-3, 11, 36], lookFrom: [0, 4, -14], fov: 46 },
        world: ({ time, dur }) => <TownSet time={time} party={time < dur * 0.35 ? 1 : 0} partyPeople={time < dur * 0.35} hoop={false} />,
        overlay: (ctx) => <Flash ctx={ctx} at={0.35} />,
        blue: ({ t }) => (t > 0.35 ? 0.6 : 0),
      },
    },
    {
      text: "The whole street went silent.",
      minSec: 2,
      shot: {
        camera: { from: [20, 7, 22], to: [10, 7, 20], lookFrom: [0, 4, 0], fov: 50 },
        world: ({ time }) => <TownSet time={time} party={0} partyPeople={false} hoop={false} fog={[10, 70]} />,
        blue: 0.7,
      },
    },
    {
      text: "When I looked back at the door… nobody was there.",
      shot: {
        camera: { from: [-1, 6, 8], to: [2, 5.4, 6.5], lookFrom: [11.6, 3.8, 3], fov: 46 },
        world: ({ time, dur }) => <InteriorSet time={time} lightsOn={0.45} doorOpen={between(time, dur * 0.3, dur * 0.85) * 0.7} />,
        blue: 0.35,
      },
    },
    {
      text: "But at the party, there was a new kid dancing… wearing my avatar.",
      shot: {
        camera: { from: [1, 5.5, 3], to: [0.4, 4.6, -5.5], lookFrom: [0, 4.0, -11], fov: 42 },
        world: ({ time, dur }) => {
          const turned = between(time, dur * 0.6, dur * 0.8);
          return (
            <TownSet time={time} hoop={false}>
              <Character
                {...ME}
                position={[0, Math.abs(Math.sin(time * 5)) * 0.4 * (1 - turned), -11]}
                rotationY={Math.PI * (1 - turned)}
                face="evil"
                glowEyes={turned}
                time={time}
                rightArmUp={(0.5 + Math.sin(time * 5) * 0.5) * (1 - turned)}
                leftArmUp={(0.5 + Math.cos(time * 5) * 0.5) * (1 - turned)}
                scale={0.85}
              />
            </TownSet>
          );
        },
        red: ({ t }) => (t > 0.6 ? 0.5 : 0),
      },
    },
    {
      text: "And now I finally understand why…",
      shot: {
        // Pull back to the exact opening frame so the loop is seamless.
        camera: { from: [-5, 11, 36], to: OPEN.from, lookFrom: [0, 4, -12], lookTo: OPEN.look, fov: 46 },
        world: ({ time }) => <TownSet time={time} />,
      },
    },
  ],
};
