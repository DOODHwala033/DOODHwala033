import type { Cam } from "../InkMan/ep/stage";
import {
  ACES_SLIDE,
  BLINK,
  BUBBLE1,
  BUBBLES_OUT,
  clamp01,
  COMMIT,
  DEAL,
  DEAL_T,
  DOLLY,
  easeOut,
  END,
  EYE_SHIFT,
  EYEBROW,
  FOLD1,
  FOLD2,
  FOLD3,
  GRIN,
  HIS_PUSH,
  INSERT,
  LINK1_LAND,
  LOCK,
  NENDO_BUBBLE,
  PEEK,
  PHASE_B,
  POP_BLUFF,
  POP_RAISE,
  POP_SCARED,
  POP_TRAPPED,
  POT_SLIDE,
  pulseAt,
  PULL,
  PUNCH,
  ramp,
  S,
  SAIKI_PUSH,
  SCOOT,
  SEAM,
  SIT,
  SLAM18,
  SMIRK_DIES,
  STAMP as STAMP_AT,
  smooth,
  smoother,
  STRAIN,
  TICK7,
  TICK8,
  TILT_UP,
  TWITCH,
  WHIP,
  WHITE_BUBBLE,
} from "./beats";
import type { Expr, Pose } from "./chibi";
import { kick, lerp, lerp3, pushSlide, slide, whip, type V3 } from "./physics";
import { headOf, SeatId, TABLE_Y as TY, toWorld } from "./stage";

