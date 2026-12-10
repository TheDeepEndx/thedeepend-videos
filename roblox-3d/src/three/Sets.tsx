import React from "react";
import { Box, Character, TextPlane } from "./Character";
import { Car, Ground, Hills, House, Moon, NightLights, NightSky, PartyLights, Road, Sign, StreetLamp, Tree, rand } from "./World";

/** Smooth, slow light flicker in [0.55, 1]: occasional soft dips instead of hard strobe steps. */
const flickerAt = (time: number, seed: number, rate = 12, p = 0.2) => {
  const x = time * rate * 0.3;
  const k = Math.floor(x);
  const f = x - k;
  const s = f * f * (3 - 2 * f);
  const n = rand(k + seed) * (1 - s) + rand(k + 1 + seed) * s;
  const dip = Math.min(1, Math.max(0, (n - (p - 0.1)) / 0.35));
  return 0.55 + 0.45 * dip;
};

/**
 * Night suburb street like the reference: road, houses, lamps, moon,
 * a party house with lights and people, a kid dribbling at a hoop.
 */
export const TownSet: React.FC<{ time: number; party?: number; partyPeople?: boolean; hoop?: boolean; fog?: [number, number]; children?: React.ReactNode }> = ({
  time,
  party = 1,
  partyPeople = true,
  hoop = true,
  fog,
  children,
}) => {
  const houseColors = ["#b9a27c", "#c9c1b0", "#8aa0b8", "#a97d6a", "#d1b48c", "#7f8c6a"];
  const roofColors = ["#5b2e2a", "#3b3f4a", "#5a4632", "#2f3b52"];
  const dancers = [
    { x: -3, c: "#e0566b" },
    { x: -1, c: "#4fe3ff" },
    { x: 1.2, c: "#ffe14f" },
    { x: 3.2, c: "#7dff4f" },
  ];
  return (
    <>
      <NightSky fog={fog} />
      <NightLights />
      <Moon />
      <Ground />
      <Hills />
      <Road z={0} />
      {Array.from({ length: 9 }, (_, i) => {
        const x = -64 + i * 16;
        return (
          <House
            key={i}
            position={[x, 0, -20 - rand(i) * 4]}
            color={i === 4 ? "#d98ab5" : houseColors[i % houseColors.length]}
            roof={roofColors[i % roofColors.length]}
            lit={i === 4 ? party > 0.5 : rand(i + 9) > 0.35}
            height={6 + rand(i + 3) * 3}
          />
        );
      })}
      {party > 0 ? <PartyLights position={[0, 0, -20]} time={time} on={party} /> : null}
      {party > 0.5 && partyPeople
        ? dancers.map((d, i) => (
            <Character
              key={i}
              position={[d.x, Math.abs(Math.sin(time * 5 + i)) * 0.5, -12.5 + (i % 2)]}
              rotationY={Math.sin(time * 2 + i) * 0.5}
              shirt={d.c}
              pants="#2a2a3a"
              hair={i % 2 ? "long" : "spiky"}
              hairColor={i === 2 ? "#3b2314" : undefined}
              face="grin"
              time={time + i}
              rightArmUp={0.5 + Math.sin(time * 5 + i) * 0.5}
              leftArmUp={0.5 + Math.cos(time * 5 + i) * 0.5}
              scale={0.8}
            />
          ))
        : null}
      {[-36, -12, 12, 36].map((x, i) => (
        <StreetLamp key={x} position={[x, 0, 10.5]} light={i === 1 || i === 2} />
      ))}
      {[-24, 24].map((x) => (
        <StreetLamp key={x} position={[x, 0, -10.5]} />
      ))}
      {[-48, -30, 30, 52].map((x, i) => (
        <Tree key={x} position={[x, 0, -14 + (i % 2) * 2]} s={0.9 + rand(i) * 0.4} />
      ))}
      <Car position={[-18, 0, 3]} color="#3fae5a" />
      <Car position={[20, 0, -3]} color="#3fae5a" rotationY={Math.PI} />
      <Car position={[42, 0, 3]} color="#d8d8d8" />
      <Box size={[0.6, 1.2, 0.6]} position={[6, 0.6, 9]} color="#c0262d" />
      {hoop ? (
        <group position={[-12, 0, 14]}>
          <Box size={[0.3, 8, 0.3]} position={[0, 4, -1.2]} color="#333" />
          <Box size={[3, 2, 0.15]} position={[0, 8.2, -1]} color="#f2f2f2" />
          <Box size={[1.2, 0.9, 0.16]} position={[0, 7.9, -0.92]} color="#c0262d" />
          <mesh position={[0, 7.4, -0.3]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.6, 0.06, 6, 20]} />
            <meshStandardMaterial color="#e2541b" />
          </mesh>
        </group>
      ) : null}
      {children}
    </>
  );
};

