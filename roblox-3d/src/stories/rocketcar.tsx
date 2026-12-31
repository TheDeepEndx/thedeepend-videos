import React from "react";
import type { Shot, Story } from "../engine/types";
import { Avatar, Part, type AvatarPose } from "../three/Avatar";
import { Sky } from "../three/Daylight";
import { Bits, Cyl, add3, airBits, burst, ei, eo, hash, jolt, lerp, mix3, rumble, shotCam, sway, sparkles, trail, type Bit } from "../three/action";
import { Board, House2, Picket, Rooster, S01, Slab, Tree2, ease, popIn, type V3 } from "../three/kit";
import { BACON2, BROTHER, DAD2, DURT2, GIRL, KID8, LUNCH, MOM2, NEIGHBOR } from "./cast2";
import { ChaseStreet, Grass, Knock, Road, SkyTown, Sun, type KnockKind } from "./chaseSets";
import { DaySign } from "./waitSets";
import { Alarm, Alien, Boat, Bowl, Camel, Dune, Earth, FamilyCar, Fish, Fist, MoonGround, Mummy, Nemes, Palm, Puffs, Pyramid, Ride, Rocket, STEP, Sand, School, Sea, SpaceSky, Splash, Star5, spray, StopWall, Tumble, Whale, wind, type CarProps } from "./rocketSets";
void React;

/** "My dad put a rocket on our car." School -> ocean -> desert -> moon -> school. One button, pushed twice. */
const PI = Math.PI;
const SMOKE = ["#ffffff", "#e9edf2", "#d5dbe3"], DUST = ["#d9c39a", "#e8d6b2", "#cbb186"], SAND = ["#f0cf88", "#e2b45c", "#f6dfa6"], MOONC = ["#d5d8e0", "#b9bdc9", "#eceef3"];
const talkOf = (t: number, on = true) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) : 0);
const scream = (t: number, p: AvatarPose = {}): AvatarPose => ({ face: "shock", rightArmUp: 0.36 + 0.08 * Math.sin(t * 17), leftArmUp: 0.88 + 0.1 * Math.sin(t * 17 + 2), armsOut: 0.25, headTilt: 0.05 * Math.sin(t * 13), time: t, ...p });
const drive = (t: number, p: AvatarPose = {}): AvatarPose => ({ face: "grin", armsForward: 0.78, armInR: 0.12, armInL: 0.12, lean: 0.08, time: t, ...p });
const hold = (t: number, p: AvatarPose = {}): AvatarPose => ({ face: "worried", rightArmUp: 0.62, leftArmUp: 0.62, elbowR: 2.1, elbowL: 2.1, armInR: 0.3, armInL: 0.3, time: t, ...p });
/** Car space (x = driver side, y up, z = forward) to world for a car that drives along +x. */
const oc = (c: V3, p: V3): V3 => [c[0] + p[2], c[1] + p[1], c[2] - p[0]];
const smokeTrail = (time: number, at: (t: number) => V3, o: { size?: number; rate?: number; life?: number; colors?: string[]; since?: number; seed?: number } = {}): Bit[] => trail(time, { rate: o.rate ?? 46, life: o.life ?? 0.85, at: (b) => add3(at(b), [-19, 5.2 + (hash(b * 77) - 0.5) * 1.4, (hash(b * 31) - 0.5) * 2]), vel: [-10, 1.5, 0], spread: 3.6, size: o.size ?? 2.6, colors: o.colors ?? SMOKE, since: o.since, seed: o.seed });

/** The pictures were staged for a slower voice. fast() plays a shot on a new clock: pts = [new second, staged second], straight lines in between. */
const fast = (s: Shot, pts: [number, number][]): Shot => { const f = (t: number) => { let i = 0; while (i < pts.length - 2 && t > pts[i + 1][0]) i++; const [a, b] = [pts[i], pts[i + 1]]; return a[1] + ((t - a[0]) * (b[1] - a[1])) / (b[0] - a[0]); }; const c = <C extends { time: number; dur: number }>(x: C): C => ({ ...x, time: f(x.time), dur: f(x.dur) }); return { ...s, camera: (x) => (typeof s.camera === "function" ? s.camera(c(x)) : s.camera), world: (x) => s.world(c(x)) }; };

/* ================= 19 -> 1: past the school (T = 0 is the loop point) ================= */
const SX = -42, SZ = -36;
const CP = (T: number): V3 => [50 * T, 2.3 + 0.8 * Math.sin(T * 5 + 0.6), 0];
const loopCam = (T: number) => ({ p: [35 + 48.5 * T, 13.5, 32 + 2 * S01(T / 1.6)] as V3, l: add3([CP(T)[0], 2.3, 0], [-3, -0.4, 0]) as V3, fov: 55 });
const SchoolStreet: React.FC<{ x: number; closed?: boolean; clear?: boolean; open?: boolean; children?: React.ReactNode; hour?: number }> = ({ x, closed, clear, open, children, hour }) => <><Sun dir={[30, 46, 40]} /><ChaseStreet x={x} back={170} ahead={150} lamps={false} openNear={open} skip={(i, s) => (s < 0 || !!clear) && Math.abs(i * 34 - SX) < 66} /><School position={[SX, 0, SZ]} closed={closed} hour={hour} /><Slab size={[14, 0.16, 12]} position={[SX, 0.08, -21.5]} color="#dad6cc" tex="concrete" rep={5} />{[-60, 60].map((q) => <Tree2 key={q} position={[SX + q, 0, SZ + 6]} s={1.4} turn={q} />)}{[-60, -90, 34, 64].map((q) => <Tree2 key={q} position={[SX + q, 0, SZ - 20]} s={1.7} turn={q} color="#58a34a" />)}{children}</>;
const PUPILS: [typeof KID8, number, number][] = [[GIRL, SX - 15, -18.5], [KID8, SX - 8.5, -17.4], [BACON2, SX + 9, -17.6], [BROTHER, SX + 16, -18.4]];
const LKN: [KnockKind, number, number][] = [["bin", 12, -13], ["cone", 24, 11.5], ["post", 36, -13.5], ["cone", 48, -11], ["bin", 60, 12.5], ["post", 74, -13], ["cone", 88, 11.5], ["bin", 102, -13]];
const TOWN_CARS: { paint: string; who: typeof GIRL; d: V3; roll: number; pitch: number; w: "happy" | "grin" }[] = [{ paint: "#ffc62e", who: GIRL, d: [5, -2.2, 12], roll: 0, pitch: 0.02, w: "happy" }, { paint: "#35a853", who: LUNCH, d: [-23, 17, -3], roll: 0.5, pitch: -0.04, w: "grin" }];
const Loop: React.FC<{ T: number; car?: Partial<CarProps> }> = ({ T, car }) => { const c = CP(T), t = T + 5; return <SchoolStreet x={20} open>
  {PUPILS.map(([k, x, z], i) => { const dx = c[0] - x, near = Math.exp(-((T - x / 50 - 0.12) ** 2) * 9); return <Avatar key={i} {...k} position={[x, 0.36 + 0.9 * near * Math.abs(Math.sin(t * 9 + i)), z]} rotationY={0.7 * Math.atan(dx / 18)} headTurn={0.5 * Math.atan(dx / 18)} time={t + i} face={i === 1 ? "happy" : "shock"} rightArmUp={i % 2 ? 0.9 : 0.55} leftArmUp={i % 2 ? 0.86 : 0.6} elbowL={i % 2 ? 0 : 2} elbowR={i % 2 ? 0 : 2} armsOut={0.1} lean={-0.2 * near} />; })}
  <Avatar {...LUNCH} position={[SX + 1.5, 0.36, -18.6]} rotationY={0.7 * Math.atan((c[0] - SX) / 18)} time={t} face="shock" rightArmUp={0.75} leftArmUp={0.62} elbowL={2} armInL={0.3} />
  <Camel position={[SX + 23, 0.3, -19]} rotationY={0.7} time={t} s={0.86} look={0.3} bag />
  <Ride at={c} pitch={0.09 + 0.03 * Math.sin(T * 6)} roll={0.05 * Math.sin(T * 5)} yaw={0.03 * Math.sin(T * 4)}><FamilyCar time={t} rockets={2} on={1} spin={c[0] / 3} mom={scream(t)} dad={drive(t)} durt={scream(t + 1)} {...car} /></Ride>
  {TOWN_CARS.map(({ paint, who, d, w, roll, pitch }, i) => <Ride key={paint} at={[c[0] + d[0] + 1.6 * Math.sin(T * 1.7 + i * 2), i ? 2.3 + d[1] + 0.9 * Math.sin(T * 3.1) : 0.15 + 0.25 * Math.abs(Math.sin(T * 14)), d[2]]} pitch={pitch + 0.03 * Math.sin(T * 4 + i)} roll={roll + 0.03 * Math.sin(T * 3 + i)}><FamilyCar time={t + i} paint={paint} rocketSize={0.62} label="SMALL" rockets={1} on={1} spin={c[0] / 3} rooster={false} box={false} mom={null} durt={null} dad={{ ...drive(t + i * 0.7), ...who, face: w }} /></Ride>)}
  {LKN.map(([k, x, z], i) => <Knock key={i} k={k} at={[x, 0, z]} age={T - x / 50 - 0.06} push={[34, 17 + (i % 3) * 5, z * 0.6]} seed={i} />)}
  <Bits max={60} items={smokeTrail(T, CP)} shape="ball" />
  <Bits max={40} items={wind(T + 9, add3(c, [0, 7, 0]), { n: 40, v: 110, len: 9, box: [110, 24, 40] })} />
  <Bits max={46} items={Array.from({ length: 46 }, (_, i) => { const h = (j: number) => hash(i * 5.1 + j * 7.7), x0 = SX - 22 + h(1) * 50, a = Math.max(0, T + 1.4 - x0 / 50 - 0.9); return { p: [x0 + 26 * a * h(2), 1 + (13 + 9 * h(3)) * a - 8 * a * a + 1, (i % 3 ? -16 + (h(4) - 0.5) * 8 : 3 + 9 * h(4)) + 5 * a], s: [0.9, 0.04, 1.2], r: [a * 7 * h(5), i, a * 5], c: i % 4 ? "#ffffff" : "#ffe27a" } as Bit; }).filter((b) => b.p[1] > 0.5)} />
</SchoolStreet>; };
const s1: Shot = { camera: ({ time }) => { const c = loopCam(time); return shotCam(c.p, c.l, c.fov, rumble(time, 0.14)); }, world: ({ time }) => <Loop T={time} /> };

