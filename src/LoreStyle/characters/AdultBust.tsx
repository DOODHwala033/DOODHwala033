import React, { useId } from "react";
import { random, useCurrentFrame } from "remotion";
import { INK, LINE, SHADE, SKIN } from "../theme";

// Grown-up version of a character, framed as a bust (chest up). This is the
// most common shot in the references: character centred or on a third,
// head top at ~30-35% of frame height, shoulders cut by the bottom edge.
//
// Look: semi-realistic proportions (head ≈ 1/7 of full body), angular jaw,
// small almond eyes with a coloured iris, heavy brows, one cel-shade tone
// (not a gradient) on the side away from the key light, a thin warm rim
// (back) light on the shadow-side silhouette, warm near-black outline ~5.5 px @1080p.
// Characters are "puppets": separate head / jaw / eyes / body layers that
// get small idle motion (breathing, blinks, talking jaw, tiny head tilt).

export const AdultBust: React.FC<{
  x: number; // centre of neck at shoulder line
  y: number;
  scale?: number; // 1 = head about 300 px tall
  skin?: keyof typeof SKIN;
  hair?: string;
  jacket?: string;
  shirt?: string;
  rim?: string;
  lightFrom?: "left" | "right";
  talking?: boolean;
  beard?: boolean;
  hat?: string; // beret colour, optional
  seed?: string;
}> = ({
  x,
  y,
  scale = 1,
  skin = "tan",
  hair = "#2b1d16",
  jacket = "#56603a",
  shirt = "#4a5232",
  rim = "#ffb347",
  lightFrom = "left",
  talking = false,
  beard = false,
  hat,
  seed = "a",
}) => {
  const frame = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  const s = SKIN[skin];
  const lw = LINE.character / scale;
  const lwi = LINE.inner / scale;
  const lit = lightFrom === "left" ? -1 : 1;
  const breathe = Math.sin(frame / 22) * 3;
  const tilt = Math.sin(frame / 40) * 1.2;
  const blink = (frame + Math.floor(random(seed) * 60)) % 110 < 4 ? 0.1 : 1;
  // Jaw flap: 3 mouth shapes switched every 3 frames, like simple lip-sync
  const mouthOpen = talking ? [0, 6, 12, 4, 9, 0][Math.floor(frame / 3) % 6] : 0;

  const face =
    "M -88 -250 C -96 -170 -92 -110 -78 -70 C -62 -30 -30 0 0 4 C 30 0 62 -30 78 -70 C 92 -110 96 -170 88 -250 C 70 -330 -70 -330 -88 -250 Z";
  const torso =
    "M -250 260 C -250 120 -210 60 -120 40 L -40 20 L 40 20 L 120 40 C 210 60 250 120 250 260 Z";

  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
      <defs>
        <clipPath id={`face${id}`}>
          <path d={face} />
        </clipPath>
        <clipPath id={`torso${id}`}>
          <path d={torso} />
        </clipPath>
        <linearGradient id={`rimMask${id}`} x1={lit === -1 ? "1" : "0"} x2={lit === -1 ? "0" : "1"} y1="0" y2="0">
          <stop offset="0" stopColor="white" />
          <stop offset="0.35" stopColor="black" />
        </linearGradient>
        <mask id={`rim${id}`} maskContentUnits="userSpaceOnUse">
          <rect x={-300} y={-400} width={600} height={700} fill={`url(#rimMask${id})`} />
        </mask>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {/* torso */}
        <g transform={`translate(0 ${breathe * 0.5})`}>
          <path d={torso} fill={jacket} stroke={INK} strokeWidth={lw} />
          <g clipPath={`url(#torso${id})`}>
            <rect x={lit === -1 ? 30 : -300} y={0} width={270} height={300} fill={SHADE} />
            <path d={torso} fill="none" stroke={rim} strokeWidth={14} mask={`url(#rim${id})`} opacity={0.8} />
          </g>
          {/* collar + shirt */}
          <path d="M -70 30 L 0 120 L 70 30 L 40 20 L 0 70 L -40 20 Z" fill={shirt} stroke={INK} strokeWidth={lwi} />
          <path d="M -120 40 L -60 110 L -40 20 M 120 40 L 60 110 L 40 20" fill="none" stroke={INK} strokeWidth={lwi} />
          {/* chest pockets */}
          {[-1, 1].map((sd) => (
            <rect key={sd} x={sd * 130 - 45} y={150} width={90} height={70} rx={6} fill="none" stroke={INK} strokeWidth={lwi * 0.8} />
          ))}
        </g>
        {/* neck */}
        <path d="M -42 -40 L -46 40 Q 0 60 46 40 L 42 -40 Z" fill={s.shade} stroke={INK} strokeWidth={lwi} />
        {/* head */}
        <g transform={`rotate(${tilt} 0 -20) translate(0 ${breathe * 0.3})`}>
          {[-1, 1].map((sd) => (
            <ellipse key={sd} cx={sd * 92} cy={-150} rx={20} ry={34} fill={sd === lit ? s.base : s.shade} stroke={INK} strokeWidth={lwi} />
          ))}
          <path d={face} fill={s.base} />
          <g clipPath={`url(#face${id})`}>
            {/* single cel-shade plane following the cheekbone */}
            <path
              d={lit === -1 ? "M 20 -330 C 40 -220 60 -170 30 -120 C 10 -80 30 -40 10 10 L 200 10 L 200 -330 Z" : "M -20 -330 C -40 -220 -60 -170 -30 -120 C -10 -80 -30 -40 -10 10 L -200 10 L -200 -330 Z"}
              fill={s.shade}
              opacity={0.85}
            />
            {beard && <path d="M -80 -100 C -70 -30 -30 6 0 6 C 30 6 70 -30 80 -100 C 50 -60 -50 -60 -80 -100 Z" fill={hair} opacity={0.85} />}
            {!beard &&
              new Array(26).fill(0).map((_, i) => (
                <circle
                  key={i}
                  cx={(random(`${seed}sx${i}`) - 0.5) * 120}
                  cy={-70 + random(`${seed}sy${i}`) * -40 + 30}
                  r={1.6}
                  fill={INK}
                  opacity={0.35}
                />
              ))}
            <path d={face} fill="none" stroke={rim} strokeWidth={16} mask={`url(#rim${id})`} opacity={0.85} />
          </g>
          {/* hair */}
          {!hat && (
            <path
              d="M -92 -220 C -100 -300 -40 -340 10 -330 C 70 -330 104 -290 92 -220 C 80 -260 60 -270 30 -275 C 0 -262 -40 -268 -70 -262 C -84 -250 -88 -240 -92 -220 Z"
              fill={hair}
              stroke={INK}
              strokeWidth={lwi}
            />
          )}
          {hat && (
            <g>
              <path d="M -100 -250 C -110 -330 30 -360 120 -300 C 130 -280 110 -262 80 -262 L -96 -240 Z" fill={hat} stroke={INK} strokeWidth={lw} />
              <path d="M -100 -250 L 90 -262" stroke={INK} strokeWidth={lwi * 2} />
              <circle cx={60} cy={-285} r={9} fill="#d8b44a" stroke={INK} strokeWidth={lwi * 0.7} />
            </g>
          )}
          <path d={face} fill="none" stroke={INK} strokeWidth={lw} />
          {/* brows: heavy, angled down toward the nose */}
          {[-1, 1].map((sd) => (
            <path
              key={sd}
              d={`M ${sd * 70} -205 Q ${sd * 45} -215 ${sd * 16} -196`}
              stroke={hair}
              strokeWidth={lwi * 3.2}
              strokeLinecap="round"
              fill="none"
            />
          ))}
          {/* eyes */}
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${sd * 42} -178) scale(1 ${blink})`}>
              <path d="M -22 0 Q 0 -12 22 0 Q 0 9 -22 0 Z" fill="#f4efe6" stroke={INK} strokeWidth={lwi * 0.9} />
              <circle cx={sd * -2} cy={-1} r={7} fill="#5b86a8" />
              <circle cx={sd * -2} cy={-1} r={3.5} fill={INK} />
              <path d="M -24 -4 Q 0 -16 24 -4" stroke={INK} strokeWidth={lwi * 1.3} fill="none" />
            </g>
          ))}
          {/* nose: light-side line only, plus nostril tick */}
          <path d={`M ${lit * -4} -170 L ${lit * -10} -118 Q 0 -108 12 -116`} stroke={INK} strokeWidth={lwi} fill="none" strokeLinecap="round" />
          {/* mouth */}
          <path d="M -26 -74 Q 0 -80 26 -74" stroke={INK} strokeWidth={lwi * 1.1} fill="none" strokeLinecap="round" />
          {mouthOpen > 0 && (
            <path d={`M -22 -74 Q 0 ${-74 + mouthOpen * 1.6} 22 -74 Z`} fill="#4a1d18" stroke={INK} strokeWidth={lwi} />
          )}
          <path d="M -18 -58 Q 0 -54 18 -58" stroke={s.shade} strokeWidth={lwi * 1.4} fill="none" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
};
