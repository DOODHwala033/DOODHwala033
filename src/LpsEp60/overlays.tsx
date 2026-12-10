import "@fontsource/inter/800.css";
// EP60 2D overlays (outside the ThreeCanvas): the face-off seam title, the freeze before the kiss, the muzzle flash,
// CALLING... / NO ANSWER, the vision halo, the golden memory burning away to dust, the warmth draining at the deal, and
// the cut to black. Sparse: one fact per beat.
const RED = "#E0283A";
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const popK = (lf: number, at: number, len = 6) => {
  const x = clamp01((lf - at) / len);
  if (x <= 0) return 0;
  const c1 = 1.9;
  return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const Tag: React.FC<{ n: string; text: string; x: number; y: number; k: number; c: string }> = ({ n, text, x, y, k, c }) =>
  k > 0 ? (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, display: "flex", alignItems: "stretch", border: "7px solid #000", borderRadius: 20, overflow: "hidden", boxShadow: "0 10px 0 rgba(0,0,0,0.35)", fontFamily: "Inter", fontWeight: 800, whiteSpace: "nowrap" }}>
      <div style={{ background: c, color: "#FFF", fontSize: 40, padding: "10px 18px", display: "flex", alignItems: "center" }}>{n}</div>
      <div style={{ background: "#FFF", color: "#111", fontSize: 44, padding: "10px 22px" }}>{text}</div>
    </div>
  ) : null;

export const Overlays: React.FC<{ shot: string; lf: number; len: number; w: number; h: number }> = ({ shot, lf, len, w, h }) => {
  switch (shot) {
    case "D01":
      return (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: h / 2 - 7, height: 14, background: "#0A0A0C" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.4, textAlign: "center", fontFamily: "Inter", fontWeight: 800, lineHeight: 1.05, transform: `scale(${popK(lf, 1, 8)})` }}>
            <div style={{ fontSize: 34, color: "#FFFFFF", WebkitTextStroke: "5px #000", paintOrder: "stroke fill", letterSpacing: 3 }}>THE COST OF BEING A HERO · #2</div>
            <div style={{ fontSize: 96, color: RED, WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>SPIDER-MAN</div>
          </div>
        </>
      );
    case "D04": {
      // the freeze: a white flash and a photo border the instant the frame stops
      const fz = len - 8;
      if (lf < fz) return null;
      const k = clamp01((lf - fz) / 3);
      return (
        <>
          <div style={{ position: "absolute", inset: 0, background: "#FFF6E0", opacity: 0.55 * (1 - k) }} />
          <div style={{ position: "absolute", inset: 28, border: "10px solid rgba(255,248,232,0.9)", borderRadius: 10, opacity: k }} />
        </>
      );
    }
    case "D05":
      return lf >= 10 && lf < 13 ? <div style={{ position: "absolute", inset: 0, background: "#FFF2D0", opacity: 0.6 * (1 - (lf - 10) / 3) }} /> : null;
    case "D13":
      return lf < len * 0.5 ? <Tag n="📞" text="CALLING..." x={w * 0.5} y={h * 0.15} k={popK(lf, 2)} c="#3A8A5A" /> : <Tag n="✕" text="NO ANSWER" x={w * 0.5} y={h * 0.15} k={popK(lf, Math.round(len * 0.5))} c={RED} />;
    case "D22":
      // the vision: a soft halo round the frame (the devil's offer is warm; nothing after the deal will be)
      return <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, rgba(255,240,210,0) 38%, rgba(255,236,200,0.55) 78%, rgba(255,244,224,0.9) 100%)", opacity: clamp01(lf / 6) }} />;
    case "D27": {
      // the memory burns away from the edges into gold dust before it completes
      const k = clamp01((lf - len * 0.35) / (len * 0.6));
      if (k <= 0) return null;
      const r = 100 - k * 70;
      return (
        <>
          <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) ${r - 12}%, rgba(255,190,90,0.85) ${r - 4}%, #000 ${r}%)` }} />
          {Array.from({ length: 40 }).map((_, i) => {
            const a = i * 2.39996;
            const rr = (r / 100) * 0.62 * Math.min(w, h) * (0.95 + 0.1 * Math.sin(i));
            const x = w / 2 + Math.cos(a) * rr * 0.9;
            const y = h * 0.45 + Math.sin(a) * rr * 1.5 - lf * (1 + (i % 4));
            return <div key={i} style={{ position: "absolute", left: x, top: y, width: 6 + (i % 3) * 3, height: 6 + (i % 3) * 3, borderRadius: 99, background: "#FFD27A", boxShadow: "0 0 12px #FFB040", opacity: 0.8 * k }} />;
          })}
        </>
      );
    }
    case "D36": {
      // the warmth drains: a cold wash rises as the devil's fingers close
      const k = clamp01((lf - len * 0.35) / (len * 0.45));
      return <div style={{ position: "absolute", inset: 0, background: "#1A2A44", mixBlendMode: "color", opacity: 0.55 * k }} />;
    }
    case "D49":
      return lf > len * 0.86 ? <div style={{ position: "absolute", inset: 0, background: "#000" }} /> : null;
    default:
      return null;
  }
};
