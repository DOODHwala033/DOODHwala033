import React from "react";
import { INK } from "../LoreStyle/theme";
import { PAL as BASE_PAL, ink } from "./common";

// v9 (full video): one rig for every character. A costume is a partial palette plus a few
// switches (beard, age lines, hood, braid); Humanoid provides it to every sub-part via context.
export type Pal = typeof BASE_PAL;
export type Costume = Partial<Pal> & {
  outer?: string; outerShade?: string; trouser?: string; trouserShade?: string; sleeve?: string; sleeveShade?: string; wrap?: string;
  cloak?: string; cloakShade?: string;
  /** beard colour (adults); none if unset */
  beard?: string;
  /** 0..1 long beard (0 = short stubble beard, 1 = long sage beard) */
  beardLength?: number;
  /** 0..1 forehead lines + crow's feet */
  age?: number;
  /** hood over the head: the face goes into shadow, only the eye glints show */
  hood?: { color: string; eyes: string };
  /** chibi braid on/off (default on) */
  braid?: boolean;
  /** no cloak on an adult */
  noCloak?: boolean;
};
export const PalCtx = React.createContext<Pal>(BASE_PAL);
const usePal = () => React.useContext(PalCtx);
const CostumeCtx = React.createContext<Costume>({});

// ============================================================================
// v3 character design, matched frame by frame to the reference's own
// character style (HD frames at 25 / 50 / 75 % plus the thumbnail):
//  - childhood = CHIBI: one big round head ≈ 40 % of the height, short body,
//    chubby tapered limbs, mitten hands, chunky boots
//  - adulthood = HEROIC semi-real: ~1:6.8, broad shoulders, big hands, bulky
//    layered costume, hatching in the shade
//  - one thick, even outline (≈ 0.95 % of figure height, min 5 px)
//  - heads: SOFT airbrushed form shade (radial gradient away from the key),
//    ears that stick out, thick filled brows that carry the emotion, dark oval
//    eyes with a white catch-light, a tiny "v" nose, a mouth that opens wide
//  - cloth: ONE shade tone broken into mottled painterly patches + fold lines
//    at elbows, belt and hem (feTurbulence mask)
//  - emotion marks (sweat drop) and smear frames on fast swings
// The protagonist is original (bible p.5-7): olive-tan skin, dark eyes, short
// dark hair, Padawan braid as a teen.
// ============================================================================

const rad = Math.PI / 180;
const useSafeId = () => React.useId().replace(/[^a-zA-Z0-9]/g, "");

export type Expr = "calm" | "focus" | "effort" | "awe" | "smile" | "determined";
export type HandPose = "open" | "fist" | "grip" | "relaxed";

// ---------------------------------------------------------------------------
// Shared defs: soft skin gradient, mottle mask, hatching
const Defs: React.FC<{ id: string; light: number; knight: boolean }> = ({ id, light, knight }) => {
  const PAL = usePal();
  return (
  <defs>
    <radialGradient id={`${id}skin`} cx={0.5 + 0.22 * light} cy={0.32} r={0.78}>
      <stop offset="0" stopColor="#d9a47c" />
      <stop offset="0.5" stopColor={PAL.skin} />
      <stop offset="1" stopColor={PAL.skinShade} />
    </radialGradient>
    <filter id={`${id}mot`} x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency={knight ? 0.016 : 0.02} numOctaves={2} seed={7} result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.75" result="m" />
      <feComposite in="SourceGraphic" in2="m" operator="in" />
    </filter>
    <pattern id={`${id}hat`} width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
      <line x1={0} y1={0} x2={0} y2={9} stroke={INK} strokeWidth={1.6} />
    </pattern>
  </defs>
  );
};

// ---------------------------------------------------------------------------
// Saber (prop P05 + FX05). Drawn from the palm along `angle` (deg). `smear`
// = the angle a few frames ago: a translucent arc fills the gap (smear frame).
export const Saber: React.FC<{
  x: number;
  y: number;
  angle: number;
  length?: number;
  ignite?: number;
  flicker?: number;
  scale?: number;
  smear?: number | null;
  color?: string;
  core?: string;
}> = ({ x, y, angle, length = 360, ignite = 1, flicker = 0, scale = 1, smear = null, color, core }) => {
  const BP = usePal();
  const PAL = { ...BP, blade: color ?? BP.blade };
  const coreC = core ?? (color ? "#fff2f0" : "#bfefff");
  const L = length * ignite;
  const glow = 1 + flicker * 0.08;
  const sm = smear !== null && Math.abs(smear - angle) > 4 && L > 1 ? smear - angle : 0;
  const R1 = 30 + L;
  const arcPt = (r: number, a: number) => `${Math.cos(a * rad) * r} ${Math.sin(a * rad) * r}`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      {sm !== 0 && (() => {
        // v5 QC fix: a full pie wedge (hilt → tip) read as a cyan sheet across the face and torso.
        // Hand-drawn smears live at the TIP: a tapered outer band plus 2 dry-brush streaks, span capped at 48°.
        const span = Math.max(-48, Math.min(48, sm));
        const dir = span > 0 ? 1 : 0;
        const Ri = 30 + L * 0.62;
        return (
          <g opacity={0.9}>
            <path
              d={`M ${arcPt(Ri, 0)} L ${arcPt(R1, 0)} A ${R1} ${R1} 0 0 ${dir} ${arcPt(R1, span)} L ${arcPt(R1 - 10, span)} A ${Ri} ${Ri} 0 0 ${1 - dir} ${arcPt(Ri, 0)} Z`}
              fill={PAL.blade}
              opacity={0.22}
              style={{ filter: "blur(4px)" }}
            />
            {[0.98, 0.86].map((k, i) => (
              <path key={i} d={`M ${arcPt(R1 * k, 0)} A ${R1 * k} ${R1 * k} 0 0 ${dir} ${arcPt(R1 * k, span * (0.8 - i * 0.25))}`} fill="none" stroke="#dff7ff" strokeWidth={5 - i * 2} strokeLinecap="round" opacity={0.55 - i * 0.2} />
            ))}
          </g>
        );
      })()}
      {L > 1 && (
        <g>
          <line x1={30} y1={0} x2={30 + L} y2={0} stroke={PAL.blade} strokeWidth={64 * glow} strokeLinecap="round" opacity={0.2} style={{ filter: "blur(18px)" }} />
          <line x1={30} y1={0} x2={30 + L} y2={0} stroke={PAL.blade} strokeWidth={28 * glow} strokeLinecap="round" opacity={0.8} style={{ filter: "blur(5px)" }} />
          <line x1={30} y1={0} x2={30 + L} y2={0} stroke={coreC} strokeWidth={15} strokeLinecap="round" />
          <line x1={30} y1={0} x2={30 + L} y2={0} stroke="#ffffff" strokeWidth={7} strokeLinecap="round" />
        </g>
      )}
      <rect x={-50} y={-12} width={14} height={24} rx={4} fill="#9aa4ae" {...ink} strokeWidth={4} />
      <rect x={-38} y={-13} width={50} height={26} rx={5} fill="#262b33" {...ink} strokeWidth={4} />
      {[-30, -20, -10, 0].map((gx) => (
        <line key={gx} x1={gx} y1={-9} x2={gx} y2={9} stroke="#5a6470" strokeWidth={3} />
      ))}
      <rect x={10} y={-14} width={24} height={28} rx={4} fill="#c3ccd4" {...ink} strokeWidth={4} />
      <rect x={10} y={4} width={24} height={9} fill="#8e99a3" />
      <rect x={15} y={-6} width={7} height={7} fill={PAL.brass} />
    </g>
  );
};

// Two-bone FK arm. Angles in degrees; returns elbow + wrist.
export const arm = (sx: number, sy: number, a1: number, a2: number, l1: number, l2: number) => {
  const ex = sx + Math.cos(a1 * rad) * l1;
  const ey = sy + Math.sin(a1 * rad) * l1;
  const hx = ex + Math.cos((a1 + a2) * rad) * l2;
  const hy = ey + Math.sin((a1 + a2) * rad) * l2;
  return { d: `M ${sx} ${sy} L ${ex} ${ey} L ${hx} ${hy}`, ex, ey, hx, hy, fa: a1 + a2 };
};

// ---------------------------------------------------------------------------
// Rig geometry, in one place so shots can find hands and blade points.
export type Variant = "padawan" | "knight";
export const rig = (variant: Variant, H: number) => {
  const knight = variant === "knight";
  const line = Math.max(5, 0.0095 * H);
  const u = H / 720;
  if (!knight) {
    const hd = 0.42 * H; // head diameter (chibi ≈ 1 : 2.4)
    return {
      knight, H, u, line, hd,
      headCy: -H + hd * 0.5,
      neck: -0.57 * H,
      sh: -0.555 * H,
      sw: 0.13 * H,
      waist: -0.36 * H,
      hip: -0.3 * H,
      hem: -0.2 * H,
      bootTop: -0.105 * H,
      l1: 0.135 * H,
      l2: 0.125 * H,
      w1: 0.085 * H,
      w2: 0.072 * H,
      handR: 0.045 * H,
      legW: 0.075 * H,
    };
  }
  const hh = H / 6.4;
  return {
    knight, H, u, line, hd: hh,
    headCy: -H + hh * 0.5,
    neck: -H + hh * 0.98,
    sh: -H + hh * 1.1,
    sw: 0.15 * H,
    waist: -0.55 * H,
    hip: -0.47 * H,
    hem: -0.29 * H,
    bootTop: -0.21 * H,
    l1: 0.17 * H,
    l2: 0.155 * H,
    w1: 0.062 * H,
    w2: 0.056 * H,
    handR: 0.034 * H,
    legW: 0.06 * H,
  };
};
type Rig = ReturnType<typeof rig>;

