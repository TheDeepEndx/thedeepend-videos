import React from "react";
import type { Shot, Story } from "../engine/types";
import { Avatar, Part, type AvatarPose } from "../three/Avatar";
import { Sky } from "../three/Daylight";
import { Bits, Cyl, Wheel, add3, airBits, burst, eo, ei, hash, jolt, lerp, mix3, rumble, shotCam, sway, sparkles, trail, type Bit } from "../three/action";
import { Board, Bill, Picket, Rooster, S01, Slab, Tree2, ease, popIn, type V3 } from "../three/kit";
import { DAD2, DURT2, MOM2, STOREMAN } from "./cast2";
import { CarWash, ChaseStreet, Chute, Cop, CopCap, Elephant, Giraffe, GiraffeTop, Grass, Heli, Knock, LOT, Megaphone, NoWheels, Penguin, PizzaBox, PoliceCar, Road, RollHouse, Scooter, SkyTown, Station, Sun, WALL, Wrench, type HouseProps, type KnockKind } from "./chaseSets";
void React;

/** "The police are chasing my house." First ACTION story: one chase, one clear step after another, one-shot cameras that never stand still. */
const PI = Math.PI;
const talkOf = (t: number, on = true) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) : 0);
const DUST = ["#d9c39a", "#e8d6b2", "#cbb186"], SMOKE = ["#ffffff", "#e9edf2", "#d5dbe3"];
/** The rolling house in the world, driving along +x. Bounces, leans into turns. */
const Mv: React.FC<{ x: number; y?: number; z?: number; yaw?: number; pitch?: number; roll?: number; children: React.ReactNode }> = ({ x, y = 0, z = 0, yaw = 0, pitch = 0, roll = 0, children }) => <group position={[x, y, z]} rotation={[0, PI / 2 + yaw, 0]}><group rotation={[pitch, 0, roll]}>{children}</group></group>;
const hop = (t: number, a = 1) => a * (0.28 * Math.abs(Math.sin(t * 10.5)) + 0.12 * Math.abs(Math.sin(t * 17 + 1)));
const scream = (t: number): AvatarPose => ({ face: "shock", rightArmUp: 0.86 + 0.1 * Math.sin(t * 17), leftArmUp: 0.86 + 0.1 * Math.sin(t * 17 + 2), armsOut: 0.25, headTilt: 0.05 * Math.sin(t * 13), time: t });
const driving = (t: number, steer: number, p: AvatarPose = {}): AvatarPose => ({ face: "angry", armsForward: 0.78, rightArmUp: -steer * 0.12, leftArmUp: steer * 0.12, armInR: 0.12, armInL: 0.12, lean: 0.12, headTilt: 0.02, time: t, ...p });
const panicDad = (t: number): AvatarPose => ({ face: "worried", rightArmUp: 0.62, leftArmUp: 0.62, elbowR: 2.1, elbowL: 2.1, armInR: 0.3, armInL: 0.3, headTurn: 0.3 * Math.sin(t * 6), time: t });
/** Dust from all four wheels. */
const wheelDust = (time: number, X: (t: number) => number, z = 0, since = -99, size = 1.45, colors = DUST): Bit[] => [-9, 9].flatMap((q, i) => trail(time, { rate: 30, life: 0.7, at: (b) => [X(b) - 3 + 3 * hash(b * 91), 0.7, z + q + 2 * (hash(b * 57) - 0.5)], vel: [6, 5, q * 0.4], spread: 4.6, size, seed: i + 1, since, colors }));

/* ================= 18 -> 1: the chase starts in front of the police station (T = 0 is the loop point) ================= */
const HX = (T: number) => (T < -0.4 ? 0 : T < 0.28 ? 30 * (T + 0.4) ** 2 : 30 * 0.68 ** 2 + 40.8 * (T - 0.28));
const CARS: [number, number, number][] = [[-8, 15.2, 0.02], [-24, -14.5, 0.08], [-33, 13, 0.12], [-46, -8, 0.18]];
const KN: [KnockKind, number, number][] = [["cone", 17, -5], ["post", 23, -9.5], ["cone", 27, 4], ["bin", 33, -9], ["cone", 37, 8], ["bin", 42, 9], ["cone", 47, -3], ["post", 53, 9.5], ["bin", 59, -9], ["cone", 63, 2]];
const ages = (T: number, x: number) => { let lo = -0.4, hi = 12; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (HX(m) + 2 < x) lo = m; else hi = m; } return T - lo; };
const loopCam = (T: number) => { const X = HX(T), k = ease((T - 0.3) / 1.15); return { p: add3([X, 0, 0], mix3([35, 10, 14], [44, 28, 18], k)), l: add3([X, 0, 0], mix3([-2, 7.8, 3.5], [-14, 4.5, 2], k)), fov: lerp(60, 57, k) }; };
const Loop: React.FC<{ T: number; house?: HouseProps; y?: number; extra?: React.ReactNode }> = ({ T, house, y = 0, extra }) => { const X = HX(T), go = S01((T + 0.4) / 0.4), st = 0.13 * Math.sin(T * 3.2) * S01(T * 3); return <>
  <Sun /><ChaseStreet x={X - 20} back={130} ahead={70} lamps={false} skip={(i, s) => s < 0 && (i === 0 || i === -1)} /><Station position={[-14, 0, -31]} />
  <Mv x={X} y={y + hop(T, go)} yaw={-st} pitch={-0.05 * go * (1 - S01(T * 2))} roll={0.022 * Math.sin(T * 7) * go}><RollHouse r={3.4} big spin={X / 5} steer={st} time={T + 5} mom={driving(T + 5, st, { face: T > -0.45 ? "angry" : "worried" })} durt={T > -0.5 ? scream(T + 5) : { face: "neutral", time: T + 5 }} door={1.95 + 0.12 * Math.sin(T * 9)} inDoor={<Avatar {...DAD2} time={T + 5} face={T > 0.25 ? "shock" : "grin"} rightArmUp={0.93} leftArmUp={0.2} elbowL={0.8} armsOut={0.05} holdR={<Wrench s={0.7} />} />} hole giraffe={<GiraffeTop time={T + 5} h={6.4} bend={0.12 + 0.05 * Math.sin(T * 9)} turn={0.35} nod={0.1} chew />} {...house} /></Mv>
  {CARS.map(([x, z, d], i) => { const b = T - d; return <PoliceCar key={i} position={[x + HX(b) * (i < 2 ? 1 : 0.98), 0.3 * Math.abs(Math.sin(b * 12 + i)) * S01(b + 0.4), z + Math.sin(b * 2.4 + i) * 1.6 * S01(b * 2)]} rotationY={PI / 2 - 0.09 * Math.cos(b * 2.4 + i) * S01(b * 2)} time={T + 5 + i * 0.13} siren={S01((T + 0.62) / 0.12)} roll={HX(b) / 3} pitch={-0.05 * S01((b + 0.4) * 4) * (1 - S01(b * 2))} />; })}
  <Heli position={[X - 26 + Math.sin(T * 1.4) * 2, 34 + Math.sin(T * 2.2), -7]} rotation={[0.16, PI / 2, 0.06 * Math.sin(T * 2)]} time={T + 5} />
  {KN.map(([k, x, z], i) => <Knock key={i} k={k} at={[x, 0, z]} age={ages(T, x)} push={[34, 17 + (i % 3) * 5, z * (0.5 + 0.5 * hash(i)) + (i % 2 ? 7 : -7)]} seed={i} />)}
  <Bits max={150} items={wheelDust(T, HX, 0, -0.4, 1.8)} /><Bits max={60} items={airBits(X + 14)} />{extra}
</>; };
const s1: Shot = { camera: ({ time }) => { const c = loopCam(time); return shotCam(c.p, c.l, c.fov, rumble(time, 0.16)); }, world: ({ time }) => <Loop T={time} /> };

