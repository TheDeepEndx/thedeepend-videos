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

/** School hallway: lockers both sides, running along z (camera looks down -z). Floor at y 0. */
export const SchoolHallSet: React.FC<{ time: number; sign?: string; children?: React.ReactNode }> = ({ time, sign = "BUMP = $100 SORRY 💵", children }) => {
  void time;
  const lockerColors = ["#2f6fd6", "#d6342f", "#2f9a4f", "#e0a91c"];
  return (
    <>
      <color attach="background" args={["#cfd8e6"]} />
      <ambientLight intensity={0.75} color="#ffffff" />
      <hemisphereLight args={["#ffffff", "#8a8f99", 0.8]} />
      <pointLight position={[0, 9, 4]} intensity={140} distance={30} color="#fff6e0" />
      <pointLight position={[0, 9, -12]} intensity={120} distance={30} color="#fff6e0" />
      <Box size={[14, 0.2, 50]} position={[0, -0.1, -8]} color="#e6e2d6" tex="marble" rep={[4, 14]} />
      <Box size={[14, 0.3, 50]} position={[0, 10, -8]} color="#f2f2f2" tex="none" />
      {[-7, 7].map((x) => (
        <Box key={x} size={[0.4, 10, 50]} position={[x, 5, -8]} color="#f1ead2" tex="plaster" />
      ))}
      <Box size={[14, 10, 0.4]} position={[0, 5, -30]} color="#f1ead2" tex="plaster" />
      <TextPlane text={sign} position={[0, 7.4, -29.7]} width={8} height={1.1} color="#ffe14f" bg="#b3261e" />
      {/* lockers */}
      {[-1, 1].map((side) =>
        Array.from({ length: 16 }, (_, i) => (
          <group key={`${side}-${i}`} position={[side * 6.55, 0, 12 - i * 2.4]}>
            <Box size={[0.5, 5.6, 2.2]} position={[0, 2.8, 0]} color={lockerColors[(i + (side > 0 ? 2 : 0)) % 4]} tex="part" metalness={0.3} />
            <Box size={[0.06, 0.2, 1.2]} position={[-side * 0.27, 4.8, 0]} color="#1a1a1a" tex="none" />
            <Box size={[0.06, 0.2, 1.2]} position={[-side * 0.27, 4.5, 0]} color="#1a1a1a" tex="none" />
            <Box size={[0.08, 0.5, 0.12]} position={[-side * 0.28, 3, 0.7]} color="#c9c9c9" tex="none" />
          </group>
        )),
      )}
      {/* ceiling lights */}
      {Array.from({ length: 6 }, (_, i) => (
        <Box key={i} size={[3, 0.1, 0.8]} position={[0, 9.8, 8 - i * 7]} color="#ffffff" emissive="#ffffff" emissiveIntensity={1.2} />
      ))}
      {children}
    </>
  );
};

/** Revolving glass door: four panes spinning about y; spin is radians. Front at +z. */
export const RevolvingDoor: React.FC<{ position: V3; spin?: number; label?: string }> = ({ position, spin = 0, label = "BANK" }) => (
  <group position={position}>
    <mesh position={[0, 6.6, 0]}>
      <cylinderGeometry args={[3.3, 3.3, 0.4, 32]} />
      <meshStandardMaterial color="#2a2d33" metalness={0.6} roughness={0.35} />
    </mesh>
    <mesh position={[0, 0.05, 0]}>
      <cylinderGeometry args={[3.3, 3.3, 0.1, 32]} />
      <meshStandardMaterial color="#3a3d44" metalness={0.5} roughness={0.4} />
    </mesh>
    <group rotation={[0, spin, 0]}>
      <Box size={[0.25, 6.4, 0.25]} position={[0, 3.2, 0]} color="#b8bcc4" tex="none" metalness={0.7} roughness={0.3} />
      {[0, 1, 2, 3].map((k) => (
        <group key={k} rotation={[0, (k * Math.PI) / 2, 0]}>
          <Box size={[3, 6.2, 0.1]} position={[1.55, 3.2, 0]} color="#bfe3ff" opacity={0.35} tex="none" roughness={0.05} />
          <Box size={[3, 0.18, 0.16]} position={[1.55, 0.2, 0]} color="#b8bcc4" tex="none" metalness={0.7} />
          <Box size={[3, 0.18, 0.16]} position={[1.55, 6.2, 0]} color="#b8bcc4" tex="none" metalness={0.7} />
        </group>
      ))}
    </group>
    <TextPlane text={label} position={[0, 7.4, 3.0]} width={4.2} height={0.9} color="#ffd23f" bg="#1c2a4a" />
  </group>
);

/** Push broom held at about hand height; origin at the bristles' centre on the floor. */
export const Broom: React.FC<{ position: V3; rotation?: V3 }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <Box size={[1.6, 0.25, 0.3]} position={[0, 0.2, 0]} color="#8a5a2b" tex="wood" />
    <Box size={[1.5, 0.15, 0.28]} position={[0, 0.03, 0]} color="#2a2a2a" tex="none" />
    <Box size={[0.12, 3.6, 0.12]} position={[0, 1.9, -0.6]} rotation={[-0.35, 0, 0]} color="#c9a46a" tex="wood" />
  </group>
);