const shoulder = (g: Rig, side: -1 | 1) => ({ x: side * (g.sw - 0.012 * g.H), y: g.sh + 0.02 * g.H });

/** World-local positions of the hands and blade, honouring lean/shift/crouch. */
export const pose = (
  variant: Variant,
  H: number,
  p: { armL: [number, number]; armR: [number, number]; lean?: number; shift?: number; crouch?: number },
) => {
  const g = rig(variant, H);
  const lean = p.lean ?? 0;
  const shift = p.shift ?? 0;
  const crouch = p.crouch ?? 0;
  const toWorld = (x: number, y: number) => {
    const c = Math.cos(lean * rad);
    const s = Math.sin(lean * rad);
    const dy = y - g.waist;
    return { x: x * c - dy * s + shift, y: g.waist + x * s + dy * c + crouch };
  };
  const sL = shoulder(g, -1);
  const sR = shoulder(g, 1);
  const aL = arm(sL.x, sL.y, p.armL[0], p.armL[1], g.l1, g.l2);
  const aR = arm(sR.x, sR.y, p.armR[0], p.armR[1], g.l1, g.l2);
  const palm = (a: ReturnType<typeof arm>) => ({ x: a.hx + Math.cos(a.fa * rad) * g.handR * 0.6, y: a.hy + Math.sin(a.fa * rad) * g.handR * 0.6 });
  const pR = palm(aR);
  const pL = palm(aL);
  return {
    g,
    aL,
    aR,
    palmR: pR,
    palmL: pL,
    handR: toWorld(pR.x, pR.y),
    handL: toWorld(pL.x, pL.y),
    /** point `dist` saber-units along the blade (saber scale = H/720) */
    blade: (angle: number, dist: number) => toWorld(pR.x + Math.cos(angle * rad) * dist * g.u, pR.y + Math.sin(angle * rad) * dist * g.u),
  };
};

// ---------------------------------------------------------------------------
// Limbs and hands
const Seg: React.FC<{ x1: number; y1: number; x2: number; y2: number; w: number; c: string; line: number; outline?: boolean }> = ({ x1, y1, x2, y2, w, c, line, outline }) => (
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={outline ? INK : c} strokeWidth={outline ? w + line * 2 : w} strokeLinecap="round" />
);

