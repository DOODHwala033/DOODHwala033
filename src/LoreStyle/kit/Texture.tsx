import React, { useId } from "react";
import { AbsoluteFill } from "remotion";

// Surface texture and shadow helpers. The reference is almost texture-free
// flat vector; v3 adds subtle, STATIC grain on large surfaces (static so it
// never "boils" between frames) plus ambient-occlusion and cast shadows.

// Speckle / grain texture over a region. `clip` is an optional SVG path.
export const Speckle: React.FC<{
  color?: string;
  opacity?: number;
  scale?: number; // feature size: 0.4 fine sand .. 0.05 large blotches
  seed?: number;
  clip?: string;
  blend?: React.CSSProperties["mixBlendMode"];
  width?: number;
  height?: number;
}> = ({ color = "#3a2410", opacity = 0.25, scale = 0.5, seed = 1, clip, blend = "multiply", width = 1920, height = 1080 }) => {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: blend, pointerEvents: "none" }}>
      <defs>
        <filter id={`sp${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={scale} numOctaves={2} seed={seed} result="n" />
          {/* keep only the darkest noise peaks as specks */}
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 5.2" result="a" />
          <feFlood floodColor={color} />
          <feComposite in2="a" operator="in" />
        </filter>
        {clip && (
          <clipPath id={`spc${id}`}>
            <path d={clip} />
          </clipPath>
        )}
      </defs>
      <rect width={width} height={height} filter={`url(#sp${id})`} opacity={opacity} clipPath={clip ? `url(#spc${id})` : undefined} />
    </svg>
  );
};

// Large soft blotches: two-tone variation across a ground plane (patches of
// darker grass / sand), much softer than Speckle.
export const Mottle: React.FC<{ color: string; opacity?: number; seed?: number; clip?: string }> = ({
  color,
  opacity = 0.18,
  seed = 3,
  clip,
}) => {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <defs>
        <filter id={`mo${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.02" numOctaves={3} seed={seed} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 3 -1.3" result="a" />
          <feFlood floodColor={color} />
          <feComposite in2="a" operator="in" />
        </filter>
        {clip && (
          <clipPath id={`moc${id}`}>
            <path d={clip} />
          </clipPath>
        )}
      </defs>
      <rect width={1920} height={1080} filter={`url(#mo${id})`} opacity={opacity} clipPath={clip ? `url(#moc${id})` : undefined} />
    </svg>
  );
};

// Paper / cork grain for documents, maps, boards
export const PaperGrain: React.FC<{ opacity?: number; fibers?: boolean }> = ({ opacity = 0.35, fibers = true }) => (
  <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply", opacity }}>
    <svg width="100%" height="100%">
      <filter id="paperGrain">
        <feTurbulence type="fractalNoise" baseFrequency={fibers ? "0.9 0.04" : "0.7"} numOctaves={3} seed={9} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.35  0 0 0 0 0.22  0 0 0 0.9 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#paperGrain)" />
    </svg>
  </AbsoluteFill>
);

// Soft cast shadow on the ground. `length` > 1 stretches it away from the
// light (long dusk shadows); `angle` is the direction it falls (deg, 0 = right).
export const CastShadow: React.FC<{
  x: number;
  y: number;
  width: number;
  length?: number;
  angle?: number;
  opacity?: number;
  blur?: number;
  color?: string;
}> = ({ x, y, width, length = 1, angle = 0, opacity = 0.32, blur = 6, color = "#1a0f20" }) => (
  <div
    style={{
      position: "absolute",
      left: x - width / 2,
      top: y - width * 0.09,
      width,
      height: width * 0.18,
      borderRadius: "50%",
      background: color,
      opacity,
      filter: `blur(${blur}px)`,
      transformOrigin: "50% 50%",
      transform: `rotate(${angle}deg) translateX(${((length - 1) * width) / 2}px) scaleX(${length})`,
      pointerEvents: "none",
    }}
  />
);

// Ambient-occlusion band where an object meets the ground or a wall
export const AOBand: React.FC<{ y: number; height?: number; opacity?: number; color?: string }> = ({
  y,
  height = 60,
  opacity = 0.35,
  color = "0,0,0",
}) => (
  <div
    style={{
      position: "absolute",
      left: -100,
      right: -100,
      top: y - height / 2,
      height,
      background: `linear-gradient(rgba(${color},0) 0%, rgba(${color},${opacity}) 50%, rgba(${color},0) 100%)`,
      pointerEvents: "none",
    }}
  />
);
