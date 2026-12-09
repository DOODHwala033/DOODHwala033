import "@fontsource/inter/800.css";
// EP54 2D overlays (hook strike-through, slams, mirror frame, cue clock, ear tags, card flip, flashback tag, eye flick) (outside the ThreeCanvas): the channel's sticker vocabulary + EP03 HUD bits.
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
const MirrorFrame: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <>
    <div style={{ position: "absolute", inset: 40, border: "26px solid #A8AEB6", borderRadius: 20, boxShadow: "inset 0 0 80px rgba(180,220,255,0.35), 0 0 0 4px #6A7078" }} />
    <div style={{ position: "absolute", left: w * 0.15, top: h * 0.1, width: 60, height: h * 0.5, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.12), rgba(255,255,255,0))", transform: "rotate(20deg)" }} />
  </>
);
const CueClock: React.FC<{ lf: number; x: number; y: number }> = ({ lf, x, y }) => {
  const a = Math.floor(lf / 6) * 30;
  return (
    <svg style={{ position: "absolute", left: x - 110, top: y - 110 }} width={220} height={220} viewBox="-110 -110 220 220">
      <circle r={96} fill="#F4F2EC" stroke="#000" strokeWidth={10} />
      {Array.from({ length: 12 }).map((_, i) => {
        const t = (i / 12) * Math.PI * 2;
        return <line key={i} x1={Math.sin(t) * 74} y1={-Math.cos(t) * 74} x2={Math.sin(t) * 86} y2={-Math.cos(t) * 86} stroke="#1A1A1A" strokeWidth={6} />;
      })}
      <line x1={0} y1={0} x2={0} y2={-70} stroke="#D82A2A" strokeWidth={7} transform={`rotate(${a})`} />
      <circle r={8} fill="#1A1A1A" />
    </svg>
  );
};
const Card: React.FC<{ lf: number; w: number; h: number }> = ({ lf, w, h }) => {
  const r = Math.min(180, Math.max(0, (lf - 6) * 18));
  const back = r < 90;
  return (
    <div style={{ position: "absolute", left: w * 0.5 - 230, top: h * 0.28, width: 460, height: 300, perspective: 1200 }}>
      <div style={{ width: "100%", height: "100%", transform: `rotateY(${back ? r : r - 180}deg)`, borderRadius: 22, border: "8px solid #000", background: back ? "repeating-linear-gradient(45deg, #2A3A5A 0 18px, #22304C 18px 36px)" : "#F4F2EC", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 84, color: "#B3171F", boxShadow: "0 18px 0 rgba(0,0,0,0.35)" }}>
        {back ? "" : "DETAIL 4"}
      </div>
    </div>
  );
};

export const Overlays: React.FC<{ shot: string; lf: number; len: number; w: number; h: number }> = ({ shot, lf, len, w, h }) => {
  switch (shot) {
    case "D01":
      return (
        <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.09, textAlign: "center", fontFamily: "Inter", fontWeight: 800, lineHeight: 1.05, transform: `scale(${popK(lf, 1, 8)})` }}>
          <div style={{ fontSize: 96, color: "#9FC8F8", WebkitTextStroke: "9px #000", paintOrder: "stroke fill" }}>JANE vs DEXTER</div>
          <div style={{ fontSize: 84, color: "#FFFFFF", WebkitTextStroke: "8px #000", paintOrder: "stroke fill", marginTop: 10 }}>
            WITHOUT HIS{" "}
            <span style={{ position: "relative", color: "#FFE45C" }}>
              LAB
              <span style={{ position: "absolute", left: -10, right: -10, top: "48%", height: 14, background: "#D82A2A", transform: `scaleX(${clamp01((lf - 14) / 6)}) rotate(-6deg)`, transformOrigin: "left", border: "3px solid #000" }} />
            </span>
          </div>
        </div>
      );
    case "D08":
      return <Slam text="NO LAB." lf={lf} at={4} y={h * 0.16} w={w} />;
    case "D09":
      return <Slam text="NO EVIDENCE." lf={lf} at={2} y={h * 0.16} w={w} c={Y} />;
    case "D13":
      return <MirrorFrame w={w} h={h} />;
    case "D18":
      return <CueClock lf={lf} x={w * 0.78} y={h * 0.22} />;
    case "D20":
    case "D21":
    case "D22":
      return <Tag n={shot === "D20" ? "1" : shot === "D21" ? "2" : "3"} text="DETAIL → EAR" x={w * 0.5} y={h * 0.16} k={popK(lf, 2)} c="#1A3A8A" />;
    case "D23":
      return <Label text="6:02 AM" x={w * 0.5} y={h * 0.16} k={popK(lf, 6)} bg="#2A2A44" c="#FFFFFF" rot={0} s={80} />;
    case "D26":
      return <Stamp text="SUSPECT" x={w * 0.5} y={h * 0.2} k={clamp01((lf - 10) / 3)} s={90} />;
    case "D27":
      return <Stamp text="WRONG MAN" x={w * 0.5} y={h * 0.2} k={clamp01((lf - 8) / 3)} s={86} />;
    case "D30":
      return <Card lf={lf} w={w} h={h} />;
    case "D31":
      return <Label text="3 DAYS EARLIER" x={w * 0.5} y={h * 0.14} k={popK(lf, 2)} bg="#111" c="#FFF" rot={0} s={52} />;
    case "D33":
      return <Label text="100 SLIDES" x={w * 0.5} y={h * 0.16} k={popK(lf, 8)} bg="#F4F2EC" c={RED} rot={-3} s={80} />;
    case "D38":
      return lf > 12 ? (
        <svg style={{ position: "absolute", left: w * 0.55, top: h * 0.3 }} width={360} height={120} viewBox="0 0 360 120">
          <path d={`M10,60 L${Math.min(300, (lf - 12) * 60)},60`} stroke={Y} strokeWidth={16} strokeLinecap="round" />
          {lf > 16 ? <path d="M280,25 L340,60 L280,95" fill="none" stroke={Y} strokeWidth={16} strokeLinejoin="round" /> : null}
        </svg>
      ) : null;
    case "D42":
      return lf > len * 0.6 ? <Glyph ch="…" x={w * 0.5} y={h * 0.26} s={200} k={1} c="#FFFFFF" /> : null;
    default:
      return null;
  }
};
