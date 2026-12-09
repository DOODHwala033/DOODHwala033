// LPS bio kit: body mechanics layered on any keyed pose so movement reads like a real body.
//  1. Spring-mass joints: every joint follows its keyed target through a damped spring
//     (per body group: legs stiff and planted, arms quicker, spine slower, head slowest and
//     slightly under-damped), so limbs carry weight, overlap and settle instead of snapping.
//  2. Head stabilisation (vestibular reflex): the head counter-rotates against spine bend and
//     torso twist, so the eyes stay level and on target.
//  3. Counter-balance: raising one arm forward twists the torso back the other way and shifts
//     the spine; heavy reaches pull the hips down.
//  4. Anatomical joint limits: elbows/knees never hyper-extend, the neck never over-rotates,
//     fingers stay in range. Applied last, so no keyed or simulated value can break a body.
// Deterministic: springs integrate from the shot's frame 0 (no wall clock).
import type { Arm, Leg, Pose } from "./design";

const FPS = 30;
type Group = "arm" | "leg" | "spine" | "head" | "hip";
// [frequency Hz, damping ratio]
export type Feel = Record<Group, [number, number]>;
export const FEEL_HUMAN: Feel = { arm: [3.4, 0.62], leg: [4.2, 0.85], spine: [2.4, 0.72], head: [2.1, 0.5], hip: [3.0, 0.8] };
export const FEEL_HEAVY: Feel = { arm: [2.8, 0.7], leg: [3.6, 0.9], spine: [2.0, 0.8], head: [1.8, 0.6], hip: [2.6, 0.85] }; // armoured (Batman)
export const FEEL_LIGHT: Feel = { arm: [3.8, 0.55], leg: [4.4, 0.8], spine: [2.8, 0.65], head: [2.4, 0.45], hip: [3.2, 0.75] };

type Field = { get: (p: Pose) => number; set: (p: Pose, v: number) => void; g: Group; hz?: [number, number] };
const armF = (side: "armL" | "armR", k: keyof Arm): Field => ({
  get: (p) => (p[side][k] as number | undefined) ?? 0,
  set: (p, v) => {
    p[side] = { ...p[side], [k]: v };
  },
  g: "arm",
});
const legF = (side: "legL" | "legR", k: keyof Leg): Field => ({
  get: (p) => (p[side][k] as number | undefined) ?? 0,
  set: (p, v) => {
    p[side] = { ...p[side], [k]: v };
  },
  g: "leg",
});
const topF = (k: "spine" | "twist" | "headYaw" | "headPitch" | "headRoll" | "hipDrop", g: Group): Field => ({
  get: (p) => p[k] ?? 0,
  set: (p, v) => {
    p[k] = v;
  },
  g,
});
// hand kit: the hand closes and opens through fast, slightly under-damped springs; each finger has its own
// frequency (index quickest, pinky slowest), so a grip rolls closed finger by finger and opens with a little overlap
const HAND_HZ: [number, number] = [5.2, 0.6];
const handF = (side: "armL" | "armR", k: "curl" | "thumb" | "spread" | "thumbOp" | "wristFlex"): Field => ({ ...armF(side, k), hz: HAND_HZ });
const fingerF = (side: "armL" | "armR", i: number): Field => ({
  get: (p) => p[side].fingers?.[i] ?? p[side].curl + [-0.05, 0, 0.05, 0.1][i] * (0.4 + p[side].curl),
  set: (p, v) => {
    const f = [...(p[side].fingers ?? [0, 1, 2, 3].map((j) => p[side].curl + [-0.05, 0, 0.05, 0.1][j] * (0.4 + p[side].curl)))];
    f[i] = v;
    p[side] = { ...p[side], fingers: f };
  },
  g: "arm",
  hz: [5.6 - i * 0.5, 0.55 + i * 0.03],
});
const FIELDS: Field[] = [
  ...(["armL", "armR"] as const).flatMap((s) => (["lift", "out", "elbow", "twist", "wrist"] as const).map((k) => armF(s, k))),
  ...(["armL", "armR"] as const).flatMap((s) => (["curl", "thumb", "spread", "thumbOp", "wristFlex"] as const).map((k) => handF(s, k))),
  ...(["armL", "armR"] as const).flatMap((s) => [0, 1, 2, 3].map((i) => fingerF(s, i))),
  ...(["legL", "legR"] as const).flatMap((s) => (["lift", "out", "knee", "foot"] as const).map((k) => legF(s, k))),
  topF("spine", "spine"),
  topF("twist", "spine"),
  topF("headYaw", "head"),
  topF("headPitch", "head"),
  topF("headRoll", "head"),
  topF("hipDrop", "hip"),
];

