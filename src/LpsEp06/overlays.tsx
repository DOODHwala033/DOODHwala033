import "@fontsource/inter/800.css";
// LPS-EP06 2D overlays (thriller grammar: LEVERAGE meter, stamps, photo insert, letterbox, speech bubble) (outside the ThreeCanvas): the channel's sticker vocabulary + EP03 HUD bits.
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
// the LEVERAGE meter: Walter (khaki, left) vs Johan (blue, right); value = Walter's share, animated at each swing
const LEV: [string, number][] = [["K11", 90], ["K19", 95], ["K22", 50], ["K24", 60], ["K27", 25], ["K28", 15], ["K32", 75], ["K34", 50], ["K36", 30], ["K39", 10]];
const ORDER = Array.from({ length: 40 }, (_, i) => `K${String(i + 1).padStart(2, "0")}`);
const levAt = (shot: string, lf: number) => {
  const idx = ORDER.indexOf(shot);
  if (idx < ORDER.indexOf("K11")) return null;
  let prev = 90;
  let cur = 90;
  for (const [key, v] of LEV) {
    const ki = ORDER.indexOf(key);
    if (ki < idx) prev = cur = v;
    else if (ki === idx) {
      prev = cur;
      cur = v;
    }
  }
  const t = clamp01((lf - 4) / 12);
  const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  return prev + (cur - prev) * e;
};
const Meter: React.FC<{ v: number; w: number; h: number }> = ({ v, w, h }) => {
  const W = w * 0.84;
  return (
    <div style={{ position: "absolute", left: (w - W) / 2, top: h * 0.055, width: W, fontFamily: "Inter", fontWeight: 800 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 34, color: "#FFF", WebkitTextStroke: "5px #000", paintOrder: "stroke fill", marginBottom: 6 }}>
        <span style={{ color: "#E8D08A" }}>WALTER</span>
        <span style={{ fontSize: 26 }}>LEVERAGE</span>
        <span style={{ color: "#A9C8F5" }}>JOHAN</span>
      </div>
      <div style={{ position: "relative", height: 34, borderRadius: 17, overflow: "hidden", border: "5px solid #000", background: "#5E8BD8" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${v}%`, background: "linear-gradient(90deg, #C9A85E, #8A7A58)" }} />
        <div style={{ position: "absolute", left: `calc(${v}% - 5px)`, top: -2, bottom: -2, width: 10, background: "#FFF", boxShadow: "0 0 12px #FFF" }} />
      </div>
    </div>
  );
};
const Vein: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) =>
  k > 0 ? (
    <svg style={{ position: "absolute", left: x - 70, top: y - 70, transform: `scale(${k})` }} width={140} height={140} viewBox="-70 -70 140 140">
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d="M8,-50 Q12,-14 50,-8" transform={`rotate(${a})`} fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round" />
      ))}
    </svg>
  ) : null;
const Letterbox: React.FC<{ h: number }> = ({ h }) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h * 0.11, background: "#000" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h * 0.11, background: "#000" }} />
  </>
);
const FIGS: [number, string][] = [
  [230, "#1A1C22"],
  [430, "#5A2A2A"],
];
const Photo: React.FC<{ lf: number; w: number; h: number }> = ({ lf, w, h }) => {
  const k = popK(lf, 2, 8);
  return k > 0 ? (
    <div style={{ position: "absolute", left: w * 0.5, top: h * 0.33, transform: `translate(-50%,-50%) rotate(-4deg) scale(${k})`, width: 760, background: "#F4F2EC", padding: "26px 26px 80px", boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}>
      <svg width={708} height={470} viewBox="0 0 708 470" style={{ display: "block", background: "#3A4250" }}>
        <rect x={0} y={330} width={708} height={140} fill="#2A3038" />
        <rect x={480} y={60} width={180} height={270} fill="#4A5260" />
        {FIGS.map(([cx, c]) => (
          <g key={cx}>
            <ellipse cx={cx} cy={170} rx={48} ry={56} fill={c} />
            <rect x={cx - 62} y={225} width={124} height={190} rx={40} fill={c} />
          </g>
        ))}
        <rect x={278} y={268} width={110} height={22} rx={11} fill="#E2BC98" />
        <circle cx={230} cy={170} r={80} fill="none" stroke={RED} strokeWidth={9} opacity={clamp01((lf - 14) / 6)} />
      </svg>
      <div style={{ position: "absolute", left: 30, bottom: 22, fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: 34, color: "#3A3A3A" }}>Thursday, 2:14 AM</div>
    </div>
  ) : null;
};
const Bubble: React.FC<{ text: string; lf: number; x: number; y: number; s?: number }> = ({ text, lf, x, y, s = 48 }) => {
  const k = popK(lf, 4, 8);
  return k > 0 ? (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, maxWidth: 760, background: "#FFF", border: "7px solid #000", borderRadius: 40, padding: "20px 34px", fontFamily: "Inter", fontWeight: 800, fontSize: s, lineHeight: 1.15, color: "#1A1C22", textAlign: "center", boxShadow: "0 12px 0 rgba(0,0,0,0.3)" }}>
      {text}
    </div>
  ) : null;
};

export const Overlays: React.FC<{ shot: string; lf: number; len: number; w: number; h: number }> = ({ shot, lf, len, w, h }) => {
  const lev = levAt(shot, lf);
  const meter = lev !== null && !["K22", "K31", "K33", "K40"].includes(shot) ? <Meter v={lev} w={w} h={h} /> : null;
  const extra = (() => {
    switch (shot) {
      case "K01":
        return (
          <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.1, textAlign: "center", fontFamily: "Inter", fontWeight: 800, lineHeight: 1, transform: `scale(${popK(lf, 2, 8)})` }}>
            <div style={{ fontSize: 120, color: "#9FC2F2", WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>JOHAN</div>
            <div style={{ fontSize: 66, color: "#FFF", WebkitTextStroke: "7px #000", paintOrder: "stroke fill", margin: "4px 0" }}>vs</div>
            <div style={{ fontSize: 120, color: "#D8C27E", WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>WALTER</div>
          </div>
        );
      case "K03":
        return <Label text="SILENCE" x={w * 0.5} y={h * 0.18} k={popK(lf, 8)} bg="#1E2A44" c="#CFE0FF" rot={-3} s={80} />;
      case "K05":
        return <Label text="CHEMISTRY" x={w * 0.5} y={h * 0.18} k={popK(lf, 6)} bg="#F2C230" rot={3} s={80} />;
      case "K18":
        return <Stamp text="ALL EXITS SEALED" x={w * 0.5} y={h * 0.25} k={clamp01((lf - 4) / 3)} s={70} />;
      case "K20":
        return <Vein x={w * 0.66} y={h * 0.3} k={popK(lf, 6)} />;
      case "K22":
        return <Photo lf={lf} w={w} h={h} />;
      case "K23":
        return <Glyph ch="?" x={w * 0.75} y={h * 0.25} s={170} k={popK(lf, 8)} />;
      case "K26":
        return <Bubble text="…" lf={lf} x={w * 0.68} y={h * 0.3} s={64} />;
      case "K31":
        return <Label text="Hg(CNO)₂" x={w * 0.7} y={h * 0.33} k={popK(lf, 4)} bg="#5CFF7A" rot={-4} s={84} />;
      case "K33":
        return (
          <>
            <Letterbox h={h} />
            <Label text="SLOW-MO" x={w * 0.5} y={h * 0.16} k={popK(lf, 2)} bg="#111" c="#FFF" rot={0} s={46} />
          </>
        );
      case "K35":
        return <Bubble text="Only a genius could have built all this… alone." lf={lf} x={w * 0.5} y={h * 0.27} />;
      case "K40":
        return lf > len * 0.5 ? <Glyph ch="…" x={w * 0.5} y={h * 0.26} s={200} k={1} c="#FFFFFF" /> : null;
      default:
        return null;
    }
  })();
  return (
    <>
      {meter}
      {extra}
    </>
  );
};