/* ================= 2: Dad and the wheels ================= */
const Crate: React.FC<{ text: string; position: V3; rotationY?: number; s?: number; open?: boolean; bg?: string }> = ({ text, position, rotationY = 0, s = 1, open, bg = "#ffffff" }) => <group position={position} rotation={[0, rotationY, 0]} scale={s}><Part size={[4.6, 3.6, 3.4]} position={[0, 1.8, 0]} color="#c8925a" />{[-1, 1].map((k) => <Part key={k} size={[4.8, 0.4, 3.6]} position={[0, k > 0 ? 3.4 : 0.25, 0]} color="#a87440" />)}<Board rows={[text]} size={[4.1, 1.7]} position={[0, 1.85, 1.75]} bg={bg} fg={bg === "#ffffff" ? "#17181c" : "#ffffff"} edge="#17181c" depth={0.06} />{open ? <Part size={[4.4, 0.2, 3.2]} position={[-2.7, 4.6, 0]} rotation={[0, 0, 1.1]} color="#c8925a" /> : null}</group>;
const Yard: React.FC<{ children: React.ReactNode }> = ({ children }) => <><Sun dir={[26, 44, 34]} /><Sky /><Grass /><Road from={-270} to={270} z={40} />{[[-48, -26], [48, -30]].map(([x, z], i) => <Tree2 key={i} position={[x, 0, z]} s={1.6} turn={i} />)}{[-34, -20, -7, 9, 24, 38].map((x, i) => <Tree2 key={x} position={[x, 0, -36 - (i % 2) * 9]} s={1.5} turn={i * 2} color={i % 2 ? "#4a9340" : "#58a34a"} />)}<Picket from={[-40, -20]} to={[40, -20]} /><Slab size={[17, 0.12, 40]} position={[0, 0.02, 2]} color="#cfccc4" tex="concrete" rep={6} />{children}</>;
const s2: Shot = {
  camera: ({ time }) => { return shotCam(mix3([24, 3.6, 7.5], [29, 6.6, 26], ease((time - 0.5) / 0.75)), mix3([10, 4.2, -5.2], [3.4, 7.4, -3], ease((time - 0.5) / 0.75)), 55, jolt(time - 0.42, 0.5)); },
  world: ({ time }) => { const hit = time - 0.42, a = S01(time / 0.42), w: V3 = [lerp(17, 8.7, a * a), 1.7 + Math.sin(a * PI) * 5 + (1 - a) * 5, lerp(4, -2.6, a)]; const sq = hit > 0 ? Math.exp(-hit * 7) * Math.sin(hit * 26) * 0.35 : 0; const swing = hit < 0 ? 0.75 : lerp(0.75, 0.3, eo(hit / 0.12)); const show = ease((time - 0.85) / 0.25); return <Yard>
    <group position={[0, 0.4 * (hit < 0 ? 1 : 0) + sq, 0]}><RollHouse time={time} mom={{ face: "worried", time, rightArmUp: 0.3, elbowR: 1.2, headTurn: 0.5 }} durt={{ face: hit > 0 ? "grin" : "smile", time, headTurn: 0.5, headTilt: 0.2, rightArmUp: hit > 0 ? 0.9 : 0 }} fly={(i) => (i === 1 ? { p: hit > 0 ? [8.7, 1.7, -2.6] : w, r: [0, 0, (1 - a) * 3] } : null)} /></group>
    <group position={[lerp(13, 13.4, show), 0, lerp(-7.4, -2.2, show)]} rotation={[0, lerp(-0.75, 0.75, show), 0]}><Avatar {...DAD2} time={time} face={show > 0.4 ? "grin" : "happy"} rightArmUp={show > 0.3 ? 0.08 : swing} leftArmUp={show * 0.62} elbowL={show * 0.6} lean={hit > 0 && hit < 0.3 ? 0.2 : 0} holdR={<Wrench />} /></group>
    <Crate text="WHEELS" position={[13.6, 0, -13.5]} rotationY={1} open bg="#e23b2e" /><Rooster position={[13, 0, 4.6]} rotationY={0.9} s={1} peck={0.4 * Math.max(0, Math.sin(time * 8))} />
    <Bits max={40} items={[...burst(hit, { n: 26, at: [9.6, 1, -2], speed: 12, up: 9, size: 0.95, g: 24, life: 0.8, colors: DUST })]} /><Bits max={14} shape="star" color="#ffe14d" glow items={hit > 0 && hit < 0.4 ? Array.from({ length: 9 }, (_, i) => ({ p: [10 + Math.cos(i * 0.7) * hit * 14, 2 + Math.sin(i * 0.7) * hit * 14, -1] as V3, s: 2.4 * (1 - hit / 0.4), r: [0, 0.8, i] as V3 })) : []} />
  </Yard>; },
};

/* ================= 3: no brakes ================= */
const roll3 = (t: number) => 26 * Math.max(0, t - 0.12) ** 2;
const s3: Shot = {
  camera: ({ time }) => { const k = ease((time - 0.15) / 1.2); return shotCam(mix3([20.5, 5.4, 26], [16.4, 5, 22.4], k), mix3([10.4, 4.6, 0], [13.5, 3.6, 4], k), 55, rumble(time, 0.05)); },
  world: ({ time }) => { const z = roll3(time), gone = ease((time - 0.5) / 0.25), look = ease((time - 0.95) / 0.2); return <Yard>
    <group position={[-1.5, hop(time, S01(time * 2)), z]} rotation={[0.04, 0, 0.02 * Math.sin(time * 9)]}><RollHouse time={time} spin={z / 1.7} mom={{ face: "shock", time, rightArmUp: 0.85, leftArmUp: 0.85 }} durt={scream(time)} door={0.6 + 0.3 * Math.sin(time * 8)} /></group>
    <Avatar {...DAD2} position={[10.3, 0, 4.6]} rotationY={lerp(lerp(0.15, -0.95, gone), 0.25, look)} time={time} face={gone > 0.2 ? "shock" : "smug"} leftArmUp={lerp(0.42, look > 0.4 ? 0.62 : 0.3, gone)} elbowL={look * 2.1} armInL={look * 0.3} rightArmUp={look * 0.62} elbowR={look * 2.1} armInR={look * 0.3} headTurn={-0.35 * look} headTilt={0.12 * look} />
    <Crate text="BRAKES" position={[15.2, 0, 5.2]} rotationY={0.1} bg="#e23b2e" s={1.05} /><Rooster position={[15.6, 3.85, 5]} rotationY={-0.1} s={0.85} peck={0.5 * Math.max(0, Math.sin(time * 9))} />
    <Bits max={150} items={[-9, 9].flatMap((q, i) => trail(time, { rate: 16, life: 0.8, at: (b) => [q - 1.5, 0.6, roll3(b) - 8], vel: [0, 3, -2], spread: 3, size: 1.9, seed: i, since: 0.2, colors: DUST }))} />
  </Yard>; },
};

