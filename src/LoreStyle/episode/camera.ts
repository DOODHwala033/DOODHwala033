import type { CineKey } from "../kit/Cine";
import type { CameraKey, CameraPreset, CameraSpec } from "./types";

// Camera presets, tuned on the v4 sampler. `L` is the shot's content length
// in frames (including transition pre/post roll). `s` scales the move.
type Built = { keys: CineKey[]; handheld: number; overscan: number };

const preset = (p: CameraPreset, L: number, s: number): Built => {
  const k = (f: number, v: Omit<CineKey, "f">): CineKey => ({ f, ...v });
  switch (p) {
    case "locked":
      return { keys: [k(0, { z: 0 }), k(L, { z: 12 * s, ease: "linear" })], handheld: 0.08, overscan: 1.08 };
    case "push":
      return { keys: [k(0, { z: 0, x: -10 * s }), k(L, { z: 100 * s, x: 10 * s })], handheld: 0.2, overscan: 1.1 };
    case "pushFast":
      return { keys: [k(0, { z: -20 * s }), k(L, { z: 280 * s })], handheld: 0.25, overscan: 1.1 };
    case "pullBack":
      return { keys: [k(0, { z: 240 * s }), k(L, { z: 0, ease: "out" })], handheld: 0.15, overscan: 1.12 };
    case "dollyLeft":
      return { keys: [k(0, { x: 150 * s, z: 0, orbit: 2 * s }), k(L, { x: -150 * s, z: 60 * s, orbit: -2 * s })], handheld: 0.2, overscan: 1.14 };
    case "dollyRight":
      return { keys: [k(0, { x: -150 * s, z: 0, orbit: -2 * s }), k(L, { x: 150 * s, z: 60 * s, orbit: 2 * s })], handheld: 0.2, overscan: 1.14 };
    case "orbitLeft":
      return { keys: [k(0, { orbit: 6 * s, z: 0, y: 20 }), k(L, { orbit: -5 * s, z: 90 * s, y: 10 })], handheld: 0.2, overscan: 1.16 };
    case "orbitRight":
      return { keys: [k(0, { orbit: -6 * s, z: 0, y: 20 }), k(L, { orbit: 5 * s, z: 90 * s, y: 10 })], handheld: 0.2, overscan: 1.16 };
    case "craneDown":
      return { keys: [k(0, { y: -240 * s, z: -40, tilt: 3 * s }), k(L, { y: 0, z: 220 * s, tilt: 0 })], handheld: 0.1, overscan: 1.14 };
    case "craneUp":
      return { keys: [k(0, { y: 0, z: 120 * s, tilt: 0 }), k(L, { y: -200 * s, z: 0, tilt: 3 * s })], handheld: 0.1, overscan: 1.14 };
    case "lowAngle":
      return { keys: [k(0, { orbit: 5 * s, y: 90, z: 0, tilt: -3 * s }), k(L, { orbit: -4 * s, y: 60, z: 90 * s, tilt: -2 * s })], handheld: 0.2, overscan: 1.16 };
    case "highAngle":
      return { keys: [k(0, { y: -150 * s, tilt: 3 * s, z: -60, orbit: 3 * s }), k(L, { y: -60 * s, tilt: 1.5 * s, z: 70 * s, orbit: -2 * s })], handheld: 0.15, overscan: 1.15 };
    case "handheld":
      return { keys: [k(0, { x: 40 * s, orbit: -2 * s, z: 0 }), k(L, { x: -40 * s, orbit: 2 * s, z: 60 * s })], handheld: 0.7, overscan: 1.15 };
  }
};

export const buildCamera = (spec: CameraSpec | undefined, fallback: CameraPreset, L: number, preroll: number, fps: number): Built => {
  const obj = typeof spec === "string" || spec === undefined ? { preset: spec ?? fallback } : spec;
  const base = preset(obj.preset ?? fallback, L, obj.strength ?? 1);
  if (obj.keys && obj.keys.length > 0) {
    base.keys = obj.keys.map((key: CameraKey) => {
      const { t, ...rest } = key;
      return { f: Math.round(preroll + t * fps), ...rest };
    });
  }
  if (obj.handheld !== undefined) base.handheld = obj.handheld;
  return base;
};
