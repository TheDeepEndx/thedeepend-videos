import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { getTex } from "./textures";

export type Face = "smile" | "grin" | "wink" | "neutral" | "frown" | "shock" | "evil" | "sad" | "blank";
export type Hair = "bacon" | "slick" | "long" | "spiky" | "none";

export type Look = {
  skin?: string;
  shirt?: string;
  pants?: string;
  hair?: Hair;
  hairColor?: string;
  cap?: string;
  print?: string;
  printColor?: string;
  hoodie?: boolean;
  /** Second shirt colour: vertical jersey stripes on the torso. */
  stripes?: string;
  /** Sleeve cuff colour. */
  cuff?: string;
  /** Jersey back: name and number. */
  backName?: string;
  backNumber?: string;
  backColor?: string;
  /** Track pants: side stripe colour (pants use a smooth fabric). */
  pantStripe?: string;
  shoes?: string;
  crown?: boolean;
  shades?: boolean;
  name?: string;
  nameColor?: string;
};

export type Pose = {
  position?: [number, number, number];
  rotationY?: number;
  face?: Face;
  walk?: number;
  walkAmount?: number;
  run?: boolean;
  time?: number;
  rightArmUp?: number;
  leftArmUp?: number;
  armsForward?: number;
  armsOut?: number;
  headTilt?: number;
  headTurn?: number;
  laugh?: number;
  glowEyes?: number;
  scale?: number;
  lift?: number;
  phone?: boolean;
  ghost?: number;
  frozen?: boolean;
};

export type CharacterProps = Look & Pose;

const roundCache = new Map<string, THREE.BufferGeometry>();
const roundedGeo = (size: [number, number, number], radius: number) => {
  const key = `${size.join(",")}:${radius}`;
  let g = roundCache.get(key);
  if (!g) {
    const r = Math.min(radius, Math.min(...size) / 2 - 0.001);
    g = new RoundedBoxGeometry(size[0], size[1], size[2], 2, Math.max(0.001, r));
    roundCache.set(key, g);
  }
  return g;
};

export const Box: React.FC<{
  size: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  roughness?: number;
  metalness?: number;
  opacity?: number;
  /** Surface texture kind (see textures.ts); "none" for a flat colour. */
  tex?: string;
  /** Texture repeats; defaults to one per face. */
  rep?: [number, number];
  /** Bevel radius for a softer, Roblox-like part edge. */
  round?: number;
}> = ({ size, position, rotation, color, emissive, emissiveIntensity, roughness = 0.85, metalness = 0, opacity, tex, rep, round }) => {
  const glowing = !!emissive && (emissiveIntensity ?? 0) > 0;
  const big = Math.max(...size) > 14;
  const kind = tex ?? (glowing || big ? "none" : "part");
  const map = kind === "none" ? null : getTex(kind, rep ?? [1, 1]);
  return (
    <mesh position={position} rotation={rotation} geometry={round ? roundedGeo(size, round) : undefined}>
      {round ? null : <boxGeometry args={size} />}
      <meshStandardMaterial
        color={color}
        map={map}
        emissive={emissive ?? "#000000"}
        emissiveIntensity={emissiveIntensity ?? 0}
        roughness={roughness}
        metalness={metalness}
        transparent={opacity !== undefined && opacity < 1}
        opacity={opacity ?? 1}
      />
    </mesh>
  );
};

