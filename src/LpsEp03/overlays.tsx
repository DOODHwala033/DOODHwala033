import "@fontsource/inter/800.css";
// LPS-EP03 2D overlays (outside the ThreeCanvas): the channel's sticker vocabulary + EP03 HUD bits.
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
const Sparkle: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) =>
  k > 0 ? (
    <svg style={{ position: "absolute", left: x - s / 2, top: y - s / 2, transform: `scale(${k})` }} width={s} height={s} viewBox="-50 -50 100 100">
      <path d="M0,-48 C6,-10 10,-6 48,0 C10,6 6,10 0,48 C-6,10 -10,6 -48,0 C-10,-6 -6,-10 0,-48Z" fill={Y} stroke="#000" strokeWidth="6" />
    </svg>
  ) : null;

// a white sticker card with bold text (the channel's label stickers)
const Label: React.FC<{ text: string; x: number; y: number; k: number; rot?: number; s?: number; bg?: string; c?: string }> = ({ text, x, y, k, rot = -4, s = 72, bg = "#FFFFFF", c = "#111" }) =>
  k > 0 ? (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${k})`, background: bg, color: c, border: "8px solid #000", borderRadius: 22, padding: "8px 30px", fontFamily: "Inter", fontWeight: 800, fontSize: s, letterSpacing: 2, whiteSpace: "nowrap", boxShadow: "0 10px 0 rgba(0,0,0,0.35)" }}>{text}</div>
  ) : null;
const Flash: React.FC<{ k: number; c?: string }> = ({ k, c = "#FFFFFF" }) => (k > 0 ? <div style={{ position: "absolute", inset: 0, background: c, opacity: clamp01(k) }} /> : null);
const Icon: React.FC<{ kind: "eye" | "ear" | "signal" | "brain"; x: number; y: number; k: number; s?: number; cross?: boolean; fill?: number }> = ({ kind, x, y, k, s = 170, cross, fill = 0 }) =>
  k > 0 ? (
    <svg style={{ position: "absolute", left: x - s / 2, top: y - s / 2, transform: `scale(${k})` }} width={s} height={s} viewBox="-60 -60 120 120">
      <circle r={56} fill="#FFFFFF" stroke="#000" strokeWidth={7} />
      {kind === "eye" ? (
        <>
          <path d="M-38,0 Q0,-34 38,0 Q0,34 -38,0Z" fill="none" stroke="#111" strokeWidth={7} />
          <circle r={12} fill={RED} />
        </>
      ) : null}
      {kind === "ear" ? <path d="M-14,30 C-34,10 -26,-34 4,-34 C30,-34 34,-6 18,8 C8,16 8,26 0,32 C-6,36 -12,34 -14,30Z M-4,-12 C4,-20 14,-12 8,-2" fill="none" stroke="#111" strokeWidth={7} strokeLinecap="round" /> : null}
      {kind === "signal" ? (
        <>
          <circle cy={18} r={8} fill={RED} />
          {[22, 38].map((r) => (
            <path key={r} d={`M${-r},${18 - r * 0.2} A${r},${r} 0 0 1 ${r},${18 - r * 0.2}`} fill="none" stroke="#111" strokeWidth={7} strokeLinecap="round" />
          ))}
        </>
      ) : null}
      {kind === "brain" ? (
        <>
          <clipPath id="bclip">
            <path d="M-34,8 C-46,-10 -30,-38 -8,-32 C0,-44 26,-40 30,-24 C46,-18 44,6 32,14 C30,30 6,34 -2,26 C-16,36 -38,28 -34,8Z" />
          </clipPath>
          <rect x={-50} y={40 - 80 * fill} width={100} height={80 * fill} fill="#7FC8FF" clipPath="url(#bclip)" />
          <path d="M-34,8 C-46,-10 -30,-38 -8,-32 C0,-44 26,-40 30,-24 C46,-18 44,6 32,14 C30,30 6,34 -2,26 C-16,36 -38,28 -34,8Z M-2,-30 C-6,-14 6,-6 -2,10" fill="none" stroke="#E07A9A" strokeWidth={7} />
        </>
      ) : null}
      {cross ? <path d="M-40,-40 L40,40 M40,-40 L-40,40" stroke={RED} strokeWidth={12} strokeLinecap="round" /> : null}
    </svg>
  ) : null;
const Crown: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) =>
  k > 0 ? (
    <svg style={{ position: "absolute", left: x - 110, top: y - 80, transform: `scale(${k})` }} width={220} height={160} viewBox="-110 -80 220 160">
      <path d="M-90,50 L-100,-40 L-45,5 L0,-60 L45,5 L100,-40 L90,50Z" fill="#F2C14E" stroke="#000" strokeWidth={9} strokeLinejoin="round" />
      {[-60, 0, 60].map((cx) => (
        <circle key={cx} cx={cx} cy={28} r={10} fill={cx ? "#2E9A4A" : RED} stroke="#000" strokeWidth={4} />
      ))}
    </svg>
  ) : null;
const Clock: React.FC<{ x: number; y: number; k: number; lf: number }> = ({ x, y, k, lf }) => {
  const a = lf * lf * 0.9;
  return k > 0 ? (
    <svg style={{ position: "absolute", left: x - 140, top: y - 140, transform: `scale(${k})` }} width={280} height={280} viewBox="-70 -70 140 140">
      <circle r={62} fill="#FFFFFF" stroke="#000" strokeWidth={8} />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={0} y1={-50} x2={0} y2={-42} stroke="#000" strokeWidth={5} transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={0} x2={0} y2={-46} stroke={RED} strokeWidth={5} strokeLinecap="round" transform={`rotate(${a})`} />
      <line x1={0} y1={0} x2={0} y2={-30} stroke="#000" strokeWidth={7} strokeLinecap="round" transform={`rotate(${a / 12})`} />
      <circle r={6} fill="#000" />
    </svg>
  ) : null;
};

export const Overlays: React.FC<{ shot: string; lf: number; len: number; w: number; h: number }> = ({ shot, lf, len, w, h }) => {
  switch (shot) {
    case "D04":
      return <Label text="JUJUTSU KAISEN" x={w * 0.5} y={h * 0.2} k={popK(lf, 3)} />;
    case "D06":
      return (
        <>
          <Glyph ch="∞" x={w * 0.5} y={h * 0.22} s={200} k={popK(lf, 2)} c="#8FE0FF" />
          <Label text="INFINITY" x={w * 0.5} y={h * 0.33} k={popK(lf, 6)} bg="#8FE0FF" />
        </>
      );
    case "D07":
      return (
        <>
          {["½", "¼", "⅛", "…"].map((t, i) => (
            <Glyph key={t} ch={t} x={w * (0.22 + i * 0.18)} y={h * 0.24} s={120} k={popK(lf, 4 + i * 8)} c="#8FE0FF" />
          ))}
        </>
      );
    case "D08":
    case "D43":
      return <Sparkle x={w * (shot === "D08" ? 0.36 : 0.72)} y={h * (shot === "D08" ? 0.36 : 0.3)} s={150} k={popK(lf, 6)} />;
    case "D09":
      return <Label text="GENIUS" x={w * 0.5} y={h * 0.2} k={popK(lf, 4)} rot={-6} />;
    case "D10":
      return <Label text="SORCERER" x={w * 0.5} y={h * 0.2} k={popK(lf, 6)} rot={5} bg="#5CFF7A" />;
    case "D11":
      return (
        <>
          <Crown x={w * 0.5} y={h * 0.2} k={popK(lf, 4)} />
          <Label text="KING" x={w * 0.5} y={h * 0.31} k={popK(lf, 8)} bg="#F2C14E" />
        </>
      );
    case "D12":
      return <Glyph ch="✕" x={w * 0.5} y={h * 0.2} s={190} k={popK(lf, 8)} c={RED} />;
    case "D13":
      return (
        <>
          <Label text="KNOCK" x={w * 0.24} y={h * 0.2} k={popK(lf, 2)} rot={-10} s={60} />
          <Label text="KNOCK" x={w * 0.34} y={h * 0.27} k={popK(lf, 10)} rot={8} s={60} />
        </>
      );
    case "D16": {
      const y = (lf / len) * h * 0.9;
      return (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 10, background: RED, boxShadow: `0 0 40px 12px ${RED}`, opacity: 0.75 }} />
          <Label text="COPY 100%" x={w * 0.5} y={h * 0.18} k={popK(lf, len * 0.45)} bg="#FF5A5A" c="#FFF" />
        </>
      );
    }
    case "D17":
      return (
        <>
          <Icon kind="eye" x={w * 0.22} y={h * 0.2} k={popK(lf, len * 0.05)} />
          <Icon kind="ear" x={w * 0.5} y={h * 0.2} k={popK(lf, len * 0.32)} />
          <Icon kind="signal" x={w * 0.78} y={h * 0.2} k={popK(lf, len * 0.6)} />
        </>
      );
    case "D19":
      return <Label text="LATVERIA" x={w * 0.5} y={h * 0.18} k={popK(lf, 8)} bg="#2E9A4A" c="#FFF" rot={-5} />;
    case "D21":
      return (
        <>
          <Flash k={lf >= 2 && lf <= 6 ? (lf === 3 || lf === 5 ? 0.7 : 0.3) : 0} c="#DCE6FF" />
          <Stamp text="METAL" x={w * 0.5} y={h * 0.2} k={clamp01((lf - 6) / 3)} c="#C9D2DC" />
        </>
      );
    case "D22":
      return <Sparkle x={w * 0.62} y={h * 0.4} s={120} k={lf > len * 0.55 ? popK(lf, len * 0.58) : 0} />;
    case "D23":
      return <Flash k={lf > len - 5 ? (lf - (len - 5)) / 5 : 0} />;
    case "D24":
      return (
        <>
          <Flash k={1 - lf / 8} />
          <div style={{ position: "absolute", left: w * 0.5, top: h * 0.2, transform: `translate(-50%,-50%) scale(${popK(lf, 6, 8)})`, fontFamily: "'Noto Sans CJK JP','IPAGothic',sans-serif", fontWeight: 900, fontSize: 170, color: "#FFFFFF", WebkitTextStroke: "10px #0E0C26", paintOrder: "stroke fill", letterSpacing: 10, whiteSpace: "nowrap" }}>無量空処</div>
          <Label text="INFINITE VOID" x={w * 0.5} y={h * 0.3} k={popK(lf, 14)} rot={0} s={64} />
        </>
      );
    case "D25":
      return <Icon kind="brain" x={w * 0.5} y={h * 0.2} k={popK(lf, 3)} s={230} fill={clamp01(lf / len)} />;
    case "D26": {
      const t = Math.min(0.2, (lf / (len * 0.7)) * 0.2);
      return (
        <>
          <div style={{ position: "absolute", left: w * 0.5, top: h * 0.17, transform: "translate(-50%,-50%)", fontFamily: "Inter", fontWeight: 800, fontSize: 130, color: "#FFF", WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>{t.toFixed(2)} s</div>
          <Stamp text="SHUTDOWN" x={w * 0.5} y={h * 0.3} k={clamp01((lf - len * 0.72) / 3)} s={100} />
        </>
      );
    }
    case "D27":
      return <Icon kind="brain" x={w * 0.5} y={h * 0.2} k={popK(lf, 4)} s={230} cross />;
    case "D28":
      return <Glyph ch="?" x={w * 0.7} y={h * 0.24} s={170} k={popK(lf, 8)} />;
    case "D30": {
      const n = Math.floor(Math.pow(1.35, lf)).toLocaleString("en-US");
      return (
        <>
          {Math.floor(lf / 8) % 2 === 0 ? <div style={{ position: "absolute", left: w * 0.12, top: h * 0.14, width: 50, height: 50, borderRadius: 25, background: RED }} /> : null}
          <div style={{ position: "absolute", left: w * 0.12 + 70, top: h * 0.14 - 4, fontFamily: "Inter", fontWeight: 800, fontSize: 52, color: "#FFF", WebkitTextStroke: "6px #000", paintOrder: "stroke fill" }}>REC</div>
          <div style={{ position: "absolute", left: w * 0.5, top: h * 0.24, transform: "translate(-50%,-50%)", fontFamily: "Inter", fontWeight: 800, fontSize: 64, color: "#FFE45C", WebkitTextStroke: "7px #000", paintOrder: "stroke fill", whiteSpace: "nowrap" }}>{n} TB</div>
        </>
      );
    }
    case "D32":
      return (
        <>
          {Array.from({ length: 6 }).map((_, i) => {
            const ph = clamp01((lf - i * 4) / 20);
            const a = (i / 6) * Math.PI * 2;
            const r = (1 - ph) * 420;
            return ph > 0 && ph < 1 ? (
              <div key={i} style={{ position: "absolute", left: w * 0.5 + Math.cos(a) * r, top: h * 0.4 + Math.sin(a) * r * 0.8, transform: `translate(-50%,-50%) scale(${1 - ph * 0.6})`, background: "#FFF", border: "6px solid #000", borderRadius: 40, padding: "6px 22px", fontFamily: "Inter", fontWeight: 800, fontSize: 52 }}>{["…", "?", "!", "…", "★", "∞"][i]}</div>
            ) : null;
          })}
        </>
      );
    case "D33":
      return (
        <>
          <Clock x={w * 0.5} y={h * 0.2} k={popK(lf, 2)} lf={lf} />
          <Glyph ch="∞" x={w * 0.5} y={h * 0.33} s={160} k={popK(lf, 10)} c="#8FE0FF" />
        </>
      );
    case "D36":
      return (
        <>
          <svg style={{ position: "absolute", left: 0, top: 0 }} width={w} height={h}>
            <path d={`M${w * 0.12},${h * 0.32} Q${w * 0.5},${h * 0.04} ${w * 0.88},${h * 0.32}`} fill="none" stroke="#FFE45C" strokeWidth={10} strokeDasharray="26 22" strokeDashoffset={-lf * 4} />
            <circle cx={w * 0.12} cy={h * 0.32} r={18} fill={RED} stroke="#000" strokeWidth={5} />
            <circle cx={w * 0.88} cy={h * 0.32} r={18} fill="#2E9A4A" stroke="#000" strokeWidth={5} />
          </svg>
          <Label text="1,000 MILES" x={w * 0.5} y={h * 0.21} k={popK(lf, 6)} rot={0} />
        </>
      );
    case "D38": {
      const k = popK(lf, 2, 7);
      const clicked = lf > len * 0.55;
      return k > 0 ? (
        <div style={{ position: "absolute", left: w * 0.5, top: h * 0.15, transform: `translate(-50%,-50%) scale(${k})`, width: 640, padding: 30, borderRadius: 30, background: "rgba(14,36,22,0.88)", border: "6px solid #7CFF9A", boxShadow: "0 0 50px rgba(124,255,154,0.55)", fontFamily: "Inter", fontWeight: 800, color: "#E8F2EA", textAlign: "center" }}>
          <div style={{ fontSize: 40, letterSpacing: 4, color: "#7CFF9A" }}>REPORT RECEIVED</div>
          <div style={{ fontSize: 44, margin: "14px 0 22px" }}>INFINITE_VOID.REC</div>
          <div style={{ display: "inline-block", padding: "12px 60px", borderRadius: 20, fontSize: 52, background: clicked ? "#FFFFFF" : "#2E9A4A", color: clicked ? "#0E2416" : "#FFFFFF", transform: `scale(${clicked ? 0.94 : 1})` }}>OPEN</div>
        </div>
      ) : null;
    }
    case "D39":
      return (
        <>
          <Flash k={0.6 * (1 - lf / 10)} />
          <Stamp text="DELIVERED" x={w * 0.5} y={h * 0.2} k={clamp01((lf - 8) / 3)} c="#2E9A4A" s={104} />
        </>
      );
    default:
      return null;
  }
};
