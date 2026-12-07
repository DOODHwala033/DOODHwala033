// LPS-EP04 thumbnail, Polystick versus grammar: two principals in split panels facing each other across a
// diagonal seam, a yellow VS burst on the seam, name tags, and a <=3-word headline (house rule).
// Rendered from the episode's own 3D cast. 9:16 (Shorts) and 16:9 (search / browse) variants.
import "@fontsource/anton/400.css";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { CamRig2 } from "../InkMan/ep/stage";
import { partWorld } from "../LpsEp02/fk";
import { poseOf } from "../LpsEp02/motion";
import { DeathNoteBook, LpsCharacter } from "./Character";
import { EXPRESSIONS, LOOKS, type Look, type Pose } from "./design";
import { LpsLights } from "./Lights";

type V3 = [number, number, number];
const GOJO_E: Look = { ...LOOKS.gojo, blindfold: undefined };
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const rotY = (v: V3, deg: number): V3 => {
  const a = (deg * Math.PI) / 180;
  return [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
};
// camera looking at a body part from the character's front-ish side
const camAt = (pose: Pose, look: Look, yaw: number, part: string, az: number, el: number, dist: number, lens: number, off: V3 = [0, 0, 0]) => {
  const T = partWorld(pose, look, [0, 0, 0], yaw, part);
  const t: V3 = [T[0] + off[0], T[1] + off[1], T[2] + off[2]];
  const d = rotY([0, 0, 1], yaw + az);
  const e = (el * Math.PI) / 180;
  const p: V3 = [t[0] + d[0] * dist * Math.cos(e), t[1] + dist * Math.sin(e), t[2] + d[2] * dist * Math.cos(e)];
  return { p, t, fov: (2 * Math.atan(36 / (2 * lens)) * 180) / Math.PI };
};

// ---------------------------------------------------------------- Gojo panel: Six Eyes, grin, the domain sign, hanging rain
const gojoPose: Pose = { ...poseOf("pockets_lean"), headYaw: 0.12, headPitch: 0.02, headRoll: -0.06 };
const GojoPanel: React.FC<{ w: number; h: number; wide: boolean }> = ({ w, h, wide }) => {
  const yaw = wide ? 28 : 18;
  const cam = camAt(gojoPose, GOJO_E, yaw, "head", -14, 2, wide ? 1.0 : 1.05, 40, wide ? [0.04, -0.1, 0] : [0, -0.13, 0]);
  const head = partWorld(gojoPose, GOJO_E, [0, 0, 0], yaw, "head");
  return (
    <ThreeCanvas width={w} height={h} gl={{ alpha: true }}>
      <CamRig2 cam={cam} shake={0} t={0} />
      <LpsLights k={1.05} rim="#8FE0FF" />
      <ambientLight intensity={0.6} color="#B8C8FF" />
      <pointLight position={[head[0] + 0.6, head[1] + 0.3, head[2] + 0.8]} intensity={3} distance={4} color="#BFEFFF" />
      <pointLight position={[head[0] - 0.8, head[1] + 0.2, head[2] - 0.4]} intensity={6} distance={4} color="#FF4FA3" />
      <group rotation={[0, (yaw * Math.PI) / 180, 0]}>
        <LpsCharacter look={GOJO_E} pose={gojoPose} expr={{ ...EXPRESSIONS.gojo_grin, gaze: wide ? [0.55, 0.05] : [0.4, 0.5] }} />
      </group>
      {/* raindrops hanging on the Infinity shell */}
      {Array.from({ length: 110 }).map((_, i) => {
        const u = 0.05 + rnd(i) * 0.95;
        const th = rnd(i + 400) * Math.PI * 2;
        const s = Math.sqrt(1 - u * u);
        const R = 0.62;
        return (
          <mesh key={i} position={[head[0] + s * Math.cos(th) * R, head[1] - 0.25 + u * R, head[2] + s * Math.sin(th) * R]} scale={[1, 1.6, 1]}>
            <sphereGeometry args={[0.0065, 8, 6]} />
            <meshStandardMaterial color="#CFEFFF" emissive="#8FE0FF" emissiveIntensity={0.9} roughness={0.05} transparent opacity={0.75} />
          </mesh>
        );
      })}
    </ThreeCanvas>
  );
};

// ---------------------------------------------------------------- Light panel: the Death Note held up, Ryuk looming behind
const lightPose: Pose = {
  ...poseOf("stand_idle"),
  armR: { lift: 1.05, out: 0.45, elbow: 1.55, curl: 0.95, thumb: 0.8, twist: -0.2 },
  armL: { lift: 0.1, out: 0.15, elbow: 0.3, curl: 0.6 },
  headYaw: -0.15, headPitch: 0.06, headRoll: 0.05, spine: 0.04,
};
const ryukPose: Pose = { ...poseOf("ryuk_apple"), headPitch: 0.05, headYaw: 0.25 };
const LightPanel: React.FC<{ w: number; h: number; wide: boolean }> = ({ w, h, wide }) => {
  const yaw = wide ? -26 : -16;
  const cam = camAt(lightPose, LOOKS.light, yaw, "head", 10, 4, wide ? 1.05 : 1.15, 40, wide ? [-0.1, -0.1, 0] : [-0.08, -0.14, 0]);
  return (
    <ThreeCanvas width={w} height={h} gl={{ alpha: true }}>
      <CamRig2 cam={cam} shake={0} t={0} />
      <LpsLights k={1.0} rim="#FF3A4A" />
      <ambientLight intensity={0.45} color="#FFD8C8" />
      <pointLight position={[0.3, 1.9, 0.9]} intensity={3.2} distance={4} color="#FFE2C0" />
      <pointLight position={[-0.6, 1.8, -0.6]} intensity={7} distance={4} color="#FF2A3A" />
      <group rotation={[0, (yaw * Math.PI) / 180, 0]}>
        <LpsCharacter look={LOOKS.light} pose={lightPose} expr={{ ...EXPRESSIONS.kira_grin, gaze: wide ? [-0.55, -0.05] : [-0.4, -0.45] }} />
      </group>
      {(() => {
        const hnd = partWorld(lightPose, LOOKS.light, [0, 0, 0], yaw, "hand_r");
        const bp: V3 = [hnd[0], hnd[1] + 0.06, hnd[2] + 0.06];
        const ry = Math.atan2(cam.p[0] - bp[0], cam.p[2] - bp[2]);
        return <DeathNoteBook p={bp} rot={[0, ry, wide ? 0.12 : -0.1]} s={1.15} />;
      })()}
      <group position={[wide ? 0.95 : 0.7, -0.25, -0.95]} rotation={[0, ((wide ? -35 : -30) * Math.PI) / 180, 0]}>
        <LpsCharacter look={LOOKS.ryuk} pose={ryukPose} expr={EXPRESSIONS.ryuk_grin} props={{ R: "apple" }} />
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
      <svg width={s} height={s} viewBox="-110 -110 220 220" style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.55))" }}>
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
const Rain: React.FC = () => (
  <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(100deg, rgba(200,220,255,0.0) 0px, rgba(200,220,255,0.0) 22px, rgba(200,220,255,0.18) 23px, rgba(200,220,255,0.0) 25px)", opacity: 0.8 }} />
);

export const LpsThumbEp04: React.FC<{ wide?: boolean }> = ({ wide = false }) => {
  const W = wide ? 1280 : 1080;
  const H = wide ? 720 : 1920;
  // the seam: vertical layout splits top/bottom on a slant; wide splits left/right
  const gojoClip = wide ? "polygon(0 0, 56% 0, 44% 100%, 0 100%)" : "polygon(0 0, 100% 0, 100% 45%, 0 55%)";
  const lightClip = wide ? "polygon(56% 0, 100% 0, 100% 100%, 44% 100%)" : "polygon(0 55%, 100% 45%, 100% 100%, 0 100%)";
  // each panel's canvas covers just its half so the faces sit in the middle of their own side
  const gBox = wide ? { left: -W * 0.03, top: 0, w: W * 0.56, h: H } : { left: 0, top: 0, w: W, h: H * 0.56 };
  const lBox = wide ? { left: W * 0.47, top: 0, w: W * 0.56, h: H } : { left: 0, top: H * 0.44, w: W, h: H * 0.56 };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {/* Gojo side: neon night */}
      <AbsoluteFill style={{ clipPath: gojoClip, background: "radial-gradient(ellipse at 45% 35%, #3A6AD8 0%, #1C2A6A 40%, #0A0E26 85%)" }}>
        {Array.from({ length: 14 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: rnd(i) * W, top: rnd(i + 3) * H * (wide ? 1 : 0.55), width: 40 + rnd(i + 5) * 90, height: 40 + rnd(i + 5) * 90, borderRadius: "50%", background: ["#FF4FA3", "#4FD8FF", "#FFE45C", "#9C6BFF"][i % 4], opacity: 0.22, filter: "blur(14px)" }} />
        ))}
        <Rain />
        <div style={{ position: "absolute", left: gBox.left, top: gBox.top, width: gBox.w, height: gBox.h }}>
          <GojoPanel w={Math.round(gBox.w)} h={Math.round(gBox.h)} wide={wide} />
        </div>
      </AbsoluteFill>
      {/* Light side: Kira red */}
      <AbsoluteFill style={{ clipPath: lightClip, background: "radial-gradient(ellipse at 55% 60%, #8A1420 0%, #3A0A12 45%, #0C0406 90%)" }}>
        <div style={{ position: "absolute", left: lBox.left, top: lBox.top, width: lBox.w, height: lBox.h }}>
          <LightPanel w={Math.round(lBox.w)} h={Math.round(lBox.h)} wide={wide} />
        </div>
      </AbsoluteFill>
      {/* seam */}
      <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
        {wide ? <line x1={W * 0.56} y1={0} x2={W * 0.44} y2={H} stroke="#FFF" strokeWidth={10} /> : <line x1={0} y1={H * 0.55} x2={W} y2={H * 0.45} stroke="#FFF" strokeWidth={14} />}
      </svg>
      <VsBurst x={wide ? W * 0.523 : W / 2} y={wide ? H * 0.31 : H / 2} s={wide ? 220 : 330} />
      {wide ? (
        <>
          <Tag text="GOJO" x={30} y={64} size={86} c="#FFFFFF" glow="#4FD8FF" rot={-3} />
          <Tag text="DEATH NOTE" x={W - 30} y={64} size={76} c="#FF3A4A" glow="#FF2A3A" align="right" rot={3} />
          <Tag text="SURVIVE THIS?" x={W / 2} y={H - 62} size={96} c="#FFE45C" glow="#000000" align="center" />
        </>
      ) : (
        <>
          <Tag text="SURVIVE THIS?" x={W / 2} y={108} size={150} c="#FFE45C" glow="#000000" align="center" />
          <Tag text="GOJO" x={40} y={H * 0.46} size={120} c="#FFFFFF" glow="#4FD8FF" rot={-5} />
          <Tag text="DEATH NOTE" x={W - 40} y={H * 0.555} size={104} c="#FF3A4A" glow="#FF2A3A" align="right" rot={-5} />
        </>
      )}
    </AbsoluteFill>
  );
};