/* ================= Home: the driveway (car faces +z) ================= */
const Home: React.FC<{ children: React.ReactNode }> = ({ children }) => <><Sun dir={[30, 44, 34]} /><Sky /><Grass /><Road from={-270} to={270} z={46} /><House2 position={[-9, 0, -27]} s={{ wall: "#a9cbe4", roof: "#4b5a72", door: "#b23a2e", shutters: "#2f4d78", garage: false, number: "12" }} /><Slab size={[15, 0.12, 52]} position={[0, 0.02, 0]} color="#cfccc4" tex="concrete" rep={6} />{[[-44, -30], [22, -34], [40, -26], [-34, -44], [54, -46]].map(([x, z], i) => <Tree2 key={i} position={[x, 0, z]} s={1.5} turn={i} color={i % 2 ? "#4a9340" : "#58a34a"} />)}<Picket from={[14, -22]} to={[60, -22]} /><Picket from={[-60, -22]} to={[-24, -22]} />{children}</>;

/* ================= 2: we were late ================= */
const s2: Shot = {
  camera: ({ time }) => shotCam([1.6 - time * 0.6, 5, 24.6 - time * 1.4], [0.1, 3.95, 13], 57, sway(time, 0.05)),
  world: ({ time }) => <Home>
    <group position={[0, 0, -3]}><FamilyCar time={time} rockets={0} on={0} mom={null} dad={null} durt={null} lights={0} /></group>
    <Avatar {...DURT2} position={[0, 0.35 * Math.abs(Math.sin(time * 14)), 14]} rotationY={0.06} time={time} face="shock" rightArmUp={0.95} leftArmUp={0.95} armInR={0.1} armInL={0.1} talk={talkOf(time)} />
    <Alarm position={[0, 7.1 + 0.35 * Math.abs(Math.sin(time * 14)), 14.3]} time={time} s={0.7} />
    <Avatar {...MOM2} position={[-7.5 + 9 * time, 0, 6]} rotationY={1.5} run walk={time * 15} walkAmount={1} time={time} face="shock" />
    <Avatar {...DAD2} position={[9 - 8.5 * time, 0, 3]} rotationY={-1.5} run walk={time * 15 + 2} walkAmount={1} time={time} face="worried" />
    <Rooster position={[4.6, 0, 9]} rotationY={-0.6} peck={0.3 * Math.sin(time * 12)} />
  </Home>,
};

/* ================= 3: the rocket ================= */
const slamCar = (hit: number) => (hit > 0 ? Math.exp(-hit * 6) * Math.sin(hit * 22) * 0.12 : 0);
const s3: Shot = {
  camera: ({ time }) => { const k = ease((time - 0.8) / 0.9); return shotCam(mix3([25, 8.6, 13], [22.5, 9, 9.5], k), mix3([2.6, 4.6, -6.6], [2.6, 3.1, -7], k), 55, add3(sway(time, 0.05), jolt(time - 0.86, 0.7))); },
  world: ({ time }) => { const hit = time - 0.86, d = hit < 0 ? lerp(13, 0, ei(S01((time - 0.3) / 0.56))) : 0, on = S01((time - 1.62) / 0.12); return <Home>
    <group position={[0, 0.25 * on * Math.abs(Math.sin(time * 40)), 0]} rotation={[-Math.max(0, slamCar(hit)) - 0.02, 0, 0]}><FamilyCar time={time} rockets={1} on={on} rocketDrop={d} dad={null} rooster={hit > 0} mom={hit > 0 ? hold(time, { face: "shock", headTurn: 0.4 }) : { face: "worried", time, headTurn: 0.6 }} durt={hit > 0 ? scream(time, { face: "happy", headTurn: 0.4 }) : { face: "shock", time, headTilt: -0.3, headTurn: 0.5 }} /></group>
    <group position={[14, 1.05, 1.5]} rotation={[0, -0.74, 0]}><Rocket time={time} label="SMALL" s={0.46} />{[-1, 1].map((k) => <Part key={k} size={[1.7, 0.7, 0.3]} position={[0, -0.72, k * 0.9]} color="#a9794a" />)}</group>
    <Avatar {...DAD2} position={[8.6, 0, -9.6]} rotationY={lerp(-1.35, 0.75, ease((hit - 0.18) / 0.2))} time={time} face={hit > 0.1 ? "grin" : "happy"} rightArmUp={hit < 0 ? 0.92 : lerp(0.4, 0.93, ease((hit - 0.25) / 0.2))} leftArmUp={hit < 0 ? 0.92 : 0.05} lift={hit < 0 ? 0 : Math.max(0, Math.sin(Math.min(1, hit / 0.3) * PI)) * 0.8} holdR={hit > 0.2 ? <group rotation={[0, 0, 0]}><Part size={[0.22, 1.5, 0.22]} position={[0, -0.6, 0]} color="#c9ced6" metalness={0.4} /><Part size={[0.8, 0.4, 0.3]} position={[0, -1.4, 0]} color="#c9ced6" metalness={0.4} /></group> : null} />
    <Bits max={60} items={burst(hit, { n: 34, at: [0, 3, -11], speed: 15, up: 9, size: 1.5, g: 22, life: 0.8, box: [8, 1, 6], colors: DUST }).map((b) => ({ ...b, s: (b.s as number) * Math.max(0, 1 - hit * 1.4) }))} />
    <Bits max={24} shape="star" color="#ffe14d" glow items={hit > 0 && hit < 0.35 ? Array.from({ length: 12 }, (_, i) => ({ p: [2 + Math.cos(i * 0.6) * hit * 24, 5 + Math.sin(i * 0.6) * hit * 24, -9] as V3, s: 2.6 * (1 - hit / 0.35), r: [0, 0.8, i] as V3 })) : []} />
    <Bits max={50} shape="ball" items={on > 0 ? trail(time, { rate: 90, life: 0.5, since: 1.62, at: (b) => [(hash(b * 9) - 0.5) * 3, 3 + hash(b * 5) * 3, -18], vel: [0, 5, -14], spread: 14, size: 3.2, colors: SMOKE }) : []} />
  </Home>; },
};

