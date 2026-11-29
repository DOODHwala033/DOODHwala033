import { Euler, Matrix4, Vector3 } from "three";
import { Arm, groundDrop, Pose } from "../InkMan/BaseCharacter";

// Deterministic physics for Remotion: every simulation is integrated from the
// start of its shot (frame 0) up to the current frame, so any frame renders
// identically in any order, on any worker. Nothing reads wall-clock time.

export type V3 = [number, number, number];

// ---------------------------------------------------------------- springs
// Damped spring following a moving target. freq in Hz, zeta = damping ratio
// (<1 overshoots and settles, 1 = critical).
export const springTo = (
  f: number,
  target: (ff: number) => number,
  freq = 2.5,
  zeta = 0.55,
  sub = 2,
): number => {
  const w = 2 * Math.PI * freq;
  const dt = 1 / (30 * sub);
  let x = target(0);
  let v = 0;
  const steps = Math.max(0, Math.floor(f * sub));
  for (let i = 1; i <= steps; i++) {
    const tg = target(i / sub);
    v += (w * w * (tg - x) - 2 * zeta * w * v) * dt;
    x += v * dt;
  }
  return x;
};
export const springV3 = (
  f: number,
  target: (ff: number) => V3,
  freq = 2.5,
  zeta = 0.6,
): V3 => [
  springTo(f, (ff) => target(ff)[0], freq, zeta),
  springTo(f, (ff) => target(ff)[1], freq, zeta),
  springTo(f, (ff) => target(ff)[2], freq, zeta),
];

// impulse response of a spring kicked at frame `at` (0 before): overshoot
// and settle, e.g. a slammed lid bouncing on its hinge.
export const kick = (f: number, at: number, freq = 4, zeta = 0.35) => {
  if (f < at) return 0;
  const t = (f - at) / 30;
  const w = 2 * Math.PI * freq;
  const wd = w * Math.sqrt(Math.max(1e-4, 1 - zeta * zeta));
  return Math.exp(-zeta * w * t) * Math.sin(wd * t);
};
// step response 0 -> 1 with spring overshoot, starting at frame `at`
export const springStep = (f: number, at: number, freq = 2.2, zeta = 0.5) => {
  if (f <= at) return 0;
  const t = (f - at) / 30;
  const w = 2 * Math.PI * freq;
  const wd = w * Math.sqrt(Math.max(1e-4, 1 - zeta * zeta));
  return (
    1 -
    Math.exp(-zeta * w * t) *
      (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t))
  );
};

// ---------------------------------------------------------------- pose physics
// Every joint is a spring chasing the animator's key pose. Heavy parts (hips,
// spine) respond slowly and overshoot a little; the head lags the torso; arms
// follow; hands and fingers snap fastest. That produces weight, overlapping
// action and follow-through from plain key poses.
type Group = "body" | "legs" | "head" | "arm" | "hand";
const BODY_KEYS = [
  "hipShift",
  "hipRoll",
  "lean",
  "leanSide",
  "spineTwist",
  "breathe",
  "shrug",
] as const;
const LEG_KEYS = [
  "thighL",
  "thighR",
  "kneeL",
  "kneeR",
  "footL",
  "footR",
] as const;
const HEAD_KEYS = ["headYaw", "headPitch", "headRoll"] as const;
const ARM_KEYS = ["x", "z", "elbow", "twist"] as const;
const HAND_KEYS = ["wrist", "curl", "thumb"] as const;
export type Feel = Partial<Record<Group, [number, number]>>;
const DEFAULT_FEEL: Record<Group, [number, number]> = {
  body: [1.9, 0.62],
  legs: [3.2, 0.8],
  head: [2.3, 0.48],
  arm: [2.7, 0.55],
  hand: [4.5, 0.65],
};

