import React, { useId } from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { follow, overlap } from "../kit/Physics";
import { snoise, windAt } from "../kit/Wind";
import { INK, LINE, SKIN } from "../theme";

// Chibi "you", v3: a real 2-joint rig instead of stiff capsules.
//
//  - legs: hip -> knee -> ankle solved with 2-bone inverse kinematics, so
//    feet can be PLANTED on the ground while the body moves (no sliding),
//    and knees bend automatically when the body crouches.
//  - arms: shoulder -> elbow -> hand forward kinematics, 3 hand shapes
//    (open / fist / point).
//  - motions: idle (weight shift, breathing, glances), walk, run, jump
//    (anticipation crouch -> stretch -> air -> squash), tantrum, talk.
//  - gestures: wave, cheer, point, fist pump, hands-on-hips, shrug, blended
//    in with a spring at `gestureAt`, layered on top of the motion.
//  - secondary motion: head lags body bob, hair lags head and leans with
//    the shared wind field, cel-shaded back limbs, head shadow on the torso,
//    cast shadow that shrinks when airborne.
//
// Proportions kept from v2 (measured from the reference): kid head 45 %,
// baby head 50 %, 7 px silhouette lines, hair as its own outlined shape.

export type Expression = "happy" | "grin" | "neutral" | "angry" | "shock" | "sad" | "ko";
export type HairStyle = "spiky" | "short" | "cowlick" | "bald" | "puffs";
export type Motion = "idle" | "walk" | "run" | "jump" | "tantrum" | "talk";
export type Gesture = "none" | "wave" | "cheer" | "point" | "fist" | "hips" | "shrug";
type Hand = "open" | "fist" | "point";

const D2R = Math.PI / 180;
// limb direction: a = 0 points down, +90 points to screen-right
const dir = (a: number) => [Math.sin(a * D2R), Math.cos(a * D2R)] as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// 2-bone IK. bend = +1 puts the knee toward +x.
const ik = (hx: number, hy: number, fx: number, fy: number, l1: number, l2: number, bend: number) => {
  let dx = fx - hx;
  let dy = fy - hy;
  let d = Math.hypot(dx, dy);
  const maxd = l1 + l2 - 0.5;
  if (d > maxd) {
    fx = hx + (dx / d) * maxd;
    fy = hy + (dy / d) * maxd;
    dx = fx - hx;
    dy = fy - hy;
    d = maxd;
  }
  const a = Math.atan2(dy, dx);
  const A = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const ka = a - bend * A;
  return { kx: hx + Math.cos(ka) * l1, ky: hy + Math.sin(ka) * l1, fx, fy };
};

const RIG = {
  kid: { R: 90, headCY: -310, torsoTop: -236, torsoBot: -112, torsoW: 112, hipY: -126, hipX: 24, thigh: 58, shin: 56, ankleY: -16, shoulderY: -214, shoulderX: 50, upper: 48, fore: 44, armW: 30, legW: 32, handR: 18, shoeRx: 31, shoeRy: 16 },
  baby: { R: 100, headCY: -300, torsoTop: -214, torsoBot: -48, torsoW: 150, hipY: -78, hipX: 38, thigh: 34, shin: 33, ankleY: -18, shoulderY: -188, shoulderX: 66, upper: 34, fore: 30, armW: 34, legW: 38, handR: 21, shoeRx: 24, shoeRy: 18 },
};