/* ================= 4: it will not stop ================= */
const X4 = (t: number) => 78 * (t - 0.93) - 9;
const s4: Shot = {
  camera: ({ time }) => { const c: V3 = [X4(time), 10.5, 0], k = ease((time - 0.6) / 0.8); return shotCam(add3(c, mix3([-15, 11.5, 18], [-11, 10, 21], k)), add3(c, mix3([7, 2, -1], [5, 2.2, 0], k)), 58, add3(rumble(time, 0.12), jolt(time - 0.93, 0.8))); },
  world: ({ time }) => { const X = X4(time), hit = time - 0.93; return <><Sun dir={[-34, 44, 36]} /><ChaseStreet x={-10} back={130} ahead={190} lamps={false} />
    <Ride at={[X, 10.5 + 0.5 * Math.sin(time * 6), 0]} roll={0.05 * Math.sin(time * 7)} pitch={0.03}><FamilyCar time={time} on={1} spin={X / 3} mom={scream(time)} dad={{ ...drive(time), face: "worried", lean: -0.12, armsForward: 0.7 }} durt={scream(time + 1)} /></Ride>
    <StopWall x={0} y={15} hit={hit} />
    {[[-58, 13.4, "SLOW"], [-34, 13.4, "DOWN"]].map(([x, z, w]) => <group key={w} position={[x as number, 0, -(z as number)]}><Cyl r={0.3} h={9} position={[0.3, 4.5, 0]} color="#c9ced6" /><Board rows={[w as string]} size={[9, 4]} position={[0, 11, 0]} rotation={[0, -PI / 2, 0]} bg="#ffcf2e" fg="#17181c" edge="#17181c" font="FUN" /></group>)}
    <Bits max={50} items={burst(hit, { n: 50, at: [0, 14, 0], speed: 18, up: 10, push: [62, 0, 0], size: 0.9, flat: true, g: 26, life: 2, box: [2, 16, 16], colors: ["#d9231c", "#ffffff", "#f06a5c"] })} />
    <Bits max={16} shape="star" color="#ffffff" glow items={hit > 0 && hit < 0.28 ? Array.from({ length: 12 }, (_, i) => ({ p: [4, 14 + Math.sin(i * 0.52) * hit * 50, Math.cos(i * 0.52) * hit * 50] as V3, s: 5 * (1 - hit / 0.28), r: [0, -1, i] as V3 })) : []} />
    <Bits max={60} shape="ball" items={smokeTrail(time, (b) => [X4(b), 10.5, 0], { size: 2.2 })} /><Bits max={30} items={wind(time, [X + 10, 14, 0], { n: 30, box: [100, 26, 44] })} />
  </>; },
};

/* ================= Close-ups in the car ================= */
const X5 = (t: number) => 46 * t;
const CarFront = (o: { c: V3; time: number; car: Partial<CarProps>; bump?: number }) => <Ride at={add3(o.c, [0, (o.bump ?? 0.16) * Math.sin(o.time * 15), 0])} roll={0.02 * Math.sin(o.time * 8)} pitch={0.02 * Math.sin(o.time * 6)}><FamilyCar time={o.time} glass={false} spin={o.c[0] / 3} {...o.car} /></Ride>;
const s5: Shot = {
  camera: ({ time }) => { const c: V3 = [X5(time), 6, 0], k = ease((time - 0.3) / 0.8); return shotCam(oc(c, mix3([-0.5, 9.2, 10.6], [-0.1, 8.7, 9], k)), oc(c, mix3([-0.1, 4.5, 1], [-0.1, 4.15, 1.2], k)), 52, sway(time, 0.06)); },
  world: ({ time }) => { const c: V3 = [X5(time), 6, 0], look = ease((time - 0.12) / 0.2); return <><Sun /><ChaseStreet x={20} back={130} ahead={110} lamps={false} />
    <CarFront c={c} time={time} car={{ on: 1, box: true, mom: { face: "worried", time, headTurn: 0.55 * look, headTilt: 0.16 * look, rightArmUp: 0.1 }, dad: { face: "smile", time, headTurn: -0.5 * look, headTilt: 0.12 * look, armsForward: 0.6, rightArmUp: 0.08 * Math.sin(time * 5), armInR: 0.5 }, durt: { face: "shock", time, headTilt: 0.2 * look, armsForward: 0.5 }, children: <group position={[-0.1, 5.75 - 0.3 * Math.abs(Math.sin(time * 9)), 4.1]}><Part size={[0.24, 0.8, 0.12]} position={[0, 0.5, 0]} color="#ffffff" /><group rotation={[0, 0, PI / 4]}><Part size={[0.46, 0.46, 0.12]} color="#ffffff" /></group></group> }} />
    <Bits max={24} items={wind(time, [c[0] - 40, 14, 0], { n: 24, box: [60, 20, 40] })} /></>; },
};
/** Driver's view over the dashboard: the button low in the frame, the way ahead above it. */
const povCam = (c: V3, time: number, k = 0) => shotCam(oc(c, mix3([-0.1, 7.15, -1.3], [-0.1, 6.85, -0.4], k)), oc(c, mix3([-0.1, 5.35, 4], [-0.1, 5.05, 4], k)), 52, sway(time, 0.05));
const s6: Shot = {
  camera: ({ time }) => povCam([X5(time) + 60, 6, 0], time, ease(time / 1.3)),
  world: ({ time }) => { const X = X5(time) + 60, slap = time - 1.05, reach = ease((time - 0.62) / 0.38) * (1 - ease(slap / 0.14)); return <><Sun dir={[-30, 46, 30]} /><ChaseStreet x={90} back={60} ahead={200} lamps={false} />
    <CarFront c={[X, 6, 0]} time={time} car={{ on: 1, mom: null, dad: null, durt: null, rockets: 0, steer: 0.1 * Math.sin(time * 5), children: <>
      <Fist position={[lerp(2.4, 0.15, reach), lerp(8, 5.35, reach), 3.5]} rotation={[0.2, 0, -0.5]} />
      <Fist position={[lerp(-3, -0.1, ease((time - 0.85) / 0.2) * (1 - ease((slap - 0.35) / 0.25))), 5.5 + 0.2 * Math.sin(time * 20), 3.4]} rotation={[0.2, 0, 1.0]} sleeve="#7d4fc0" skin="#eab88a" />
    </> }} />
    <Bits max={8} glow shape="star" color="#ffe14d" items={slap > -0.02 && slap < 0.25 ? Array.from({ length: 6 }, (_, i) => ({ p: add3(oc([X, 6, 0], [0.4, 5.6, 3.3]), [0, Math.sin(i) * slap * 5, Math.cos(i) * slap * 5]) as V3, s: 0.9 * (1 - slap / 0.25), r: [0, -PI / 2, i] as V3 })) : []} />
    <Bits max={30} items={wind(time, [X + 40, 13, 0], { n: 30, box: [90, 20, 44] })} />
    <group position={[252, 0, 0]}>{[-1, 1].map((k) => <Cyl key={k} r={0.6} h={23} position={[0.5, 11.5, k * 18]} color="#c9ced6" />)}<Slab size={[1, 1, 37]} position={[0.6, 23, 0]} color="#c9ced6" /><Board rows={["OCEAN"]} size={[27, 8]} position={[0, 19.5, 0]} rotation={[0, -PI / 2, 0]} bg="#1f8a4c" fg="#ffffff" edge="#ffffff" font="FUN" /></group>
    {[0, 1, 2].map((i) => <group key={i} position={[X + 40 - i * 7 - 10 * time, 15 + i * 1.6 + Math.sin(time * 9 + i), (i - 1) * 6 - 2]} rotation={[0, -PI / 2, 0]}><Part size={[0.9, 0.7, 1.6]} color="#ffffff" />{[-1, 1].map((k) => <Part key={k} size={[2, 0.12, 0.9]} position={[k * 1.2, 0.2, 0]} rotation={[0, 0, k * 0.8 * Math.sin(time * 22 + i)]} color="#dfe6ee" />)}<Part size={[0.3, 0.2, 0.5]} position={[0, 0, 1]} color="#ffa01f" /></group>)}</>; },
};

