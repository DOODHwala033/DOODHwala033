import React, { useId } from "react";
import { random, useCurrentFrame } from "remotion";
import { idle, overlap } from "../kit/Physics";
import { INK, LINE, SKIN } from "../theme";

// Adult bust, v2. Rebuilt against the "Vernon" reference still.
// Problems fixed from v1:
//  - torso too narrow: shoulders are now ≈2.9× head width (v1: 2.1×)
//  - flat face: now 3 tones (base / shade plane / highlight on nose bridge,
//    cheekbone, brow ridge) instead of 2
//  - "anime" eyes: now small almond eyes with lid line, crease, coloured iris
//  - no lips, stick nose: lips have colour + upper-lip shadow, nose has a
//    tip, nostrils and a cast shadow
//  - stubble dots -> soft stubble tone on the jaw
//  - clothing: seams, epaulettes, name tape, patch, pocket flaps + buttons
//  - rim light: now a thin (≈5 px) line on the shadow edge, not a 16 px band
//
// Framing helper: `frameBust(height)` returns x/y/scale for the measured
// reference framing (head top at 33 % of frame, head = 36 % of frame height).

const FACE =
  "M -86 -232 C -92 -192 -95 -160 -91 -130 C -89 -100 -84 -76 -75 -58 C -62 -30 -40 -6 -20 0 L 20 0 C 40 -6 62 -30 75 -58 C 84 -76 89 -100 91 -130 C 95 -160 92 -192 86 -232 C 70 -300 -70 -300 -86 -232 Z";
const CROWN = 282; // model units from chin (y=0) to top of skull
const TORSO =
  "M -290 300 C -292 170 -262 96 -168 62 L -58 30 L 58 30 L 168 62 C 262 96 292 170 290 300 Z";

export const frameBust = (frameHeight = 1080, x = 960, headFrac = 0.36, topFrac = 0.33) => {
  const scale = (frameHeight * headFrac) / CROWN;
  return { x, y: frameHeight * topFrac + CROWN * scale, scale };
};

