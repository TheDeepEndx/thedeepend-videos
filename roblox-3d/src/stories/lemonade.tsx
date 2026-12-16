import { BigLabel, ChatBubble, CurrencyCounter } from "../engine/Overlays";
import { between, travel } from "../engine/motion";
import type { Story } from "../engine/types";
import { Box, Character, TextPlane } from "../three/Character";
import { Cup, DawnTownSet, FamilyHomeSet, Paper } from "../three/Sets2";
import { BRO, DURT, MAX, MOM, SIS } from "./cast";
import type { Look } from "../three/Character";

type V3 = [number, number, number];
const ME_TAG = { name: "DURT", nameColor: "#ffd23f" };
const TAX_TAG = { name: "TAX MAN 🧾", nameColor: "#ff5a5a" };
const TAXMAN: Look = { skin: "#e8b98a", shirt: "#4a4f58", pants: "#2c2f35", hair: "slick", hairColor: "#7a7a7a", print: "TAX", printColor: "#ff4b4b" };
const STAND: V3 = [0, 0, -3];
const BEHIND: V3 = [0, 0, -4.6];
const FRONT: V3 = [3.4, 0, -2.4];
const TAX_FACE = -2.1;

const CashStack: React.FC<{ position: V3; n?: number }> = ({ position, n = 3 }) => (
  <group position={position}>
    {Array.from({ length: n }, (_, i) => (
      <Box key={i} size={[0.7, 0.16, 0.36]} position={[(i % 2) * 0.05, 0.08 + i * 0.17, 0]} color={i % 2 ? "#3f9a4c" : "#4fb35c"} tex="none" />
    ))}
  </group>
);

/** Durt's lemonade stand: wooden table, sign, pitcher, cups and a cash jar. */
const Stand: React.FC<{ sign?: string; cups?: number; tipped?: number; cash?: number; jar?: boolean }> = ({
  sign = "LEMONADE $1",
  cups = 3,
  tipped = 0,
  cash = 0,
  jar = true,
}) => (
  <group position={STAND}>
    <Box size={[4, 0.18, 1.6]} position={[0, 1.7, 0]} color="#c9a46a" tex="wood" />
    <Box size={[4, 1.5, 0.12]} position={[0, 0.85, 0.75]} color="#f6e27a" tex="none" />
    <TextPlane text="🍋 FRESH 🍋" position={[0, 0.95, 0.82]} width={3.4} height={0.8} color="#2a6a1f" />
    {[-1.85, 1.85].map((x) => (
      <Box key={x} size={[0.18, 5.6, 0.18]} position={[x, 2.8, -0.6]} color="#8a6a40" tex="wood" />
    ))}
    <TextPlane text={sign} position={[0, 5.3, -0.55]} width={3.8} height={0.9} color="#ffe14f" bg="#c23b2a" />
    <mesh position={[-1.2, 2.25, 0]}>
      <cylinderGeometry args={[0.34, 0.3, 0.9, 16]} />
      <meshStandardMaterial color="#fff27a" transparent opacity={0.85} roughness={0.15} />
    </mesh>
    {Array.from({ length: cups }, (_, i) => (
      <Cup key={i} position={[-0.3 + i * 0.6, 1.8, 0.2]} tip={i < tipped ? 1 : 0} />
    ))}
    {jar ? (
      <mesh position={[1.45, 2.15, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.7, 14]} />
        <meshStandardMaterial color="#cfe8ff" transparent opacity={0.45} roughness={0.1} />
      </mesh>
    ) : null}
    {cash > 0 ? <CashStack position={[1.1, 1.8, 0.35]} n={cash} /> : null}
  </group>
);

const Street: React.FC<{ time: number; children?: React.ReactNode }> = ({ time, children }) => (
  <DawnTownSet time={time} sun={1}>
    {children}
  </DawnTownSet>
);