/* ================= running chase, used by 4-7, 9, 11 ================= */
const V = 38;
type Run = { time: number; x0?: number; dirt?: number; house?: HouseProps; swerve?: number; cars?: [number, number][]; children?: React.ReactNode; knocks?: [KnockKind, number, number][]; speed?: number; heli?: boolean; z?: number; lamps?: boolean };
const swayZ = (t: number, a: number) => Math.sin(t * 3.4) * a, swayYaw = (t: number, a: number, v = V) => -Math.atan2(Math.cos(t * 3.4) * 3.4 * a, v);
const Chase: React.FC<Run> = ({ time, x0 = 0, dirt = 0.75, house, swerve = 1.2, cars = [], children, knocks = [], speed = V, heli, z = 0, lamps }) => { const X = (t: number) => x0 + speed * t, x = X(time), st = -swayYaw(time, swerve, speed); return <>
  <Sun /><ChaseStreet x={x - 20} back={110} ahead={60} lamps={lamps} />
  <Mv x={x} y={hop(time)} z={z + swayZ(time, swerve)} yaw={-st} roll={0.02 * Math.sin(time * 6.8) + st * 0.18}><RollHouse spin={x / 4} steer={st} time={time} dirt={dirt} door={0.45 + 0.2 * Math.sin(time * 9)} mom={driving(time, st)} dad={panicDad(time)} durt={scream(time)} {...house} /></Mv>
  {cars.map(([dx, dz], i) => <PoliceCar key={i} position={[x + dx + Math.sin(time * 2 + i) * 1.4, 0.25 * Math.abs(Math.sin(time * 12 + i)), dz + Math.sin(time * 2.6 + i * 2) * 1]} rotationY={PI / 2 - 0.06 * Math.cos(time * 2.6 + i * 2)} time={time + i * 0.13} roll={x / 3} />)}
  {heli ? <Heli position={[x - 30, 32 + Math.sin(time * 2), 5]} rotation={[0.16, PI / 2, 0]} time={time} /> : null}
  {knocks.map(([k, kx, kz], i) => <Knock key={i} k={k} at={[kx, 0, kz]} age={(x + 2 - kx) / speed} push={[speed * 0.95, 15 + (i % 3) * 5, kz * 0.7 + (i % 2 ? 8 : -8)]} seed={i + 3} />)}
  <Bits max={150} items={wheelDust(time, X, z)} /><Bits max={60} items={airBits(x + 12)} />{children}
</>; };

/* 4: Mom at the wheel; the camera flies back out of the window. */
const s4: Shot = {
  camera: ({ time }) => { const x = V * time, k = ease((time - 0.75) / 0.95); const y = hop(time) * (1 - k); return shotCam(add3([x, y, swayZ(time, 1.8)], mix3([9.4, 7.5, 3.4], [33, 15, -9], k)), add3([x, y, swayZ(time, 1.8)], mix3([-2, 6.2, 3.1], [-3, 6.3, 0], k)), lerp(52, 58, k), sway(time, 0.09)); },
  world: ({ time }) => <Chase time={time} swerve={1.8} cars={[[-24, 15], [-27, -14]]} heli knocks={[["bin", 62, 9], ["cone", 66, -6], ["post", 72, -9.5], ["cone", 78, 3], ["hydrant", 82, 9]]} />,
};
/* 5: the cop pulls up next to them. */
const CARZ = 15.5;
const s5: Shot = {
  camera: ({ time }) => { const x = V * time, k = ease(time / 1.5); return shotCam(add3([x, 0, 0], mix3([15, 8.4, 25], [9.4, 8.8, 22.4], k)), add3([x, 0, 0], mix3([-1, 6, 14.2], [-0.4, 5.8, 14.9], k)), 54, rumble(time, 0.08)); },
  world: ({ time }) => { const x = V * time, cx = x + lerp(-13, 2, eo(time / 0.55)) + Math.sin(time * 2.6) * 0.5; return <Chase time={time} x0={0} lamps={false} swerve={0.6} cars={[[-30, 9]]} house={{ mom: driving(time, 0, { headTurn: -0.7, face: "worried" }) }}><PoliceCar position={[cx, 0.2 * Math.abs(Math.sin(time * 12)), CARZ]} rotationY={PI / 2} time={time} roll={x / 3} cop={{ time, face: "angry", talk: 0, rotationY: -0.12, rightArmUp: 0.36, elbowR: 1.35, armInR: 0.55, hat: <><CopCap /><Megaphone /></>, leftArmUp: 0.36 + 0.08 * Math.sin(time * 15), headTurn: 0.1 }} />
    <Bits max={14} shape="box" glow color="#ffffff" items={[]} /></Chase>; },
};
/* 6: Mom leans out and shouts; then we see how big a house is. */
const s6: Shot = {
  camera: ({ time }) => { const x = V * time, k = ease((time - 0.98) / 0.42); const y = hop(time) * (1 - k); return shotCam(add3([x, y, 0], mix3([10.2, 7.6, 6], [37, 19, 21], k)), add3([x, y, 0], mix3([-1, 6.3, 3.6], [-2, 5.2, 4], k)), lerp(50, 57, k), sway(time, lerp(0.07, 0.14, k))); },
  world: ({ time }) => { const w = S01((time - 1.1) * 2) * 2.6, x = V * time; return <Chase time={time} lamps={false} swerve={0.4 + w} cars={[[-28, -12]]} heli knocks={[["bin", 70, -10], ["cone", 74, 9], ["post", 80, 10], ["bin", 85, -8], ["cone", 90, 5]]} house={{ mom: { face: "angry", talk: talkOf(time), time, headTurn: -0.5, headTilt: -0.04, lean: 0.3, armsForward: 0.55, leftArmUp: 0.3 + 0.14 * Math.sin(time * 12), rightArmUp: 0.1, armsOut: 0.05 } }}><PoliceCar position={[x + 1 - S01((time - 1.3) * 1.2) * 14, 0.2 * Math.abs(Math.sin(time * 12)), CARZ + 1 + w * 0.6]} rotationY={PI / 2 + 0.2 * S01((time - 1.2) * 2)} time={time} roll={x / 3} cop={{ time, face: time > 1.1 ? "shock" : "angry", rightArmUp: time > 1.1 ? 0.8 : 0.3, leftArmUp: time > 1.1 ? 0.8 : 0.1 }} /></Chase>; },
};
/* 7: pizza delivery at full speed. */
const PIZZA = { ...STOREMAN, top: "polo" as const, shirt: "#e23b2e", accent: "#ffffff", cap: "#e23b2e", hair: "buzz", mustache: undefined, pants: "#23304a" };
const s7: Shot = {
  camera: ({ time }) => { const x = V * time, k = ease(time / 2.3); return shotCam(add3([x, 0, 0], mix3([29, 6.6, -17], [25, 7.2, -14.5], k)), add3([x, 0, 0], mix3([3, 5.4, -7.6], [2.4, 5.6, -7.4], k)), 52, rumble(time, 0.07)); },
  world: ({ time }) => { const x = V * time, a = time - 0.62, fl = S01(a / 0.75), got = fl >= 1, sx = x + 5.6, sz = -11.4 + Math.sin(time * 3) * 0.4; const box: V3 = [lerp(sx - 0.4, x + 2.2, fl), lerp(4.6, 6.6, fl) + Math.sin(fl * PI) * 3.4, lerp(sz + 2.2, -4.5, fl)]; const pay = S01((time - 1.55) / 0.55); return <Chase time={time} swerve={0} cars={[[-25, 13], [-30, -3 - 9]]} house={{ durt: null, door: 1.75, inDoor: <Avatar {...DURT2} time={time} face={got ? "grin" : "shock"} armsForward={got ? 0.62 : 0.78} elbowR={got ? 0.5 : 0} elbowL={got ? 0.5 : 0} lean={got ? 0 : 0.2} headTurn={0.35} holdR={null} />, children: got ? <PizzaBox position={[4.4, 3.35, 0.75]} rotation={[0.25, 0, 0]} s={0.95} /> : null }}>
    <group position={[sx, 0.12 * Math.abs(Math.sin(time * 14)), sz]} rotation={[0, PI / 2, 0]}><Scooter time={time} roll={x / 3} rider={<Avatar {...PIZZA} position={[0, 1.25, -1.1]} sit={1} time={time} face={"neutral"} headTurn={a < 1.2 ? -0.75 : 0.1} armsForward={a < 0 ? 0.6 : 0.55} leftArmUp={0} rightArmUp={a < 0 ? 0.1 : a < 0.35 ? 0.3 : 0} armInR={a < 0.35 ? -0.7 : 0} />} /></group>
    {got ? null : <PizzaBox position={a < 0 ? [sx + 0.3, 4.5, sz + 2.5] : box} rotation={[a > 0 ? Math.sin(fl * PI) * 0.9 : 0.1, a > 0 ? a * 11 : 0.4, 0]} s={a > 0 ? 1.2 : 1} />}
    {pay > 0 && pay < 1 ? <Bill position={[lerp(x + 2, sx - 0.4, pay), 6 + Math.sin(pay * PI) * 2.2 - pay * 1.2, lerp(-5, sz + 1, pay)]} rotation={[pay * 9, PI / 2 + pay * 5, 0]} s={1.9} /> : null}
  </Chase>; },
};

