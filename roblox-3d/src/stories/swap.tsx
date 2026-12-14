import { BigLabel, CurrencyCounter, Flash } from "../engine/Overlays";
import { between } from "../engine/motion";
import type { Story } from "../engine/types";
import { Box, Character, TextPlane } from "../three/Character";
import type { Look } from "../three/Character";
import { BedroomSet, FamilyHomeSet, Paper } from "../three/Sets2";
import { Cake, DanceStudioSet, SoccerBall, SoccerFieldSet, Tutu } from "../three/Sets3";
import { DURT, MOM, SIS } from "./cast";

type V3 = [number, number, number];
// Name tags show who is INSIDE each body.
const ME_TAG = { name: "DURT", nameColor: "#ffd23f" };
const SIS_TAG = { name: "SIS", nameColor: "#ff9ad5" };
const PJ: Look = { ...SIS, shirt: "#ff9ad5", pants: "#ffc2e0" };
const TEAM = ["#1f2f86", "#1f2f86", "#d6342f", "#d6342f"];
const BALLERINAS: Look[] = [
  { skin: "#f2c79b", shirt: "#ffb3d6", pants: "#ffb3d6", hair: "long", hairColor: "#e0b050" },
  { skin: "#8d5a3b", shirt: "#ffb3d6", pants: "#ffb3d6", hair: "long", hairColor: "#1a1a1a" },
  { skin: "#e8b98a", shirt: "#ffb3d6", pants: "#ffb3d6", hair: "long", hairColor: "#5a3418" },
];

