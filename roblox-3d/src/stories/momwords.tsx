import React, { useMemo } from "react";
import * as THREE from "three";
import { ChatBubble, CurrencyCounter, Flash } from "../engine/Overlays";
import { between } from "../engine/motion";
import type { Story } from "../engine/types";
import { Character } from "../three/Character";
import { BedroomSet, Cup, DawnTownSet, FamilyHomeSet, MoonSet } from "../three/Sets2";
import { rand } from "../three/World";
import { BRO, DAD, ME, MOM } from "./cast";

type V3 = [number, number, number];

const Snow: React.FC<{ time: number; center?: V3 }> = ({ time, center = [0, 0, -10] }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const n = 500;
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    p[i * 3] = center[0] + (rand(i) - 0.5) * 40;
    p[i * 3 + 1] = 18 - ((rand(i + 300) * 18 + time * (1.5 + rand(i + 600))) % 18);
    p[i * 3 + 2] = center[2] + (rand(i + 900) - 0.5) * 30;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
  return (
    <points geometry={geo}>
      <pointsMaterial color="#ffffff" size={0.18} />
    </points>
  );
};

/** Mom at the PC (sits at the desk in FamilyHomeSet at x=-8, z=-6.8). */
const PC_MOM: V3 = [-8, -0.9, -4.6];

