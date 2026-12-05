import "@fontsource/inter/800.css";
// LPS-EP01 v2 2D overlays (outside the ThreeCanvas): the channel's sticker vocabulary.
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
const Gogo: React.FC<{ lf: number; x: number; y: number }> = ({ lf, x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", flexDirection: "column", gap: 4 }}>
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} style={{ fontFamily: "'Noto Sans CJK JP','IPAGothic',sans-serif", fontWeight: 900, fontSize: 110, color: "#7A3FD0", WebkitTextStroke: "8px #FFF", paintOrder: "stroke fill", transform: `translate(${Math.sin(lf * 2.3 + i) * 3}px, ${Math.cos(lf * 1.9 + i) * 3}px)`, opacity: clamp01(lf / 5) }}>ゴ</div>
    ))}
  </div>
);
const Vein: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) =>
  k > 0 ? (
    <svg style={{ position: "absolute", left: x - 70, top: y - 70, transform: `scale(${k})` }} width={140} height={140} viewBox="-70 -70 140 140">
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d="M8,-50 Q12,-14 50,-8" transform={`rotate(${a})`} fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round" />
      ))}
    </svg>
  ) : null;
const Reticle: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 90 }) =>
  k > 0 ? (
    <svg style={{ position: "absolute", left: x - r * 1.4, top: y - r * 1.4, transform: `scale(${k})` }} width={r * 2.8} height={r * 2.8} viewBox={`${-r * 1.4} ${-r * 1.4} ${r * 2.8} ${r * 2.8}`}>
      <circle r={r} fill="none" stroke={RED} strokeWidth={12} />
      <path d={`M0,${-r * 1.35} V${-r * 0.7} M0,${r * 0.7} V${r * 1.35} M${-r * 1.35},0 H${-r * 0.7} M${r * 0.7},0 H${r * 1.35}`} stroke={RED} strokeWidth={12} />
    </svg>
  ) : null;
const Sparkle: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) =>
  k > 0 ? (
    <svg style={{ position: "absolute", left: x - s / 2, top: y - s / 2, transform: `scale(${k})` }} width={s} height={s} viewBox="-50 -50 100 100">
      <path d="M0,-48 C6,-10 10,-6 48,0 C10,6 6,10 0,48 C-6,10 -10,6 -48,0 C-10,-6 -6,-10 0,-48Z" fill={Y} stroke="#000" strokeWidth="6" />
    </svg>
  ) : null;

export const Overlays: React.FC<{ shot: string; lf: number; len: number; w: number; h: number }> = ({ shot, lf, len, w, h }) => {
  switch (shot) {
    case "S02":
    case "S18":
      return (
        <>
          <Gogo lf={lf} x={w * 0.8} y={h * 0.14} />
          {shot === "S18" ? <Vein x={w * 0.62} y={h * 0.26} k={popK(lf, len * 0.35)} /> : null}
        </>
      );
    case "S05":
      return <Glyph ch="?" x={w * 0.5} y={h * 0.28} s={190} k={popK(lf, len * 0.6)} />;
    case "S08":
      return <Reticle x={w * 0.5} y={h * 0.5} k={popK(lf, 3)} />;
    case "S09":
      // match cut: the reticle from S08 becomes a lazy sparkle on the same spot
      return <Sparkle x={w * 0.5} y={h * 0.5} s={150} k={clamp01(1 - lf / 14) > 0 ? 1 - lf / 14 + 0.001 : 0} />;
    case "S10":
      return (
        <div style={{ position: "absolute", left: w * 0.5, top: h * 0.2, transform: `translate(-50%,-50%) scale(${popK(lf, 4)})`, fontFamily: "Inter", fontWeight: 800, fontSize: 110, color: Y, WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>IQ 200+</div>
      );
    case "S14":
      return <Glyph ch="!" x={w * 0.62} y={h * 0.3} s={170} k={popK(lf, len * 0.5)} />;
    case "S17":
      return <Stamp text="COPYCAT" x={w * 0.5} y={h * 0.3} k={clamp01((lf - 4) / 3)} />;
    case "S24":
      return <Glyph ch="?" x={w * 0.68} y={h * 0.22} s={170} k={popK(lf, len * 0.35)} />;
    case "S29": {
      // phone UI insert: photo of the smiley, typed "it's done", SENT
      const typed = "it's done".slice(0, Math.max(0, Math.floor((lf - 6) / 2)));
      const sent = lf > len * 0.72;
      return (
        <div style={{ position: "absolute", left: w * 0.5, top: h * 0.42, transform: "translate(-50%,-50%)", width: 600, height: 1000, borderRadius: 70, background: "#111", border: "14px solid #222", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
          <div style={{ position: "absolute", inset: 30, borderRadius: 44, background: "#1B2030", overflow: "hidden", fontFamily: "Inter" }}>
            <div style={{ color: "#AAB4CC", fontSize: 30, fontWeight: 800, padding: 26 }}>BOSS</div>
            <div style={{ margin: "10px 30px", height: 300, borderRadius: 24, background: "#8C7F6A", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={220} height={220} viewBox="-60 -60 120 120"><circle r={48} fill="none" stroke={RED} strokeWidth={9} /><rect x={-22} y={-26} width={8} height={18} fill={RED} /><rect x={14} y={-26} width={8} height={18} fill={RED} /><path d="M-26,8 Q0,36 26,8" fill="none" stroke={RED} strokeWidth={9} /></svg>
            </div>
            <div style={{ position: "absolute", right: 30, bottom: sent ? 260 : 140, background: "#3A8BFF", color: "#FFF", fontSize: 44, fontWeight: 800, padding: "18px 30px", borderRadius: 34, opacity: typed ? 1 : 0 }}>{typed || " "}</div>
            {sent ? <div style={{ position: "absolute", right: 36, bottom: 210, color: "#8EA4C8", fontSize: 26, fontWeight: 800 }}>SENT ✓</div> : null}
            <div style={{ position: "absolute", left: 24, right: 24, bottom: 40, height: 80, borderRadius: 40, background: "#2A3146" }} />
          </div>
        </div>
      );
    }
    case "S36":
      return (
        <svg style={{ position: "absolute", left: 0, top: 0, opacity: 0.55 }} width={w} height={h}>
          {Array.from({ length: 28 }).map((_, i) => {
            const a = (i / 28) * Math.PI * 2;
            const r0 = 380 + ((i * 37) % 120);
            return <line key={i} x1={w / 2 + Math.cos(a) * r0} y1={h * 0.42 + Math.sin(a) * r0} x2={w / 2 + Math.cos(a) * 1400} y2={h * 0.42 + Math.sin(a) * 1400} stroke="#FFF" strokeWidth={4} />;
          })}
        </svg>
      );
    case "S37":
      return (
        <>
          <Reticle x={w * 0.5} y={h * 0.36} k={popK(lf, 2, 5)} r={120} />
          <Stamp text="COMPLETE" x={w * 0.5} y={h * 0.18} k={clamp01((lf - 6) / 3)} c="#FFE45C" s={96} rot={-8} />
          {lf > 8 ? (
            <svg style={{ position: "absolute", left: w * 0.6, top: h * 0.27 + Math.min(1, (lf - 8) / 12) * 40 }} width={50} height={76} viewBox="0 0 60 90">
              <path d="M30,4 C30,4 54,46 54,62 A24,24 0 0 1 6,62 C6,46 30,4 30,4Z" fill="#7FC8FF" stroke="#1B4A8A" strokeWidth={5} />
            </svg>
          ) : null}
        </>
      );
    default:
      return null;
  }
};