const WIDE = { from: [0, 6.8, 15.5] as V3, to: [0, 6.2, 13] as V3, lookFrom: [0, 2.6, -3] as V3, fov: 50 };

export const lemonadeStory: Story = {
  id: "Lemonade",
  title: "Lemonade Tax",
  fps: 30,
  loop: true,
  voiceover: "vo/lemonade.mp3",
  timings: [{ start: 0, end: 1.8 }, { start: 1.916, end: 4.725 }, { start: 4.748, end: 6.142 }, { start: 6.223, end: 7.732 }, { start: 7.848, end: 8.986 }, { start: 9.056, end: 10.704 }, { start: 10.739, end: 12.318 }, { start: 12.399, end: 15.012 }, { start: 15.058, end: 16.08 }, { start: 16.126, end: 18.878 }, { start: 18.959, end: 20.619 }, { start: 20.654, end: 23.069 }, { start: 23.138, end: 26.807 }, { start: 26.842, end: 27.864 }, { start: 27.956, end: 31.428 }, { start: 31.486, end: 32.682 }, { start: 32.717, end: 34.876 }],
  wordTimes: [[0, 0.128], [0.163, 0.29], [0.337, 0.569], [0.604, 0.824], [0.859, 0.975], [1.033, 1.382], [1.428, 1.8], [1.916, 2.043], [2.09, 2.45], [2.473, 2.543], [2.589, 2.74], [2.786, 3.251], [3.297, 3.541], [3.587, 4.04], [4.075, 4.238], [4.261, 4.284], [4.319, 4.725], [4.748, 4.876], [4.946, 4.969], [5.062, 5.317], [5.352, 5.375], [5.41, 5.747], [5.77, 6.142], [6.223, 6.385], [6.455, 6.711], [6.745, 6.792], [6.873, 7.012], [7.036, 7.245], [7.268, 7.732], [7.848, 7.999], [8.034, 8.104], [8.127, 8.324], [8.382, 8.522], [8.568, 8.777], [8.812, 8.986], [9.056, 9.474], [9.497, 9.95], [10.008, 10.159], [10.205, 10.704], [10.739, 11.053], [11.088, 11.517], [11.575, 11.842], [11.877, 12.318], [12.399, 12.817], [12.852, 13.305], [13.363, 13.56], [13.607, 14.106], [14.129, 14.164], [14.234, 14.408], [14.431, 14.559], [14.594, 15.012], [15.058, 15.104], [15.186, 15.279], [15.337, 15.488], [15.522, 15.697], [15.743, 16.08], [16.126, 16.277], [16.323, 16.37], [16.416, 16.614], [16.672, 16.869], [16.916, 17.125], [17.171, 17.275], [17.322, 17.647], [17.693, 17.798], [17.856, 18.088], [18.123, 18.181], [18.227, 18.286], [18.332, 18.878], [18.959, 19.063], [19.121, 19.145], [19.203, 19.319], [19.342, 19.423], [19.447, 19.656], [19.702, 20.015], [20.108, 20.352], [20.399, 20.619], [20.654, 20.979], [21.002, 21.072], [21.107, 21.316], [21.385, 21.792], [21.85, 22.082], [22.117, 22.186], [22.221, 22.558], [22.581, 23.069], [23.138, 23.359], [23.394, 23.835], [23.87, 23.997], [24.044, 24.125], [24.16, 24.264], [24.311, 24.741], [24.891, 25.17], [25.24, 25.437], [25.484, 25.634], [25.669, 25.82], [25.867, 26.064], [26.099, 26.807], [26.842, 27.028], [27.074, 27.33], [27.364, 27.864], [27.956, 28.073], [28.131, 28.316], [28.351, 28.409], [28.467, 28.943], [29.001, 29.176], [29.222, 29.268], [29.315, 29.698], [29.768, 29.919], [30.011, 30.046], [30.162, 30.499], [30.557, 30.882], [30.94, 31.428], [31.486, 31.648], [31.718, 31.765], [31.811, 32.02], [32.078, 32.148], [32.217, 32.682], [32.717, 32.763], [32.844, 32.972], [33.018, 33.146], [33.169, 33.227], [33.297, 33.692], [33.808, 34.098], [34.156, 34.876]],
  post: {
    hook: "I Sold Lemonade For $12. The Tax Man Took $11.99. 🍋",
    caption: "I Sold Lemonade For $12. The Tax Man Took $11.99. 🍋💀 #roblox #robloxstory #inthistown #lemonade #fyp",
    tags: ["roblox", "robloxstory", "inthistown", "lemonade", "shorts"],
  },
  lines: [
    {
      text: "In this town, kids pay taxes too.",
      shot: {
        camera: WIDE,
        world: ({ time }) => (
          <Street time={time}>
            <Stand />
            <Character {...DURT} {...ME_TAG} position={BEHIND} face="smile" time={time} armsOut={0.3} />
            <Character {...TAXMAN} {...TAX_TAG} position={[5, 0, 0]} rotationY={-1.2} face="evil" time={time} />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="KIDS PAY TAXES 💀" color="#ff5a5a" start={0.3} />,
      },
    },
    {
      text: "My allowance is four dollars. After taxes, it's a coupon.",
      shot: {
        camera: { from: [-2, 6, 15], to: [-2.2, 5.6, 13], lookFrom: [-2.2, 3, 2.6], fov: 50 },
        world: ({ time, dur }) => {
          const late = time > dur * 0.55;
          return (
            <FamilyHomeSet time={time}>
              <Character {...MOM} position={[0.4, 0, 2.6]} rotationY={-0.9} face="smile" time={time} armsForward={0.6} />
              <Character {...DURT} {...ME_TAG} position={[-4.6, 0, 2.6]} rotationY={0.9} face={late ? "frown" : "grin"} time={time} armsForward={0.5} />
              {late ? <Paper position={[-2.2, 3.4, 3.2]} rotation={[0, 0.3, 0]} text={"COUPON\n5% OFF\nSOAP"} size={[1.3, 1]} /> : null}
            </FamilyHomeSet>
          );
        },
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={4} to={0} cents label="ALLOWANCE AFTER TAXES" countStart={0.45} countEnd={0.7} />,
      },
    },
    {
      text: "So I opened a lemonade stand.",
      shot: {
        camera: { from: [-3, 3.6, 8], to: [-1.5, 3.4, 7], lookFrom: [0, 2.4, -3], fov: 44 },
        world: ({ time }) => (
          <Street time={time}>
            <Stand />
            <Character {...DURT} {...ME_TAG} position={BEHIND} face="grin" time={time} armsOut={0.9} />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="DURT'S LEMONADE 🍋" color="#ffe14f" start={0.15} />,
      },
    },
    {
      text: "Day one, I made twelve dollars.",
      shot: {
        camera: { from: [5, 5.4, 10], to: [3.5, 5, 9], lookFrom: [0, 2.2, -2.5], fov: 48 },
        world: ({ time }) => (
          <Street time={time}>
            <Stand cash={2} />
            <Character {...DURT} {...ME_TAG} position={BEHIND} face="grin" time={time} rightArmUp={0.8} />
            {[BRO, SIS, MAX].map((k, i) => (
              <Character key={i} {...k} position={[-2.2 + i * 2.2, 0, -0.4 + (i % 2) * 1.2]} rotationY={Math.PI + (i - 1) * 0.25} face="smile" time={time + i} />
            ))}
          </Street>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0} to={12} cents label="DAY ONE 🍋" color="#7dff8a" countStart={0.1} countEnd={0.8} />,
      },
    },
    {
      text: "Then the tax man showed up.",
      shot: {
        camera: { from: [4, 5, 13], to: [3.4, 4.6, 11], lookFrom: [3, 2.6, -2], fov: 50 },
        world: ({ time, dur }) => {
          const g = travel(time, { from: [12, 0, 1], to: FRONT, start: 0, end: dur * 0.85, face: TAX_FACE });
          return (
            <Street time={time}>
              <Stand cash={2} />
              <Character {...DURT} {...ME_TAG} position={BEHIND} rotationY={0.5} face="shock" time={time} />
              <Character {...TAXMAN} {...TAX_TAG} {...g} face="evil" time={time} />
            </Street>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text="THE TAX MAN 🕴️" color="#ff5a5a" start={0.35} />,
      },
    },
    {
      text: "Lemonade tax. Two dollars.",
      shot: {
        camera: { from: [-1.2, 4.6, 9], to: [-0.6, 4.4, 8], lookFrom: [1.8, 3, -3.2], fov: 46 },
        world: ({ time }) => (
          <Street time={time}>
            <Stand cash={2} />
            <Character {...DURT} {...ME_TAG} position={BEHIND} rotationY={0.4} face="frown" time={time} />
            <Character {...TAXMAN} {...TAX_TAG} position={FRONT} rotationY={TAX_FACE} face="evil" time={time} rightArmUp={0.7} />
          </Street>
        ),
        overlay: (ctx) => (
          <>
            <CurrencyCounter ctx={ctx} from={12} to={10} cents countStart={0.4} countEnd={0.7} />
            <ChatBubble ctx={ctx} name="TAX MAN 🧾" nameColor="#ff5a5a" text="Lemonade tax. $2 🍋" top={560} start={0.05} />
          </>
        ),
      },
    },
    {
      text: "Table tax. Five dollars.",
      shot: {
        camera: { from: [-4.4, 3.8, 8.2], to: [-3.8, 3.6, 7.4], lookFrom: [1.4, 2.6, -3], fov: 48 },
        world: ({ time }) => (
          <Street time={time}>
            <Stand cash={1} />
            <Character {...DURT} {...ME_TAG} position={BEHIND} rotationY={0.4} face="frown" time={time} />
            <Character {...TAXMAN} {...TAX_TAG} position={FRONT} rotationY={TAX_FACE} face="evil" time={time} armsForward={0.7} />
          </Street>
        ),
        overlay: (ctx) => (
          <>
            <CurrencyCounter ctx={ctx} from={10} to={5} cents countStart={0.4} countEnd={0.7} />
            <ChatBubble ctx={ctx} name="TAX MAN 🧾" nameColor="#ff5a5a" text="Table tax. $5 🪑" top={560} start={0.05} />
          </>
        ),
      },
    },
    {
      text: "Smiling tax. Four ninety-nine. I wasn't even smiling.",
      shot: {
        camera: { from: [0.8, 3.2, 2.6], to: [0.6, 3.1, 2], lookFrom: [0, 2.9, -4.6], fov: 42 },
        world: ({ time }) => (
          <Street time={time}>
            <Stand cash={1} />
            <Character {...DURT} {...ME_TAG} position={BEHIND} face="blank" time={time} />
          </Street>
        ),
        overlay: (ctx) => (
          <>
            <CurrencyCounter ctx={ctx} from={5} to={0.01} cents countStart={0.15} countEnd={0.45} />
            <ChatBubble ctx={ctx} name="TAX MAN 🧾" nameColor="#ff5a5a" text="Smiling tax. $4.99 😁" top={560} start={0.02} />
            <BigLabel ctx={ctx} text="NOT SMILING 😐" color="#9fd0ff" top={1180} start={0.55} />
          </>
        ),
      },
    },
    {
      text: "I had one cent left.",
      shot: {
        camera: { from: [-1.2, 3.2, 2.2], to: [-0.8, 3.1, 1.6], lookFrom: [0, 2.9, -4.6], fov: 42 },
        world: ({ time }) => (
          <Street time={time}>
            <Stand jar />
            <Character {...DURT} {...ME_TAG} position={BEHIND} face="sad" time={time} headTilt={0.25} />
          </Street>
        ),
        overlay: (ctx) => <CurrencyCounter ctx={ctx} from={0.01} to={0.01} cents color="#ff6b6b" label="LEFT 💀" />,
      },
    },
    {
      text: "Then he drank three cups for free. He called it an inspection.",
      shot: {
        camera: { from: [0.8, 4.6, 9.4], to: [1.2, 4.4, 8.4], lookFrom: [1.8, 3, -3], fov: 48 },
        world: ({ time, dur }) => {
          const drunk = Math.min(3, Math.floor((time / (dur * 0.6)) * 3));
          return (
            <Street time={time}>
              <Stand tipped={drunk} />
              <Character {...DURT} {...ME_TAG} position={BEHIND} rotationY={0.4} face="frown" time={time} />
              <Character {...TAXMAN} {...TAX_TAG} position={FRONT} rotationY={TAX_FACE} face="grin" time={time} rightArmUp={0.55 + 0.25 * Math.abs(Math.sin(time * 5))} />
              <Cup position={[FRONT[0] - 0.7, 3.5 + 0.2 * Math.sin(time * 5), FRONT[2] - 0.1]} tip={0.35} />
            </Street>
          );
        },
        overlay: (ctx) => (
          <>
            <BigLabel ctx={ctx} text={`FREE CUPS: ${Math.min(3, Math.floor((ctx.t / 0.6) * 3) + 1)}`} color="#ffe14f" start={0.05} />
            <ChatBubble ctx={ctx} name="TAX MAN 🧾" nameColor="#ff5a5a" text="It's an inspection 🔍" top={560} start={0.55} />
          </>
        ),
      },
    },
    {
      text: "So I read his tax book. Page one.",
      shot: {
        camera: { from: [-2.2, 4.6, 4.4], to: [-1.8, 4.3, 3.6], lookFrom: [0.2, 2.4, -2.6], fov: 42 },
        world: ({ time }) => (
          <Street time={time}>
            <Stand cups={0} jar={false} />
            <Character {...DURT} {...ME_TAG} position={BEHIND} face="neutral" time={time} armsForward={0.6} />
            <Paper position={[0.2, 1.82, -2.8]} rotation={[-Math.PI / 2, 0, 0]} text={"OFFICIAL\nTAX BOOK\n📕"} glow />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="PAGE ONE 📖" color="#ffffff" start={0.45} />,
      },
    },
    {
      text: "Anyone who drinks lemonade pays the lemonade tax.",
      shot: {
        camera: { from: [0.2, 6, -1.6], to: [0.2, 5.5, -2], lookFrom: [0.2, 1.8, -2.9], fov: 44 },
        world: ({ time }) => (
          <Street time={time}>
            <Stand cups={0} jar={false} />
            <Paper position={[0.2, 1.82, -2.9]} rotation={[-Math.PI / 2, 0, 0]} size={[3, 2.2]} text={"RULE 1:\nANYONE WHO\nDRINKS LEMONADE\nPAYS THE\nLEMONADE TAX"} glow />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="ANYONE 👀" color="#ffe14f" top={1180} start={0.35} />,
      },
    },
    {
      text: "Three cups, at his own rates. Plus every free cup since 1990.",
      shot: {
        camera: { from: [-3, 4.6, 9.4], to: [-2.4, 4.4, 8.6], lookFrom: [1.6, 2.9, -3], fov: 48 },
        world: ({ time }) => (
          <Street time={time}>
            <Stand tipped={3} />
            <Character {...DURT} {...ME_TAG} position={BEHIND} rotationY={0.4} face="evil" time={time} rightArmUp={0.9} />
            <Character {...TAXMAN} {...TAX_TAG} position={FRONT} rotationY={TAX_FACE} face="shock" time={time} />
          </Street>
        ),
        overlay: (ctx) => (
          <>
            <ChatBubble ctx={ctx} {...ME_TAG} text="3 cups x your rates 🧮" top={520} start={0.05} />
            <BigLabel ctx={ctx} text="SINCE 1990 😳" color="#ff5a5a" top={1180} start={0.55} />
          </>
        ),
      },
    },
    {
      text: "Four thousand dollars.",
      shot: {
        camera: { from: [0.2, 4, 9.6], to: [0.6, 3.8, 8.2], lookFrom: [1.6, 3, -3.2], fov: 48 },
        world: ({ time }) => (
          <Street time={time}>
            <Stand tipped={3} />
            <Character {...DURT} {...ME_TAG} position={BEHIND} face="evil" time={time} armsOut={0.8} />
            <Character {...TAXMAN} {...TAX_TAG} position={FRONT} rotationY={TAX_FACE} face="shock" time={time} />
          </Street>
        ),
        overlay: (ctx) => (
          <>
            <CurrencyCounter ctx={ctx} from={0.01} to={4000} cents color="#7dff8a" label="HE OWES ME 😈" countStart={0.05} countEnd={0.75} />
          </>
        ),
      },
    },
    {
      text: "He paid in cash. Then he cried, so I charged crying tax.",
      shot: {
        camera: { from: [-1.6, 4.6, 9.6], to: [-1, 4.4, 8.6], lookFrom: [1.8, 2.9, -3], fov: 48 },
        world: ({ time, dur }) => {
          const crying = time > dur * 0.4;
          return (
            <Street time={time}>
              <Stand tipped={3} cash={8} />
              <Character {...DURT} {...ME_TAG} position={BEHIND} rotationY={0.4} face="grin" time={time} />
              <Character {...TAXMAN} {...TAX_TAG} position={FRONT} rotationY={TAX_FACE} face={crying ? "sad" : "frown"} time={time} headTilt={crying ? 0.3 : 0} laugh={crying ? 0.5 : 0} />
            </Street>
          );
        },
        overlay: (ctx) => (
          <>
            <BigLabel ctx={ctx} text="💵 PAID IN CASH" color="#7dff8a" start={0.05} />
            <ChatBubble ctx={ctx} {...ME_TAG} text="Crying tax. $5 😭" top={560} start={0.6} />
          </>
        ),
      },
    },
    {
      text: "Now he works my register.",
      shot: {
        camera: { from: [-5, 4.6, 8], to: [-4, 4.3, 7], lookFrom: [0, 2.4, -2.8], fov: 46 },
        world: ({ time }) => (
          <Street time={time}>
            <Stand sign="DURT INC. 🍋" cash={6} />
            <Character {...TAXMAN} name="EMPLOYEE #1" nameColor="#9fd0ff" position={BEHIND} face="sad" time={time} armsForward={0.5} />
            <Character {...DURT} {...ME_TAG} shades position={[-3.2, 0, -0.6]} rotationY={0.7} face="grin" time={time} armsOut={0.2} />
          </Street>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="NEW EMPLOYEE 🧾" color="#9fd0ff" start={0.2} />,
      },
    },
    {
      text: "I pay him, of course. After taxes.",
      shot: {
        camera: { ...WIDE, from: [0.5, 6.6, 14.5], to: [0, 6.8, 15.5] },
        world: ({ time, dur }) => (
          <Street time={time}>
            <Stand sign="DURT INC. 🍋" cash={6} />
            <Character {...TAXMAN} name="EMPLOYEE #1" nameColor="#9fd0ff" position={BEHIND} face="sad" time={time} />
            <Character {...DURT} {...ME_TAG} position={[2.6, 0, -0.6]} rotationY={-0.5 - 0.4 * between(time, dur * 0.4, dur * 0.7)} face="evil" time={time} rightArmUp={0.6} />
          </Street>
        ),
        overlay: (ctx) => (
          <>
            <CurrencyCounter ctx={ctx} from={1} to={0.01} cents label="HIS PAYCHECK 💀" countStart={0.45} countEnd={0.75} />
          </>
        ),
      },
    },
  ],
};
