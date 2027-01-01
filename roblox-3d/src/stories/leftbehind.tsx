import React from "react";
import type { Shot, Story } from "../engine/types";
import { Avatar, Part, type AvatarPose } from "../three/Avatar";
import { Sky } from "../three/Daylight";
import { Bits, Cyl, add3, burst, eo, hash, jolt, lerp, mix3, rumble, shotCam, sway, trail, type Bit } from "../three/action";
import { Board, House2, Picket, Rooster, S01, Slab, Tree2, ease, type V3 } from "../three/kit";
import { BACON2, BROTHER, DAD2, GIRL, KID8, LUNCH, MAIL, MOM2, NEIGHBOR, STOREMAN, UNCLE } from "./cast2";
import { ChaseStreet, Grass, Knock, Scooter, Sun, type KnockKind } from "./chaseSets";
import { KidRoom } from "./permissionSets";
import { Ride, wind } from "./rocketSets";
import { Beach, BeachCar, Bunch, CakeBit, Cart, Durt, Gull, HA, HH, HL, Hill, Home2, KIDS, Lounger, Parasol, Party, Sneaker, bunchAt, hillY } from "./leftSets";
void React;

/** "The last one to the car gets left behind." One chase: on foot, scooter, shopping cart, party, balloons, beach. The brother has the shoes the whole time. */
const PI = Math.PI;
const SMOKE = ["#ffffff", "#e9edf2", "#d5dbe3"], DUST = ["#d9c39a", "#e8d6b2", "#cbb186"], SAND = ["#f0cf88", "#e2b45c", "#f6dfa6"], CONF = ["#e8342c", "#ffcf2e", "#2f8fe0", "#39b55a", "#ff7ab8"];
const PIZZA = { ...STOREMAN, top: "polo" as const, shirt: "#e23b2e", accent: "#ffffff", cap: "#e23b2e", hair: "buzz", mustache: undefined, pants: "#23304a" };
const talkOf = (t: number, on = true) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) : 0);
const scream = (t: number, p: AvatarPose = {}): AvatarPose => ({ face: "shock", rightArmUp: 0.72 + 0.1 * Math.sin(t * 17), leftArmUp: 0.88 + 0.1 * Math.sin(t * 17 + 2), armsOut: 0.3, headTilt: 0.05 * Math.sin(t * 13), time: t, ...p });
const drive = (t: number, p: AvatarPose = {}): AvatarPose => ({ face: "grin", armsForward: 0.78, armInR: 0.12, armInL: 0.12, lean: 0.08, time: t, ...p });
const sprint = (t: number, p: AvatarPose = {}): AvatarPose => ({ run: true, walk: t * 17, walkAmount: 1, time: t, ...p });
/** Car space (x = driver side, y up, z = forward) to world for a car that drives along +x. */
const oc = (c: V3, p: V3): V3 => [c[0] + p[2], c[1] + p[1], c[2] - p[0]];
const CakeHat = <group position={[0, 0.6, 0]}><CakeBit s={1.05} /></group>;
const Wheels: React.FC<{ time: number; x: (t: number) => number; seed?: number; c?: string[]; since?: number }> = ({ time, x, seed = 1, c = DUST, since }) => <Bits max={70} shape="ball" items={trail(time, { rate: 70, life: 0.6, seed, since, at: (b) => [x(b) - 11, 0.5, (hash(b * 31) - 0.5) * 8], vel: [-4, 5, 0], spread: 5, size: 2.1, colors: c })} />;
/** A cart that drives along +x. */
const CartAt: React.FC<{ at: V3; pitch?: number; yaw?: number; roll?: number; spin?: number; dent?: number; sign?: boolean; children?: React.ReactNode }> = ({ at, pitch = 0, yaw = 0, roll = 0, spin = 0, dent, sign, children }) => <group position={at} rotation={[0, yaw, pitch]}><group rotation={[0, PI / 2, 0]}><group rotation={[0, 0, roll]}><Cart roll={spin} dent={dent} sign={sign}>{children}</Cart></group></group></group>;
const SEAT: V3 = [0, 2.75, -0.3];
/** Somebody who flies through the air, turning around the belly. */
const Fly: React.FC<{ at: V3; pitch?: number; roll?: number; yaw?: number; children: React.ReactNode }> = ({ at, pitch = 0, roll = 0, yaw = 0, children }) => <group position={at} rotation={[0, PI / 2 + yaw, 0]}><group rotation={[pitch, 0, roll]}><group position={[0, -2.6, 0]}>{children}</group></group></group>;

/* ================= 19 -> 1: running after the car (T = 0 is the loop point) ================= */
const V = 36, CUT1 = 1.74;
const CX = (T: number) => V * T;
const DX = (T: number) => V * T - 21.5 + 1.6 * ease((T + 0.5) / 1.9) - 17 * ease((T - 1.75) / 1.5);
const loopCam = (T: number): { p: V3; l: V3; fov: number } => T < CUT1 ? { p: [DX(T) - 9.4 + 1.2 * T, 7.1, 5.6 - 1.1 * T], l: [CX(T) - 12, 4.3, -0.4], fov: 55 } : { p: [CX(T) - 12.9, 6.1, 1.9], l: [CX(T) - 24, lerp(0.2, 2.4, ease((T - 1.75) / 0.7)), 0.3], fov: 58 };
const LKN: [KnockKind, number, number][] = [["bin", 4, 8.6], ["cone", 20, -9], ["post", 34, 9.4], ["cone", 47, 8.2], ["bin", 58, -9.2], ["cone", 76, 9]];
const Watch: React.FC<{ T: number; x: number }> = ({ T, x }) => <>{([[GIRL, 8, -18.6], [MAIL, 30, -19], [LUNCH, 52, -18.4], [NEIGHBOR, 74, -19], [KID8, 96, -18.4], [BACON2, 19, 18.8], [UNCLE, 63, 19]] as [typeof GIRL, number, number][]).map(([k, px, z], i) => { const dx = x - px, s = z < 0 ? 1 : -1; return <Avatar key={i} {...k} position={[px, 0.36, z]} rotationY={(z < 0 ? 0 : PI) + s * 0.8 * Math.atan(dx / 14)} headTurn={s * 0.4 * Math.atan(dx / 14)} time={T + 5 + i} face={i % 3 === 1 ? "shock" : "happy"} rightArmUp={i % 2 ? 0.45 : 0.9 + 0.06 * Math.sin(T * 14 + i)} leftArmUp={i % 2 ? 0.1 : 0.05} />; })}</>;
const Loop: React.FC<{ T: number }> = ({ T }) => { const t = T + 5, c: V3 = [CX(T), 0.12 * Math.abs(Math.sin(t * 9)), 0], d = DX(T), late = ease((T - 1.8) / 0.5); return <><Sun dir={[6, 44, 44]} /><ChaseStreet x={CX(T)} back={130} ahead={190} lamps={false} />
  <Watch T={T} x={d} />
  <Ride at={c} pitch={0.025 + 0.015 * Math.sin(t * 9)} roll={0.02 * Math.sin(t * 6)}><BeachCar time={t} spin={c[0] / 1.5} shoes={2} mom={drive(t, { face: "smile", armsForward: 0.1 })} dad={drive(t)} bro={{ face: "grin", rightArmUp: 0.78 + 0.1 * Math.sin(t * 13), leftArmUp: 0.78 + 0.1 * Math.sin(t * 13 + PI), armsOut: 0.34, headRoll: 0.1 * Math.sin(t * 6.5), laugh: 0.5 }} /></Ride>
  <Durt {...sprint(t, { position: [d, 0, 0.5 + 0.5 * Math.sin(t * 2)], rotationY: PI / 2, face: "shock", rightArmUp: 0.5, elbowR: -1.3, leftArmUp: 0.1 + 0.4 * late, elbowL: -1.3 * late, talk: talkOf(t), lean: 0.08 })} feet="socks" />
  <Rooster position={[d - 3.4 - 2 * late, 0.5 * Math.abs(Math.sin(t * 16)), 4.2]} rotationY={PI / 2} s={1.1} peck={0.3 * Math.sin(t * 16)} />
  {LKN.map(([k, x, z], i) => <Knock key={i} k={k} at={[x, 0, z]} age={T - (x - 4) / V} push={[26, 20 + (i % 3) * 4, z * 0.7]} seed={i} />)}
  <Bits max={60} shape="ball" items={trail(t, { rate: 60, life: 0.42, at: (b) => [CX(b - 5) - 11, 0.3, (hash(b * 31) > 0.5 ? 1 : -1) * (3.4 + 1.6 * hash(b * 13))], vel: [-4, 3, 0], spread: 3, size: 0.85, colors: DUST })} />
  <Bits max={40} shape="ball" items={trail(t, { rate: 40, life: 0.3, at: (b) => [DX(b - 5) - 1, 0.2, 0.5 + (hash(b * 17) - 0.5) * 2], vel: [-3, 2, 0], spread: 2, size: 0.5, colors: DUST })} />
  <Bits max={34} items={wind(t, [d + 10, 7, 0], { n: 34, v: 90, len: 7, box: [90, 20, 40] })} /></>; };
