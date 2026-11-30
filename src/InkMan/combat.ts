import { Arm, Pose } from "./BaseCharacter";
import { back, inOut, inn, keys, out, over } from "./motion";

// Combat choreography: full-body strikes and clashes, not just arm swings.
// Every strike moves hips, spine, trailing leg and head, with a telegraphed
// windup and a snapping impact, so it reads from a wide shot. Built for the
// "lowpolystick" note: more body motion, visible exchanged blows, both
// fighters committing to the hit, not standing still near an effect.

const L = (x: number, z: number, elbow: number, curl = 0.85): Arm => ({
  x,
  z,
  elbow,
  curl,
});
// guard: fist near the chin, elbow tucked — the arm's resting "on" position
const GUARD_ARM = L(-0.5, 0.15, -1.7, 0.6);

// A single straight punch cycle, right-handed by default (mirror=true for
// left). Four beats: windup (hip rotates away, weight back) -> drive (hip
// rotates through, weight forward, torso leads) -> impact (snap stop,
// shoulder rounds in) -> retract (recoil back to guard). `reach` 0..1 scales
// how far the arm extends (use <1 for a jab, 1 for a haymaker).
export const punch = (
  f: number,
  at: number,
  opts: { mirror?: boolean; reach?: number; guard?: Pose; windup?: number } = {},
): Pose => {
  const { mirror = false, reach = 1, guard = {}, windup = 9 } = opts;
  const s = mirror ? -1 : 1;
  const arm = mirror ? "armL" : "armR";
  const other = mirror ? "armR" : "armL";
  const drive = Math.round(windup * 0.6);
  const hold = 3;
  const retract = Math.round(windup * 1.4);
  // Arm kinematics: `x` is the shoulder's forward/back swing (more negative
  // = further forward and up), `z` is a small lateral offset that just
  // clears the torso — it must stay small or the fist swings out sideways
  // instead of reaching at the target. Mirror/side (`s`) only steers the
  // BODY (hip rotation, weight transfer, footwork); the arm's forward reach
  // is the same geometry whichever hand throws it.
  const cocked = L(0.05, 0.1, -2.15, 0.9); // fist pulled back near the ribs
  const extend = (k: number) => L(-1.3 * reach * k, 0.16 + 0.1 * k, -0.6 + 0.4 * k, 1);
  const impactPose = over(guard, {
    hipRoll: s * 0.12,
    spineTwist: s * 0.34,
    leanSide: s * 0.07,
    lean: 0.14,
    headYaw: s * 0.06,
    thighL: s * 0.14,
    thighR: s * -0.12,
    footL: 0.12,
    footR: -0.12,
    [arm]: extend(1),
    [other]: GUARD_ARM,
  });
  return keys(f, [
    { f: at - windup - 6, pose: { ...guard } },
    {
      f: at - windup,
      pose: over(guard, {
        hipRoll: -s * 0.14,
        spineTwist: -s * 0.22,
        leanSide: -s * 0.05,
        headYaw: -s * 0.08,
        thighL: s * -0.04,
        thighR: s * 0.04,
        [arm]: cocked,
        [other]: GUARD_ARM,
      }),
      ease: out,
    },
    {
      f: at - drive,
      pose: over(guard, {
        hipRoll: s * 0.1,
        spineTwist: s * 0.3,
        leanSide: s * 0.06,
        lean: 0.12,
        headYaw: s * 0.04,
        thighL: s * 0.12,
        thighR: s * -0.1,
        footL: 0.1,
        footR: -0.1,
        [arm]: extend(0.55),
        [other]: GUARD_ARM,
      }),
      ease: back,
    },
    {
      // impact: the hit lands, everything stops dead for `hold` frames
      f: at,
      pose: impactPose,
      ease: inn,
    },
    { f: at + hold, pose: impactPose },
    {
      f: at + retract,
      pose: over(guard, {
        hipRoll: -s * 0.03,
        spineTwist: -s * 0.05,
        [arm]: L(-0.55, 0.14, -1.6, 0.7),
      }),
      ease: inOut,
    },
  ]);
};

// Guard/ready stance: feet apart, hands up, weight live (call `over(alive(t),
// combatStance)` so breathing still runs under it).
export const stance = (lead: "l" | "r" = "r"): Pose => {
  const s = lead === "r" ? 1 : -1;
  return {
    ground: true,
    lean: 0.1,
    spineTwist: s * 0.08,
    thighL: -s * 0.08 - 0.1,
    thighR: s * 0.08 - 0.1,
    kneeL: 0.3,
    kneeR: 0.35,
    armL: GUARD_ARM,
    armR: GUARD_ARM,
  };
};

