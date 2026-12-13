import React from "react";
import { Box, TextPlane } from "./Character";
import { Car, DaySky, Ground, Hills, House, Road, SunLights, Tree } from "./World";

type V3 = [number, number, number];
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * A fridge built at unit size (3 wide, 7 tall, 2.6 deep) and scaled by s. Base sits on y=0.
 * open 0..1 swings the main door; the inside is hollow with shelves and a cold light.
 */
export const Fridge: React.FC<{ position?: V3; s?: number; open?: number; rotationY?: number; magnets?: boolean }> = ({
  position = [0, 0, 0],
  s = 1,
  open = 0,
  rotationY = 0,
  magnets = true,
}) => {
  const body = { color: "#eef1f4", metalness: 0.25, roughness: 0.35, tex: "none" as const };
  const inner = { color: "#f7fbff", roughness: 0.6, tex: "none" as const };
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[s, s, s]}>
      {/* shell */}
      <Box size={[3, 7, 0.15]} position={[0, 3.5, -1.225]} {...inner} />
      <Box size={[0.15, 7, 2.6]} position={[-1.425, 3.5, 0]} {...body} />
      <Box size={[0.15, 7, 2.6]} position={[1.425, 3.5, 0]} {...body} />
      <Box size={[3, 0.15, 2.6]} position={[0, 6.925, 0]} {...body} />
      <Box size={[3, 0.3, 2.6]} position={[0, 0.15, 0]} {...body} />
      <Box size={[2.7, 0.15, 2.5]} position={[0, 5, 0]} {...inner} />
      {/* glass shelves + a drawer */}
      {[1.9, 3.4].map((y) => (
        <Box key={y} size={[2.7, 0.06, 2.3]} position={[0, y, 0]} color="#d6efff" opacity={0.55} roughness={0.1} tex="none" />
      ))}
      <Box size={[2.6, 0.9, 2.2]} position={[0, 0.8, 0]} color="#e3f2ff" opacity={0.5} roughness={0.1} tex="none" />
      {open > 0.02 ? <pointLight position={[0, 4.2, 0.4]} intensity={6 * open * s * s} distance={9 * s} color="#e8f6ff" /> : null}
      {/* freezer door */}
      <Box size={[3, 1.95, 0.2]} position={[0, 5.975, 1.4]} {...body} />
      <Box size={[0.14, 0.9, 0.22]} position={[1.15, 5.6, 1.62]} color="#b9c0c8" metalness={0.8} roughness={0.25} tex="none" />
      {/* main door, hinged on the left */}
      <group position={[-1.5, 0, 1.4]} rotation={[0, -open * 1.9, 0]}>
        <Box size={[3, 4.85, 0.2]} position={[1.5, 2.55, 0]} {...body} />
        <Box size={[0.14, 1.6, 0.22]} position={[2.65, 3.6, 0.22]} color="#b9c0c8" metalness={0.8} roughness={0.25} tex="none" />
        {magnets
          ? [
              ["#ff4f4f", 0.8, 3.9],
              ["#ffd23f", 1.3, 3.2],
              ["#4fa3ff", 0.6, 2.6],
              ["#7dff4f", 1.8, 2.0],
            ].map(([c, x, y], i) => (
              <Box key={i} size={[0.32, 0.32, 0.08]} position={[x as number, y as number, 0.12]} color={c as string} tex="none" />
            ))
          : null}
        {magnets ? <Box size={[0.9, 1.1, 0.04]} position={[1.0, 1.4, 0.11]} color="#fffbe8" tex="none" /> : null}
      </group>
      {/* kick plate */}
      <Box size={[2.8, 0.3, 0.1]} position={[0, 0.15, 1.31]} color="#2a2d33" tex="none" />
    </group>
  );
};

export const Cloud: React.FC<{ position: V3; s?: number }> = ({ position, s = 1 }) => (
  <group position={position} scale={[s, s * 0.55, s]}>
    {[
      [0, 0, 0, 6],
      [5, -0.5, 1, 4.6],
      [-5, -0.6, 0.5, 4.4],
      [2, 2.2, -1, 4],
      [-2.4, 1.8, 1.4, 3.8],
    ].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]}>
        <sphereGeometry args={[r, 14, 10]} />
        <meshStandardMaterial color="#ffffff" roughness={1} />
      </mesh>
    ))}
  </group>
);

/** Small blocky jet. Faces +x. */
export const Plane: React.FC<{ position: V3; rotationY?: number; bank?: number; color?: string; s?: number }> = ({
  position,
  rotationY = 0,
  bank = 0,
  color = "#f4f4f4",
  s = 1,
}) => (
  <group position={position} rotation={[bank, rotationY, 0]} scale={[s, s, s]}>
    <Box size={[10, 1.4, 1.4]} position={[0, 0, 0]} round={0.5} color={color} tex="none" />
    <Box size={[1.6, 0.9, 1.3]} position={[5.2, 0.15, 0]} round={0.4} color="#2a3a52" tex="none" />
    <Box size={[2.6, 0.2, 11]} position={[0.3, -0.2, 0]} color={color} tex="none" />
    <Box size={[1.6, 2.2, 0.2]} position={[-4.4, 1.3, 0]} color="#d6342f" tex="none" />
    <Box size={[1.4, 0.2, 4]} position={[-4.4, 0.3, 0]} color={color} tex="none" />
    {[-1, 1].map((k) => (
      <Box key={k} size={[0.9, 0.9, 1.2]} position={[1, -0.7, k * 3]} round={0.3} color="#8e979f" tex="none" />
    ))}
  </group>
);

