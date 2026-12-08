import "@fontsource/inter/800.css";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { CamRig2 } from "../InkMan/ep/stage";
import { LpsCharacter, LpsHead } from "./Character";
import { EXPRESSIONS, LOOKS, POSES, type Look } from "./design";
import { LpsLights } from "./Lights";

// LPS-EP03 "Could Doctor Doom Survive Gojo's Domain Expansion?" model sheet: full bodies + heads.
export const SHEET6_W = 2800;
export const SHEET6_H = 1600;
const WALTER_LAB: Look = { ...LOOKS.walter, top: "#F2C230", top2: "#E0B020", sleeve: "#F2C230", pants: "#F2C230", shoes: "#2A2A2A", cap: undefined, hood: "#F2C230", wear: "hazmat" as const };
const CAST: { look: Look; label: string; expr: string; yaw: number }[] = [
  { look: LOOKS.johan, label: "JOHAN · CALM", expr: "johan_calm", yaw: -0.25 },
  { look: LOOKS.johan, label: "JOHAN · THE STARE", expr: "johan_eerie", yaw: 0.15 },
  { look: LOOKS.walter, label: "HEISENBERG · GLARE", expr: "walter_glare", yaw: -0.2 },
  { look: WALTER_LAB, label: "WALTER · THE LAB", expr: "walter_smug", yaw: 0.2 },
  { look: LOOKS.henchman, label: "HENCHMAN · TURNED", expr: "hench_hollow", yaw: -0.2 },
  { look: { ...LOOKS.thug, wear: "jacket" }, label: "CARTEL RIVAL", expr: "thug_angry", yaw: 0.2 },
];
const SP = 1.0;
const lab: React.CSSProperties = { position: "absolute", transform: "translateX(-50%)", fontFamily: "Inter", fontWeight: 800, fontSize: 24, letterSpacing: 2.5, color: "#2E3446", whiteSpace: "nowrap" };

export const LpsSheetEp06: React.FC = () => {
  const n = CAST.length;
  const x0 = (-(n - 1) * SP) / 2;
  return (
    <AbsoluteFill style={{ background: "#E9E6DF" }}>
      <div style={{ position: "absolute", left: 50, top: 34, fontFamily: "Inter", fontWeight: 800, fontSize: 44, color: "#1E2230" }}>
        LPS-EP06 · COULD JOHAN LIEBERT OUTSMART WALTER WHITE? · MODEL SHEET
      </div>
      <div style={{ position: "absolute", left: 0, top: 110, width: 2800, height: 1000 }}>
        <ThreeCanvas width={2800} height={1000} shadows>
          <CamRig2 cam={{ p: [0, 1.0, 22], t: [0, 0.98, 0], fov: 6.2 }} shake={0} t={0} />
          <LpsLights k={1.1} rim="#9CC8FF" />
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[40, 20]} />
            <meshStandardMaterial color="#D9D5CC" />
          </mesh>
          {CAST.map((c, i) => (
            <group key={i} position={[x0 + i * SP, 0, 0]} rotation={[0, c.yaw, 0]}>
              <LpsCharacter look={c.look} pose={POSES.stand_idle} expr={EXPRESSIONS[c.expr] ?? { mouth: "none" }} />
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
