import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import { follow, idle, overlap, squash } from "../kit/Physics";
import { INK, LINE, SKIN } from "../theme";

// Chibi "you" for the prologue (baby -> kid). v2, rebuilt after a
// side-by-side with the reference frames (Master Chief playground, Kratos
// nursery, Ghost thumbnail):
//
//   baby: head = 50 % of height, chunky round torso, capsule limbs, diaper
//   kid : head = 45 % of height (v1 was 36 %: too leggy), body 30 %,
//         legs ≈ 12 %, big white oval shoes
//   hair: a SEPARATE outlined shape that sits OUTSIDE the skull (spikes,
//         fringe, cowlick). v1 clipped hair inside the head, which read as a
//         cap and was the biggest difference from the reference.
//   eyes: ≈15 % of head radius, brown iris + 2 white highlights, set on the
//         head's horizontal centre line; small nose dot; blush; freckles opt.
//   line: 7 px @1080p (chibis are drawn thicker than adults: 4.5 vs 3 px @720p)
//   shade: soft, low-contrast (day) crescent away from the light + a faint
//         highlight; rim light only in night/fire scenes.

export type Expression = "happy" | "grin" | "neutral" | "angry" | "shock" | "sad" | "ko";
export type HairStyle = "spiky" | "short" | "cowlick" | "bald" | "puffs";
export type Pose = "idle" | "wave" | "cheer" | "fist" | "point";

