import type { Arm, Pose } from "../InkMan/BaseCharacter";
import { alive, HAND, inOut, inn, keys, out, over } from "../InkMan/motion";
import { takeHit } from "../InkMan/combat";
import { Feel, kick, springPoseTrack, V3 } from "../Ep42/physics";
import { DURATION, FPS, HITS, SCENE_STARTS } from "./timing";

// EP45 engine: ONE swing, replayed and dissected, on one locked rooftop.
// Real swings + a ghost (future-sight) copy of Kaido that runs 15 frames
// (0.5 s) AHEAD. Luffy starts his lean 4 frames too late, so the club clips
// his shoulder. simFrame() remaps story time: the 0.25x replay (beat 6), the
// verdict freeze on the contact frame (beat 7) and the loop back to frame 0.

export const h = (k: string) => Math.round(HITS[k] * FPS);
export const S = SCENE_STARTS.map((s, i) => (i === 0 ? 0 : Math.round(s * FPS)));
export const END = DURATION;
export const LEAD = 15; // the ghost runs 0.5 s ahead
export const LATE = 4; // Luffy's body lags what he saw by 4 frames

type Swing = { at: number; dodge: number | null; clip: boolean; ghostOnly?: boolean };
export const SW1 = 5; // frame 0: club already mid-swing
export const C = h("still5"); // the clip (beat 5)
export const GS = h("ahead"); // beat 3: the ghost-only preview swing
const SWINGS: Swing[] = [
  { at: SW1, dodge: SW1 - 9, clip: false },
  { at: GS, dodge: null, clip: false, ghostOnly: true },
  { at: C, dodge: C - 12 + LATE, clip: true },
];
export const CONTACT = [SW1, C];

// --------------------------------------------------------------- time
export const FREEZE = 12;
export const simFrame = (f: number): number => {
  if (f >= S[7]) return Math.max(-16, f - END + 1);
  if (f >= S[6]) return f - S[6] < FREEZE ? C : C + (f - S[6] - FREEZE);
  if (f >= S[5]) return C - 40 + (f - S[5]) * 0.25;
  return f;
};
export const frozen = (f: number) => (f >= S[6] && f - S[6] < FREEZE) || (f >= S[7] && f - END + 1 < -16);
export const slowmo = (f: number) => f >= S[5] && f < S[6];

// --------------------------------------------------------------- blocking
const L0: V3 = [-0.5, 0, 0.22];
const K0: V3 = [0.78, 0, -0.06];
const env = (g: number, a: number, b: number, c: number, d: number) => {
  if (g <= a || g >= d) return 0;
  if (g < b) return inOut((g - a) / (b - a));
  if (g <= c) return 1;
  return 1 - inOut((g - c) / (d - c));
};
export const luffyRoot = (g: number): V3 => {
  // hop back after the hook swing, walk back in; stagger on the clip, recover
  const hop = env(g, SW1 + 2, SW1 + 12, h("why") , h("why") + 40) * 0.38;
  const reel = env(g, C, C + 9, C + 34, C + 70) * 0.32;
  // beat 4: bounces side to side (rubbery) behind the insert
  const b4 = g >= S[3] && g < S[4] ? Math.sin(((g - S[3]) / 30) * Math.PI) * 0.12 : 0;
  return [L0[0] - hop - reel, 0, L0[2] + b4];
};
export const kaidoRoot = (g: number): V3 => {
  let step = 0;
  for (const s of SWINGS) if (!s.ghostOnly) step += env(g, s.at - 4, s.at, s.at + 8, s.at + 30) * 0.2;
  return [K0[0] - step, 0, K0[2]];
};
export const ghostRoot = (g: number): V3 => {
  let step = env(g, GS - 4, GS, GS + 8, GS + 30) * 0.2;
  for (const s of SWINGS) if (!s.ghostOnly) step += env(g, s.at - 4, s.at, s.at + 8, s.at + 30) * 0.2;
  return [K0[0] - step, 0, K0[2]];
};
const yawTo = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
export const luffyYaw = (g: number) => yawTo(luffyRoot(g), kaidoRoot(g));
export const kaidoYaw = (g: number) => yawTo(kaidoRoot(g), luffyRoot(g));

// --------------------------------------------------------------- poses
const A = (x: number, z: number, elbow: number, extra: Arm = {}): Arm => ({ x, z, elbow, ...extra });
const win = (g: number, a: number, b: number) => g >= a && g <= b;

