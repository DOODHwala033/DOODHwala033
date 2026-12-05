import "@fontsource/montserrat/800.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/800.css";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CamRig2 } from "../InkMan/ep/stage";
import { LpsCharacter } from "./Character";
import { CAPTION_YELLOW, EXPRESSIONS, LOOKS, mixPose, POSES, type Expr } from "./design";
import { LpsLights } from "./Lights";

// 5 s, 9:16 demo: a 360-degree turntable of Shikamaru under the calibrated rig
// (0-4 s), then one beat of body mechanics: anticipation -> 4-frame snap into
// the rat hand sign -> overshoot and settle, eyes opening for the only time.
export const LPS_TT_FRAMES = 150;
const TURN_END = 120;
const ANT = 122;
const SNAP = 130;

const lidBlink = (f: number, at: number) => {
  const d = f - at;
  if (d < -2 || d > 5) return 0;
  if (d <= 0) return (d + 2) / 2;
  if (d <= 2) return 1;
  return 1 - (d - 2) / 3;
};

export const LpsTurntable: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const yaw = (Math.PI * 2 * Math.min(f, TURN_END)) / TURN_END;
  const breathe = 0.5 + 0.5 * Math.sin((f / 45) * Math.PI);
  // pose: idle -> anticipation -> snap (spring overshoot)
  const antK = interpolate(f, [ANT, SNAP - 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const snapK = spring({ frame: f - (SNAP - 2), fps, config: { damping: 9, stiffness: 260, mass: 0.6 } });
  let pose = mixPose(POSES.stand_idle, POSES.seal_anticip, antK);
  if (f >= SNAP - 2) pose = mixPose(POSES.seal_anticip, POSES.seal_rat, snapK);
  pose = { ...pose, breathe, headYaw: (pose.headYaw ?? 0) + Math.sin(f / 30) * 0.03 * (f < TURN_END ? 1 : 0) };
  // expression: bored, two blinks, eyes open on the snap
  const base = f >= SNAP ? EXPRESSIONS.eyes_open_rare : EXPRESSIONS.default_bored;
  const bl = Math.max(lidBlink(f, 40), lidBlink(f, 96));
  const expr: Expr = { ...base, lidL: Math.max(base.lidL ?? 0, bl), lidR: Math.max(base.lidR ?? 0, bl) };
  // camera: slow 4% drift during the turn, push-in on the snap
  const push = interpolate(f, [SNAP - 2, SNAP + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dist = 4.6 - 0.15 * (f / TURN_END) * (f < TURN_END ? 1 : 1) - 1.1 * push;
  const camY = 1.2 + 0.18 * push;
  const tY = 0.98 + 0.28 * push;
  const deg = Math.round((yaw * 180) / Math.PI) % 360;
  const view = deg < 23 || deg > 337 ? "FRONT" : deg < 68 ? "3/4" : deg < 113 ? "SIDE" : deg < 158 ? "3/4 BACK" : deg < 203 ? "BACK" : deg < 248 ? "3/4 BACK" : deg < 293 ? "SIDE" : "3/4";
  const capK = spring({ frame: f - SNAP, fps, config: { damping: 12, stiffness: 220 } });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, #E2B07A 0%, #B07A52 30%, #3F5C66 66%, #1F3540 100%)" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ alpha: true }}>
        <CamRig2 cam={{ p: [0, camY, dist], t: [0, tY, 0], fov: 30 }} shake={0} t={0} />
        <LpsLights />
        {/* turntable plinth */}
        <mesh position={[0, -0.04, 0]} receiveShadow>
          <cylinderGeometry args={[0.62, 0.66, 0.08, 64]} />
          <meshStandardMaterial color="#5A5550" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.6, 64]} />
          <meshStandardMaterial color="#8C857C" roughness={0.6} />
        </mesh>
        <group rotation={[0, yaw, 0]}>
          <LpsCharacter look={LOOKS.shika} pose={pose} expr={expr} />
        </group>
      </ThreeCanvas>
      {/* overlays (outside the canvas) */}
      <div style={{ position: "absolute", left: 60, top: 90, fontFamily: "Inter", color: "#F4F6FA" }}>
        <div style={{ fontWeight: 800, fontSize: 64, letterSpacing: 2 }}>SHIKAMARU</div>
        <div style={{ fontWeight: 500, fontSize: 30, opacity: 0.8, marginTop: 6 }}>LPS-EP01 · turnaround 360°</div>
      </div>
      <div style={{ position: "absolute", right: 60, top: 100, fontFamily: "Inter", color: "#F4F6FA", textAlign: "right" }}>
        <div style={{ fontWeight: 800, fontSize: 56 }}>{f < TURN_END ? `${deg}°` : "360°"}</div>
        <div style={{ fontWeight: 500, fontSize: 28, opacity: 0.8 }}>{f < TURN_END ? view : "HAND SIGN"}</div>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 250, height: 8, background: "rgba(255,255,255,0.18)", borderRadius: 4 }}>
        <div style={{ width: `${(Math.min(f, TURN_END) / TURN_END) * 100}%`, height: "100%", background: CAPTION_YELLOW, borderRadius: 4 }} />
      </div>
      {f >= SNAP ? (
        <div
          style={{
            position: "absolute", left: 0, right: 0, top: height * 0.67 - 60, textAlign: "center",
            fontFamily: "Montserrat", fontWeight: 800, fontSize: 92, color: CAPTION_YELLOW,
            WebkitTextStroke: "12px #000", paintOrder: "stroke fill", transform: `scale(${0.7 + 0.3 * capK})`,
          }}
        >
          shadow possession
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
