import "@fontsource/inter/800.css";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { CamRig2 } from "../InkMan/ep/stage";
import { LpsCharacter, LpsHead, type Prop } from "./Character";
import { EXPRESSIONS, LOOKS, POSES, type Look, type Pose } from "./design";
import { poseOf } from "../LpsEp02/motion";
import { gripPose } from "./handkit";
import { LpsLights } from "./Lights";

// EP59 "Could Light Win Without Losing His Humanity?" model sheet: full bodies + heads (hand kit grips applied).
export const SHEET59_W = 2800;
export const SHEET59_H = 1600;
const LIGHTK: Look = { ...LOOKS.light55, coat: "#22242C", top: "#22242C", sleeve: "#22242C", pants: "#1E2026", shoes: "#141416", tie: "#4A1A22" };
const MISARED: Look = { ...LOOKS.misa, iris: "#FF2A2A", irisRim: "#8A0000", eyeGlow: "#FF2020" };
const CAST: { look: Look; label: string; expr: string; yaw: number; pose?: Pose; prop?: Prop; propL?: Prop }[] = [
  { look: LOOKS.light55, label: "LIGHT · SCHOOL", expr: "light_calm", yaw: 0.25, pose: gripPose(poseOf("light_hold"), "L", "flat"), propL: "deathnote" },
  { look: LOOKS.light55, label: "LIGHT · BACK", expr: "light_calm", yaw: 2.9, pose: poseOf("light_watch") },
  { look: LIGHTK, label: "LIGHT · THE FALLEN GOD", expr: "light_beg", yaw: -0.3, pose: gripPose(poseOf("light_kneel"), "R", "open") },
  { look: LOOKS.ryuk, label: "RYUK", expr: "ryuk_grin", yaw: -0.2, pose: gripPose(poseOf("ryuk_apple"), "R", "cradle"), prop: "apple" },
  { look: LOOKS.misa, label: "MISA", expr: "misa_love", yaw: 0.3, pose: poseOf("misa_stand") },
  { look: MISARED, label: "MISA · SHINIGAMI EYES", expr: "misa_smile", yaw: -0.25, pose: poseOf("misa_stand") },
];
const SP = 1.05;
const lab: React.CSSProperties = { position: "absolute", transform: "translateX(-50%)", fontFamily: "Inter", fontWeight: 800, fontSize: 24, letterSpacing: 2.5, color: "#2E3446", whiteSpace: "nowrap" };

export const LpsSheetEp59: React.FC = () => {
  const n = CAST.length;
  const x0 = (-(n - 1) * SP) / 2;
  return (
    <AbsoluteFill style={{ background: "#E9E6DF" }}>
      <div style={{ position: "absolute", left: 50, top: 34, fontFamily: "Inter", fontWeight: 800, fontSize: 44, color: "#1E2230" }}>
        EP59 · COULD LIGHT WIN WITHOUT LOSING HIS HUMANITY? · MODEL SHEET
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