export const springPose = (
  f: number,
  poseAt: (ff: number) => Pose,
  feel: Feel = {},
): Pose => {
  const tr = springPoseTrack(f, poseAt, feel);
  return tr[tr.length - 1];
};
// the whole simulated pose history at half-frame steps (index = ff * 2), so
// attached ropes can follow the body the viewer actually sees
export const springPoseTrack = (
  f: number,
  poseAt: (ff: number) => Pose,
  feel: Feel = {},
): Pose[] => {
  const F = { ...DEFAULT_FEEL, ...feel };
  const sub = 2;
  const steps = Math.max(0, Math.floor(f * sub));
  const p0 = poseAt(0);
  // flatten
  type Slot = {
    get: (p: Pose) => number;
    set: (p: Pose, v: number) => void;
    g: Group;
  };
  const slots: Slot[] = [];
  for (const k of BODY_KEYS)
    slots.push({
      get: (p) => (p[k] as number) ?? 0,
      set: (p, v) => ((p as Record<string, unknown>)[k] = v),
      g: "body",
    });
  for (const k of LEG_KEYS)
    slots.push({
      get: (p) => (p[k] as number) ?? 0,
      set: (p, v) => ((p as Record<string, unknown>)[k] = v),
      g: "legs",
    });
  for (const k of HEAD_KEYS)
    slots.push({
      get: (p) => (p[k] as number) ?? 0,
      set: (p, v) => ((p as Record<string, unknown>)[k] = v),
      g: "head",
    });
  for (const side of ["armL", "armR"] as const) {
    const def = (k: string) => (k === "elbow" ? -0.12 : k === "curl" ? 0.2 : 0);
    for (const k of ARM_KEYS)
      slots.push({
        get: (p) => (p[side]?.[k] as number | undefined) ?? def(k),
        set: (p, v) => {
          p[side] = { ...(p[side] ?? {}), [k]: v } as Arm;
        },
        g: "arm",
      });
    for (const k of HAND_KEYS)
      slots.push({
        get: (p) => (p[side]?.[k] as number | undefined) ?? def(k),
        set: (p, v) => {
          p[side] = { ...(p[side] ?? {}), [k]: v } as Arm;
        },
        g: "hand",
      });
    for (let fi = 0; fi < 4; fi++)
      slots.push({
        get: (p) => p[side]?.fingers?.[fi] ?? p[side]?.curl ?? 0.2,
        set: (p, v) => {
          const a = (p[side] ?? {}) as Arm;
          const fg = [
            ...(a.fingers ?? [
              a.curl ?? 0.2,
              a.curl ?? 0.2,
              a.curl ?? 0.2,
              a.curl ?? 0.2,
            ]),
          ] as [number, number, number, number];
          fg[fi] = v;
          p[side] = { ...a, fingers: fg };
        },
        g: "hand",
      });
  }
  const x = slots.map((s) => s.get(p0));
  const v = slots.map(() => 0);
  const dt = 1 / (30 * sub);
  const W = slots.map((s) => 2 * Math.PI * F[s.g][0]);
  const Z = slots.map((s) => F[s.g][1]);
  const snap = (ff: number) => {
    const o: Pose = { ...poseAt(ff) };
    slots.forEach((s, j) => s.set(o, x[j]));
    return o;
  };
  const track: Pose[] = [snap(0)];
  for (let i = 1; i <= steps; i++) {
    const tp = poseAt(i / sub);
    for (let j = 0; j < slots.length; j++) {
      const tg = slots[j].get(tp);
      v[j] += (W[j] * W[j] * (tg - x[j]) - 2 * Z[j] * W[j] * v[j]) * dt;
      x[j] += v[j] * dt;
    }
    track.push(snap(i / sub));
  }
  return track;
};
export const trackAt = (track: Pose[], ff: number) =>
  track[Math.max(0, Math.min(track.length - 1, Math.round(ff * 2)))];