const clone = (p: Pose): Pose => ({ ...p, armL: { ...p.armL }, armR: { ...p.armR }, legL: { ...p.legL }, legR: { ...p.legR } });

/** Spring-mass joints: pose at local frame lf, every joint chasing poseAt(ff) through its spring. */
export const springPose = (lf: number, poseAt: (ff: number) => Pose, feel: Feel = FEEL_HUMAN, sub = 2): Pose => {
  const p0 = poseAt(0);
  const x = FIELDS.map((f) => f.get(p0));
  const v = FIELDS.map(() => 0);
  const dt = 1 / (FPS * sub);
  const steps = Math.max(0, Math.floor(lf * sub));
  for (let s = 1; s <= steps; s++) {
    const tgt = poseAt(s / sub);
    for (let i = 0; i < FIELDS.length; i++) {
      const [hz, z] = FIELDS[i].hz ?? feel[FIELDS[i].g];
      const w = 2 * Math.PI * hz;
      v[i] += (w * w * (FIELDS[i].get(tgt) - x[i]) - 2 * z * w * v[i]) * dt;
      x[i] += v[i] * dt;
    }
  }
  const out = clone(poseAt(lf)); // non-sprung fields (breathe, cape...) come straight from the keys
  FIELDS.forEach((f, i) => f.set(out, x[i]));
  return out;
};

/** Head stabilisation + counter-balance. */
export const balance = (p: Pose): Pose => {
  const q = clone(p);
  const reach = (q.armR.lift - q.armL.lift) * 0.5; // + = right arm forward/up more than left
  q.twist = (q.twist ?? 0) - reach * 0.1;
  q.spine = (q.spine ?? 0) - Math.max(0, (q.armL.lift + q.armR.lift) / 2 - 1.2) * 0.05; // lean back for overhead reaches
  q.headPitch = (q.headPitch ?? 0) - (q.spine ?? 0) * 0.45; // keep the eyes level when bending
  q.headYaw = (q.headYaw ?? 0) - (q.twist ?? 0) * 0.5; // keep the gaze on target when the torso twists
  return q;
};

const lim = (x: number | undefined, a: number, b: number) => (x === undefined ? x : Math.min(b, Math.max(a, x)));
const limArm = (a: Arm): Arm => ({
  ...a,
  lift: lim(a.lift, -1.1, 3.1)!,
  out: lim(a.out, -0.6, 1.7)!,
  elbow: lim(a.elbow, 0, 2.6)!, // never hyper-extends
  twist: lim(a.twist, -1.2, 1.2),
  curl: lim(a.curl, 0, 1)!,
  thumb: lim(a.thumb, 0, 1),
  wrist: lim(a.wrist, -0.9, 0.9),
  fingers: a.fingers?.map((f) => Math.min(1.05, Math.max(-0.12, f))), // a finger can hyper-extend a little, never bend back
  spread: lim(a.spread, 0, 1),
  thumbOp: lim(a.thumbOp, 0, 1),
  wristFlex: lim(a.wristFlex, -0.8, 1.0),
});
const limLeg = (l: Leg): Leg => ({ ...l, lift: lim(l.lift, -0.7, 2.3)!, out: lim(l.out, -0.25, 0.9)!, knee: lim(l.knee, 0, 2.7)!, foot: lim(l.foot, -0.6, 0.8) });
/** Anatomical joint limits (applied last). */
export const jointLimits = (p: Pose): Pose => ({
  ...p,
  armL: limArm(p.armL),
  armR: limArm(p.armR),
  legL: limLeg(p.legL),
  legR: limLeg(p.legR),
  spine: lim(p.spine, -0.45, 1.3),
  twist: lim(p.twist, -0.8, 0.8),
  headYaw: lim(p.headYaw, -1.15, 1.15),
  headPitch: lim(p.headPitch, -0.7, 0.8),
  headRoll: lim(p.headRoll, -0.45, 0.45),
  hipDrop: lim(p.hipDrop, -0.1, 0.75),
});

/** The whole bio pass: springs on the keyed motion, then balance, then joint limits. */
export const bioPose = (lf: number, poseAt: (ff: number) => Pose, feel: Feel = FEEL_HUMAN): Pose => jointLimits(balance(springPose(lf, poseAt, feel)));
