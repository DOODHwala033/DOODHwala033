import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Layer } from "../kit/Camera";
import { Bloom, LightPool, LightShafts, Particles } from "../kit/Atmosphere";
import { GRASS, GrassField, Flowers } from "../kit/Grass";
import { Birds, Curtain, DriftClouds, SandDrift, SwayTree, WindStreaks } from "../kit/Nature";
import { Mottle, Speckle } from "../kit/Texture";
import { windAt } from "../kit/Wind";
import { INK, LINE, MOODS } from "../theme";

// Backgrounds as depth layers for the Camera.
//
// v3: every set is alive. v2 sets were static paintings (the reference's
// are too: its backgrounds are mostly held for the whole shot). In v3,
// one shared wind field (kit/Wind) drives grass, trees, shrubs, curtains,
// clouds, dust and leaves, so a gust visibly rolls across the frame. Large
// surfaces get static texture (speckle, mottling) so they stop looking like
// flat fills, and props get cast shadows + an ambient-occlusion line where
// they touch the ground.
//
// Layer rules (unchanged from v2):
//  - Sky: 3-stop gradient, no outlines, drifting clouds.
//  - Far: two-tone silhouettes, blur 8-10 px.
//  - Mid: props with thin outlines (2 px), blur 3-7 px.
//  - Character plane: full outlines, sharp.

const W = 1920;
const H = 1080;

export const Sky: React.FC<{ stops: [string, number][] }> = ({ stops }) => (
  <AbsoluteFill style={{ background: `linear-gradient(${stops.map(([c, p]) => `${c} ${p}%`).join(", ")})` }} />
);

// Pebbles with their own little shadow + highlight (texture detail)
const Pebbles: React.FC<{ seed: string; y0: number; y1: number; color: string; lit?: string; count?: number; x1?: number }> = ({
  seed,
  y0,
  y1,
  color,
  lit = "#f3cf9e",
  count = 60,
  x1 = W,
}) => (
  <>
    {new Array(count).fill(0).map((_, i) => {
      const cx = random(`${seed}x${i}`) * x1;
      const cy = y0 + random(`${seed}y${i}`) * (y1 - y0);
      const k = 0.5 + ((cy - y0) / Math.max(1, y1 - y0)) * 0.9;
      const rx = (3 + random(`${seed}r${i}`) * 7) * k;
      const ry = (2 + random(`${seed}r${i}`) * 3) * k;
      return (
        <g key={i}>
          <ellipse cx={cx + rx * 0.5} cy={cy + ry * 0.7} rx={rx * 1.2} ry={ry * 0.6} fill="#000" opacity={0.18} />
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={color} opacity={0.75} />
          <ellipse cx={cx - rx * 0.3} cy={cy - ry * 0.35} rx={rx * 0.4} ry={ry * 0.3} fill={lit} opacity={0.5} />
        </g>
      );
    })}
  </>
);

// Desert shrub: a fan of stems that bends with the wind (base fixed)
const Shrub: React.FC<{ x: number; y: number; s?: number; color?: string; dark?: string }> = ({ x, y, s = 1, color = "#7d8a4a", dark = "#5c6636" }) => {
  const frame = useCurrentFrame();
  const w = windAt(frame, x);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" fill="none">
      <ellipse cx={30} cy={4} rx={80} ry={10} fill="#000" opacity={0.18} />
      {[-60, -42, -25, -10, 0, 10, 25, 42, 60].map((a, i) => {
        const r = ((a + w * 16 + Math.sin(frame * 0.3 + i) * 3 * w) * Math.PI) / 180;
        const r0 = (a * Math.PI) / 180;
        const L = 80 + (i % 3) * 12;
        return (
          <path
            key={a}
            d={`M 0 0 Q ${Math.sin(r0) * L * 0.5} ${-Math.cos(r0) * L * 0.5} ${Math.sin(r) * L} ${-Math.cos(r) * L}`}
            stroke={i % 2 ? color : dark}
            strokeWidth={5}
          />
        );
      })}
    </g>
  );
};

