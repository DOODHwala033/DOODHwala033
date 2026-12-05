import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONTS, INK, UI } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const usePop = (delay = 0, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness: 200, mass: 0.6 } });
};

// NAME + small subtitle, white with a hard dark shadow, plus a hand-drawn
// curved arrow that draws itself toward the character. ("VERNON / your
// own commander", "BIRTHMARKS" with three arrows.)
export const LabelArrow: React.FC<{
  title: string;
  subtitle?: string;
  x: number; // label position
  y: number;
  targets: { x: number; y: number }[]; // arrow tips
  delay?: number;
  size?: number;
}> = ({ title, subtitle, x, y, targets, delay = 0, size = 64 }) => {
  const frame = useCurrentFrame();
  const pop = usePop(delay);
  const draw = interpolate(frame - delay - 4, [0, 12], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const shadow = `0 4px 0 ${UI.labelShadow}, 0 0 14px rgba(0,0,0,0.35)`;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        {targets.map((t, i) => {
          const sx = x + (t.x > x ? 160 : -20);
          const sy = y + size * 1.05;
          const cx = (sx + t.x) / 2 + (t.y < sy ? -60 : 60);
          const cy = Math.min(sy, t.y) - 40;
          const d = `M ${sx} ${sy} Q ${cx} ${cy} ${t.x} ${t.y}`;
          const ang = Math.atan2(t.y - cy, t.x - cx);
          const head = 26;
          const h1 = [t.x - head * Math.cos(ang - 0.5), t.y - head * Math.sin(ang - 0.5)];
          const h2 = [t.x - head * Math.cos(ang + 0.5), t.y - head * Math.sin(ang + 0.5)];
          return (
            <g key={i} filter="drop-shadow(0 3px 0 rgba(20,12,8,0.8))">
              <path
                d={d}
                fill="none"
                stroke="white"
                strokeWidth={7}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - draw}
              />
              {draw > 0.95 && (
                <polyline
                  points={`${h1} ${t.x},${t.y} ${h2}`}
                  fill="none"
                  stroke="white"
                  strokeWidth={7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </g>
          );
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: `scale(${pop}) rotate(-2deg)`,
          transformOrigin: "0% 100%",
          fontFamily: FONTS.label,
          color: UI.labelText,
          textShadow: shadow,
          lineHeight: 1,
        }}
      >
        <div style={{ fontWeight: 900, fontSize: size, letterSpacing: 1 }}>{title}</div>
        {subtitle && (
          <div style={{ fontWeight: 800, fontSize: size * 0.42, marginTop: 4 }}>{subtitle}</div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// White pill "AGE 8" that pops above a character
export const AgeTag: React.FC<{ text: string; x: number; y: number; delay?: number }> = ({
  text,
  x,
  y,
  delay = 0,
}) => {
  const pop = usePop(delay, 10);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${pop}) rotate(-3deg)`,
        background: UI.tagBg,
        color: UI.tagText,
        border: `4px solid ${INK}`,
        borderRadius: 10,
        padding: "4px 18px",
        fontFamily: FONTS.label,
        fontWeight: 900,
        fontSize: 34,
        boxShadow: `0 5px 0 ${INK}`,
      }}
    >
      {text}
    </div>
  );
};

// Small dark pill in the top-right corner: "GHOST · THE COMIC · MANCHESTER"
export const LocationStamp: React.FC<{ parts: string[]; delay?: number }> = ({
  parts,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame - delay, [0, 8], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        right: 54,
        top: 42,
        opacity: o,
        transform: `translateX(${(1 - o) * 30}px)`,
        background: UI.stampBg,
        color: UI.stampText,
        border: "2px solid rgba(243,233,216,0.35)",
        borderRadius: 6,
        padding: "8px 16px",
        fontFamily: FONTS.label,
        fontWeight: 800,
        fontSize: 20,
        letterSpacing: 3,
        textTransform: "uppercase",
      }}
    >
      {parts.join("  ·  ")}
    </div>
  );
};

// Black card, small emblem, "CHAPTER II", serif title. Used at every
// chapter boundary (each video has Prologue + I..IX).
export const ChapterCard: React.FC<{ kicker: string; title: string; emblem?: string }> = ({
  kicker,
  title,
  emblem = "L",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const inO = interpolate(frame, [0, 15], [0, 1], clamp);
  const outO = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], clamp);
  const rise = interpolate(frame, [0, 20], [16, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at center, #17110d 0%, #050403 70%)",
        alignItems: "center",
        justifyContent: "center",
        opacity: outO,
      }}
    >
      <div style={{ opacity: inO, transform: `translateY(${rise}px)`, textAlign: "center" }}>
        <div
          style={{
            width: 54,
            height: 54,
            margin: "0 auto 18px",
            borderRadius: "50%",
            background: "#b0312a",
            color: "#f3e9d8",
            fontFamily: FONTS.serif,
            fontWeight: 800,
            fontSize: 30,
            lineHeight: "54px",
          }}
        >
          {emblem}
        </div>
        <div
          style={{
            fontFamily: FONTS.label,
            fontWeight: 800,
            letterSpacing: 8,
            color: "#c9a46a",
            fontSize: 22,
          }}
        >
          {kicker}
        </div>
        <div
          style={{
            fontFamily: FONTS.serif,
            fontWeight: 800,
            color: "#f3e9d8",
            fontSize: 84,
            marginTop: 10,
          }}
        >
          {title}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// White rounded speech bubble with a tail
export const SpeechBubble: React.FC<{
  text: string;
  x: number;
  y: number;
  tailTo: { x: number; y: number };
  delay?: number;
  size?: number;
}> = ({ text, x, y, tailTo, delay = 0, size = 34 }) => {
  const pop = usePop(delay, 11);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: pop }}>
        <polygon
          points={`${x - 18},${y} ${x + 18},${y} ${tailTo.x},${tailTo.y}`}
          fill={UI.bubbleBg}
          stroke={INK}
          strokeWidth={4}
          strokeLinejoin="round"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: `translate(-50%, -100%) scale(${pop})`,
          transformOrigin: "50% 100%",
          background: UI.bubbleBg,
          border: `4px solid ${INK}`,
          borderRadius: 22,
          padding: "14px 26px",
          fontFamily: FONTS.label,
          fontWeight: 800,
          fontSize: size,
          color: INK,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

// Comic burst for hits, anger mark for tantrums
export const ImpactStar: React.FC<{ x: number; y: number; r?: number; delay?: number }> = ({
  x,
  y,
  r = 80,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame - delay, [0, 4, 10], [0, 1.2, 1], clamp);
  const pts = new Array(20)
    .fill(0)
    .map((_, i) => {
      const a = (i / 20) * Math.PI * 2;
      const rr = i % 2 ? r * 0.45 : r;
      return `${x + Math.cos(a) * rr * s},${y + Math.sin(a) * rr * s}`;
    })
    .join(" ");
  return (
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <polygon points={pts} fill="#fff27a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </svg>
  );
};

export const AngerMark: React.FC<{ x: number; y: number; size?: number; delay?: number }> = ({
  x,
  y,
  size = 90,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const pop = usePop(delay, 8);
  const pulse = 1 + 0.08 * Math.sin((frame - delay) / 3);
  const arc = (rot: number) => (
    <path
      key={rot}
      d="M -38 -12 Q -12 -12 -12 -38"
      transform={`rotate(${rot})`}
      fill="none"
      stroke="#e0262b"
      strokeWidth={13}
      strokeLinecap="round"
    />
  );
  return (
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${x} ${y}) scale(${(pop * pulse * size) / 90})`}>
        {[0, 90, 180, 270].map(arc)}
      </g>
    </svg>
  );
};

// Pinned photo with marker caption: family photos, mug shots, "LOOSE ENDS"
export const Polaroid: React.FC<{
  x: number;
  y: number;
  rotate: number;
  caption: string;
  children: React.ReactNode;
  delay?: number;
  crossed?: boolean;
}> = ({ x, y, rotate, caption, children, delay = 0, crossed }) => {
  const frame = useCurrentFrame();
  const pop = usePop(delay, 14);
  const cross = interpolate(frame - delay - 25, [0, 8], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 300,
        transform: `translateY(${(1 - pop) * 60}px) rotate(${rotate}deg)`,
        opacity: pop,
        background: "#fbf7ee",
        padding: "16px 16px 64px",
        boxShadow: "0 18px 30px rgba(0,0,0,0.45)",
      }}
    >
      <div style={{ width: 268, height: 230, overflow: "hidden", background: "#3b2f2a" }}>
        {children}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 14,
          width: "100%",
          left: 0,
          textAlign: "center",
          fontFamily: FONTS.marker,
          fontSize: 30,
          color: INK,
        }}
      >
        {caption}
      </div>
      <div
        style={{
          position: "absolute",
          top: -14,
          left: 132,
          width: 30,
          height: 30,
          borderRadius: "50%",
          background: "radial-gradient(circle at 35% 35%, #ff6b5e, #a51e18)",
          boxShadow: "0 4px 4px rgba(0,0,0,0.4)",
        }}
      />
      {crossed && (
        <svg
          width="300"
          height="300"
          style={{ position: "absolute", left: 0, top: 0 }}
          viewBox="0 0 300 300"
        >
          {[
            "M 30 30 L 270 260",
            "M 270 30 L 30 260",
          ].map((d) => (
            <path
              key={d}
              d={d}
              stroke={UI.marker}
              strokeWidth={12}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - cross}
              opacity={0.9}
            />
          ))}
        </svg>
      )}
    </div>
  );
};

