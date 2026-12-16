import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, TextPlane } from "./Character";
import { Car, DaySky, Ground, Hills, House, Road, StreetLamp, Tree, rand } from "./World";

type V3 = [number, number, number];

const mix = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, t))).getHexString();

/* ------------------------------------------------------------------ props */

const BELL_PROFILE = [
  [0, 0.02],
  [0.4, 0.02],
  [0.55, -0.12],
  [0.6, -0.45],
  [0.66, -0.95],
  [0.8, -1.45],
  [1.05, -1.8],
  [1.32, -1.98],
  [1.34, -2.1],
  [1.18, -2.06],
].map(([x, y]) => new THREE.Vector2(x, y));

/** Big brass bell on a wall bracket. ring 0..1 swings it; cracked splits it in two. */
export const Bell: React.FC<{ position: V3; time: number; ring?: number; cracked?: number; scale?: number }> = ({
  position,
  time,
  ring = 0,
  cracked = 0,
  scale = 1,
}) => {
  const swing = Math.sin(time * 16) * 0.55 * ring;
  const gap = cracked * 0.45;
  const halves = useMemo(() => [new THREE.LatheGeometry(BELL_PROFILE, 28, 0, Math.PI), new THREE.LatheGeometry(BELL_PROFILE, 28, Math.PI, Math.PI)], []);
  return (
    <group position={position} scale={scale}>
      <Box size={[0.3, 0.3, 1.2]} position={[0, 0.25, -0.5]} color="#3a2414" tex="wood" />
      <group rotation={[0, 0, swing]}>
        {halves.map((g, i) => {
          const side = i === 0 ? 1 : -1;
          return (
            <mesh key={i} geometry={g} position={[side * gap, -cracked * 0.15, 0]} rotation={[0, 0, side * cracked * 0.22]}>
              <meshStandardMaterial color="#e8b53a" metalness={0.45} roughness={0.3} emissive="#6a4a10" emissiveIntensity={0.35} side={THREE.DoubleSide} />
            </mesh>
          );
        })}
        <group rotation={[0, 0, -swing * 1.4]}>
          <Box size={[0.08, 1.3, 0.08]} position={[0, -1.0, 0]} color="#5a4a2a" tex="none" />
          <mesh position={[0, -1.75, 0]}>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshStandardMaterial color="#8a6a2a" metalness={0.5} roughness={0.35} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const Pig: React.FC<{ position: V3; rotationY?: number; time: number; scale?: number }> = ({ position, rotationY = 0, time, scale = 1 }) => {
  const pink = "#f4a6b8";
  const bob = Math.abs(Math.sin(time * 6 + position[0])) * 0.12;
  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={[0, rotationY, 0]} scale={scale}>
      <Box size={[1.4, 1.1, 2]} position={[0, 1.05, 0]} color={pink} round={0.18} />
      {[
        [-0.45, 0.7],
        [0.45, 0.7],
        [-0.45, -0.7],
        [0.45, -0.7],
      ].map(([x, z], i) => (
        <Box key={i} size={[0.35, 0.55, 0.35]} position={[x, 0.28, z]} color="#e48aa0" round={0.06} />
      ))}
      <group position={[0, 1.35, 1.1]} rotation={[Math.sin(time * 4 + position[2]) * 0.1, 0, 0]}>
        <Box size={[1.1, 1, 0.9]} color={pink} round={0.18} />
        <Box size={[0.55, 0.38, 0.2]} position={[0, -0.15, 0.5]} color="#e47b95" round={0.08} />
        <Box size={[0.08, 0.12, 0.04]} position={[-0.11, -0.15, 0.61]} color="#6b2a3a" tex="none" />
        <Box size={[0.08, 0.12, 0.04]} position={[0.11, -0.15, 0.61]} color="#6b2a3a" tex="none" />
        <Box size={[0.12, 0.14, 0.04]} position={[-0.27, 0.2, 0.46]} color="#111" tex="none" />
        <Box size={[0.12, 0.14, 0.04]} position={[0.27, 0.2, 0.46]} color="#111" tex="none" />
        <Box size={[0.3, 0.35, 0.1]} position={[-0.42, 0.55, 0]} rotation={[0, 0, 0.4]} color="#e48aa0" />
        <Box size={[0.3, 0.35, 0.1]} position={[0.42, 0.55, 0]} rotation={[0, 0, -0.4]} color="#e48aa0" />
      </group>
      <Box size={[0.12, 0.12, 0.4]} position={[0, 1.4, -1.15]} rotation={[0.6, Math.sin(time * 12) * 0.5, 0]} color="#e48aa0" tex="none" />
    </group>
  );
};

/** A red spotted mushroom; put it at a character's head top (y ≈ 5.2 × scale). */
export const Mushroom: React.FC<{ position: V3; scale?: number }> = ({ position, scale = 1 }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.35, 0]}>
      <cylinderGeometry args={[0.28, 0.34, 0.7, 12]} />
      <meshStandardMaterial color="#f3ead6" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.75, 0]} scale={[1, 0.6, 1]}>
      <sphereGeometry args={[0.85, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#d8312f" roughness={0.6} />
    </mesh>
    {[0, 1, 2, 3, 4].map((i) => {
      const a = (i / 5) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.48, 1.0, Math.sin(a) * 0.48]}>
          <sphereGeometry args={[0.13, 8, 8]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      );
    })}
  </group>
);

