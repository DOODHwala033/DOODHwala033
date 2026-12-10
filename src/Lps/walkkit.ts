// Walk kit (EP60 refinement): a FOOT-LOCKED walk. The stance foot stays planted on the floor while the body passes over
// it (two-bone leg IK per frame), the swing foot lifts in an arc and lands one stride ahead, the hips bob (lowest at
// heel strike, highest at mid-stance), the pelvis and shoulders counter-rotate, the arms swing opposite the legs and
// the head stays level. Distance travelled and leg motion come from the SAME number, so feet never slide or float.
// Deterministic: a pure function of the distance walked (use with the shot's move(lf) curve).
import { THIGH, SHIN, HIP_Y, type Leg, type Pose } from "./design";

const ANKLE_Y = 0.1; // ankle height of a planted foot (matches the standing pose: sole on the floor)
const ss = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

/** two-bone IK in the sagittal plane: hip -> ankle offset (dz forward, v down) -> lift, knee, foot (flat to floor) */
export const legIK = (dz: number, v: number, footPitch = 0): Leg & { reach: number } => {
  const d = Math.min(THIGH + SHIN - 1e-4, Math.max(0.05, Math.hypot(dz, v)));
  const a = Math.atan2(dz, v); // direction hip -> ankle, from straight down (forward = +)
  const cosHip = (THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d);
  const cosKnee = (THIGH * THIGH + SHIN * SHIN - d * d) / (2 * THIGH * SHIN);
  const lift = a + Math.acos(Math.max(-1, Math.min(1, cosHip)));
  const knee = Math.PI - Math.acos(Math.max(-1, Math.min(1, cosKnee)));
  return { lift, out: 0.07, knee, foot: lift - knee + footPitch, reach: d };
};

export type WalkOut = { pose: Partial<Pose>; bob: number };
/**
 * dist: metres walked (world) so far; scale: character height / 1.8; stride: step length in metres (one foot to the
 * other); base: the standing pose the arms and spine come from; speed: m/s (scales arm swing); heavy: 0..1 (a sad,
 * heavy walk: shorter lift, more knee, head down).
 */
export const plantedWalk = (base: Pose, dist: number, scale: number, stride = 0.5, speed = 1, heavy = 0): WalkOut => {
  const S = stride / scale; // stride in character units
  const D = Math.max(0, dist) / scale;
  const a = Math.min(1, speed * 1.2); // 0 = standing still, 1 = full walk (blends in from rest)
  const crouch = 0.028 + 0.012 * heavy;
  const legAt = (phase: number) => {
    // phase 0..1: 0-0.5 stance (planted foot slides back relative to the hip exactly as fast as the body moves),
    // 0.5-1 swing (the foot travels forward with an eased arc)
    const p = ((phase % 1) + 1) % 1;
    let dz: number, up: number, pitch: number;
    if (p < 0.5) {
      dz = S * (0.5 - p * 2);
      up = 0;
      pitch = p > 0.38 ? -0.5 * ss((p - 0.38) / 0.12) : 0; // heel lifts, toe pushes off
    } else {
      const s = (p - 0.5) * 2;
      const e = ss(s);
      dz = S * (-0.5 + e);
      up = (0.075 - 0.025 * heavy) * Math.sin(Math.PI * s);
      pitch = 0.25 * Math.sin(Math.PI * s) - 0.15 * ss((s - 0.7) / 0.3); // toe clears, then heel leads into the strike
    }
    return { dz, up, pitch };
  };
  const ph = D / (2 * S); // one full cycle = two steps
  const p01 = ((ph % 1) + 1) % 1;
  // hips: lowest at heel strike (p = 0, 0.5), highest at mid-stance (0.25, 0.75)
  const bob = (0.022 - 0.006 * heavy) * (0.5 + 0.5 * Math.cos(4 * Math.PI * p01));
  const hipH = HIP_Y - crouch - bob * a;
  const L = legAt(ph);
  const R = legAt(ph + 0.5);
  const ik = (l: { dz: number; up: number; pitch: number }) => legIK(l.dz * a, hipH - (ANKLE_Y + l.up * a), l.pitch * a);
  const lL = ik(L);
  const lR = ik(R);
  const swing = Math.sin(2 * Math.PI * ph) * (0.22 - 0.08 * heavy) * a; // small, like the reference walks // arms opposite the legs
  const twist = Math.sin(2 * Math.PI * ph) * 0.07 * a; // pelvis/shoulder counter-rotation
  return {
    bob,
    pose: {
      hipDrop: (base.hipDrop ?? 0) + crouch + bob * a,
      legL: { ...base.legL, lift: lL.lift, knee: lL.knee, foot: lL.foot, out: 0.07 },
      legR: { ...base.legR, lift: lR.lift, knee: lR.knee, foot: lR.foot, out: 0.07 },
      armL: { ...base.armL, lift: base.armL.lift - swing, elbow: base.armL.elbow + 0.12 * a + Math.max(0, -swing) * 0.4 },
      armR: { ...base.armR, lift: base.armR.lift + swing, elbow: base.armR.elbow + 0.12 * a + Math.max(0, swing) * 0.4 },
      twist: (base.twist ?? 0) - twist,
      spine: (base.spine ?? 0) + 0.04 * a + 0.06 * heavy,
      // the head counters the twist and the bob so the eyes stay level
      headYaw: (base.headYaw ?? 0) + twist * 0.8,
      headPitch: (base.headPitch ?? 0) - 0.03 * a + 0.12 * heavy,
    },
  };
};
