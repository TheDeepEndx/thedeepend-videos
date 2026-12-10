import React, { useMemo } from "react";
import * as THREE from "three";
import { Box } from "./Character";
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
  tint = "#8fa6ff",
}) => (
  <>
    <ambientLight intensity={0.55 * intensity} color="#6f7fb8" />
    <hemisphereLight args={["#7d8fd0", "#1d2a1a", 0.6 * intensity]} />
    <directionalLight position={[-20, 40, 15]} intensity={1.1 * intensity} color={tint} />
  </>
);

export const Ground: React.FC<{ color?: string; size?: number }> = ({
  color = "#2f5a2a",
  size = 400,
}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
    <planeGeometry args={[size, size]} />
    <meshStandardMaterial color={color} roughness={1} />
  </mesh>
);

/** A road running along the x axis at z. */
export const Road: React.FC<{ z?: number; length?: number }> = ({ z = 0, length = 300 }) => {
  const dashes = useMemo(() => Array.from({ length: Math.floor(length / 8) }, (_, i) => -length / 2 + i * 8), [length]);
  return (
    <group position={[0, 0, z]}>
      <Box size={[length, 0.05, 12]} position={[0, 0.02, 0]} color="#34363b" roughness={0.95} />
      {dashes.map((x) => (
        <Box key={x} size={[3, 0.06, 0.35]} position={[x, 0.05, 0]} color="#e3b62b" />
      ))}
      <Box size={[length, 0.35, 4]} position={[0, 0.17, 8]} color="#8d8f94" />
      <Box size={[length, 0.35, 4]} position={[0, 0.17, -8]} color="#8d8f94" />
    </group>
  );
};

export const House: React.FC<{
  position: [number, number, number];
  color?: string;
  roof?: string;
  width?: number;
  depth?: number;
  height?: number;
  lit?: boolean;
  rotationY?: number;
}> = ({ position, color = "#b9a27c", roof = "#5b2e2a", width = 10, depth = 9, height = 7, lit = true, rotationY = 0 }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <Box size={[width, height, depth]} position={[0, height / 2, 0]} color={color} />
    <mesh position={[0, height + 2.2, 0]} rotation={[0, Math.PI / 4, 0]} scale={[width / 7, 1, depth / 7]}>
      <coneGeometry args={[5.2, 4.4, 4]} />
      <meshStandardMaterial color={roof} roughness={0.9} />
    </mesh>
    <Box size={[1.6, 3, 0.2]} position={[0, 1.5, depth / 2 + 0.05]} color="#4a2e1c" />
    {[-width / 3, width / 3].map((x) => (
      <Box
        key={x}
        size={[1.8, 1.6, 0.15]}
        position={[x, height * 0.62, depth / 2 + 0.06]}
        color={lit ? "#ffd27a" : "#22283a"}
        emissive={lit ? "#ffb347" : undefined}
        emissiveIntensity={lit ? 1.2 : 0}
      />
    ))}
  </group>
);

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
}> = ({ position, color = "#3fae5a", rotationY = 0, shiny = false }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <Box size={[6.4, 1.4, 3]} position={[0, 1.2, 0]} color={color} metalness={shiny ? 0.7 : 0.1} roughness={shiny ? 0.25 : 0.7} />
    <Box size={[3.4, 1.2, 2.7]} position={[-0.3, 2.45, 0]} color={color} metalness={shiny ? 0.7 : 0.1} roughness={shiny ? 0.25 : 0.7} />
    <Box size={[3.2, 0.9, 2.75]} position={[-0.3, 2.5, 0]} color="#1a2433" roughness={0.1} metalness={0.5} />
    {[
      [-2, 1.5],
      [2, 1.5],
      [-2, -1.5],
      [2, -1.5],
    ].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.6, z]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 0.5, 14]} />
        <meshStandardMaterial color="#111" />
      </mesh>
    ))}
    <Box size={[0.1, 0.4, 0.7]} position={[3.22, 1.4, 0.9]} color="#fff8d0" emissive="#fff1a8" emissiveIntensity={2} />
    <Box size={[0.1, 0.4, 0.7]} position={[3.22, 1.4, -0.9]} color="#fff8d0" emissive="#fff1a8" emissiveIntensity={2} />
  </group>
);

export const Tree: React.FC<{ position: [number, number, number]; s?: number }> = ({ position, s = 1 }) => (
  <group position={position} scale={s}>
    <Box size={[0.8, 4, 0.8]} position={[0, 2, 0]} color="#4a3020" />
    <Box size={[4, 3.4, 4]} position={[0, 5.4, 0]} color="#244d26" />
    <Box size={[2.8, 2, 2.8]} position={[0, 7.6, 0]} color="#2b5c2d" />
  </group>
);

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
