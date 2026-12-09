import "@fontsource/inter/800.css";
// EP56 2D overlays (outside the ThreeCanvas): the frame-0 title, the counter, the rule card, the belief label.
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
const ICE = "#9FC8F8";
const GOLD = "#E8C070";

export const Overlays: React.FC<{ shot: string; lf: number; len: number; w: number; h: number }> = ({ shot, lf, w, h }) => {
  switch (shot) {
    case "F01":
      return (
        <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.08, textAlign: "center", fontFamily: "Inter", fontWeight: 800, lineHeight: 1.05, transform: `scale(${popK(lf, 1, 8)})` }}>
          <div style={{ fontSize: 120, WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>
            <span style={{ color: ICE }}>L</span> <span style={{ color: Y, fontSize: 70 }}>vs</span> <span style={{ color: GOLD }}>JOHAN</span>
          </div>
          <div style={{ fontSize: 62, color: "#FFFFFF", WebkitTextStroke: "7px #000", paintOrder: "stroke fill", marginTop: 8 }}>WITHOUT BECOMING HIS PAWN?</div>
        </div>
      );
    case "F05":
      return <Tag n="1" text="ONE TALK → A KNIFE" x={w * 0.5} y={h * 0.15} k={popK(lf, 3)} c="#B3171F" />;
    case "F08":
      return <Tag n="2" text="ONE SMILE → A BRIDGE" x={w * 0.5} y={h * 0.15} k={popK(lf, 3)} c="#B3171F" />;
    case "F10":
      return <Slam text="NO FACE." lf={lf} at={4} y={h * 0.14} w={w} c={ICE} />;
    case "F12":
      return <Label text="20 YEARS" x={w * 0.5} y={h * 0.15} k={popK(lf, 4)} bg="#111" c={ICE} rot={-3} s={80} />;
    case "F14":
      return <Label text="ONE RULE" x={w * 0.5} y={h * 0.15} k={popK(lf, 3)} bg="#111" c="#FFF" rot={0} s={84} />;
    case "F16":
      return <Label text="NO BELIEF = NO MONSTER" x={w * 0.5} y={h * 0.15} k={popK(lf, 6)} bg="#F4F2EC" c="#111" rot={-2} s={56} />;
    case "F31":
      return <Stamp text="BLIND" x={w * 0.5} y={h * 0.18} k={clamp01((lf - 30) / 3)} s={90} />;
    default:
      return null;
  }
};