/** Fast-food shop facing +z. */
export const BurgerShop: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <Box size={[16, 7, 10]} position={[0, 3.5, 0]} color="#d6342f" tex="brick" rep={[4, 2]} />
    <Box size={[16.4, 0.8, 10.4]} position={[0, 7.4, 0]} color="#ffd23f" tex="none" />
    <Box size={[10, 3.6, 0.2]} position={[1.5, 3, 5.02]} color="#bfe4ff" roughness={0.1} metalness={0.3} tex="none" />
    <Box size={[2.6, 4.6, 0.25]} position={[-5.2, 2.3, 5.04]} color="#3a2414" tex="wood" />
    <TextPlane text="BURGERS 🍔" position={[0, 9.6, 5.2]} width={12} height={2.6} color="#ffd23f" bg="#b3121b" glow />
    <Box size={[0.5, 12, 0.5]} position={[11, 6, 4]} color="#555" tex="none" />
    <TextPlane text="🍔" position={[11, 13, 4.3]} width={3} height={3} color="#ffd23f" bg="#b3121b" />
  </group>
);

/**
 * Sunny street with our house in the middle and the fridge behind it (scale s).
 * The fridge's front stays behind the house, so it pushes back as it grows.
 */
export const FridgeTownSet: React.FC<{
  time: number;
  s?: number;
  open?: number;
  house?: boolean;
  clouds?: boolean;
  planes?: number;
  shop?: boolean;
  car?: V3;
  children?: React.ReactNode;
}> = ({ time, s = 3, open = 0, house = true, clouds = false, planes = 0, shop = false, car, children }) => {
  const fz = -27 - 1.4 * s;
  const H = 7 * s;
  const houseColors = ["#b9a27c", "#c9c1b0", "#8aa0b8", "#a97d6a", "#d1b48c", "#7f8c6a"];
  const roofColors = ["#5b2e2a", "#3b3f4a", "#5a4632", "#2f3b52"];
  return (
    <>
      <DaySky fog={[160, 900]} />
      <SunLights />
      <Ground size={1200} />
      <Hills />
      <Road z={0} length={600} />
      {Array.from({ length: 9 }, (_, i) => {
        const x = -64 + i * 16;
        if (x === 0 && !house) return null;
        return (
          <House
            key={i}
            position={[x, 0, -20]}
            color={x === 0 ? "#f2e6c9" : houseColors[i % houseColors.length]}
            roof={x === 0 ? "#2f3b52" : roofColors[i % roofColors.length]}
            lit={false}
            height={x === 0 ? 7 : 6 + rand(i + 3) * 3}
          />
        );
      })}
      {[-48, -28, 30, 52].map((x, i) => (
        <Tree key={x} position={[x, 0, -12 + (i % 2) * 2]} s={0.9 + rand(i) * 0.4} />
      ))}
      <Fridge position={[0, 0, fz]} s={s} open={open} />
      {clouds
        ? [
            [-50, H * 0.55, -60, 2.2],
            [45, H * 0.6, -40, 2.6],
            [-20, H * 0.68, -10, 2],
            [30, H * 0.5, -90, 3],
            [-70, H * 0.45, -100, 2.6],
            [10, H * 0.62, -20, 1.6],
          ].map(([x, y, z, k], i) => <Cloud key={i} position={[x + Math.sin(time * 0.3 + i) * 2, y, z]} s={k} />)
        : null}
      {Array.from({ length: planes }, (_, i) => {
        const a = time * 0.55 + (i * Math.PI * 2) / Math.max(1, planes);
        const r = 2.5 * s;
        return (
          <Plane
            key={i}
            position={[Math.cos(a) * r, H * (0.78 + i * 0.07), fz + Math.sin(a) * r]}
            rotationY={-a - Math.PI / 2}
            bank={-0.35}
            s={s / 4}
            color={i % 2 ? "#f4f4f4" : "#dfe8ff"}
          />
        );
      })}
      {shop ? <BurgerShop position={[44, 0, -16]} /> : null}
      {car ? <Car position={car} color="#7a4fd6" /> : <Car position={[-14, 0, -12]} color="#7a4fd6" rotationY={Math.PI / 2} />}
      {time < 0 ? null : null}
      {children}
    </>
  );
};

