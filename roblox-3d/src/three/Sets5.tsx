import React from "react";
import { Box, TextPlane } from "./Character";

type V3 = [number, number, number];

/** Yellow school bus, about 12 long, front (windshield) toward +x. */
export const SchoolBus: React.FC<{ position: V3; rotationY?: number; text?: string }> = ({ position, rotationY = 0, text = "SCHOOL BUS" }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <Box size={[12, 4.4, 4.2]} position={[0, 3.2, 0]} color="#f5b800" roughness={0.5} tex="none" round={0.25} />
    <Box size={[2.2, 2.2, 4]} position={[6.9, 2.1, 0]} color="#f2b400" roughness={0.5} tex="none" round={0.2} />
    <Box size={[12.05, 0.35, 4.25]} position={[0, 1.4, 0]} color="#1a1a1a" tex="none" />
    <Box size={[12.05, 0.25, 4.25]} position={[0, 3.25, 0]} color="#1a1a1a" tex="none" />
    {[-4.5, -2.5, -0.5, 1.5, 3.5].map((x) =>
      [-2.12, 2.12].map((z) => (
        <Box key={`${x}${z}`} size={[1.6, 1.3, 0.06]} position={[x, 4.2, z]} color="#9ec9ff" emissive="#4a6a90" emissiveIntensity={0.2} tex="none" />
      )),
    )}
    <Box size={[0.08, 1.7, 3.6]} position={[6.03, 4.1, 0]} color="#9ec9ff" emissive="#6fa8ff" emissiveIntensity={0.25} tex="none" />
    <TextPlane text={text} position={[0, 5.0, 2.13]} width={5} height={0.6} color="#141414" />
    <Box size={[0.2, 0.5, 3.6]} position={[8.05, 1.5, 0]} color="#222" tex="none" />
    {[-0.9, 0.9].map((z) => (
      <mesh key={z} position={[8.02, 2.4, z * 1.6]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.32, 0.32, 0.1, 16]} />
        <meshBasicMaterial color="#fff6c8" toneMapped={false} />
      </mesh>
    ))}
    {/* the dashcam with a red light */}
    <Box size={[0.3, 0.25, 0.3]} position={[5.9, 4.85, 1.3]} color="#111" tex="none" />
    <mesh position={[6.06, 4.85, 1.3]}>
      <sphereGeometry args={[0.07, 8, 6]} />
      <meshBasicMaterial color="#ff2a2a" toneMapped={false} />
    </mesh>
    {[-4, 4.6].map((x) =>
      [-2.1, 2.1].map((z) => (
        <mesh key={`w${x}${z}`} position={[x, 0.85, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.85, 0.85, 0.5, 16]} />
          <meshStandardMaterial color="#111" roughness={0.9} />
        </mesh>
      )),
    )}
  </group>
);

/** A small hairpiece. */
export const Toupee: React.FC<{ position: V3; rotation?: V3; s?: number }> = ({ position, rotation = [0, 0, 0], s = 1 }) => (
  <group position={position} rotation={rotation} scale={s}>
    <Box size={[0.9, 0.18, 0.8]} color="#6f6f6f" round={0.08} tex="none" />
    <Box size={[0.7, 0.14, 0.5]} position={[0.05, 0.12, 0]} color="#7d7d7d" round={0.06} tex="none" />
  </group>
);

/** Wooden courtroom. Judge's bench at the back (z -7), big screen on the back-left wall, two tables
 * at z 0 (defense at x -4, mayor at x 4), public benches toward +z. People face -z toward the judge. */
export const CourtroomSet: React.FC<{ time: number; screen?: string; screenOn?: boolean; children?: React.ReactNode }> = ({
  time,
  screen = "",
  screenOn = false,
  children,
}) => (
  <>
    <color attach="background" args={["#20160f"]} />
    <ambientLight intensity={0.5} color="#fff0d8" />
    <hemisphereLight args={["#ffe6c0", "#3a2a1c", 0.7]} />
    <pointLight position={[0, 10, 2]} intensity={160} distance={34} color="#ffe2b0" />
    <pointLight position={[-8, 7, -4]} intensity={screenOn ? 60 + Math.sin(time * 9) * 4 : 0} distance={16} color="#8fc4ff" />
    <Box size={[30, 0.2, 26]} position={[0, -0.1, 0]} color="#7a4f2e" tex="wood" rep={[6, 6]} />
    <Box size={[30, 12, 0.4]} position={[0, 6, -10]} color="#8a6440" tex="wood" rep={[6, 2]} />
    <Box size={[0.4, 12, 26]} position={[-14, 6, 0]} color="#93704a" tex="wood" rep={[5, 2]} />
    <Box size={[0.4, 12, 26]} position={[14, 6, 0]} color="#93704a" tex="wood" rep={[5, 2]} />
    <Box size={[30, 0.4, 26]} position={[0, 12, 0]} color="#d8cdb8" tex="plaster" />
    {/* seal and sign */}
    <mesh position={[0, 9, -9.75]}>
      <cylinderGeometry args={[1.3, 1.3, 0.1, 32]} />
      <meshStandardMaterial color="#d4a62a" metalness={0.6} roughness={0.3} />
    </mesh>
    <TextPlane text="TOUCH = PAY 💵" position={[0, 6.4, -9.7]} width={6} height={0.8} color="#ffe14f" bg="#3a1f10" />
    {/* judge's bench */}
    <Box size={[9, 3.6, 2.4]} position={[0, 1.8, -7]} color="#5a3820" tex="wood" />
    <Box size={[9.4, 0.3, 2.8]} position={[0, 3.7, -7]} color="#6b4428" tex="wood" />
    <TextPlane text="JUDGE" position={[0, 2.6, -5.78]} width={2.6} height={0.6} color="#ffe14f" bg="#3a1f10" />
    {/* tables */}
    {[-4, 4].map((x) => (
      <group key={x}>
        <Box size={[5, 0.25, 2]} position={[x, 2, 0]} color="#7a5232" tex="wood" />
        <Box size={[5, 1.8, 0.15]} position={[x, 1, 0.9]} color="#6b4428" tex="wood" />
      </group>
    ))}
    {/* public benches */}
    {[5.5, 8.5].map((z) =>
      [-6, 6].map((x) => (
        <group key={`${x}${z}`}>
          <Box size={[8, 0.3, 1.4]} position={[x, 1.2, z]} color="#7a5232" tex="wood" />
          <Box size={[8, 1.6, 0.25]} position={[x, 2, z + 0.65]} color="#6b4428" tex="wood" />
        </group>
      )),
    )}
    {/* big screen on the back wall, left of the bench */}
    <group position={[-9, 6.5, -9.6]}>
      <Box size={[7.6, 4.6, 0.3]} color="#0c0c0e" tex="none" />
      <TextPlane
        text={screenOn ? screen : ""}
        position={[0, 0, 0.18]}
        width={7}
        height={4}
        color="#ffffff"
        bg={screenOn ? "#1a2a3c" : "#060608"}
      />
    </group>
    {/* back door, right wall side (people enter here) */}
    <Box size={[0.2, 6, 3]} position={[13.8, 3, 7]} color="#4a2c16" tex="wood" />
    {children}
  </>
);