/* ================= 7: the ocean ================= */
const X7 = (t: number) => -62 + 88 * t; const SK = 0.72, HOP = 0.52;
const Y7 = (t: number) => (t < SK ? lerp(15, 0.4, ei(S01((t + 0.1) / (SK + 0.1)))) : 0.4 + 7.5 * Math.abs(Math.sin((PI * (t - SK)) / HOP)));
const s7: Shot = {
  camera: ({ time }) => { const k = ease((time - 0.1) / 1.1), x = X7(time); return shotCam(add3([x, 0, 0], mix3([46, 30, 52], [27, 9.5, 30], k)), add3([x, 0, 0], mix3([-6, 0, -4], [-5, 5, 0], k)), 55, add3(rumble(time, 0.1), jolt(time - SK, 0.6))); },
  world: ({ time }) => { const x = X7(time), w = (time - 0.85) / 1.3; return <><Sun dir={[36, 46, 30]} /><Sky /><Sea x={x} time={time} />
    <Slab size={[260, 1.6, 500]} position={[-160, -0.5, 0]} color="#f2dca0" tex="concrete" rep={8} /><Slab size={[190, 1.7, 500]} position={[-165, -0.4, 0]} color="#6fae4a" />{[[-42, -14], [-38, 14], [-48, -36], [-46, 34], [-40, -62]].map(([a, b], i) => <Palm key={i} position={[a, 0.3, b]} s={0.95} turn={i * 1.3} />)}{[-62, -24, 28, 66].map((z, i) => <House2 key={z} position={[-86, 0.4, z]} rotationY={PI / 2} plain s={{ wall: ["#f2c1c8", "#bfe3c8", "#f4f4f1", "#a9cbe4"][i], roof: ["#6b4a5e", "#56616b", "#d8453a", "#4b5a72"][i], door: "#b23a2e" }} />)}
    <Ride at={[x, Y7(time), 0]} pitch={time < SK ? -0.16 : 0.2 * Math.cos((PI * (time - SK)) / HOP) * Math.sign(Math.sin((2 * PI * (time - SK)) / (2 * HOP)) || 1)} roll={0.06 * Math.sin(time * 6)}><FamilyCar time={time} on={1} spin={x / 3} mom={scream(time)} dad={drive(time)} durt={scream(time + 1)} /></Ride>
    {[0, 1, 2, 3].map((i) => <Splash key={i} age={time - SK - i * HOP} at={[X7(SK + i * HOP), 0, 0]} push={34} seed={i + 3} k={1.05} />)}
    <Whale position={[x - 40 + 14 * w, -17 + 37 * Math.sin(PI * S01(w)), -31]} rotation={[0, PI / 2, 0.75 * Math.cos(PI * S01(w))]} time={time} s={1} />
    <Splash age={time - 1.0} at={[-8, 0, -31]} seed={21} k={1.5} />
    <Boat position={[28, 0, -13]} time={time} rider={<Avatar {...NEIGHBOR} sit={1} position={[0, 0, 0]} rotationY={0.5} time={time} face={time > 0.95 ? "shock" : "tired"} rightArmUp={0.45} holdR={<Cyl r={0.09} h={9} position={[0, -3.5, 1]} rotation={[0.5, 0, 0]} color="#8a5a35" />} />} />
    <Bits max={60} shape="ball" items={smokeTrail(time, (b) => [X7(b), Y7(b), 0], { size: 2.4 })} /><Bits max={36} items={wind(time, [x, 12, 0], { n: 36, v: 120, box: [120, 30, 50] })} /></>; },
};

/* ================= 8 + 12: "make it stop!" ================= */
const stopCam = (c: V3, time: number, side = 1) => { const k = ease((time - 0.5) / 0.6); return shotCam(oc(c, mix3([-1.2 * side, 7.7, 13], [-0.6 * side, 7.4, 11.2], k)), oc(c, mix3([0, 4.6, 0.2], [0.05, 4.25, 0.4], k)), 54, sway(time, 0.06)); };
const beg = (time: number, say: number): AvatarPose => (time < say ? { face: "angry", time, headTurn: 0.5, armsForward: 0.3 } : { face: "angry", time, talk: talkOf(time), headTurn: 0.62 + 0.1 * Math.sin(time * 22), headTilt: 0.06 * Math.sin(time * 26), rightArmUp: 0.5 + 0.12 * Math.sin(time * 24), leftArmUp: 0.5 + 0.12 * Math.sin(time * 24 + 1), elbowR: 1.2, elbowL: 1.2 });
const s8: Shot = {
  camera: ({ time }) => stopCam([54 * time, 1.6, 0], time),
  world: ({ time }) => { const x = 54 * time; return <><Sun /><Sky /><Sea x={x} time={time} />
    <CarFront c={[x, 1.6, 0]} time={time} bump={0.22} car={{ on: 1, star: true, mom: beg(time, 0.84), dad: { ...drive(time), face: "smile", headTurn: time > 1.0 ? -0.35 : 0 }, durt: scream(time, { face: "happy", holdR: <Fish position={[0, -0.9, 0]} rotation={[PI / 2, 0, 0]} time={time} s={0.8} color="#5fb8f0" /> }), fish: <Fish position={[0, 1.12, 0]} rotation={[0, PI / 2 + 0.3 * Math.sin(time * 17), 0.25 * Math.sin(time * 21)]} time={time} s={0.78} /> }} />
    <Bits max={90} shape="ball" items={spray(time, (b) => [54 * b + 4, 0, 0])} />
    <Whale position={[x - 42, 2 + 5 * Math.sin(time * 3), -17]} rotation={[-0.12 * Math.cos(time * 3), PI / 2, 0]} time={time} s={0.8} /></>; },
};

/* ================= 9 + 13: Dad pushes the button ================= */
const punch = (time: number, hits: number[]) => { let y = 9.6, press = 0; for (const h of hits) { const a = time - h; if (a > -0.16 && a < 0.2) { const d = a < 0 ? lerp(6.5, 5.02, ei((a + 0.16) / 0.16)) : lerp(5.02, 6.5, ease((a - 0.05) / 0.15)); y = Math.min(y, d); } else if (a <= -0.16) y = Math.min(y, lerp(9.6, 6.5, ease((time - 0.1) / 0.3))); if (a >= -0.01 && a < 0.12) press = 1; } return { y, press }; };
const s9: Shot = {
  camera: ({ time }) => { if (time < 1.17) return povCam([54 * time, 1.6, 0], time, ease((time - 0.55) / 0.45)); const a = time - 1.17; return shotCam([90, 8.5, 38], mix3([66, 3.4, 0], [150, 14, -4], ease((a - 0.2) / 0.62)), lerp(52, 48, ease(a / 0.9)), jolt(a, 0.5)); },
  world: ({ time }) => { if (time < 1.17) { const { y, press } = punch(time, [0.965]), x = 54 * time; return <><Sun dir={[-30, 46, 30]} /><Sky /><Sea x={x} time={time} />
      <CarFront c={[x, 1.6, 0]} time={time} bump={0.2} car={{ on: 1, star: true, rockets: 0, mom: null, dad: null, durt: null, press, children: <Fist position={[0.05, y, 3.7]} rotation={[0.1, 0, -0.25]} /> }} />
      <Bits max={90} shape="ball" items={spray(time, (b) => [54 * b + 10, 0, 0])} />
      <Bits max={12} glow shape="star" color="#ffe14d" items={time > 0.965 ? Array.from({ length: 10 }, (_, i) => { const a = time - 0.965; return { p: add3(oc([x, 1.6, 0], [-0.1, 5, 3.4]), [0, Math.sin(i * 0.63) * a * 9, Math.cos(i * 0.63) * a * 9]) as V3, s: 1.1 * (1 - a / 0.22), r: [0, -PI / 2, i] as V3 }; }) : []} />
      {[0, 1, 2].map((i) => <group key={i} position={[x + 44 + i * 9, 13 + i * 2 + Math.sin(time * 7 + i), (i - 1) * 8]} rotation={[0, -PI / 2, 0]}><Part size={[0.9, 0.7, 1.6]} color="#ffffff" />{[-1, 1].map((k) => <Part key={k} size={[2.2, 0.12, 0.9]} position={[k * 1.2, 0.2, 0]} rotation={[0, 0, k * 0.8 * Math.sin(time * 18 + i)]} color="#dfe6ee" />)}</group>)}</>; }
    const a = time - 1.17, X = (q: number) => 64 + 16 * q + 215 * Math.max(0, q - 0.14) ** 2, x = X(a), Y = 1.6 + 60 * Math.max(0, a - 0.3) ** 2; return <><Sun dir={[36, 46, 30]} /><Sky /><Sea x={80} time={time} />
      <Ride at={[x, Y, 0]} pitch={0.05 + 0.3 * S01((a - 0.1) * 3)} roll={0.05 * Math.sin(time * 9)}><FamilyCar time={time} star on={a < 0.12 ? 0.8 : 1.7} blue={a > 0.1} mom={scream(time)} dad={{ ...drive(time), face: "happy", lean: -0.3 }} durt={scream(time + 1)} fish={<Fish position={[0, 1.12, 0]} rotation={[0, PI / 2, 0]} time={time} s={0.95} />} /></Ride>
      <Bits max={260} shape="ball" items={spray(a, (b) => [X(b) - 12, 0, 0], { since: 0.1, k: 1.9, rate: 330, life: 0.78 })} />
      <Splash age={a - 0.12} at={[53, 0, 0]} push={-26} k={1.7} seed={5} />
      <Boat position={[104, 0, -20]} time={time} rider={<Avatar {...NEIGHBOR} sit={1} rotationY={0.4} time={time} face="shock" rightArmUp={0.8} leftArmUp={0.8} />} /></>; },
};

