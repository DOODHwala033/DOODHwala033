// LPS hand kit (EP56): grips, finger life and holding physics, layered on any keyed pose.
//  - GRIPS: hand shapes (per-finger curl, spread, thumb curl + opposition, wrist flexion) for how a hand holds things.
//    Applied to the KEYED pose (before the bio kit), so the bio kit's per-finger springs roll a grip closed finger by
//    finger (index first, pinky last) and open it with a little overlap — never a snap.
//  - fingerLife: after the springs, tiny incommensurate finger drifts so a resting hand is never frozen; a talking
//    hand gets a slow wave that rolls across the fingers.
//  - holdSway: a held prop lags the hand like a weight on a soft wrist: the lag angle comes from the hand's angular
//    velocity (target minus sprung pose), integrated through a damped spring.
// Everything is a pure function of the local frame (deterministic).
import type { Arm, Pose } from "./design";

export type Grip = "relaxed" | "power" | "pinch" | "lpinch" | "pen" | "flat" | "open" | "explain" | "thumb" | "point" | "fist" | "cradle";
type Shape = { fingers: number[]; spread: number; thumb: number; thumbOp: number; wristFlex?: number };
export const GRIPS: Record<Grip, Shape> = {
  relaxed: { fingers: [0.28, 0.36, 0.44, 0.52], spread: 0.12, thumb: 0.25, thumbOp: 0.35 },
  // knife, handset, bar: every finger wrapped, thumb locked over the index
  power: { fingers: [0.84, 0.9, 0.93, 0.96], spread: 0.04, thumb: 0.8, thumbOp: 0.85 },
  // page corner, card: thumb and index meet, the others follow loosely
  pinch: { fingers: [0.52, 0.48, 0.5, 0.55], spread: 0.08, thumb: 0.55, thumbOp: 0.95, wristFlex: 0.1 },
  // L's grip: thumb + index pinch, the other three fingers held up and splayed
  lpinch: { fingers: [0.62, 0.12, 0.08, 0.04], spread: 0.75, thumb: 0.6, thumbOp: 0.95 },
  // tripod pen grip
  pen: { fingers: [0.5, 0.58, 0.82, 0.9], spread: 0.05, thumb: 0.55, thumbOp: 0.85, wristFlex: 0.15 },
  // holding a folder/file with a flat hand: fingers under, thumb on top
  flat: { fingers: [0.22, 0.26, 0.3, 0.34], spread: 0.06, thumb: 0.15, thumbOp: 0.15 },
  open: { fingers: [0.06, 0.08, 0.1, 0.14], spread: 0.55, thumb: 0.05, thumbOp: 0.1 },
  // Johan's explaining hand: open, soft, fingers slightly cupped
  explain: { fingers: [0.14, 0.2, 0.26, 0.32], spread: 0.4, thumb: 0.15, thumbOp: 0.3, wristFlex: -0.15 },
  // thumb to the lips: thumb straight up, fingers curled loose under the chin
  thumb: { fingers: [0.62, 0.74, 0.8, 0.86], spread: 0.08, thumb: 0.05, thumbOp: 0.25 },
  point: { fingers: [0.0, 0.88, 0.92, 0.95], spread: 0.08, thumb: 0.65, thumbOp: 0.7 },
  fist: { fingers: [1.0, 1.0, 1.0, 1.0], spread: 0, thumb: 0.9, thumbOp: 0.9 },
  // cupping (tea cup, sugar cube in the palm)
  cradle: { fingers: [0.42, 0.46, 0.5, 0.55], spread: 0.18, thumb: 0.35, thumbOp: 0.6 },
};
/** put a grip on an arm (keyed pose); w blends from the arm's own curl (0) to the full grip (1) */
export const grip = (arm: Arm, g: Grip, w = 1): Arm => {
  const s = GRIPS[g];
  const own = [0, 1, 2, 3].map((i) => arm.fingers?.[i] ?? arm.curl + [-0.05, 0, 0.05, 0.1][i] * (0.4 + arm.curl));
  const mix = (a: number, b: number) => a + (b - a) * w;
  return {
    ...arm,
    fingers: own.map((f, i) => mix(f, s.fingers[i])),
    curl: mix(arm.curl, s.fingers[1]),
    spread: mix(arm.spread ?? 0.12, s.spread),
    thumb: mix(arm.thumb ?? 0.25, s.thumb),
    thumbOp: mix(arm.thumbOp ?? 0.35, s.thumbOp),
    wristFlex: mix(arm.wristFlex ?? 0, s.wristFlex ?? 0),
  };
};
export const gripPose = (p: Pose, side: "L" | "R" | "both", g: Grip, w = 1): Pose => ({
  ...p,
  armL: side !== "R" ? grip(p.armL, g, w) : p.armL,
  armR: side !== "L" ? grip(p.armR, g, w) : p.armR,
});

const hash = (x: number) => {
  const v = Math.sin(x * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
/** finger life: incommensurate micro drifts per finger (+ a rolling wave when the hand is talking) */
export const fingerLife = (arm: Arm, f: number, seed: number, talk = 0): Arm => {
  const base = arm.fingers ?? [0, 1, 2, 3].map((i) => arm.curl + [-0.05, 0, 0.05, 0.1][i] * (0.4 + arm.curl));
  const fingers = base.map((c, i) => {
    const drift = 0.035 * Math.sin(f / (21 + i * 3.7) + seed * 1.3 + i * 1.1) + 0.015 * Math.sin(f / (7.3 + i) + seed + i * 2.1);
    const wave = talk * 0.16 * Math.max(0, Math.sin(f * 0.16 - i * 0.55 + seed));
    return c + drift + wave;
  });
  return {
    ...arm,
    fingers,
    spread: (arm.spread ?? 0.12) + talk * 0.1 * Math.sin(f * 0.11 + seed) + 0.02 * Math.sin(f / 33 + seed),
    thumb: (arm.thumb ?? 0.25) + 0.03 * Math.sin(f / 27 + seed * 2.3),
    wristFlex: (arm.wristFlex ?? 0) + talk * 0.12 * Math.sin(f * 0.09 + seed * 0.7) + 0.02 * Math.sin(f / 41 + seed),
  };
};
export const lifeHands = (p: Pose, f: number, seed: number, talkL = 0, talkR = 0): Pose => ({
  ...p,
  armL: fingerLife(p.armL, f, seed + hash(seed) * 10, talkL),
  armR: fingerLife(p.armR, f, seed + 5 + hash(seed + 1) * 10, talkR),
});

/** holding physics: the prop lags the hand. drive(ff) = the hand's swing angle (rad) at local frame ff (e.g. elbow +
 * lift); the lag is a damped spring chasing the hand, returned as an angle to tilt the prop by (opposite the motion) */
export const holdSway = (lf: number, drive: (ff: number) => number, hz = 2.2, zeta = 0.35, gain = 0.6): number => {
  const w = 2 * Math.PI * hz;
  const dt = 1 / 60;
  let x = drive(0);
  let v = 0;
  const steps = Math.floor(lf * 2);
  for (let s = 1; s <= steps; s++) {
    v += (w * w * (drive(s / 2) - x) - 2 * zeta * w * v) * dt;
    x += v * dt;
  }
  return (x - drive(lf)) * gain;
};