export const Chibi: React.FC<{
  x: number;
  y: number; // ground point under the feet
  age: "baby" | "kid";
  height?: number;
  skin?: keyof typeof SKIN;
  hair?: string;
  hairStyle?: HairStyle;
  shirt?: string;
  stripe?: string;
  pants?: string;
  shoes?: string;
  expression?: Expression;
  motion?: Motion;
  gesture?: Gesture;
  gestureAt?: number;
  pose?: "idle" | "wave" | "cheer" | "fist" | "point"; // v2 compatibility -> gesture
  facing?: -1 | 0 | 1; // 0 = front, ±1 = 3/4 view walking/looking that way
  speed?: number; // cycle speed multiplier
  talking?: boolean;
  look?: number; // -1..1 eye direction override
  rim?: string | null;
  lightFrom?: "left" | "right";
  freckles?: boolean;
  rotate?: number; // whole-body rotation (tumbles)
  seed?: number;
  wind?: number; // how much wind moves the hair (0 = none)
  shadowLength?: number; // >1 = long cast shadow (dusk)
  shadowAngle?: number;
}> = ({
  x,
  y,
  age,
  height = 420,
  skin = "light",
  hair = "#3a2418",
  hairStyle,
  shirt = "#3f73c4",
  stripe = "#ffffff",
  pants = "#5a4030",
  shoes = "#ffffff",
  expression = "neutral",
  motion = "idle",
  gesture: gestureProp,
  gestureAt = 0,
  pose,
  facing = 0,
  speed = 1,
  talking = false,
  look,
  rim = null,
  lightFrom = "left",
  freckles = false,
  rotate = 0,
  seed = 0,
  wind = 1,
  shadowLength = 1,
  shadowAngle = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const id = useId().replace(/:/g, "");
  const gesture: Gesture = gestureProp ?? (pose && pose !== "idle" ? pose : "none");
  const s = SKIN[skin];
  const baby = age === "baby";
  const K = RIG[age];
  const style: HairStyle = hairStyle ?? (baby ? "cowlick" : "short");
  const f = facing === 0 ? 1 : facing; // travel direction for walk/run
  const lw = LINE.chibi * (400 / height);
  const lit = lightFrom === "left" ? -1 : 1;
  const sd = seed * 17;

  // ------------------------------------------------------------ body motion
  const walkCycle = (motion === "run" ? 16 : 26) / speed;
  // Gait: each foot spends `stance` of the cycle planted, sliding back at a
  // CONSTANT speed (so it can stay locked to a scrolling ground), and the rest
  // swinging forward on an eased arc. Returns fwd in [-1, 1] and lift in [0, 1].
  const stance = motion === "run" ? 0.38 : 0.5;
  const gait = (fr: number, side: -1 | 1) => {
    const u = ((((fr / walkCycle + (side === 1 ? 0 : 0.5)) % 1) + 1) % 1);
    const sw = 1 - stance;
    if (u < sw) {
      const t = u / sw;
      const e = t * t * (3 - 2 * t);
      return { u, fwd: -1 + 2 * e, lift: Math.sin(Math.PI * t), swing: t };
    }
    return { u, fwd: 1 - 2 * ((u - sw) / stance), lift: 0, swing: -1 };
  };
  const jumpP = 40 / speed;
  const jumpPhase = (fr: number) => (((fr + sd) % jumpP) + jumpP) % jumpP / jumpP;
  const air = (fr: number) => {
    const p = jumpPhase(fr);
    return p > 0.25 && p < 0.8 ? 4 * ((p - 0.25) / 0.55) * (1 - (p - 0.25) / 0.55) : 0;
  };

  const bodyAt = (fr: number) => {
    let dy = 0;
    let lean = 0;
    let sx = 0;
    if (motion === "idle" || motion === "talk") {
      sx = 4 * Math.sin(fr / 55 + seed); // weight shift
      lean = 1.2 * Math.sin(fr / 55 + seed);
      dy = 1.5 * Math.sin(fr / 14 + seed);
    } else if (motion === "walk" || motion === "run") {
      const bob = motion === "run" ? 14 : 7;
      // highest at mid-stance (passing position), lowest at contact
      const u = gait(fr, 1).u;
      dy = -bob * (0.5 - 0.5 * Math.cos(4 * Math.PI * (u - (1 - stance))));
      lean = f * (motion === "run" ? 9 : 3);
    } else if (motion === "jump") {
      const p = jumpPhase(fr);
      if (p < 0.18) dy = 24 * Math.sin((p / 0.18) * (Math.PI / 2));
      else if (p < 0.25) dy = 24 * (1 - (p - 0.18) / 0.07);
      else if (p < 0.8) dy = -120 * air(fr);
      else dy = 20 * Math.sin(((p - 0.8) / 0.2) * Math.PI);
    } else if (motion === "tantrum") {
      dy = 4 * Math.abs(Math.sin(fr * 0.5));
      sx = 5 * Math.sin(fr * 0.5);
    }
    return { dy, lean, sx };
  };
  const body = bodyAt(frame);
  // head lags the body bob a little (follow-through)
  const headLagY = follow(frame, (fr) => bodyAt(fr).dy, { stiffness: 0.35, damping: 0.55 }) - body.dy;

  // squash & stretch for jumps
  let sqx = 1;
  let sqy = 1;
  if (motion === "jump") {
    const p = jumpPhase(frame);
    const k = p < 0.2 ? 0.08 * Math.sin((p / 0.2) * Math.PI) : p < 0.32 ? -0.08 * Math.sin(((p - 0.2) / 0.12) * Math.PI) : p > 0.8 ? 0.1 * Math.sin(((p - 0.8) / 0.2) * Math.PI) : 0;
    sqx = 1 + k;
    sqy = 1 / (1 + k);
  }

  // ------------------------------------------------------------ legs (IK)
  const hipSpread = motion === "walk" || motion === "run" ? 9 : K.hipX;
  const feet = ([-1, 1] as const).map((side) => {
    let fx = side * K.hipX * 1.05;
    let fy = K.ankleY;
    let pitch = 0;
    if (motion === "walk" || motion === "run") {
      const run = motion === "run";
      const g = gait(frame, side);
      const stride = (run ? 46 : 30) * (baby ? 0.6 : 1);
      const lift = (run ? 40 : 22) * (baby ? 0.6 : 1);
      fx = side * hipSpread + f * stride * g.fwd;
      fy = K.ankleY - lift * g.lift;
      // toe-off (toe down) -> heel strike (toe up) -> flat during stance
      pitch = g.swing >= 0 ? f * lerp(22, -16, g.swing) : f * -16 * Math.max(0, 1 - ((g.u - (1 - stance)) / stance) * 5);
    } else if (motion === "jump") {
      const a = air(frame);
      fy = K.ankleY + body.dy * (a > 0 ? 1 : 0) - 34 * a;
      fx = side * K.hipX * (1 + 0.3 * a);
      pitch = -side * 10 * a;
    } else if (motion === "tantrum") {
      const st = Math.max(0, Math.sin(frame * 0.5 + (side === 1 ? 0 : Math.PI)));
      fy = K.ankleY - 26 * st * (baby ? 0.8 : 1);
    }
    const hx = body.sx + side * hipSpread;
    const hy = K.hipY + body.dy;
    const bend = facing === 0 && motion !== "walk" && motion !== "run" ? side : f;
    const leg = ik(hx, hy, fx, fy, K.thigh, K.shin, bend);
    return { side, hx, hy, ...leg, pitch };
  });

  // ------------------------------------------------------------ arms (FK)
  const baseArm = (side: -1 | 1): [number, number] => {
    if (motion === "walk" || motion === "run") {
      const run = motion === "run";
      // arm swings opposite to the same-side leg, with a slight lag
      const g = follow(frame, (fr) => gait(fr, side).fwd, { stiffness: 0.5, damping: 0.6 });
      const up = side * 8 - f * (run ? 50 : 30) * g;
      return [up, up + f * (run ? 80 : 18 + 10 * Math.max(0, -g))];
    }
    if (motion === "tantrum") {
      const up = side * (115 + 45 * Math.sin(frame * 0.6 + side));
      return [up, up + side * 35 * Math.sin(frame * 0.9 + side)];
    }
    if (motion === "jump") {
      const p = jumpPhase(frame);
      const up = p < 0.2 ? side * (-20) : p < 0.8 ? side * 150 : side * 40;
      return [up, up + side * 20];
    }
    if (motion === "talk" && side === 1) {
      const up = 35 + 20 * snoise(frame / 14, seed);
      return [up, up + 55 + 30 * snoise(frame / 10 + 3, seed)];
    }
    const up = side * (12 + 3 * Math.sin(frame / 18 + side + seed));
    return [up, up + side * 10];
  };
  const gestureArm = (side: -1 | 1): { a: [number, number]; hand: Hand } | null => {
    const t = frame;
    switch (gesture) {
      case "wave":
        if (side !== 1) return null;
        return { a: [95, 145 + 32 * Math.sin(t * 0.45)], hand: "open" };
      case "cheer":
        return { a: [side * (155 + 8 * Math.sin(t * 0.35)), side * (170 + 20 * Math.sin(t * 0.35))], hand: "fist" };
      case "point":
        if (side !== f) return null;
        return { a: [f * 92, f * 90], hand: "point" };
      case "fist":
        if (side !== 1) return null;
        return { a: [110 + 25 * Math.max(0, Math.sin(t * 0.35)), 180 + 10 * Math.sin(t * 0.35)], hand: "fist" };
      case "hips":
        return { a: [side * 42, -side * 75], hand: "fist" };
      case "shrug":
        return { a: [side * 50, side * 125], hand: "open" };
      default:
        return null;
    }
  };
  const gBlend = gesture === "none" ? 0 : spring({ frame: frame - gestureAt, fps, config: { damping: 11, stiffness: 170, mass: 0.7 } });
  const shrugUp = gesture === "shrug" ? 10 * gBlend : 0;
  const arms = ([-1, 1] as const).map((side) => {
    const b = baseArm(side);
    const g = gestureArm(side);
    const up = g ? lerp(b[0], g.a[0], gBlend) : b[0];
    const fo = g ? lerp(b[1], g.a[1], gBlend) : b[1];
    const hand: Hand = g && gBlend > 0.5 ? g.hand : motion === "tantrum" || motion === "run" ? "fist" : "open";
    const sx = body.sx + side * K.shoulderX;
    const sy = K.shoulderY + body.dy - shrugUp;
    const [ux, uy] = dir(up);
    const ex = sx + ux * K.upper;
    const ey = sy + uy * K.upper;
    const [fxd, fyd] = dir(fo);
    return { side, sx, sy, ex, ey, hx: ex + fxd * K.fore, hy: ey + fyd * K.fore, fo, hand };
  });

  // ------------------------------------------------------------ head / face
  const R = K.R;
  const headRotFn = (fr: number) => Math.sin((fr + sd) / 40) * 2 + (motion === "tantrum" ? Math.sin(fr * 0.7) * 7 : 0) + bodyAt(fr).lean * 0.6;
  const headRot = headRotFn(frame);
  const windDeg = wind * windAt(frame, x) * 6;
  const hairRot = overlap(frame, headRotFn, 1.8) + windDeg * 0.5;
  const blink = (frame + sd * 3) % 105 < 4 ? 0.1 : 1;
  const fs = facing * R * 0.17; // face shift toward facing
  const lookX = Math.max(-1, Math.min(1, look ?? facing * 0.6 + 0.4 * snoise(frame / 45, seed + 2)));
  const headCY = K.headCY + body.dy + headLagY * 0.6;
  const eyeY = headCY + R * 0.1;
  const eyeDX = R * 0.4;
  const eyeR = R * 0.15;
  const mouthOpen = talking ? [0, 8, 13, 5, 10, 2][Math.floor(frame / 3) % 6] : 0;

  const eye = (ex: number) => {
    if (expression === "happy" || expression === "grin") {
      return <path key={ex} d={`M ${ex - eyeR} ${eyeY + 3} Q ${ex} ${eyeY - eyeR * 1.5} ${ex + eyeR} ${eyeY + 3}`} stroke={INK} strokeWidth={lw * 0.75} fill="none" strokeLinecap="round" />;
    }
    if (expression === "ko") {
      const k = eyeR * 0.9;
      return (
        <g key={ex} stroke={INK} strokeWidth={lw * 0.7} strokeLinecap="round">
          <line x1={ex - k} y1={eyeY - k} x2={ex + k} y2={eyeY + k} />
          <line x1={ex + k} y1={eyeY - k} x2={ex - k} y2={eyeY + k} />
        </g>
      );
    }
    const r = expression === "shock" ? eyeR * 1.3 : eyeR;
    const px = lookX * r * 0.3;
    return (
      <g key={ex} transform={`translate(${ex} ${eyeY}) scale(1 ${blink})`}>
        <ellipse rx={r} ry={r * 1.12} fill="#2a1a12" />
        <ellipse cx={px} rx={r * 0.72} ry={r * 0.8} cy={r * 0.15} fill="#6b3f22" />
        <circle cx={px - r * 0.32} cy={-r * 0.38} r={r * 0.36} fill="white" />
        <circle cx={px + r * 0.34} cy={r * 0.36} r={r * 0.16} fill="white" />
      </g>
    );
  };
  const browY = eyeY - eyeR * 2.1;
  const browLift = gesture === "shrug" ? -10 * gBlend : 0;
  const brow = (cx: number, side: -1 | 1) => {
    const w = eyeR * 1.2;
    let inner = browY + browLift;
    let outer = browY + browLift;
    if (expression === "angry") {
      inner += 9;
      outer -= 8;
    } else if (expression === "sad") {
      inner -= 7;
      outer += 4;
    } else if (expression === "happy" || expression === "grin") {
      inner -= 3;
      outer -= 3;
    }
    return <line key={side} x1={cx - side * w} y1={inner} x2={cx + side * w} y2={outer} stroke={INK} strokeWidth={lw * 0.8} strokeLinecap="round" />;
  };
  const mouthY = headCY + R * 0.52;
  const mx = fs * 1.05;
  const mouth = (() => {
    if (mouthOpen > 0) return <ellipse cx={mx} cy={mouthY + 2} rx={12} ry={mouthOpen * 0.8} fill="#5a1f1a" stroke={INK} strokeWidth={lw * 0.5} />;
    switch (expression) {
      case "grin":
        return (
          <g>
            <path d={`M ${mx - 26} ${mouthY - 8} Q ${mx} ${mouthY + 26} ${mx + 26} ${mouthY - 8} Z`} fill="#7a2a22" stroke={INK} strokeWidth={lw * 0.55} strokeLinejoin="round" />
            <path d={`M ${mx - 12} ${mouthY + 8} Q ${mx} ${mouthY + 16} ${mx + 12} ${mouthY + 8} Z`} fill="#e0626a" />
            <rect x={mx - 11} y={mouthY - 8} width={9} height={11} fill="white" stroke={INK} strokeWidth={lw * 0.25} />
            <rect x={mx + 2} y={mouthY - 8} width={9} height={11} fill="white" stroke={INK} strokeWidth={lw * 0.25} />
          </g>
        );
      case "happy":
        return <path d={`M ${mx - 14} ${mouthY - 3} Q ${mx} ${mouthY + 12} ${mx + 14} ${mouthY - 3}`} stroke={INK} strokeWidth={lw * 0.6} fill="none" strokeLinecap="round" />;
      case "angry":
      case "sad":
        return <path d={`M ${mx - 11} ${mouthY + 6} Q ${mx} ${mouthY - 5} ${mx + 11} ${mouthY + 6}`} stroke={INK} strokeWidth={lw * 0.6} fill="none" strokeLinecap="round" />;
      case "shock":
        return <ellipse cx={mx} cy={mouthY + 4} rx={10} ry={14} fill="#5a1f1a" stroke={INK} strokeWidth={lw * 0.5} />;
      case "ko":
        return <path d={`M ${mx - 14} ${mouthY + 2} q 7 -6 14 0 q 7 6 14 0`} stroke={INK} strokeWidth={lw * 0.5} fill="none" strokeLinecap="round" />;
      default:
        return <path d={`M ${mx - 6} ${mouthY} Q ${mx} ${mouthY + 4} ${mx + 6} ${mouthY}`} stroke={INK} strokeWidth={lw * 0.5} fill="none" strokeLinecap="round" />;
    }
  })();

  const polar = (deg: number, r: number) => {
    const a = deg * D2R;
    return `${(Math.cos(a) * r).toFixed(1)} ${(headCY - Math.sin(a) * r).toFixed(1)}`;
  };
  const hairPath = (() => {
    if (style === "bald") return null;
    if (style === "spiky") {
      const pts: string[] = [];
      const n = 11;
      for (let i = 0; i <= n; i++) {
        const deg = 175 - (i * 170) / n;
        const spike = i % 2 === 1 && i > 0 && i < n;
        // spikes flutter individually in the wind
        const flutter = spike ? Math.sin(frame * 0.5 + i) * 3 * wind * windAt(frame, x) : 0;
        pts.push(polar(deg + flutter, spike ? R * 1.32 : R * 1.06));
      }
      const fy = headCY - R * 0.28;
      const fr: string[] = [];
      for (let i = 0; i <= 8; i++) {
        const fx = R * 0.98 - (i * R * 1.96) / 8;
        fr.push(`${fx.toFixed(1)} ${(fy + (i % 2 ? -R * 0.16 : R * 0.04)).toFixed(1)}`);
      }
      return `M ${pts.join(" L ")} L ${fr.join(" L ")} Z`;
    }
    if (style === "puffs") {
      return `M ${polar(170, R * 1.02)} A ${R * 1.04} ${R * 1.04} 0 0 1 ${polar(10, R * 1.02)} Q ${R * 0.4} ${headCY - R * 0.62} 0 ${headCY - R * 0.5} Q ${-R * 0.4} ${headCY - R * 0.62} ${polar(170, R * 1.02)} Z`;
    }
    return `M ${polar(190, R)} A ${R * 1.05} ${R * 1.05} 0 1 1 ${polar(-10, R)} C ${R * 0.85} ${headCY - R * 0.15} ${R * 0.7} ${headCY - R * 0.5} ${R * 0.35} ${headCY - R * 0.52} C ${R * 0.1} ${headCY - R * 0.36} ${-R * 0.25} ${headCY - R * 0.58} ${-R * 0.55} ${headCY - R * 0.45} C ${-R * 0.8} ${headCY - R * 0.4} ${-R * 0.9} ${headCY - R * 0.1} ${polar(190, R)} Z`;
  })();

  // ------------------------------------------------------------ drawing helpers
  const scale = height / 400;
  const backSide = facing === 0 ? -1 : -facing;
  const limb = (pts: [number, number][], color: string, w: number, back: boolean, key: string) => {
    const d = `M ${pts.map((p) => p.join(" ")).join(" L ")}`;
    return (
      <g key={key}>
        <path d={d} stroke={INK} strokeWidth={w + lw * 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {/* cel shade strip along the limb */}
        <path d={d} stroke="rgba(30,20,60,0.22)" strokeWidth={w * 0.4} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${-lit * w * 0.28} 0)`} />
        {back && <path d={d} stroke="rgba(20,10,40,0.25)" strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      </g>
    );
  };
  const drawLeg = (l: (typeof feet)[number]) => {
    const back = l.side === backSide && facing !== 0;
    return (
      <g key={`leg${l.side}`}>
        {limb([[l.hx, l.hy], [l.kx, l.ky], [l.fx, l.fy]], baby ? s.base : pants, K.legW, back, `l${l.side}`)}
        <g transform={`translate(${l.fx + (facing === 0 ? l.side * 6 : f * 8)} ${l.fy + 4}) rotate(${l.pitch})`}>
          <ellipse rx={K.shoeRx} ry={K.shoeRy} fill={baby ? s.base : shoes} stroke={INK} strokeWidth={lw * 0.8} />
          {!baby && <path d={`M ${-K.shoeRx + 4} ${K.shoeRy * 0.35} Q 0 ${K.shoeRy * 0.9} ${K.shoeRx - 4} ${K.shoeRy * 0.35}`} stroke="rgba(0,0,0,0.25)" strokeWidth={5} fill="none" />}
          {back && <ellipse rx={K.shoeRx} ry={K.shoeRy} fill="rgba(20,10,40,0.22)" />}
        </g>
      </g>
    );
  };
  const drawHand = (a: (typeof arms)[number]) => {
    const hr = K.handR;
    const [dx, dy] = dir(a.fo);
    return (
      <g key={`h${a.side}`}>
        {a.hand === "point" && (
          <path d={`M ${a.hx} ${a.hy} L ${a.hx + dx * hr * 1.7} ${a.hy + dy * hr * 1.7}`} stroke={INK} strokeWidth={hr * 0.75 + lw * 1.6} strokeLinecap="round" />
        )}
        {a.hand === "point" && <path d={`M ${a.hx} ${a.hy} L ${a.hx + dx * hr * 1.7} ${a.hy + dy * hr * 1.7}`} stroke={s.base} strokeWidth={hr * 0.75} strokeLinecap="round" />}
        <circle cx={a.hx} cy={a.hy} r={hr} fill={s.base} stroke={INK} strokeWidth={lw * 0.8} />
        {a.hand === "open" && <circle cx={a.hx - a.side * hr * 0.75} cy={a.hy - hr * 0.3} r={hr * 0.38} fill={s.base} stroke={INK} strokeWidth={lw * 0.5} />}
        {a.hand === "fist" && (
          <path d={`M ${a.hx - hr * 0.5} ${a.hy - hr * 0.2} q ${hr * 0.25} ${hr * 0.35} ${hr * 0.5} 0 q ${hr * 0.25} ${hr * 0.35} ${hr * 0.5} 0`} stroke={INK} strokeWidth={lw * 0.4} fill="none" />
        )}
        <circle cx={a.hx} cy={a.hy} r={hr} fill="rgba(30,20,60,0.12)" />
      </g>
    );
  };
  const drawArm = (a: (typeof arms)[number]) => {
    const back = a.side === backSide;
    // sleeve ends 80 % down the forearm, then a cuff stripe
    const cx = a.ex + (a.hx - a.ex) * 0.78;
    const cy = a.ey + (a.hy - a.ey) * 0.78;
    return (
      <g key={`arm${a.side}`}>
        {limb([[a.sx, a.sy], [a.ex, a.ey], [a.hx, a.hy]], baby ? s.base : shirt, K.armW, back && facing !== 0, `a${a.side}`)}
        {!baby && <path d={`M ${cx} ${cy} L ${a.ex + (a.hx - a.ex) * 0.86} ${a.ey + (a.hy - a.ey) * 0.86}`} stroke={stripe} strokeWidth={K.armW} strokeLinecap="butt" />}
        {drawHand(a)}
      </g>
    );
  };

  const tTop = K.torsoTop + body.dy - shrugUp * 0.3;
  const tH = K.torsoBot - K.torsoTop;
  const tW = K.torsoW;
  const rx = baby ? 70 : 32;
  const breathe = 1 + 0.015 * Math.sin((frame + sd) / 14);
  const airH = motion === "jump" ? 120 * air(frame) : 0;
  const footSpread = Math.abs(feet[0].fx - feet[1].fx);

  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }} width={1} height={1}>
      <defs>
        <clipPath id={`head${id}`}>
          <circle cx={0} cy={headCY} r={R} />
        </clipPath>
        <clipPath id={`body${id}`}>
          <rect x={-tW / 2 + body.sx} y={tTop} width={tW} height={tH} rx={rx} />
        </clipPath>
        <filter id={`sh${id}`}>
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      {/* cast shadows: contact ellipse (shrinks while airborne) + optional long shadow */}
      <g transform={`translate(${x} ${y})`} filter={`url(#sh${id})`}>
        {shadowLength > 1 && (
          <ellipse
            cx={0}
            cy={0}
            rx={(tW * 0.5 + 20) * scale}
            ry={10 * scale}
            fill="#1a0f20"
            opacity={0.22}
            transform={`rotate(${shadowAngle}) translate(${(shadowLength - 1) * tW * 0.5 * scale} 0) scale(${shadowLength} 1)`}
          />
        )}
        <ellipse
          cx={0}
          cy={2}
          rx={(tW * 0.55 + footSpread * 0.35) * scale * (1 - airH / 260)}
          ry={13 * scale * (1 - airH / 260)}
          fill="#1a0f20"
          opacity={0.3 * (1 - airH / 200)}
        />
      </g>
      <g transform={`translate(${x} ${y}) rotate(${rotate} 0 ${-160 * scale}) scale(${scale * sqx} ${scale * sqy})`}>
        {/* back arm, legs */}
        {drawArm(arms.find((a) => a.side === backSide)!)}
        {feet.filter((l) => l.side === backSide).map(drawLeg)}
        {feet.filter((l) => l.side !== backSide).map(drawLeg)}

        {/* torso (leans around the hips) */}
        <g transform={`rotate(${body.lean} ${body.sx} ${K.hipY + body.dy}) translate(0 ${tTop + tH}) scale(1 ${breathe}) translate(0 ${-(tTop + tH)})`}>
          <rect x={-tW / 2 + body.sx} y={tTop} width={tW} height={tH} rx={rx} fill={baby ? s.base : shirt} />
          <g clipPath={`url(#body${id})`}>
            {baby ? (
              <path
                d={`M ${-tW / 2 + body.sx} ${tTop + tH - 50} Q ${body.sx} ${tTop + tH - 20} ${tW / 2 + body.sx} ${tTop + tH - 50} L ${tW / 2 + body.sx} ${tTop + tH + 10} L ${-tW / 2 + body.sx} ${tTop + tH + 10} Z`}
                fill="#f6f2ea"
                stroke={INK}
                strokeWidth={lw * 0.5}
              />
            ) : (
              <>
                <rect x={-tW + body.sx} y={tTop + tH - 52} width={tW * 2} height={18} fill={stripe} />
                <rect x={-tW + body.sx} y={tTop + tH - 34} width={tW * 2} height={40} fill={pants} />
                <rect x={-tW + body.sx} y={tTop + tH - 34} width={tW * 2} height={4} fill={INK} opacity={0.5} />
                {/* collar + fabric folds */}
                <path d={`M ${body.sx - 26 + fs * 0.3} ${tTop} Q ${body.sx + fs * 0.3} ${tTop + 22} ${body.sx + 26 + fs * 0.3} ${tTop}`} stroke={INK} strokeWidth={lw * 0.45} fill={stripe} />
                {[-1, 1].map((sdd) => (
                  <path key={sdd} d={`M ${body.sx + sdd * (tW / 2 - 14)} ${tTop + 30} q ${-sdd * 10} 14 ${-sdd * 4} 30`} stroke={INK} strokeWidth={lw * 0.3} fill="none" opacity={0.55} />
                ))}
              </>
            )}
            {/* shadow the head casts on the chest + cel shade away from light */}
            <ellipse cx={body.sx + fs * 0.3} cy={tTop + 4} rx={R * 0.75} ry={18} fill="rgba(30,20,60,0.28)" />
            <rect x={body.sx + (lit === -1 ? tW * 0.14 : -tW)} y={tTop} width={tW} height={tH} fill="rgba(30,20,60,0.22)" />
          </g>
          {!baby && <rect x={body.sx - 13} y={tTop + tH - 34} width={26} height={22} rx={3} fill="none" stroke="#e8d27a" strokeWidth={5} />}
          {baby && <circle cx={body.sx} cy={tTop + tH * 0.48} r={3} fill={s.shade} />}
          <rect x={-tW / 2 + body.sx} y={tTop} width={tW} height={tH} rx={rx} fill="none" stroke={INK} strokeWidth={lw} />
        </g>

        {/* head */}
        <g transform={`rotate(${headRot} ${body.sx * 0.5} ${headCY + R})`}>
          {[-1, 1].map((sdd) => (
            <circle key={sdd} cx={sdd * R * 0.97 - fs * 0.35} cy={headCY + R * 0.1} r={R * 0.19} fill={s.base} stroke={INK} strokeWidth={lw * 0.6} />
          ))}
          <circle cx={0} cy={headCY} r={R} fill={s.base} />
          <g clipPath={`url(#head${id})`}>
            <circle cx={0} cy={headCY} r={R} fill={s.shade} opacity={rim ? 0.75 : 0.45} />
            <circle cx={lit * R * 0.2} cy={headCY - R * 0.1} r={R * 0.97} fill={s.base} />
            <ellipse cx={lit * R * 0.42} cy={headCY - R * 0.5} rx={R * 0.32} ry={R * 0.16} fill="white" opacity={0.18} />
            {/* shadow under the hair fringe */}
            {style !== "bald" && <ellipse cx={0} cy={headCY - R * 0.28} rx={R} ry={R * 0.12} fill="rgba(30,20,60,0.16)" />}
            {rim && <circle cx={lit * R * 0.08} cy={headCY} r={R} fill="none" stroke={rim} strokeWidth={R * 0.07} opacity={0.6} />}
          </g>
          <circle cx={0} cy={headCY} r={R} fill="none" stroke={INK} strokeWidth={lw} />
          {hairPath && (
            <g transform={`rotate(${hairRot} 0 ${headCY})`}>
              <path d={hairPath} fill={hair} stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
              <path d={`M ${-R * 0.35} ${headCY - R * 0.75} q ${R * 0.25} -${R * 0.1} ${R * 0.45} 0`} stroke="white" strokeOpacity={0.25} strokeWidth={lw * 0.9} fill="none" strokeLinecap="round" />
              {style === "cowlick" && (
                <path
                  d={`M -4 ${headCY - R * 1.02} q ${10 + windDeg} -34 ${38 + windDeg * 2} -16 q -18 -2 -24 18`}
                  fill={hair}
                  stroke={INK}
                  strokeWidth={lw * 0.6}
                  strokeLinejoin="round"
                />
              )}
            </g>
          )}
          {[-1, 1].map((sdd) => (
            <ellipse key={sdd} cx={sdd * eyeDX * 1.38 + fs} cy={eyeY + eyeR * 2.1} rx={R * 0.16} ry={R * 0.09} fill="#ff7a86" opacity={0.5} />
          ))}
          {freckles &&
            [-1, 1].map((sdd) =>
              [0, 1, 2].map((k) => <circle key={`${sdd}${k}`} cx={sdd * (eyeDX * 0.9 + k * 9) + fs} cy={eyeY + eyeR * 1.7 + (k % 2) * 6} r={2.6} fill="#a0583a" />),
            )}
          <path d={`M ${fs * 1.1 - 4} ${headCY + R * 0.32} q 4 4 8 0`} stroke={s.shade} strokeWidth={lw * 0.5} fill="none" strokeLinecap="round" />
          {expression !== "ko" && [brow(-eyeDX + fs, -1), brow(eyeDX + fs, 1)]}
          {eye(-eyeDX + fs)}
          {eye(eyeDX + fs)}
          {mouth}
        </g>

        {/* front arm */}
        {drawArm(arms.find((a) => a.side !== backSide)!)}
      </g>
    </svg>
  );
};