const s1: Shot = { camera: ({ time }) => { const c = loopCam(time); return shotCam(c.p, c.l, c.fov, add3(rumble(time, 0.1), jolt(time - CUT1, 0.3))); }, world: ({ time }) => <Loop T={time} /> };

/* ================= 2: the missing shoe ================= */
const JUNK: { c: string; s: V3 }[] = [{ c: "#e8342c", s: [1.5, 0.3, 1.2] }, { c: "#ffcf2e", s: [0.9, 0.9, 0.9] }, { c: "#2f8fe0", s: [1.3, 1.6, 0.3] }, { c: "#39b55a", s: [0.7, 1.2, 0.7] }, { c: "#ffffff", s: [1.8, 0.5, 1.1] }, { c: "#ff7ab8", s: [1, 0.7, 1] }, { c: "#9a5be0", s: [0.5, 1.7, 0.5] }, { c: "#ff8a2a", s: [1.1, 1.1, 0.4] }];
const s2: Shot = {
  camera: ({ time }) => shotCam([2.6 - time * 0.9, 6.8, 13.8 - time * 1.4], [-0.1, 3.9, -1.5], 54, sway(time, 0.07)),
  world: ({ time }) => { const look = ease((time - 0.68) / 0.16); return <KidRoom>
    <group position={[-7.6, 0, -4]}><Slab size={[6.4, 1.6, 11]} position={[0, 1, 0]} color="#a9794a" /><Slab size={[6, 1, 10.4]} position={[0, 2.1, 0]} color="#ffffff" /><Slab size={[6.3, 0.9, 6.4]} position={[0, 2.5, 2.2]} color="#2f62c9" /><Slab size={[6.4, 4.4, 0.6]} position={[0, 2.8, -5.5]} color="#8a5f38" /></group>
    <group position={[2.2, 0, -5.6]}><Slab size={[5.4, 3, 3]} position={[0, 1.5, 0]} color="#c98f4e" tex="planks" rep={4} /><Slab size={[5.6, 0.4, 3]} position={[0, 4.1, -1.9]} rotation={[-1.1, 0, 0]} color="#a8763f" /><Board rows={["TOYS"]} size={[2.6, 1.2]} position={[0, 1.6, 1.55]} bg="#ffcf2e" fg="#17181c" font="FUN" /></group>
    <Durt position={[0.1, 0, -1.9 + look * 0.5]} rotationY={lerp(PI - 0.5, 0.12, look)} time={time} face="shock" lean={lerp(0.85, 0, look)} armsForward={lerp(0.5, 0, look)} rightArmUp={lerp(0.25 + 0.3 * Math.sin(time * 26), 0.34, look)} leftArmUp={lerp(0.25 - 0.3 * Math.sin(time * 26), 0.34, look)} elbowR={look * 1.8} elbowL={look * 1.8} talk={look * talkOf(time)} />
    <Avatar {...BROTHER} position={[lerp(6.6, -2.9, S01(time / 1.2)), 0.35 * Math.abs(Math.sin(time * 15)), -8]} rotationY={-1.1} walk={time * 13} walkAmount={0.7} time={time} face="grin" rightArmUp={0.93} holdR={<group position={[0, -0.5, 0.1]} rotation={[PI, 0, 0]}><Sneaker s={1.3} /></group>} headTurn={0.5} laugh={0.5} />
    {JUNK.flatMap((j, i) => [0, 1].map((q) => { const t0 = -0.55 + i * 0.13 + q * 0.62, a = time - t0; if (a < 0 || a > 1.15) return null; const h = (n: number) => hash(i * 5.3 + q * 17 + n * 7.7); return <Part key={`${i}${q}`} size={j.s} color={j.c} position={[1.5 + (h(1) - 0.62) * 17 * a, 3 + (13 + 5 * h(2)) * a - 15 * a * a, -4 + (3 + 8 * h(3)) * a]} rotation={[a * 9 * h(4), a * 7, a * 8 * h(5)]} />; }))}
    <Rooster position={[3.1, 0.1, 1.7]} rotationY={-0.7} s={1.05} peck={0.3 * Math.sin(time * 12)} />
  </KidRoom>; },
};

/* ================= 3: they leave ================= */
const Z3 = (t: number) => -7 + 40 * Math.pow(Math.max(0, t - 0.12), 2);
const s3: Shot = {
  camera: ({ time }) => { const k = ease((time - 0.94) / 0.5); return shotCam(mix3([2.4, 6.6, 18.5], [-4.2, 6.6, -9.4], k), mix3([6.3, 3.9, -4], [-6.1, 4.9, -25], k), lerp(56, 52, k), add3(sway(time, 0.05), jolt(time - 1.02, 0.5))); },
  world: ({ time }) => { const z = Z3(time), out = ease((time - 1.02) / 0.3), go = S01((time - 0.12) / 0.15); return <Home2 door={S01((time - 0.98) / 0.1)}>
    <group position={[7.5, 0.1 * Math.abs(Math.sin(time * 20)), z]} rotation={[-0.05 * go * Math.exp(-time * 1.2), 0, 0]}><BeachCar time={time} spin={z / 1.5} shoes={1} mom={{ face: "happy", time, rightArmUp: 0.05, leftArmUp: 0.92 + 0.05 * Math.sin(time * 15) }} dad={drive(time, { laugh: 0.3 })} bro={{ face: "grin", rightArmUp: 0.8 }} /></group>
    {out > 0.02 ? <Durt position={[-6, 1.35, lerp(-28.4, -22.6, out)]} rotationY={0.1} {...(out < 0.98 ? { walk: time * 16, walkAmount: 1, run: true } : {})} time={time} face="shock" rightArmUp={out > 0.9 ? 0.95 : 0.3} leftArmUp={out > 0.9 ? 0.95 : 0.2} armInR={0.1} armInL={0.1} talk={talkOf(time)} /> : null}
    <Bits max={80} shape="ball" items={trail(time, { rate: 90, life: 0.8, since: 0.12, at: (b) => [7.5 + (hash(b * 17) - 0.5) * 9, 0.6, Z3(b) - 10], vel: [0, 5, -10], spread: 5, size: 1.5, colors: SMOKE })} />
    <Rooster position={[-1.4, 0, -17 + 2 * time]} rotationY={1.1} peck={0.4 * Math.sin(time * 12)} s={1.1} />
  </Home2>; },
};

