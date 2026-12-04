import type { Arm, Pose } from "../InkMan/BaseCharacter";
import { alive, back, gait, HAND, inn, inOut, keys, out, over } from "../InkMan/motion";
import { punch } from "../InkMan/combat";
import { Feel, kick, springPoseTrack, springTo, V3 } from "../Ep42/physics";
import { DURATION, FPS, HITS, SCENE_STARTS } from "./timing";

// EP44 fight engine: ONE continuous arena. Every swap, slash, punch and block
// is an event on the global frame, so positions persist across beats and the
// two bodies are always mid-action. Poses are key poses run through per-joint
// springs (weight, overlap, follow-through), integrated over a sliding window
// so any frame renders identically on any worker.

export const h = (k: string) => Math.round(HITS[k] * FPS);
export const S = SCENE_STARTS.map((s, i) => (i === 0 ? 0 : Math.round(s * FPS)));
export const END = DURATION;

export type Ent = "T" | "S" | number; // Todo, Sukuna, or a cursed rock index
type Swap = { at: number; a: Ent; b: Ent; life?: number };
type Move = { at: number; dur: number; e: Ent; to: V3; run?: number };
type Slash = { at: number; travel: number; charge?: number };
type Hit = { at: number; windup?: number; reach?: number; hand?: "L" | "R" };
type Block = { at: number };

// --------------------------------------------------------------- blocking
const T0: V3 = [-0.22, 0, 0.5];
const S0: V3 = [0.66, 0, 0.02];
export const ROCKS0: V3[] = [
  [-0.95, 0, -0.6], // 0  S1 landing
  [0.1, 0, -1.35], // 1  S2
  [-1.05, 0, 0.4], // 2  S2
  [-0.8, 0, 0.55], // 3  S4 teleport
  [-0.1, 0, -0.95], // 4  S5 cycle 1 (behind-left of Sukuna)
  [0.0, 0, 0.6], // 5  S5 cycle 2 (in front of him)
  [-0.75, 0, -0.35], // 6 S5 cycle 3
  [-0.5, 0, 0.35], // 7  S6 edges
  [1.45, 0, -0.9], // 8
  [-0.4, 0, -1.25], // 9
  [1.5, 0, 0.55], // 10
  [-0.35, 0, 0.35], // 11 S7 landing (the freeze)
  [-0.95, 0, -0.75], // 12 S7 escape
];

// --------------------------------------------------------------- schedule
const SW: Swap[] = [];
const MV: Move[] = [];
const SL: Slash[] = [];
const PU: Hit[] = [];
const BL: Block[] = [];
const STILL: [number, number][] = [];
export const FREEZE: [number, number] = [0, 0];
export const COUNTER: [number, number][] = [[-999, 0]];
export const CONTACT: number[] = [];

