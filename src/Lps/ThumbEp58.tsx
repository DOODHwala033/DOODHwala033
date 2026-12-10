// EP58 thumbnail (versus grammar): Hannibal (warm candlelight, a glass of red wine raised, the polite smile) against
// Columbo (flat grey rain, the squint, the cigar raised for "just one more thing"), split on a slanted seam with a VS
// burst. The hook: the EMPTY dining chair at Hannibal's candlelit table, and "HE NEVER SHOWED UP". Rendered from the
// episode's own 3D cast (three-piece suit, rumpled raincoat) with hand-kit grips. 9:16 (Shorts) and 16:9 variants.
import "@fontsource/anton/400.css";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { CamRig2 } from "../InkMan/ep/stage";
import { partWorld } from "../LpsEp02/fk";
import { poseOf } from "../LpsEp02/motion";
import { LpsCharacter } from "./Character";
import { EXPRESSIONS, LOOKS, type Look, type Pose } from "./design";
import { grip } from "./handkit";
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

// ---------------------------------------------------------------- Hannibal: three-quarter, glass raised, warm candle key
const HAN = LOOKS.hannibal;
const hBase = poseOf("han_toast");
const hanPose: Pose = { ...hBase, armR: grip({ ...hBase.armR, lift: 0.9, elbow: 1.55, out: 0.12 }, "pinch"), headYaw: -0.1, headPitch: 0.04, headRoll: 0.04 };
const HanPanel: React.FC<{ w: number; h: number; wide: boolean }> = ({ w, h, wide }) => {
  const yaw = wide ? 26 : 18;
  const cam = camAt(hanPose, HAN, yaw, "head", -12, 3, wide ? 1.75 : 1.55, 56, wide ? [0.06, -0.22, 0] : [0.05, -0.2, 0]);
  const head = partWorld(hanPose, HAN, [0, 0, 0], yaw, "head");
  return (
    <ThreeCanvas width={w} height={h} gl={{ alpha: true }}>
      <CamRig2 cam={cam} shake={0} t={0} />
      <LpsLights k={1.0} rim="#FFC070" />
      <ambientLight intensity={0.5} color="#FFE0C0" />
      <pointLight position={[head[0] + 0.9, head[1] - 0.2, head[2] + 1.1]} intensity={8} distance={6} color="#FFC890" />
      <pointLight position={[head[0] - 1.1, head[1] + 0.3, head[2] - 0.9]} intensity={13} distance={5} color="#FF8A3A" />
      <group rotation={[0, (yaw * Math.PI) / 180, 0]}>
        <LpsCharacter look={HAN} pose={hanPose} expr={EXPRESSIONS.han_calm} props={{ R: "wineglass" }} />
      </group>
    </ThreeCanvas>
  );
};

