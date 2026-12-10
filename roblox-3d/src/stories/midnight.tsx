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
  timings: [{ start: 0, end: 2.508 }, { start: 2.833, end: 3.68 }, { start: 4.981, end: 7.338 }, { start: 7.848, end: 11.482 }, { start: 12.179, end: 15.766 }, { start: 16.463, end: 17.752 }, { start: 18.193, end: 21.537 }, { start: 21.92, end: 26.181 }, { start: 26.389, end: 27.713 }, { start: 28.526, end: 32.369 }, { start: 33.181, end: 35.027 }, { start: 35.41, end: 36.977 }, { start: 37.674, end: 40.716 }, { start: 41.32, end: 45.836 }, { start: 46.44, end: 48.483 }],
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
