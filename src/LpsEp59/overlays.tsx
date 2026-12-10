import "@fontsource/inter/800.css";
// EP59 2D overlays (outside the ThreeCanvas): the face-off seam title, CRIME -70%, 1/2 LIFE, GONE., the static, x2, and the
// cut to black after the last name. Sparse: one fact per beat.
const Y = "#FFE45C";
const RED = "#E0283A";
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const popK = (lf: number, at: number, len = 6) => {
  const x = clamp01((lf - at) / len);
  if (x <= 0) return 0;
  const c1 = 1.9;
  return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const Stamp: React.FC<{ text: string; x: number; y: number; k: number; rot?: number; c?: string; s?: number }> = ({ text, x, y, k, rot = -10, c = RED, s = 120 }) => {
  if (k <= 0) return null;
  const sc = 1 + 0.6 * (1 - clamp01(k));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: clamp01(k * 1.5), border: `12px solid ${c}`, borderRadius: 18, padding: "6px 28px", fontFamily: "Inter", fontWeight: 800, fontSize: s, color: c, letterSpacing: 6, background: "rgba(255,255,255,0.08)" }}>{text}</div>
  );
};
const Tag: React.FC<{ n: string; text: string; x: number; y: number; k: number; c: string }> = ({ n, text, x, y, k, c }) =>
  k > 0 ? (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, display: "flex", alignItems: "stretch", border: "7px solid #000", borderRadius: 20, overflow: "hidden", boxShadow: "0 10px 0 rgba(0,0,0,0.35)", fontFamily: "Inter", fontWeight: 800, whiteSpace: "nowrap" }}>
      <div style={{ background: c, color: "#FFF", fontSize: 40, padding: "10px 18px", display: "flex", alignItems: "center" }}>{n}</div>
      <div style={{ background: "#FFF", color: "#111", fontSize: 44, padding: "10px 22px" }}>{text}</div>
    </div>
  ) : null;
const Slam: React.FC<{ text: string; lf: number; at: number; y: number; w: number; c?: string }> = ({ text, lf, at, y, w, c = "#FFFFFF" }) => {
  const k = lf < at ? 0 : 1 + 0.6 * Math.exp(-(lf - at) / 2.2);
  return k ? (
    <div style={{ position: "absolute", left: 0, width: w, top: y, textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 150, letterSpacing: 4, color: c, WebkitTextStroke: "12px #000", paintOrder: "stroke fill", transform: `scale(${k})`, textShadow: "0 12px 0 rgba(0,0,0,0.4)" }}>{text}</div>
  ) : null;
};
const GOLD = "#E8B050";

export const Overlays: React.FC<{ shot: string; lf: number; len: number; w: number; h: number }> = ({ shot, lf, len, w, h }) => {
  switch (shot) {
    case "I01":
      return (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: h / 2 - 7, height: 14, background: "#0A0A0C" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.4, textAlign: "center", fontFamily: "Inter", fontWeight: 800, lineHeight: 1.05, transform: `scale(${popK(lf, 1, 8)})` }}>
            <div style={{ fontSize: 34, color: "#FFFFFF", WebkitTextStroke: "5px #000", paintOrder: "stroke fill", letterSpacing: 3 }}>THE COST OF BEING A HERO · #1</div>
            <div style={{ fontSize: 92, color: GOLD, WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>LIGHT YAGAMI</div>
          </div>
        </>
      );
    case "I09":
      return <Tag n="CRIME" text="-70%" x={w * 0.5} y={h * 0.13} k={popK(lf, 4)} c="#2A7A4A" />;
    case "I16":
      return <Stamp text="½ LIFE" x={w * 0.5} y={h * 0.16} k={Math.min(1, Math.max(0, (lf - len * 0.45) / 3))} s={90} c={Y} />;
    case "I25":
      return <Slam text="GONE." lf={lf} at={2} y={h * 0.14} w={w} c={RED} />;
    case "I28": {
      const on = lf > len * 0.35;
      const bars = on
        ? Array.from({ length: 30 }).map((_, i) => {
            const y = ((Math.sin(i * 12.9 + lf * 3.1) * 0.5 + 0.5) * h) | 0;
            return <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, height: 4 + (i % 4) * 7, background: `rgba(255,255,255,${0.15 + (i % 3) * 0.12})` }} />;
          })
        : null;
      return (
        <>
          {bars}
          {on ? <Slam text="GONE." lf={lf} at={Math.round(len * 0.4)} y={h * 0.14} w={w} c={RED} /> : null}
        </>
      );
    }
    case "I35":
      return <Stamp text="x2" x={w * 0.5} y={h * 0.18} k={Math.min(1, Math.max(0, (lf - 3) / 3))} s={110} />;
    case "I44":
      return lf > len * 0.88 ? <div style={{ position: "absolute", inset: 0, background: "#000" }} /> : null;
    default:
      return null;
  }
};