/** School stairwell: stairs rising toward -z from z=-2, a turnstile paywall at their foot, and a free-ramp sign. */
export const StairsSet: React.FC<{ time: number; paywall?: boolean; label?: string; children?: React.ReactNode }> = ({ time, paywall = true, label = "STAIRS PLUS 🔒 $49.99/mo", children }) => {
  void time;
  return (
    <>
      <color attach="background" args={["#cfd8e6"]} />
      <ambientLight intensity={0.75} />
      <hemisphereLight args={["#ffffff", "#8a8f99", 0.8]} />
      <pointLight position={[0, 12, 4]} intensity={180} distance={36} color="#fff6e0" />
      <Box size={[24, 0.2, 30]} position={[0, -0.1, 0]} color="#e6e2d6" tex="marble" rep={[6, 8]} />
      <Box size={[24, 22, 0.4]} position={[0, 11, -16]} color="#f1ead2" tex="plaster" />
      {[-12, 12].map((x) => (
        <Box key={x} size={[0.4, 22, 30]} position={[x, 11, 0]} color="#e9dfc2" tex="plaster" />
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <Box key={i} size={[8, 0.9 * (i + 1), 1.1]} position={[0, 0.45 * (i + 1), -2.6 - i * 1.1]} color={i % 2 ? "#b8bcc4" : "#c9cdd4"} tex="concrete" />
      ))}
      {[-4.1, 4.1].map((x) => (
        <Box key={x} size={[0.2, 0.2, 13.5]} position={[x, 7, -9]} rotation={[0.68, 0, 0]} color="#c9a227" metalness={0.6} tex="none" />
      ))}
      {paywall ? (
        <group position={[0, 0, -1.4]}>
          {[-3.2, 0, 3.2].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              <Box size={[0.6, 3, 0.6]} position={[-1.2, 1.5, 0]} color="#2a2d33" tex="none" />
              <Box size={[2.4, 0.18, 0.18]} position={[0, 2.2, 0]} color="#d6342f" tex="none" />
            </group>
          ))}
        </group>
      ) : null}
      <TextPlane text={paywall ? label : "STAIRS: FREE ✅"} position={[0, 8.6, -1]} width={8} height={1.2} color="#ffffff" bg={paywall ? "#b3261e" : "#2f9a4f"} />
      {paywall ? (
        <group position={[9, 0, 0]}>
          <Box size={[0.25, 5, 0.25]} position={[0, 2.5, 0]} color="#5a5a5a" tex="none" />
          <TextPlane text={"FREE RAMP ➡️\n3 MILES"} position={[0, 5.4, 0.2]} width={3.6} height={1.8} color="#1a1a1a" bg="#ffe14f" />
        </group>
      ) : null}
      {children}
    </>
  );
};

/** Classroom: chalkboard on the back wall (z=-9), teacher desk, rows of student desks facing -z. */
export const ClassroomSet: React.FC<{ time: number; board?: string; children?: React.ReactNode }> = ({ time, board = "ROLL CALL 📋", children }) => {
  void time;
  return (
    <>
      <color attach="background" args={["#e8dcc0"]} />
      <ambientLight intensity={0.7} />
      <hemisphereLight args={["#fff4e0", "#7a6a50", 0.7]} />
      <pointLight position={[0, 9, 3]} intensity={150} distance={30} color="#fff2d8" />
      <Box size={[24, 0.2, 22]} position={[0, -0.1, 0]} color="#a8794a" tex="wood" rep={[6, 6]} />
      <Box size={[24, 11, 0.4]} position={[0, 5.5, -9.5]} color="#e6d9b8" tex="plaster" />
      {[-12, 12].map((x) => (
        <Box key={x} size={[0.4, 11, 22]} position={[x, 5.5, 0]} color="#dccda8" tex="plaster" />
      ))}
      <Box size={[12, 4.4, 0.2]} position={[0, 5.4, -9.2]} color="#1f4a32" tex="none" />
      <TextPlane text={board} position={[0, 5.6, -9.05]} width={10} height={2} color="#ffffff" bg="#1f4a32" />
      <Box size={[4, 2.4, 1.8]} position={[-6, 1.2, -6]} color="#7a5230" tex="wood" />
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} position={[-5 + (i % 3) * 5, 0, -1 + Math.floor(i / 3) * 4.5]}>
          <Box size={[2.2, 0.2, 1.4]} position={[0, 2.2, -0.6]} color="#c9a46a" tex="wood" />
          <Box size={[0.15, 2.2, 0.15]} position={[0, 1.1, -0.6]} color="#555" tex="none" />
        </group>
      ))}
      {children}
    </>
  );
};

/** Glowing ring on the floor (radius r) with a price label: Durt's subscription zone. */
export const PriceRing: React.FC<{ position: V3; r?: number; label?: string }> = ({ position, r = 3, label = "$4.99/MIN" }) => (
  <group position={position}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
      <ringGeometry args={[r - 0.18, r, 48]} />
      <meshStandardMaterial color="#7dff8a" emissive="#3fdc5a" emissiveIntensity={1.4} />
    </mesh>
    <TextPlane text={label} position={[0, 0.06, r + 0.6]} rotation={[-Math.PI / 2, 0, 0]} width={2.6} height={0.7} color="#0f3a18" bg="#7dff8a" />
  </group>
);
