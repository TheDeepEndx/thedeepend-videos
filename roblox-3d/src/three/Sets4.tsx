import React from "react";
import { Box } from "./Character";

type V3 = [number, number, number];

/** A pet egg (about 1.3 tall at s=1). glow 0..1 lights it up; crack 0..1 grows a zig-zag crack. */
export const Egg: React.FC<{ position: V3; s?: number; glow?: number; crack?: number; color?: string; time?: number }> = ({
  position,
  s = 1,
  glow = 0,
  crack = 0,
  color = "#9a9a96",
  time = 0,
}) => {
  const wobble = glow > 0.3 ? Math.sin(time * 22) * 0.06 * glow : 0;
  const segs = Math.ceil(crack * 6);
  return (
    <group position={position} scale={s} rotation={[0, 0, wobble]}>
      <mesh position={[0, 0.65, 0]} scale={[0.5, 0.66, 0.5]}>
        <sphereGeometry args={[1, 24, 18]} />
        <meshStandardMaterial
          color={glow > 0 ? "#cfe9b0" : color}
          emissive="#9dff6a"
          emissiveIntensity={glow * 1.4}
          roughness={0.55}
        />
      </mesh>
      {Array.from({ length: segs }, (_, i) => (
        <Box
          key={i}
          size={[0.05, 0.24, 0.05]}
          position={[(i % 2 ? 0.05 : -0.05), 1.15 - i * 0.18, 0.49 - Math.abs(0.65 - (1.15 - i * 0.18)) * 0.12]}
          rotation={[0, 0, i % 2 ? 0.6 : -0.6]}
          color="#1d2a12"
          tex="none"
        />
      ))}
      {glow > 0 ? <pointLight position={[0, 0.8, 0.6]} intensity={14 * glow * s} distance={6 * s} color="#a8ff7a" /> : null}
    </group>
  );
};

/**
 * A blocky green dinosaur ("Pickles"). About 3.6 tall at s=1, faces +z.
 * roar 0..1 opens the jaw, sit 0..1 lowers it onto its haunches, walk animates the legs.
 */
export const Dino: React.FC<{ position: V3; rotationY?: number; s?: number; time?: number; roar?: number; sit?: number; walk?: number }> = ({
  position,
  rotationY = 0,
  s = 1,
  time = 0,
  roar = 0,
  sit = 0,
  walk = 0,
}) => {
  const g = "#4caf50";
  const dark = "#2f7a34";
  const belly = "#c5e89a";
  const tail = Math.sin(time * 3) * 0.25;
  const step = Math.sin(walk) * 0.5;
  const breathe = Math.sin(time * 2.2) * 0.03;
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={s}>
      <group position={[0, -sit * 0.55, 0]} rotation={[-sit * 0.35, 0, 0]}>
        {/* body */}
        <Box size={[1.5, 1.5, 2.2]} position={[0, 1.9 + breathe, 0]} color={g} round={0.2} />
        <Box size={[1.1, 1.1, 0.2]} position={[0, 1.8, 1.02]} color={belly} tex="none" />
        {/* back spikes */}
        {[-0.7, -0.2, 0.3, 0.8].map((z, i) => (
          <Box key={z} size={[0.18, 0.35 - i * 0.03, 0.3]} position={[0, 2.8, z]} rotation={[0.3, 0, 0]} color="#ff9f2a" tex="none" />
        ))}
        {/* neck + head */}
        <Box size={[0.8, 1.1, 0.8]} position={[0, 2.9, 0.8]} color={g} round={0.15} />
        <group position={[0, 3.5, 1.25]}>
          <Box size={[1.0, 0.75, 1.2]} position={[0, 0.1, 0.1]} color={g} round={0.15} />
          <Box size={[0.9, 0.18, 0.9]} position={[0, -0.32 - roar * 0.25, 0.25]} rotation={[roar * 0.5, 0, 0]} color={dark} round={0.06} />
          {roar > 0.2 ? <Box size={[0.75, 0.25 * roar, 0.6]} position={[0, -0.28, 0.3]} color="#b3263a" tex="none" /> : null}
          {[-0.28, 0.28].map((x) => (
            <group key={x}>
              <Box size={[0.24, 0.26, 0.05]} position={[x, 0.25, 0.71]} color="#ffffff" tex="none" />
              <Box size={[0.12, 0.16, 0.05]} position={[x, 0.23, 0.74]} color="#111111" tex="none" />
            </group>
          ))}
          <Box size={[0.08, 0.06, 0.04]} position={[-0.18, -0.05, 0.72]} color="#163b19" tex="none" />
          <Box size={[0.08, 0.06, 0.04]} position={[0.18, -0.05, 0.72]} color="#163b19" tex="none" />
        </group>
        {/* tiny arms */}
        {[-0.62, 0.62].map((x) => (
          <Box key={x} size={[0.22, 0.5, 0.22]} position={[x, 2.0, 1.0]} rotation={[-0.8, 0, 0]} color={dark} tex="none" />
        ))}
        {/* tail */}
        <group position={[0, 1.8, -1.0]} rotation={[0.35 - sit * 0.3, tail, 0]}>
          <Box size={[0.9, 0.8, 1.3]} position={[0, 0, -0.55]} color={g} round={0.12} />
          <Box size={[0.55, 0.5, 1.2]} position={[0, -0.12, -1.6]} color={g} round={0.1} />
          <Box size={[0.3, 0.3, 0.9]} position={[0, -0.22, -2.5]} color={dark} round={0.08} />
        </group>
      </group>
      {/* legs */}
      {[-0.5, 0.5].map((x, i) => (
        <group key={x} position={[x, 1.2 - sit * 0.4, 0]} rotation={[(i ? step : -step) - sit * 1.2, 0, 0]}>
          <Box size={[0.55, 1.2, 0.7]} position={[0, -0.6, 0]} color={dark} round={0.1} />
          <Box size={[0.6, 0.2, 0.9]} position={[0, -1.15, 0.15]} color={dark} tex="none" />
        </group>
      ))}
    </group>
  );
};

