// LPS-EP02 motion: extra poses, pose-key sampling with anticipation/settle,
// procedural walk cycles, idle life (breathing, weight shift, blinks) and
// expression blending. Everything is a pure function of the frame.
import { EXPRESSIONS, mixPose, POSES, type Arm, type Expr, type Leg, type Pose } from "../Lps/design";

const seatLegs = (drop = 0.4): Pick<Pose, "legL" | "legR" | "hipDrop"> => ({
  legL: { lift: 1.5, out: 0.1, knee: 1.48, foot: 0.05 },
  legR: { lift: 1.5, out: 0.1, knee: 1.48, foot: 0.05 },
  hipDrop: drop,
});
const relaxed: Arm = { lift: 0.06, out: 0.1, elbow: 0.16, curl: 0.35, thumb: 0.2 };
const phoneArms = { armL: { lift: 0.5, out: -0.05, elbow: 1.45, curl: 0.5, twist: -0.55 }, armR: { lift: 0.52, out: -0.05, elbow: 1.5, curl: 0.55, twist: -0.6, thumb: 0.7 } };

export const EXTRA_POSES: Record<string, Pose> = {
  sit_desk_type: { ...seatLegs(), armL: { lift: 0.75, out: 0.02, elbow: 0.95, curl: 0.25, twist: -0.25 }, armR: { lift: 0.75, out: 0.02, elbow: 0.95, curl: 0.25, twist: -0.25 }, spine: 0.12, headPitch: 0.12 },
  sit_desk_phone: { ...seatLegs(), ...phoneArms, spine: 0.14, headPitch: 0.34 },
  anchor_sit: { ...seatLegs(), armL: { lift: 0.62, out: 0.05, elbow: 0.85, curl: 0.4, twist: -0.2 }, armR: { lift: 0.62, out: 0.05, elbow: 0.85, curl: 0.4, twist: -0.2 }, spine: 0.1, headPitch: 0.05 },
  sit_armchair_grip: { ...seatLegs(0.43), armL: { lift: 0.3, out: 0.28, elbow: 0.7, curl: 0.95, thumb: 0.8 }, armR: { lift: 0.3, out: 0.28, elbow: 0.7, curl: 0.95, thumb: 0.8 }, spine: -0.12, headPitch: 0.05 },
  sit_phone_look: { ...seatLegs(0.43), armL: { lift: 0.3, out: 0.28, elbow: 0.7, curl: 0.7 }, armR: { lift: 0.62, out: -0.08, elbow: 1.75, curl: 0.6, twist: -0.5, thumb: 0.7 }, spine: 0.02, headPitch: 0.22, headRoll: -0.12 },
  car_seat: { ...seatLegs(0.38), ...phoneArms, spine: -0.05, headPitch: 0.3 },
  phone_type: { legL: { lift: 0, out: 0.04, knee: 0.04 }, legR: { lift: 0.02, out: 0.04, knee: 0.08 }, ...phoneArms, spine: 0.1, headPitch: 0.36 },
  stand_coat: { ...POSES.stand_idle, armL: { ...relaxed, curl: 0.6 }, armR: { ...relaxed, curl: 0.6 }, spine: 0.06, headPitch: 0.08 },
  // ---- EP01 v2 (shared library)
  // lying poses: the episode wraps the character in a lying root (back on the ground, head toward -Z)
  lie_clouds: { legL: { lift: 0.65, out: 0.1, knee: 1.25 }, legR: { lift: 0.05, out: 0.05, knee: 0.05 }, armL: { lift: 2.75, out: 0.42, elbow: 2.3, curl: 0.5 }, armR: { lift: 2.75, out: 0.42, elbow: 2.3, curl: 0.5 }, headPitch: -0.12 },
  lie_catch_paper: { legL: { lift: 0.65, out: 0.1, knee: 1.25 }, legR: { lift: 0.05, out: 0.05, knee: 0.05 }, armL: { lift: 2.75, out: 0.42, elbow: 2.3, curl: 0.5 }, armR: { lift: 1.55, out: 0.12, elbow: 0.08, curl: 0.75, thumb: 0.6 }, headPitch: -0.12 },
  lie_yawn_stretch: { legL: { lift: 0.2, out: 0.1, knee: 0.3 }, legR: { lift: 0.05, out: 0.05, knee: 0.05 }, armL: { lift: 2.95, out: 0.2, elbow: 0.2, curl: 0.2 }, armR: { lift: 2.95, out: 0.2, elbow: 0.2, curl: 0.2 }, headPitch: -0.25 },
  guest_chair_slouch: { legL: { lift: 1.35, out: -0.32, knee: 0.95 }, legR: { lift: 1.5, out: 0.1, knee: 1.45 }, hipDrop: 0.42, armL: { lift: 0.25, out: 0.45, elbow: 0.35, curl: 0.4 }, armR: { lift: 0.4, out: 0.12, elbow: 0.9, curl: 0.5 }, spine: -0.2, headPitch: 0.05, headRoll: 0.06 },
  yawn_sit: { legL: { lift: 1.35, out: -0.32, knee: 0.95 }, legR: { lift: 1.5, out: 0.1, knee: 1.45 }, hipDrop: 0.42, armL: { lift: 2.6, out: 0.35, elbow: 0.9, curl: 0.6 }, armR: { lift: 2.6, out: 0.35, elbow: 0.9, curl: 0.6 }, spine: -0.18, headPitch: -0.28 },
  sit_bed_edge: { legL: { lift: 1.45, out: 0.16, knee: 1.5 }, legR: { lift: 1.45, out: 0.16, knee: 1.5 }, hipDrop: 0.45, armL: { lift: 0.62, out: 0.05, elbow: 1.05, curl: 0.5, twist: -0.3 }, armR: { lift: 0.62, out: 0.05, elbow: 1.05, curl: 0.5, twist: -0.3 }, spine: 0.38, headPitch: 0.0 },
  reach_lamp: { legL: { lift: 1.45, out: 0.16, knee: 1.5 }, legR: { lift: 1.45, out: 0.16, knee: 1.5 }, hipDrop: 0.45, armL: { lift: 0.62, out: 0.05, elbow: 1.05, curl: 0.5, twist: -0.3 }, armR: { lift: 1.15, out: 0.45, elbow: 0.25, curl: 0.3 }, spine: 0.25, twist: -0.25, headYaw: -0.3 },
  frozen_step: { legL: { lift: 0.62, out: 0.05, knee: 0.95 }, legR: { lift: -0.15, out: 0.05, knee: 0.3 }, armL: { lift: 0.5, out: 0.3, elbow: 0.5, curl: 0.6 }, armR: { lift: 1.1, out: 0.2, elbow: 0.9, curl: 0.8 }, spine: 0.25, headPitch: -0.12, hipDrop: 0.06 },
  paint_a: { ...POSES.stand_idle, armR: { lift: 1.62, out: 0.1, elbow: 0.4, curl: 0.85, thumb: 0.8 }, armL: { lift: 0.1, out: 0.15, elbow: 0.3, curl: 0.5 }, twist: -0.12, spine: 0.06 },
  paint_b: { ...POSES.stand_idle, armR: { lift: 1.2, out: 0.5, elbow: 0.75, curl: 0.85, thumb: 0.8 }, armL: { lift: 0.1, out: 0.15, elbow: 0.3, curl: 0.5 }, twist: 0.12, spine: 0.06 },
  sit_wall_lean: { legL: { lift: 1.25, out: 0.18, knee: 1.95 }, legR: { lift: 1.25, out: 0.18, knee: 1.95 }, hipDrop: 0.8, armL: { lift: 0.75, out: 0.1, elbow: 0.6, curl: 0.5 }, armR: { lift: 0.75, out: 0.1, elbow: 0.6, curl: 0.5 }, spine: -0.18, headPitch: 0.08 },
  sit_wall_seal: { legL: { lift: 1.25, out: 0.18, knee: 1.95 }, legR: { lift: 1.25, out: 0.18, knee: 1.95 }, hipDrop: 0.8, armL: { lift: 1.02, out: -0.05, elbow: 1.35, curl: 0.85, thumb: 0.9, twist: -0.68, wrist: 0.25 }, armR: { lift: 1.02, out: -0.05, elbow: 1.35, curl: 0.85, thumb: 0.9, twist: -0.68, wrist: 0.25 }, spine: -0.05, headPitch: 0.0 },
  admire_tilt: { ...POSES.stand_idle, armL: { lift: -0.42, out: -0.05, elbow: 0.6, curl: 0.8, twist: 0.7 }, armR: { lift: -0.42, out: -0.05, elbow: 0.6, curl: 0.8, twist: 0.7 }, headRoll: 0.2, headPitch: -0.05, spine: -0.03 },
  door_open_step: { legL: { lift: 0.25, out: 0.04, knee: 0.15 }, legR: { lift: -0.1, out: 0.04, knee: 0.15 }, armR: { lift: 1.0, out: 0.4, elbow: 0.2, curl: 0.3 }, armL: { lift: -0.1, out: 0.12, elbow: 0.3, curl: 0.5 }, spine: 0.05 },
  frozen_coat: {
    legL: { lift: 0.35, out: 0.04, knee: 0.25 }, legR: { lift: -0.22, out: 0.04, knee: 0.2 },
    armL: { lift: -0.25, out: 0.12, elbow: 0.3, curl: 0.5 }, armR: { lift: 0.3, out: 0.12, elbow: 0.4, curl: 0.5 }, spine: 0.04,
  },
};
export const poseOf = (name: string): Pose => EXTRA_POSES[name] ?? POSES[name] ?? POSES.stand_idle;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (k: number) => {
  const x = clamp01(k);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
// ---------------------------------------------------------------- procedural walks
const isWalk = (n: string) => n === "walk_a" || n === "walk_b" || n === "cuffed_walk_a" || n === "cuffed_walk_b" || n === "sneak";
export const walkPose = (t: number, cuffed: boolean, sneak = false): Pose => {
  // t in steps (1 step = 16 frames); phase 0..2pi per two steps
  const ph = t * Math.PI;
  const s = Math.sin(ph);
  const c = Math.cos(ph);
  const leg = (sg: number): Leg => {
    const sw = sg * s;
    return { lift: 0.36 * sw, out: 0.03, knee: 0.08 + Math.max(0, sg * c) * 0.7, foot: -0.2 * sw };
  };
  const armSwing = (sg: number): Arm =>
    cuffed ? { lift: -0.5, out: -0.08, elbow: 0.55, curl: 0.8, twist: 0.7 } : { lift: -0.3 * sg * s, out: 0.1, elbow: 0.25 + 0.15 * Math.max(0, -sg * s), curl: 0.4 };
  if (sneak) {
    // crouched sneak: bent knees, shorter swing, arms held forward, head low
    return {
      legL: { ...leg(1), lift: 0.3 * s + 0.25, knee: 0.55 + Math.max(0, c) * 0.5 }, legR: { ...leg(-1), lift: -0.3 * s + 0.25, knee: 0.55 + Math.max(0, -c) * 0.5 },
      armL: { lift: 0.45, out: 0.2, elbow: 0.8, curl: 0.6 }, armR: { lift: 0.5, out: 0.15, elbow: 0.9, curl: 0.7 },
      spine: 0.32, twist: 0.05 * s, headPitch: -0.15, hipDrop: 0.09 + 0.01 * Math.abs(c),
    };
  }
  return {
    legL: leg(1), legR: leg(-1), armL: armSwing(1), armR: armSwing(-1),
    spine: cuffed ? 0.18 : 0.05, twist: 0.06 * s, headPitch: cuffed ? 0.25 : 0.02,
    hipDrop: 0.012 + 0.012 * Math.abs(c), // lowest at contact, highest at passing
  };
};

// ---------------------------------------------------------------- key sampling
export type Key = [number, string, string];
/** Pose at frame f (inside the shot) from storyboard keys, scaled to the shot length. */
export const samplePose = (keys: Key[], f: number, scale: number, walkSteps?: (f: number) => number): Pose => {
  const ks = keys.map(([k, p, e]) => [k * scale, p, e] as [number, string, string]);
  if (ks.some(([, p]) => isWalk(p))) {
    const cuffed = ks.some(([, p]) => p.startsWith("cuffed"));
    const sneak = ks.some(([, p]) => p === "sneak");
    return walkPose(walkSteps ? walkSteps(f) : f / (sneak ? 18 : 16), cuffed, sneak);
  }
  let cur = poseOf(ks[0][1]);
  for (let i = 1; i < ks.length; i++) {
    const [k, p] = ks[i];
    const len = Math.min(14, Math.max(4, k - ks[i - 1][0]));
    const a = k - len;
    if (f >= k) {
      cur = poseOf(p);
      continue;
    }
    if (f > a) {
      const x = (f - a) / len;
      // anticipation: first 25% backs off slightly, then eases in with a tiny overshoot
      const kk = x < 0.25 ? -0.06 * Math.sin((x / 0.25) * Math.PI) : ease((x - 0.25) / 0.75) * 1.04 - 0.04 * Math.max(0, (x - 0.9) / 0.1);
      cur = mixPose(cur, poseOf(p), kk);
    }
    break;
  }
  return cur;
};

/** Idle life layered on any pose: breathing, slow weight shift, tiny head drift. */
export const withLife = (p: Pose, f: number, seed: number, still = false): Pose => {
  const br = 0.5 + 0.5 * Math.sin((f + seed * 17) / 42);
  if (still) return { ...p, breathe: br * 0.4 };
  return {
    ...p,
    breathe: br,
    headYaw: (p.headYaw ?? 0) + Math.sin((f + seed * 31) / 53) * 0.035,
    headPitch: (p.headPitch ?? 0) + Math.sin((f + seed * 11) / 61) * 0.02,
    twist: (p.twist ?? 0) + Math.sin((f + seed * 7) / 70) * 0.015,
  };
};

// ---------------------------------------------------------------- expressions
const num = (e: Expr, k: keyof Expr, d = 0) => (typeof e[k] === "number" ? (e[k] as number) : d);
export const exprOf = (name: string): Expr => EXPRESSIONS[name] ?? (name === "neutral" ? { lidL: 0.3, lidR: 0.3, mouth: "flat" } : name === "seat_stare" ? { lidL: 0.3, lidR: 0.3, mouth: "flat", gaze: [0, 0.4] } : { mouth: "none" });
/** Expression at frame f; numeric fields blend over 4 frames, the mouth switches at the midpoint. */
export const sampleExpr = (keys: Key[], f: number, scale: number): Expr => {
  const ks = keys.filter(([, , e]) => e).map(([k, , e]) => [k * scale, e] as [number, string]);
  if (!ks.length) return {};
  let a = exprOf(ks[0][1]);
  let b = a;
  let x = 1;
  for (let i = 1; i < ks.length; i++) {
    if (f >= ks[i][0]) {
      a = exprOf(ks[i][1]);
      b = a;
      continue;
    }
    if (f > ks[i][0] - 4) {
      b = exprOf(ks[i][1]);
      x = (f - (ks[i][0] - 4)) / 4;
    }
    break;
  }
  if (a === b) return a;
  const mix = (k: keyof Expr, d = 0) => num(a, k, d) + (num(b, k, d) - num(a, k, d)) * x;
  return {
    ...(x < 0.5 ? a : b),
    lidL: mix("lidL"), lidR: mix("lidR"), pupil: mix("pupil", 1), browY: mix("browY"), browAng: mix("browAng"),
  };
};
/** Natural blinks every ~2.5-4 s (never for L: he doesn't blink on screen). */
export const blinkLid = (f: number, seed: number) => {
  const period = 84 + (seed % 5) * 9;
  const d = (f + seed * 23) % period;
  if (d < 2) return d / 2;
  if (d < 4) return 1;
  if (d < 7) return 1 - (d - 4) / 3;
  return 0;
};