// ---------------------------------------------------------------- Columbo: hunched, squinting, the cigar raised, grey rain light
const COL = LOOKS.columbo;
const cBase = poseOf("col_point");
const colPose: Pose = { ...cBase, armR: grip({ ...cBase.armR, lift: 1.35, elbow: 1.55, twist: -0.3 }, "pen"), headYaw: 0.1, headPitch: 0.02, headRoll: -0.08 };
const ColPanel: React.FC<{ w: number; h: number; wide: boolean }> = ({ w, h, wide }) => {
  const yaw = wide ? -24 : -18;
  const cam = camAt(colPose, COL, yaw, "head", 14, 4, wide ? 1.6 : 1.4, 56, wide ? [-0.03, -0.2, 0] : [-0.02, -0.18, 0]);
  const head = partWorld(colPose, COL, [0, 0, 0], yaw, "head");
  return (
    <ThreeCanvas width={w} height={h} gl={{ alpha: true }}>
      <CamRig2 cam={cam} shake={0} t={0} />
      <LpsLights k={0.95} rim="#D4E2F0" />
      <ambientLight intensity={0.55} color="#D8E0EA" />
      <pointLight position={[head[0] + 0.7, head[1] + 0.6, head[2] + 1.0]} intensity={7} distance={5} color="#E8F0F8" />
      <pointLight position={[head[0] - 1.0, head[1] + 0.3, head[2] - 0.7]} intensity={6} distance={5} color="#8AA8C8" />
      <group rotation={[0, (yaw * Math.PI) / 180, 0]}>
        <LpsCharacter look={COL} pose={colPose} expr={EXPRESSIONS.col_onemore} props={{ R: "cigar" }} />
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
// the empty high-back dining chair (burgundy upholstery, dark oak), a lit candle beside it: the hook
const EmptyChair: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x - s / 2, top: y - s * 0.75, filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.75))" }} width={s} height={s * 1.5} viewBox="0 0 100 150">
    <rect x={22} y={6} width={56} height={10} rx={3} fill="#3A2212" stroke="#000" strokeWidth={3} />
    <rect x={24} y={14} width={52} height={64} fill="#3A2212" stroke="#000" strokeWidth={3} />
    <rect x={30} y={20} width={40} height={52} rx={4} fill="#8A1A28" stroke="#000" strokeWidth={2} />
    {[0, 1, 2].map((r) => [0, 1].map((c) => <circle key={`${r}${c}`} cx={42 + c * 16} cy={32 + r * 14} r={1.8} fill="#D8B858" />))}
    <path d="M14,80 L86,80 L80,96 L20,96 Z" fill="#8A1A28" stroke="#000" strokeWidth={3} strokeLinejoin="round" />
    <rect x={16} y={95} width={68} height={7} fill="#3A2212" stroke="#000" strokeWidth={3} />
    {[[22, 102], [74, 102]].map(([cx, cy], i) => <rect key={i} x={cx - 3} y={cy} width={6} height={44} fill="#3A2212" stroke="#000" strokeWidth={2.5} />)}
  </svg>
);
const Candle: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <div style={{ position: "absolute", left: x - s / 2, top: y - s * 2.2, width: s, height: s * 2.6 }}>
    <div style={{ position: "absolute", left: s * 0.15, top: -s * 0.9, width: s * 0.7, height: s * 0.7, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,230,150,0.95) 0%, rgba(255,160,60,0.5) 40%, rgba(255,120,30,0) 70%)", transform: "scale(3)" }} />
    <div style={{ position: "absolute", left: s * 0.38, top: -s * 0.55, width: s * 0.24, height: s * 0.5, borderRadius: "50% 50% 45% 45%", background: "#FFF2B0", boxShadow: "0 0 18px #FFC060" }} />
    <div style={{ position: "absolute", left: s * 0.25, top: 0, width: s * 0.5, height: s * 2.2, background: "linear-gradient(90deg,#E8DCC4,#FFF8EA,#D8CCB0)", border: "3px solid #000", borderRadius: 4 }} />
    <div style={{ position: "absolute", left: 0, top: s * 2.1, width: s, height: s * 0.35, background: "#C9A84A", border: "3px solid #000", borderRadius: 6 }} />
  </div>
);
const Rain: React.FC<{ W: number; H: number; y0: number; y1: number; n: number }> = ({ W, H, y0, y1, n }) => (
  <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
    {Array.from({ length: n }).map((_, i) => {
      const x = rnd(i + 3) * W;
      const y = (y0 + rnd(i + 70) * (y1 - y0)) * H;
      const l = 30 + rnd(i + 11) * 50;
      return <line key={i} x1={x} y1={y} x2={x - l * 0.12} y2={y + l} stroke="#E4ECF4" strokeWidth={2 + rnd(i) * 1.5} opacity={0.35 + rnd(i + 5) * 0.35} strokeLinecap="round" />;
    })}
  </svg>
);
const Dust: React.FC<{ W: number; H: number; c: string; n: number; y0: number; y1: number; seed: number }> = ({ W, H, c, n, y0, y1, seed }) => (
  <>
    {Array.from({ length: n }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: rnd(i + seed) * W, top: (y0 + rnd(i + seed + 50) * (y1 - y0)) * H, width: 3 + rnd(i + seed + 9) * 5, height: 3 + rnd(i + seed + 9) * 5, borderRadius: "50%", background: c, opacity: 0.45, boxShadow: `0 0 10px ${c}` }} />
    ))}
  </>
);