const Mitten: React.FC<{ x: number; y: number; ang: number; r: number; pose: HandPose; line: number; flip?: boolean; fill?: string }> = ({
  x, y, ang, r, pose, line, flip, fill: fillIn,
}) => {
  const PAL = usePal();
  const fill = fillIn ?? PAL.skin;
  const lw = line * 0.85;
  const finger = (a: number, len: number, w: number, k: number) => {
    const x0 = r * 0.55;
    const x2 = x0 + Math.cos(a * rad) * len;
    const y2 = Math.sin(a * rad) * len;
    return (
      <g key={k}>
        <line x1={x0} y1={0} x2={x2} y2={y2} stroke={INK} strokeWidth={w + lw * 2} strokeLinecap="round" />
        <line x1={x0} y1={0} x2={x2} y2={y2} stroke={fill} strokeWidth={w} strokeLinecap="round" />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(1 ${flip ? -1 : 1})`}>
      {pose === "open" && [-38, -13, 12, 37].map((a, i) => finger(a, r * 1.25, r * 0.48, i))}
      {pose === "open" && finger(-88, r * 0.85, r * 0.5, 9)}
      <ellipse cx={r * 0.55} cy={0} rx={r * (pose === "relaxed" ? 1.15 : 1)} ry={r * 0.86} fill={fill} stroke={INK} strokeWidth={lw} />
      {(pose === "fist" || pose === "grip") && (
        <g>
          {[-0.45, 0, 0.45].map((t, i) => (
            <path key={i} d={`M ${r * 1.15} ${r * t - r * 0.2} q ${r * 0.28} ${r * 0.2} 0 ${r * 0.4}`} fill="none" stroke={INK} strokeWidth={lw * 0.7} strokeLinecap="round" />
          ))}
          <path d={`M ${r * -0.05} ${-r * 0.62} Q ${r * 0.6} ${-r * 1.05} ${r * 1.05} ${-r * 0.5}`} fill={fill} stroke={INK} strokeWidth={lw} strokeLinecap="round" />
        </g>
      )}
      {pose === "relaxed" && (
        <g>
          <path d={`M ${r * 0.9} ${-r * 0.55} Q ${r * 1.6} ${-r * 0.1} ${r * 1.25} ${r * 0.6}`} fill="none" stroke={INK} strokeWidth={lw * 0.7} strokeLinecap="round" />
          <path d={`M ${r * 0.1} ${-r * 0.7} Q ${r * 0.45} ${-r * 1.15} ${r * 0.9} ${-r * 0.75}`} fill={fill} stroke={INK} strokeWidth={lw} strokeLinecap="round" />
        </g>
      )}
      <path d={`M ${r * -0.1} ${r * 0.5} Q ${r * 0.5} ${r * 0.85} ${r * 1.2} ${r * 0.45}`} fill="none" stroke={PAL.skinShade} strokeWidth={r * 0.28} opacity={0.6} strokeLinecap="round" />
    </g>
  );
};

/** A tapered arm with a sleeve, a mottled shade stripe, an elbow crease and a cuff. */
const Arm: React.FC<{
  g: Rig; a: ReturnType<typeof arm>; sx: number; sy: number; sleeve: string; sleeveShade: string; wrap: string; id: string;
  hand: HandPose; flip?: boolean; underHand?: React.ReactNode;
}> = ({ g, a, sx, sy, sleeve, sleeveShade, wrap, id, hand, flip, underHand }) => {
  // adults: hard two-tone cel (newer reference); kids: mottled painterly patches
  const shadeFilter = g.knight ? undefined : `url(#${id}mot)`;
  const L = g.line;
  // perpendicular (shade side = below the bone)
  const nx = (x1: number, y1: number, x2: number, y2: number) => {
    const d = Math.hypot(x2 - x1, y2 - y1) || 1;
    return { x: -(y2 - y1) / d, y: (x2 - x1) / d };
  };
  const n1 = nx(sx, sy, a.ex, a.ey);
  const n2 = nx(a.ex, a.ey, a.hx, a.hy);
  const cuffT = 0.62;
  const cx = a.ex + (a.hx - a.ex) * cuffT;
  const cy = a.ey + (a.hy - a.ey) * cuffT;
  const o1 = g.w1 * 0.28;
  const o2 = g.w2 * 0.28;
  return (
    <g>
      <Seg x1={sx} y1={sy} x2={a.ex} y2={a.ey} w={g.w1} c={sleeve} line={L} outline />
      <Seg x1={a.ex} y1={a.ey} x2={a.hx} y2={a.hy} w={g.w2} c={sleeve} line={L} outline />
      <Seg x1={sx} y1={sy} x2={a.ex} y2={a.ey} w={g.w1} c={sleeve} line={L} />
      <Seg x1={a.ex} y1={a.ey} x2={cx} y2={cy} w={g.w2} c={sleeve} line={L} />
      <g filter={shadeFilter}>
        <line x1={sx + n1.x * o1} y1={sy + n1.y * o1} x2={a.ex + n1.x * o1} y2={a.ey + n1.y * o1} stroke={sleeveShade} strokeWidth={g.w1 * 0.42} strokeLinecap="round" />
        <line x1={a.ex + n2.x * o2} y1={a.ey + n2.y * o2} x2={cx + n2.x * o2} y2={cy + n2.y * o2} stroke={sleeveShade} strokeWidth={g.w2 * 0.42} strokeLinecap="round" />
      </g>
      {/* forearm wrap (bracer) from the cuff to the wrist */}
      <Seg x1={cx} y1={cy} x2={a.hx} y2={a.hy} w={g.w2 * 0.86} c={wrap} line={L} />
      {[0.35, 0.7].map((t) => {
        const px = cx + (a.hx - cx) * t;
        const py = cy + (a.hy - cy) * t;
        return <line key={t} x1={px - n2.x * g.w2 * 0.43} y1={py - n2.y * g.w2 * 0.43} x2={px + n2.x * g.w2 * 0.43} y2={py + n2.y * g.w2 * 0.43} stroke={INK} strokeWidth={L * 0.5} opacity={0.7} />;
      })}
      {/* bell cuff */}
      <line x1={cx - n2.x * g.w2 * 0.72} y1={cy - n2.y * g.w2 * 0.72} x2={cx + n2.x * g.w2 * 0.72} y2={cy + n2.y * g.w2 * 0.72} stroke={INK} strokeWidth={L * 3.2} strokeLinecap="round" />
      <line x1={cx - n2.x * g.w2 * 0.72} y1={cy - n2.y * g.w2 * 0.72} x2={cx + n2.x * g.w2 * 0.72} y2={cy + n2.y * g.w2 * 0.72} stroke={sleeve} strokeWidth={L * 1.4} strokeLinecap="round" />
      {/* elbow crease */}
      <path d={`M ${a.ex - n1.x * g.w1 * 0.1} ${a.ey - n1.y * g.w1 * 0.1} q ${n2.x * g.w1 * 0.25} ${n2.y * g.w1 * 0.25} ${n1.x * g.w1 * 0.35} ${n1.y * g.w1 * 0.35}`} fill="none" stroke={INK} strokeWidth={L * 0.55} strokeLinecap="round" opacity={0.75} />
      {underHand}
      <Mitten x={a.hx} y={a.hy} ang={a.fa} r={g.handR} pose={hand} line={L} flip={flip} />
    </g>
  );
};

// ---------------------------------------------------------------------------
// Faces
const exprTable: Record<Expr, { brow: number; raise: number; squint: number; mouth: "smile" | "flat" | "shout" | "o" | "grin" | "smirk" }> = {
  calm: { brow: 3, raise: 0, squint: 0.05, mouth: "smile" },
  focus: { brow: 15, raise: -0.04, squint: 0.3, mouth: "flat" },
  effort: { brow: 24, raise: -0.06, squint: 0.5, mouth: "shout" },
  awe: { brow: -12, raise: 0.1, squint: -0.12, mouth: "o" },
  smile: { brow: 0, raise: 0.02, squint: 0.15, mouth: "grin" },
  determined: { brow: 17, raise: -0.03, squint: 0.22, mouth: "smirk" },
};

const Brow: React.FC<{ x: number; y: number; len: number; th: number; ang: number; side: -1 | 1; color?: string }> = ({ x, y, len, th, ang, side, color }) => {
  const PAL = usePal();
  const c = color ?? PAL.hair;
  return (
  // thick tapered filled brow; `ang` > 0 drops the inner end (angry/focused)
  <g transform={`translate(${x} ${y}) rotate(${-side * ang}) scale(${side} 1)`}>
    <path d={`M ${-len / 2} ${th * 0.25} Q ${-len * 0.1} ${-th * 0.9} ${len / 2} ${-th * 0.2} L ${len / 2 - th * 0.2} ${th * 0.55} Q ${-len * 0.1} ${-th * 0.05} ${-len / 2} ${th * 0.85} Z`} fill={c} stroke={c} strokeWidth={2} strokeLinejoin="round" />
  </g>
  );
};

const Mouth: React.FC<{ x: number; y: number; w: number; kind: string; open: number; line: number }> = ({ x, y, w, kind, open, line }) => {
  const lw = line * 0.8;
  if (kind === "shout" || kind === "grin" || kind === "o") {
    const mw = kind === "o" ? w * 0.42 : kind === "grin" ? w : w * 0.8;
    const mh = (kind === "o" ? w * 0.5 : kind === "grin" ? w * 0.55 : w * 0.75) * (0.4 + 0.6 * open);
    const top = kind === "grin" ? `M ${x - mw / 2} ${y} Q ${x} ${y + mh * 0.15} ${x + mw / 2} ${y}` : `M ${x - mw / 2} ${y} Q ${x} ${y - mh * 0.25} ${x + mw / 2} ${y}`;
    const d = `${top} Q ${x + mw * 0.45} ${y + mh} ${x} ${y + mh} Q ${x - mw * 0.45} ${y + mh} ${x - mw / 2} ${y} Z`;
    return (
      <g>
        <path d={d} fill="#6e2422" stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
        <ellipse cx={x + mw * 0.05} cy={y + mh * 0.78} rx={mw * 0.28} ry={mh * 0.2} fill="#e0787e" />
        {kind !== "o" && <path d={`M ${x - mw * 0.36} ${y + mh * 0.1} Q ${x} ${y + mh * 0.22} ${x + mw * 0.36} ${y + mh * 0.1}`} fill="none" stroke="#fbf6ee" strokeWidth={mh * 0.16} strokeLinecap="round" />}
      </g>
    );
  }
  if (kind === "flat") return <path d={`M ${x - w * 0.3} ${y + 2} Q ${x} ${y - 1} ${x + w * 0.3} ${y + 2}`} fill="none" stroke={INK} strokeWidth={lw} strokeLinecap="round" />;
  if (kind === "smirk") return <path d={`M ${x - w * 0.32} ${y + 1} Q ${x} ${y + w * 0.1} ${x + w * 0.34} ${y - w * 0.08}`} fill="none" stroke={INK} strokeWidth={lw} strokeLinecap="round" />;
  return <path d={`M ${x - w * 0.3} ${y} Q ${x} ${y + w * 0.2} ${x + w * 0.3} ${y}`} fill="none" stroke={INK} strokeWidth={lw} strokeLinecap="round" />;
};

const Eye: React.FC<{ x: number; y: number; rx: number; ry: number; open: number; look: number; lookY: number; big?: boolean }> = ({ x, y, rx, ry, open, look, lookY, big }) => (
  <g transform={`translate(${x} ${y}) scale(1 ${Math.max(0.08, open)})`}>
    {big && <ellipse rx={rx * 1.45} ry={ry * 1.25} fill="#fbf6ee" stroke={INK} strokeWidth={3} />}
    <ellipse cx={look * rx * 0.45} cy={lookY * ry * 0.3} rx={rx} ry={ry} fill="#1c120d" />
    {big && <ellipse cx={look * rx * 0.45} cy={lookY * ry * 0.3 + ry * 0.35} rx={rx * 0.62} ry={ry * 0.45} fill="#4a2c1c" />}
    <circle cx={look * rx * 0.45 + rx * 0.35} cy={lookY * ry * 0.3 - ry * 0.38} r={rx * 0.36} fill="#ffffff" />
    <circle cx={look * rx * 0.45 - rx * 0.3} cy={lookY * ry * 0.3 + ry * 0.4} r={rx * 0.16} fill="#ffffff" opacity={0.9} />
  </g>
);

type HeadProps = {
  g: Rig; id: string; blink: number; look: number; lookY: number; expr: Expr; mouthOpen: number; rim: string; light: number;
  braid: number | null; emote?: { kind: "sweat"; t: number } | null;
  /** 3/4 turn of the face: -1..1 (+ = toward viewer-right); features slide, the far side compresses */
  turn?: number;
};

/** Chibi head: big round skull, soft form shade, stick-out ears, buzz-cut cap with fringe. */
const ChibiHead: React.FC<HeadProps> = ({ g, id, blink, look, lookY, expr, mouthOpen, rim, light, braid, emote, turn = 0 }) => {
  const PAL = usePal();
  const R = g.hd / 2;
  const ft = turn * R * 0.17;
  const ex = (s: number) => s * R * 0.36 * (1 - s * turn * 0.28) + ft;
  const cy = g.headCy;
  const L = g.line;
  const e = exprTable[expr];
  const eyeY = cy + R * 0.12 - e.raise * R * 0.2;
  const open = (1 - blink) * (1 - e.squint * 0.6);
  const fringe = new Array(7).fill(0).map((_, i) => {
    const t = i / 6;
    const x = -R * 0.92 + t * R * 1.84;
    const yb = cy - R * 0.34 + Math.pow(Math.abs(t - 0.5) * 2, 2) * R * 0.38;
    return { x, y: yb + (i % 2 ? R * 0.08 : 0) };
  });
  const capD =
    `M ${-R * 1.02} ${cy + R * 0.06} C ${-R * 1.12} ${cy - R * 1.12}, ${R * 1.12} ${cy - R * 1.12}, ${R * 1.02} ${cy + R * 0.06} ` +
    fringe
      .slice()
      .reverse()
      .map((p) => `L ${p.x} ${p.y}`)
      .join(" ") +
    " Z";
  return (
    <g>
      {braid !== null && (
        <g>
          {new Array(6).fill(0).map((_, i) => {
            const t = i / 5;
            const bx = -R * 0.98 + braid * t * t - t * R * 0.06;
            const by = cy + R * 0.1 + i * R * 0.17;
            return <ellipse key={i} cx={bx} cy={by} rx={R * 0.075} ry={R * 0.11} fill={PAL.hair} stroke={INK} strokeWidth={L * 0.7} />;
          })}
          <circle cx={-R * 1.04 + braid} cy={cy + R * 1.05} r={R * 0.055} fill={PAL.umber} stroke={INK} strokeWidth={L * 0.6} />
        </g>
      )}
      {/* ears with an inner fold */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <ellipse cx={s * R * (0.98 - (s * turn < 0 ? -s * turn * 0.08 : 0)) - ft * 0.3} cy={cy + R * 0.14} rx={R * 0.17 * (1 - Math.max(0, -s * turn) * 0.35)} ry={R * 0.22} fill={s === Math.sign(light || 1) ? PAL.skin : PAL.skinShade} stroke={INK} strokeWidth={L} />
          <path d={`M ${s * R * 1.02} ${cy + R * 0.03} q ${s * R * 0.07} ${R * 0.1} 0 ${R * 0.22}`} fill="none" stroke={INK} strokeWidth={L * 0.55} strokeLinecap="round" />
        </g>
      ))}
      {/* skull + soft airbrushed form shade */}
      <ellipse cx={0} cy={cy} rx={R} ry={R * 0.97} fill={`url(#${id}skin)`} stroke={INK} strokeWidth={L * 1.1} />
      <path d={`M ${light * R * 0.86} ${cy - R * 0.45} A ${R} ${R * 0.97} 0 0 ${light > 0 ? 1 : 0} ${light * R * 0.55} ${cy + R * 0.8}`} fill="none" stroke={rim} strokeWidth={L * 0.9} opacity={0.85} strokeLinecap="round" />
      {/* cheeks */}
      {[-1, 1].map((s) => (
        <ellipse key={s} cx={ex(s) * 1.5 - ft * 0.5} cy={cy + R * 0.38} rx={R * 0.15} ry={R * 0.08} fill="#e48f80" opacity={0.42} />
      ))}
      {/* hair cap with a jagged fringe + a highlight band + stray hairs */}
      <path d={capD} fill={PAL.hair} stroke={INK} strokeWidth={L} strokeLinejoin="round" />
      <path d={`M ${-R * 0.55} ${cy - R * 0.68} Q ${R * 0.05} ${cy - R * 0.9} ${R * 0.6} ${cy - R * 0.66}`} fill="none" stroke="#5a3b29" strokeWidth={R * 0.07} strokeLinecap="round" opacity={0.85} />
      {[[-0.1, -1.0, -0.22, -1.16], [0.08, -1.0, 0.18, -1.15]].map(([x1, y1, x2, y2], i) => (
        <path key={i} d={`M ${x1 * R} ${cy + y1 * R} Q ${((x1 + x2) / 2) * R + R * 0.06} ${cy + ((y1 + y2) / 2) * R} ${x2 * R} ${cy + y2 * R}`} fill="none" stroke={INK} strokeWidth={L * 0.6} strokeLinecap="round" />
      ))}
      {/* brows carry the emotion */}
      {[-1, 1].map((s) => (
        <Brow key={s} side={s as -1 | 1} x={ex(s)} y={eyeY - R * 0.27 - e.raise * R} len={R * 0.36} th={R * 0.11} ang={e.brow} />
      ))}
      {[-1, 1].map((s) => (
        <Eye key={s} x={ex(s)} y={eyeY} rx={R * 0.085 * (1 - Math.max(0, -s * turn) * 0.2)} ry={R * 0.12} open={open} look={look} lookY={lookY} />
      ))}
      {/* tiny "v" nose */}
      <path d={`M ${ft * 1.15 - R * 0.05} ${cy + R * 0.3} L ${ft * 1.15} ${cy + R * 0.35} L ${ft * 1.15 + R * 0.05} ${cy + R * 0.3}`} fill="none" stroke={INK} strokeWidth={L * 0.55} strokeLinecap="round" strokeLinejoin="round" />
      <Mouth x={ft} y={cy + R * 0.5} w={R * 0.42} kind={e.mouth} open={mouthOpen} line={L} />
      {emote && emote.kind === "sweat" && emote.t > 0 && emote.t < 1 && (
        <g transform={`translate(${R * (1.05 + 0.25 * emote.t)} ${cy - R * (0.55 + 0.2 * Math.sin(emote.t * Math.PI))}) rotate(25) scale(${0.6 + 0.4 * Math.sin(emote.t * Math.PI)})`} opacity={1 - emote.t * 0.6}>
          <path d={`M 0 ${-R * 0.2} Q ${R * 0.12} ${0} 0 ${R * 0.07} Q ${-R * 0.12} 0 0 ${-R * 0.2} Z`} fill="#bfe6ff" stroke={INK} strokeWidth={L * 0.6} />
          <path d={`M ${-R * 0.02} ${-R * 0.04} q ${R * 0.02} ${R * 0.05} ${R * 0.05} ${R * 0.05}`} fill="none" stroke="#fff" strokeWidth={L * 0.6} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** Heroic adult head: square jaw, strong nose, thick brows, swept hair, jaw shade + hatching. */
const HeroHead: React.FC<HeadProps> = ({ g, id, blink, look, lookY, expr, mouthOpen, rim, light, turn = 0 }) => {
  const PAL = usePal();
  const C = React.useContext(CostumeCtx);
  const hh = g.hd;
  const w = hh * 0.36;
  const ft = turn * w * 0.2;
  const ex = (s: number) => s * w * 0.43 * (1 - s * turn * 0.25) + ft;
  const top = g.headCy - hh / 2;
  const y = (k: number) => top + hh * k;
  const L = g.line;
  const e = exprTable[expr];
  const face = `M ${-w} ${y(0.3)} C ${-w * 1.02} ${y(0.62)}, ${-w * 0.86} ${y(0.84)}, ${-w * 0.42} ${y(0.97)} L ${w * 0.42} ${y(0.97)} C ${w * 0.86} ${y(0.84)}, ${w * 1.02} ${y(0.62)}, ${w} ${y(0.3)} C ${w} ${y(-0.02)}, ${-w} ${y(-0.02)}, ${-w} ${y(0.3)} Z`;
  const sh = -light;
  const eyeY = y(0.5) - e.raise * hh * 0.1;
  const open = (1 - blink) * (1 - e.squint * 0.6);
  return (
    <g>
      {/* thick neck with shade */}
      <path d={`M ${-w * 0.6} ${y(0.8)} L ${-w * 0.74} ${y(1.12)} L ${w * 0.74} ${y(1.12)} L ${w * 0.6} ${y(0.8)} Z`} fill={PAL.skinShade} stroke={INK} strokeWidth={L} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <ellipse cx={s * w * 1.02} cy={y(0.5)} rx={hh * 0.075} ry={hh * 0.11} fill={s === Math.sign(light || 1) ? PAL.skin : PAL.skinShade} stroke={INK} strokeWidth={L} />
          <path d={`M ${s * w * 1.05} ${y(0.44)} q ${s * hh * 0.03} ${hh * 0.05} 0 ${hh * 0.11}`} fill="none" stroke={INK} strokeWidth={L * 0.5} />
        </g>
      ))}
      <path d={face} fill={`url(#${id}skin)`} stroke={INK} strokeWidth={L} strokeLinejoin="round" />
      {/* jaw + cheekbone shade on the side away from the key, hatched */}
      <path d={`M ${sh * w} ${y(0.36)} C ${sh * w * 1.02} ${y(0.62)}, ${sh * w * 0.86} ${y(0.84)}, ${sh * w * 0.42} ${y(0.97)} L ${sh * w * 0.2} ${y(0.97)} C ${sh * w * 0.6} ${y(0.8)}, ${sh * w * 0.66} ${y(0.62)}, ${sh * w * 0.62} ${y(0.36)} Z`} fill={PAL.skinShade} opacity={0.65} />
      <path d={`M ${sh * w} ${y(0.36)} C ${sh * w * 1.02} ${y(0.62)}, ${sh * w * 0.86} ${y(0.84)}, ${sh * w * 0.42} ${y(0.97)} L ${sh * w * 0.2} ${y(0.97)} C ${sh * w * 0.6} ${y(0.8)}, ${sh * w * 0.66} ${y(0.62)}, ${sh * w * 0.62} ${y(0.36)} Z`} fill={`url(#${id}hat)`} opacity={0.3} />
      <path d={`M ${-w * 0.42} ${y(0.97)} Q 0 ${y(1.02)} ${w * 0.42} ${y(0.97)} L ${w * 0.3} ${y(0.88)} Q 0 ${y(0.93)} ${-w * 0.3} ${y(0.88)} Z`} fill="#4b3326" opacity={0.25} />
      <path d={`M ${light * w * 0.98} ${y(0.3)} C ${light * w} ${y(0.62)}, ${light * w * 0.86} ${y(0.84)}, ${light * w * 0.4} ${y(0.96)}`} fill="none" stroke={rim} strokeWidth={L * 0.8} opacity={0.9} strokeLinecap="round" />
      {[-1, 1].map((s) => (
        <Brow key={s} side={s as -1 | 1} x={ex(s)} y={eyeY - hh * 0.085 - e.raise * hh * 0.4} len={w * 0.62} th={hh * 0.045} ang={e.brow * 0.8} />
      ))}
      {[-1, 1].map((s) => (
        <g key={s}>
          <Eye x={ex(s)} y={eyeY} rx={hh * 0.026} ry={hh * 0.033} open={open} look={look} lookY={lookY} big />
          <path d={`M ${ex(s) - hh * 0.05} ${eyeY - hh * 0.035 * open} Q ${ex(s)} ${eyeY - hh * 0.055 * open} ${ex(s) + hh * 0.05} ${eyeY - hh * 0.03 * open}`} fill="none" stroke={INK} strokeWidth={L * 0.75} strokeLinecap="round" />
        </g>
      ))}
      {/* nose: bridge + nostril */}
      <path d={`M ${ft * 1.2 + w * 0.04} ${y(0.5)} L ${ft * 1.3 + w * 0.14} ${y(0.68)} Q ${ft * 1.3 + w * 0.06} ${y(0.72)} ${ft * 1.3 - w * 0.1} ${y(0.7)}`} fill="none" stroke={INK} strokeWidth={L * 0.6} strokeLinecap="round" strokeLinejoin="round" />
      {/* v9 aging: forehead lines + crow's feet */}
      {(C.age ?? 0) > 0 && (
        <g opacity={Math.min(1, C.age ?? 0)} fill="none" stroke={INK} strokeLinecap="round">
          {[0.22, 0.27].map((k, i) => (
            <path key={i} d={`M ${-w * (0.42 - i * 0.08) + ft} ${y(k)} Q ${ft} ${y(k - 0.018)} ${w * (0.42 - i * 0.08) + ft} ${y(k)}`} strokeWidth={L * 0.4} opacity={0.55} />
          ))}
          {[-1, 1].map((s) => (
            <path key={s} d={`M ${ex(s) + s * hh * 0.07} ${eyeY - hh * 0.01} l ${s * hh * 0.035} ${-hh * 0.015} M ${ex(s) + s * hh * 0.07} ${eyeY + hh * 0.012} l ${s * hh * 0.035} ${hh * 0.012}`} strokeWidth={L * 0.4} opacity={0.6} />
          ))}
          {[-1, 1].map((s) => (
            <path key={`n${s}`} d={`M ${ft + s * w * 0.3} ${y(0.72)} Q ${ft + s * w * 0.42} ${y(0.8)} ${ft + s * w * 0.36} ${y(0.88)}`} strokeWidth={L * 0.45} opacity={0.55} />
          ))}
        </g>
      )}
      {/* v9 beard (drawn under the mouth so the mouth still reads) */}
      {C.beard && (() => {
        const bl = C.beardLength ?? 0;
        const chin = y(1.0 + 0.42 * bl);
        return (
          <g>
            <path
              d={`M ${-w * 0.98} ${y(0.5)} C ${-w * 1.0} ${y(0.8)}, ${-w * (0.8 - 0.2 * bl)} ${chin - hh * 0.08}, ${ft} ${chin} C ${w * (0.8 - 0.2 * bl)} ${chin - hh * 0.08}, ${w * 1.0} ${y(0.8)}, ${w * 0.98} ${y(0.5)}
                  C ${w * 0.8} ${y(0.66)}, ${w * 0.5} ${y(0.72)}, ${ft} ${y(0.72)} C ${-w * 0.5} ${y(0.72)}, ${-w * 0.8} ${y(0.66)}, ${-w * 0.98} ${y(0.5)} Z`}
              fill={C.beard}
              stroke={INK}
              strokeWidth={L * 0.9}
              strokeLinejoin="round"
            />
            {/* moustache */}
            <path d={`M ${ft - w * 0.5} ${y(0.8)} Q ${ft - w * 0.2} ${y(0.7)} ${ft} ${y(0.75)} Q ${ft + w * 0.2} ${y(0.7)} ${ft + w * 0.5} ${y(0.8)} Q ${ft + w * 0.2} ${y(0.77)} ${ft} ${y(0.79)} Q ${ft - w * 0.2} ${y(0.77)} ${ft - w * 0.5} ${y(0.8)} Z`} fill={C.beard} stroke={INK} strokeWidth={L * 0.7} strokeLinejoin="round" />
            {[-0.45, 0, 0.45].map((t, i) => (
              <path key={i} d={`M ${ft + w * t} ${y(0.86)} q ${w * 0.05} ${(chin - y(0.86)) * 0.5} ${w * t * 0.1} ${(chin - y(0.86)) * 0.85}`} fill="none" stroke={INK} strokeWidth={L * 0.4} opacity={0.5} strokeLinecap="round" />
            ))}
            <path d={`M ${sh * w * 0.95} ${y(0.55)} C ${sh * w * 0.95} ${y(0.8)}, ${sh * w * 0.6} ${chin - hh * 0.1}, ${sh * w * 0.2} ${chin - hh * 0.02}`} fill="none" stroke="#000" strokeWidth={hh * 0.04} opacity={0.12} strokeLinecap="round" />
          </g>
        );
      })()}
      <Mouth x={ft * 1.1} y={y(0.8)} w={w * (e.mouth === "o" ? 0.5 : 0.7)} kind={e.mouth} open={mouthOpen * 0.45} line={L * 0.9} />
      {/* swept hair with volume, a parting and strand lines */}
      <path
        d={`M ${-w * 1.08} ${y(0.42)} C ${-w * 1.2} ${y(-0.12)}, ${w * 0.4} ${y(-0.2)}, ${w * 1.1} ${y(0.08)} C ${w * 1.18} ${y(0.2)}, ${w * 1.12} ${y(0.34)}, ${w * 1.04} ${y(0.42)} C ${w * 0.92} ${y(0.24)}, ${w * 0.6} ${y(0.16)}, ${w * 0.2} ${y(0.2)} C ${-w * 0.2} ${y(0.26)}, ${-w * 0.7} ${y(0.2)}, ${-w * 0.86} ${y(0.3)} C ${-w * 0.92} ${y(0.36)}, ${-w * 0.98} ${y(0.4)}, ${-w * 1.08} ${y(0.42)} Z`}
        fill={PAL.hair}
        stroke={INK}
        strokeWidth={L}
        strokeLinejoin="round"
      />
      <path d={`M ${-w * 0.6} ${y(0.05)} Q ${w * 0.1} ${y(-0.06)} ${w * 0.8} ${y(0.1)}`} fill="none" stroke="#5a3b29" strokeWidth={hh * 0.035} strokeLinecap="round" opacity={0.8} />
      {[-0.4, 0.05, 0.5].map((t, i) => (
        <path key={i} d={`M ${w * t} ${y(0.02)} Q ${w * (t + 0.3)} ${y(0.1)} ${w * (t + 0.45)} ${y(0.22)}`} fill="none" stroke={INK} strokeWidth={L * 0.45} strokeLinecap="round" opacity={0.8} />
      ))}
    </g>
  );
};

// ---------------------------------------------------------------------------
export type HumanoidProps = {
  variant: Variant;
  H: number;
  blink: number;
  breathe: number;
  wind: number;
  armL: [number, number];
  armR: [number, number];
  saber?: { ignite: number; angle: number; flicker?: number; length?: number; smear?: number | null; color?: string } | null;
  look?: number;
  lookY?: number;
  rim: string;
  openLeftHand?: boolean;
  handL?: HandPose;
  handR?: HandPose;
  lean?: number;
  shift?: number;
  crouch?: number;
  headTilt?: number;
  /** squash (+) / stretch (-) about the feet */
  squash?: number;
  expr?: Expr;
  mouthOpen?: number;
  /** +1 = key light on viewer-right, -1 = viewer-left */
  light?: number;
  emote?: { kind: "sweat"; t: number } | null;
  /** 3/4 face turn, -1..1 */
  turn?: number;
  silhouette?: boolean;
  /** v9: per-character palette + beard / age / hood switches */
  costume?: Costume;
  /** v9: sitting cross-legged; the robe pools over the crossed legs */
  seated?: boolean;
  /** v9: walk/run cycle, -1..1: legs swing about the hips (+ = viewer-right leg forward) */
  stride?: number;
};

export const Humanoid: React.FC<HumanoidProps> = (p) => {
  const {
    variant, H, blink, breathe, wind, armL, armR, saber, look = 0, lookY = 0, rim, openLeftHand,
    lean = 0, shift = 0, crouch = 0, headTilt = 0, squash = 0, expr = "calm", mouthOpen = 1, light = 1, emote = null, silhouette = false, turn = 0.3,
    costume = {}, seated = false, stride = 0,
  } = p;
  const PAL: Pal = { ...BASE_PAL, ...costume };
  const id = useSafeId();
  const g = rig(variant, H);
  const knight = g.knight;
  const L = g.line;
  const u = g.u;
  const br = breathe * 0.004 * H;
  const sway = wind * 0.022 * H;
  const flare = wind * 0.055 * H;

  const outer = costume.outer ?? (knight ? PAL.ivory : PAL.sand);
  const outerShade = costume.outerShade ?? (knight ? PAL.ivoryShade : PAL.sandShade);
  const trouser = costume.trouser ?? (knight ? "#6b7486" : "#b9a88d");
  const trouserShade = costume.trouserShade ?? (knight ? "#545c6c" : "#9d8c72");
  const sleeve = costume.sleeve ?? (knight ? "#55667e" : PAL.sand);
  const sleeveShade = costume.sleeveShade ?? (knight ? "#414f63" : PAL.sandShade);
  const wrap = costume.wrap ?? (knight ? "#5a3f30" : PAL.umber);
  const cloakOn = knight && !costume.noCloak;
  if (costume.cloak) PAL.slate = costume.cloak;
  if (costume.cloakShade) PAL.slateShade = costume.cloakShade;
  // seated: the body drops so the hips sit just above the ground; legs become a robe mound
  const seatDy = seated ? -0.085 * H - g.hip : 0;

  const sL = shoulder(g, -1);
  const sR = shoulder(g, 1);
  const aL = arm(sL.x, sL.y, armL[0], armL[1], g.l1, g.l2);
  const aR = arm(sR.x, sR.y, armR[0], armR[1], g.l1, g.l2);
  const P = pose(variant, H, { armL, armR });
  const up = `translate(${shift} ${crouch}) rotate(${lean} 0 ${g.waist})`;
  const shadeSide = -light; // shade falls on the side away from the key
  // v4: adults get hard-edged two-tone cel shade (newer reference); kids keep the mottled patches
  const mot = knight ? undefined : `url(#${id}mot)`;

  const waistW = knight ? 0.11 * H : 0.115 * H;
  const hemW = knight ? 0.15 * H : 0.15 * H;
  const torsoD = `M ${-g.sw} ${g.sh + 0.012 * H - br} Q ${-g.sw - 0.012 * H} ${(g.sh + g.waist) / 2} ${-waistW} ${g.waist} L ${waistW} ${g.waist} Q ${g.sw + 0.012 * H} ${(g.sh + g.waist) / 2} ${g.sw} ${g.sh + 0.012 * H - br} Q 0 ${g.sh - 0.022 * H - br} ${-g.sw} ${g.sh + 0.012 * H - br} Z`;
  const skirtD = `M ${-waistW} ${g.waist} L ${waistW} ${g.waist} L ${hemW + sway} ${g.hem} Q ${sway * 0.5} ${g.hem + 0.016 * H} ${-hemW + sway} ${g.hem} Z`;

  const Head = knight ? HeroHead : ChibiHead;

  return (
    <PalCtx.Provider value={PAL}>
    <CostumeCtx.Provider value={costume}>
    <g style={{ filter: silhouette ? "brightness(0)" : `drop-shadow(${light * 4 * u}px ${-2 * u}px 0 ${rim}cc)` }}>
      <Defs id={id} light={light} knight={knight} />
      <g transform={`scale(${1 + squash * 0.5} ${1 - squash})`}>
        {seated && <SeatMound H={H} robe={outer} robeShade={outerShade} boot={PAL.boot} line={L} shadeSide={shadeSide} />}
        <g transform={`translate(0 ${seatDy})`}>
        {/* knight cloak back panel (behind everything) */}
        {cloakOn && (
          <g transform={up}>
            <path
              d={`M ${-g.sw - 0.01 * H} ${g.sh} C ${-g.sw - 0.06 * H} ${-0.5 * H}, ${-g.sw - 0.1 * H - flare} ${-0.15 * H}, ${-g.sw - 0.11 * H - flare} ${-0.008 * H}
                  Q ${-g.sw * 0.3} ${0.014 * H} ${0} ${0} Q ${g.sw * 0.3} ${0.014 * H} ${g.sw + 0.11 * H - flare * 0.6} ${-0.008 * H}
                  C ${g.sw + 0.1 * H - flare * 0.6} ${-0.15 * H}, ${g.sw + 0.06 * H} ${-0.5 * H}, ${g.sw + 0.01 * H} ${g.sh} Z`}
              fill={PAL.slate}
              stroke={INK}
              strokeWidth={L}
              strokeLinejoin="round"
            />
            {[-0.06, 0.02, 0.1].map((k, i) => (
              <path key={i} d={`M ${(-g.sw + k * H) * 1} ${-0.45 * H} Q ${-g.sw - 0.04 * H + k * H - flare * 0.8} ${-0.22 * H} ${-g.sw - 0.06 * H + k * H * 1.4 - flare} ${-0.03 * H}`} fill="none" stroke={PAL.slateShade} strokeWidth={0.012 * H} opacity={0.9} strokeLinecap="round" />
            ))}
          </g>
        )}
        {/* legs: tapered trousers + chunky boots with a toe cap */}
        {!seated && [-1, 1].map((s) => {
          const hx = s * g.legW * 0.62;
          const fx = s * g.legW * 0.8;
          const hipY = g.hip + crouch * 0.6;
          // the forward leg lifts its foot a little (foot clearance), the back leg pushes off
          const legA = s * stride * 24;
          const lift = Math.max(0, s * stride) * 0.025 * H;
          return (
            <g key={s} transform={`translate(0 ${-lift}) rotate(${-legA} ${hx} ${hipY})`}>
              <path d={`M ${hx - g.legW * 0.55} ${hipY} L ${hx + g.legW * 0.55} ${hipY} L ${fx + g.legW * 0.48} ${g.bootTop} L ${fx - g.legW * 0.48} ${g.bootTop} Z`} fill={trouser} stroke={INK} strokeWidth={L} strokeLinejoin="round" />
              {s === Math.sign(shadeSide || -1) && <path d={`M ${hx + s * g.legW * 0.1} ${hipY} L ${hx + s * g.legW * 0.55} ${hipY} L ${fx + s * g.legW * 0.48} ${g.bootTop} L ${fx + s * g.legW * 0.05} ${g.bootTop} Z`} fill={trouserShade} filter={mot} />}
              <path d={`M ${hx - g.legW * 0.1} ${(hipY + g.bootTop) / 2} q ${s * g.legW * 0.2} ${g.legW * 0.15} ${s * g.legW * 0.35} ${0}`} fill="none" stroke={INK} strokeWidth={L * 0.5} opacity={0.7} />
              <path
                d={`M ${fx - g.legW * 0.56} ${g.bootTop - 0.01 * H} L ${fx + g.legW * 0.56} ${g.bootTop - 0.01 * H} L ${fx + g.legW * 0.6} ${-0.03 * H} Q ${fx + s * g.legW * 1.15} ${-0.035 * H} ${fx + s * g.legW * 1.1} ${0.002 * H} L ${fx - s * g.legW * 0.62} ${0.002 * H} Q ${fx - s * g.legW * 0.7} ${-0.02 * H} ${fx - g.legW * 0.56 * s} ${-0.03 * H} Z`}
                fill={PAL.boot}
                stroke={INK}
                strokeWidth={L}
                strokeLinejoin="round"
              />
              <path d={`M ${fx - g.legW * 0.5} ${g.bootTop + 0.012 * H} L ${fx + g.legW * 0.5} ${g.bootTop + 0.012 * H}`} stroke="#7a5a44" strokeWidth={L * 0.8} />
              <path d={`M ${fx + s * g.legW * 0.2} ${-0.024 * H} Q ${fx + s * g.legW * 0.7} ${-0.03 * H} ${fx + s * g.legW * 0.95} ${-0.012 * H}`} fill="none" stroke="#6b5040" strokeWidth={L * 0.8} strokeLinecap="round" />
            </g>
          );
        })}
        <g transform={up}>
          {/* tunic skirt, flares with the wind, pleat lines + mottled shade */}
          {!seated && <>
          <path d={skirtD} fill={outer} stroke={INK} strokeWidth={L} strokeLinejoin="round" />
          <path d={`M ${shadeSide * waistW} ${g.waist} L ${shadeSide * (hemW) + sway} ${g.hem} L ${shadeSide * hemW * 0.35 + sway} ${g.hem + 0.006 * H} L ${shadeSide * waistW * 0.3} ${g.waist} Z`} fill={outerShade} filter={mot} />
          {knight &&
            [0.15, 0.6].map((t, i) => (
              <path key={`hf${i}`} d={`M ${waistW * t} ${g.waist} L ${hemW * t * 1.25 + sway + 0.02 * H} ${g.hem + 0.004 * H} L ${hemW * t * 1.1 + sway - 0.012 * H} ${g.hem + 0.004 * H} Z`} fill={outerShade} />
            ))}
          {[-0.4, 0.1, 0.55].map((t, i) => (
            <path key={i} d={`M ${waistW * t} ${g.waist} Q ${hemW * t * 1.1 + sway * 0.5} ${(g.waist + g.hem) / 2} ${hemW * t * 1.2 + sway} ${g.hem + 0.006 * H}`} fill="none" stroke={INK} strokeWidth={L * 0.5} opacity={0.65} />
          ))}
          </>}
          {knight && !seated &&
            [-1, 1].map((s) => (
              <g key={s}>
                <path d={`M ${s * 0.018 * H} ${g.sh} L ${s * 0.06 * H} ${g.sh} L ${s * 0.068 * H + sway} ${g.hem + 0.04 * H} L ${s * 0.024 * H + sway} ${g.hem + 0.04 * H} Z`} fill={s === Math.sign(shadeSide) ? PAL.taupeShade : PAL.taupe} stroke={INK} strokeWidth={L * 0.8} strokeLinejoin="round" />
              </g>
            ))}
          {/* torso */}
          <path d={torsoD} fill={outer} stroke={INK} strokeWidth={L} strokeLinejoin="round" />
          <g filter={mot}>
            <path d={`M ${shadeSide * g.sw} ${g.sh + 0.012 * H} Q ${shadeSide * (g.sw + 0.012 * H)} ${(g.sh + g.waist) / 2} ${shadeSide * waistW} ${g.waist} L ${shadeSide * waistW * 0.45} ${g.waist} Q ${shadeSide * g.sw * 0.6} ${(g.sh + g.waist) / 2} ${shadeSide * g.sw * 0.72} ${g.sh + 0.02 * H} Z`} fill={outerShade} />
          </g>
          {knight && (
            <path d={`M ${shadeSide * g.sw} ${g.sh + 0.012 * H} Q ${shadeSide * (g.sw + 0.012 * H)} ${(g.sh + g.waist) / 2} ${shadeSide * waistW} ${g.waist} L ${shadeSide * waistW * 0.6} ${g.waist} Q ${shadeSide * g.sw * 0.75} ${(g.sh + g.waist) / 2} ${shadeSide * g.sw * 0.85} ${g.sh + 0.02 * H} Z`} fill={`url(#${id}hat)`} opacity={0.22} />
          )}
          {/* cross-wrap lapels + V of skin at the collar */}
          <path d={`M ${-0.045 * H} ${g.sh - 0.006 * H} L ${0.025 * H} ${g.waist + 0.008 * H} L ${-0.005 * H} ${g.waist + 0.008 * H} L ${-0.07 * H} ${g.sh} Z`} fill={knight ? (costume.outer ? outerShade : PAL.ivoryShade) : "#c7b69c"} stroke={INK} strokeWidth={L * 0.7} strokeLinejoin="round" />
          <path d={`M ${0.045 * H} ${g.sh - 0.006 * H} L ${-0.008 * H} ${g.waist - 0.055 * H} L ${0.016 * H} ${g.waist - 0.05 * H} L ${0.07 * H} ${g.sh} Z`} fill={knight ? (costume.outer ? outer : "#ddd3bd") : "#d0c0a6"} stroke={INK} strokeWidth={L * 0.7} strokeLinejoin="round" />
          <path d={`M ${-0.022 * H} ${g.sh - 0.008 * H} L ${0.022 * H} ${g.sh - 0.008 * H} L 0 ${g.sh + 0.04 * H} Z`} fill={PAL.skinShade} stroke={INK} strokeWidth={L * 0.7} strokeLinejoin="round" />
          {/* chest fold lines */}
          <path d={`M ${-g.sw * 0.7} ${g.sh + 0.05 * H} q ${g.sw * 0.25} ${0.02 * H} ${g.sw * 0.4} ${0.05 * H}`} fill="none" stroke={INK} strokeWidth={L * 0.5} opacity={0.6} strokeLinecap="round" />
          <path d={`M ${g.sw * 0.75} ${g.sh + 0.06 * H} q ${-g.sw * 0.2} ${0.025 * H} ${-g.sw * 0.3} ${0.06 * H}`} fill="none" stroke={INK} strokeWidth={L * 0.5} opacity={0.6} strokeLinecap="round" />
          {knight &&
            [-1, 1].map((s) => (
              <path key={`tb${s}`} d={`M ${s * 0.022 * H} ${g.sh - 0.003 * H} L ${s * 0.064 * H} ${g.sh} L ${s * 0.064 * H} ${g.waist} L ${s * 0.03 * H} ${g.waist} Z`} fill={s === Math.sign(shadeSide) ? PAL.taupeShade : PAL.taupe} stroke={INK} strokeWidth={L * 0.7} strokeLinejoin="round" />
            ))}
          {/* obi + buckle + pouches, with bunching lines */}
          <rect x={-waistW - 0.006 * H} y={g.waist - 0.034 * H} width={(waistW + 0.006 * H) * 2} height={0.056 * H} rx={0.008 * H} fill={PAL.umber} stroke={INK} strokeWidth={L} />
          <rect x={-waistW} y={g.waist - 0.004 * H} width={waistW * 2} height={0.024 * H} fill={PAL.umberShade} opacity={0.6} />
          {[-0.7, 0.55].map((t, i) => (
            <path key={i} d={`M ${waistW * t} ${g.waist - 0.03 * H} q ${0.008 * H} ${0.024 * H} 0 ${0.048 * H}`} fill="none" stroke={INK} strokeWidth={L * 0.45} opacity={0.7} />
          ))}
          <rect x={-0.02 * H} y={g.waist - 0.024 * H} width={0.04 * H} height={0.034 * H} rx={0.005 * H} fill={PAL.brass} stroke={INK} strokeWidth={L * 0.7} />
          <rect x={-0.009 * H} y={g.waist - 0.015 * H} width={0.018 * H} height={0.016 * H} fill={PAL.umber} />
          {[-0.85, -0.5, 0.32, 0.67].map((t) => (
            <rect key={t} x={waistW * t} y={g.waist + 0.02 * H} width={0.022 * H} height={0.032 * H} rx={0.005 * H} fill="#6e4d3c" stroke={INK} strokeWidth={L * 0.6} />
          ))}
          {/* knight cloak front edges, draped over the shoulders */}
          {cloakOn &&
            [-1, 1].map((s) => (
              <path
                key={`cf${s}`}
                d={`M ${s * (g.sw - 0.03 * H)} ${g.sh - 0.008 * H} Q ${s * (g.sw + 0.02 * H)} ${g.sh} ${s * (g.sw + 0.025 * H)} ${g.sh + 0.055 * H} L ${s * (g.sw + 0.04 * H) - (s < 0 ? flare : flare * 0.6)} ${-0.014 * H} L ${s * (g.sw - 0.008 * H) - flare * 0.3} ${-0.008 * H} Q ${s * (g.sw - 0.04 * H)} ${-0.4 * H} ${s * (g.sw - 0.03 * H)} ${g.sh - 0.008 * H} Z`}
                fill={s === Math.sign(shadeSide) ? PAL.slateShade : PAL.slate}
                stroke={INK}
                strokeWidth={L}
                strokeLinejoin="round"
              />
            ))}
          {/* arms (left one first: it sits a touch behind) */}
          <Arm g={g} a={aL} sx={sL.x} sy={sL.y} sleeve={sleeve} sleeveShade={sleeveShade} wrap={wrap} id={id} hand={p.handL ?? (openLeftHand ? "open" : "relaxed")} flip />
          <Arm
            g={g}
            a={aR}
            sx={sR.x}
            sy={sR.y}
            sleeve={sleeve}
            sleeveShade={sleeveShade}
            wrap={wrap}
            id={id}
            hand={p.handR ?? (saber ? "grip" : "relaxed")}
            underHand={saber ? <Saber x={P.palmR.x} y={P.palmR.y} angle={saber.angle} ignite={saber.ignite} flicker={saber.flicker} length={saber.length ?? 380} scale={u} smear={saber.smear ?? null} color={saber.color} /> : null}
          />
          {/* head: rotates about the neck (eyes → head → body lead order is set by the shot) */}
          <g transform={`rotate(${headTilt} 0 ${g.neck})`}>
            <Head g={g} id={id} blink={blink} look={look} lookY={lookY} expr={expr} mouthOpen={mouthOpen} rim={rim} light={light} braid={knight || costume.braid === false ? null : wind * 0.03 * H + 0.006 * H} emote={emote} turn={turn} />
            {costume.hood && knight && <Hood g={g} color={costume.hood.color} eyes={costume.hood.eyes} wind={wind} light={light} rim={rim} />}
          </g>
        </g>
        </g>
      </g>
    </g>
    </CostumeCtx.Provider>
    </PalCtx.Provider>
  );
};

/** Crossed legs under a pooled robe, for a seated figure (feet at y = 0). */
const SeatMound: React.FC<{ H: number; robe: string; robeShade: string; boot: string; line: number; shadeSide: number }> = ({ H, robe, robeShade, boot, line, shadeSide }) => {
  const w = 0.25 * H;
  const h = 0.11 * H;
  return (
    <g>
      {/* boot toes peek out on both sides */}
      {[-1, 1].map((s) => (
        <ellipse key={s} cx={s * w * 0.62} cy={-0.018 * H} rx={0.045 * H} ry={0.022 * H} fill={boot} stroke={INK} strokeWidth={line} />
      ))}
      <path d={`M ${-w} ${-0.004 * H} Q ${-w * 1.02} ${-h * 0.9} ${-w * 0.45} ${-h} Q 0 ${-h * 1.25} ${w * 0.45} ${-h} Q ${w * 1.02} ${-h * 0.9} ${w} ${-0.004 * H} Q 0 ${0.016 * H} ${-w} ${-0.004 * H} Z`} fill={robe} stroke={INK} strokeWidth={line} strokeLinejoin="round" />
      <path d={`M ${shadeSide * w} ${-0.004 * H} Q ${shadeSide * w * 1.02} ${-h * 0.9} ${shadeSide * w * 0.45} ${-h} L ${shadeSide * w * 0.3} ${-h * 0.5} Q ${shadeSide * w * 0.5} ${-0.01 * H} ${shadeSide * w * 0.4} ${0.006 * H} Z`} fill={robeShade} />
      {/* knee folds */}
      {[-1, 1].map((s) => (
        <path key={s} d={`M ${s * w * 0.15} ${-h * 0.85} Q ${s * w * 0.5} ${-h * 0.55} ${s * w * 0.85} ${-h * 0.2}`} fill="none" stroke={INK} strokeWidth={line * 0.5} opacity={0.6} strokeLinecap="round" />
      ))}
    </g>
  );
};

/** Deep hood: drapes over the skull and shoulders; the face is in shadow except two eye glints. */
const Hood: React.FC<{ g: Rig; color: string; eyes: string; wind: number; light: number; rim: string }> = ({ g, color, eyes, wind, light, rim }) => {
  const hh = g.hd;
  const w = hh * 0.36;
  const top = g.headCy - hh / 2;
  const y = (k: number) => top + hh * k;
  const L = g.line;
  const sw = wind * hh * 0.06;
  return (
    <g>
      {/* face in shadow */}
      <path d={`M ${-w * 1.0} ${y(0.3)} C ${-w * 1.02} ${y(0.62)}, ${-w * 0.86} ${y(0.84)}, ${-w * 0.42} ${y(0.97)} L ${w * 0.42} ${y(0.97)} C ${w * 0.86} ${y(0.84)}, ${w * 1.02} ${y(0.62)}, ${w} ${y(0.3)} Z`} fill="#0d0a0e" opacity={0.92} />
      {/* hood shell */}
      <path
        d={`M ${-w * 1.5 - sw} ${y(1.18)} C ${-w * 1.7 - sw} ${y(0.5)}, ${-w * 1.4} ${y(-0.25)}, ${w * 0.1} ${y(-0.22)} C ${w * 1.4} ${y(-0.2)}, ${w * 1.7} ${y(0.4)}, ${w * 1.5 - sw} ${y(1.18)}
            L ${w * 1.02} ${y(1.1)} C ${w * 1.12} ${y(0.6)}, ${w * 1.0} ${y(0.12)}, ${w * 0.05} ${y(0.1)} C ${-w * 1.0} ${y(0.12)}, ${-w * 1.12} ${y(0.6)}, ${-w * 1.02} ${y(1.1)} Z`}
        fill={color}
        stroke={INK}
        strokeWidth={L}
        strokeLinejoin="round"
      />
      <path d={`M ${light * w * 1.45} ${y(0.0)} C ${light * w * 1.68} ${y(0.4)}, ${light * w * 1.6} ${y(0.8)}, ${light * w * 1.5} ${y(1.15)}`} fill="none" stroke={rim} strokeWidth={L * 0.9} opacity={0.9} strokeLinecap="round" />
      <path d={`M ${-w * 0.6} ${y(-0.1)} Q ${-w * 1.2} ${y(0.4)} ${-w * 1.25} ${y(1.0)}`} fill="none" stroke={INK} strokeWidth={L * 0.5} opacity={0.6} />
      {/* eye glints */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <ellipse cx={s * w * 0.42} cy={y(0.52)} rx={hh * 0.05} ry={hh * 0.025} fill={eyes} opacity={0.45} style={{ filter: "blur(4px)" }} />
          <path d={`M ${s * w * 0.42 - hh * 0.035} ${y(0.53)} L ${s * w * 0.42 + hh * 0.035} ${y(0.51)}`} stroke={eyes} strokeWidth={L * 0.8} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

// ---------------------------------------------------------------------------
// Newborn, redesigned on the reference's AGE-0 baby: huge round head with a
// soft airbrushed shade, stick-out ears, a dark cap of hair with a zig-zag
// fringe and stray hairs, soft brows, black oval eyes with big catch-lights,
// pink cheeks, a "v" nose; swaddle with mottled shade + folds; two mitten
// hands gripping the blanket edge.
export const BABY_EYE = { x: 30, y: -2 }; // viewer-right eye centre (baby-local)

export const Baby: React.FC<{ breathe: number; blink: number; glint: number; look?: number; mouth?: number; wiggle?: number; light?: number; reach?: number; smile?: number }> = ({
  breathe, blink, glint, look = 0, mouth = 0, wiggle = 0, light = 1, reach = 0, smile = 0,
}) => {
  const PAL = BASE_PAL;
  const id = useSafeId();
  const s = 1 + breathe * 0.018;
  const open = Math.max(0.08, 1 - blink);
  const L = 7;
  const R = 80;
  const cy = -14;
  return (
    <g>
      <Defs id={id} light={light} knight={false} />
      {/* swaddle */}
      <g transform={`scale(${s} ${1 + breathe * 0.03})`}>
        <ellipse cx={0} cy={128} rx={88} ry={132} fill={PAL.cream} stroke={INK} strokeWidth={L} />
        <path d="M -84 100 Q -70 200 -10 250 Q -60 240 -80 180 Z" fill="#d9cdb8" filter={`url(#${id}mot)`} />
        <path d="M -80 74 Q 0 128 84 44 L 80 116 Q -10 178 -84 146 Z" fill="#e6dccb" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M -66 196 Q 10 156 72 182" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" opacity={0.6} />
        <path d="M -40 230 Q 10 205 50 222" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
        <path d="M 30 60 q 14 10 8 26" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.55} />
        {/* mitten hands grip the blanket edge */}
        {/* v4: the right arm can reach out of the swaddle (Force foreshadowing) */}
        {reach > 0.02 && (
          <g>
            <line x1={30} y1={70} x2={38 + reach * 92} y2={56 + reach * 30} stroke={INK} strokeWidth={34 + 9} strokeLinecap="round" />
            <line x1={30} y1={70} x2={38 + reach * 92} y2={56 + reach * 30} stroke="#ede3d2" strokeWidth={34} strokeLinecap="round" />
          </g>
        )}
        {[-1, 1].map((k) => (
          <g key={k} transform={`translate(${k * 38 + (k > 0 ? reach * 92 : 0)} ${62 + k * -6 + (k > 0 ? wiggle * 6 + reach * 30 : 0)}) rotate(${k * 10 + (k > 0 ? wiggle * 14 - reach * 40 : 0)})`}>
            <ellipse rx={20} ry={17} fill={PAL.skin} stroke={INK} strokeWidth={4.5} />
            <path d="M -8 -12 q 4 8 0 18 M 3 -14 q 4 9 0 20" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />
            <path d="M -14 8 q 12 8 24 0" fill="none" stroke={PAL.skinShade} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
          </g>
        ))}
      </g>
      {/* head */}
      <g transform={`translate(0 ${-breathe * 1.5})`}>
        {[-1, 1].map((k) => (
          <g key={k}>
            <ellipse cx={k * R * 0.97} cy={cy + 12} rx={15} ry={20} fill={k === light ? PAL.skin : PAL.skinShade} stroke={INK} strokeWidth={5} />
            <path d={`M ${k * R * 1.0} ${cy + 3} q ${k * 6} 9 0 18`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          </g>
        ))}
        <ellipse cx={0} cy={cy} rx={R} ry={R * 0.97} fill={`url(#${id}skin)`} stroke={INK} strokeWidth={L} />
        <path d={`M ${light * R * 0.84} ${cy - 40} A ${R} ${R * 0.97} 0 0 ${light > 0 ? 1 : 0} ${light * R * 0.5} ${cy + 64}`} fill="none" stroke="#ffd59a" strokeWidth={5} opacity={0.9} strokeLinecap="round" />
        {/* hair cap + zig-zag fringe + stray hairs */}
        <path
          d={`M ${-R * 0.98} ${cy - 6} C ${-R * 1.08} ${cy - R * 1.14}, ${R * 1.08} ${cy - R * 1.14}, ${R * 0.98} ${cy - 6} L ${R * 0.8} ${cy - 26} L ${R * 0.6} ${cy - 34} L ${R * 0.42} ${cy - 30} L ${R * 0.22} ${cy - 40} L 0 ${cy - 34} L ${-R * 0.22} ${cy - 42} L ${-R * 0.44} ${cy - 32} L ${-R * 0.64} ${cy - 36} L ${-R * 0.82} ${cy - 24} Z`}
          fill="#3b2619"
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <path d={`M ${-R * 0.5} ${cy - R * 0.72} Q 0 ${cy - R * 0.95} ${R * 0.55} ${cy - R * 0.7}`} fill="none" stroke="#6a4630" strokeWidth={7} strokeLinecap="round" opacity={0.8} />
        {[[-8, -6, -22], [4, 10, -18], [14, 26, -10]].map(([x1, x2, dx], i) => (
          <path key={i} d={`M ${x1} ${cy - R * 0.95} q ${dx * 0.3} ${-14} ${x2 - x1 + dx * 0.2} ${-24}`} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
        ))}
        {/* cheeks */}
        <ellipse cx={-R * 0.55} cy={cy + R * 0.36} rx={16} ry={9} fill="#f09a8c" opacity={0.6} />
        <ellipse cx={R * 0.55} cy={cy + R * 0.36} rx={16} ry={9} fill="#f09a8c" opacity={0.6} />
        {/* soft brows */}
        {[-1, 1].map((k) => (
          <Brow key={k} side={k as -1 | 1} x={k * 30} y={cy - 12} len={26} th={7} ang={-4} />
        ))}
        {[-1, 1].map((k) => (
          <Eye key={k} x={k * BABY_EYE.x} y={BABY_EYE.y} rx={9} ry={12} open={open} look={look} lookY={0} />
        ))}
        <path d={`M -4 ${cy + 26} L 0 ${cy + 30} L 4 ${cy + 26}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        {mouth > 0.05 ? (
          <ellipse cx={0} cy={cy + 42} rx={4.5 + mouth * 2} ry={3 + mouth * 4} fill="#4a1a18" stroke={INK} strokeWidth={2.5} />
        ) : (
          <path d={`M ${-9 - smile * 6} ${cy + 42 - smile * 2} Q 0 ${cy + 50 + smile * 8} ${9 + smile * 6} ${cy + 42 - smile * 2}`} fill={smile > 0.3 ? "#6e2422" : "none"} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
        )}
        {glint > 0 && (
          <g transform={`translate(${BABY_EYE.x} ${BABY_EYE.y}) scale(${glint})`} opacity={Math.min(1, glint)}>
            <circle r={36} fill="#ffe6a3" opacity={0.55} style={{ filter: "blur(8px)" }} />
            <path d="M 0 -40 L 6 -6 L 40 0 L 6 6 L 0 40 L -6 6 L -40 0 L -6 -6 Z" fill="#fff6d6" />
          </g>
        )}
      </g>
    </g>
  );
};