export const AdultBust: React.FC<{
  x: number; // chin x
  y: number; // chin y
  scale?: number;
  skin?: keyof typeof SKIN;
  hair?: string;
  jacket?: string;
  shirt?: string;
  eyes?: string;
  rim?: string;
  lightFrom?: "left" | "right";
  talking?: boolean;
  beard?: "none" | "stubble" | "full";
  hat?: string; // beret colour, optional
  nameTape?: string;
  patch?: boolean;
  expression?: "neutral" | "stern" | "smirk";
  seed?: string;
}> = ({
  x,
  y,
  scale = 1,
  skin = "tan",
  hair = "#2b1d16",
  jacket = "#56603a",
  shirt = "#4a5232",
  eyes = "#5b86a8",
  rim = "#ffb347",
  lightFrom = "left",
  talking = false,
  beard = "stubble",
  hat,
  nameTape,
  patch = true,
  expression = "stern",
  seed = "a",
}) => {
  const frame = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  const s = SKIN[skin];
  const lw = LINE.character / scale;
  const lwi = LINE.inner / scale;
  const lit = lightFrom === "left" ? -1 : 1; // side the key light comes from
  const sh = -lit; // shadow side
  const n = Math.floor(random(seed) * 1000);
  const { breathe, blink } = idle(frame, n);
  const headRot = (f: number) => Math.sin((f + n) / 45) * 1.4;
  const settle = overlap(frame, headRot, 0.6); // torso counter-moves slightly
  // Lip flap: 4 mouth heights cycled every 3 frames, like simple lip-sync
  const mouthOpen = talking ? [0, 7, 12, 4, 10, 2, 8, 0][Math.floor(frame / 3) % 8] : 0;
  const hi = "rgba(255,240,220,0.2)";
  const browTilt = expression === "stern" ? 10 : expression === "smirk" ? 4 : 2;

  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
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
          <rect x={-320} y={-320} width={640} height={640} fill={`url(#rimMask${id})`} />
        </mask>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {/* ---------- torso ---------- */}
        <g transform={`rotate(${settle} 0 300) translate(0 ${(breathe - 1) * 120})`}>
          <path d={TORSO} fill={jacket} />
          <g clipPath={`url(#torso${id})`}>
            {/* shade plane on the shadow side + under the collar */}
            <path d={sh === 1 ? "M 70 30 C 120 120 110 220 150 320 L 320 320 L 320 30 Z" : "M -70 30 C -120 120 -110 220 -150 320 L -320 320 L -320 30 Z"} fill="rgba(25,20,40,0.32)" />
            <path d="M -110 40 Q 0 110 110 40 L 110 20 L -110 20 Z" fill="rgba(25,20,40,0.25)" />
            {/* sleeve seams */}
            {[-1, 1].map((sd) => (
              <path key={sd} d={`M ${sd * 205} 78 C ${sd * 225} 150 ${sd * 232} 230 ${sd * 236} 310`} stroke={INK} strokeWidth={lwi} fill="none" />
            ))}
            {/* fabric folds */}
            {[-1, 1].map((sd) => (
              <path key={`f${sd}`} d={`M ${sd * 150} 250 q ${sd * 20} -30 ${sd * 45} -40`} stroke={INK} strokeWidth={lwi * 0.8} fill="none" opacity={0.7} />
            ))}
            {/* rim light: thin, on the shadow edge */}
            <path d={TORSO} fill="none" stroke={rim} strokeWidth={10} mask={`url(#rim${id})`} opacity={0.9} />
          </g>
          {/* epaulettes */}
          {[-1, 1].map((sd) => (
            <path key={sd} d={`M ${sd * 70} 46 L ${sd * 190} 74 L ${sd * 196} 96 L ${sd * 76} 70 Z`} fill={jacket} stroke={INK} strokeWidth={lwi} strokeLinejoin="round" />
          ))}
          {/* collar */}
          <path d="M -58 30 L -110 44 L -72 120 L -6 74 Z" fill={jacket} stroke={INK} strokeWidth={lwi} strokeLinejoin="round" />
          <path d="M 58 30 L 110 44 L 72 120 L 6 74 Z" fill={jacket} stroke={INK} strokeWidth={lwi} strokeLinejoin="round" />
          <path d="M -50 30 L 0 92 L 50 30 Z" fill={shirt} stroke={INK} strokeWidth={lwi} strokeLinejoin="round" />
          {/* placket + buttons */}
          <line x1={0} y1={92} x2={0} y2={310} stroke={INK} strokeWidth={lwi} />
          {[150, 220, 290].map((by) => (
            <circle key={by} cx={10} cy={by} r={4.5} fill={INK} />
          ))}
          {/* pockets with flaps */}
          {[-1, 1].map((sd) => (
            <g key={sd} stroke={INK} strokeWidth={lwi} fill="none">
              <rect x={sd * 120 - 55} y={200} width={110} height={100} rx={6} fill={jacket} />
              <path d={`M ${sd * 120 - 58} 196 L ${sd * 120 + 58} 196 L ${sd * 120 + 54} 232 L ${sd * 120 - 54} 232 Z`} fill={jacket} />
              <circle cx={sd * 120} cy={220} r={4.5} fill={INK} />
            </g>
          ))}
          {nameTape && (
            <g>
              <rect x={42} y={162} width={140} height={28} fill="rgba(0,0,0,0.12)" stroke={INK} strokeWidth={lwi * 0.7} />
              <text x={112} y={183} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={18} fill={INK} letterSpacing={2}>
                {nameTape}
              </text>
            </g>
          )}
          {patch && (
            <g transform="translate(-232 196) rotate(-8)">
              <rect x={-30} y={-20} width={60} height={40} rx={4} fill="#e9e2d0" stroke={INK} strokeWidth={lwi * 0.8} />
              <rect x={-30} y={-20} width={60} height={13} rx={2} fill="#a8322b" />
              <path d="M -30 0 h 60 M -30 10 h 60" stroke="#a8322b" strokeWidth={3} />
            </g>
          )}
          <path d={TORSO} fill="none" stroke={INK} strokeWidth={lw} />
        </g>

        {/* ---------- neck ---------- */}
        <path d="M -54 -44 L -60 44 Q 0 66 60 44 L 54 -44 Z" fill={s.base} stroke={INK} strokeWidth={lwi} />
        {/* shadow under the jaw + shadow-side of the neck */}
        <path d="M -56 -20 Q 0 30 56 -20 L 56 10 Q 0 50 -56 10 Z" fill={s.shade} />
        <path d={sh === 1 ? "M 20 -44 L 54 -44 L 60 44 L 30 50 Z" : "M -20 -44 L -54 -44 L -60 44 L -30 50 Z"} fill={s.shade} />
        <path d="M -12 10 q 12 10 24 0" stroke={INK} strokeWidth={lwi * 0.8} fill="none" opacity={0.6} />

        {/* ---------- head ---------- */}
        <g transform={`rotate(${headRot(frame)} 0 -20)`}>
          {/* ears with inner detail */}
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <path
                d={`M ${sd * 86} -168 C ${sd * 116} -186 ${sd * 122} -120 ${sd * 88} -104`}
                fill={sd === sh ? s.shade : s.base}
                stroke={INK}
                strokeWidth={lwi}
              />
              <path d={`M ${sd * 94} -160 C ${sd * 110} -160 ${sd * 108} -128 ${sd * 94} -120`} stroke={INK} strokeWidth={lwi * 0.7} fill="none" />
            </g>
          ))}
          <path d={FACE} fill={s.base} />
          <g clipPath={`url(#face${id})`}>
            {/* main shade plane: temple -> cheekbone -> jaw on the shadow side */}
            <path
              d={`M ${sh * 30} -300 C ${sh * 46} -230 ${sh * 64} -175 ${sh * 46} -128 C ${sh * 30} -88 ${sh * 50} -48 ${sh * 18} 10 L ${sh * 200} 10 L ${sh * 200} -300 Z`}
              fill={s.shade}
            />
            {/* eye sockets under the brow ridge */}
            {[-1, 1].map((sd) => (
              <ellipse key={sd} cx={sd * 40} cy={-160} rx={34} ry={14} fill={s.shade} opacity={sd === sh ? 0.9 : 0.55} />
            ))}
            {/* cheekbone + nose-bridge + brow highlights on the lit side */}
            <path d={`M ${lit * 30} -132 C ${lit * 50} -142 ${lit * 70} -138 ${lit * 82} -120 C ${lit * 66} -124 ${lit * 46} -122 ${lit * 30} -132 Z`} fill={hi} />
            <path d={`M ${lit * 3} -165 L ${lit * 8} -112 L ${lit * -2} -112 Z`} fill={hi} />
            <path d="M -60 -212 Q 0 -230 60 -212 Q 0 -220 -60 -212 Z" fill={hi} />
            {/* beard / stubble tone */}
            {beard !== "none" && (
              <path
                d="M -86 -110 C -80 -40 -40 4 0 4 C 40 4 80 -40 86 -110 C 70 -70 50 -62 30 -66 Q 0 -60 -30 -66 C -50 -62 -70 -70 -86 -110 Z"
                fill={hair}
                opacity={beard === "full" ? 0.9 : 0.28}
              />
            )}
            {/* sideburns */}
            {[-1, 1].map((sd) => (
              <path key={sd} d={`M ${sd * 92} -226 L ${sd * 78} -226 L ${sd * 82} -184 L ${sd * 92} -184 Z`} fill={hair} />
            ))}
            {/* rim light on the shadow edge of the face */}
            <path d={FACE} fill="none" stroke={rim} strokeWidth={9} mask={`url(#rim${id})`} opacity={0.85} />
          </g>

          <path d={FACE} fill="none" stroke={INK} strokeWidth={lw} />
          {/* hair or hat (drawn after the face outline so it overlaps it) */}
          {!hat && (
            <g>
              <path
                d="M -94 -206 C -104 -272 -60 -312 0 -310 C 62 -312 104 -272 94 -206 C 86 -232 76 -246 56 -250 C 30 -238 -6 -246 -30 -242 C -56 -248 -76 -236 -94 -206 Z"
                fill={hair}
                stroke={INK}
                strokeWidth={lw}
                strokeLinejoin="round"
              />
              {[-40, -10, 22, 50].map((hx) => (
                <path key={hx} d={`M ${hx} -290 q 12 18 6 40`} stroke="rgba(255,255,255,0.18)" strokeWidth={lwi * 1.2} fill="none" strokeLinecap="round" />
              ))}
            </g>
          )}
          {hat && (
            <g>
              {/* short hair showing below the beret band */}
              <path d="M -92 -228 C -60 -238 60 -246 92 -236 L 90 -214 C 60 -222 -60 -216 -90 -208 Z" fill={hair} />
              <path d="M -100 -232 C -122 -320 20 -360 132 -300 C 146 -280 128 -258 92 -254 L -96 -224 Z" fill={hat} stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
              <path d="M -60 -300 C 0 -330 80 -320 120 -296" stroke="rgba(255,255,255,0.18)" strokeWidth={lwi * 2} fill="none" />
              <path d="M -100 -232 C -40 -238 40 -246 96 -256 L 98 -244 C 40 -232 -40 -224 -98 -218 Z" fill="#2a2a20" stroke={INK} strokeWidth={lwi} />
              <circle cx={62} cy={-276} r={11} fill="#d8b44a" stroke={INK} strokeWidth={lwi * 0.8} />
              <circle cx={62} cy={-276} r={4} fill="#8a6d1f" />
            </g>
          )}

          {/* brows: filled, heavy */}
          {[-1, 1].map((sd) => (
            <path
              key={sd}
              d={`M ${sd * 70} ${-188 - browTilt * 0.4} Q ${sd * 44} ${-200 - browTilt * 0.2} ${sd * 14} ${-186 + browTilt * 0.6} L ${sd * 16} ${-178 + browTilt * 0.6} Q ${sd * 44} ${-188} ${sd * 70} ${-180 - browTilt * 0.4} Z`}
              fill={hair}
              stroke={INK}
              strokeWidth={lwi * 0.6}
            />
          ))}
          {/* eyes: small almond, lid line, crease, iris */}
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${sd * 42} -160) scale(1 ${blink})`}>
              <path d="M -20 0 Q -4 -10 20 -1 Q 2 8 -20 0 Z" fill="#f2ece2" />
              <circle cx={sd * -2} cy={-1} r={6.5} fill={eyes} />
              <circle cx={sd * -2} cy={-1} r={3} fill={INK} />
              <circle cx={sd * -2 - 2} cy={-3} r={1.6} fill="white" />
              <path d="M -22 1 Q -4 -12 22 -1" stroke={INK} strokeWidth={lwi * 1.4} fill="none" strokeLinecap="round" />
              <path d="M -16 -10 Q 0 -16 16 -9" stroke={INK} strokeWidth={lwi * 0.6} fill="none" opacity={0.7} />
              <path d="M -14 5 Q 0 8 14 4" stroke={s.shade} strokeWidth={lwi * 0.9} fill="none" />
            </g>
          ))}
          {/* nose: bridge on shadow side, tip, nostrils, cast shadow */}
          <path d={`M ${sh * 10} -150 C ${sh * 14} -130 ${sh * 18} -110 ${sh * 20} -98`} stroke={INK} strokeWidth={lwi * 0.9} fill="none" strokeLinecap="round" />
          <path d={`M ${sh * 2} -92 L ${sh * 34} -96 L ${sh * 22} -84 Z`} fill={s.shade} />
          <path d="M -20 -96 Q -24 -88 -12 -86 Q 0 -82 12 -86 Q 24 -88 20 -96" stroke={INK} strokeWidth={lwi} fill="none" strokeLinecap="round" />
          {[-1, 1].map((sd) => (
            <ellipse key={sd} cx={sd * 9} cy={-89} rx={4} ry={2.4} fill={INK} opacity={0.7} />
          ))}
          {/* mouth: upper lip shadow, lower lip with highlight */}
          <path d="M -30 -60 Q -14 -68 0 -64 Q 14 -68 30 -60 Q 0 -58 -30 -60 Z" fill="#9b5a4a" />
          {mouthOpen > 0 && <path d={`M -24 -60 Q 0 ${-60 + mouthOpen * 1.7} 24 -60 Z`} fill="#3d1714" stroke={INK} strokeWidth={lwi} />}
          <path
            d={expression === "smirk" ? "M -30 -60 Q 0 -57 30 -66" : "M -30 -60 Q 0 -57 30 -60"}
            stroke={INK}
            strokeWidth={lwi * 1.2}
            fill="none"
            strokeLinecap="round"
          />
          <path d={`M -22 ${-55 + mouthOpen} Q 0 ${-44 + mouthOpen} 22 ${-55 + mouthOpen} Q 0 ${-50 + mouthOpen} -22 ${-55 + mouthOpen} Z`} fill="#b97464" />
          <path d={`M -16 ${-36 + mouthOpen * 0.5} Q 0 ${-32 + mouthOpen * 0.5} 16 ${-36 + mouthOpen * 0.5}`} stroke={s.shade} strokeWidth={lwi * 1.4} fill="none" strokeLinecap="round" />
          {/* nasolabial lines */}
          {[-1, 1].map((sd) => (
            <path key={sd} d={`M ${sd * 26} -96 Q ${sd * 40} -76 ${sd * 36} -58`} stroke={INK} strokeWidth={lwi * 0.6} fill="none" opacity={0.45} />
          ))}
        </g>
      </g>
    </svg>
  );
};