/** Rich player's mansion with golden lights and expensive cars. */
export const MansionSet: React.FC<{ time: number; lightsOn?: number }> = ({ time, lightsOn = 1 }) => {
  const gold = "#f5c518";
  return (
    <>
      <NightSky color="#1a1f3c" />
      <NightLights intensity={1.1} />
      <Moon position={[40, 60, -140]} />
      <Ground color="#2c5a2a" />
      <Hills />
      <Box size={[30, 0.05, 40]} position={[0, 0.03, 5]} color="#bdb6a6" />
      <group position={[0, 0, -22]}>
        <Box size={[46, 16, 18]} position={[0, 8, 0]} color="#f2efe8" />
        <Box size={[50, 1.2, 21]} position={[0, 16.6, 0]} color="#2d2d33" />
        <Box size={[20, 7, 14]} position={[0, 20.5, 0]} color="#f2efe8" />
        <Box size={[22, 1, 16]} position={[0, 24.4, 0]} color="#2d2d33" />
        {[-8, -3, 3, 8].map((x) => (
          <mesh key={x} position={[x, 7, 10]}>
            <cylinderGeometry args={[0.8, 0.8, 14, 12]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        ))}
        <Box size={[20, 1, 4]} position={[0, 14.5, 10]} color="#ffffff" />
        {Array.from({ length: 16 }, (_, i) => {
          const row = Math.floor(i / 8);
          const col = i % 8;
          const x = -19 + col * 5.4;
          if (Math.abs(x) < 9 && row === 0) return null;
          return <Box key={i} size={[2.6, 3.6, 0.2]} position={[x, 4.5 + row * 6.5, 9.1]} color={lightsOn > 0.5 ? "#ffe39a" : "#141824"} emissive="#ffbf3f" emissiveIntensity={1.6 * lightsOn} />;
        })}
        <Box size={[5, 8, 0.3]} position={[0, 4, 9.2]} color="#7a4b1d" />
        <pointLight position={[0, 6, 16]} intensity={160 * lightsOn} distance={40} color="#ffd27a" />
      </group>
      <group position={[0, 0, 8]}>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[4, 4.4, 1.2, 24]} />
          <meshStandardMaterial color="#d9d4c7" />
        </mesh>
        <mesh position={[0, 1.15, 0]}>
          <cylinderGeometry args={[3.6, 3.6, 0.1, 24]} />
          <meshStandardMaterial color="#3fa9f5" emissive="#1c6fb8" emissiveIntensity={0.6} />
        </mesh>
        <Box size={[0.8, 3.2, 0.8]} position={[0, 2.4, 0]} color={gold} metalness={0.9} roughness={0.2} />
      </group>
      <Car position={[-11, 0, 0]} color="#d4142a" rotationY={Math.PI / 2.4} shiny />
      <Car position={[11, 0, 0]} color={gold} rotationY={-Math.PI / 2.4} shiny />
      <Car position={[-14, 0, 12]} color="#111111" rotationY={Math.PI / 2} shiny />
      <Car position={[14, 0, 12]} color="#e6e6e6" rotationY={-Math.PI / 2} shiny />
      {[-20, 20].flatMap((x) => [-6, 6, 18].map((z) => <Box key={`${x}${z}`} size={[3, 2.4, 6]} position={[x, 1.2, z]} color="#22501f" />))}
      {[-6, 6].map((x) => (
        <group key={x} position={[x, 0, 18]}>
          <Box size={[0.4, 5, 0.4]} position={[0, 2.5, 0]} color={gold} metalness={0.8} roughness={0.3} />
          <Box size={[1, 1, 1]} position={[0, 5.3, 0]} color="#fff3c4" emissive="#ffd98a" emissiveIntensity={2.5 * lightsOn} />
        </group>
      ))}
      <pointLight position={[0, 8, 14]} intensity={(120 + Math.sin(time * 6) * 10) * lightsOn} distance={40} color="#ffe4a8" />
    </>
  );
};