export const LpsThumbEp58: React.FC<{ wide?: boolean }> = ({ wide = false }) => {
  const W = wide ? 1280 : 1080;
  const H = wide ? 720 : 1920;
  const hClip = wide ? "polygon(0 0, 56% 0, 44% 100%, 0 100%)" : "polygon(0 0, 100% 0, 100% 45%, 0 55%)";
  const cClip = wide ? "polygon(56% 0, 100% 0, 100% 100%, 44% 100%)" : "polygon(0 55%, 100% 45%, 100% 100%, 0 100%)";
  const hBox = wide ? { left: -W * 0.02, top: H * 0.04, w: W * 0.56, h: H } : { left: -W * 0.12, top: H * 0.06, w: W, h: H * 0.5 };
  const cBox = wide ? { left: W * 0.47, top: H * 0.02, w: W * 0.56, h: H } : { left: W * 0.1, top: H * 0.46, w: W, h: H * 0.55 };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* Hannibal's world: candlelit burgundy damask */}
      <AbsoluteFill style={{ clipPath: hClip, background: "radial-gradient(ellipse at 40% 36%, #9A3A1E 0%, #4A1210 52%, #140404 92%)" }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.14, backgroundImage: "radial-gradient(circle, #FFB070 3px, transparent 4px)", backgroundSize: wide ? "54px 54px" : "84px 84px" }} />
        <Dust W={W} H={H} c="#FFD8A0" n={24} y0={0} y1={wide ? 1 : 0.55} seed={8} />
        <div style={{ position: "absolute", left: hBox.left, top: hBox.top, width: hBox.w, height: hBox.h }}>
          <HanPanel w={Math.round(hBox.w)} h={Math.round(hBox.h)} wide={wide} />
        </div>
        {wide ? (
          <>
            <EmptyChair x={W * 0.39} y={H * 0.66} s={150} />
            <Candle x={W * 0.3} y={H * 0.86} s={36} />
          </>
        ) : (
          <>
            <EmptyChair x={W * 0.8} y={H * 0.33} s={230} />
            <Candle x={W * 0.62} y={H * 0.43} s={46} />
          </>
        )}
      </AbsoluteFill>
      {/* Columbo's world: flat grey daylight and rain */}
      <AbsoluteFill style={{ clipPath: cClip, background: "linear-gradient(180deg, #8A949E 0%, #5E6872 60%, #3A424A 100%)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: wide ? H * 0.22 : H * 0.12, background: "linear-gradient(180deg,#2E343A,#4A525A)", opacity: 0.9 }} />
        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: cBox.left, top: cBox.top, width: cBox.w, height: cBox.h }}>
            <ColPanel w={Math.round(cBox.w)} h={Math.round(cBox.h)} wide={wide} />
          </div>
        </div>
        <Rain W={W} H={H} y0={wide ? 0 : 0.44} y1={1} n={wide ? 70 : 110} />
      </AbsoluteFill>
      <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
        {wide ? <line x1={W * 0.56} y1={0} x2={W * 0.44} y2={H} stroke="#FFF" strokeWidth={10} /> : <line x1={0} y1={H * 0.55} x2={W} y2={H * 0.45} stroke="#FFF" strokeWidth={14} />}
      </svg>
      <VsBurst x={wide ? W * 0.5 : W * 0.64} y={wide ? H * 0.5 : H * 0.49} s={wide ? 190 : 270} />
      {wide ? (
        <>
          <Tag text="HANNIBAL" x={30} y={60} size={78} c="#F0A060" glow="#FF6A20" rot={-3} />
          <Tag text="COLUMBO" x={W - 30} y={66} size={78} c="#E8D8A8" glow="#8AA8C8" align="right" rot={3} />
          <Tag text="HE NEVER SHOWED UP" x={W / 2} y={H - 56} size={80} c="#FFE45C" glow="#000000" align="center" />
        </>
      ) : (
        <>
          <Tag text="HE NEVER SHOWED UP" x={W / 2} y={110} size={104} c="#FFE45C" glow="#000000" align="center" />
          <Tag text="HANNIBAL" x={40} y={H * 0.47} size={112} c="#F0A060" glow="#FF6A20" rot={-5} />
          <Tag text="COLUMBO" x={W - 40} y={H * 0.92} size={124} c="#E8D8A8" glow="#8AA8C8" align="right" rot={-5} />
        </>
      )}
    </AbsoluteFill>
  );
};