/* ================= 8: car wash ================= */
const foamOn = (time: number, k: number): Bit[] => Array.from({ length: Math.round(70 * k) }, (_, i) => { const h = (j: number) => hash(i * 4.3 + j * 9.7); const edge = i % 3; const p: V3 = edge === 0 ? [(h(1) - 0.5) * 15, 0.5 + h(2) * 3, 0.9 + h(3) * 0.5] : edge === 1 ? [(h(1) > 0.5 ? 1 : -1) * (7.2 + h(4) * 0.5), h(2) * 9, 0.4 - h(3) * 6] : [(h(1) - 0.5) * 13, WALL + 0.4 + (1 - Math.abs(h(1) - 0.5) * 2) * 6.6, 0.6 - h(3) * 6]; return { p: [p[0], p[1] + Math.sin(time * 3 + i) * 0.05, p[2]] as V3, s: (0.9 + h(5) * 1.7) * Math.min(1, k * 1.3) }; });
const s8: Shot = {
  camera: ({ time }) => { const k = ease(time / 1.9); return shotCam(mix3([54, 10, 12], [73, 7.2, 10], k), mix3([10, 14, 0], [30, 7.5, 0], k), lerp(60, 56, k), rumble(time, 0.12)); },
  world: ({ time }) => { const X = (t: number) => -44 + 43 * t, x = X(time), wet = S01((x + 10) / 18); return <><Sun /><ChaseStreet x={20} back={130} ahead={90} skip={(i) => i === 0} /><CarWash time={time} />
    <Mv x={x} y={hop(time)} roll={0.02 * Math.sin(time * 7)}><RollHouse spin={x / 4} time={time} dirt={0.75 * (1 - wet)} mom={driving(time, 0, { face: wet > 0.3 ? "shock" : "angry" })} dad={panicDad(time)} durt={{ ...scream(time), face: "shock" }} door={0.3}><Bits max={80} shape="ball" rough={0.4} items={foamOn(time, wet)} /></RollHouse></Mv>
    <Bits max={130} shape="ball" rough={0.35} items={[...burst(time - 1.02, { n: 90, at: [14, 9, 0], seed: 5, speed: 12, up: 16, push: [26, 0, 0], size: 1.9, g: 30, box: [2, 18, 20], floor: 0 })]} />
    <Bits max={120} shape="ball" color="#bfeaff" rough={0.1} items={[-1, 1].flatMap((s) => trail(time, { rate: 26, life: 0.6, at: (b) => [-9 + (Math.floor(b * 26) % 4) * 6, 17, s * 11], vel: [6, -16, -s * 10], spread: 5, size: 0.8, seed: s + 4, colors: ["#e6f8ff", "#a9e0ff"] }))} />
    <Bits max={150} items={wheelDust(time, X, 0, -9, 1.5, ["#dff4ff", "#ffffff"])} /></>; },
};
/* 9: clean, in slow motion. */
const bubbles = (time: number, x: number): Bit[] => Array.from({ length: 34 }, (_, i) => { const h = (j: number) => hash(i * 6.1 + j * 3.3), u = (time * 0.35 + h(1)) % 1; return { p: [x - 14 + h(2) * 24, 3 + u * 22, (h(3) - 0.5) * 26 + Math.sin(time * 3 + i) * 0.8] as V3, s: 0.5 + h(4) * 1.2 }; });
const s9: Shot = {
  camera: ({ time }) => { const x = 20 * time, k = ease(time / 1.7); return shotCam(add3([x, 0, 0], mix3([31, 3.4, 13], [27, 8.2, -9], k)), add3([x, 0, 0], mix3([-1, 8.4, 0], [-1, 8.2, 0], k)), 57, rumble(time * 0.6, 0.06)); },
  world: ({ time }) => { const x = 20 * time; return <Chase time={time} speed={20} dirt={0} swerve={0} cars={[[-24, 14], [-29, -13]]} house={{ mom: { face: "happy", armsForward: 0.78, time }, dad: { face: "happy", rightArmUp: 0.85, time }, durt: { face: "happy", rightArmUp: 0.95, leftArmUp: 0.5, elbowL: 1.4, time, hat: <Bits max={7} shape="ball" rough={0.4} items={[[0, 0.75, 0, 0.9], [0.4, 0.55, 0.1, 0.7], [-0.4, 0.55, 0.1, 0.7], [0, 0.6, 0.4, 0.7], [0.1, 1.15, 0, 0.6], [0, 0.55, -0.4, 0.8], [0, 1.45, 0, 0.35]].map(([a, b, c, d]) => ({ p: [a, b, c] as V3, s: d }))} /> }, children: <Bits max={26} shape="ball" rough={0.4} items={foamOn(time, 1).filter((_, i) => i % 3 === 0).slice(0, 24).map((b) => ({ ...b, p: [b.p[0], b.p[1] - time * 1.3, b.p[2]] as V3, s: (b.s as number) * Math.max(0, 0.9 - time * 0.4) }))} /> }}>
    <Bits max={40} shape="ball" color="#d9f4ff" opacity={0.5} rough={0.05} items={bubbles(time, x)} /><Bits max={26} shape="star" glow items={sparkles(time, 22, [1, 14, 16], [x + 2.6, 9, 0], PI / 2, 1.9)} />
  </Chase>; },
};