// ============================================================ cameras
type K = { p: V3; t: V3; fov: number; roll?: number };
const mixCam = (a: K, b: K, k: number): Cam => ({ p: lerp3(a.p, b.p, k), t: lerp3(a.t, b.t, k), fov: lerp(a.fov, b.fov, k), roll: lerp(a.roll ?? 0, b.roll ?? 0, k) });
// piecewise path with smootherstep between keys
const path = (f: number, keys: [number, K][], ease = smoother): Cam => {
  if (f <= keys[0][0]) return mixCam(keys[0][1], keys[0][1], 0);
  for (let i = 0; i < keys.length - 1; i++) {
    const [fa, a] = keys[i];
    const [fb, b] = keys[i + 1];
    if (f <= fb) return mixCam(a, b, ease((f - fa) / Math.max(1, fb - fa)));
  }
  const last = keys[keys.length - 1][1];
  return mixCam(last, last, 0);
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const S1_A: K = { p: [3.0, 2.05, 0.42], t: [-1.2, 0.48, 0.02], fov: 44 };
const S1_B: K = { p: [2.45, 1.55, 0.3], t: [-1.45, 0.62, 0], fov: 38 };
const SAIKI_MCU: K = { p: [-0.3, 0.92, 0.16], t: [-1.7, 0.72, 0.0], fov: 34 };
export const WIDE: K = { p: [2.3, 4.3, 0.25], t: [-0.25, 0.1, 0.15], fov: 54 };
const WIDE12: K = { p: [2.1, 4.1, 1.1], t: [-0.3, 0.1, 0.1], fov: 54 };
const NENDO_MS: K = { p: [0.27, 1.08, 0.12], t: [0.66, 1.04, 1.4], fov: 44 };
export const SAIKI_CU: K = { p: [-0.6, 0.8, 0.02], t: [-1.7, 0.75, 0.0], fov: 30 };
export const RIVER: V3 = [0.08, TY, 0.0];
export const DECK_P: V3 = [0.44, TY, -0.24];
export const POT: V3 = [-0.12, TY, 0.3];

// faces seen from across the table (for the S3/S4 tracking)
const faceCam = (id: SeatId, d0: number, up = 0.16, fov = 42): K => {
  const dist = d0 + 0.42;
  const hp = headOf(id);
  const d = Math.hypot(hp[0], hp[2]);
  const dir: V3 = [-hp[0] / d, 0, -hp[2] / d];
  return { p: [hp[0] + dir[0] * dist, hp[1] + up, hp[2] + dir[2] * dist], t: [hp[0], hp[1] + 0.12, hp[2]], fov };
};

export const camAt = (f: number): { cam: Cam; blur: number; shake: number; whipBlur: number } => {
  let shake = 0;
  let whipBlur = 0;
  let blur = 0;
  let cam: Cam;
  if (f < S[1]) {
    cam = path(f, [
      [0, S1_A],
      [S[1], S1_B],
    ], (k) => k * (2 - k) * 0.4 + smooth(k) * 0.6);
  } else if (f < S[2]) {
    const c = path(f, [
      [S[1], S1_B],
      [S[1] + 62, SAIKI_MCU],
    ], (k) => 1 - Math.pow(1 - clamp01(k), 2.4));
    // never fully frozen: a slight sideways drift
    const dz = smooth(ramp(f, S[1] + 40, S[2] - S[1] - 40)) * -0.12;
    cam = { ...c, p: [c.p[0], c.p[1], c.p[2] + dz], t: [c.t[0], c.t[1], c.t[2] + dz * 0.4] };
    blur = 7 * smooth(ramp(f, S[1] + 20, 40));
  } else if (f < S[3]) {
    // tracking pan left -> right across the arc, landing on each face
    const keys: [number, K][] = [
      [S[2], faceCam("bluff", 1.15, 0.22, 44)],
      [POP_BLUFF - 6, faceCam("bluff", 0.95)],
      [POP_BLUFF + 22, faceCam("bluff", 0.92)],
      [POP_SCARED - 4, faceCam("scared", 0.95)],
      [POP_SCARED + 18, faceCam("scared", 0.92)],
      [POP_RAISE - 6, faceCam("raise", 1.0, 0.2)],
      [POP_RAISE + 14, faceCam("raise", 0.98, 0.2)],
      [POP_TRAPPED - 6, faceCam("trapped", 0.95)],
      [S[3], faceCam("trapped", 0.93)],
    ];
    cam = path(f, keys);
  } else if (f < S[4]) {
    cam = path(f, [
      [S[3], faceCam("trapped", 0.93)],
      [S[3] + 14, faceCam("call", 0.95)],
      [PEEK - 2, faceCam("call", 0.9)],
      [S[4], faceCam("call", 0.62, 0.1, 40)],
    ]);
  } else if (f < S[5]) {
    const near: K = { p: [-0.52, 0.98, -0.58], t: [-1.36, 0.6, -0.12], fov: 46 };
    const arc: K = { p: [1.45, 0.82, 0.0], t: [-1.3, 1.12, 0.0], fov: 62 };
    cam = path(f, [
      [S[4], { ...near, p: add(near.p, [0.06, 0.04, -0.05]) }],
      [TILT_UP - 4, near],
      [TILT_UP + 40, arc],
      [DOLLY, { ...arc, p: add(arc.p, [0.15, 0.05, 0]) }],
      [S[5], WIDE],
    ]);
  } else if (f < S[6]) {
    cam = path(f, [[S[5], WIDE]]); // LOCKED: no zoom, pan or shake
  } else if (f < S[7]) {
    const k = whip(f, WHIP, 7, 0.07);
    cam = mixCam(WIDE, NENDO_MS, k);
    whipBlur = f < WHIP + 8 ? Math.sin(((f - WHIP) / 8) * Math.PI) * 26 : 0;
    const push = smooth(ramp(f, WHIP + 14, S[7] - WHIP - 14));
    cam = { ...cam, fov: cam.fov - push * 5 };
  } else if (f < S[8]) {
    // punch-in (hard cut), then the camera stops dead before the blink
    const k = easeOut(ramp(f, PUNCH, 4));
    cam = { ...mixCam(SAIKI_CU, SAIKI_CU, 0), fov: lerp(30, 25, k) };
  } else if (f < S[9]) {
    const pullA: K = { p: [0.8, 0.78, -0.1], t: [-0.15, 0.5, 0.0], fov: 40 };
    const pullB: K = { p: [0.64, 0.72, -0.07], t: [-0.1, 0.48, 0.0], fov: 38 };
    const river: K = { p: [0.36, 0.6, -0.02], t: [0.04, TY + 0.01, 0.0], fov: 30 };
    const riverB: K = { ...river, p: [0.32, 0.58, -0.01], fov: 26 };
    cam = path(f, [
      [S[8], { ...SAIKI_CU, fov: 25 }],
      [S[8] + 40, pullA],
      [PHASE_B - 6, pullB],
      [PHASE_B + 34, river],
      [S[9], riverB],
    ]);
    blur = 6 * smooth(ramp(f, S[8] + 20, 30));
  } else if (f < S[10]) {
    const a: K = { p: [-0.7, 0.76, 0.42], t: [-1.36, 0.48, 0.16], fov: 42 };
    const b: K = { p: [-0.7, 0.76, -0.32], t: [-1.36, 0.48, -0.14], fov: 42 };
    const c: K = { p: [-0.62, 0.86, -0.46], t: [-1.32, 0.5, -0.2], fov: 44 };
    const k = whip(f, S[9], 8, 0.0);
    if (f < S[9] + 9) {
      const river: K = { p: [0.32, 0.58, -0.01], t: [0.04, TY + 0.01, 0.0], fov: 26 };
      cam = mixCam(river, a, Math.min(1, k));
      whipBlur = Math.sin(((f - S[9]) / 9) * Math.PI) * 22;
    } else {
      cam = path(f, [
        [S[9] + 9, a],
        [FOLD3 + 8, b],
        [S[10], c],
      ], (u) => u);
    }
  } else if (f < S[11]) {
    const c: K = { p: [-0.62, 0.86, -0.46], t: [-1.32, 0.5, -0.2], fov: 44 };
    const mw: K = { p: [-0.2, 1.32, 0.82], t: [-1.05, 0.46, 0.02], fov: 46 };
    cam = path(f, [
      [S[10], c],
      [S[10] + 50, mw],
      [S[11], { ...mw, p: add(mw.p, [0.04, 0.02, 0.03]) }],
    ], (u) => 1 - Math.pow(1 - clamp01(u), 3));
  } else if (f < S[12]) {
    if (f >= INSERT) {
      cam = { ...mixCam(SAIKI_CU, SAIKI_CU, 0), fov: 29 };
    } else {
      cam = path(f, [
        [S[11], { p: [-0.2, 1.32, 0.82], t: [-1.05, 0.46, 0.02], fov: 46 }],
        [S[11] + 14, WIDE12],
      ]);
      shake = f >= STAMP_AT && f < STAMP_AT + 2 ? 1.2 : 0; // 2-frame micro-shake on the stamp
    }
  } else {
    cam = path(f, [
      [S[12], WIDE],
      [SEAM, WIDE],
      [END, S1_A],
    ], (u) => smooth(u));
  }
  return { cam, blur, shake, whipBlur };
};

// ============================================================ characters
export type Actor = { out: number; pose: Pose; expr: Expr; chair: number };
const freezeF = (f: number) => (f >= S[5] && f < S[6] ? S[5] : f); // S6: frozen mid-gesture
const breathe = (f: number, seed: number) => Math.sin((freezeF(f) / 30) * 1.6 + seed) * 0.004;
const look = (f: number, seed: number, amp = 0.08) => Math.sin(freezeF(f) * 0.021 + seed * 1.7) * amp + Math.sin(freezeF(f) * 0.047 + seed) * amp * 0.4;
const REST = (lz = 0.32, sp = 0.09, y = TY + 0.03): Pick<Pose, "handL" | "handR"> => ({ handL: [-sp, y, lz], handR: [sp, y, lz] });
// two hand keys blended
const hk = (a: V3, b: V3, k: number): V3 => lerp3(a, b, smooth(k));

// --- Saiki ----------------------------------------------------------------
export const SAIKI_STACK: V3 = [0.2, TY, 0.36];
export const SAIKI_CHIP0: V3 = [0.12, TY, 0.34];
export const saikiChipZ = (f: number) => lerp(0.34, 0.7, pushSlide(f, SAIKI_PUSH + 8, 0.3, 0.5, 0.42));
const saiki = (f: number): Actor => {
  const seed = 1;
  const pose: Pose = { lean: 0.1, ...REST(0.3, 0.1), bob: breathe(f, seed), gripL: "open", gripR: "open" };
  // the one antenna twitch (S2) is a spring, not a tell
  pose.antenna = [kick(f, TWITCH, 6, 0.18) * 0.32 + Math.sin(f * 0.07) * 0.01, kick(f, TWITCH + 2, 5, 0.2) * -0.08];
  const expr: Expr = { lid: 0.42, mouth: "flat", gaze: [0, 0.08], blush: 0.12, shine: 0.6 };
  // S2: eyes shift once, left -> right
  if (f >= S[1] && f < S[3]) expr.gaze = [lerp(-0.55, 0.55, smooth(ramp(f, EYE_SHIFT, 7))), 0.05];
  // S4: eyes flick toward the last seat at the peek (no head turn)
  if (f >= S[3] && f < S[4]) expr.gaze = [f >= PEEK - 1 ? 0.6 : 0.1, 0.0];
  // S5: one chip, one finger
  if (f >= S[4] && f < S[5]) {
    expr.gaze = [0.1, 0.45];
    const t0 = SAIKI_PUSH;
    const reach = smooth(ramp(f, t0, 8));
    const z = saikiChipZ(f);
    const carryEnd = SAIKI_PUSH + 8 + 9;
    const handZ = f < SAIKI_PUSH + 8 ? lerp(0.3, 0.31, reach) : Math.min(z - 0.035, lerp(0.31, 0.5, smooth(ramp(f, SAIKI_PUSH + 8, 9))));
    const back = smooth(ramp(f, carryEnd + 10, 14));
    pose.handR = hk([0.12, TY + 0.04 + reach * 0.0, handZ], [0.1, TY + 0.03, 0.3], back);
    pose.gripR = back < 0.5 ? "point" : "open";
    pose.lean = 0.1 + 0.12 * reach * (1 - back);
  }
  // S8: the one permitted blink (slow)
  if (f >= S[7] && f < S[8]) {
    const b = f - BLINK;
    expr.open = b < 0 || b > 14 ? 1 : b < 6 ? 1 - b / 6 : b < 8 ? 0 : (b - 8) / 6;
    expr.gaze = [0, 0.02];
  }
  // S10: three distinct folds (hands)
  if (f >= S[9] && f < S[10]) {
    const fo = foldHand(f);
    pose.handR = fo.hand;
    pose.gripR = fo.grip;
    pose.lean = 0.1 + fo.lean;
    expr.gaze = [0, 0.4];
  }
  // S11: his one deliberate push
  if (f >= S[10] && f < S[11]) {
    const k = pushSlide(f, HIS_PUSH, 0.25, 0.4, 0.5);
    const reach = smooth(ramp(f, HIS_PUSH - 8, 8)) * (1 - smooth(ramp(f, HIS_PUSH + 20, 12)));
    pose.handL = [-0.06 - 0.04 * reach, TY + 0.035, lerp(0.3, 0.44 + k * 0.08, reach)];
    pose.lean = 0.1 + 0.1 * reach;
    expr.gaze = [0, 0.35];
  }
  // S12 insert: ONE eyebrow
  if (f >= INSERT) expr.browR = 1.25 * easeOut(ramp(f, EYEBROW, 5));
  return { out: 0, pose, expr, chair: 0 };
};
// fold choreography: returns the right hand + where Saiki's two cards are
export const FOLD_AT = [FOLD1, FOLD2, FOLD3];
export const foldHand = (f: number): { hand: V3; grip: "open" | "point" | "fist"; lean: number } => {
  const rest: V3 = [0.1, TY + 0.03, 0.3];
  // 1: slide the pair away; 2: lift and drop; 3: flick push face-down
  for (let i = 0; i < 3; i++) {
    const a = FOLD_AT[i];
    const sp = [1, 1.25, 1.6][i];
    if (f >= a - 10 && f < a + 18 / sp) {
      const u = (f - (a - 10)) / (10 + 18 / sp);
      if (i === 1) {
        const lift = Math.sin(clamp01(u * 1.6) * Math.PI) * 0.09;
        return { hand: [0.04, TY + 0.04 + lift, 0.36], grip: "fist", lean: 0.12 };
      }
      const z = lerp(0.33, 0.52, smooth(u * 1.4));
      return { hand: [0.04, TY + 0.035, z], grip: "open", lean: 0.14 };
    }
  }
  return { hand: rest, grip: "open", lean: 0 };
};
// Saiki's hole cards across S10: [position, yaw, pitch, faceUp, visible]
export const saikiCards = (f: number): { p: V3; yaw: number; pitch: number; up: boolean }[] => {
  const base: V3[] = [
    [-0.01, TY + 0.0012, 0.39],
    [0.075, TY + 0.0018, 0.4],
  ];
  if (f < S[9] || f >= S[10]) return base.map((p, i) => ({ p, yaw: i ? -0.08 : 0.06, pitch: 0, up: false }));
  // find the current hand (dealt 16 frames before each fold)
  let i = 0;
  for (let k = 0; k < 3; k++) if (f >= FOLD_AT[k] - 18) i = k;
  const a = FOLD_AT[i];
  const deal = slide(f, a - 18, 0.25).k; // slides in from the board
  const sp = [1, 1.25, 1.6][i];
  const fold = f >= a ? clamp01((f - a) / (14 / sp)) : 0;
  return base.map((p, j) => {
    const from: V3 = [p[0] + 0.02, p[1], 0.9];
    let q = lerp3(from, p, deal);
    let pitch = 0;
    let yaw = j ? -0.08 : 0.06;
    if (i === 0) {
      // the pair slides away together, diagonally
      q = lerp3(q, [p[0] - 0.12, p[1], 0.66], easeOut(fold));
      yaw += fold * 0.4;
    } else if (i === 1) {
      // lifted with the fist, then dropped: falls flat with a little bounce
      const u = f - (a - 10);
      const lift = Math.sin(clamp01((u / (10 + 18 / sp)) * 1.6) * Math.PI) * 0.08;
      const drop = f >= a ? Math.abs(Math.sin(clamp01((f - a) / 8) * Math.PI)) * 0.02 * (1 - clamp01((f - a) / 8)) : 0;
      q = [q[0], q[1] + (f < a + 4 ? lift : drop), q[2]];
      pitch = f < a + 4 ? -lift * 4 : 0;
    } else {
      // flicked forward face-down, fastest
      q = lerp3(q, [p[0] + 0.02, p[1], 0.7], easeOut(fold));
    }
    return { p: q, yaw, pitch, up: false };
  });
};

// --- the others -------------------------------------------------------------
const base = (f: number, id: SeatId, seed: number, lean = 0.12): Actor => ({
  out: 0,
  chair: 0,
  pose: { lean, ...REST(), bob: breathe(f, seed), headYaw: look(f, seed), headPitch: 0.05 },
  expr: { mouth: "flat", gaze: [look(f, seed + 3, 0.4), 0.1] },
});
const nervous = (f: number, a: Actor, seed: number) => {
  // S5: nervous side-glances
  if (f >= S[4] + 40 && f < S[5]) {
    const g = Math.sin((f - S[4]) * 0.18 + seed) > 0.3 ? 0.7 : -0.5;
    a.expr.gaze = [g, 0.1];
    a.pose.headYaw = (a.pose.headYaw ?? 0) + g * 0.12;
  }
};
const actors: Record<SeatId, (f: number) => Actor> = {
  saiki,
  slowplay: (f) => {
    const a = base(f, "slowplay", 8, 0.16);
    a.expr = { ...a.expr, mouth: "smirk", lid: 0.25, brow: -0.1 };
    // aces slid halfway toward him, fingers covering them, corners lifted
    const k = smooth(ramp(f, ACES_SLIDE, 14));
    a.pose.handL = [-0.05, TY + 0.03, lerp(0.42, 0.36, k)];
    a.pose.handR = [0.05, TY + 0.03, lerp(0.42, 0.36, k)];
    if (f >= SMIRK_DIES && f < S[11]) a.expr.mouth = "flat";
    nervous(f, a, 8);
    if (f >= S[10] && f < S[11]) commitHands(f, a, 0);
    return a;
  },
  bluff: (f) => {
    const a = base(f, "bluff", 3);
    a.expr = { ...a.expr, mouth: "flat", lid: 0.15 };
    // slides a chip, then smirks (BLUFF)
    const k = pushSlide(f, POP_BLUFF - 16, 0.25, 0.35, 0.5);
    const reach = smooth(ramp(f, POP_BLUFF - 24, 8)) * (1 - smooth(ramp(f, POP_BLUFF + 6, 10)));
    a.pose.handR = [0.12, TY + 0.03, lerp(0.32, 0.36 + k * 0.12, reach)];
    a.pose.gripR = "point";
    if (f >= POP_BLUFF) a.expr = { ...a.expr, mouth: "smirk", lid: 0.35, browAng: 0.25, brow: -0.1 };
    if (f >= SMIRK_DIES && f < S[11]) a.expr.mouth = "flat";
    nervous(f, a, 3);
    if (f >= S[10] && f < S[11]) commitHands(f, a, 1);
    return a;
  },
  scared: (f) => {
    const a = base(f, "scared", 4, 0.05);
    a.expr = { ...a.expr, mouth: "wobble", browAng: -0.7, sweat: 0.5, pupil: 0.75 };
    // swallows, grips his cards to his chest
    const grip = smooth(ramp(f, POP_SCARED - 14, 10));
    a.pose.handL = hk([-0.09, TY + 0.03, 0.32], [-0.04, 0.53, 0.22], grip);
    a.pose.handR = hk([0.09, TY + 0.03, 0.32], [0.04, 0.53, 0.22], grip);
    a.pose.gripL = a.pose.gripR = "fist";
    a.pose.tremble = grip;
    a.pose.headPitch = 0.12 + pulseAt(f, POP_SCARED - 4, 10) * 0.12;
    if (f >= POP_SCARED - 4 && f < POP_SCARED + 8) a.expr.mouth = "gulp";
    if (f >= POP_SCARED) a.expr = { ...a.expr, sweat: 1, tears: 0.5 };
    nervous(f, a, 4);
    // S9: sweats and checks his stack at the frame edge
    if (f >= S[8] && f < S[9]) a.pose.headPitch = 0.35;
    if (f >= S[10] && f < S[11] && f > COMMIT + 20) {
      a.pose.lean = 0.3; // leans in, staring at the pot
      a.expr = { ...a.expr, mouth: "o", mouthOpen: 0.4, pupil: 0.6 };
    }
    return a;
  },
  raise: (f) => {
    const a = base(f, "raise", 5, 0.1);
    a.expr = { ...a.expr, mouth: "clench", browAng: 0.8 };
    // raises a finger (RAISE)
    const up = smooth(ramp(f, POP_RAISE - 12, 8));
    a.pose.handR = hk([0.09, TY + 0.03, 0.32], [0.13, 1.02, 0.14], up);
    a.pose.gripR = up > 0.5 ? "point" : "open";
    if (f >= POP_RAISE - 6) a.expr = { ...a.expr, mouth: "shout", mouthOpen: 0.7, browAng: 1 };
    if (f >= S[4]) a.pose.handR = hk([0.13, 1.02, 0.14], [0.09, TY + 0.03, 0.32], ramp(f, S[4], 12));
    nervous(f, a, 5);
    if (f >= S[10] && f < S[11]) {
      commitHands(f, a, 2);
      if (f > POT_SLIDE) a.expr = { ...a.expr, mouth: "o", mouthOpen: 1, pupil: 0.5, browAng: -0.3 }; // jaw drops
    }
    return a;
  },
  trapped: (f) => {
    const a = base(f, "trapped", 6, 0.08);
    a.expr = { ...a.expr, mouth: "frown", browAng: -0.5 };
    // glances at the pot... and freezes (TRAPPED)
    const g = smooth(ramp(f, POP_TRAPPED - 14, 8));
    if (f >= POP_TRAPPED - 14) {
      a.pose.headPitch = 0.05 + g * 0.3;
      a.pose.headYaw = g * 0.25;
      a.expr = { ...a.expr, gaze: [0.4, 0.8], mouth: "o", mouthOpen: 0.25, pupil: 0.55, tears: g * 0.9 };
    }
    nervous(f, a, 6);
    return a;
  },
  call: (f) => {
    const a = base(f, "call", 7, 0.14);
    a.expr = { ...a.expr, mouth: "flat" };
    a.pose.handL = [-0.045, TY + 0.03, 0.38];
    a.pose.handR = [0.045, TY + 0.03, 0.38];
    const lift = callLift(f);
    a.pose.handL = [-0.045, TY + 0.03 + lift * 0.03, 0.36];
    a.pose.handR = [0.045, TY + 0.03 + lift * 0.03, 0.36];
    a.pose.headPitch = 0.15 + lift * 0.15;
    nervous(f, a, 7);
    return a;
  },
  check: (f) => {
    const a = base(f, "check", 9, 0.12);
    a.expr = { ...a.expr, mouth: "frown" };
    if (f >= S[6] && f < S[7]) a.pose.headYaw = 0.5; // neighbours glance sideways at Nendo
    return a;
  },
  nendo: (f) => {
    const seed = 2;
    // standing behind his chair until S13; cards too close to his face
    const pull = clamp01(smooth(ramp(f, PULL, 16)) - smooth(ramp(f, SCOOT, 16)));
    const sit = smooth(ramp(f, SIT, 22));
    const out = lerp(0.38, 0.22, smooth(ramp(f, PULL + 8, 18))) - 0.2 * smooth(ramp(f, SCOOT, 16));
    const stand = 1 - sit;
    const cardsY = lerp(0.95, 0.76, sit);
    const pose: Pose = {
      stand,
      lean: lerp(0.02, 0.1, sit),
      bob: breathe(f, seed) + Math.sin(f * 0.09) * 0.004 * stand,
      headYaw: f >= S[6] && f < S[7] ? Math.sin(f * 0.05) * 0.06 : look(f, seed, 0.05),
      headPitch: -0.05,
      handL: [-0.045, cardsY, 0.13],
      handR: [0.045, cardsY, 0.13],
      gripL: "fist",
      gripR: "fist",
    };
    if (f >= PULL && f < SIT) {
      // hands on the chair back, pulling
      pose.handL = [-0.12, 0.62, 0.22];
      pose.handR = [0.12, 0.62, 0.22];
    }
    const grin = f < S[12] || f >= GRIN;
    const expr: Expr = { mouth: grin ? "grin" : "flat", mouthOpen: 0.4, brow: 0.25, blush: 0.25 };
    return { out, pose, expr, chair: pull * 0.24 };
  },
};
export const actorAt = (id: SeatId, f: number) => actors[id](f);

// S11: opponents commit chips (hands push a stack into the pot)
export const COMMIT_IDS: SeatId[] = ["slowplay", "bluff", "raise"];
const commitHands = (f: number, a: Actor, i: number) => {
  const at = COMMIT + i * 5;
  const reach = smooth(ramp(f, at - 8, 8)) * (1 - smooth(ramp(f, at + 18, 12)));
  const k = pushSlide(f, at, 0.25, 0.45, 0.45);
  a.pose.handR = [0.15, TY + 0.035, lerp(0.32, 0.4 + k * 0.1, reach)];
  a.pose.lean = 0.12 + reach * 0.1;
};
export const callLift = (f: number) => (f >= S[3] && f < S[4] ? smooth(ramp(f, PEEK - 4, 4)) * (1 - smooth(ramp(f, PEEK + 26, 8))) : 0);

// ============================================================ bubbles + HUD logic
export type BubbleInfo = { id: SeatId; state: "grey" | "peek" | "white"; k: number; fill: number; pulse: number; out: number };
const POPS: Partial<Record<SeatId, number>> = {
  slowplay: BUBBLE1,
  bluff: POP_BLUFF,
  scared: POP_SCARED,
  raise: POP_RAISE,
  trapped: POP_TRAPPED,
  call: S[3] + 6,
  check: TICK7,
  nendo: NENDO_BUBBLE,
};
export const bubbleAt = (id: SeatId, f: number): BubbleInfo | null => {
  const on = POPS[id];
  if (on === undefined) return null;
  let at = on;
  if (id === "nendo" && f >= S[12]) at = WHITE_BUBBLE;
  if (f < at) return null;
  const k = clamp01((f - at) / 8);
  // hidden through the deck/folds/blinds, back for the verdict pop
  const hidden = f >= S[8] && f < S[11] - 18 && !(id === "nendo" && f >= S[12]);
  if (hidden) return null;
  const back = f >= S[11] - 18 && f < S[11] ? clamp01((f - (S[11] - 18)) / 8) : 1;
  const out = f >= BUBBLES_OUT && f < S[12] ? clamp01((f - BUBBLES_OUT) / 7) : 0;
  if (out >= 1) return null;
  const state = id === "nendo" ? "white" : id === "call" && f < PEEK ? "grey" : "peek";
  const fill = id === "call" ? (f < PEEK ? 0 : clamp01((f - PEEK) / 3)) : 1;
  // pulse until the freeze; stopped from S6 on
  const pulse = f < S[5] ? 0.5 + 0.5 * Math.sin(f * 0.25 + (on % 7)) : 0;
  return { id, state, k: Math.min(k, back), fill, pulse, out };
};

// counters: MINDS READ x/9, CARDS KNOWN y/18
export const hudAt = (f: number) => {
  const ticks: [number, number, number][] = [
    [LINK1_LAND, 1, 2],
    [POP_BLUFF, 2, 4],
    [POP_SCARED, 3, 6],
    [POP_RAISE, 4, 8],
    [POP_TRAPPED, 5, 10],
    [PEEK, 6, 12],
    [TICK7, 7, 14],
    [TICK8, 8, 16],
    [SLAM18, 8, 18],
  ];
  let minds = 0;
  let cards = 0;
  let lastTick = -999;
  for (const [at, m, c] of ticks)
    if (f >= at) {
      minds = m;
      cards = c;
      lastTick = at;
    }
  let stutter = 0;
  let cardStutter = 0;
  let mindsTxt = `${minds}/9`;
  let cardsTxt = `${cards}/18`;
  // S8: MINDS READ strains 8 -> 9 -> 8, locks; CARDS KNOWN corrects to 16
  if (f >= STRAIN[0] && f < LOCK) {
    const flick = STRAIN.some((s, i) => i % 2 === 0 && f >= s && f < STRAIN[i + 1]);
    mindsTxt = flick ? "9/9" : "8/9";
    stutter = 0.6 + 0.4 * Math.sin(f * 1.3);
    cardStutter = f >= LOCK - 16 ? 0.8 : 0;
    if (f >= LOCK - 16) cardsTxt = Math.floor(f / 2) % 2 ? "17/18" : "16/18";
  }
  if (f >= LOCK) {
    mindsTxt = "8/9";
    cardsTxt = "16/18";
  }
  const slamCards = f >= SLAM18 && f < SLAM18 + 10 ? 1 - (f - SLAM18) / 10 : 0;
  const tickPulse = f >= lastTick && f < lastTick + 8 ? 1 - (f - lastTick) / 8 : 0;
  const lockPulse = f >= LOCK && f < LOCK + 8 ? 1 - (f - LOCK) / 8 : 0;
  const grey = f >= S[8] && f < S[11] ? smooth(ramp(f, S[8] + 10, 30)) : 0;
  const k = smooth(ramp(f, 30, 10)) * (1 - smooth(ramp(f, END - 22, 14)));
  const inInsert = f >= INSERT && f < S[12];
  return { mindsTxt, cardsTxt, stutter, cardStutter, slamCards, tickPulse, lockPulse, grey, k: inInsert ? 0 : k };
};

// ============================================================ props
// S1: the rolling chip, slowplay's stack -> the pot
export const ROLL_FROM: V3 = toWorld("slowplay", [0.12, TY, 0.3]);
export const ROLL_TO: V3 = [0.32, TY, 0.27];
// S6: the chip on its edge
export const EDGE_CHIP: V3 = [0.12, TY, 0.46];
// deal (S9): deck -> river slot, face-down
export const dealt = (f: number) => {
  const s = slide(f, DEAL, DEAL_T);
  return { p: lerp3([DECK_P[0], TY + 0.037, DECK_P[2]], [RIVER[0], TY + 0.0015, RIVER[2]], s.k), on: f >= DEAL, k: s.k };
};