/** Abandoned hotel exterior: dark, broken windows, flickering sign. */
export const HotelExteriorSet: React.FC<{ time: number; doorOpen?: number }> = ({ time, doorOpen = 0 }) => {
  const flicker = flickerAt(time, 0, 10, 0.22);
  return (
    <>
      <NightSky color="#10131f" fog={[20, 110]} />
      <NightLights intensity={1.0} tint="#7f8fcf" />
      <Moon position={[-25, 50, -110]} />
      <Ground color="#24331f" />
      <Box size={[30, 0.05, 30]} position={[0, 0.03, 8]} color="#3a3a3e" />
      <group position={[0, 0, -16]}>
        <Box size={[34, 34, 16]} position={[0, 17, 0]} color="#4a4038" />
        <Box size={[36, 1.2, 18]} position={[0, 34.4, 0]} color="#2a2420" />
        {Array.from({ length: 42 }, (_, i) => {
          const row = Math.floor(i / 7);
          const col = i % 7;
          if (row === 0 && col === 3) return null;
          const lit = rand(i * 3.3) > 0.88;
          return <Box key={i} size={[2.4, 3, 0.2]} position={[-13.5 + col * 4.5, 4 + row * 5, 8.05]} color={lit ? "#c9a35a" : "#0c0f16"} emissive={lit ? "#7a5a1f" : undefined} emissiveIntensity={lit ? 0.8 : 0} />;
        })}
        <Box size={[6, 7, 0.4]} position={[0, 3.5, 8.1]} color="#0a0a0a" />
        <group position={[-3, 0, 8.3]} rotation={[0, -doorOpen * 1.3, 0]}>
          <Box size={[3, 7, 0.3]} position={[1.5, 3.5, 0]} color="#3b2416" />
        </group>
        <group position={[3, 0, 8.3]} rotation={[0, doorOpen * 1.3, 0]}>
          <Box size={[3, 7, 0.3]} position={[-1.5, 3.5, 0]} color="#3b2416" />
        </group>
        <Sign text="HOTEL" position={[0, 29, 8.4]} size={[16, 4.2]} color="#ff3b3b" glow={flicker * 1.4} />
        <pointLight position={[0, 27, 13]} intensity={70 * flicker} distance={30} color="#ff3b3b" />
      </group>
      {[-12, 12].map((x, i) => (
        <group key={x} position={[x, 0, 6]}>
          <Box size={[0.8, 5, 0.8]} position={[0, 2.5, 0]} color="#2a1c12" />
          <Box size={[2.6, 1.6, 2.6]} position={[0, 5, 0]} rotation={[0.3, i, 0.2]} color="#2b2f22" />
        </group>
      ))}
    </>
  );
};

