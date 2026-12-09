import "@fontsource/inter/800.css";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { CamRig2 } from "../InkMan/ep/stage";
import { LpsCharacter, LpsHead, type Prop } from "./Character";
import { EXPRESSIONS, LOOKS, POSES, type Look, type Pose } from "./design";
import { poseOf } from "../LpsEp02/motion";
import { LpsLights } from "./Lights";

// EP55 "Could Batman Survive the Death Note?" model sheet: full bodies + heads.
export const SHEET55_W = 2800;
export const SHEET55_H = 1600;
const CAST: { look: Look; label: string; expr: string; yaw: number; pose?: Pose; prop?: Prop; propL?: Prop }[] = [
  { look: LOOKS.batman, label: "BATMAN · THE COWL", expr: "bat_stern", yaw: 0.25, pose: poseOf("bat_watch") },
  { look: LOOKS.alfred, label: "ALFRED · TAILCOAT + TRAY", expr: "alf_warm", yaw: -0.3, pose: poseOf("alf_tray"), prop: "tray" },
  { look: LOOKS.alfred, label: "ALFRED · BACK (TAILS)", expr: "alf_warm", yaw: 2.6, pose: poseOf("alf_stand") },
  { look: LOOKS.bruce, label: "BRUCE WAYNE · GALA", expr: "bruce_public", yaw: 0.2, pose: poseOf("bruce_gala"), prop: "flute" },
  { look: LOOKS.light55, label: "LIGHT · BLAZER + NOTE", expr: "light_smirk", yaw: -0.25, pose: poseOf("stand_idle"), prop: "deathnote" },
  { look: LOOKS.doctor, label: "DOCTOR", expr: "doc_grim", yaw: 0.25, pose: poseOf("doc_fold") },
];
const SP = 1.1;
const lab: React.CSSProperties = { position: "absolute", transform: "translateX(-50%)", fontFamily: "Inter", fontWeight: 800, fontSize: 24, letterSpacing: 2.5, color: "#2E3446", whiteSpace: "nowrap" };

export const LpsSheetEp55: React.FC = () => {
  const n = CAST.length;
  const x0 = (-(n - 1) * SP) / 2;
  return (
    <AbsoluteFill style={{ background: "#E9E6DF" }}>
      <div style={{ position: "absolute", left: 50, top: 34, fontFamily: "Inter", fontWeight: 800, fontSize: 44, color: "#1E2230" }}>
        EP55 · COULD BATMAN SURVIVE THE DEATH NOTE? · MODEL SHEET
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
