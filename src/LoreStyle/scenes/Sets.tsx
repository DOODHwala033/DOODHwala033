import React from "react";
import { AbsoluteFill, random } from "remotion";
import { Layer } from "../kit/Camera";
import { Bloom, LightPool, LightShafts } from "../kit/Atmosphere";
import { INK, LINE, MOODS } from "../theme";

// Backgrounds as depth layers for the Camera. v2 after the side-by-side:
// v1 sets were too empty. The reference fills every layer with small
// props (cacti with flowers, shrubs, fence wire, pebbles, wispy clouds,
// haze at the horizon), uses 3-stop skies, and splits big ground shapes into
// a lit half and a shaded half. No god rays in ordinary shots.
//
// Layer rules:
//  - Sky: 3-stop gradient, no outlines.
//  - Far: flat silhouettes, two tones (lit top plane + body), blur 8-10 px.
//  - Mid: props with thin outlines (2 px), blur 4-7 px when a character is in focus.
//  - Character plane: full outlines, sharp.

const W = 1920;
const H = 1080;

export const Sky: React.FC<{ stops: [string, number][] }> = ({ stops }) => (
  <AbsoluteFill style={{ background: `linear-gradient(${stops.map(([c, p]) => `${c} ${p}%`).join(", ")})` }} />
);

const Pebbles: React.FC<{ seed: string; y0: number; y1: number; color: string; count?: number }> = ({
  seed,
  y0,
  y1,
  color,
  count = 60,
}) => (
  <>
    {new Array(count).fill(0).map((_, i) => (
      <ellipse
        key={i}
        cx={random(`${seed}x${i}`) * W}
        cy={y0 + random(`${seed}y${i}`) * (y1 - y0)}
        rx={3 + random(`${seed}r${i}`) * 7}
        ry={2 + random(`${seed}r${i}`) * 3}
        fill={color}
        opacity={0.5}
      />
    ))}
  </>
);

const Shrub: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#7d8a4a" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth={5} strokeLinecap="round" fill="none">
    {[-60, -42, -25, -10, 0, 10, 25, 42, 60].map((a) => {
      const r = (a * Math.PI) / 180;
      return <line key={a} x1={0} y1={0} x2={Math.sin(r) * 90} y2={-Math.cos(r) * 90} />;
    })}
  </g>
);

const PricklyPear: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={LINE.background}>
    {[
      [0, -70, 52, 70],
      [-60, -150, 42, 56],
      [50, -160, 46, 60],
      [-10, -220, 38, 50],
    ].map(([cx, cy, rx, ry], i) => (
      <g key={i}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#6f9a52" />
        <ellipse cx={cx + rx * 0.25} cy={cy} rx={rx * 0.6} ry={ry * 0.85} fill="#5d8545" stroke="none" />
      </g>
    ))}
    {[
      [-60, -205],
      [50, -220],
      [-10, -270],
    ].map(([fx, fy], i) => (
      <circle key={i} cx={fx} cy={fy} r={9} fill="#e0608a" />
    ))}
  </g>
);

const Ocotillo: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#6b4a5a" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth={7} strokeLinecap="round" fill="none">
    {[-28, -16, -6, 4, 14, 26].map((a, i) => (
      <path key={a} d={`M 0 0 Q ${a * 3} -120 ${a * 5 + (i % 2 ? 10 : -10)} -${240 + (i % 3) * 30}`} />
    ))}
  </g>
);