export const swapStory: Story = {
  id: "Swap",
  title: "Siblings Swap When They Fight",
  loop: true,
  voiceover: "vo/swap.mp3",
  timings: [{ start: 0, end: 3.251 }, { start: 3.46, end: 5.341 }, { start: 5.724, end: 8.8 }, { start: 9.009, end: 12.516 }, { start: 12.795, end: 15.082 }, { start: 15.291, end: 16.556 }, { start: 16.73, end: 18.298 }, { start: 18.507, end: 22.059 }, { start: 22.233, end: 24.66 }, { start: 24.869, end: 27.748 }, { start: 27.957, end: 29.211 }, { start: 29.42, end: 29.954 }, { start: 30.279, end: 34.877 }, { start: 34.993, end: 37.57 }],
  wordTimes: [[0, 0.116], [0.163, 0.302], [0.36, 0.836], [0.952, 1.173], [1.207, 1.405], [1.44, 1.811], [1.858, 2.159], [2.194, 2.345], [2.392, 2.647], [2.705, 3.251], [3.46, 3.576], [3.634, 3.878], [3.913, 3.982], [4.04, 4.063], [4.145, 4.342], [4.389, 4.609], [4.656, 4.876], [4.911, 4.934], [4.981, 5.341], [5.724, 6.269], [6.339, 6.397], [6.478, 6.664], [6.699, 6.78], [6.838, 6.896], [6.943, 7.024], [7.082, 7.5], [7.558, 7.848], [7.906, 8.092], [8.139, 8.8], [9.009, 9.671], [9.741, 9.857], [9.903, 10.054], [10.077, 10.124], [10.182, 10.252], [10.321, 10.612], [10.658, 10.855], [10.879, 10.948], [11.018, 11.146], [11.192, 11.273], [11.32, 11.61], [11.645, 11.703], [11.749, 11.854], [11.912, 12.04], [12.086, 12.516], [12.795, 13.468], [13.561, 13.619], [13.712, 13.828], [13.863, 13.909], [13.956, 14.048], [14.106, 14.188], [14.246, 14.524], [14.571, 15.082], [15.291, 15.581], [15.697, 15.755], [15.871, 16.045], [16.069, 16.103], [16.15, 16.556], [16.73, 16.87], [16.939, 17.102], [17.137, 17.659], [17.775, 18.298], [18.507, 18.565], [18.681, 18.809], [18.843, 18.913], [18.971, 19.11], [19.134, 19.203], [19.25, 19.644], [19.703, 19.819], [19.9, 20.446], [20.469, 20.608], [20.655, 20.724], [20.771, 20.98], [21.014, 21.316], [21.34, 21.386], [21.444, 22.059], [22.233, 22.559], [22.628, 22.837], [22.884, 23.394], [23.603, 23.987], [24.056, 24.66], [24.869, 25.043], [25.101, 25.264], [25.322, 25.775], [25.867, 26.042], [26.1, 26.262], [26.297, 26.401], [26.471, 26.854], [26.901, 27.272], [27.33, 27.748], [27.957, 28.027], [28.143, 28.422], [28.503, 28.7], [28.747, 29.211], [29.42, 29.954], [30.279, 30.523], [30.604, 30.732], [30.779, 30.837], [30.895, 30.976], [31.034, 31.429], [31.51, 31.684], [31.754, 32.253], [32.323, 32.474], [32.532, 32.613], [32.683, 32.961], [33.008, 33.519], [33.565, 33.681], [33.751, 33.925], [33.948, 34.006], [34.053, 34.122], [34.169, 34.378], [34.413, 34.877], [34.993, 35.132], [35.19, 35.411], [35.457, 35.527], [35.585, 36.038], [36.212, 36.468], [36.502, 36.572], [36.607, 36.793], [36.839, 36.885], [36.944, 37.025], [37.083, 37.57]],
  post: {
    hook: "In this world, every time siblings fight, they swap bodies 🔄",
    caption: "Siblings swap when they fight?! 🔄 Day 30 went wrong… #roblox #robloxstory #inthisworld #siblings #fyp",
    tags: ["roblox", "robloxstory", "inthisworld", "siblings", "shorts"],
  },
  lines: [
    {
      text: "In this world, every time siblings fight, they swap bodies.",
      shot: {
        camera: { from: [-3.8, 6.8, 17], to: [-3.8, 6.4, 14.5], lookFrom: [-3.8, 4.6, 2], fov: 48 },
        world: ({ time, dur }) => {
          const swapped = time > dur * 0.62;
          return (
            <FamilyHomeSet time={time}>
              <Character {...DURT} {...(swapped ? SIS_TAG : ME_TAG)} position={[-6, 0, 2.5]} rotationY={1.3} face="frown" time={time} armsForward={0.6 + Math.sin(time * 12) * 0.15} />
              <Character {...SIS} {...(swapped ? ME_TAG : SIS_TAG)} position={[-1.5, 0, 2]} rotationY={-1.5} face="frown" time={time} armsForward={0.6 + Math.cos(time * 12) * 0.15} />
            </FamilyHomeSet>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="SWAP 🔄" start={0.62} />,
      },
    },
    {
      text: "My sister and I fight forty times a day.",
      shot: {
        camera: { from: [5, 6.2, 14], to: [4.4, 6, 12.5], lookFrom: [-3.5, 3.8, 1.5], fov: 44, shake: 0.03 },
        world: ({ time }) => {
          const pull = Math.sin(time * 9) * 0.5;
          return (
            <FamilyHomeSet time={time}>
              <Character {...DURT} {...ME_TAG} position={[-6 + pull, 0, 1.5]} rotationY={1.5} face="evil" time={time} armsForward={1} />
              <Character {...SIS} {...SIS_TAG} position={[-1 + pull, 0, 1.5]} rotationY={-1.5} face="frown" time={time} armsForward={1} />
              <Box size={[3.2, 0.35, 0.35]} position={[-3.5 + pull, 3.1, 1.5]} color="#222" tex="none" />
            </FamilyHomeSet>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text={`FIGHT #${Math.min(40, Math.max(1, Math.ceil(ctx.t * 44)))}`} color="#ff4f4f" />,
      },
    },
    {
      text: "Monday, I woke up in her body, wearing pink pajamas.",
      shot: {
        camera: { from: [2.5, 6.2, 9], to: [1.8, 6, 7.6], lookFrom: [-1.6, 5.6, -1.2], fov: 44 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0.8}>
            <Character {...PJ} {...ME_TAG} position={[-1.6, 0, -1.2]} rotationY={0.35} face="shock" time={time} armsForward={0.55} headTilt={-0.35} />
          </BedroomSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="MONDAY" color="#ff9ad5" />,
      },
    },
    {
      text: "Tuesday, she went to my soccer game as me and scored on our own goal.",
      shot: {
        camera: { from: [9, 5, 4], to: [7, 4.6, 1], lookFrom: [0, 2.6, -14], fov: 50 },
        world: ({ time, dur }) => {
          const k = between(time, dur * 0.35, dur * 0.7);
          const ball: V3 = [1.5 - 1.5 * k, 0.55 + Math.sin(k * Math.PI) * 2.2, -10 - 11 * k];
          return (
            <SoccerFieldSet time={time}>
              <Character {...DURT} {...SIS_TAG} position={[2, 0, -8.5]} rotationY={Math.PI} face="grin" time={time} walk={time * 9} walkAmount={1 - k} run />
              <SoccerBall position={ball} spin={time * 8} />
              {TEAM.map((c, i) => (
                <Character key={i} shirt={c} pants="#f2f2f2" skin={["#f2c79b", "#8d5a3b", "#e8b98a", "#c68a5c"][i]} hair={i % 2 ? "spiky" : "slick"} hairColor="#2b1a10"
                  position={[-12 + i * 2.6, 0, -9 - (i % 2) * 3]} rotationY={Math.PI - 0.3 + i * 0.2} face={k > 0.9 ? "shock" : "neutral"} time={time + i}
                  leftArmUp={k > 0.9 && i < 2 ? 0.9 : 0} rightArmUp={k > 0.9 && i < 2 ? 0.9 : 0} />
              ))}
            </SoccerFieldSet>
          );
        },
        overlay: (ctx) => (
          <>
            <BigLabel ctx={ctx} text="TUESDAY" color="#7fd1ff" />
            {ctx.t > 0.72 ? <BigLabel ctx={ctx} text="OWN GOAL ❌" color="#ff4f4f" top={1300} start={0.72} /> : null}
          </>
        ),
      },
    },
    {
      text: "Wednesday, I had to do her ballet class.",
      shot: {
        camera: { from: [2, 6, 15], to: [1.5, 5.8, 13], lookFrom: [0, 4.4, -1], fov: 48 },
        world: ({ time }) => (
          <DanceStudioSet time={time}>
            {BALLERINAS.map((l, i) => {
              const p: V3 = [-6 + i * 4 + (i > 0 ? 4 : 0), 0, -3];
              return (
                <group key={i}>
                  <Character {...l} position={p} face="smile" time={time + i} leftArmUp={0.85} rightArmUp={0.85} lift={Math.abs(Math.sin(time * 3 + i)) * 0.4} />
                  <Tutu position={p} />
                </group>
              );
            })}
            <Character {...SIS} {...ME_TAG} position={[-2, 0, 0]} face="sad" time={time} leftArmUp={0.85} rightArmUp={0.25} />
            <Tutu position={[-2, 0, 0]} />
          </DanceStudioSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="WEDNESDAY" color="#ffffff" />,
      },
    },
    {
      text: "So I made a rule.",
      shot: {
        camera: { from: [4.2, 5.3, 1.2], to: [4.4, 5.1, 0.2], lookFrom: [5, 3.2, -5.8], fov: 40 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0.6}>
            <Character {...DURT} {...ME_TAG} position={[5, 0, -3.6]} rotationY={Math.PI} time={time} armsForward={0.7 + Math.sin(time * 14) * 0.05} />
          </BedroomSet>
        ),
      },
    },
    {
      text: "No more fighting. Ever.",
      shot: {
        camera: { from: [0, 6, 4.5], to: [0, 6, 3.2], lookFrom: [0, 6, -8.6], fov: 40 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0.6}>
            <Paper position={[0, 6, -8.7]} rotation={[0, 0, 0]} text={"RULE #1\nNO MORE\nFIGHTING.\nEVER."} size={[3.4, 4]} />
          </BedroomSet>
        ),
      },
    },
    {
      text: "I let her have the remote, my Robux, and the last slice of pizza.",
      shot: {
        camera: { from: [-3, 5.2, 13], to: [-3.6, 5, 11], lookFrom: [-7, 3.6, 3], fov: 46 },
        world: ({ time, dur }) => (
          <FamilyHomeSet time={time}>
            <Character {...SIS} {...SIS_TAG} position={[-8.5, 0.9, 3.6]} rotationY={0.3} face="grin" time={time} armsForward={0.5} />
            <Character {...DURT} {...ME_TAG} position={[-4, 0, 5]} rotationY={-1.2} face="smile" time={time} armsForward={0.6} />
            {time < dur * 0.75 ? (
              <Box size={[0.9, 0.12, 0.9]} position={[-5.4, 3.2, 5.2]} rotation={[0, 0.6, 0]} color="#f2b84b" tex="none" />
            ) : (
              <Box size={[0.9, 0.12, 0.9]} position={[-7.5, 3.0, 4.6]} rotation={[0, 0.6, 0]} color="#f2b84b" tex="none" />
            )}
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={1250} to={0} countStart={0.25} countEnd={0.55} />,
      },
    },
    {
      text: "Twenty nine days. Zero fights.",
      shot: {
        camera: { from: [-8, 6.5, 14], to: [-8, 6, 12], lookFrom: [-8, 3.4, 3], fov: 44 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...SIS} {...SIS_TAG} position={[-9.5, 0.9, 3.6]} face="smile" time={time} />
            <Character {...DURT} {...ME_TAG} position={[-6.5, 0.9, 3.6]} face="smile" time={time} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="DAY 29 ✅" color="#7dff4f" />,
      },
    },
    {
      text: "On day thirty, she ate my entire birthday cake.",
      shot: {
        camera: { from: [3, 5.6, 7.5], to: [3, 5.2, 6], lookFrom: [3, 3.6, -0.5], fov: 42 },
        world: ({ time, dur }) => (
          <FamilyHomeSet time={time} dinner={false}>
            <TextPlane text="HAPPY BIRTHDAY DURT 🎂" position={[3, 8.6, -10.6]} width={8} height={1.2} color="#ffffff" bg="#e0569a" />
            <Cake position={[3, 3.18, -0.4]} left={1 - between(time, 0, dur * 0.9)} />
            <Character {...SIS} {...SIS_TAG} position={[3, 0, -3.6]} face="grin" time={time} armsForward={0.6 + Math.abs(Math.sin(time * 10)) * 0.3} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="DAY 30" color="#ff4f4f" />,
      },
    },
    {
      text: "I yelled one word.",
      shot: {
        camera: { from: [7.4, 5, 5.2], to: [7.4, 4.9, 4.4], lookFrom: [7.4, 4.6, 0], fov: 36, shake: 0.05 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} dinner={false}>
            <Character {...DURT} {...ME_TAG} position={[7.4, 0, 0]} face="evil" time={time} armsOut={0.5} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "Boom.",
      shot: {
        camera: { from: [4, 5.6, 9], to: [4, 5.8, 10], lookFrom: [4.5, 4, -1], fov: 50, shake: 0.08 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} dinner={false}>
            <Character {...DURT} {...SIS_TAG} position={[6.5, 0, 0]} rotationY={-0.6} face="shock" time={time} />
            <Character {...SIS} {...ME_TAG} position={[2.5, 0, -0.5]} rotationY={0.6} face="shock" time={time} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => (
          <>
            <Flash ctx={ctx} at={0} />
            <BigLabel ctx={ctx} text="SWAP 🔄" />
          </>
        ),
      },
    },
    {
      text: "Now I'm in her body, on stage, at her ballet recital, in front of the whole school.",
      shot: {
        camera: { from: [3, 6.5, 13], to: [2, 6, 10], lookFrom: [0, 3.6, -3], fov: 46 },
        world: ({ time }) => (
          <DanceStudioSet time={time} stage>
            <Character {...SIS} {...ME_TAG} position={[0, 0, -3]} face="shock" time={time} leftArmUp={0.9} rightArmUp={0.9} lift={Math.abs(Math.sin(time * 4)) * 0.3} />
            <Tutu position={[0, 0, -3]} />
            {Array.from({ length: 10 }, (_, i) => (
              <Character key={i} skin={["#f2c79b", "#8d5a3b", "#e8b98a", "#c68a5c", "#ececec"][i % 5]} shirt={["#d6342f", "#4fa3ff", "#7dff4f", "#ffd23f", "#8f5bd6"][i % 5]}
                pants="#2a2a3a" hair={i % 3 === 0 ? "long" : "spiky"} hairColor="#2b1a10" position={[-10 + (i % 5) * 5, -1.2, 6 + Math.floor(i / 5) * 4]} rotationY={Math.PI}
                face="grin" laugh={0.8} time={time + i} />
            ))}
          </DanceStudioSet>
        ),
      },
    },
    {
      text: "And she's in mine, eating the rest of my cake.",
      shot: {
        camera: { from: [3, 5.4, 5.6], to: [3, 5.1, 4.6], lookFrom: [3, 4.4, -1.2], fov: 40 },
        world: ({ time, dur }) => (
          <FamilyHomeSet time={time} dinner={false}>
            <TextPlane text="HAPPY BIRTHDAY DURT 🎂" position={[3, 8.6, -10.6]} width={8} height={1.2} color="#ffffff" bg="#e0569a" />
            <Cake position={[3, 3.18, -0.4]} left={0.35 - 0.3 * between(time, 0, dur)} />
            <Character {...DURT} {...SIS_TAG} position={[3, 0, -3.6]} face="grin" time={time} armsForward={0.6 + Math.abs(Math.sin(time * 10)) * 0.3} />
            <Character {...MOM} position={[8, 0, -5]} rotationY={-0.6} face="neutral" time={time} />
          </FamilyHomeSet>
        ),
      },
    },
  ],
};
