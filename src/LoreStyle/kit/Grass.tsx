import React, { useId, useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { windAt } from "./Wind";
import { INK } from "../theme";

// Wind-driven grass. Each blade is a tapered filled curve rooted at (x, y);
// its tip bends by the shared wind field sampled at the blade's x, so gusts
// roll across the field as a visible wave. Blades are depth-sorted (back to
// front), get taller toward the camera, and use 4-5 greens: dark roots, mid,
// lit and a few highlight blades. A soft dark band at the roots fakes
// ambient occlusion.

export type GrassPalette = { dark: string; mid: string; lit: string; highlight: string; root: string };

export const GRASS: Record<string, GrassPalette> = {
  day: { dark: "#3f8f2c", mid: "#59ad3a", lit: "#7ccd4c", highlight: "#a8e66a", root: "#2e6e22" },
  dusk: { dark: "#6b6a35", mid: "#8a8442", lit: "#b0a256", highlight: "#e0c27a", root: "#4d4426" },
  dry: { dark: "#8a6f3a", mid: "#b08f4a", lit: "#d4b066", highlight: "#f0d28a", root: "#5e4626" },
  night: { dark: "#1d2f3a", mid: "#2a4250", lit: "#3d5c6a", highlight: "#6f8fa0", root: "#122028" },
};

type Blade = { x: number; y: number; h: number; w: number; tone: keyof GrassPalette; phase: number; lean: number };

export const GrassField: React.FC<{
  x0?: number;
  x1?: number;
  y0: number; // far edge (top) of the field
  y1: number; // near edge (bottom)
  count?: number;
  height?: [number, number]; // blade height far -> near
  palette?: GrassPalette;
  clip?: string; // SVG path that bounds the field (e.g. a hill)
  seed?: string;
  wind?: number; // strength multiplier
  outline?: boolean; // thin ink outline on near blades (matches character line style)
}> = ({ x0 = -60, x1 = 1980, y0, y1, count = 500, height = [18, 70], palette = GRASS.day, clip, seed = "g", wind = 1, outline = false }) => {
  const frame = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  const blades = useMemo<Blade[]>(() => {
    const arr: Blade[] = [];
    for (let i = 0; i < count; i++) {
      const y = y0 + Math.pow(random(`${seed}y${i}`), 0.8) * (y1 - y0);
      const depth = (y - y0) / Math.max(1, y1 - y0);
      const r = random(`${seed}t${i}`);
      arr.push({
        x: x0 + random(`${seed}x${i}`) * (x1 - x0),
        y,
        h: (height[0] + (height[1] - height[0]) * depth) * (0.65 + random(`${seed}h${i}`) * 0.6),
        w: 3 + depth * 6 * (0.7 + random(`${seed}w${i}`) * 0.6),
        tone: r < 0.25 ? "dark" : r < 0.6 ? "mid" : r < 0.93 ? "lit" : "highlight",
        phase: random(`${seed}p${i}`) * Math.PI * 2,
        lean: (random(`${seed}l${i}`) - 0.5) * 0.5,
      });
    }
    return arr.sort((a, b) => a.y - b.y);
  }, [count, height, seed, x0, x1, y0, y1]);

  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      {clip && (
        <defs>
          <clipPath id={`gc${id}`}>
            <path d={clip} />
          </clipPath>
        </defs>
      )}
      <g clipPath={clip ? `url(#gc${id})` : undefined}>
        {blades.map((b, i) => {
          const wv = windAt(frame, b.x, { strength: wind });
          // bend: wind lean + per-blade flutter; taller blades bend more
          const bend = (b.lean + wv * 0.55 + Math.sin(frame * 0.45 + b.phase) * 0.06 * (0.4 + wv)) * b.h;
          const tipX = b.x + bend;
          const tipY = b.y - b.h * (1 - Math.min(0.35, Math.abs(bend) / b.h) * 0.5);
          const cx = b.x + bend * 0.35;
          const cy = b.y - b.h * 0.6;
          const d = `M ${b.x - b.w / 2} ${b.y} Q ${cx - b.w * 0.25} ${cy} ${tipX} ${tipY} Q ${cx + b.w * 0.25} ${cy} ${b.x + b.w / 2} ${b.y} Z`;
          const near = outline && b.y > y0 + (y1 - y0) * 0.7;
          return (
            <path
              key={i}
              d={d}
              fill={palette[b.tone]}
              stroke={near ? INK : undefined}
              strokeWidth={near ? 1.4 : undefined}
              strokeLinejoin="round"
            />
          );
        })}
      </g>
    </svg>
  );
};