(() => {
  // S1 HOOK: frame 0 = vibraslap mid-snap, a slash already crossing
  const a1 = Math.max(4, h("fifty1") + 1);
  SL.push({ at: a1 + 1, travel: 8 });
  SW.push({ at: a1, a: "T", b: 0 });
  COUNTER.push([a1, 1]);
  MV.push({ at: h("read1") - 4, dur: 26, e: "T", to: [-0.62, 0, 0.18] });
  MV.push({ at: h("delay") - 6, dur: 34, e: "S", to: [0.58, 0, 0.08] });
  // S2 HINGE: two blinks; Sukuna's read lags a ghost
  SW.push({ at: h("knowing") + 6, a: "T", b: 1, life: 5 });
  SW.push({ at: h("isnt") - 2, a: "T", b: 2, life: 5 });
  COUNTER.push([h("knowing") + 6, 2], [h("isnt") - 2, 3]);
  MV.push({ at: h("be2") + 4, dur: 22, e: "T", to: [-0.62, 0, 0.28], run: 0.4 });
  // S3 MECHANIC: boogie (T<->S), cursed energy (T<->S), then 6 rapid swaps
  SW.push({ at: h("boogie"), a: "T", b: "S" });
  COUNTER.push([h("boogie"), 4]);
  PU.push({ at: h("boogie") + 14, windup: 7, reach: 0.9 });
  BL.push({ at: h("boogie") + 14 });
  SW.push({ at: h("cursed"), a: "T", b: "S" });
  COUNTER.push([h("cursed"), 12]);
  const v0 = h("vibraslap");
  const v1 = Math.max(v0 + 40, h("fifty3"));
  const n = 6;
  for (let k = 0; k < n; k++) {
    const at = Math.round(v0 + ((v1 - v0) * k) / (n - 1));
    SW.push({ at, a: "T", b: "S", life: 9 });
    if (k === 2) COUNTER.push([at, 27]);
  }
  COUNTER.push([v1, 50]);
  // Sukuna commits a slash mid-burst: it lands on a ghost
  SL.push({ at: Math.round(v0 + ((v1 - v0) * 3) / (n - 1)) + 1, travel: 5 });
  PU.push({ at: h("second3") + 4, windup: 8, reach: 1 });
  BL.push({ at: h("second3") + 4 });
  // S4 ANALOGY (dimmed behind the insert): they circle, one teleport
  COUNTER.push([S[3], 0]);
  MV.push({ at: S[3] + 6, dur: 60, e: "T", to: [-0.5, 0, -0.35], run: 0.15 });
  MV.push({ at: S[3] + 20, dur: 70, e: "S", to: [0.5, 0, -0.1] });
  SW.push({ at: h("teleport"), a: "T", b: 3 });
  COUNTER.push([h("teleport"), 1]);
  // S5 ESCALATION: 3 x (slash -> swap -> land at a new angle -> punch/block)
  const c1 = h("swings") + 6;
  const c3 = Math.min(S[5] - 34, Math.max(c1 + 90, h("setup") + 2));
  const c2 = Math.round((c1 + c3) / 2);
  [c1, c2, c3].forEach((c, i) => {
    SL.push({ at: c, travel: 4 });
    SW.push({ at: c - 1, a: "T", b: 4 + i });
    PU.push({ at: c + 13, windup: 7, reach: 1 });
    BL.push({ at: c + 13 });
    if (i < 2) {
      PU.push({ at: c + 22, windup: 5, reach: 0.7, hand: "R" });
      BL.push({ at: c + 22 });
    }
    COUNTER.push([c - 1, i === 1 ? 31 : 50]);
    if (i === 1) COUNTER.push([c + 6, 48]);
  });
  // S6 COUNTER: Sukuna stops dead for 1.5 s; Todo swaps at the frame edges
  const st = h("damage") - 4;
  STILL.push([st, st + 45]);
  SW.push({ at: h("but6") + 2, a: "T", b: 7 });
  SW.push({ at: h("damage") + 4, a: "T", b: 8 });
  SW.push({ at: h("needs") + 2, a: "T", b: 9 });
  SW.push({ at: h("hit") + 2, a: "T", b: 10 });
  COUNTER.push([h("but6") + 2, 50], [h("damage") + 4, 37], [h("needs") + 2, 41], [h("hit") + 2, 37]);
  // S7 VERDICT: the charged slash releases; Todo lands right in its path;
  // 0.4 s freeze, then he is gone again and it cuts a ghost
  const v = h("verdict");
  SW.push({ at: v + 1, a: "T", b: 11, life: 6 });
  FREEZE[0] = v + 3;
  FREEZE[1] = v + 15;
  // sim time resumes at v+4 (simFrame shifts by the 12 held frames)
  SW.push({ at: v + 4, a: "T", b: 12 });
  SL.push({ at: v + 5, travel: 10, charge: h("one") });
  MV.push({ at: h("confusion") - 22, dur: 30, e: "T", to: [-0.6, 0, -0.25], run: 0.3 });
  // S8 VOTE/LOOP handled by simFrame (returns to frame 0)
  COUNTER.push([S[7], 0]);
  SW.sort((a, b) => a.at - b.at);
  MV.sort((a, b) => a.at - b.at);
  for (const s of SL) CONTACT.push(s.at);
  for (const b of BL) CONTACT.push(b.at);
})();