// A hit landing on the RECEIVER: head/torso snap away from the puncher's
// side, stagger step, then a damped recoil settle (reuse motion.settle for
// the wobble after). `dir` = +1/-1, the side the hit came from.
export const takeHit = (f: number, at: number, dir: 1 | -1, heavy = 1): Pose => {
  const snap = 3;
  const reel = 10;
  return keys(f, [
    { f: at - 1, pose: {} },
    {
      f: at,
      pose: {
        headRoll: dir * 0.3 * heavy,
        headYaw: dir * 0.2 * heavy,
        lean: -0.1 * heavy,
        leanSide: dir * 0.12 * heavy,
        hipShift: dir * 0.05 * heavy,
      },
      ease: out,
    },
    {
      f: at + snap,
      pose: {
        headRoll: dir * 0.45 * heavy,
        headYaw: dir * 0.3 * heavy,
        lean: -0.18 * heavy,
        leanSide: dir * 0.2 * heavy,
        hipShift: dir * 0.12 * heavy,
        thighL: -dir * 0.1,
        thighR: dir * 0.14,
        footR: -dir * 0.15,
      },
      ease: out,
    },
    {
      f: at + snap + reel,
      pose: {
        headRoll: dir * 0.1 * heavy,
        headYaw: dir * 0.1 * heavy,
        lean: 0.02,
        leanSide: dir * 0.04 * heavy,
      },
      ease: inOut,
    },
    { f: at + snap + reel + 10, pose: {} },
  ]);
};

// A beat in a choreographed exchange: who swings, who's hit, when.
export type Beat = {
  at: number; // frame the impact lands
  attacker: "a" | "b";
  mirror?: boolean; // which arm
  reach?: number; // jab (0.6) .. haymaker (1)
  windup?: number;
  dir: 1 | -1; // direction the hit pushes the receiver (world-relative)
  heavy?: number;
};

// Drives two fighters through a full exchange from one beat list: whoever
// isn't attacking on a given beat is reeling from the previous hit (or
// guarding, before the first). Returns the pose for each fighter at frame f.
export const exchange = (
  f: number,
  beats: Beat[],
  stanceA: Pose,
  stanceB: Pose,
): { a: Pose; b: Pose } => {
  const build = (who: "a" | "b", base: Pose): Pose => {
    let pose = base;
    for (const beat of beats) {
      if (beat.attacker === who) {
        pose = over(
          pose,
          punch(f, beat.at, {
            mirror: beat.mirror,
            reach: beat.reach,
            windup: beat.windup,
            guard: base,
          }),
        );
      } else if (f >= beat.at - 2) {
        pose = over(pose, takeHit(f, beat.at, beat.dir, beat.heavy ?? 1));
      }
    }
    return pose;
  };
  return { a: build("a", stanceA), b: build("b", stanceB) };
};

// A sustained power clash: two characters planted, leaning in against each
// other (or against a beam/shockwave between them), straining harder as it
// goes, with an escalating full-body shake and a final stagger when one
// side gives. `give` in [0,1]: 0 = never breaks, 1 = fully broken by `end`.
export const clashStrain = (
  t: number,
  t0: number,
  dur: number,
  side: 1 | -1,
  give = 0,
): Pose => {
  const k = Math.min(1, Math.max(0, (t - t0) / dur));
  const jitter = Math.sin(t * 47 + side * 3) * 0.012 * k + Math.sin(t * 71) * 0.006 * k;
  const push = give * Math.pow(Math.max(0, k - (1 - give)), 2) * 6;
  return {
    ground: true,
    lean: 0.22 * k + jitter - push * 0.3,
    leanSide: side * 0.05 * k,
    spineTwist: side * 0.08 * k,
    thighL: -0.18 * k + push * 0.4,
    thighR: 0.14 * k - push * 0.2,
    kneeL: 0.35 * k,
    kneeR: 0.3 * k,
    footL: -0.1 * k,
    footR: 0.08 * k,
    hipShift: -side * 0.03 * k + push * side * 0.1,
    headPitch: 0.08 * k,
    shrug: 0.35 * k,
    armL: L(-1.1 - 0.2 * k, 0.1, -0.4 - 0.3 * k, 1),
    armR: L(-1.1 - 0.2 * k, 0.1, -0.4 - 0.3 * k, 1),
  };
};
