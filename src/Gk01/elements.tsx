import "@fontsource/anton/400.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/600.css";
import { GOLD, PINK } from "./cast";
import { jelly } from "./physics";

// ============================================================ 2D element system
// Three bubble states that must never be confusable:
//   grey  = un-peeked: transparent grey, nothing inside
//   peek  = peeked: full colour, the two hole cards + the intent word
//   white = Nendo: bright white, empty, wobbling, radiating ticks
// The deck gets no bubble at all.
export type BubbleState = "grey" | "peek" | "white";
const SUITS: Record<string, [string, string]> = { s: ["♠", "#16161C"], c: ["♣", "#16161C"], h: ["♥", "#D0262E"], d: ["♦", "#D0262E"] };

const MiniCard: React.FC<{ code: string; x: number; y: number; w: number; rot: number }> = ({ code, x, y, w, rot }) => {
  const [sym, col] = SUITS[code.slice(-1)];
  const rank = code.slice(0, -1);
  const h = w * 1.4;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.12} fill="#FBF8F0" stroke="#2A2A30" strokeWidth={3} />
      <text x={0} y={-h * 0.08} textAnchor="middle" fontFamily="Anton" fontSize={w * 0.62} fill={col}>
        {rank}
      </text>
      <text x={0} y={h * 0.36} textAnchor="middle" fontFamily="serif" fontSize={w * 0.55} fill={col}>
        {sym}
      </text>
    </g>
  );
};

export const Bubble: React.FC<{
  x: number; // bubble centre
  y: number;
  hx: number; // head point the tail points to
  hy: number;
  state: BubbleState;
  k: number; // pop-in 0..1
  f: number;
  cards?: [string, string];
  word?: string;
  col?: string;
  size?: number;
  pulse?: number; // 0..1 breathing pulse
  fill?: number; // peek snap-fill 0..1 (grey -> colour)
  wob?: number;
  seed?: number;
  o?: number;
}> = ({ x, y, hx, hy, state, k, f, cards, word, col = PINK, size = 1, pulse = 0, fill = 1, wob = 0, seed = 0, o = 1 }) => {
  if (k <= 0 || o <= 0) return null;
  const pop = k < 1 ? 1 + Math.sin(k * Math.PI) * 0.18 - (1 - k) * 0.6 : 1;
  const [jx, jy] = jelly(f, state === "white" ? 0.06 + wob : wob, seed);
  const W = 230 * size;
  const H = 150 * size;
  const sx = pop * jx * (1 + pulse * 0.04);
  const sy = pop * jy * (1 + pulse * 0.04);
  const dx = hx - x;
  const dy = hy - y;
  const peek = state === "peek";
  const white = state === "white";
  const fillC = white ? "#FFFFFF" : peek ? `rgba(255,240,246,${0.25 + 0.72 * fill})` : "rgba(110,110,120,0.42)";
  const stroke = white ? "#FFFFFF" : peek ? col : "rgba(200,200,210,0.75)";
  const glow = white ? "drop-shadow(0 0 26px rgba(255,255,255,0.9))" : peek ? `drop-shadow(0 0 ${14 + pulse * 16}px ${col})` : "none";
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: o * Math.min(1, k * 2.5), filter: glow, overflow: "visible" }}>
      {/* tail: two shrinking dots toward the head */}
      {[0.55, 0.78].map((t, i) => (
        <circle key={i} cx={x + dx * t} cy={y + H * 0.5 * (1 - t) + dy * t} r={(i ? 9 : 15) * size * pop} fill={fillC} stroke={stroke} strokeWidth={4} />
      ))}
      <g transform={`translate(${x},${y}) scale(${sx},${sy})`}>
        <ellipse cx={0} cy={0} rx={W / 2} ry={H / 2} fill={fillC} stroke={stroke} strokeWidth={white ? 0 : 5} />
        {white
          ? Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2 + 0.2;
              const r0 = W * 0.58 + Math.sin(f * 0.3 + i) * 6;
              return (
                <line
                  key={i}
                  x1={Math.cos(a) * r0}
                  y1={Math.sin(a) * r0 * 0.72}
                  x2={Math.cos(a) * (r0 + 22 * size)}
                  y2={Math.sin(a) * (r0 + 22 * size) * 0.72}
                  stroke="#FFFFFF"
                  strokeWidth={6}
                  strokeLinecap="round"
                />
              );
            })
          : null}
        {white ? (
          // hollow ripple at the inner edge: absolutely nothing inside
          <ellipse cx={0} cy={0} rx={W / 2 - 12 - ((f * 1.3) % 14)} ry={H / 2 - 9 - ((f * 1.0) % 10)} fill="none" stroke="rgba(200,210,230,0.5)" strokeWidth={2} />
        ) : null}
        {peek && cards && fill > 0.5 ? (
          <g opacity={Math.min(1, (fill - 0.5) * 2.5)}>
            <MiniCard code={cards[0]} x={-W * 0.13} y={-H * 0.08} w={W * 0.21} rot={-6} />
            <MiniCard code={cards[1]} x={W * 0.13} y={-H * 0.08} w={W * 0.21} rot={6} />
            {word ? (
              <text x={0} y={H * 0.38} textAnchor="middle" fontFamily="Anton" fontSize={30 * size} fill="#1A1A22" letterSpacing={1.5}>
                {word}
              </text>
            ) : null}
          </g>
        ) : null}
      </g>
    </svg>
  );
};

