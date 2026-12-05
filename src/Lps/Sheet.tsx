import "@fontsource/inter/500.css";
import "@fontsource/inter/800.css";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { CamRig2 } from "../InkMan/ep/stage";
import { LpsCharacter, LpsHead } from "./Character";
import { CAPTION_YELLOW, EXPRESSIONS, H, HEAD_H, LOOKS, POSES } from "./design";
import { LpsLights } from "./Lights";

// LPS-EP01 model sheet: Shikamaru turnaround (front / 3/4 / side / back) with
// head-unit guides, the villain pair, a face library row, palette and notes.
export const SHEET_W = 2400;
export const SHEET_H = 1500;
const A = { x: 0, y: 130, w: 1500, h: 860 };
const B = { x: 1500, y: 130, w: 900, h: 860 };
const C = { x: 0, y: 1010, w: 2400, h: 300 };
const FOV = 8;
const ortho = (visH: number) => visH / 2 / Math.tan(((FOV / 2) * Math.PI) / 180);
const VIS_A = 2.14; // metres visible vertically in panel A/B
const TY_A = 0.98;
const toPxA = (y: number) => A.y + (1 - (y - (TY_A - VIS_A / 2)) / VIS_A) * A.h;
const VIS_C = 0.4;

const TURN = [
  { label: "FRONT", yaw: 0 },
  { label: "3/4", yaw: -Math.PI / 4 },
  { label: "SIDE", yaw: -Math.PI / 2 },
  { label: "BACK", yaw: Math.PI },
];
const SPACING_A = 0.92;
const FACES: { label: string; look: keyof typeof LOOKS; expr: string; masked?: boolean }[] = [
  { label: "BORED (default, lids 55%)", look: "shika", expr: "default_bored" },
  { label: "SMIRK", look: "shika", expr: "smirk" },
  { label: "TCH", look: "shika", expr: "tch" },
  { label: "YAWN", look: "shika", expr: "yawn" },
  { label: "EYES OPEN (S38 only)", look: "shika", expr: "eyes_open_rare" },
  { label: "ONE EYE (S35)", look: "shika", expr: "sleepy_one_eye" },
  { label: "FOLLOWER · UNMASKED", look: "follower", expr: "nervous" },
  { label: "RED JOHN · REVEAL (S39)", look: "redjohn", expr: "frozen_shock" },
];
const SPACING_C = 0.41;
const SW: [string, string][] = [
  ["skin", LOOKS.shika.skin], ["hair", LOOKS.shika.hair], ["vest", LOOKS.shika.top], ["pockets", LOOKS.shika.top2],
  ["shirt/pants", LOOKS.shika.sleeve], ["sandals", LOOKS.shika.shoes], ["nose tip", LOOKS.shika.nose], ["silhouette", LOOKS.redjohn.top],
  ["hoodie", LOOKS.follower.top], ["jeans", LOOKS.follower.pants], ["smiley red", "#B3171F"], ["caption", CAPTION_YELLOW],
];
const lab: React.CSSProperties = { position: "absolute", transform: "translateX(-50%)", fontFamily: "Inter", fontWeight: 800, fontSize: 22, letterSpacing: 3, color: "#2E3446", whiteSpace: "nowrap" };