/** Text on a transparent plane (hoodie prints, name tags, signs). */
export const TextPlane: React.FC<{
  text: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  width: number;
  height: number;
  color?: string;
  stroke?: string;
  font?: string;
  glow?: boolean;
  bg?: string;
}> = ({ text, position, rotation, width, height, color = "#ffffff", stroke, font = "900", glow = false, bg }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = Math.max(32, Math.round((512 * height) / width));
    const g = c.getContext("2d")!;
    if (bg) {
      g.fillStyle = bg;
      g.fillRect(0, 0, c.width, c.height);
    }
    const lines = text.split("\n");
    let size = (c.height * 0.72) / lines.length;
    const setFont = () => (g.font = `${font} ${size}px Inter, Arial, sans-serif, "Noto Color Emoji"`);
    setFont();
    const widest = () => Math.max(...lines.map((l) => g.measureText(l).width));
    while (widest() > c.width * 0.92 && size > 8) {
      size -= 2;
      setFont();
    }
    g.textAlign = "center";
    g.textBaseline = "middle";
    lines.forEach((l, i) => {
      const y = c.height / 2 + (i - (lines.length - 1) / 2) * size * 1.15;
      if (stroke) {
        g.lineWidth = size * 0.18;
        g.strokeStyle = stroke;
        g.lineJoin = "round";
        g.strokeText(l, c.width / 2, y);
      }
      g.fillStyle = color;
      g.fillText(l, c.width / 2, y);
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [text, width, height, color, stroke, font, bg]);
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height]} />
      {glow ? (
        <meshBasicMaterial map={tex} transparent={!bg} toneMapped={false} depthWrite={!!bg} fog={false} />
      ) : (
        <meshStandardMaterial map={tex} transparent={!bg} roughness={0.9} depthWrite={!!bg} />
      )}
    </mesh>
  );
};

const INK = "#121212";

const FaceFeatures: React.FC<{ face: Face; glow: number; blink: boolean }> = ({ face, glow, blink }) => {
  const z = 0.605;
  const eyeColor = glow > 0 ? "#ff1a1a" : INK;
  const eyeH = blink ? 0.03 : face === "shock" ? 0.26 : 0.2;
  const eyeE = glow > 0 ? { emissive: "#ff0000", emissiveIntensity: glow * 3 } : {};
  if (face === "blank") return null;
  const leftEye =
    face === "wink" ? (
      <>
        <Box size={[0.17, 0.05, 0.02]} position={[-0.24, 0.13, z]} rotation={[0, 0, 0.45]} color={INK} />
        <Box size={[0.17, 0.05, 0.02]} position={[-0.24, 0.06, z]} rotation={[0, 0, -0.45]} color={INK} />
      </>
    ) : (
      <Box size={[0.13, eyeH, 0.02]} position={[-0.22, 0.1, z]} color={eyeColor} {...eyeE} />
    );
  let mouth: React.ReactNode = null;
  switch (face) {
    case "smile":
      mouth = (
        <>
          <Box size={[0.34, 0.06, 0.02]} position={[0, -0.22, z]} color={INK} />
          <Box size={[0.07, 0.07, 0.02]} position={[-0.2, -0.17, z]} color={INK} />
          <Box size={[0.07, 0.07, 0.02]} position={[0.2, -0.17, z]} color={INK} />
        </>
      );
      break;
    case "grin":
    case "wink":
      mouth = (
        <>
          <Box size={[0.46, 0.22, 0.02]} position={[0, -0.21, z]} color="#3a0f0f" />
          <Box size={[0.42, 0.07, 0.025]} position={[0, -0.13, z]} color="#ffffff" />
          <Box size={[0.24, 0.07, 0.025]} position={[0, -0.28, z]} color="#e0566b" />
        </>
      );
      break;
    case "neutral":
      mouth = <Box size={[0.3, 0.05, 0.02]} position={[0, -0.22, z]} color={INK} />;
      break;
    case "sad":
    case "frown":
      mouth = (
        <>
          <Box size={[0.3, 0.05, 0.02]} position={[0, -0.22, z]} color={INK} />
          <Box size={[0.07, 0.07, 0.02]} position={[-0.17, -0.27, z]} color={INK} />
          <Box size={[0.07, 0.07, 0.02]} position={[0.17, -0.27, z]} color={INK} />
          <Box size={[0.2, 0.05, 0.02]} position={[-0.22, 0.27, z]} rotation={[0, 0, face === "frown" ? -0.35 : 0.35]} color={INK} />
          <Box size={[0.2, 0.05, 0.02]} position={[0.22, 0.27, z]} rotation={[0, 0, face === "frown" ? 0.35 : -0.35]} color={INK} />
          {face === "sad" ? <Box size={[0.05, 0.12, 0.02]} position={[0.26, -0.04, z]} color="#5fb6ff" /> : null}
        </>
      );
      break;
    case "shock":
      mouth = <Box size={[0.18, 0.24, 0.02]} position={[0, -0.24, z]} color="#3a0f0f" />;
      break;
    case "evil":
      mouth = (
        <>
          <Box size={[0.4, 0.05, 0.02]} position={[0, -0.22, z]} color={INK} />
          <Box size={[0.07, 0.07, 0.02]} position={[0.22, -0.17, z]} color={INK} />
          <Box size={[0.22, 0.05, 0.02]} position={[-0.22, 0.27, z]} rotation={[0, 0, -0.45]} color={INK} />
          <Box size={[0.22, 0.05, 0.02]} position={[0.22, 0.27, z]} rotation={[0, 0, 0.45]} color={INK} />
        </>
      );
      break;
  }
  return (
    <>
      {leftEye}
      <Box size={[0.13, eyeH, 0.02]} position={[0.22, 0.1, z]} color={eyeColor} {...eyeE} />
      {mouth}
    </>
  );
};