/* ================= 4: run ================= */
const JT = 0.34, JL = 0.56, JX = V * (JT + JL / 2);
const s4: Shot = {
  camera: ({ time }) => { const x = V * time; return shotCam([x + 12.5 - time, 3.4, 5.6], [x - 0.4, 3.9 + 1.5 * Math.sin(PI * S01((time - JT) / JL)), 0.1], 54, rumble(time, 0.06)); },
  world: ({ time }) => { const x = V * time, q = S01((time - JT) / JL), air = q > 0 && q < 1, y = 5.4 * Math.sin(PI * q); return <><Sun dir={[36, 40, 30]} /><ChaseStreet x={x} back={200} ahead={40} lamps={false} /><Watch T={time + 1} x={x} />
    <Durt {...sprint(time, { position: [x, y, 0], rotationY: PI / 2, face: "angry", lean: 0.1 })} {...(air ? { walk: PI / 2 + 0.25 * q, walkAmount: 1.25, rightArmUp: 0.5, leftArmUp: 0.5, face: "shock" as const } : {})} />
    <Avatar {...NEIGHBOR} position={[JX, 0, 0.3]} rotationY={PI / 2 + 0.5} sit={0.95} lean={0.75} face={q > 0.3 ? "shock" : "neutral"} time={time} rightArmUp={q > 0 ? 0.8 : 0.1} leftArmUp={q > 0 ? 0.8 : 0.1} elbowR={2} elbowL={2} headTilt={-0.5} />
    <Rooster position={[x - 5.4, 5 * Math.sin(PI * S01((time - JT - 0.15) / JL)) + 0.4 * Math.abs(Math.sin(time * 16)), -3.6]} rotationY={PI / 2} s={1.1} />
    <Bits max={60} shape="ball" items={trail(time, { rate: 60, life: 0.5, at: (b) => (b > JT && b < JT + JL ? [0, -30, 0] : [V * b - 1, 0.4, (hash(b * 17) - 0.5) * 2]), vel: [-3, 5, 0], spread: 4, size: 1.2, colors: DUST })} />
    <Bits max={30} items={wind(time, [x - 8, 7, -7], { n: 30, v: 90, len: 7, box: [90, 20, 34] })} /></>; },
};

/* ================= 5: Mom waves ================= */
const s5: Shot = {
  camera: ({ time }) => { const c: V3 = [V * time, 0, 0]; return shotCam(oc(c, [-10.2, 7.2, -9.6 + time * 1.2]), oc(c, [-2.4, 5.3, 0.1]), 53, rumble(time, 0.06)); },
  world: ({ time }) => { const c: V3 = [V * time, 0.1 * Math.abs(Math.sin(time * 11)), 0]; return <><Sun dir={[-20, 44, 36]} /><ChaseStreet x={c[0]} back={60} ahead={170} lamps={false} openNear />
    <Ride at={c} roll={0.015 * Math.sin(time * 7)}><BeachCar time={time} spin={c[0] / 1.5} glass={false} mom={{ position: [-3, 1.95, 0.3], rotationY: -PI * 0.76, face: "smile", time, rightArmUp: 0.93, armsOut: 0.3 + 0.28 * Math.sin(time * 13), headRoll: 0.14 * Math.sin(time * 6.5), leftArmUp: 0.02 }} dad={drive(time)} bro={{ face: "grin", rightArmUp: 0.85 + 0.08 * Math.sin(time * 14), headTurn: -0.5, laugh: 0.5 }} /></Ride>
    <Rooster position={oc(c, [-2.2, 5.6, -8.6])} rotationY={-PI / 2 + 0.6} s={0.95} peck={0.25 * Math.sin(time * 13)} />
    <Wheels time={time + 4} x={(b) => V * (b - 4)} /></>; },
};

/* ================= 6: the pizza man ================= */
const s6: Shot = {
  camera: ({ time }) => { const x = V * time, k = ease(time / 1.5); return shotCam([x + lerp(15, 12, k), 6.3, lerp(13, 10.4, k)], [x - 1.5, 5.3, 0], 52, rumble(time, 0.08)); },
  world: ({ time }) => { const x = V * time, q = S01((time - 0.16) / 0.46), on = q >= 1, land = time - 0.62, dip = land > 0 ? Math.exp(-land * 8) * Math.sin(land * 26) * 0.35 : 0; return <><Sun dir={[30, 42, 34]} /><ChaseStreet x={x} back={200} ahead={30} lamps={false} openNear />
    <group position={[x, 0.1 * Math.abs(Math.sin(time * 14)) - Math.max(0, dip) * 0.3, 0]} rotation={[0, PI / 2, 0]}><group rotation={[-Math.max(0, dip) * 0.5, 0, 0.05 * Math.sin(time * 5)]}><Scooter time={time} roll={x / 0.8} rider={<Avatar {...PIZZA} position={[0, 1.25, -0.65]} sit={1} time={time} face={on ? "grin" : "happy"} headTurn={on ? 0 : 0.6} armsForward={0.6} rightArmUp={time > 1 ? 0.38 : 0} elbowR={0} />} />
      {on ? <Durt position={[0, 3.25 + 0.15 * Math.abs(Math.sin(time * 9)), -4.05]} sit={1} time={time} face="happy" rightArmUp={0.9 + 0.06 * Math.sin(time * 15)} leftArmUp={0.9 + 0.06 * Math.sin(time * 15 + 2)} armsOut={0.2} /> : null}</group></group>
    {on ? null : <Durt {...(q > 0 ? { walk: PI / 2, walkAmount: 1, run: true, time } : sprint(time))} position={[x + lerp(-12, -4.05, q), lerp(0, 3.25, q) + 4.2 * Math.sin(PI * q), lerp(3.4, 0, q)]} rotationY={PI / 2} face="shock" rightArmUp={q * 0.7} leftArmUp={q * 0.7} />}
    <Rooster position={[x + 2.2, 3.55, 0]} rotationY={PI / 2} s={0.8} peck={0.25 * Math.sin(time * 14)} />
    <Bits max={50} shape="ball" items={trail(time + 3, { rate: 50, life: 0.5, at: (b) => [V * (b - 3) - 4, 0.5, 0], vel: [-3, 4, 0], spread: 3, size: 1.2, colors: SMOKE })} />
    <Bits max={30} items={wind(time, [x - 8, 7, -7], { n: 30, v: 90, len: 7, box: [90, 20, 34] })} /></>; },
};

/* ================= 7: he had to stop ================= */
const B0 = 0.34, B1 = 0.7, VS = 32;
const X7 = (t: number) => (t < B0 ? -VS * (B0 - t) : t > B1 ? (VS * (B1 - B0)) / 2 : VS * (t - B0) - (VS * (t - B0) ** 2) / (2 * (B1 - B0)));
const s7: Shot = {
  camera: ({ time }) => { const k = ease((time - 0.64) / 0.42); const k0 = ease(time / 0.6); return shotCam([lerp(lerp(8, 15, k0), 20, k), lerp(6.4, 7.4, k), 15.5], [lerp(lerp(-5, 3.6, k0), 17, k), lerp(4.6, 9.4, k), 0], 57, add3(sway(time, 0.05), jolt(time - B1, 0.6))); },
  world: ({ time }) => { const x = X7(time), a = time - B1, tip = time > B0 ? 0.5 * Math.sin(PI * S01((time - B0) / 0.66)) : 0, fly = a > 0; return <><Sun dir={[30, 42, 34]} /><ChaseStreet x={0} back={90} ahead={110} lamps={false} openNear />
    <group position={[x + 1.9, 0, 0]} rotation={[0, PI / 2, 0]}><group rotation={[tip, 0, 0]}><group position={[0, 0, -1.9]}><Scooter time={time} roll={x / 0.8} rider={<Avatar {...PIZZA} position={[0, 1.25, -0.65]} sit={1} time={time} face={fly ? "shock" : "neutral"} headTurn={0.2} armsForward={0.6} headTilt={fly ? -0.5 : 0} />} />{fly ? null : <Durt position={[0, 3.25, -4.05 + 1.2 * S01((time - B0) / 0.36)]} sit={1} time={time} face={time > B0 ? "shock" : "happy"} rightArmUp={0.85} leftArmUp={0.85} armsOut={0.2} />}</group></group></group>
    {fly ? <Fly at={[x + 0.4 + 24 * a, 8.4 + 11 * a - 6 * a * a, 0]} pitch={lerp(0.5, 1.3, S01(a * 4))}><Durt {...scream(time, { rightArmUp: 0.95, leftArmUp: 0.95, armsOut: 0.1, headTilt: -0.7 })} /></Fly> : null}
    <Avatar {...UNCLE} position={[x + 8.5 - (x - X7(2)), 0, -5.2]} rotationY={-0.9} time={time} face={fly ? "shock" : "happy"} headTilt={fly ? -0.45 : 0} headTurn={fly ? lerp(0, 1.1, S01(a * 3)) : 0} armsForward={0.5} holdR={<Part size={[0.9, 0.05, 1.7]} position={[0, -0.2, 0.3]} color="#7fc98a" />} />
    <Bits max={90} shape="ball" items={time > B0 ? trail(Math.min(time, B1), { rate: 130, life: 0.9, since: B0, at: (b) => [X7(b) - 2, 0.5, (hash(b * 31) - 0.5) * 2], vel: [6, 6, 2], spread: 6, size: 2, colors: SMOKE }).map((b) => ({ ...b, s: (b.s as number) * (time > B1 ? Math.max(0, 1 - (time - B1) * 1.6) : 1) })) : []} />
    <Rooster position={[X7(2) + 3.2, 0.4 + 1.4 * Math.max(0, Math.sin(time * 9)), -9.5]} rotationY={0.4} s={1.1} /></>; },
};

