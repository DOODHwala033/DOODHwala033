import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";

// Floating dust motes / embers. Present in almost every reference shot:
// small soft dots drifting up slowly, some out of focus.
export const Particles: React.FC<{
  color: string;
  count?: number;
  seed?: string;
  rise?: number; // px per second
}> = ({ color, count = 40, seed = "p", rise = 18 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(count).fill(0).map((_, i) => {
        const x0 = random(`${seed}x${i}`) * width;
        const y0 = random(`${seed}y${i}`) * height;
        const size = 2 + random(`${seed}s${i}`) * 6;
        const speed = 0.4 + random(`${seed}v${i}`);
        const y = (((y0 - t * rise * speed) % height) + height) % height;
        const x = x0 + Math.sin(t * 0.6 + i) * 14;
        const blur = size > 6 ? 3 : 0;
        const flicker = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.7));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              background: color,
              opacity: flicker,
              filter: `blur(${blur}px)`,
              boxShadow: `0 0 ${size * 2}px ${color}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Large out-of-focus circles, used in night streets and sci-fi shots
export const Bokeh: React.FC<{ colors: string[]; count?: number; seed?: string }> = ({
  colors,
  count = 12,
  seed = "b",
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {new Array(count).fill(0).map((_, i) => {
        const r = 40 + random(`${seed}r${i}`) * 90;
        const x = random(`${seed}x${i}`) * width + Math.sin(frame / 90 + i) * 10;
        const y = random(`${seed}y${i}`) * height * 0.8;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - r,
              top: y - r,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: colors[i % colors.length],
              opacity: 0.18 + random(`${seed}o${i}`) * 0.18,
              filter: "blur(4px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Soft radial pool of light, e.g. under a wall lamp or a window
export const LightPool: React.FC<{
  x: number;
  y: number;
  radius: number;
  color: string;
  strength?: number;
}> = ({ x, y, radius, color, strength = 0.55 }) => (
  <div
    style={{
      position: "absolute",
      left: x - radius,
      top: y - radius,
      width: radius * 2,
      height: radius * 2,
      borderRadius: "50%",
      background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
      opacity: strength,
      mixBlendMode: "screen",
      pointerEvents: "none",
    }}
  />
);

// Fan of god rays behind a hero (Arthur Morgan sunset shot)
export const GodRays: React.FC<{ x: number; y: number; color: string; rays?: number }> = ({
  x,
  y,
  color,
  rays = 9,
}) => {
  const frame = useCurrentFrame();
  return (
    <svg
      width="100%"
      height="100%"
      style={{ position: "absolute", inset: 0, mixBlendMode: "screen", pointerEvents: "none" }}
    >
      <defs>
        <radialGradient id="rayfade" cx={x} cy={y} r="1400" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={color} stopOpacity="0.5" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform={`rotate(${Math.sin(frame / 120) * 2} ${x} ${y})`}>
        {new Array(rays).fill(0).map((_, i) => {
          const a = (-170 + (i * 160) / (rays - 1)) * (Math.PI / 180);
          const w = 0.035;
          const L = 2200;
          const p1 = [x + Math.cos(a - w) * L, y + Math.sin(a - w) * L];
          const p2 = [x + Math.cos(a + w) * L, y + Math.sin(a + w) * L];
          return <polygon key={i} points={`${x},${y} ${p1} ${p2}`} fill="url(#rayfade)" />;
        })}
      </g>
    </svg>
  );
};

// Dark edges. Strength 0.25 (day) to 0.7 (night)
export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.55 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);

// Very light grain so flat vectors don't look sterile
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.06 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" seed={frame % 8} numOctaves="2" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};