export const SLASHES = SL;
export const SWAPS = SW;
export const BLOCKS = BL;

// the scene frame the whole arena is simulated at (freeze + loop remap)
export const simFrame = (f: number) => {
  if (f >= S[7]) return Math.max(-16, f - END + 1);
  if (f >= FREEZE[1]) return f - (FREEZE[1] - FREEZE[0]) + 1;
  if (f >= FREEZE[0]) return FREEZE[0];
  return f;
};
export const frozen = (f: number) =>
  (f >= FREEZE[0] && f < FREEZE[1]) || (f >= S[7] && f - END + 1 < -16);

// --------------------------------------------------------------- state
export type State = { T: V3; S: V3; R: V3[]; moving: Partial<Record<string, [number, number]>> };
const key = (e: Ent) => String(e);
export type Ghost = { at: number; e: "T" | "S"; p: V3; life: number; cut: number | null };

const _cache = new Map<number, State>();
export const stateAt = (f: number): State => {
  const c = _cache.get(f);
  if (c) return c;
  const pos: Record<string, V3> = { T: [...T0], S: [...S0] };
  ROCKS0.forEach((r, i) => (pos[i] = [...r]));
  const moving: State["moving"] = {};
  const ev: ({ k: "s"; s: Swap } | { k: "m"; m: Move })[] = [
    ...SW.map((s) => ({ k: "s" as const, s })),
    ...MV.map((m) => ({ k: "m" as const, m })),
  ].sort((a, b) => (a.k === "s" ? a.s.at : a.m.at) - (b.k === "s" ? b.s.at : b.m.at));
  for (const e of ev) {
    if (e.k === "s") {
      if (e.s.at > f) break;
      const a = key(e.s.a);
      const b = key(e.s.b);
      [pos[a], pos[b]] = [pos[b], pos[a]];
    } else {
      const m = e.m;
      if (m.at > f) break;
      const from = pos[key(m.e)];
      const k = Math.min(1, (f - m.at) / m.dur);
      const kk = inOut(k);
      pos[key(m.e)] = [from[0] + (m.to[0] - from[0]) * kk, 0, from[2] + (m.to[2] - from[2]) * kk];
      // a finished move commits; an unfinished one is the last word for now
      if (k < 1) {
        moving[key(m.e)] = [(f - m.at) / 15, m.run ?? 0];
      }
    }
  }
  const st: State = { T: pos.T, S: pos.S, R: ROCKS0.map((_, i) => pos[i]), moving };
  if (_cache.size > 4000) _cache.clear();
  _cache.set(f, st);
  return st;
};
// Moves must not overlap swaps of the same entity: the walk "from" point is
// taken at evaluation, so re-resolve moves against the committed position.
// (stateAt applies moves in time order, so a finished move's `to` is final.)

export const ghostsAt = (f: number): Ghost[] => {
  const out: Ghost[] = [];
  for (const s of SW) {
    if (s.at > f) break;
    if (f - s.at > 14) continue;
    const before = stateAt(s.at - 1);
    for (const e of [s.a, s.b]) {
      if (e !== "T" && e !== "S") continue;
      const cut = SL.find((sl) => sl.at >= s.at && sl.at <= s.at + 2);
      out.push({ at: s.at, e, p: before[e], life: cut && e === "T" ? 10 : s.life ?? 3, cut: cut && e === "T" ? cut.at : null });
    }
  }
  return out.filter((g) => f - g.at < g.life);
};

