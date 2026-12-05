import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { INK } from "../LoreStyle/theme";

// Production-bible timing: 10.0 s, 240 frames @ 24 fps, edits at 3.0 s and 7.0 s.
export const FPS = 24;
export const TOTAL = 240;
export const SHOT1 = { from: 0, dur: 72 }; // Birth   0:00-0:03
export const SHOT2 = { from: 72, dur: 96 }; // Trial   0:03-0:07
export const SHOT3 = { from: 168, dur: 72 }; // Jedi    0:07-0:10

export const W = 1920;
export const H = 1080;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Palette from the bible (pages 5-7)
export const PAL = {
  cream: "#F5EFE6",
  ochre: "#B08968",
  sand: "#D6C7B2",
  sandShade: "#b8a68e",
  umber: "#5C4033",
  umberShade: "#463026",
  slate: "#334155",
  slateShade: "#252f3f",
  taupe: "#6f7d8e",
  taupeShade: "#56636f",
  ivory: "#ece4d2",
  ivoryShade: "#cfc4ad",
  blade: "#38BDF8",
  skin: "#c08a64", // olive-tan skin study
  skinShade: "#9c6b4b",
  hair: "#2a1a12",
  boot: "#3a2a22",
  bootShade: "#2a1d17",
  brass: "#c9a24f",
};

export const ease = (f: number, a: number, b: number, from = 0, to = 1, e = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: e });

// --- 2.5D camera ------------------------------------------------------------
// Flat layers moved at different speeds (the lore kit's multi-plane camera),
// with zoom about a focus point and a little roll.
export type Cam = { x: number; y: number; zoom: number; roll?: number; fx?: number; fy?: number };

export const Layer: React.FC<{
  cam: Cam;
  depth: number; // 1 = character plane; >1 farther (moves less); <1 nearer (moves more)
  blur?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ cam, depth, blur = 0, children, style }) => {
  const f = 1 / depth;
  const zoom = 1 + (cam.zoom - 1) * Math.min(1.6, f);
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${-cam.x * f}px, ${-cam.y * f}px) scale(${zoom})`,
        transformOrigin: `${cam.fx ?? W / 2}px ${cam.fy ?? H / 2}px`,
        filter: blur ? `blur(${blur}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const Rolled: React.FC<{ roll: number; children: React.ReactNode }> = ({ roll, children }) => (
  <AbsoluteFill style={{ transform: `rotate(${roll}deg) scale(${1 + Math.abs(roll) * 0.02})` }}>{children}</AbsoluteFill>
);

// Full-frame SVG in 1920x1080 units
export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>
    {children}
  </svg>
);

// --- FX ---------------------------------------------------------------------
export const Rain: React.FC<{ count?: number; color?: string; opacity?: number; seed?: string }> = ({
  count = 140,
  color = "#a9c4e6",
  opacity = 0.45,
  seed = "rain",
}) => {
  const frame = useCurrentFrame();
  return (
    <Svg style={{ pointerEvents: "none" }}>
      {new Array(count).fill(0).map((_, i) => {
        const x0 = random(`${seed}x${i}`) * (W + 400) - 200;
        const sp = 38 + random(`${seed}s${i}`) * 30;
        const len = 26 + random(`${seed}l${i}`) * 34;
        const y = ((random(`${seed}y${i}`) * H + frame * sp) % (H + 200)) - 100;
        const x = x0 - (y + 100) * 0.18;
        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x - len * 0.18}
            y2={y + len}
            stroke={color}
            strokeWidth={random(`${seed}w${i}`) > 0.8 ? 2.4 : 1.4}
            strokeLinecap="round"
            opacity={opacity * (0.5 + random(`${seed}o${i}`) * 0.5)}
          />
        );
      })}
    </Svg>
  );
};

// Horizontal mist / cloud bands that drift
export const MistBands: React.FC<{
  y0: number;
  y1: number;
  color: string;
  count?: number;
  opacity?: number;
  speed?: number;
  seed?: string;
  blur?: number;
}> = ({ y0, y1, color, count = 5, opacity = 0.5, speed = 1, seed = "mist", blur = 14 }) => {
  const frame = useCurrentFrame();
  return (
    <Svg style={{ filter: `blur(${blur}px)` }}>
      {new Array(count).fill(0).map((_, i) => {
        const y = y0 + ((y1 - y0) * i) / Math.max(1, count - 1);
        const w = 900 + random(`${seed}w${i}`) * 900;
        const x = ((random(`${seed}x${i}`) * (W + w) + frame * speed * (0.6 + random(`${seed}v${i}`))) % (W + w)) - w;
        const h = 40 + random(`${seed}h${i}`) * 50;
        return <ellipse key={i} cx={x + w / 2} cy={y} rx={w / 2} ry={h} fill={color} opacity={opacity * (0.6 + 0.4 * random(`${seed}o${i}`))} />;
      })}
    </Svg>
  );
};

// Comic-style spark burst (FX03 deflection flash)
export const Spark: React.FC<{ x: number; y: number; t: number; color?: string; size?: number }> = ({
  x,
  y,
  t,
  color = "#ffd27a",
  size = 120,
}) => {
  if (t < 0 || t > 1) return null;
  const r = size * (0.35 + 0.65 * Easing.out(Easing.cubic)(t));
  const o = 1 - t;
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r * 0.55} fill="#fff7dc" opacity={0.85} style={{ filter: "blur(10px)" }} />
      {new Array(14).fill(0).map((_, i) => {
        const a = (i / 14) * Math.PI * 2 + (i % 2) * 0.2;
        const l = r * (i % 2 ? 0.7 : 1.1);
        return (
          <line
            key={i}
            x1={x + Math.cos(a) * r * 0.18}
            y1={y + Math.sin(a) * r * 0.18}
            x2={x + Math.cos(a) * l}
            y2={y + Math.sin(a) * l}
            stroke={color}
            strokeWidth={i % 2 ? 3 : 5}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

// Whip-pan streak: horizontal motion-blur bars over a cut
export const WhipStreaks: React.FC<{ t: number; color?: string }> = ({ t, color = "#ffffff" }) => {
  if (t <= 0 || t >= 1) return null;
  const o = Math.sin(t * Math.PI);
  return (
    <Svg style={{ pointerEvents: "none", mixBlendMode: "screen", filter: "blur(6px)" }}>
      {new Array(22).fill(0).map((_, i) => {
        const y = random(`ws${i}`) * H;
        const w = 300 + random(`wsw${i}`) * 900;
        const x = W - (t * (W + w * 2)) + random(`wsx${i}`) * 600 - w;
        return <rect key={i} x={x} y={y} width={w} height={3 + random(`wsh${i}`) * 10} fill={color} opacity={0.35 * o} rx={6} />;
      })}
    </Svg>
  );
};

export const ink = { stroke: INK, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
