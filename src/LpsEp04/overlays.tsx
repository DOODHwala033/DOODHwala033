import "@fontsource/inter/800.css";
import { heartK } from "./sets04";
// LPS-EP04 2D overlays (outside the ThreeCanvas): the channel's sticker vocabulary + EP03 HUD bits.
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
const Digital: React.FC<{ text: string; x: number; y: number; c?: string; s?: number }> = ({ text, x, y, c = "#FF3A4A", s = 120 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", fontFamily: "Inter", fontWeight: 800, fontSize: s, color: c, background: "rgba(8,8,12,0.85)", border: `8px solid ${c}`, borderRadius: 24, padding: "4px 30px", letterSpacing: 4, boxShadow: `0 0 40px ${c}66` }}>{text}</div>
);
const mmss = (t: number) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
// EKG strip synced to the 3D heart (same heartK as the x-ray set)
const EKG: React.FC<{ shot: string; lf: number; len: number; w: number; h: number }> = ({ shot, lf, len, w, h }) => {
  const N = 90;
  const pts: string[] = [];
  let alive = false;
  for (let i = 0; i < N; i++) {
    const t = lf - (N - 1 - i) * 0.6;
    const k = t < 0 ? heartK(shot, 0, len, Math.floor(i * 0.6)) : heartK(shot, t, len, Math.floor(t));
    if (i === N - 1) alive = k > 0.001 || (t >= 0 && heartK(shot, t, len, Math.floor(t) + 6) > 0.001);
    const y = -k * 90 + (k > 0.5 ? 30 * Math.sin(i) : 0);
    pts.push(`${(i / (N - 1)) * w * 0.8},${y}`);
  }
  const flat = !alive;
  const c = flat ? "#FF3A4A" : "#5CFF7A";
  return (
    <div style={{ position: "absolute", left: w * 0.1, top: h * 0.12, width: w * 0.8, height: 200, background: "rgba(4,10,8,0.75)", border: `6px solid ${c}`, borderRadius: 24 }}>
      <svg width={w * 0.8 - 12} height={188} viewBox={`0 -130 ${w * 0.8} 190`} style={{ position: "absolute", left: 0, top: 0 }}>
        <polyline points={pts.join(" ")} fill="none" stroke={c} strokeWidth={7} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", right: 24, top: 10, fontFamily: "Inter", fontWeight: 800, fontSize: 44, color: c }}>{flat ? "0 BPM" : "75 BPM"}</div>
    </div>
  );
};

export const Overlays: React.FC<{ shot: string; lf: number; len: number; w: number; h: number }> = ({ shot, lf, len, w, h }) => {
  switch (shot) {
    case "G01":
      // frame 0 claim for muted autoplay (the question as text, in two words a side)
      return (
        <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.12, textAlign: "center", fontFamily: "Inter", fontWeight: 800, lineHeight: 1.0 }}>
          <div style={{ fontSize: 120, color: "#8FE0FF", WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>INFINITY</div>
          <div style={{ fontSize: 70, color: "#FFF", WebkitTextStroke: "8px #000", paintOrder: "stroke fill", margin: "6px 0" }}>vs</div>
          <div style={{ fontSize: 120, color: "#FFF", background: "#0E0E12", display: "inline-block", padding: "0 30px", border: "8px solid #FFF", borderRadius: 14, fontFamily: "Georgia, serif", fontStyle: "italic" }}>DEATH NOTE</div>
        </div>
      );
    case "G04": {
      const k = popK(lf, 4, 8);
      return k > 0 ? (
        <svg style={{ position: "absolute", left: w * 0.5 - 200, top: h * 0.08, transform: `scale(${k})` }} width={400} height={360} viewBox="-200 -180 400 360">
          <ellipse cx={0} cy={-20} rx={180} ry={140} fill="#FFF" stroke="#000" strokeWidth={9} />
          <circle cx={-110} cy={140} r={22} fill="#FFF" stroke="#000" strokeWidth={7} />
          <circle cx={-150} cy={172} r={12} fill="#FFF" stroke="#000" strokeWidth={6} />
          <ellipse cx={0} cy={-20} rx={62} ry={76} fill="#D7A983" stroke="#000" strokeWidth={6} />
          <path d="M-62,-50 Q0,-110 62,-50 L62,-70 Q0,-130 -62,-70Z" fill="#1C1C1C" />
          <circle cx={-22} cy={-25} r={8} /><circle cx={22} cy={-25} r={8} />
          <path d="M-22,20 Q0,8 22,20" fill="none" stroke="#000" strokeWidth={6} />
        </svg>
      ) : null;
    }
    case "G05": {
      const t = Math.max(0, 40 - (lf / len) * 40);
      return <Digital text={mmss(t)} x={w * 0.5} y={h * 0.16} />;
    }
    case "G06":
      return <EKG shot="G37" lf={len * 0.4 + 6 + lf} len={len} w={w} h={h} />;
    case "G10":
      return <Glyph ch="∞" x={w * 0.5} y={h * 0.22} s={220} k={popK(lf, 3)} c="#8FE0FF" />;
    case "G11":
      return <Sparkle x={w * 0.66} y={h * 0.32} s={140} k={popK(lf, 4)} />;
    case "G15":
      return (
        <>
          {Array.from({ length: 7 }).map((_, i) => {
            const t = (lf - i * 4) / 30;
            if (t <= 0) return null;
            return <Glyph key={i} ch="♥" x={w * (0.2 + ((i * 37) % 60) / 100)} y={h * (0.42 - t * 0.25)} s={90 + (i % 3) * 20} k={Math.min(1, t * 4) * (1 - Math.max(0, t - 0.8) * 5)} c="#FF6FA3" />;
          })}
        </>
      );
    case "G18":
      return (
        <svg style={{ position: "absolute", left: 0, top: 0, opacity: 0.85 }} width={w} height={h}>
          {[180, 260, 340].map((r, i) => (
            <circle key={r} cx={w / 2} cy={h * 0.48} r={r} fill="none" stroke="#8FE0FF" strokeWidth={6} strokeDasharray={`${40 + i * 20} ${24 + i * 10}`} transform={`rotate(${lf * (i % 2 ? -6 : 5)} ${w / 2} ${h * 0.48})`} />
          ))}
        </svg>
      );
    case "G19":
      return (
        <>
          <div style={{ position: "absolute", left: w * 0.5, top: h * 0.14, transform: `translate(-50%,-50%) scale(${popK(lf, 2)})`, fontFamily: "Inter", fontWeight: 800, fontSize: 54, color: "#8FE0FF", background: "rgba(6,14,30,0.85)", border: "6px solid #8FE0FF", borderRadius: 20, padding: "10px 28px", whiteSpace: "nowrap" }}>CURSED ENERGY: 0</div>
          {popK(lf, 12) > 0 ? (
            <svg style={{ position: "absolute", left: w * 0.5 - 110, top: h * 0.2, transform: `scale(${popK(lf, 12)})` }} width={220} height={220} viewBox="-60 -60 120 120">
              <rect x={-30} y={-40} width={60} height={80} rx={4} fill="#0E0E12" stroke="#FFF" strokeWidth={4} />
              <text x={0} y={4} fill="#FFF" fontSize={11} fontFamily="Georgia" fontStyle="italic" textAnchor="middle">DEATH NOTE</text>
              <path d="M-48,-48 L48,48 M48,-48 L-48,48" stroke={RED} strokeWidth={10} strokeLinecap="round" />
            </svg>
          ) : null}
        </>
      );
    case "G21": {
      const t = Math.max(0, 3 - (lf / (len * 0.7)) * 3);
      return <Digital text={mmss(t)} x={w * 0.5} y={h * 0.16} c={t === 0 ? "#FFFFFF" : "#FF3A4A"} />;
    }
    case "G23":
    case "G26":
    case "G37":
      return <EKG shot={shot} lf={lf} len={len} w={w} h={h} />;
    case "G31":
      return (
        <div style={{ position: "absolute", left: w * 0.5, top: h * 0.2, transform: `translate(-50%,-50%) scale(${popK(lf, 4, 8)})`, width: 860, background: "#121216", border: "8px solid #E8E8EC", borderRadius: 20, padding: "24px 34px", fontFamily: "Georgia, serif", color: "#E8E8EC", boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>
          <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: 3, marginBottom: 12 }}>HOW TO USE IT · IV</div>
          <div style={{ fontSize: 44, lineHeight: 1.25 }}>
            The details of the death, <span style={{ background: "#FFE45C", color: "#111", padding: "0 6px" }}>even what they do before it</span>, may be written within <span style={{ color: "#FF3A4A" }}>6 min 40 s</span>.
          </div>
        </div>
      );
    case "G32": {
      const t = Math.max(0, 400 - (lf / len) * 30);
      return <Digital text={`${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`} x={w * 0.5} y={h * 0.16} />;
    }
    case "G35":
      return <Label text="∞ OFF" x={w * 0.5} y={h * 0.18} k={popK(lf, 4)} bg="#FF3A4A" c="#FFF" rot={-4} s={90} />;
    case "G38":
      return <Stamp text="DOES NOT SURVIVE" x={w * 0.5} y={h * 0.2} k={clamp01((lf - 8) / 3)} s={86} rot={-8} />;
    default:
      return null;
  }
};