// A clump of tall blades (for foreground framing or around fence posts / rocks)
export const GrassTuft: React.FC<{ x: number; y: number; scale?: number; palette?: GrassPalette; seed?: string; blur?: number }> = ({
  x,
  y,
  scale = 1,
  palette = GRASS.day,
  seed = "tuft",
  blur = 0,
}) => {
  const frame = useCurrentFrame();
  const n = 9;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none", filter: blur ? `blur(${blur}px)` : undefined }}>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        {new Array(n).fill(0).map((_, i) => {
          const spread = (i / (n - 1) - 0.5) * 2;
          const h = 110 + random(`${seed}${i}`) * 90 - Math.abs(spread) * 40;
          const wv = windAt(frame, x + spread * 40);
          const bend = (spread * 0.45 + wv * 0.5 + Math.sin(frame * 0.4 + i) * 0.05) * h;
          const w = 12;
          const tones: (keyof GrassPalette)[] = ["dark", "mid", "lit", "mid", "highlight", "lit", "mid", "dark", "lit"];
          return (
            <path
              key={i}
              d={`M ${spread * 30 - w / 2} 0 Q ${spread * 30 + bend * 0.3 - w * 0.2} ${-h * 0.6} ${spread * 30 + bend} ${-h} Q ${spread * 30 + bend * 0.3 + w * 0.2} ${-h * 0.6} ${spread * 30 + w / 2} 0 Z`}
              fill={palette[tones[i % tones.length]]}
              stroke={INK}
              strokeWidth={2}
              strokeLinejoin="round"
            />
          );
        })}
      </g>
    </svg>
  );
};

// Flowers on swaying stems
export const Flowers: React.FC<{ y0: number; y1: number; count?: number; seed?: string; clip?: string; colors?: string[] }> = ({
  y0,
  y1,
  count = 24,
  seed = "fl",
  clip,
  colors = ["#ffffff", "#ffd84a", "#ff8fb0", "#c9a0ff"],
}) => {
  const frame = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      {clip && (
        <defs>
          <clipPath id={`fc${id}`}>
            <path d={clip} />
          </clipPath>
        </defs>
      )}
      <g clipPath={clip ? `url(#fc${id})` : undefined}>
        {new Array(count).fill(0).map((_, i) => {
          const x = random(`${seed}x${i}`) * 1920;
          const y = y0 + random(`${seed}y${i}`) * (y1 - y0);
          const s = 0.6 + ((y - y0) / Math.max(1, y1 - y0)) * 0.8;
          const h = 34 * s;
          const sway = (windAt(frame, x) * 0.45 + Math.sin(frame * 0.3 + i) * 0.05) * h;
          const c = colors[i % colors.length];
          return (
            <g key={i}>
              <path d={`M ${x} ${y} Q ${x + sway * 0.3} ${y - h * 0.6} ${x + sway} ${y - h}`} stroke="#3f7d2a" strokeWidth={2.5 * s} fill="none" />
              {[0, 72, 144, 216, 288].map((a) => (
                <circle
                  key={a}
                  cx={x + sway + Math.cos((a * Math.PI) / 180) * 5 * s}
                  cy={y - h + Math.sin((a * Math.PI) / 180) * 5 * s}
                  r={4 * s}
                  fill={c}
                  stroke={INK}
                  strokeWidth={0.8}
                />
              ))}
              <circle cx={x + sway} cy={y - h} r={2.6 * s} fill="#f0a020" />
            </g>
          );
        })}
      </g>
    </svg>
  );
};