export const DuskDesert: React.FC<{ blur?: number }> = ({ blur = 6 }) => {
  const m = MOODS.dusk;
  return (
    <>
      <Layer depth={4}>
        <Sky
          stops={[
            ["#3a2752", 0],
            ["#7a4466", 30],
            ["#c4657a", 48],
            ["#f0a060", 62],
          ]}
        />
        <svg width={W} height={H} style={{ position: "absolute", filter: "blur(3px)" }}>
          {/* wispy dark cloud streaks with a lit underside */}
          {[
            [-60, 300, 520, 22],
            [1420, 210, 600, 20],
            [600, 150, 380, 14],
            [1120, 380, 300, 10],
          ].map(([cx, cy, w, h], i) => (
            <g key={i}>
              <ellipse cx={cx + w / 2} cy={cy} rx={w / 2} ry={h} fill="#3c2647" opacity={0.75} />
              <ellipse cx={cx + w / 2 + 30} cy={cy + h * 0.7} rx={w / 2.4} ry={h * 0.35} fill="#f0a060" opacity={0.45} />
            </g>
          ))}
        </svg>
        <Bloom x={980} y={600} radius={620} color="#ffd38a" strength={0.55} />
      </Layer>
      <Layer depth={2.8} blur={blur + 3}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {/* mesas: body + lit top plane */}
          {[
            "M -40 600 L -40 450 L 90 450 L 130 420 L 450 420 L 500 520 L 520 600 Z",
            "M 1250 600 L 1290 470 L 1380 460 L 1420 430 L 1760 430 L 1800 460 L 1960 470 L 1960 600 Z",
            "M 560 600 L 620 520 L 880 515 L 930 600 Z",
          ].map((d, i) => (
            <path key={i} d={d} fill={i === 2 ? "#8a4f6c" : "#6c3f63"} />
          ))}
          <path d="M 130 420 L 450 420 L 462 446 L 112 446 Z" fill="#8c5677" />
          <path d="M 1420 430 L 1760 430 L 1774 452 L 1400 452 Z" fill="#8c5677" />
          {/* horizon haze */}
          <rect x={-100} y={520} width={W + 200} height={110} fill="#ffcf96" opacity={0.35} />
        </svg>
      </Layer>
      <Layer depth={1.8} blur={blur}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <defs>
            <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#e8b07e" />
              <stop offset="1" stopColor="#c98a5d" />
            </linearGradient>
          </defs>
          <rect x={-100} y={590} width={W + 200} height={600} fill="url(#sand)" />
          {/* light road streak leading toward the sun */}
          <path d="M 860 600 L 1010 600 L 1500 1100 L 1000 1100 Z" fill="#f5c895" opacity={0.45} />
          <Pebbles seed="desert" y0={640} y1={1080} color={m.groundDark} />
          {/* fence posts + wire */}
          {new Array(16).fill(0).map((_, i) => (
            <rect key={i} x={20 + i * 125} y={604 - (i % 3) * 3} width={9} height={64} fill="#6e4a3a" />
          ))}
          <path d="M -100 620 L 2020 616 M -100 642 L 2020 638" stroke="#6e4a3a" strokeWidth={2} opacity={0.8} />
          <Ocotillo x={520} y={660} s={0.9} />
          <Ocotillo x={1700} y={650} s={0.7} />
          <Shrub x={1300} y={700} s={0.8} />
          <Shrub x={640} y={840} s={1.1} color="#8c9a55" />
        </svg>
      </Layer>
      <Layer depth={1.3} blur={Math.max(2, blur - 2)}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <ellipse cx={130} cy={790} rx={150} ry={80} fill="#5f7d45" />
          <ellipse cx={170} cy={770} rx={90} ry={50} fill="#6d8c50" />
          <PricklyPear x={1680} y={830} s={1.1} />
          <Shrub x={460} y={980} s={1.3} color="#8c9a55" />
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
        <AbsoluteFill style={{ background: "linear-gradient(#22306a, #172254 70%)" }} />
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {/* wallpaper pattern + dado rail */}
          {new Array(48).fill(0).map((_, i) => (
            <text key={i} x={(i * 197) % W} y={110 + ((i * 131) % 600)} fill="#2c3d7c" fontSize={30}>
              ✦
            </text>
          ))}
          <rect x={0} y={690} width={W} height={16} fill="#2a3360" stroke={INK} strokeWidth={2} />
          {/* window with moon, curtains */}
          <g stroke={INK} strokeWidth={LINE.background * 2}>
            <rect x={240} y={140} width={300} height={360} fill="#0b1030" />
            <line x1={390} y1={140} x2={390} y2={500} />
            <line x1={240} y1={320} x2={540} y2={320} />
            <rect x={226} y={496} width={328} height={18} fill="#e8e2d2" />
            <path d="M 200 120 L 270 120 Q 250 320 280 520 L 200 520 Z" fill="#7a3a4a" />
            <path d="M 580 120 L 510 120 Q 530 320 500 520 L 580 520 Z" fill="#7a3a4a" />
          </g>
          <circle cx={470} cy={210} r={36} fill="#f3efd2" />
          {/* picture frame */}
          <g stroke={INK} strokeWidth={3}>
            <rect x={1100} y={220} width={150} height={120} fill="#c8a467" />
            <rect x={1114} y={234} width={122} height={92} fill="#5d7aa8" />
          </g>
          {/* bedside table + lamp */}
          <g stroke={INK} strokeWidth={LINE.background * 1.5}>
            <rect x={1480} y={560} width={220} height={150} fill="#3a2a2a" />
            <rect x={1580} y={470} width={14} height={90} fill="#6b5a4a" />
            <path d="M 1535 420 L 1640 420 L 1660 480 L 1515 480 Z" fill="#f0d89a" />
          </g>
        </svg>
        <LightPool x={1590} y={460} radius={340} color="#ffcf7a" strength={0.5} />
        <LightShafts x={250} y={150} width={290} angle={28} color={m.rim} strength={0.16} />
      </Layer>
      <Layer depth={1.4}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <rect x={-100} y={760} width={W + 200} height={400} fill="#2a2036" />
          {new Array(12).fill(0).map((_, i) => (
            <line key={i} x1={-100 + i * 200} y1={760} x2={-400 + i * 260} y2={1100} stroke="#1f1828" strokeWidth={3} />
          ))}
          <rect x={-100} y={760} width={W + 200} height={8} fill={INK} opacity={0.6} />
          {/* lit rug under the window */}
          <ellipse cx={700} cy={900} rx={420} ry={90} fill="#41356a" />
        </svg>
      </Layer>
    </>
  );
};

