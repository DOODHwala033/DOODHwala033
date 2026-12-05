import React from "react";
import { INK, LINE } from "../LoreStyle/theme";
import { PAL, ink } from "./common";

// Original protagonist (bible p.5-7): olive-tan skin, dark eyes, short dark
// hair, calm expression, held across three stages. Drawn in the lore kit's
// grammar: warm ink outline (never #000), flat fill + ONE shade, coloured rim.

// ---------------------------------------------------------------------------
// Saber (prop P05 + FX05): silver shell, dark ribbed grip, white-hot core,
// cyan bloom. Drawn from the hand along `angle` (deg, 0 = right, -90 = up).
export const Saber: React.FC<{
  x: number;
  y: number;
  angle: number;
  length?: number;
  ignite?: number; // 0..1 blade extension
  flicker?: number;
  scale?: number;
}> = ({ x, y, angle, length = 360, ignite = 1, flicker = 0, scale = 1 }) => {
  const L = length * ignite;
  const glow = 1 + flicker * 0.08;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      {L > 1 && (
        <g>
          <line x1={30} y1={0} x2={30 + L} y2={0} stroke={PAL.blade} strokeWidth={60 * glow} strokeLinecap="round" opacity={0.18} style={{ filter: "blur(18px)" }} />
          <line x1={30} y1={0} x2={30 + L} y2={0} stroke={PAL.blade} strokeWidth={26 * glow} strokeLinecap="round" opacity={0.75} style={{ filter: "blur(5px)" }} />
          <line x1={30} y1={0} x2={30 + L} y2={0} stroke="#bfefff" strokeWidth={14} strokeLinecap="round" />
          <line x1={30} y1={0} x2={30 + L} y2={0} stroke="#ffffff" strokeWidth={7} strokeLinecap="round" />
        </g>
      )}
      {/* hilt: pommel → grip → emitter */}
      <rect x={-46} y={-10} width={12} height={20} rx={3} fill="#9aa4ae" {...ink} strokeWidth={3} />
      <rect x={-36} y={-11} width={48} height={22} rx={4} fill="#262b33" {...ink} strokeWidth={3} />
      {[-28, -18, -8, 2].map((gx) => (
        <line key={gx} x1={gx} y1={-8} x2={gx} y2={8} stroke="#5a6470" strokeWidth={3} />
      ))}
      <rect x={10} y={-12} width={22} height={24} rx={3} fill="#c3ccd4" {...ink} strokeWidth={3} />
      <rect x={14} y={-5} width={6} height={6} fill={PAL.brass} />
    </g>
  );
};