// Parchment map with a dashed red route that draws itself + a pin
export const MapRoute: React.FC<{
  from: { x: number; y: number; label: string };
  to: { x: number; y: number; label: string };
}> = ({ from, to }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [10, 50], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const d = `M ${from.x} ${from.y} Q ${(from.x + to.x) / 2} ${Math.min(from.y, to.y) - 220} ${to.x} ${to.y}`;
  return (
    <AbsoluteFill style={{ background: UI.paper }}>
      <svg width="100%" height="100%">
        <defs>
          <radialGradient id="paperBurn" cx="50%" cy="50%" r="75%">
            <stop offset="0.6" stopColor={UI.paper} stopOpacity="0" />
            <stop offset="1" stopColor="#7a5a32" stopOpacity="0.7" />
          </radialGradient>
          <mask id="routeMask">
            <path
              d={d}
              stroke="white"
              strokeWidth={14}
              fill="none"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - draw}
            />
          </mask>
        </defs>
        {/* invented coastline / land mass */}
        <path
          d="M 120 820 C 260 640 220 420 420 330 C 600 250 760 380 900 300 C 1080 200 1300 260 1420 380 C 1560 520 1780 520 1820 700 C 1850 860 1600 960 1320 930 C 1040 900 820 1010 560 960 C 360 920 160 960 120 820 Z"
          fill={UI.paperDark}
          stroke="#8c6a3e"
          strokeWidth={4}
        />
        <path
          d="M 700 420 C 760 520 720 640 820 720 M 1180 360 C 1150 480 1240 560 1210 700"
          stroke="#8c6a3e"
          strokeWidth={2}
          fill="none"
          strokeDasharray="10 10"
        />
        <path
          d={d}
          stroke={UI.marker}
          strokeWidth={8}
          fill="none"
          strokeDasharray="22 16"
          mask="url(#routeMask)"
        />
        {[from, to].map((p, i) => (
          <g key={i} opacity={i === 0 ? 1 : interpolate(draw, [0.9, 1], [0, 1], clamp)}>
            <circle cx={p.x} cy={p.y} r={14} fill={UI.marker} stroke={INK} strokeWidth={4} />
            <text
              x={p.x}
              y={p.y + 58}
              textAnchor="middle"
              fontFamily={FONTS.serif}
              fontWeight={800}
              fontSize={40}
              fill={INK}
              letterSpacing={4}
            >
              {p.label}
            </text>
          </g>
        ))}
        <rect width="100%" height="100%" fill="url(#paperBurn)" />
      </svg>
    </AbsoluteFill>
  );
};

// Your own channel watermark. The reference channel moves its handle
// between corners and onto props (beer mats, walls) to deter re-uploads.
export const Watermark: React.FC<{ handle: string; corner?: "bl" | "br" | "tr" }> = ({
  handle,
  corner = "bl",
}) => {
  const pos: React.CSSProperties =
    corner === "bl"
      ? { left: 34, bottom: 26 }
      : corner === "br"
        ? { right: 34, bottom: 26 }
        : { right: 34, top: 26 };
  return (
    <div
      style={{
        position: "absolute",
        ...pos,
        display: "flex",
        alignItems: "center",
        gap: 10,
        opacity: 0.55,
        fontFamily: FONTS.serif,
        fontStyle: "italic",
        fontWeight: 700,
        fontSize: 26,
        color: "#f3e9d8",
      }}
    >
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: "50%",
          background: "#a8322b",
          fontSize: 18,
          lineHeight: "30px",
          textAlign: "center",
          fontStyle: "normal",
        }}
      >
        {handle.replace("@", "").charAt(0).toUpperCase()}
      </div>
      {handle}
    </div>
  );
};
