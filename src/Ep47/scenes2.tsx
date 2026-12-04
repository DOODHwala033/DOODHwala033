import type { Cam } from "../InkMan/ep/stage";
import type { Pose } from "../InkMan/BaseCharacter";
import { gait, keys, over } from "../InkMan/motion";
import type { V3 } from "../Ep42/physics";
import {
  ALLIN,
  ATK_STOP,
  CALL,
  CHIPS_LAND,
  CIRCLE,
  CLOCK,
  decay,
  DODGE,
  EARLY,
  FABRIC,
  HEEL,
  INHALE,
  PROOF,
  PUNCH,
  PUNCH_HIT,
  PUSH,
  ramp,
  RE_DODGE,
  RE_INHALE,
  RE_PUNCH,
  S,
  smooth,
  TREMOR,
} from "./beats";
import { alivePov, Dot, drift, HandPose, handKeys, lerpV, look, mirror, PovArms, Pulse, RingOnce, toCamHand } from "./kit";
import { Person, PLook } from "./people";
import { Card, Chip, PokerSet, RoofSet, TABLE_Y } from "./sets";
import { GUARD, POV_FOV } from "./scenes1";

const both = (h: HandPose, t: number, amp = 1) => ({ l: drift(mirror(h), t, 1.7, amp), r: drift(h, t, 0.3, amp) });

// ================================================================ beat 3: BEAT ANYONE — FIGHT
export const ATTACKER: PLook = {
  skin: { skin: "#C99572", jacket: "#C8402E", pants: "#2A2E3A", shirt: "#1E1E24", tie: null, shoes: "#F2F2F2", upper: "#C8402E", forearm: "#C99572", cuff: "#C99572" },
  hair: "buzz",
  hairCol: "#1C1612",
  face: { mouth: "line", browTilt: -0.35, browLift: -2 },
};
const STANCE: Pose = {
  ground: true,
  thighL: -0.24,
  thighR: 0.3,
  kneeL: 0.32,
  kneeR: 0.26,
  lean: 0.08,
  headPitch: 0.05,
  spineTwist: 0.04,
  armL: { x: -1.05, z: 0.28, elbow: -2.1, curl: 1, twist: 0.35 },
  armR: { x: -0.85, z: 0.3, elbow: -2.25, curl: 1, twist: 0.35 },
};
const BREATH_IN: Pose = { breathe: 1, shrug: 0.7, lean: -0.02, headPitch: -0.12 };
const LOAD: Pose = { spineTwist: -0.38, armR: { x: -0.5, z: 0.45, elbow: -2.35, curl: 1, twist: 0.2 }, hipRoll: -0.04, shrug: 0.4 };
const PIVOT: Pose = { footL: -0.55, thighL: -0.1, kneeL: 0.45, hipRoll: 0.1, spineTwist: -0.45 };
const STRIKE: Pose = {
  spineTwist: 0.5,
  lean: 0.32,
  thighL: -0.5,
  kneeL: 0.5,
  thighR: 0.5,
  kneeR: 0.1,
  footR: -0.4,
  headPitch: 0.12,
  armR: { x: -1.6, z: -0.22, elbow: -0.04, curl: 1, twist: 0 },
  armL: { x: -0.8, z: 0.35, elbow: -2.3, curl: 1, twist: 0.3 },
};
const OVER: Pose = { ...STRIKE, lean: 0.45, spineTwist: 0.6, headPitch: 0.2, headYaw: -0.3, armR: { x: -1.3, z: -0.4, elbow: -0.3, curl: 1 } };
// one telegraph -> punch cycle, starting at `a` (inhale), punch at `p`
const attackCycle = (f: number, a: number, fab: number, heel: number, p: number): Pose =>
  keys(f, [
    { f: a - 6, pose: STANCE },
    { f: a + 6, pose: over(STANCE, BREATH_IN) },
    { f: fab, pose: over(over(STANCE, BREATH_IN), { breathe: 0.8 }) },
    { f: fab + 10, pose: over(over(STANCE, BREATH_IN), LOAD) },
    { f: heel, pose: over(over(STANCE, LOAD), { breathe: 0.7 }) },
    { f: heel + 8, pose: over(over(STANCE, LOAD), PIVOT) },
    { f: p, pose: over(over(STANCE, LOAD), { ...PIVOT, spineTwist: -0.5 }) },
    { f: p + 6, pose: over(STANCE, STRIKE), ease: (k) => 1 - Math.pow(1 - k, 4) },
    { f: p + 18, pose: over(STANCE, OVER) },
  ]);
