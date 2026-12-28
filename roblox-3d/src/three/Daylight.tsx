import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

/** Clear game daylight: white early-afternoon sun, strong sky fill, blue sky with a pale horizon, no fog. */
export const Daylight: React.FC<{ sun?: [number, number, number]; power?: number; fill?: number; indoor?: boolean }> = ({ sun = [-26, 46, 34], power = 2.7, fill = 1, indoor }) => (
  <>
    <directionalLight position={sun} userData={{ dir: new THREE.Vector3(...sun).normalize() }} intensity={indoor ? power * 0.72 : power} color="#fff7ea" />
    <hemisphereLight args={["#d6e8ff", "#b3aa94", (indoor ? 1.7 : 1.25) * fill]} />
    <ambientLight intensity={(indoor ? 0.75 : 0.5) * fill} color="#ffffff" />
  </>
);
export const Sky: React.FC<{ top?: string; mid?: string; horizon?: string; clouds?: boolean; drift?: number }> = ({ top = "#2c86c9", mid = "#67b7e4", horizon = "#d3eaf0", clouds = true, drift = 0 }) => {
  const { camera } = useThree();
  const { geo, puff } = useMemo(() => {
    const g = new THREE.SphereGeometry(380, 32, 24), p = g.attributes.position, c: number[] = [], A = new THREE.Color(top), B = new THREE.Color(mid), C = new THREE.Color(horizon), q = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const e = p.getY(i) / 380; if (e < 0.02) q.copy(C); else if (e < 0.3) q.copy(C).lerp(B, Math.pow((e - 0.02) / 0.28, 0.75)); else q.copy(B).lerp(A, Math.min(1, (e - 0.3) / 0.5)); c.push(q.r, q.g, q.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; const x = cv.getContext("2d")!; x.filter = "blur(9px)"; for (const [a, b, r, o] of [[256, 150, 74, 0.95], [180, 168, 54, 0.9], [330, 166, 58, 0.9], [120, 182, 36, 0.8], [398, 182, 38, 0.8], [220, 118, 46, 0.9], [296, 112, 42, 0.85]]) { x.fillStyle = `rgba(255,255,255,${o})`; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } x.globalCompositeOperation = "source-atop"; const gr = x.createLinearGradient(0, 90, 0, 220); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(160,190,215,0.55)"); x.fillStyle = gr; x.fillRect(0, 0, 512, 256); x.globalCompositeOperation = "destination-out"; x.filter = "none"; const cut = x.createLinearGradient(0, 184, 0, 214); cut.addColorStop(0, "rgba(0,0,0,0)"); cut.addColorStop(1, "rgba(0,0,0,1)"); x.fillStyle = cut; x.fillRect(0, 184, 512, 72);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return { geo: g, puff: t };
  }, [top, mid, horizon]);
  const at = camera.position;
  return (
    <group position={[at.x, 0, at.z]}>
      <mesh geometry={geo}><meshBasicMaterial vertexColors side={THREE.BackSide} toneMapped={false} fog={false} depthWrite={false} /></mesh>
      {clouds ? [[-0.55, 66, 1.1], [0.35, 88, 1.35], [1.25, 58, 0.9], [2.3, 78, 1.2], [3.3, 62, 1], [4.3, 92, 1.3], [5.2, 70, 1.0]].map(([a, y, s], i) => { const b = a + drift; return <sprite key={i} position={[Math.sin(b) * -300, y, Math.cos(b) * -300]} scale={[120 * s, 60 * s, 1]}><spriteMaterial map={puff} transparent depthWrite={false} toneMapped={false} fog={false} opacity={0.92} /></sprite>; }) : null}
    </group>
  );
};