// Luffy: rubbery anticipation — a low, loose bounce, arms dangling a beat
// behind the body (follow-through you can see), head bobbing
const luffyBase = (g: number): Pose => {
  const t = g / FPS;
  const ph = t * Math.PI * 2 * 2.3;
  const b = 0.5 + 0.5 * Math.sin(ph);
  const lagB = 0.5 + 0.5 * Math.sin(ph - 1.1);
  const still2 = g >= S[1] && g < S[2]; // beat 2: eyes move, feet don't
  const k = still2 ? 0.15 : 1;
  return over(alive(t * 1.4), {
    ground: true,
    lean: 0.16 + b * 0.05 * k,
    hipShift: Math.sin(ph / 2) * 0.03 * k,
    spineTwist: Math.sin(ph / 2) * 0.08 * k,
    thighL: -0.3,
    thighR: 0.12,
    kneeL: 0.42 + b * 0.22 * k,
    kneeR: 0.48 + b * 0.22 * k,
    footL: 0.08,
    shrug: 0.1 + lagB * 0.15 * k,
    headPitch: 0.04 - b * 0.06 * k,
    armL: A(-0.75 - lagB * 0.25 * k, 0.32 + lagB * 0.1 * k, -1.5, HAND.fist),
    armR: A(-0.55 - lagB * 0.2 * k, 0.4, -1.75, HAND.fist),
  });
};
// the dodge: torso and head peel back, knees sink, arms fling for balance
const dodgePose = (base: Pose, g: number, at: number): Pose =>
  keys(g, [
    { f: at, pose: base },
    {
      f: at + 6,
      pose: over(base, {
        lean: -0.42,
        leanSide: 0.12,
        kneeL: 0.95,
        kneeR: 0.9,
        thighL: -0.55,
        thighR: 0.2,
        footL: 0.3,
        headPitch: -0.35,
        spineTwist: 0.25,
        shrug: 0.5,
        armL: A(-0.4, 1.3, -0.4, HAND.open),
        armR: A(0.6, 1.0, -0.3, HAND.open),
      }),
      ease: out,
    },
    { f: at + 14, pose: over(base, { lean: -0.3, kneeL: 0.8, kneeR: 0.8, headPitch: -0.2, armL: A(-0.5, 1.0, -0.6, HAND.open), armR: A(0.3, 0.8, -0.5, HAND.open) }) },
    { f: at + 30, pose: base, ease: inOut },
  ]);
// after the clip: spun by the hit, then clutches the shoulder, shakes it off
const clipPose = (base: Pose, g: number): Pose => {
  const hit = takeHit(g, C, -1, 1.5);
  const p = over(base, hit);
  return keys(g, [
    { f: C, pose: p },
    { f: C + 4, pose: over(p, { spineTwist: -0.8, armR: A(0.5, 1.4, -0.2, HAND.open), armL: A(-0.6, 1.1, -0.5, HAND.open), kneeL: 0.8, kneeR: 0.7 }), ease: out },
    { f: C + 16, pose: over(base, { spineTwist: -0.3, lean: 0.25, headYaw: -0.4, armL: A(-1.35, -0.95, -1.95, HAND.open), kneeL: 0.7 }), ease: inOut },
    { f: C + 40, pose: over(base, { spineTwist: -0.2, headYaw: -0.3, armL: A(-1.3, -0.9, -1.9, HAND.open) }) },
    { f: C + 55, pose: over(base, { shrug: 0.6, armR: A(-0.4, 0.9, -1.0, HAND.fist) }), ease: inOut },
    { f: C + 70, pose: base, ease: inOut },
  ]);
};
const luffyRaw = (g: number): Pose => {
  let p = luffyBase(g);
  // beat 3: he watches the ghost and rehearses a small lean on its swing
  if (win(g, GS - 12, GS + 24)) p = over(p, keys(g, [{ f: GS - 12, pose: {} }, { f: GS - 2, pose: { lean: -0.12, kneeL: 0.6, kneeR: 0.6 } }, { f: GS + 24, pose: {} }]));
  // beat 4: rubbery shoulder roll + arm stretch while he bounces
  if (g >= S[3] && g < S[4]) {
    const u = (g - S[3]) / 30;
    p = over(p, { armR: A(-1.6 - Math.sin(u * 2) * 0.3, 0.5, -0.3 - Math.max(0, Math.sin(u * 2)) * 0.8, HAND.open), shrug: 0.3 + Math.sin(u * 4) * 0.2 });
  }
  for (const s of SWINGS) if (s.dodge !== null && win(g, s.dodge, s.dodge + 30)) p = over(p, dodgePose(p, g, s.dodge));
  if (win(g, C, C + 72)) p = clipPose(p, g);
  return p;
};