/** Long hotel corridor with doors that can open one by one. */
export const CorridorSet: React.FC<{ time: number; open: number[] }> = ({ time, open }) => {
  const flick = flickerAt(time, 7, 15, 0.18);
  return (
    <>
      <color attach="background" args={["#05060a"]} />
      <fog attach="fog" args={["#05060a", 8, 60]} />
      <ambientLight intensity={0.55} color="#8090c0" />
      <Box size={[10, 0.1, 90]} position={[0, 0, -35]} color="#5a1515" />
      <Box size={[3, 0.12, 90]} position={[0, 0.02, -35]} color="#7a2020" />
      <Box size={[0.4, 10, 90]} position={[-5, 5, -35]} color="#6e604c" />
      <Box size={[0.4, 10, 90]} position={[5, 5, -35]} color="#6e604c" />
      <Box size={[10, 0.4, 90]} position={[0, 10, -35]} color="#3c352b" />
      <Box size={[10, 10, 0.4]} position={[0, 5, -78]} color="#2c261f" />
      {Array.from({ length: 8 }, (_, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const z = -6 - Math.floor(i / 2) * 14 - (side > 0 ? 5 : 0);
        const o = open[i] ?? 0;
        return (
          <group key={i} position={[side * 4.75, 0, z]}>
            <Box size={[0.2, 7.4, 4.4]} position={[0, 3.7, 0]} color="#050505" />
            <group position={[0, 0, -2]} rotation={[0, side * -o * 1.5, 0]}>
              <Box size={[0.25, 7, 4]} position={[side * -0.12, 3.5, 2]} color="#4a2a17" />
              <Box size={[0.3, 0.3, 0.3]} position={[side * -0.3, 3.5, 3.5]} color="#c9a227" metalness={0.8} />
            </group>
            <Box size={[0.1, 0.5, 0.9]} position={[side * -0.2, 8.2, 0]} color="#c9a227" />
          </group>
        );
      })}
      {[-4, -22, -40, -58].map((z, i) => (
        <group key={z}>
          <Box size={[1.6, 0.2, 1.6]} position={[0, 9.75, z]} color="#fff1c2" emissive="#ffd98a" emissiveIntensity={i === 1 ? 2 * flick : 2} />
          <pointLight position={[0, 9, z]} intensity={(i === 1 ? flick : 1) * 45} distance={20} color="#ffd9a0" />
        </group>
      ))}
    </>
  );
};

/** Grand but abandoned hotel lobby. */
export const LobbySet: React.FC<{ time: number; red?: number }> = ({ time, red = 0 }) => {
  const flick = flickerAt(time, 99, 10, 0.2);
  return (
    <>
      <color attach="background" args={["#06070b"]} />
      <fog attach="fog" args={["#06070b", 10, 70]} />
      <ambientLight intensity={0.6} color="#8a90b0" />
      <hemisphereLight args={["#8a90c0", "#2a2020", 0.4]} />
      {Array.from({ length: 14 * 14 }, (_, i) => {
        const x = (i % 14) - 7;
        const z = Math.floor(i / 14) - 10;
        return <Box key={i} size={[3, 0.1, 3]} position={[x * 3, 0, z * 3]} color={(x + z) % 2 === 0 ? "#d9d2c2" : "#2a2622"} roughness={0.4} />;
      })}
      <Box size={[44, 20, 0.5]} position={[0, 10, -31]} color="#4f3b2c" />
      <Box size={[0.5, 20, 50]} position={[-21, 10, -8]} color="#4a382a" />
      <Box size={[0.5, 20, 50]} position={[21, 10, -8]} color="#4a382a" />
      {Array.from({ length: 10 }, (_, i) => (
        <Box key={i} size={[8, 0.8, 1.6]} position={[14, 0.4 + i * 0.8, -12 - i * 1.6]} color="#5a1515" />
      ))}
      <Box size={[14, 3.6, 3]} position={[-6, 1.8, -22]} color="#3b2416" />
      <Box size={[14.4, 0.4, 3.4]} position={[-6, 3.8, -22]} color="#c9a227" metalness={0.7} roughness={0.3} />
      <group position={[0, 15, -10]}>
        <Box size={[0.2, 5, 0.2]} position={[0, 2.5, 0]} color="#222" />
        <mesh>
          <cylinderGeometry args={[3, 1.5, 1.6, 8]} />
          <meshStandardMaterial color="#c9a227" metalness={0.8} roughness={0.3} emissive="#ffcf6a" emissiveIntensity={0.6 * flick} />
        </mesh>
        <pointLight position={[0, -2, 0]} intensity={(1 - red) * 200 * flick} distance={45} color="#ffd9a0" />
      </group>
      <pointLight position={[0, 8, 4]} intensity={red * 260} distance={50} color="#ff1f1f" />
      <Sign text="LOBBY" position={[-6, 9, -30.7]} size={[8, 2]} color="#c9a227" bg="#1a120c" glow={0.6} />
    </>
  );
};

