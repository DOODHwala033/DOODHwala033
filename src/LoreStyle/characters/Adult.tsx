import React, { useId } from "react";
import { random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { follow } from "../kit/Physics";
import { noise1, snoise } from "../kit/Wind";
import { INK, LINE, SKIN } from "../theme";

// Adult v4: waist-up performer rig with human body mechanics.
//
// Built on the v2 bust's face (same construction and line weights, so it
// still matches the reference look) but every part now moves the way a person
// moves:
//
//  EYES   lead everything. Gaze targets are held, then jump in 3-4 frame
//         saccades (with micro-saccades while holding). Modes: hold, read
//         (left-to-right line sweeps), scan (audience scanning).
//  HEAD   follows the eyes ~60 % of the way with a slow spring (eyes lead,
//         head follows), adds talk-beat nods and a counter-roll that keeps
//         the eyes level while the torso sways.
//  BLINKS irregular (2-5 s), plus a blink on big gaze shifts and on
//         expression changes. Upper lid closes in 2 frames, opens in 4.
//  FACE   parametric (brows, furrow, asymmetry, lids, cheeks, smile, width,
//         jaw, mouth shift, teeth). Expressions are presets that blend
//         over ~10-15 frames on an overdamped spring, never pop. Micro
//         movement keeps a held face alive.
//  BODY   breathing (shoulders and chest), slow weight transfer (hips/torso
//         sway, shoulders counter-tilt), posture lean (forward = focused,
//         back = relaxed/thinking).
//  ARMS   2-bone IK to hand targets per gesture (type, present, explain,
//         think, point, open, wave, rest); targets blend on springs and
//         pulse on talk beats. 6 hand shapes.

export type ExprName = "neutral" | "smile" | "bigSmile" | "thinking" | "focused" | "confident" | "surprised";
export type GestureName = "rest" | "type" | "present" | "explain" | "think" | "point" | "open" | "wave";
type HandShape = "relaxed" | "open" | "point" | "chin" | "type" | "fist";
type Face = {
  browUp: number;
  browIn: number;
  browAsym: number;
  lid: number;
  cheek: number;
  smile: number;
  mouthW: number;
  open: number;
  shift: number;
  teeth: number;
};

const EXPR: Record<ExprName, Face> = {
  neutral: { browUp: 0, browIn: 0, browAsym: 0, lid: 0.05, cheek: 0, smile: 0.05, mouthW: 0, open: 0, shift: 0, teeth: 0 },
  smile: { browUp: 0.15, browIn: 0, browAsym: 0, lid: 0.08, cheek: 0.6, smile: 0.75, mouthW: 0.3, open: 0.18, shift: 0, teeth: 0.7 },
  bigSmile: { browUp: 0.35, browIn: 0, browAsym: 0, lid: 0.16, cheek: 1, smile: 1, mouthW: 0.5, open: 0.45, shift: 0, teeth: 1 },
  thinking: { browUp: 0.25, browIn: 0.3, browAsym: 0.8, lid: 0.1, cheek: 0.1, smile: -0.08, mouthW: -0.25, open: 0, shift: 0.7, teeth: 0 },
  focused: { browUp: -0.25, browIn: 0.6, browAsym: 0, lid: 0.2, cheek: 0.1, smile: -0.06, mouthW: -0.12, open: 0, shift: 0, teeth: 0 },
  confident: { browUp: 0.05, browIn: 0.12, browAsym: 0.25, lid: 0.1, cheek: 0.35, smile: 0.45, mouthW: 0.12, open: 0, shift: 0.3, teeth: 0 },
  surprised: { browUp: 1, browIn: 0, browAsym: 0, lid: -0.25, cheek: 0, smile: 0, mouthW: -0.25, open: 0.5, shift: 0, teeth: 0.3 },
};

const FACE =
  "M -86 -232 C -92 -192 -95 -160 -91 -130 C -89 -100 -84 -76 -75 -58 C -62 -30 -40 -6 -20 0 L 20 0 C 40 -6 62 -30 75 -58 C 84 -76 89 -100 91 -130 C 95 -160 92 -192 86 -232 C 70 -300 -70 -300 -86 -232 Z";
const CROWN = 282;
const TORSO =
  "M -300 640 C -304 420 -296 190 -170 64 L -58 30 L 58 30 L 170 64 C 296 190 304 420 300 640 Z";
const SHOULDER = { x: 205, y: 96 };
const UPPER = 210;
const FORE = 196;

// Medium framing helper: head = headFrac of frame height, head top at topFrac
export const frameMedium = (frameHeight = 1080, x = 960, headFrac = 0.27, topFrac = 0.12) => {
  const scale = (frameHeight * headFrac) / CROWN;
  return { x, y: frameHeight * topFrac + CROWN * scale, scale };
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const ik = (sx: number, sy: number, tx: number, ty: number, l1: number, l2: number, bend: number) => {
  let dx = tx - sx;
  let dy = ty - sy;
  let d = Math.hypot(dx, dy);
  const maxd = l1 + l2 - 1;
  if (d > maxd) {
    tx = sx + (dx / d) * maxd;
    ty = sy + (dy / d) * maxd;
    dx = tx - sx;
    dy = ty - sy;
    d = maxd;
  }
  const a = Math.atan2(dy, dx);
  const A = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * Math.max(1, d)))));
  // two solutions: elbows hang under gravity, so take the lower one unless
  // both are about equal, then the one on the `bend` side (outward)
  const k1 = a - bend * A;
  const k2 = a + bend * A;
  const y1 = Math.sin(k1);
  const y2 = Math.sin(k2);
  const ka = y2 > y1 + 0.15 ? k2 : k1;
  return { ex: sx + Math.cos(ka) * l1, ey: sy + Math.sin(ka) * l1, hx: tx, hy: ty };
};

