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
          // start just past the end of the text block, at mid-height,
          // so the arrow never runs through the letters
          const textW = Math.max(title.length * size * 0.66, (subtitle?.length ?? 0) * size * 0.42 * 0.55);
          const sx = t.x > x ? x + textW + 18 : x - 18;
          const sy = y + size * (subtitle ? 0.85 : 0.55);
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

// Pure black card, glowing emblem, "CHAPTER II" in small caps, ornate title.
// v2: the reference emblem glows (orange halo) and the title font is a
// gothic display serif, not a book serif.
export const ChapterCard: React.FC<{ kicker: string; title: string; emblemColor?: string }> = ({
  kicker,
  title,
  emblemColor = "#ff8a3a",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const inO = interpolate(frame, [0, 15], [0, 1], clamp);
  const outO = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], clamp);
  const rise = interpolate(frame, [0, 20], [16, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const glow = 0.8 + 0.2 * Math.sin(frame / 6);
  return (
    <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center", opacity: outO }}>
      <div style={{ opacity: inO, transform: `translateY(${rise}px)`, textAlign: "center" }}>
        <svg width={120} height={120} viewBox="-60 -60 120 120" style={{ display: "block", margin: "0 auto 6px", overflow: "visible" }}>
          <circle r={50} fill={emblemColor} opacity={0.25 * glow} filter="blur(12px)" />
          <circle r={30} fill="none" stroke={emblemColor} strokeWidth={4} opacity={0.9} />
          <path d="M 0 -22 C 10 -8 16 2 10 14 C 6 22 -6 22 -10 14 C -14 4 -6 -4 0 -22 Z" fill={emblemColor} />
          <path d="M 0 -4 C 4 4 5 9 2 14 C 0 17 -3 16 -4 13 C -5 8 -2 4 0 -4 Z" fill="#ffe2a0" />
        </svg>
        <div style={{ fontFamily: FONTS.serif, fontWeight: 800, letterSpacing: 7, color: "#b98d58", fontSize: 24 }}>{kicker}</div>
        <div
          style={{
            fontFamily: FONTS.chapter,
            fontWeight: 700,
            color: "#f5ead8",
            fontSize: 104,
            marginTop: 4,
            textShadow: "0 0 24px rgba(255,200,140,0.25)",
          }}
        >
          {title}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// White rounded speech bubble. v2: the tail is short (≤ 60 px) and points
// toward the speaker's mouth; the reference never draws long thin tails.
export const SpeechBubble: React.FC<{
  text: string;
  x: number; // bubble bottom-centre
  y: number;
  tailTo: { x: number; y: number };
  delay?: number;
  size?: number;
}> = ({ text, x, y, tailTo, delay = 0, size = 38 }) => {
  const pop = usePop(delay, 11);
  const dx = tailTo.x - x;
  const dy = tailTo.y - y;
  const len = Math.hypot(dx, dy) || 1;
  const L = Math.min(60, len);
  const tip = { x: x + (dx / len) * L, y: y + (dy / len) * L };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: `translate(-50%, -100%) scale(${pop})`,
          transformOrigin: "50% 100%",
        }}
      >
        <div
          style={{
            background: UI.bubbleBg,
            border: `5px solid ${INK}`,
            borderRadius: 26,
            padding: "14px 30px",
            fontFamily: FONTS.label,
            fontWeight: 900,
            fontSize: size,
            color: INK,
            whiteSpace: "nowrap",
            boxShadow: "0 6px 0 rgba(0,0,0,0.25)",
          }}
        >
          {text}
        </div>
      </div>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: pop > 0.6 ? 1 : 0 }}>
        <polygon points={`${x - 16},${y - 8} ${x + 16},${y - 8} ${tip.x},${tip.y}`} fill={UI.bubbleBg} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <line x1={x - 13} y1={y - 5} x2={x + 13} y2={y - 5} stroke={UI.bubbleBg} strokeWidth={8} />
      </svg>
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
  size?: number; // 1 = 300 px wide
}> = ({ x, y, rotate, caption, children, delay = 0, crossed, size = 1 }) => {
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
        transformOrigin: "50% 0%",
        transform: `translateY(${(1 - pop) * 60}px) rotate(${rotate}deg) scale(${size})`,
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

// Antique map, v2. The reference map is a real-looking chart: detailed
// coastline, sea tint, spaced serif region names, a SOLID red route with a
// soft glow and a moving marker, a legend card with a wax seal, and the
// whole sheet lying on a dark table (dark band on one edge + vignette).
// Geography here is invented; swap the paths for the region you need.
export const MapRoute: React.FC<{
  from: { x: number; y: number; label: string };
  to: { x: number; y: number; label: string };
  regions?: { x: number; y: number; label: string }[];
  legend?: string;
}> = ({ from, to, regions = [], legend }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [12, 55], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ctrl = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 200 };
  const d = `M ${from.x} ${from.y} Q ${ctrl.x} ${ctrl.y} ${to.x} ${to.y}`;
  const t = draw;
  const mx = (1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * ctrl.x + t * t * to.x;
  const my = (1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * ctrl.y + t * t * to.y;
  const coast =
    "M 180 1080 L 160 900 C 140 820 220 780 210 700 C 200 610 120 560 170 480 C 220 400 300 430 340 360 C 380 290 330 220 420 190 C 520 160 560 240 650 230 C 760 220 780 120 900 130 C 1010 140 1030 230 1120 240 C 1180 248 1210 200 1270 210 C 1330 220 1320 300 1380 330 C 1440 360 1500 320 1540 370 C 1580 420 1520 470 1560 520 C 1600 570 1690 560 1700 630 C 1710 700 1630 720 1640 790 C 1650 860 1740 880 1720 960 L 1700 1080 Z";
  return (
    <AbsoluteFill style={{ background: "#1c120c" }}>
      <AbsoluteFill style={{ left: 90, background: "#cfd2b8" }}>
        <svg width={1830} height={1080}>
          <defs>
            <radialGradient id="mapBurn" cx="50%" cy="50%" r="72%">
              <stop offset="0.55" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#3a2410" stopOpacity="0.75" />
            </radialGradient>
            <filter id="routeGlow">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          {/* grid */}
          {new Array(10).fill(0).map((_, i) => (
            <g key={i} stroke="#9aa088" strokeWidth={1.2} opacity={0.5}>
              <line x1={i * 200} y1={0} x2={i * 200} y2={1080} />
              <line x1={0} y1={i * 140} x2={1830} y2={i * 140} />
            </g>
          ))}
          {/* coastline offset lines in the sea */}
          {[18, 36].map((o) => (
            <path key={o} d={coast} transform={`translate(${o * 0.2} ${o * 0.2}) scale(${1 + o / 1400})`} fill="none" stroke="#8f9a7e" strokeWidth={1.5} opacity={0.6} />
          ))}
          <path d={coast} fill="#efe0b8" stroke="#7d6a48" strokeWidth={3} />
          {/* borders, rivers, lakes */}
          <path d="M 640 230 C 650 420 600 560 700 760 C 760 880 720 980 760 1080" stroke="#a8875a" strokeWidth={2.5} fill="none" strokeDasharray="12 8" />
          <path d="M 1120 240 C 1100 420 1180 600 1120 800 L 1150 1080" stroke="#a8875a" strokeWidth={2.5} fill="none" strokeDasharray="12 8" />
          <path d="M 420 400 C 480 520 460 640 540 720 C 600 780 580 880 620 960" stroke="#8fb0b0" strokeWidth={3} fill="none" />
          <ellipse cx={1380} cy={600} rx={60} ry={26} fill="#b9c8be" stroke="#7d6a48" strokeWidth={2} />
          {/* islands */}
          <path d="M 1740 300 C 1790 280 1820 330 1790 360 C 1760 380 1720 340 1740 300 Z" fill="#efe0b8" stroke="#7d6a48" strokeWidth={2.5} />
          <path d="M 60 300 C 100 280 120 330 90 350 C 60 360 40 320 60 300 Z" fill="#efe0b8" stroke="#7d6a48" strokeWidth={2.5} />
          {regions.map((r) => (
            <text key={r.label} x={r.x} y={r.y} textAnchor="middle" fontFamily={FONTS.serif} fontWeight={700} fontSize={34} letterSpacing={10} fill="#6b5a3e" opacity={0.85}>
              {r.label}
            </text>
          ))}
          {/* route: glow + solid line, revealed with dash offset */}
          <path d={d} stroke="#ff6a4a" strokeWidth={14} fill="none" opacity={0.5} filter="url(#routeGlow)" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          <path d={d} stroke={UI.marker} strokeWidth={6} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          {[from, to].map((p, i) => (
            <g key={i} opacity={i === 0 ? 1 : interpolate(draw, [0.92, 1], [0, 1], clamp)}>
              <path d={`M ${p.x} ${p.y} c -16 -22 -22 -34 -22 -44 a 22 22 0 0 1 44 0 c 0 10 -6 22 -22 44 Z`} fill={UI.marker} stroke={INK} strokeWidth={3} />
              <circle cx={p.x} cy={p.y - 44} r={8} fill="#7a1a14" />
              <rect x={p.x - 4} y={p.y + 12} width={8} height={0} />
              <g transform={`translate(${p.x} ${p.y + 46})`}>
                <rect x={-p.label.length * 12 - 16} y={-28} width={p.label.length * 24 + 32} height={40} rx={6} fill="rgba(20,14,10,0.82)" />
                <text textAnchor="middle" fontFamily={FONTS.label} fontWeight={900} fontSize={22} letterSpacing={3} fill="#f3e9d8">
                  {p.label}
                </text>
              </g>
            </g>
          ))}
          {draw > 0 && draw < 1 && <circle cx={mx} cy={my} r={11} fill="white" stroke={UI.marker} strokeWidth={5} />}
          {legend && (
            <g transform="translate(110 900)">
              <rect width={420} height={110} rx={6} fill="#f6ecd2" stroke="#7d6a48" strokeWidth={3} />
              <circle cx={62} cy={55} r={38} fill="#9d2a24" />
              <circle cx={62} cy={55} r={26} fill="none" stroke="#c4473e" strokeWidth={4} />
              <text x={122} y={50} fontFamily={FONTS.serif} fontWeight={800} fontSize={28} fill={INK}>
                {legend}
              </text>
              <rect x={122} y={66} width={240} height={6} fill="#bfae86" />
            </g>
          )}
          <rect width="100%" height="100%" fill="url(#mapBurn)" />
        </svg>
      </AbsoluteFill>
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

// Index card with a wax seal (sits on the corkboard next to the photos)
export const NoteCard: React.FC<{ x: number; y: number; rotate?: number; lines?: number; delay?: number }> = ({
  x,
  y,
  rotate = 4,
  lines = 4,
  delay = 0,
}) => {
  const pop = usePop(delay, 14);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 380,
        height: 230,
        opacity: pop,
        transform: `translateY(${(1 - pop) * 40}px) rotate(${rotate}deg)`,
        background: "#efdcaa",
        boxShadow: "0 14px 24px rgba(0,0,0,0.4)",
        padding: "28px 30px",
      }}
    >
      {new Array(lines).fill(0).map((_, i) => (
        <div key={i} style={{ height: 8, width: `${90 - i * 14}%`, background: "#a88f5e", marginBottom: 22, borderRadius: 4, opacity: 0.8 }} />
      ))}
      <div
        style={{
          position: "absolute",
          right: 26,
          bottom: 22,
          width: 84,
          height: 84,
          borderRadius: "46% 54% 50% 50%",
          background: "radial-gradient(circle at 40% 35%, #c4473e, #7d1a15)",
          boxShadow: "0 3px 4px rgba(0,0,0,0.4)",
        }}
      />
    </div>
  );
};

// Red string between pins on an evidence board
export const RedString: React.FC<{ points: [number, number][]; delay?: number }> = ({ points, delay = 0 }) => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame - delay, [0, 20], [0, 1], clamp);
  const d = points
    .map(([px, py], i) => {
      if (i === 0) return `M ${px} ${py}`;
      const [ax, ay] = points[i - 1];
      return `Q ${(ax + px) / 2} ${Math.max(ay, py) + 40} ${px} ${py}`;
    })
    .join(" ");
  return (
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <path d={d} stroke="#b3241d" strokeWidth={4} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
    </svg>
  );
};

