import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../theme";
import { snoise } from "./Wind";

// v4 device mockups + live screen UIs.
//
// Devices are real CSS 3D objects (lid hinges, deck lies flat, perspective
// foreshortening), so camera orbits/dollies change their perspective
// believably. Each screen has: bezel, emissive glow that spills onto the
// surroundings, a glass glare band that slides as the device turns, a faint
// reflection of the room, and for LED walls a pixel grid.
//
// Screen content is ordinary React designed at a fixed resolution (laptop
// 1600x1000, phone 390x844, wall 1920x1080) and scaled into the panel.

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const MONO = "'DejaVu Sans Mono', 'Menlo', monospace";

// ------------------------------------------------------------------ glare
const Glare: React.FC<{ angle?: number; offset?: number; strength?: number }> = ({ angle = 115, offset = 0, strength = 0.14 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `linear-gradient(${angle}deg, transparent ${18 + offset}%, rgba(255,255,255,${strength}) ${30 + offset}%, rgba(255,255,255,${strength * 0.3}) ${38 + offset}%, transparent ${46 + offset}%)`,
      mixBlendMode: "screen",
    }}
  />
);

// ------------------------------------------------------------------ laptop
export const Laptop: React.FC<{
  x: number; // hinge centre
  y: number;
  width?: number;
  rotY?: number;
  rotX?: number; // camera elevation: + looks down at the keyboard
  lid?: number; // opening angle in degrees (90 = upright)
  glow?: string;
  back?: boolean; // seen from behind (logo side)
  children?: React.ReactNode;
}> = ({ x, y, width = 900, rotY = 0, rotX = 18, lid = 104, glow = "#7cc4ff", back = false, children }) => {
  const frame = useCurrentFrame();
  const W = width;
  const H = W * 0.64;
  const D = W * 0.66;
  const bez = W * 0.025;
  const sc = (W - bez * 2) / 1600;
  const flick = 0.9 + 0.1 * Math.abs(snoise(frame / 9, 3));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, perspective: 2200, pointerEvents: "none" }}>
      {/* soft contact shadow + screen light pooled on the desk */}
      <div style={{ position: "absolute", left: -W * 0.62, top: -10, width: W * 1.24, height: D * 0.55, borderRadius: "50%", background: "rgba(0,0,0,0.35)", filter: "blur(24px)", transform: `translateY(${D * 0.08}px)` }} />
      <div style={{ position: "absolute", left: -W * 0.7, top: -D * 0.1, width: W * 1.4, height: D * 0.8, borderRadius: "50%", background: glow, opacity: back ? 0.1 : 0.16 * flick, filter: "blur(60px)", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: 0, top: 0, transformStyle: "preserve-3d", transform: `rotateX(${-rotX}deg) rotateY(${rotY + (back ? 180 : 0)}deg)` }}>
        {/* deck */}
        <div
          style={{
            position: "absolute",
            left: -W / 2,
            top: 0,
            width: W,
            height: D,
            transformOrigin: "50% 0%",
            transform: "rotateX(90deg)",
            borderRadius: W * 0.02,
            background: "linear-gradient(180deg, #b8bec8, #8e95a2)",
            boxShadow: "inset 0 0 0 2px rgba(0,0,0,0.25)",
          }}
        >
          <div style={{ position: "absolute", left: W * 0.07, top: D * 0.08, width: W * 0.86, height: D * 0.48, borderRadius: 8, background: "#20232b", display: "grid", gridTemplateColumns: "repeat(14, 1fr)", gap: W * 0.004, padding: W * 0.006 }}>
            {new Array(70).fill(0).map((_, i) => (
              <div key={i} style={{ background: "#2d313b", borderRadius: 3, boxShadow: `0 0 6px ${glow}22` }} />
            ))}
          </div>
          <div style={{ position: "absolute", left: W * 0.36, top: D * 0.62, width: W * 0.28, height: D * 0.28, borderRadius: 10, background: "rgba(0,0,0,0.12)", boxShadow: "inset 0 0 0 2px rgba(0,0,0,0.15)" }} />
        </div>
        {/* lid */}
        <div
          style={{
            position: "absolute",
            left: -W / 2,
            top: -H,
            width: W,
            height: H,
            transformOrigin: "50% 100%",
            transform: `rotateX(${lid - 90}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          {/* front: bezel + panel */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: W * 0.022,
              background: "#0c0d12",
              backfaceVisibility: "hidden",
              boxShadow: `0 0 ${W * 0.12}px ${glow}55, inset 0 0 0 2px #2a2d36`,
              overflow: "hidden",
            }}
          >
            <div style={{ position: "absolute", left: bez, top: bez, width: 1600, height: 1000, transform: `scale(${sc})`, transformOrigin: "0 0", overflow: "hidden", borderRadius: 6, background: "#0f1320" }}>
              {children}
            </div>
            <Glare offset={rotY * 1.2 + snoise(frame / 90, 1) * 6} />
            <div style={{ position: "absolute", left: "50%", top: bez * 0.35, width: 8, height: 8, marginLeft: -4, borderRadius: 4, background: "#1e2a3a" }} />
          </div>
          {/* back: aluminium shell with glowing logo */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: W * 0.022,
              transform: "rotateY(180deg)",
              backfaceVisibility: "hidden",
              background: "linear-gradient(135deg, #c9ced8 0%, #9aa1ad 60%, #868d99 100%)",
              boxShadow: "inset 0 0 0 2px rgba(0,0,0,0.2)",
            }}
          >
            <div style={{ position: "absolute", left: "50%", top: "46%", width: W * 0.07, height: W * 0.07, marginLeft: -W * 0.035, marginTop: -W * 0.035, borderRadius: "50%", background: "#f4f8ff", boxShadow: `0 0 ${W * 0.05}px ${glow}`, opacity: 0.9 * flick }} />
            <Glare angle={60} offset={-rotY} strength={0.25} />
          </div>
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ phone
export const Phone: React.FC<{
  x: number; // centre
  y: number;
  height?: number;
  rotate?: number;
  rotX?: number; // lying on a desk: ~60
  rotY?: number;
  glow?: string;
  on?: number; // 0..1 screen brightness (wake animation)
  children?: React.ReactNode;
}> = ({ x, y, height = 520, rotate = 0, rotX = 0, rotY = 0, glow = "#9fd4ff", on = 1, children }) => {
  const frame = useCurrentFrame();
  const h = height;
  const w = h * 0.47;
  const sc = (w * 0.92) / 390;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, perspective: 1600, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: -w * 0.8, top: -h * 0.4, width: w * 1.6, height: h * 0.8, borderRadius: "50%", background: glow, opacity: 0.25 * on, filter: "blur(50px)", mixBlendMode: "screen" }} />
      <div
        style={{
          position: "absolute",
          left: -w / 2,
          top: -h / 2,
          width: w,
          height: h,
          transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotate}deg)`,
          borderRadius: w * 0.16,
          background: "#11131a",
          boxShadow: `0 ${h * 0.03}px ${h * 0.06}px rgba(0,0,0,0.5), inset 0 0 0 3px #3a3e48, 0 0 ${h * 0.12 * on}px ${glow}66`,
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", left: w * 0.04, top: w * 0.04, width: 390, height: 844, transform: `scale(${sc})`, transformOrigin: "0 0", borderRadius: 40, overflow: "hidden", background: "#0b0e16", filter: `brightness(${0.15 + on * 0.85})` }}>
          {children}
        </div>
        <div style={{ position: "absolute", left: "50%", top: w * 0.07, width: w * 0.3, height: w * 0.08, marginLeft: -w * 0.15, borderRadius: w * 0.05, background: "#05060a" }} />
        <Glare offset={rotY + snoise(frame / 80, 4) * 5} strength={0.18} />
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ LED wall
export const LedWall: React.FC<{ x: number; y: number; width: number; glow?: string; children?: React.ReactNode }> = ({ x, y, width, glow = "#6fb6ff", children }) => {
  const frame = useCurrentFrame();
  const h = width * 0.5625;
  const sc = width / 1920;
  return (
    <div style={{ position: "absolute", left: x, top: y, width, height: h, pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: -width * 0.08, background: glow, opacity: 0.22 + 0.04 * Math.sin(frame / 11), filter: `blur(${width * 0.08}px)`, borderRadius: width * 0.1 }} />
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#05070d", boxShadow: "0 0 0 6px #0b0d14" }}>
        <div style={{ width: 1920, height: 1080, transform: `scale(${sc})`, transformOrigin: "0 0" }}>{children}</div>
        {/* LED pixel grid + panel seams */}
        <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgba(0,0,0,0.22) 0 1px, transparent 1px 4px)" }} />
        <AbsoluteFill style={{ background: `repeating-linear-gradient(90deg, transparent 0 ${width / 6 - 2}px, rgba(0,0,0,0.35) ${width / 6 - 2}px ${width / 6}px)` }} />
        <Glare angle={100} offset={snoise(frame / 100, 9) * 8} strength={0.08} />
      </div>
    </div>
  );
};