/* ================= 10: the zoo ================= */
const s10: Shot = {
  camera: ({ time }) => { const k = ease((time - 0.25) / 1.5); return shotCam(mix3([49, 8.5, 12], [73, 13, 20], k), mix3([0, 12.5, 0], [31, 13, 0], k), 58, add3(rumble(time, 0.1), jolt(time - 0.5, 0.9))); },
  world: ({ time }) => { const X = (t: number) => -26 + 42 * t - 5 * t * t, x = X(time), hit = time - 0.5, up = S01((time - 1) / 0.75); const gy = Math.sin(up * PI * 0.62) * 17, gx = lerp(35, X(1.75) - 3, up), gz = lerp(-14, -1, up); const scat = Math.max(0, time - 0.55); return <><Sun /><Sky /><Grass /><Road from={-300} to={300} w={24} />
    {[-1, 1].map((s) => <group key={s}><Slab size={[3.4, 19, 3.4]} position={[0, 9.5, s * 14.5]} color="#3f9e57" tex="brick" rep={3.4} /><mesh position={[0, 20.6, s * 14.5]}><sphereGeometry args={[2, 18, 14]} /><meshStandardMaterial color="#ffd23f" /></mesh>{Array.from({ length: 9 }, (_, i) => <Slab key={i} size={[0.5, 8, 4]} position={[0, 4, s * (18.4 + i * 4.3)]} color={i % 2 ? "#c98f52" : "#b57c42"} />)}{[14, 34, 55, 78].map((q, i) => <Tree2 key={q} position={[q - 40, 0, s * (34 + (i % 2) * 9)]} s={1.4} turn={i} color={i % 2 ? "#3f8f42" : "#5fae45"} />)}{[-70, -48, 8, 26].map((q, i) => <Tree2 key={q} position={[q, 0, s * (30 + (i % 2) * 6)]} s={1.3} turn={i} color="#4a9340" />)}</group>)}
    <Slab size={[2, 1.4, 31]} position={[0, 19.4, 0]} color="#c98f52" /><Slab size={[1, 8, 24]} position={[0, 24.6, 0]} color="#c98f52" /><Board rows={["ZOO"]} size={[22, 7]} position={[0.7, 24.6, 0]} rotation={[0, PI / 2, 0]} bg="#ffd23f" fg="#2c7a3e" edge="#ffffff" depth={0.2} font="FUN" />
    {hit < 0 ? [-9.4, -5.6, -1.9, 1.9, 5.6, 9.4].map((z, i) => <Slab key={z} size={[0.5, 9, 3.6]} position={[0, 4.5, z]} color={i % 2 ? "#c98f52" : "#b57c42"} />) : null}
    <Mv x={x} y={hop(time)} roll={0.02 * Math.sin(time * 7)}><RollHouse spin={x / 4} time={time} mom={driving(time, 0, { face: "shock" })} dad={panicDad(time)} durt={scream(time)} door={0.3 + 0.2 * Math.sin(time * 9)} /></Mv>
    <Bits max={56} items={burst(hit, { n: 54, at: [2, 4.5, 0], seed: 8, speed: 13, up: 20, push: [27, 0, 0], size: 1.5, flat: true, box: [1, 8, 20], colors: ["#c98f52", "#b57c42", "#e0ab6a"] })} />
    <Giraffe position={[gx, gy, gz]} rotationY={lerp(-0.6, PI / 2, up)} time={time} run={up > 0 && up < 1 ? 0.5 : 0} s={0.9} />
    {[[17, 8, 0], [21, 11, 1], [24, 7.5, 2], [28, 10.5, 3]].map(([px, pz, k]) => { const g = Math.max(0, scat - k * 0.05); return <Penguin key={k} position={[px + g * 11, Math.abs(Math.sin(g * 11 + k)) * 1.3 * S01(g * 4), pz + Math.min(g, 0.8) * 9]} rotationY={g > 0 ? 0.6 : -PI / 2} time={time} k={k} s={1.15} />; })}<Elephant position={[27 + scat * 5, 0, -17.5 - scat * 3]} rotationY={scat > 0 ? 1.9 : -0.9} time={time} walk={S01(scat * 3)} s={0.95} />
    <Rooster position={[13, 19 * 0 + 0.1, 13.4]} rotationY={-1.2} s={1} peck={0.3} /><Bits max={150} items={wheelDust(time, X)} /></>; },
};
/* 11: ...and now it lives here. */
const s11: Shot = {
  camera: ({ time }) => { const x = V * time, k = ease(time / 1.8); return shotCam(add3([x, 0, 0], mix3([15.5, 14.6, -5.5], [20, 17, -7], k)), add3([x, 0, 0], mix3([-1.4, 14.9, 0.6], [-1.8, 14.9, 0.8], k)), 55, rumble(time, 0.07)); },
  world: ({ time }) => { const n = ease((time - 0.55) / 0.35), lick = Math.max(0, Math.sin((time - 1.05) * 8)) * S01((time - 1.05) * 6); return <Chase time={time} dirt={0} swerve={0.9} cars={[[-26, 13], [-31, -12]]} house={{ hole: true, giraffe: <GiraffeTop time={time} h={6.6} bend={0.1 + n * 0.32 + 0.03 * Math.sin(time * 8)} turn={-0.1 + n * 0.68} nod={0.12 + n * 0.62} chew leaf={time < 0.8} tongue={lick} />, durt: { face: lick > 0.1 ? "worried" : "neutral", time, headTilt: 0, headTurn: 0.05, elbowR: 0.8, elbowL: 0.8, armsForward: 0.25, lean: 0.08 * n }, rooster: <Rooster position={[3.6, WALL + 4.2, -1]} rotationY={-0.2} s={0.95} peck={0.2 * Math.sin(time * 8)} /> }} />; },
};

/* ================= 12: the road ends ================= */
const CLIFF = 60;
const Cliff: React.FC<{ time: number; cam: number }> = ({ time }) => <><Sky horizon="#dfeff2" /><Slab size={[400, 0.24, 320]} position={[-200, -0.12, 0]} color="#6fae4a" tex="grass" rep={9} /><Slab size={[400, 60, 200]} position={[-200, -30.2, 0]} color="#a9744a" />{[[-9, "#c08a58"], [-19, "#96633c"], [-28, "#b57e4e"], [-42, "#8d5c37"]].map(([y, c], i) => <Slab key={i} size={[400.6 + i * 0.5, 5 + (i % 2) * 3, 200.4]} position={[-200, y as number, 0]} color={c as string} />)}<Road from={-360} to={-0.6} />{Array.from({ length: 15 }, (_, i) => <Slab key={i} size={[3 + hash(i) * 4, 9 + hash(i * 3) * 22, 12]} position={[0.4, -8 - hash(i * 7) * 20, -84 + i * 12]} color={i % 2 ? "#94623c" : "#bb8557"} />)}<mesh rotation={[-PI / 2, 0, 0]} position={[190, CLIFF * -0.95, 0]}><planeGeometry args={[400, 500]} /><meshStandardMaterial color="#3fa5e0" roughness={0.3} /></mesh>{[-1, 1].map((s) => [-150, -116, -82, -48, -16].map((x, i) => <Tree2 key={`${s}${x}`} position={[x, 0, s * (27 + (i % 2) * 8)]} s={1.4} turn={i + s} color={i % 2 ? "#4a9340" : "#5fae45"} />))}{void time}</>;
const s12: Shot = {
  camera: ({ time }) => { const k = ease((time - 0.2) / 1.5); return shotCam(mix3([27, 4, 15], [50, -3, 21], k), mix3([-8, 7.4, 0], [10, 8.4, 0], k), 60, add3(rumble(time, 0.08), jolt(time - 0.66, 0.7))); },
  world: ({ time }) => { const slow = time < 0.8 ? time : 0.8 + (time - 0.8) * 0.42; const X = (t: number) => -36 + 48 * t, x = X(slow), air = Math.max(0, (x - 1) / 48), y = air > 0 ? 9 * air - 14 * air * air : hop(time), hit = slow - 0.72; return <><Sun /><Cliff time={time} cam={0} />
    <Mv x={x} y={y} pitch={air * 0.32}><RollHouse spin={x / 4} time={slow} giraffe={<GiraffeTop time={slow} h={6.2} bend={-0.1 - air * 0.2} turn={0.2} nod={0} tongue={0} />} hole mom={driving(slow, 0, { face: "shock", armsForward: air > 0 ? 0.4 : 0.8, rightArmUp: air > 0 ? 0.5 : 0, leftArmUp: air > 0 ? 0.5 : 0 })} dad={{ face: "shock", rightArmUp: 0.85, leftArmUp: 0.85, time }} durt={scream(slow)} door={0.4 + air * 1.6} /></Mv>
    {hit < 0 ? <group position={[-1.5, 0, 0]}>{[-10, -3.4, 3.4, 10].map((z) => <group key={z} position={[0, 0, z]}><Part size={[0.6, 4, 0.6]} position={[0, 2, 0]} color="#ffffff" /></group>)}{[1.8, 3.5].map((yy) => Array.from({ length: 8 }, (_, i) => <Part key={`${yy}${i}`} size={[0.4, 1, 3.4]} position={[0.3, yy, -11.9 + i * 3.4]} color={i % 2 ? "#e23b2e" : "#ffffff"} />))}{[-2.6, 2.6].map((z) => <Part key={z} size={[0.5, 8, 0.5]} position={[0.2, 4, z]} color="#8a919d" />)}<Board rows={["ROAD", "ENDS"]} size={[7.4, 5]} position={[0.8, 9.6, 0]} rotation={[0, PI / 2, 0]} bg="#ffd23f" fg="#17181c" edge="#17181c" /></group> : null}
    <Bits max={46} items={burst(hit, { n: 44, at: [0, 3, 0], seed: 3, speed: 13, up: 19, push: [22, 0, 0], size: 1.5, flat: true, g: 30, floor: -60, box: [1, 4, 24], colors: ["#e23b2e", "#ffffff", "#ffffff", "#ffd23f"] })} />
    {[[-26, 11.5], [-30, -11.5]].map(([dx, z], i) => { const px = Math.min(-9 - i * 3, X(slow) + dx), st = S01((X(slow) + dx + 24) / 20); return <PoliceCar key={i} position={[px, 0.1, z]} rotationY={PI / 2 + st * (i ? 0.5 : -0.5)} time={time + i} roll={px / 3} pitch={0.05 * st} />; })}
    <Bits max={150} items={wheelDust(slow, X).filter((b) => b.p[0] < -1)} /><Bits max={40} items={burst(slow - 0.77, { n: 30, at: [0, 0.4, 0], seed: 13, speed: 7, up: 8, push: [12, 0, 0], size: 1.6, g: 20, floor: -60, box: [2, 1, 22], colors: DUST })} /></>; },
};

