// EP53 thumbnail (versus grammar, like EP04): Mahoraga and Doctor Doom in split panels facing each other across a
// slanted seam, a VS burst on the seam, name tags, a <=3-word headline. Rendered from the episode's own 3D cast
// (worn armour/tunic/cloak, hakama, the wheel). 9:16 (Shorts) and 16:9 (search / browse) variants.
import "@fontsource/anton/400.css";
import { ThreeCanvas } from "@remotion/three";
import { AdditiveBlending } from "three";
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
const Glow: React.FC<{ p: V3; r: number; c: string; o?: number; s?: V3 }> = ({ p, r, c, o = 1, s = [1, 1, 1] }) => (
  <mesh position={p} scale={s}>
    <sphereGeometry args={[r, 20, 14]} />
    <meshBasicMaterial color={c} transparent opacity={o} blending={AdditiveBlending} depthWrite={false} />
  </mesh>
);

// ---------------------------------------------------------------- Mahoraga: low angle, blade up, the wheel blazing gold
const MAHO = LOOKS.mahoraga;
const mahoPose: Pose = { ...poseOf("maho_guard"), headYaw: 0.18, headPitch: -0.08, wheel: Math.PI / 8, wheelWob: 0.12, flutter: 0.5 };
const MahoPanel: React.FC<{ w: number; h: number; wide: boolean }> = ({ w, h, wide }) => {
  const yaw = wide ? 28 : 16;
  const cam = camAt(mahoPose, MAHO, yaw, "head", -18, -10, wide ? 3.1 : 2.8, 32, wide ? [0.05, -0.15, 0] : [0, -0.05, 0]);
  const head = partWorld(mahoPose, MAHO, [0, 0, 0], yaw, "head");
  const wheelP: V3 = [head[0], head[1] + 0.5, head[2]];
  return (
    <ThreeCanvas width={w} height={h} gl={{ alpha: true }}>
      <CamRig2 cam={cam} shake={0} t={0} />
      <LpsLights k={1.0} rim="#FFD27A" />
      <ambientLight intensity={0.5} color="#FFD8D0" />
      <pointLight position={[head[0] + 1.2, head[1] + 0.4, head[2] + 1.4]} intensity={6} distance={6} color="#FFF0E0" />
      <pointLight position={[head[0] - 1.2, head[1] + 0.5, head[2] - 0.8]} intensity={14} distance={6} color="#FF2A3A" />
      <pointLight position={wheelP} intensity={10} distance={3} color="#FFD27A" />
      <group rotation={[0, (yaw * Math.PI) / 180, 0]}>
        <LpsCharacter look={MAHO} pose={mahoPose} expr={EXPRESSIONS.maho_roar} />
      </group>
      {/* the wheel's halo */}
      <mesh position={wheelP} rotation={[0, (yaw * Math.PI) / 180, 0]}>
        <torusGeometry args={[0.33, 0.035, 12, 64]} />
        <meshBasicMaterial color="#FFD27A" transparent opacity={0.35} blending={AdditiveBlending} depthWrite={false} />
      </mesh>
    </ThreeCanvas>
  );
};

// ---------------------------------------------------------------- Doom: gauntlet raised, green blast charging, a clock behind him
const DOOM = LOOKS.doom53;
const doomPose: Pose = { ...poseOf("doom_aim"), headYaw: -0.12, headPitch: 0.02, cape: [0.35, 0.5, 0.65, 0.8], flutter: 0.4 };
const DoomPanel: React.FC<{ w: number; h: number; wide: boolean }> = ({ w, h, wide }) => {
  const yaw = wide ? -70 : -60;
  const cam = camAt(doomPose, DOOM, yaw, "head", 48, 4, wide ? 2.3 : 1.85, 34, wide ? [-0.25, -0.25, 0] : [-0.15, -0.32, 0]);
  const hand = partWorld(doomPose, DOOM, [0, 0, 0], yaw, "hand_r");
  const head = partWorld(doomPose, DOOM, [0, 0, 0], yaw, "head");
  return (
    <ThreeCanvas width={w} height={h} gl={{ alpha: true }}>
      <CamRig2 cam={cam} shake={0} t={0} />
      <LpsLights k={1.05} rim="#7CFF9A" />
      <ambientLight intensity={0.55} color="#D8E8D8" />
      <pointLight position={[head[0] + 1.0, head[1] + 0.6, head[2] + 1.2]} intensity={5} distance={6} color="#F0F4FF" />
      <pointLight position={hand} intensity={5} distance={1.8} color="#5CFF7A" />
      <pointLight position={[head[0] - 1.0, head[1] + 0.4, head[2] - 0.9]} intensity={7} distance={5} color="#7CFF9A" />
      <group rotation={[0, (yaw * Math.PI) / 180, 0]}>
        <LpsCharacter look={DOOM} pose={doomPose} expr={EXPRESSIONS.doom_still} />
      </group>
      {/* the charging blast in his palm */}
      <Glow p={hand} r={0.11} c="#5CFF7A" o={0.8} />
      <Glow p={hand} r={0.05} c="#EFFFF2" o={1} />
      <Glow p={hand} r={0.2} c="#5CFF7A" o={0.18} />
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
// a faint clock face behind Doom: the twist, hinted (curiosity, not a spoiler)
const ClockHint: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <svg style={{ position: "absolute", left: x - s / 2, top: y - s / 2, opacity: 0.22 }} width={s} height={s} viewBox="-100 -100 200 200">
    <circle r={92} fill="none" stroke="#BFFFD0" strokeWidth={6} />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <line key={i} x1={Math.sin(a) * 78} y1={-Math.cos(a) * 78} x2={Math.sin(a) * 90} y2={-Math.cos(a) * 90} stroke="#BFFFD0" strokeWidth={6} />;
    })}
    <line x1={0} y1={0} x2={0} y2={-70} stroke="#BFFFD0" strokeWidth={7} />
    <line x1={0} y1={0} x2={44} y2={10} stroke="#BFFFD0" strokeWidth={7} />
  </svg>
);
const Embers: React.FC<{ W: number; H: number; c: string; n: number; y0: number; y1: number; seed: number }> = ({ W, H, c, n, y0, y1, seed }) => (
  <>
    {Array.from({ length: n }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: rnd(i + seed) * W, top: (y0 + rnd(i + seed + 50) * (y1 - y0)) * H, width: 4 + rnd(i + seed + 9) * 7, height: 4 + rnd(i + seed + 9) * 7, borderRadius: "50%", background: c, opacity: 0.55, boxShadow: `0 0 12px ${c}` }} />
    ))}
  </>
);