/* ================= 10: the desert ================= */
const PZ = -78, PH = STEP.h * 14;
const Desert: React.FC<{ x?: number; children?: React.ReactNode; far?: boolean }> = ({ x = 0, children, far = true }) => <><Sun dir={[40, 44, 40]} /><Sky top="#3f97d6" mid="#8fcdec" horizon="#f6e6c0" /><Sand x={x} />{far ? <>{[[-120, -190, 60], [150, -210, 80], [30, -230, 90], [-210, -150, 60]].map(([a, b, r], i) => <Dune key={i} position={[x + a, -1, b]} s={[r, 12 + i * 2, 30]} />)}</> : null}{children}</>;
const s10: Shot = {
  camera: ({ time }) => shotCam([lerp(5, 2, time / 1.4), 11, 76], [lerp(1, 0, time / 1.4), 19, PZ], 55, add3(sway(time, 0.05), jolt(time - 1.02, 0.7))),
  world: ({ time }) => { const u = S01((time - 0.05) / 0.97), hit = time - 1.02, at = (b: number): V3 => { const q = S01((b - 0.05) / 0.97); return [lerp(-74, 0, q), lerp(62, PH - 0.6, q) + 34 * Math.sin(PI * q) * (1 - q * 0.4), lerp(-20, PZ, q)]; }; const p = at(time); return <Desert>
    <Pyramid position={[0, 0, PZ]} /><Pyramid position={[-92, 0, -170]} s={1.15} n={13} /><Pyramid position={[86, 0, -150]} s={0.9} n={12} />
    {[[15, 16], [21, -2], [-20, -4], [-27, 6]].map(([a, b], i) => <Palm key={i} position={[a, 0, b]} s={1.15} turn={i * 2} />)}
    <group position={p} scale={1.45}><Ride at={[0, hit > 0 ? 1.2 * Math.abs(Math.sin(hit * 11)) * Math.exp(-hit * 4) : 0, 0]} pitch={hit > 0 ? 0 : lerp(0.35, -0.55, u)} yaw={hit > 0 ? -1.57 * ease(hit / 0.3) : 0.1}><FamilyCar time={time} on={hit > 0 ? 0.6 : 1.6} blue={hit < 0} rooster={false} mom={scream(time)} dad={drive(time)} durt={scream(time + 1)} /></Ride></group>
    <Bits max={90} shape="ball" items={trail(time, { rate: 90, life: 1, at: (b) => add3(at(b), [-16, 6, 0]), vel: [-6, 0, 0], spread: 3, size: 5, colors: SMOKE })} />
    <Bits max={50} items={burst(hit, { n: 50, at: [0, PH, PZ], speed: 24, up: 18, size: 4, g: 34, floor: 0, life: 2, box: [8, 2, 8], colors: SAND })} />
    <Camel position={[-3.9, 0, 48]} rotationY={0.85 - 0.4 * u} time={time} s={0.95} look={lerp(-1.1, 0.5, u) + 1.1} nod={-0.25} talk={hit > 0 ? 1.6 : undefined} /><Tumble position={[12 - 11 * time, 1.4 + Math.abs(Math.sin(time * 6)), 38]} roll={-time * 6} /></Desert>; },
};

/* ================= 11: down the pyramid ================= */
const U11 = (t: number) => 0.7 + 12.6 * Math.pow(S01(t / 1.86), 1.2);
const P11 = (t: number): V3 => { const u = U11(t); return [0, PH - u * STEP.h + 0.6 + 0.9 * Math.pow(Math.sin(PI * u * 0.4), 2), PZ + u * STEP.d + 1.4]; };
const s11: Shot = {
  camera: ({ time }) => { const u = U11(time), y = PH - u * STEP.h, z = PZ + u * STEP.d, k = ease(time / 1.4); return shotCam([lerp(10, 7, k), Math.max(6, y + 3.5), z + lerp(33, 30, k)], [0, y + 3.1, z + 1], 55, add3(rumble(time, 0.05), [0, 0.5 * Math.pow(Math.sin(PI * u * 0.4), 2), 0])); },
  world: ({ time }) => { const u = U11(time), p = P11(time); return <Desert><Pyramid position={[0, 0, PZ]} /><Pyramid position={[-92, 0, -170]} s={1.15} n={13} /><Pyramid position={[86, 0, -150]} s={0.9} n={12} />
    <group position={p} rotation={[0.72 + 0.05 * Math.sin(0.8 * PI * u), 0.05 * Math.sin(u * 3), 0.05 * Math.sin(PI * u)]}><FamilyCar time={time} glass={false} on={0.5} spin={u * 3} mom={scream(time)} dad={{ ...drive(time), face: "happy" }} durt={scream(time + 1, { face: "happy" })} /></group>
    {([["10", -7.4, 10], ["10", 7.6, 7.6], ["3", -7.4, 5]] as [string, number, number][]).map(([t, x, i]) => { const s = Math.floor(i); return <Mummy key={t + x + i} position={[x, STEP.h * (s + 1), PZ + STEP.d * (14 - s) - 1]} time={time + i} score={t} s={1.25} />; })}
    {Array.from({ length: 12 }, (_, i) => { const cu = i + 1.2; let lo = 0, hi = 2.4; for (let q = 0; q < 18; q++) { const m = (lo + hi) / 2; if (U11(m) < cu) lo = m; else hi = m; } return time > lo && time < lo + 0.9 ? <Bits key={i} max={10} items={burst(time - lo, { n: 10, seed: i, at: [0, PH - cu * STEP.h + 1, PZ + cu * STEP.d - 3], speed: 19, up: 9, push: [0, 0, 6], size: 1.35, g: 40, floor: Math.max(0, PH - (cu + 5) * STEP.h), life: 0.9, box: [9, 1, 2], colors: SAND })} /> : null; })}
    <Bits max={70} shape="ball" items={trail(time, { rate: 80, life: 0.8, at: (b) => { const q = P11(b); return [(hash(b * 71) - 0.5) * 8, q[1], q[2] - 9]; }, vel: [0, 5, -3], spread: 5, size: 3, colors: SAND })} /></Desert>; },
};

/* ================= 12 ================= */
const s12: Shot = {
  camera: ({ time }) => stopCam([54 * time, 2, 0], time, 1),
  world: ({ time }) => { const x = 54 * time; return <Desert x={x}><Pyramid position={[-150, 0, -40]} /><Pyramid position={[-190, 0, 70]} s={1.1} n={13} />{[[-20, -22], [10, 24], [-52, 20], [40, -26]].map(([a, b], i) => <Palm key={i} position={[a, 0, b]} s={1.1} turn={i} />)}
    <CarFront c={[x, 2, 0]} time={time} bump={0.24} car={{ on: 1, star: true, nemes: true, bandage: true, camel: { look: 0.2 * Math.sin(time * 3) }, mom: beg(time, 0.85), dad: { ...drive(time), face: "grin", headTurn: time > 1.0 ? -0.35 : 0 }, durt: scream(time, { face: "happy", position: [-1.7, 1.95, -3.4] }) }} />
    <Bits max={80} shape="ball" items={trail(time, { rate: 100, life: 0.65, at: (b) => [54 * b + 2, 0.8, (hash(b * 71) > 0.5 ? 1 : -1) * 5], vel: [-14, 8, 0], spread: 5, size: 1.7, colors: SAND })} /></Desert>; },
};

/* ================= 13: again -> up into space ================= */
const CUT13 = 0.8;
const s13: Shot = {
  camera: ({ time }) => { if (time < CUT13) return povCam([54 * time, 2, 0], time, ease((time - 0.05) / 0.25)); const a = time - CUT13, Y = 8 + 20 * a + 345 * a * a; return shotCam([20, Y * 0.95 + 8, 44], [0, Y - 3 + 4 * a, 0], 55, rumble(time, 0.18)); },
  world: ({ time }) => { if (time < CUT13) { const H = [0.26, 0.45, 0.64], { y, press } = punch(time, H), x = 54 * time; return <Desert x={x}><Pyramid position={[190, 0, -46]} /><Pyramid position={[230, 0, 50]} s={1.1} n={13} />
      <CarFront c={[x, 2, 0]} time={time} bump={0.2} car={{ on: 1, star: true, rockets: 0, mom: null, dad: null, durt: null, press, children: <Fist position={[0.05, y, 3.7]} rotation={[0.1, 0, -0.25]} /> }} />
      {H.map((h) => { const a = time - h; return <Bits key={h} max={12} glow shape="star" color="#ffe14d" items={a > 0 && a < 0.2 ? Array.from({ length: 10 }, (_, i) => ({ p: add3(oc([x, 2, 0], [-0.1, 5, 3.4]), [0, Math.sin(i * 0.63) * a * 9, Math.cos(i * 0.63) * a * 9]) as V3, s: 1.1 * (1 - a / 0.2), r: [0, -PI / 2, i] as V3 })) : []} />; })}
      <Bits max={50} shape="ball" items={trail(time, { rate: 80, life: 0.5, at: (b) => [54 * b + 14, 0.8, (hash(b * 71) > 0.5 ? 1 : -1) * 6], vel: [-10, 7, 0], spread: 5, size: 1.5, colors: SAND })} /></Desert>; }
    const a = time - CUT13, YY = (q: number) => 8 + 20 * q + 345 * q * q, Y = YY(a), sp = ease((Y - 95) / 170); return <><Desert><Pyramid position={[-40, 0, -70]} /><Pyramid position={[50, 0, -110]} s={1.1} n={13} />{[[-18, -14], [22, -20]].map(([x, z], i) => <Palm key={i} position={[x, 0, z]} s={1.2} turn={i} />)}</Desert>
      <SpaceSky k={sp} at={[20, Y, 44]} /><Puffs at={[[-26, 62, -26], [20, 88, -30], [-14, 122, -34], [26, 150, -26]]} s={0.9} />
      <group position={[0, Y, 0]} rotation={[0, PI + 0.75 - a * 0.7, 0]}><group rotation={[-1.42, 0, 0]}><group position={[0, -4, 3]}><FamilyCar time={time} on={1.9} blue star nemes camel={{ nod: -0.3 }} mom={scream(time)} dad={{ ...drive(time), face: "happy" }} durt={scream(time + 1, { position: [-1.7, 1.95, -3.4] })} /></group></group></group>
      <Bits max={110} shape="ball" items={trail(a, { rate: 170, life: 0.7, since: -0.2, at: (b) => [(hash(b * 311) - 0.5) * 2, YY(Math.max(0, b)) - 24, (hash(b * 97) - 0.5) * 2], vel: [0, -6, 0], spread: 5, size: 4, colors: SMOKE }).filter((b) => b.p[1] > 0.4).slice(-110)} />
      <Bits max={60} shape="ball" items={burst(a, { n: 60, at: [0, 1, 0], speed: 30, up: 10, size: 5, g: 14, life: 1.2, box: [8, 1, 8], colors: SAND })} />
      <Bits max={36} items={wind(a, [0, Y, 0], { n: 36, dir: "y", v: 240, len: 14, box: [60, 80, 50], w: 0.16 })} /></>; },
};

