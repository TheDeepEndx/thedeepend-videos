import type React from "react";
import { BigLabel, ChatBubble, CurrencyCounter, Flash } from "../engine/Overlays";
import type { ShotCtx, Story } from "../engine/types";
import { Box, Character, TextPlane } from "../three/Character";
import type { Look } from "../three/Character";
import { Car } from "../three/World";
import { BedroomSet, ComputerDesk, DawnTownSet, FamilyHomeSet, Paper } from "../three/Sets2";
import { DURT, MOM } from "./cast";

type V3 = [number, number, number];
const ME_TAG = { name: "DURT", nameColor: "#ffd23f" };
const MOM_TAG = { name: "MOM", nameColor: "#d59bff" };
const MONEY_MOM: Look = { ...MOM, shirt: "#2f7d3a", pants: "#1f4a26", hair: "long", hairColor: "#5cbf4f", print: "$", printColor: "#d8f5c0" };
const BALD_MOM: Look = { ...MONEY_MOM, hair: "none" };
const TAXMAN: Look = { skin: "#e8b98a", shirt: "#3a3f4a", pants: "#2a2d35", hair: "slick", hairColor: "#555", print: "TAX", printColor: "#ff5a5a" };

/** One flat dollar bill. */
const Bill: React.FC<{ position: V3; rotation?: V3; s?: number }> = ({ position, rotation = [0, 0, 0], s = 1 }) => (
  <group position={position} rotation={rotation} scale={s}>
    <Box size={[1.1, 0.5, 0.04]} position={[0, 0, 0]} color="#6fc46a" tex="none" />
    <TextPlane text="$" position={[0, 0, 0.03]} width={0.4} height={0.4} color="#1f5a22" />
  </group>
);

/** Bills swirling around a point (cash tornado). */
const Swirl: React.FC<{ time: number; center: V3; n?: number; r?: number }> = ({ time, center, n = 14, r = 2.4 }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const a = time * 2.2 + (i / n) * Math.PI * 2;
      const y = center[1] + ((i * 0.53 + time * 1.4) % 5) - 1;
      return <Bill key={i} position={[center[0] + Math.cos(a) * r, y, center[2] + Math.sin(a) * r]} rotation={[a, a * 0.7, 0]} />;
    })}
  </>
);

/** A stack of cash on a table or in a hand. */
const Stack: React.FC<{ position: V3; h?: number }> = ({ position, h = 0.5 }) => (
  <Box size={[1.2, h, 0.6]} position={[position[0], position[1] + h / 2, position[2]]} color="#5fb85a" tex="none" />
);

const DAY = (text: string, color = "#ffe14f") => (ctx: ShotCtx) => <BigLabel ctx={ctx} text={text} color={color} start={0} />;