// ---------------------------------------------------------------- FK
// Mirror of BaseCharacter's transform chain, for attaching simulated parts
// (braid, blindfold tails) in world space.
const D = { hipY: 0.91, pelvisH: 0.14, torsoH: 0.44, neckH: 0.08 };
export const headMatrix = (p: Pose, headScale: V3 = [1, 1, 1]) => {
  const drop = p.ground ? groundDrop(p) : 0;
  const m = new Matrix4().makeTranslation(0, -drop, 0);
  m.multiply(new Matrix4().makeTranslation(p.hipShift ?? 0, D.hipY, 0));
  m.multiply(
    new Matrix4().makeRotationFromEuler(new Euler(0, 0, p.hipRoll ?? 0)),
  );
  m.multiply(new Matrix4().makeTranslation(0, D.pelvisH / 2 - 0.01, 0));
  m.multiply(
    new Matrix4().makeRotationFromEuler(
      new Euler(
        p.lean ?? 0,
        p.spineTwist ?? 0,
        -(p.hipRoll ?? 0) * 0.6 + (p.leanSide ?? 0),
      ),
    ),
  );
  const chest = m.clone();
  m.multiply(new Matrix4().makeTranslation(0, D.torsoH + D.neckH, 0));
  m.multiply(
    new Matrix4().makeRotationFromEuler(
      new Euler(p.headPitch ?? 0, p.headYaw ?? 0, p.headRoll ?? 0),
    ),
  );
  m.multiply(new Matrix4().makeScale(...headScale));
  return { head: m, chest };
};
export type Root = { p: V3; yaw: number; s?: number };
export const rootMatrix = (r: Root) =>
  new Matrix4()
    .makeTranslation(...r.p)
    .multiply(new Matrix4().makeRotationY(r.yaw))
    .multiply(new Matrix4().makeScale(r.s ?? 1, r.s ?? 1, r.s ?? 1));

// ---------------------------------------------------------------- ropes
// Verlet rope (braid, blindfold tails, scroll ribbons) hanging from a moving
// anchor, with gravity, air drag, optional wind and body collision (done in
// the character's local frame so it follows the body).
export const rope = (o: {
  f: number;
  anchor: (ff: number) => V3;
  n: number;
  seg: number;
  gravity?: number;
  drag?: number;
  wind?: (ff: number) => V3;
  collide?: (p: Vector3, ff: number) => void;
  dir?: V3;
  stiff?: number;
  sub?: number;
  preroll?: number;
}): V3[] => {
  const { f, anchor, n, seg } = o;
  const g = o.gravity ?? -9.8;
  const drag = o.drag ?? 0.985;
  const sub = o.sub ?? 3;
  const dt = 1 / (30 * sub);
  const dir = new Vector3(...(o.dir ?? [0, -1, 0])).normalize();
  const a0 = new Vector3(...anchor(0));
  const P = Array.from({ length: n + 1 }, (_, i) =>
    a0.clone().addScaledVector(dir, seg * i),
  );
  const Q = P.map((p) => p.clone());
  const step = (ff: number) => {
    const a = new Vector3(...anchor(ff));
    const w = o.wind ? new Vector3(...o.wind(ff)) : null;
    P[0].copy(a);
    Q[0].copy(a);
    for (let i = 1; i <= n; i++) {
      const p = P[i];
      const vel = p.clone().sub(Q[i]).multiplyScalar(drag);
      Q[i].copy(p);
      p.add(vel);
      p.y += g * dt * dt;
      if (w) p.addScaledVector(w, dt * dt);
    }
    for (let it = 0; it < 6; it++) {
      for (let i = 0; i < n; i++) {
        const A = P[i];
        const B = P[i + 1];
        const d = B.clone().sub(A);
        const L = d.length() || 1e-6;
        const diff = (L - seg) / L;
        if (i === 0) B.addScaledVector(d, -diff);
        else {
          A.addScaledVector(d, diff * 0.5);
          B.addScaledVector(d, -diff * 0.5);
        }
      }
      // light bending stiffness keeps braids/ribbons from folding sharply
      if (o.stiff)
        for (let i = 1; i < n; i++) {
          const mid = P[i - 1]
            .clone()
            .add(P[i + 1])
            .multiplyScalar(0.5);
          P[i].lerp(mid, o.stiff);
        }
      if (o.collide) for (let i = 1; i <= n; i++) o.collide(P[i], ff);
    }
  };
  const pre = o.preroll ?? 45;
  for (let i = 0; i < pre; i++) step(0);
  const steps = Math.max(0, Math.floor(f * sub));
  for (let i = 1; i <= steps; i++) step(i / sub);
  return P.map((p) => [p.x, p.y, p.z]);
};

