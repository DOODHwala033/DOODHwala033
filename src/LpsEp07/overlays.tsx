import "@fontsource/inter/800.css";
// LPS-EP07 2D overlays (rule tags, CAN'T KILL stamps, takedown counter, KNEEL title, flash, crack, replay, cryo label) (outside the ThreeCanvas): the channel's sticker vocabulary + EP03 HUD bits.
const Y = "#FFE45C";
const RED = "#E0283A";
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const popK = (lf: number, at: number, len = 6) => {
  const x = clamp01((lf - at) / len);
  if (x <= 0) return 0;
  const c1 = 1.9;
  return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const Glyph: React.FC<{ ch: string; x: number; y: number; s: number; k: number; c?: string }> = ({ ch, x, y, s, k, c = Y }) =>
  k > 0 ? (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, fontFamily: "Inter", fontWeight: 800, fontSize: s, color: c, WebkitTextStroke: `${s * 0.09}px #000`, paintOrder: "stroke fill" }}>{ch}</div>
  ) : null;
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
const Letterbox: React.FC<{ h: number }> = ({ h }) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h * 0.11, background: "#000" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h * 0.11, background: "#000" }} />
  </>
);
const Tag: React.FC<{ n: string; text: string; x: number; y: number; k: number; c: string }> = ({ n, text, x, y, k, c }) =>
  k > 0 ? (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, display: "flex", alignItems: "stretch", border: "7px solid #000", borderRadius: 20, overflow: "hidden", boxShadow: "0 10px 0 rgba(0,0,0,0.35)", fontFamily: "Inter", fontWeight: 800, whiteSpace: "nowrap" }}>
      <div style={{ background: c, color: "#FFF", fontSize: 40, padding: "10px 18px", display: "flex", alignItems: "center" }}>{n}</div>
      <div style={{ background: "#FFF", color: "#111", fontSize: 44, padding: "10px 22px" }}>{text}</div>
    </div>
  ) : null;
