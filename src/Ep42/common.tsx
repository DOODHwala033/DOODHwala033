import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  AdditiveBlending,
  Group,
  Material,
  Mesh,
  MeshBasicMaterial,
} from "three";
import type { Cam } from "../InkMan/ep/stage";
import { V3 } from "./physics";
import { CUTS, FPS, HITS } from "./timing";

export const useScene = (index: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = CUTS[index];
  const len = CUTS[index + 1] - CUTS[index];
  const h = (key: string) => Math.round(HITS[key] * FPS) - start;
  return { f, t: f / fps, k: f / len, len, h, fps };
};
export const C = (p: V3, t: V3, fov = 40, roll = 0): Cam => ({
  p,
  t,
  fov,
  roll,
});
export const add = (a: V3, b: V3): V3 => [
  a[0] + b[0],
  a[1] + b[1],
  a[2] + b[2],
];
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerp3 = (a: V3, b: V3, k: number): V3 => [
  lerp(a[0], b[0], k),
  lerp(a[1], b[1], k),
  lerp(a[2], b[2], k),
];
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const seg = (f: number, a: number, b: number) =>
  clamp01((f - a) / Math.max(1e-6, b - a));
export const sm = (k: number) => {
  const x = clamp01(k);
  return x * x * (3 - 2 * x);
};
export const ease3 = (k: number) => {
  const x = clamp01(k);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const camLerp = (a: Cam, b: Cam, k: number): Cam => ({
  p: lerp3(a.p as V3, b.p as V3, k),
  t: lerp3(a.t as V3, b.t as V3, k),
  fov: lerp(a.fov, b.fov, k),
  roll: lerp(a.roll ?? 0, b.roll ?? 0, k),
});

// Re-materials everything inside (e.g. Makima's glowing soul layer, the PM's
// shadow silhouette) while keeping the exact body and pose.
export const Recolor: React.FC<{
  color: string;
  opacity?: number;
  additive?: boolean;
  children: React.ReactNode;
}> = ({ color, opacity = 1, additive = false, children }) => {
  const ref = useRef<Group>(null);
  const mat = useMemo(
    () =>
      new MeshBasicMaterial({
        color,
        transparent: opacity < 1 || additive,
        opacity,
        depthWrite: !additive,
        blending: additive ? AdditiveBlending : undefined,
        toneMapped: false,
      }),
    [color, opacity, additive],
  );
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      const m = o as Mesh;
      if (m.isMesh) {
        m.material = mat as Material;
        m.castShadow = false;
      }
    });
  });
  return <group ref={ref}>{children}</group>;
};
