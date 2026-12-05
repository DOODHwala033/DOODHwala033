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
        // caller style first: it may add props but can never drop the camera
        ...style,
        transform: `translate(${-cam.x * f}px, ${-cam.y * f}px) scale(${zoom})${style?.transform ? ` ${style.transform}` : ""}`,
        transformOrigin: `${cam.fx ?? W / 2}px ${cam.fy ?? H / 2}px`,
        filter: blur ? `blur(${blur}px)` : style?.filter,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Where a point on a layer of the given depth lands on screen (same maths as Layer). */
export const toScreen = (cam: Cam, x: number, y: number, depth = 1) => {
  const k = 1 / depth;
  const zoom = 1 + (cam.zoom - 1) * Math.min(1.6, k);
  const fx = cam.fx ?? W / 2;
  const fy = cam.fy ?? H / 2;
  return { x: fx + (x - fx) * zoom - cam.x * k, y: fy + (y - fy) * zoom - cam.y * k };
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

// ============================================================================
// v2: lighting, depth and camera grammar learned from the reference
// ============================================================================

// One motivated key light, deep falloff: everything away from the key goes
// darker (multiply), so the eye lands where the light is.
export const KeyFalloff: React.FC<{
  x: number;
  y: number;
  inner?: number; // px fully lit
  outer?: number; // px fully dark
  color?: string; // shadow colour (tinted, never pure black)
  strength?: number; // 0..1
}> = ({ x, y, inner = 300, outer = 1300, color = "20,12,30", strength = 0.6 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      mixBlendMode: "multiply",
      background: `radial-gradient(circle at ${x}px ${y}px, rgba(${color},0) ${inner}px, rgba(${color},${strength}) ${outer}px)`,
    }}
  />
);

// Pool of light on a floor plane (lamp, window patch, blade bounce)
export const FloorPool: React.FC<{ cx: number; cy: number; rx: number; ry: number; color: string; opacity?: number }> = ({
  cx,
  cy,
  rx,
  ry,
  color,
  opacity = 0.5,
}) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={color} opacity={opacity} style={{ filter: `blur(${Math.max(12, ry * 0.4)}px)`, mixBlendMode: "screen" }} />
);

// Directional cast shadow on the floor: the subject drawn as a silhouette,
// squashed onto the ground and sheared AWAY from the key light.
// skew > 0 throws the shadow to the left (key light on the right).
export const FloorShadow: React.FC<{
  x: number;
  y: number;
  skew?: number;
  squash?: number;
  opacity?: number;
  blur?: number;
  children: React.ReactNode;
}> = ({ x, y, skew = 0.9, squash = 0.28, opacity = 0.32, blur = 5, children }) => (
  <g transform={`translate(${x} ${y}) matrix(1 0 ${skew} ${squash} 0 0)`} opacity={opacity} style={{ filter: `brightness(0) blur(${blur}px)` }}>
    {children}
  </g>
);

// Aerial perspective: a sky-coloured veil laid over far layers
export const Haze: React.FC<{ color: string; opacity: number; from?: number; to?: number }> = ({ color, opacity, from = 0, to = H }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `linear-gradient(180deg, transparent ${from}px, ${color} ${(from + to) / 2}px, transparent ${to}px)`,
      opacity,
    }}
  />
);

// Never-dead camera: tiny organic drift (2-4 px, <0.2 deg) on every shot
export const handheld = (f: number, amp = 3, seed = 0) => {
  const n = (t: number, s: number) => Math.sin(t * 1.3 + s) * 0.6 + Math.sin(t * 2.7 + s * 2.1) * 0.4;
  return { x: n(f / 24, seed) * amp, y: n(f / 24, seed + 5) * amp * 0.7, roll: n(f / 30, seed + 9) * amp * 0.04 };
};

// Impact shake: sharp, decays over ~10 frames
export const shake = (f: number, at: number, amp = 14, dur = 10) => {
  const t = f - at;
  if (t < 0 || t > dur) return { x: 0, y: 0 };
  const k = 1 - t / dur;
  return { x: Math.sin(t * 2.6) * amp * k * k, y: Math.cos(t * 3.3) * amp * 0.6 * k * k };
};

