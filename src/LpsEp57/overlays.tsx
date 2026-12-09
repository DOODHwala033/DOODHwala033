import "@fontsource/inter/800.css";
// EP57 2D overlays (outside the ThreeCanvas): the frame-0 title, the SCP tag, the height ruler, BLIND, the static, the hard cut.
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
const PALE = "#D8D4CC";

export const Overlays: React.FC<{ shot: string; lf: number; len: number; w: number; h: number }> = ({ shot, lf, len, w, h }) => {
  switch (shot) {
    case "G01":
      return (
        <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.08, textAlign: "center", fontFamily: "Inter", fontWeight: 800, lineHeight: 1.05, transform: `scale(${popK(lf, 1, 8)})` }}>
          <div style={{ fontSize: 108, color: RED, WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>DAREDEVIL</div>
          <div style={{ fontSize: 60, color: Y, WebkitTextStroke: "7px #000", paintOrder: "stroke fill", margin: "4px 0" }}>vs</div>
          <div style={{ fontSize: 110, color: PALE, WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>SCP-096</div>
        </div>
      );
    case "G03":
      return <Tag n="SCP" text="096 · EUCLID" x={w * 0.5} y={h * 0.15} k={popK(lf, 2)} c="#3A3A3A" />;
    case "G04": {
      // a height ruler rising beside it
      const k = Math.min(1, Math.max(0, (lf - 8) / 14));
      return (
        <>
          <div style={{ position: "absolute", left: w * 0.12, bottom: h * 0.22, width: 18, height: h * 0.5 * k, background: Y, border: "5px solid #000" }} />
          {k > 0.95 ? <Label text="8 FT" x={w * 0.2} y={h * 0.26} k={popK(lf, 22)} bg={Y} c="#111" rot={-4} s={84} /> : null}
        </>
      );
    }
    case "G07":
      // the hard cut: black before the face comes round
      return lf > len * 0.72 ? <div style={{ position: "absolute", inset: 0, background: "#000" }} /> : null;
    case "G15":
      return <Slam text="BLIND." lf={lf} at={6} y={h * 0.14} w={w} c={RED} />;
    case "G37":
      return <Stamp text="0 PUNCHES" x={w * 0.5} y={h * 0.18} k={Math.min(1, Math.max(0, (lf - len * 0.55) / 3))} s={84} />;
    case "G30": {
      // his world becomes noise
      const bars = Array.from({ length: 28 }).map((_, i) => {
        const y = ((Math.sin(i * 12.9 + lf * 3.1) * 0.5 + 0.5) * h) | 0;
        return <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, height: 4 + (i % 4) * 6, background: `rgba(255,255,255,${0.15 + (i % 3) * 0.12})` }} />;
      });
      return <>{bars}</>;
    }
    default:
      return null;
  }
};