/**
 * Inside a blocky house: living room + kitchen. Front door at +x wall,
 * window on the back wall looking out to the night street,
 * fridge that slides away to reveal a secret room.
 */
export const InteriorSet: React.FC<{
  time: number;
  fridgeSlide?: number;
  doorOpen?: number;
  lightsOn?: number;
  knock?: number;
  wallNames?: string[];
  outsideParty?: number;
}> = ({ time, fridgeSlide = 0, doorOpen = 0, lightsOn = 1, knock = 0, wallNames = [], outsideParty = 1 }) => {
  const shake = knock > 0 ? Math.sin(time * 60) * 0.04 * knock : 0;
  return (
    <>
      <color attach="background" args={["#141a30"]} />
      <ambientLight intensity={0.5 + 0.25 * lightsOn} color="#9aa6d6" />
      <pointLight position={[0, 9, 0]} intensity={150 * lightsOn} distance={30} color="#ffe2b0" />
      <pointLight position={[6, 6, 6]} intensity={60} distance={18} color="#8fa6ff" />
      <pointLight position={[-4, 5, -7]} intensity={35} distance={14} color="#b0c0ff" />
      {/* Floor and walls */}
      <Box size={[24, 0.2, 20]} position={[0, -0.1, 0]} color="#8a5a35" roughness={0.6} />
      {Array.from({ length: 12 }, (_, i) => (
        <Box key={i} size={[0.05, 0.21, 20]} position={[-11 + i * 2, -0.08, 0]} color="#6e4628" />
      ))}
      <Box size={[24, 11, 0.4]} position={[0, 5.5, -10]} color="#d9cdb5" />
      <Box size={[0.4, 11, 20]} position={[-12, 5.5, 0]} color="#cfc2a8" />
      <Box size={[0.4, 11, 20]} position={[12, 5.5, 0]} color="#cfc2a8" />
      <Box size={[24, 0.4, 20]} position={[0, 11, 0]} color="#efe7d6" />
      {/* Window on back wall with a view of the street party */}
      <group position={[-4, 5.5, -9.75]}>
        <Box size={[6.4, 4.4, 0.2]} color="#5a3d26" />
        <mesh position={[0, 0, 0.12]}>
          <planeGeometry args={[5.8, 3.8]} />
          <meshBasicMaterial color="#1d2650" />
        </mesh>
        {outsideParty > 0
          ? Array.from({ length: 8 }, (_, i) => {
              const cs = ["#ff4fd8", "#4fe3ff", "#ffe14f", "#7dff4f"];
              const c = cs[(i + Math.floor(time * 3)) % 4];
              return (
                <mesh key={i} position={[-2.4 + i * 0.7, 1 + Math.sin(i) * 0.2, 0.14]}>
                  <circleGeometry args={[0.13, 10]} />
                  <meshBasicMaterial color={outsideParty > 0.5 ? c : "#222"} />
                </mesh>
              );
            })
          : null}
        <Box size={[0.15, 3.8, 0.1]} position={[0, 0, 0.2]} color="#5a3d26" />
        <Box size={[5.8, 0.15, 0.1]} position={[0, 0, 0.2]} color="#5a3d26" />
      </group>
      {/* Night outside the front door */}
      <mesh position={[12.4, 4, 3]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[6, 9]} />
        <meshBasicMaterial color="#2a3566" />
      </mesh>
      <mesh position={[12.35, 1.2, 3]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[6, 2.4]} />
        <meshBasicMaterial color="#1c3a1f" />
      </mesh>
      {/* Front door on the right wall */}
      <group position={[11.75, 0, 3]}>
        <Box size={[0.2, 7.4, 4.2]} position={[0, 3.7, 0]} color="#0a0a0a" />
        <group position={[0, 0, -2]} rotation={[0, doorOpen * 1.4, 0]}>
          <Box size={[0.3, 7, 4]} position={[-0.1 + shake, 3.5, 2]} color="#6b3e1f" />
          <Box size={[0.3, 0.3, 0.3]} position={[-0.35 + shake, 3.4, 3.4]} color="#c9a227" metalness={0.8} />
          <Box size={[0.32, 1.2, 1.2]} position={[-0.1 + shake, 5.6, 2]} color="#2a1d14" />
        </group>
      </group>
      {/* Couch + TV */}
      <group position={[-4, 0, 2]}>
        <Box size={[7, 1.6, 2.6]} position={[0, 0.8, 0]} color="#3f5f9e" />
        <Box size={[7, 2.4, 0.8]} position={[0, 2, -1.2]} color="#35538c" />
        <Box size={[0.9, 2.2, 2.6]} position={[-3.5, 1.4, 0]} color="#35538c" />
        <Box size={[0.9, 2.2, 2.6]} position={[3.5, 1.4, 0]} color="#35538c" />
      </group>
      {/* Kitchen corner with the fridge on the back wall */}
      <group position={[6, 0, -8.2]}>
        <Box size={[6, 3.4, 2.6]} position={[-1.5, 1.7, 0]} color="#e8e4da" />
        <Box size={[6.1, 0.3, 2.7]} position={[-1.5, 3.5, 0]} color="#3a3a40" />
        {/* Secret room behind the fridge */}
        <Box size={[3.4, 7.2, 0.1]} position={[3.6, 3.6, -1.25]} color="#0b0606" />
        <group position={[3.6 + fridgeSlide * 3.6, 0, 0]}>
          <Box size={[3.2, 7, 2.4]} position={[0, 3.5, 0]} color="#d8dde3" metalness={0.3} roughness={0.35} />
          <Box size={[3.22, 0.08, 2.42]} position={[0, 4.6, 0]} color="#9aa2ab" />
          <Box size={[0.15, 1.4, 0.2]} position={[1.3, 5.5, 1.25]} color="#7a828b" />
          <Box size={[0.15, 1.8, 0.2]} position={[1.3, 2.8, 1.25]} color="#7a828b" />
        </group>
      </group>
      {/* Secret wall behind the fridge: usernames, red light */}
      {fridgeSlide > 0.05 ? (
        <group position={[9.6, 0, -9.35]}>
          <Box size={[3.3, 7.1, 0.3]} position={[0, 3.55, -0.2]} color="#2a1010" />
          <pointLight position={[0, 5, 2.5]} intensity={70 * fridgeSlide} distance={10} color="#ff3030" />
          {wallNames.slice(0, 9).map((n, i) => (
            <TextPlane key={i} text={n} position={[-1.05 + (i % 3) * 1.05, 5.8 - Math.floor(i / 3) * 1.1, 0]} rotation={[0, 0, (rand(i) - 0.5) * 0.2]} width={0.98} height={0.5} color={i === 0 ? "#ff3b3b" : "#1a1a1a"} bg={i === 0 ? "#fff3d6" : "#f0e6c8"} />
          ))}
          {/* red strings */}
          {[0, 1, 2].map((i) => (
            <Box key={i} size={[2.6, 0.04, 0.02]} position={[0, 5.2 - i * 1.1, 0.03]} rotation={[0, 0, (i - 1) * 0.3]} color="#d01010" />
          ))}
        </group>
      ) : null}
      {/* Rug and plant */}
      <Box size={[7, 0.05, 4.5]} position={[-4, 0.03, 6]} color="#a4343a" />
      <group position={[-10, 0, -8]}>
        <Box size={[1.2, 1.4, 1.2]} position={[0, 0.7, 0]} color="#7a4b2a" />
        <Box size={[1.6, 2.2, 1.6]} position={[0, 2.5, 0]} color="#2e6b2f" />
      </group>
    </>
  );
};

