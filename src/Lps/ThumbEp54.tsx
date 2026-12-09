// EP54 thumbnail (versus grammar): Patrick Jane (calm, tea, cool interview-room light) against Dexter (the glance,
// red light), split on a slanted seam with a VS burst. The hook: Dexter's eyes slide to a glowing AC vent with a red
// arrow, and a blood slide sits by the headline; the answer is hinted, never shown. Rendered from the episode's own
// 3D cast (worn three-piece suit, curls, short-sleeve shirt). 9:16 (Shorts) and 16:9 (search / browse) variants.
import "@fontsource/anton/400.css";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { CamRig2 } from "../InkMan/ep/stage";
import { partWorld } from "../LpsEp02/fk";
import { poseOf } from "../LpsEp02/motion";
import { LpsCharacter } from "./Character";
import { EXPRESSIONS, LOOKS, type Look, type Pose } from "./design";
import { LpsLights } from "./Lights";

type V3 = [number, number, number];
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const rotY = (v: V3, deg: number): V3 => {
  const a = (deg * Math.PI) / 180;
  return [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
};
const camAt = (pose: Pose, look: Look, yaw: number, part: string, az: number, el: number, dist: number, lens: number, off: V3 = [0, 0, 0]) => {
  const T = partWorld(pose, look, [0, 0, 0], yaw, part);
  const t: V3 = [T[0] + off[0], T[1] + off[1], T[2] + off[2]];
  const d = rotY([0, 0, 1], yaw + az);
  const e = (el * Math.PI) / 180;
  const p: V3 = [t[0] + d[0] * dist * Math.cos(e), t[1] + dist * Math.sin(e), t[2] + d[2] * dist * Math.cos(e)];
  return { p, t, fov: (2 * Math.atan(36 / (2 * lens)) * 180) / Math.PI };
};

// ---------------------------------------------------------------- Jane: three-quarter, half-lidded smirk, tea at his chest, cold teal key
const JANE = LOOKS.jane;
const janePose: Pose = { ...poseOf("jane_tea_stand"), headYaw: -0.1, headPitch: 0.04, headRoll: 0.08 };
const JanePanel: React.FC<{ w: number; h: number; wide: boolean }> = ({ w, h, wide }) => {
  const yaw = wide ? 30 : 22;
  const cam = camAt(janePose, JANE, yaw, "head", -16, 2, wide ? 1.7 : 1.45, 60, wide ? [0.02, -0.2, 0] : [0, -0.18, 0]);
  const head = partWorld(janePose, JANE, [0, 0, 0], yaw, "head");
  return (
    <ThreeCanvas width={w} height={h} gl={{ alpha: true }}>
      <CamRig2 cam={cam} shake={0} t={0} />
      <LpsLights k={1.0} rim="#9CE8FF" />
      <ambientLight intensity={0.55} color="#E0ECF4" />
      <pointLight position={[head[0] + 1.0, head[1] + 0.6, head[2] + 1.3]} intensity={6} distance={6} color="#FFF4E8" />
      <pointLight position={[head[0] - 1.1, head[1] + 0.4, head[2] - 0.9]} intensity={12} distance={5} color="#4AB8FF" />
      <group rotation={[0, (yaw * Math.PI) / 180, 0]}>
        <LpsCharacter look={JANE} pose={janePose} expr={EXPRESSIONS.jane_smirk} props={{ R: "teacup" }} />
      </group>
    </ThreeCanvas>
  );
};

// ---------------------------------------------------------------- Dexter: tight on the face, eyes sliding sideways, red rim from below
const DEX = LOOKS.dexter;
const dexPose: Pose = { ...poseOf("stand_idle"), headYaw: 0.1, headPitch: 0.06 };
const DexPanel: React.FC<{ w: number; h: number; wide: boolean }> = ({ w, h, wide }) => {
  const yaw = wide ? -26 : -18;
  const cam = camAt(dexPose, DEX, yaw, "head", 14, 4, wide ? 1.25 : 1.05, 66, wide ? [-0.02, -0.08, 0] : [0, -0.07, 0]);
  const head = partWorld(dexPose, DEX, [0, 0, 0], yaw, "head");
  return (
    <ThreeCanvas width={w} height={h} gl={{ alpha: true }}>
      <CamRig2 cam={cam} shake={0} t={0} />
      <LpsLights k={0.95} rim="#FF4A4A" />
      <ambientLight intensity={0.5} color="#F4E0DC" />
      <pointLight position={[head[0] + 0.9, head[1] + 0.5, head[2] + 1.2]} intensity={5} distance={6} color="#FFF0E4" />
      <pointLight position={[head[0] + 1.0, head[1] - 0.4, head[2] - 0.6]} intensity={14} distance={5} color="#FF2A2A" />
      <pointLight position={[head[0] - 1.2, head[1] + 0.3, head[2] - 0.4]} intensity={6} distance={5} color="#B88AE8" />
      <group rotation={[0, (yaw * Math.PI) / 180, 0]}>
        <LpsCharacter look={DEX} pose={dexPose} expr={{ ...EXPRESSIONS.dex_glance, gaze: [1, 0.25], lidL: 0.3, lidR: 0.3, browAng: 0.14 }} />
      </group>
    </ThreeCanvas>
  );
};

// ---------------------------------------------------------------- 2D pieces
const VsBurst: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const r = i % 2 ? 0.62 : 1;
    return `${Math.cos(a) * r * 100},${Math.sin(a) * r * 100}`;
  }).join(" ");
  return (
    <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s }}>
      <svg width={s} height={s} viewBox="-110 -110 220 220" style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.6))" }}>
        <polygon points={pts} fill="#FFE45C" stroke="#000" strokeWidth={9} strokeLinejoin="round" transform="rotate(-8)" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Anton", fontSize: s * 0.42, color: "#E0283A", WebkitTextStroke: `${s * 0.03}px #000`, paintOrder: "stroke fill", transform: "rotate(-8deg)", letterSpacing: 2 }}>VS</div>
    </div>
  );
};
const Tag: React.FC<{ text: string; x: number; y: number; size: number; c: string; glow: string; align?: "left" | "right" | "center"; rot?: number }> = ({ text, x, y, size, c, glow, align = "left", rot = 0 }) => (
  <div style={{
    position: "absolute", left: x, top: y, transform: `translate(${align === "left" ? "0" : align === "right" ? "-100%" : "-50%"}, -50%) rotate(${rot}deg)`,
    fontFamily: "Anton", fontSize: size, lineHeight: 1, color: c, WebkitTextStroke: `${size * 0.09}px #000`, paintOrder: "stroke fill",
    textShadow: `0 0 ${size * 0.35}px ${glow}, 0 ${size * 0.06}px 0 #000`, whiteSpace: "nowrap", letterSpacing: 1,
  }}>{text}</div>
);
// the AC vent, glowing red from inside: where his eyes go (the hook, not the answer)
const Vent: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <div style={{ position: "absolute", left: x - s / 2, top: y - s * 0.36, width: s, height: s * 0.72, transform: "rotate(-4deg)" }}>
    <div style={{ position: "absolute", inset: -s * 0.25, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,40,40,0.55) 0%, rgba(255,40,40,0) 65%)" }} />
    <svg width={s} height={s * 0.72} viewBox="0 0 200 144" style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.7))" }}>
      <rect x={4} y={4} width={192} height={136} rx={10} fill="#E4E0D6" stroke="#000" strokeWidth={7} />
      <rect x={20} y={18} width={128} height={108} rx={4} fill="#2A0A0C" />
      {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={20} y={22 + i * 13} width={128} height={6} fill="#B8B4AA" />)}
      <rect x={20} y={18} width={128} height={108} rx={4} fill="rgba(255,40,40,0.28)" />
      <circle cx={172} cy={46} r={11} fill="#8A8680" stroke="#000" strokeWidth={4} />
      <circle cx={172} cy={90} r={11} fill="#8A8680" stroke="#000" strokeWidth={4} />
      <circle cx={172} cy={118} r={4} fill="#5CFF7A" />
    </svg>
  </div>
);
// a hand-drawn red arrow: from his eyes to the vent
const Arrow: React.FC<{ x0: number; y0: number; x1: number; y1: number; w: number }> = ({ x0, y0, x1, y1, w }) => {
  const mx = (x0 + x1) / 2;
  const my = Math.min(y0, y1) - Math.abs(x1 - x0) * 0.22;
  const a = Math.atan2(y1 - my, x1 - mx);
  const hl = w * 4;
  return (
    <svg style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.7))" }} width="100%" height="100%">
      <path d={`M ${x0} ${y0} Q ${mx} ${my} ${x1} ${y1}`} fill="none" stroke="#000" strokeWidth={w + 8} strokeLinecap="round" />
      <path d={`M ${x0} ${y0} Q ${mx} ${my} ${x1} ${y1}`} fill="none" stroke="#FF2A2A" strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${x1},${y1} ${x1 - hl * Math.cos(a - 0.45)},${y1 - hl * Math.sin(a - 0.45)} ${x1 - hl * Math.cos(a + 0.45)},${y1 - hl * Math.sin(a + 0.45)}`} fill="#FF2A2A" stroke="#000" strokeWidth={5} strokeLinejoin="round" />
    </svg>
  );
};
// a glass blood slide (the evidence he keeps)
const Slide: React.FC<{ x: number; y: number; s: number; rot?: number }> = ({ x, y, s, rot = 12 }) => (
  <svg style={{ position: "absolute", left: x - s / 2, top: y - s * 0.19, transform: `rotate(${rot}deg)`, filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.6))" }} width={s} height={s * 0.38} viewBox="0 0 200 76">
    <rect x={3} y={3} width={194} height={70} rx={4} fill="rgba(220,240,248,0.85)" stroke="#000" strokeWidth={6} />
    <rect x={10} y={10} width={44} height={56} fill="#F4F0E4" />
    <ellipse cx={128} cy={38} rx={22} ry={17} fill="#B0101C" />
    <ellipse cx={121} cy={32} rx={6} ry={4} fill="#FF6A6A" opacity={0.7} />
  </svg>
);
const Dust: React.FC<{ W: number; H: number; c: string; n: number; y0: number; y1: number; seed: number }> = ({ W, H, c, n, y0, y1, seed }) => (
  <>
    {Array.from({ length: n }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: rnd(i + seed) * W, top: (y0 + rnd(i + seed + 50) * (y1 - y0)) * H, width: 3 + rnd(i + seed + 9) * 5, height: 3 + rnd(i + seed + 9) * 5, borderRadius: "50%", background: c, opacity: 0.45, boxShadow: `0 0 10px ${c}` }} />
    ))}
  </>
);

export const LpsThumbEp54: React.FC<{ wide?: boolean }> = ({ wide = false }) => {
  const W = wide ? 1280 : 1080;
  const H = wide ? 720 : 1920;
  const jClip = wide ? "polygon(0 0, 56% 0, 44% 100%, 0 100%)" : "polygon(0 0, 100% 0, 100% 45%, 0 55%)";
  const dClip = wide ? "polygon(56% 0, 100% 0, 100% 100%, 44% 100%)" : "polygon(0 55%, 100% 45%, 100% 100%, 0 100%)";
  const jBox = wide ? { left: -W * 0.04, top: H * 0.03, w: W * 0.56, h: H } : { left: 0, top: H * 0.07, w: W, h: H * 0.5 };
  const dBox = wide ? { left: W * 0.4, top: 0, w: W * 0.56, h: H } : { left: -W * 0.12, top: H * 0.44, w: W, h: H * 0.56 };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* Jane side: the interview room's cold teal, cinder-block hint */}
      <AbsoluteFill style={{ clipPath: jClip, background: "radial-gradient(ellipse at 50% 34%, #2E6A72 0%, #12282E 50%, #050A0C 92%)" }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.12, backgroundImage: "linear-gradient(#000 3px, transparent 3px), linear-gradient(90deg, #000 3px, transparent 3px)", backgroundSize: wide ? "120px 60px" : "180px 90px" }} />
        <Dust W={W} H={H} c="#CFF4FF" n={26} y0={0} y1={wide ? 1 : 0.55} seed={5} />
        <div style={{ position: "absolute", left: jBox.left, top: jBox.top, width: jBox.w, height: jBox.h }}>
          <JanePanel w={Math.round(jBox.w)} h={Math.round(jBox.h)} wide={wide} />
        </div>
      </AbsoluteFill>
      {/* Dexter side: his apartment at night, red + neon violet */}
      <AbsoluteFill style={{ clipPath: dClip, background: "radial-gradient(ellipse at 40% 66%, #6A1418 0%, #2A0810 48%, #08030A 92%)" }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.1, backgroundImage: "repeating-linear-gradient(0deg, #B88AE8 0 6px, transparent 6px 26px)" }} />
        <Dust W={W} H={H} c="#FF8A8A" n={20} y0={wide ? 0 : 0.45} y1={1} seed={60} />
        <div style={{ position: "absolute", left: dBox.left, top: dBox.top, width: dBox.w, height: dBox.h }}>
          <DexPanel w={Math.round(dBox.w)} h={Math.round(dBox.h)} wide={wide} />
        </div>
        {wide ? (
          <>
            <Vent x={W * 0.895} y={H * 0.6} s={190} />
            <Arrow x0={W * 0.75} y0={H * 0.4} x1={W * 0.84} y1={H * 0.52} w={9} />
          </>
        ) : (
          <>
            <Vent x={W * 0.8} y={H * 0.75} s={300} />
            <Arrow x0={W * 0.5} y0={H * 0.64} x1={W * 0.66} y1={H * 0.73} w={12} />
          </>
        )}
      </AbsoluteFill>
      <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
        {wide ? <line x1={W * 0.56} y1={0} x2={W * 0.44} y2={H} stroke="#FFF" strokeWidth={10} /> : <line x1={0} y1={H * 0.55} x2={W} y2={H * 0.45} stroke="#FFF" strokeWidth={14} />}
      </svg>
      <VsBurst x={wide ? W * 0.5 : W / 2} y={wide ? H * 0.5 : H / 2} s={wide ? 220 : 320} />
      {wide ? (
        <>
          <Tag text="JANE" x={30} y={62} size={92} c="#9CDCFF" glow="#2A9AFF" rot={-3} />
          <Tag text="DEXTER" x={W - 30} y={62} size={92} c="#FF5A5A" glow="#FF1A1A" align="right" rot={3} />
          <Tag text="NO LAB?" x={W / 2} y={H - 62} size={104} c="#FFE45C" glow="#000000" align="center" />
          <Slide x={W * 0.13} y={H - 70} s={150} rot={-10} />
        </>
      ) : (
        <>
          <Tag text="NO LAB?" x={W / 2} y={118} size={160} c="#FFE45C" glow="#000000" align="center" />
          <Slide x={W * 0.84} y={250} s={190} rot={14} />
          <Tag text="JANE" x={40} y={H * 0.4} size={128} c="#9CDCFF" glow="#2A9AFF" rot={-5} />
          <Tag text="DEXTER" x={W - 40} y={H * 0.92} size={140} c="#FF5A5A" glow="#FF1A1A" align="right" rot={-5} />
        </>
      )}
    </AbsoluteFill>
  );
};
