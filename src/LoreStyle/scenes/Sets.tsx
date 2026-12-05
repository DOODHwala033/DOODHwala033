import React from "react";
import { AbsoluteFill } from "remotion";
import { Layer } from "../kit/Camera";
import { LightPool } from "../kit/Atmosphere";
import { INK, LINE, MOODS } from "../theme";

// Backgrounds are built as 3 depth layers so the Camera can parallax them.
// Rules decoded from the references:
//  - Sky: smooth 2-stop vertical gradient, no outlines.
//  - Far layer: flat silhouettes (mountains, skyline), no outlines, low
//    contrast, blurred 6-10 px.
//  - Mid layer: buildings/furniture with THIN outlines (2 px) and a few
//    flat details, blurred 2-5 px when a character is in focus.
//  - Character plane: full outlines, sharp.

const W = 1920;
const H = 1080;

export const Sky: React.FC<{ top: string; bottom: string }> = ({ top, bottom }) => (
  <AbsoluteFill style={{ background: `linear-gradient(${top} 0%, ${bottom} 85%)` }} />
);

export const DuskDesert: React.FC<{ blur?: number }> = ({ blur = 6 }) => {
  const m = MOODS.dusk;
  return (
    <>
      <Layer depth={4}>
        <Sky top={m.skyTop} bottom={m.skyBottom} />
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <circle cx={1050} cy={560} r={120} fill="#ffd27a" opacity={0.45} />
          {[
            [80, 230, 420],
            [1250, 170, 520],
          ].map(([cx, cy, w], i) => (
            <rect key={i} x={cx} y={cy} width={w} height={16} rx={8} fill="#4a2c5e" opacity={0.6} />
          ))}
        </svg>
      </Layer>
      <Layer depth={2.5} blur={blur + 2}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <path d="M 0 600 L 0 470 L 120 470 L 160 430 L 420 430 L 470 560 L 900 600 Z" fill="#6c3f63" opacity={0.85} />
          <path d="M 1300 600 L 1420 440 L 1700 440 L 1760 470 L 1920 470 L 1920 600 Z" fill="#6c3f63" opacity={0.85} />
        </svg>
      </Layer>
      <Layer depth={1.6} blur={blur}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <rect x={-100} y={580} width={W + 200} height={600} fill={m.ground} />
          <path d={`M -100 640 Q 960 600 ${W + 100} 650`} stroke={m.groundDark} strokeWidth={3} fill="none" opacity={0.4} />
          {/* fence posts */}
          {new Array(14).fill(0).map((_, i) => (
            <rect key={i} x={60 + i * 140} y={600} width={10} height={70} fill="#7a4f3a" />
          ))}
          {/* cactus */}
          <g transform="translate(1660 640)" stroke={INK} strokeWidth={LINE.background}>
            <rect x={-30} y={-150} width={60} height={170} rx={30} fill="#6f9a52" />
            <rect x={-90} y={-110} width={44} height={80} rx={22} fill="#6f9a52" />
            <rect x={40} y={-130} width={44} height={70} rx={22} fill="#6f9a52" />
          </g>
          <ellipse cx={240} cy={760} rx={110} ry={60} fill="#5d7a45" />
        </svg>
      </Layer>
    </>
  );
};