/** Floating obby course in the sky: platforms, lava, spinning blades, trophy. */
export const ObbySet: React.FC<{ time: number; vanish?: number[]; dusk?: boolean; trophy?: boolean }> = ({ time, vanish = [], dusk = true, trophy = true }) => {
  const plat = [
    { p: [0, 0, 10], c: "#3fd16b", s: [8, 1, 8] },
    { p: [0, 2, -4], c: "#ff4fd8", s: [4, 1, 4] },
    { p: [5, 4, -14], c: "#4fb3ff", s: [3.5, 1, 3.5] },
    { p: [-2, 6, -24], c: "#ffe14f", s: [3.5, 1, 3.5] },
    { p: [4, 8, -34], c: "#ff7a4f", s: [3, 1, 3] },
    { p: [0, 10, -46], c: "#a06bff", s: [7, 1, 7] },
  ] as const;
  return (
    <>
      <color attach="background" args={[dusk ? "#ff9a6b" : "#7cc8ff"]} />
      <fog attach="fog" args={[dusk ? "#f48b70" : "#9ad4ff", 40, 160]} />
      <hemisphereLight args={["#fff1d6", "#ff6a3d", 0.9]} />
      <directionalLight position={[20, 40, 20]} intensity={1.6} color="#fff0d0" />
      {/* Lava sea */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -6, -20]}>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#ff4a12" emissive="#ff3300" emissiveIntensity={0.9 + Math.sin(time * 3) * 0.15} />
      </mesh>
      {/* Clouds */}
      {Array.from({ length: 10 }, (_, i) => (
        <Box key={i} size={[10 + rand(i) * 8, 2.5, 5]} position={[-60 + i * 14, 20 + rand(i + 4) * 14, -70 - rand(i + 9) * 30]} color="#fff4ec" />
      ))}
      {plat.map((pl, i) => {
        const v = vanish[i] ?? 0;
        if (v >= 1) return null;
        return <Box key={i} size={[pl.s[0], pl.s[1], pl.s[2]]} position={[pl.p[0], pl.p[1] - v * 2, pl.p[2]]} color={pl.c} opacity={1 - v} />;
      })}
      {/* Spinning blades */}
      {[
        [0, 3.2, -4],
        [-2, 7.2, -24],
      ].map((b, i) => (
        <group key={i} position={b as [number, number, number]} rotation={[0, time * (3 + i), 0]}>
          <Box size={[7, 0.4, 0.5]} color="#d22" emissive="#a00" emissiveIntensity={0.6} />
          <Box size={[0.8, 1.2, 0.8]} position={[0, -0.6, 0]} color="#444" />
        </group>
      ))}
      {/* Stage sign */}
      <TextPlane text="STAGE 100" position={[0, 16, -50]} width={10} height={2.2} color="#ffffff" stroke="#000" glow />
      {trophy ? (
        <group position={[0, 10.5, -46]} rotation={[0, time * 1.2, 0]}>
          <mesh position={[0, 1.6, 0]}>
            <cylinderGeometry args={[1, 0.5, 1.8, 16]} />
            <meshStandardMaterial color="#f5c518" metalness={0.9} roughness={0.2} emissive="#a87a00" emissiveIntensity={0.5} />
          </mesh>
          <Box size={[0.4, 0.8, 0.4]} position={[0, 0.4, 0]} color="#f5c518" metalness={0.9} roughness={0.2} />
          <Box size={[1.4, 0.3, 1.4]} position={[0, 0, 0]} color="#f5c518" metalness={0.9} roughness={0.2} />
          <pointLight position={[0, 2, 0]} intensity={40} distance={12} color="#ffd34a" />
        </group>
      ) : null}
    </>
  );
};