/* ================= 13 + 14: the bed sheet ================= */
const HOUSE_CORNERS: V3[] = [[-7.2, WALL + 1, -0.4], [7.2, WALL + 1, -0.4], [-7.2, WALL + 1, -13.4], [7.2, WALL + 1, -13.4]];
const Flying: React.FC<{ time: number; open: number; house?: HouseProps; swing?: number; size?: number }> = ({ time, open, house, swing = 1 }) => <group rotation={[0.03 * Math.sin(time * 1.9) * swing, 0, 0.05 * Math.sin(time * 1.5) * swing]}><group position={[0, 0, 0]}><RollHouse spin={time * 5} time={time} hole {...house} />
  <group position={[0, 2.4, 0]}>{open > 0 ? <group position={[0, WALL + 5, -6]}><Chute open={open} time={time} size={36} height={17} ropes={{ from: HOUSE_CORNERS.map((c) => [c[0], c[1] - WALL - 5, c[2] + 6] as V3) }} /></group> : null}</group></group></group>;
const s13: Shot = {
  camera: ({ time }) => { const k = ease((time - 0.85) / 0.6); return shotCam(mix3([-5.5, 15.6, 14.5], [-15, 15, 46], k), mix3([0.3, 15, 0.6], [0, 23, -4], k), lerp(54, 60, k), add3(sway(time, 0.1), jolt(time - 1.12, 0.6))); },
  world: ({ time }) => { const o = popIn((time - 0.88) / 0.4), wind = S01((0.95 - time) * 3), th = time < 0.62 ? 0.3 + 0.1 * Math.sin(time * 16) : lerp(0.35, 0.98, eo((time - 0.62) / 0.2)); return <><Sun dir={[-20, 40, 40]} /><Sky drift={time * 0.12} /><group position={[0, -165, 0]}><SkyTown /></group>
    <Flying time={time} open={time < 0.86 ? 0 : o} swing={1.5} house={{ dirt: 0, mom: { face: time < 1.1 ? "shock" : "happy", rightArmUp: 0.85, leftArmUp: 0.85, time }, dad: { face: "shock", rightArmUp: 0.8, time }, giraffe: <GiraffeTop time={time} h={6} bend={-0.15} turn={0.1} nod={0.1} />, door: 1.2, durt: { time, face: time < 1.05 ? "shock" : "grin", rightArmUp: th, leftArmUp: th, armsOut: 0.12 }, children: time < 0.86 ? <group position={[0, WALL + 0.3 + lerp(1.75, 6.6, eo((time - 0.62) / 0.24)), 2.6]} rotation={[lerp(1.2, 0.3, eo((time - 0.62) / 0.24)), 0, 0.12 * Math.sin(time * 14)]}><Chute open={0.02} time={time * 1.6} size={26 + 14 * eo((time - 0.62) / 0.24)} /></group> : null }} />
    <Bits max={50} glow color="#ffffff" opacity={0.75} items={Array.from({ length: 46 }, (_, i) => { const h = (j: number) => hash(i * 3.3 + j * 8.1), u = (time * (1.5 + h(4)) + h(1)) % 1; return { p: [(h(2) > 0.5 ? 1 : -1) * (8 + h(6) * 20), -14 + u * 70, 2 - h(3) * 24] as V3, s: [0.12, 5 + h(5) * 6, 0.12] as V3 }; }).map((b) => ({ ...b, s: [0.12 * wind, (b.s as V3)[1] * wind, 0.12 * wind] as V3 }))} /></>; },
};
const s14: Shot = {
  camera: ({ time }) => { const k = ease(time / 2.7), a = lerp(-0.5, 0.75, k), R = lerp(56, 66, k); return shotCam([Math.sin(a) * R, lerp(105, 122, k), Math.cos(a) * R], [0, lerp(98, 97, k), -4], 60, rumble(time * 0.4, 0.05)); },
  world: ({ time }) => <><Sun dir={[20, 40, 34]} /><SkyTown><group position={[0, 82 - time * 1.4, time * 3]}><Flying time={time} open={1} house={{ dirt: 0, mom: { face: "happy", rightArmUp: 0.7 + 0.15 * Math.sin(time * 9), time }, dad: { face: "happy", time, rightArmUp: 0.8 }, durt: { face: "happy", rightArmUp: 0.95, leftArmUp: 0.95, armsOut: 0.2, time }, giraffe: <GiraffeTop time={time} h={6.8} bend={0.05} turn={0.5 * Math.sin(time * 1.6)} nod={0.1} chew />, door: 0.8 }} /></group>
    <Heli position={[33 - time * 3, 94 + Math.sin(time * 2), -30]} rotation={[0.1, -0.9, 0]} time={time} s={1.1} />
    {[0, 1, 2, 3, 4].map((i) => { const f = Math.sin(time * 12 + i) * 0.7; return <group key={i} position={[-27 + i * 4 + time * 5, 88 + (i % 2) * 3 + i, 16 - Math.abs(i - 2) * 3]} rotation={[0, PI / 2, 0]}><Part size={[1, 0.8, 1.9]} color="#ffffff" /><Part size={[0.42, 0.42, 1.3]} position={[0, 0.25, 1.4]} color="#22252c" /><Part size={[0.34, 0.24, 0.5]} position={[0, 0.25, 2.2]} color="#ffa01f" /><Part size={[0.8, 0.2, 0.8]} position={[0, 0.1, -1.2]} color="#c9ced6" />{[-1, 1].map((s) => <group key={s} rotation={[0, 0, s * f]}><Part size={[1.7, 0.16, 1.4]} position={[s * 1.2, 0.25, 0]} color="#e9edf2" /><group position={[s * 2, 0.25, -0.1]} rotation={[0, 0, s * f * 0.8]}><Part size={[1.6, 0.12, 1]} position={[s * 0.75, 0, 0]} color="#aeb6c2" /></group></group>)}</group>; })}</SkyTown></>,
};

