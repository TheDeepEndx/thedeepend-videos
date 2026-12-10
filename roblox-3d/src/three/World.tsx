import React, { useMemo } from "react";
import * as THREE from "three";
import { Box } from "./Character";
import { getTex } from "./textures";
export { Box };

/** Deterministic pseudo random in [0,1). */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const NightSky: React.FC<{ color?: string; fog?: [number, number] }> = ({
  color = "#1b2340",
  fog = [30, 140],
}) => (
  <>
    <color attach="background" args={[color]} />
    <fog attach="fog" args={[color, fog[0], fog[1]]} />
  </>
);

export const Moon: React.FC<{ position?: [number, number, number] }> = ({
  position = [-30, 55, -120],
}) => (
  <mesh position={position}>
    <sphereGeometry args={[3.2, 24, 24]} />
    <meshBasicMaterial color="#fffbe8" fog={false} />
  </mesh>
);

export const NightLights: React.FC<{ intensity?: number; tint?: string }> = ({
  intensity = 1,
  tint = "#a9b8ff",
}) => (
  <>
    <ambientLight intensity={0.6 * intensity} color="#7a8ac4" />
    <hemisphereLight args={["#8d9ee0", "#22301f", 0.8 * intensity]} />
    <directionalLight position={[-20, 40, 15]} intensity={1.5 * intensity} color={tint} />
  </>
);

/** Bright afternoon sun like a Roblox daytime map. */
export const SunLights: React.FC<{ intensity?: number }> = ({ intensity = 1 }) => (
  <>
    <ambientLight intensity={0.35 * intensity} color="#ffffff" />
    <hemisphereLight args={["#bfe0ff", "#6f8a4a", 1.1 * intensity]} />
    <directionalLight position={[25, 40, 20]} intensity={3.2 * intensity} color="#fff3dc" />
  </>
);

/** Blue gradient sky dome with soft haze toward the horizon. */
export const DaySky: React.FC<{ top?: string; horizon?: string; fog?: [number, number] }> = ({
  top = "#3f8fe8",
  horizon = "#cfe6ff",
  fog = [80, 260],
}) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 256;
    const g = c.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, top);
    gr.addColorStop(0.55, horizon);
    gr.addColorStop(1, horizon);
    g.fillStyle = gr;
    g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [top, horizon]);
  return (
    <>
      <color attach="background" args={[horizon]} />
      <fog attach="fog" args={[horizon, fog[0], fog[1]]} />
      <mesh>
        <sphereGeometry args={[300, 32, 16]} />
        <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} />
      </mesh>
    </>
  );
};

export const Ground: React.FC<{ color?: string; size?: number }> = ({
  color = "#3d6b33",
  size = 400,
}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
    <planeGeometry args={[size, size]} />
    <meshStandardMaterial color={color} roughness={1} map={getTex("grass", [size / 10, size / 10])} />
  </mesh>
);

/** A road running along the x axis at z, with kerbs and paved sidewalks. */
export const Road: React.FC<{ z?: number; length?: number }> = ({ z = 0, length = 300 }) => {
  const dashes = useMemo(() => Array.from({ length: Math.floor(length / 8) }, (_, i) => -length / 2 + i * 8), [length]);
  return (
    <group position={[0, 0, z]}>
      <Box size={[length, 0.05, 12]} position={[0, 0.02, 0]} color="#3a3c41" roughness={0.95} tex="asphalt" rep={[length / 12, 1]} />
      {dashes.map((x) => (
        <Box key={x} size={[3, 0.06, 0.35]} position={[x, 0.05, 0]} color="#e3b62b" tex="none" />
      ))}
      {[8, -8].map((zz) => (
        <group key={zz}>
          <Box size={[length, 0.35, 4]} position={[0, 0.17, zz]} color="#a5a7ab" tex="concrete" rep={[length / 4, 1]} />
          <Box size={[length, 0.4, 0.35]} position={[0, 0.2, zz > 0 ? 6.1 : -6.1]} color="#8a8c90" tex="none" />
        </group>
      ))}
    </group>
  );
};