const PricklyPear: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const frame = useCurrentFrame();
  const sway = windAt(frame, x) * 1.2; // cactus barely moves: flowers do
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={LINE.background}>
      <ellipse cx={30} cy={2} rx={110} ry={16} fill="#000" stroke="none" opacity={0.2} />
      {[
        [0, -70, 52, 70],
        [-60, -150, 42, 56],
        [50, -160, 46, 60],
        [-10, -220, 38, 50],
      ].map(([cx, cy, rx, ry], i) => (
        <g key={i}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#6f9a52" />
          <ellipse cx={cx + rx * 0.25} cy={cy} rx={rx * 0.6} ry={ry * 0.85} fill="#5d8545" stroke="none" />
          {/* spines: tiny texture dots */}
          {[0, 1, 2, 3, 4].map((k) => (
            <circle key={k} cx={cx - rx * 0.5 + k * rx * 0.25} cy={cy - ry * 0.3 + (k % 2) * ry * 0.5} r={1.8} fill="#e8e0b0" stroke="none" />
          ))}
        </g>
      ))}
      {[
        [-60, -205],
        [50, -220],
        [-10, -270],
      ].map(([fx, fy], i) => (
        <circle key={i} cx={fx + sway * (i + 1)} cy={fy} r={9} fill="#e0608a" />
      ))}
    </g>
  );
};

// Ocotillo: long whips that bend from the base, each with its own phase
const Ocotillo: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#6b4a5a" }) => {
  const frame = useCurrentFrame();
  const w = windAt(frame, x);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth={7} strokeLinecap="round" fill="none">
      {[-28, -16, -6, 4, 14, 26].map((a, i) => {
        const L = 240 + (i % 3) * 30;
        const bend = w * 40 + Math.sin(frame * 0.18 + i * 1.3) * 8 * (0.4 + w);
        return <path key={a} d={`M 0 0 Q ${a * 3} -120 ${a * 5 + (i % 2 ? 10 : -10) + bend} -${L - Math.abs(bend) * 0.2}`} />;
      })}
      {/* red flower tips */}
      {[-28, 4, 26].map((a, i) => {
        const L = 240 + (([-28, -16, -6, 4, 14, 26].indexOf(a)) % 3) * 30;
        const bend = w * 40 + Math.sin(frame * 0.18 + [0, 3, 5][i] * 1.3) * 8 * (0.4 + w);
        return <circle key={a} cx={a * 5 + bend + (i % 2 ? -10 : -10)} cy={-L + Math.abs(bend) * 0.2} r={8} fill="#e2563c" stroke="none" />;
      })}
    </g>
  );
};

