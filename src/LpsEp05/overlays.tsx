import "@fontsource/inter/800.css";
// LPS-EP05 2D overlays (JoJo grammar: ゴゴゴ, Stand stat card, ZA WARUDO burst, To Be Continued arrow) (outside the ThreeCanvas): the channel's sticker vocabulary + EP03 HUD bits.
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
const Digital: React.FC<{ text: string; x: number; y: number; c?: string; s?: number }> = ({ text, x, y, c = "#FF3A4A", s = 120 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", fontFamily: "Inter", fontWeight: 800, fontSize: s, color: c, background: "rgba(8,8,12,0.85)", border: `8px solid ${c}`, borderRadius: 24, padding: "4px 30px", letterSpacing: 3, boxShadow: `0 0 40px ${c}66`, whiteSpace: "nowrap" }}>{text}</div>
);
const Gogo: React.FC<{ lf: number; x: number; y: number; s?: number; n?: number }> = ({ lf, x, y, s = 110, n = 4 }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", flexDirection: "column", gap: 2 }}>
    {Array.from({ length: n }).map((_, i) => (
      <div key={i} style={{ fontFamily: "'Noto Sans CJK JP','IPAGothic',sans-serif", fontWeight: 900, fontSize: s, lineHeight: 1, color: "#7A3FD0", WebkitTextStroke: `${s * 0.07}px #FFF`, paintOrder: "stroke fill", transform: `translate(${Math.sin(lf * 2.3 + i) * 4}px, ${Math.cos(lf * 1.9 + i) * 4}px) rotate(${-8 + i * 3}deg)`, opacity: clamp01((lf - i * 2) / 4) }}>ゴ</div>
    ))}
  </div>
);
// the manga's Stand parameter card (canon grades for Star Platinum)
const STATS: [string, string][] = [["POWER", "A"], ["SPEED", "A"], ["RANGE", "C"], ["DURABILITY", "A"], ["PRECISION", "A"], ["POTENTIAL", "A"]];
const StatCard: React.FC<{ lf: number; x: number; y: number }> = ({ lf, x, y }) => {
  const k = popK(lf, 4, 8);
  return k > 0 ? (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${k})`, transformOrigin: "left top", width: 430, background: "rgba(20,14,40,0.9)", border: "6px solid #E8C24A", borderRadius: 18, padding: "16px 22px", fontFamily: "Inter", fontWeight: 800, color: "#F4ECFF", boxShadow: "0 14px 40px rgba(0,0,0,0.5)" }}>
      <div style={{ fontSize: 34, color: "#E8C24A", letterSpacing: 2, marginBottom: 6 }}>STAR PLATINUM</div>
      {STATS.map(([n, g], i) => (
        <div key={n} style={{ display: "flex", justifyContent: "space-between", fontSize: 30, opacity: clamp01((lf - 8 - i * 2) / 3) }}>
          <span>{n}</span>
          <span style={{ color: "#FF5A7A" }}>{g}</span>
        </div>
      ))}
    </div>
  ) : null;
};
const Burst: React.FC<{ text: string; lf: number; x: number; y: number; s?: number; at?: number }> = ({ text, lf, x, y, s = 92, at = 2 }) => {
  const k = popK(lf, at, 6);
  if (k <= 0) return null;
  const pts = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const r = i % 2 ? 0.7 : 1;
    return `${Math.cos(a) * r * 300},${Math.sin(a) * r * 120}`;
  }).join(" ");
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${k}) rotate(-6deg)`, width: 640, height: 280 }}>
      <svg width={640} height={280} viewBox="-320 -140 640 280" style={{ position: "absolute", inset: 0 }}>
        <polygon points={pts} fill="#FFFFFF" stroke="#000" strokeWidth={8} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: "Anton, Inter", fontWeight: 800, fontSize: s, lineHeight: 0.95, color: "#7A3FD0", WebkitTextStroke: "5px #000", paintOrder: "stroke fill", padding: "0 70px" }}>{text}</div>
    </div>
  );
};
// JoJo's "To Be Continued" arrow, sliding in from the right to the bottom-left
const ToBeContinued: React.FC<{ lf: number; at: number; w: number; h: number }> = ({ lf, at, w, h }) => {
  const k = clamp01((lf - at) / 6);
  if (k <= 0) return null;
  const x = w * 0.04 + (1 - (1 - Math.pow(1 - k, 3))) * w;
  return (
    <svg style={{ position: "absolute", left: x, top: h * 0.8 }} width={700} height={150} viewBox="0 0 700 150">
      <path d="M90,10 L690,10 L690,140 L90,140 L10,75 Z" fill="#4A3A22" stroke="#E8D8B0" strokeWidth={7} strokeLinejoin="round" />
      <text x={385} y={98} textAnchor="middle" fill="#F4E6C0" fontFamily="Georgia, serif" fontStyle="italic" fontWeight={700} fontSize={64}>To Be Continued</text>
    </svg>
  );
};
const Truck: React.FC<{ lf: number; x: number; y: number }> = ({ lf, x, y }) => {
  const k = popK(lf, 2, 6);
  return k > 0 ? (
    <svg style={{ position: "absolute", left: x - 160, top: y - 90, transform: `scale(${k})` }} width={320} height={180} viewBox="0 0 320 180">
      <rect x={10} y={30} width={190} height={100} rx={10} fill="#F2C14E" stroke="#000" strokeWidth={8} />
      <path d="M200,60 L265,60 L305,100 L305,130 L200,130 Z" fill="#E8417A" stroke="#000" strokeWidth={8} strokeLinejoin="round" />
      <rect x={225} y={72} width={40} height={26} fill="#BFE6FF" stroke="#000" strokeWidth={5} />
      {[60, 150, 260].map((cx) => <circle key={cx} cx={cx} cy={140} r={24} fill="#222" stroke="#000" strokeWidth={6} />)}
    </svg>
  ) : null;
};
const SpeedLines: React.FC<{ w: number; h: number; o?: number }> = ({ w, h, o = 0.5 }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, opacity: o }} width={w} height={h}>
    {Array.from({ length: 34 }).map((_, i) => {
      const a = (i / 34) * Math.PI * 2;
      const r0 = 360 + ((i * 53) % 160);
      return <line key={i} x1={w / 2 + Math.cos(a) * r0} y1={h * 0.45 + Math.sin(a) * r0} x2={w / 2 + Math.cos(a) * 1500} y2={h * 0.45 + Math.sin(a) * 1500} stroke="#FFF" strokeWidth={5} />;
    })}
  </svg>
);
const won = (v: number) => "₩" + Math.floor(v).toLocaleString("en-US");

