import "@fontsource/inter/800.css";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { CamRig2 } from "../InkMan/ep/stage";
import { LpsCharacter, LpsHead, type Prop } from "./Character";
import { EXPRESSIONS, LOOKS, POSES, type Look, type Pose } from "./design";
import { poseOf } from "../LpsEp02/motion";
import { LpsLights } from "./Lights";

// EP54 "Could Patrick Jane Catch Dexter Without His Lab?" model sheet: full bodies + heads.
export const SHEET54_W = 2800;
export const SHEET54_H = 1600;
const CAST: { look: Look; label: string; expr: string; yaw: number; pose?: Pose; prop?: Prop }[] = [
  { look: LOOKS.jane, label: "PATRICK JANE · THREE-PIECE", expr: "jane_smirk", yaw: -0.25, pose: poseOf("jane_tea_stand"), prop: "teacup" },
  { look: LOOKS.jane, label: "JANE · BACK", expr: "jane_calm", yaw: 2.7 },
  { look: LOOKS.dexter, label: "DEXTER MORGAN", expr: "dex_smile", yaw: 0.2, pose: poseOf("dex_carry"), prop: "donutbox" },
  { look: LOOKS.dexter, label: "DEXTER · THE GLANCE", expr: "dex_glance", yaw: -0.35 },
  { look: LOOKS.detective, label: "DETECTIVE (WRONG MAN)", expr: "cop_hard", yaw: 0.2, pose: poseOf("cop_cuffed") },
];
const SP = 1.25;
const lab: React.CSSProperties = { position: "absolute", transform: "translateX(-50%)", fontFamily: "Inter", fontWeight: 800, fontSize: 24, letterSpacing: 2.5, color: "#2E3446", whiteSpace: "nowrap" };

export const LpsSheetEp54: React.FC = () => {
  const n = CAST.length;
  const x0 = (-(n - 1) * SP) / 2;
  return (
    <AbsoluteFill style={{ background: "#E9E6DF" }}>
      <div style={{ position: "absolute", left: 50, top: 34, fontFamily: "Inter", fontWeight: 800, fontSize: 44, color: "#1E2230" }}>
        EP54 · COULD PATRICK JANE CATCH DEXTER WITHOUT HIS LAB? · MODEL SHEET
      </div>
      <div style={{ position: "absolute", left: 0, top: 110, width: 2800, height: 1000 }}>
        <ThreeCanvas width={2800} height={1000} shadows>
          <CamRig2 cam={{ p: [0, 1.0, 22], t: [0, 0.98, 0], fov: 6.8 }} shake={0} t={0} />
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