// body collider for ropes: an elliptic torso/pelvis column + head sphere, in
// the character's local frame
export const bodyCollider = (
  root: (ff: number) => Root,
  pose: (ff: number) => Pose,
  opts: { torso?: [number, number]; head?: number } = {},
) => {
  const [rx, rz] = opts.torso ?? [0.2, 0.15];
  const hr = opts.head ?? 0.16;
  return (p: Vector3, ff: number) => {
    const R = rootMatrix(root(ff));
    const inv = R.clone().invert();
    const l = p.clone().applyMatrix4(inv);
    const ps = pose(ff);
    const { head, chest } = headMatrix(ps);
    // torso column in chest space
    const cInv = chest.clone().invert();
    const c = l.clone().applyMatrix4(cInv);
    if (c.y > -0.2 && c.y < 0.5) {
      const e = (c.x / rx) ** 2 + (c.z / rz) ** 2;
      if (e < 1) {
        const k = 1 / Math.sqrt(Math.max(1e-6, e));
        c.x *= k;
        c.z *= k;
        l.copy(c.applyMatrix4(chest));
      }
    }
    // pelvis / legs column (character space)
    if (l.y > 0.25 && l.y < 0.95) {
      const e = (l.x / (rx * 0.95)) ** 2 + (l.z / (rz * 0.9)) ** 2;
      if (e < 1) {
        const k = 1 / Math.sqrt(Math.max(1e-6, e));
        l.x *= k;
        l.z *= k;
      }
    }
    const hc = new Vector3(0, 0.14, 0).applyMatrix4(head);
    const d = l.clone().sub(hc);
    if (d.length() < hr) l.copy(hc.add(d.setLength(hr)));
    p.copy(l.applyMatrix4(R));
  };
};

// ---------------------------------------------------------------- motion helpers
// camera shake from impacts: sum of decaying jitters
export const shakeAt = (
  f: number,
  hits: number[],
  amp = 0.08,
  decay = 9,
): V3 => {
  let x = 0;
  let y = 0;
  let z = 0;
  for (const h of hits) {
    if (f < h) continue;
    const t = (f - h) / 30;
    const e = amp * Math.exp(-t * decay);
    x += Math.sin(t * 91 + h) * e;
    y += Math.cos(t * 77 + h * 1.3) * e;
    z += Math.sin(t * 53 + h * 0.7) * e * 0.4;
  }
  return [x, y, z];
};
// ballistic particle with drag
export const ballistic = (p0: V3, v0: V3, t: number, g = -9.8, k = 0.8): V3 => {
  const e = (1 - Math.exp(-k * t)) / k;
  const tt = t - e;
  return [
    p0[0] + v0[0] * e,
    p0[1] + v0[1] * e + (g / k) * tt,
    p0[2] + v0[2] * e,
  ];
};
// falling paper: terminal velocity with side-to-side flutter
export const flutter = (p0: V3, t: number, seed = 0) => {
  const fall = 0.55 * t;
  const sway = Math.sin(t * 3.1 + seed) * 0.12;
  return {
    p: [
      p0[0] + sway,
      p0[1] - fall,
      p0[2] + Math.cos(t * 2.3 + seed) * 0.05,
    ] as V3,
    rot: [
      Math.sin(t * 3.1 + seed) * 0.5,
      0,
      Math.cos(t * 3.1 + seed) * 0.35,
    ] as V3,
  };
};
export const rand = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
