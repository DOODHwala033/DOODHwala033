import "@fontsource/inter/800.css";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { CamRig2 } from "../InkMan/ep/stage";
import { LpsCharacter, LpsHead, type Prop } from "./Character";
import { EXPRESSIONS, LOOKS, POSES, type Look, type Pose } from "./design";
import { poseOf } from "../LpsEp02/motion";
import { gripPose } from "./handkit";
import { LpsLights } from "./Lights";

// EP58 "Could Columbo Catch Hannibal Without Ever Meeting Him?" model sheet: full bodies + heads (hand kit grips applied).
export const SHEET58_W = 2800;
export const SHEET58_H = 1600;
const CAST: { look: Look; label: string; expr: string; yaw: number; pose?: Pose; prop?: Prop; propL?: Prop }[] = [
  { look: LOOKS.columbo, label: "COLUMBO", expr: "col_squint", yaw: 0.3, pose: gripPose(gripPose(poseOf("col_stand"), "R", "pen"), "L", "relaxed"), prop: "cigar" },
  { look: LOOKS.columbo, label: "COLUMBO · BACK", expr: "col_squint", yaw: 2.8, pose: poseOf("col_rain") },
  { look: LOOKS.columbo, label: "COLUMBO · THINKING", expr: "col_think", yaw: -0.35, pose: gripPose(gripPose(poseOf("col_think"), "L", "explain"), "R", "pen"), prop: "cigar" },
  { look: LOOKS.hannibal, label: "HANNIBAL", expr: "han_calm", yaw: -0.25, pose: gripPose(poseOf("han_toast"), "R", "pinch"), prop: "wineglass" },
  { look: LOOKS.hannibal, label: "HANNIBAL · BACK", expr: "han_calm", yaw: 2.9, pose: poseOf("han_stand") },
  { look: LOOKS.guest2, label: "GUEST · GOWN", expr: "guest_happy", yaw: 0.35, pose: gripPose(poseOf("guest_door"), "R", "explain") },
  { look: LOOKS.guest1, label: "GUEST · TAILS", expr: "guest_laugh", yaw: -0.3, pose: poseOf("cop_stand") },
  { look: LOOKS.guest4, label: "GUEST · GOWN", expr: "guest_happy", yaw: 0.2, pose: poseOf("cop_stand") },
];
const SP = 0.9;
const lab: React.CSSProperties = { position: "absolute", transform: "translateX(-50%)", fontFamily: "Inter", fontWeight: 800, fontSize: 24, letterSpacing: 2.5, color: "#2E3446", whiteSpace: "nowrap" };

export const LpsSheetEp58: React.FC = () => {
  const n = CAST.length;
  const x0 = (-(n - 1) * SP) / 2;
  return (
    <AbsoluteFill style={{ background: "#E9E6DF" }}>
      <div style={{ position: "absolute", left: 50, top: 34, fontFamily: "Inter", fontWeight: 800, fontSize: 44, color: "#1E2230" }}>
        EP58 · COULD COLUMBO CATCH HANNIBAL WITHOUT EVER MEETING HIM? · MODEL SHEET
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
