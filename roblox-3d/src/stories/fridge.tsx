import React from "react";
import { AbsoluteFill } from "remotion";
import { BigLabel, ChatBubble, Flash } from "../engine/Overlays";
import { between } from "../engine/motion";
import type { ShotCtx, Story } from "../engine/types";
import { Character } from "../three/Character";
import type { Look } from "../three/Character";
import { FamilyHomeSet } from "../three/Sets2";
import { BurgerInteriorSet, Fridge, FridgeTownSet, GarageSet } from "../three/Sets3";
import { DAD, ME, MOM } from "./cast";

type V3 = [number, number, number];
const SIS: Look = { skin: "#f2c79b", shirt: "#ff7ab8", pants: "#3b2a5a", hair: "long", hairColor: "#2b1a10" };
const BIG = 20;

/** Kitchen fridge: back stays against the counter while it grows. */
const KitchenFridge: React.FC<{ s: number }> = ({ s }) => <Fridge position={[12.4, 0, -6.9 + 1.3 * s]} s={s} />;

const NewsBar: React.FC<{ ctx: ShotCtx }> = ({ ctx }) => {
  const k = between(ctx.time, 0, 0.25);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1380, transform: `translateX(${(1 - k) * -1100}px)` }}>
        <div
          style={{
            display: "inline-block",
            background: "#d6142b",
            color: "white",
            fontFamily: "Arial Black, Arial, sans-serif",
            fontWeight: 900,
            fontSize: 54,
            padding: "10px 30px",
          }}
        >
          BREAKING NEWS
        </div>
        <div
          style={{
            background: "rgba(255,255,255,0.95)",
            color: "#111",
            fontFamily: "Arial Black, Arial, sans-serif",
            fontWeight: 900,
            fontSize: 50,
            padding: "16px 30px",
          }}
        >
          TALLEST BUILDING ON EARTH… IS A FRIDGE
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const fridgeStory: Story = {
  id: "Fridge",
  title: "Food At Home",
  loop: true,
  voiceover: "vo/fridge.mp3",
  timings: [{ start: 0, end: 3.344 }, { start: 3.379, end: 4.679 }, { start: 4.725, end: 5.84 }, { start: 5.909, end: 7.396 }, { start: 7.43, end: 8.696 }, { start: 8.742, end: 10.112 }, { start: 10.147, end: 11.204 }, { start: 11.239, end: 12.678 }, { start: 12.701, end: 13.781 }, { start: 13.816, end: 15.987 }, { start: 16.01, end: 18.448 }, { start: 18.472, end: 20.538 }, { start: 20.596, end: 22.906 }, { start: 23.023, end: 24.311 }, { start: 24.485, end: 27.876 }, { start: 28.026, end: 30.836 }],
  wordTimes: [[0, 0.116], [0.163, 0.29], [0.36, 0.743], [0.766, 0.987], [1.033, 1.196], [1.219, 1.242], [1.3, 1.486], [1.544, 1.695], [1.741, 1.8], [1.846, 1.962], [1.985, 2.159], [2.183, 2.241], [2.287, 2.531], [2.566, 2.67], [2.717, 2.926], [2.949, 3.344], [3.379, 3.622], [3.669, 3.75], [3.785, 4.04], [4.063, 4.168], [4.191, 4.261], [4.296, 4.679], [4.725, 4.783], [4.876, 5.039], [5.062, 5.155], [5.19, 5.503], [5.561, 5.84], [5.909, 6.316], [6.385, 6.49], [6.536, 6.757], [6.78, 6.896], [6.92, 6.989], [7.024, 7.396], [7.43, 7.546], [7.605, 7.848], [7.895, 8.046], [8.069, 8.15], [8.197, 8.696], [8.742, 9.16], [9.195, 9.323], [9.358, 9.497], [9.52, 9.59], [9.625, 9.845], [9.88, 10.112], [10.147, 10.379], [10.426, 10.577], [10.612, 10.705], [10.763, 10.902], [10.937, 11.204], [11.239, 11.552], [11.61, 11.773], [11.819, 11.889], [11.935, 12.051], [12.074, 12.121], [12.144, 12.214], [12.237, 12.678], [12.701, 12.818], [12.887, 12.91], [12.98, 13.154], [13.189, 13.259], [13.305, 13.41], [13.456, 13.479], [13.526, 13.781], [13.816, 13.839], [13.955, 14.153], [14.176, 14.269], [14.327, 14.571], [14.617, 14.838], [14.907, 15.047], [15.07, 15.302], [15.337, 15.569], [15.604, 15.662], [15.697, 15.72], [15.766, 15.987], [16.01, 16.08], [16.126, 16.37], [16.393, 16.521], [16.556, 16.626], [16.649, 17.055], [17.102, 17.38], [17.403, 17.682], [17.717, 17.996], [18.03, 18.286], [18.344, 18.448], [18.472, 18.564], [18.623, 18.785], [18.831, 19.04], [19.075, 19.133], [19.168, 19.238], [19.273, 19.621], [19.667, 19.981], [20.05, 20.143], [20.213, 20.538], [20.596, 20.805], [20.886, 21.188], [21.246, 21.525], [21.56, 21.629], [21.664, 21.734], [21.792, 21.954], [22.012, 22.094], [22.14, 22.21], [22.256, 22.442], [22.477, 22.547], [22.593, 22.906], [23.023, 23.139], [23.173, 23.278], [23.336, 23.812], [23.87, 24.311], [24.485, 24.648], [24.741, 25.205], [25.321, 25.635], [25.67, 25.751], [25.809, 26.25], [26.32, 26.471], [26.517, 26.738], [26.773, 26.854], [26.889, 26.947], [27.005, 27.074], [27.121, 27.388], [27.434, 27.876], [28.026, 28.201], [28.259, 28.363], [28.433, 28.607], [28.653, 28.723], [28.758, 29.129], [29.176, 29.269], [29.315, 29.617], [29.733, 29.849], [29.907, 30.047], [30.081, 30.256], [30.29, 30.348], [30.395, 30.836]],
  post: {
    hook: "Every time Mom says “we have food at home”, the fridge grows 🍔",
    caption: "Food at home?! 🍔 Then Mom finally opened the fridge… #roblox #robloxstory #foodathome #mom #fyp",
    tags: ["roblox", "robloxstory", "foodathome", "mom", "shorts"],
  },
  lines: [
    {
      text: "In this world, every time a mom says we have food at home, her fridge grows.",
      shot: {
        camera: { from: [0, 5, 26], to: [0, 6, 17], lookFrom: [0, 10, -25], lookTo: [0, 13, -30], fov: 50 },
        world: ({ time, dur }) => (
          <FridgeTownSet time={time} s={2 + 1.4 * between(time, dur * 0.3, dur * 0.9)}>
            <Character {...MOM} position={[-3, 0, -9]} rotationY={0.2} face="frown" time={time} rightArmUp={0.55 + Math.sin(time * 6) * 0.08} />
          </FridgeTownSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Mom" nameColor="#ff9ad5" text="We have food at home." start={0.05} />,
      },
    },
    {
      text: "Ours is taller than the house.",
      shot: {
        camera: { from: [6, 2.4, 0], to: [5, 2.2, -2], lookFrom: [0, 12, -30], lookTo: [0, 16, -30], fov: 56 },
        world: ({ time }) => (
          <FridgeTownSet time={time} s={3.2}>
            <Character {...ME} position={[-1.5, 0, -9]} rotationY={Math.PI - 0.3} face="shock" time={time} headTilt={0.4} />
          </FridgeTownSet>
        ),
      },
    },
    {
      text: "I asked for burgers once.",
      shot: {
        camera: { from: [5.5, 6.2, 9], to: [5.8, 6, 7.6], lookFrom: [6.5, 4.4, -3.4], fov: 46 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} fridge={false}>
            <KitchenFridge s={1.05} />
            <Character {...ME} position={[3.5, 0, -1.5]} rotationY={2.0} face="smile" time={time} armsForward={0.35} />
            <Character {...MOM} position={[8.4, 0, -3.6]} rotationY={-1.1} face="neutral" time={time} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Me" text="Can we get burgers? 🍔" start={0.05} />,
      },
    },
    {
      text: "Boom. The fridge ate the kitchen.",
      shot: {
        camera: { from: [-1, 6, 10], to: [-2, 6.6, 12], lookFrom: [9, 6, -4], lookTo: [9, 7.5, -4], fov: 52, shake: 0.06 },
        world: ({ time, dur }) => (
          <FamilyHomeSet time={time} fridge={false}>
            <KitchenFridge s={1.05 + 1.5 * between(time, 0.05, dur * 0.55)} />
            <Character {...ME} position={[2.5, 0, 1.5]} rotationY={2.4} face="shock" time={time} leftArmUp={0.6} rightArmUp={0.6} />
            <Character {...MOM} position={[5.5, 0, 2]} rotationY={-2.6} face="shock" time={time} armsOut={0.4} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <Flash ctx={ctx} at={0} />,
      },
    },
    {
      text: "My sister asked for tacos.",
      shot: {
        camera: { from: [-4.5, 6, 17], to: [-4.6, 5.8, 15.5], lookFrom: [-4.5, 4.3, 5], fov: 44 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} fridge={false}>
            <KitchenFridge s={2.55} />
            <Character {...SIS} position={[-7, 0, 4.5]} rotationY={0.9} face="smile" time={time} />
            <Character {...MOM} position={[-2, 0, 5]} rotationY={-1.6} face="frown" time={time} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Sis" nameColor="#ff9ad5" text="Can we get tacos? 🌮" start={0.05} />,
      },
    },
    {
      text: "Boom. It ate the living room.",
      shot: {
        camera: { from: [4, 6.5, 14], to: [5, 7, 16], lookFrom: [-7, 6, 0], lookTo: [-7, 7.5, 0], fov: 52, shake: 0.06 },
        world: ({ time, dur }) => (
          <FamilyHomeSet time={time} fridge={false}>
            <KitchenFridge s={2.55} />
            <Fridge position={[-8, 0, 1]} s={0.3 + 1.9 * between(time, 0.05, dur * 0.55)} />
            <Character {...SIS} position={[4.5, 0, 6.5]} rotationY={-2.4} face="shock" time={time} leftArmUp={0.7} rightArmUp={0.7} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <Flash ctx={ctx} at={0} />,
      },
    },
    {
      text: "Dad asked for ice cream.",
      shot: {
        camera: { from: [1.8, 6, 16], to: [1.9, 5.8, 14.4], lookFrom: [2, 4.3, 3.5], fov: 44 },
        world: ({ time }) => (
          <FamilyHomeSet time={time} fridge={false} dinner={false}>
            <KitchenFridge s={2.55} />
            <Fridge position={[-8, 0, 1]} s={2.2} />
            <Character {...DAD} position={[0, 0, 4]} rotationY={0.7} face="grin" time={time} rightArmUp={0.45} />
            <Character {...MOM} position={[4, 0, 3.5]} rotationY={-1.3} face="frown" time={time} />
          </FamilyHomeSet>
        ),
        overlay: (ctx) => <ChatBubble ctx={ctx} name="Dad" nameColor="#7dff4f" text="Ice cream? 🍦" start={0.05} />,
      },
    },
    {
      text: "Boom. Now we live in the garage.",
      shot: {
        camera: { from: [-1, 6.8, 18], to: [-1.5, 6.2, 15], lookFrom: [-1.5, 3.8, 0], fov: 48 },
        world: ({ time }) => (
          <GarageSet time={time}>
            <Character {...DAD} position={[-6.5, 0, 0]} rotationY={0.3} face="sad" time={time} headTilt={-0.25} />
            <Character {...MOM} position={[-3, 0, -0.5]} rotationY={0.1} face="frown" time={time} />
            <Character {...SIS} position={[0.5, 0, 0.5]} rotationY={-0.2} face="sad" time={time} headTilt={-0.25} />
            <Character {...ME} position={[3.2, 0, 1]} rotationY={-0.4} face="sad" time={time} />
          </GarageSet>
        ),
        overlay: (ctx) => (
          <>
            <Flash ctx={ctx} at={0} />
            <BigLabel ctx={ctx} text="NEW HOME 🏠" start={0.3} />
          </>
        ),
      },
    },
    {
      text: "So I came up with a plan.",
      shot: {
        camera: { from: [3.2, 5.2, 6.4], to: [3.2, 5, 5.2], lookFrom: [3.2, 4.6, 1], fov: 36 },
        world: ({ time }) => (
          <GarageSet time={time}>
            <Character {...ME} position={[3.2, 0, 1]} rotationY={0} face="evil" time={time} rightArmUp={0.25} />
          </GarageSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="THE PLAN 😈" start={0.15} />,
      },
    },
    {
      text: "I begged for fast food one hundred times in a row.",
      shot: {
        camera: { from: [0, 3.6, 6], to: [0, 3.2, 3], lookFrom: [0, 7, -12], lookTo: [0, 22, -30], fov: 56 },
        world: ({ time, dur }) => {
          const beg = Math.min(1, time / (dur * 0.9));
          const pulse = Math.max(0, Math.sin(time * 22)) * 0.12;
          return (
            <FridgeTownSet time={time} s={3.2 + 7 * beg + pulse}>
              <Character {...ME} position={[-2.2, 0, -9]} rotationY={0.9} face="grin" time={time} armsForward={0.7} leftArmUp={0.3 + Math.abs(Math.sin(time * 11)) * 0.4} />
              <Character {...MOM} position={[2.2, 0, -10]} rotationY={-1.0} face="frown" time={time} rightArmUp={0.3 + Math.abs(Math.sin(time * 11 + 1)) * 0.3} />
            </FridgeTownSet>
          );
        },
        overlay: (ctx) => <BigLabel ctx={ctx} text={`ASK #${Math.min(100, Math.max(1, Math.ceil((ctx.t / 0.9) * 100)))}`} />,
      },
    },
    {
      text: "The fridge hit the clouds. Planes started flying around it.",
      shot: {
        camera: { from: [10, 28, 175], to: [-8, 40, 150], lookFrom: [0, 85, -55], lookTo: [0, 95, -55], fov: 50 },
        world: ({ time }) => <FridgeTownSet time={time} s={BIG} clouds planes={3} />,
      },
    },
    {
      text: "The news called it the tallest building on Earth.",
      shot: {
        camera: { from: [46, 5, 30], to: [40, 6, 26], lookFrom: [0, 110, -55], lookTo: [0, 125, -55], fov: 58 },
        world: ({ time }) => <FridgeTownSet time={time} s={BIG} clouds planes={2} />,
        overlay: (ctx) => <NewsBar ctx={ctx} />,
      },
    },
    {
      text: "Mom finally opened it to show me the food at home.",
      shot: {
        camera: { from: [10, 22, 125], to: [6, 26, 105], lookFrom: [0, 62, -40], lookTo: [0, 58, -40], fov: 56 },
        world: ({ time, dur }) => (
          <FridgeTownSet time={time} s={BIG} house={false} open={0.9 * between(time, dur * 0.25, dur * 0.9)}>
            <Character {...MOM} position={[-2, 0, -16]} rotationY={Math.PI} time={time} armsForward={0.5 + 0.3 * between(time, 0, dur * 0.3)} />
            <Character {...ME} position={[2, 0, -14.5]} rotationY={Math.PI - 0.2} time={time} headTilt={0.35} />
          </FridgeTownSet>
        ),
      },
    },
    {
      text: "It was completely empty.",
      shot: {
        camera: { from: [0, 12, -12], to: [0, 11, -19], lookFrom: [0, 9.5, -36], fov: 50 },
        world: ({ time }) => (
          <FridgeTownSet time={time} s={BIG} house={false} open={0.9}>
            <Character {...MOM} position={[-2.5, 6, -34]} rotationY={0.2} face="shock" time={time} />
            <Character {...ME} position={[2.5, 6, -33]} rotationY={-0.2} face="shock" time={time} />
          </FridgeTownSet>
        ),
        overlay: (ctx) => <BigLabel ctx={ctx} text="EMPTY 😐" color="#9fe0ff" start={0.3} />,
      },
    },
    {
      text: "She sighed, grabbed her keys, and drove us to the burger place.",
      shot: {
        camera: ({ time, dur }) => {
          const x = -24 + 66 * between(time, 0, dur);
          const p = (t: number): V3 => [-24 + 66 * between(t, 0, dur) - 4, 6, 20];
          return { from: p(0), to: p(dur), lookFrom: [-24, 3, -3], lookTo: [x, 3.5, -6], fov: 52 };
        },
        world: ({ time, dur }) => (
          <FridgeTownSet time={time} s={BIG} shop car={[-24 + 66 * between(time, 0, dur), 0, 3]} />
        ),
      },
    },
    {
      text: "Then she saw the prices and said, we have food at home.",
      shot: {
        camera: { from: [2.4, 5.6, -2], to: [1.9, 5.4, -1.2], lookFrom: [0.4, 4.6, 3.5], fov: 48 },
        world: ({ time, dur }) => (
          <BurgerInteriorSet time={time}>
            <Character {...MOM} position={[0, 0, 3]} rotationY={Math.PI} face={time < dur * 0.4 ? "shock" : "frown"} time={time} headTilt={0.15} />
            <Character {...ME} position={[3, 0, 4.5]} rotationY={Math.PI + 0.3} face="sad" time={time} />
          </BurgerInteriorSet>
        ),
        overlay: (ctx) => (
          <>
            <BigLabel ctx={ctx} text="BURGER $89 😳" color="#ff4f4f" top={1300} />
            <ChatBubble ctx={ctx} name="Mom" nameColor="#ff9ad5" text="We have food at home." start={0.4} />
          </>
        ),
      },
    },
  ],
};
