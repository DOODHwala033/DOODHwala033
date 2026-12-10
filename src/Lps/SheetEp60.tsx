import "@fontsource/inter/800.css";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { CamRig2 } from "../InkMan/ep/stage";
import { LpsCharacter, LpsHead, type Prop } from "./Character";
import { EXPRESSIONS, LOOKS, POSES, type Look, type Pose } from "./design";
import { poseOf } from "../LpsEp02/motion";
import { gripPose } from "./handkit";
import { LpsLights } from "./Lights";

// EP60 "Spider-Man's Deal With the Devil" model sheet: full bodies + heads (hand kit grips applied).
export const SHEET60_W = 2800;
export const SHEET60_H = 1600;
const MJWED: Look = { ...LOOKS.mj, wear: "gown", top: "#F6F2EA", top2: "#E8DCC4", sleeve: "#F6F2EA", pants: "#F6F2EA", shoes: "#F6F2EA" };
const PETERWED: Look = { ...LOOKS.peter, wear: "suit", coat: "#1E2028", top: "#F4F4F0", top2: "#F4F4F0", sleeve: "#1E2028", pants: "#1E2028", shoes: "#141416", tie: "#1E2028", shortSleeve: false, eyeBags: false };
const CAST: { look: Look; label: string; expr: string; yaw: number; pose?: Pose; prop?: Prop; propL?: Prop }[] = [
  { look: LOOKS.peter, label: "PETER · THE HUSBAND", expr: "peter_tired", yaw: 0.25, pose: poseOf("peter_stand") },
  { look: LOOKS.spidey, label: "PETER · THE SUIT", expr: "peter_numb", yaw: -0.2, pose: gripPose(poseOf("spidey_mask"), "R", "pinch"), prop: "spidermask" },
  { look: PETERWED, label: "PETER · WEDDING", expr: "peter_happy", yaw: 0.3, pose: poseOf("wed_hold") },
  { look: LOOKS.mj, label: "MARY JANE · THE WIFE", expr: "mj_calm", yaw: -0.25, pose: poseOf("mj_stand") },
  { look: MJWED, label: "MARY JANE · WEDDING", expr: "mj_love", yaw: 0.3, pose: poseOf("wed_hold") },
  { look: LOOKS.may, label: "AUNT MAY", expr: "may_smile", yaw: -0.2, pose: poseOf("mj_stand") },
  { look: LOOKS.mephisto, label: "MEPHISTO · THE DEVIL", expr: "meph_smile", yaw: 0.2, pose: gripPose(poseOf("meph_offer"), "R", "open") },
  { look: LOOKS.mephisto, label: "MEPHISTO · BACK", expr: "meph_calm", yaw: 2.9, pose: poseOf("meph_stand") },
];
const SP = 0.92;
const lab: React.CSSProperties = { position: "absolute", transform: "translateX(-50%)", fontFamily: "Inter", fontWeight: 800, fontSize: 24, letterSpacing: 2.5, color: "#2E3446", whiteSpace: "nowrap" };

export const LpsSheetEp60: React.FC = () => {
  const n = CAST.length;
  const x0 = (-(n - 1) * SP) / 2;
  return (
    <AbsoluteFill style={{ background: "#E9E6DF" }}>
      <div style={{ position: "absolute", left: 50, top: 34, fontFamily: "Inter", fontWeight: 800, fontSize: 44, color: "#1E2230" }}>
        EP60 · SPIDER-MAN'S DEAL WITH THE DEVIL · MODEL SHEET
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
              <LpsCharacter look={c.look} pose={c.pose ?? POSES.stand_idle} expr={EXPRESSIONS[c.expr] ?? { mouth: "none" }} props={{ ...(c.prop ? { R: c.prop } : {}), ...(c.propL ? { L: c.propL } : {}) }} />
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
