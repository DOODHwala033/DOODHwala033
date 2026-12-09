import "@fontsource/inter/800.css";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { CamRig2 } from "../InkMan/ep/stage";
import { LpsCharacter, LpsHead, type Prop } from "./Character";
import { EXPRESSIONS, LOOKS, POSES, type Look, type Pose } from "./design";
import { LpsLights } from "./Lights";

// EP53 "Could Doctor Doom Beat Mahoraga Without Magic?" model sheet: full bodies + heads.
export const SHEET53_W = 2800;
export const SHEET53_H = 1600;
const STRIDE: Pose = { ...POSES.stand_idle, legL: { lift: 0.55, out: 0.06, knee: 0.35 }, legR: { lift: -0.35, out: 0.06, knee: 0.15 } };
const CAST: { look: Look; label: string; expr: string; yaw: number; pose?: Pose; prop?: Prop }[] = [
  { look: LOOKS.doom53, label: "DOOM · ARMOUR + TUNIC", expr: "doom_still", yaw: -0.25 },
  { look: LOOKS.doom53, label: "DOOM · CLOAK IN MOTION", expr: "doom_still", yaw: 2.6, pose: { ...STRIDE, cape: [0.35, 0.5, 0.65, 0.8] } },
  { look: LOOKS.mahoraga, label: "MAHORAGA", expr: "maho_idle", yaw: 0.15 },
  { look: LOOKS.mahoraga, label: "MAHORAGA · STRIDE", expr: "maho_roar", yaw: -0.7, pose: { ...STRIDE, wheel: Math.PI / 8 } },
  { look: LOOKS.tsmaster, label: "TEN SHADOWS MASTER", expr: "default_bored", yaw: 0.2 },
];
const SP = 1.25;
const lab: React.CSSProperties = { position: "absolute", transform: "translateX(-50%)", fontFamily: "Inter", fontWeight: 800, fontSize: 24, letterSpacing: 2.5, color: "#2E3446", whiteSpace: "nowrap" };

export const LpsSheetEp53: React.FC = () => {
  const n = CAST.length;
  const x0 = (-(n - 1) * SP) / 2;
  return (
    <AbsoluteFill style={{ background: "#E9E6DF" }}>
      <div style={{ position: "absolute", left: 50, top: 34, fontFamily: "Inter", fontWeight: 800, fontSize: 44, color: "#1E2230" }}>
        EP53 · COULD DOCTOR DOOM BEAT MAHORAGA WITHOUT MAGIC? · MODEL SHEET
      </div>
      <div style={{ position: "absolute", left: 0, top: 110, width: 2800, height: 1000 }}>
        <ThreeCanvas width={2800} height={1000} shadows>
          <CamRig2 cam={{ p: [0, 1.5, 24], t: [0, 1.45, 0], fov: 8.6 }} shake={0} t={0} />
          <LpsLights k={1.1} rim="#9CC8FF" />
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[40, 20]} />
            <meshStandardMaterial color="#D9D5CC" />
          </mesh>
          {CAST.map((c, i) => (
            <group key={i} position={[x0 + i * SP, 0, 0]} rotation={[0, c.yaw, 0]}>
              <LpsCharacter look={c.look} pose={c.pose ?? POSES.stand_idle} expr={EXPRESSIONS[c.expr] ?? { mouth: "none" }} props={c.prop ? { R: c.prop } : {}} />
            </group>
          ))}
        </ThreeCanvas>
        {CAST.map((c, i) => (
          <div key={i} style={{ ...lab, left: 1400 + ((x0 + i * SP) / (SP * n)) * 2800 * 0.97, top: 960 }}>{c.label}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, top: 1130, width: 2800, height: 440 }}>
        <ThreeCanvas width={2800} height={440}>
          <CamRig2 cam={{ p: [0, 0, 14], t: [0, 0, 0], fov: 3.3 }} shake={0} t={0} />
          <LpsLights k={1.1} rim="#9CC8FF" />
          {CAST.map((c, i) => (
            <group key={i} position={[(i - (n - 1) / 2) * 0.13 * 2.6, -0.01, 0]} rotation={[0, c.yaw * 0.6, 0]}>
              <LpsHead look={c.look} expr={EXPRESSIONS[c.expr] ?? { mouth: "none" }} />
            </group>
          ))}
        </ThreeCanvas>
      </div>
    </AbsoluteFill>
  );
};