// --------------------------------------------------------------- facing
// spring the facing DIRECTION (wrap-free), then read the yaw back
const dir = (from: V3, to: V3): [number, number] => {
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const l = Math.hypot(dx, dz) || 1;
  return [dx / l, dz / l];
};
const WIN = 70;
const springWin = (f: number, target: (ff: number) => number, freq: number, zeta: number) => {
  const f0 = f - WIN;
  return springTo(WIN, (ff) => target(ff + f0), freq, zeta);
};
export const yawT = (f: number) => {
  const tx = (ff: number) => {
    const s = stateAt(Math.floor(ff));
    return dir(s.T, s.S);
  };
  const x = springWin(f, (ff) => tx(ff)[0], 4.5, 0.75);
  const z = springWin(f, (ff) => tx(ff)[1], 4.5, 0.75);
  return Math.atan2(x, z);
};
// Sukuna reads where Todo WAS (6 frames late), then turns: the lagging read
// is the whole episode in one number
export const yawS = (f: number) => {
  const tx = (ff: number) => {
    const g = Math.floor(stillClamp(ff));
    const me = stateAt(g);
    const them = stateAt(g - 6);
    return dir(me.S, them.T);
  };
  const x = springWin(f, (ff) => tx(ff)[0], 2.6, 0.7);
  const z = springWin(f, (ff) => tx(ff)[1], 2.6, 0.7);
  return Math.atan2(x, z);
};
export const stillClamp = (f: number) => {
  for (const [a, b] of STILL) if (f >= a && f < b) return a;
  return f;
};
export const isStill = (f: number) => STILL.some(([a, b]) => f >= a && f < b);

// --------------------------------------------------------------- poses
const A = (x: number, z: number, elbow: number, extra: Arm = {}): Arm => ({ x, z, elbow, ...extra });
const GUARD_L = A(-0.62, 0.16, -1.85, HAND.fist);
const SLAP_R = A(-0.95, 0.38, -1.55, { curl: 0.85, wrist: 0.1 });

const win = (f: number, a: number, b: number) => f >= a && f <= b;

// Todo: a bouncing brawler's stance, vibraslap held high in the right hand
const todoBase = (ff: number): Pose => {
  const t = ff / FPS;
  const b = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 2.1);
  const sway = Math.sin(t * Math.PI * 2 * 1.05);
  return over(alive(t * 1.3), {
    ground: true,
    lean: 0.12 + b * 0.03,
    hipShift: sway * 0.035,
    hipRoll: sway * 0.04,
    spineTwist: 0.14 + sway * 0.05,
    thighL: -0.24,
    thighR: 0.08,
    kneeL: 0.32 + b * 0.16,
    kneeR: 0.38 + b * 0.16,
    footL: 0.05,
    shrug: 0.12 + b * 0.1,
    headPitch: 0.05 - b * 0.04,
    armL: { ...GUARD_L, x: GUARD_L.x! - b * 0.08 },
    armR: { ...SLAP_R, x: SLAP_R.x! - b * 0.06 },
  });
};
// the vibraslap snap: right arm cocks high, whips down onto the left palm,
// knees dip, torso crunches; the snap frame is the swap frame
const snapPose = (base: Pose, ff: number, at: number): Pose =>
  keys(ff, [
    { f: at - 7, pose: base },
    {
      f: at - 3,
      pose: over(base, {
        lean: 0.0,
        kneeL: 0.22,
        kneeR: 0.26,
        spineTwist: 0.3,
        headPitch: -0.08,
        armR: A(-2.35, 0.45, -1.15, { curl: 0.9, wrist: -0.4 }),
        armL: A(-1.05, -0.12, -0.95, HAND.open),
      }),
      ease: out,
    },
    {
      f: at,
      pose: over(base, {
        lean: 0.26,
        kneeL: 0.62,
        kneeR: 0.66,
        spineTwist: -0.05,
        headPitch: 0.16,
        shrug: 0.35,
        armR: A(-0.75, -0.32, -0.45, { curl: 0.9, wrist: 0.5 }),
        armL: A(-0.85, -0.08, -1.15, HAND.open),
      }),
      ease: inn,
    },
    { f: at + 2, pose: over(base, { lean: 0.22, kneeL: 0.55, kneeR: 0.6, armR: A(-0.85, -0.25, -0.6, { curl: 0.9 }), armL: A(-0.85, -0.08, -1.15, HAND.open) }) },
    { f: at + 9, pose: base, ease: inOut },
  ]);
