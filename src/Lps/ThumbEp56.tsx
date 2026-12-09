// EP56 thumbnail (versus grammar): Johan (gentle smile, warm gold light, his raised hand trailing puppet strings) against
// L (cold screen-blue, thumb at his lips, the wide stare), split on a slanted seam with a VS burst. The hook: the strings
// fall from Johan's fingers to a chess pawn on L's side, beside L's thick case file (511). Rendered from the episode's own
// 3D cast (suit + turtleneck, loose white long-sleeve) with the hand kit grips. 9:16 (Shorts) and 16:9 variants.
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

// ---------------------------------------------------------------- Johan: three-quarter, gentle smile, the explaining hand raised, warm gold key
const JOHAN = LOOKS.johan56;
const jBase = poseOf("johan_explain");
const johanPose: Pose = { ...jBase, armR: grip({ ...jBase.armR, lift: 0.95, elbow: 1.2, twist: 0.5 }, "explain"), headYaw: -0.12, headPitch: 0.02, headRoll: 0.06 };
const JohanPanel: React.FC<{ w: number; h: number; wide: boolean }> = ({ w, h, wide }) => {
  const yaw = wide ? 28 : 20;
  const cam = camAt(johanPose, JOHAN, yaw, "head", -14, 2, wide ? 1.75 : 1.5, 58, wide ? [0.05, -0.2, 0] : [0.04, -0.17, 0]);
  const head = partWorld(johanPose, JOHAN, [0, 0, 0], yaw, "head");
  return (
    <ThreeCanvas width={w} height={h} gl={{ alpha: true }}>
      <CamRig2 cam={cam} shake={0} t={0} />
      <LpsLights k={1.05} rim="#FFD890" />
      <ambientLight intensity={0.6} color="#FFE8C8" />
      <pointLight position={[head[0] + 1.0, head[1] + 0.5, head[2] + 1.3]} intensity={7} distance={6} color="#FFE0B0" />
      <pointLight position={[head[0] - 1.1, head[1] + 0.4, head[2] - 0.9]} intensity={12} distance={5} color="#FFB04A" />
      <group rotation={[0, (yaw * Math.PI) / 180, 0]}>
        <LpsCharacter look={JOHAN} pose={johanPose} expr={EXPRESSIONS.johan_smile} />
      </group>
    </ThreeCanvas>
  );
};