export const NightBedroom: React.FC = () => {
  const m = MOODS.night;
  return (
    <>
      <Layer depth={3}>
        <AbsoluteFill style={{ background: "linear-gradient(#1d2a55, #16204a)" }} />
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {/* wallpaper stars */}
          {new Array(40).fill(0).map((_, i) => (
            <text key={i} x={(i * 197) % W} y={120 + ((i * 131) % 600)} fill="#2c3b72" fontSize={34}>
              ✦
            </text>
          ))}
          {/* window with moon */}
          <g stroke={INK} strokeWidth={LINE.background * 2}>
            <rect x={240} y={140} width={300} height={360} fill="#0b1030" />
            <line x1={390} y1={140} x2={390} y2={500} />
            <line x1={240} y1={320} x2={540} y2={320} />
          </g>
          <circle cx={470} cy={210} r={36} fill="#f3efd2" />
          {/* lamp */}
          <g stroke={INK} strokeWidth={LINE.background * 1.5}>
            <rect x={1480} y={560} width={220} height={130} fill="#3a2a2a" />
            <rect x={1580} y={470} width={14} height={90} fill="#6b5a4a" />
            <path d="M 1535 420 L 1640 420 L 1660 480 L 1515 480 Z" fill="#f0d89a" />
          </g>
        </svg>
        <LightPool x={1590} y={460} radius={320} color="#ffcf7a" strength={0.45} />
        <LightPool x={390} y={320} radius={380} color={m.rim} strength={0.25} />
      </Layer>
      <Layer depth={1.4}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <rect x={-100} y={760} width={W + 200} height={400} fill="#2a2036" />
          <rect x={-100} y={760} width={W + 200} height={8} fill={INK} opacity={0.6} />
        </svg>
      </Layer>
    </>
  );
};

// Crib rails drawn in front of the baby (foreground layer)
export const CribFront: React.FC = () => (
  <Layer depth={0.8}>
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <g stroke={INK} strokeWidth={LINE.prop}>
        <rect x={560} y={700} width={800} height={26} rx={10} fill="#f1ece0" />
        {new Array(13).fill(0).map((_, i) => (
          <rect key={i} x={590 + i * 60} y={726} width={18} height={300} fill="#f1ece0" />
        ))}
        <rect x={540} y={1000} width={840} height={30} fill="#d8cfbd" />
      </g>
    </svg>
  </Layer>
);

export const DayHill: React.FC = () => {
  const m = MOODS.day;
  return (
    <>
      <Layer depth={4}>
        <Sky top={m.skyTop} bottom={m.skyBottom} />
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {[
            [420, 220],
            [1350, 170],
          ].map(([cx, cy], i) => (
            <g key={i} fill="white" opacity={0.95}>
              <circle cx={cx} cy={cy} r={60} />
              <circle cx={cx + 70} cy={cy - 20} r={75} />
              <circle cx={cx + 150} cy={cy} r={55} />
              <rect x={cx} y={cy} width={150} height={55} />
            </g>
          ))}
        </svg>
      </Layer>
      <Layer depth={2.2} blur={5}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {/* school building + fence */}
          <g stroke={INK} strokeWidth={LINE.background}>
            <rect x={1040} y={500} width={600} height={200} fill="#f3efe6" />
            <rect x={1020} y={480} width={640} height={30} fill="#e07b3c" />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={1080 + i * 140} y={550} width={90} height={80} fill="#8fc0e8" />
            ))}
          </g>
          {new Array(30).fill(0).map((_, i) => (
            <rect key={i} x={i * 66} y={650} width={22} height={90} rx={6} fill="white" stroke={INK} strokeWidth={1.5} />
          ))}
          <rect x={0} y={670} width={W} height={12} fill="white" />
          <rect x={0} y={710} width={W} height={12} fill="white" />
          <circle cx={420} cy={560} r={90} fill="#4fa34a" />
          <rect x={408} y={600} width={24} height={130} fill="#7a5a3a" />
        </svg>
      </Layer>
      <Layer depth={1}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <rect x={-100} y={740} width={W + 200} height={400} fill="#59a63c" />
          <path d="M -100 1150 Q 900 330 2020 1150 Z" fill={m.ground} stroke={INK} strokeWidth={LINE.character} />
          {new Array(26).fill(0).map((_, i) => (
            <path key={i} d={`M ${200 + ((i * 263) % 1500)} ${880 + ((i * 47) % 160)} l 6 -16 l 6 16`} stroke="#3f8a2c" strokeWidth={3} fill="none" />
          ))}
        </svg>
      </Layer>
    </>
  );
};