// ======================================================================== DUSK DESERT
export const DuskDesert: React.FC<{ blur?: number; sunX?: number }> = ({ blur = 6, sunX = 980 }) => {
  const m = MOODS.dusk;
  const horizon = 600;
  // long shadow of a post at (px, py), falling away from the low sun
  const longShadow = (px: number, py: number, w: number, len: number) => {
    const dx = (px - sunX) * 0.35;
    return `M ${px - w / 2} ${py} L ${px + w / 2} ${py} L ${px + w / 2 + dx * 1.1} ${py + len} L ${px - w / 2 + dx} ${py + len} Z`;
  };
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
        {/* the sun itself, half set, with bloom */}
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <circle cx={sunX} cy={horizon - 30} r={70} fill="#ffe2a8" opacity={0.9} />
        </svg>
        <Bloom x={sunX} y={horizon} radius={660} color="#ffd38a" strength={0.6} />
        {/* wispy cloud streaks that slide with the wind, lit undersides */}
        <DriftClouds clouds={[{ x: 100, y: 180, s: 0.9 }, { x: 900, y: 120, s: 0.6 }, { x: 1500, y: 260, s: 1.1 }]} speed={0.5} color="#5a3560" shade="#f0a060" blur={5} />
        <Birds count={4} y={300} color="#2a1830" seed="duskb" speed={2.2} />
      </Layer>
      <Layer depth={2.8} blur={blur + 3}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {[
            "M -40 600 L -40 450 L 90 450 L 130 420 L 450 420 L 500 520 L 520 600 Z",
            "M 1250 600 L 1290 470 L 1380 460 L 1420 430 L 1760 430 L 1800 460 L 1960 470 L 1960 600 Z",
            "M 560 600 L 620 520 L 880 515 L 930 600 Z",
          ].map((d, i) => (
            <path key={i} d={d} fill={i === 2 ? "#8a4f6c" : "#6c3f63"} />
          ))}
          <path d="M 130 420 L 450 420 L 462 446 L 112 446 Z" fill="#8c5677" />
          <path d="M 1420 430 L 1760 430 L 1774 452 L 1400 452 Z" fill="#8c5677" />
          {/* erosion stripes (rock strata texture) */}
          {[470, 500, 530, 560].map((yy, i) => (
            <path key={i} d={`M ${-40} ${yy} L ${480 - i * 6} ${yy + 4} M ${1300 + i * 8} ${yy + 6} L 1960 ${yy}`} stroke="#5a3352" strokeWidth={4} opacity={0.6} />
          ))}
          <rect x={-100} y={520} width={W + 200} height={110} fill="#ffcf96" opacity={0.35} />
        </svg>
        {/* dust blowing off the mesa tops */}
        <SandDrift y0={420} y1={600} count={40} color="#ffd9b0" seed="mesa" />
      </Layer>
      <Layer depth={1.8} blur={blur}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <defs>
            <linearGradient id="sand3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#e8b07e" />
              <stop offset="1" stopColor="#c98a5d" />
            </linearGradient>
          </defs>
          <rect x={-100} y={590} width={W + 200} height={600} fill="url(#sand3)" />
          {/* light road toward the sun + dune ripples */}
          <path d={`M ${sunX - 120} 600 L ${sunX + 30} 600 L ${sunX + 520} 1100 L ${sunX + 20} 1100 Z`} fill="#f5c895" opacity={0.45} />
          {new Array(10).fill(0).map((_, i) => (
            <path key={i} d={`M ${-100 + (i % 3) * 300} ${650 + i * 42} q 200 -${10 + (i % 3) * 4} 400 0 t 400 0 t 400 0 t 400 0 t 400 0`} stroke="#b97a50" strokeWidth={2.5} fill="none" opacity={0.35} />
          ))}
        </svg>
        <Mottle color="#a86a44" opacity={0.25} seed={5} clip={`M -100 590 L 2020 590 L 2020 1200 L -100 1200 Z`} />
        <Speckle color="#6a3e22" opacity={0.35} scale={0.55} seed={4} clip={`M -100 600 L 2020 600 L 2020 1200 L -100 1200 Z`} />
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <Pebbles seed="desert" y0={640} y1={1080} color={m.groundDark} />
          {/* fence posts with long shadows falling away from the sun */}
          {new Array(16).fill(0).map((_, i) => {
            const px = 24 + i * 125;
            const py = 668 - (i % 3) * 3;
            return <path key={`s${i}`} d={longShadow(px, py, 9, 70)} fill="#5a2e3a" opacity={0.35} />;
          })}
          {new Array(16).fill(0).map((_, i) => (
            <g key={i}>
              <rect x={20 + i * 125} y={604 - (i % 3) * 3} width={9} height={64} fill="#6e4a3a" />
              <rect x={20 + i * 125} y={604 - (i % 3) * 3} width={3} height={64} fill="#a07050" />
            </g>
          ))}
          <path d="M -100 620 L 2020 616 M -100 642 L 2020 638" stroke="#6e4a3a" strokeWidth={2} opacity={0.8} />
          <Ocotillo x={520} y={660} s={0.9} />
          <Ocotillo x={1700} y={650} s={0.7} />
          <Shrub x={1300} y={700} s={0.8} />
          <Shrub x={640} y={840} s={1.1} color="#8c9a55" />
        </svg>
        <GrassField y0={640} y1={1000} count={160} height={[14, 40]} palette={GRASS.dry} seed="dg" wind={1.2} />
      </Layer>
      <Layer depth={1.3} blur={Math.max(2, blur - 2)}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <ellipse cx={170} cy={850} rx={190} ry={22} fill="#3a1e28" opacity={0.3} />
          <ellipse cx={130} cy={790} rx={150} ry={80} fill="#5f7d45" />
          <ellipse cx={170} cy={770} rx={90} ry={50} fill="#6d8c50" />
          <PricklyPear x={1680} y={830} s={1.1} />
          <Shrub x={460} y={980} s={1.3} color="#8c9a55" />
        </svg>
      </Layer>
      {/* low dust skimming the ground + visible gust streaks */}
      <SandDrift y0={760} y1={1060} count={90} />
      <WindStreaks y0={520} y1={980} count={9} color="#ffe6c4" opacity={0.4} />
    </>
  );
};