// Kaido: terrifying economy. Club on the shoulder, slow heavy breathing;
// one gather, one pull, a 3-frame swing, a follow-through, settle.
const REST_R = A(-0.95, 0.75, -2.25, HAND.fist);
const kaidoBase = (g: number): Pose => {
  const t = g / FPS;
  const br = Math.sin(t * Math.PI * 2 * 0.35);
  let p: Pose = over(alive(t * 0.6), {
    ground: true,
    lean: 0.05,
    hipShift: 0.035 + br * 0.012,
    hipRoll: 0.05,
    thighL: -0.16,
    thighR: 0.14,
    kneeL: 0.2,
    kneeR: 0.24,
    headPitch: 0.12,
    shrug: 0.12 + (br + 1) * 0.08,
    breathe: (br + 1) / 2,
    armL: A(0.1, 0.32, -0.45, HAND.fist),
    armR: REST_R,
  });
  // beat 4: rolls the shoulder and taps the club on it
  if (g >= S[3] && g < S[4]) {
    const u = (g - S[3]) / 26;
    p = over(p, { shrug: 0.25 + Math.max(0, Math.sin(u * Math.PI)) * 0.3, headRoll: Math.sin(u) * 0.1, armR: A(-0.95 - Math.max(0, Math.sin(u * Math.PI * 2)) * 0.35, 0.75, -2.25, HAND.fist) });
  }
  return p;
};
const swingPose = (base: Pose, g: number, at: number): Pose =>
  keys(g, [
    { f: at - 34, pose: base },
    {
      // gather: club comes off the shoulder, rises behind him; lightning crawls
      f: at - 8,
      pose: over(base, {
        spineTwist: 0.55,
        hipRoll: 0.08,
        lean: -0.04,
        thighR: 0.25,
        kneeL: 0.32,
        kneeR: 0.4,
        headYaw: -0.25,
        shrug: 0.4,
        armR: A(-2.2, 0.85, -1.3, HAND.fist),
        armL: A(-0.6, 0.6, -0.9, HAND.fist),
      }),
      ease: inOut,
    },
    {
      // the 6-frame pull back
      f: at - 3,
      pose: over(base, {
        spineTwist: 0.8,
        hipRoll: 0.12,
        lean: -0.08,
        thighR: 0.3,
        kneeR: 0.45,
        headYaw: -0.35,
        shrug: 0.45,
        armR: A(-1.75, 1.45, -0.5, HAND.fist),
        armL: A(-0.8, 0.5, -1.0, HAND.fist),
      }),
      ease: out,
    },
    {
      // contact: everything rotated through, a planting step
      f: at,
      pose: over(base, {
        spineTwist: -0.55,
        hipRoll: -0.1,
        lean: 0.12,
        thighL: -0.5,
        thighR: 0.32,
        kneeL: 0.5,
        kneeR: 0.3,
        footR: -0.2,
        headYaw: 0.2,
        headPitch: 0.18,
        // aimed a hair in front of Luffy: the club GRAZES his near shoulder
        armR: A(-1.62, -0.42, -0.12, HAND.fist),
        armL: A(0.4, 0.75, -0.4, HAND.fist),
      }),
      ease: inn,
    },
    {
      f: at + 7,
      pose: over(base, {
        spineTwist: -0.95,
        lean: 0.28,
        thighL: -0.5,
        thighR: 0.32,
        kneeL: 0.55,
        footR: -0.2,
        headYaw: 0.3,
        armR: A(-1.0, -1.0, -0.4, HAND.fist),
        armL: A(0.5, 0.8, -0.3, HAND.fist),
      }),
      ease: out,
    },
    { f: at + 14, pose: over(base, { spineTwist: -0.8, lean: 0.2, thighL: -0.4, kneeL: 0.45, armR: A(-0.9, -0.9, -0.6, HAND.fist) }) },
    { f: at + 44, pose: base, ease: inOut },
  ]);
const kaidoRawWith = (g: number, ghost: boolean): Pose => {
  let p = kaidoBase(g);
  for (const s of SWINGS) {
    if (s.ghostOnly && !ghost) continue;
    if (win(g, s.at - 34, s.at + 44)) p = over(p, swingPose(p, g, s.at));
  }
  return p;
};
// club tilt (resting back over the shoulder -> in line with the arm) + bolt
export const clubAt = (g: number, ghost = false): { tilt: number; bolt: number; f: number } => {
  let tilt = 1.35;
  let bolt = 0;
  for (const s of SWINGS) {
    if (s.ghostOnly && !ghost) continue;
    const k = env(g, s.at - 30, s.at - 8, s.at + 14, s.at + 44);
    tilt = Math.min(tilt, 1.35 - k * 1.15);
    bolt = Math.max(bolt, env(g, s.at - 26, s.at - 6, s.at, s.at + 6));
  }
  return { tilt, bolt, f: Math.floor(g) };
};