/* ================= 15-17: at the police station ================= */
const Lot: React.FC<{ children: React.ReactNode }> = ({ children }) => <><Sun /><ChaseStreet x={-20} back={110} ahead={70} skip={(i, s) => s < 0 && (i === 0 || i === -1)} /><Station position={[-14, 0, -31]} />{children}</>;
const s15: Shot = {
  camera: ({ time }) => { const k = ease((time - 0.15) / 1.4); return shotCam(mix3([40, 9, 33], [35, 7.6, 25], k), mix3([-3, 21, -10], [-2, 9.8, -3], k), 60, add3(rumble(time, 0.03), jolt(time - 1.3, 1.5))); },
  world: ({ time }) => { const a = S01(time / 1.3), y = lerp(24, 0, a * a * 0.55 + a * 0.45), hit = time - 1.3, sq = hit > 0 ? -0.9 * Math.exp(-hit * 6) * Math.cos(hit * 20) : 0; const fall = S01(hit / 0.9); return <Lot>
    <Mv x={0} y={y + sq * 0.6} roll={(1 - a) * 0.06 * Math.sin(time * 4)}><group><RollHouse time={time} hole mom={{ face: hit > 0 ? "shock" : "happy", time, armsForward: 0.7 }} dad={{ face: "shock", time, rightArmUp: 0.7 }} durt={hit > 0 ? scream(time) : { face: "happy", rightArmUp: 0.9, time }} door={0.6} giraffe={<GiraffeTop time={time} h={6.4} bend={hit > 0 ? 0.25 * Math.exp(-hit * 3) * Math.sin(hit * 14) : 0} turn={0.3} />} /><group position={[0, 2.4 + WALL + 5, -6]}><Chute open={lerp(1, 0.42, ease(fall))} time={time} size={34} height={lerp(16, 8, fall)} puff={lerp(1, 0.2, fall)} ropes={{ from: [[-7.2, -4, 5.6], [7.2, -4, 5.6], [-7.2, -4, -7.4], [7.2, -4, -7.4]] }} /></group></group></Mv>
    <Cop position={[10, 0, 14.5]} rotationY={lerp(0.9, -1.8, S01((time - 0.55) / 0.2)) * 1 + 0} time={time} face={time > 0.6 ? "shock" : "happy"} headTilt={time > 0.6 && hit < 0 ? -0.35 : 0} rightArmUp={hit > 0 ? 0.6 : 0.25} elbowR={hit > 0 ? 0.4 : 1.5} leftArmUp={hit > 0 ? 0.6 : 0.1} lift={hit > 0 ? Math.max(0, Math.sin(hit * 9)) * 1.3 * Math.exp(-hit * 4) : 0} holdR={hit < 0 ? <group position={[0, -0.2, 0.3]}><mesh><torusGeometry args={[0.42, 0.2, 10, 24]} /><meshStandardMaterial color="#f28ab5" /></mesh></group> : null} />
    <PoliceCar position={[-22, 0, 15]} rotationY={PI / 2} time={0} siren={0} /><PoliceCar position={[-25, 0, -14.5]} rotationY={PI / 2} time={0} siren={0} /><Rooster position={[14, Math.abs(Math.sin(time * 13)) * 0.25 + (hit > 0 ? Math.max(0, Math.sin(hit * 8)) * 2.4 * Math.exp(-hit * 3) : 0), 0.5 + time * 3.4]} rotationY={0.15} s={1.05} peck={hit > 0 ? -0.4 : 0.1} />
    <Bits max={90} items={burst(hit, { n: 84, at: [-6, 0.6, 0], seed: 21, speed: 17, up: 8, size: 2.7, g: 13, life: 1.1, box: [14, 1, 18], colors: DUST }).map((b) => ({ ...b, s: (b.s as number) * Math.max(0, 1 - hit * 0.95) }))} /></Lot>; },
};
const s16: Shot = {
  camera: ({ time }) => { const k = ease(time / 1.8); return shotCam(mix3([24.5, 4.8, 15.4], [22.6, 4.9, 14.2], k), mix3([10.4, 4.5, 7.6], [10.6, 4.4, 7.7], k), 50, rumble(time * 0.5, 0.03)); },
  world: ({ time }) => { const up = popIn((time - 0.62) / 0.25); return <Lot>
    <Mv x={0}><RollHouse time={time} hole mom={{ face: "worried", time, headTurn: -0.4 }} durt={{ face: "neutral", time, headTurn: -0.3, headTilt: 0.2 }} giraffe={<GiraffeTop time={time} h={6.4} bend={0.1} turn={-0.4} nod={0.3} chew leaf />} door={0.4} /></Mv>
    <Cop position={[10.6, 0, 9.9]} rotationY={PI / 2 + 0.05} time={time} face="angry" talk={talkOf(time)} headTurn={0.45} rightArmUp={0.24 + 0.05 * Math.sin(time * 15)} elbowR={0.1} armInR={-0.2} leftArmUp={0.42 * up} elbowL={0.8} holdL={null} />
    <group position={[11.4, 5.8 * up + (1 - up) * 2, 7.55]} rotation={[0, 0.95, 0.06 * Math.sin(time * 11)]} scale={Math.max(0.01, up) * 0.78}><NoWheels /></group>
    <Avatar {...DAD2} position={[10.4, 0, 4.4]} rotationY={PI / 2 - 0.35} time={time} face={time > 0.75 ? "worried" : "grin"} headTurn={-0.45} rightArmUp={0.62} elbowR={2.3} armInR={-0.25} leftArmUp={0.02} holdL={<Wrench s={0.8} />} />
    <PoliceCar position={[-22, 0, 15]} rotationY={PI / 2} time={0} siren={0} /><Rooster position={[12, 0, 12.6]} rotationY={0.9} s={0.9} peck={0.4 * Math.max(0, Math.sin(time * 7))} /></Lot>; },
};
const offAt = [0.35, 0.5, 0.68, 0.84];
const s17: Shot = {
  camera: ({ time }) => { const k = ease(time / 1.7); return shotCam(mix3([39, 7.4, 17], [36, 6.4, 14.5], k), mix3([0, 6.6, 3.8], [0, 6.2, 3.4], k), 58, add3(rumble(time, 0.03), jolt(time - 1.12, 1.1))); },
  world: ({ time }) => { const d = S01((time - 0.98) / 0.14), hit = time - 1.12, sq = hit > 0 ? 0.35 * Math.exp(-hit * 8) * Math.sin(hit * 30) : 0; return <Lot>
    <Mv x={0} y={0} roll={hit > 0 ? 0 : 0.012 * Math.sin(time * 30)}><RollHouse time={time} hole drop={lerp(2.4, 0.75, d * d) + sq} on={[0, 0, 0, 0]} fly={(i) => { const s = i % 2 ? 1 : -1, z = i < 2 ? -2.6 : -11.4, a = Math.max(0, time - offAt[i]); return { p: [s * (8.5 + Math.min(a, 0.2) * 9), 1.7 + Math.abs(Math.sin(a * 9)) * 2.4 * Math.exp(-a * 2.2), z + a * a * 13 + a * 7], r: [a * 8, s * a * 0.25, 0] }; }} mom={{ face: hit > 0 ? "shock" : "neutral", time, armsForward: 0.6 }} durt={{ face: hit > 0 ? "shock" : "neutral", time, rightArmUp: hit > 0 ? 0.6 : 0, leftArmUp: hit > 0 ? 0.6 : 0 }} giraffe={<GiraffeTop time={time} h={6.4} bend={hit > 0 ? 0.35 * Math.exp(-hit * 3) * Math.cos(hit * 14) : 0.05} turn={0.2} chew />} door={0.3} /></Mv>
    <Avatar {...DAD2} position={[8.5, 0, 11.4]} rotationY={PI / 2 - 0.1} time={time} face="happy" rightArmUp={0.4 + 0.35 * Math.sin(time * 19)} holdR={<Wrench />} leftArmUp={0.1} />
    <Cop position={[8.5, 0, 15]} rotationY={PI / 2 + 0.3} time={time} face={hit > 0 ? "happy" : "angry"} rightArmUp={0.05} elbowR={1.7} armInR={0.7} elbowL={1.7} armInL={0.7} headTilt={hit > 0 ? 0.1 * Math.sin(time * 14) : 0} />
    <PoliceCar position={[-22, 0, 15]} rotationY={PI / 2} time={0} siren={0} /><PoliceCar position={[-25, 0, -14.5]} rotationY={PI / 2} time={0} siren={0} />
    <Bits max={60} items={burst(hit, { n: 56, at: [-5, 0.5, 0], seed: 31, speed: 15, up: 7, size: 2.2, g: 14, life: 1, box: [15, 1, 17], colors: DUST }).map((b) => ({ ...b, s: (b.s as number) * Math.max(0, 1 - hit * 1.1) }))} /></Lot>; },
};

