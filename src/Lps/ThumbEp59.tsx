// EP59 thumbnail: THE PRICE OF GODHOOD. The same face twice: the innocent schoolboy in warm sunlight holding the black
// notebook (top) against the fallen god on his knees in the dark warehouse, one shaft of cold light, Ryuk's yellow eyes in
// the dark behind him (bottom). Split on a slanted seam. Rendered from the episode's own 3D cast. 9:16 + 16:9.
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

const BOY = LOOKS.light55;
const boyPose: Pose = { ...poseOf("light_hold"), armL: grip({ ...poseOf("light_hold").armL }, "flat"), headYaw: -0.12, headPitch: 0.02, headRoll: 0.05 };
const GOD: Look = { ...LOOKS.light55, coat: "#22242C", top: "#22242C", sleeve: "#22242C", pants: "#1E2026", shoes: "#141416", tie: "#4A1A22" };
const kBase = poseOf("light_kneel");
const godPose: Pose = { ...kBase, armR: grip({ ...kBase.armR, lift: 1.3, out: -0.1, elbow: 0.4 }, "open"), headPitch: -0.28, headYaw: 0.05 };
const BoyPanel: React.FC<{ w: number; h: number; wide: boolean }> = ({ w, h, wide }) => {
  const yaw = wide ? 24 : 16;
  const cam = camAt(boyPose, BOY, yaw, "head", -12, 3, wide ? 1.7 : 1.5, 56, wide ? [0.05, -0.22, 0] : [0.04, -0.2, 0]);
  const head = partWorld(boyPose, BOY, [0, 0, 0], yaw, "head");
  return (
    <ThreeCanvas width={w} height={h} gl={{ alpha: true }}>
      <CamRig2 cam={cam} shake={0} t={0} />
      <LpsLights k={1.15} rim="#FFE8B0" />
      <ambientLight intensity={0.6} color="#FFF0D8" />
      <pointLight position={[head[0] + 1.0, head[1] + 0.6, head[2] + 1.2]} intensity={9} distance={6} color="#FFF0D0" />
      <pointLight position={[head[0] - 1.2, head[1] + 0.5, head[2] - 0.8]} intensity={12} distance={5} color="#FFC870" />
      <group rotation={[0, (yaw * Math.PI) / 180, 0]}>
        <LpsCharacter look={BOY} pose={boyPose} expr={EXPRESSIONS.light_calm} props={{ L: "deathnote" }} />
      </group>
    </ThreeCanvas>
  );
};
const GodPanel: React.FC<{ w: number; h: number; wide: boolean }> = ({ w, h, wide }) => {
  const yaw = wide ? -20 : -12;
  const cam = camAt(godPose, GOD, yaw, "head", 10, 14, wide ? 1.9 : 1.7, 50, wide ? [0, -0.3, 0] : [0, -0.28, 0]);
  const head = partWorld(godPose, GOD, [0, 0, 0], yaw, "head");
  return (
    <ThreeCanvas width={w} height={h} gl={{ alpha: true }}>
      <CamRig2 cam={cam} shake={0} t={0} />
      <LpsLights k={0.35} rim="#9AB0E0" />
      <ambientLight intensity={0.25} color="#8AA0C8" />
      <spotLight position={[head[0] + 0.3, head[1] + 3.0, head[2] - 1.2]} angle={0.45} penumbra={0.5} intensity={30} distance={8} color="#D8E4F4" />
      <pointLight position={[head[0] - 0.8, head[1] + 0.2, head[2] - 1.0]} intensity={4} distance={4} color="#4A6AC8" />
      <group rotation={[0, (yaw * Math.PI) / 180, 0]}>
        <LpsCharacter look={GOD} pose={godPose} expr={EXPRESSIONS.light_beg} />
      </group>
    </ThreeCanvas>
  );
};
const Tag: React.FC<{ text: string; x: number; y: number; size: number; c: string; glow: string; align?: "left" | "right" | "center"; rot?: number }> = ({ text, x, y, size, c, glow, align = "left", rot = 0 }) => (
  <div style={{
    position: "absolute", left: x, top: y, transform: `translate(${align === "left" ? "0" : align === "right" ? "-100%" : "-50%"}, -50%) rotate(${rot}deg)`,
    fontFamily: "Anton", fontSize: size, lineHeight: 1, color: c, WebkitTextStroke: `${size * 0.09}px #000`, paintOrder: "stroke fill",
    textShadow: `0 0 ${size * 0.35}px ${glow}, 0 ${size * 0.06}px 0 #000`, whiteSpace: "nowrap", letterSpacing: 1,
  }}>{text}</div>
);
const Dust: React.FC<{ W: number; H: number; c: string; n: number; y0: number; y1: number; seed: number }> = ({ W, H, c, n, y0, y1, seed }) => (
  <>
    {Array.from({ length: n }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: rnd(i + seed) * W, top: (y0 + rnd(i + seed + 50) * (y1 - y0)) * H, width: 3 + rnd(i + seed + 9) * 5, height: 3 + rnd(i + seed + 9) * 5, borderRadius: "50%", background: c, opacity: 0.45, boxShadow: `0 0 10px ${c}` }} />
    ))}
  </>
);

