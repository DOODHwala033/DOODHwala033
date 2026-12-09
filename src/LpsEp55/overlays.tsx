import "@fontsource/inter/800.css";
// EP55 2D overlays (outside the ThreeCanvas): the frame-0 title, name tags, counters, the rule card, stamps, the blank surname.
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
// a white sticker card with bold text (the channel's label stickers)
const Label: React.FC<{ text: string; x: number; y: number; k: number; rot?: number; s?: number; bg?: string; c?: string }> = ({ text, x, y, k, rot = -4, s = 72, bg = "#FFFFFF", c = "#111" }) =>
  k > 0 ? (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${k})`, background: bg, color: c, border: "8px solid #000", borderRadius: 22, padding: "8px 30px", fontFamily: "Inter", fontWeight: 800, fontSize: s, letterSpacing: 2, whiteSpace: "nowrap", boxShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>{text}</div>
  ) : null;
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
const BLUE = "#7AA8E8";
const AMBER = "#E8A84A";
// "BRUCE WAYNE" with a red strike drawn across WAYNE (he is never called that)
const Struck: React.FC<{ lf: number; x: number; y: number }> = ({ lf, x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${popK(lf, 2)})`, fontFamily: "Inter", fontWeight: 800, fontSize: 92, color: "#FFFFFF", WebkitTextStroke: "9px #000", paintOrder: "stroke fill", whiteSpace: "nowrap" }}>
    BRUCE{" "}
    <span style={{ position: "relative", color: BLUE }}>
      WAYNE
      <span style={{ position: "absolute", left: -12, right: -12, top: "46%", height: 16, background: RED, border: "3px solid #000", transform: `scaleX(${clamp01((lf - 12) / 6)}) rotate(-5deg)`, transformOrigin: "left" }} />
    </span>
  </div>
);
// the surname line left blank: "BRUCE ______" with a blinking caret
const Blank: React.FC<{ lf: number; x: number; y: number }> = ({ lf, x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${popK(lf, 2)})`, display: "flex", alignItems: "flex-end", gap: 20, fontFamily: "Inter", fontWeight: 800, fontSize: 96, color: "#FFFFFF", WebkitTextStroke: "9px #000", paintOrder: "stroke fill" }}>
    <span>BRUCE</span>
    <span style={{ width: 300, height: 14, background: "#FFFFFF", border: "4px solid #000", marginBottom: 18 }} />
    <span style={{ width: 10, height: 96, background: Math.floor(lf / 8) % 2 ? "transparent" : Y, border: Math.floor(lf / 8) % 2 ? "none" : "3px solid #000" }} />
  </div>
);
// a small day counter (rolls when it changes)
const Counter: React.FC<{ text: string; lf: number; x: number; y: number; c?: string }> = ({ text, lf, x, y, c = "#111" }) => (
  <Label text={text} x={x} y={y} k={popK(lf, 2)} bg={c === "#111" ? "#F4F2EC" : c} c={c === "#111" ? RED : "#FFF"} rot={-3} s={78} />
);

export const Overlays: React.FC<{ shot: string; lf: number; len: number; w: number; h: number }> = ({ shot, lf, len, w, h }) => {
  switch (shot) {
    case "E01":
      return (
        <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.09, textAlign: "center", fontFamily: "Inter", fontWeight: 800, lineHeight: 1.05, transform: `scale(${popK(lf, 1, 8)})` }}>
          <div style={{ fontSize: 112, color: BLUE, WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>BATMAN</div>
          <div style={{ fontSize: 60, color: Y, WebkitTextStroke: "7px #000", paintOrder: "stroke fill", margin: "6px 0" }}>vs</div>
          <div style={{ fontSize: 96, color: "#FFFFFF", WebkitTextStroke: "9px #000", paintOrder: "stroke fill" }}>THE DEATH NOTE</div>
        </div>
      );
    case "E04":
      return <Counter text="23 DAYS" lf={lf} x={w * 0.5} y={h * 0.15} />;
    case "E07":
      return <Tag n="★" text="ALFRED" x={w * 0.5} y={h * 0.15} k={popK(lf, 3)} c={AMBER} />;
    case "E08":
      return <Label text="40 YEARS" x={w * 0.5} y={h * 0.15} k={popK(lf, 4)} bg={AMBER} c="#111" rot={-3} s={80} />;
    case "E09":
      return <Struck lf={lf} x={w * 0.5} y={h * 0.15} />;
    case "E10":
      return <Slam text="MASTER BRUCE" lf={lf} at={3} y={h * 0.14} w={w} c={AMBER} />;
    case "E11":
      return <Label text="ONE RULE" x={w * 0.5} y={h * 0.15} k={popK(lf, 3)} bg="#111" c="#FFF" rot={0} s={84} />;
    case "E12":
      return <Label text="EXACTLY AS WRITTEN" x={w * 0.5} y={h * 0.15} k={popK(lf, 10)} bg="#F4F2EC" c="#111" rot={-2} s={62} />;
    case "E13":
      return <Stamp text="CAN'T FIX IT" x={w * 0.5} y={h * 0.18} k={clamp01((lf - 12) / 3)} s={80} />;
    case "E16":
      return <Counter text="23 DAYS" lf={lf} x={w * 0.5} y={h * 0.15} />;
    case "E20":
      return <Counter text="DAY 2" lf={lf} x={w * 0.5} y={h * 0.15} />;
    case "E34":
      return <Slam text="MASTER BRUCE" lf={lf} at={len * 0.55} y={h * 0.14} w={w} c={AMBER} />;
    case "E37":
      return <Blank lf={lf} x={w * 0.5} y={h * 0.16} />;
    case "E38":
      return <Stamp text="NO KILL" x={w * 0.5} y={h * 0.2} k={clamp01((lf - 14) / 3)} s={110} />;
    case "E39":
      return <Label text="12:00" x={w * 0.5} y={h * 0.15} k={popK(lf, 2)} bg="#111" c="#FFF" rot={0} s={90} />;
    default:
      return null;
  }
};