// root (hips) position: walks in, holds, lunges, stumbles past, backs off
const ATK_Z = -2.05;
export const atkRoot = (f: number): { p: V3; yaw: number } => {
  const walkK = smooth(ramp(f, S[2] - 6, ATK_STOP - S[2] + 6));
  let z = -5.2 + walkK * (ATK_Z + 5.2);
  let x = 0;
  let yaw = 0;
  const lunge = smooth(ramp(f, PUNCH, 8));
  const stumble = smooth(ramp(f, PUNCH + 8, 18));
  const back = smooth(ramp(f, PUNCH + 40, 46));
  z += lunge * 1.2 + stumble * 0.45 - back * 1.65;
  x += stumble * -0.1 + back * 0.1;
  yaw += stumble * -0.35 + back * 0.35;
  // the second attempt: a shorter lunge into empty air
  const l2 = smooth(ramp(f, RE_PUNCH, 8));
  z += l2 * 0.55;
  return { p: [x, 0, z], yaw };
};
export const atkPose = (f: number): Pose => {
  const t = f / 30;
  if (f < ATK_STOP) return gait((f - S[2]) / 28, 0.15, { headPitch: 0.04, armL: { x: -0.3, elbow: -1.2, curl: 1 }, armR: { x: 0.2, elbow: -1.2, curl: 1 } });
  if (f < PUNCH + 40) return attackCycle(f, INHALE, FABRIC, HEEL, PUNCH);
  if (f < RE_INHALE - 6) {
    // recover: back off, reset the guard, bounce on the toes
    const k = smooth(ramp(f, PUNCH + 40, 40));
    const bounce = Math.sin(t * 9) * 0.04 * k;
    return over(keys(f, [{ f: PUNCH + 40, pose: over(STANCE, OVER) }, { f: PUNCH + 86, pose: STANCE }]), { kneeL: 0.32 + bounce, kneeR: 0.26 + bounce });
  }
  return attackCycle(f, RE_INHALE, RE_INHALE + 10, RE_INHALE + 18, RE_PUNCH);
};
// world anchors on the attacker (for rings + labels)
const rotY = (v: V3, yaw: number): V3 => [v[0] * Math.cos(yaw) + v[2] * Math.sin(yaw), v[1], -v[0] * Math.sin(yaw) + v[2] * Math.cos(yaw)];
const at = (f: number, local: V3): V3 => {
  const r = atkRoot(f);
  const o = rotY(local, r.yaw);
  return [r.p[0] + o[0], o[1], r.p[2] + o[2]];
};
export const ATK_CHEST = (f: number) => at(f, [0, 1.3, 0.14]);
export const ATK_SHOULDER = (f: number) => at(f, [-0.2, 1.42, 0.02]);
export const ATK_HEEL = (f: number) => at(f, [0.13, 0.08, -0.12]);
export const fistAt = (f: number): V3 => {
  const e = smooth(ramp(f, PUNCH, 6));
  return at(f, [-0.19 + e * 0.15, 1.42, 0.12 + e * 0.62]);
};