/* ================= 8: I did not stop ================= */
const s8: Shot = {
  camera: ({ time }) => { const x = 46 * time, y = 16 + 2.5 * Math.sin(time * 2.6); return shotCam([x + 11.6, y - 1.2 + time, 5.8 - time * 2.4], [x + 0.6, y + 0.1, 0], 55, rumble(time, 0.07)); },
  world: ({ time }) => { const x = 46 * time, y = 16 + 2.5 * Math.sin(time * 2.6); return <><Sun dir={[34, 42, 32]} /><ChaseStreet x={x} back={230} ahead={30} lamps={false} />
    <Fly at={[x, y, 0]} pitch={1.12 + 0.08 * Math.sin(time * 9)} roll={0.16 * Math.sin(time * 7)}><Durt {...scream(time, { rightArmUp: 0.66 + 0.2 * Math.sin(time * 24), leftArmUp: 0.66 - 0.2 * Math.sin(time * 24), armsOut: 0.55, headTilt: -0.95, walk: time * 20, walkAmount: 0.8, talk: 1 })} /></Fly>
    <Gull position={[x - 3.6, y + 2.9, -3.8]} rotation={[0, PI / 2 - 0.25, 0]} time={time} s={1.2} /><Gull position={[x - 9, y + 5, -10]} rotation={[0, PI / 2, 0]} time={time + 0.3} s={1.1} />
    <group position={[x - 4, y - 2.2, 3.8]} rotation={[0, PI / 2, 0]}><Rooster position={[0, 0, 0]} rotationY={0} s={1.1} peck={0.6 * Math.sin(time * 20)} /></group>
    <Bits max={44} items={wind(time, [x - 6, y, 0], { n: 44, v: 130, len: 10, box: [100, 26, 40] })} /></>; },
};

/* ================= 9: into the cart ================= */
const L9 = 0.72;
const X9 = (t: number) => -19 + 29 * Math.pow(Math.max(0, t - L9 - 0.1), 2);
const Mart = <group position={[-41, HH, -15]}><Slab size={[34, 15, 12]} position={[0, 7.5, -7]} color="#ffe9b8" tex="siding" rep={5} /><Slab size={[34.6, 1, 12.6]} position={[0, 15.4, -7]} color="#2f9e57" /><Board rows={["MEGA MART"]} size={[18, 4]} position={[0, 12.4, -0.8]} bg="#2f9e57" fg="#ffffff" font="FUN" /><Slab size={[9, 7.6, 0.3]} position={[0, 3.8, -0.9]} color="#2b3038" /><Slab size={[8.4, 7.2, 0.2]} position={[0, 3.7, -0.7]} color="#8fd0ee" />{[-11, 11].map((x) => <Slab key={x} size={[7, 5.4, 0.3]} position={[x, 4.6, -0.9]} color="#8fc6e6" />)}{Array.from({ length: 12 }, (_, i) => <Slab key={i} size={[1.1, 0.16, 3]} position={[-6.05 + i * 1.1, 8.2, 0.5]} rotation={[0.42, 0, 0]} color={i % 2 ? "#ffffff" : "#2f9e57"} />)}</group>;
const s9: Shot = {
  camera: ({ time }) => { const k = ease((time - 0.7) / 0.4), x = X9(time); return shotCam(mix3([-3.4, HH + 8, 14], [x + 13.4, HH + 6.4, 8.6], k), mix3([-20.5, HH + 9.6, -1], [x - 0.6, HH + 4.1, 0], k), lerp(60, 56, k), add3(sway(time, 0.04), jolt(time - L9, 1))); },
  world: ({ time }) => { const a = time - L9, q = S01(time / L9), x = X9(time), dent = a > 0 ? Math.exp(-a * 9) * Math.cos(a * 24) : 0; return <Hill>{Mart}
    <CartAt at={[x, HH + 0.15, 0]} spin={(x + 19) / 0.5} dent={Math.max(-0.5, dent)}>{a > 0 ? <Durt position={add3(SEAT, [0, -0.7 * Math.max(0, dent), 0])} sit={1} time={time} face={a > 0.42 ? "worried" : "shock"} rightArmUp={a < 0.3 ? 0.9 : 0.1} leftArmUp={a < 0.3 ? 0.9 : 0.1} armsForward={a < 0.3 ? 0 : 0.5} headTurn={a > 0.3 ? 0.2 : 0} /> : null}</CartAt>
    {a < 0 ? <Fly at={[lerp(-31, -19.3, q), lerp(HH + 20, HH + 6, q * q), 0]} pitch={lerp(1.15, 0.35, q)}><Durt {...scream(time, { headTilt: -0.4, walk: time * 20, walkAmount: 0.7 })} /></Fly> : null}
    {[[-31, -8], [-28.5, -8], [-33.5, -8]].map(([cx, z], i) => <CartAt key={i} at={[cx, HH + 0.1, z]} sign={false} />)}
    <Avatar {...LUNCH} position={[-25.5, HH, -5.6]} rotationY={0.8} time={time} face={a > -0.2 ? "shock" : "smile"} rightArmUp={a > 0 ? 0.9 : 0.1} leftArmUp={a > 0 ? 0.9 : 0.1} headTilt={a < 0 && time > 0.3 ? -0.4 : 0} />
    <Bits max={50} items={burst(a, { n: 26, at: [-19, HH + 1.5, 0], speed: 13, up: 7, size: 0.5, g: 24, life: 0.7, box: [4, 1, 4], floor: HH, colors: ["#ffffff", "#cdd6e0", "#ffe14d"] })} />
    <Rooster position={[lerp(-36, x + 2.6, S01(time / 0.94)), lerp(HH + 26, HH + 4.7, S01(time / 0.94) ** 2), -1.2]} rotationY={PI / 2} s={0.95} peck={time < 0.94 ? 0.5 * Math.sin(time * 22) : 0} />
  </Hill>; },
};