// landing absorb after a swap: deep crouch, arms flung for balance
const landPose = (base: Pose, ff: number, at: number): Pose =>
  keys(ff, [
    { f: at, pose: over(base, { kneeL: 0.5, kneeR: 0.5 }) },
    {
      f: at + 3,
      pose: over(base, {
        lean: 0.32,
        kneeL: 0.95,
        kneeR: 0.9,
        thighL: -0.5,
        thighR: -0.15,
        footL: 0.25,
        shrug: 0.4,
        headPitch: -0.12,
        armR: A(-1.2, 0.95, -0.7, { curl: 0.9 }),
        armL: A(-0.6, 0.85, -0.5, HAND.open),
      }),
      ease: out,
    },
    { f: at + 13, pose: base, ease: inOut },
  ]);

export const todoPoseRaw = (ff: number): Pose => {
  const base0 = todoBase(ff);
  const s = stateAt(Math.floor(ff));
  const mv = s.moving.T;
  let p = mv ? over(base0, gait(mv[0], mv[1], { armL: GUARD_L, armR: SLAP_R, lean: 0.14 + mv[1] * 0.15 })) : base0;
  for (const sw of SW) {
    if (sw.a !== "T" && sw.b !== "T") continue;
    if (sw.at > ff + 8) break;
    if (win(ff, sw.at - 7, sw.at + 9)) p = over(p, snapPose(p, ff, sw.at));
    if (win(ff, sw.at, sw.at + 13)) p = over(p, landPose(p, ff, sw.at));
  }
  for (const pu of PU) {
    const w = pu.windup ?? 8;
    if (win(ff, pu.at - w - 6, pu.at + Math.round(w * 1.4))) p = over(p, punch(ff, pu.at, { mirror: pu.hand !== "R", reach: pu.reach ?? 1, windup: w, guard: p }));
  }
  if (ff >= S[6] + 20 && ff < S[7]) {
    // after the verdict: a shrug while circling ("can confusion count as a win?")
    const w = h("win") - 11;
    const k = Math.min(1, Math.max(0, (ff - w + 10) / 8)) * (1 - Math.min(1, Math.max(0, (ff - w - 16) / 12)));
    p = over(p, { shrug: 0.7 * k, headRoll: 0.2 * k, armL: A(-0.5, 0.5, -1.4, HAND.open) });
  }
  return p;
};
const sukBase = (ff: number): Pose => {
  const t = ff / FPS;
  const sway = Math.sin(t * Math.PI * 2 * 0.45);
  return {
    ...alive(t * 0.7),
    ground: true,
    lean: 0.06,
    hipShift: 0.03 + sway * 0.015,
    hipRoll: 0.05,
    spineTwist: -0.06,
    thighL: -0.12,
    thighR: 0.12,
    kneeL: 0.18,
    kneeR: 0.22,
    headPitch: 0.1,
    shrug: 0.05,
    armL: A(0.05, 0.16, -0.35, HAND.relaxed),
    armR: A(-0.1, 0.2, -0.55, HAND.claw),
  };
};
// one committed horizontal slash: arm loads across the body, hips wind
// away, then everything rotates through with a forward step; hold; recover
const slashPose = (base: Pose, ff: number, at: number, charge?: number): Pose => {
  const load = over(base, {
    spineTwist: 0.55,
    hipRoll: 0.1,
    lean: -0.04,
    thighR: 0.2,
    kneeL: 0.35,
    kneeR: 0.3,
    headYaw: -0.25,
    shrug: 0.25,
    armR: A(-1.25, -1.05, -1.95, HAND.claw),
    armL: A(-0.55, 0.55, -1.1, HAND.claw),
  });
  const strike = over(base, {
    spineTwist: -0.6,
    hipRoll: -0.12,
    lean: 0.22,
    leanSide: -0.06,
    thighL: -0.5,
    thighR: 0.3,
    kneeL: 0.55,
    kneeR: 0.25,
    footR: -0.2,
    headYaw: 0.22,
    headPitch: 0.14,
    armR: A(-1.5, 1.45, -0.05, HAND.open),
    armL: A(0.35, 0.6, -0.4, HAND.claw),
  });
  if (charge !== undefined) {
    // the long charge (S6/S7): arm loads slowly and trembles, no release yet
    const tr = Math.sin(ff * 2.3) * 0.03;
    return keys(ff, [
      { f: charge, pose: base },
      { f: charge + 30, pose: over(load, { spineTwist: 0.45, armR: A(-1.1 + tr, -0.95, -1.9, HAND.claw) }), ease: inOut },
      { f: at - 4, pose: over(load, { spineTwist: 0.62 + tr, shrug: 0.4, armR: A(-1.3 + tr, -1.15, -2.0, HAND.claw) }), ease: inOut },
      { f: at, pose: strike, ease: back },
      { f: at + 5, pose: strike },
      { f: at + 22, pose: base, ease: inOut },
    ]);
  }
  return keys(ff, [
    { f: at - 14, pose: base },
    { f: at - 5, pose: load, ease: out },
    { f: at - 3, pose: load },
    { f: at, pose: strike, ease: back },
    { f: at + 4, pose: strike },
    { f: at + 20, pose: base, ease: inOut },
  ]);
};
// forearm block: tight, minimal, weight rocks back and returns
const blockPose = (base: Pose, ff: number, at: number): Pose =>
  keys(ff, [
    { f: at - 7, pose: base },
    {
      f: at - 1,
      pose: over(base, {
        lean: -0.02,
        spineTwist: 0.15,
        headPitch: 0.16,
        armL: A(-1.6, -0.3, -2.05, HAND.fist),
      }),
      ease: out,
    },
    {
      f: at + 2,
      pose: over(base, {
        lean: -0.12,
        hipShift: -0.05,
        kneeR: 0.4,
        thighR: 0.25,
        spineTwist: 0.22,
        headPitch: 0.2,
        armL: A(-1.5, -0.3, -2.1, HAND.fist),
      }),
      ease: out,
    },
    { f: at + 15, pose: base, ease: inOut },
  ]);
