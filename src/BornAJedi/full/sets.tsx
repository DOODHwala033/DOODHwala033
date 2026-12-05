import React from "react";
import { random, useCurrentFrame } from "remotion";
import { Cam, Layer, MistBands, Svg, ink } from "../common";

// Shared environments for the full video (original designs, outlined far shapes per the v8 rule:
// backgrounds stay crisp, 1–3 px blur, ink lines on the far shapes).

// ---------------------------------------------------------------------------
// DUSTFALL: the frontier homeworld at dusk. Same flat-topped mesas and moisture spires
// as the nursery window in shot 1, so the homecoming reads at a glance.
export const DUSK = { skyTop: "#5b3f6e", skyMid: "#d97a55", skyLow: "#f6c486", sun: "#fff0c4", mesa: "#b9714a", mesaShade: "#94553a", dune: "#d48f5a", sand: "#e3a86e", sandShade: "#c98d55", adobe: "#dca26c", adobeShade: "#b37748" };

export const Hut: React.FC<{ x: number; y: number; s: number; door?: boolean; lit?: boolean }> = ({ x, y, s, door = true, lit = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -120 0 L -120 -60 Q -120 -170 0 -172 Q 120 -170 120 -60 L 120 0 Z" fill={DUSK.adobe} {...ink} strokeWidth={4} />
    <path d="M 120 0 L 120 -60 Q 120 -170 0 -172 Q 70 -150 72 -60 L 72 0 Z" fill={DUSK.adobeShade} />
    <path d="M -120 -60 Q 0 -80 120 -60" fill="none" stroke="#f3c48e" strokeWidth={5} opacity={0.6} />
    {door && <path d="M -34 0 L -34 -70 Q -34 -100 0 -100 Q 34 -100 34 -70 L 34 0 Z" fill={lit ? "#ffcf7a" : "#4a2a1a"} {...ink} strokeWidth={3.5} />}
    <ellipse cx={0} cy={-150} rx={36} ry={10} fill="#8f5a36" {...ink} strokeWidth={3} />
  </g>
);

export const Vaporator: React.FC<{ x: number; y: number; s: number; c?: string }> = ({ x, y, s, c = "#7c5a48" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#2a1a14" strokeWidth={3}>
    <rect x={-9} y={-240} width={18} height={240} fill={c} />
    <rect x={-30} y={-170} width={60} height={12} rx={4} fill={c} />
    <rect x={-22} y={-110} width={44} height={10} rx={4} fill={c} />
    <circle cx={0} cy={-246} r={10} fill="#a9bfc8" />
  </g>
);

export const DesertSet: React.FC<{ cam: Cam; blur?: number; sunX?: number; sunY?: number }> = ({ cam, blur = 0, sunX = 1480, sunY = 560 }) => (
  <>
    <Layer cam={cam} depth={6} blur={1 + blur}>
      <Svg>
        <defs>
          <linearGradient id="dskysky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={DUSK.skyTop} />
            <stop offset="0.55" stopColor={DUSK.skyMid} />
            <stop offset="0.85" stopColor={DUSK.skyLow} />
          </linearGradient>
          <radialGradient id="dsksun" gradientUnits="userSpaceOnUse" cx={sunX} cy={sunY} r={700}>
            <stop offset="0" stopColor="#fff2cc" stopOpacity="0.9" />
            <stop offset="1" stopColor="#fff2cc" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x={-800} y={-400} width={3520} height={1700} fill="url(#dskysky)" />
        <rect x={-800} y={-400} width={3520} height={1700} fill="url(#dsksun)" />
        <circle cx={sunX} cy={sunY} r={95} fill={DUSK.sun} />
        {/* twin moon, pale, high left */}
        <circle cx={420} cy={180} r={30} fill="#f2d9c8" opacity={0.7} />
        <circle cx={480} cy={210} r={18} fill="#f2d9c8" opacity={0.55} />
      </Svg>
    </Layer>
    <Layer cam={cam} depth={4} blur={1 + blur}>
      <Svg>
        <path d="M -700 700 L -600 520 L -380 520 L -320 610 L -100 610 L -40 470 L 300 470 L 360 640 L 700 640 L 760 560 L 980 560 L 1060 700 Z" fill={DUSK.mesa} {...ink} strokeWidth={3} />
        <path d="M 1200 700 L 1300 500 L 1700 500 L 1760 600 L 2000 600 L 2060 450 L 2500 450 L 2600 700 Z" fill={DUSK.mesa} {...ink} strokeWidth={3} />
        <path d="M -40 470 L 300 470 L 260 520 L 0 520 Z M 1300 500 L 1700 500 L 1660 545 L 1330 545 Z M 2060 450 L 2500 450 L 2460 500 L 2090 500 Z" fill="#e09a68" />
        <path d="M 300 470 L 360 640 L 320 640 L 270 520 Z M 1700 500 L 1760 600 L 1720 600 L 1670 545 Z" fill={DUSK.mesaShade} />
      </Svg>
    </Layer>
    <Layer cam={cam} depth={2.5} blur={0.8 + blur}>
      <Svg>
        <path d="M -700 760 Q -200 660 400 720 Q 900 770 1400 690 Q 1900 640 2600 730 L 2600 1100 L -700 1100 Z" fill={DUSK.dune} {...ink} strokeWidth={2.5} />
        {[-300, 260, 1280, 1900].map((x, i) => (
          <Vaporator key={x} x={x} y={735 - (i % 2) * 20} s={0.55 + (i % 2) * 0.12} />
        ))}
        <Hut x={-120} y={735} s={0.45} lit />
        <Hut x={1600} y={710} s={0.4} lit />
      </Svg>
      <MistBands y0={700} y1={760} color="#f6cf9a" count={4} opacity={0.35} speed={1.4} seed="dskhaze" blur={14} />
    </Layer>
  </>
);

/** Sand floor of the village (character plane), with ripples. */
export const SandFloor: React.FC<{ y?: number }> = ({ y = 800 }) => (
  <g>
    <rect x={-800} y={y} width={3520} height={700} fill={DUSK.sand} />
    <rect x={-800} y={y} width={3520} height={14} fill={DUSK.sandShade} opacity={0.6} />
    {new Array(14).fill(0).map((_, i) => {
      const yy = y + 30 + i * i * 4 + i * 10;
      const x0 = -700 + random(`rip${i}`) * 600;
      return <path key={i} d={`M ${x0} ${yy} q 240 -14 480 0 t 480 0 t 480 0 t 480 0 t 480 0`} fill="none" stroke={DUSK.sandShade} strokeWidth={3} opacity={0.55} />;
    })}
  </g>
);

/** Blowing sand streaks low across the ground. */
export const SandDrift: React.FC<{ y0?: number; y1?: number; speed?: number; seed?: string }> = ({ y0 = 820, y1 = 1060, speed = 18, seed = "sd" }) => {
  const f = useCurrentFrame();
  return (
    <Svg style={{ pointerEvents: "none" }}>
      {new Array(16).fill(0).map((_, i) => {
        const len = 160 + random(`${seed}l${i}`) * 260;
        const per = 1920 + len + 400;
        const x = ((random(`${seed}x${i}`) * per + f * speed * (0.6 + random(`${seed}s${i}`))) % per) - len - 200;
        const y = y0 + random(`${seed}y${i}`) * (y1 - y0);
        return <path key={i} d={`M ${x} ${y} q ${len / 2} -8 ${len} 0`} fill="none" stroke="#fbe2b8" strokeWidth={2.5} opacity={0.4} strokeLinecap="round" />;
      })}
    </Svg>
  );
};

// ---------------------------------------------------------------------------
// SKYREACH temple courtyard (the trial set, shot 2), now in soft morning light, 20 years on.
export const TEMPLE_SUN = { x: 1500, y: 300 };
export const TempleSet: React.FC<{ cam: Cam; warm?: number }> = ({ cam, warm = 0 }) => (
  <>
    <Layer cam={cam} depth={6} blur={2}>
      <Svg>
        <defs>
          <linearGradient id="tmsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9fc0d4" />
            <stop offset="0.6" stopColor="#e3e6da" />
            <stop offset="1" stopColor="#f5e4bd" />
          </linearGradient>
        </defs>
        <rect x={-700} y={-500} width={3320} height={1800} fill="url(#tmsky)" />
        <rect x={-700} y={-500} width={3320} height={1800} fill="#ffcf8a" opacity={0.12 * warm} />
        <circle cx={1500} cy={300} r={90} fill="#fff6dc" opacity={0.95} />
      </Svg>
    </Layer>
    <Layer cam={cam} depth={4} blur={1.5}>
      <Svg>
        <path d="M -400 640 L -100 420 L 120 560 L 380 360 L 640 560 L 900 400 L 1160 580 L 1420 380 L 1700 560 L 1980 420 L 2300 600 L 2300 900 L -400 900 Z" fill="#91a7b8" {...ink} strokeWidth={2.5} />
        <path d="M 380 360 L 330 410 L 360 400 L 400 420 L 430 395 Z M 1420 380 L 1370 430 L 1410 420 L 1440 438 L 1470 420 Z M 900 400 L 860 440 L 900 432 L 940 445 Z" fill="#eef3f5" />
        {[[1180, 360, 150], [1225, 320, 190], [1270, 380, 130]].map(([x, top, h], i) => (
          <path key={i} d={`M ${x - 16} ${top + h} L ${x - 12} ${top + 20} L ${x} ${top} L ${x + 12} ${top + 20} L ${x + 16} ${top + h} Z`} fill="#6f7f8c" {...ink} strokeWidth={2} />
        ))}
      </Svg>
    </Layer>
    <Layer cam={cam} depth={3.2} blur={1.5}>
      <Svg>
        <path d="M -400 700 L 0 520 L 260 640 L 560 500 L 860 650 L 1240 520 L 1560 660 L 1900 540 L 2300 680 L 2300 900 L -400 900 Z" fill="#7f95a6" />
      </Svg>
      <MistBands y0={600} y1={720} color="#f4f1e8" count={6} opacity={0.75} speed={2.4} seed="tmcloud" blur={16} />
    </Layer>
    <Layer cam={cam} depth={1.5} blur={1}>
      <Svg>
        <rect x={-500} y={700} width={2920} height={20} fill="#d6ccb2" {...ink} strokeWidth={2} />
        {new Array(40).fill(0).map((_, i) => (
          <rect key={i} x={-480 + i * 74} y={720} width={30} height={46} rx={6} fill="#c3b99f" {...ink} strokeWidth={2} />
        ))}
        <rect x={-500} y={762} width={2920} height={18} fill="#b1a78e" {...ink} strokeWidth={2} />
      </Svg>
    </Layer>
  </>
);

export const TempleFloor: React.FC = () => (
  <g>
    <rect x={-500} y={780} width={2920} height={500} fill="#b4ae9d" />
    {new Array(9).fill(0).map((_, i) => (
      <line key={`h${i}`} x1={-500} y1={780 + i * i * 6 + i * 14} x2={2420} y2={780 + i * i * 6 + i * 14} stroke="#8e8878" strokeWidth={2} />
    ))}
    {new Array(31).fill(0).map((_, i) => {
      const x = -540 + i * 100;
      return <line key={`v${i}`} x1={960 + (x - 960) * 0.35} y1={780} x2={960 + (x - 960) * 1.6} y2={1280} stroke="#8e8878" strokeWidth={2} />;
    })}
    <ellipse cx={960} cy={960} rx={430} ry={70} fill="none" stroke="#e2cf9c" strokeWidth={5} />
  </g>
);

export const Column: React.FC<{ x: number; top: number; w: number; h: number }> = ({ x, top, w, h }) => (
  <g>
    <rect x={x - w / 2} y={top + 40} width={w} height={h - 80} fill="#b3aa94" {...ink} strokeWidth={3} />
    <rect x={x - w / 2} y={top + 40} width={w * 0.3} height={h - 80} fill="#8f8775" opacity={0.8} />
    {[0.2, 0.4, 0.6, 0.8].map((k) => (
      <line key={k} x1={x - w / 2 + w * k} y1={top + 50} x2={x - w / 2 + w * k} y2={top + h - 50} stroke="#857d6c" strokeWidth={3} opacity={0.7} />
    ))}
    <rect x={x - w / 2 - 18} y={top} width={w + 36} height={44} rx={4} fill="#d8cfb6" {...ink} strokeWidth={3} />
    <rect x={x - w / 2 - 24} y={top + h - 44} width={w + 48} height={44} rx={4} fill="#c9c0a6" {...ink} strokeWidth={3} />
  </g>
);

// ---------------------------------------------------------------------------
// The overlook (the knight set, shot 3), at dawn: storm gone, gold sky.
export const Monolith: React.FC<{ x: number; base: number; w: number; h: number; tone?: string; shade?: string }> = ({ x, base, w, h, tone = "#6a6f86", shade = "#4d5168" }) => (
  <g>
    <path d={`M ${x - w / 2} ${base} L ${x - w / 2 + 6} ${base - h + 30} L ${x} ${base - h} L ${x + w / 2 - 4} ${base - h + 24} L ${x + w / 2} ${base} Z`} fill={tone} {...ink} strokeWidth={3} />
    <path d={`M ${x - w / 2} ${base} L ${x - w / 2 + 6} ${base - h + 30} L ${x - w * 0.1} ${base - h + 8} L ${x - w * 0.12} ${base} Z`} fill={shade} />
    <rect x={x - w * 0.18} y={base - h * 0.75} width={w * 0.36} height={h * 0.3} fill="none" stroke="#e8c990" strokeWidth={3} opacity={0.55} />
    <path d={`M ${x + w / 2 - 4} ${base - h + 24} L ${x + w / 2} ${base}`} stroke="#ffd58a" strokeWidth={5} opacity={0.7} />
  </g>
);

export const OverlookDawn: React.FC<{ cam: Cam; sunX?: number; sunY?: number }> = ({ cam, sunX = 1180, sunY = 610 }) => (
  <>
    <Layer cam={cam} depth={6} blur={2}>
      <Svg>
        <defs>
          <linearGradient id="odsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3d4a78" />
            <stop offset="0.45" stopColor="#c98a8a" />
            <stop offset="0.7" stopColor="#f6c27e" />
            <stop offset="1" stopColor="#fbe3b0" />
          </linearGradient>
          <radialGradient id="odsun" gradientUnits="userSpaceOnUse" cx={sunX} cy={sunY} r={800}>
            <stop offset="0" stopColor="#fff4d0" stopOpacity="1" />
            <stop offset="1" stopColor="#ffd890" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x={-700} y={-500} width={3320} height={1900} fill="url(#odsky)" />
        <rect x={-700} y={-500} width={3320} height={1900} fill="url(#odsun)" opacity={0.85} />
        <circle cx={sunX} cy={sunY} r={100} fill="#fff6dc" />
        {/* thin dawn cloud streaks, outlined */}
        <path d="M -200 330 Q 300 300 760 330 Q 520 350 -200 352 Z" fill="#f2b9a0" opacity={0.75} />
        <path d="M 1300 260 Q 1800 230 2300 262 Q 1900 282 1300 280 Z" fill="#f2b9a0" opacity={0.7} />
      </Svg>
    </Layer>
    <Layer cam={cam} depth={4} blur={1.5}>
      <Svg>
        <path d="M -500 700 L -200 480 L 80 600 L 360 440 L 640 600 L 960 470 L 1260 610 L 1540 450 L 1820 600 L 2100 470 L 2400 640 L 2400 1000 L -500 1000 Z" fill="#8f7896" {...ink} strokeWidth={2.5} />
        <path d="M 360 440 L 300 500 L 380 480 Z M 960 470 L 900 530 L 980 512 Z M 1540 450 L 1480 510 L 1560 494 Z" fill="#f7d6a8" opacity={0.8} />
      </Svg>
      <MistBands y0={600} y1={700} color="#f7d7b0" count={5} opacity={0.5} speed={1} seed="odvalley" blur={18} />
    </Layer>
    <Layer cam={cam} depth={2.6} blur={1.2}>
      <Svg>
        <path d="M -500 760 L 0 600 L 420 700 L 900 620 L 1380 710 L 1900 610 L 2400 740 L 2400 1000 L -500 1000 Z" fill="#6c5a78" {...ink} strokeWidth={2} />
      </Svg>
    </Layer>
  </>
);

export const OverlookTerrace: React.FC = () => (
  <g>
    <rect x={-600} y={790} width={3120} height={600} fill="#5d5568" />
    {new Array(8).fill(0).map((_, i) => (
      <line key={`h${i}`} x1={-600} y1={790 + i * i * 7 + i * 12} x2={2520} y2={790 + i * i * 7 + i * 12} stroke="#7a7085" strokeWidth={2} />
    ))}
    {new Array(31).fill(0).map((_, i) => {
      const x = -540 + i * 100;
      return <line key={`v${i}`} x1={960 + (x - 960) * 0.3} y1={790} x2={960 + (x - 960) * 1.8} y2={1390} stroke="#7a7085" strokeWidth={2} />;
    })}
    <ellipse cx={1180} cy={830} rx={700} ry={40} fill="#ffd59a" opacity={0.25} style={{ filter: "blur(14px)" }} />
    <Monolith x={250} base={900} w={150} h={420} />
    <Monolith x={500} base={850} w={90} h={250} />
    <Monolith x={1460} base={850} w={90} h={230} />
    <Monolith x={1700} base={905} w={150} h={440} />
  </g>
);

// ---------------------------------------------------------------------------
/** The wooden training sphere (prop P02): the thread from birth to the close. */
export const Sphere: React.FC<{ x: number; y: number; r?: number; spin?: number; glow?: number }> = ({ x, y, r = 46, spin = 0, glow = 0 }) => {
  const k = r / 46;
  return (
    <g>
      {glow > 0.02 && <circle cx={x} cy={y} r={r * 1.8} fill="#ffe2a0" opacity={0.4 * glow} style={{ filter: "blur(14px)" }} />}
      <g transform={`translate(${x} ${y}) rotate(${spin}) scale(${k})`}>
        <circle r={46} fill="#b0703c" {...ink} strokeWidth={5 / Math.max(0.6, k)} />
        <path d="M -44 -8 Q 0 10 44 -8 M 0 -46 Q -14 0 0 46 M -30 -34 Q 10 -14 36 -30" fill="none" stroke="#6b3e1c" strokeWidth={3.5} />
      </g>
      {/* highlight stays put (it's the light, not the wood) */}
      <path d={`M ${x - r * 0.65} ${y - r * 0.43} Q ${x - r * 0.43} ${y - r * 0.78} ${x} ${y - r * 0.87}`} fill="none" stroke="#f0c08a" strokeWidth={5 * k} strokeLinecap="round" />
    </g>
  );
};

/** Orbiting Force motes around a lifted object. */
export const Motes: React.FC<{ x: number; y: number; r: number; t: number; o: number; n?: number }> = ({ x, y, r, t, o, n = 4 }) => (
  <g opacity={o}>
    {new Array(n).fill(0).map((_, k) => {
      const a = (t * 7 + (k * 360) / n) * (Math.PI / 180);
      return <circle key={k} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r * 0.3} r={4} fill="#fff1c8" />;
    })}
  </g>
);