/* ================= 10: the hill ================= */
const CUT10 = 0.96;
const X10 = (t: number) => (t < CUT10 ? -3 + 58 * Math.pow(t / CUT10, 1.5) : 50 + 72 * (t - CUT10));
const onHill = (x: number): V3 => [x, hillY(x) + 0.35, 0];
const s10: Shot = {
  camera: ({ time }) => { const x = X10(time), h = hillY(Math.max(0, x)); if (time < CUT10) return shotCam([x - 15.5, h + 13, 3.6], [x + 24, h - 4.5, -0.3], 60, rumble(time, 0.1)); const k = (time - CUT10) / 0.9; return shotCam([x + 14 - k, hillY(x + 14) + 5.6, 5.6], [x + 0.2, h + 4.2, 0], 56, rumble(time, 0.1)); },
  world: ({ time }) => { const x = X10(time), p = onHill(x), tilt = x < 0 ? 0 : -HA; const hop = 0.24 * Math.abs(Math.sin(time * 15)); return <Hill>{Mart}
    <CartAt at={[p[0], p[1] + hop * (time > CUT10 ? 1 : 0.5), 0]} pitch={tilt * ease((x + 3) / 9)} roll={0.07 * Math.sin(time * 17)} spin={x / 0.5}><Durt position={SEAT} sit={1} {...scream(time, { headTilt: time < CUT10 ? 0 : 0.15, talk: 1, headRoll: 0.1 * Math.sin(time * 19) })} /><Rooster position={[1.2, 4.55, 2.6]} s={0.95} peck={0.3 * Math.sin(time * 18)} /></CartAt>
    <Ride at={[HL + 52, 0.1, 0]}><BeachCar time={time} /></Ride>
    <Bits max={60} glow color="#ffcf4a" items={trail(time + 2, { rate: 110, life: 0.34, at: (b) => { const q = onHill(X10(b - 2)); return [q[0] - 2, q[1] + 0.2, (hash(b * 13) > 0.5 ? 1 : -1) * 1.6]; }, vel: [-12, 12, 0], spread: 9, size: 0.34, colors: ["#ffcf4a", "#fff2b0"] })} />
    <Bits max={46} items={Array.from({ length: 46 }, (_, i) => { const h = (j: number) => hash(i * 4.3 + j * 9.7), u = (((h(1) * 80 - 90 * time) % 80) + 80) % 80 - 40, bx = x + u; return { p: [bx, hillY(bx) + 2 + h(2) * 17, (i % 2 ? 1 : -1) * (7 + 12 * h(3))], s: [6 + 6 * h(4), 0.08, 0.08], r: [0, 0, -HA], c: "#ffffff" } as Bit; })} /></Hill>; },
};

/* ================= 11: the birthday party ================= */
const H11 = 0.8;
const X11 = (t: number) => (t < H11 ? 42 : 13) * (t - H11);
const Garden: React.FC<{ children?: React.ReactNode }> = ({ children }) => <><Sun dir={[24, 44, 38]} /><Sky /><Grass /><House2 position={[-44, 0, -24]} rotationY={0.95} s={{ wall: "#bfe3c8", roof: "#56616b", door: "#b23a2e", shutters: "#3f7a58", number: "7" }} />{[[-30, -24], [30, -26], [-22, -44], [24, -48], [44, -40]].map(([x, z], i) => <Tree2 key={i} position={[x, 0, z]} s={1.5} turn={i} color={i % 2 ? "#4a9340" : "#58a34a"} />)}<Picket from={[-60, -20]} to={[60, -20]} />{children}</>;
const s11: Shot = {
  camera: ({ time }) => { const k = ease((time - H11 + 0.1) / 0.5); return shotCam(mix3([19, 9.4, 12.5], [22, 7.6, 10], k), mix3([-5, 5, -1], [X11(Math.max(H11, time)) - 1, 5.2, 0], k), 57, add3(sway(time, 0.04), jolt(time - H11, 1.1))); },
  world: ({ time }) => { const x = X11(time), hit = time - H11, got = ease((time - H11 - 0.06) / 0.25); const tie: V3 = got > 0 ? [lerp(2, x - 3.4, got), lerp(3, 5.4, got), lerp(-8, 0, got)] : [2, 3, -8]; return <Garden><Party time={time} hit={hit} />
    <Cyl r={0.16} h={3} position={[2, 1.5, -8]} color="#ffffff" />
    <CartAt at={[x, 0.1 + 0.3 * Math.abs(Math.sin(time * 16)), 0]} roll={0.06 * Math.sin(time * 15)} spin={x / 0.5}><Durt position={SEAT} sit={1} {...scream(time, { face: hit > 0.45 ? "happy" : "shock", talk: 1 })} hat={hit > 0.03 ? CakeHat : null} /><Rooster position={[1.2, 4.55, 2.6]} s={0.95} /></CartAt>
    <Bunch time={time} tie={tie} n={13} h={-1.2} drag={got > 0.5 ? [-2.4, 0, 0] : [0, 0, 0]} />
    {time < 0.36 ? null : Array.from({ length: 7 }, (_, i) => { const a = time - 0.36, h = (j: number) => hash(i * 3.1 + j * 7.3); return <Part key={i} size={[0.25, 3, 0.9]} color="#ffffff" position={[-18 + (16 + 16 * h(1)) * a, Math.max(0.2, 1.5 + (10 + 9 * h(2)) * a - 20 * a * a), (i - 3) * 1 + (i - 3) * 6 * a]} rotation={[a * 8 * h(3), a * 6, -a * 9]} />; })}<Picket from={[-18, 4]} to={[-18, 22]} /><Picket from={[-18, -20]} to={[-18, -4]} />{time < 0.36 ? <Picket from={[-18, -4]} to={[-18, 4]} /> : null}
    <Bits max={90} items={burst(hit, { n: 70, at: [0, 4, 0], speed: 17, up: 15, size: 0.7, g: 24, life: 1.2, push: [-3, 0, 0], box: [3, 2, 7], colors: ["#f7c6d6", "#ffffff", "#ff7ab8"] })} />
    <Bits max={90} items={burst(hit, { n: 90, at: [3, 6, -2], seed: 5, speed: 17, up: 19, size: 0.5, flat: true, g: 11, life: 1.6, box: [12, 2, 10], colors: CONF })} /></Garden>; },
};

/* ================= 12 + 13: balloons, and up ================= */
const V12 = 30;
const Lift: React.FC<{ time: number; x: number; y: number; up: number; face: "grin" | "happy" | "shock"; kids?: boolean }> = ({ time, x, y, up, face, kids = true }) => <><Sun dir={[30, 42, 34]} /><ChaseStreet x={x} back={210} ahead={30} lamps={false} />
  <CartAt at={[x, y + 0.1 + (up > 0 ? 0 : 0.2 * Math.abs(Math.sin(time * 15))), 0]} pitch={0.14 * up} roll={0.05 * Math.sin(time * 6)} spin={x / 0.5}><Durt position={SEAT} sit={1} time={time} face={face} headTilt={up > 0 ? 0 : -0.3 * ease((time - 0.35) / 0.2) * (1 - ease((time - 0.95) / 0.15))} rightArmUp={up > 0 ? lerp(0.3, 0.82, up) + 0.06 * Math.sin(time * 12) : 0.3} leftArmUp={up > 0 ? lerp(0.3, 0.82, up) + 0.06 * Math.sin(time * 12 + 2) : 0.3} armsOut={up * 0.6} elbowR={up > 0 ? 0 : 1.2} elbowL={up > 0 ? 0 : 1.2} hat={CakeHat} /><Rooster position={[1.2, 4.55, 2.6]} s={0.95} peck={-0.3 * S01(up)} /><Bunch time={time} n={15} h={-1.7} drag={[0, 0, -1.8 * (1 - up)]} /></CartAt>
  {kids ? KIDS.map((k, i) => <Avatar key={i} {...k} {...sprint(time + i, { position: [x - 9 - i * 3.5 - time * 2, 0, [-5.5, 5.2, -2.5][i]], rotationY: PI / 2, face: "happy", rightArmUp: 0.85, elbowR: -1.2 })} />) : null}
  <Bits max={60} items={trail(time + 3, { rate: 40, life: 1, at: (b) => [V12 * (b - 3) - 3, 7 + 5 * hash(b * 7), (hash(b * 31) - 0.5) * 6], vel: [-6, -3, 0], spread: 5, size: 0.45, colors: CONF })} /></>;
const s12: Shot = {
  camera: ({ time }) => { const x = V12 * time; return shotCam([x + 14.5 - time * 1.2, 5, 6.4], [x - 0.5, 5.9, 0], 60, rumble(time, 0.07)); },
  world: ({ time }) => <Lift time={time} x={V12 * time} y={0} up={0} face={time > 0.45 ? "grin" : "shock"} />,
};
const Y13 = (t: number) => 20 * Math.pow(Math.max(0, t - 0.42), 2);
const s13: Shot = {
  camera: ({ time }) => { const x = V12 * time, y = Y13(time); return shotCam([x + 15, 4 + y * 0.6, 8], [x - 0.5, 5.8 + y * 0.86, 0], 60, rumble(time, 0.06)); },
  world: ({ time }) => <Lift time={time} x={V12 * time} y={Y13(time)} up={S01((time - 0.42) / 0.35)} face={time > 0.45 ? "happy" : "shock"} />,
};