// Sukuna displaced by a swap: a small stagger + catch
const displacedPose = (base: Pose, ff: number, at: number): Pose =>
  keys(ff, [
    { f: at, pose: base },
    { f: at + 3, pose: over(base, { lean: -0.1, leanSide: 0.08, kneeL: 0.4, thighR: 0.25, armL: A(-0.5, 0.7, -0.5), armR: A(-0.4, 0.8, -0.4) }), ease: out },
    { f: at + 12, pose: base, ease: inOut },
  ]);

export const sukPoseRaw = (ff0: number): Pose => {
  const ff = stillClamp(ff0);
  const stillNow = isStill(ff0);
  let p = stillNow || (ff >= S[5] && ff < S[6]) ? { ...sukBase(0), ...noIdle } : sukBase(ff);
  const s = stateAt(Math.floor(ff));
  const mv = s.moving.S;
  if (mv) p = over(p, gait(mv[0] * 0.8, 0, { armL: A(0.1, 0.14, -0.35, HAND.relaxed), armR: A(0.05, 0.18, -0.5, HAND.claw), lean: 0.1 }));
  for (const sw of SW) {
    if (sw.a !== "S" && sw.b !== "S") continue;
    if (sw.at > ff) break;
    if (win(ff, sw.at, sw.at + 12)) p = over(p, displacedPose(p, ff, sw.at));
  }
  for (const b of BL) if (win(ff, b.at - 7, b.at + 15)) p = over(p, blockPose(p, ff, b.at));
  for (const sl of SL) {
    const a0 = sl.charge ?? sl.at - 14;
    if (win(ff, a0, sl.at + 22)) p = over(p, slashPose(p, ff, sl.at, sl.charge));
  }
  return p;
};
const noIdle: Pose = { breathe: 0.4, headYaw: 0, headRoll: 0 };

