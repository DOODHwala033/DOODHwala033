import "@fontsource/inter/500.css";
import "@fontsource/inter/800.css";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { CamRig2 } from "../InkMan/ep/stage";
import { LpsCharacter, LpsHead } from "./Character";
import { CAPTION_YELLOW, EXPRESSIONS, H, HEAD_H, LOOKS, POSES, type CharId } from "./design";
import { LpsLights } from "./Lights";

// LPS-EP02 "Could L Catch Red John?" model sheet.
export const SHEET2_W = 2800;
export const SHEET2_H = 1600;
const FOV = 8;
const ortho = (visH: number) => visH / 2 / Math.tan(((FOV / 2) * Math.PI) / 180);
const VIS = 2.14;
const TY = 0.98;
const A = { x: 0, y: 130, w: 1220, h: 900 };
const B = { x: 1220, y: 130, w: 560, h: 900 };
const C = { x: 1780, y: 130, w: 1020, h: 900 };
const D = { x: 0, y: 1050, w: 2800, h: 290 };
const VIS_D = 0.4;
const toPx = (y: number) => A.y + (1 - (y - (TY - VIS / 2)) / VIS) * A.h;
const lab: React.CSSProperties = { position: "absolute", transform: "translateX(-50%)", fontFamily: "Inter", fontWeight: 800, fontSize: 21, letterSpacing: 2.5, color: "#2E3446", whiteSpace: "nowrap" };

const TURN = [
  { label: "FRONT", yaw: 0 },
  { label: "3/4", yaw: -Math.PI / 4 },
  { label: "SIDE", yaw: -Math.PI / 2 },
  { label: "BACK", yaw: Math.PI },
];
const SP_A = 0.68;
const CAST: { id: CharId; label: string; expr: string; yaw: number }[] = [
  { id: "cop", label: "FOLLOWER · COP", expr: "phone_smile", yaw: -0.2 },
  { id: "labtech", label: "FOLLOWER · LAB TECH", expr: "phone_smile", yaw: -0.1 },
  { id: "fbi", label: "FOLLOWER · FBI", expr: "default_bored", yaw: 0.1 },
  { id: "sheriff", label: "THE SHERIFF (REVEAL)", expr: "none", yaw: 0.2 },
];
const SP_C = 0.48;
const FACES: { label: string; id: CharId; expr: string }[] = [
  { label: "L · STARE (default)", id: "lawl", expr: "l_stare" },
  { label: "L · THINK", id: "lawl", expr: "l_think" },
  { label: "L · EAT", id: "lawl", expr: "l_eat" },
  { label: "L · ALERT (L9)", id: "lawl", expr: "l_alert" },
  { label: "L · TINY SMILE (L10)", id: "lawl", expr: "l_smile" },
  { label: "STUDENT · 2 A.M. GAG", id: "student", expr: "l_stare" },
  { label: "FOLLOWER · PHONE SMILE", id: "cop", expr: "phone_smile" },
  { label: "RED JOHN · SILHOUETTE", id: "redjohn", expr: "none" },
];
const SP_D = 0.4;
const SW: [string, string][] = [
  ["L skin", LOOKS.lawl.skin], ["L hair", LOOKS.lawl.hair], ["L shirt", LOOKS.lawl.top], ["L jeans", LOOKS.lawl.pants],
  ["cop", LOOKS.cop.top], ["lab coat", LOOKS.labtech.sleeve], ["lab scrubs", LOOKS.labtech.top], ["FBI suit", LOOKS.fbi.top],
  ["silhouette", LOOKS.sheriff.top], ["badge", "#E1B84A"], ["smiley red", "#B3171F"], ["caption", CAPTION_YELLOW],
];

const Chair: React.FC = () => (
  <group>
    <mesh position={[0, 0.47, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.26, 0.26, 0.06, 32]} />
      <meshStandardMaterial color="#3B3F4A" roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.23, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 0.42, 12]} />
      <meshStandardMaterial color="#9AA0AA" roughness={0.3} metalness={0.5} />
    </mesh>
    <mesh position={[0, 0.02, 0]}>
      <cylinderGeometry args={[0.24, 0.26, 0.04, 5]} />
      <meshStandardMaterial color="#2A2D35" roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.82, -0.25]} rotation={[0.12, 0, 0]} castShadow>
      <boxGeometry args={[0.44, 0.6, 0.06]} />
      <meshStandardMaterial color="#3B3F4A" roughness={0.5} />
    </mesh>
  </group>
);

