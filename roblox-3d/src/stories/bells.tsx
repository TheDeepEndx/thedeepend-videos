import { BigLabel, ChatBubble, CurrencyCounter, Flash } from "../engine/Overlays";
import { between } from "../engine/motion";
import type { Story } from "../engine/types";
import { Character, type Face } from "../three/Character";
import { FamilyHomeSet, StreamRoomSet } from "../three/Sets2";
import { Box, TextPlane } from "../three/Character";
import { DAD, GRANDMA, ME, MOM } from "./cast";

type V3 = [number, number, number];
const BELL: V3 = [2, 10.2, -9.8];
const bellCam = (zoom = 0): { from: V3; to: V3; lookFrom: V3; fov: number } => ({
  from: [2.6, 8.6, -1 - zoom],
  to: [2.2, 9.0, -3.5 - zoom],
  lookFrom: [BELL[0], 9.2, BELL[2]],
  fov: 40,
});
/** One strike: a ring that fades out over ~0.6 s after `at` seconds. */
const strike = (time: number, at: number) => (time < at ? 0 : Math.max(0, 1 - (time - at) / 0.7));

const DadAtTable = ({ time, face = "smile", sweat = 0 }: { time: number; face?: Face; sweat?: number }) => (
  <Character {...DAD} position={[4.6, 0, 1.6]} rotationY={-0.9} face={face} time={time} headTilt={sweat * 0.15} />
);