// ================================================================== UIs
export const UI_COL = { bg: "#0f1320", panel: "#161b2c", line: "#232a40", text: "#e8ecf8", dim: "#8a93ad", accent: "#5aa8ff", green: "#45d39a", pink: "#ff6f9f", amber: "#ffc35a" };

type CursorKey = { f: number; x: number; y: number; click?: boolean };

// Cursor that eases between keyframes and ripples on clicks
export const Cursor: React.FC<{ keys: CursorKey[] }> = ({ keys }) => {
  const frame = useCurrentFrame();
  let x = keys[0].x;
  let y = keys[0].y;
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    if (frame >= a.f) {
      const t = interpolate(frame, [a.f, b.f], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
      x = a.x + (b.x - a.x) * t;
      y = a.y + (b.y - a.y) * t + Math.sin(t * Math.PI) * -18; // slight arc like a real hand
    }
  }
  const clicks = keys.filter((k) => k.click);
  return (
    <>
      {clicks.map((c, i) => {
        const d = frame - c.f;
        if (d < 0 || d > 18) return null;
        return <div key={i} style={{ position: "absolute", left: c.x - d * 3, top: c.y - d * 3, width: d * 6, height: d * 6, borderRadius: "50%", border: `3px solid ${UI_COL.accent}`, opacity: 1 - d / 18 }} />;
      })}
      <svg width={40} height={40} style={{ position: "absolute", left: x, top: y, overflow: "visible", transform: `scale(${clicks.some((c) => frame - c.f >= 0 && frame - c.f < 4) ? 0.85 : 1})` }}>
        <path d="M 0 0 L 0 30 L 8 23 L 14 36 L 19 34 L 13 21 L 24 21 Z" fill="white" stroke="#111" strokeWidth={2} strokeLinejoin="round" />
      </svg>
    </>
  );
};