const TODO_FEEL: Feel = { body: [2.6, 0.55], legs: [4.2, 0.7], head: [3.0, 0.45], arm: [3.6, 0.5], hand: [6, 0.6] };
const SUK_FEEL: Feel = { body: [2.2, 0.75], legs: [3.6, 0.85], head: [2.6, 0.7], arm: [3.4, 0.62], hand: [5, 0.7] };
const POSE_WIN = 60;
const poseCacheT = new Map<number, Pose>();
const poseCacheS = new Map<number, Pose>();
const winTrack = (f: number, raw: (ff: number) => Pose, feel: Feel) => {
  const f0 = f - POSE_WIN;
  return springPoseTrack(POSE_WIN, (ff) => raw(ff + f0), feel);
};
export const todoPose = (f: number): Pose => {
  const c = poseCacheT.get(f);
  if (c) return c;
  const tr = winTrack(f, todoPoseRaw, TODO_FEEL);
  const p = tr[tr.length - 1];
  if (poseCacheT.size > 400) poseCacheT.clear();
  poseCacheT.set(f, p);
  return p;
};
const trackCacheS = new Map<number, Pose[]>();
export const sukTrack = (f0: number): Pose[] => {
  const f = stillClamp(f0);
  const c = trackCacheS.get(f);
  if (c) return c;
  const tr = winTrack(f, sukPoseRaw, SUK_FEEL);
  if (trackCacheS.size > 40) trackCacheS.clear();
  trackCacheS.set(f, tr);
  return tr;
};
export const sukPose = (f: number): Pose => {
  const c = poseCacheS.get(stillClamp(f));
  if (c) return c;
  const tr = sukTrack(f);
  const p = tr[tr.length - 1];
  if (poseCacheS.size > 400) poseCacheS.clear();
  poseCacheS.set(stillClamp(f), p);
  return p;
};
// topknot + jacket hem lag: a damped kick on every landing
export const todoLag = (f: number): [number, number] => {
  let a = 0;
  let b = 0;
  for (const sw of SW) {
    if (sw.a !== "T" && sw.b !== "T") continue;
    if (sw.at > f) break;
    const k = kick(f, sw.at + 1, 3.2, 0.3);
    a += k * 0.55;
    b += k * 0.25 * (sw.at % 2 ? 1 : -1);
  }
  const t = f / FPS;
  return [a + Math.sin(t * 13.2) * 0.04, b + Math.sin(t * 6.6) * 0.05];
};
// punch lunge: Todo's root slides toward Sukuna on each strike
export const lungeT = (f: number) => {
  let d = 0;
  for (const pu of PU) {
    const w = pu.windup ?? 8;
    if (f < pu.at - w || f > pu.at + 20) continue;
    if (f <= pu.at) d += 0.28 * inOut((f - (pu.at - w)) / w) * (pu.reach ?? 1);
    else d += 0.28 * (1 - inOut((f - pu.at) / 20)) * (pu.reach ?? 1);
  }
  return d;
};
// Sukuna's slash step
export const stepS = (f: number) => {
  let d = 0;
  for (const sl of SL) {
    if (f < sl.at - 3 || f > sl.at + 22) continue;
    d += f <= sl.at ? 0.14 * ((f - sl.at + 3) / 3) : 0.14 * (1 - inOut((f - sl.at) / 22));
  }
  return d;
};
// how charged the slash glow is (0..1)
export const chargeAt = (f: number) => {
  for (const sl of SL) {
    if (sl.charge === undefined) continue;
    if (f < sl.charge) return 0;
    if (f < sl.at) return Math.min(1, (f - sl.charge) / (sl.at - sl.charge));
    return Math.max(0, 1 - (f - sl.at) / 4);
  }
  return 0;
};
export const counterAt = (f: number) => {
  let v = 0;
  let at = -999;
  let prev = 0;
  for (const [a, val] of COUNTER) {
    if (a > f) break;
    prev = v;
    v = val;
    at = a;
  }
  // bursts: tumble up through the digits over 4 frames, never a smooth count
  const k = f - at;
  if (k < 4 && v - prev >= 6) return Math.round(prev + (v - prev) * [0.35, 0.6, 0.85, 1][k] + (k < 3 ? (k * 7) % 5 : 0));
  return v;
};