/** Tiny dinosaur footprint decal on the floor. */
export const Footprint: React.FC<{ position: V3; rotationY?: number }> = ({ position, rotationY = 0 }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <Box size={[0.22, 0.02, 0.26]} color="#3f8f43" tex="none" />
    {[-0.09, 0, 0.09].map((x) => (
      <Box key={x} size={[0.05, 0.02, 0.12]} position={[x, 0, 0.18]} color="#3f8f43" tex="none" />
    ))}
  </group>
);

/** A barred cage (6 wide, 6 tall). open 0..1 swings the front door. */
export const Cage: React.FC<{ position: V3; open?: number; rotationY?: number }> = ({ position, open = 0, rotationY = 0 }) => {
  const bar = { color: "#3a3d44", metalness: 0.7, roughness: 0.35, tex: "none" as const };
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Box size={[6.4, 0.4, 6.4]} position={[0, 0.2, 0]} {...bar} />
      <Box size={[6.4, 0.3, 6.4]} position={[0, 6.2, 0]} {...bar} />
      {Array.from({ length: 9 }, (_, i) => -3 + i * 0.75).map((x) => (
        <group key={x}>
          <Box size={[0.12, 6, 0.12]} position={[x, 3.2, -3.1]} {...bar} />
          <Box size={[0.12, 6, 0.12]} position={[-3.1, 3.2, x]} {...bar} />
          <Box size={[0.12, 6, 0.12]} position={[3.1, 3.2, x]} {...bar} />
        </group>
      ))}
      <group position={[-3.1, 0, 3.1]} rotation={[0, -open * 1.6, 0]}>
        {Array.from({ length: 9 }, (_, i) => i * 0.75).map((x) => (
          <Box key={x} size={[0.12, 6, 0.12]} position={[x, 3.2, 0]} {...bar} />
        ))}
        <Box size={[6.2, 0.2, 0.16]} position={[3.1, 3.2, 0]} {...bar} />
      </group>
    </group>
  );
};

/** Big box truck, faces +x. */
export const Truck: React.FC<{ position: V3; rotationY?: number; text?: string }> = ({ position, rotationY = 0 }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <Box size={[12, 6.5, 5]} position={[-2, 4.3, 0]} color="#1b1d22" metalness={0.3} roughness={0.5} tex="none" />
    <Box size={[3.6, 4.2, 4.8]} position={[5.8, 3.1, 0]} color="#2a2d34" metalness={0.4} roughness={0.4} tex="none" />
    <Box size={[0.1, 1.8, 4]} position={[7.62, 3.9, 0]} color="#9ec9ff" emissive="#6fa8ff" emissiveIntensity={0.25} tex="none" />
    {[-6, -2, 5.6].map((x) =>
      [-2.5, 2.5].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 0.9, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.9, 0.9, 0.6, 16]} />
          <meshStandardMaterial color="#111" roughness={0.9} />
        </mesh>
      )),
    )}
    <pointLight position={[8.2, 2.4, 0]} intensity={40} distance={18} color="#fff2c0" />
  </group>
);