// v7: PLACE BADGE, learned from the newer reference: a framed sign in the lower-left corner with an
// icon tile, a big spaced title and a smaller subtitle. It slides in, then "flickers on" like a
// lit sign (two dark frames), and holds. Accent = the scene's light colour.
export const PlaceBadge: React.FC<{
  title: string;
  subtitle: string;
  delay?: number;
  accent?: string;
  icon?: React.ReactNode; // SVG content drawn in a -30..30 box
  x?: number;
  y?: number;
}> = ({ title, subtitle, delay = 0, accent = "#f2cf7a", icon, x = 44, y = 870 }) => {
  const frame = useCurrentFrame();
  const t = frame - delay;
  const slide = interpolate(t, [0, 9], [-1, 0], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  // v8: one soft dip, not two hard blinks (two hard blinks read as a render glitch)
  const flick = t === 5 ? 0.6 : 1;
  if (t < 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x + slide * 420,
        top: y,
        opacity: interpolate(t, [0, 3], [0, 1], clamp) * flick,
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "12px 22px 12px 12px",
        background: "rgba(18,14,22,0.82)",
        border: `3px solid ${accent}`,
        outline: `2px solid rgba(18,14,22,0.82)`,
        borderRadius: 10,
        boxShadow: `0 0 18px ${accent}88, inset 0 0 12px ${accent}44`,
      }}
    >
      <svg width={84} height={84} viewBox="-30 -30 60 60" style={{ borderRadius: 6, background: "rgba(255,255,255,0.06)", border: `2px solid ${accent}aa` }}>
        {icon}
      </svg>
      <div>
        <div style={{ fontFamily: FONTS.label, fontWeight: 900, fontSize: 46, letterSpacing: 6, color: "#fff7e8", textShadow: `0 0 10px ${accent}`, lineHeight: 1 }}>{title}</div>
        <div style={{ height: 2, background: accent, margin: "8px 0 6px", opacity: 0.8 }} />
        <div style={{ fontFamily: FONTS.label, fontWeight: 800, fontSize: 22, letterSpacing: 5, color: accent }}>{subtitle}</div>
      </div>
    </div>
  );
};