// Ryuk's eyes in the dark: two yellow discs with black pupils and a stitched grin, barely there
const RyukEyes: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x - s / 2, top: y - s / 2, filter: "drop-shadow(0 0 18px rgba(255,210,60,0.55))", opacity: 0.92 }} width={s} height={s * 0.7} viewBox="0 0 200 140">
    {[60, 140].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={50} r={26} fill="#F2D23A" />
        <circle cx={cx} cy={50} r={9} fill="#0A0A0A" />
      </g>
    ))}
    <path d="M40,105 Q100,135 160,105" fill="none" stroke="#C8C8C0" strokeWidth={5} opacity={0.7} />
    {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={52 + i * 12} y1={108 + Math.sin((i / 8) * Math.PI) * 10} x2={52 + i * 12} y2={98 + Math.sin((i / 8) * Math.PI) * 10} stroke="#C8C8C0" strokeWidth={3} opacity={0.7} />)}
  </svg>
);
export const LpsThumbEp59: React.FC<{ wide?: boolean }> = ({ wide = false }) => {
  const W = wide ? 1280 : 1080;
  const H = wide ? 720 : 1920;
  const tClip = wide ? "polygon(0 0, 56% 0, 44% 100%, 0 100%)" : "polygon(0 0, 100% 0, 100% 45%, 0 55%)";
  const bClip = wide ? "polygon(56% 0, 100% 0, 100% 100%, 44% 100%)" : "polygon(0 55%, 100% 45%, 100% 100%, 0 100%)";
  const tBox = wide ? { left: -W * 0.02, top: H * 0.05, w: W * 0.56, h: H } : { left: -W * 0.04, top: H * 0.06, w: W, h: H * 0.5 };
  const bBox = wide ? { left: W * 0.47, top: 0, w: W * 0.56, h: H } : { left: W * 0.02, top: H * 0.44, w: W, h: H * 0.56 };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ clipPath: tClip, background: "radial-gradient(ellipse at 70% 20%, #FFF4C8 0%, #F0B860 35%, #8A5A2A 80%, #4A2E14 100%)" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,250,220,0.0) 30%, rgba(255,250,220,0.35) 45%, rgba(255,250,220,0.0) 60%)" }} />
        <Dust W={W} H={H} c="#FFF4D0" n={30} y0={0} y1={wide ? 1 : 0.55} seed={3} />
        <div style={{ position: "absolute", left: tBox.left, top: tBox.top, width: tBox.w, height: tBox.h }}>
          <BoyPanel w={Math.round(tBox.w)} h={Math.round(tBox.h)} wide={wide} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: bClip, background: "radial-gradient(ellipse at 50% 30%, #2A3448 0%, #0A0E16 55%, #020306 100%)" }}>
        <div style={{ position: "absolute", left: wide ? W * 0.6 : W * 0.3, top: 0, width: wide ? W * 0.3 : W * 0.4, height: H, background: "linear-gradient(180deg, rgba(200,216,240,0.32), rgba(200,216,240,0.04))", transform: "skewX(-12deg)" }} />
        <Dust W={W} H={H} c="#D8E4F4" n={26} y0={wide ? 0 : 0.45} y1={1} seed={40} />
        <RyukEyes x={wide ? W * 0.92 : W * 0.82} y={wide ? H * 0.3 : H * 0.6} s={wide ? 120 : 170} />
        <div style={{ position: "absolute", left: bBox.left, top: bBox.top, width: bBox.w, height: bBox.h }}>
          <GodPanel w={Math.round(bBox.w)} h={Math.round(bBox.h)} wide={wide} />
        </div>
      </AbsoluteFill>
      <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
        {wide ? <line x1={W * 0.56} y1={0} x2={W * 0.44} y2={H} stroke="#FFF" strokeWidth={10} /> : <line x1={0} y1={H * 0.55} x2={W} y2={H * 0.45} stroke="#FFF" strokeWidth={14} />}
      </svg>
      {wide ? (
        <>
          <Tag text="THE PRICE" x={30} y={70} size={84} c="#FFE45C" glow="#000000" rot={-3} />
          <Tag text="OF GODHOOD" x={W - 30} y={H - 64} size={84} c="#FFE45C" glow="#000000" align="right" rot={-3} />
        </>
      ) : (
        <>
          <Tag text="THE PRICE OF GODHOOD" x={W / 2} y={110} size={96} c="#FFE45C" glow="#000000" align="center" />
          <Tag text="BEFORE" x={40} y={H * 0.44} size={84} c="#FFF4D0" glow="#FFB040" rot={-5} />
          <Tag text="AFTER" x={W - 40} y={H * 0.93} size={104} c="#C8D8F0" glow="#2A5AFF" align="right" rot={-5} />
        </>
      )}
    </AbsoluteFill>
  );
};