/** Step ladder, 6 tall. tip 0..1 tips it over sideways. */
export const Ladder: React.FC<{ position: V3; rotationY?: number; tip?: number }> = ({ position, rotationY = 0, tip = 0 }) => (
  <group position={position} rotation={[0, rotationY, tip * 1.45]}>
    {[-0.8, 0.8].map((x) => (
      <Box key={x} size={[0.16, 6.2, 0.16]} position={[x, 3.1, 0]} color="#c9ccd2" metalness={0.6} roughness={0.35} tex="none" />
    ))}
    {[0.9, 2.1, 3.3, 4.5, 5.7].map((y) => (
      <Box key={y} size={[1.6, 0.12, 0.5]} position={[0, y, 0]} color="#b0b4bb" metalness={0.6} roughness={0.35} tex="none" />
    ))}
  </group>
);

/** Brown teddy bear (about 1.2 tall). */
export const Teddy: React.FC<{ position: V3; s?: number; rotationY?: number }> = ({ position, s = 1, rotationY = 0 }) => {
  const fur = "#9a6a3c";
  return (
    <group position={position} scale={s} rotation={[0, rotationY, 0]}>
      <Box size={[0.6, 0.6, 0.45]} position={[0, 0.35, 0]} color={fur} round={0.15} />
      <Box size={[0.5, 0.45, 0.42]} position={[0, 0.9, 0]} color={fur} round={0.15} />
      {[-0.2, 0.2].map((x) => (
        <Box key={x} size={[0.16, 0.16, 0.1]} position={[x, 1.15, 0]} color={fur} round={0.05} />
      ))}
      <Box size={[0.2, 0.14, 0.06]} position={[0, 0.82, 0.22]} color="#d9b48a" tex="none" />
      {[-0.11, 0.11].map((x) => (
        <Box key={x} size={[0.06, 0.06, 0.03]} position={[x, 0.97, 0.22]} color="#111" tex="none" />
      ))}
    </group>
  );
};

/** Blue-and-white vase. */
export const Vase: React.FC<{ position: V3; s?: number; tilt?: number }> = ({ position, s = 1, tilt = 0 }) => (
  <group position={position} scale={s} rotation={[tilt, 0, tilt * 0.6]}>
    <mesh position={[0, 0.6, 0]}>
      <cylinderGeometry args={[0.28, 0.4, 1.2, 16]} />
      <meshStandardMaterial color="#2d5fbf" roughness={0.25} metalness={0.1} />
    </mesh>
    <mesh position={[0, 1.3, 0]}>
      <cylinderGeometry args={[0.32, 0.22, 0.3, 16]} />
      <meshStandardMaterial color="#f2f2f2" roughness={0.25} />
    </mesh>
  </group>
);

/** Pizza on a plate; burnt 0..1. */
export const Pizza: React.FC<{ position: V3; burnt?: number }> = ({ position, burnt = 0 }) => (
  <group position={position}>
    <mesh>
      <cylinderGeometry args={[0.9, 0.9, 0.08, 20]} />
      <meshStandardMaterial color={burnt > 0.5 ? "#1a1410" : "#e7a43a"} roughness={0.9} />
    </mesh>
    {burnt < 0.5
      ? [
          [0.3, 0.2],
          [-0.35, 0.1],
          [0.05, -0.4],
          [-0.1, 0.45],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.06, z]}>
            <cylinderGeometry args={[0.13, 0.13, 0.04, 12]} />
            <meshStandardMaterial color="#b3262f" />
          </mesh>
        ))
      : null}
  </group>
);

/** Ice cream cone. */
export const IceCream: React.FC<{ position: V3; s?: number }> = ({ position, s = 1 }) => (
  <group position={position} scale={s}>
    <mesh position={[0, 0.35, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[0.25, 0.7, 12]} />
      <meshStandardMaterial color="#d9a35a" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.8, 0]}>
      <sphereGeometry args={[0.3, 14, 10]} />
      <meshStandardMaterial color="#ffb3d6" roughness={0.6} />
    </mesh>
  </group>
);