export const bellsStory: Story = {
  id: "Bells",
  title: "Parents Can't Lie",
  loop: true,
  voiceover: "vo/bells.mp3",
  timings: [{ start: 0, end: 2.461 }, { start: 2.519, end: 3.796 }, { start: 3.866, end: 5.236 }, { start: 5.352, end: 5.759 }, { start: 5.875, end: 7.581 }, { start: 7.663, end: 8.522 }, { start: 8.603, end: 10.066 }, { start: 10.101, end: 11.204 }, { start: 11.25, end: 12.295 }, { start: 12.318, end: 13.909 }, { start: 13.978, end: 14.269 }, { start: 14.338, end: 15.813 }, { start: 15.848, end: 18.355 }, { start: 18.471, end: 19.156 }, { start: 19.203, end: 20.201 }, { start: 20.248, end: 21.78 }, { start: 21.827, end: 24.184 }, { start: 24.3, end: 25.542 }, { start: 25.565, end: 27.133 }, { start: 27.179, end: 28.224 }, { start: 28.259, end: 28.909 }, { start: 28.944, end: 30.604 }],
  wordTimes: [[0, 0.128], [0.174, 0.313], [0.372, 0.65], [0.673, 0.708], [0.789, 0.998], [1.068, 1.265], [1.312, 1.486], [1.533, 1.707], [1.741, 1.765], [1.811, 2.055], [2.09, 2.461], [2.519, 2.659], [2.717, 2.926], [2.949, 3.17], [3.204, 3.332], [3.355, 3.39], [3.437, 3.796], [3.866, 4.098], [4.145, 4.307], [4.354, 4.47], [4.505, 4.667], [4.714, 4.876], [4.911, 5.236], [5.352, 5.759], [5.875, 6.072], [6.142, 6.316], [6.374, 6.629], [6.664, 6.838], [6.873, 6.931], [6.989, 7.198], [7.233, 7.581], [7.663, 7.93], [7.953, 8.162], [8.185, 8.522], [8.603, 8.928], [8.986, 9.149], [9.183, 9.346], [9.392, 10.066], [10.101, 10.217], [10.263, 10.403], [10.472, 10.774], [10.809, 10.867], [10.937, 11.204], [11.25, 11.389], [11.471, 11.494], [11.563, 11.831], [11.889, 12.132], [12.179, 12.295], [12.318, 12.434], [12.469, 12.597], [12.632, 12.852], [12.899, 12.98], [13.05, 13.212], [13.247, 13.351], [13.386, 13.409], [13.444, 13.549], [13.584, 13.909], [13.978, 14.269], [14.338, 14.64], [14.698, 14.849], [14.884, 15.058], [15.081, 15.163], [15.197, 15.267], [15.29, 15.441], [15.488, 15.813], [15.848, 16.01], [16.057, 16.312], [16.37, 16.823], [16.869, 16.904], [17.02, 17.322], [17.357, 17.554], [17.601, 17.752], [17.775, 17.833], [17.868, 17.937], [17.961, 18.355], [18.471, 18.704], [18.727, 19.156], [19.203, 19.389], [19.447, 19.702], [19.76, 20.201], [20.248, 20.317], [20.399, 20.701], [20.747, 20.921], [20.956, 21.072], [21.107, 21.2], [21.258, 21.444], [21.478, 21.583], [21.629, 21.78], [21.827, 21.943], [22.001, 22.21], [22.256, 22.338], [22.396, 22.814], [22.872, 22.895], [22.953, 23.232], [23.29, 23.684], [23.731, 24.184], [24.3, 24.416], [24.485, 24.718], [24.752, 24.811], [24.857, 25.008], [25.031, 25.078], [25.124, 25.275], [25.321, 25.542], [25.565, 25.658], [25.739, 25.763], [25.844, 26.053], [26.088, 26.181], [26.239, 26.366], [26.413, 26.61], [26.657, 27.133], [27.179, 27.295], [27.353, 27.388], [27.458, 27.562], [27.609, 27.887], [27.91, 28.224], [28.259, 28.352], [28.41, 28.584], [28.63, 28.909], [28.944, 29.06], [29.118, 29.396], [29.42, 29.466], [29.501, 29.571], [29.605, 29.907], [29.931, 29.977], [30.035, 30.198], [30.256, 30.604]],
  post: {
    hook: "In this world, a bell rings every time a parent lies 🔔",
    caption: "Parents can't lie?! 🔔 I found out what Dad's been hiding… #roblox #robloxstory #inthisworld #fyp #shorts",
    tags: ["roblox", "robloxstory", "inthisworld", "parents", "shorts"],
  },
  lines: [
    {
      text: "In this world, a bell rings every time a parent lies.",
      shot: {
        camera: { from: [2, 8.8, -2], to: [2, 6.5, 13], lookFrom: [2, 9.6, -9.8], lookTo: [1, 4, -4], fov: 44 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} bell ring={0.6 + 0.4 * Math.abs(Math.sin(time * 2))}>
            <Character {...DAD} position={[-1, 0, -2]} rotationY={0.3} face="grin" time={time} rightArmUp={0.3} />
            <Character {...MOM} position={[4.5, 0, -2]} rotationY={-0.3} face="smile" time={time + 1} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "My house sounds like a church.",
      shot: {
        camera: { from: [-11, 9, 14], to: [-8, 8.5, 12], lookFrom: [0, 5, -6], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} bell ring={1}>
            <Character {...ME} position={[-6, 0, 2]} rotationY={0.5} face="frown" time={time} leftArmUp={0.9} rightArmUp={0.9} />
            <Character {...DAD} position={[0, 0, -2]} rotationY={0.2} face="grin" time={time} />
            <Character {...MOM} position={[5, 0, -3]} rotationY={-0.3} face="smile" time={time} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "Dad says he's six feet tall.",
      shot: {
        camera: { from: [-5.4, 4.8, 8], to: [-5.2, 4.6, 6.4], lookFrom: [-7, 4.2, -9], fov: 44 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} bell>
            {/* height chart on the back wall */}
            <Box size={[1.2, 9.6, 0.1]} position={[-5.4, 4.8, -10.7]} color="#fff7e0" tex="none" />
            {[2, 4, 6, 8].map((y) => (
              <Box key={y} size={[1.2, 0.06, 0.12]} position={[-5.4, y, -10.6]} color="#333" tex="none" />
            ))}
            <TextPlane text="6 FT" position={[-5.4, 8.35, -10.6]} width={1.1} height={0.45} color="#d6342f" />
            <TextPlane text="4 FT" position={[-5.4, 4.35, -10.6]} width={1.1} height={0.45} color="#333" />
            <Character {...DAD} position={[-7, 0, -9.6]} face="grin" time={time} rightArmUp={0.95 + Math.sin(time * 4) * 0.05} scale={0.85} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "Ding.",
      minSec: 0.7,
      shot: {
        camera: bellCam(0.6),
        world: ({ time }) => <FamilyHomeSet time={time} bell ring={strike(time, 0)} />,
      },
    },
    {
      text: "Mom says dinner's ready in five minutes.",
      shot: {
        camera: { from: [1.5, 6.2, 6], to: [2.5, 5.8, 4], lookFrom: [6.6, 4.2, -7], fov: 46 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} bell dinner={false}>
            <Character {...MOM} position={[6.5, 0, -6]} rotationY={0.35} face="smile" time={time} rightArmUp={0.35} />
            <TextPlane text="FROZEN CHICKEN 🧊" position={[7, 4.9, -8.6]} width={3} height={0.6} color="#2a4fd6" bg="#e8f6ff" />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "Ding, ding, ding.",
      shot: {
        camera: { ...bellCam(1.2), shake: 0.06 },
        world: ({ time }) => <FamilyHomeSet time={time} bell ring={1} />,
      },
    },
    {
      text: "Grandma says she's thirty-nine.",
      shot: {
        camera: { from: [1, 5.2, 9], to: [1.2, 5, 7.4], lookFrom: [0.5, 4.2, 1.6], fov: 40 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} bell>
            <Character {...GRANDMA} position={[0.5, 0, 1.6]} rotationY={0.1} face="wink" time={time} rightArmUp={0.25} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "The bell cracked in half.",
      shot: {
        camera: { ...bellCam(1.4), shake: 0.05 },
        world: ({ time, dur }) => <FamilyHomeSet time={time} bell ring={1 - between(time, dur * 0.5, dur)} cracked={between(time, dur * 0.3, dur * 0.55)} />,
        overlay: (ctx) => <Flash ctx={ctx} at={0.3} />,
      },
    },
    {
      text: "So I started using it.",
      shot: {
        camera: { from: [-1.5, 4.9, 7.5], to: [-1.2, 4.8, 6.2], lookFrom: [-1, 4.4, 1.5], fov: 38 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} bell cracked={1}>
            <Character {...ME} position={[-1, 0, 1.5]} rotationY={0.15} face="evil" time={time} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "Is there really no money for a new phone?",
      shot: {
        camera: { from: [2.6, 5.6, 14], to: [2.8, 5.3, 12.5], lookFrom: [2.8, 4, 1.8], fov: 54 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} bell cracked={1}>
            <Character {...ME} position={[0.8, 0, 2.4]} rotationY={1.1} face="smile" time={time} />
            <DadAtTable time={time} face="neutral" />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Me" text="Is there REALLY no money for a new phone? 📱" start={0.05} />,
      },
    },
    {
      text: "Ding.",
      minSec: 0.7,
      shot: {
        camera: { ...bellCam(0.4), shake: 0.03 },
        world: ({ time }) => <FamilyHomeSet time={time} bell cracked={1} ring={strike(time, 0)} />,
      },
    },
    {
      text: "Wait. Then where's all the money going?",
      shot: {
        camera: { from: [-1, 4.9, 6.2], to: [-0.9, 4.8, 5.2], lookFrom: [-1, 4.5, 1.5], fov: 36 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} bell cracked={1}>
            <Character {...ME} position={[-1, 0, 1.5]} rotationY={0} face="shock" time={time} headTilt={0.12} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "At 3 AM, I followed Dad down to the basement.",
      shot: {
        camera: { from: [0, 6, 12], to: [3, 5.4, 10], lookFrom: [12, 3.5, 4], fov: 46 },
        world: ({ time, dur }) => {
          const k = time / dur;
          return (
            <FamilyHomeSet time={time} night={1} bell cracked={1} basementDoor={between(time, 0, dur * 0.4)}>
              <Character {...DAD} position={[9 + k * 4.5, 0, 5]} rotationY={Math.PI / 2} walk={time * 7} walkAmount={1} face="neutral" time={time} phone />
              <Character {...ME} position={[1 + k * 2.5, 0, 6]} rotationY={Math.PI / 2} walk={time * 6} walkAmount={0.6} face="frown" time={time} />
            </FamilyHomeSet>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="3:00 AM" color="#9fb4ff" />,
      },
    },
    {
      text: "Six screens.",
      shot: {
        camera: { from: [0, 8, 12], to: [0, 7.4, 8], lookFrom: [0, 5.6, -4.5], fov: 50 },
        world: ({ time }) => <StreamRoomSet time={time} />,
      },
    },
    {
      text: "Two million Robux.",
      shot: {
        camera: { from: [0.3, 6.8, 1.6], to: [0.1, 6.7, 0.4], lookFrom: [0, 6.7, -4.8], fov: 40 },
        world: ({ time }) => <StreamRoomSet time={time} chair={false} />,
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={2000000} countStart={0.05} countEnd={0.8} />,
      },
    },
    {
      text: "A gaming chair with his name on it.",
      shot: {
        camera: { from: [3.2, 5.2, 8], to: [2, 5.3, 6], lookFrom: [0, 5, 0.6], fov: 42 },
        world: ({ time }) => <StreamRoomSet time={time} />,
      },
    },
    {
      text: "My dad is secretly a famous Roblox streamer.",
      shot: {
        camera: { from: [-3, 6.4, 11], to: [-1.8, 5.8, 8.6], lookFrom: [0, 4.6, 0.5], fov: 48 },
        world: ({ time }) => (
          <StreamRoomSet time={time} chairTurned>
            <Character {...DAD} {...{ name: "DAD_PLAYS", nameColor: "#ff4f6d" }} position={[0, 0, 0.9]} rotationY={0.15} face="grin" time={time} leftArmUp={0.8 + Math.sin(time * 6) * 0.15} rightArmUp={0.8 + Math.cos(time * 6) * 0.15} laugh={0.4} />
          </StreamRoomSet>
        ),
      },
    },
    {
      text: "He begged me not to tell Mom.",
      shot: {
        camera: { from: [0.6, 4.6, 10.5], to: [0.9, 4.3, 9], lookFrom: [2, 3, 2], fov: 48 },
        world: ({ time }) => (
          <StreamRoomSet time={time}>
            <Character {...DAD} position={[0.5, -1.2, 2]} rotationY={1.2} face="sad" time={time} armsForward={0.9 + Math.sin(time * 8) * 0.08} />
            <Character {...ME} position={[3.8, 0, 2.5]} rotationY={-1.6} face="neutral" time={time} />
          </StreamRoomSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Dad" nameColor="#7dff4f" text="PLEASE don't tell Mom 🙏" start={0.1} />,
      },
    },
    {
      text: "So I asked him one last question.",
      shot: {
        camera: { from: [1.4, 5, 5.6], to: [1.8, 4.9, 4.8], lookFrom: [3.8, 4.5, 2.5], fov: 38 },
        world: ({ time }) => (
          <StreamRoomSet time={time}>
            <Character {...ME} position={[3.8, 0, 2.5]} rotationY={-1.0} face="evil" time={time} />
          </StreamRoomSet>
        ),
      },
    },
    {
      text: "Am I your favorite kid?",
      shot: {
        camera: { from: [6.6, 5.4, 5.4], to: [6, 5.2, 4.6], lookFrom: [1, 3.4, 2], fov: 44 },
        world: ({ time }) => (
          <StreamRoomSet time={time}>
            <Character {...ME} position={[3.8, 0, 2.5]} rotationY={-1.6} face="smile" time={time} />
            <Character {...DAD} position={[0.5, -1.2, 2]} rotationY={1.2} face="neutral" time={time} />
          </StreamRoomSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Me" text="Am I your favorite kid? 🥺" start={0.05} />,
      },
    },
    {
      text: "He said yes.",
      shot: {
        camera: { from: [3.4, 3.8, 4.6], to: [3, 3.7, 4], lookFrom: [0.5, 3.3, 2], fov: 38 },
        world: ({ time }) => (
          <StreamRoomSet time={time}>
            <Character {...DAD} position={[0.5, -1.2, 2]} rotationY={1.0} face="grin" time={time} headTilt={Math.sin(time * 6) * 0.15} />
          </StreamRoomSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Dad" nameColor="#7dff4f" text="Of course! 😅" start={0.05} />,
      },
    },
    {
      text: "And somewhere in the house, a bell rang.",
      shot: {
        camera: { from: [2, 6, 6], to: [2.2, 8.6, -3.5], lookFrom: [2, 6, -10], lookTo: [2, 9.4, -9.8], fov: 44 },
        world: ({ time, dur }) => <FamilyHomeSet time={time} night={1} bell cracked={1} ring={between(time, dur * 0.45, dur * 0.6)} dinner={false} />,
      },
    },
  ],
};
