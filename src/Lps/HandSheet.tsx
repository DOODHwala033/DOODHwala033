import "@fontsource/inter/800.css";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { CamRig2 } from "../InkMan/ep/stage";
import { LpsHand, type Prop } from "./Character";
import { LpsLights } from "./Lights";
import { grip, type Grip } from "./handkit";
import type { Arm } from "./design";

// hand kit test sheet: each grip close up, right hand, palm toward camera-left
export const HAND_W = 2400;
export const HAND_H = 700;
const ITEMS: { g: Grip; label: string; prop?: Prop }[] = [
  { g: "relaxed", label: "RELAXED" },
  { g: "explain", label: "EXPLAIN (JOHAN)" },
  { g: "lpinch", label: "L PINCH" },
  { g: "thumb", label: "THUMB TO LIPS" },
  { g: "pen", label: "PEN", prop: "pen" },
  { g: "power", label: "POWER (KNIFE)", prop: "knife" },
  { g: "flat", label: "FLAT (FILE)" },
  { g: "point", label: "POINT" },
];
const base: Arm = { lift: 0, out: 0, elbow: 0, curl: 0.3 };
export const HandSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#E9E6DF" }}>
    <ThreeCanvas width={HAND_W} height={HAND_H} shadows>
      <CamRig2 cam={{ p: [0, -0.06, 2.4], t: [0, -0.06, 0], fov: 15 }} shake={0} t={0} />
      <LpsLights k={1.2} rim="#9CC8FF" />
      {ITEMS.map((it, i) => (
        <group key={i} position={[(i - 3.5) * 0.22, 0.04, 0]} rotation={[0, -1.1, 0]} scale={[1.6, 1.6, 1.6]}>
          <LpsHand sx={-1} arm={grip(base, it.g)} skin="#F0D2B8" prop={it.prop} />
        </group>
      ))}
    </ThreeCanvas>
    {ITEMS.map((it, i) => (
      <div key={i} style={{ position: "absolute", left: HAND_W / 2 + (i - 3.5) * 290 - 140, width: 280, top: 620, textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 22, color: "#2E3446" }}>{it.label}</div>
    ))}
  </AbsoluteFill>
);
