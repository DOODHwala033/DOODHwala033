import React, { useId } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { gust, snoise, windAt, windDrift } from "./Wind";
import { INK } from "../theme";

// Wind-reactive scenery: trees, clouds, birds, leaves, dust, tumbleweed,
// curtains, a crib mobile (pendulum physics) and impact dust puffs.

// ---------------------------------------------------------------- tree
export const SwayTree: React.FC<{
  x: number; // trunk base
  y: number;
  scale?: number;
  dark?: string;
  mid?: string;
  lit?: string;
  trunk?: string;
  seed?: string;
  shadow?: boolean;
  lightFrom?: "left" | "right";
}> = ({ x, y, scale = 1, dark = "#3f8a38", mid = "#4fa344", lit = "#6cc055", trunk = "#7a5a3a", seed = "tree", shadow = true, lightFrom = "left" }) => {
  const frame = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  const w = windAt(frame, x);
  const bend = w * 3.2 + Math.sin(frame * 0.07 + x) * 0.6; // degrees at the crown
  const lit1 = lightFrom === "left" ? -1 : 1;
  const blobs = [
    [0, -250, 110],
    [-85, -200, 80],
    [85, -205, 82],
    [-50, -300, 75],
    [55, -295, 78],
    [0, -170, 85],
  ] as const;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <defs>
        <clipPath id={`can${id}`}>
          {blobs.map(([bx, by, r], i) => (
            <circle key={i} cx={bx} cy={by} r={r} />
          ))}
        </clipPath>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {shadow && (
          <ellipse
            cx={-lit1 * 60 + bend * 4}
            cy={6}
            rx={170}
            ry={26}
            fill="#14280f"
            opacity={0.3}
            style={{ filter: "blur(6px)" }}
          />
        )}
        {/* trunk bends slightly with the canopy */}
        <path
          d={`M -18 0 Q ${-14 + bend} -90 ${-10 + bend * 2.2} -170 L ${10 + bend * 2.2} -170 Q ${14 + bend} -90 18 0 Z`}
          fill={trunk}
          stroke={INK}
          strokeWidth={3}
        />
        <path d={`M ${-6 + bend * 1.5} -120 L ${-45 + bend * 2} -170`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <path d={`M ${-6 + bend * 1.5} -120 L ${-45 + bend * 2} -170`} stroke={trunk} strokeWidth={5} strokeLinecap="round" />
        <g transform={`rotate(${bend} 0 -150)`}>
          {/* outline pass: thick ink strokes under the fills merge into one silhouette line */}
          {blobs.map(([bx, by, r], i) => (
            <circle key={`o${i}`} cx={bx} cy={by} r={r} fill="none" stroke={INK} strokeWidth={6} />
          ))}
          {blobs.map(([bx, by, r], i) => {
            const flutter = snoise(frame / 9 + i * 3.1, i) * 2 * (0.4 + w);
            return <circle key={i} cx={bx + flutter} cy={by} r={r} fill={mid} />;
          })}
          <g clipPath={`url(#can${id})`}>
            {/* shade on the side away from light + underside */}
            <ellipse cx={-lit1 * 120} cy={-200} rx={140} ry={170} fill={dark} />
            <ellipse cx={0} cy={-110} rx={190} ry={60} fill={dark} opacity={0.8} />
            {/* lit clumps */}
            {[
              [lit1 * 40, -300, 52],
              [lit1 * 80, -230, 40],
              [lit1 * -10, -255, 36],
            ].map(([cx, cy, r], i) => (
              <circle key={i} cx={cx + snoise(frame / 8 + i, 5) * 3 * (0.4 + w)} cy={cy} r={r} fill={lit} />
            ))}
            {/* leaf-cluster texture marks */}
            {new Array(22).fill(0).map((_, i) => {
              const lx = (random(`${seed}lx${i}`) - 0.5) * 300;
              const ly = -330 + random(`${seed}ly${i}`) * 220;
              const fl = Math.sin(frame * 0.5 + i) * 2 * (0.3 + w);
              return (
                <path
                  key={i}
                  d={`M ${lx - 9} ${ly + fl} q 9 -8 18 0`}
                  stroke={lx * lit1 > 0 ? "#9be07a" : "#2f6e2a"}
                  strokeWidth={3}
                  fill="none"
                  strokeLinecap="round"
                  opacity={0.8}
                />
              );
            })}
          </g>
        </g>
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- clouds
export const DriftClouds: React.FC<{
  clouds: { x: number; y: number; s: number }[];
  speed?: number; // px per frame
  color?: string;
  shade?: string;
  blur?: number;
}> = ({ clouds, speed = 0.35, color = "#ffffff", shade = "#d7e6f2", blur = 3 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, filter: `blur(${blur}px)`, pointerEvents: "none" }}>
      {clouds.map((c, i) => {
        const x = ((c.x + frame * speed * (0.6 + c.s * 0.4) + 2400) % 2400) - 240;
        return (
          <g key={i} transform={`translate(${x} ${c.y}) scale(${c.s})`}>
            <rect x={-10} y={10} width={180} height={50} rx={25} fill={shade} />
            <circle cx={10} cy={10} r={52} fill={color} />
            <circle cx={78} cy={-18} r={70} fill={color} />
            <circle cx={150} cy={8} r={50} fill={color} />
            <rect x={10} y={0} width={140} height={50} fill={color} />
          </g>
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- birds
export const Birds: React.FC<{ count?: number; y?: number; color?: string; seed?: string; speed?: number }> = ({
  count = 5,
  y = 220,
  color = "#2a2a3a",
  seed = "b",
  speed = 3.2,
}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      {new Array(count).fill(0).map((_, i) => {
        const ox = random(`${seed}x${i}`) * 300;
        const oy = (random(`${seed}y${i}`) - 0.5) * 120;
        const x = -200 + ox + frame * speed * (0.9 + random(`${seed}v${i}`) * 0.3);
        const yy = y + oy + Math.sin(frame / 20 + i) * 8;
        const flap = Math.sin(frame * 0.55 + i * 1.3);
        const s = 0.7 + random(`${seed}s${i}`) * 0.6;
        return (
          <path
            key={i}
            d={`M ${x - 18 * s} ${yy - flap * 9 * s} Q ${x - 8 * s} ${yy - 4 * s} ${x} ${yy} Q ${x + 8 * s} ${yy - 4 * s} ${x + 18 * s} ${yy - flap * 9 * s}`}
            stroke={color}
            strokeWidth={3.2 * s}
            fill="none"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- leaves
export const BlowingLeaves: React.FC<{
  count?: number;
  colors?: string[];
  y0?: number;
  y1?: number;
  seed?: string;
  speed?: number;
  size?: number;
}> = ({ count = 18, colors = ["#7cc24e", "#e0b040", "#c8702c", "#9bd060"], y0 = 100, y1 = 900, seed = "lf", speed = 3, size = 1 }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const drift = windDrift(frame, speed, 2);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      {new Array(count).fill(0).map((_, i) => {
        const r = (k: string) => random(`${seed}${k}${i}`);
        const span = width + 300;
        const x = ((r("x") * span + drift * (0.7 + r("v") * 0.6)) % span) - 150;
        const y = y0 + r("y") * (y1 - y0) + Math.sin(frame / (14 + r("f") * 10) + i) * 40 + ((frame * 0.6) % 200) * r("fall");
        const rot = frame * (4 + r("s") * 8) * (r("d") > 0.5 ? 1 : -1);
        const flip = Math.cos(frame / (6 + r("p") * 6) + i);
        const s = (0.7 + r("z") * 0.8) * size;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip * s} ${s})`}>
            <path d="M -12 0 Q 0 -9 12 0 Q 0 9 -12 0 Z" fill={colors[i % colors.length]} stroke={INK} strokeWidth={1.4} />
            <line x1={-10} y1={0} x2={10} y2={0} stroke={INK} strokeWidth={1} opacity={0.6} />
          </g>
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- dust/wind streaks
// Long faint curved strokes that race along the wind direction: makes wind
// visible in deserts and fields.
export const WindStreaks: React.FC<{ count?: number; y0?: number; y1?: number; color?: string; seed?: string; opacity?: number }> = ({
  count = 8,
  y0 = 300,
  y1 = 1000,
  color = "#fff4dc",
  seed = "ws",
  opacity = 0.35,
}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", mixBlendMode: "screen" }}>
      {new Array(count).fill(0).map((_, i) => {
        const r = (k: string) => random(`${seed}${k}${i}`);
        const life = 45 + r("l") * 30;
        const t = ((frame + r("o") * life) % life) / life; // 0..1
        const len = 220 + r("n") * 260;
        const x = -400 + t * 2600 + r("x") * 300;
        const y = y0 + r("y") * (y1 - y0);
        const a = Math.sin(t * Math.PI) * opacity * (0.5 + gust(frame));
        const wob = 18 + r("w") * 20;
        return (
          <path
            key={i}
            d={`M ${x} ${y} q ${len * 0.25} ${-wob} ${len * 0.5} 0 t ${len * 0.5} 0`}
            stroke={color}
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
            opacity={a}
          />
        );
      })}
    </svg>
  );
};

// Sand / dust particles skimming the ground
export const SandDrift: React.FC<{ y0: number; y1: number; count?: number; color?: string; seed?: string }> = ({
  y0,
  y1,
  count = 70,
  color = "#f6d6a8",
  seed = "sd",
}) => {
  const frame = useCurrentFrame();
  const drift = windDrift(frame, 6, 4);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      {new Array(count).fill(0).map((_, i) => {
        const r = (k: string) => random(`${seed}${k}${i}`);
        const x = ((r("x") * 2200 + drift * (0.6 + r("v") * 0.8)) % 2200) - 140;
        const y = y0 + r("y") * (y1 - y0) - Math.abs(Math.sin(frame / 7 + i)) * 10 * r("h");
        return <ellipse key={i} cx={x} cy={y} rx={2 + r("s") * 4} ry={1 + r("s") * 1.5} fill={color} opacity={0.4 + r("o") * 0.4} />;
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- tumbleweed
// Rolls with the wind and bounces (bounce height decays slightly per hop).
export const Tumbleweed: React.FC<{ y: number; startX?: number; size?: number; speed?: number; delay?: number }> = ({
  y,
  startX = -150,
  size = 70,
  speed = 7,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const t = Math.max(0, frame - delay);
  const x = startX + windDrift(t, speed / 1.15, 7);
  const hop = 26;
  const ph = (t % hop) / hop;
  const hopH = size * (0.9 + 0.3 * Math.sin(t / 30));
  const yy = y - Math.sin(ph * Math.PI) * hopH;
  const rot = ((x - startX) / size) * (180 / Math.PI);
  const sq = ph < 0.08 || ph > 0.94 ? 0.86 : 1; // squash on contact
  const shadowS = 1 - Math.sin(ph * Math.PI) * 0.5;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <ellipse cx={x} cy={y + size * 0.95} rx={size * 0.9 * shadowS} ry={size * 0.14 * shadowS} fill="#3a2010" opacity={0.3} />
      <g transform={`translate(${x} ${yy + size * (1 - sq)}) scale(${2 - sq} ${sq}) rotate(${rot})`}>
        <circle r={size} fill="#a8804a" opacity={0.25} />
        {new Array(16).fill(0).map((_, i) => {
          const a = (i / 16) * Math.PI * 2;
          const b = a + 2.2;
          return (
            <path
              key={i}
              d={`M ${Math.cos(a) * size} ${Math.sin(a) * size} Q ${Math.cos(a + 1) * size * 0.2} ${Math.sin(a + 1) * size * 0.2} ${Math.cos(b) * size * 0.95} ${Math.sin(b) * size * 0.95}`}
              stroke={i % 3 ? "#8a6234" : "#5e3e1e"}
              strokeWidth={4}
              fill="none"
              strokeLinecap="round"
            />
          );
        })}
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- curtain
// Billowing cloth: right edge (or left) swings out with the wind, folds
// ripple down the length.
export const Curtain: React.FC<{ x: number; y: number; width: number; height: number; side?: 1 | -1; color?: string; strength?: number }> = ({
  x,
  y,
  width,
  height,
  side = 1,
  color = "#7a3a4a",
  strength = 1,
}) => {
  const frame = useCurrentFrame();
  const w = windAt(frame, x, { strength });
  const pts: string[] = [];
  const n = 10;
  // free edge
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const billow = side * (w * 55 * t * t + Math.sin(frame * 0.12 - t * 4) * 10 * t * (0.3 + w));
    pts.push(`${x + side * width + billow} ${y + t * height}`);
  }
  // hem swings inward/outward, fixed edge stays on the rod
  const hemSwing = side * w * 40;
  const d = `M ${x} ${y} L ${pts.join(" L ")} Q ${x + side * width * 0.5 + hemSwing * 0.5} ${y + height + 14} ${x + hemSwing * 0.2} ${y + height} Z`;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <path d={d} fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {[0.3, 0.55, 0.8].map((f, i) => (
        <path
          key={i}
          d={`M ${x + side * width * f} ${y + 4} Q ${x + side * width * f + side * w * 20 * f} ${y + height * 0.5} ${x + side * width * f + side * w * 45 * f} ${y + height - 6}`}
          stroke="rgba(0,0,0,0.28)"
          strokeWidth={6}
          fill="none"
        />
      ))}
      <rect x={Math.min(x, x + side * width) - 20} y={y - 10} width={width + 40} height={10} rx={5} fill="#c8a467" stroke={INK} strokeWidth={3} />
    </svg>
  );
};

// ---------------------------------------------------------------- crib mobile (pendulum physics)
// θ'' = -(g/L)·sin θ - c·θ' + wind push, integrated per frame from frame 0.
export const Mobile: React.FC<{ x: number; y: number; length?: number; color?: string }> = ({ x, y, length = 160, color = "#f3e6b0" }) => {
  const frame = useCurrentFrame();
  const sim = (L: number, k: number, push: number) => {
    let th = 0.15;
    let v = 0;
    for (let f = 0; f <= frame; f++) {
      const force = push * (windAt(f, x) - 0.6) * 0.004;
      v += (-(9.8 / L) * 0.06 * Math.sin(th) - k * v + force) * 1;
      th += v;
    }
    return th;
  };
  const main = sim(length, 0.02, 1);
  const items = [-70, 0, 70];
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <g transform={`translate(${x} ${y}) rotate(${(main * 180) / Math.PI})`}>
        <line x1={0} y1={0} x2={0} y2={length * 0.5} stroke={INK} strokeWidth={3} />
        <path d={`M -90 ${length * 0.5} Q 0 ${length * 0.5 - 22} 90 ${length * 0.5}`} stroke={INK} strokeWidth={5} fill="none" />
        {items.map((ix, i) => {
          const sub = Math.sin(frame * (0.09 + i * 0.013) + i) * 0.25 + main * 1.6;
          const L = 60 + i * 18;
          return (
            <g key={i} transform={`translate(${ix} ${length * 0.5 - (ix === 0 ? 11 : 0)}) rotate(${(sub * 180) / Math.PI})`}>
              <line x1={0} y1={0} x2={0} y2={L} stroke={INK} strokeWidth={2} />
              {i === 1 ? (
                <path d={`M 0 ${L - 4} a 22 22 0 1 0 14 40 a 17 17 0 1 1 -14 -40 Z`} fill={color} stroke={INK} strokeWidth={3} />
              ) : (
                <path
                  d={`M 0 ${L} l 7 14 l 15 2 l -11 10 l 3 15 l -14 -8 l -14 8 l 3 -15 l -11 -10 l 15 -2 Z`}
                  fill={i === 0 ? "#f7c948" : "#9fc6ff"}
                  stroke={INK}
                  strokeWidth={3}
                  strokeLinejoin="round"
                />
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- dust puff on impact/landing
export const DustPuff: React.FC<{ x: number; y: number; at: number; color?: string; size?: number; count?: number }> = ({
  x,
  y,
  at,
  color = "#efe2c4",
  size = 1,
  count = 9,
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > 30) return null;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      {new Array(count).fill(0).map((_, i) => {
        const a = Math.PI + (i / (count - 1)) * Math.PI; // upward half
        const dist = (1 - Math.exp(-t / 6)) * 90 * size * (0.6 + random(`dp${i}`) * 0.6);
        const r = (14 + t * 1.4) * size * (0.7 + random(`dr${i}`) * 0.5);
        return (
          <circle
            key={i}
            cx={x + Math.cos(a) * dist}
            cy={y + Math.sin(a) * dist * 0.45}
            r={r}
            fill={color}
            stroke={INK}
            strokeOpacity={0.3}
            strokeWidth={1.5}
            opacity={Math.max(0, 1 - t / 30) * 0.85}
          />
        );
      })}
    </svg>
  );
};