export const madeOfMoneyStory: Story = {
  id: "MadeOfMoney",
  title: "Made Of Money",
  fps: 30,
  loop: true,
  voiceover: "vo/madeofmoney.mp3",
  timings: [{ start: 0, end: 2.183 }, { start: 2.679, end: 4.223 }, { start: 4.638, end: 6.17 }, { start: 6.597, end: 7.595 }, { start: 7.998, end: 9.972 }, { start: 10.375, end: 12.314 }, { start: 12.741, end: 15.155 }, { start: 15.617, end: 16.778 }, { start: 17.204, end: 19.77 }, { start: 20.196, end: 21.265 }, { start: 21.726, end: 22.933 }, { start: 23.406, end: 25.322 }, { start: 25.76, end: 27.362 }],
  wordTimes: [[0, 0.128], [0.163, 0.29], [0.337, 0.627], [0.697, 1.01], [1.045, 1.068], [1.115, 1.277], [1.347, 1.521], [1.579, 1.8], [1.846, 2.183], [2.679, 2.783], [2.853, 2.876], [2.957, 3.132], [3.166, 3.224], [3.282, 3.399], [3.457, 3.55], [3.596, 3.793], [3.828, 4.223], [4.638, 4.765], [4.812, 5.079], [5.125, 5.218], [5.241, 5.311], [5.334, 5.462], [5.508, 5.59], [5.613, 5.752], [5.776, 5.822], [5.868, 6.17], [6.597, 6.968], [7.003, 7.142], [7.189, 7.293], [7.363, 7.595], [7.998, 8.126], [8.173, 8.3], [8.335, 8.532], [8.567, 8.695], [8.741, 8.95], [8.985, 9.299], [9.345, 9.392], [9.461, 9.612], [9.647, 9.972], [10.375, 10.468], [10.515, 10.689], [10.724, 10.898], [10.933, 10.967], [11.037, 11.188], [11.234, 11.583], [11.618, 11.734], [11.768, 11.931], [11.966, 12.314], [12.741, 12.857], [12.903, 13.193], [13.217, 13.333], [13.379, 13.472], [13.53, 13.844], [13.902, 14.006], [14.053, 14.076], [14.122, 14.215], [14.238, 14.262], [14.296, 14.552], [14.621, 15.155], [15.617, 15.779], [15.803, 15.872], [15.907, 16.104], [16.162, 16.29], [16.348, 16.546], [16.592, 16.778], [17.204, 17.39], [17.448, 17.634], [17.669, 17.727], [17.785, 18.063], [18.087, 18.342], [18.458, 18.574], [18.621, 18.748], [18.795, 18.992], [19.039, 19.294], [19.329, 19.77], [20.196, 20.313], [20.359, 20.522], [20.556, 20.614], [20.638, 20.696], [20.765, 21.265], [21.726, 21.854], [21.9, 21.97], [22.004, 22.086], [22.121, 22.167], [22.213, 22.353], [22.388, 22.457], [22.492, 22.585], [22.62, 22.933], [23.406, 23.534], [23.604, 23.627], [23.708, 24.021], [24.068, 24.149], [24.172, 24.242], [24.277, 24.439], [24.532, 24.683], [24.718, 24.857], [24.881, 24.927], [24.985, 25.322], [25.76, 26.015], [26.062, 26.48], [26.503, 26.723], [26.77, 27.362]],
  post: {
    hook: "Mom Said Do You Think I'm Made Of Money? Now She IS 💀",
    caption: "Mom Said Do You Think I'm Made Of Money? Now She IS 💀 #roblox #robloxstory #inthistown #mom #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "mom", "shorts"],
  },
  lines: [
    {
      text: "In this town, everything a mom says comes true.",
      shot: {
        camera: { from: [0, 7, 16], to: [0.6, 6.2, 12.5], lookFrom: [0.5, 3.8, -1], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MOM} {...MOM_TAG} position={[2.5, 0, -1.5]} rotationY={-0.7} face="smile" time={time} rightArmUp={0.5} />
            <Character {...DURT} {...ME_TAG} position={[-2, 0, 0.8]} rotationY={0.7} face="neutral" time={time + 2} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="MOM'S WORDS COME TRUE ✨" color="#d59bff" start={0.25} />,
      },
    },
    {
      text: "So I asked my mom for five dollars.",
      shot: {
        camera: { from: [-10, 6, 13.5], to: [-9, 5.8, 12], lookFrom: [0.2, 3.4, -0.5], fov: 46 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MOM} position={[2, 0, -1.5]} rotationY={-1.2} face="neutral" time={time} />
            <Character {...DURT} {...ME_TAG} position={[-1.4, 0, 0]} rotationY={1.1} face="grin" time={time} armsForward={0.8} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Durt" nameColor="#ffd23f" text="Can I have $5? 🙏" start={0.05} />,
      },
    },
    {
      text: "She said, Do you think I'm made of money?",
      shot: {
        camera: { from: [5, 5, 10], to: [4.4, 4.8, 8.6], lookFrom: [1.6, 4, -1.4], fov: 44 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MOM} {...MOM_TAG} position={[1.6, 0, -1.4]} rotationY={-0.3} face="frown" time={time} armsOut={0.6} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Mom" nameColor="#d59bff" text="Do you think I'm made of money?! 😤" start={0.1} />,
      },
    },
    {
      text: "Poof. Now she is.",
      shot: {
        camera: { from: [0, 6, 13], to: [0, 5.6, 11], lookFrom: [1.6, 3.8, -1.4], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MONEY_MOM} {...MOM_TAG} position={[1.6, 0, -1.4]} rotationY={-0.2} face="shock" time={time} armsOut={0.9} />
            <Swirl time={time} center={[1.6, 3, -1.4]} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => (
          <>
            <Flash ctx={ctx} at={0} />
            <BigLabel ctx={ctx} text="POOF 💵" color="#7dff8a" start={0.1} />
          </>
        ),
      },
    },
    {
      text: "Her hair turned into dollar bills. I took five.",
      shot: {
        camera: { from: [-7, 7.4, 12.5], to: [-6.4, 7, 11.2], lookFrom: [0.5, 4, -1], fov: 46 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MONEY_MOM} position={[1.6, 0, -1.4]} rotationY={-0.9} face="neutral" time={time} />
            {[0, 1, 2].map((i) => (
              <Bill key={i} position={[1.4 + i * 0.3, 5.4 + i * 0.2, -1.8 + i * 0.3]} rotation={[0.3, i, 0.2]} s={0.8} />
            ))}
            <Character {...DURT} {...ME_TAG} position={[-1, 0, 0]} rotationY={1} face="grin" time={time} rightArmUp={time > 1.2 ? 1 : 0.3} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={5} label="DURT 😎" color="#7dff8a" countStart={0.55} countEnd={0.8} />,
      },
    },
    {
      text: "The next day, I took fifty. She didn't notice.",
      shot: {
        camera: { from: [10, 5.4, 12], to: [9, 5.2, 10.6], lookFrom: [3, 3.4, -1.5], fov: 46 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...MONEY_MOM} position={[4, 0, -3]} rotationY={Math.PI} face="neutral" time={time} armsForward={0.7} />
            <Character {...DURT} {...ME_TAG} position={[2.2, 0, -0.6]} rotationY={2.6} face="wink" time={time} rightArmUp={0.9} />
            <Stack position={[0.4, 0, 0.6]} h={0.6} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => (
          <>
            <BigLabel ctx={ctx} text="DAY 2" color="#ffe14f" start={0} />
            <CurrencyCounter ctx={ctx} from={5} to={55} label="DURT 😎" color="#7dff8a" top={420} countStart={0.2} countEnd={0.5} />
          </>
        ),
      },
    },
    {
      text: "By Friday, Mom was bald, and I had a gaming PC.",
      shot: {
        camera: { from: [6, 7.4, 14.5], to: [5, 6.8, 13], lookFrom: [0.8, 3.8, -2], fov: 50 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={1}>
            <ComputerDesk position={[-1, 0, -2.6]} screen="RGB 🔥 240 FPS" screenColor="#ff4fd8" time={time} />
            <Character {...DURT} {...ME_TAG} position={[-1, 0, 0.2]} rotationY={Math.PI} face="grin" time={time} />
            <Character {...BALD_MOM} {...MOM_TAG} position={[2.9, 0, -1.8]} rotationY={-1.3} face="frown" time={time} />
          </BedroomSet>
        ),
        overlay: (ctx) => (
          <>
            <BigLabel ctx={ctx} text="FRIDAY 🧑‍🦲" color="#ffe14f" start={0} />
            <CurrencyCounter ctx={ctx} from={55} to={2400} label="GAMING PC 🖥️" color="#7dff8a" top={420} countStart={0.5} countEnd={0.8} />
          </>
        ),
      },
    },
    {
      text: "Then the tax man showed up.",
      shot: {
        camera: { from: [-9, 4.4, 14], to: [-7.5, 4.4, 12], lookFrom: [0, 3, 0], fov: 46 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={1} cars={false}>
            <Car position={[-4, 0, 3]} color="#2a2d35" />
            <Character {...TAXMAN} position={[Math.min(1, -3 + time * 3), 0, 0.6]} rotationY={1.4} face="evil" time={time} />
            <Box size={[0.9, 0.7, 0.3]} position={[Math.min(1, -3 + time * 3) + 0.6, 1.6, 1]} color="#3a2414" tex="none" />
          </DawnTownSet>
        ),
        overlay: DAY("TAX MAN 💼", "#ff5a5a"),
      },
    },
    {
      text: "Mom counts as income now. She owes forty thousand dollars.",
      shot: {
        camera: { from: [2.4, 5.8, 13], to: [2, 5.6, 11.6], lookFrom: [0.3, 3.8, 0], fov: 46 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={1} cars={false}>
            <Character {...TAXMAN} position={[-1.6, 0, 0]} rotationY={0.6} face="evil" time={time} armsForward={0.9} />
            <Paper position={[-0.6, 4.2, 1]} rotation={[0, 0.3, 0]} text={"TAX BILL\nMOM: $40,000"} size={[2, 1.3]} />
            <Character {...BALD_MOM} {...MOM_TAG} position={[1.9, 0, -0.4]} rotationY={-0.6} face="shock" time={time} />
          </DawnTownSet>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={-40000} label="MOM OWES 😳" color="#ff5a5a" countStart={0.45} countEnd={0.85} />,
      },
    },
    {
      text: "She paid it in eyebrows.",
      shot: {
        camera: { from: [-4, 6.4, 9], to: [-3.6, 6, 8], lookFrom: [0.6, 4.4, 0], fov: 42 },
        world: ({ time }) => (
          <DawnTownSet time={time} sun={1} cars={false}>
            <Character {...BALD_MOM} position={[2, 0, -0.4]} rotationY={-1} face="sad" time={time} armsForward={0.9} />
            <Character {...TAXMAN} position={[-1.4, 0, 0.4]} rotationY={1} face="smile" time={time} armsForward={0.6} />
            <Bill position={[0.4, 3.4 + Math.sin(time * 6) * 0.1, 0.4]} rotation={[0, 0.4, 0.1]} s={0.5} />
            <Bill position={[0.1, 3.6 + Math.cos(time * 6) * 0.1, 0.5]} rotation={[0, -0.3, -0.1]} s={0.5} />
          </DawnTownSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="PAID IN EYEBROWS 🤨" color="#7dff8a" start={0.15} />,
      },
    },
    {
      text: "Now she has to ask me for money.",
      shot: {
        camera: { from: [-4, 6.6, 13], to: [-3.4, 6.2, 11.6], lookFrom: [0.9, 3.6, -0.5], fov: 50 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={1}>
            <ComputerDesk position={[-1, 0, -2.6]} screen="RGB 🔥 240 FPS" screenColor="#ff4fd8" time={time} />
            <Character {...DURT} {...ME_TAG} position={[-1, 0, 0.2]} rotationY={0.9} face="neutral" time={time} />
            <Character {...BALD_MOM} {...MOM_TAG} position={[2.4, 0, 0.6]} rotationY={-1.4} face="sad" time={time} armsForward={0.8} />
          </BedroomSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Mom" nameColor="#d59bff" text="Can I have $5? 🥺" start={0.35} />,
      },
    },
    {
      text: "So I said, Do you think I'm made of money?",
      shot: {
        camera: { from: [1.5, 5, 9], to: [1.2, 4.8, 8], lookFrom: [-1, 4, 0.2], fov: 44 },
        world: ({ time }) => (
          <BedroomSet time={time} sun={1}>
            <Character {...DURT} {...ME_TAG} position={[-1, 0, 0.2]} rotationY={0.4} face="evil" time={time} armsOut={0.6} />
          </BedroomSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Durt" nameColor="#ffd23f" text="Do you think I'm made of money? 😏" start={0.1} />,
      },
    },
    {
      text: "Nothing happened. Only moms.",
      shot: {
        camera: { from: [0, 7, 16], to: [0.4, 6.6, 14.5], lookFrom: [0.5, 3.8, -1], fov: 50 },
        world: ({ time }) => (
          <FamilyHomeSet time={time}>
            <Character {...BALD_MOM} {...MOM_TAG} position={[2.5, 0, -1.5]} rotationY={-0.7} face="grin" time={time} />
            <Character {...DURT} {...ME_TAG} position={[-2, 0, 0.8]} rotationY={0.7} face="blank" time={time + 2} armsOut={0.4} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="ONLY MOMS 🙃" color="#d59bff" start={0.45} />,
      },
    },
  ],
};