/* ================= 18: BIGGER ones, and off we go again ================= */
const s18: Shot = {
  camera: ({ time, dur, fps }) => { const T = time - dur + 0 / fps, c = loopCam(0), k = ease((T + 0.62) / 0.62); const wide = add3([T < 0 ? HX(T) : 0, 0, 0], [36, 4.4, 15]); return shotCam(mix3(wide, c.p, k), mix3([HX(T) + 0, 6.8, 0.6], c.l, k), lerp(58, c.fov, k), add3(rumble(T, 0.16 * k), jolt(time - 0.5, 0.9 * (1 - k)))); },
  world: ({ time, dur }) => { const T = time - dur; const w = (i: number) => popIn((time - 0.06 - i * 0.075) / 0.17); const up = popIn((time - 0.12) / 0.38), hit = time - 0.46; return <Loop T={T} house={{ drop: time > 0.5 ? undefined : lerp(0.75, 4.1, up), on: [0, 1, 2, 3].map((i) => Math.min(1, Math.max(0.001, w(i)))) as [number, number, number, number], ...(time > 0.5 ? {} : { mom: { face: "shock" as const, time, armsForward: 0.7 }, durt: { face: "shock" as const, time, rightArmUp: 0.5, leftArmUp: 0.5 } }) }} extra={<><Bits max={60} items={burst(hit, { n: 50, at: [-5, 0.6, 0], seed: 41, speed: 14, up: 8, size: 2.2, g: 14, life: 0.8, box: [12, 1, 20], colors: DUST }).map((b) => ({ ...b, s: (b.s as number) * Math.max(0, 1 - hit * 1.3) }))} /></>} />; },
};

export const chaseStory: Story = {
  id: "Chase", title: "The Police Are Chasing My HOUSE.", loop: true, fps: 30,
  voiceover: "vo/chase.mp3",
  timings: [{ start: 0, end: 1.348 }, { start: 1.724, end: 3.097 }, { start: 3.521, end: 4.633 }, { start: 5.219, end: 6.381 }, { start: 7.205, end: 8.417 }, { start: 8.88, end: 10.789 }, { start: 11.327, end: 13.037 }, { start: 13.762, end: 14.898 }, { start: 15.948, end: 16.897 }, { start: 17.709, end: 18.633 }, { start: 19.645, end: 20.594 }, { start: 21.557, end: 22.392 }, { start: 23.418, end: 24.667 }, { start: 25.391, end: 26.202 }, { start: 28.128, end: 29.675 }, { start: 30.526, end: 31.948 }, { start: 32.461, end: 33.772 }, { start: 34.259, end: 35.47 }],
  wordTimes: [[0, 0.162], [0.2, 0.449], [0.474, 0.549], [0.574, 0.861], [0.912, 0.986], [1.037, 1.348], [1.724, 1.948], [1.985, 2.047], [2.11, 2.298], [2.347, 2.472], [2.51, 2.759], [2.822, 2.922], [2.972, 3.097], [3.521, 3.683], [3.721, 3.783], [3.859, 4.133], [4.17, 4.246], [4.27, 4.633], [5.219, 5.345], [5.408, 5.482], [5.544, 5.731], [5.794, 5.906], [5.944, 5.994], [6.031, 6.381], [7.205, 7.305], [7.343, 7.53], [7.592, 7.842], [7.892, 8.092], [8.155, 8.417], [8.88, 8.978], [9.042, 9.216], [9.291, 9.541], [9.616, 9.678], [9.777, 10.09], [10.128, 10.315], [10.353, 10.377], [10.44, 10.789], [11.327, 11.427], [11.476, 11.726], [11.763, 11.913], [11.975, 12.138], [12.175, 12.351], [12.388, 12.451], [12.5, 12.575], [12.638, 13.037], [13.762, 13.861], [13.912, 14.037], [14.061, 14.237], [14.261, 14.337], [14.361, 14.511], [14.586, 14.898], [15.948, 16.085], [16.135, 16.21], [16.247, 16.434], [16.472, 16.547], [16.597, 16.897], [17.709, 17.821], [17.872, 18.009], [18.034, 18.221], [18.259, 18.333], [18.383, 18.633], [19.645, 19.795], [19.845, 19.908], [19.957, 20.082], [20.108, 20.132], [20.17, 20.594], [21.557, 21.718], [21.769, 21.844], [21.894, 22.069], [22.118, 22.392], [23.418, 23.543], [23.605, 23.63], [23.692, 23.868], [23.917, 24.017], [24.067, 24.142], [24.204, 24.354], [24.404, 24.667], [25.391, 25.491], [25.541, 25.641], [25.678, 25.878], [25.915, 26.202], [28.128, 28.24], [28.302, 28.565], [28.64, 28.814], [28.839, 28.902], [28.927, 29.001], [29.027, 29.263], [29.288, 29.675], [30.526, 30.613], [30.662, 30.825], [30.875, 31.112], [31.2, 31.337], [31.399, 31.549], [31.574, 31.948], [32.461, 32.585], [32.649, 32.723], [32.785, 32.948], [32.985, 33.123], [33.161, 33.235], [33.26, 33.497], [33.56, 33.772], [34.259, 34.372], [34.422, 34.484], [34.546, 34.684], [34.733, 34.809], [34.871, 35.083], [35.146, 35.47]],
  lines: [
    { text: "The police are chasing my house.", shot: s1 },
    { text: "Because my dad put wheels on it.", shot: s2 },
    { text: "But he forgot the brakes.", shot: s3 },
    { text: "So my mom had to drive.", shot: s4 },
    { text: "The cop said, pull over!", shot: s5 },
    { text: "My mom said, I can't! It's a house!", shot: s6 },
    { text: "The pizza man still brought us our pizza.", shot: s7 },
    { text: "We went through the car wash.", shot: s8 },
    { text: "Now the house is clean.", shot: s9 },
    { text: "We went through the zoo.", shot: s10 },
    { text: "Now we have a giraffe.", shot: s11 },
    { text: "Then the road ended.", shot: s12 },
    { text: "So I threw out my bed sheet.", shot: s13 },
    { text: "And our house flew.", shot: s14 },
    { text: "We landed right at the police station.", shot: s15 },
    { text: "The cop said, no more wheels!", shot: s16 },
    { text: "So my dad took the wheels off.", shot: s17 },
    { text: "And he put on bigger ones.", shot: s18 },
  ],
  post: { hook: "The Police Are CHASING My House.", caption: "My dad put wheels on our house. But he forgot the brakes.", tags: ["shorts", "roblox", "robloxstory", "funny", "policechase"] },
};
void Wheel; void Cyl; void ei; void MOM2; void SMOKE; void LOT;