const HairMesh: React.FC<{ hair: Hair; color?: string }> = ({ hair, color }) => {
  if (hair === "bacon") {
    return (
      <group position={[0, 0.62, 0]}>
        {[-0.42, -0.21, 0, 0.21, 0.42].map((x, i) => (
          <group key={i} position={[x, 0, 0]}>
            <Box size={[0.2, 0.12, 1.28]} position={[0, 0.02 + (i % 2) * 0.06, 0]} color={i % 2 ? "#6e3b1c" : "#8a4b24"} />
            <Box size={[0.2, 0.06, 1.3]} position={[0, 0.1 + (i % 2) * 0.06, 0]} color="#b86b3a" />
          </group>
        ))}
        <Box size={[1.28, 0.42, 0.14]} position={[0, -0.18, -0.6]} color="#6e3b1c" />
      </group>
    );
  }
  if (hair === "slick") {
    const c = color ?? "#141414";
    return (
      <group position={[0, 0.58, 0]}>
        <Box size={[1.28, 0.22, 1.28]} position={[0, 0.06, -0.02]} color={c} roughness={0.3} />
        <Box size={[1.28, 0.5, 0.16]} position={[0, -0.2, -0.6]} color={c} roughness={0.3} />
        <Box size={[0.5, 0.14, 0.5]} position={[0.3, 0.2, 0.25]} rotation={[0, 0.4, 0]} color={c} roughness={0.3} />
      </group>
    );
  }
  if (hair === "long") {
    const c = color ?? "#3b2314";
    return (
      <group position={[0, 0.5, 0]}>
        <Box size={[1.32, 0.3, 1.32]} position={[0, 0.16, 0]} color={c} />
        <Box size={[1.32, 1.6, 0.24]} position={[0, -0.6, -0.56]} color={c} />
        <Box size={[0.2, 1.2, 1.1]} position={[-0.6, -0.42, -0.08]} color={c} />
        <Box size={[0.2, 1.2, 1.1]} position={[0.6, -0.42, -0.08]} color={c} />
        <Box size={[1.32, 0.22, 0.2]} position={[0, -0.04, 0.58]} color={c} />
      </group>
    );
  }
  if (hair === "spiky") {
    const c = color ?? "#f2d13a";
    return (
      <group position={[0, 0.62, 0]}>
        <Box size={[1.26, 0.2, 1.26]} color={c} />
        {[-0.4, 0, 0.4].flatMap((x) =>
          [-0.35, 0.3].map((z) => <Box key={`${x}${z}`} size={[0.3, 0.42, 0.3]} position={[x, 0.24, z]} rotation={[z * 0.6, 0, x * 0.6]} color={c} />),
        )}
      </group>
    );
  }
  return null;
};

const Cap: React.FC<{ color: string }> = ({ color }) => (
  <group position={[0, 0.5, 0]}>
    <Box size={[1.3, 0.45, 1.3]} position={[0, 0.18, 0]} color={color} />
    <Box size={[1.1, 0.12, 0.6]} position={[0, -0.02, 0.85]} color={color} />
    <Box size={[0.2, 0.2, 0.04]} position={[0, 0.22, 0.66]} rotation={[0, 0, Math.PI / 4]} color="#f5d33a" />
    <Box size={[0.2, 0.2, 0.04]} position={[0, 0.22, 0.665]} color="#f5d33a" />
  </group>
);

