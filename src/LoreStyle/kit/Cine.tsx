import React, { createContext, useContext, useId } from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { snoise } from "./Wind";

// v4 cinematic camera: a REAL multi-plane camera.
//
// The v1-v3 <Camera> faked parallax by sliding flat layers at different
// speeds. <Cine> puts every <Layer> at an actual z depth inside a CSS 3D
// perspective, so camera moves produce correct parallax for free:
//
//  - push / dolly-in  (z):     foreground grows faster than background
//  - dolly / truck    (x, y):  near planes slide more than far planes
//  - orbit            (deg):   planes swing around the subject plane
//  - tilt             (deg):   high-angle (+) / low-angle (-) look
//  - roll             (deg):   dutch angle
//  - handheld:        layered noise on position + roll (operator sway)
//  - motionBlur:      directional blur from the camera's own velocity
//
// Each plane is pre-scaled by (P - z) / P, so at rest every set looks
// exactly like it did in 2D: existing sets work unchanged.
//
// Keyframes: [{ f, x, y, z, orbit, tilt, roll, ease }]. A missing value
// holds the previous key's value; ease shapes the segment INTO that key.

export type CineKey = {
  f: number;
  x?: number;
  y?: number;
  z?: number;
  orbit?: number;
  tilt?: number;
  roll?: number;
  ease?: "inOut" | "in" | "out" | "linear" | "expo";
};

type CineState = { x: number; y: number; z: number; orbit: number; tilt: number; roll: number };
export type CineCtxValue = CineState & { P: number; unit: number; overscan: number };

export const CineCtx = createContext<CineCtxValue | null>(null);
export const useCine = () => useContext(CineCtx);

const EASE = {
  inOut: Easing.inOut(Easing.cubic),
  in: Easing.in(Easing.cubic),
  out: Easing.out(Easing.cubic),
  linear: (t: number) => t,
  expo: Easing.inOut(Easing.exp),
};

const PROPS: (keyof CineState)[] = ["x", "y", "z", "orbit", "tilt", "roll"];

export const sampleKeys = (keys: CineKey[], frame: number): CineState => {
  const out: CineState = { x: 0, y: 0, z: 0, orbit: 0, tilt: 0, roll: 0 };
  for (const p of PROPS) {
    // list of keys that define p
    const ks = keys.filter((k) => k[p] !== undefined);
    if (ks.length === 0) continue;
    if (frame <= ks[0].f) {
      out[p] = ks[0][p] as number;
      continue;
    }
    const last = ks[ks.length - 1];
    if (frame >= last.f) {
      out[p] = last[p] as number;
      continue;
    }
    for (let i = 1; i < ks.length; i++) {
      if (frame <= ks[i].f) {
        const a = ks[i - 1];
        const b = ks[i];
        const t = (frame - a.f) / Math.max(1, b.f - a.f);
        const e = EASE[b.ease ?? "inOut"](t);
        out[p] = (a[p] as number) + ((b[p] as number) - (a[p] as number)) * e;
        break;
      }
    }
  }
  return out;
};

const handheldAt = (f: number, h: number, seed: number) => ({
  x: (snoise(f / 38, seed) * 10 + snoise(f / 9, seed + 1) * 1.6) * h,
  y: (snoise(f / 44, seed + 2) * 7 + snoise(f / 10, seed + 3) * 1.4) * h,
  roll: snoise(f / 55, seed + 4) * 0.7 * h,
  z: snoise(f / 70, seed + 5) * 14 * h, // operator breathing in and out
});

export const Cine: React.FC<{
  keys?: CineKey[];
  handheld?: number; // 0 = locked tripod, 0.3 = subtle, 1 = documentary
  perspective?: number;
  depthUnit?: number; // px of z per 1.0 of Layer depth
  overscan?: number; // extra scale on far planes so orbits never show edges
  motionBlur?: number; // 0 = off, 1 = 180° shutter-ish
  seed?: number;
  children: React.ReactNode;
}> = ({ keys = [{ f: 0 }], handheld = 0, perspective = 1600, depthUnit = 700, overscan = 1.08, motionBlur = 0.8, seed = 0, children }) => {
  const frame = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  const at = (f: number) => {
    const s = sampleKeys(keys, f);
    const hh = handheldAt(f, handheld, seed);
    return { x: s.x + hh.x, y: s.y + hh.y, z: s.z + hh.z, orbit: s.orbit, tilt: s.tilt, roll: s.roll + hh.roll };
  };
  const c = at(frame);
  const prev = at(frame - 1);
  // screen-space velocity of the subject plane (px / frame)
  const vx = (c.x - prev.x) + (c.orbit - prev.orbit) * 14;
  const vy = (c.y - prev.y) + (c.tilt - prev.tilt) * 14;
  const vz = (c.z - prev.z) * 0.35;
  const bx = Math.min(40, Math.abs(vx) * 0.5 * motionBlur + Math.abs(vz) * 0.4 * motionBlur);
  const by = Math.min(40, Math.abs(vy) * 0.5 * motionBlur + Math.abs(vz) * 0.4 * motionBlur);
  const blurOn = bx > 1.4 || by > 1.4; // slow moves stay sharp
  return (
    <CineCtx.Provider value={{ ...c, P: perspective, unit: depthUnit, overscan }}>
      {blurOn && (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id={`cmb${id}`} x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} />
          </filter>
        </svg>
      )}
      <AbsoluteFill style={{ overflow: "hidden", filter: blurOn ? `url(#cmb${id})` : undefined }}>
        <AbsoluteFill style={{ perspective, perspectiveOrigin: "50% 50%" }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    </CineCtx.Provider>
  );
};

// Transform for a plane at Layer depth `depth` (1 = subject plane).
export const planeTransform = (cam: CineCtxValue, depth: number) => {
  const zL = -(depth - 1) * cam.unit;
  const comp = (cam.P - zL) / cam.P;
  const over = depth > 1.15 ? cam.overscan : 1;
  return `translateZ(${cam.z}px) rotateZ(${cam.roll}deg) rotateX(${-cam.tilt}deg) rotateY(${-cam.orbit}deg) translate3d(${-cam.x}px, ${-cam.y}px, ${zL}px) scale(${comp * over})`;
};

// Light streak / anamorphic flare: a thin horizontal glow line through a
// light source. Cheap "lens" detail that sells a filmed look.
export const LensStreak: React.FC<{ x: number; y: number; color?: string; width?: number; strength?: number }> = ({
  x,
  y,
  color = "#9fc8ff",
  width = 900,
  strength = 0.6,
}) => {
  const frame = useCurrentFrame();
  const flick = strength * (0.85 + 0.15 * Math.sin(frame / 7 + x));
  return (
    <div
      style={{
        position: "absolute",
        left: x - width / 2,
        top: y - 3,
        width,
        height: 6,
        borderRadius: 3,
        background: `linear-gradient(90deg, transparent, ${color} 40%, white 50%, ${color} 60%, transparent)`,
        opacity: flick,
        filter: "blur(2px)",
        mixBlendMode: "screen",
        pointerEvents: "none",
      }}
    />
  );
};
