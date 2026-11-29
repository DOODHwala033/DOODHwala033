import "@fontsource/anton/400.css";
import "@fontsource/montserrat/800.css";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// 2D overlays (always outside the ThreeCanvas). `at` = local frame of the
// word hit. Pops use real spring dynamics (overshoot + settle).
const pop = (
  f: number,
  at: number,
  fps: number,
  stiffness = 300,
  damping = 12,
) =>
  f < at ? 0 : spring({ frame: f - at, fps, config: { stiffness, damping } });

// keyword caption (storyboard captions): one short phrase, lower third
export const KeyCaption: React.FC<{
  text: string;
  at: number;
  until?: number;
  gold?: string;
}> = ({ text, at, until = Infinity, gold }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at || f >= until) return null;
  const s = pop(f, at, fps, 380, 14);
  const words = text.split(" ");
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: 1330,
        textAlign: "center",
        transform: `scale(${interpolate(s, [0, 1], [1.35, 1])})`,
        opacity: Math.min(1, s * 2),
        fontFamily: "Anton",
        fontSize: 104,
        lineHeight: 1.0,
        letterSpacing: 1,
        color: "#FFFFFF",
        WebkitTextStroke: "10px #0A0A0D",
        paintOrder: "stroke fill",
        textShadow: "0 8px 24px rgba(0,0,0,0.6)",
      }}
    >
      {words.map((w, i) => (
        <span
          key={i}
          style={{
            color:
              gold && w.replace(/[^A-Z?]/g, "") === gold
                ? "#FFC94A"
                : undefined,
          }}
        >
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </div>
  );
};

// green tick chips (Scene 1 denials)
export const Ticks: React.FC<{
  items: { text: string; at: number }[];
  x?: number;
  y?: number;
}> = ({ items, x = 600, y = 640 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      {items.map((it, i) => {
        const s = pop(f, it.at, fps, 420, 13);
        if (s <= 0) return null;
        return (
          <div
            key={i}
            style={{
              transform: `scale(${interpolate(s, [0, 1], [0.3, 1])})`,
              transformOrigin: "left center",
              display: "flex",
              alignItems: "center",
              gap: 14,
              background: "rgba(8,20,12,0.85)",
              border: "4px solid #3BE07A",
              borderRadius: 14,
              padding: "8px 20px 8px 10px",
              fontFamily: "Montserrat",
              fontWeight: 800,
              fontSize: 34,
              color: "#E8FFF0",
              boxShadow: "0 0 30px rgba(59,224,122,0.45)",
            }}
          >
            <span
              style={{
                background: "#3BE07A",
                color: "#06210F",
                borderRadius: 10,
                width: 48,
                height: 48,
                display: "grid",
                placeItems: "center",
                fontSize: 36,
              }}
            >
              ✓
            </span>
            {it.text}
          </div>
        );
      })}
    </div>
  );
};

// DEVOTION ✓ / MALICE ✗ chips
export const VerdictChips: React.FC<{ devotion: number; malice: number }> = ({
  devotion,
  malice,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(f, devotion, fps, 360, 13);
  const b = pop(f, malice, fps, 360, 13);
  const chip = (s: number, text: string, ok: boolean) =>
    s > 0 ? (
      <div
        style={{
          transform: `scale(${interpolate(s, [0, 1], [0.4, 1])}) rotate(${ok ? -3 : 3}deg)`,
          padding: "10px 26px",
          borderRadius: 16,
          fontFamily: "Anton",
          fontSize: 64,
          letterSpacing: 2,
          background: ok ? "rgba(60,36,6,0.9)" : "rgba(30,30,32,0.85)",
          color: ok ? "#FFD27A" : "#8A8A90",
          border: `5px solid ${ok ? "#FFC94A" : "#55555C"}`,
          boxShadow: ok ? "0 0 46px rgba(255,201,74,0.7)" : "none",
          textDecoration: ok ? "none" : "line-through",
        }}
      >
        {text} {ok ? "✓" : "✗"}
      </div>
    ) : null;
  return (
    <div
      style={{
        position: "absolute",
        top: 300,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        gap: 30,
      }}
    >
      {chip(a, "DEVOTION", true)}
      {chip(b, "MALICE", false)}
    </div>
  );
};

// rubber stamp; hollow = outline-only text. wobble keeps it from settling.
export const Stamp42: React.FC<{
  text: string;
  at: number;
  x?: number;
  y?: number;
  rot?: number;
  color?: string;
  hollow?: boolean;
  wobbleFrom?: number;
  size?: number;
}> = ({
  text,
  at,
  x = 540,
  y = 900,
  rot = -12,
  color = "#E0262E",
  hollow = false,
  wobbleFrom,
  size = 150,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  const s = pop(f, at, fps, 520, 15);
  const sc = interpolate(s, [0, 1], [2.8, 1]);
  const wob =
    wobbleFrom !== undefined && f >= wobbleFrom
      ? Math.sin((f - wobbleFrom) * 0.5) * 5 * (1 + 0.3 * Math.sin(f * 0.13))
      : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rot + wob}deg) scale(${sc})`,
        opacity: Math.min(1, s * 2),
        border: `12px solid ${color}`,
        borderRadius: 20,
        padding: "6px 34px 12px",
        fontFamily: "Anton",
        fontSize: size,
        lineHeight: 1.05,
        letterSpacing: 6,
        color: hollow ? "transparent" : color,
        WebkitTextStroke: hollow ? `5px ${color}` : "2px rgba(0,0,0,0.25)",
        background: hollow ? "transparent" : "rgba(30,0,0,0.15)",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

// loophole counter: the only persistent HUD (top-right), X stamps accumulate
export const LoopholeCounter: React.FC<{ dead: number; lastAt?: number }> = ({
  dead,
  lastAt = -100,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        top: 90,
        right: 40,
        background: "rgba(10,9,13,0.82)",
        border: "3px solid rgba(255,201,74,0.6)",
        borderRadius: 18,
        padding: "12px 18px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: "Montserrat",
          fontWeight: 800,
          fontSize: 22,
          letterSpacing: 4,
          color: "#FFC94A",
        }}
      >
        LOOPHOLES
      </div>
      <div
        style={{
          display: "flex",
          gap: 10,
          marginTop: 8,
          justifyContent: "center",
        }}
      >
        {Array.from({ length: 5 }, (_, i) => {
          const isNew = i === dead - 1;
          const s = isNew ? pop(f, lastAt, fps, 500, 12) : 1;
          return (
            <div
              key={i}
              style={{
                width: 46,
                height: 46,
                borderRadius: 10,
                border: "3px solid #3A3A44",
                display: "grid",
                placeItems: "center",
                fontFamily: "Anton",
                fontSize: 40,
                color: "#FF3B3B",
                background: i < dead ? "rgba(60,0,0,0.6)" : "transparent",
              }}
            >
              {i < dead ? (
                <span
                  style={{
                    transform: `scale(${interpolate(s, [0, 1], [2.4, 1])})`,
                    display: "inline-block",
                  }}
                >
                  ✗
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// glass crack that blooms from a point
export const GlassCrack: React.FC<{ at: number; x?: number; y?: number }> = ({
  at,
  x = 540,
  y = 820,
}) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (f < at) return null;
  const k = Math.min(1, (f - at) / 8);
  const rays = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2 + Math.sin(i * 7.3) * 0.25;
    const L = (500 + Math.sin(i * 3.1) * 260) * k;
    const pts = [[x, y]];
    let px = x;
    let py = y;
    for (let s = 1; s <= 4; s++) {
      px = x + (Math.cos(a + Math.sin(i + s) * 0.12) * (L * s)) / 4;
      py = y + (Math.sin(a + Math.sin(i + s) * 0.12) * (L * s)) / 4;
      pts.push([px, py]);
    }
    return pts;
  });
  return (
    <svg
      width={width}
      height={height}
      style={{ position: "absolute", inset: 0 }}
    >
      {rays.map((p, i) => (
        <polyline
          key={i}
          points={p.map((q) => q.join(",")).join(" ")}
          fill="none"
          stroke="rgba(255,255,255,0.85)"
          strokeWidth={3}
        />
      ))}
      {[90, 190, 300].map((r, i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r * k}
          fill="none"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth={2}
          strokeDasharray="30 20"
        />
      ))}
      <AbsoluteFill />
    </svg>
  );
};

// the audience on screen: a comment-bubble chip
export const CommentBubble: React.FC<{ at: number; until?: number }> = ({
  at,
  until = Infinity,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at || f > until) return null;
  const s = pop(f, at, fps, 300, 13);
  return (
    <div
      style={{
        position: "absolute",
        top: 300,
        left: 70,
        right: 70,
        transform: `scale(${interpolate(s, [0, 1], [0.5, 1])}) translateY(${(1 - s) * 40}px)`,
        opacity: Math.min(1, s * 2),
        background: "#FFFFFF",
        borderRadius: 26,
        padding: "22px 28px",
        display: "flex",
        gap: 20,
        alignItems: "flex-start",
        boxShadow: "0 18px 40px rgba(0,0,0,0.55)",
      }}
    >
      <div
        style={{
          width: 70,
          height: 70,
          borderRadius: 35,
          background: "linear-gradient(135deg,#7C4DFF,#FF5A8A)",
          flexShrink: 0,
        }}
      />
      <div>
        <div
          style={{
            fontFamily: "Montserrat",
            fontWeight: 800,
            fontSize: 26,
            color: "#606068",
          }}
        >
          @topcomment · 👍 1.2K · pinned by fans
        </div>
        <div
          style={{
            fontFamily: "Montserrat",
            fontWeight: 800,
            fontSize: 38,
            color: "#121216",
            marginTop: 6,
            lineHeight: 1.2,
          }}
        >
          “Wouldn’t hollow purple leave nothing to come back from?”
        </div>
      </div>
    </div>
  );
};

// VERDICT banner slams top-of-frame
export const VerdictBanner: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  const s = pop(f, at, fps, 520, 14);
  return (
    <div
      style={{
        position: "absolute",
        top: 250 - (1 - s) * 300,
        left: 0,
        right: 0,
        textAlign: "center",
      }}
    >
      <span
        style={{
          display: "inline-block",
          background: "#FFC94A",
          color: "#120E06",
          fontFamily: "Anton",
          fontSize: 110,
          letterSpacing: 14,
          padding: "4px 60px",
          transform: "skewX(-8deg)",
          boxShadow: "0 0 60px rgba(255,201,74,0.6)",
        }}
      >
        VERDICT
      </span>
    </div>
  );
};

// one white frame
export const FlashFrame: React.FC<{
  at: number;
  len?: number;
  color?: string;
  peak?: number;
}> = ({ at, len = 1, color = "#FFFFFF", peak = 1 }) => {
  const f = useCurrentFrame();
  if (f < at || f >= at + len + 3) return null;
  const o = f < at + len ? peak : peak * (1 - (f - at - len + 1) / 4);
  return <AbsoluteFill style={{ background: color, opacity: o }} />;
};

// motion streaks for the slams (radial lines toward a point)
export const SlamLines: React.FC<{
  at: number;
  cx?: number;
  cy?: number;
  len?: number;
}> = ({ at, cx = 540, cy = 900, len = 6 }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (f < at || f > at + len) return null;
  const k = (f - at) / len;
  return (
    <svg
      width={width}
      height={height}
      style={{ position: "absolute", inset: 0, opacity: 1 - k }}
    >
      {Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2;
        const r0 = 300 + (i % 4) * 40 + k * 200;
        return (
          <line
            key={i}
            x1={cx + Math.cos(a) * r0}
            y1={cy + Math.sin(a) * r0 * 1.4}
            x2={cx + Math.cos(a) * (r0 + 500)}
            y2={cy + Math.sin(a) * (r0 + 500) * 1.4}
            stroke="#FFFFFF"
            strokeWidth={4 + (i % 3) * 3}
          />
        );
      })}
    </svg>
  );
};

// warm flashback: vignette edges + extra grain
export const WarmVignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse at 50% 45%, rgba(255,230,190,0) 40%, rgba(120,60,20,0.75) 100%)",
    }}
  />
);

// dotted Dismantle grid flicker (screen space)
export const DismantleGrid: React.FC<{
  at: number;
  len?: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
}> = ({ at, len = 6, x = 300, y = 420, w = 480, h = 900 }) => {
  const f = useCurrentFrame();
  if (f < at || f >= at + len) return null;
  const on = (f - at) % 2 === 0;
  return (
    <svg
      width={w}
      height={h}
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity: on ? 0.95 : 0.4,
      }}
    >
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={`h${i}`}
          x1={0}
          y1={(i * h) / 11}
          x2={w}
          y2={(i * h) / 11}
          stroke="#FF4A5A"
          strokeWidth={3}
          strokeDasharray="6 12"
        />
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <line
          key={`v${i}`}
          x1={(i * w) / 6}
          y1={0}
          x2={(i * w) / 6}
          y2={h}
          stroke="#FF4A5A"
          strokeWidth={3}
          strokeDasharray="6 12"
        />
      ))}
    </svg>
  );
};

// A / B vote chips (scene 8)
export const ABChip: React.FC<{
  label: string;
  name: string;
  color: string;
  x: number;
  at: number;
  pulseAt?: number;
}> = ({ label, name, color, x, at, pulseAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  const s = pop(f, at, fps, 400, 13);
  const pulse =
    pulseAt !== undefined && f >= pulseAt
      ? 1 +
        0.12 * Math.exp(-(f - pulseAt) * 0.25) * Math.cos((f - pulseAt) * 0.6)
      : 1;
  return (
    <div
      style={{
        position: "absolute",
        top: 1330,
        left: x,
        transform: `translateX(-50%) scale(${interpolate(s, [0, 1], [0.3, 1]) * pulse})`,
        textAlign: "center",
      }}
    >
      <div
        style={{
          display: "inline-block",
          width: 110,
          height: 110,
          borderRadius: 24,
          background: color,
          color: "#0E0B12",
          fontFamily: "Anton",
          fontSize: 86,
          lineHeight: "110px",
          boxShadow: `0 0 40px ${color}`,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: "Anton",
          fontSize: 52,
          color: "#FFFFFF",
          marginTop: 12,
          WebkitTextStroke: "6px #0A0A0D",
          paintOrder: "stroke fill",
        }}
      >
        {name}
      </div>
    </div>
  );
};