export const Overlays: React.FC<{ shot: string; lf: number; len: number; w: number; h: number }> = ({ shot, lf, len, w, h }) => {
  switch (shot) {
    case "J01":
      return (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.1, textAlign: "center", fontFamily: "Inter", fontWeight: 800, lineHeight: 1 }}>
            <div style={{ fontSize: 118, color: "#FFF", WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>JOTARO</div>
            <div style={{ fontSize: 66, color: "#E8C24A", WebkitTextStroke: "7px #000", paintOrder: "stroke fill", margin: "4px 0" }}>vs</div>
            <div style={{ fontSize: 112, color: "#E8417A", WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>SQUID GAME</div>
          </div>
          <Gogo lf={lf} x={w * 0.82} y={h * 0.36} s={90} />
        </>
      );
    case "J02":
      return <Label text="yare yare daze…" x={w * 0.5} y={h * 0.2} k={popK(lf, 10)} rot={-3} s={64} />;
    case "J03":
      return <Digital text={`${Math.min(456, Math.floor((lf / (len * 0.7)) * 456))} PLAYERS`} x={w * 0.5} y={h * 0.15} c="#2E8B7A" s={86} />;
    case "J04":
      return (
        <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.12, display: "flex", justifyContent: "center", gap: 18 }}>
          {["○", "△", "□", "☂", "⟷", "◉"].map((t, i) => (
            <div key={t} style={{ width: 130, height: 130, borderRadius: 65, background: "#E8417A", border: "8px solid #000", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 70, color: "#FFF", transform: `scale(${popK(lf, 2 + i * 4)})` }}>{t}</div>
          ))}
        </div>
      );
    case "J05":
      return <Digital text={won(Math.min(45.6e9, Math.pow(lf / (len * 0.75), 2) * 45.6e9))} x={w * 0.5} y={h * 0.16} c="#E8C24A" s={70} />;
    case "J07":
      return (
        <>
          <Gogo lf={lf} x={w * 0.06} y={h * 0.3} s={96} />
          <StatCard lf={lf} x={w * 0.55} y={h * 0.08} />
        </>
      );
    case "J08":
      return <Label text="PRECISION: A" x={w * 0.5} y={h * 0.2} k={popK(lf, 6)} bg="#E8C24A" rot={-4} />;
    case "J09":
    case "J37":
      return <Burst text="STAR PLATINUM: ZA WARUDO!" lf={lf} x={w * 0.5} y={h * 0.11} s={76} at={shot === "J37" ? 6 : 2} />;
    case "J10":
      return <Label text="⏸ TIME STOPPED" x={w * 0.5} y={h * 0.2} k={popK(lf, 6)} bg="#2A2440" c="#E8E0FF" rot={0} s={60} />;
    case "J11":
      return (
        <>
          {[0, 1, 2].map((i) => <Glyph key={i} ch="♪" x={w * (0.3 + i * 0.2)} y={h * (0.2 - ((lf + i * 6) % 24) / 240)} s={90} k={lf < len * 0.5 ? 1 : 0} c="#F28C28" />)}
        </>
      );
    case "J13":
      return <Glyph ch="?" x={w * 0.5} y={h * 0.2} s={220} k={popK(lf, 4)} />;
    case "J14":
      return (
        <>
          {[0.25, 0.5, 0.75].map((x, i) => <Glyph key={x} ch="!" x={w * x} y={h * 0.22} s={150} k={popK(lf, 2 + i * 3)} />)}
        </>
      );
    case "J16":
      return <Label text="☂ UMBRELLA · HARDEST" x={w * 0.5} y={h * 0.16} k={popK(lf, 3)} bg="#E8417A" c="#FFF" rot={-3} s={58} />;
    case "J17":
      return (
        <>
          <SpeedLines w={w} h={h} o={0.35} />
          <Digital text="0.1 s" x={w * 0.5} y={h * 0.15} c="#E8C24A" s={100} />
          <Glyph ch="ORA ORA ORA" x={w * 0.5} y={h * 0.29} s={64} k={popK(lf, 4)} c="#7A3FD0" />
        </>
      );
    case "J19":
      return <Label text="satisfying ✓" x={w * 0.5} y={h * 0.2} k={popK(lf, len * 0.6)} bg="#7AE08A" rot={-4} s={64} />;
    case "J20":
      return <Stamp text="PASS" x={w * 0.5} y={h * 0.2} k={clamp01((lf - 6) / 3)} c="#2E8B7A" s={130} />;
    case "J21":
      return <Label text="10 VS 10" x={w * 0.5} y={h * 0.16} k={popK(lf, 3)} rot={0} s={90} />;
    case "J22":
    case "J26":
    case "J34":
      return <Gogo lf={lf} x={w * 0.8} y={h * 0.22} s={96} />;
    case "J23":
      return <Truck lf={lf} x={w * 0.5} y={h * 0.2} />;
    case "J24":
      return <SpeedLines w={w} h={h} o={0.3} />;
    case "J31":
      return <Gogo lf={lf} x={w * 0.06} y={h * 0.2} s={96} />;
    case "J33":
      return <Glyph ch="×10" x={w * 0.5} y={h * 0.2} s={150} k={popK(lf, 6)} />;
    case "J36":
      return <Stamp text="CREATOR" x={w * 0.5} y={h * 0.2} k={clamp01((lf - 6) / 3)} c="#D7263D" s={110} />;
    case "J39":
      return (
        <>
          <SpeedLines w={w} h={h} o={0.4} />
          <Gogo lf={lf} x={w * 0.8} y={h * 0.18} s={96} />
        </>
      );
    case "J40":
      return <ToBeContinued lf={lf} at={len * 0.45} w={w} h={h} />;
    default:
      return null;
  }
};