/* ================= 14: drive faster, Dad! ================= */
const CUT14 = 0.99;
const SkyDurt: React.FC<{ time: number; at: V3; yaw?: number; s?: number }> = ({ time, at, yaw = 0, s = 1 }) => <group position={at} rotation={[0, yaw, 0]} scale={s}><CartAt at={[0, 0.7 * Math.sin(time * 2.4), 0]} pitch={0.05 * Math.sin(time * 2)} roll={0.06 * Math.sin(time * 2.6)}><Durt position={SEAT} sit={1} time={time} face="happy" rightArmUp={0.9 + 0.06 * Math.sin(time * 12)} leftArmUp={0.9 + 0.06 * Math.sin(time * 12 + 2)} armsOut={0.3} hat={CakeHat} /><Rooster position={[1.2, 4.55, 2.6]} s={0.95} /><Bunch time={time} n={15} h={-1.7} /></CartAt></group>;
const X14 = (t: number) => 38 * t + 3.5 * Math.pow(Math.max(0, t - 2.0), 2);
const s14: Shot = {
  camera: ({ time }) => { const c: V3 = [X14(time), 0, 0]; if (time < CUT14) return shotCam(oc(c, [-0.6, 7.4, -19.4 + time]), oc(c, [1.2, 5.7, -8]), 52, rumble(time, 0.06)); const k = ease((time - CUT14) / 1.6); return shotCam(oc([38 * time, 0, 0], [-1.8, 7, lerp(17.2, 16.2, k)]), oc([38 * time, 0, 0], [0.2, 4.9, -3]), 58, add3(rumble(time, 0.08), jolt(time - 2.1, 0.4))); },
  world: ({ time }) => { const x = X14(time), c: V3 = [x, 0.12 * Math.abs(Math.sin(time * 11)), 0], B = time >= CUT14, go = ease((time - 2.05) / 0.3), yell = time > 1.6; const see = ease((time - 0.38) / 0.16); return <><Sun dir={B ? [34, 42, 30] : [-20, 44, 34]} /><ChaseStreet x={x} back={B ? 220 : 40} ahead={B ? 20 : 200} lamps={false} />
    <Ride at={c} pitch={0.07 * go} roll={0.02 * Math.sin(time * 7)}><BeachCar time={time} spin={x / 1.5} glass={false} shoes={1} mom={{ face: B ? "shock" : "smile", time, headTurn: B ? 0.5 : 0, rightArmUp: B ? 0.4 : 0, elbowR: B ? 1.8 : 0 }} dad={drive(time, { face: go > 0.3 ? "evil" : B ? "worried" : "grin", headTurn: B && go < 0.3 ? -0.5 : 0, lean: 0.08 + 0.18 * go })}
      bro={B ? { position: [0, 2.35, -2], rotationY: 0, face: yell ? "shock" : "worried", talk: talkOf(time, yell), leftArmUp: 0.95, armsOut: 0.1, rightArmUp: 0.3, lean: 0.25, headRoll: 0.08 * Math.sin(time * 14) } : { face: see > 0.5 ? "shock" : "grin", headTilt: -0.5 * see, rightArmUp: lerp(0.8, 0.2, see), leftArmUp: 0.72 * see, lean: -0.1 * see }} /></Ride>
    {B ? <SkyDurt time={time} at={oc([38 * time, 0, 0], [2.6, 11.2, -30])} /> : null}
    {B ? null : <mesh rotation={[-PI / 2, 0, 0]} position={oc(c, [0, 0.16, -15])}><circleGeometry args={[4, 24]} /><meshBasicMaterial color="#22262c" transparent opacity={0.28 * see} /></mesh>}
    <Rooster position={oc(c, [-2.2, 5.6, -8.6])} rotationY={B ? PI / 2 : -PI / 2} s={0.95} peck={-0.4 * see} />
    <Wheels time={time + 4} x={(b) => X14(b - 4)} c={time > 2 ? SMOKE : DUST} />
    <Bits max={34} items={wind(time, [x - 6, 7, 0], { n: 34, v: 60 + 90 * go, len: 7, box: [90, 20, 40] })} /></>; },
};

/* ================= 15: the bird ================= */
const POP = (i: number) => 0.62 + i * 0.056;
const Y15 = (t: number) => 46 - 40 * Math.pow(Math.max(0, t - 1.32), 2);
const s15: Shot = {
  camera: ({ time }) => shotCam([7 - time * 1.4, 46, 23.5], [0, 49.9 - 0.25 * (46 - Y15(time)), 0], 58, add3(sway(time, 0.08), jolt(time - POP(0), 0.25))),
  world: ({ time }) => { const y = Y15(time), TIE: V3 = [-3.4, y + 5.3, 0], N = 15; const at = (i: number): V3 => { const q = bunchAt(i, N, time); return [TIE[0] + q[2], TIE[1] + q[1] - 5.7, TIE[2] - q[0]]; }; const cur = Math.min(N - 1, Math.max(0, Math.floor((time - POP(0)) / 0.056))), b = at(cur), q = eo(time / POP(0)); const bird: V3 = time < POP(0) ? [lerp(-26, b[0] - 2.4, q), lerp(y + 24, b[1] + 0.3, q), lerp(6, b[2] + 1, q)] : [b[0] - 2.2, b[1] + 0.3, b[2] + 1.4]; return <Beach time={time} folk={false}>
    <CartAt at={[0, y, 0]} pitch={0.1 * Math.sin(time * 2)} roll={0.05 * Math.sin(time * 3)} yaw={-0.75}><Durt position={SEAT} sit={1} {...scream(time, { face: time > 0.45 ? "shock" : "happy", headTilt: time > 0.5 && time < 1.3 ? -0.45 : 0, talk: time > 0.6 ? 1 : 0 })} hat={CakeHat} /><Rooster position={[1.2, 4.55, 2.6]} s={0.95} peck={-0.5} /><group position={[0, 0, 0]}><Bunch time={time} n={N} h={-1.7} gone={(i) => time > POP(i)} /></group></CartAt>
    <Gull position={add3(bird, [0, 1.2, 1])} rotation={[0.1, 0.9, 0]} time={time} s={1.25} />
    {Array.from({ length: N }, (_, i) => { const a = time - POP(i); if (a < 0 || a > 0.4) return null; const p = at(i); return <Bits key={i} max={13} shape={i % 2 ? "star" : "box"} items={Array.from({ length: 13 }, (_, j) => { const an = j * 0.483 + i, r = 2 + a * 17; return { p: [p[0] + Math.cos(an) * r, p[1] + Math.sin(an) * r - 9 * a * a, p[2] + (hash(j + i) - 0.5) * 6 * a * 4], s: 0.95 * (1 - a / 0.4), r: [0, 0, an], c: CONF[i % CONF.length] } as Bit; })} />; })}
    <Bits max={30} items={time > 1.32 ? wind(time, [0, y, 0], { n: 30, dir: "y", v: -120, len: 8, box: [40, 50, 30], w: 0.1 }) : []} /></Beach>; },
};