// Crib rails in front of the baby (foreground layer)
export const CribFront: React.FC<{ y?: number }> = ({ y = 700 }) => (
  <Layer depth={0.8}>
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <g stroke={INK} strokeWidth={LINE.prop}>
        <rect x={560} y={y} width={800} height={26} rx={10} fill="#f1ece0" />
        {new Array(13).fill(0).map((_, i) => (
          <rect key={i} x={590 + i * 60} y={y + 26} width={18} height={300} fill="#f1ece0" />
        ))}
        <rect x={540} y={y + 300} width={840} height={30} fill="#d8cfbd" />
      </g>
      {/* shading on the right side of every bar */}
      {new Array(13).fill(0).map((_, i) => (
        <rect key={i} x={600 + i * 60} y={y + 28} width={7} height={296} fill="rgba(30,30,80,0.25)" />
      ))}
    </svg>
  </Layer>
);

export const DayHill: React.FC<{ crestY?: number }> = ({ crestY = 600 }) => {
  const m = MOODS.day;
  return (
    <>
      <Layer depth={4}>
        <Sky
          stops={[
            ["#4f8fd0", 0],
            ["#8cc0ea", 55],
            ["#d6e8f2", 80],
          ]}
        />
        <svg width={W} height={H} style={{ position: "absolute", filter: "blur(4px)" }}>
          {[
            [300, 240, 1],
            [1250, 170, 1.2],
            [1650, 330, 0.7],
          ].map(([cx, cy, s], i) => (
            <g key={i} fill="white" opacity={0.95} transform={`translate(${cx} ${cy}) scale(${s})`}>
              <circle cx={0} cy={0} r={60} />
              <circle cx={70} cy={-25} r={78} />
              <circle cx={150} cy={0} r={58} />
              <rect x={0} y={0} width={150} height={58} />
            </g>
          ))}
        </svg>
      </Layer>
      <Layer depth={2.4} blur={6}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {/* school building */}
          <g stroke={INK} strokeWidth={LINE.background}>
            <rect x={1000} y={520} width={640} height={200} fill="#f3efe6" />
            <rect x={980} y={500} width={680} height={30} fill="#e07b3c" />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={1050 + i * 145} y={565} width={95} height={85} fill="#8fc0e8" />
            ))}
          </g>
          {/* trees, two-tone */}
          {[
            [330, 560, 1],
            [1820, 600, 0.8],
          ].map(([tx, ty, s], i) => (
            <g key={i} transform={`translate(${tx} ${ty}) scale(${s})`} stroke={INK} strokeWidth={2}>
              <rect x={-12} y={20} width={24} height={150} fill="#7a5a3a" />
              <circle cx={0} cy={0} r={95} fill="#4f9e44" />
              <circle cx={-28} cy={-26} r={50} fill="#62b552" stroke="none" />
            </g>
          ))}
        </svg>
      </Layer>
      <Layer depth={1.8} blur={3}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <rect x={-100} y={720} width={W + 200} height={400} fill="#5aab3c" />
          {/* white picket fence */}
          {new Array(32).fill(0).map((_, i) => (
            <path
              key={i}
              d={`M ${i * 64} 760 L ${i * 64} 650 L ${i * 64 + 13} 636 L ${i * 64 + 26} 650 L ${i * 64 + 26} 760 Z`}
              fill="white"
              stroke={INK}
              strokeWidth={2}
            />
          ))}
          <rect x={-100} y={672} width={W + 200} height={14} fill="white" stroke={INK} strokeWidth={2} />
          <rect x={-100} y={722} width={W + 200} height={14} fill="white" stroke={INK} strokeWidth={2} />
        </svg>
      </Layer>
      <Layer depth={1}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <defs>
            <clipPath id="hillClip">
              <path d={`M -150 1200 Q 960 ${2 * crestY - 1150} 2070 1200 Z`} />
            </clipPath>
          </defs>
          {/* hill: lit left half, shaded right half (sun is top-right -> reversed: light from left) */}
          <path d={`M -150 1200 Q 960 ${2 * crestY - 1150} 2070 1200 Z`} fill="#7ccc4c" />
          <g clipPath="url(#hillClip)">
            <rect x={960} y={0} width={1200} height={1300} fill={m.ground} />
            {/* dirt patch at the crest + path down the side */}
            <ellipse cx={900} cy={crestY + 18} rx={150} ry={22} fill="#d9a35e" />
            <path d={`M 860 ${crestY + 30} Q 760 ${crestY + 200} 600 ${crestY + 460}`} stroke="#d9a35e" strokeWidth={26} fill="none" strokeLinecap="round" />
            {new Array(40).fill(0).map((_, i) => {
              const gx = 120 + random(`gx${i}`) * 1680;
              const gy = crestY + 80 + random(`gy${i}`) * 420;
              return (
                <path key={i} d={`M ${gx} ${gy} l 6 -18 l 4 12 l 6 -16 l 4 22`} stroke="#3f8a2c" strokeWidth={3} fill="none" strokeLinejoin="round" />
              );
            })}
            {new Array(14).fill(0).map((_, i) => (
              <circle
                key={i}
                cx={200 + random(`fx${i}`) * 1500}
                cy={crestY + 200 + random(`fy${i}`) * 300}
                r={6}
                fill={["#ffffff", "#ffd84a", "#ff8fb0"][i % 3]}
                stroke={INK}
                strokeWidth={1.5}
              />
            ))}
          </g>
          <path d={`M -150 1200 Q 960 ${2 * crestY - 1150} 2070 1200`} fill="none" stroke={INK} strokeWidth={LINE.chibi} />
        </svg>
      </Layer>
    </>
  );
};