// ------------------------------------------------------------ psychic link
// thin pink pulse line, player -> Saiki. k = how far it has travelled,
// die = 0..1 fade at the far end (the deck kills it).
export const Link: React.FC<{ ax: number; ay: number; bx: number; by: number; k: number; f: number; o?: number; amp?: number; width?: number; dieAt?: number }> = ({
  ax,
  ay,
  bx,
  by,
  k,
  f,
  o = 1,
  amp = 10,
  width = 4,
  dieAt = 1,
}) => {
  if (k <= 0 || o <= 0) return null;
  const len = Math.hypot(bx - ax, by - ay);
  const nx = (bx - ax) / len;
  const ny = (by - ay) / len;
  const px = -ny;
  const py = nx;
  const n = 48;
  const end = Math.min(k, dieAt);
  let d = "";
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * end;
    const w = Math.sin(t * len * 0.045 - f * 0.55) * amp * Math.sin(Math.PI * Math.min(1, t / Math.max(0.01, end)));
    const x = ax + nx * len * t + px * w;
    const y = ay + ny * len * t + py * w;
    d += `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
  }
  const hx = ax + nx * len * end;
  const hy = ay + ny * len * end;
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: o, filter: `drop-shadow(0 0 10px ${PINK})`, overflow: "visible" }}>
      <path d={d} fill="none" stroke={PINK} strokeWidth={width} strokeLinecap="round" opacity={0.9} />
      {k < dieAt + 0.02 ? <circle cx={hx} cy={hy} r={width * 2.4} fill="#FFE0F0" /> : null}
    </svg>
  );
};

// expanding pink rings at a screen point (psychic ripple)
export const Ripple: React.FC<{ x: number; y: number; k: number; n?: number; size?: number; col?: string }> = ({ x, y, k, n = 3, size = 1, col = PINK }) => {
  if (k <= 0 || k >= 1.4) return null;
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, filter: `drop-shadow(0 0 8px ${col})` }}>
      {Array.from({ length: n }, (_, i) => {
        const kk = k - i * 0.15;
        if (kk <= 0 || kk >= 1) return null;
        return <ellipse key={i} cx={x} cy={y} rx={40 + kk * 220 * size} ry={(40 + kk * 220 * size) * 0.55} fill="none" stroke={col} strokeWidth={6 * (1 - kk)} opacity={1 - kk} />;
      })}
    </svg>
  );
};

// ------------------------------------------------------------ HUD counters
export const Counter: React.FC<{
  label: string;
  value: string;
  x: number;
  y: number;
  w: number;
  k: number;
  slam?: number; // 0..1 slam pulse
  grey?: number;
  stutter?: number; // 0..1 digital stutter
  f: number;
  sub?: string;
}> = ({ label, value, x, y, w, k, slam = 0, grey = 0, stutter = 0, f, sub }) => {
  if (k <= 0) return null;
  const jit = stutter > 0 ? Math.sin(f * 7.3) * 6 * stutter : 0;
  const col = grey > 0.5 ? "#9A9AA4" : GOLD;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: 104,
        transform: `translateY(${(1 - k) * -30}px) scale(${1 + slam * 0.12})`,
        transformOrigin: "center",
        opacity: k,
        borderRadius: 18,
        border: `4px solid ${col}`,
        background: "rgba(14,12,20,0.84)",
        boxShadow: `0 0 ${18 + slam * 40}px ${col}88`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
        boxSizing: "border-box",
        filter: grey > 0 ? `saturate(${1 - grey})` : undefined,
      }}
    >
      <div>
        <div style={{ fontFamily: "Anton", fontSize: 38, color: "#EDEAF2", letterSpacing: 1 }}>{label}</div>
        {sub ? <div style={{ fontFamily: "Montserrat", fontWeight: 600, fontSize: 20, color: "#A8A4B4", marginTop: -2 }}>{sub}</div> : null}
      </div>
      <div style={{ fontFamily: "Anton", fontSize: 58, color: col, transform: `translateX(${jit}px)`, textShadow: stutter > 0 ? `${-jit}px 0 0 rgba(255,60,120,0.7), ${jit}px 0 0 rgba(60,200,255,0.7)` : undefined }}>{value}</div>
    </div>
  );
};

// ------------------------------------------------------------ the verdict stamp
export const Stamp: React.FC<{ k: number; x?: number; y?: number }> = ({ k, x = 540, y = 960 }) => {
  if (k <= 0) return null;
  // slams from 2.6x down to 1 in the first 25% of k, then holds
  const kk = Math.min(1, k / 0.25);
  const s = 2.6 - 1.6 * (1 - Math.pow(1 - kk, 3)) + (kk >= 1 ? Math.max(0, 0.06 - (k - 0.25) * 0.5) : 0);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(-12deg) scale(${s})`, opacity: Math.min(1, kk * 2) }}>
      <div
        style={{
          border: `12px solid ${GOLD}`,
          borderRadius: 22,
          padding: 12,
          boxShadow: `0 0 60px ${GOLD}AA, inset 0 0 30px ${GOLD}55`,
          background: "rgba(20,14,8,0.55)",
        }}
      >
        <div style={{ border: `5px solid ${GOLD}`, borderRadius: 12, padding: "14px 46px", fontFamily: "Anton", fontSize: 118, lineHeight: 1.0, color: GOLD, textAlign: "center", letterSpacing: 4, textShadow: "0 4px 0 #8A5A10" }}>
          GAMBLE
          <br />
          KING
        </div>
      </div>
    </div>
  );
};

// small pill tag (BLINDS toll, 0 LOST, RANGE 200m)
export const Pill: React.FC<{ x: number; y: number; text: string; col?: string; k: number; bg?: string; size?: number }> = ({ x, y, text, col = GOLD, k, bg = "rgba(14,12,20,0.86)", size = 34 }) => {
  if (k <= 0) return null;
  const s = k < 1 ? 0.5 + 0.5 * k + Math.sin(k * Math.PI) * 0.25 : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) scale(${s})`,
        opacity: Math.min(1, k * 2),
        padding: "8px 22px",
        borderRadius: 999,
        border: `3px solid ${col}`,
        background: bg,
        boxShadow: `0 0 18px ${col}88`,
        fontFamily: "Anton",
        fontSize: size,
        letterSpacing: 2,
        color: col,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};