/* ================= 16: onto the beach ================= */
const L16 = 1.02;
const Y16 = (t: number) => (t < L16 ? 62 * (1 - Math.pow(t / L16, 1.7)) : 0);
const Folk: React.FC<{ time: number; hit: number }> = ({ time, hit }) => <><Avatar {...BACON2} position={[-17, -0.1 + (hit > 0 ? 2.2 * Math.max(0, Math.sin(hit * 9)) : 0), -9.6]} sit={1} lean={-0.3} time={time} face={hit > -0.5 ? "shock" : "smile"} rightArmUp={hit > 0 ? 0.9 : 0.1} leftArmUp={hit > 0 ? 0.9 : 0.1} headTilt={hit < 0 ? -0.3 : 0} /><Avatar {...GIRL} position={[9.4, hit > 0 ? 1.4 * Math.max(0, Math.sin(hit * 9 + 0.4)) : 0, -11]} rotationY={-0.5} time={time} face="shock" rightArmUp={hit > 0 ? 0.95 : 0.6} leftArmUp={hit > 0 ? 0.95 : 0.1} headTilt={hit < 0 ? -0.4 : 0} /></>;
const s16: Shot = {
  camera: ({ time }) => { const y = Y16(time); return shotCam([6 - time * 2.4, y + 8.6, 20.5], [0, y + 4, 0], 57, add3(sway(time, 0.05), jolt(time - L16, 1))); },
  world: ({ time }) => { const y = Y16(time), hit = time - L16, fall = 1 - S01(time / L16); return <Beach time={time}><Folk time={time} hit={hit} />
    <CartAt at={[0, y - (hit > 0 ? 1.1 : 0), 0]} yaw={-0.8} pitch={0.4 * fall * Math.sin(time * 8) + (hit > 0 ? 0.12 : 0)} roll={fall * 0.35 * Math.cos(time * 9)} dent={hit > 0 ? Math.exp(-hit * 8) * Math.cos(hit * 22) : 0}><Durt position={SEAT} sit={1} {...scream(time, hit > 0.12 ? { face: "happy", rightArmUp: 0.95, leftArmUp: 0.95 } : { talk: 1 })} hat={CakeHat} /></CartAt>
    <Bits max={110} items={burst(hit, { n: 108, at: [0, 0.4, 0], speed: 17, up: 11, size: 0.75, g: 30, life: 1, box: [7, 1, 7], colors: SAND })} />
    <Rooster position={[6.2, Math.max(0, 15 - 11 * time), -2]} rotationY={-0.4} s={1.2} peck={-0.3} />
    <Bits max={40} items={time < L16 ? wind(time, [0, y, 0], { n: 40, dir: "y", v: -140, len: 10, box: [44, 60, 34], w: 0.12 }) : []} /></Beach>; },
};

/* ================= 17: first! ================= */
const Drink: React.FC = () => <group position={[0, -0.25, 0.2]} rotation={[PI / 2 + 0.9, 0, 0]}><Cyl r={0.55} r2={0.7} h={1.4} color="#ffb02e" /><Cyl r={0.06} h={1.7} position={[0.2, 0.8, 0]} rotation={[0, 0, -0.2]} color="#e8342c" /></group>;
const DINGUS_CHAIR: V3 = [0, 0, 0];
const s17: Shot = {
  camera: ({ time }) => shotCam([3.6 - time * 0.8, 6.6, 14.6 - time * 1.1], [0.1, 3.3, -2], 55, add3(sway(time, 0.04), jolt(time - 0.5, 0.25))),
  world: ({ time }) => { const q = eo(time / 0.5), x = lerp(-46, 1.6, q), st = time > 0.46; return <Beach time={time} folk={false}><Parasol position={[-4.6, 0, -3]} c="#2f8fe0" s={1.05} /><Lounger position={DINGUS_CHAIR} c="#e8342c" />
    <Durt {...{ shades: true }} ring={false} position={[0, 0.5, 0.1]} sit={1} legsOut={0.96} lean={-0.3} time={time} face="grin" rightArmUp={0.05} armsForward={0.0} elbowR={1.9} armInR={0.2} holdR={<Drink />} leftArmUp={time > 0.3 ? 0.9 + 0.05 * Math.sin(time * 14) : 0.1} armsOut={0.14} hat={CakeHat} />
    <Ride at={[x, 0, -15]} pitch={-0.05 * (st ? Math.exp(-(time - 0.46) * 8) : 1)} yaw={0.1}><BeachCar time={time} spin={x / 1.5} glass={false} mom={{ face: "shock", time, headTurn: -1.1, rightArmUp: 0.4, leftArmUp: 0.4, elbowR: 2, elbowL: 2, rotationY: -0.5 }} dad={drive(time, { face: "shock", headTurn: -1.1, rotationY: -0.4 })} bro={{ rotationY: -PI / 2, face: "shock", position: [0.2, 2.45, -7.9], rightArmUp: 0.55, leftArmUp: 0.55, elbowR: 2, elbowL: 2, talk: 1 }} /></Ride>
    <Bits max={90} shape="ball" items={trail(Math.min(time, 0.6), { rate: 110, life: 0.7, at: (b) => [lerp(-46, 1.6, eo(b / 0.5)) - 8 + 12 * hash(b * 7), 0.6, -13 + (hash(b * 31) - 0.5) * 7], vel: [8, 7, 2], spread: 6, size: 2.1, colors: SAND }).map((b) => ({ ...b, s: (b.s as number) * (time > 0.6 ? Math.max(0, 1 - (time - 0.6) * 2.4) : 1) }))} />
    <Rooster position={[4.5, 0, 1.4]} rotationY={-0.5} s={1.15} peck={0.3 * Math.sin(time * 11)} /></Beach>; },
};

/* ================= 18: time to go home ================= */
const s18: Shot = {
  camera: ({ time }) => shotCam([-1.5 + time * 0.8, 7, 17.2 - time], [0.5, 3.6, -3], 56, sway(time, 0.05)),
  world: ({ time }) => { const g = Math.max(0, time - 0.56), gg = g * g * 14 + g * 9; return <Beach time={time} folk={false}><Parasol position={[-5.4, 0, -4]} c="#2f8fe0" s={1.05} dip={0.3 * S01(time / 0.5)} /><Lounger position={[-2.6, 0, -1.5]} c="#e8342c" />
    <Durt {...{ shades: true }} ring={false} feet="socks" position={[-2.6, 0.5, -1.4]} sit={1} legsOut={0.96} lean={-0.34} time={time} face={g > 0.25 ? "shock" : "asleep"} armsForward={0.1} headTurn={0.3 * ease(g / 0.2)} />
    <Ride at={[6, 0, -19]} yaw={-0.2}><BeachCar time={time} mom={null} dad={null} bro={null} glass={false} /></Ride>
    <Avatar {...MOM2} position={[3.4 + gg * 0.02, 0, -4.5 - gg * 0.72]} {...(g > 0 ? { run: true, walk: time * 17, walkAmount: 1 } : {})} rotationY={g > 0 ? 3.1 : -0.1} time={time} face={g > 0 ? "shock" : "neutral"} talk={talkOf(time, g <= 0)} rightArmUp={g > 0 ? 0 : 0.95} leftArmUp={0} />
    <Avatar {...DAD2} position={[6.4 + gg * 0.06, 0, -7 - gg * 0.58]} {...(g > 0 ? { run: true, walk: time * 17 + 1, walkAmount: 1 } : {})} rotationY={g > 0 ? 2.5 : -0.4} time={time} face={g > 0 ? "shock" : "smile"} holdL={<Cyl r={0.5} h={4.6} position={[0, 0, 0]} rotation={[0, 0, 0]} color="#39b55a" />} />
    <Avatar {...BROTHER} position={mix3([-7.5, 0, 4.6], [6.6, 0, -2], S01(time / 1.25))} lift={0.5 * Math.abs(Math.sin(time * 13))} rotationY={1.95} walk={time * 15} walkAmount={0.9} time={time} face="grin" headTurn={-0.9} rightArmUp={0.9} laugh={0.5} holdR={<group position={[0, -0.5, 0.1]} rotation={[PI, 0, 0]}><Sneaker s={1.35} /></group>} />
    <Rooster position={[-7.2, 0, 1.6]} rotationY={0.8} s={1.15} peck={0.4 * Math.sin(time * 11)} /></Beach>; },
};