export const fightCam = (f: number): Cam => {
  const t = f / 30;
  const d1 = smooth(ramp(f, DODGE, 10));
  const track = smooth(ramp(f, PUNCH + 6, 16)) * (1 - smooth(ramp(f, PUNCH + 44, 40)));
  const ret = smooth(ramp(f, PUNCH + 40, 40));
  const d2 = smooth(ramp(f, RE_DODGE, 8));
  const dx = d1 * 0.42 * (1 - ret) + d2 * 0.36;
  const dy = (d1 * (1 - ret) + d2) * -0.13;
  const roll = (d1 * (1 - ret) + d2 * 0.8) * -0.13;
  const p: V3 = [dx, 1.66 + dy, 0];
  const r = atkRoot(f);
  // the eyes stay on the attacker's chest; follow him as he stumbles past
  const aim: V3 = [r.p[0] * 0.6, 1.45 - track * 0.05, Math.min(r.p[2], -1.2)];
  const baseT = lerpV(look(p, 0, -0.06), aim, 0.85);
  const yaw = track * 0.55;
  const tt = lerpV(baseT, look(p, yaw, -0.05), track);
  // the whoosh rocks the head
  const rock = decay(f, PUNCH_HIT, 10) * 0.02;
  return alivePov({ p: [p[0] + Math.sin(f * 3) * rock, p[1], p[2]], t: tt, fov: POV_FOV - 2, roll }, t, 1.1);
};
export const fightHands = (f: number) => {
  const t = f / 30;
  const low: HandPose = { at: [0.12, -0.34, -0.42], palm: [-0.6, -0.4, -0.2], dir: [0, 0.6, -1], curl: 0.6, thumb: 0.5 };
  const guard2: HandPose = { ...GUARD, at: [0.11, -0.18, -0.44] };
  const h = handKeys(f, [
    [S[2], low],
    [INHALE - 10, low],
    [DODGE - 2, low],
    [DODGE + 8, GUARD],
    [PUNCH + 40, GUARD],
    [PUNCH + 70, guard2],
    [RE_DODGE - 3, guard2],
    [RE_DODGE + 6, GUARD],
  ]);
  return both(h, t, 1.2);
};
export const Fight: React.FC<{ f: number; cam: Cam }> = ({ f, cam }) => {
  const r = atkRoot(f);
  const hands = fightHands(f);
  const trail: V3[] = [];
  for (const pf of [PUNCH, RE_PUNCH])
    for (let k = 0; k < 7; k++) {
      const ff = f - k;
      if (ff >= pf && ff <= pf + 8 && f <= pf + 12) trail.push(fistAt(ff));
    }
  return (
    <group>
      <RoofSet f={f} />
      <Person look={ATTACKER} pose={atkPose(f)} p={r.p} yaw={r.yaw} face={{ mouth: f > PUNCH && f < PUNCH + 30 ? "teeth" : "line" }} />
      {/* the telegraphs, in order: inhale -> fabric -> heel, then the punch */}
      <Pulse p={ATK_CHEST(f)} f={f} on={INHALE} period={200} life={26} size={0.7} core={0.6} o={1 - ramp(f, PUNCH, 10)} color="#9AE0FF" />
      <Pulse p={ATK_SHOULDER(f)} f={f} on={FABRIC} period={9} life={10} size={0.32} core={0.5} o={1 - ramp(f, PUNCH, 8)} />
      <Pulse p={ATK_HEEL(f)} f={f} on={HEEL} period={200} life={22} size={0.6} core={0.6} o={1 - ramp(f, PUNCH + 6, 8)} color="#FF9A4A" />
      {/* the second attempt: same three tells, smaller */}
      <Pulse p={ATK_CHEST(f)} f={f} on={RE_INHALE} period={200} life={22} size={0.5} core={0.4} o={1 - ramp(f, RE_PUNCH, 8)} color="#9AE0FF" />
      <Pulse p={ATK_SHOULDER(f)} f={f} on={RE_INHALE + 10} period={9} life={10} size={0.25} core={0.4} o={1 - ramp(f, RE_PUNCH, 8)} />
      <Pulse p={ATK_HEEL(f)} f={f} on={RE_INHALE + 18} period={200} life={18} size={0.45} core={0.4} o={1 - ramp(f, RE_PUNCH + 4, 8)} color="#FF9A4A" />
      {/* punch streak past the lens */}
      {trail.map((p, i) => (
        <Dot key={i} p={p} size={0.32 - i * 0.03} color="#FFFFFF" o={0.75 - i * 0.1} />
      ))}
      <RingOnce p={fistAt(PUNCH_HIT)} k={ramp(f, PUNCH_HIT, 12)} size={1.4} o={0.7} color="#FFFFFF" />
      <PovArms cam={cam} l={hands.l} r={hands.r} />
    </group>
  );
};
export const FIGHT_DESAT = (f: number) => (f >= PUNCH + 30 && f < CLOCK ? 0.35 : 0) * (1 - ramp(f, CLOCK - 10, 10));
void EARLY;