// Camera lock with a small overshoot-and-settle (instead of a dead stop)
export const settle = (f: number, at: number, amount = 1) => {
  const t = (f - at) / 24;
  if (t <= 0) return 0;
  return amount * Math.exp(-6 * t) * Math.sin(t * 14);
};

// Depth-layered dust/embers: far = small, slow, sharp; near = big, fast, blurred
export const DepthDust: React.FC<{
  color: string;
  count?: number;
  near?: boolean;
  seed?: string;
  drift?: [number, number]; // px per frame
  glow?: boolean;
}> = ({ color, count = 30, near = false, seed = "dd", drift = [0.4, -0.6], glow = false }) => {
  const frame = useCurrentFrame();
  return (
    <Svg style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {new Array(count).fill(0).map((_, i) => {
        const sp = (near ? 2.4 : 0.8) * (0.5 + random(`${seed}v${i}`));
        const x = (((random(`${seed}x${i}`) * (W + 200) + frame * drift[0] * sp) % (W + 200)) + W + 200) % (W + 200) - 100;
        const y = (((random(`${seed}y${i}`) * (H + 200) + frame * drift[1] * sp) % (H + 200)) + H + 200) % (H + 200) - 100;
        const r = near ? 6 + random(`${seed}r${i}`) * 12 : 1.5 + random(`${seed}r${i}`) * 3;
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(frame / 9 + i * 1.7));
        return (
          <circle
            key={i}
            cx={x + Math.sin(frame / 20 + i) * 8}
            cy={y}
            r={r}
            fill={color}
            opacity={(near ? 0.35 : 0.8) * tw}
            style={{ filter: near ? "blur(6px)" : glow ? `drop-shadow(0 0 4px ${color})` : undefined }}
          />
        );
      })}
    </Svg>
  );
};

// Wind streaks: thin fast lines that sell air movement
export const WindLines: React.FC<{ count?: number; y0?: number; y1?: number; color?: string; seed?: string; speed?: number }> = ({
  count = 10,
  y0 = 200,
  y1 = 900,
  color = "#ffffff",
  seed = "wl",
  speed = 38,
}) => {
  const frame = useCurrentFrame();
  return (
    <Svg style={{ pointerEvents: "none" }}>
      {new Array(count).fill(0).map((_, i) => {
        const len = 140 + random(`${seed}l${i}`) * 220;
        const per = W + len + 600;
        const x = ((random(`${seed}x${i}`) * per + frame * speed * (0.7 + random(`${seed}s${i}`) * 0.6)) % per) - len - 300;
        const y = y0 + random(`${seed}y${i}`) * (y1 - y0);
        const life = Math.sin(((x + len + 300) / per) * Math.PI);
        return (
          <path
            key={i}
            d={`M ${x} ${y} q ${len / 2} ${-12} ${len} 0`}
            fill="none"
            stroke={color}
            strokeWidth={2.2}
            strokeLinecap="round"
            opacity={0.45 * life}
          />
        );
      })}
    </Svg>
  );
};

// ============================================================================
// v4: DIAGONAL SPLIT-SCREEN (newer reference: two parallel scenes divided by a
// slanted white line, used in story beats and the thumbnail). The panel's left
// edge runs from (top, 0) to (bottom, H). `t` 0..1 slides it in from the right.
export const SplitPanel: React.FC<{
  t: number;
  top: number; // x of the divider at the top of the frame, fully in
  bottom: number; // x at the bottom
  children: React.ReactNode;
  line?: string;
  /** slide the panel's content (px) so its subject sits inside the panel */
  shift?: number;
}> = ({ t, top, bottom, children, line = "#fbf6ee", shift = 0 }) => {
  const off = (1 - t) * (W + 200);
  const xt = top + off;
  const xb = bottom + off;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ clipPath: `polygon(${xt}px 0px, ${W + 400}px 0px, ${W + 400}px ${H}px, ${xb}px ${H}px)` }}>
        <AbsoluteFill style={{ transform: `translateX(${off * 0.35 + shift}px) scale(1.06)` }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      <Svg>
        <line x1={xt} y1={-20} x2={xb} y2={H + 20} stroke={INK} strokeWidth={18} />
        <line x1={xt} y1={-20} x2={xb} y2={H + 20} stroke={line} strokeWidth={9} />
      </Svg>
    </AbsoluteFill>
  );
};
