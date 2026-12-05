import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import { INK, LINE, SHADE, SKIN } from "../theme";

// Childhood version of "you": the format starts every life as a chibi
// baby, then a chibi kid, and only switches to the semi-realistic adult
// design when the character grows up ("Years pass, and the cute kid? Gone.").
//
// Proportions measured from reference frames:
//   baby: head ≈ 50% of total height (2 heads tall), arms are stubs
//   kid : head ≈ 36% of total height (≈2.8 heads tall), short legs
// Face: eyes sit on the horizontal centre line of the head, spaced ~0.55 r
// apart; pink blush ellipses just below and outside the eyes; tiny "v"
// or arc mouth. One cel-shade crescent on the side away from the light,
// plus a coloured rim (back) light on the shadow edge.

export type Expression = "happy" | "neutral" | "angry" | "shock" | "sad";

export const Chibi: React.FC<{
  x: number;
  y: number; // feet position
  age: "baby" | "kid";
  height?: number; // px on screen
  skin?: keyof typeof SKIN;
  hair?: string;
  shirt?: string;
  pants?: string;
  expression?: Expression;
  rim?: string; // rim light colour
  lightFrom?: "left" | "right";
  flip?: boolean;
  wave?: boolean;
}> = ({
  x,
  y,
  age,
  height = 420,
  skin = "light",
  hair = "#2b1d16",
  shirt = "#4f86c6",
  pants = "#5a4030",
  expression = "neutral",
  rim = "#ffffff",
  lightFrom = "left",
  flip = false,
  wave = false,
}) => {
  const frame = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  const s = SKIN[skin];
  const baby = age === "baby";
  // Model units: total height 400
  const R = baby ? 100 : 72; // head radius
  const headCY = -400 + R;
  const bodyTop = headCY + R - 8;
  const bodyH = baby ? 150 : 120;
  // legs run from just inside the body bottom down to the feet line
  const legTop = bodyTop + bodyH - 12;
  const legH = -6 - legTop;
  const bodyW = baby ? 120 : 96;

  const breathe = 1 + 0.015 * Math.sin(frame / 10);
  const bob = Math.sin(frame / 15) * 2;
  const blink = frame % 95 < 4 ? 0.12 : 1;
  const lw = LINE.character * (400 / height);
  const lwi = LINE.inner * (400 / height);
  const lit = lightFrom === "left" ? -1 : 1;
  const armSwing = wave ? Math.sin(frame / 4) * 25 : Math.sin(frame / 18) * 4;

  const eyeY = headCY + R * 0.12;
  const eyeDX = R * 0.42;
  const eyeR = R * 0.13;

  const eye = (ex: number) => {
    if (expression === "happy") {
      return (
        <path
          key={ex}
          d={`M ${ex - eyeR} ${eyeY + 2} Q ${ex} ${eyeY - eyeR * 1.4} ${ex + eyeR} ${eyeY + 2}`}
          stroke={INK}
          strokeWidth={lwi * 1.4}
          fill="none"
          strokeLinecap="round"
        />
      );
    }
    const r = expression === "shock" ? eyeR * 1.35 : eyeR;
    return (
      <g key={ex} transform={`translate(${ex} ${eyeY}) scale(1 ${blink})`}>
        <ellipse rx={r} ry={r * 1.1} fill="#3a2418" stroke={INK} strokeWidth={lwi * 0.6} />
        <circle cx={-r * 0.35} cy={-r * 0.4} r={r * 0.38} fill="white" />
        <circle cx={r * 0.35} cy={r * 0.35} r={r * 0.15} fill="white" />
      </g>
    );
  };

  const brows =
    expression === "angry" ? (
      <g stroke={INK} strokeWidth={lwi * 1.5} strokeLinecap="round">
        <line x1={-eyeDX - eyeR * 1.4} y1={eyeY - eyeR * 2.4} x2={-eyeDX + eyeR * 1.2} y2={eyeY - eyeR * 1.5} />
        <line x1={eyeDX + eyeR * 1.4} y1={eyeY - eyeR * 2.4} x2={eyeDX - eyeR * 1.2} y2={eyeY - eyeR * 1.5} />
      </g>
    ) : expression === "sad" ? (
      <g stroke={INK} strokeWidth={lwi * 1.2} strokeLinecap="round">
        <line x1={-eyeDX - eyeR} y1={eyeY - eyeR * 1.6} x2={-eyeDX + eyeR} y2={eyeY - eyeR * 2.3} />
        <line x1={eyeDX + eyeR} y1={eyeY - eyeR * 1.6} x2={eyeDX - eyeR} y2={eyeY - eyeR * 2.3} />
      </g>
    ) : null;

  const mouthY = headCY + R * 0.5;
  const mouth =
    expression === "happy" ? (
      <path d={`M -14 ${mouthY - 4} Q 0 ${mouthY + 14} 14 ${mouthY - 4}`} stroke={INK} strokeWidth={lwi} fill="#a4483c" strokeLinecap="round" />
    ) : expression === "angry" || expression === "sad" ? (
      <path d={`M -12 ${mouthY + 6} Q 0 ${mouthY - 6} 12 ${mouthY + 6}`} stroke={INK} strokeWidth={lwi} fill="none" strokeLinecap="round" />
    ) : expression === "shock" ? (
      <ellipse cx={0} cy={mouthY + 4} rx={9} ry={13} fill="#5a1f1a" stroke={INK} strokeWidth={lwi} />
    ) : (
      <path d={`M -6 ${mouthY} Q 0 ${mouthY + 5} 6 ${mouthY}`} stroke={INK} strokeWidth={lwi} fill="none" strokeLinecap="round" />
    );

  const scale = height / 400;
  return (
    <svg
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
      width={1}
      height={1}
    >
      <defs>
        <clipPath id={`head${id}`}>
          <circle cx={0} cy={headCY} r={R} />
        </clipPath>
        <clipPath id={`body${id}`}>
          <rect x={-bodyW / 2} y={bodyTop} width={bodyW} height={bodyH} rx={baby ? 50 : 26} />
        </clipPath>
      </defs>
      <g transform={`translate(${x} ${y + bob}) scale(${flip ? -scale : scale} ${scale})`}>
        {/* contact shadow */}
        <ellipse cx={0} cy={4} rx={bodyW * 0.75} ry={12} fill="rgba(0,0,0,0.25)" />
        {/* legs */}
        {[-1, 1].map((side) => (
          <g key={side}>
            <rect
              x={side * bodyW * 0.22 - 13}
              y={legTop}
              width={26}
              height={legH}
              fill={baby ? s.base : pants}
              stroke={INK}
              strokeWidth={lwi}
            />
            <ellipse
              cx={side * bodyW * 0.22}
              cy={-6}
              rx={baby ? 20 : 24}
              ry={baby ? 14 : 13}
              fill={baby ? s.base : "#f4f1ea"}
              stroke={INK}
              strokeWidth={lw * 0.8}
            />
          </g>
        ))}
        {/* body with breathing */}
        <g transform={`translate(0 ${bodyTop + bodyH}) scale(1 ${breathe}) translate(0 ${-(bodyTop + bodyH)})`}>
          {/* arms */}
          {[-1, 1].map((side) => {
            const rot = side === 1 && wave ? -120 + armSwing : side * (12 + armSwing);
            return (
              <g key={side} transform={`rotate(${rot} ${side * bodyW * 0.42} ${bodyTop + 22})`}>
                <rect
                  x={side * bodyW * 0.42 - 15}
                  y={bodyTop + 10}
                  width={30}
                  height={baby ? 60 : 82}
                  rx={15}
                  fill={shirt}
                  stroke={INK}
                  strokeWidth={lwi}
                />
                <circle
                  cx={side * bodyW * 0.42}
                  cy={bodyTop + (baby ? 72 : 96)}
                  r={17}
                  fill={s.base}
                  stroke={INK}
                  strokeWidth={lwi}
                />
              </g>
            );
          })}
          <rect
            x={-bodyW / 2}
            y={bodyTop}
            width={bodyW}
            height={bodyH}
            rx={baby ? 50 : 26}
            fill={shirt}
            stroke={INK}
            strokeWidth={lw}
          />
          {/* cel shade on body */}
          <g clipPath={`url(#body${id})`}>
            <rect x={lit === -1 ? bodyW * 0.12 : -bodyW} y={bodyTop} width={bodyW} height={bodyH} fill={SHADE} />
          </g>
          {!baby && (
            <rect x={-bodyW / 2} y={bodyTop + bodyH - 34} width={bodyW} height={14} fill={pants} stroke={INK} strokeWidth={lwi * 0.8} />
          )}
          {baby && (
            <path
              d={`M ${-bodyW / 2 + 8} ${bodyTop + bodyH - 40} Q 0 ${bodyTop + bodyH + 10} ${bodyW / 2 - 8} ${bodyTop + bodyH - 40}`}
              fill="#f4f1ea"
              stroke={INK}
              strokeWidth={lwi}
            />
          )}
        </g>
        {/* head */}
        <g transform={`rotate(${Math.sin(frame / 25) * 2} 0 ${headCY + R})`}>
          {[-1, 1].map((side) => (
            <circle key={side} cx={side * R * 0.98} cy={headCY + R * 0.12} r={R * 0.2} fill={s.base} stroke={INK} strokeWidth={lwi} />
          ))}
          <circle cx={0} cy={headCY} r={R} fill={s.base} />
          <g clipPath={`url(#head${id})`}>
            {/* cel shade: fill the head with the shade tone, then cover it with a
                base-colour circle shifted toward the key light -> crescent */}
            <circle cx={0} cy={headCY} r={R} fill={s.shade} />
            <circle cx={lit * R * 0.22} cy={headCY - R * 0.12} r={R * 0.98} fill={s.base} />
            {/* rim (back) light on the shadow edge */}
            <circle cx={lit * R * 0.1} cy={headCY} r={R} fill="none" stroke={rim} strokeWidth={R * 0.12} opacity={0.55} />
            {/* hair cap */}
            <path
              d={`M ${-R * 1.1} ${headCY - R * 0.15} Q ${-R * 0.6} ${headCY - R * 0.55} ${-R * 0.1} ${headCY - R * 0.4} Q ${R * 0.2} ${headCY - R * 0.62} ${R * 0.45} ${headCY - R * 0.38} Q ${R * 0.8} ${headCY - R * 0.5} ${R * 1.1} ${headCY - R * 0.1} L ${R * 1.1} ${headCY - R * 1.2} L ${-R * 1.1} ${headCY - R * 1.2} Z`}
              fill={hair}
            />
          </g>
          <circle cx={0} cy={headCY} r={R} fill="none" stroke={INK} strokeWidth={lw} />
          {/* baby cowlick */}
          {baby && (
            <path d={`M -6 ${headCY - R} q 14 -26 30 -8`} stroke={INK} strokeWidth={lwi * 1.3} fill={hair} strokeLinecap="round" />
          )}
          {/* blush */}
          {[-1, 1].map((side) => (
            <ellipse key={side} cx={side * eyeDX * 1.35} cy={eyeY + eyeR * 2} rx={R * 0.17} ry={R * 0.1} fill="#ff7f8a" opacity={0.45} />
          ))}
          {brows}
          {eye(-eyeDX)}
          {eye(eyeDX)}
          {mouth}
        </g>
      </g>
    </svg>
  );
};