/* ================= 14: the moon ================= */
const Space: React.FC<{ at: V3; children: React.ReactNode; sun?: V3; earth?: V3; er?: number; time: number }> = ({ at, children, sun = [40, 40, 44], earth, er = 34, time }) => <><directionalLight position={add3(at, sun)} intensity={3} color="#ffffff" userData={{}} /><hemisphereLight args={["#aebbe8", "#8d92a8", 0.9]} /><ambientLight intensity={0.42} /><SpaceSky at={at} />{earth ? <Earth position={earth} r={er} spin={0.6 + time * 0.05} /> : null}{children}</>;
const s14: Shot = {
  camera: ({ time }) => { const k = ease((time - 0.5) / 1.1); return shotCam(mix3([12, 13, 58], [8, 9.5, 37], k), mix3([1, 12.5, 0], [3, 3.6, 0], k), 55, jolt(time - 0.82, 0.35)); },
  world: ({ time }) => { const hit = time - 0.82, y = hit < 0 ? lerp(34, 0, Math.pow(S01(time / 0.82), 1.25)) : 3.6 * Math.max(0, Math.sin((PI * hit) / 1.0)); return <Space at={[0, 0, 0]} earth={[-22, 58, -215]} er={33} time={time}><MoonGround />
    <Ride at={[hit < 0 ? lerp(-18, 0, S01(time / 0.82)) : 1.5 * hit, y, 0]} yaw={-0.95} pitch={hit < 0 ? -0.12 : 0.16 * Math.cos(PI * hit)} roll={0.05 * Math.sin(time * 4)}><FamilyCar time={time * 0.6} on={hit < 0 ? 0.7 : 0.15} bowls nemes star camel={{ bowl: true, look: 0.4 }} mom={{ face: "shock", time, rightArmUp: 0.5, leftArmUp: 0.5, armsOut: 0.3 }} dad={{ ...drive(time * 0.6), face: "grin" }} durt={{ face: "happy", time, position: [-1.7, 1.95, -3.4], rightArmUp: 0.85 + 0.1 * Math.sin(time * 10), leftArmUp: 0.7 }} /></Ride>
    <Bits max={60} shape="ball" items={burst(hit, { n: 60, at: [0, 0.6, 0], speed: 15, up: 9, size: 2, g: 9, life: 3, box: [12, 1, 16], colors: MOONC }).map((b) => ({ ...b, s: (b.s as number) * Math.max(0.1, 1 - hit * 0.6) }))} />
    <Alien position={[11.6, 0, 7.4]} rotationY={-0.2} time={time} s={1.15} /><group position={[9.2, 0, 3.4]} rotation={[0, 0.1, 0]}><Cyl r={0.16} h={7} position={[0, 3.5, 0]} color="#c9ced6" /><Board rows={["NO", "PARKING"]} size={[4.6, 3.2]} position={[0, 8, 0.2]} bg="#ffffff" fg="#e01f1f" edge="#e01f1f" font="FUN" /></group></Space>; },
};

/* ================= 15: no gas ================= */
const s15: Shot = {
  camera: ({ time }) => { const k = ease((time - 1.15) / 0.6); return shotCam(mix3([-4, 7, 25], [7, 8.6, 25], k), mix3([-8.4, 3.4, -4], [-0.6, 3.6, 0], k), 54, sway(time, 0.05)); },
  world: ({ time }) => { const dead = 1.12, on = time < 0.35 ? 1 : time < dead ? (Math.sin(time * 46) > -0.1 ? 0.75 : 0.08) * lerp(1, 0.45, (time - 0.35) / (dead - 0.35)) : 0, a = time - dead, fall = Math.max(0, time - 2.02), y = 0.5 * Math.sin(time * 3) - 70 * fall * fall; const look = ease((a - 0.25) / 0.3); return <Space at={[0, 0, 20]} earth={[34, -128, -120]} er={92} time={time}>
    <mesh position={[-120, 110, -260]}><icosahedronGeometry args={[46, 3]} /><meshStandardMaterial color="#c2c6d0" flatShading roughness={1} /></mesh>
    <Ride at={[0, y, 0]} yaw={-0.5} pitch={a > 0 ? -0.1 * ease(a / 0.8) : 0.06 + 0.04 * Math.sin(time * 30)} roll={0.05 * Math.sin(time * 2)}><FamilyCar time={time * 0.7} on={on} gauge={a > 0 ? 0 : lerp(0.3, 0.02, S01(time / dead)) + 0.02 * Math.sin(time * 40)} bowls nemes star camel={{ bowl: true, look: 0.5 * look }} mom={{ face: a > 0.2 ? "shock" : "worried", time, headTurn: 0.1 * look, armsForward: 0.3 }} dad={{ ...drive(time), face: a > 0.3 ? "worried" : "tired", headTurn: 0.1 * look, armsForward: 0.78 * (1 - look), rightArmUp: 0.1 * look, leftArmUp: 0.1 * look, elbowR: 1.3 * look, elbowL: 1.3 * look, armsOut: 0.35 * look }} durt={{ face: a > 0.2 ? "tired" : "shock", time, position: [-1.7, 1.95, -3.4], headTurn: 0.15 * look }} /></Ride>
    <Bits max={40} shape="ball" items={time > 0.35 ? trail(Math.min(time, 2.2), { rate: 15, life: 0.9, since: 0.35, at: (b) => [-14.5, 5.4 + 0.3 * Math.sin(b * 9), -8 + (hash(b * 5) - 0.5)], vel: [-5, 1.5, 0], spread: 1.2, size: 2.2, colors: ["#8d94a3", "#b9bdc9", "#6f7684"] }).filter((_, i) => i < 40) : []} />
    <Bits max={24} items={a < 0 ? wind(time, [0, 5, -4], { n: 24, v: 60, box: [70, 22, 24], w: 0.1 }) : []} /></Space>; },
};

/* ================= 16: down, down, down ================= */
const Y16 = (t: number) => 236 - 34 * t - 28 * t * t;
const s16: Shot = {
  camera: ({ time }) => { const y = Y16(time), k = ease(time / 1.8); return shotCam([lerp(15, 9, k), y + lerp(19, 23, k), lerp(27, 24, k)], [0, y + 1.5, -1], 56, rumble(time, 0.12)); },
  world: ({ time }) => { const y = Y16(time); const L = (i: number): V3 => [Math.sin(i * 2.3 + time) * (6 + (i % 3) * 2), y + 8 + (i % 4) * 2.2 + Math.sin(time * 3 + i), -5 + Math.cos(i * 1.7) * 5]; return <SkyTown><Sun dir={[30, 60, 34]} />
    <group position={[0, y, 0]} rotation={[0, 0.7 + time * 1.1, 0]}><group rotation={[0.62 + 0.12 * Math.sin(time * 5), 0, 0.2 * Math.sin(time * 4)]}><group position={[0, -4, 2]}><FamilyCar time={time} glass={false} on={0} gauge={0} camel={{ nod: -0.4 }} mom={scream(time)} dad={scream(time + 2)} durt={scream(time + 1, { position: [-1.7, 1.95, -3.4] })} /></group></group></group>
    <Alarm position={L(1)} rotation={[time * 3, time * 2, 1]} time={time} s={0.55} /><Fish position={L(2)} rotation={[time * 3, 1, time * 4]} time={time} s={1.1} /><Star5 position={L(4)} rotation={[0, 0.3, time * 5]} s={0.9} /><group position={L(6)} rotation={[time * 2, 0, time * 3]}><Nemes /></group><group position={L(8)}><Bowl /></group>
    <Puffs at={[[-34, 168, -36], [30, 120, -44], [-38, 86, -26], [36, 196, -30]]} s={1} /><Bits max={44} items={wind(time, [0, y, 0], { n: 44, dir: "y", v: -190, len: 13, box: [56, 80, 50], w: 0.14 })} /></SkyTown>; },
};