const CODE = `import { deploy } from "@nimbus/core";

// ship the first build
export async function launch() {
  const app = await build({ target: "edge" });
  await app.test();          // 214 passing
  return deploy(app, { regions: 12 });
}`;

const tokenColor = (tok: string) => {
  if (/^\/\//.test(tok)) return "#6a7390";
  if (/^["'`]/.test(tok)) return "#9be38f";
  if (/^(import|from|export|async|function|const|await|return)$/.test(tok)) return "#c792ea";
  if (/^\d+$/.test(tok)) return "#ffb46a";
  if (/^[A-Za-z_]\w*$/.test(tok)) return "#82b8ff";
  return "#d6dcf0";
};

// Code editor typing at a human rhythm (bursts and pauses), with a
// terminal that runs the build at the end.
export const CodeEditor: React.FC<{ start?: number; cps?: number }> = ({ start = 0, cps = 2.2 }) => {
  const frame = useCurrentFrame();
  const t = Math.max(0, frame - start);
  // bursty typing: speed varies with noise, pauses at line ends
  let chars = 0;
  let doneAt = -1;
  for (let f = 0; f < t; f++) {
    chars += cps * (0.4 + Math.max(0, snoise(f / 7, 2) + 0.6));
    if (doneAt < 0 && chars >= CODE.length) doneAt = f;
  }
  const shown = CODE.slice(0, Math.floor(chars));
  const lines = shown.split("\n");
  const done = doneAt >= 0;
  const termT = done ? t - doneAt : 0;
  const caretOn = Math.floor(frame / 8) % 2 === 0 || !done;
  return (
    <AbsoluteFill style={{ background: "#0d1120", fontFamily: MONO, color: UI_COL.text }}>
      <div style={{ height: 56, background: "#121729", display: "flex", alignItems: "center", gap: 12, padding: "0 22px", borderBottom: `1px solid ${UI_COL.line}` }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
        ))}
        <div style={{ marginLeft: 24, padding: "8px 18px", background: UI_COL.bg, borderRadius: "10px 10px 0 0", fontSize: 20, color: UI_COL.text }}>launch.ts</div>
        <div style={{ padding: "8px 18px", fontSize: 20, color: UI_COL.dim }}>build.config.ts</div>
      </div>
      <div style={{ display: "flex", padding: "26px 0", fontSize: 34, lineHeight: "54px" }}>
        <div style={{ width: 90, textAlign: "right", paddingRight: 24, color: "#3d4766" }}>
          {CODE.split("\n").map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>
        <div style={{ whiteSpace: "pre" }}>
          {lines.map((ln, i) => (
            <div key={i} style={{ background: i === lines.length - 1 ? "rgba(90,168,255,0.07)" : undefined }}>
              {ln.split(/(\/\/.*$|"[^"]*"?|\s+|[A-Za-z_]\w*|\d+|.)/).map((tok, k) =>
                tok ? (
                  <span key={k} style={{ color: tokenColor(tok) }}>
                    {tok}
                  </span>
                ) : null,
              )}
              {i === lines.length - 1 && <span style={{ display: "inline-block", width: 3, height: 40, marginLeft: 2, background: caretOn ? UI_COL.accent : "transparent", verticalAlign: "middle" }} />}
            </div>
          ))}
        </div>
      </div>
      {done && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 260, background: "#090c17", borderTop: `1px solid ${UI_COL.line}`, padding: "18px 30px", fontSize: 26, lineHeight: "44px" }}>
          <div style={{ color: UI_COL.dim }}>$ nimbus deploy --prod</div>
          {termT > 6 && <div style={{ color: UI_COL.text }}>✓ build complete  <span style={{ color: UI_COL.dim }}>2.1s</span></div>}
          {termT > 14 && <div style={{ color: UI_COL.text }}>✓ 214 tests passing</div>}
          {termT > 22 && (
            <div style={{ color: UI_COL.green }}>
              ● live in 12 regions {"".padEnd(Math.floor(termT / 3) % 4, ".")}
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

// Animated analytics dashboard (1600x1000 or 1920x1080 via `wide`)
export const Dashboard: React.FC<{ start?: number; wide?: boolean; title?: string; big?: boolean; cursor?: CursorKey[]; toastAt?: number }> = ({
  start = 0,
  wide = false,
  title = "Nimbus · Overview",
  big = false,
  cursor,
  toastAt,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - start;
  const W = wide ? 1920 : 1600;
  const H = wide ? 1080 : 1000;
  const k = (d: number) => spring({ frame: t - d, fps, config: { damping: 16, stiffness: 120 } });
  const count = (to: number, d: number) => Math.round(to * interpolate(t - d, [0, 40], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) }));
  const pts = [0.62, 0.58, 0.64, 0.55, 0.5, 0.52, 0.42, 0.38, 0.4, 0.28, 0.22, 0.12];
  const cw = W - 340 - 80;
  const chartH = big ? 420 : 330;
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${(i / (pts.length - 1)) * cw} ${p * chartH}`).join(" ");
  const draw = interpolate(t - 18, [0, 45], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const kpis = [
    { label: "Active users", v: count(48210, 8), unit: "", c: UI_COL.accent },
    { label: "Revenue (MRR)", v: count(312, 14), unit: "k", c: UI_COL.green },
    { label: "Growth", v: count(312, 20), unit: "%", c: UI_COL.pink },
  ];
  const toast = toastAt !== undefined ? spring({ frame: t - toastAt, fps, config: { damping: 14, stiffness: 140 } }) : 0;
  return (
    <AbsoluteFill style={{ width: W, height: H, background: UI_COL.bg, fontFamily: FONTS.label, color: UI_COL.text, overflow: "hidden" }}>
      {/* sidebar */}
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 260, background: "#0b0f1b", borderRight: `1px solid ${UI_COL.line}`, padding: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontWeight: 900, fontSize: 30 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: `linear-gradient(135deg, ${UI_COL.accent}, ${UI_COL.pink})` }} />
          nimbus
        </div>
        {["Overview", "Customers", "Deploys", "Billing", "Settings"].map((s, i) => (
          <div key={s} style={{ marginTop: i === 0 ? 50 : 16, padding: "14px 16px", borderRadius: 12, fontSize: 22, fontWeight: 700, background: i === 0 ? "rgba(90,168,255,0.14)" : "transparent", color: i === 0 ? UI_COL.text : UI_COL.dim }}>
            {s}
          </div>
        ))}
      </div>
      {/* header */}
      <div style={{ position: "absolute", left: 300, right: 40, top: 30, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: 36, fontWeight: 900 }}>{title}</div>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ width: 280, height: 48, borderRadius: 24, background: UI_COL.panel, border: `1px solid ${UI_COL.line}` }} />
          <div style={{ padding: "12px 22px", borderRadius: 24, background: UI_COL.accent, fontWeight: 900, fontSize: 20, color: "#05101f" }}>Deploy</div>
          <div style={{ width: 48, height: 48, borderRadius: 24, background: "linear-gradient(135deg,#ffb27a,#ff6f9f)" }} />
        </div>
      </div>
      {/* KPI cards */}
      <div style={{ position: "absolute", left: 300, right: 40, top: 120, display: "flex", gap: 24 }}>
        {kpis.map((kp, i) => (
          <div
            key={kp.label}
            style={{
              flex: 1,
              height: big ? 200 : 170,
              borderRadius: 22,
              background: UI_COL.panel,
              border: `1px solid ${UI_COL.line}`,
              padding: 26,
              opacity: k(i * 5),
              transform: `translateY(${(1 - k(i * 5)) * 30}px)`,
            }}
          >
            <div style={{ fontSize: 22, color: UI_COL.dim, fontWeight: 700 }}>{kp.label}</div>
            <div style={{ fontSize: big ? 76 : 62, fontWeight: 900, marginTop: 10, color: i === 2 ? kp.c : UI_COL.text }}>
              {i === 2 ? "+" : ""}
              {kp.v.toLocaleString("en-US")}
              {kp.unit}
            </div>
            <div style={{ height: 6, borderRadius: 3, background: UI_COL.line, marginTop: 10 }}>
              <div style={{ height: 6, borderRadius: 3, width: `${k(i * 5 + 10) * (60 + i * 12)}%`, background: kp.c }} />
            </div>
          </div>
        ))}
      </div>
      {/* chart */}
      <div style={{ position: "absolute", left: 300, right: 40, top: big ? 350 : 320, height: chartH + 110, borderRadius: 22, background: UI_COL.panel, border: `1px solid ${UI_COL.line}`, padding: 30 }}>
        <div style={{ fontSize: 24, fontWeight: 800 }}>Weekly active teams</div>
        <svg width={cw} height={chartH} style={{ marginTop: 20, overflow: "visible" }}>
          {[0.25, 0.5, 0.75, 1].map((g) => (
            <line key={g} x1={0} x2={cw} y1={g * chartH} y2={g * chartH} stroke={UI_COL.line} strokeWidth={2} />
          ))}
          {pts.map((p, i) => {
            const bh = (1 - p) * chartH * 0.55 * k(10 + i * 2);
            return <rect key={i} x={(i / (pts.length - 1)) * cw - 14} y={chartH - bh} width={28} height={bh} rx={6} fill="rgba(90,168,255,0.18)" />;
          })}
          <path d={`${path} L ${cw} ${chartH} L 0 ${chartH} Z`} fill="url(#dashFill)" opacity={draw} />
          <defs>
            <linearGradient id="dashFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={UI_COL.accent} stopOpacity={0.35} />
              <stop offset="1" stopColor={UI_COL.accent} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={path} fill="none" stroke={UI_COL.accent} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          {draw > 0.98 && <circle cx={cw} cy={pts[pts.length - 1] * chartH} r={10 + 3 * Math.sin(frame / 4)} fill={UI_COL.accent} />}
        </svg>
      </div>
      {/* activity list */}
      {!big && (
        <div style={{ position: "absolute", left: 300, right: 40, top: 800, display: "flex", gap: 20 }}>
          {["Acme Co upgraded to Pro", "Deploy #214 succeeded", "New team: Lumen Labs"].map((s, i) => (
            <div key={s} style={{ flex: 1, padding: "20px 22px", borderRadius: 16, background: UI_COL.panel, border: `1px solid ${UI_COL.line}`, fontSize: 20, fontWeight: 700, color: UI_COL.dim, opacity: k(30 + i * 6), transform: `translateX(${(1 - k(30 + i * 6)) * 40}px)` }}>
              <span style={{ color: [UI_COL.green, UI_COL.accent, UI_COL.amber][i] }}>● </span>
              {s}
            </div>
          ))}
        </div>
      )}
      {toastAt !== undefined && (
        <div style={{ position: "absolute", right: 40, bottom: 40, padding: "22px 30px", borderRadius: 18, background: "#13261f", border: `2px solid ${UI_COL.green}`, color: UI_COL.green, fontWeight: 900, fontSize: 26, transform: `translateY(${(1 - toast) * 160}px)`, opacity: toast }}>
          ✓ Deployed to production
        </div>
      )}
      {cursor && <Cursor keys={cursor.map((c) => ({ ...c, f: c.f + start }))} />}
    </AbsoluteFill>
  );
};

// Phone lock screen with a notification that drops in
export const PhoneNotification: React.FC<{ at?: number; title?: string; body?: string }> = ({ at = 10, title = "Nimbus", body = "🎉 1,000 teams signed up today" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 140 } });
  return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg, #2b3a6a, #142040 60%, #0b1224)", fontFamily: FONTS.label, color: "white", alignItems: "center" }}>
      <div style={{ marginTop: 120, fontSize: 96, fontWeight: 300 }}>2:47</div>
      <div style={{ fontSize: 24, opacity: 0.7 }}>Tuesday, 3 March</div>
      <div
        style={{
          marginTop: 60,
          width: 350,
          padding: 20,
          borderRadius: 26,
          background: "rgba(255,255,255,0.16)",
          backdropFilter: "blur(10px)",
          transform: `translateY(${(1 - p) * -120}px) scale(${0.9 + 0.1 * p})`,
          opacity: p,
        }}
      >
        <div style={{ fontSize: 18, fontWeight: 800, opacity: 0.75 }}>{title.toUpperCase()} · now</div>
        <div style={{ fontSize: 24, fontWeight: 800, marginTop: 6 }}>{body}</div>
      </div>
    </AbsoluteFill>
  );
};