export const LpsSheet: React.FC = () => {
  const dA = ortho(VIS_A);
  const dC = ortho(VIS_C);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #EEF1F6 0%, #DCE2EC 100%)" }}>
      <div style={{ position: "absolute", left: 40, top: 28, fontFamily: "Inter", color: "#1E2230" }}>
        <div style={{ fontWeight: 800, fontSize: 52, letterSpacing: 1 }}>LPS-EP01 · CHARACTER SHEET</div>
        <div style={{ fontWeight: 500, fontSize: 24, color: "#596079", marginTop: 4 }}>
          “Could Shikamaru Catch Red John?” · Low Poly Stick-style · smooth-shaded low-poly silhouettes · 6.6 heads tall, neck ≈ 0.65 head
        </div>
      </div>
      {/* head-unit guides behind panel A */}
      {Array.from({ length: 8 }).map((_, i) => {
        const y = Math.min(H, i * HEAD_H);
        return (
          <div key={i} style={{ position: "absolute", left: 30, width: A.w - 30, top: toPxA(y), borderTop: `2px ${i === 0 ? "solid" : "dashed"} rgba(60,70,100,${i === 0 ? 0.45 : 0.22})` }}>
            <span style={{ position: "absolute", left: 0, top: -26, fontFamily: "Inter", fontWeight: 800, fontSize: 18, color: "#7A829C" }}>{i === 7 ? "6.6" : i}</span>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: A.x, top: A.y, width: A.w, height: A.h }}>
        <ThreeCanvas width={A.w} height={A.h} shadows gl={{ alpha: true }}>
          <CamRig2 cam={{ p: [0, TY_A + 0.05, dA], t: [0, TY_A, 0], fov: FOV }} shake={0} t={0} />
          <LpsLights shadows={false} />
          {TURN.map((v, i) => (
            <group key={v.label} position={[(i - 1.5) * SPACING_A, 0, 0]} rotation={[0, v.yaw, 0]}>
              <LpsCharacter look={LOOKS.shika} pose={POSES.stand_idle} expr={EXPRESSIONS.default_bored} />
            </group>
          ))}
        </ThreeCanvas>
      </div>
      {TURN.map((v, i) => (
        <div key={v.label} style={{ ...lab, left: A.x + A.w / 2 + ((i - 1.5) * SPACING_A * A.h) / VIS_A, top: A.y + A.h - 6 }}>{v.label}</div>
      ))}
      <div style={{ position: "absolute", left: B.x, top: B.y, width: B.w, height: B.h, borderLeft: "2px solid rgba(60,70,100,0.15)" }}>
        <ThreeCanvas width={B.w} height={B.h} shadows gl={{ alpha: true }}>
          <CamRig2 cam={{ p: [0, TY_A + 0.05, dA], t: [0, TY_A, 0], fov: FOV }} shake={0} t={0} />
          <LpsLights shadows={false} />
          <group position={[-0.42, 0, 0]} rotation={[0, 0.25, 0]}>
            <LpsCharacter look={LOOKS.redjohn} pose={POSES.rj_props} expr={{ mouth: "none" }} props={{ L: "bucket", R: "brush" }} />
          </group>
          <group position={[0.45, 0, 0]} rotation={[0, -0.35, 0]}>
            <LpsCharacter look={LOOKS.follower} pose={POSES.follower_knife} expr={EXPRESSIONS.nervous} masked props={{ R: "knife" }} />
          </group>
        </ThreeCanvas>
      </div>
      <div style={{ ...lab, left: B.x + B.w / 2 - (0.42 * B.h) / VIS_A, top: B.y + B.h - 6 }}>RED JOHN · SILHOUETTE</div>
      <div style={{ ...lab, left: B.x + B.w / 2 + (0.45 * B.h) / VIS_A, top: B.y + B.h - 6 }}>FOLLOWER · MASKED</div>
      {/* face library */}
      <div style={{ position: "absolute", left: C.x, top: C.y, width: C.w, height: C.h, background: "rgba(255,255,255,0.45)", borderTop: "2px solid rgba(60,70,100,0.12)" }}>
        <ThreeCanvas width={C.w} height={C.h} gl={{ alpha: true }}>
          <CamRig2 cam={{ p: [0, 0.01, dC], t: [0, 0.0, 0], fov: FOV }} shake={0} t={0} />
          <LpsLights shadows={false} />
          {FACES.map((x, i) => (
            <group key={x.label} position={[(i - 3.5) * SPACING_C, 0.01, 0]} rotation={[0, x.look === "redjohn" ? 0 : -0.12, 0]}>
              <LpsHead look={LOOKS[x.look]} expr={EXPRESSIONS[x.expr]} masked={x.masked} />
            </group>
          ))}
        </ThreeCanvas>
      </div>
      {FACES.map((x, i) => (
        <div key={x.label} style={{ ...lab, fontSize: 16, letterSpacing: 1.5, left: C.w / 2 + ((i - 3.5) * SPACING_C * C.h) / VIS_C, top: C.y + C.h - 30 }}>{x.label}</div>
      ))}
      {/* palette + notes */}
      <div style={{ position: "absolute", left: 40, top: 1330, display: "flex", flexWrap: "wrap", gap: 14, width: 1250 }}>
        {SW.map(([n, c]) => (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "Inter", fontWeight: 500, fontSize: 18, color: "#3A4058", width: 190 }}>
            <span style={{ width: 34, height: 34, borderRadius: 8, background: c, border: "2px solid rgba(0,0,0,0.15)" }} />
            {n} <span style={{ color: "#8A90A6" }}>{c}</span>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 1330, top: 1330, width: 1030, fontFamily: "Inter", fontWeight: 500, fontSize: 19, lineHeight: 1.45, color: "#3A4058" }}>
        <b>Construction:</b> egg head (×1.16 tall), thin tube neck, high boxy shoulders, long tube arms, mitten hands with 4 sausage fingers + thumb.
        Face: tall oval eyes with thick black rims, thick straight lid line, dot pupil + glint, raised 3D brows, pink-tipped nose bump. No outlines.
        <br />
        <b>Lighting (measured on 23 frames):</b> frame L* ≈ 41 median, shadows lifted (p5 ≈ 12), highlights under clip (p95 ≈ 82), saturation ≈ 0.31, warm key + cool rim.
      </div>
    </AbsoluteFill>
  );
};