/** Night garden plots with a fence, glowing flower in the centre. */
export const GardenSet: React.FC<{
  time: number;
  flower?: "gold" | "black" | "none" | "sprout";
  flowerPos?: [number, number, number];
  rivalGold?: number;
  rivalDead?: number;
}> = ({ time, flower = "gold", flowerPos = [0, 0, 0], rivalGold = 0, rivalDead = 0 }) => {
  const plants = (x0: number, z0: number, seed: number, dead: number, gold: number) =>
    Array.from({ length: 12 }, (_, i) => {
      const x = x0 + (i % 4) * 2 - 3;
      const z = z0 + Math.floor(i / 4) * 2 - 2;
      const h = 0.8 + rand(i + seed) * 1.2;
      const leaf = dead > 0.5 ? "#2a2a2a" : gold > 0.5 ? "#f5c518" : "#3faa3a";
      return (
        <group key={i} position={[x, 0, z]}>
          <Box size={[0.25, h, 0.25]} position={[0, h / 2 + 0.3, 0]} color={dead > 0.5 ? "#222" : "#2d7a2a"} />
          <Box size={[0.9, 0.6, 0.9]} position={[0, h + 0.4, 0]} color={leaf} emissive={gold > 0.5 && dead < 0.5 ? "#c99a00" : undefined} emissiveIntensity={gold > 0.5 && dead < 0.5 ? 0.8 : 0} />
        </group>
      );
    });
  const glow = flower === "gold" ? 1.6 + Math.sin(time * 3) * 0.4 : 0;
  return (
    <>
      <NightSky color="#182040" />
      <NightLights intensity={1.1} />
      <Moon position={[30, 50, -120]} />
      <Ground color="#2f5a2a" />
      <Hills />
      {/* My plot */}
      <Box size={[10, 0.5, 8]} position={[0, 0.25, 0]} color="#5a3a22" />
      {/* Rival plot */}
      <Box size={[10, 0.5, 8]} position={[16, 0.25, -4]} color="#5a3a22" />
      {plants(16, -4, 20, rivalDead, rivalGold)}
      {rivalGold > 0.5 && rivalDead < 0.5 ? <pointLight position={[16, 4, -4]} intensity={90} distance={18} color="#ffd34a" /> : null}
      {/* Fences */}
      {Array.from({ length: 14 }, (_, i) => (
        <Box key={i} size={[0.3, 1.6, 0.3]} position={[-6 + i, 0.8, 4.6]} color="#e8d8b8" />
      ))}
      <Box size={[14, 0.25, 0.2]} position={[0.5, 1.2, 4.6]} color="#e8d8b8" />
      {Array.from({ length: 14 }, (_, i) => (
        <Box key={`b${i}`} size={[0.3, 1.6, 0.3]} position={[-6 + i, 0.8, -4.6]} color="#e8d8b8" />
      ))}
      <Box size={[14, 0.25, 0.2]} position={[0.5, 1.2, -4.6]} color="#e8d8b8" />
      {/* Houses behind */}
      <House position={[-14, 0, -26]} color="#b9a27c" />
      <House position={[4, 0, -30]} color="#8aa0b8" roof="#2f3b52" />
      <House position={[24, 0, -24]} color="#c9c1b0" roof="#3b3f4a" />
      <Tree position={[-12, 0, -8]} />
      <Tree position={[30, 0, -10]} s={1.2} />
      {/* The flower */}
      <group position={flowerPos}>
        {flower === "sprout" ? (
          <>
            <Box size={[0.2, 0.8, 0.2]} position={[0, 0.9, 0]} color="#3faa3a" />
            <Box size={[0.5, 0.15, 0.3]} position={[0.2, 1.3, 0]} rotation={[0, 0, 0.4]} color="#f5c518" emissive="#c99a00" emissiveIntensity={1} />
            <pointLight position={[0, 1.6, 0]} intensity={18} distance={6} color="#ffd34a" />
          </>
        ) : flower !== "none" ? (
          <>
            <Box size={[0.3, 3, 0.3]} position={[0, 2, 0]} color={flower === "black" ? "#1a1a1a" : "#2d7a2a"} />
            {Array.from({ length: 6 }, (_, i) => (
              <group key={i} position={[0, 3.6, 0]} rotation={[0, (i / 6) * Math.PI * 2 + time * 0.4, 0]}>
                <Box size={[0.6, 0.2, 1.5]} position={[0, 0, 0.8]} rotation={[-0.4, 0, 0]} color={flower === "black" ? "#111" : "#f5c518"} emissive={flower === "black" ? undefined : "#ffb300"} emissiveIntensity={glow} />
              </group>
            ))}
            <Box size={[0.7, 0.7, 0.7]} position={[0, 3.7, 0]} color={flower === "black" ? "#300" : "#fff6c9"} emissive={flower === "black" ? "#300" : "#ffe680"} emissiveIntensity={glow} />
            {flower === "gold" ? <pointLight position={[0, 4, 0]} intensity={60 + glow * 20} distance={14} color="#ffd34a" /> : null}
          </>
        ) : null}
      </group>
    </>
  );
};