// ======================================================================== NIGHT BEDROOM
export const NightBedroom: React.FC = () => {
  const m = MOODS.night;
  const frame = useCurrentFrame();
  return (
    <>
      <Layer depth={3}>
        <AbsoluteFill style={{ background: "linear-gradient(#22306a, #172254 70%)" }} />
        <Mottle color="#0f1840" opacity={0.35} seed={8} />
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {new Array(48).fill(0).map((_, i) => (
            <text key={i} x={(i * 197) % W} y={110 + ((i * 131) % 600)} fill="#2c3d7c" fontSize={30}>
              ✦
            </text>
          ))}
          <rect x={0} y={690} width={W} height={16} fill="#2a3360" stroke={INK} strokeWidth={2} />
          <rect x={0} y={706} width={W} height={30} fill="#000" opacity={0.15} />
          {/* window: open, night sky with twinkling stars */}
          <g stroke={INK} strokeWidth={LINE.background * 2}>
            <rect x={240} y={140} width={300} height={360} fill="#0b1030" />
          </g>
          {new Array(14).fill(0).map((_, i) => {
            const sx = 255 + random(`st${i}`) * 270;
            const sy = 150 + random(`sy${i}`) * 330;
            const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(frame * 0.15 + i * 2.1));
            return <circle key={i} cx={sx} cy={sy} r={1.5 + random(`sr${i}`) * 1.8} fill="#fff8d8" opacity={tw} />;
          })}
          <circle cx={470} cy={210} r={52} fill="#f3efd2" opacity={0.15} />
          <circle cx={470} cy={210} r={36} fill="#f3efd2" />
          <circle cx={460} cy={202} r={7} fill="#d8d2b0" />
          <circle cx={482} cy={222} r={5} fill="#d8d2b0" />
          {/* window frame (half open: the right pane is swung inward) */}
          <g stroke={INK} strokeWidth={LINE.background * 2} fill="none">
            <rect x={240} y={140} width={300} height={360} />
            <line x1={390} y1={140} x2={390} y2={500} />
            <line x1={240} y1={320} x2={390} y2={320} />
          </g>
          <path d="M 390 140 L 470 170 L 470 470 L 390 500 Z" fill="#1a2350" stroke={INK} strokeWidth={4} opacity={0.85} />
          <rect x={226} y={496} width={328} height={18} fill="#e8e2d2" stroke={INK} strokeWidth={4} />
          <rect x={226} y={514} width={328} height={14} fill="#000" opacity={0.2} />
          {/* curtain rod */}
          <rect x={180} y={112} width={420} height={10} rx={5} fill="#c8a467" stroke={INK} strokeWidth={3} />
          {/* picture frame with drop shadow */}
          <rect x={1108} y={230} width={150} height={120} fill="#000" opacity={0.25} />
          <g stroke={INK} strokeWidth={3}>
            <rect x={1100} y={220} width={150} height={120} fill="#c8a467" />
            <rect x={1114} y={234} width={122} height={92} fill="#5d7aa8" />
          </g>
          <path d="M 1120 320 L 1160 280 L 1190 305 L 1210 285 L 1232 320 Z" fill="#3f5a88" />
          {/* bedside table + lamp, with AO on the wall behind */}
          <ellipse cx={1590} cy={712} rx={150} ry={14} fill="#000" opacity={0.3} />
          <g stroke={INK} strokeWidth={LINE.background * 1.5}>
            <rect x={1480} y={560} width={220} height={150} fill="#3a2a2a" />
            <rect x={1500} y={590} width={180} height={50} fill="#46332f" />
            <circle cx={1590} cy={615} r={6} fill="#c8a467" />
            <rect x={1580} y={470} width={14} height={90} fill="#6b5a4a" />
            <path d="M 1535 420 L 1640 420 L 1660 480 L 1515 480 Z" fill="#f0d89a" />
          </g>
          <rect x={1480} y={560} width={220} height={20} fill="#ffcf7a" opacity={0.18} />
        </svg>
        <LightPool x={1590} y={460} radius={340} color="#ffcf7a" strength={0.5} />
        {/* moonlight through the open window, dust drifting inside the beam */}
        <LightShafts x={250} y={150} width={290} angle={28} color={m.rim} strength={0.18} />
      </Layer>
      {/* curtains billow in from the open window */}
      <Layer depth={2.8}>
        <Curtain x={200} y={118} width={72} height={410} side={1} color="#7a3a4a" strength={0.9} />
        <Curtain x={580} y={118} width={72} height={410} side={-1} color="#7a3a4a" strength={1.1} />
      </Layer>
      <Layer depth={1.4}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <rect x={-100} y={760} width={W + 200} height={400} fill="#2a2036" />
          {/* floorboards */}
          {new Array(12).fill(0).map((_, i) => (
            <line key={i} x1={-100 + i * 200} y1={760} x2={-400 + i * 260} y2={1100} stroke="#1f1828" strokeWidth={3} />
          ))}
          {new Array(30).fill(0).map((_, i) => (
            <line key={`g${i}`} x1={random(`fb${i}`) * W} y1={790 + random(`fby${i}`) * 280} x2={random(`fb${i}`) * W + 40} y2={790 + random(`fby${i}`) * 280 + 3} stroke="#352a44" strokeWidth={2} />
          ))}
          <rect x={-100} y={760} width={W + 200} height={8} fill={INK} opacity={0.6} />
          <rect x={-100} y={768} width={W + 200} height={30} fill="#000" opacity={0.2} />
          {/* moonlit rug with a woven border */}
          <ellipse cx={700} cy={900} rx={420} ry={90} fill="#41356a" stroke={INK} strokeWidth={3} />
          <ellipse cx={700} cy={900} rx={370} ry={70} fill="none" stroke="#6a5aa0" strokeWidth={6} strokeDasharray="14 10" />
          <ellipse cx={700} cy={900} rx={300} ry={50} fill="#4c3f7a" />
        </svg>
        <Speckle color="#120c1c" opacity={0.4} scale={0.6} seed={12} clip="M -100 760 L 2020 760 L 2020 1200 L -100 1200 Z" />
      </Layer>
      <Particles color="#cfe0ff" count={26} seed="bedDust" rise={8} />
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
      {/* shading on the right side of every bar + wood grain */}
      {new Array(13).fill(0).map((_, i) => (
        <g key={i}>
          <rect x={600 + i * 60} y={y + 28} width={7} height={296} fill="rgba(30,30,80,0.25)" />
          <line x1={594 + i * 60} y1={y + 60 + (i % 4) * 30} x2={594 + i * 60} y2={y + 140 + (i % 4) * 30} stroke="#d8cfbd" strokeWidth={2} />
        </g>
      ))}
      <rect x={560} y={y + 18} width={800} height={8} fill="rgba(30,30,80,0.2)" />
    </svg>
  </Layer>
);