export const momWordsStory: Story = {
  id: "MomWords",
  title: "Mom's Words Come True",
  loop: true,
  voiceover: "vo/momwords.mp3",
  timings: [{ start: 0, end: 2.844 }, { start: 2.995, end: 5.178 }, { start: 5.294, end: 7.024 }, { start: 7.07, end: 8.336 }, { start: 8.452, end: 9.95 }, { start: 9.985, end: 10.971 }, { start: 11.018, end: 13.863 }, { start: 13.944, end: 14.571 }, { start: 14.687, end: 15.964 }, { start: 16.057, end: 17.404 }, { start: 17.52, end: 20.538 }, { start: 20.631, end: 22.698 }, { start: 22.849, end: 25.043 }, { start: 25.368, end: 28.561 }, { start: 28.886, end: 30.082 }, { start: 30.593, end: 31.649 }, { start: 31.858, end: 33.669 }],
  wordTimes: [[0, 0.139], [0.186, 0.313], [0.372, 0.743], [0.824, 1.184], [1.231, 1.254], [1.3, 1.463], [1.533, 1.695], [1.741, 1.869], [1.916, 2.125], [2.183, 2.415], [2.461, 2.844], [2.995, 3.262], [3.297, 3.32], [3.367, 3.843], [3.866, 4.098], [4.133, 4.203], [4.261, 4.423], [4.481, 5.178], [5.294, 5.433], [5.503, 5.677], [5.712, 5.851], [5.898, 6.165], [6.188, 6.455], [6.49, 6.513], [6.571, 7.024], [7.07, 7.129], [7.21, 7.442], [7.477, 7.605], [7.663, 7.721], [7.779, 7.953], [7.988, 8.336], [8.452, 8.568], [8.626, 8.789], [8.835, 8.905], [8.963, 9.114], [9.149, 9.242], [9.288, 9.323], [9.381, 9.555], [9.613, 9.95], [9.985, 10.194], [10.24, 10.461], [10.507, 10.739], [10.786, 10.971], [11.018, 11.146], [11.204, 11.367], [11.413, 11.483], [11.552, 11.576], [11.692, 11.877], [11.901, 12.028], [12.086, 12.33], [12.365, 12.771], [12.829, 12.946], [12.98, 13.108], [13.143, 13.317], [13.375, 13.503], [13.549, 13.863], [13.944, 14.06], [14.107, 14.571], [14.687, 14.826], [14.908, 14.931], [15.001, 15.186], [15.221, 15.302], [15.349, 15.465], [15.5, 15.523], [15.569, 15.964], [16.057, 16.115], [16.196, 16.382], [16.405, 16.475], [16.51, 16.556], [16.591, 16.754], [16.812, 17.404], [17.52, 17.717], [17.74, 17.926], [17.996, 18.251], [18.298, 18.402], [18.46, 18.762], [18.843, 19.006], [19.041, 19.122], [19.192, 19.517], [19.552, 19.807], [19.865, 19.923], [19.958, 20.097], [20.155, 20.538], [20.631, 20.922], [21.003, 21.316], [21.374, 21.897], [21.99, 22.698], [22.849, 23.023], [23.081, 23.151], [23.209, 23.395], [23.418, 23.673], [23.72, 23.975], [24.01, 24.231], [24.265, 24.347], [24.393, 24.463], [24.509, 25.043], [25.368, 25.496], [25.566, 26.111], [26.32, 26.495], [26.529, 26.692], [26.727, 26.947], [26.971, 27.04], [27.075, 27.179], [27.226, 27.516], [27.574, 27.644], [27.702, 27.934], [27.969, 28.027], [28.085, 28.155], [28.19, 28.561], [28.886, 29.002], [29.06, 29.188], [29.234, 29.293], [29.351, 29.467], [29.501, 29.641], [29.676, 30.082], [30.593, 30.732], [30.779, 30.837], [30.895, 31.034], [31.069, 31.127], [31.162, 31.231], [31.266, 31.649], [31.858, 31.998], [32.044, 32.183], [32.23, 32.392], [32.427, 32.648], [32.706, 33.077], [33.124, 33.205], [33.263, 33.669]],
  post: {
    hook: "In this world, everything a mom says comes true 😳",
    caption: "Mom's words come true… so I made her play Roblox 💸🌙 #roblox #robloxstory #inthisworld #mom #fyp",
    tags: ["roblox", "robloxstory", "inthisworld", "mom", "shorts"],
  },
  lines: [
    {
      text: "In this world, everything a mom says out loud comes true.",
      shot: {
        camera: { from: [0, 7, 16], to: [1, 5.6, 9], lookFrom: [1, 4, -2], lookTo: [1.5, 4.2, -2], fov: 46 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MOM} position={[2.5, 0, -2]} rotationY={-0.2} face="grin" time={time} rightArmUp={0.6} />
            <Character {...ME} position={[-1.5, 0, 0]} rotationY={0.5} face="shock" time={time} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "That's a problem, because my mom exaggerates.",
      shot: {
        camera: { from: [2.2, 5, 4.5], to: [2.3, 4.9, 3.4], lookFrom: [2.5, 4.5, -2], fov: 38 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MOM} position={[2.5, 0, -2]} rotationY={0} face="frown" time={time} armsOut={0.4 + Math.sin(time * 7) * 0.15} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "She said I'd freeze without a jacket.",
      shot: {
        camera: { from: [-1, 5.6, -0.5], to: [-0.5, 5.3, -3], lookFrom: [0, 4, -12], fov: 46 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={0.85}>
            <Snow time={time} />
            <Character {...MOM} position={[-2, 0, -13]} rotationY={0.6} face="frown" time={time} rightArmUp={0.15} armsForward={0.5} />
            <Character {...ME} position={[1.8, 0, -11]} rotationY={-0.9} face="smile" time={time} cap={undefined} hoodie={false} print={undefined} shirt="#ffd23f" />
          </DawnTownSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Mom" nameColor="#d59bff" text="You'll FREEZE without a jacket! 🥶" start={0.05} />,
      },
    },
    {
      text: "I turned into an ice cube.",
      shot: {
        camera: { from: [-2, 4.8, -3.5], to: [-1.4, 4.5, -5.5], lookFrom: [1.8, 3.4, -11], fov: 42 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={0.85}>
            <Snow time={time} />
            <Character {...ME} position={[1.8, 0, -11]} rotationY={-0.9} face="shock" time={time} cap={undefined} hoodie={false} print={undefined} shirt="#ffd23f" frozen />
          </DawnTownSet>
        ),
        overlay: (ctx) => <Flash ctx={ctx} at={0} />,
      },
    },
    {
      text: "She said my room was a pig sty.",
      shot: {
        camera: { from: [6, 6, 8], to: [5, 5.6, 6.5], lookFrom: [-1, 3.5, -3], fov: 46 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0.8}>
            <Character {...MOM} position={[6, 0, 1]} rotationY={-1.4} face="frown" time={time} rightArmUp={0.2} armsForward={0.6} />
            <Character {...ME} position={[0, 0, -1]} rotationY={0.9} face="neutral" time={time} />
          </BedroomSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Mom" nameColor="#d59bff" text="This room is a PIG STY! 🐷" start={0.05} />,
      },
    },
    {
      text: "Three pigs moved in.",
      shot: {
        camera: { from: [1.5, 6.5, 7], to: [0, 5.8, 4.5], lookFrom: [-4, 3, -4.5], fov: 44 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={0.8} pigs={3}>
            <Character {...ME} position={[2, 0, -1]} rotationY={-0.6} face="shock" time={time} />
          </BedroomSet>
        ),
      },
    },
    {
      text: "She said if I made that face again, it would stay that way.",
      shot: {
        camera: { from: [-3, 5.4, 9], to: [-2, 5.2, 7.5], lookFrom: [0, 4.4, 0], fov: 42 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...ME} position={[-1.5, 0, 0.5]} rotationY={0.7} face="evil" time={time} />
            <Character {...MOM} position={[2.5, 0, -0.5]} rotationY={-1.0} face="frown" time={time} armsForward={0.6} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "It stayed.",
      shot: {
        camera: { from: [-1.2, 5, 5.6], to: [-1.3, 4.9, 4.6], lookFrom: [-1.5, 4.6, 0.5], fov: 34 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...ME} position={[-1.5, 0, 0.5]} rotationY={0} face="evil" time={time} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "So I came up with a plan.",
      shot: {
        camera: { from: [-6, 5, 5], to: [-6.2, 4.9, 4], lookFrom: [-6.5, 4.4, 0], fov: 38 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} pc="ROBLOX" pcColor="#2a4fd6">
            <Character {...ME} position={[-6.5, 0, 0]} rotationY={0.2} face="evil" time={time} rightArmUp={0.35} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "I taught her to play Roblox.",
      shot: {
        camera: { from: [-3, 6, 4], to: [-4, 5.8, 2], lookFrom: [-8, 4.6, -6.5], fov: 44 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} pc="ROBLOX" pcColor="#2a4fd6">
            <Character {...MOM} position={PC_MOM} rotationY={Math.PI} face="neutral" time={time} armsForward={0.75} />
            <Character {...ME} position={[-5, 0, -4]} rotationY={-2.4} face="smile" time={time} rightArmUp={0.3} armsForward={0.5} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "One hour later she yelled, I'm the richest player in this game!",
      shot: {
        camera: { from: [-5, 5.6, 3], to: [-6, 5.4, 1.5], lookFrom: [-8, 4.6, -5], fov: 42, shake: 0.03 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} pc={"R$ 10,000,000,000"} pcColor="#1f9b3a">
            <Character {...MOM} position={[-8, 0, -3.4]} rotationY={0.3} face="grin" time={time} leftArmUp={0.9 + Math.sin(time * 9) * 0.1} rightArmUp={0.9 + Math.cos(time * 9) * 0.1} laugh={0.5} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Mom" nameColor="#d59bff" text="I'M THE RICHEST PLAYER IN THIS GAME! 🤑" start={0.25} />,
      },
    },
    {
      text: "Ten billion Robux. Instantly.",
      shot: {
        camera: { from: [-8, 5.1, -2.2], to: [-8, 5.1, -3.2], lookFrom: [-8, 5.1, -7.5], fov: 40 },
        world: ({ time }) => <FamilyHomeSet time={time} pc={"R$ 10,000,000,000"} pcColor="#1f9b3a" />,
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={10000000000} countStart={0.0} countEnd={0.45} />,
      },
    },
    {
      text: "Then my little brother spilled juice on her keyboard.",
      shot: {
        camera: { from: [-3, 5.4, -4.2], to: [-3.6, 5.2, -4.6], lookFrom: [-7.8, 3.4, -5.4], fov: 44 },
        world: ({ time, dur }) => (
          <FamilyHomeSet time={time} pc={"R$ 10,000,000,000"} pcColor="#1f9b3a" spill={between(time, dur * 0.45, dur * 0.8)}>
            <Character {...BRO} position={[-7.6, 0, -4.4]} rotationY={Math.PI} face="grin" time={time} scale={0.7} armsForward={0.8} />
            <Cup position={[-7.8, 3.15, -5.6]} tip={between(time, dur * 0.25, dur * 0.5)} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "She screamed, one more time and this family is moving to the moon.",
      shot: {
        camera: { from: [-6, 5.2, 3], to: [-6.6, 5, 1.6], lookFrom: [-7.5, 4.4, -3.5], fov: 40, shake: 0.04 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} pc="ERROR 💦" pcColor="#d6342f" spill={1}>
            <Character {...MOM} position={[-8, 0, -3.4]} rotationY={0.4} face="frown" time={time} armsOut={0.5 + Math.sin(time * 10) * 0.1} />
            <Character {...BRO} position={[-5.4, 0, -4]} rotationY={-1.2} face="shock" time={time} scale={0.7} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Mom" nameColor="#d59bff" text="ONE MORE TIME and this family is moving to THE MOON! 😡" start={0.15} />,
      },
    },
    {
      text: "He did it one more time.",
      shot: {
        camera: { from: [-5.8, 3.6, -0.6], to: [-6.1, 3.5, -1.5], lookFrom: [-7.3, 3, -4.6], fov: 42 },
        world: ({ time, dur }) => (
          <FamilyHomeSet time={time} pc="ERROR 💦" pcColor="#d6342f" spill={1}>
            <Character {...BRO} position={[-7.2, 0, -4.4]} rotationY={0.5} face="evil" time={time} scale={0.7} />
            <Cup position={[-7.8, 3.15, -5.6]} tip={between(time, dur * 0.3, dur * 0.6)} />
          </FamilyHomeSet>
        ),
      },
    },
    {
      text: "Now we live on the moon.",
      shot: {
        camera: { from: [6, 4, 22], to: [3, 7, 30], lookFrom: [0, 4, -6], lookTo: [-12, 18, -60], fov: 50 },
        world: ({ time }) => (
          <MoonSet time={time}>
            <Character {...DAD} position={[-3, 0, -2]} rotationY={0.3} face="shock" time={time} />
            <Character {...MOM} position={[0.5, 0, -1.5]} rotationY={0} face="frown" time={time} />
            <Character {...ME} position={[3.5, 0, -2]} rotationY={-0.3} face="evil" time={time} />
            <Character {...BRO} position={[6, 0, -1]} rotationY={-0.4} face="smile" time={time} scale={0.7} />
          </MoonSet>
        ),
        overlay: (ctx) => <Flash ctx={ctx} at={0} />,
      },
    },
    {
      text: "And Mom won't stop reminding us why.",
      shot: {
        camera: { from: [3, 5, 9], to: [2.6, 4.9, 7.6], lookFrom: [2, 3.8, -1.5], fov: 40 },
        world: ({ time }) => (
          <MoonSet time={time}>
            <Character {...MOM} position={[0.5, 0, -1.5]} rotationY={0.9} face="frown" time={time} rightArmUp={0.15} armsForward={0.7 + Math.sin(time * 8) * 0.08} />
            <Character {...BRO} position={[4.5, 0, -1]} rotationY={-1.6} face="sad" time={time} scale={0.7} />
          </MoonSet>
        ),
      },
    },
  ],
};