/** Suburban house: lap siding, gable roof with shingles, framed windows, door, garage, porch. */
export const House: React.FC<{
  position: [number, number, number];
  color?: string;
  roof?: string;
  width?: number;
  depth?: number;
  height?: number;
  lit?: boolean;
  rotationY?: number;
}> = ({ position, color = "#b9a27c", roof = "#5b2e2a", width = 10, depth = 9, height = 7, lit = true, rotationY = 0 }) => {
  const pitch = 0.55;
  const rise = (depth / 2) * Math.tan(pitch);
  const slope = depth / 2 / Math.cos(pitch) + 0.8;
  const gable = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-depth / 2, 0);
    sh.lineTo(depth / 2, 0);
    sh.lineTo(0, rise);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: width - 0.02, bevelEnabled: false });
    g.translate(0, 0, -(width - 0.02) / 2);
    return g;
  }, [depth, width, rise]);
  const win = (x: number, y: number, key: string) => (
    <group key={key} position={[x, y, depth / 2 + 0.02]}>
      <Box size={[2.1, 1.9, 0.18]} color="#f4f1ea" tex="none" />
      <Box size={[1.8, 1.6, 0.2]} position={[0, 0, 0.02]} color={lit ? "#ffd27a" : "#2a3346"} emissive={lit ? "#ffb347" : undefined} emissiveIntensity={lit ? 1.1 : 0} roughness={0.15} />
      <Box size={[0.08, 1.6, 0.24]} position={[0, 0, 0.03]} color="#f4f1ea" tex="none" />
      <Box size={[1.8, 0.08, 0.24]} position={[0, 0, 0.03]} color="#f4f1ea" tex="none" />
      <Box size={[2.3, 0.15, 0.35]} position={[0, -1.02, 0.08]} color="#e9e5dc" tex="none" />
    </group>
  );
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Box size={[width, height, depth]} position={[0, height / 2, 0]} color={color} tex="siding" rep={[width / 6, height / 3]} />
      <Box size={[width + 0.1, 0.4, depth + 0.1]} position={[0, 0.2, 0]} color="#8b8d91" tex="concrete" />
      <mesh geometry={gable} position={[0, height, 0]} rotation={[0, Math.PI / 2, 0]}>
        <meshStandardMaterial color={color} roughness={0.9} map={getTex("siding", [depth / 6, rise / 3])} />
      </mesh>
      {[1, -1].map((side) => (
        <Box
          key={side}
          size={[width + 1.2, 0.3, slope]}
          position={[0, height + rise / 2 + 0.15, (side * depth) / 4]}
          rotation={[side * pitch, 0, 0]}
          color={roof}
          tex="shingle"
          rep={[width / 3, slope / 3]}
        />
      ))}
      <Box size={[width + 1.2, 0.22, 0.4]} position={[0, height + rise + 0.18, 0]} color={roof} tex="none" />
      <Box size={[1.2, 3.2, 1.2]} position={[width / 3, height + rise, -depth / 5]} color="#7d4a3a" tex="brick" />
      {/* Front door with frame, knob and step */}
      <Box size={[2, 3.6, 0.25]} position={[-width / 6, 1.8 + 0.2, depth / 2 + 0.02]} color="#f4f1ea" tex="none" />
      <Box size={[1.6, 3.3, 0.3]} position={[-width / 6, 1.65 + 0.2, depth / 2 + 0.04]} color="#5a3420" tex="wood" />
      <Box size={[0.15, 0.15, 0.2]} position={[-width / 6 + 0.55, 1.8, depth / 2 + 0.24]} color="#d8b85a" metalness={0.8} roughness={0.3} tex="none" />
      <Box size={[3, 0.4, 1.6]} position={[-width / 6, 0.2, depth / 2 + 0.8]} color="#9a9ca0" tex="concrete" />
      {/* Porch light */}
      <Box size={[0.3, 0.45, 0.2]} position={[-width / 6 + 1.3, 3.2, depth / 2 + 0.1]} color="#fff3c4" emissive={lit ? "#ffd98a" : undefined} emissiveIntensity={lit ? 1.6 : 0} />
      {width >= 9 ? (
        <group position={[width / 4.2, 0, depth / 2 + 0.02]}>
          <Box size={[3.6, 3, 0.2]} position={[0, 1.7, 0]} color="#f2f0ea" tex="none" />
          {[0, 1, 2, 3].map((i) => (
            <Box key={i} size={[3.4, 0.06, 0.24]} position={[0, 0.55 + i * 0.75, 0.02]} color="#c9c6bf" tex="none" />
          ))}
        </group>
      ) : null}
      {[-width / 3, width / 3].map((x, i) => win(x, height * 0.72, `u${i}`))}
      {width < 9 ? win(width / 4, height * 0.3, "l") : null}
    </group>
  );
};

export const StreetLamp: React.FC<{ position: [number, number, number]; light?: boolean }> = ({
  position,
  light = false,
}) => (
  <group position={position}>
    <Box size={[0.3, 7, 0.3]} position={[0, 3.5, 0]} color="#1c1c1f" />
    <Box size={[0.8, 0.5, 0.8]} position={[0, 7.1, 0]} color="#fff3c4" emissive="#ffd98a" emissiveIntensity={2} />
    {light ? <pointLight position={[0, 6.5, 0]} intensity={60} distance={22} color="#ffd98a" /> : null}
  </group>
);