const XStamp: React.FC<{ text: string; x: number; y: number; k: number }> = ({ text, x, y, k }) =>
  k > 0 ? (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(-8deg) scale(${1 + 0.5 * (1 - clamp01(k))})`, opacity: clamp01(k * 1.5), display: "flex", alignItems: "center", gap: 18, border: `12px solid ${RED}`, borderRadius: 18, padding: "6px 26px", fontFamily: "Inter", fontWeight: 800, fontSize: 84, color: RED, letterSpacing: 4, background: "rgba(0,0,0,0.25)" }}>
      <span style={{ fontSize: 96 }}>✕</span>
      {text}
    </div>
  ) : null;
const Counter: React.FC<{ lf: number; len: number; w: number; h: number }> = ({ lf, len, w, h }) => {
  const n = Math.min(20, Math.floor(20 * clamp01((lf - 3) / (len * 0.85)) ** 0.8));
  return (
    <div style={{ position: "absolute", left: w * 0.5, top: h * 0.12, transform: "translate(-50%,0)", textAlign: "center", fontFamily: "Inter", fontWeight: 800 }}>
      <div style={{ fontSize: 150, lineHeight: 1, color: "#FFE45C", WebkitTextStroke: "12px #000", paintOrder: "stroke fill" }}>{n}<span style={{ fontSize: 80 }}>/20</span></div>
      <div style={{ marginTop: 8, display: "inline-block", background: "#FFF", border: "6px solid #000", borderRadius: 16, padding: "4px 18px", fontSize: 40, color: "#111" }}>NON-LETHAL</div>
    </div>
  );
};
const Crack: React.FC<{ k: number; w: number; h: number }> = ({ k, w, h }) =>
  k > 0 ? (
    <svg style={{ position: "absolute", left: 0, top: 0 }} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      {[
        "M540,780 L470,640 L500,520 L420,380 L455,240 L400,90",
        "M540,780 L640,690 L620,560 L730,460 L760,300",
        "M540,780 L520,900 L600,1010 L560,1150",
        "M540,780 L420,820 L300,790 L190,860",
        "M500,520 L600,470", "M620,560 L540,600",
      ].map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#FFFFFF" strokeWidth={9 - i} strokeLinejoin="bevel" strokeDasharray={1400} strokeDashoffset={1400 * (1 - clamp01(k * 1.4 - i * 0.08))} style={{ filter: "drop-shadow(0 0 6px rgba(0,0,0,0.9))" }} />
      ))}
    </svg>
  ) : null;

export const Overlays: React.FC<{ shot: string; lf: number; len: number; w: number; h: number }> = ({ shot, lf, len, w, h }) => {
  switch (shot) {
    case "B01":
      return (
        <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.1, textAlign: "center", fontFamily: "Inter", fontWeight: 800, lineHeight: 1, transform: `scale(${popK(lf, 1, 8)})` }}>
          <div style={{ fontSize: 120, color: "#C8CCD6", WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>BATMAN</div>
          <div style={{ fontSize: 66, color: "#FFF", WebkitTextStroke: "7px #000", paintOrder: "stroke fill", margin: "4px 0" }}>vs</div>
          <div style={{ fontSize: 120, color: "#E0574A", WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>MAKIMA</div>
        </div>
      );
    case "B04":
      return (
        <>
          <Tag n="1" text="ENSLAVE" x={w * 0.5} y={h * 0.16} k={popK(lf, 6)} c="#B3171F" />
          <Tag n="2" text="DEATH → CITIZEN" x={w * 0.5} y={h * 0.25} k={popK(lf, 16)} c="#B3171F" />
        </>
      );
    case "B05":
      return <Tag n="RULE 1" text="THE INFERIOR KNEEL" x={w * 0.5} y={h * 0.14} k={popK(lf, 4)} c="#B3171F" />;
    case "B09":
      return <Tag n="RULE 2" text="HER WOUND → THEM" x={w * 0.5} y={h * 0.16} k={popK(lf, 4)} c="#B3171F" />;
    case "B13":
      return <XStamp text="CAN'T KILL" x={w * 0.5} y={h * 0.2} k={clamp01((lf - 8) / 3)} />;
    case "B14":
      return <XStamp text="CAN'T KILL" x={w * 0.5} y={h * 0.2} k={clamp01((lf - 8) / 3)} />;
    case "B17":
      return <Counter lf={lf} len={len} w={w} h={h} />;
    case "B20":
      return <Label text="MORTAL" x={w * 0.5} y={h * 0.18} k={popK(lf, 10)} bg="#FFFFFF" rot={-4} s={84} />;
    case "B21": {
      const k = popK(lf, len * 0.55, 6);
      return k > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.12, textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 190, color: "#E2B83A", WebkitTextStroke: "12px #000", paintOrder: "stroke fill", letterSpacing: 8, transform: `scale(${k})` }}>KNEEL.</div>
      ) : null;
    }
    case "B27": {
      const o = lf < 5 ? 0 : Math.exp(-(lf - 5) / 6);
      return <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: o }} />;
    }
    case "B28":
      return (
        <>
          <Crack k={clamp01((lf - 4) / 10)} w={w} h={h} />
          <Label text="SUPERIORITY ✕" x={w * 0.5} y={h * 0.15} k={popK(lf, 14)} bg="#FFFFFF" c={RED} rot={-3} s={70} />
        </>
      );
    case "B29":
      return <Label text="CONTROL BROKEN" x={w * 0.5} y={h * 0.16} k={popK(lf, 16)} bg="#FFE45C" rot={3} s={70} />;
    case "B33":
      return <Label text="STASIS COLLAR" x={w * 0.5} y={h * 0.16} k={popK(lf, 12)} bg="#7FE3FF" rot={-3} s={70} />;
    case "B35":
      return (
        <>
          <Letterbox h={h} />
          <Label text="REPLAY · 0.3×" x={w * 0.5} y={h * 0.15} k={popK(lf, 2)} bg="#111" c="#FFF" rot={0} s={46} />
        </>
      );
    case "B36":
      return <Label text="−196°C" x={w * 0.5} y={h * 0.16} k={popK(lf, 8)} bg="#7FE3FF" rot={-4} s={96} />;
    case "B37":
      return <Stamp text="NOT TRIGGERED" x={w * 0.5} y={h * 0.2} k={clamp01((lf - len * 0.6) / 3)} s={74} />;
    case "B41":
      return lf > len * 0.5 ? <Glyph ch="…" x={w * 0.5} y={h * 0.26} s={200} k={1} c="#FFFFFF" /> : null;
    default:
      return null;
  }
};