// ======================================================================== DAY HILL
export const hillPath = (crestY: number) => `M -150 1200 Q 960 ${2 * crestY - 1150} 2070 1200 Z`;

export const DayHill: React.FC<{ crestY?: number }> = ({ crestY = 600 }) => {
  const m = MOODS.day;
  const hill = hillPath(crestY);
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
        <Bloom x={260} y={120} radius={420} color="#fff6d0" strength={0.45} />
        <DriftClouds clouds={[{ x: 300, y: 240, s: 1 }, { x: 1250, y: 170, s: 1.2 }, { x: 1650, y: 330, s: 0.7 }, { x: 800, y: 110, s: 0.5 }]} speed={0.45} blur={4} />
        <Birds count={6} y={250} seed="dayb" speed={2.6} />
      </Layer>
      <Layer depth={2.8} blur={8}>
        {/* far rolling hills, two tones */}
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <path d="M -100 640 Q 300 520 700 610 T 1500 580 T 2100 600 L 2100 800 L -100 800 Z" fill="#8fc77a" />
          <path d="M -100 680 Q 400 600 900 660 T 2100 650 L 2100 800 L -100 800 Z" fill="#76b862" />
        </svg>
        <SwayTree x={120} y={640} scale={0.45} seed="ft1" shadow={false} />
        <SwayTree x={1500} y={600} scale={0.4} seed="ft2" shadow={false} />
        <SwayTree x={1580} y={612} scale={0.35} seed="ft3" shadow={false} />
      </Layer>
      <Layer depth={2.4} blur={5}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {/* school building with roof shadow + AO */}
          <ellipse cx={1320} cy={722} rx={360} ry={14} fill="#000" opacity={0.18} />
          <g stroke={INK} strokeWidth={LINE.background}>
            <rect x={1000} y={520} width={640} height={200} fill="#f3efe6" />
            <rect x={1000} y={530} width={640} height={22} fill="#000" stroke="none" opacity={0.12} />
            <rect x={980} y={500} width={680} height={30} fill="#e07b3c" />
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <rect x={1050 + i * 145} y={565} width={95} height={85} fill="#8fc0e8" />
                <path d={`M ${1056 + i * 145} ${640} L ${1100 + i * 145} ${572}`} stroke="white" strokeWidth={6} opacity={0.5} />
              </g>
            ))}
            <rect x={1290} y={660} width={60} height={60} fill="#b0583a" />
          </g>
          {/* flag on the roof flaps in the wind */}
        </svg>
        <Flag x={1600} y={500} />
      </Layer>
      <Layer depth={1.8} blur={3}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <rect x={-100} y={720} width={W + 200} height={400} fill="#5aab3c" />
          {/* fence shadow on the grass (sun upper-left -> falls right & down) */}
          {new Array(32).fill(0).map((_, i) => (
            <path key={`fs${i}`} d={`M ${i * 64 + 4} 760 L ${i * 64 + 26} 760 L ${i * 64 + 48} 784 L ${i * 64 + 26} 784 Z`} fill="#2f6e24" opacity={0.5} />
          ))}
          {new Array(32).fill(0).map((_, i) => (
            <g key={i}>
              <path d={`M ${i * 64} 760 L ${i * 64} 650 L ${i * 64 + 13} 636 L ${i * 64 + 26} 650 L ${i * 64 + 26} 760 Z`} fill="white" stroke={INK} strokeWidth={2} />
              <rect x={i * 64 + 18} y={652} width={7} height={106} fill="#c9d6e6" />
            </g>
          ))}
          <rect x={-100} y={672} width={W + 200} height={14} fill="white" stroke={INK} strokeWidth={2} />
          <rect x={-100} y={722} width={W + 200} height={14} fill="white" stroke={INK} strokeWidth={2} />
        </svg>
        <GrassField y0={735} y1={830} count={260} height={[12, 26]} seed="mg" />
        <SwayTree x={250} y={760} scale={0.95} seed="t1" lightFrom="left" />
        <SwayTree x={1830} y={780} scale={0.75} seed="t2" lightFrom="left" />
      </Layer>
      <Layer depth={1}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <defs>
            <clipPath id="hillClip3">
              <path d={hill} />
            </clipPath>
          </defs>
          <path d={hill} fill="#7ccc4c" />
          <g clipPath="url(#hillClip3)">
            {/* shaded right half, a soft terminator rather than a hard split */}
            <rect x={1000} y={0} width={1200} height={1300} fill={m.ground} />
            <rect x={940} y={0} width={60} height={1300} fill={m.ground} opacity={0.5} />
            <ellipse cx={900} cy={crestY + 18} rx={150} ry={22} fill="#d9a35e" />
            <ellipse cx={900} cy={crestY + 22} rx={120} ry={12} fill="#c08a4a" />
            <path d={`M 860 ${crestY + 30} Q 760 ${crestY + 200} 600 ${crestY + 460}`} stroke="#d9a35e" strokeWidth={26} fill="none" strokeLinecap="round" />
            <path d={`M 860 ${crestY + 30} Q 760 ${crestY + 200} 600 ${crestY + 460}`} stroke="#c08a4a" strokeWidth={6} fill="none" strokeDasharray="10 16" />
          </g>
        </svg>
        <Mottle color="#2f7a22" opacity={0.3} seed={6} clip={hill} />
        <Speckle color="#2a5e1c" opacity={0.3} scale={0.5} seed={7} clip={hill} />
        <GrassField y0={crestY - 10} y1={1100} count={650} height={[16, 60]} palette={GRASS.day} clip={hill} seed="hill" outline />
        <Flowers y0={crestY + 120} y1={1060} count={26} clip={hill} />
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <path d={hill.replace(" Z", "")} fill="none" stroke={INK} strokeWidth={LINE.chibi} />
        </svg>
      </Layer>
    </>
  );
};

