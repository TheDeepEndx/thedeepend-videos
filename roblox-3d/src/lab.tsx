import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { Avatar, type AvatarLook } from "./three/Avatar";
import { CameraRig, camState } from "./three/Camera";
import { SceneFX } from "./three/SceneFX";
import { Daylight, Sky } from "./three/Daylight";
import { DURT2, MOM2, DAD2, UNCLE, GRANDMA2, BACON2, RICH2, KID8, LUNCH } from "./stories/cast2";

const People: AvatarLook[] = [DURT2, MOM2, DAD2, UNCLE, GRANDMA2, BACON2, RICH2, KID8, LUNCH];
const FACES = ["smile", "neutral", "happy", "grin", "shock", "sad", "angry", "smug", "worried", "cry", "tired", "evil", "wink"] as const;
const Lab: React.FC = () => {
  const f = useCurrentFrame(); const page = Math.floor(f / 10), k = f % 10;
  const cam = page === 0 ? { from: [0, 4.2, 11 + 0] as [number, number, number], look: [0, 2.9, 0] as [number, number, number], fov: 50 } : page === 1 ? { from: [1.6, 4.9, 5.6] as [number, number, number], look: [0, 3.9, 0] as [number, number, number], fov: 45 } : page === 2 ? { from: [0, 5.2, 13.5] as [number, number, number], look: [0, 3.6, 0] as [number, number, number], fov: 50 } : { from: [7.5, 3.6, 5.5] as [number, number, number], look: [0, 2.9, 0] as [number, number, number], fov: 50 };
  const c = { from: cam.from, to: cam.from, lookFrom: cam.look, lookTo: cam.look, fov: cam.fov };
  const world = page === 0 ? [0, 1, 2].map((i) => <Avatar key={i} {...People[(k * 3 + i) % 9]} position={[(i - 1) * 4.4 * 0.62, 0, i === 1 ? 1.2 : -1.5]} rotationY={(i - 1) * -0.25} time={1 + i} walkAmount={0} name={undefined} />)
    : page === 1 ? <Avatar {...People[k % 9]} face="smile" rotationY={k === 9 ? Math.PI : 0.15} time={1} />
    : page === 2 ? FACES.slice(k * 7, k * 7 + 6).map((q, i) => <Avatar key={q} {...(k ? MOM2 : DURT2)} face={q} position={[((i % 2) - 0.5) * 4.6, Math.floor(i / 2) * 3.1 - 1.8, -Math.floor(i / 2) * 2.2]} time={1} name={q} />)
    : <Avatar {...DURT2} walk={k * 0.785} walkAmount={1} run={k >= 8} time={1} />;
  return (<AbsoluteFill style={{ background: "#000" }}><ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, preserveDrawingBuffer: true }} camera={{ fov: 50, near: 0.1, far: 800, position: c.from }}>
    <CameraRig {...c} frame={0} duration={1} /><Sky /><Daylight />
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#8f9aa3" roughness={0.9} /></mesh>{world}
    <SceneFX {...camState(c, 0, 1)} frame={0} />
  </ThreeCanvas></AbsoluteFill>);
};
registerRoot(() => <Composition id="Lab" component={Lab} width={1080} height={1920} fps={30} durationInFrames={400} />);