const LUFFY_FEEL: Feel = { body: [2.4, 0.35], legs: [4.0, 0.55], head: [2.6, 0.3], arm: [3.2, 0.32], hand: [6, 0.5] };
const KAIDO_FEEL: Feel = { body: [3.0, 0.8], legs: [4.5, 0.85], head: [3.0, 0.75], arm: [7.5, 0.72], hand: [8, 0.8] };
const WIN = 60;
const cache = new Map<string, Pose>();
const track = (key: string, g: number, raw: (ff: number) => Pose, feel: Feel) => {
  const k = `${key}${g.toFixed(3)}`;
  const c = cache.get(k);
  if (c) return c;
  const f0 = g - WIN;
  const tr = springPoseTrack(WIN, (ff) => raw(ff + f0), feel);
  const p = tr[tr.length - 1];
  if (cache.size > 600) cache.clear();
  cache.set(k, p);
  return p;
};
export const luffyPose = (g: number) => track("L", g, luffyRaw, LUFFY_FEEL);
export const kaidoPose = (g: number) => track("K", g, (ff) => kaidoRawWith(ff, false), KAIDO_FEEL);
export const ghostPose = (g: number) => track("G", g, (ff) => kaidoRawWith(ff, true), KAIDO_FEEL);

// hat on its string: swings on every hop, snaps taut on the clip
export const hatAt = (g: number): [number, number] => {
  const t = g / FPS;
  const a = kick(g, SW1 + 2, 2.2, 0.25) * 0.5 + kick(g, C, 2.6, 0.2) * 1.1 + Math.sin(t * Math.PI * 2 * 2.3 - 1.6) * 0.06;
  const b = kick(g, C, 2.0, 0.25) * -0.7 + Math.sin(t * 3.1) * 0.05;
  return [a, b];
};
export const tornAt = (g: number) => (g < C ? 0 : Math.min(1, (g - C + 1) / 2));

// faces
export const luffyFace = (g: number, f: number) => {
  if (g >= C && g < C + 30) return { mouth: "o" as const, eyeOpen: 1.55, browTilt: 0.45, pupil: 0.6 };
  if (g >= C + 30 && g < C + 80) return { mouth: "teeth" as const, browTilt: -0.35, eyeOpen: 1.05 };
  // beat 2: future-sight glint; eyes track left-right, nothing else moves
  if (f >= S[1] && f < S[2]) return { glow: "#FF3A3A", iris: "#C81E1E", look: [Math.sin((f - S[1]) * 0.18) * 6, 0] as [number, number], mouth: "line" as const, browTilt: -0.15 };
  // he sees it coming (ghost on screen): eyes widen, red glint
  if (ghostVis(f).on > 0) return { glow: "#FF3A3A", iris: "#C81E1E", eyeOpen: 1.3, mouth: "line" as const };
  return {};
};

// --------------------------------------------------------------- the ghost
// when is the future-sight copy on screen, and how far ahead does it run?
export const ghostVis = (f: number): { on: number; lead: number; mode: "ahead" | "preview" } => {
  if (f < 9) return { on: f % 3 === 2 ? 0 : 0.4, lead: LEAD, mode: "ahead" };
  if (f >= GS - 34 && f < GS + 26 && f < S[3]) return { on: 0.4 * Math.min(1, (f - GS + 34) / 6), lead: 0, mode: "preview" };
  if (f >= C - 48 && f < C - 6 && f < S[5]) return { on: 0.4 * Math.min(1, (f - C + 48) / 4), lead: LEAD, mode: "ahead" };
  if (slowmo(f)) return { on: 0.4, lead: LEAD, mode: "ahead" };
  return { on: 0, lead: 0, mode: "ahead" };
};
// the white-violet streak window of a swing (3 frames crossing + contact)
export const streakK = (g: number, at: number) => (g >= at - 3 && g <= at + 1 ? (g - (at - 3)) / 4 : -1);
export const SWING_ATS = SWINGS.filter((s) => !s.ghostOnly).map((s) => s.at);

// --------------------------------------------------------------- HUD state
export const seenAt = h("reading");
export const gapState = (f: number) => {
  // EYE marker from beat 2; BODY lands on the clip in beat 5; widest in 6
  const eye = f >= S[1] && f < S[7];
  const bodyIn = f >= C - 8 - 0 && f < S[7] ? Math.min(1, (f - (C - 8)) / 8) : 0;
  const widen = slowmo(f) ? 1 : f >= S[6] && f < S[7] ? 1 : 0;
  return { eye, bodyIn, widen };
};
