import React from "react";
import { useThree } from "@react-three/fiber";
import { Easing, interpolate } from "remotion";

export type Vec3 = [number, number, number];

export type CameraMove = {
  from: Vec3;
  to: Vec3;
  lookFrom: Vec3;
  lookTo?: Vec3;
  fov?: number;
  /** Small handheld drift amount. */
  shake?: number;
};

const lerp = (a: Vec3, b: Vec3, t: number): Vec3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/**
 * Drives the R3F camera from the Remotion frame. No useFrame: the camera is
 * set during render so each frame is deterministic.
 */
export const CameraRig: React.FC<CameraMove & { frame: number; duration: number }> = ({
  from,
  to,
  lookFrom,
  lookTo,
  fov = 50,
  shake = 0,
  frame,
  duration,
}) => {
  const camera = useThree((s) => s.camera) as import("three").PerspectiveCamera;
  const t = interpolate(frame, [0, Math.max(1, duration)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const p = lerp(from, to, t);
  const l = lerp(lookFrom, lookTo ?? lookFrom, t);
  const sec = frame / 60;
  const sx = Math.sin(sec * 3.3) * shake + Math.sin(sec * 11) * shake * 0.4;
  const sy = Math.cos(sec * 2.7) * shake * 0.7;
  camera.position.set(p[0] + sx, p[1] + sy, p[2]);
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(l[0] + sx * 0.5, l[1] + sy * 0.5, l[2]);
  return null;
};
