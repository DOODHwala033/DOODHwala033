import "@fontsource/inter/800.css";
// EP53 2D overlays (claim, rule card, weapon tags, barrage HUD, category badges, loop counter) (outside the ThreeCanvas): the channel's sticker vocabulary + EP03 HUD bits.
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
const HUD_W: Record<string, number> = { M16: 1, M17: 1, M18: 1, M19: 2, M20: 3, M21: 4, M22: 5, M23: 5, M24: 5, M25: 5, M26: 5, M27: 6 };
const HUD_S: Record<string, [number, number]> = { M16: [0, 1.5], M17: [1.5, 2.6], M18: [2.6, 3.4], M19: [3.4, 4.8], M20: [4.8, 6.2], M21: [6.2, 7.8], M22: [7.8, 9.6], M23: [9.6, 10] };
const Hud: React.FC<{ shot: string; lf: number; len: number; h: number }> = ({ shot, lf, len, h }) => {
  const n = HUD_W[shot];
  if (!n) return null;
  const s = HUD_S[shot];
  const sec = s ? s[0] + (s[1] - s[0]) * clamp01(lf / len) : 10;
  const wheel = ["M24", "M25", "M26", "M27"].includes(shot) ? 2 : 1;
  const cell = (k: string, v: string, c: string) => (
    <div style={{ background: "rgba(10,12,16,0.82)", border: `5px solid ${c}`, borderRadius: 16, padding: "6px 16px", textAlign: "center", minWidth: 200 }}>
      <div style={{ fontSize: 26, color: "#CFD6E2", letterSpacing: 2 }}>{k}</div>
      <div style={{ fontSize: 60, color: c, lineHeight: 1 }}>{v}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.05, display: "flex", justifyContent: "center", gap: 18, fontFamily: "Inter", fontWeight: 800 }}>
      {cell("WEAPONS", String(n), "#5CFF7A")}
      {cell("TIME", `${sec.toFixed(1)}s`, "#FFFFFF")}
      {cell("WHEEL", String(wheel), wheel > 1 ? RED : "#E2C870")}
    </div>
  );
};
const Badges: React.FC<{ lf: number; w: number; h: number }> = ({ lf, w, h }) => (
  <>
    {(["HEAT", "IMPACT", "ENERGY"] as const).map((b, i) => (
      <Label key={b} text={`✓ ${b}`} x={w * (0.24 + i * 0.26)} y={h * 0.2 + (i % 2) * 70} k={popK(lf, 4 + i * 8)} bg={["#FF7A3A", "#E2C870", "#7AA8FF"][i]} rot={[-4, 3, -3][i]} s={54} />
    ))}
  </>
);

export const Overlays: React.FC<{ shot: string; lf: number; len: number; w: number; h: number }> = ({ shot, lf, len, w, h }) => {
  const hud = <Hud shot={shot} lf={lf} len={len} h={h} />;
  const extra = (() => {
    switch (shot) {
      case "M01":
        return (
          <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.1, textAlign: "center", fontFamily: "Inter", fontWeight: 800, lineHeight: 1, transform: `scale(${popK(lf, 1, 8)})` }}>
            <div style={{ fontSize: 118, color: "#7CDC8A", WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>DOOM</div>
            <div style={{ fontSize: 66, color: "#FFF", WebkitTextStroke: "7px #000", paintOrder: "stroke fill", margin: "4px 0" }}>vs</div>
            <div style={{ fontSize: 118, color: "#F2EEE2", WebkitTextStroke: "10px #000", paintOrder: "stroke fill" }}>MAHORAGA</div>
          </div>
        );
      case "M04":
        return <Label text="NEVER TAMED" x={w * 0.5} y={h * 0.16} k={popK(lf, 10)} bg="#FFFFFF" c={RED} rot={-4} s={80} />;
      case "M05":
        return <Stamp text="BOTH MASTERS: DEAD" x={w * 0.5} y={h * 0.2} k={clamp01((lf - 10) / 3)} s={64} />;
      case "M07":
        return <Label text="ADAPTS" x={w * 0.5} y={h * 0.16} k={popK(lf, 16)} bg="#F2EEE2" rot={3} s={90} />;
      case "M10":
        return <Tag n="✕2" text="SAME WEAPON TWICE" x={w * 0.5} y={h * 0.16} k={popK(lf, 8)} c="#1E5A2C" />;
      case "M12":
        return <Tag n="RULE" text="IT ADAPTS ONLY TO WHAT IT SURVIVED" x={w * 0.5} y={h * 0.14} k={popK(lf, 6)} c="#B3171F" />;
      case "M13":
        return <Tag n="RULE" text="SURVIVE → ADAPT" x={w * 0.5} y={h * 0.14} k={popK(lf, 2)} c="#B3171F" />;
      case "M14":
        return <Stamp text="NEW WEAPON = RESET" x={w * 0.5} y={h * 0.2} k={clamp01((lf - 12) / 3)} s={64} c="#1E5A2C" />;
      case "M16":
        return <Tag n="1" text="BLAST" x={w * 0.5} y={h * 0.2} k={popK(lf, 6)} c="#2E8A3E" />;
      case "M19":
        return <Tag n="2" text="FREEZE RAY" x={w * 0.5} y={h * 0.2} k={popK(lf, 4)} c="#2A8AB0" />;
      case "M20":
        return <Tag n="3" text="SONIC CANNON" x={w * 0.5} y={h * 0.2} k={popK(lf, 4)} c="#B08A2A" />;
      case "M21":
        return <Tag n="4" text="MOLECULAR SCRAMBLER" x={w * 0.5} y={h * 0.2} k={popK(lf, 4)} c="#7A3AB0" />;
      case "M22":
        return <Label text="5 DEATHS · 10 SECONDS" x={w * 0.5} y={h * 0.2} k={popK(lf, 6)} bg="#FFE45C" rot={-3} s={58} />;
      case "M26":
        return <Badges lf={lf} w={w} h={h} />;
      case "M33":
      case "M36":
      case "M39":
        return (
          <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.08, textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 96, color: "#1A1A22", WebkitTextStroke: "3px #FFF", paintOrder: "stroke fill", opacity: shot === "M33" ? popK(lf, 10) : 1 }}>
            00:00:01 <span style={{ color: RED }}>↺</span>
          </div>
        );
      case "M42":
        return lf > len * 0.6 ? <Glyph ch="…" x={w * 0.5} y={h * 0.26} s={200} k={1} c="#FFFFFF" /> : null;
      default:
        return null;
    }
  })();
  return (
    <>
      {hud}
      {extra}
    </>
  );
};