export const Car: React.FC<{
  position: [number, number, number];
  color?: string;
  rotationY?: number;
  shiny?: boolean;
}> = ({ position, color = "#3fae5a", rotationY = 0, shiny = false }) => {
  const paint = { color, metalness: shiny ? 0.75 : 0.35, roughness: shiny ? 0.2 : 0.38, tex: "none" as const };
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Box size={[6.4, 1.3, 2.9]} position={[0, 1.15, 0]} round={0.35} {...paint} />
      <Box size={[3.5, 1.15, 2.6]} position={[-0.35, 2.3, 0]} round={0.3} {...paint} />
      <Box size={[3.3, 0.85, 2.66]} position={[-0.35, 2.35, 0]} round={0.25} color="#16202c" roughness={0.08} metalness={0.6} tex="none" />
      <Box size={[6.5, 0.25, 3]} position={[0, 0.55, 0]} round={0.1} color="#1c1c1f" tex="none" />
      {[
        [-2, 1.45],
        [2, 1.45],
        [-2, -1.45],
        [2, -1.45],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0.62, z]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.62, 0.62, 0.5, 20]} />
            <meshStandardMaterial color="#121214" roughness={0.9} />
          </mesh>
          <mesh position={[0, z > 0 ? 0.26 : -0.26, 0]}>
            <cylinderGeometry args={[0.36, 0.36, 0.05, 16]} />
            <meshStandardMaterial color="#c9ccd1" metalness={0.9} roughness={0.25} />
          </mesh>
        </group>
      ))}
      <Box size={[0.1, 0.32, 0.7]} position={[3.2, 1.4, 0.95]} color="#fff8d0" emissive="#fff1a8" emissiveIntensity={2} />
      <Box size={[0.1, 0.32, 0.7]} position={[3.2, 1.4, -0.95]} color="#fff8d0" emissive="#fff1a8" emissiveIntensity={2} />
      <Box size={[0.1, 0.3, 0.6]} position={[-3.2, 1.4, 1]} color="#b3121b" emissive="#ff1a1a" emissiveIntensity={0.8} />
      <Box size={[0.1, 0.3, 0.6]} position={[-3.2, 1.4, -1]} color="#b3121b" emissive="#ff1a1a" emissiveIntensity={0.8} />
    </group>
  );
};

export const Tree: React.FC<{ position: [number, number, number]; s?: number }> = ({ position, s = 1 }) => {
  const clumps: [number, number, number, number][] = [
    [0, 6.2, 0, 2.6],
    [1.5, 5.4, 0.6, 1.9],
    [-1.4, 5.6, -0.5, 2],
    [0.4, 7.6, -0.3, 1.8],
    [-0.5, 5.2, 1.4, 1.7],
  ];
  return (
    <group position={position} scale={s}>
      <mesh position={[0, 2.4, 0]}>
        <cylinderGeometry args={[0.35, 0.55, 4.8, 8]} />
        <meshStandardMaterial color="#5a3d26" roughness={1} map={getTex("wood", [1, 2])} />
      </mesh>
      {clumps.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[i, i * 2, 0]}>
          <icosahedronGeometry args={[r, 1]} />
          <meshStandardMaterial color={i % 2 ? "#2f6b2c" : "#3a7a33"} roughness={0.95} flatShading map={getTex("leaves", [1, 1])} />
        </mesh>
      ))}
    </group>
  );
};

export const Hills: React.FC = () => (
  <group>
    {[-90, -40, 10, 60, 110].map((x, i) => (
      <mesh key={x} position={[x, -8, -120 - (i % 2) * 15]} scale={[40, 22 + (i % 3) * 6, 20]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#1f3a22" roughness={1} />
      </mesh>
    ))}
  </group>
);

/** Colourful party lights strung over a house. */
export const PartyLights: React.FC<{ position: [number, number, number]; time: number; on?: number }> = ({ position, time, on = 1 }) => {
  const frame = time * 10;
  const colors = ["#ff4fd8", "#4fe3ff", "#ffe14f", "#7dff4f", "#ff7a4f"];
  return (
    <group position={position}>
      {Array.from({ length: 14 }, (_, i) => {
        const c = colors[(i + Math.floor(frame / 3)) % colors.length];
        return (
          <mesh key={i} position={[-6.5 + i, 7.6 + Math.sin(i) * 0.3, 4.8]}>
            <sphereGeometry args={[0.28, 8, 8]} />
            <meshStandardMaterial color={on > 0.5 ? c : "#222"} emissive={c} emissiveIntensity={2.5 * on} />
          </mesh>
        );
      })}
      <pointLight position={[0, 5, 8]} intensity={90 * on} distance={26} color={colors[Math.floor(frame / 5) % colors.length]} />
    </group>
  );
};

/** Simple canvas-texture sign, deterministic. */
export const Sign: React.FC<{
  text: string;
  position: [number, number, number];
  size: [number, number];
  color?: string;
  bg?: string;
  glow?: number;
  rotationY?: number;
}> = ({ text, position, size, color = "#ff3b3b", bg = "#120606", glow = 1, rotationY = 0 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = Math.round((1024 * size[1]) / size[0]);
    const g = c.getContext("2d")!;
    g.fillStyle = bg;
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = color;
    g.font = `900 ${Math.round(c.height * 0.62)}px Inter, Arial, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.shadowColor = color;
    g.shadowBlur = 30;
    g.fillText(text, c.width / 2, c.height / 2 + c.height * 0.04);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [text, size, color, bg]);
  return (
    <mesh position={position} rotation={[0, rotationY, 0]}>
      <planeGeometry args={size} />
      <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={glow} toneMapped={false} />
    </mesh>
  );
};