/** A sheet of paper with writing; flat on the floor unless rotation is given. */
export const Paper: React.FC<{ position: V3; rotation?: V3; text: string; size?: [number, number]; glow?: boolean; color?: string }> = ({
  position,
  rotation = [-Math.PI / 2, 0, 0],
  text,
  size = [1.7, 2.2],
  glow = false,
  color = "#1a1a1a",
}) => (
  <group position={position} rotation={rotation}>
    <TextPlane text={text} width={size[0]} height={size[1]} color={color} bg="#fbfbf4" glow={glow} />
  </group>
);

/** Desk with a computer showing a Roblox-like game screen. */
export const ComputerDesk: React.FC<{ position: V3; rotationY?: number; screen?: string; screenColor?: string; spill?: number; time: number }> = ({
  position,
  rotationY = 0,
  screen = "PLAYING…",
  screenColor = "#47b3ff",
  spill = 0,
  time,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <Box size={[6, 0.25, 2.6]} position={[0, 3, 0]} color="#7a4b2a" tex="wood" />
    {[-2.7, 2.7].map((x) => (
      <Box key={x} size={[0.25, 3, 2.4]} position={[x, 1.5, 0]} color="#6a3f22" tex="wood" />
    ))}
    <Box size={[0.3, 1.1, 0.3]} position={[0, 3.6, -0.7]} color="#222" />
    <Box size={[3.8, 2.3, 0.2]} position={[0, 5.1, -0.7]} color="#111" round={0.05} />
    <group position={[0, 5.1, -0.58]}>
      <mesh>
        <planeGeometry args={[3.5, 2]} />
        <meshStandardMaterial color={screenColor} emissive={screenColor} emissiveIntensity={0.9} />
      </mesh>
      <TextPlane text={screen} position={[0, 0, 0.01]} width={3.3} height={1.2} color="#ffffff" stroke="#000" glow />
    </group>
    <Box size={[2.6, 0.12, 0.9]} position={[0, 3.18, 0.6]} color="#2a2a2e" />
    {spill > 0 ? (
      <mesh position={[0.2, 3.26, 0.6]} rotation={[-Math.PI / 2, 0, 0]} scale={[spill, spill, 1]}>
        <circleGeometry args={[0.9, 20]} />
        <meshStandardMaterial color="#ff9a1f" roughness={0.15} metalness={0.1} emissive="#ff7a00" emissiveIntensity={0.15} />
      </mesh>
    ) : null}
    <pointLight position={[0, 5, 1.5]} intensity={18} distance={7} color={screenColor} />
    {time < 0 ? null : null}
  </group>
);

/** A juice cup; tip 0..1 tips it over toward +z. */
export const Cup: React.FC<{ position: V3; tip?: number }> = ({ position, tip = 0 }) => (
  <group position={position} rotation={[tip * 1.6, 0, 0]}>
    <mesh position={[0, 0.4, 0]}>
      <cylinderGeometry args={[0.32, 0.26, 0.8, 14]} />
      <meshStandardMaterial color="#e8f6ff" transparent opacity={0.6} roughness={0.1} />
    </mesh>
    <mesh position={[0, 0.32, 0]}>
      <cylinderGeometry args={[0.29, 0.25, 0.6, 14]} />
      <meshStandardMaterial color="#ff9a1f" />
    </mesh>
  </group>
);

/* ------------------------------------------------------------------- sets */

/**
 * Warm family home: open kitchen + dining + living room, a brass bell above the
 * doorway, a computer desk, optional pigs. night darkens it to lamp light.
 */
export const FamilyHomeSet: React.FC<{
  time: number;
  night?: number;
  bell?: boolean;
  ring?: number;
  cracked?: number;
  pc?: string;
  pcColor?: string;
  spill?: number;
  dinner?: boolean;
  basementDoor?: number;
  /** Show the kitchen's built-in fridge (off when a story brings its own). */
  fridge?: boolean;
  children?: React.ReactNode;
}> = ({ time, night = 0, bell = false, ring = 0, cracked = 0, pc, pcColor, spill = 0, dinner = true, basementDoor = 0, fridge = true, children }) => {
  const day = 1 - night;
  return (
    <>
      <color attach="background" args={[mix("#cfe6ff", "#0d1226", night)]} />
      <ambientLight intensity={0.45 + 0.25 * day} color={mix("#fff4e0", "#7f8cc8", night)} />
      <hemisphereLight args={[mix("#fff1d8", "#6a78b8", night), "#5a4030", 0.7]} />
      <directionalLight position={[-14, 20, 18]} intensity={2.4 * day + 0.5 * night} color={mix("#ffe7c2", "#9fb0ff", night)} />
      <pointLight position={[0, 9.5, 1]} intensity={120 * (0.6 + 0.4 * night)} distance={28} color="#ffd9a0" />
      {/* floor, walls, ceiling */}
      <Box size={[30, 0.2, 24]} position={[0, -0.1, 0]} color="#9a6a42" tex="wood" rep={[6, 5]} />
      <Box size={[30, 11, 0.4]} position={[0, 5.5, -11]} color="#e9dcc4" tex="plaster" rep={[4, 2]} />
      <Box size={[0.4, 11, 24]} position={[-15, 5.5, 0]} color="#dccfb5" tex="plaster" rep={[4, 2]} />
      <Box size={[0.4, 11, 24]} position={[15, 5.5, 0]} color="#dccfb5" tex="plaster" rep={[4, 2]} />
      <Box size={[30, 0.4, 24]} position={[0, 11, 0]} color="#f3ede2" tex="plaster" rep={[4, 4]} />
      <Box size={[30, 0.5, 0.15]} position={[0, 0.25, -10.75]} color="#f6f1e6" tex="none" />
      {/* big window, left of back wall */}
      <group position={[-8, 5.8, -10.75]}>
        <Box size={[7, 5, 0.25]} color="#f6f1e6" />
        <mesh position={[0, 0, 0.14]}>
          <planeGeometry args={[6.4, 4.4]} />
          <meshBasicMaterial color={mix("#a9d6ff", "#1b2550", night)} />
        </mesh>
        <Box size={[0.15, 4.4, 0.1]} position={[0, 0, 0.2]} color="#f6f1e6" />
        <Box size={[6.4, 0.15, 0.1]} position={[0, 0, 0.2]} color="#f6f1e6" />
      </group>
      {/* doorway in the middle of the back wall with the bell above it */}
      <group position={[2, 0, -10.7]}>
        <Box size={[4.2, 7.6, 0.2]} position={[0, 3.8, 0]} color="#3b2618" tex="wood" />
        <Box size={[3.6, 7.2, 0.1]} position={[0, 3.6, 0.12]} color="#1a110b" tex="none" />
        {bell ? <Bell position={[0, 10.2, 0.9]} time={time} ring={ring} cracked={cracked} /> : null}
      </group>
      {/* basement door on right wall */}
      <group position={[14.75, 0, 5]}>
        <Box size={[0.2, 7.4, 4]} position={[0, 3.7, 0]} color="#0b0805" tex="none" />
        <group position={[0, 0, -2]} rotation={[0, -basementDoor * 1.3, 0]}>
          <Box size={[0.3, 7, 3.8]} position={[-0.1, 3.5, 1.9]} color="#6b3e1f" tex="wood" />
          <Box size={[0.3, 0.3, 0.3]} position={[-0.35, 3.4, 3.3]} color="#c9a227" metalness={0.8} tex="none" />
        </group>
        <TextPlane text="BASEMENT" position={[-0.3, 7.9, 0]} rotation={[0, -Math.PI / 2, 0]} width={3} height={0.5} color="#3b2618" bg="#efe4cc" />
        {basementDoor > 0.05 ? <pointLight position={[1.5, 3, 0]} intensity={40 * basementDoor} distance={10} color="#6a7bff" /> : null}
      </group>
      {/* kitchen on the right */}
      <group position={[9, 0, -8.6]}>
        <Box size={[10, 3.4, 2.8]} position={[0, 1.7, 0]} color="#f1ede4" />
        <Box size={[10.2, 0.3, 3]} position={[0, 3.55, 0]} color="#4a4a52" tex="marble" />
        <Box size={[2.6, 0.12, 2]} position={[-2, 3.75, 0]} color="#1a1a1a" tex="none" />
        <mesh position={[-2, 4.2, 0]}>
          <cylinderGeometry args={[0.75, 0.75, 0.9, 16]} />
          <meshStandardMaterial color="#c0c4cc" metalness={0.8} roughness={0.25} />
        </mesh>
        <Box size={[10, 2.6, 1.4]} position={[0, 7.6, -0.6]} color="#e2dccd" />
        {fridge ? <Box size={[3, 7, 2.6]} position={[6.2, 3.5, 0]} color="#d8dde3" metalness={0.3} roughness={0.35} /> : null}
      </group>
      {/* dining table */}
      <group position={[3, 0, -1]}>
        <Box size={[7, 0.35, 3.6]} position={[0, 3, 0]} color="#7a4b2a" tex="wood" />
        {[
          [-3.1, -1.4],
          [3.1, -1.4],
          [-3.1, 1.4],
          [3.1, 1.4],
        ].map(([x, z], i) => (
          <Box key={i} size={[0.3, 3, 0.3]} position={[x, 1.5, z]} color="#6a3f22" tex="wood" />
        ))}
        {dinner
          ? [-2, 0, 2].map((x) => (
              <mesh key={x} position={[x, 3.22, 0.6]}>
                <cylinderGeometry args={[0.6, 0.5, 0.08, 18]} />
                <meshStandardMaterial color="#ffffff" roughness={0.4} />
              </mesh>
            ))
          : null}
      </group>
      {/* living room: couch + TV + rug */}
      <group position={[-8, 0, 3]}>
        <Box size={[7, 1.5, 2.6]} position={[0, 0.75, 0]} color="#3f6f9e" tex="shirt" />
        <Box size={[7, 2.4, 0.8]} position={[0, 2, -1.2]} color="#35608c" tex="shirt" />
        <Box size={[8, 0.05, 5]} position={[0, 0.03, 2.5]} color="#a4343a" tex="carpet" />
      </group>
      <group position={[-14.6, 0, 3]}>
        <Box size={[0.3, 2.6, 4.6]} position={[0, 5.2, 0]} color="#111" />
        <mesh position={[0.17, 5.2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[4.3, 2.3]} />
          <meshStandardMaterial color="#2e5fd0" emissive="#2e5fd0" emissiveIntensity={0.7} />
        </mesh>
      </group>
      {/* family photos */}
      {[-3, -1.2].map((x, i) => (
        <Box key={x} size={[1.3, 1.6, 0.1]} position={[x, 6.4 + i * 0.3, -10.75]} color={i ? "#b97a3a" : "#6a8cb0"} />
      ))}
      {pc !== undefined ? <ComputerDesk position={[-8, 0, -6.8]} screen={pc} screenColor={pcColor} spill={spill} time={time} /> : null}
      <group position={[-12.5, 0, -8.5]}>
        <Box size={[1.2, 1.4, 1.2]} position={[0, 0.7, 0]} color="#7a4b2a" />
        <mesh position={[0, 2.4, 0]}>
          <icosahedronGeometry args={[1.1, 0]} />
          <meshStandardMaterial color="#2e7a35" flatShading />
        </mesh>
      </group>
      {children}
    </>
  );
};

/** Secret basement streaming room: six glowing screens, RGB strip, gaming chair. */
export const StreamRoomSet: React.FC<{
  time: number;
  screensOn?: number;
  chairName?: string;
  robux?: string;
  chair?: boolean;
  chairTurned?: boolean;
  children?: React.ReactNode;
}> = ({ time, screensOn = 1, chairName = "DAD", robux = "$2,000,000", chair = true, chairTurned = false, children }) => {
  const rgb = ["#ff3bd4", "#3bc8ff", "#7dff4f", "#ffe14f"];
  const screens = ["50K watching", "♥ ♥ ♥ ♥", "SUB GOAL ✔", "🔴 LIVE", robux, "DAD_PLAYS"];
  const hue = new THREE.Color().setHSL((time * 0.15) % 1, 0.9, 0.55).getStyle();
  return (
    <>
      <color attach="background" args={["#07070d"]} />
      <ambientLight intensity={0.25} color="#5a5aa8" />
      <directionalLight position={[-6, 12, 10]} intensity={0.5} color="#8f9cff" />
      <pointLight position={[0, 5, 1]} intensity={90 * screensOn} distance={16} color="#62a8ff" />
      <pointLight position={[-6, 6, -2]} intensity={45} distance={12} color={hue} />
      <pointLight position={[6, 6, -2]} intensity={45} distance={12} color={rgb[1]} />
      <pointLight position={[2, 6.5, 7]} intensity={80} distance={18} color="#c8d0ff" />
      <Box size={[20, 0.2, 16]} position={[0, -0.1, 0]} color="#4a4a50" tex="concrete" rep={[4, 3]} />
      <Box size={[20, 8.5, 0.4]} position={[0, 4.25, -6]} color="#2c2c34" tex="concrete" rep={[4, 2]} />
      <Box size={[0.4, 8.5, 16]} position={[-10, 4.25, 0]} color="#26262e" tex="concrete" rep={[3, 2]} />
      <Box size={[0.4, 8.5, 16]} position={[10, 4.25, 0]} color="#26262e" tex="concrete" rep={[3, 2]} />
      <Box size={[20, 0.3, 16]} position={[0, 8.5, 0]} color="#1c1c22" tex="none" />
      {/* RGB strip */}
      <Box size={[19.5, 0.12, 0.12]} position={[0, 8.2, -5.7]} color={hue} emissive={hue} emissiveIntensity={3} tex="none" />
      {/* desk + 6 screens */}
      <Box size={[11, 0.3, 2.6]} position={[0, 3, -4]} color="#151518" tex="none" />
      <Box size={[10.6, 3, 0.3]} position={[0, 1.5, -5.1]} color="#111" tex="none" />
      {screens.map((s, i) => {
        const x = -3.6 + (i % 3) * 3.6;
        const y = 4.5 + Math.floor(i / 3) * 2.2;
        const c = i === 3 ? "#e0213b" : i === 4 ? "#1f9b3a" : i === 1 ? "#8a2ad6" : "#2a4fd6";
        return (
          <group key={i} position={[x, y, -4.8]}>
            <Box size={[3.4, 2, 0.15]} color="#050505" tex="none" />
            <mesh position={[0, 0, 0.09]}>
              <planeGeometry args={[3.2, 1.8]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={1.1 * screensOn} toneMapped={false} />
            </mesh>
            <TextPlane text={s} position={[0, 0, 0.1]} width={3} height={0.9} color="#ffffff" stroke="#000" glow />
          </group>
        );
      })}
      {/* ring light + mic */}
      <mesh position={[5.6, 5, -3]}>
        <torusGeometry args={[0.8, 0.09, 8, 32]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2.5} toneMapped={false} />
      </mesh>
      <Box size={[0.12, 1.4, 0.12]} position={[-1.8, 3.8, -3.2]} rotation={[0.4, 0, 0]} color="#222" tex="none" />
      <Box size={[0.35, 0.7, 0.35]} position={[-1.8, 4.6, -2.9]} color="#333" round={0.12} />
      {/* gaming chair */}
      {chair ? (
      <group position={[0, 0, -0.8]} rotation={[0, chairTurned ? Math.PI : 0, 0]}>
        <Box size={[2.6, 0.5, 2.4]} position={[0, 2.2, 0]} color="#111" round={0.15} />
        <Box size={[2.6, 4.2, 0.5]} position={[0, 4.4, 1.1]} color="#121212" round={0.15} />
        <Box size={[2.0, 3.4, 0.1]} position={[0, 4.5, 1.37]} color="#d1202f" tex="none" />
        <TextPlane text={chairName} position={[0, 5.3, 1.43]} width={1.9} height={0.8} color="#ffffff" stroke="#000" glow />
        <Box size={[0.3, 2, 0.3]} position={[0, 1, 0]} color="#222" tex="none" />
        <Box size={[2.4, 0.15, 0.3]} position={[0, 0.1, 0]} color="#222" tex="none" />
        <Box size={[0.3, 0.15, 2.4]} position={[0, 0.1, 0]} color="#222" tex="none" />
      </group>
      ) : null}
      {/* stairs coming down on the left */}
      {Array.from({ length: 7 }, (_, i) => (
        <Box key={i} size={[3, 0.5, 1.2]} position={[-8, 0.25 + i * 1.1, 6 - i * 1.1]} color="#5a3d26" tex="wood" />
      ))}
      {children}
    </>
  );
};

/** Grey moon surface with craters, black starry sky, the Earth hanging overhead and the family house. */
export const MoonSet: React.FC<{ time: number; house?: boolean; children?: React.ReactNode }> = ({ time, house = true, children }) => {
  const stars = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = 700;
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = rand(i) * Math.PI * 2;
      const b = rand(i + 999) * Math.PI * 0.48;
      p[i * 3] = Math.cos(a) * Math.cos(b) * 250;
      p[i * 3 + 1] = Math.sin(b) * 250 + 5;
      p[i * 3 + 2] = Math.sin(a) * Math.cos(b) * 250;
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, []);
  const earthTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const g = c.getContext("2d")!;
    g.fillStyle = "#2f6fd6";
    g.fillRect(0, 0, 256, 128);
    g.fillStyle = "#3fa34a";
    for (let i = 0; i < 18; i++) {
      g.beginPath();
      g.ellipse(rand(i) * 256, 20 + rand(i + 5) * 88, 10 + rand(i + 9) * 26, 6 + rand(i + 3) * 14, rand(i + 7) * 3, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = "rgba(255,255,255,0.7)";
    for (let i = 0; i < 14; i++) {
      g.beginPath();
      g.ellipse(rand(i + 40) * 256, rand(i + 50) * 128, 14 + rand(i + 60) * 20, 3, 0, 0, Math.PI * 2);
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <>
      <color attach="background" args={["#020208"]} />
      <ambientLight intensity={0.35} color="#b8c0d8" />
      <hemisphereLight args={["#9fb0d8", "#3a3a40", 0.5]} />
      <directionalLight position={[30, 30, 20]} intensity={3} color="#ffffff" />
      <points geometry={stars}>
        <pointsMaterial color="#ffffff" size={1.1} sizeAttenuation={false} fog={false} />
      </points>
      <mesh position={[-40, 48, -110]} rotation={[0.3, time * 0.05, 0]}>
        <sphereGeometry args={[16, 40, 24]} />
        <meshBasicMaterial map={earthTex} fog={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[500, 500]} />
        <meshStandardMaterial color="#9b9ba1" roughness={1} map={undefined} />
      </mesh>
      {Array.from({ length: 22 }, (_, i) => {
        const x = (rand(i + 11) - 0.5) * 140;
        const z = -10 - rand(i + 21) * 110;
        const r = 2 + rand(i + 31) * 6;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[r, 20]} />
              <meshStandardMaterial color="#7d7d84" roughness={1} />
            </mesh>
            <mesh position={[0, 0.02, 0]}>
              <torusGeometry args={[r, 0.35, 6, 24]} />
              <meshStandardMaterial color="#a9a9b0" roughness={1} />
            </mesh>
          </group>
        );
      })}
      {[
        [10, 0, 14],
        [-14, 0, 10],
        [22, 0, -4],
      ].map((p, i) => (
        <mesh key={i} position={p as V3} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[3 + i, 20]} />
          <meshStandardMaterial color="#828289" roughness={1} />
        </mesh>
      ))}
      {house ? <House position={[0, 0, -12]} color="#c9c1b0" roof="#3b3f4a" lit /> : null}
      {house ? <Car position={[10, 0, -6]} color="#3fae5a" /> : null}
      {children}
    </>
  );
};

/** Kid's bedroom: bed, desk with lamp, posters, window. sun 0..1 brightens the window. */
export const BedroomSet: React.FC<{ time: number; sun?: number; worksheet?: number; pigs?: number; children?: React.ReactNode }> = ({
  time,
  sun = 0,
  worksheet = 0,
  pigs = 0,
  children,
}) => (
  <>
    <color attach="background" args={["#10142a"]} />
    <ambientLight intensity={0.45 + sun * 0.3} color={mix("#8b96d6", "#ffe8c8", sun)} />
    <hemisphereLight args={[mix("#7c88c8", "#ffe6b8", sun), "#3a2a20", 0.6]} />
    <directionalLight position={[10, 16, 14]} intensity={0.8 + sun * 2} color={mix("#9fb0ff", "#ffcf8a", sun)} />
    <pointLight position={[-4, 6.5, -4]} intensity={55} distance={14} color="#ffd59a" />
    <Box size={[20, 0.2, 18]} position={[0, -0.1, 0]} color="#5e7fae" tex="carpet" rep={[4, 4]} />
    <Box size={[20, 10, 0.4]} position={[0, 5, -9]} color="#8fb3d9" tex="plaster" rep={[3, 2]} />
    <Box size={[0.4, 10, 18]} position={[-10, 5, 0]} color="#86a9cf" tex="plaster" rep={[3, 2]} />
    <Box size={[0.4, 10, 18]} position={[10, 5, 0]} color="#86a9cf" tex="plaster" rep={[3, 2]} />
    <Box size={[20, 0.4, 18]} position={[0, 10, 0]} color="#eef2f8" tex="plaster" />
    {/* window */}
    <group position={[4.5, 5.6, -8.75]}>
      <Box size={[5.4, 4.2, 0.25]} color="#f6f1e6" />
      <mesh position={[0, 0, 0.14]}>
        <planeGeometry args={[4.8, 3.6]} />
        <meshBasicMaterial color={mix("#0b1230", "#ffb35c", sun)} />
      </mesh>
      <Box size={[0.15, 3.6, 0.1]} position={[0, 0, 0.2]} color="#f6f1e6" />
    </group>
    {/* posters */}
    <TextPlane text="GAMER" position={[-4.5, 6.4, -8.75]} width={2.6} height={1.4} color="#ffe14f" bg="#d6342f" />
    <TextPlane text="OBBY KING" position={[-9.75, 6, -2]} rotation={[0, Math.PI / 2, 0]} width={2.8} height={1.2} color="#ffffff" bg="#2a4fd6" />
    {/* bed */}
    <group position={[-4, 0, -4.5]}>
      <Box size={[4.2, 1.2, 7]} position={[0, 1.4, 0]} color="#6a3f22" tex="wood" />
      <Box size={[4.4, 0.8, 6.6]} position={[0, 2.4, 0.2]} color="#2f6fd6" tex="shirt" />
      <Box size={[3, 0.6, 1.4]} position={[0, 3.0, -2.8]} color="#f2f2f2" round={0.2} />
      <Box size={[4.2, 3.2, 0.4]} position={[0, 2.4, -3.6]} color="#5a3420" tex="wood" />
      {[
        [-1.9, -3.2],
        [1.9, -3.2],
        [-1.9, 3.2],
        [1.9, 3.2],
      ].map(([x, z], i) => (
        <Box key={i} size={[0.3, 0.9, 0.3]} position={[x, 0.45, z]} color="#4a2a18" tex="wood" />
      ))}
      {worksheet > 0 ? (
        <>
          <Paper position={[0.4, 0.05, 1.6]} rotation={[-Math.PI / 2, 0, 0.3]} text={"MATH\nDUE: MONDAY"} glow={worksheet > 0.5} />
          <pointLight position={[0.4, 0.6, 1.6]} intensity={12 * worksheet} distance={4} color="#fff6c0" />
        </>
      ) : null}
    </group>
    {/* desk + lamp + chair */}
    <group position={[5, 0, -6]}>
      <Box size={[5, 0.25, 2.4]} position={[0, 3, 0]} color="#7a4b2a" tex="wood" />
      {[-2.3, 2.3].map((x) => (
        <Box key={x} size={[0.25, 3, 2.2]} position={[x, 1.5, 0]} color="#6a3f22" tex="wood" />
      ))}
      <Box size={[0.2, 1.6, 0.2]} position={[-1.8, 3.9, -0.6]} color="#222" tex="none" />
      <Box size={[0.8, 0.4, 0.8]} position={[-1.8, 4.7, -0.4]} color="#ffd55a" emissive="#ffcc33" emissiveIntensity={1.5} tex="none" />
      <Box size={[3, 2, 0.2]} position={[0.6, 4.2, -0.9]} color="#111" />
    </group>
    {Array.from({ length: pigs }, (_, i) => (
      <Pig key={i} position={[-5.5 + i * 1.8, 2.8, -5 + i * 0.9]} rotationY={0.4 - i * 0.5} time={time + i} scale={0.75} />
    ))}
    {children}
  </>
);

/**
 * Suburban street whose sky goes from pitch dark (sun 0) to bright morning (sun 1),
 * with the sun rising over the houses. Lamps glow while it is dark.
 */
export const DawnTownSet: React.FC<{ time: number; sun: number; banner?: string; cars?: boolean; children?: React.ReactNode }> = ({ time, sun, banner, cars = true, children }) => {
  const s = Math.min(1, Math.max(0, sun));
  const top = mix("#04060f", "#3f8fe8", s);
  const hor = mix("#0b1024", s < 0.6 ? "#ffb35c" : "#cfe6ff", s);
  const houseColors = ["#b9a27c", "#c9c1b0", "#8aa0b8", "#a97d6a", "#d1b48c", "#7f8c6a"];
  const roofColors = ["#5b2e2a", "#3b3f4a", "#5a4632", "#2f3b52"];
  return (
    <>
      <DaySky top={top} horizon={hor} fog={[60 + 60 * s, 200 + 60 * s]} />
      <ambientLight intensity={0.55 + 0.05 * s} color={mix("#7484c8", "#ffffff", s)} />
      <hemisphereLight args={[mix("#3a4680", "#bfe0ff", s), mix("#232a1c", "#6f8a4a", s), 0.8 + 0.3 * s]} />
      <directionalLight position={[25, 10 + 30 * s, 20]} intensity={1.0 + 2.2 * s} color={mix("#9fb0ff", "#fff0d0", s)} />
      <mesh position={[30, -14 + 46 * s, -170]}>
        <sphereGeometry args={[9, 24, 16]} />
        <meshBasicMaterial color={mix("#ff7a2a", "#fff6c8", s)} fog={false} toneMapped={false} />
      </mesh>
      <Ground />
      <Hills />
      <Road z={0} />
      {Array.from({ length: 9 }, (_, i) => (
        <House
          key={i}
          position={[-64 + i * 16, 0, -20 - rand(i) * 4]}
          color={houseColors[i % houseColors.length]}
          roof={roofColors[i % roofColors.length]}
          lit={s < 0.7 && rand(i + 9) > 0.3}
          height={6 + rand(i + 3) * 3}
        />
      ))}
      {[-36, -12, 12, 36].map((x) => (
        <StreetLamp key={x} position={[x, 0, 10.5]} light={s < 0.6 && (x === -12 || x === 12)} />
      ))}
      {[-48, -30, 30, 52].map((x, i) => (
        <Tree key={x} position={[x, 0, -14 + (i % 2) * 2]} s={0.9 + rand(i) * 0.4} />
      ))}
      {cars ? <Car position={[-18, 0, 3]} color="#3fae5a" /> : null}
      {cars ? <Car position={[24, 0, -3]} color="#d8d8d8" rotationY={Math.PI} /> : null}
      {banner ? (
        <group position={[0, 0, -9.5]}>
          <Box size={[0.3, 6, 0.3]} position={[-2.9, 3, 0]} color="#3a2414" tex="wood" />
          <Box size={[0.3, 6, 0.3]} position={[2.9, 3, 0]} color="#3a2414" tex="wood" />
          <TextPlane text={banner} position={[0, 5.2, 0.2]} width={5.4} height={1.3} color="#ffe14f" bg="#1c2a5a" />
        </group>
      ) : null}
      {time < 0 ? null : null}
      {children}
    </>
  );
};