/* ================= 17: right at the school ================= */
const s17: Shot = {
  camera: ({ time }) => { const k = ease((time - 0.9) / 1.1); return shotCam(mix3([SX + 10, 13, 44], [SX + 6, 9.5, 31], k), mix3([SX, 15.5, -14], [SX, 13, -14], k), 58, add3(add3(jolt(time - 0.27, 1), jolt(time - 0.82, 0.6)), rumble(time, 0.05 * (1 - k)))); },
  world: ({ time }) => { const A = 0.27, B = 0.82, C = 1.42; const q = S01((time - B) / (C - B)); const x = time < A ? lerp(-17, -8, time / A) : time < B ? lerp(-8, -2.5, (time - A) / (B - A)) : lerp(-2.5, 0, eo(q)); const y = time < A ? lerp(44, 0, time / A) : time < B ? 9 * Math.sin((PI * (time - A)) / (B - A)) : 0; const yaw = time < A ? 0 : time < B ? 0.6 * ((time - A) / (B - A)) : lerp(0.6, 0.6 + PI * 2 - 1.85, eo(q)); const done = time - C; return <SchoolStreet x={SX} closed clear hour={9}>
    <Ride at={[SX + x, y, -3]} yaw={yaw} pitch={time < A ? -0.7 : time < B ? 0.25 * Math.cos((PI * (time - A)) / (B - A)) : 0} roll={time < C ? 0.12 * Math.sin(time * 14) : 0}><FamilyCar time={time} glass={false} on={0} spin={x} gauge={0} camel={{ look: 0.4 }} mom={done > 0 ? hold(time, { face: "tired" }) : scream(time)} dad={done > 0 ? { face: "grin", time, rightArmUp: 0.9 * popIn(done / 0.2), leftArmUp: 0.05 } : scream(time + 2)} durt={done > 0.05 ? { face: "happy", time, position: [-1.7, 1.95 + 0.5 * Math.abs(Math.sin(done * 9)), -3.4], rightArmUp: 0.93, leftArmUp: 0.93 } : scream(time + 1, { position: [-1.7, 1.95, -3.4] })} /></Ride>
    {[[A, -8], [B, -2.5]].map(([h, dx], i) => <Bits key={i} max={60} items={burst(time - h, { n: 60, at: [SX + dx, 0.6, -3], seed: i + 7, speed: 19, up: 14, size: 2, g: 30, life: 1.1, box: [12, 1, 14], colors: DUST }).map((b) => ({ ...b, s: (b.s as number) * Math.max(0, 1 - (time - h)) }))} />)}
    <Bits max={70} shape="ball" items={time > B && time < C + 0.6 ? trail(Math.min(time, C + 0.6), { rate: 110, life: 0.6, since: B, at: (b) => (b > C ? [SX, -40, 0] : [SX + lerp(-5, 0, eo(S01((b - B) / (C - B)))) + (hash(b * 91) - 0.5) * 14, 0.8, -3 + (hash(b * 57) - 0.5) * 12]), vel: [0, 5, 0], spread: 6, size: 2.2, colors: SMOKE }) : []} />
    {[["cone", SX - 13, 5], ["bin", SX - 17, -9], ["post", SX - 2, 9]].map(([k, a, b], i) => <Knock key={i} k={k as KnockKind} at={[a as number, 0, b as number]} age={time - [A, A + 0.05, B + 0.1][i]} push={[(i - 1) * 16 - 12, 22, 10]} seed={i} />)}
    <Rooster position={[SX - 11, 0.4 + 2.2 * Math.max(0, Math.sin(time * 9)), -13]} rotationY={0.5} s={1.2} /></SchoolStreet>; },
};

/* ================= 18: Saturday ================= */
const s18: Shot = {
  camera: ({ time }) => { const k = ease((time - 0.3) / 1.2); return shotCam(mix3([SX + 5.6, 6.2, -9], [SX + 4.2, 6.4, -11.2], k), mix3([SX - 0.7, 6.5, -28], [SX - 0.8, 6.3, -28], k), 54, sway(time, 0.04)); },
  world: ({ time }) => { const turn = ease((time - 1.16) / 0.3); return <SchoolStreet x={SX} closed hour={9}>
    <DaySign day="SATURDAY" position={[SX - 0.3, 11.7, -25.5]} k={S01((time - 0.42) / 0.45)} s={1.12} />
    <Avatar {...DURT2} position={[SX + 1.1, 0.16, -19.8]} rotationY={lerp(PI, 0.42, turn)} time={time} face={time > 1.1 ? "tired" : "shock"} rightArmUp={0.03} leftArmUp={0.03} headTilt={turn < 0.1 ? -0.15 : 0} />
    <Camel position={[SX - 4.7, 0.1, -22]} rotationY={PI - 0.45} time={time} s={0.62} look={-0.9 * ease((time - 1.0) / 0.3)} bag />
    <Rooster position={[SX + 4.7, 0.95, -25]} rotationY={-0.7} s={1.05} peck={0.5 * Math.max(0, Math.sin(time * 9))} />
    <Tumble position={[SX + 9 - 13 * time, 2.1 + 0.8 * Math.abs(Math.sin(time * 6)), -22.8]} roll={-time * 7} r={1.1} /></SchoolStreet>; },
};

/* ================= 19: two rockets ================= */
const CUT19 = 1.47;
const s19: Shot = {
  camera: ({ time, dur }) => { if (time < CUT19) { const k = ease((time - 0.35) / 0.8); return shotCam(mix3([25, 9.4, 14], [22.5, 9.4, 9.8], k), mix3([2.2, 6, -6.6], [2.4, 3.6, -7], k), 56, add3(sway(time, 0.05), jolt(time - 0.86, 0.7))); } const c = loopCam(time - dur); return shotCam(c.p, c.l, c.fov, rumble(time - dur, 0.14)); },
  world: ({ time, dur }) => { if (time >= CUT19) return <Loop T={time - dur} />; const hit = time - 0.86, d = hit < 0 ? lerp(14, 0, ei(S01((time - 0.3) / 0.56))) : 0, on = S01((time - 1.18) / 0.12); return <Home>
    <group rotation={[0, 0.78, 0]} position={[-6, 0, -15]}><DaySign day="MONDAY" position={[0, 17, 0]} k={S01((time - 0.05) / 0.4)} s={1.7} /></group>
    <group position={[0, 0.25 * on * Math.abs(Math.sin(time * 40)), 0]} rotation={[-Math.max(0, slamCar(hit)) - 0.02, 0, 0]}><FamilyCar time={time} rockets={2} second={d} on={on} dad={null} rooster={false} mom={hit > 0 ? hold(time, { face: "shock", headTurn: 0.4 }) : { face: "tired", time, headTurn: 0.6 }} durt={hit > 0 ? scream(time, { headTurn: 0.4 }) : { face: "worried", time, headTilt: -0.3, headTurn: 0.5 }} /></group>
    <group position={[14, 1.05, 1.5]} rotation={[0, -0.74, 0]}><Rocket time={time} label="SMALL" s={0.46} />{[-1, 1].map((k) => <Part key={k} size={[1.7, 0.7, 0.3]} position={[0, -0.72, k * 0.9]} color="#a9794a" />)}</group>
    <Avatar {...DAD2} position={[9, 0, -9.6]} rotationY={lerp(-1.35, 0.75, ease((hit - 0.12) / 0.18))} time={time} face={hit > 0.05 ? "grin" : "happy"} rightArmUp={hit < 0 ? 0.92 : lerp(0.4, 0.93, ease((hit - 0.15) / 0.15))} leftArmUp={hit < 0 ? 0.92 : lerp(0.4, 0.93, ease((hit - 0.15) / 0.15))} lift={hit < 0 ? 0 : Math.max(0, Math.sin(Math.min(1, hit / 0.3) * PI)) * 0.8} />
    <Bits max={60} items={burst(hit, { n: 34, at: [1.7, 3, -11], speed: 15, up: 9, size: 1.5, g: 22, life: 0.8, box: [8, 1, 6], colors: DUST }).map((b) => ({ ...b, s: (b.s as number) * Math.max(0, 1 - hit * 1.4) }))} />
    <Bits max={24} shape="star" color="#ffe14d" glow items={hit > 0 && hit < 0.35 ? Array.from({ length: 12 }, (_, i) => ({ p: [3.5 + Math.cos(i * 0.6) * hit * 24, 5 + Math.sin(i * 0.6) * hit * 24, -9] as V3, s: 2.6 * (1 - hit / 0.35), r: [0, 0.8, i] as V3 })) : []} />
    <Bits max={50} shape="ball" items={on > 0 ? trail(time, { rate: 90, life: 0.5, since: 1.18, at: (b) => [(hash(b * 9) - 0.5) * 5, 3 + hash(b * 5) * 3, -18], vel: [0, 5, -14], spread: 14, size: 3.2, colors: SMOKE }) : []} /></Home>; },
};

