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

// the reference impact: a white flash disc on the contact frame, then a yellow 8-point star inside a thin ring that
// shrinks away over ~10 frames (frame-by-frame from the Polystick punches)
const Burst: React.FC<{ x: number; y: number; lf: number; at: number; s?: number }> = ({ x, y, lf, at, s = 150 }) => {
  const t = lf - at;
  if (t < 0 || t > 12) return null;
  const k = t < 2 ? 1 : 1 - (t - 2) / 10;
  const star = Array.from({ length: 16 }).map((_, i) => {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 0.22 : 0.5;
    return `${50 + Math.cos(a) * r * 100},${50 + Math.sin(a) * r * 100}`;
  }).join(" ");
  return (
    <svg style={{ position: "absolute", left: x - s / 2, top: y - s / 2 }} width={s} height={s} viewBox="0 0 100 100">
      {t < 2 ? <circle cx={50} cy={50} r={44} fill="#FFFFFF" opacity={0.9} /> : null}
      <circle cx={50} cy={50} r={46 * (0.8 + 0.2 * (1 - k))} fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={k} />
      <g transform={`translate(50 50) scale(${0.55 + 0.45 * k}) translate(-50 -50)`} opacity={Math.min(1, k * 1.4)}>
        <polygon points={star} fill="#FFE45C" stroke="#1A1A1A" strokeWidth={3} strokeLinejoin="round" />
      </g>
    </svg>
  );
};
// the reference's beat icons: a bold "!" or "?" that pops (overshoot) above a head and bobs
const Icon: React.FC<{ ch: string; x: number; y: number; lf: number; at: number; c?: string }> = ({ ch, x, y, lf, at, c = "#FFE45C" }) => {
  const k = popK(lf, at, 5);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y + 6 * Math.sin((lf - at) * 0.25), transform: `translate(-50%,-50%) scale(${k})`, fontFamily: "Inter", fontWeight: 800, fontSize: 180, color: c, WebkitTextStroke: "12px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>{ch}</div>
  );
};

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
      return (
        <>
          {lf >= 10 && lf < 13 ? <div style={{ position: "absolute", inset: 0, background: "#FFF2D0", opacity: 0.6 * (1 - (lf - 10) / 3) }} /> : null}
          <Burst x={w * 0.8} y={h * 0.34} lf={lf} at={10} s={130} />
        </>
      );
    case "D15":
      return <Burst x={w * 0.58} y={h * 0.5} lf={lf} at={Math.round(2 + len * 0.45)} s={190} />;
    case "D23":
      return <Icon ch="!" x={w * 0.66} y={h * 0.12} lf={lf} at={8} />;
    case "D42":
      return <Icon ch="?" x={w * 0.68} y={h * 0.13} lf={lf} at={Math.round(len * 0.45)} c="#FFFFFF" />;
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