// ---------------------------------------------------------------------------
// Adult/teen head. Origin: top of head at (0, top). hh = head height.
const Head: React.FC<{
  top: number;
  hh: number;
  blink: number; // 0 open .. 1 closed
  look?: number; // -1..1 horizontal eye shift
  lookY?: number;
  smile?: number;
  braid?: number | null; // sway in px, null = no braid
  jaw?: number; // 0 soft (teen) .. 1 strong (knight)
  rim: string;
}> = ({ top, hh, blink, look = 0, lookY = 0, smile = 0.4, braid = null, jaw = 0, rim }) => {
  const w = hh * 0.4;
  const y = (k: number) => top + hh * k;
  const chinW = w * (0.42 + jaw * 0.18);
  const face = `M ${-w} ${y(0.36)} C ${-w} ${y(0.72)}, ${-chinW} ${y(0.98)}, 0 ${y(1)} C ${chinW} ${y(0.98)}, ${w} ${y(0.72)}, ${w} ${y(0.36)} C ${w} ${y(0.02)}, ${-w} ${y(0.02)}, ${-w} ${y(0.36)} Z`;
  const shade = `M ${-w} ${y(0.4)} C ${-w} ${y(0.72)}, ${-chinW} ${y(0.98)}, 0 ${y(1)} C ${-chinW * 0.6} ${y(0.9)}, ${-w * 0.72} ${y(0.7)}, ${-w * 0.7} ${y(0.4)} Z`;
  const eyeY = y(0.55) + lookY * 2;
  const eyeX = w * 0.44;
  const er = hh * 0.055;
  const open = Math.max(0.08, 1 - blink);
  return (
    <g>
      {/* braid behind ear (Padawan) */}
      {braid !== null && (
        <g>
          {new Array(7).fill(0).map((_, i) => {
            const t = i / 6;
            const bx = -w * 0.95 - 4 + braid * t * t;
            const by = y(0.55) + i * hh * 0.17;
            return <ellipse key={i} cx={bx} cy={by} rx={hh * 0.055} ry={hh * 0.09} fill={PAL.hair} {...ink} strokeWidth={2.5} />;
          })}
          <circle cx={-w * 0.95 - 4 + braid} cy={y(0.55) + 7 * hh * 0.17 - 4} r={hh * 0.04} fill={PAL.umber} {...ink} strokeWidth={2} />
        </g>
      )}
      {/* neck */}
      <rect x={-w * 0.36} y={y(0.85)} width={w * 0.72} height={hh * 0.32} fill={PAL.skinShade} {...ink} strokeWidth={LINE.inner} />
      {/* ears */}
      <ellipse cx={-w} cy={y(0.56)} rx={hh * 0.07} ry={hh * 0.1} fill={PAL.skin} {...ink} strokeWidth={LINE.inner} />
      <ellipse cx={w} cy={y(0.56)} rx={hh * 0.07} ry={hh * 0.1} fill={PAL.skin} {...ink} strokeWidth={LINE.inner} />
      {/* face + one cel-shade tone + rim */}
      <path d={face} fill={PAL.skin} {...ink} strokeWidth={LINE.character} />
      <path d={shade} fill={PAL.skinShade} opacity={0.75} />
      <path d={`M ${w - 3} ${y(0.4)} C ${w - 3} ${y(0.7)}, ${chinW} ${y(0.95)}, ${chinW * 0.3} ${y(0.99)}`} fill="none" stroke={rim} strokeWidth={3} opacity={0.85} />
      {/* brows */}
      <path d={`M ${-eyeX - er * 1.4} ${eyeY - er * 2.2} Q ${-eyeX} ${eyeY - er * 3} ${-eyeX + er * 1.5} ${eyeY - er * 2.3}`} fill="none" stroke={PAL.hair} strokeWidth={4.5} strokeLinecap="round" />
      <path d={`M ${eyeX - er * 1.5} ${eyeY - er * 2.3} Q ${eyeX} ${eyeY - er * 3} ${eyeX + er * 1.4} ${eyeY - er * 2.2}`} fill="none" stroke={PAL.hair} strokeWidth={4.5} strokeLinecap="round" />
      {/* almond eyes with highlights; blink squashes them */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * eyeX} ${eyeY}) scale(1 ${open})`}>
          <ellipse cx={0} cy={0} rx={er * 1.55} ry={er} fill="#fbf6ee" {...ink} strokeWidth={2.5} />
          <circle cx={look * er * 0.5} cy={0} r={er * 0.78} fill="#2b1a12" />
          <circle cx={look * er * 0.5 + er * 0.3} cy={-er * 0.3} r={er * 0.26} fill="#ffffff" />
        </g>
      ))}
      {/* nose + mouth */}
      <path d={`M ${w * 0.05} ${y(0.62)} Q ${w * 0.14} ${y(0.72)} ${-w * 0.04} ${y(0.74)}`} fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />
      <path d={`M ${-w * 0.22} ${y(0.83)} Q 0 ${y(0.83 + smile * 0.05)} ${w * 0.22} ${y(0.83)}`} fill="none" stroke="#6b3328" strokeWidth={3.5} strokeLinecap="round" />
      {/* hair cap: separate outlined shape that sits past the skull */}
      <path
        d={`M ${-w - 7} ${y(0.5)} C ${-w - 14} ${y(-0.12)}, ${w + 14} ${y(-0.12)}, ${w + 7} ${y(0.5)} C ${w * 0.82} ${y(0.3)}, ${w * 0.5} ${y(0.22)}, ${w * 0.1} ${y(0.28)} C ${-w * 0.3} ${y(0.2)}, ${-w * 0.8} ${y(0.3)}, ${-w - 7} ${y(0.5)} Z`}
        fill={PAL.hair}
        {...ink}
        strokeWidth={LINE.character}
      />
      <path d={`M ${-w * 0.5} ${y(0.05)} Q ${-w * 0.1} ${y(0.0)} ${w * 0.3} ${y(0.06)}`} fill="none" stroke="#5a3d2c" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    </g>
  );
};

// Tube limb: ink outline + fill (lets arms bend without hand-drawn polygons)
const Limb: React.FC<{ d: string; w: number; fill: string }> = ({ d, w, fill }) => (
  <g>
    <path d={d} fill="none" stroke={INK} strokeWidth={w + LINE.character * 2} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

const Hand: React.FC<{ x: number; y: number; r: number; open?: boolean }> = ({ x, y, r, open }) => (
  <g>
    {open &&
      [-0.9, -0.45, 0, 0.45].map((a, i) => (
        <line key={i} x1={x} y1={y} x2={x + Math.sin(a) * r * 1.6} y2={y + Math.cos(a) * r * 1.7} stroke={INK} strokeWidth={r * 0.62 + 4} strokeLinecap="round" />
      ))}
    {open &&
      [-0.9, -0.45, 0, 0.45].map((a, i) => (
        <line key={`f${i}`} x1={x} y1={y} x2={x + Math.sin(a) * r * 1.6} y2={y + Math.cos(a) * r * 1.7} stroke={PAL.skin} strokeWidth={r * 0.62} strokeLinecap="round" />
      ))}
    <circle cx={x} cy={y} r={r} fill={PAL.skin} {...ink} strokeWidth={LINE.inner} />
  </g>
);

// Two-bone arm: returns path + hand position
export const arm = (sx: number, sy: number, a1: number, a2: number, l1: number, l2: number) => {
  const r = Math.PI / 180;
  const ex = sx + Math.cos(a1 * r) * l1;
  const ey = sy + Math.sin(a1 * r) * l1;
  const hx = ex + Math.cos((a1 + a2) * r) * l2;
  const hy = ey + Math.sin((a1 + a2) * r) * l2;
  return { d: `M ${sx} ${sy} L ${ex} ${ey} L ${hx} ${hy}`, ex, ey, hx, hy };
};

// ---------------------------------------------------------------------------
// Full-body humanoid. Origin (0,0) = between the feet; y up is negative.
export type HumanoidProps = {
  variant: "padawan" | "knight";
  H: number; // total height in px
  blink: number;
  breathe: number; // -1..1
  wind: number; // -1..1 gust (hem, braid, cloak)
  armL: [number, number]; // viewer-left arm angles (deg): shoulder, elbow
  armR: [number, number]; // viewer-right (saber) arm
  saber?: { ignite: number; angle: number; flicker?: number; length?: number } | null;
  look?: number;
  lookY?: number;
  rim: string;
  openLeftHand?: boolean;
  // v2 performance controls (learned from the reference): contrapposto and
  // anticipation. lean = upper-body tilt (deg, + leans to viewer-right),
  // shift = weight shift over one hip (px), crouch = knees bend (px),
  // headTilt = head roll (deg, the eyes/head lead the body).
  lean?: number;
  shift?: number;
  crouch?: number;
  headTilt?: number;
  // render as a flat silhouette (for cast shadows): no rim, no detail colour
  silhouette?: boolean;
};

export const Humanoid: React.FC<HumanoidProps> = ({
  variant,
  H,
  blink,
  breathe,
  wind,
  armL,
  armR,
  saber,
  look = 0,
  lookY = 0,
  rim,
  openLeftHand,
  lean = 0,
  shift = 0,
  crouch = 0,
  headTilt = 0,
  silhouette = false,
}) => {
  const knight = variant === "knight";
  // bible ratios: Padawan 1:6.5, Knight 1:7.5
  const hh = H / (knight ? 7.5 : 6.5);
  const u = H / 720; // unit scale
  const sh = -(H - hh * 1.06); // shoulder line
  const sw = (knight ? 92 : 80) * u; // half shoulder width
  const waist = -0.56 * H;
  const hem = knight ? -0.3 * H : -0.37 * H;
  const bootTop = -0.28 * H;
  const hip = -0.42 * H + crouch;
  const br = breathe * 2.5 * u;
  const hemSway = wind * 16 * u;

  const outer = knight ? PAL.ivory : PAL.sand;
  const outerShade = knight ? PAL.ivoryShade : PAL.sandShade;
  const trouser = knight ? "#6b7486" : "#c2b39a";
  const sleeve = knight ? "#55667e" : PAL.sand;

  const aL = arm(-sw + 4 * u, sh + 12 * u, armL[0], armL[1], 112 * u, 104 * u);
  const aR = arm(sw - 4 * u, sh + 12 * u, armR[0], armR[1], 112 * u, 104 * u);

  const flare = wind * 40 * u;
  // upper body pivots about the waist; crouch drops it, shift moves weight
  const up = `translate(${shift} ${crouch}) rotate(${lean} 0 ${waist})`;
  const neck = -H + hh * 1.02;
  return (
    <g style={{ filter: silhouette ? "brightness(0)" : `drop-shadow(${5 * u}px ${-2 * u}px 0 ${rim}cc)` }}>
      <g transform={up}>
      {/* knight cloak, back panel */}
      {knight && (
        <path
          d={`M ${-sw - 6 * u} ${sh + 4 * u} C ${-sw - 40 * u} ${-0.5 * H}, ${-sw - 70 * u - flare} ${-0.15 * H}, ${-sw - 80 * u - flare} ${-6 * u}
              Q ${-sw - 20 * u} ${10 * u} ${-20 * u} ${0} Q ${sw} ${10 * u} ${sw + 80 * u - flare * 0.6} ${-6 * u}
              C ${sw + 70 * u - flare * 0.6} ${-0.15 * H}, ${sw + 40 * u} ${-0.5 * H}, ${sw + 6 * u} ${sh + 4 * u} Z`}
          fill={PAL.slate}
          {...ink}
          strokeWidth={LINE.character}
        />
      )}
      {knight && (
        <path d={`M ${-sw - 30 * u} ${-0.45 * H} Q ${-sw - 50 * u - flare} ${-0.2 * H} ${-sw - 60 * u - flare} ${-14 * u}`} fill="none" stroke={PAL.slateShade} strokeWidth={10 * u} opacity={0.8} />
      )}
      </g>
      {/* legs */}
      <polygon points={`${-48 * u},${hip} ${-6 * u},${hip} ${-30 * u},${bootTop} ${-68 * u},${bootTop}`} fill={trouser} {...ink} strokeWidth={LINE.character} />
      <polygon points={`${6 * u},${hip} ${48 * u},${hip} ${68 * u},${bootTop} ${30 * u},${bootTop}`} fill={trouser} {...ink} strokeWidth={LINE.character} />
      {/* tall leather boots */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path
            d={`M ${s * 30 * u} ${bootTop - 6 * u} L ${s * 70 * u} ${bootTop - 6 * u} L ${s * 72 * u} ${-12 * u} Q ${s * 74 * u} ${2 * u} ${s * 56 * u} ${2 * u} L ${s * 22 * u} ${2 * u} Q ${s * 18 * u} ${-8 * u} ${s * 30 * u} ${-14 * u} Z`}
            fill={PAL.boot}
            {...ink}
            strokeWidth={LINE.character}
          />
          <line x1={s * 32 * u} y1={bootTop + 12 * u} x2={s * 70 * u} y2={bootTop + 12 * u} stroke="#7a5a44" strokeWidth={3 * u} />
          <path d={`M ${s * 34 * u} ${bootTop} L ${s * 36 * u} ${-20 * u}`} stroke={PAL.bootShade} strokeWidth={10 * u} opacity={s < 0 ? 0.9 : 0} />
        </g>
      ))}
      <g transform={up}>
      {/* tunic skirt (sways in the wind) */}
      <path
        d={`M ${-72 * u} ${waist} L ${72 * u} ${waist} L ${96 * u + hemSway} ${hem} Q ${hemSway * 0.5} ${hem + 8 * u} ${-96 * u + hemSway} ${hem} Z`}
        fill={outer}
        {...ink}
        strokeWidth={LINE.character}
      />
      <path d={`M ${-72 * u} ${waist} L ${-96 * u + hemSway} ${hem} L ${-40 * u + hemSway} ${hem + 4 * u} L ${-30 * u} ${waist} Z`} fill={outerShade} opacity={0.9} />
      <line x1={8 * u} y1={waist} x2={14 * u + hemSway * 0.8} y2={hem + 4 * u} stroke={INK} strokeWidth={LINE.inner} opacity={0.6} />
      {/* knight tabards hang to the hem */}
      {knight &&
        [-1, 1].map((s) => (
          <path
            key={s}
            d={`M ${s * 14 * u} ${sh} L ${s * 44 * u} ${sh} L ${s * 50 * u + hemSway} ${hem + 30 * u} L ${s * 18 * u + hemSway} ${hem + 30 * u} Z`}
            fill={s < 0 ? PAL.taupeShade : PAL.taupe}
            {...ink}
            strokeWidth={LINE.inner}
          />
        ))}
      {/* torso */}
      <path
        d={`M ${-sw} ${sh + 6 * u - br} Q ${-sw - 6 * u} ${(sh + waist) / 2} ${-72 * u} ${waist} L ${72 * u} ${waist} Q ${sw + 6 * u} ${(sh + waist) / 2} ${sw} ${sh + 6 * u - br} Q 0 ${sh - 10 * u - br} ${-sw} ${sh + 6 * u - br} Z`}
        fill={outer}
        {...ink}
        strokeWidth={LINE.character}
      />
      <path d={`M ${-sw} ${sh + 6 * u} Q ${-sw - 6 * u} ${(sh + waist) / 2} ${-72 * u} ${waist} L ${-44 * u} ${waist} Q ${-56 * u} ${(sh + waist) / 2} ${-sw + 24 * u} ${sh + 10 * u} Z`} fill={outerShade} opacity={0.9} />
      {/* cross-wrap lapels */}
      <path d={`M ${-30 * u} ${sh - 4 * u} L ${16 * u} ${waist + 6 * u} L ${-4 * u} ${waist + 6 * u} L ${-48 * u} ${sh} Z`} fill={knight ? PAL.ivoryShade : "#c7b69c"} {...ink} strokeWidth={LINE.inner} />
      <path d={`M ${30 * u} ${sh - 4 * u} L ${-6 * u} ${waist - 40 * u} L ${10 * u} ${waist - 36 * u} L ${48 * u} ${sh} Z`} fill={knight ? "#ddd3bd" : "#d0c0a6"} {...ink} strokeWidth={LINE.inner} />
      <path d={`M ${-14 * u} ${sh - 6 * u} L ${14 * u} ${sh - 6 * u} L 0 ${sh + 30 * u} Z`} fill={PAL.skinShade} {...ink} strokeWidth={LINE.inner} />
      {knight &&
        [-1, 1].map((s) => (
          <path key={`tb${s}`} d={`M ${s * 16 * u} ${sh - 2 * u} L ${s * 46 * u} ${sh} L ${s * 46 * u} ${waist} L ${s * 22 * u} ${waist} Z`} fill={s < 0 ? PAL.taupeShade : PAL.taupe} {...ink} strokeWidth={LINE.inner} />
        ))}
      {/* umber obi + brass buckle + four pouches */}
      <rect x={-76 * u} y={waist - 24 * u} width={152 * u} height={40 * u} rx={5 * u} fill={PAL.umber} {...ink} strokeWidth={LINE.character} />
      <rect x={-76 * u} y={waist - 4 * u} width={152 * u} height={20 * u} fill={PAL.umberShade} opacity={0.6} />
      <rect x={-13 * u} y={waist - 16 * u} width={26 * u} height={22 * u} rx={3 * u} fill={PAL.brass} {...ink} strokeWidth={LINE.inner} />
      <rect x={-6 * u} y={waist - 10 * u} width={12 * u} height={10 * u} fill={PAL.umber} />
      {[-58, -34, 22, 46].map((px) => (
        <rect key={px} x={px * u} y={waist + 14 * u} width={14 * u} height={22 * u} rx={3 * u} fill="#6e4d3c" {...ink} strokeWidth={LINE.inner} />
      ))}
      {/* knight cloak front edges, draped open over the shoulders */}
      {knight &&
        [-1, 1].map((s) => (
          <path
            key={`cf${s}`}
            d={`M ${s * (sw - 22 * u)} ${sh - 6 * u} Q ${s * (sw + 14 * u)} ${sh} ${s * (sw + 18 * u)} ${sh + 40 * u} L ${s * (sw + 30 * u) - (s < 0 ? flare : flare * 0.6)} ${-10 * u} L ${s * (sw - 6 * u) - flare * 0.3} ${-6 * u} Q ${s * (sw - 30 * u)} ${-0.4 * H} ${s * (sw - 22 * u)} ${sh - 6 * u} Z`}
            fill={s < 0 ? PAL.slateShade : PAL.slate}
            {...ink}
            strokeWidth={LINE.character}
          />
        ))}
      {/* arms */}
      <Limb d={aL.d} w={34 * u} fill={sleeve} />
      <Limb d={`M ${(aL.ex + aL.hx * 2) / 3} ${(aL.ey + aL.hy * 2) / 3} L ${aL.hx} ${aL.hy}`} w={30 * u} fill={knight ? "#5a3f30" : PAL.umber} />
      <Hand x={aL.hx} y={aL.hy + 8 * u} r={15 * u} open={openLeftHand} />
      <Limb d={aR.d} w={34 * u} fill={sleeve} />
      <Limb d={`M ${(aR.ex + aR.hx * 2) / 3} ${(aR.ey + aR.hy * 2) / 3} L ${aR.hx} ${aR.hy}`} w={30 * u} fill={knight ? "#5a3f30" : PAL.umber} />
      {saber && <Saber x={aR.hx} y={aR.hy} angle={saber.angle} ignite={saber.ignite} flicker={saber.flicker} length={(saber.length ?? 380) * u} scale={u} />}
      <circle cx={aR.hx} cy={aR.hy} r={16 * u} fill={PAL.skin} {...ink} strokeWidth={LINE.inner} />
      {/* head */}
      <g transform={`rotate(${headTilt} 0 ${neck})`}>
        <Head top={-H} hh={hh} blink={blink} look={look} lookY={lookY} braid={knight ? null : wind * 14 * u + 4 * u} jaw={knight ? 1 : 0} rim={rim} smile={knight ? 0.15 : 0.45} />
      </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// Newborn (bible p.5): chibi, round head ≈ 1:4 swaddled, wide dark eyes with
// two highlights, blush, a tuft at the crown, tiny hand peeking out.
export const Baby: React.FC<{ breathe: number; blink: number; glint: number; look?: number }> = ({
  breathe,
  blink,
  glint,
  look = 0,
}) => {
  const s = 1 + breathe * 0.018;
  const open = Math.max(0.08, 1 - blink);
  const w = LINE.chibi;
  return (
    <g>
      {/* swaddle */}
      <g transform={`scale(${s} ${1 + breathe * 0.03})`}>
        <ellipse cx={0} cy={120} rx={78} ry={128} fill={PAL.cream} {...ink} strokeWidth={w} />
        <path d="M -70 70 Q 0 120 74 40 L 70 110 Q -10 170 -74 140 Z" fill="#e6dccb" {...ink} strokeWidth={3} />
        <path d="M -60 190 Q 10 150 66 175" fill="none" stroke="#cdbfa8" strokeWidth={4} strokeLinecap="round" />
        <path d="M 20 0 Q 70 80 30 230" fill="none" stroke="#d8ccb6" strokeWidth={18} opacity={0.7} />
        <ellipse cx={-30} cy={60} rx={20} ry={16} fill={PAL.skin} {...ink} strokeWidth={3.5} />
      </g>
      {/* head */}
      <g transform={`translate(0 ${-breathe * 1.5})`}>
        <ellipse cx={-64} cy={-6} rx={14} ry={18} fill={PAL.skin} {...ink} strokeWidth={4} />
        <circle cx={0} cy={-8} r={66} fill={PAL.skin} {...ink} strokeWidth={w} />
        <path d="M -60 10 Q -50 50 -10 58 Q -46 40 -54 0 Z" fill={PAL.skinShade} opacity={0.6} />
        <path d="M 58 -30 Q 70 10 40 46" fill="none" stroke="#ffd59a" strokeWidth={4} opacity={0.9} />
        {/* hair tuft */}
        <path d="M -52 -40 Q -40 -82 6 -76 Q 46 -72 56 -40 Q 30 -58 4 -52 Q -20 -60 -52 -40 Z" fill={PAL.hair} {...ink} strokeWidth={4} />
        <path d="M 0 -76 Q 12 -98 26 -90" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <path d="M 0 -76 Q 12 -98 26 -90" fill="none" stroke={PAL.hair} strokeWidth={3} strokeLinecap="round" />
        {/* blush */}
        <ellipse cx={-38} cy={22} rx={13} ry={7} fill="#e08a7a" opacity={0.55} />
        <ellipse cx={40} cy={22} rx={13} ry={7} fill="#e08a7a" opacity={0.55} />
        {/* big dot eyes, two highlights */}
        {[-1, 1].map((e) => (
          <g key={e} transform={`translate(${e * 24} ${0}) scale(1 ${open})`}>
            <circle r={15} fill="#fffaf2" {...ink} strokeWidth={3.5} />
            <circle cx={look * 3} cy={-1} r={11} fill="#2b1a12" />
            <circle cx={look * 3 + 4} cy={-5} r={4.5} fill="#fff" />
            <circle cx={look * 3 - 4} cy={4} r={2} fill="#fff" />
          </g>
        ))}
        <path d="M -9 36 Q 0 43 9 36" fill="none" stroke="#7a3a2c" strokeWidth={3.5} strokeLinecap="round" />
        {/* golden eye highlight before the whip (bible: shot 01 out-point) */}
        {glint > 0 && (
          <g transform={`translate(30 -6) scale(${glint})`} opacity={glint}>
            <circle r={36} fill="#ffe6a3" opacity={0.55} style={{ filter: "blur(8px)" }} />
            <path d="M 0 -40 L 6 -6 L 40 0 L 6 6 L 0 40 L -6 6 L -40 0 L -6 -6 Z" fill="#fff6d6" />
          </g>
        )}
      </g>
    </g>
  );
};