type Key<T> = { at: number } & T;

export const Adult: React.FC<{
  x: number; // chin x
  y: number; // chin y
  scale?: number;
  skin?: keyof typeof SKIN;
  hair?: string;
  hairStyle?: "short" | "swept";
  outfit?: "blazer" | "hoodie";
  jacket?: string;
  shirt?: string;
  eyes?: string;
  beard?: "none" | "stubble";
  glasses?: boolean;
  rim?: string;
  rimStrength?: number;
  lightFrom?: "left" | "right";
  spill?: { color: string; amount: number }; // screen / stage light on the front
  reflection?: string; // colour of the screen reflected in glasses
  expr?: Key<{ e: ExprName }>[];
  look?: Key<{ x: number; y: number; mode?: "hold" | "read" | "scan" }>[];
  gestures?: Key<{ g: GestureName }>[];
  lean?: Key<{ v: number }>[]; // -1 back .. 1 forward
  talk?: [number, number][];
  seed?: string;
}> = ({
  x,
  y,
  scale = 1,
  skin = "light",
  hair = "#3a2418",
  hairStyle = "swept",
  outfit = "blazer",
  jacket = "#2c3654",
  shirt = "#f1ede4",
  eyes = "#5a3e2b",
  beard = "stubble",
  glasses = false,
  rim = "#9fc8ff",
  rimStrength = 0.85,
  lightFrom = "left",
  spill,
  reflection = "#8fd0ff",
  expr = [{ at: 0, e: "neutral" }],
  look = [{ at: 0, x: 0, y: 0 }],
  gestures = [{ at: 0, g: "rest" }],
  lean = [{ at: 0, v: 0 }],
  talk = [],
  seed = "you",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const id = useId().replace(/:/g, "");
  const s = SKIN[skin];
  const lw = LINE.character / scale;
  const lwi = LINE.inner / scale;
  const lit = lightFrom === "left" ? -1 : 1;
  const sh = -lit;
  const n = Math.floor(random(seed) * 1000);
  const r = (k: string | number) => random(`${seed}-${k}`);

  // --------------------------------------------------- blending helpers
  const blend = (at: number, damping = 20, stiffness = 80) => spring({ frame: frame - at, fps, config: { damping, stiffness, mass: 1 } });

  // ------------------------------------------------------ talk + beats
  const talkEnv = (fr: number) => {
    let e = 0;
    for (const [a, b] of talk) e = Math.max(e, Math.min(1, (fr - a) / 4, (b - fr) / 4));
    return Math.max(0, e);
  };
  // beats: a stressed syllable roughly every 14-26 frames while talking
  const beatPulse = (fr: number) => {
    let v = 0;
    for (const [a, b] of talk) {
      let t = a + 6;
      let i = 0;
      while (t < b && t < fr + 1) {
        const d = fr - t;
        if (d >= 0 && d < 24) v = Math.max(v, Math.exp(-d / 5) * (1 - Math.exp(-d * 1.5)));
        t += 14 + Math.floor(r(`beat${a}-${i}`) * 13);
        i++;
      }
    }
    return v;
  };
  const beat = beatPulse(frame);
  const env = talkEnv(frame);
  // syllable-rate jaw: 4-6 Hz with irregular heights
  const jaw = env * Math.max(0, Math.sin(frame * 1.05 + snoise(frame / 6, n) * 2.2)) * (0.45 + 0.55 * noise1(frame / 3.1, n + 3));

  // ------------------------------------------------------ expression
  let F: Face = { ...EXPR[expr[0].e] };
  for (let i = 1; i < expr.length; i++) {
    const w = blend(expr[i].at, 22, 70);
    const E = EXPR[expr[i].e];
    F = Object.fromEntries((Object.keys(F) as (keyof Face)[]).map((k) => [k, lerp(F[k], E[k], w)])) as Face;
  }
  // micro-movement so a held face never freezes
  F.browUp += snoise(frame / 40, n + 7) * 0.06 + beat * 0.3;
  F.smile += snoise(frame / 55, n + 8) * 0.04;
  F.open = Math.max(F.open, 0) + jaw * 0.9;

  // ------------------------------------------------------ gaze
  const gazeTarget = (fr: number) => {
    let k = look[0];
    for (const l of look) if (fr >= l.at) k = l;
    let gx = k.x;
    let gy = k.y;
    const mode = k.mode ?? "hold";
    const tLocal = fr - k.at;
    if (mode === "read") {
      // sweep across a line in 26 frames, snap back, next line slightly lower
      const line = Math.floor(tLocal / 30);
      const u = (tLocal % 30) / 30;
      gx = k.x - 0.35 + (u < 0.86 ? (u / 0.86) * 0.7 : 0.7 - ((u - 0.86) / 0.14) * 0.7);
      gx = Math.round(gx * 6) / 6; // eyes move in hops while reading, not smoothly
      gy = k.y + (line % 4) * 0.06;
    } else if (mode === "scan") {
      const pts = [-0.7, 0.1, 0.65, -0.2, 0.4, -0.55];
      const seg = Math.floor(tLocal / 34);
      gx = pts[(seg + Math.floor(r("scan") * 6)) % pts.length];
      gy = k.y + (seg % 2 ? 0.05 : -0.05);
    } else {
      // micro-saccades while holding
      const seg = Math.floor((fr + n) / 23);
      gx += (random(`${seed}ms${seg}`) - 0.5) * 0.12;
      gy += (random(`${seed}msy${seg}`) - 0.5) * 0.08;
    }
    return { gx, gy };
  };
  const eyeX = follow(frame, (fr) => gazeTarget(fr).gx, { stiffness: 0.55, damping: 0.32 });
  const eyeY = follow(frame, (fr) => gazeTarget(fr).gy, { stiffness: 0.55, damping: 0.32 });
  const headYaw = follow(frame, (fr) => gazeTarget(fr).gx * 0.6, { stiffness: 0.05, damping: 0.82 });
  const headPitchG = follow(frame, (fr) => -gazeTarget(fr).gy * 0.5, { stiffness: 0.05, damping: 0.82 });

  // ------------------------------------------------------ blinks
  const blinkTimes: number[] = [];
  {
    let t = 12 + Math.floor(r("b0") * 40);
    let i = 0;
    while (t < frame + 10) {
      blinkTimes.push(t);
      t += 55 + Math.floor(r(`b${++i}`) * 100);
      if (r(`dbl${i}`) > 0.85) blinkTimes.push(t - 9); // occasional double blink
    }
    // people blink on BIG gaze shifts only
    look.slice(1).forEach((l, i) => {
      if (Math.hypot(l.x - look[i].x, l.y - look[i].y) > 0.45) blinkTimes.push(l.at + 1);
    });
    for (const e of expr.slice(1)) blinkTimes.push(e.at + 2);
  }
  let blinkClose = 0;
  for (const bt of blinkTimes) {
    const d = frame - bt;
    if (d < 0 || d > 7) continue;
    blinkClose = Math.max(blinkClose, d < 2 ? d / 2 : d < 3 ? 1 : 1 - (d - 3) / 4);
  }

  // ------------------------------------------------------ body
  const breath = Math.sin((frame / 105) * Math.PI * 2 + n);
  const sway = snoise(frame / 140, n + 20);
  let leanV = lean[0].v;
  for (let i = 1; i < lean.length; i++) leanV = lerp(leanV, lean[i].v, blend(lean[i].at, 24, 50));
  const bodyX = sway * 12;
  const bodyRot = sway * 1.6 + leanV * 0;
  const bodyY = -breath * 3 + leanV * 14;
  const bodyScale = 1 + leanV * 0.035;
  const shoulderLift = breath * 3.5 + (gestures.length ? 0 : 0);
  const nod = beat * 3.2 + snoise(frame / 30, n + 30) * 0.6;
  const headRoll = -sway * 1.2 + snoise(frame / 70, n + 31) * 1.4 + (F.browAsym > 0.4 ? 3 * F.browAsym : 0);
  const pitch = headPitchG + nod * 0.12 - leanV * 0.15;
  const yaw = Math.max(-1, Math.min(1, headYaw));

  // ------------------------------------------------------ arms
  const handTargets = (g: GestureName, side: -1 | 1, fr: number): { x: number; y: number; shape: HandShape } => {
    const b = beatPulse(fr);
    switch (g) {
      case "type": {
        const tap = Math.abs(Math.sin(fr * 1.6 + side * 1.3 + snoise(fr / 5, side) * 2)) * 8;
        return { x: side * 92 + snoise(fr / 9, side + 5) * 10, y: 455 - tap, shape: "type" };
      }
      case "present":
        return side === 1
          ? { x: 440 + b * 10, y: 150 - b * 16 + snoise(fr / 40, 2) * 8, shape: "open" }
          : { x: -170, y: 380, shape: "relaxed" };
      case "explain":
        return { x: side * (120 + b * 26) + snoise(fr / 25, side + 9) * 14, y: 320 - b * 40 + snoise(fr / 20, side) * 10, shape: "open" };
      case "think":
        return side === 1
          ? { x: 30 + snoise(fr / 50, 3) * 4, y: 4, shape: "chin" }
          : { x: 120, y: 370, shape: "relaxed" };
      case "point":
        return side === 1 ? { x: 480, y: 50 - b * 10, shape: "point" } : { x: -235, y: 470, shape: "relaxed" };
      case "open":
        return { x: side * (275 + b * 15), y: 290 - b * 18, shape: "open" };
      case "wave":
        return side === 1 ? { x: 330 + Math.sin(fr * 0.42) * 45, y: -170, shape: "open" } : { x: -235, y: 470, shape: "relaxed" };
      default:
        return { x: side * 238, y: 476, shape: "relaxed" };
    }
  };
  const solved: { ex: number; ey: number }[] = [];
  const arms = ([1, -1] as const).map((side) => {
    let t = handTargets(gestures[0].g, side, frame);
    let shape = t.shape;
    for (let i = 1; i < gestures.length; i++) {
      // arms travel on a slightly springy curve (overshoot reads as weight)
      const w = spring({ frame: frame - gestures[i].at, fps, config: { damping: 15, stiffness: 70, mass: 1.1 } });
      const g = handTargets(gestures[i].g, side, frame);
      // arc: hands lift a little mid-transition instead of moving in straight lines
      const arc = Math.sin(Math.min(1, w) * Math.PI) * 40;
      t = { x: lerp(t.x, g.x, w), y: lerp(t.y, g.y, w) - arc, shape: t.shape };
      if (w > 0.5) shape = g.shape;
    }
    const sx = side * SHOULDER.x;
    const sy = SHOULDER.y - shoulderLift;
    // while thinking, the support hand cradles the other arm's elbow
    let thinkW = 0;
    for (const g of gestures) {
      const w = spring({ frame: frame - g.at, fps, config: { damping: 15, stiffness: 70, mass: 1.1 } });
      thinkW = g.g === "think" ? Math.max(thinkW, w) : thinkW * (1 - w);
    }
    if (side === -1 && solved[0] && thinkW > 0) {
      t = { ...t, x: lerp(t.x, solved[0].ex - 10, thinkW), y: lerp(t.y, solved[0].ey + 46, thinkW) };
    }
    const a = ik(sx, sy, t.x, t.y, UPPER, FORE, side);
    solved.push(a);
    return { side, sx, sy, ...a, shape };
  });

  // ------------------------------------------------------ face geometry
  const fx = yaw * 26; // feature shift with head turn
  const fy = -pitch * 12;
  const eyeL = -42 + fx;
  const eyeR = 42 + fx;
  const eyeYc = -160 + fy;
  const farScale = (side: number) => 1 - Math.max(0, side * -yaw) * 0.22;
  const lidTop = Math.min(1, Math.max(-0.3, F.lid + blinkClose * (1 - F.lid)));
  const cheekLift = F.cheek * 3.2;
  const mouthY = -61 + fy * 0.8;
  const mx = fx * 1.1 + F.shift * 10;
  const mW = 30 * (1 + 0.22 * F.mouthW + 0.12 * F.smile);
  const corner = F.smile * 13;
  const openPx = Math.max(0, F.open) * 26;

  const hairPath =
    hairStyle === "swept"
      ? "M -96 -200 C -112 -280 -60 -326 6 -322 C 78 -326 118 -282 100 -206 C 96 -236 84 -252 66 -258 C 40 -262 10 -276 -24 -268 C -42 -262 -60 -250 -70 -236 C -80 -232 -90 -220 -96 -200 Z"
      : "M -94 -206 C -104 -272 -60 -312 0 -310 C 62 -312 104 -272 94 -206 C 86 -232 76 -246 56 -250 C 30 -238 -6 -246 -30 -242 C -56 -248 -76 -236 -94 -206 Z";
  const hairLag = follow(frame, (fr) => -sway * 1.2 + snoise(fr / 70, n + 31) * 1.4, { stiffness: 0.12, damping: 0.7 }) - headRoll;

  // ------------------------------------------------------ drawing
  const handDraw = (a: (typeof arms)[number]) => {
    const ang = (Math.atan2(a.hy - a.ey, a.hx - a.ex) * 180) / Math.PI - 90; // local +y = forearm direction
    const sd = a.side;
    const finger = (d: string, k: string | number) => (
      <g key={k}>
        <path d={d} stroke={INK} strokeWidth={17} strokeLinecap="round" fill="none" />
        <path d={d} stroke={s.base} strokeWidth={12} strokeLinecap="round" fill="none" />
      </g>
    );
    let body: React.ReactNode;
    switch (a.shape) {
      case "open":
        body = (
          <>
            {[-15, -5, 5, 15].map((fxp, i) => finger(`M ${fxp * 0.9} 46 L ${fxp * 1.15} ${76 + (i === 1 || i === 2 ? 6 : 0)}`, i))}
            {finger(`M ${-sd * 22} 26 L ${-sd * 38} 46`, "t")}
            <ellipse cx={0} cy={34} rx={28} ry={30} fill={s.base} stroke={INK} strokeWidth={lwi} />
          </>
        );
        break;
      case "point":
        body = (
          <>
            {finger("M 0 40 L 0 98", "i")}
            <ellipse cx={0} cy={32} rx={27} ry={27} fill={s.base} stroke={INK} strokeWidth={lwi} />
            <path d="M -14 44 q 8 6 16 0 M -10 30 q 8 6 16 0" stroke={INK} strokeWidth={lwi * 0.6} fill="none" />
          </>
        );
        break;
      case "chin":
        body = (
          <>
            {finger(`M ${sd * 14} 30 L ${sd * 40} 6`, "i")}
            <ellipse cx={0} cy={30} rx={28} ry={26} fill={s.base} stroke={INK} strokeWidth={lwi} />
            <path d="M -12 40 q 8 6 16 0" stroke={INK} strokeWidth={lwi * 0.6} fill="none" />
          </>
        );
        break;
      case "type":
        body = (
          <>
            <ellipse cx={0} cy={36} rx={33} ry={34} fill={s.base} stroke={INK} strokeWidth={lwi} />
            {[-16, -5, 6, 17].map((fxp) => (
              <line key={fxp} x1={fxp} y1={50} x2={fxp * 1.1} y2={68} stroke={INK} strokeWidth={lwi * 0.6} />
            ))}
          </>
        );
        break;
      case "fist":
        body = <ellipse cx={0} cy={30} rx={28} ry={27} fill={s.base} stroke={INK} strokeWidth={lwi} />;
        break;
      default:
        body = (
          <>
            {finger(`M ${-sd * 18} 26 L ${-sd * 30} 52`, "t")}
            <path d="M -26 26 C -30 60 -10 76 6 72 C 22 70 30 50 26 24 Z" fill={s.base} stroke={INK} strokeWidth={lwi} />
            <path d="M -12 58 q 10 6 20 -2" stroke={INK} strokeWidth={lwi * 0.6} fill="none" opacity={0.7} />
          </>
        );
    }
    return (
      <g transform={`translate(${a.hx} ${a.hy}) rotate(${ang}) scale(1.3)`}>
        {body}
        <ellipse cx={sh * 8} cy={36} rx={24} ry={26} fill="rgba(25,20,45,0.14)" />
      </g>
    );
  };
  const armDraw = (a: (typeof arms)[number]) => {
    const d = `M ${a.sx} ${a.sy} L ${a.ex} ${a.ey} L ${a.hx} ${a.hy}`;
    // cuff 82 % down the forearm
    const cx = a.ex + (a.hx - a.ex) * 0.84;
    const cy = a.ey + (a.hy - a.ey) * 0.84;
    const wx = a.ex + (a.hx - a.ex) * 0.94;
    const wy = a.ey + (a.hy - a.ey) * 0.94;
    const shadeSide = a.side === sh;
    return (
      <g key={a.side}>
        <path d={d} stroke={INK} strokeWidth={74 + lw * 2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={d} stroke={jacket} strokeWidth={74} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={d} stroke="rgba(20,16,40,0.28)" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" fill="none" transform={`translate(${sh * 18} 4)`} />
        {shadeSide && <path d={d} stroke="rgba(20,16,40,0.18)" strokeWidth={74} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
        {/* elbow crease */}
        <path d={`M ${a.ex - 18} ${a.ey} q 18 10 36 0`} stroke={INK} strokeWidth={lwi * 0.8} fill="none" opacity={0.6} />
        <path d={`M ${cx} ${cy} L ${wx} ${wy}`} stroke={INK} strokeWidth={62 + lw * 2} strokeLinecap="butt" />
        <path d={`M ${cx} ${cy} L ${wx} ${wy}`} stroke={shirt} strokeWidth={62} strokeLinecap="butt" />
        {handDraw(a)}
      </g>
    );
  };

  const hi = "rgba(255,240,220,0.2)";
  const browY = -187 + fy - F.browUp * 14;
  const brow = (side: -1 | 1) => {
    const asym = side === 1 ? F.browAsym * 9 : -F.browAsym * 3;
    const inner = browY + F.browIn * 9 - asym;
    const outer = browY - F.browIn * 2 - asym * 0.6 - F.browUp * 3;
    const cx = side * 42 + fx;
    return (
      <path
        key={side}
        d={`M ${cx + side * 28} ${outer} Q ${cx + side * 2} ${browY - 12 - asym} ${cx - side * 28 + F.browIn * side * -3} ${inner} L ${cx - side * 26} ${inner + 8} Q ${cx} ${browY - 2 - asym} ${cx + side * 28} ${outer + 8} Z`}
        fill={hair}
        stroke={INK}
        strokeWidth={lwi * 0.6}
      />
    );
  };
  const eye = (side: -1 | 1) => {
    const ex = side === -1 ? eyeL : eyeR;
    const k = farScale(side);
    const px = eyeX * 7;
    const py = eyeY * 4;
    // upper lid line height: 0 = open (-10), 1 = shut (+4)
    const lidY = -14 + lidTop * 16;
    const lowY = 5 - cheekLift;
    return (
      <g key={side} transform={`translate(${ex} ${eyeYc}) scale(${k} 1)`}>
        <clipPath id={`eye${id}${side}`}>
          <path d={`M -21 0 Q -4 -17 21 -1 Q 2 ${lowY + 6} -21 0 Z`} />
        </clipPath>
        <path d={`M -21 0 Q -4 -17 21 -1 Q 2 ${lowY + 6} -21 0 Z`} fill="#f2ece2" />
        <g clipPath={`url(#eye${id}${side})`}>
          <circle cx={px} cy={py - 2} r={8} fill={eyes} />
          <circle cx={px} cy={py - 2} r={3.6} fill={INK} />
          <circle cx={px - 2.4} cy={py - 4.6} r={1.9} fill="white" />
          {/* upper lid (skin) closes from the top */}
          <rect x={-24} y={-20} width={48} height={20 + lidY} fill={s.base} />
          <rect x={-24} y={lidY - 3} width={48} height={4} fill={s.shade} opacity={0.6} />
        </g>
        <path d={`M -23 ${Math.min(1, lidY + 13)} Q -4 ${lidY - 2} 23 ${lidY + 11}`} stroke={INK} strokeWidth={lwi * 1.4} fill="none" strokeLinecap="round" />
        <path d={`M -16 ${-12 - F.browUp * 2} Q 0 ${-18 - F.browUp * 2} 16 ${-11 - F.browUp * 2}`} stroke={INK} strokeWidth={lwi * 0.6} fill="none" opacity={0.6} />
        <path d={`M -14 ${lowY} Q 0 ${lowY + 3} 14 ${lowY - 1}`} stroke={s.shade} strokeWidth={lwi * 0.9} fill="none" />
        {F.cheek > 0.4 && <path d={`M 14 ${lowY - 2} q 8 -2 12 -8`} stroke={INK} strokeWidth={lwi * 0.5} fill="none" opacity={(F.cheek - 0.4) * 1.2} />}
      </g>
    );
  };

  const mouth = (() => {
    const L = mx - mW;
    const R = mx + mW;
    const cy = mouthY;
    const cL = cy - corner - (F.shift > 0 ? 0 : 0);
    const cR = cy - corner - F.shift * 5;
    const upper = `M ${L} ${cL} Q ${mx - mW * 0.45} ${cy - 7} ${mx} ${cy - 4} Q ${mx + mW * 0.45} ${cy - 7} ${R} ${cR}`;
    const lowerY = cy + openPx;
    return (
      <g>
        {openPx > 1.5 ? (
          <>
            <path d={`${upper} Q ${mx} ${lowerY + 6} ${L} ${cL} Z`} fill="#3d1714" stroke={INK} strokeWidth={lwi} strokeLinejoin="round" />
            {F.teeth > 0.2 && <path d={`M ${L + 6} ${cL + 1} Q ${mx} ${cy - 1} ${R - 6} ${cR + 1} L ${R - 10} ${cR + Math.min(8, openPx * 0.5)} Q ${mx} ${cy + Math.min(9, openPx * 0.5)} ${L + 10} ${cL + Math.min(8, openPx * 0.5)} Z`} fill="#f4efe6" opacity={Math.min(1, F.teeth * 1.3)} />}
            {openPx > 8 && <ellipse cx={mx} cy={lowerY - 2} rx={mW * 0.45} ry={Math.min(6, openPx * 0.2)} fill="#b04a50" opacity={0.8} />}
          </>
        ) : null}
        <path d={`${upper} Q ${mx} ${cy - 2} ${L} ${cL} Z`} fill="#9b5a4a" />
        <path d={`M ${L} ${cL} Q ${mx} ${cy + 3 - corner * 0.3 + (openPx > 1.5 ? openPx * 0.2 : 0)} ${R} ${cR}`} stroke={INK} strokeWidth={lwi * 1.2} fill="none" strokeLinecap="round" />
        <path d={`M ${L + 8} ${lowerY + 6} Q ${mx} ${lowerY + 17} ${R - 8} ${lowerY + 6} Q ${mx} ${lowerY + 11} ${L + 8} ${lowerY + 6} Z`} fill="#b97464" />
        <path d={`M ${mx - 16} ${lowerY + 25} Q ${mx} ${lowerY + 29} ${mx + 16} ${lowerY + 25}`} stroke={s.shade} strokeWidth={lwi * 1.4} fill="none" strokeLinecap="round" />
        {/* smile lines / dimples */}
        {[-1, 1].map((sd) => (
          <path key={sd} d={`M ${mx + sd * 26} ${-96 + fy} Q ${mx + sd * (40 + F.smile * 6)} ${-76 + fy} ${mx + sd * (mW + 6)} ${(sd === -1 ? cL : cR) + 2}`} stroke={INK} strokeWidth={lwi * 0.6} fill="none" opacity={0.3 + Math.max(0, F.smile) * 0.4} />
        ))}
      </g>
    );
  })();

  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }} width={1} height={1}>
      <defs>
        <clipPath id={`face${id}`}>
          <path d={FACE} />
        </clipPath>
        <clipPath id={`torso${id}`}>
          <path d={TORSO} />
        </clipPath>
        <linearGradient id={`rimMask${id}`} x1={sh === 1 ? "1" : "0"} x2={sh === 1 ? "0" : "1"} y1="0" y2="0">
          <stop offset="0" stopColor="white" />
          <stop offset="0.3" stopColor="black" />
        </linearGradient>
        <mask id={`rim${id}`} maskContentUnits="userSpaceOnUse">
          <rect x={-340} y={-340} width={680} height={1000} fill={`url(#rimMask${id})`} />
        </mask>
        {spill && (
          <radialGradient id={`spill${id}`} cx="0.5" cy="0.85" r="0.75">
            <stop offset="0" stopColor={spill.color} stopOpacity={spill.amount * 0.6} />
            <stop offset="1" stopColor={spill.color} stopOpacity={0} />
          </radialGradient>
        )}
      </defs>
      <g transform={`translate(${x + bodyX * scale} ${y + bodyY * scale}) scale(${scale * bodyScale})`}>
        {/* ---------- torso ---------- */}
        <g transform={`rotate(${bodyRot} 0 640) translate(0 ${-shoulderLift * 0.4}) scale(${1 + breath * 0.006} 1)`}>
          <path d={TORSO} fill={outfit === "blazer" ? jacket : jacket} />
          <g clipPath={`url(#torso${id})`}>
            {outfit === "blazer" ? (
              <>
                {/* tee + lapels */}
                <path d="M -70 30 L -40 640 L 40 640 L 70 30 Z" fill={shirt} />
                <path d="M -58 30 Q 0 70 58 30" stroke={INK} strokeWidth={lwi} fill="none" />
                <path d="M -64 34 L -140 120 L -96 170 L -120 230 L -48 420 L -40 640" fill={jacket} stroke={INK} strokeWidth={lwi} strokeLinejoin="round" />
                <path d="M 64 34 L 140 120 L 96 170 L 120 230 L 48 420 L 40 640" fill={jacket} stroke={INK} strokeWidth={lwi} strokeLinejoin="round" />
                <path d="M -140 120 L -96 170 L -120 230" stroke="rgba(255,255,255,0.12)" strokeWidth={6} fill="none" />
                <circle cx={58} cy={470} r={7} fill={INK} />
                <rect x={150} y={330} width={80} height={10} rx={4} fill="rgba(0,0,0,0.25)" />
              </>
            ) : (
              <>
                <path d="M -110 40 Q 0 150 110 40 L 120 70 Q 0 190 -120 70 Z" fill="rgba(0,0,0,0.18)" />
                {[-1, 1].map((sd) => (
                  <path key={sd} d={`M ${sd * 30} 110 q ${sd * 6} 60 ${sd * 2} 120`} stroke={shirt} strokeWidth={6} fill="none" strokeLinecap="round" />
                ))}
                <path d="M -140 420 L 140 420 L 150 560 L -150 560 Z" fill="rgba(0,0,0,0.12)" stroke={INK} strokeWidth={lwi * 0.7} />
              </>
            )}
            {/* shade plane, chest shadow under the head, fabric folds */}
            <path d={sh === 1 ? "M 90 30 C 150 160 140 300 190 660 L 340 660 L 340 30 Z" : "M -90 30 C -150 160 -140 300 -190 660 L -340 660 L -340 30 Z"} fill="rgba(25,20,40,0.3)" />
            <ellipse cx={fx * 0.5} cy={44} rx={130} ry={34} fill="rgba(25,20,40,0.28)" />
            {[-1, 1].map((sd) => (
              <path key={sd} d={`M ${sd * 170} ${300 + sway * 6} q ${sd * 20} -40 ${sd * 50} -50`} stroke={INK} strokeWidth={lwi * 0.7} fill="none" opacity={0.55} />
            ))}
            {spill && <path d={TORSO} fill={`url(#spill${id})`} style={{ mixBlendMode: "soft-light" }} />}
            <path d={TORSO} fill="none" stroke={rim} strokeWidth={10} mask={`url(#rim${id})`} opacity={rimStrength} />
          </g>
          <path d={TORSO} fill="none" stroke={INK} strokeWidth={lw} />
        </g>

        {/* ---------- neck ---------- */}
        <g transform={`translate(${bodyRot * 2} 0)`}>
          <path d="M -54 -44 L -60 44 Q 0 66 60 44 L 54 -44 Z" fill={s.base} stroke={INK} strokeWidth={lwi} />
          <path d="M -56 -20 Q 0 30 56 -20 L 56 10 Q 0 50 -56 10 Z" fill={s.shade} />
          <path d={sh === 1 ? "M 20 -44 L 54 -44 L 60 44 L 30 50 Z" : "M -20 -44 L -54 -44 L -60 44 L -30 50 Z"} fill={s.shade} />
        </g>

        {/* ---------- head ---------- */}
        <g transform={`translate(${bodyRot * 3 + yaw * 6} ${-pitch * 3}) rotate(${headRoll} 0 -20)`}>
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${-yaw * 10} 0)`}>
              <path d={`M ${sd * 86} -168 C ${sd * 116} -186 ${sd * 122} -120 ${sd * 88} -104`} fill={sd === sh ? s.shade : s.base} stroke={INK} strokeWidth={lwi} />
              <path d={`M ${sd * 94} -160 C ${sd * 110} -160 ${sd * 108} -128 ${sd * 94} -120`} stroke={INK} strokeWidth={lwi * 0.7} fill="none" />
            </g>
          ))}
          <path d={FACE} fill={s.base} />
          <g clipPath={`url(#face${id})`}>
            <g transform={`translate(${fx * 0.6} 0)`}>
              <path
                d={`M ${sh * 30} -300 C ${sh * 46} -230 ${sh * 64} -175 ${sh * 46} -128 C ${sh * 30} -88 ${sh * 50} -48 ${sh * 18} 10 L ${sh * 200} 10 L ${sh * 200} -300 Z`}
                fill={s.shade}
              />
            </g>
            {[-1, 1].map((sd) => (
              <ellipse key={sd} cx={sd * 40 + fx} cy={-160 + fy} rx={34} ry={14} fill={s.shade} opacity={sd === sh ? 0.85 : 0.5} />
            ))}
            <path d={`M ${lit * 30 + fx} ${-132 + fy - cheekLift} C ${lit * 50 + fx} ${-142 + fy - cheekLift} ${lit * 70 + fx} ${-138 + fy} ${lit * 82 + fx} ${-120 + fy} C ${lit * 66 + fx} ${-124 + fy} ${lit * 46 + fx} ${-122 + fy} ${lit * 30 + fx} ${-132 + fy - cheekLift} Z`} fill={hi} />
            {F.cheek > 0.2 && [-1, 1].map((sd) => <ellipse key={sd} cx={sd * 52 + fx} cy={-112 + fy} rx={22} ry={11} fill="#e8857a" opacity={F.cheek * 0.25} />)}
            {beard === "stubble" && (
              <path d="M -86 -110 C -80 -40 -40 4 0 4 C 40 4 80 -40 86 -110 C 70 -70 50 -62 30 -66 Q 0 -60 -30 -66 C -50 -62 -70 -70 -86 -110 Z" fill={hair} opacity={0.22} transform={`translate(${fx * 0.8} ${openPx * 0.5})`} />
            )}
            {[-1, 1].map((sd) => (
              <path key={sd} d={`M ${sd * 92} -226 L ${sd * 80} -226 L ${sd * 84} -190 L ${sd * 92} -190 Z`} fill={hair} />
            ))}
            {spill && <path d={FACE} fill={`url(#spill${id})`} style={{ mixBlendMode: "soft-light" }} />}
            <path d={FACE} fill="none" stroke={rim} strokeWidth={9} mask={`url(#rim${id})`} opacity={rimStrength} />
          </g>
          <path d={FACE} fill="none" stroke={INK} strokeWidth={lw} />
          <g transform={`rotate(${hairLag} 0 -200) translate(${fx * 0.25} 0)`}>
            <path d={hairPath} fill={hair} stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
            {[-40, -10, 22, 50].map((hx) => (
              <path key={hx} d={`M ${hx} -300 q 14 18 8 42`} stroke="rgba(255,255,255,0.16)" strokeWidth={lwi * 1.2} fill="none" strokeLinecap="round" />
            ))}
            {hairStyle === "swept" && <path d={`M -30 -296 C -8 ${-316 + snoise(frame / 30, n) * 3} 30 -310 52 -290`} stroke={INK} strokeWidth={lwi * 0.6} fill="none" opacity={0.5} />}
          </g>

          {brow(-1)}
          {brow(1)}
          {eye(-1)}
          {eye(1)}
          {/* nose: shifts more than the eyes when the head turns (it sticks out) */}
          <g transform={`translate(${fx * 1.35} ${fy})`}>
            <path d={`M ${sh * 10} -150 C ${sh * 14} -130 ${sh * 18} -110 ${sh * 20} -98`} stroke={INK} strokeWidth={lwi * 0.9} fill="none" strokeLinecap="round" />
            <path d={`M ${sh * 2} -92 L ${sh * 34} -96 L ${sh * 22} -84 Z`} fill={s.shade} />
            <path d="M -20 -96 Q -24 -88 -12 -86 Q 0 -82 12 -86 Q 24 -88 20 -96" stroke={INK} strokeWidth={lwi} fill="none" strokeLinecap="round" />
            {[-1, 1].map((sd) => (
              <ellipse key={sd} cx={sd * 9} cy={-89} rx={4} ry={2.4} fill={INK} opacity={0.7} />
            ))}
          </g>
          {mouth}
          {glasses && (
            <g>
              {[-1, 1].map((sd) => {
                const gx = sd * 42 + fx;
                return (
                  <g key={sd} transform={`translate(${gx} ${-160 + fy}) scale(${farScale(sd)} 1)`}>
                    <rect x={-32} y={-22} width={64} height={42} rx={12} fill="rgba(200,230,255,0.08)" stroke={INK} strokeWidth={lwi * 1.5} />
                    {/* screen reflection: bright panes that scroll with the content */}
                    <clipPath id={`lens${id}${sd}`}>
                      <rect x={-30} y={-20} width={60} height={38} rx={10} />
                    </clipPath>
                    <g clipPath={`url(#lens${id}${sd})`} style={{ mixBlendMode: "screen" }}>
                      <rect x={-26 - eyeX * 4} y={-14} width={34} height={22} fill={reflection} opacity={spill ? 0.18 + spill.amount * 0.3 : 0.15} transform="skewX(-12)" />
                      {[0, 1, 2].map((k) => (
                        <rect key={k} x={-22 - eyeX * 4} y={-10 + ((k * 7 + frame * 0.6) % 20)} width={24} height={2} fill="white" opacity={spill ? 0.35 : 0.1} transform="skewX(-12)" />
                      ))}
                      <path d="M 10 -20 L 22 -20 L 2 18 L -10 18 Z" fill="white" opacity={0.14} />
                    </g>
                  </g>
                );
              })}
              <path d={`M ${-10 + fx} ${-164 + fy} q 10 -6 20 0`} stroke={INK} strokeWidth={lwi * 1.4} fill="none" />
              {[-1, 1].map((sd) => (
                <line key={sd} x1={sd * 74 + fx} y1={-168 + fy} x2={sd * 92} y2={-174} stroke={INK} strokeWidth={lwi * 1.4} />
              ))}
            </g>
          )}
        </g>

        {/* ---------- arms (in front) ---------- */}
        {arms.map(armDraw)}
      </g>
    </svg>
  );
};