// ---------------------------------------------------------------- L: tight, hunched, thumb at the lips, cold screen glow from below
const LL = LOOKS.l56;
const lBase = poseOf("l_hunch");
const lPose: Pose = { ...lBase, armR: grip({ lift: 1.32, out: -0.24, elbow: 2.5, curl: 0.7, thumb: 0.05, twist: -0.45 }, "thumb"), headYaw: 0.08, headPitch: -0.05 };
const LPanel: React.FC<{ w: number; h: number; wide: boolean }> = ({ w, h, wide }) => {
  const yaw = wide ? -24 : -16;
  const cam = camAt(lPose, LL, yaw, "head", 16, 4, wide ? 1.25 : 1.05, 62, wide ? [-0.02, -0.12, 0] : [0, -0.11, 0]);
  const head = partWorld(lPose, LL, [0, 0, 0], yaw, "head");
  return (
    <ThreeCanvas width={w} height={h} gl={{ alpha: true }}>
      <CamRig2 cam={cam} shake={0} t={0} />
      <LpsLights k={0.85} rim="#7AB8FF" />
      <ambientLight intensity={0.4} color="#C8D8F0" />
      <pointLight position={[head[0] + 0.6, head[1] - 0.5, head[2] + 0.9]} intensity={9} distance={4} color="#9FC8FF" />
      <pointLight position={[head[0] - 1.0, head[1] + 0.4, head[2] - 0.6]} intensity={8} distance={5} color="#4A7AE8" />
      <group rotation={[0, (yaw * Math.PI) / 180, 0]}>
        <LpsCharacter look={LL} pose={lPose} expr={EXPRESSIONS.l_stare} />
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
// a black chess pawn: the hook (who is whose pawn?)
const Pawn: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x - s / 2, top: y - s * 0.6, filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.75))" }} width={s} height={s * 1.2} viewBox="0 0 100 120">
    <circle cx={50} cy={24} r={16} fill="#111" stroke="#FFF" strokeWidth={4} />
    <path d="M38,40 L62,40 L58,48 Q66,74 72,92 L28,92 Q34,74 42,48 Z" fill="#111" stroke="#FFF" strokeWidth={4} strokeLinejoin="round" />
    <rect x={20} y={92} width={60} height={14} rx={4} fill="#111" stroke="#FFF" strokeWidth={4} />
    <circle cx={44} cy={19} r={4} fill="rgba(255,255,255,0.35)" />
  </svg>
);
// the thick case file: manila, papers fanned out, a red tab reading 511
const File: React.FC<{ x: number; y: number; s: number; rot?: number }> = ({ x, y, s, rot = -8 }) => (
  <div style={{ position: "absolute", left: x - s / 2, top: y - s * 0.38, width: s, height: s * 0.76, transform: `rotate(${rot}deg)`, filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.7))" }}>
    <svg width={s} height={s * 0.76} viewBox="0 0 200 152">
      {[10, 6, 2].map((o, i) => <rect key={i} x={12 + o} y={10 - o} width={170} height={130} fill="#EEE8D6" stroke="#000" strokeWidth={3} transform={`rotate(${(i - 1) * 3} 100 76)`} />)}
      <path d="M6,20 L80,20 L90,10 L190,10 L190,146 L6,146 Z" fill="#C8A868" stroke="#000" strokeWidth={5} strokeLinejoin="round" />
      <rect x={20} y={40} width={64} height={50} fill="#3A3A3A" stroke="#000" strokeWidth={3} />
      {[0, 1, 2, 3].map((r) => <rect key={r} x={98} y={44 + r * 12} width={70 - r * 8} height={5} fill="#5A4A2A" />)}
      <rect x={128} y={0} width={56} height={26} rx={4} fill="#C81A24" stroke="#000" strokeWidth={4} />
      <text x={156} y={20} textAnchor="middle" fontFamily="Anton" fontSize={20} fill="#FFF">511</text>
    </svg>
  </div>
);
// puppet strings falling from Johan's fingers down across the seam
const Strings: React.FC<{ from: [number, number][]; to: [number, number]; w: number }> = ({ from, to, w }) => (
  <svg style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 0 6px rgba(255,230,180,0.8))" }} width="100%" height="100%">
    {from.map(([x, y], i) => {
      const tx = to[0] + (i - (from.length - 1) / 2) * w * 6;
      return <path key={i} d={`M ${x} ${y} Q ${(x + tx) / 2 + 20} ${(y + to[1]) / 2 + 40} ${tx} ${to[1]}`} fill="none" stroke="#FFF4DC" strokeWidth={w} strokeLinecap="round" opacity={0.9} />;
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

export const LpsThumbEp56: React.FC<{ wide?: boolean }> = ({ wide = false }) => {
  const W = wide ? 1280 : 1080;
  const H = wide ? 720 : 1920;
  const jClip = wide ? "polygon(0 0, 56% 0, 44% 100%, 0 100%)" : "polygon(0 0, 100% 0, 100% 45%, 0 55%)";
  const lClip = wide ? "polygon(56% 0, 100% 0, 100% 100%, 44% 100%)" : "polygon(0 55%, 100% 45%, 100% 100%, 0 100%)";
  const jBox = wide ? { left: W * 0.04, top: H * 0.03, w: W * 0.56, h: H } : { left: W * 0.12, top: H * 0.07, w: W, h: H * 0.5 };
  const lBox = wide ? { left: W * 0.45, top: 0, w: W * 0.56, h: H } : { left: W * 0.08, top: H * 0.45, w: W, h: H * 0.55 };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* Johan side: his warm room, soft gold, damask hint */}
      <AbsoluteFill style={{ clipPath: jClip, background: "radial-gradient(ellipse at 50% 34%, #8A5A22 0%, #3A2410 52%, #120A04 92%)" }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.1, backgroundImage: "radial-gradient(circle, #FFE0A0 2px, transparent 3px)", backgroundSize: wide ? "60px 60px" : "90px 90px" }} />
        <Dust W={W} H={H} c="#FFE4B0" n={26} y0={0} y1={wide ? 1 : 0.55} seed={5} />
        <div style={{ position: "absolute", left: jBox.left, top: jBox.top, width: jBox.w, height: jBox.h }}>
          <JohanPanel w={Math.round(jBox.w)} h={Math.round(jBox.h)} wide={wide} />
        </div>
      </AbsoluteFill>
      {/* L side: the dark room, one screen's cold blue */}
      <AbsoluteFill style={{ clipPath: lClip, background: "radial-gradient(ellipse at 45% 62%, #1A3A6A 0%, #0A1428 50%, #020408 92%)" }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.08, backgroundImage: "repeating-linear-gradient(0deg, #9FC8FF 0 2px, transparent 2px 7px)" }} />
        <Dust W={W} H={H} c="#9FC8FF" n={18} y0={wide ? 0 : 0.45} y1={1} seed={60} />
        <div style={{ position: "absolute", left: lBox.left, top: lBox.top, width: lBox.w, height: lBox.h }}>
          <LPanel w={Math.round(lBox.w)} h={Math.round(lBox.h)} wide={wide} />
        </div>
        {wide ? <File x={W * 0.86} y={H * 0.72} s={190} rot={8} /> : <File x={W * 0.8} y={H * 0.86} s={290} rot={8} />}
      </AbsoluteFill>
      <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
        {wide ? <line x1={W * 0.56} y1={0} x2={W * 0.44} y2={H} stroke="#FFF" strokeWidth={10} /> : <line x1={0} y1={H * 0.55} x2={W} y2={H * 0.45} stroke="#FFF" strokeWidth={14} />}
      </svg>
      {wide ? (
        <>
          <Strings from={[[75, H * 0.62], [95, H * 0.61], [118, H * 0.62]]} to={[100, H * 0.86]} w={3} />
          <Pawn x={100} y={H * 0.92} s={100} />
        </>
      ) : (
        <>
          <Strings from={[[W * 0.17, H * 0.43], [W * 0.2, H * 0.42], [W * 0.23, H * 0.43]]} to={[W * 0.17, H * 0.64]} w={4} />
          <Pawn x={W * 0.17} y={H * 0.7} s={160} />
        </>
      )}
      <VsBurst x={wide ? W * 0.5 : W * 0.62} y={wide ? H * 0.5 : H * 0.49} s={wide ? 200 : 290} />
      {wide ? (
        <>
          <Tag text="JOHAN" x={W * 0.03 + 6} y={62} size={86} c="#F4D48A" glow="#FFB040" rot={-3} />
          <Tag text="L" x={W - 40} y={70} size={120} c="#9FC8F8" glow="#2A7AFF" align="right" rot={3} />
          <Tag text="WHO'S THE PAWN?" x={W / 2} y={H - 58} size={84} c="#FFE45C" glow="#000000" align="center" />
        </>
      ) : (
        <>
          <Tag text="WHO'S THE PAWN?" x={W / 2} y={112} size={118} c="#FFE45C" glow="#000000" align="center" />
          <Tag text="JOHAN" x={W - 40} y={H * 0.3} size={118} c="#F4D48A" glow="#FFB040" align="right" rot={-5} />
          <Tag text="L" x={50} y={H * 0.93} size={190} c="#9FC8F8" glow="#2A7AFF" rot={-5} />
        </>
      )}
    </AbsoluteFill>
  );
};
