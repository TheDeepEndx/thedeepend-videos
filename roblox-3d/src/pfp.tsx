import React from "react";
import { AbsoluteFill, Composition, registerRoot } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Avatar } from "./three/Avatar";
import { Rooster } from "./three/kit";
import { DURT2 } from "./stories/cast2";
import { useFonts } from "./three/fonts";
void React;
const Look: React.FC<{ from: [number, number, number]; at: [number, number, number] }> = ({ from, at }) => { const { camera } = useThree(); camera.position.set(...from); camera.lookAt(new THREE.Vector3(...at)); camera.updateMatrixWorld(); return null; };
const Scene: React.FC<{ v: number }> = ({ v }) => <ThreeCanvas width={1024} height={1024} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} style={{ position: "absolute" }} camera={{ fov: 18.5, near: 0.1, far: 100, position: [0, 5, 9] }}>
  <Look from={[0.8, 5.5, 8.4]} at={[0, 5.17, 0]} /><directionalLight position={[-5, 9, 8]} intensity={2.6} color="#fff7ea" /><directionalLight position={[7, 4, -5]} intensity={2.2} color="#fff0c0" /><hemisphereLight args={["#ffffff", "#d9b98a", 1.5]} />
  <Avatar {...DURT2} face={v === 0 ? "happy" : "shock"} rotationY={0.06} headTilt={0.03} headRoll={-0.05} time={0.3} rightArmUp={0} leftArmUp={0} />
  <group position={[0.06, 5.36, -0.02]} rotation={[0, 0, 0.06]}><Rooster position={[0, 0, 0]} rotationY={0.5} s={0.33} /></group>
</ThreeCanvas>;
const Pfp: React.FC<{ v: number }> = ({ v }) => { if (!useFonts()) return null; const rays = Array.from({ length: 16 }, (_, i) => `${i % 2 ? "#ffd43a" : "#ffc21a"} ${i * 22.5}deg ${(i + 1) * 22.5}deg`).join(","); return <AbsoluteFill style={{ background: `conic-gradient(from 11deg at 50% 58%, ${rays})` }}><div style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 0 0 #14172b) drop-shadow(9px 0 0 #14172b) drop-shadow(-9px 0 0 #14172b) drop-shadow(0 9px 0 #14172b) drop-shadow(0 -9px 0 #14172b)" }}><Scene v={v} /></div></AbsoluteFill>; };
registerRoot(() => <><Composition id="Pfp" component={Pfp} width={1024} height={1024} fps={30} durationInFrames={1} defaultProps={{ v: 0 }} /><Composition id="PfpB" component={Pfp} width={1024} height={1024} fps={30} durationInFrames={1} defaultProps={{ v: 1 }} /></>);