/* ================= 19: the other shoe ================= */
const CUT19 = (dur: number) => dur - 0.56;
const s19: Shot = {
  camera: ({ time, dur }) => { if (time < CUT19(dur)) return shotCam([2.8 - time, 5.8, 14 - time * 1.4], [0.1, 3.3, -2], 55, sway(time, 0.06)); const T = time - dur, c = loopCam(T); return shotCam(c.p, c.l, c.fov, rumble(T, 0.1)); },
  world: ({ time, dur }) => { if (time >= CUT19(dur)) return <Loop T={time - dur} />; const look = ease((time - 0.5) / 0.16), dig = 1 - look; const x = 4 + 34 * Math.pow(Math.max(0, time - 0.3), 1.6); return <Beach time={time} folk={false}><Parasol position={[-6.5, 0, -6]} c="#2f8fe0" dip={0.3} /><Lounger position={[5.6, 0, -6]} c="#e8342c" />
    <Durt feet="socks" position={[0, 0, 0]} rotationY={0.1} sit={0.75 * dig} lean={lerp(0.7, 0, look)} time={time} face="shock" armsForward={0.5 * dig} rightArmUp={lerp(0.1 + 0.25 * Math.sin(time * 30), 0.36, look)} leftArmUp={lerp(0.1 - 0.25 * Math.sin(time * 30), 0.36, look)} elbowR={look * 1.9} elbowL={look * 1.9} talk={look} headTurn={0.35 * look} />
    <Ride at={[x - 4, 0, -16]}><BeachCar time={time} spin={x / 1.5} shoes={2} mom={drive(time, { face: "smile", armsForward: 0.1 })} dad={drive(time)} bro={{ face: "grin", position: [0.2, 2.45, -8], rotationY: -PI / 2 - 0.3, rightArmUp: 0.85, leftArmUp: 0.85, armsOut: 0.3, laugh: 0.6 }} /></Ride>
    <Bits max={90} items={trail(time + 3, { rate: 130, life: 0.6, since: 2.4, at: (b) => (b > 3.5 ? [0, -40, 0] : [(hash(b * 31) > 0.5 ? 1 : -1) * 1.9, 0.5, 1.4]), vel: [0, 14, -7], spread: 8, size: 0.5, colors: SAND })} />
    {[["#e8342c", 0], ["#ffcf2e", 1], ["#39b55a", 2]].map(([c, i]) => { const a = time + 0.3 - (i as number) * 0.22; return a < 0 || a > 1 ? null : <group key={i as number} position={[[-3, 3.4, 4.5][i as number] * (0.5 + 2.4 * a), 1 + 17 * a - 18 * a * a, -1.5]} rotation={[a * 7, a * 5, 0]}><Cyl r={0.8} r2={1} h={1.5} color={c as string} /></group>; })}
    <Rooster position={[-3.8, 0, 1.8]} rotationY={0.7} s={1.15} peck={0.6 * Math.max(0, Math.sin(time * 15))} /></Beach>; },
};

export const leftStory: Story = {
  id: "LeftBehind", title: "My Family Went To The Beach WITHOUT Me.", loop: true, fps: 30,
  voiceover: "vo/leftbehind.mp3",
  timings: [{ start: 0, end: 2.624 }, { start: 2.804, end: 3.907 }, { start: 4.067, end: 5.878 }, { start: 6.118, end: 7.186 }, { start: 7.336, end: 8.149 }, { start: 8.329, end: 9.861 }, { start: 10.011, end: 11.09 }, { start: 11.299, end: 12.147 }, { start: 12.387, end: 13.687 }, { start: 13.857, end: 15.494 }, { start: 15.694, end: 17.203 }, { start: 17.443, end: 18.407 }, { start: 18.557, end: 19.626 }, { start: 19.886, end: 22.674 }, { start: 22.854, end: 24.352 }, { start: 24.572, end: 25.826 }, { start: 26.086, end: 27.003 }, { start: 27.203, end: 28.306 }, { start: 28.466, end: 29.767 }],
  wordTimes: [[0, 0.128], [0.163, 0.279], [0.313, 0.627], [0.743, 0.848], [0.906, 1.091], [1.149, 1.289], [1.312, 1.358], [1.416, 1.486], [1.521, 1.683], [1.741, 1.892], [1.927, 2.078], [2.125, 2.624], [2.804, 2.862], [2.92, 3.164], [3.187, 3.349], [3.396, 3.477], [3.535, 3.907], [4.067, 4.195], [4.253, 4.322], [4.38, 4.659], [4.705, 4.845], [4.868, 4.914], [4.961, 5.03], [5.065, 5.263], [5.297, 5.553], [5.599, 5.878], [6.118, 6.234], [6.304, 6.327], [6.397, 6.559], [6.617, 6.85], [6.896, 7.186], [7.336, 7.453], [7.511, 7.673], [7.743, 8.149], [8.329, 8.491], [8.526, 8.596], [8.63, 8.874], [8.921, 9.072], [9.118, 9.281], [9.315, 9.385], [9.432, 9.455], [9.513, 9.861], [10.011, 10.161], [10.185, 10.243], [10.301, 10.429], [10.463, 10.521], [10.579, 11.09], [11.299, 11.346], [11.427, 11.555], [11.59, 11.706], [11.752, 12.147], [12.387, 12.433], [12.526, 12.782], [12.828, 12.886], [12.933, 12.956], [13.002, 13.316], [13.362, 13.687], [13.857, 13.984], [14.031, 14.24], [14.263, 14.414], [14.449, 14.518], [14.553, 14.82], [14.855, 14.983], [15.029, 15.087], [15.134, 15.494], [15.694, 15.81], [15.845, 15.996], [16.042, 16.181], [16.205, 16.39], [16.425, 16.448], [16.495, 16.797], [16.843, 17.203], [17.443, 17.583], [17.641, 17.664], [17.734, 17.85], [17.885, 18.407], [18.557, 18.708], [18.766, 18.883], [18.952, 18.975], [19.045, 19.161], [19.219, 19.626], [19.886, 20.002], [20.06, 20.292], [20.338, 20.466], [20.524, 20.71], [20.84, 20.956], [21.014, 21.386], [21.478, 21.769], [21.803, 22.21], [22.233, 22.674], [22.854, 23.028], [23.074, 23.098], [23.144, 23.33], [23.388, 23.632], [23.667, 23.748], [23.806, 24.352], [24.572, 24.711], [24.781, 24.804], [24.874, 25.025], [25.071, 25.222], [25.257, 25.408], [25.466, 25.536], [25.57, 25.826], [26.086, 26.121], [26.213, 26.341], [26.376, 26.515], [26.562, 27.003], [27.203, 27.354], [27.389, 27.435], [27.459, 27.54], [27.575, 27.749], [27.772, 27.818], [27.865, 27.969], [28.027, 28.306], [28.466, 28.594], [28.629, 28.652], [28.687, 28.908], [28.931, 29.082], [29.128, 29.186], [29.244, 29.407], [29.442, 29.767]],
  lines: [
    { text: "In this town, the last one to the car gets left behind.", shot: s1 },
    { text: "I couldn't find my shoe.", shot: s2 },
    { text: "So my family went to the beach without me.", shot: s3 },
    { text: "So I ran after them.", shot: s4 },
    { text: "My mom waved.", shot: s5 },
    { text: "Then the pizza man gave me a ride.", shot: s6 },
    { text: "But he had to stop.", shot: s7 },
    { text: "I did not stop.", shot: s8 },
    { text: "I landed in a shopping cart.", shot: s9 },
    { text: "It rolled down the biggest hill in town.", shot: s10 },
    { text: "It went right through a birthday party.", shot: s11 },
    { text: "Now I have balloons.", shot: s12 },
    { text: "And now I can fly.", shot: s13 },
    { text: "My brother saw me. He said, drive faster, Dad!", shot: s14 },
    { text: "Then a bird popped my balloons.", shot: s15 },
    { text: "So I fell right onto the beach.", shot: s16 },
    { text: "I got there first!", shot: s17 },
    { text: "Then it was time to go home.", shot: s18 },
    { text: "But I couldn't find my other shoe.", shot: s19 },
  ],
  post: { hook: "My Family Went To The Beach WITHOUT Me.", caption: "In this town, the last one to the car gets left behind. I couldn't find my shoe. So my family went to the beach without me…", tags: ["shorts", "roblox", "robloxstory", "inthistown", "beach"] },
};