/** Our new home: the garage. */
export const GarageSet: React.FC<{ time: number; children?: React.ReactNode }> = ({ time, children }) => (
  <>
    <color attach="background" args={["#1c1e24"]} />
    <ambientLight intensity={0.55} color="#fff2dc" />
    <hemisphereLight args={["#ffe9c4", "#3a3a40", 0.6]} />
    <pointLight position={[0, 9.5, 0]} intensity={140 + Math.sin(time * 20) * 6} distance={30} color="#ffe2a8" />
    <Box size={[24, 0.2, 22]} position={[0, -0.1, 0]} color="#8b8d91" tex="concrete" rep={[4, 4]} />
    <Box size={[24, 11, 0.4]} position={[0, 5.5, -9]} color="#c9c6bf" tex="plaster" rep={[4, 2]} />
    <Box size={[0.4, 11, 22]} position={[-12, 5.5, 0]} color="#bdbab2" tex="plaster" rep={[4, 2]} />
    <Box size={[0.4, 11, 22]} position={[12, 5.5, 0]} color="#bdbab2" tex="plaster" rep={[4, 2]} />
    <Box size={[24, 0.4, 22]} position={[0, 11, 0]} color="#d8d4cc" tex="plaster" />
    {/* garage door on the back wall */}
    <group position={[2, 0, -8.75]}>
      {Array.from({ length: 6 }, (_, i) => (
        <Box key={i} size={[12, 1.25, 0.25]} position={[0, 0.7 + i * 1.3, 0]} color="#e9e6df" tex="none" />
      ))}
    </group>
    {/* bulb */}
    <Box size={[0.05, 1.6, 0.05]} position={[0, 10.2, 0]} color="#222" tex="none" />
    <mesh position={[0, 9.3, 0]}>
      <sphereGeometry args={[0.35, 12, 10]} />
      <meshBasicMaterial color="#fff3c4" toneMapped={false} />
    </mesh>
    {/* shelves of junk, a mattress, a tiny fridge */}
    <group position={[-11.4, 0, -3]}>
      {[2, 4.5, 7].map((y) => (
        <Box key={y} size={[1.4, 0.2, 7]} position={[0.4, y, 0]} color="#7a5a3a" tex="wood" />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <Box key={i} size={[1, 1, 1.2]} position={[0.4, 2.6 + (i % 3) * 2.5, -2.5 + i * 1.2]} color={["#c89b5a", "#5a7ab0", "#b05a5a"][i % 3]} tex="none" />
      ))}
    </group>
    <Box size={[7, 0.8, 4]} position={[-4, 0.4, 3]} color="#e8e4f4" tex="none" />
    <Box size={[2, 0.5, 1.2]} position={[-6.6, 1, 3]} color="#ffffff" tex="none" />
    <Car position={[7, 0, -1]} color="#7a4fd6" rotationY={Math.PI / 2} />
    {children}
  </>
);

/** Inside the burger place: counter, menu board, cashier spot. Customers stand at +z, facing -z. */
export const BurgerInteriorSet: React.FC<{ time: number; children?: React.ReactNode }> = ({ time, children }) => (
  <>
    <color attach="background" args={["#2a1416"]} />
    <ambientLight intensity={0.6} color="#fff4e0" />
    <hemisphereLight args={["#fff1d8", "#5a3030", 0.7]} />
    <pointLight position={[0, 9.5, 2]} intensity={150} distance={30} color="#ffe2b0" />
    <Box size={[26, 0.2, 24]} position={[0, -0.1, 0]} color="#f2f2f2" tex="marble" rep={[6, 6]} />
    <Box size={[26, 11, 0.4]} position={[0, 5.5, -9]} color="#d6342f" tex="plaster" rep={[4, 2]} />
    <Box size={[26, 11, 0.4]} position={[0, 5.5, 11]} color="#ffd23f" tex="plaster" rep={[4, 2]} />
    <Box size={[0.4, 11, 24]} position={[-13, 5.5, 0]} color="#f4efe4" tex="plaster" />
    <Box size={[0.4, 11, 24]} position={[13, 5.5, 0]} color="#f4efe4" tex="plaster" />
    <Box size={[26, 0.4, 24]} position={[0, 11, 0]} color="#fbf6ea" tex="plaster" />
    {/* counter */}
    <Box size={[14, 3.4, 2.4]} position={[0, 1.7, -3.5]} color="#b3121b" tex="none" />
    <Box size={[14.4, 0.3, 2.8]} position={[0, 3.55, -3.5]} color="#e8e8e8" tex="marble" />
    <Box size={[1.4, 1.2, 1.2]} position={[-3, 4.3, -3.5]} color="#222" tex="none" />
    {/* menu board on the back wall */}
    <TextPlane text={"BURGER  $89\nFRIES  $45\nSODA  $30"} position={[0, 7.4, -8.7]} width={11} height={4.2} color="#ffd23f" bg="#151515" />
    {/* menu board on the front wall (behind the customers) so the camera can catch it too */}
    <TextPlane text={"BURGER  $89\nFRIES  $45"} position={[0, 7.6, 10.7]} rotation={[0, Math.PI, 0]} width={9} height={3.2} color="#ffd23f" bg="#151515" />
    {time < 0 ? null : null}
    {children}
  </>
);