export const rocketStory: Story = {
  id: "RocketCar", title: "My Dad Put A ROCKET On Our Car.", loop: true, fps: 30,
  voiceover: "vo/rocket.mp3",
  timings: [{ start: 0, end: 1.579 }, { start: 1.699, end: 2.57 }, { start: 2.69, end: 3.979 }, { start: 4.129, end: 5.371 }, { start: 5.571, end: 7.011 }, { start: 7.131, end: 8.292 }, { start: 8.492, end: 9.989 }, { start: 10.269, end: 11.837 }, { start: 11.953, end: 13.265 }, { start: 13.465, end: 14.591 }, { start: 14.731, end: 15.892 }, { start: 16.172, end: 17.553 }, { start: 17.673, end: 19.205 }, { start: 19.425, end: 20.481 }, { start: 20.721, end: 22.138 }, { start: 22.298, end: 23.726 }, { start: 24.006, end: 25.388 }, { start: 25.628, end: 26.546 }, { start: 26.846, end: 28.994 }],
  wordTimes: [[0, 0.116], [0.151, 0.267], [0.313, 0.615], [0.65, 0.836], [0.871, 1.01], [1.057, 1.149], [1.196, 1.219], [1.277, 1.579], [1.699, 1.78], [1.815, 1.931], [1.955, 2.082], [2.106, 2.198], [2.233, 2.57], [2.69, 2.806], [2.865, 2.946], [3.004, 3.166], [3.213, 3.387], [3.41, 3.48], [3.503, 3.735], [3.782, 3.979], [4.129, 4.28], [4.303, 4.373], [4.431, 4.709], [4.744, 4.86], [4.907, 5.011], [5.069, 5.371], [5.571, 5.676], [5.734, 5.943], [6.001, 6.163], [6.28, 6.523], [6.57, 7.011], [7.131, 7.247], [7.293, 7.642], [7.758, 8.292], [8.492, 8.619], [8.666, 8.84], [8.898, 9.026], [9.072, 9.142], [9.177, 9.281], [9.328, 9.374], [9.432, 9.513], [9.571, 9.989], [10.269, 10.386], [10.444, 10.583], [10.653, 10.943], [11.001, 11.187], [11.221, 11.28], [11.326, 11.837], [11.953, 12.081], [12.139, 12.232], [12.301, 12.476], [12.522, 12.754], [12.777, 12.847], [12.882, 13.265], [13.465, 13.627], [13.685, 13.755], [13.79, 13.894], [13.941, 14.01], [14.068, 14.138], [14.185, 14.591], [14.731, 14.847], [14.905, 15.137], [15.172, 15.311], [15.346, 15.369], [15.427, 15.892], [16.172, 16.276], [16.334, 16.474], [16.543, 16.799], [16.845, 17.031], [17.066, 17.124], [17.17, 17.553], [17.673, 17.801], [17.847, 17.928], [17.998, 18.195], [18.242, 18.474], [18.497, 18.567], [18.602, 18.811], [18.857, 19.205], [19.425, 19.61], [19.668, 19.75], [19.784, 19.889], [19.924, 19.993], [20.04, 20.11], [20.156, 20.481], [20.721, 20.884], [20.918, 20.988], [21.035, 21.302], [21.348, 21.487], [21.534, 21.638], [21.673, 21.72], [21.778, 22.138], [22.298, 22.437], [22.495, 22.577], [22.635, 22.832], [22.913, 23.134], [23.18, 23.25], [23.285, 23.378], [23.436, 23.726], [24.006, 24.134], [24.192, 24.47], [24.517, 24.691], [24.726, 24.795], [24.853, 24.946], [25.004, 25.388], [25.628, 25.779], [25.814, 25.861], [25.895, 25.988], [26.035, 26.546], [26.846, 26.95], [27.02, 27.101], [27.159, 27.519], [27.566, 27.67], [27.74, 27.961], [27.995, 28.193], [28.216, 28.344], [28.413, 28.994]],
  lines: [
    { text: "In this town, every car has a rocket.", shot: s1 },
    { text: "We were late for school.", shot: fast(s2, [[0, 0], [1, 0.8]]) },
    { text: "So my dad bought the biggest one.", shot: fast(fast(s3, [[0, 0.1], [0.88, 0.86], [1.5, 2]]), [[0, 0], [0.87, 0.867], [1.4, 1.467]]) },
    { text: "But the rocket will not stop.", shot: fast(fast(s4, [[0, 0], [0.98, 0.93], [1.36, 1.45]]), [[0, 0], [1.002, 0.981], [1.4, 1.3]]) },
    { text: "It only has one button.", shot: fast(s5, [[0, 0], [1.07, 0.879], [1.533, 1.167]]) },
    { text: "It says, faster.", shot: fast(s6, [[0, 0], [0.691, 0.796], [1.333, 1.467]]) },
    { text: "We flew all the way to the ocean.", shot: fast(fast(s7, [[0, 0.15], [0.45, 0.72], [1.53, 2.1]]), [[0, 0], [0.744, 0.749], [1.733, 1.5]]) },
    { text: "My mom said, make it stop!", shot: fast(s8, [[0, 0], [1.126, 1.167], [1.667, 1.7]]) },
    { text: "So my dad pushed the button.", shot: fast(fast(s9, [[0, 0.35], [0.62, 0.965], [0.75, 1.17], [1.32, 2.02]]), [[0, 0], [0.622, 0.607], [1.467, 1.267]]) },
    { text: "Now we are in the desert.", shot: fast(fast(s10, [[0, 0.4], [0.78, 1.02], [1.18, 1.42]]), [[0, 0], [0.785, 0.758], [1.233, 1.167]]) },
    { text: "We slid down a pyramid.", shot: fast(fast(s11, [[0, 0.14], [1.32, 1.84]]), [[0, 0], [1.4, 1.267]]) },
    { text: "My mom said, make it stop!", shot: fast(s12, [[0, 0], [1.07, 1.221], [1.467, 1.767]]) },
    { text: "So my dad pushed the button again.", shot: fast(s13, [[0, 0], [0.642, 0.608], [1.733, 1.6]]) },
    { text: "Now we are on the moon.", shot: fast(fast(s14, [[0, 0], [0.74, 0.82], [1.2, 1.5]]), [[0, 0], [0.789, 0.765], [1.267, 1.167]]) },
    { text: "Then the rocket ran out of gas.", shot: fast(fast(s15, [[0, 0.15], [0.95, 1.12], [1.42, 2.02], [1.72, 2.4]]), [[0, 0], [0.867, 0.938], [1.533, 1.667]]) },
    { text: "So we fell all the way down.", shot: fast(fast(s16, [[0, 0.1], [1.5, 2.12]]), [[0, 0], [1.667, 1.467]]) },
    { text: "We landed right at my school.", shot: fast(fast(s17, [[0, 0.02], [0.23, 0.27], [0.85, 1.42], [1.28, 2.15]]), [[0, 0], [0.92, 0.772], [1.6, 1.233]]) },
    { text: "But it was Saturday.", shot: fast(fast(s18, [[0, 0.12], [0.52, 0.85], [1.24, 1.8]]), [[0, 0], [0.468, 0.608], [1.167, 1.2]]) },
    { text: "So on Monday, my dad bought two rockets.", shot: fast(fast(s19, [[0, 0], [1.08, 0.86], [1.62, 1.47], [2.44, 2.29]]), [[0, 0], [0.392, 0.42], [1.449, 1.326], [2.333, 2.433]]) },
  ],
  post: { hook: "My Dad Put A ROCKET On Our Car.", caption: "We were late for school. So my dad put a rocket on our car. But the rocket only has one button…", tags: ["shorts", "roblox", "robloxstory", "funny", "rocket"] },
};
void airBits; void sparkles;
