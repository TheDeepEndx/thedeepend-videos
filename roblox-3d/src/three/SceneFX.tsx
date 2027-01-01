import React, { useEffect, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  BloomEffect,
  BrightnessContrastEffect,
  DepthOfFieldEffect,
  EffectComposer,
  EffectPass,
  HueSaturationEffect,
  RenderPass,
  SMAAEffect,
  ToneMappingEffect,
  ToneMappingMode,
  VignetteEffect,
} from "postprocessing";
import { N8AOPostPass } from "n8ao";
import type { Vec3 } from "./Camera";

const setupShadows = (scene: THREE.Scene, pos: Vec3, look: Vec3, cine?: boolean) => {
  const focus = new THREE.Vector3(...look);
  const toCam = new THREE.Vector3(...pos).sub(focus);
  const centre = focus.clone().add(toCam.clone().multiplyScalar(0.2));
  let sun: THREE.DirectionalLight | null = null;
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      const mat = m.material as THREE.Material;
      const solid = !mat.transparent && mat.type !== "MeshBasicMaterial";
      m.castShadow = solid && !m.userData.noCast;
      m.receiveShadow = solid;
    }
    const l = o as THREE.DirectionalLight;
    if (l.isDirectionalLight && (!sun || l.intensity > (sun as THREE.DirectionalLight).intensity)) sun = l;
  });
  const s = sun as THREE.DirectionalLight | null;
  if (!s) return;
  if (!s.userData.dir) s.userData.dir = s.position.clone().normalize();
  const dir = s.userData.dir as THREE.Vector3;
  s.castShadow = true;
  if (!s.target.parent) scene.add(s.target);
  s.target.position.copy(centre);
  s.target.updateMatrixWorld();
  s.position.copy(centre).add(dir.clone().multiplyScalar(80));
  s.updateMatrixWorld();
  const span = Math.min(45, Math.max(10, toCam.length() * 1.6));
  const cam = s.shadow.camera;
  cam.left = -span;
  cam.right = span;
  cam.top = span;
  cam.bottom = -span;
  cam.near = 1;
  cam.far = 200;
  cam.updateProjectionMatrix();
  s.shadow.mapSize.set(2048, 2048);
  s.shadow.bias = -0.0004;
  s.shadow.normalBias = 0.03;
  s.shadow.radius = cine ? 3.2 : 1.6;
};

/**
 * Game-like finish for every shot (Dec 27 2026: "look more like actual Roblox"): crisp sun shadows that follow the
 * camera, light contact shading, glow only on lamps, true colours. No vignette, no film colours, and the background
 * stays sharp unless a shot asks for blur with dof.
 * The composer is built synchronously so the very first frame of a shot is already finished.
 */
export const SceneFX: React.FC<{ pos: Vec3; look: Vec3; frame: number; dof?: number; ao?: number; cine?: boolean }> = ({ pos, look, dof = 0, ao = 1, cine }) => {
  const { gl, scene, camera, size } = useThree();

  const fx = useMemo(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFShadowMap;
    gl.toneMapping = THREE.NoToneMapping;
    const composer = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType });
    composer.addPass(new RenderPass(scene, camera));
    const aoPass = new N8AOPostPass(scene, camera, size.width, size.height);
    aoPass.configuration.aoRadius = cine ? 2.6 : 1.6;
    aoPass.configuration.distanceFalloff = 1;
    aoPass.configuration.intensity = (cine ? 2.5 : 1.7) * ao;
    aoPass.configuration.halfRes = true;
    aoPass.setQualityMode("Medium");
    composer.addPass(aoPass);
    const dofEffect = new DepthOfFieldEffect(camera, { focusDistance: 0.02, focalLength: 0.05, bokehScale: 1 });
    dofEffect.target = new THREE.Vector3();
    composer.addPass(new EffectPass(camera, dofEffect));
    const bloom = new BloomEffect({ luminanceThreshold: cine ? 1.3 : 1.0, luminanceSmoothing: 0.15, intensity: cine ? 0.75 : 0.4, mipmapBlur: true });
    const tone = new ToneMappingEffect({ mode: cine ? ToneMappingMode.ACES_FILMIC : ToneMappingMode.NEUTRAL });
    composer.addPass(new EffectPass(camera, bloom, tone));
    if (cine) composer.addPass(new EffectPass(camera, new HueSaturationEffect({ saturation: 0.06 }), new BrightnessContrastEffect({ brightness: 0.0, contrast: 0.03 }), new VignetteEffect({ offset: 0.28, darkness: 0.5 })));
    composer.addPass(new EffectPass(camera, new SMAAEffect()));
    composer.setSize(size.width, size.height);
    return { composer, dofEffect };
  }, [gl, scene, camera, size.width, size.height, ao, cine]);

  useEffect(() => () => fx.composer.dispose(), [fx]);

  const dist = Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]);
  // Close-ups get a shallow focus; wides stay crisp.
  const bokeh = dof * Math.max(0, Math.min(5, (16 - dist) / 2.6));

  const apply = () => {
    setupShadows(scene, pos, look, cine);
    (fx.dofEffect.target as THREE.Vector3).set(...look);
    fx.dofEffect.bokehScale = bokeh;
    fx.dofEffect.cocMaterial.focusRange = Math.max(0.6, dist * 0.35);
  };

  useLayoutEffect(apply);
  useFrame((_, delta) => {
    apply();
    fx.composer.render(delta);
  }, 1);
  return null;
};
