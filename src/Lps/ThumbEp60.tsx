// EP60 thumbnail: HE SAVED HER. HE LOST EVERYTHING. Top: Peter in tears, Mary Jane smiling behind his shoulder in warm
// gold light, already breaking into gold dust. Bottom: Mephisto in red dark, yellow eyes glowing, holding up the wedding
// ring between two fingers. Split on a slanted seam. Rendered from the episode's own 3D cast. 9:16 + 16:9.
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

const PETER = LOOKS.peter;
const pBase = poseOf("peter_stand");
const peterPose: Pose = { ...pBase, headYaw: 0.18, headPitch: 0.08, headRoll: -0.06 };
const MJ: Look = { ...LOOKS.mj, wear: "gown", top: "#F6F2EA", top2: "#E8DCC4", sleeve: "#F6F2EA", pants: "#F6F2EA", shoes: "#F6F2EA" };
const mjPose: Pose = { ...poseOf("mj_stand"), headRoll: 0.16, headYaw: -0.2 };
const MEPH: Look = { ...LOOKS.mephisto, eyeGlow: "#FFC830" };
const mBase = poseOf("spidey_ring");
const mephPose: Pose = { ...poseOf("meph_stand"), armR: grip({ ...mBase.armR, lift: 0.95, out: 0.12, elbow: 1.7, twist: -0.2 }, "pinch"), headRoll: 0.1, headPitch: -0.04 };
const LovePanel: React.FC<{ w: number; h: number; wide: boolean }> = ({ w, h, wide }) => {
  const yaw = wide ? 18 : 10;
  const cam = camAt(peterPose, PETER, yaw, "head", -6, 2, wide ? 1.55 : 1.35, 54, wide ? [0.2, -0.16, 0] : [0.12, -0.14, 0]);
  const head = partWorld(peterPose, PETER, [0, 0, 0], yaw, "head");
  return (
    <ThreeCanvas width={w} height={h} gl={{ alpha: true }}>
      <CamRig2 cam={cam} shake={0} t={0} />
      <LpsLights k={1.0} rim="#FFE0A0" />
      <ambientLight intensity={0.55} color="#FFE8C8" />
      <pointLight position={[head[0] + 0.9, head[1] + 0.5, head[2] + 1.2]} intensity={8} distance={6} color="#FFF0D8" />
      <pointLight position={[head[0] - 1.0, head[1] + 0.6, head[2] - 1.2]} intensity={14} distance={5} color="#FFB860" />
      <group rotation={[0, (yaw * Math.PI) / 180, 0]}>
        <LpsCharacter look={PETER} pose={peterPose} expr={{ ...EXPRESSIONS.peter_grief, tears: 0.9 }} />
      </group>
      <group position={[wide ? 0.55 : 0.42, 0.04, -0.75]} rotation={[0, -0.5, 0]}>
        <LpsCharacter look={MJ} pose={mjPose} expr={EXPRESSIONS.mj_love} />
      </group>
    </ThreeCanvas>
  );
};
const DevilPanel: React.FC<{ w: number; h: number; wide: boolean }> = ({ w, h, wide }) => {
  const yaw = wide ? -16 : -10;
  const cam = camAt(mephPose, MEPH, yaw, "head", 8, 4, wide ? 1.5 : 1.4, 50, wide ? [-0.05, -0.18, 0] : [0, -0.16, 0]);
  const head = partWorld(mephPose, MEPH, [0, 0, 0], yaw, "head");
  return (
    <ThreeCanvas width={w} height={h} gl={{ alpha: true }}>
      <CamRig2 cam={cam} shake={0} t={0} />
      <LpsLights k={0.3} rim="#FF4A4A" />
      <ambientLight intensity={0.2} color="#A04040" />
      <spotLight position={[head[0], head[1] + 2.6, head[2] + 0.9]} angle={0.5} penumbra={0.5} intensity={26} distance={7} color="#F0F4FF" />
      <pointLight position={[head[0] - 0.9, head[1] + 0.1, head[2] - 0.7]} intensity={9} distance={4} color="#E02030" />
      <group rotation={[0, (yaw * Math.PI) / 180, 0]}>
        <LpsCharacter look={MEPH} pose={mephPose} expr={EXPRESSIONS.meph_smile} props={{ R: "ring" }} />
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

export const LpsThumbEp60: React.FC<{ wide?: boolean }> = ({ wide = false }) => {
  const W = wide ? 1280 : 1080;
  const H = wide ? 720 : 1920;
  const tClip = wide ? "polygon(0 0, 56% 0, 44% 100%, 0 100%)" : "polygon(0 0, 100% 0, 100% 45%, 0 55%)";
  const bClip = wide ? "polygon(56% 0, 100% 0, 100% 100%, 44% 100%)" : "polygon(0 55%, 100% 45%, 100% 100%, 0 100%)";
  const tBox = wide ? { left: -W * 0.03, top: H * 0.04, w: W * 0.58, h: H } : { left: -W * 0.04, top: H * 0.06, w: W, h: H * 0.5 };
  const bBox = wide ? { left: W * 0.47, top: H * 0.02, w: W * 0.56, h: H } : { left: W * 0.02, top: H * 0.46, w: W, h: H * 0.56 };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ clipPath: tClip, background: "radial-gradient(ellipse at 75% 25%, #FFF0C8 0%, #F0B060 38%, #9A5A2A 80%, #4A2A14 100%)" }}>
        <Dust W={W} H={H} c="#FFF0C0" n={30} y0={0} y1={wide ? 1 : 0.55} seed={5} />
        <div style={{ position: "absolute", left: tBox.left, top: tBox.top, width: tBox.w, height: tBox.h }}>
          <LovePanel w={Math.round(tBox.w)} h={Math.round(tBox.h)} wide={wide} />
        </div>
        {/* Mary Jane dissolving: a gold haze and gold dust drifting off her side of the frame */}
        <div style={{ position: "absolute", inset: 0, background: wide ? "radial-gradient(ellipse 22% 55% at 42% 45%, rgba(255,220,150,0.0) 35%, rgba(255,220,150,0.42) 75%, rgba(255,220,150,0) 100%)" : "radial-gradient(ellipse 30% 22% at 66% 30%, rgba(255,220,150,0.0) 35%, rgba(255,220,150,0.42) 75%, rgba(255,220,150,0) 100%)" }} />
        <Dust W={wide ? W * 0.56 : W} H={H} c="#FFD27A" n={60} y0={0.02} y1={wide ? 0.95 : 0.45} seed={77} />
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: bClip, background: "radial-gradient(ellipse at 50% 35%, #4A0E14 0%, #1A0408 55%, #050102 100%)" }}>
        <Dust W={W} H={H} c="#FF6A6A" n={18} y0={wide ? 0 : 0.45} y1={1} seed={40} />
        <div style={{ position: "absolute", left: bBox.left, top: bBox.top, width: bBox.w, height: bBox.h }}>
          <DevilPanel w={Math.round(bBox.w)} h={Math.round(bBox.h)} wide={wide} />
        </div>
      </AbsoluteFill>
      <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
        {wide ? <line x1={W * 0.56} y1={0} x2={W * 0.44} y2={H} stroke="#FFF" strokeWidth={10} /> : <line x1={0} y1={H * 0.55} x2={W} y2={H * 0.45} stroke="#FFF" strokeWidth={14} />}
      </svg>
      {wide ? (
        <>
          <Tag text="HE SAVED HER." x={28} y={66} size={78} c="#FFFFFF" glow="#000000" rot={-3} />
          <Tag text="HE LOST" x={W - 28} y={H - 150} size={84} c="#FFE45C" glow="#000000" align="right" rot={-3} />
          <Tag text="EVERYTHING." x={W - 28} y={H - 62} size={84} c="#FF3A3A" glow="#000000" align="right" rot={-3} />
        </>
      ) : (
        <>
          <Tag text="HE SAVED HER." x={W / 2} y={110} size={112} c="#FFFFFF" glow="#000000" align="center" />
          <Tag text="HE LOST" x={W - 40} y={H * 0.84} size={110} c="#FFE45C" glow="#000000" align="right" rot={-4} />
          <Tag text="EVERYTHING." x={W - 40} y={H * 0.92} size={124} c="#FF3A3A" glow="#000000" align="right" rot={-4} />
        </>
      )}
    </AbsoluteFill>
  );
};
