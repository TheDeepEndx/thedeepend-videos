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

/** Camera position and look point for a frame (shared by the rig and depth of field). */
export const camState = (m: CameraMove, frame: number, duration: number) => {
  const t = interpolate(frame, [0, Math.max(1, duration)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const p = lerp(m.from, m.to, t);
  const l = lerp(m.lookFrom, m.lookTo ?? m.lookFrom, t);
  const sec = frame / 60;
  // Always a touch of handheld drift, like a real camera operator.
  const shake = (m.shake ?? 0) + 0.025;
  const sx = Math.sin(sec * 1.3) * shake + Math.sin(sec * 3.1) * shake * 0.35;
  const sy = Math.cos(sec * 1.1) * shake * 0.7;
  const pos: Vec3 = [p[0] + sx, p[1] + sy, p[2]];
  const look: Vec3 = [l[0] + sx * 0.5, l[1] + sy * 0.5, l[2]];
  return { pos, look };
};

/**
 * Drives the R3F camera from the Remotion frame. No useFrame: the camera is
 * set during render so each frame is deterministic.
 */
export const CameraRig: React.FC<CameraMove & { frame: number; duration: number }> = (props) => {
  const { fov = 50, frame, duration } = props;
  const camera = useThree((s) => s.camera) as import("three").PerspectiveCamera;
  const { pos, look } = camState(props, frame, duration);
  camera.position.set(pos[0], pos[1], pos[2]);
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(look[0], look[1], look[2]);
  return null;
};