// Small flag that ripples in the wind (cloth sim-lite: travelling sine)
export const Flag: React.FC<{ x: number; y: number; color?: string }> = ({ x, y, color = "#e0504a" }) => {
  const frame = useCurrentFrame();
  const w = windAt(frame, x);
  const pts: string[] = [];
  const n = 8;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push(`${x + t * 90 * (0.6 + 0.4 * w)} ${y - 110 + Math.sin(frame * 0.4 - t * 5) * 8 * t + (1 - w) * 18 * t * t}`);
  }
  const bottom = pts.map((p) => {
    const [px, py] = p.split(" ").map(Number);
    return `${px} ${py + 50}`;
  });
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <line x1={x} y1={y} x2={x} y2={y - 120} stroke={INK} strokeWidth={4} />
      <path d={`M ${pts.join(" L ")} L ${bottom.reverse().join(" L ")} Z`} fill={color} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    </svg>
  );
};

// ======================================================================== PARK PATH (new, tracking shot)
// A side-on park path for a walking shot. The set scrolls by itself:
// `speed` is the ground speed at the character plane in px/frame, matched to
// the Chibi walk cycle so planted feet don't skate. Far layers scroll slower
// (parallax). Content is laid out wider than the frame so nothing wraps.
export const ParkPath: React.FC<{ speed?: number; groundY?: number }> = ({ speed = 4.8, groundY = 880 }) => {
  const frame = useCurrentFrame();
  const scroll = (k: number) => ({ transform: `translateX(${-frame * speed * k}px)` });
  const WW = W + 1400;
  const path = `M -100 ${groundY - 40} L ${WW} ${groundY - 40} L ${WW} ${groundY + 60} L -100 ${groundY + 60} Z`;
  return (
    <>
      <Sky
        stops={[
          ["#5b9ad8", 0],
          ["#9cccf0", 55],
          ["#e2eff5", 85],
        ]}
      />
      <Bloom x={1600} y={140} radius={400} color="#fff6d0" strength={0.4} />
      <AbsoluteFill style={scroll(0.05)}>
        <DriftClouds clouds={[{ x: 200, y: 180, s: 1 }, { x: 900, y: 120, s: 0.7 }, { x: 1500, y: 240, s: 1.2 }]} speed={0.3} blur={4} />
      </AbsoluteFill>
      {/* far: city skyline silhouette + hills */}
      <AbsoluteFill style={{ ...scroll(0.15), filter: "blur(6px)" }}>
        <svg width={WW} height={H} style={{ position: "absolute" }}>
          {new Array(26).fill(0).map((_, i) => {
            const bw = 60 + random(`cb${i}`) * 80;
            const bh = 80 + random(`ch${i}`) * 180;
            return <rect key={i} x={i * 130} y={560 - bh} width={bw} height={bh} fill="#9db8d4" />;
          })}
          <path d={`M -100 600 Q 500 470 1100 560 T 2300 540 T ${WW} 560 L ${WW} 700 L -100 700 Z`} fill="#86c06e" />
        </svg>
      </AbsoluteFill>
      {/* mid: tree line + lamp posts + bench */}
      <AbsoluteFill style={{ ...scroll(0.5), filter: "blur(3px)" }}>
        <svg width={WW} height={H} style={{ position: "absolute" }}>
          <rect x={-100} y={640} width={WW + 200} height={500} fill="#6cb84c" />
        </svg>
        <GrassField x0={-100} x1={WW} y0={645} y1={720} count={260} height={[10, 22]} seed="pkmid" />
        {[100, 520, 980, 1400, 1900, 2350, 2800].map((tx, i) => (
          <SwayTree key={tx} x={tx} y={680} scale={0.7 + (i % 3) * 0.12} seed={`pk${i}`} lightFrom="right" />
        ))}
      </AbsoluteFill>
      {/* character plane: path, lamp posts, bench (moves at ground speed) */}
      <AbsoluteFill style={scroll(1)}>
        <svg width={WW} height={H} style={{ position: "absolute" }}>
          <rect x={-100} y={720} width={WW + 200} height={500} fill="#5aab3c" />
          <path d={path} fill="#e3c597" />
          <rect x={-100} y={groundY - 40} width={WW + 200} height={6} fill="#c09a6a" />
          <rect x={-100} y={groundY + 56} width={WW + 200} height={6} fill="#b08a5a" />
          {/* paving joints */}
          {new Array(60).fill(0).map((_, i) => (
            <line key={i} x1={i * 70} y1={groundY - 34} x2={i * 70 - 18} y2={groundY + 56} stroke="#c9a878" strokeWidth={3} />
          ))}
          {[300, 1300, 2300].map((lx) => (
            <g key={lx}>
              <path d={`M ${lx + 4} ${groundY - 40} L ${lx + 60} ${groundY - 40} L ${lx + 140} ${groundY + 20} L ${lx + 84} ${groundY + 20} Z`} fill="#000" opacity={0.15} />
              <rect x={lx - 6} y={groundY - 380} width={12} height={340} fill="#3a3a48" stroke={INK} strokeWidth={2} />
              <path d={`M ${lx - 26} ${groundY - 400} L ${lx + 26} ${groundY - 400} L ${lx + 18} ${groundY - 370} L ${lx - 18} ${groundY - 370} Z`} fill="#f4e6a0" stroke={INK} strokeWidth={3} />
              <rect x={lx - 30} y={groundY - 410} width={60} height={12} fill="#3a3a48" stroke={INK} strokeWidth={2} />
            </g>
          ))}
          {[800, 1850].map((bx) => (
            <g key={bx} stroke={INK} strokeWidth={3}>
              <path d={`M ${bx} ${groundY - 40} L ${bx + 200} ${groundY - 40} L ${bx + 260} ${groundY + 6} L ${bx + 60} ${groundY + 6} Z`} fill="#000" stroke="none" opacity={0.15} />
              <rect x={bx} y={groundY - 150} width={200} height={16} fill="#a8683a" />
              <rect x={bx} y={groundY - 120} width={200} height={16} fill="#a8683a" />
              <rect x={bx} y={groundY - 90} width={200} height={18} fill="#c07a44" />
              <rect x={bx + 14} y={groundY - 72} width={12} height={34} fill="#3a3a48" />
              <rect x={bx + 174} y={groundY - 72} width={12} height={34} fill="#3a3a48" />
            </g>
          ))}
        </svg>
        <Speckle color="#8a6a40" opacity={0.35} scale={0.6} seed={21} clip={path} width={WW} />
        <svg width={WW} height={H} style={{ position: "absolute" }}>
          <Pebbles seed="pk" y0={groundY - 30} y1={groundY + 50} color="#b08a5a" count={90} x1={WW} />
        </svg>
        <GrassField x0={-100} x1={WW} y0={720} y1={groundY - 36} count={520} height={[16, 40]} seed="pkback" />
      </AbsoluteFill>
    </>
  );
};

// Near-side grass strip for the park path (draw AFTER the characters so
// blades overlap their feet slightly = grounded)
export const ParkFrontGrass: React.FC<{ speed?: number; groundY?: number }> = ({ speed = 4.8, groundY = 880 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ transform: `translateX(${-frame * speed}px)` }}>
      <svg width={W + 1400} height={H} style={{ position: "absolute" }}>
        <rect x={-100} y={groundY + 62} width={W + 1600} height={300} fill="#5aab3c" />
      </svg>
      <GrassField x0={-100} x1={W + 1400} y0={groundY + 58} y1={1100} count={700} height={[26, 80]} seed="pkfront" outline />
      <Flowers y0={groundY + 110} y1={1070} count={30} seed="pkfl" />
    </AbsoluteFill>
  );
};