// ================================================================ beat 4: BEAT ANYONE — MIND
export const OPP: PLook = {
  skin: { skin: "#EAC6A8", jacket: "#16161C", pants: "#16161C", shirt: "#F4F0E8", tie: "#7A1E2A", shoes: "#111" },
  hair: "short",
  hairCol: "#2A1A10",
  shades: true,
  face: { mouth: "smirk" },
};
const OPP_P: V3 = [0, -0.4, -2.32];
const SEAT: Pose = {
  thighL: -1.5,
  thighR: -1.5,
  kneeL: 1.5,
  kneeR: 1.5,
  lean: 0.28,
  armL: { x: -1.05, z: 0.18, elbow: -0.75, curl: 0.35, twist: 0.3 },
  armR: { x: -1.05, z: 0.18, elbow: -0.75, curl: 0.35, twist: 0.3 },
};
const SHOVE: Pose = { lean: 0.5, armL: { x: -1.38, z: 0.1, elbow: -0.15, curl: 0.2 }, armR: { x: -1.38, z: 0.1, elbow: -0.15, curl: 0.2 }, headPitch: 0.1 };
const SMUG: Pose = { lean: 0.12, headPitch: -0.08, armL: { x: -0.9, z: 0.15, elbow: -1.0, curl: 0.5 }, armR: { x: -0.9, z: 0.15, elbow: -1.0, curl: 0.5 } };
const SAG: Pose = { lean: 0.05, headPitch: 0.22, headYaw: 0.15, shrug: 0.3, armL: { x: -0.7, z: 0.12, elbow: -1.2, curl: 0.6 }, armR: { x: -0.7, z: 0.12, elbow: -1.2, curl: 0.6 } };
export const oppPose = (f: number): Pose => {
  const t = f / 30;
  // nothing else moves while the tremor is circled
  const ff = f >= TREMOR && f < PROOF ? TREMOR : f;
  const tt = ff / 30;
  const base = keys(ff, [
    { f: S[3], pose: over(SEAT, { lean: 0.22 }) },
    { f: PUSH, pose: over(SEAT, { lean: 0.3, armL: { x: -1.1, elbow: -0.6 }, armR: { x: -1.1, elbow: -0.6 } }) },
    { f: CHIPS_LAND - 4, pose: over(SEAT, SHOVE) },
    { f: ALLIN - 2, pose: over(SEAT, SMUG) },
    { f: CALL + 6, pose: over(SEAT, SMUG) },
    { f: CALL + 26, pose: over(SEAT, SAG) },
  ]);
  const talk = ff >= ALLIN - 1 && ff < ALLIN + 22;
  const tremor = f >= TREMOR - 2 && f < TREMOR + 4 ? Math.sin(f * 9) * 0.025 : 0;
  return over(base, { breathe: (Math.sin(tt * 1.8) + 1) / 2, headRoll: Math.sin(tt * 0.7) * 0.03 + tremor, headYaw: (base.headYaw ?? 0) + Math.sin(t * 0.5) * 0.02 * (talk ? 0 : 1) });
};
export const OPP_THROAT: V3 = [0, 1.28, -2.02];
export const OPP_HEAD: V3 = [0, 1.62, -2.1];
export const mindCam = (f: number): Cam => {
  const t = f / 30;
  // settle into the seat with a slow arc onto the opponent
  const k0 = smooth(ramp(f, S[3] - 4, 40));
  const p: V3 = lerpV([0.55, 1.42, 0.55], [0, 1.24, 0.2], k0);
  const aim0 = lerpV([0, TABLE_Y + 0.1, -1.1], [0, 1.28, -2.1], k0);
  // the focus: push the lens onto the throat at the tremor, hold, release
  const z = smooth(ramp(f, TREMOR - 14, 22)) * (1 - smooth(ramp(f, PROOF + 2, 18)));
  const aim = lerpV(aim0, OPP_THROAT, z);
  // the call: a glance down at your own chips
  const g = smooth(ramp(f, CALL - 6, 10)) * (1 - smooth(ramp(f, CALL + 14, 14)));
  const tt = lerpV(aim, [0, TABLE_Y, -0.35], g * 0.8);
  return alivePov({ p, t: tt, fov: 54 - z * 28 }, t, 0.7 * (1 - z));
};
export const mindHands = (f: number, cam: Cam) => {
  const t = f / 30;
  const Y = TABLE_Y + 0.035;
  const rest: HandPose = { at: [0.17, Y, -0.22], palm: [0, -1, 0.1], dir: [-0.25, 0, -1], curl: 0.35, thumb: 0.3 };
  const pushA: HandPose = { at: [0.15, Y + 0.01, -0.26], palm: [-0.85, -0.45, 0], dir: [-0.15, 0, -1], curl: 0.15, thumb: 0.1 };
  const pushB: HandPose = { ...pushA, at: [0.02, Y + 0.01, -0.8] };
  const cards: HandPose = { at: [-0.13, Y + 0.005, -0.2], palm: [0, -1, 0.1], dir: [0.15, 0, -1], curl: 0.45, thumb: 0.25 };
  const r = handKeys(f, [
    [S[3], rest],
    [CALL - 4, rest],
    [CALL + 2, pushA],
    [CALL + 16, pushB],
    [CALL + 34, { ...rest, at: [0.15, Y, -0.3] }],
  ]);
  const breathe = Math.sin(t * 1.3) * 0.003;
  return { l: toCamHand(cam, { ...cards, at: [cards.at[0], cards.at[1] + breathe, cards.at[2]] }), r: toCamHand(cam, r) };
};
// chips: his two stacks slide to the middle; yours follow on the call
const slide = (a: V3, b: V3, f: number, at0: number, len: number): V3 => lerpV(a, b, smooth(ramp(f, at0, len)));
export const Mind: React.FC<{ f: number; cam: Cam }> = ({ f, cam }) => {
  const hands = mindHands(f, cam);
  const talk = f >= ALLIN - 1 && f < ALLIN + 22 && Math.sin(f * 1.3) > -0.2;
  const sweat = f >= CALL + 18;
  return (
    <group>
      <PokerSet />
      <Person look={OPP} pose={oppPose(f)} p={OPP_P} face={{ mouth: talk ? "open" : sweat ? "frown" : "smirk" }} />
      {/* his chips */}
      {[-0.16, 0.0, 0.16].map((x, i) => (
        <Chip key={i} p={slide([x, TABLE_Y, -1.82], [x * 0.7, TABLE_Y, -1.28 + (i % 2) * 0.04], f, PUSH + 2, CHIPS_LAND - PUSH - 2)} c={["#2F6AD0", "#E8483A", "#1A1A1A"][i]} n={9 + i * 2} />
      ))}
      {/* a few that topple and roll as they land */}
      {[0, 1, 2, 3].map((i) => {
        const k = ramp(f, CHIPS_LAND - 2, 14);
        const p: V3 = [(-0.2 + i * 0.13) * (0.6 + k * 0.6), TABLE_Y + 0.01 + Math.max(0, Math.sin(k * Math.PI) * 0.05), -1.25 + k * 0.12 + i * 0.02];
        return f >= CHIPS_LAND - 2 ? <Chip key={`r${i}`} p={p} c={i % 2 ? "#2F6AD0" : "#E8483A"} /> : null;
      })}
      {/* your chips + cards */}
      {[-0.05, 0.1].map((x, i) => (
        <Chip key={`y${i}`} p={slide([x + 0.12, TABLE_Y, -0.38], [x * 0.6, TABLE_Y, -0.95], f, CALL + 2, 16)} c={i ? "#F2B33A" : "#2FA060"} n={8 + i * 3} />
      ))}
      <Card p={[-0.12, TABLE_Y + 0.004, -0.36]} r={[0, 0.25, 0]} />
      <Card p={[-0.08, TABLE_Y + 0.006, -0.37]} r={[0, -0.1, 0]} />
      {/* community cards */}
      {["A♠", "K♥", "7♣", "7♦", "2♠"].map((c, i) => (
        <Card key={c} p={[-0.3 + i * 0.15, TABLE_Y + 0.003, -1.05]} back={false} label={c} />
      ))}
      {/* the clatter, made visible */}
      <Pulse p={[0, TABLE_Y + 0.04, -1.28]} f={f} on={CHIPS_LAND - 2} period={5} life={14} size={0.35} core={0.3} o={1 - ramp(f, CHIPS_LAND + 12, 6)} />
      {/* the tremor, at the throat */}
      <RingOnce p={OPP_THROAT} k={ramp(f, TREMOR, 14)} size={0.25} o={1} />
      <RingOnce p={OPP_THROAT} k={ramp(f, TREMOR + 5, 14)} size={0.2} o={0.8} color="#FF8A1E" />
      <Dot p={OPP_THROAT} size={0.08} o={f >= TREMOR && f < PROOF + 10 ? 0.9 : 0} color="#FF8A1E" />
      <PovArms cam={cam} l={hands.l} r={hands.r} />
    </group>
  );
};
export const MIND_SWEAT = (f: number) => (f >= CALL + 18 && f < CALL + 50 ? (f - CALL - 18) / 32 : -1);
void CIRCLE;