const Crown: React.FC = () => (
  <group position={[0, 0.98, 0]}>
    <Box size={[0.95, 0.22, 0.95]} color="#f5c518" emissive="#a86f00" emissiveIntensity={0.4} metalness={0.8} roughness={0.25} />
    {[-0.36, 0, 0.36].map((x) => (
      <Box key={x} size={[0.18, 0.26, 0.18]} position={[x, 0.24, 0.38]} color="#f5c518" emissive="#a86f00" emissiveIntensity={0.4} metalness={0.8} roughness={0.25} />
    ))}
    <Box size={[0.14, 0.14, 0.05]} position={[0, 0, 0.49]} color="#e0115f" emissive="#e0115f" emissiveIntensity={0.6} />
  </group>
);

export const Character: React.FC<CharacterProps> = (p) => {
  const {
    position = [0, 0, 0],
    rotationY = 0,
    skin = "#f2c79b",
    shirt = "#2f6fd6",
    pants = "#2c3e66",
    hair = "none",
    hairColor,
    face = "smile",
    walk = 0,
    walkAmount = 0,
    run = false,
    time = 0,
    rightArmUp = 0,
    leftArmUp = 0,
    armsForward = 0,
    armsOut = 0,
    headTilt = 0,
    headTurn = 0,
    laugh = 0,
    glowEyes = 0,
    scale = 1,
    lift = 0,
    crown = false,
    shades = false,
    cap,
    print,
    printColor = "#f5d33a",
    hoodie = false,
    stripes,
    cuff,
    backName,
    backNumber,
    backColor = "#e8c25a",
    pantStripe,
    shoes = "#1b1b1f",
    name,
    nameColor = "#ffffff",
    phone = false,
    ghost = 0,
    frozen = false,
  } = p;

  const t = frozen ? 0 : time;
  const wa = frozen ? 0 : walkAmount;
  const amp = (run ? 0.95 : 0.6) * wa;
  const legSwing = Math.sin(walk) * amp;
  const armSwing = Math.sin(walk) * amp * (run ? 1.1 : 0.85);
  // Two smooth bobs per stride (1 - cos shape, no hop).
  const bob = ((1 - Math.cos(walk * 2)) / 2) * (run ? 0.22 : 0.1) * wa;
  const lean = (run ? 0.22 : 0.05) * wa;
  const sway = Math.sin(walk) * 0.05 * wa;
  const twist = Math.sin(walk) * (run ? 0.12 : 0.06) * wa;

  const idle = 1 - wa;
  const breathe = Math.sin(t * 2.2) * 0.03 * idle;
  const idleArm = Math.sin(t * 1.6) * 0.05 * idle;
  const laughShake = laugh * Math.sin(t * 28) * 0.06;
  const laughLean = laugh * (-0.18 + Math.sin(t * 14) * 0.05);
  const runArms = run ? -0.25 * wa : 0;

  const leftArmX = armSwing - armsForward * 1.35 - leftArmUp * 2.8 + idleArm + runArms;
  const rightArmX = -armSwing - armsForward * 1.35 - rightArmUp * 2.8 - idleArm - (phone ? 1.1 : 0) + runArms;
  const blink = !frozen && Math.floor(t * 10) % 37 === 0;
  const opacity = ghost > 0 ? 1 - ghost * 0.6 : undefined;
  const sk = skin;

  return (
    <group position={[position[0], position[1] + bob + lift, position[2]]} rotation={[0, rotationY, 0]} scale={scale}>
      <group position={[-0.5, 2, 0]} rotation={[-legSwing, 0, 0]}>
        <Box size={[0.98, 2, 1]} position={[0, -1, 0]} color={pants} opacity={opacity} tex={pantStripe ? "shirt" : "jeans"} round={0.07} />
        {pantStripe
          ? [-0.06, 0.08].map((z) => <Box key={z} size={[0.03, 1.7, 0.06]} position={[-0.5, -0.95, z]} color={pantStripe} tex="none" />)
          : null}
        <Box size={[1.04, 0.3, 1.06]} position={[0, -1.87, 0.03]} color={shoes} opacity={opacity} tex="shoe" round={0.06} />
      </group>
      <group position={[0.5, 2, 0]} rotation={[legSwing, 0, 0]}>
        <Box size={[0.98, 2, 1]} position={[0, -1, 0]} color={pants} opacity={opacity} tex={pantStripe ? "shirt" : "jeans"} round={0.07} />
        {pantStripe
          ? [-0.06, 0.08].map((z) => <Box key={z} size={[0.03, 1.7, 0.06]} position={[0.5, -0.95, z]} color={pantStripe} tex="none" />)
          : null}
        <Box size={[1.04, 0.3, 1.06]} position={[0, -1.87, 0.03]} color={shoes} opacity={opacity} tex="shoe" round={0.06} />
      </group>
      <group position={[0, 2, 0]} rotation={[lean + laughLean, twist, sway + laughShake]} scale={[1, 1 + breathe, 1]}>
        <Box size={[2, 2, 1]} position={[0, 1, 0]} color={shirt} opacity={opacity} tex="shirt" round={0.08} />
        {hoodie ? (
          <>
            <Box size={[0.08, 0.6, 0.02]} position={[-0.25, 1.55, 0.51]} color="#f5d33a" />
            <Box size={[0.08, 0.6, 0.02]} position={[0.25, 1.55, 0.51]} color="#f5d33a" />
            <Box size={[1.7, 0.45, 0.85]} position={[0, 2.1, -0.18]} color={shirt} />
          </>
        ) : null}
        {stripes
          ? [-0.62, 0, 0.62].flatMap((x) => [
              <Box key={`f${x}`} size={[0.3, 1.96, 0.02]} position={[x, 1, 0.515]} color={stripes} tex="none" />,
              <Box key={`b${x}`} size={[0.3, 1.96, 0.02]} position={[x, 1, -0.515]} color={stripes} tex="none" />,
            ])
          : null}
        {backName ? <TextPlane text={backName} position={[0, 1.62, -0.53]} rotation={[0, Math.PI, 0]} width={1.7} height={0.36} color={backColor} font="900" /> : null}
        {backNumber ? <TextPlane text={backNumber} position={[0, 0.85, -0.53]} rotation={[0, Math.PI, 0]} width={1.4} height={0.95} color={backColor} font="900" /> : null}
        {print ? <TextPlane text={print} position={[0, 0.8, 0.515]} width={1.85} height={0.42} color={printColor} font="italic 900" /> : null}
        <group position={[-1.5, 1.9, 0]} rotation={[leftArmX, 0, -0.04 - armsOut * 1.25]}>
          <Box size={[0.98, 1.6, 1]} position={[0, -0.7, 0]} color={shirt} opacity={opacity} tex="shirt" round={0.07} />
          <Box size={[0.9, 0.42, 0.92]} position={[0, -1.705, 0]} color={sk} opacity={opacity} tex="skin" round={0.07} />
          {cuff ? <Box size={[1.0, 0.16, 1.02]} position={[0, -1.36, 0]} color={cuff} tex="none" /> : null}
        </group>
        <group position={[1.5, 1.9, 0]} rotation={[rightArmX, 0, 0.04 + rightArmUp * 0.15 + armsOut * 1.25]}>
          <Box size={[0.98, 1.6, 1]} position={[0, -0.7, 0]} color={shirt} opacity={opacity} tex="shirt" round={0.07} />
          <Box size={[0.9, 0.42, 0.92]} position={[0, -1.705, 0]} color={sk} opacity={opacity} tex="skin" round={0.07} />
          {cuff ? <Box size={[1.0, 0.16, 1.02]} position={[0, -1.36, 0]} color={cuff} tex="none" /> : null}
          {phone ? (
            <group position={[0, -1.95, 0.3]} rotation={[1.1, 0, 0]}>
              <Box size={[0.75, 1.2, 0.12]} color="#111" />
              <Box size={[0.65, 1.05, 0.02]} position={[0, 0, 0.07]} color="#7fd1ff" emissive="#4fb3ff" emissiveIntensity={1.4} />
            </group>
          ) : null}
        </group>
        <group position={[0, 2.62, 0]} rotation={[headTilt, headTurn, 0]}>
          <Box size={[1.2, 1.2, 1.2]} color={sk} opacity={opacity} tex="skin" round={0.22} />
          <FaceFeatures face={face} glow={glowEyes} blink={blink} />
          <HairMesh hair={cap ? "none" : hair} color={hairColor} />
          {cap ? <Cap color={cap} /> : null}
          {crown ? <Crown /> : null}
          {shades ? (
            <>
              <Box size={[1.24, 0.08, 0.04]} position={[0, 0.16, 0.62]} color="#050505" roughness={0.2} />
              <Box size={[0.42, 0.26, 0.05]} position={[-0.25, 0.08, 0.63]} color="#050505" roughness={0.1} metalness={0.6} />
              <Box size={[0.42, 0.26, 0.05]} position={[0.25, 0.08, 0.63]} color="#050505" roughness={0.1} metalness={0.6} />
            </>
          ) : null}
        </group>
        {name ? <TextPlane text={name} position={[0, 4.2, 0]} width={3.6} height={0.6} color={nameColor} stroke="#000000" glow /> : null}
      </group>
      {frozen ? (
        <mesh position={[0, 2.7, 0]}>
          <boxGeometry args={[3.6, 5.8, 1.8]} />
          <meshStandardMaterial color="#bfe8ff" transparent opacity={0.3} roughness={0.1} metalness={0.2} emissive="#5fb6ff" emissiveIntensity={0.35} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
};

export const Dog: React.FC<{ position?: [number, number, number]; rotationY?: number; time?: number; scale?: number; fur?: string }> = ({
  position = [0, 0, 0],
  rotationY = 0,
  time = 0,
  scale = 1,
  fur = "#b07a45",
}) => {
  const tail = Math.sin(time * 18) * 0.6;
  const dark = "#6b4423";
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <Box size={[0.8, 0.7, 1.5]} position={[0, 0.85, 0]} color={fur} />
      {[
        [-0.25, 0.55],
        [0.25, 0.55],
        [-0.25, -0.55],
        [0.25, -0.55],
      ].map(([x, z], i) => (
        <Box key={i} size={[0.24, 0.6, 0.24]} position={[x, 0.3, z]} color={fur} />
      ))}
      <group position={[0, 1.35, 0.85]} rotation={[Math.sin(time * 3) * 0.08, 0, 0]}>
        <Box size={[0.7, 0.6, 0.6]} color={fur} />
        <Box size={[0.38, 0.28, 0.3]} position={[0, -0.1, 0.42]} color="#d9a873" />
        <Box size={[0.12, 0.1, 0.05]} position={[0, 0, 0.58]} color="#111" />
        <Box size={[0.08, 0.1, 0.03]} position={[-0.17, 0.12, 0.31]} color="#111" />
        <Box size={[0.08, 0.1, 0.03]} position={[0.17, 0.12, 0.31]} color="#111" />
        <Box size={[0.16, 0.36, 0.1]} position={[-0.38, 0.08, 0]} rotation={[0, 0, 0.25]} color={dark} />
        <Box size={[0.16, 0.36, 0.1]} position={[0.38, 0.08, 0]} rotation={[0, 0, -0.25]} color={dark} />
      </group>
      <group position={[0, 1.05, -0.75]} rotation={[0.7, tail, 0]}>
        <Box size={[0.14, 0.14, 0.55]} position={[0, 0, -0.25]} color={dark} />
      </group>
    </group>
  );
};

/** Dribbling basketball, deterministic from time. */
export const Basketball: React.FC<{ position: [number, number, number]; time: number; height?: number; speed?: number }> = ({
  position,
  time,
  height = 2.2,
  speed = 2.4,
}) => {
  const ph = (time * speed) % 1;
  const y = 0.42 + height * (1 - Math.pow(2 * ph - 1, 2));
  return (
    <group position={[position[0], position[1] + y, position[2]]}>
      <mesh rotation={[time * 6, 0, 0]}>
        <sphereGeometry args={[0.42, 16, 12]} />
        <meshStandardMaterial color="#c96a26" roughness={0.7} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.425, 0.025, 6, 24]} />
        <meshStandardMaterial color="#2a1608" />
      </mesh>
    </group>
  );
};