export const Chibi: React.FC<{
  x: number;
  y: number; // feet position
  age: "baby" | "kid";
  height?: number; // px on screen
  skin?: keyof typeof SKIN;
  hair?: string;
  hairStyle?: HairStyle;
  shirt?: string;
  stripe?: string; // waist band colour (kid)
  pants?: string;
  expression?: Expression;
  pose?: Pose;
  rim?: string | null; // rim light colour, null = none (day scenes)
  lightFrom?: "left" | "right";
  flip?: boolean;
  freckles?: boolean;
  rotate?: number; // whole-body rotation (tumbles), degrees, around hips
  landAt?: number; // frame of a landing/pop for squash & stretch
  seed?: number;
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
  expression = "neutral",
  pose = "idle",
  rim = null,
  lightFrom = "left",
  flip = false,
  freckles = false,
  rotate = 0,
  landAt,
  seed = 0,
}) => {
  const frame = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  const s = SKIN[skin];
  const baby = age === "baby";
  const style: HairStyle = hairStyle ?? (baby ? "cowlick" : "short");
  const { breathe, sway, blink } = idle(frame, seed);

  // ---- model units: total height 400, feet at y = 0 ----
  const R = baby ? 100 : 90; // head radius -> 50 % / 45 %
  const headCY = -400 + R;
  const bodyTop = headCY + R - 14;
  const bodyH = baby ? 140 : 118;
  const bodyW = baby ? 150 : 112;
  const legTop = bodyTop + bodyH - 14;
  const legBottom = -14;
  const lw = LINE.chibi * (400 / height);
  const lwi = LINE.inner * 1.3 * (400 / height);
  const lit = lightFrom === "left" ? -1 : 1;

  // ---- physics: head sways, hair & arms follow with lag ----
  const headRot = (f: number) => Math.sin((f + seed * 7) / 40) * 2.2 + (pose === "cheer" ? Math.sin(f / 6) * 3 : 0);
  const hairLag = overlap(frame, headRot, 1.8);
  const waveDriver = (f: number) =>
    pose === "wave" ? Math.sin(f / 4) * 28 : pose === "cheer" ? Math.sin(f / 6) * 12 : Math.sin(f / 18) * 4;
  const armL = follow(frame, waveDriver, { stiffness: 0.3, damping: 0.6 });
  const [sqx, sqy] = landAt !== undefined ? squash(frame, landAt) : [1, 1];

  const shoulderY = bodyTop + 26;
  const armLen = baby ? 62 : 74;
  const armRot = (side: -1 | 1) => {
    // side -1 = screen-left arm
    if (pose === "wave" && side === 1) return -150 + armL;
    if (pose === "cheer") return -side * (150 + armL * 0.5);
    if (pose === "fist" && side === -1) return 160 + armL * 0.3;
    if (pose === "point" && side === 1) return -95;
    // rotate(+θ) swings a hanging arm toward screen-left, so negate per side
    return -side * (14 + armL);
  };

  // ---- face ----
  const eyeY = headCY + R * 0.1;
  const eyeDX = R * 0.4;
  const eyeR = R * 0.15;
  const eye = (ex: number) => {
    if (expression === "happy" || expression === "grin") {
      return (
        <path
          key={ex}
          d={`M ${ex - eyeR} ${eyeY + 3} Q ${ex} ${eyeY - eyeR * 1.5} ${ex + eyeR} ${eyeY + 3}`}
          stroke={INK}
          strokeWidth={lwi * 1.5}
          fill="none"
          strokeLinecap="round"
        />
      );
    }
    if (expression === "ko") {
      const k = eyeR * 0.9;
      return (
        <g key={ex} stroke={INK} strokeWidth={lwi * 1.4} strokeLinecap="round">
          <line x1={ex - k} y1={eyeY - k} x2={ex + k} y2={eyeY + k} />
          <line x1={ex + k} y1={eyeY - k} x2={ex - k} y2={eyeY + k} />
        </g>
      );
    }
    const r = expression === "shock" ? eyeR * 1.3 : eyeR;
    return (
      <g key={ex} transform={`translate(${ex} ${eyeY}) scale(1 ${blink})`}>
        <ellipse rx={r} ry={r * 1.12} fill="#2a1a12" />
        <ellipse rx={r * 0.72} ry={r * 0.8} cy={r * 0.15} fill="#6b3f22" />
        <circle cx={-r * 0.32} cy={-r * 0.38} r={r * 0.36} fill="white" />
        <circle cx={r * 0.34} cy={r * 0.36} r={r * 0.16} fill="white" />
      </g>
    );
  };
  const browY = eyeY - eyeR * 2.1;
  const brows =
    expression === "angry" ? (
      <g stroke={INK} strokeWidth={lwi * 1.9} strokeLinecap="round">
        <line x1={-eyeDX - eyeR * 1.3} y1={browY - 8} x2={-eyeDX + eyeR * 1.2} y2={browY + 8} />
        <line x1={eyeDX + eyeR * 1.3} y1={browY - 8} x2={eyeDX - eyeR * 1.2} y2={browY + 8} />
      </g>
    ) : expression === "sad" ? (
      <g stroke={INK} strokeWidth={lwi * 1.5} strokeLinecap="round">
        <line x1={-eyeDX - eyeR} y1={browY + 4} x2={-eyeDX + eyeR} y2={browY - 6} />
        <line x1={eyeDX + eyeR} y1={browY + 4} x2={eyeDX - eyeR} y2={browY - 6} />
      </g>
    ) : expression === "neutral" || expression === "shock" ? (
      <g stroke={INK} strokeWidth={lwi * 1.3} strokeLinecap="round">
        <line x1={-eyeDX - eyeR} y1={browY - 4} x2={-eyeDX + eyeR} y2={browY - 4} />
        <line x1={eyeDX + eyeR} y1={browY - 4} x2={eyeDX - eyeR} y2={browY - 4} />
      </g>
    ) : null;
  const mouthY = headCY + R * 0.52;
  const mouth = (() => {
    switch (expression) {
      case "grin":
        return (
          <g>
            <path d={`M -26 ${mouthY - 8} Q 0 ${mouthY + 26} 26 ${mouthY - 8} Z`} fill="#7a2a22" stroke={INK} strokeWidth={lwi} strokeLinejoin="round" />
            <rect x={-11} y={mouthY - 8} width={9} height={11} fill="white" stroke={INK} strokeWidth={lwi * 0.5} />
            <rect x={2} y={mouthY - 8} width={9} height={11} fill="white" stroke={INK} strokeWidth={lwi * 0.5} />
          </g>
        );
      case "happy":
        return <path d={`M -14 ${mouthY - 3} Q 0 ${mouthY + 12} 14 ${mouthY - 3}`} stroke={INK} strokeWidth={lwi * 1.1} fill="none" strokeLinecap="round" />;
      case "angry":
      case "sad":
        return <path d={`M -11 ${mouthY + 6} Q 0 ${mouthY - 5} 11 ${mouthY + 6}`} stroke={INK} strokeWidth={lwi * 1.1} fill="none" strokeLinecap="round" />;
      case "shock":
        return <ellipse cx={0} cy={mouthY + 4} rx={10} ry={14} fill="#5a1f1a" stroke={INK} strokeWidth={lwi} />;
      case "ko":
        return <path d={`M -14 ${mouthY + 2} q 7 -6 14 0 q 7 6 14 0`} stroke={INK} strokeWidth={lwi} fill="none" strokeLinecap="round" />;
      default:
        return <path d={`M -6 ${mouthY} Q 0 ${mouthY + 4} 6 ${mouthY}`} stroke={INK} strokeWidth={lwi} fill="none" strokeLinecap="round" />;
    }
  })();

  // ---- hair: outlined shape outside the skull ----
  const polar = (deg: number, r: number) => {
    const a = (deg * Math.PI) / 180;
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
        pts.push(polar(deg, spike ? R * 1.32 : R * 1.06));
      }
      // fringe: zig-zag across the forehead from right to left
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
    // short / cowlick: smooth cap slightly bigger than the skull, hairline
    // dips at the temples
    // large-arc flag = 1: the arc over the crown is the long one
    return `M ${polar(190, R * 1.0)} A ${R * 1.05} ${R * 1.05} 0 1 1 ${polar(-10, R * 1.0)} C ${R * 0.85} ${headCY - R * 0.15} ${R * 0.7} ${headCY - R * 0.5} ${R * 0.35} ${headCY - R * 0.52} C ${R * 0.1} ${headCY - R * 0.36} ${-R * 0.25} ${headCY - R * 0.58} ${-R * 0.55} ${headCY - R * 0.45} C ${-R * 0.8} ${headCY - R * 0.4} ${-R * 0.9} ${headCY - R * 0.1} ${polar(190, R * 1.0)} Z`;
  })();

  const scale = height / 400;
  const shadeOpacity = rim ? 0.75 : 0.45;

  const Arm = ({ side }: { side: -1 | 1 }) => (
    <g transform={`rotate(${armRot(side)} ${side * bodyW * 0.4} ${shoulderY})`}>
      <rect
        x={side * bodyW * 0.4 - 17}
        y={shoulderY - 10}
        width={34}
        height={armLen}
        rx={17}
        fill={baby ? s.base : shirt}
        stroke={INK}
        strokeWidth={lwi * 1.2}
      />
      <circle cx={side * bodyW * 0.4} cy={shoulderY + armLen - 6} r={baby ? 22 : 19} fill={s.base} stroke={INK} strokeWidth={lwi * 1.2} />
    </g>
  );

  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
      <defs>
        <clipPath id={`head${id}`}>
          <circle cx={0} cy={headCY} r={R} />
        </clipPath>
        <clipPath id={`body${id}`}>
          <rect x={-bodyW / 2} y={bodyTop} width={bodyW} height={bodyH} rx={baby ? 70 : 30} />
        </clipPath>
      </defs>
      <ellipse cx={x} cy={y + 4} rx={bodyW * 0.85 * scale} ry={12 * scale} fill="rgba(0,0,0,0.22)" />
      <g
        transform={`translate(${x} ${y}) rotate(${rotate} 0 ${-160 * scale}) scale(${(flip ? -scale : scale) * sqx} ${scale * sqy})`}
      >
        {/* legs + shoes */}
        {[-1, 1].map((side) => (
          <g key={side}>
            <rect
              x={side * bodyW * 0.2 - 15}
              y={legTop}
              width={30}
              height={legBottom - legTop}
              rx={baby ? 15 : 4}
              fill={baby ? s.base : pants}
              stroke={INK}
              strokeWidth={lwi * 1.2}
            />
            <ellipse
              cx={side * bodyW * 0.22 + side * 4}
              cy={-14}
              rx={baby ? 24 : 30}
              ry={baby ? 18 : 17}
              fill={baby ? s.base : "#ffffff"}
              stroke={INK}
              strokeWidth={lw * 0.8}
            />
          </g>
        ))}
        {/* back arm */}
        <Arm side={-1} />
        {/* torso with breathing */}
        <g transform={`translate(0 ${bodyTop + bodyH}) scale(1 ${breathe}) translate(0 ${-(bodyTop + bodyH)})`}>
          <rect x={-bodyW / 2} y={bodyTop} width={bodyW} height={bodyH} rx={baby ? 70 : 30} fill={baby ? s.base : shirt} />
          <g clipPath={`url(#body${id})`}>
            {baby ? (
              <path
                d={`M ${-bodyW / 2} ${bodyTop + bodyH - 48} Q 0 ${bodyTop + bodyH - 20} ${bodyW / 2} ${bodyTop + bodyH - 48} L ${bodyW / 2} ${bodyTop + bodyH + 10} L ${-bodyW / 2} ${bodyTop + bodyH + 10} Z`}
                fill="#f6f2ea"
                stroke={INK}
                strokeWidth={lwi}
              />
            ) : (
              <>
                {/* white waist band + belt with buckle, as on the reference kids */}
                <rect x={-bodyW} y={bodyTop + bodyH - 52} width={bodyW * 2} height={18} fill={stripe} />
                <rect x={-bodyW} y={bodyTop + bodyH - 34} width={bodyW * 2} height={40} fill={pants} />
                <rect x={-bodyW} y={bodyTop + bodyH - 34} width={bodyW * 2} height={4} fill={INK} opacity={0.5} />
              </>
            )}
            {/* cel shade away from the light */}
            <rect x={lit === -1 ? bodyW * 0.14 : -bodyW} y={bodyTop} width={bodyW} height={bodyH} fill="rgba(30,20,60,0.22)" />
          </g>
          {!baby && (
            <rect x={-13} y={bodyTop + bodyH - 34} width={26} height={22} rx={3} fill="none" stroke="#e8d27a" strokeWidth={5} />
          )}
          {baby && <circle cx={0} cy={bodyTop + bodyH * 0.5} r={3} fill={s.shade} />}
          <rect x={-bodyW / 2} y={bodyTop} width={bodyW} height={bodyH} rx={baby ? 70 : 30} fill="none" stroke={INK} strokeWidth={lw} />
        </g>
        {/* front arm */}
        <Arm side={1} />
        {/* head */}
        <g transform={`rotate(${headRot(frame) + sway * 0.3} 0 ${headCY + R})`}>
          {[-1, 1].map((side) => (
            <circle key={side} cx={side * R * 0.97} cy={headCY + R * 0.1} r={R * 0.19} fill={s.base} stroke={INK} strokeWidth={lwi * 1.2} />
          ))}
          <circle cx={0} cy={headCY} r={R} fill={s.base} />
          <g clipPath={`url(#head${id})`}>
            <circle cx={0} cy={headCY} r={R} fill={s.shade} opacity={shadeOpacity} />
            <circle cx={lit * R * 0.2} cy={headCY - R * 0.1} r={R * 0.97} fill={s.base} />
            <ellipse cx={lit * R * 0.42} cy={headCY - R * 0.5} rx={R * 0.32} ry={R * 0.16} fill="white" opacity={0.18} />
            {rim && <circle cx={lit * R * 0.08} cy={headCY} r={R} fill="none" stroke={rim} strokeWidth={R * 0.07} opacity={0.6} />}
          </g>
          <circle cx={0} cy={headCY} r={R} fill="none" stroke={INK} strokeWidth={lw} />
          {/* hair (outside the skull, follows head with lag) */}
          {hairPath && (
            <g transform={`rotate(${hairLag} 0 ${headCY})`}>
              <path d={hairPath} fill={hair} stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
              <path
                d={`M ${-R * 0.35} ${headCY - R * 0.75} q ${R * 0.25} -${R * 0.1} ${R * 0.45} 0`}
                stroke="white"
                strokeOpacity={0.25}
                strokeWidth={lwi * 1.6}
                fill="none"
                strokeLinecap="round"
              />
              {style === "cowlick" && (
                <path
                  d={`M -4 ${headCY - R * 1.02} q 10 -34 38 -16 q -18 -2 -24 18`}
                  fill={hair}
                  stroke={INK}
                  strokeWidth={lwi * 1.2}
                  strokeLinejoin="round"
                />
              )}
            </g>
          )}
          {/* blush, freckles, nose */}
          {[-1, 1].map((side) => (
            <ellipse key={side} cx={side * eyeDX * 1.38} cy={eyeY + eyeR * 2.1} rx={R * 0.16} ry={R * 0.09} fill="#ff7a86" opacity={0.5} />
          ))}
          {freckles &&
            [-1, 1].map((side) =>
              [0, 1, 2].map((k) => (
                <circle key={`${side}${k}`} cx={side * (eyeDX * 0.9 + k * 9)} cy={eyeY + eyeR * 1.7 + (k % 2) * 6} r={2.6} fill="#a0583a" />
              )),
            )}
          <path d={`M -4 ${headCY + R * 0.32} q 4 4 8 0`} stroke={s.shade} strokeWidth={lwi} fill="none" strokeLinecap="round" />
          {brows}
          {eye(-eyeDX)}
          {eye(eyeDX)}
          {mouth}
        </g>
      </g>
    </svg>
  );
};