export const LpsThumbEp53: React.FC<{ wide?: boolean }> = ({ wide = false }) => {
  const W = wide ? 1280 : 1080;
  const H = wide ? 720 : 1920;
  const mClip = wide ? "polygon(0 0, 56% 0, 44% 100%, 0 100%)" : "polygon(0 0, 100% 0, 100% 45%, 0 55%)";
  const dClip = wide ? "polygon(56% 0, 100% 0, 100% 100%, 44% 100%)" : "polygon(0 55%, 100% 45%, 100% 100%, 0 100%)";
  const mBox = wide ? { left: -W * 0.03, top: 0, w: W * 0.56, h: H } : { left: 0, top: 0, w: W, h: H * 0.56 };
  const dBox = wide ? { left: W * 0.47, top: 0, w: W * 0.56, h: H } : { left: 0, top: H * 0.44, w: W, h: H * 0.56 };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* Mahoraga side: crimson dark with gold light */}
      <AbsoluteFill style={{ clipPath: mClip, background: "radial-gradient(ellipse at 50% 30%, #6A1A22 0%, #2A0A10 45%, #080306 90%)" }}>
        <Embers W={W} H={H} c="#FFB060" n={28} y0={0} y1={wide ? 1 : 0.55} seed={3} />
        <div style={{ position: "absolute", left: mBox.left, top: mBox.top, width: mBox.w, height: mBox.h }}>
          <MahoPanel w={Math.round(mBox.w)} h={Math.round(mBox.h)} wide={wide} />
        </div>
      </AbsoluteFill>
      {/* Doom side: Latverian green */}
      <AbsoluteFill style={{ clipPath: dClip, background: "radial-gradient(ellipse at 50% 62%, #1E6A34 0%, #0C2A16 45%, #030A06 90%)" }}>
        <ClockHint x={wide ? W * 0.78 : W * 0.7} y={wide ? H * 0.42 : H * 0.7} s={wide ? 420 : 640} />
        <Embers W={W} H={H} c="#7CFF9A" n={22} y0={wide ? 0 : 0.45} y1={1} seed={40} />
        <div style={{ position: "absolute", left: dBox.left, top: dBox.top, width: dBox.w, height: dBox.h }}>
          <DoomPanel w={Math.round(dBox.w)} h={Math.round(dBox.h)} wide={wide} />
        </div>
      </AbsoluteFill>
      <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
        {wide ? <line x1={W * 0.56} y1={0} x2={W * 0.44} y2={H} stroke="#FFF" strokeWidth={10} /> : <line x1={0} y1={H * 0.55} x2={W} y2={H * 0.45} stroke="#FFF" strokeWidth={14} />}
      </svg>
      <VsBurst x={wide ? W * 0.5 : W / 2} y={wide ? H * 0.5 : H / 2} s={wide ? 230 : 330} />
      {wide ? (
        <>
          <Tag text="MAHORAGA" x={26} y={60} size={78} c="#F4EEDC" glow="#FF2A3A" rot={-3} />
          <Tag text="DOOM" x={W - 30} y={60} size={92} c="#7CDC8A" glow="#2AFF6A" align="right" rot={3} />
          <Tag text="WITHOUT MAGIC?" x={W / 2} y={H - 60} size={92} c="#FFE45C" glow="#000000" align="center" />
        </>
      ) : (
        <>
          <Tag text="WITHOUT MAGIC?" x={W / 2} y={110} size={138} c="#FFE45C" glow="#000000" align="center" />
          <Tag text="MAHORAGA" x={36} y={H * 0.4} size={108} c="#F4EEDC" glow="#FF2A3A" rot={-5} />
          <Tag text="DOOM" x={W - 40} y={H * 0.61} size={132} c="#7CDC8A" glow="#2AFF6A" align="right" rot={-5} />
        </>
      )}
    </AbsoluteFill>
  );
};