export const LpsSheetEp02: React.FC = () => {
  const d = ortho(VIS);
  const dD = ortho(VIS_D);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #EEF1F6 0%, #DCE2EC 100%)" }}>
      <div style={{ position: "absolute", left: 40, top: 26, fontFamily: "Inter", color: "#1E2230" }}>
        <div style={{ fontWeight: 800, fontSize: 52 }}>LPS-EP02 · CHARACTER SHEET</div>
        <div style={{ fontWeight: 500, fontSize: 24, color: "#596079", marginTop: 4 }}>
          “Could L Catch Red John Without Leaving His Chair?” · L, the three followers, the sheriff reveal · same construction as EP01 (6.6 heads, tube neck, smooth low-poly)
        </div>
      </div>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 30, width: A.w - 30, top: toPx(Math.min(H, i * HEAD_H)), borderTop: `2px ${i ? "dashed" : "solid"} rgba(60,70,100,${i ? 0.2 : 0.45})` }}>
          <span style={{ position: "absolute", left: 0, top: -26, fontFamily: "Inter", fontWeight: 800, fontSize: 18, color: "#7A829C" }}>{i === 7 ? "6.6" : i}</span>
        </div>
      ))}
      <div style={{ position: "absolute", left: A.x, top: A.y, width: A.w, height: A.h }}>
        <ThreeCanvas width={A.w} height={A.h} gl={{ alpha: true }}>
          <CamRig2 cam={{ p: [0, TY + 0.05, d], t: [0, TY, 0], fov: FOV }} shake={0} t={0} />
          <LpsLights shadows={false} />
          {TURN.map((v, i) => (
            <group key={v.label} position={[(i - 1.5) * SP_A, 0, 0]} rotation={[0, v.yaw, 0]}>
              <LpsCharacter look={LOOKS.lawl} pose={{ ...POSES.slouch, spine: 0.22, headPitch: -0.1 }} expr={EXPRESSIONS.l_stare} />
            </group>
          ))}
        </ThreeCanvas>
      </div>
      {TURN.map((v, i) => (
        <div key={v.label} style={{ ...lab, left: A.w / 2 + ((i - 1.5) * SP_A * A.h) / VIS, top: A.y + A.h - 4 }}>{v.label}</div>
      ))}
      <div style={{ position: "absolute", left: B.x, top: B.y, width: B.w, height: B.h, borderLeft: "2px solid rgba(60,70,100,0.15)" }}>
        <ThreeCanvas width={B.w} height={B.h} gl={{ alpha: true }}>
          <CamRig2 cam={{ p: [0, TY + 0.05, d], t: [0, TY, 0], fov: FOV }} shake={0} t={0} />
          <LpsLights shadows={false} />
          <group position={[0, 0.02, 0]} rotation={[0, -0.75, 0]} scale={1.08}>
            <Chair />
            <LpsCharacter look={LOOKS.lawl} pose={POSES.crouch_eat} expr={EXPRESSIONS.l_eat} />
          </group>
        </ThreeCanvas>
      </div>
      <div style={{ ...lab, left: B.x + B.w / 2, top: B.y + 10 }}>THE CROUCH (feet on the seat)</div>
      <div style={{ ...lab, left: B.x + B.w / 2, top: B.y + B.h - 4, fontSize: 16 }}>3/4 · EATING CAKE</div>
      <div style={{ position: "absolute", left: C.x, top: C.y, width: C.w, height: C.h, borderLeft: "2px solid rgba(60,70,100,0.15)" }}>
        <ThreeCanvas width={C.w} height={C.h} gl={{ alpha: true }}>
          <CamRig2 cam={{ p: [0, TY + 0.05, d], t: [0, TY, 0], fov: FOV }} shake={0} t={0} />
          <LpsLights shadows={false} />
          {CAST.map((c, i) => (
            <group key={c.id} position={[(i - 1.5) * SP_C, 0, 0]} rotation={[0, c.yaw, 0]}>
              <LpsCharacter look={LOOKS[c.id]} pose={POSES.stand_idle} expr={EXPRESSIONS[c.expr] ?? { mouth: "none" }} />
            </group>
          ))}
        </ThreeCanvas>
      </div>
      {CAST.map((c, i) => (
        <div key={c.id} style={{ ...lab, fontSize: 15, letterSpacing: 1.2, left: C.x + C.w / 2 + ((i - 1.5) * SP_C * C.h) / VIS, top: C.y + C.h - 4 }}>{c.label}</div>
      ))}
      <div style={{ position: "absolute", left: D.x, top: D.y, width: D.w, height: D.h, background: "rgba(255,255,255,0.45)", borderTop: "2px solid rgba(60,70,100,0.12)" }}>
        <ThreeCanvas width={D.w} height={D.h} gl={{ alpha: true }}>
          <CamRig2 cam={{ p: [0, 0.01, dD], t: [0, 0, 0], fov: FOV }} shake={0} t={0} />
          <LpsLights shadows={false} />
          {FACES.map((x, i) => (
            <group key={x.label} position={[(i - 3.5) * SP_D, 0.0, 0]} rotation={[0, x.id === "redjohn" ? 0 : -0.12, 0]}>
              <LpsHead look={LOOKS[x.id]} expr={EXPRESSIONS[x.expr] ?? { mouth: "none" }} />
            </group>
          ))}
        </ThreeCanvas>
      </div>
      {FACES.map((x, i) => (
        <div key={x.label} style={{ ...lab, fontSize: 15, letterSpacing: 1.2, left: D.w / 2 + ((i - 3.5) * SP_D * D.h) / VIS_D, top: D.y + D.h - 28 }}>{x.label}</div>
      ))}
      <div style={{ position: "absolute", left: 40, top: 1370, display: "flex", flexWrap: "wrap", gap: 14, width: 1300 }}>
        {SW.map(([n, c]) => (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "Inter", fontWeight: 500, fontSize: 18, color: "#3A4058", width: 200 }}>
            <span style={{ width: 34, height: 34, borderRadius: 8, background: c, border: "2px solid rgba(0,0,0,0.15)" }} />
            {n} <span style={{ color: "#8A90A6" }}>{c}</span>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 1400, top: 1370, width: 1360, fontFamily: "Inter", fontWeight: 500, fontSize: 19, lineHeight: 1.45, color: "#3A4058" }}>
        <b>L:</b> pale, messy cone hair, round unblinking eyes (lids ~6%, small pupils) with grey insomnia rings, white long-sleeve shirt, faded jeans, barefoot, permanent slouch.
        Signature: crouched on the chair with his feet on the seat, cake in his hand, thumb to his lip when thinking. He never stands up in the episode.
        <br />
        <b>Red John / the sheriff:</b> the channel’s faceless black silhouette; the badge is the only lit detail at the reveal. <b>Followers:</b> ordinary uniforms; the tell is a tiny smiley on each phone.
      </div>
    </AbsoluteFill>
  );
};
