// LPS-EP01 characters in Three.js (React Three Fiber, inside <ThreeCanvas>).
// Low-poly SILHOUETTE + smooth shading (frame study): egg head, long thin tube
// neck, high narrow shoulders, long tube arms, mitten hands with 4 sausage
// fingers + thumb. FK groups: a limb points down (-Y); character faces +Z.
import { useMemo } from "react";
import { AdditiveBlending, BackSide, CanvasTexture, FrontSide, Quaternion, RepeatWrapping, SRGBColorSpace, Vector3 } from "three";
import {
  EGG_Y, FOREARM, HEAD_CY, HEAD_R, HIP_X, HIP_Y, NECK_BASE, SHIN, SHOULDER_X, SHOULDER_Y, THIGH, UPPER_ARM,
  type Arm, type Expr, type Leg, type Look, type Pose,
} from "./design";
import { CapeWear, ShoulderSlope, ElbowSleeve, ForeSleeve, KneeWear, ShinWear, SkirtWear, ThighWear, TorsoWear, underColours, UpperSleeve, WaistWear } from "./Wardrobe";
import { drawFace, drawIronMask, drawMask, drawSymbolMask, EYE_DU, EYE_V, FACE_PATCH, FW, NOSE_V, sph } from "./face";

type V3 = [number, number, number];
const shadeHex = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0");
  return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`;
};
const M: React.FC<{ c: string; r?: number; e?: string; ei?: number }> = ({ c, r = 0.62, e, ei = 0 }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={0} emissive={e ?? "#000000"} emissiveIntensity={ei} />
);
const Cap: React.FC<{ r: number; len: number; c: string; p?: V3; rot?: V3; s?: V3; rough?: number }> = ({ r, len, c, p = [0, 0, 0], rot = [0, 0, 0], s = [1, 1, 1], rough }) => (
  <mesh position={p} rotation={rot} scale={s} castShadow receiveShadow>
    <capsuleGeometry args={[r, len, 8, 16]} />
    <M c={c} r={rough} />
  </mesh>
);
const Ball: React.FC<{ r: number; c: string; p?: V3; s?: V3; rough?: number }> = ({ r, c, p = [0, 0, 0], s = [1, 1, 1], rough }) => (
  <mesh position={p} scale={s} castShadow receiveShadow>
    <sphereGeometry args={[r, 24, 16]} />
    <M c={c} r={rough} />
  </mesh>
);
const Box: React.FC<{ s: V3; c: string; p?: V3; rot?: V3; rough?: number }> = ({ s, c, p = [0, 0, 0], rot = [0, 0, 0], rough }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={s} />
    <M c={c} r={rough} />
  </mesh>
);
const Cyl: React.FC<{ r: number; r2?: number; h: number; c: string; p?: V3; rot?: V3; s?: V3; open?: boolean; rough?: number }> = ({ r, r2, h, c, p = [0, 0, 0], rot = [0, 0, 0], s = [1, 1, 1], open, rough }) => (
  <mesh position={p} rotation={rot} scale={s} castShadow receiveShadow>
    <cylinderGeometry args={[r, r2 ?? r, h, 24, 1, open]} />
    <M c={c} r={rough} />
  </mesh>
);
const Ring: React.FC<{ r: number; t: number; c: string; p?: V3; rot?: V3; s?: V3 }> = ({ r, t, c, p = [0, 0, 0], rot = [Math.PI / 2, 0, 0], s = [1, 1, 1] }) => (
  <mesh position={p} rotation={rot} scale={s} castShadow>
    <torusGeometry args={[r, t, 10, 28]} />
    <M c={c} r={0.5} />
  </mesh>
);

// phone screen: the followers' tell, a tiny red smiley wallpaper (one shared texture)
let PHONE_TEX: CanvasTexture | null = null;
// EP60 the spider mask: red with a black web (radiating seams + concentric arcs around the eye line)
let MASK_TEX: CanvasTexture | null = null;
const maskTex = () => {
  if (MASK_TEX) return MASK_TEX;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#B81C26";
  g.fillRect(0, 0, 256, 128);
  g.strokeStyle = "#1A0A0C";
  g.lineWidth = 1.6;
  // the web's centre sits on the face (u = 0.25 is the front of a sphere's default UV)
  const cx = 64, cy = 58;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(a) * 200, cy + Math.sin(a) * 120);
    g.stroke();
  }
  for (let r = 8; r < 200; r += 11) {
    g.beginPath();
    for (let k = 0; k <= 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const rr = r * (k % 2 ? 0.93 : 1);
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.6;
      if (k) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.stroke();
  }
  MASK_TEX = new CanvasTexture(c);
  MASK_TEX.wrapS = RepeatWrapping;
  return MASK_TEX;
};
const phoneTex = () => {
  if (PHONE_TEX) return PHONE_TEX;
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#1B2030";
  g.fillRect(0, 0, 64, 128);
  g.strokeStyle = "#E0283A";
  g.fillStyle = "#E0283A";
  g.lineWidth = 4;
  g.beginPath();
  g.arc(32, 62, 18, 0, Math.PI * 2);
  g.stroke();
  g.fillRect(24, 52, 4, 7);
  g.fillRect(36, 52, 4, 7);
  g.beginPath();
  g.arc(32, 64, 10, 0.2 * Math.PI, 0.8 * Math.PI);
  g.stroke();
  PHONE_TEX = new CanvasTexture(c);
  PHONE_TEX.colorSpace = SRGBColorSpace;
  return PHONE_TEX;
};

// the Death Note cover: black, with the title in pale gothic-ish serif (one shared texture)
let NOTE_TEX: CanvasTexture | null = null;
const noteTex = () => {
  if (NOTE_TEX) return NOTE_TEX;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 360;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0C0C10";
  g.fillRect(0, 0, 256, 360);
  g.fillStyle = "#E8E8EC";
  g.font = "italic 700 44px Georgia, serif";
  g.textAlign = "center";
  g.fillText("DEATH", 128, 150);
  g.fillText("NOTE", 128, 200);
  NOTE_TEX = new CanvasTexture(c);
  NOTE_TEX.colorSpace = SRGBColorSpace;
  return NOTE_TEX;
};

/** A free-standing Death Note (cover facing +Z) for thumbnails and inserts. */
export const DeathNoteBook: React.FC<{ p: V3; rot?: V3; s?: number }> = ({ p, rot = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={rot} scale={s}>
    <Box s={[0.16, 0.22, 0.018]} c="#0C0C10" rough={0.5} />
    <mesh position={[0, 0, 0.0095]}>
      <planeGeometry args={[0.155, 0.215]} />
      <meshStandardMaterial map={noteTex()} roughness={0.5} emissive="#FFFFFF" emissiveIntensity={0.05} emissiveMap={noteTex()} />
    </mesh>
  </group>
);

// ---------------------------------------------------------------- hands
export type Prop = "bucket" | "brush" | "knife" | "phone" | "cake" | "pen" | "apple" | "gun" | "deathnote" | "flask" | "photo" | "rifle" | "collar" | "teacup" | "donutbox" | "vial" | "cuffs" | "tray" | "teapot" | "handset" | "flute" | "sugar" | "file" | "letter" | "cigar" | "wineglass" | "card" | "ring" | "ringpalm" | "spidermask" | undefined;
// ---------------------------------------------------------------- the hand (hand kit, EP56)
// Three phalanges per finger with knuckle balls (no gaps when bent), real proportions (middle longest, pinky short),
// a natural curl cascade (proximal joint < middle joint > tip), fingers fanning with `spread`, a two-segment thumb
// that swings across the palm with `thumbOp`, fingernails on bare hands, wrist flexion toward the palm, and held props
// that lag the hand's motion (`sway`, computed from the spring velocity in the episode).
const FINGERS = [
  { z: 0.026, len: 1.0 },
  { z: 0.009, len: 1.08 },
  { z: -0.008, len: 1.0 },
  { z: -0.024, len: 0.8 },
];
const CASCADE = [-0.05, 0, 0.05, 0.1];
const nailOf = (skin: string) => {
  const n = parseInt(skin.slice(1), 16);
  const f = (v: number) => Math.min(255, Math.round(v * 1.06 + 18));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("")}`;
};
export const LpsHand: React.FC<{ sx: number; arm: Arm; skin: string; prop?: Prop; gloved?: boolean }> = ({ sx, arm, skin, prop, gloved }) => {
  const base = arm.curl;
  const fc = (i: number) => Math.min(1.05, Math.max(-0.12, arm.fingers?.[i] ?? base + CASCADE[i] * (0.4 + base)));
  const spread = arm.spread ?? 0.15 * (1 - base);
  const op = arm.thumbOp ?? 0.35 + (arm.thumb ?? 0) * 0.3;
  const tc = arm.thumb ?? 0;
  const nail = nailOf(skin);
  const showNails = !gloved; // bare skin only (gloves and gauntlets have none)
  return (
    <group rotation={[arm.wrist ?? 0, 0, -sx * (arm.wristFlex ?? 0)]}>
      {/* palm: a flattened rounded block, a soft thenar pad at the thumb root, a knuckle ridge */}
      <mesh position={[0, -0.044, 0]} scale={[0.56, 1, 1.12]} castShadow>
        <capsuleGeometry args={[0.03, 0.034, 6, 14]} />
        <M c={skin} />
      </mesh>
      <mesh position={[-sx * 0.006, -0.042, 0.02]} scale={[0.55, 0.9, 0.7]} castShadow>
        <sphereGeometry args={[0.02, 12, 10]} />
        <M c={skin} />
      </mesh>
      {FINGERS.map(({ z, len }, i) => {
        const c = fc(i);
        const fan = (i - 1.5) * spread * 0.2 * (1 - Math.max(0, c) * 0.6);
        const L1 = 0.024 * len;
        const L2 = 0.016 * len;
        const L3 = 0.013 * len;
        return (
          <group key={i} position={[0, -0.076, z]} rotation={[fan, 0, -sx * c * 1.35]}>
            <Ball r={0.0108} c={skin} />
            <Cap r={0.0104} len={L1} c={skin} p={[0, -L1 / 2 - 0.004, 0]} />
            <group position={[0, -L1 - 0.008, 0]} rotation={[0, 0, -sx * c * 1.6]}>
              <Ball r={0.0101} c={skin} />
              <Cap r={0.0098} len={L2} c={skin} p={[0, -L2 / 2 - 0.003, 0]} />
              <group position={[0, -L2 - 0.006, 0]} rotation={[0, 0, -sx * c * 1.05]}>
                <Ball r={0.0094} c={skin} />
                <Cap r={0.009} len={L3} c={skin} p={[0, -L3 / 2 - 0.002, 0]} />
                {showNails ? (
                  <mesh position={[sx * 0.0072, -L3 * 0.75, 0]} scale={[0.32, 0.85, 0.85]}>
                    <sphereGeometry args={[0.0085, 10, 8]} />
                    <meshStandardMaterial color={nail} roughness={0.25} />
                  </mesh>
                ) : null}
              </group>
            </group>
          </group>
        );
      })}
      {/* thumb: metacarpal swings across the palm (opposition), two phalanges curl toward the fingers */}
      <group position={[-sx * 0.012, -0.026, 0.026]} rotation={[-0.55 + op * 0.75, 0, -sx * (0.15 + op * 0.75)]}>
        <Ball r={0.0122} c={skin} />
        <Cap r={0.0118} len={0.02} c={skin} p={[0, -0.014, 0]} />
        <group position={[0, -0.03, 0]} rotation={[0, 0, -sx * tc * 0.8]}>
          <Ball r={0.0112} c={skin} />
          <Cap r={0.0108} len={0.016} c={skin} p={[0, -0.011, 0]} />
          <group position={[0, -0.022, 0]} rotation={[0, 0, -sx * tc * 0.7]}>
            <Ball r={0.0104} c={skin} />
            <Cap r={0.01} len={0.012} c={skin} p={[0, -0.008, 0]} />
            {showNails ? (
              <mesh position={[sx * 0.0075, -0.012, 0]} scale={[0.32, 0.8, 0.9]}>
                <sphereGeometry args={[0.009, 10, 8]} />
                <meshStandardMaterial color={nail} roughness={0.25} />
              </mesh>
            ) : null}
          </group>
        </group>
      </group>
      {/* held props lag the hand's motion (inertia) */}
      <group rotation={[arm.sway ?? 0, 0, 0]}>
      {prop === "bucket" ? (
        <group position={[0, -0.2, 0]}>
          <Ring r={0.055} t={0.004} c="#C9CED6" p={[0, 0.09, 0]} rot={[0, 0, 0]} s={[1, 0.9, 1]} />
          <Cyl r={0.06} r2={0.052} h={0.11} c="#EDEAE2" rough={0.4} />
          <Cyl r={0.061} h={0.03} c="#B3171F" p={[0, 0.045, 0]} rough={0.4} />
        </group>
      ) : null}
      {prop === "brush" ? (
        <group position={[-sx * 0.005, -0.09, 0.0]} rotation={[0.25, 0, 0]}>
          <Cyl r={0.008} h={0.26} c="#C8A06A" p={[0, -0.02, 0]} />
          <Box s={[0.022, 0.05, 0.014]} c="#B3171F" p={[0, -0.17, 0]} />
        </group>
      ) : null}
      {prop === "phone" ? (
        <group position={[-sx * 0.022, -0.075, 0.012]} rotation={[0.2, 0, 0]}>
          <Box s={[0.012, 0.13, 0.068]} c="#15171C" rough={0.3} />
          <mesh position={[-sx * 0.0068, 0, 0]} rotation={[0, -sx * Math.PI / 2, 0]}>
            <planeGeometry args={[0.06, 0.118]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#FFF4E0" emissiveIntensity={0.9} map={phoneTex()} />
          </mesh>
        </group>
      ) : null}
      {prop === "cake" ? (
        <group position={[-sx * 0.03, -0.07, 0.03]} rotation={[0, 0, -sx * 0.3]} scale={1.6}>
          <mesh rotation={[0, Math.PI / 6, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 0.05, 3, 1, false, 0, Math.PI / 2.2]} />
            <meshStandardMaterial color="#F6EDE3" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.03, 0.02]} castShadow>
            <sphereGeometry args={[0.014, 10, 8]} />
            <meshStandardMaterial color="#D8243A" roughness={0.4} />
          </mesh>
        </group>
      ) : null}
      {prop === "flask" ? (
        // Walter's homemade charge: a round flask of glowing green, a cork and a rag fuse
        <group position={[-sx * 0.035, -0.12, 0.02]}>
          <mesh>
            <sphereGeometry args={[0.05, 20, 14]} />
            <meshStandardMaterial color="#DDEFFF" transparent opacity={0.35} roughness={0.05} />
          </mesh>
          <mesh scale={0.88}>
            <sphereGeometry args={[0.05, 16, 12, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65]} />
            <meshStandardMaterial color="#5CFF7A" emissive="#2EE05A" emissiveIntensity={1.2} toneMapped={false} />
          </mesh>
          <Cyl r={0.014} h={0.05} c="#DDEFFF" p={[0, 0.07, 0]} rough={0.05} />
          <Cyl r={0.016} h={0.02} c="#8A6A44" p={[0, 0.1, 0]} />
          <Box s={[0.012, 0.05, 0.008]} c="#E8E0CC" p={[0.006, 0.13, 0]} rot={[0, 0, 0.4]} />
        </group>
      ) : null}
      {prop === "photo" ? (
        // the clue: a photo card held up between two fingers
        <group position={[-sx * 0.03, -0.11, 0.04]} rotation={[0, sx * 0.6, 0]}>
          <Box s={[0.1, 0.075, 0.003]} c="#F4F2EC" rough={0.4} />
          <Box s={[0.088, 0.06, 0.001]} c="#3A4250" p={[0, 0.002, 0.002]} rough={0.4} />
          {/* a pale blurred figure in the print; the face hidden under a black redaction bar */}
          <Box s={[0.016, 0.03, 0.001]} c="#C8C4BC" p={[0, -0.006, 0.0032]} rough={0.6} />
          <Box s={[0.03, 0.012, 0.001]} c="#050505" p={[0, 0.016, 0.0036]} rough={0.6} />
        </group>
      ) : null}
      {prop === "deathnote" ? (
        // held by the spine, cover facing out from the palm
        <group position={[-sx * 0.04, -0.14, 0.02]} rotation={[0, sx * Math.PI / 2, 0]}>
          <Box s={[0.16, 0.22, 0.018]} c="#0C0C10" rough={0.5} />
          <mesh position={[0, 0, 0.0095]}>
            <planeGeometry args={[0.155, 0.215]} />
            <meshStandardMaterial map={noteTex()} roughness={0.5} />
          </mesh>
        </group>
      ) : null}
      {prop === "pen" ? (
        <group position={[-sx * 0.012, -0.085, 0.02]} rotation={[0.9, 0, 0]}>
          <Cyl r={0.006} h={0.14} c="#15151A" rough={0.3} />
          <Cyl r={0.0065} h={0.02} c="#C9CED6" p={[0, 0.06, 0]} rough={0.2} />
        </group>
      ) : null}
      {prop === "apple" ? (
        <group position={[-sx * 0.03, -0.1, 0.03]}>
          <Ball r={0.042} c="#C8102E" s={[1, 0.92, 1]} rough={0.35} />
          <Cyl r={0.004} h={0.025} c="#4A3020" p={[0, 0.045, 0]} />
        </group>
      ) : null}
      {prop === "gun" ? (
        <group position={[-sx * 0.01, -0.08, 0.03]} rotation={[-1.45, 0, 0]}>
          <Box s={[0.028, 0.08, 0.035]} c="#1E1F24" p={[0, 0, 0]} rough={0.4} />
          <Box s={[0.026, 0.035, 0.15]} c="#2A2C32" p={[0, 0.045, 0.05]} rough={0.3} />
        </group>
      ) : null}
      {prop === "rifle" ? (
        // carbine: grip in the hand, stock back along the forearm, barrel + magazine forward
        <group position={[-sx * 0.01, -0.08, 0.03]} rotation={[-1.5, 0, 0]}>
          <Box s={[0.03, 0.07, 0.04]} c="#1A1B20" rough={0.4} />
          <Box s={[0.036, 0.055, 0.42]} c="#24262C" p={[0, 0.05, 0.08]} rough={0.35} />
          <Cyl r={0.009} h={0.2} c="#111214" p={[0, 0.06, 0.38]} rot={[Math.PI / 2, 0, 0]} rough={0.3} />
          <Box s={[0.026, 0.1, 0.035]} c="#1A1B20" p={[0, -0.03, 0.14]} rot={[0.25, 0, 0]} rough={0.4} />
          <Box s={[0.03, 0.06, 0.16]} c="#1A1B20" p={[0, 0.03, -0.2]} rough={0.4} />
          <Box s={[0.02, 0.025, 0.06]} c="#0E0F12" p={[0, 0.09, 0.08]} rough={0.3} />
        </group>
      ) : null}
      {prop === "collar" ? (
        // cryogenic stasis collar, open, frost-blue core light
        <group position={[-sx * 0.01, -0.09, 0.04]} rotation={[0.3, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.06, 0.014, 10, 28, Math.PI * 1.6]} />
            <meshStandardMaterial color="#B9C4D0" roughness={0.25} metalness={0.8} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.06, 0.006, 8, 28, Math.PI * 1.6]} />
            <meshStandardMaterial color="#7FE3FF" emissive="#5FD6FF" emissiveIntensity={1.4} />
          </mesh>
        </group>
      ) : null}
      {prop === "teacup" ? (
        // Jane's tea: white china cup with a handle, on its saucer
        <group position={[-sx * 0.02, -0.07, 0.07]}>
          <Cyl r={0.055} r2={0.05} h={0.008} c="#F4F2EC" rough={0.25} />
          <Cyl r={0.032} r2={0.024} h={0.05} c="#F4F2EC" p={[0, 0.03, 0]} rough={0.25} />
          <Cyl r={0.029} h={0.004} c="#8A5A2A" p={[0, 0.052, 0]} rough={0.2} />
          <Ring r={0.012} t={0.004} c="#F4F2EC" p={[sx * 0.036, 0.032, 0]} rot={[0, 0, 0]} />
        </group>
      ) : null}
      {prop === "teapot" ? (
        // china teapot held by the handle, tilted to pour
        <group position={[-sx * 0.05, -0.12, 0.06]} rotation={[0, 0, sx * 0.5]}>
          <mesh castShadow scale={[1, 0.85, 1]}><sphereGeometry args={[0.065, 20, 14]} /><meshStandardMaterial color="#F4F2EC" roughness={0.25} /></mesh>
          <Cyl r={0.012} r2={0.022} h={0.08} c="#F4F2EC" p={[sx * 0.075, 0.012, 0]} rot={[0, 0, sx * 0.9]} rough={0.25} />
          <Cyl r={0.014} h={0.02} c="#C9A84A" p={[0, 0.06, 0]} rough={0.3} />
        </group>
      ) : null}
      {prop === "handset" ? (
        // the manor's old landline handset: earpiece at the ear, mouthpiece at the jaw, a coiled cord trailing down
        <group position={[-sx * 0.02, -0.08, 0.02]} rotation={[0.2, 0, 0]}>
          <Box s={[0.035, 0.17, 0.035]} c="#121214" p={[0, 0, 0]} rough={0.35} />
          <Box s={[0.045, 0.05, 0.05]} c="#121214" p={[0, 0.09, 0.012]} rot={[0.5, 0, 0]} rough={0.35} />
          <Box s={[0.045, 0.05, 0.05]} c="#121214" p={[0, -0.09, 0.012]} rot={[-0.5, 0, 0]} rough={0.35} />
          {Array.from({ length: 8 }).map((_, i) => (
            <mesh key={i} position={[0, -0.12 - i * 0.022, -0.01]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.01, 0.003, 6, 12]} />
              <meshStandardMaterial color="#121214" roughness={0.4} />
            </mesh>
          ))}
        </group>
      ) : null}
      {prop === "sugar" ? (
        // a single sugar cube held up between thumb and index (L's pinch)
        <mesh position={[-sx * 0.012, -0.112, 0.03]} rotation={[0.3, 0.4, 0.2]} castShadow>
          <boxGeometry args={[0.016, 0.016, 0.016]} />
          <meshStandardMaterial color="#F8F6F0" roughness={0.95} />
        </mesh>
      ) : null}
      {prop === "letter" ? (
        // a folded letter held at a corner (pinch): cream paper, faint ruled ink lines
        <group position={[-sx * 0.03, -0.13, 0.05]} rotation={[0.2, sx * 0.5, 0.1]}>
          <Box s={[0.15, 0.2, 0.002]} c="#EFE8D6" rough={0.9} />
          {Array.from({ length: 7 }).map((_, i) => <Box key={i} s={[0.1, 0.003, 0.001]} c="#3A3A44" p={[0, 0.06 - i * 0.02, 0.0016]} rough={0.9} />)}
        </group>
      ) : null}
      {prop === "cigar" ? (
        // EP58 Columbo's cigar: held between the index and middle finger, a smouldering tip with a grey ash cap
        <group position={[-sx * 0.006, -0.075, 0.03]} rotation={[1.35, 0, sx * 0.25]}>
          <Cyl r={0.0085} h={0.13} c="#6A4426" rough={0.85} />
          <Cyl r={0.0088} h={0.012} c="#B8862A" p={[0, -0.035, 0]} rough={0.4} />
          <Cyl r={0.008} h={0.012} c="#9A9690" p={[0, 0.07, 0]} rough={0.95} />
          <mesh position={[0, 0.077, 0]}><sphereGeometry args={[0.0075, 10, 8]} /><meshBasicMaterial color="#FF6A20" /></mesh>
        </group>
      ) : null}
      {prop === "wineglass" ? (
        // EP58 a red-wine glass held at the stem: foot, stem, a round bowl with the wine level inside
        <group position={[-sx * 0.02, -0.06, 0.03]}>
          <Cyl r={0.0035} h={0.08} c="#E8F4F8" p={[0, -0.02, 0]} rough={0.05} />
          <Cyl r={0.026} h={0.003} c="#E8F4F8" p={[0, -0.06, 0]} rough={0.05} />
          <mesh position={[0, 0.06, 0]}><sphereGeometry args={[0.036, 18, 12, 0, Math.PI * 2, Math.PI * 0.18, Math.PI * 0.82]} /><meshStandardMaterial color="#F4FAFF" transparent opacity={0.28} roughness={0.03} side={2} /></mesh>
          <mesh position={[0, 0.05, 0]}><sphereGeometry args={[0.031, 16, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} /><meshStandardMaterial color="#5A0A14" roughness={0.15} /></mesh>
        </group>
      ) : null}
      {prop === "card" ? (
        // EP58 the invitation: a thick cream card with a gold edge, held in a pinch
        <group position={[-sx * 0.03, -0.1, 0.05]} rotation={[-0.3, 0, 0]}>
          <Box s={[0.13, 0.18, 0.004]} c="#C9A040" p={[0, 0, 0]} rough={0.3} />
          <Box s={[0.12, 0.17, 0.006]} c="#F2E8D2" p={[0, 0, 0]} rough={0.8} />
        </group>
      ) : null}
      {prop === "ring" ? (
        // EP60 the wedding ring: one plain gold band pinched between thumb and index
        <mesh position={[-sx * 0.012, -0.108, 0.034]} rotation={[0.2, 0.5, 0]} castShadow>
          <torusGeometry args={[0.0115, 0.0032, 10, 32]} />
          <meshStandardMaterial color="#E8B848" metalness={0.95} roughness={0.18} />
        </mesh>
      ) : null}
      {prop === "ringpalm" ? (
        // EP60 the ring resting flat in an open palm (closing fingers cover it)
        <mesh position={[sx * 0.004, -0.07, 0.04]} rotation={[0, 0, 0]} castShadow>
          <torusGeometry args={[0.0115, 0.0032, 10, 32]} />
          <meshStandardMaterial color="#E8B848" metalness={0.95} roughness={0.18} />
        </mesh>
      ) : null}
      {prop === "spidermask" ? (
        // EP60 the spider mask held by its crown: an empty red head shell with the black web and two white lenses
        <group position={[-sx * 0.015, -0.2, 0.03]} rotation={[0.15, sx * 0.4, 0]}>
          <mesh scale={[1, 1.18, 0.95]} castShadow>
            <sphereGeometry args={[0.1, 32, 20]} />
            <meshStandardMaterial color="#FFFFFF" map={maskTex()} roughness={0.55} />
          </mesh>
          {[-1, 1].map((e) => (
            <group key={e} position={[e * 0.04, 0.02, 0.085]} rotation={[0, e * 0.45, e * -0.5]}>
              <mesh scale={[1, 1.5, 0.35]}><sphereGeometry args={[0.024, 14, 10]} /><meshStandardMaterial color="#141416" roughness={0.4} /></mesh>
              <mesh position={[0, 0, 0.004]} scale={[0.82, 1.32, 0.35]}><sphereGeometry args={[0.024, 14, 10]} /><meshStandardMaterial color="#F4F6F8" roughness={0.2} /></mesh>
            </group>
          ))}
        </group>
      ) : null}
      {prop === "flute" ? (
        // a champagne flute held at the stem
        <group position={[-sx * 0.02, -0.06, 0.03]}>
          <Cyl r={0.003} h={0.08} c="#E8F4F8" p={[0, -0.02, 0]} rough={0.05} />
          <Cyl r={0.022} h={0.003} c="#E8F4F8" p={[0, -0.06, 0]} rough={0.05} />
          <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.022, 0.012, 0.11, 16, 1, true]} /><meshStandardMaterial color="#F2E6B0" transparent opacity={0.5} roughness={0.05} side={2} /></mesh>
        </group>
      ) : null}
      {prop === "donutbox" ? (
        // a dozen glazed donuts in an open pink box, carried flat
        <group position={[-sx * 0.12, -0.08, 0.14]} rotation={[-1.15, 0, 0]}>
          <Box s={[0.36, 0.06, 0.26]} c="#F2C8D4" p={[0, 0, 0]} rough={0.7} />
          <Box s={[0.36, 0.12, 0.01]} c="#F2C8D4" p={[0, 0.05, -0.15]} rot={[-0.75, 0, 0]} rough={0.7} />
          {[-0.12, 0, 0.12].flatMap((x) =>
            [-0.06, 0.06].map((z) => (
              <mesh key={`${x}${z}`} position={[x, 0.04, z]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.035, 0.018, 8, 16]} />
                <meshStandardMaterial color={["#E8A860", "#7A4A2A", "#F2D8E0"][Math.round((x + 0.12) / 0.12)]} roughness={0.5} />
              </mesh>
            )),
          )}
        </group>
      ) : null}
      {prop === "vial" ? (
        <group position={[-sx * 0.01, -0.08, 0.03]} rotation={[0.2, 0, 0]}>
          <Cyl r={0.009} h={0.08} c="#E8F0F4" rough={0.05} />
          <Cyl r={0.0075} h={0.05} c="#8A0A14" p={[0, -0.012, 0]} rough={0.2} />
          <Cyl r={0.011} h={0.014} c="#3A4A5A" p={[0, 0.045, 0]} />
        </group>
      ) : null}
      {prop === "knife" ? (
        <group position={[0, -0.09, 0.0]} rotation={[-1.2, 0, 0]}>
          <Cyl r={0.012} h={0.09} c="#2B2B2B" />
          <Box s={[0.006, 0.15, 0.03]} c="#D0D5DC" p={[0, -0.12, 0]} rough={0.2} />
        </group>
      ) : null}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- limbs
const ArmChain: React.FC<{ sx: number; arm: Arm; look: Look; prop?: Prop; plate?: boolean }> = ({ sx, arm, look, prop, plate }) => {
  const sl = look.wear ? underColours(look).arm : look.sleeve;
  return (
  <group position={[sx * SHOULDER_X * (look.bulk ?? 1), SHOULDER_Y - HIP_Y, 0]} rotation={[-arm.lift, sx * (arm.twist ?? 0), sx * arm.out]} rotation-order="XZY" scale={[(look.bulk ?? 1) * (look.slim ? 0.86 : 1), look.armLen ?? 1, (look.bulk ?? 1) * (look.slim ? 0.86 : 1)]}>
    <Cap r={0.046} len={UPPER_ARM - 0.06} c={sl} p={[0, -UPPER_ARM / 2, 0]} />
    <UpperSleeve look={look} />
    {plate ? <Box s={[0.012, 0.07, 0.07]} c="#B8BEC7" p={[sx * 0.036, -0.09, 0]} rough={0.3} /> : null}
    <group position={[0, -UPPER_ARM, 0]} rotation={[-arm.elbow, 0, 0]}>
      <Ball r={0.043} c={look.shortSleeve ? look.skin : sl} />
      <Cap r={0.041} len={FOREARM - 0.06} c={look.shortSleeve ? look.skin : sl} p={[0, -FOREARM / 2, 0]} />
      <ElbowSleeve look={look} arm={arm} />
      <ForeSleeve look={look} sx={sx} />
      {look.id === "shika" ? <Cyl r={0.044} h={0.035} c="#3A4258" p={[0, -FOREARM + 0.03, 0]} /> : null}
      <group position={[0, -FOREARM, 0]} scale={[look.slim ? 1.15 / 0.86 : 1.15, 1.15, look.slim ? 1.15 / 0.86 : 1.15]}>
        <LpsHand sx={sx} arm={arm} skin={look.glove ?? look.skin} prop={prop} gloved={!!look.glove || !!look.silhouette} />
      </group>
    </group>
  </group>
  );
};

const LegChain: React.FC<{ sx: number; leg: Leg; look: Look }> = ({ sx, leg, look }) => {
  const lc = look.wear ? underColours(look).leg : look.pants;
  return (
  <group position={[sx * HIP_X * (look.bulk ?? 1), 0, 0]} rotation={[-leg.lift, 0, sx * leg.out]} scale={[look.bulk ?? 1, 1, look.bulk ?? 1]}>
    <Cap r={0.066} len={THIGH - 0.08} c={lc} p={[0, -THIGH / 2, 0]} />
    <ThighWear look={look} sx={sx} />
    <group position={[0, -THIGH, 0]} rotation={[leg.knee, 0, 0]}>
      <Ball r={0.058} c={lc} />
      <Cap r={0.056} len={SHIN - 0.1} c={lc} p={[0, -SHIN / 2, 0]} />
      <KneeWear look={look} leg={leg} />
      <ShinWear look={look} />
      {look.id === "shika" ? (
        <group position={[0, -SHIN + 0.1, 0]}>
          <Cyl r={0.066} r2={0.061} h={0.14} c="#E8E6DF" />
        </group>
      ) : null}
      <group position={[0, -SHIN, 0]} rotation={[leg.foot ?? 0, 0, 0]}>
        {look.id === "shika" ? (
          <>
            <Box s={[0.085, 0.022, 0.2]} c={look.shoes} p={[0, -0.075, 0.045]} />
            <Box s={[0.08, 0.035, 0.02]} c={look.shoes} p={[0, -0.05, 0.08]} />
            <Ball r={0.03} c={look.skin} p={[0, -0.055, 0.115]} s={[1.2, 0.6, 0.9]} />
            <Cyl r={0.042} h={0.06} c={look.skin} p={[0, -0.04, 0]} />
          </>
        ) : look.barefoot ? (
          <>
            <Cyl r={0.042} h={0.06} c={look.skin} p={[0, -0.03, 0]} />
            <Ball r={0.05} c={look.skin} p={[0, -0.058, 0.04]} s={[0.95, 0.5, 1.7]} />
            {[-0.022, 0, 0.022].map((x) => (
              <Ball key={x} r={0.013} c={look.skin} p={[x, -0.066, 0.118]} />
            ))}
          </>
        ) : (
          <mesh position={[0, -0.03, 0.04]} scale={[0.85, 0.65, 1.6]} castShadow>
            <sphereGeometry args={[0.06, 20, 14]} />
            <M c={look.shoes} r={0.5} />
          </mesh>
        )}
      </group>
    </group>
  </group>
  );
};

// ---------------------------------------------------------------- head
const useCanvasTex = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = FW;
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return { g: c.getContext("2d")!, t };
  }, []);

// L's shaggy mop: [base direction on the head (x,y,z), tuft direction (x,y,z), length, radius].
// Bangs fall over the forehead to the brow line, side and back tufts fall down and out,
// a few short crown tufts stick up: messy, not spiky.
const MESSY: [number, number, number, number, number, number, number, number][] = [
  [0, 0.72, 0.7, 0, -0.55, 0.45, 0.1, 0.042], [0.32, 0.7, 0.64, 0.25, -0.6, 0.4, 0.095, 0.04], [-0.32, 0.7, 0.64, -0.25, -0.6, 0.4, 0.095, 0.04],
  [0.6, 0.62, 0.48, 0.55, -0.6, 0.3, 0.09, 0.04], [-0.6, 0.62, 0.48, -0.55, -0.6, 0.3, 0.09, 0.04],
  [0.88, 0.4, 0.05, 0.75, -0.65, 0.0, 0.09, 0.04], [-0.88, 0.4, 0.05, -0.75, -0.65, 0.0, 0.09, 0.04],
  [0.72, 0.35, -0.6, 0.6, -0.6, -0.5, 0.09, 0.042], [-0.72, 0.35, -0.6, -0.6, -0.6, -0.5, 0.09, 0.042], [0, 0.35, -0.94, 0, -0.55, -0.85, 0.1, 0.045],
  [0.2, 0.97, 0.1, 0.35, 0.85, 0.3, 0.06, 0.03], [-0.25, 0.95, -0.2, -0.45, 0.8, -0.3, 0.06, 0.03], [0.15, 0.85, -0.5, 0.2, 0.6, -0.8, 0.065, 0.032],
];

// Gojo's crest: tufts rooted around the crown, all pointing UP and slightly out (the blindfold pushes it up).
const SPIKY: [number, number, number, number, number, number, number, number][] = [
  [0, 1, 0.1, 0, 1, 0.08, 0.17, 0.05], [0.35, 0.9, 0.25, 0.3, 1, 0.2, 0.15, 0.045], [-0.35, 0.9, 0.25, -0.3, 1, 0.2, 0.15, 0.045],
  [0.6, 0.75, 0.0, 0.55, 0.9, 0.0, 0.14, 0.045], [-0.6, 0.75, 0.0, -0.55, 0.9, 0.0, 0.14, 0.045],
  [0.4, 0.8, -0.45, 0.35, 0.9, -0.4, 0.14, 0.048], [-0.4, 0.8, -0.45, -0.35, 0.9, -0.4, 0.14, 0.048], [0, 0.75, -0.65, 0, 0.8, -0.6, 0.14, 0.05],
  [0.15, 0.85, 0.5, 0.2, 0.9, 0.55, 0.12, 0.04], [-0.15, 0.85, 0.5, -0.2, 0.9, 0.55, 0.12, 0.04], [0, 0.8, 0.6, 0, 0.75, 0.7, 0.11, 0.04],
  [0.8, 0.45, 0.2, 0.9, 0.5, 0.15, 0.1, 0.04], [-0.8, 0.45, 0.2, -0.9, 0.5, 0.15, 0.1, 0.04], [0.75, 0.45, -0.4, 0.8, 0.45, -0.4, 0.1, 0.042], [-0.75, 0.45, -0.4, -0.8, 0.45, -0.4, 0.1, 0.042],
];

// Johan's fringe: flat locks from the crown sweeping across the forehead to one side, plus tidy side locks.
const NEAT: [number, number, number, number, number, number, number, number][] = [
  [-0.25, 0.85, 0.45, 0.55, -0.35, 0.75, 0.13, 0.035], [0.0, 0.85, 0.5, 0.6, -0.4, 0.7, 0.13, 0.035], [0.25, 0.82, 0.5, 0.65, -0.5, 0.6, 0.12, 0.032],
  [-0.45, 0.78, 0.4, 0.4, -0.45, 0.8, 0.12, 0.032], [0.45, 0.75, 0.45, 0.5, -0.7, 0.45, 0.1, 0.03],
];

// a slightly darker/lighter strand tone for curls (hex in, hex out)
const shade2 = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * 0.82)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("")}`;
};
// Alfred's silver tray, carried level across both palms (body-mounted at the hands' height so it never tilts):
// teapot, cup + saucer, milk jug, sugar bowl
const TrayProp: React.FC = () => (
        <group>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.2, 0.2, 0.012, 40]} />
            <meshStandardMaterial color="#D8DADE" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.008, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.2, 0.008, 8, 48]} />
            <meshStandardMaterial color="#E8EAEE" metalness={0.95} roughness={0.15} />
          </mesh>
          <group position={[0.06, 0.06, -0.03]}>
            <mesh castShadow scale={[1, 0.85, 1]}><sphereGeometry args={[0.06, 20, 14]} /><meshStandardMaterial color="#F4F2EC" roughness={0.25} /></mesh>
            <Cyl r={0.012} r2={0.02} h={0.07} c="#F4F2EC" p={[0.07, 0.01, 0]} rot={[0, 0, -0.9]} rough={0.25} />
            <mesh position={[-0.065, 0.005, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.025, 0.007, 8, 16, Math.PI]} /><meshStandardMaterial color="#F4F2EC" roughness={0.25} /></mesh>
            <Cyl r={0.012} h={0.02} c="#C9A84A" p={[0, 0.055, 0]} rough={0.3} />
          </group>
          <group position={[-0.08, 0.012, 0.06]}>
            <Cyl r={0.05} r2={0.045} h={0.006} c="#F4F2EC" rough={0.25} />
            <Cyl r={0.03} r2={0.024} h={0.04} c="#F4F2EC" p={[0, 0.024, 0]} rough={0.25} />
            <Cyl r={0.027} h={0.002} c="#8A5A2A" p={[0, 0.04, 0]} rough={0.2} />
          </group>
          <Cyl r={0.022} r2={0.018} h={0.045} c="#E8EAEE" p={[-0.1, 0.03, -0.08]} rough={0.2} />
          <Cyl r={0.026} h={0.03} c="#E8EAEE" p={[0.12, 0.022, 0.09]} rough={0.2} />
        </group>
);
// ---------------------------------------------------------------- the case file (EP56): a thick manila folder held open in
// both hands; sheets turn around the spine with a curl (the outer half lags), the cover slams shut at the end.
// Page fronts carry the evidence photos; the backs are typed report pages.
const grain = (g: CanvasRenderingContext2D, W: number, H: number, n = 1800) => {
  for (let i = 0; i < n; i++) {
    const v = Math.sin(i * 91.7) * 43758.5;
    const r = v - Math.floor(v);
    g.fillStyle = `rgba(${r > 0.5 ? "255,255,255" : "0,0,0"},${0.04 + r * 0.06})`;
    g.fillRect((Math.sin(i * 12.3) * 0.5 + 0.5) * W, (Math.sin(i * 7.9) * 0.5 + 0.5) * H, 2, 2);
  }
};
const typed = (g: CanvasRenderingContext2D, x: number, y: number, w: number, rows: number, seed = 1) => {
  g.fillStyle = "rgba(30,30,36,0.75)";
  for (let r = 0; r < rows; r++) {
    const v = Math.sin((r + seed) * 51.3) * 43758.5;
    g.fillRect(x, y + r * 16, w * (0.55 + (v - Math.floor(v)) * 0.45), 5);
  }
};
const photo = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, draw: () => void) => {
  g.save();
  g.fillStyle = "#F4F2EA";
  g.fillRect(x - 6, y - 6, w + 12, h + 12);
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  draw();
  grain(g, x + w, y + h, 600);
  g.restore();
  g.fillStyle = "rgba(160,150,130,0.6)";
  g.fillRect(x + w * 0.3, y - 14, w * 0.4, 16); // tape
};
const PAGE_DRAW: ((g: CanvasRenderingContext2D) => void)[] = [
  // 0: the profile sheet: a soft portrait (blond, parted hair) + typed lines
  (g) => {
    photo(g, 30, 40, 150, 190, () => {
      g.fillStyle = "#7A7A78";
      g.fillRect(30, 40, 150, 190);
      g.fillStyle = "#C8C8C4";
      g.beginPath();
      g.ellipse(105, 130, 42, 52, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#E8E8E0";
      g.beginPath();
      g.ellipse(105, 92, 46, 24, 0, Math.PI, 0);
      g.fill();
      g.fillStyle = "#2A2A2C";
      g.fillRect(55, 190, 100, 40);
    });
    typed(g, 200, 50, 100, 10, 2);
    typed(g, 30, 260, 270, 8, 5);
  },
  // 1: the burned orphanage: a black shell of a building, empty windows, smoke
  (g) => {
    photo(g, 25, 30, 270, 180, () => {
      const gr = g.createLinearGradient(0, 30, 0, 210);
      gr.addColorStop(0, "#9A9A96");
      gr.addColorStop(1, "#5A5A58");
      g.fillStyle = gr;
      g.fillRect(25, 30, 270, 180);
      g.fillStyle = "#1A1A1A";
      g.fillRect(60, 100, 200, 110);
      g.beginPath();
      g.moveTo(50, 104);
      g.lineTo(160, 60);
      g.lineTo(270, 104);
      g.fill();
      g.fillStyle = "#6A6A68";
      for (let i = 0; i < 6; i++) g.fillRect(75 + i * 30, 125, 16, 26);
      g.fillStyle = "rgba(40,40,40,0.5)";
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.arc(150 + i * 14, 50 - i * 6, 18 + i * 4, 0, Math.PI * 2);
        g.fill();
      }
    });
    typed(g, 30, 240, 260, 9, 7);
  },
  // 2: the plaque: "511" on a stone gatepost, an iron gate
  (g) => {
    photo(g, 25, 30, 270, 180, () => {
      g.fillStyle = "#8A8A86";
      g.fillRect(25, 30, 270, 180);
      g.fillStyle = "#5A5A56";
      g.fillRect(40, 50, 90, 160);
      g.fillStyle = "#D8D4C8";
      g.fillRect(55, 90, 60, 40);
      g.fillStyle = "#2A2A28";
      g.font = "800 26px Georgia, serif";
      g.fillText("511", 62, 120);
      g.strokeStyle = "#2A2A28";
      g.lineWidth = 4;
      for (let i = 0; i < 9; i++) {
        g.beginPath();
        g.moveTo(150 + i * 16, 210);
        g.lineTo(150 + i * 16, 70);
        g.stroke();
      }
    });
    typed(g, 30, 240, 260, 9, 9);
  },
  // 3: his sister: two small children side by side (an old print, faded)
  (g) => {
    photo(g, 40, 30, 240, 190, () => {
      g.fillStyle = "#A8A49A";
      g.fillRect(40, 30, 240, 190);
      for (const [x, girl] of [[120, false], [200, true]] as [number, boolean][]) {
        g.fillStyle = "#3A3A38";
        g.fillRect(x - 26, 140, 52, 80);
        g.fillStyle = "#E4E0D4";
        g.beginPath();
        g.ellipse(x, 110, 24, 28, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#F0ECDC";
        g.beginPath();
        g.ellipse(x, 92, 27, girl ? 22 : 15, 0, Math.PI, 0);
        g.fill();
        if (girl) g.fillRect(x - 27, 92, 10, 34);
      }
    });
    typed(g, 30, 250, 260, 8, 11);
  },
  // 4: the record: typed lines, one name line circled in red (the real name; left illegible)
  (g) => {
    typed(g, 30, 40, 270, 6, 13);
    g.fillStyle = "#1A1A20";
    g.fillRect(40, 160, 200, 9);
    g.strokeStyle = "#C81A24";
    g.lineWidth = 5;
    g.beginPath();
    g.ellipse(140, 164, 120, 22, -0.03, 0, Math.PI * 2);
    g.stroke();
    typed(g, 30, 210, 270, 9, 15);
    g.fillStyle = "rgba(200,30,40,0.7)";
    g.fillRect(230, 340, 70, 30);
  },
  (g) => typed(g, 30, 40, 270, 22, 17),
];
const FileProp: React.FC<{ page: number; shut: number }> = ({ page, shut }) => {
  const texs = useMemo(
    () =>
      [...PAGE_DRAW, (g: CanvasRenderingContext2D) => typed(g, 30, 40, 270, 22, 21)].map((d) => {
        const c = document.createElement("canvas");
        c.width = 320;
        c.height = 420;
        const g = c.getContext("2d")!;
        g.fillStyle = "#EEE8D8";
        g.fillRect(0, 0, 320, 420);
        d(g);
        grain(g, 320, 420, 900);
        const t = new CanvasTexture(c);
        t.colorSpace = SRGBColorSpace;
        return t;
      }),
    [],
  );
  const W = 0.2;
  const H = 0.27;
  const N = PAGE_DRAW.length;
  const back = texs[N];
  const MAN = "#C8A868";
  return (
    <group>
      {/* left cover + the read stack (it shuts over the right half at the end) */}
      <group rotation={[0, -shut * Math.PI * 0.98, 0]}>
        <mesh position={[-W / 2, 0, -0.004]} castShadow>
          <boxGeometry args={[W + 0.01, H + 0.01, 0.003]} />
          <meshStandardMaterial color={MAN} roughness={0.85} />
        </mesh>
        <mesh position={[-W / 2 + 0.004, 0, 0.0005 + Math.min(page, N) * 0.002]}>
          <boxGeometry args={[W - 0.006, H - 0.008, 0.001 + Math.min(page, N) * 0.004]} />
          <meshStandardMaterial color="#E8E2D2" roughness={0.9} />
        </mesh>
      </group>
      {/* right cover + the unread stack */}
      <mesh position={[W / 2, 0, -0.004]} castShadow>
        <boxGeometry args={[W + 0.01, H + 0.01, 0.003]} />
        <meshStandardMaterial color={MAN} roughness={0.85} />
      </mesh>
      <mesh position={[W / 2 - 0.004, 0, 0.0005 + Math.max(0, N - page) * 0.002]}>
        <boxGeometry args={[W - 0.006, H - 0.008, 0.001 + Math.max(0, N - page) * 0.004]} />
        <meshStandardMaterial color="#E8E2D2" roughness={0.9} />
      </mesh>
      {/* the sheets: sheet k turns when page passes k; the outer half curls behind the inner half while it turns */}
      {Array.from({ length: N }).map((_, k) => {
        const p = Math.min(1, Math.max(0, page - k));
        if (p >= 1 && k < Math.floor(page) - 1) return null; // long turned: under the read stack
        if (p <= 0 && k > Math.floor(page)) return null; // still under the top sheet
        const z = 0.004 + (p > 0.5 ? (N - k) : k) * 0.0003 + Math.max(0, N - page) * 0.004;
        const curl = Math.sin(p * Math.PI) * 0.75;
        return (
          <group key={k} position={[0, 0, z]} rotation={[0, -p * Math.PI, 0]}>
            <group>
              <mesh position={[W / 4, 0, 0]}>
                <planeGeometry args={[W / 2, H - 0.01]} />
                <meshStandardMaterial map={texs[k]} roughness={0.9} />
              </mesh>
              <mesh position={[W / 4, 0, -0.0003]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[W / 2, H - 0.01]} />
                <meshStandardMaterial map={back} roughness={0.9} />
              </mesh>
              <group position={[W / 2, 0, 0]} rotation={[0, curl, 0]}>
                <mesh position={[W / 4, 0, 0]}>
                  <planeGeometry args={[W / 2, H - 0.01]} />
                  <meshStandardMaterial map={texs[k]} roughness={0.9} />
                </mesh>
                <mesh position={[W / 4, 0, -0.0003]} rotation={[0, Math.PI, 0]}>
                  <planeGeometry args={[W / 2, H - 0.01]} />
                  <meshStandardMaterial map={back} roughness={0.9} />
                </mesh>
              </group>
            </group>
          </group>
        );
      })}
    </group>
  );
};
// convert a point on the unit-scaled sphere to the egg head
const egg = (p: V3): V3 => [p[0], p[1] * EGG_Y, p[2] * 0.96];

export const LpsHead: React.FC<{ look: Look; expr: Expr; masked?: boolean }> = ({ look, expr, masked }) => {
  const face = useCanvasTex();
  const mask = useCanvasTex();
  if (look.ironMask) drawIronMask(face.g, look);
  else if (look.faceMask) drawSymbolMask(face.g, look.faceMask);
  else drawFace(face.g, look, expr);
  face.t.needsUpdate = true;
  if (masked) {
    drawMask(mask.g);
    mask.t.needsUpdate = true;
  }
  const R = HEAD_R;
  const showFace = !look.silhouette || expr.glow;
  const iron = !!look.ironMask || !!look.faceMask;
  const browY = expr.browY ?? 0;
  const browAng = expr.browAng ?? 0;
  const hairDark = look.hair;
  return (
    <group>
      <group scale={[1, EGG_Y, 0.96]}>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[R, 48, 32]} />
          <M c={look.skin} r={look.silhouette ? 0.85 : 0.6} />
        </mesh>
        {look.slim ? (
          // EP60 refinement: a thin inverted-hull outline round the head (cartoon 3D read, like an ink line)
          <mesh scale={[1.028, 1.024, 1.028]}>
            <sphereGeometry args={[R, 40, 24]} />
            <meshBasicMaterial color="#2A1A16" side={BackSide} />
          </mesh>
        ) : null}
        {showFace || masked ? (
          <mesh>
            <sphereGeometry args={[R * (masked ? 1.03 : 1.003), 48, 32, FACE_PATCH.phi0, FACE_PATCH.phiL, FACE_PATCH.th0, FACE_PATCH.thL]} />
            <meshStandardMaterial map={masked ? mask.t : face.t} roughness={masked ? 0.45 : 0.6} />
          </mesh>
        ) : null}
        {look.id === "shika" ? (
          <>
            {/* hair: crown cap (hairline high, pulled back) + back shell */}
            <mesh rotation={[-0.22, 0, 0]}>
              <sphereGeometry args={[R * 1.05, 40, 24, 0, Math.PI * 2, 0, 1.18]} />
              <M c={hairDark} r={0.7} />
            </mesh>
            <mesh>
              <sphereGeometry args={[R * 1.04, 40, 24, Math.PI * 1.02, Math.PI * 0.96, 0.25, 1.85]} />
              <M c={hairDark} r={0.7} />
            </mesh>
          </>
        ) : null}
        {look.id === "follower" ? (
          <>
            <mesh>
              <sphereGeometry args={[R * 1.22, 40, 24, Math.PI * 0.86, Math.PI * 1.28, 0.05, 2.5]} />
              <M c={look.top} r={0.75} />
            </mesh>
            <Ring r={R * 1.0} t={R * 0.16} c={look.top2} p={[0, -0.005, R * 0.55]} rot={[0, 0, 0]} s={[1, 1.06, 1]} />
          </>
        ) : null}
      </group>
      {/* ears (hidden under a cowl or helmet) */}
      {(look.cowl || look.cap === "helmet" ? [] : [-1, 1]).map((s) => (
        <Ball key={s} r={0.034} c={look.skin} p={[s * R * 0.99, -0.012, -0.004]} s={[0.4, 1, 0.75]} />
      ))}
      {showFace && !masked && !iron && !look.cowl ? (
        <>
          {/* EP59 eyeGlow: the Shinigami eyes; a hot core + a soft additive halo over each eye */}
          {look.eyeGlow
            ? [-1, 1].map((s) => {
                const p = egg(sph(0.5 + s * EYE_DU, EYE_V, R * 1.03));
                return (
                  <group key={`eg${s}`} position={p}>
                    <mesh><sphereGeometry args={[0.012, 10, 8]} /><meshBasicMaterial color={look.eyeGlow} transparent opacity={0.85} blending={AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
                    <mesh><sphereGeometry args={[0.034, 12, 10]} /><meshBasicMaterial color={look.eyeGlow} transparent opacity={0.28} blending={AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
                  </group>
                );
              })
            : null}
          {/* nose bump + pink tip */}
          {(() => {
            const n = egg(sph(0.5, NOSE_V, R));
            return (
              <>
                <Ball r={0.017} c={look.skin} p={[n[0], n[1], n[2] + 0.004]} s={[0.9, 1.1, 1.2]} />
                {!look.silhouette ? <Ball r={0.0125} c={look.nose} p={[n[0], n[1] - 0.008, n[2] + 0.017]} /> : null}
              </>
            );
          })()}
          {/* raised 3D sausage brows */}
          {!look.silhouette && !look.blindfold && !look.headWings && !look.blankFace
            ? [-1, 1].map((s) => {
                const p = egg(sph(0.5 + s * EYE_DU, EYE_V - 0.165, R * 1.025));
                return (
                  <mesh key={s} position={[p[0], p[1] + browY, p[2]]} rotation={[-0.25, s * 0.35, Math.PI / 2 + s * (0.06 + browAng)]} castShadow>
                    <capsuleGeometry args={[0.0085, 0.036, 6, 12]} />
                    <M c={look.brow} r={0.6} />
                  </mesh>
                );
              })
            : null}
        </>
      ) : null}
      {look.id === "shika" ? (
        <>
          {/* spiky high ponytail: five cones fanned up and back + tie */}
          {(
            [
              [0, 1.0, -0.35, 0.13],
              [0.5, 0.85, -0.45, 0.11],
              [-0.5, 0.85, -0.45, 0.11],
              [0.28, 0.6, -0.8, 0.1],
              [-0.28, 0.6, -0.8, 0.1],
            ] as const
          ).map(([x, y, z, l], i) => {
            const base: V3 = [0, R * EGG_Y * 0.82, -R * 0.62];
            const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(x, y, z).normalize());
            return (
              <group key={i} position={base} quaternion={q}>
                <mesh position={[0, l / 2, 0]} castShadow>
                  <coneGeometry args={[0.024, l, 7]} />
                  <M c={hairDark} r={0.7} />
                </mesh>
              </group>
            );
          })}
          <Cyl r={0.022} h={0.03} c="#2A2A2A" p={[0, R * EGG_Y * 0.8, -R * 0.62]} rot={[-0.6, 0, 0]} />
          {[-1, 1].map((s) => (
            <Ring key={s} r={0.008} t={0.0028} c="#C9CED6" p={[s * R * 1.02, -0.05, 0.0]} rot={[0, Math.PI / 2, 0]} />
          ))}
        </>
      ) : null}
      {look.hairStyle === "messy" ? (
        <>
          <group scale={[1, EGG_Y, 0.96]}>
            <mesh rotation={[0.05, 0, 0]}>
              <sphereGeometry args={[R * 1.07, 40, 24, 0, Math.PI * 2, 0, 1.22]} />
              <M c={hairDark} r={0.7} />
            </mesh>
          </group>
          <group scale={[1, EGG_Y, 0.96]}>
            <mesh>
              <sphereGeometry args={[R * 1.06, 40, 24, Math.PI * 1.0, Math.PI * 1.0, 0.2, 1.9]} />
              <M c={hairDark} r={0.7} />
            </mesh>
          </group>
          {MESSY.map(([bx, by, bz, dx, dy, dz, l, r], i) => {
            const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(dx, dy, dz).normalize());
            const b = new Vector3(bx, by, bz).normalize();
            return (
              <group key={i} position={[b.x * R * 0.98, b.y * R * EGG_Y * 0.98, b.z * R * 0.95]} quaternion={q}>
                <mesh position={[0, l / 2, 0]} castShadow>
                  <coneGeometry args={[r, l, 7]} />
                  <M c={hairDark} r={0.7} />
                </mesh>
              </group>
            );
          })}
        </>
      ) : null}
      {look.hairStyle === "short" ? (
        <group scale={[1, EGG_Y, 0.96]}>
          <mesh rotation={[-0.3, 0, 0]}>
            <sphereGeometry args={[R * 1.04, 40, 24, 0, Math.PI * 2, 0, 1.25]} />
            <M c={hairDark} r={0.7} />
          </mesh>
        </group>
      ) : null}
      {look.cap === "police" ? (
        <>
          <Cyl r={R * 1.02} r2={R * 1.1} h={0.07} c={look.top} p={[0, R * EGG_Y * 0.7, 0]} />
          <Box s={[R * 1.3, 0.012, R * 0.55]} c="#111111" p={[0, R * EGG_Y * 0.55, R * 0.85]} rot={[0.2, 0, 0]} rough={0.3} />
          <Ball r={0.016} c="#D9B54A" p={[0, R * EGG_Y * 0.72, R * 1.08]} s={[1, 1, 0.4]} />
        </>
      ) : null}
      {look.headWings ? (
        <>
          {/* Mahoraga: two pairs of feathered wings grow where the eyes would be, sweeping back past the ears */}
          {[-1, 1].flatMap((s) =>
            [0, 1].map((k) => {
              const p = egg(sph(0.5 + s * (EYE_DU + 0.05), EYE_V - 0.02 - k * 0.1, R * 0.98));
              return (
                <group key={`${s}${k}`} position={p} rotation={[0.1 + k * 0.25, s * 0.55, s * (0.18 + k * 0.32)]}>
                  {[0, 1, 2, 3].map((f) => (
                    <mesh key={f} position={[s * (0.05 + f * 0.045), 0.012 - f * 0.012, -0.03 - f * 0.03]} rotation={[0, s * 0.35, s * (0.05 + f * 0.1)]} scale={[1, 0.32, 0.14]} castShadow>
                      <sphereGeometry args={[0.085 - f * 0.01, 16, 10]} />
                      <meshStandardMaterial color={f === 3 ? "#CFC9BC" : look.headWings} roughness={0.7} />
                    </mesh>
                  ))}
                </group>
              );
            }),
          )}
        </>
      ) : null}
      {look.hairStyle === "curly" ? (
        <>
          {/* Jane: a full cap of wavy blond curls; a soft fringe falls over the forehead, sides cover the ears' tops */}
          <group scale={[1, EGG_Y, 0.96]}>
            <mesh>
              <sphereGeometry args={[R * 1.06, 40, 24, 0, Math.PI * 2, 0, 1.32]} />
              <M c={hairDark} r={0.6} />
            </mesh>
            <mesh>
              <sphereGeometry args={[R * 1.06, 40, 24, Math.PI * 0.75, Math.PI * 1.5, 0.3, 1.95]} />
              <M c={hairDark} r={0.6} />
            </mesh>
          </group>
          {Array.from({ length: 110 }).map((_, i) => {
            // fibonacci points over the scalp; skip the face window (small, varied curls read as wavy hair)
            const y = 1 - (i + 0.5) / 110 * 1.25;
            const r = Math.sqrt(Math.max(0, 1 - y * y));
            const a = i * 2.39996;
            const x = Math.cos(a) * r;
            const z = Math.sin(a) * r;
            if (z > 0.45 && y < 0.5) return null;
            if (y < -0.2) return null;
            const k = 0.014 + ((i * 7) % 5) * 0.0025;
            return (
              <mesh key={i} position={[x * R * 1.075, y * R * EGG_Y * 1.05, z * R * 1.04]} scale={[1.3, 0.8, 1.0]} rotation={[0, a, 0.4]} castShadow>
                <sphereGeometry args={[k, 10, 8]} />
                <M c={i % 3 ? hairDark : shade2(hairDark)} r={0.55} />
              </mesh>
            );
          })}
          {[-0.5, -0.2, 0.15, 0.45].map((x, i) => (
            <mesh key={`f${i}`} position={[x * R, R * EGG_Y * 0.62, R * 0.86]} rotation={[0.5, 0, x * 0.6]} scale={[1.3, 0.8, 0.7]} castShadow>
              <sphereGeometry args={[0.028, 10, 8]} />
              <M c={hairDark} r={0.55} />
            </mesh>
          ))}
        </>
      ) : null}
      {look.cowl ? (
        <>
          {/* Batman's cowl: a separate hard shell over the skull (top cap + side/back band down to the
              jaw) with a front mask plate down past the nose; mouth and chin stay bare skin */}
          <group scale={[1, EGG_Y, 0.96]}>
            <mesh castShadow>
              <sphereGeometry args={[R * 1.045, 48, 24, 0, Math.PI * 2, 0, 1.25]} />
              <meshStandardMaterial color={look.cowl} roughness={0.42} metalness={0.15} />
            </mesh>
            <mesh castShadow>
              <sphereGeometry args={[R * 1.045, 48, 24, Math.PI / 2 + 0.85, Math.PI * 2 - 1.7, 1.24, 0.82]} />
              <meshStandardMaterial color={look.cowl} roughness={0.42} metalness={0.15} side={2} />
            </mesh>
            <mesh castShadow>
              <sphereGeometry args={[R * 1.05, 40, 16, Math.PI / 2 - 0.86, 1.72, 1.24, 0.56]} />
              <meshStandardMaterial color={look.cowl} roughness={0.38} metalness={0.15} side={2} />
            </mesh>
          </group>
          {/* white lenses: narrow with the lids, slant with the brows */}
          {[-1, 1].map((s) => {
            const p = egg(sph(0.5 + s * EYE_DU * 0.92, EYE_V, R * 1.075));
            const lid = s > 0 ? (expr.lidL ?? 0) : (expr.lidR ?? 0);
            return (
              <mesh key={s} position={p} rotation={[0, s * 0.36, s * (0.3 + (expr.browAng ?? 0) * 0.6)]} scale={[0.034, 0.012 * (1.15 - 0.75 * lid), 0.008]}>
                <sphereGeometry args={[1, 20, 12]} />
                <meshStandardMaterial color={look.lensColor ?? "#F4F6F8"} emissive={look.lensColor ? "#000000" : "#DDE6F0"} emissiveIntensity={look.lensColor ? 0 : 0.35} roughness={look.lensColor ? 0.08 : 0.2} metalness={look.lensColor ? 0.4 : 0} />
              </mesh>
            );
          })}
          {/* Daredevil: two short horns swept back from the brow */}
          {look.cowlHorns
            ? [-1, 1].map((s) => (
                <mesh key={`h${s}`} position={[s * R * 0.42, R * EGG_Y * 0.92, R * 0.52]} rotation={[-0.55, 0, -s * 0.35]} castShadow>
                  <coneGeometry args={[0.02, 0.085, 10]} />
                  <meshStandardMaterial color={look.cowl} roughness={0.36} metalness={0.15} />
                </mesh>
              ))
            : null}
          {/* pointed ears */}
          {(look.cowlHorns ? [] : [-1, 1]).map((s) => (
            <mesh key={s} position={[s * R * 0.55, R * EGG_Y * 0.9, -R * 0.08]} rotation={[0, 0, -s * 0.12]} castShadow>
              <coneGeometry args={[0.03, 0.12, 4]} />
              <meshStandardMaterial color={look.cowl} roughness={0.42} metalness={0.15} />
            </mesh>
          ))}
        </>
      ) : null}
      {look.cap === "helmet" ? (
        <>
          {/* ballistic helmet: shell, rim, rail, NVG mount, chin strap */}
          <group scale={[1, EGG_Y, 0.96]}>
            <mesh castShadow>
              <sphereGeometry args={[R * 1.13, 40, 20, 0, Math.PI * 2, 0, 1.38]} />
              <meshStandardMaterial color={look.top2} roughness={0.6} metalness={0.1} />
            </mesh>
          </group>
          <Ring r={R * 1.12} t={0.008} c={look.top} p={[0, R * EGG_Y * 0.2, 0]} rot={[Math.PI / 2, 0, 0]} s={[1, 0.96, 1]} />
          {[-1, 1].map((s) => (
            <Box key={s} s={[0.012, 0.03, 0.09]} c="#15171B" p={[s * R * 1.1, R * EGG_Y * 0.35, 0]} />
          ))}
          <Box s={[0.05, 0.035, 0.03]} c="#15171B" p={[0, R * EGG_Y * 0.75, R * 0.9]} rot={[0.5, 0, 0]} />
          {[-1, 1].map((s) => (
            <Box key={s} s={[0.006, R * 1.2, 0.01]} c="#15171B" p={[s * R * 0.86, -R * 0.25, 0.03]} rot={[0, 0, s * 0.18]} />
          ))}
        </>
      ) : null}
      {look.hairStyle === "braid" ? (
        <>
          {/* Makima: auburn cap of hair, centre-parted straight fringe to the brows, long side locks;
              the braid itself hangs from the back of the head (rendered with the body, it swings) */}
          <group scale={[1, EGG_Y, 0.96]}>
            <mesh rotation={[-0.08, 0, 0]}>
              <sphereGeometry args={[R * 1.07, 40, 24, 0, Math.PI * 2, 0, 1.25]} />
              <M c={hairDark} r={0.55} />
            </mesh>
            <mesh>
              <sphereGeometry args={[R * 1.1, 40, 24, Math.PI * 0.9, Math.PI * 1.2, 0.3, 1.95]} />
              <M c={hairDark} r={0.55} />
            </mesh>
          </group>
          {[-0.62, -0.42, -0.2, 0.2, 0.42, 0.62].map((x, i) => {
            const b = new Vector3(x * 0.9, 0.78, 0.55).normalize();
            const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(x * 0.25, -1, 0.42).normalize());
            return (
              <group key={i} position={[b.x * R, b.y * R * EGG_Y, b.z * R * 0.97]} quaternion={q}>
                <mesh position={[0, 0.045, 0]} scale={[1.35, 1, 0.45]} castShadow>
                  <coneGeometry args={[0.024, 0.1, 8]} />
                  <M c={hairDark} r={0.55} />
                </mesh>
              </group>
            );
          })}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * R * 0.97, -R * 0.55, R * 0.05]} rotation={[0.1, 0, -s * 0.05]} scale={[0.32, 1, 0.5]} castShadow>
              <capsuleGeometry args={[0.03, 0.26, 6, 12]} />
              <M c={hairDark} r={0.55} />
            </mesh>
          ))}
        </>
      ) : null}
      {look.glasses
        ? [-1, 1].map((s) => {
            const p = egg(sph(0.5 + s * EYE_DU, EYE_V, R * 1.06));
            return <Ring key={s} r={0.03} t={0.004} c="#2A2A2E" p={p} rot={[0, s * 0.4, 0]} />;
          })
        : null}
      {look.hairStyle === "spiky" ? (
        <>
          {/* Gojo: white hair pushed straight up by the blindfold: a crown shell + a crest of spikes */}
          <group scale={[1, EGG_Y, 0.96]}>
            <mesh rotation={[-0.1, 0, 0]}>
              <sphereGeometry args={[R * 1.06, 40, 24, 0, Math.PI * 2, 0, 1.05]} />
              <M c={hairDark} r={0.55} />
            </mesh>
          </group>
          {SPIKY.map(([bx, by, bz, dx, dy, dz, l, r], i) => {
            const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(dx, dy, dz).normalize());
            const b = new Vector3(bx, by, bz).normalize();
            return (
              <group key={i} position={[b.x * R * 0.95, b.y * R * EGG_Y * 0.95, b.z * R * 0.93]} quaternion={q}>
                <mesh position={[0, l / 2, 0]} castShadow>
                  <coneGeometry args={[r, l, 7]} />
                  <M c={hairDark} r={0.55} />
                </mesh>
              </group>
            );
          })}
        </>
      ) : null}
      {look.blindfold ? (
        // black band wrapped over the eyes (face texture still draws the mouth below it)
        <group position={[0, egg(sph(0.5, EYE_V, R))[1] + 0.004, 0]} scale={[1, 1, 0.96]}>
          <mesh castShadow>
            <cylinderGeometry args={[R * 1.035, R * 1.045, 0.062, 40, 1, true]} />
            <meshStandardMaterial color={look.blindfold} roughness={0.75} side={2} />
          </mesh>
        </group>
      ) : null}
      {look.hood ? (
        <group scale={[1, EGG_Y, 0.96]}>
          <mesh position={[0, 0.006, -0.006]}>
            <sphereGeometry args={[R * 1.2, 40, 24, Math.PI * 0.82, Math.PI * 1.36, 0.0, 2.55]} />
            <meshStandardMaterial color={look.hood} roughness={0.85} side={FrontSide} />
          </mesh>
          {/* the hood's darker wool lining, seen round the face opening */}
          <mesh position={[0, 0.006, -0.006]}>
            <sphereGeometry args={[R * 1.19, 40, 24, Math.PI * 0.82, Math.PI * 1.36, 0.0, 2.55]} />
            <meshStandardMaterial color="#14281A" roughness={0.9} side={BackSide} />
          </mesh>
        </group>
      ) : null}
      {iron && look.slitGlow
        ? [-1, 1].map((s) => {
            const p = egg(sph(0.5 + s * EYE_DU, EYE_V, R * 1.012));
            return (
              <mesh key={s} position={p} rotation={[0, s * 0.42, s * 0.05]}>
                <boxGeometry args={[0.05, 0.011, 0.004]} />
                <meshStandardMaterial color={look.ironMask} emissive={look.ironMask} emissiveIntensity={look.slitGlow} toneMapped={false} />
              </mesh>
            );
          })
        : null}
      {look.hairStyle === "flow" ? (
        <>
          {/* Star Platinum: a wild mane sweeping up and back */}
          <group scale={[1, EGG_Y, 0.96]}>
            <mesh rotation={[-0.25, 0, 0]}>
              <sphereGeometry args={[R * 1.07, 40, 24, 0, Math.PI * 2, 0, 1.25]} />
              <M c={hairDark} r={0.6} />
            </mesh>
          </group>
          {Array.from({ length: 16 }).map((_, i) => {
            const a = (i / 15 - 0.5) * 2.6;
            const up = 0.35 + 0.5 * Math.cos(a * 0.9);
            const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(Math.sin(a) * 0.8, up, -0.9).normalize());
            return (
              <group key={i} position={[Math.sin(a) * R * 0.8, R * EGG_Y * (0.35 + 0.4 * Math.cos(a)), -R * 0.55]} quaternion={q}>
                <mesh position={[0, 0.16, 0]} castShadow>
                  <coneGeometry args={[0.045, 0.32 + (i % 3) * 0.06, 7]} />
                  <M c={hairDark} r={0.6} />
                </mesh>
              </group>
            );
          })}
        </>
      ) : null}
      {look.hairStyle === "bob" ? (
        <>
          {/* the doll's black bob: back/sides shell to the jaw + straight bangs */}
          <group scale={[1, EGG_Y, 0.96]}>
            <mesh>
              <sphereGeometry args={[R * 1.1, 40, 24, Math.PI * 0.82, Math.PI * 1.36, 0, 2.25]} />
              <meshStandardMaterial color={hairDark} roughness={0.55} side={2} />
            </mesh>
            <mesh rotation={[0.35, 0, 0]}>
              <sphereGeometry args={[R * 1.085, 40, 24, 0, Math.PI * 2, 0, 0.95]} />
              <M c={hairDark} r={0.55} />
            </mesh>
          </group>
          {[-1, 1].map((s) => (
            <Ball key={s} r={0.04} c={hairDark} p={[s * R * 0.95, R * EGG_Y * 0.55, -R * 0.2]} />
          ))}
        </>
      ) : null}
      {look.hairStyle === "pigtails" ? (
        <>
          {/* EP59 Misa: a smooth crown with straight bangs, two long pigtails tied high on the sides, hanging to the shoulders */}
          <group scale={[1, EGG_Y, 0.96]}>
            <mesh>
              <sphereGeometry args={[R * 1.08, 40, 24, Math.PI * 0.78, Math.PI * 1.44, 0, 1.75]} />
              <meshStandardMaterial color={look.hair} roughness={0.5} side={2} />
            </mesh>
            <mesh rotation={[0.3, 0, 0]}>
              <sphereGeometry args={[R * 1.07, 40, 24, 0, Math.PI * 2, 0, 0.92]} />
              <M c={look.hair} r={0.5} />
            </mesh>
          </group>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * R * 0.92, R * EGG_Y * 0.62, -R * 0.2]} rotation={[0.18, 0, s * 0.22]}>
              <Ball r={0.03} c="#141418" p={[0, 0, 0]} />
              <Ball r={0.05} c={look.hair} p={[s * 0.01, -0.05, 0]} />
              <mesh position={[s * 0.01, -0.24, 0]} castShadow>
                <cylinderGeometry args={[0.045, 0.012, 0.38, 12]} />
                <M c={look.hair} r={0.5} />
              </mesh>
            </group>
          ))}
        </>
      ) : null}
      {look.hairStyle === "long" ? (
        <>
          {/* EP60 Mary Jane: long loose hair; a soft crown with a side part, a full curtain falling down the back past
              the shoulders, and two front locks resting over the collarbones */}
          <group scale={[1, EGG_Y, 0.97]}>
            <mesh rotation={[0.18, 0, 0.08]}>
              <sphereGeometry args={[R * 1.08, 40, 24, 0, Math.PI * 2, 0, 1.05]} />
              <M c={look.hair} r={0.5} />
            </mesh>
            <mesh>
              <sphereGeometry args={[R * 1.085, 40, 24, Math.PI * 0.86, Math.PI * 1.28, 0, 2.25]} />
              <meshStandardMaterial color={look.hair} roughness={0.5} side={2} />
            </mesh>
          </group>
          <mesh position={[0, -R * 1.45, -R * 0.22]} castShadow>
            <cylinderGeometry args={[R * 1.0, R * 1.3, R * 2.3, 28, 1, true, Math.PI * 0.56, Math.PI * 0.88]} />
            <meshStandardMaterial color={look.hair} roughness={0.5} side={2} />
          </mesh>
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * R * 0.98, -R * 1.25, R * 0.12]} rotation={[0.12, 0, sd * 0.1]} castShadow>
              <cylinderGeometry args={[0.032, 0.018, R * 1.9, 10]} />
              <M c={look.hair} r={0.5} />
            </mesh>
          ))}
          {/* EP60 refinement: hair texture: tapered locks over the curtain (two tones), a sheen band on the crown */}
          {Array.from({ length: 13 }).map((_, i) => {
            const a = Math.PI * (0.62 + (i / 12) * 0.76); // round the back
            const r = R * 1.12;
            const len = R * (2.0 + ((i * 37) % 5) * 0.12);
            return (
              <mesh key={`lk${i}`} position={[Math.sin(a) * r, -R * 1.25 - (len - R * 2) * 0.5, Math.cos(a) * r - R * 0.22]} rotation={[Math.cos(a) * -0.08, 0, Math.sin(a) * 0.06]} scale={[1, 1, 0.55]} castShadow>
                <cylinderGeometry args={[0.03, 0.012, len, 8]} />
                <M c={i % 3 === 1 ? shadeHex(look.hair, 1.12) : shadeHex(look.hair, 0.86)} r={0.45} />
              </mesh>
            );
          })}
          <mesh position={[0, R * EGG_Y * 0.45, 0]} rotation={[Math.PI / 2 - 0.35, 0, 0]} scale={[1, 1, 1]}>
            <torusGeometry args={[R * 0.86, 0.008, 6, 40, Math.PI * 1.1]} />
            <meshStandardMaterial color={shadeHex(look.hair, 1.35)} roughness={0.25} transparent opacity={0.6} />
          </mesh>
        </>
      ) : null}
      {look.hairStyle === "bun" ? (
        <>
          {/* EP60 Aunt May: silver hair combed back into a soft bun, a few loose strands at the temples */}
          <group scale={[1, EGG_Y, 0.97]}>
            <mesh rotation={[-0.1, 0, 0]}>
              <sphereGeometry args={[R * 1.06, 40, 24, 0, Math.PI * 2, 0, 1.2]} />
              <M c={look.hair} r={0.6} />
            </mesh>
            <mesh>
              <sphereGeometry args={[R * 1.055, 40, 24, Math.PI * 0.85, Math.PI * 1.3, 0, 1.85]} />
              <meshStandardMaterial color={look.hair} roughness={0.6} side={2} />
            </mesh>
          </group>
          <Ball r={0.062} c={look.hair} p={[0, R * EGG_Y * 0.45, -R * 1.02]} s={[1.1, 0.95, 0.9]} />
          <Ring r={0.045} t={0.012} c={look.hair} p={[0, R * EGG_Y * 0.45, -R * 0.95]} rot={[0.3, 0, 0]} />
        </>
      ) : null}
      {look.cannula ? (
        // EP60 the oxygen cannula: a thin clear tube under the nose, looping back over the ears
        <mesh position={[0, egg(sph(0.5, NOSE_V, R))[1] - 0.022, -0.005]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[R * 1.06, 0.0032, 6, 40, Math.PI]} />
          <meshStandardMaterial color={look.cannula} roughness={0.2} transparent opacity={0.85} />
        </mesh>
      ) : null}
      {look.headband ? <Ring r={R * 1.03} t={0.012} c={look.headband} p={[0, R * EGG_Y * 0.45, 0]} rot={[Math.PI / 2 - 0.15, 0, 0]} s={[1, 0.96, 1]} /> : null}
      {look.jojoCap ? (
        <>
          {/* Jotaro's cap: crown + short brim + badge; the back tears into the hair */}
          <group rotation={[-0.12, 0, 0]}>
            <Cyl r={R * 1.04} r2={R * 1.08} h={0.075} c={look.hair} p={[0, R * EGG_Y * 0.66, -0.005]} rough={0.6} />
            <Box s={[R * 1.45, 0.014, R * 0.55]} c={look.hair} p={[0, R * EGG_Y * 0.52, R * 0.88]} rot={[0.16, 0, 0]} rough={0.5} />
            <Box s={[0.05, 0.028, 0.008]} c={look.jojoCap} p={[0, R * EGG_Y * 0.66, R * 1.06]} rough={0.3} />
          </group>
          <group scale={[1, EGG_Y, 0.96]}>
            <mesh>
              <sphereGeometry args={[R * 1.05, 40, 24, Math.PI * 1.0, Math.PI * 1.0, 0.25, 1.75]} />
              <M c={look.hair} r={0.65} />
            </mesh>
          </group>
          {Array.from({ length: 7 }).map((_, i) => {
            const a = (i / 6 - 0.5) * 2.0;
            const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(Math.sin(a) * 0.6, -0.35, -1).normalize());
            return (
              <group key={i} position={[Math.sin(a) * R * 0.9, R * EGG_Y * 0.45, -R * 0.75]} quaternion={q}>
                <mesh position={[0, 0.06, 0]} castShadow>
                  <coneGeometry args={[0.035, 0.14, 6]} />
                  <M c={look.hair} r={0.65} />
                </mesh>
              </group>
            );
          })}
        </>
      ) : null}
      {look.cap === "porkpie" ? (
        <>
          {/* Heisenberg's porkpie: short flat-topped crown with a pinched rim, a band, a short brim all around */}
          <Cyl r={R * 1.0} r2={R * 1.04} h={0.085} c="#121214" p={[0, R * EGG_Y * 0.72, 0]} rough={0.75} />
          <Ring r={R * 0.88} t={0.012} c="#1E1E22" p={[0, R * EGG_Y * 0.72 + 0.043, 0]} rot={[Math.PI / 2, 0, 0]} />
          <Ring r={R * 1.045} t={0.011} c="#2E2E34" p={[0, R * EGG_Y * 0.72 - 0.03, 0]} rot={[Math.PI / 2, 0, 0]} />
          <Cyl r={R * 1.48} h={0.01} c="#121214" p={[0, R * EGG_Y * 0.72 - 0.044, 0]} rough={0.75} />
        </>
      ) : null}
      {look.hairStyle === "neat" ? (
        <>
          {/* Johan: neat blond cap of hair with a soft side-swept fringe and tucked sides */}
          <group scale={[1, EGG_Y, 0.96]}>
            <mesh rotation={[-0.05, 0, 0]}>
              <sphereGeometry args={[R * 1.07, 40, 24, 0, Math.PI * 2, 0, 1.3]} />
              <M c={hairDark} r={0.5} />
            </mesh>
            <mesh>
              <sphereGeometry args={[R * 1.065, 40, 24, Math.PI * 1.0, Math.PI * 1.0, 0.3, 1.75]} />
              <M c={hairDark} r={0.5} />
            </mesh>
          </group>
          {NEAT.map(([bx, by, bz, dx, dy, dz, l, r], i) => {
            const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(dx, dy, dz).normalize());
            const b = new Vector3(bx, by, bz).normalize();
            return (
              <group key={i} position={[b.x * R * 0.99, b.y * R * EGG_Y * 0.99, b.z * R * 0.97]} quaternion={q}>
                <mesh position={[0, l / 2, 0]} scale={[1.6, 1, 0.55]} castShadow>
                  <coneGeometry args={[r, l, 8]} />
                  <M c={hairDark} r={0.5} />
                </mesh>
              </group>
            );
          })}
        </>
      ) : null}
      {look.hairStyle === "slick" ? (
        <>
          {/* slicked back (Alfred, Bruce): a close cap combed straight back, a soft lift at the front hairline,
              comb grooves running front to back, tidy tapered sides above the ears */}
          <group scale={[1, EGG_Y, 0.98]}>
            <mesh rotation={[-0.32, 0, 0]}>
              <sphereGeometry args={[R * 1.055, 40, 24, 0, Math.PI * 2, 0, 1.22]} />
              <M c={hairDark} r={0.38} />
            </mesh>
            <mesh>
              <sphereGeometry args={[R * 1.05, 40, 24, Math.PI * 1.0, Math.PI * 1.0, 0.3, 1.6]} />
              <M c={hairDark} r={0.42} />
            </mesh>
            {/* the front lift */}
            <mesh position={[0, R * 0.78, R * 0.42]} scale={[1.25, 0.42, 0.7]} castShadow>
              <sphereGeometry args={[R * 0.42, 24, 14]} />
              <M c={hairDark} r={0.35} />
            </mesh>
            {/* comb grooves: thin raised strands arcing from the hairline over the crown */}
            {[-0.32, -0.19, -0.06, 0.06, 0.19, 0.32].map((x) => (
              <mesh key={x} position={[x * R, 0, -R * 0.02]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[R * Math.sqrt(1.1 - x * x * 0.9), R * 0.012, 6, 28, Math.PI * 0.72]} />
                <M c={shade2(hairDark)} r={0.5} />
              </mesh>
            ))}
          </group>
        </>
      ) : null}
      {look.cap === "flat" ? (
        <>
          <Cyl r={R * 0.98} r2={R * 1.04} h={0.05} c="#0E0E10" p={[0, R * EGG_Y * 0.6, 0]} rough={0.85} />
          <Box s={[R * 1.5, 0.012, R * 0.65]} c="#0E0E10" p={[0, R * EGG_Y * 0.5, R * 0.8]} rot={[0.12, 0, 0]} rough={0.85} />
        </>
      ) : null}
    </group>
  );
};

// Makima's braid: a chain of plaited lobes from the nape down the back; swing from physkit.braidSwing
const Braid: React.FC<{ c: string; swing: number }> = ({ c, swing }) => {
  const n = 8;
  const seg = (i: number): React.ReactNode => (
    <group position={[0, i === 0 ? 0 : -0.042, 0]} rotation={[i === 0 ? 0.5 : 0.04 + swing * 0.04, 0, i === 0 ? swing * 0.4 : swing * 0.06]}>
      <mesh position={[0, -0.021, 0]} rotation={[0, 0, i % 2 ? 0.35 : -0.35]} scale={[1, 1.25, 0.85]} castShadow>
        <sphereGeometry args={[0.028 - i * 0.0018, 14, 10]} />
        <M c={c} r={0.55} />
      </mesh>
      {i < n - 1 ? seg(i + 1) : <Cyl r={0.012} h={0.02} c="#141418" p={[0, -0.05, 0]} />}
    </group>
  );
  return <group position={[0, -HEAD_R * EGG_Y * 0.55, -HEAD_R * 0.92]}>{seg(0)}</group>;
};

// Mahoraga's eight-handled Dharma wheel, floating above the head; angle from the Episode (45-degree clicks)
const Wheel: React.FC<{ c: string; angle: number; wob?: number }> = ({ c, angle, wob = 0 }) => (
  <group position={[0, HEAD_R * EGG_Y + 0.26 + Math.abs(wob) * 0.06, -0.02]} rotation={[wob * 0.7, wob * 0.3, angle]}>
    <mesh castShadow>
      <torusGeometry args={[0.2, 0.017, 10, 48]} />
      <meshStandardMaterial color={c} roughness={0.3} metalness={0.75} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.045, 0.045, 0.03, 20]} />
      <meshStandardMaterial color={c} roughness={0.3} metalness={0.75} />
    </mesh>
    {Array.from({ length: 8 }).map((_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return (
        <group key={i} rotation={[0, 0, a]}>
          <Cyl r={0.008} h={0.16} c={c} p={[0, 0.12, 0]} rough={0.3} />
          <Cyl r={0.011} h={0.09} c={c} p={[0, 0.255, 0]} rough={0.3} />
          <Ball r={0.018} c={c} p={[0, 0.305, 0]} rough={0.3} />
        </group>
      );
    })}
  </group>
);

// ---------------------------------------------------------------- full body
export const LpsCharacter: React.FC<{
  look: Look;
  pose: Pose;
  expr: Expr;
  masked?: boolean;
  props?: { L?: Prop; R?: Prop };
}> = ({ look, pose, expr, masked, props = {} }) => {
  const k = look.height / 1.8;
  const br = 1 + 0.018 * (pose.breathe ?? 0);
  const headPivot = NECK_BASE + 0.14 - HIP_Y; // top of the neck, relative to the hips
  const headC = HEAD_CY - (NECK_BASE + 0.14);
  const shika = look.id === "shika";
  const torsoC = look.wear ? underColours(look).torso : look.top;
  return (
    <group scale={[k, k, k]}>
      <group position={[0, HIP_Y - (pose.hipDrop ?? 0), 0]}>
        {/* pelvis */}
        <Ball r={0.12} c={look.pants} p={[0, 0.02, 0]} s={[1.4 * (look.bulk ?? 1), 0.85, 0.95 * (look.bulk ?? 1)]} />
        <LegChain sx={1} leg={pose.legL} look={look} />
        <LegChain sx={-1} leg={pose.legR} look={look} />
        <group scale={[look.bulk ?? 1, 1, look.bulk ?? 1]}>
          <SkirtWear look={look} pose={pose} />
        </group>
        {look.coat && !look.wear ? (
          // knee-length coat skirt
          <Cyl r={0.15} r2={0.22} h={0.5} c={look.coat} p={[0, -0.18, 0]} s={[1, 1, 0.78]} open rough={look.silhouette ? 0.85 : 0.6} />
        ) : null}
        <group rotation={[pose.spine ?? 0, pose.twist ?? 0, 0]}>
          {/* waist + chest: rounded blocks; high, boxy shoulders */}
          <group scale={[look.bulk ?? 1, 1, look.bulk ?? 1]}>
          <Cap r={0.11} len={0.1} c={torsoC} p={[0, 0.14, 0]} s={[1.18, 1, 0.78]} rough={look.silhouette ? 0.85 : 0.65} />
          <group scale={[br, br, br]} position={[0, 0.31, 0]}>
            <Cap r={0.135} len={0.14} c={torsoC} s={[look.slim ? 1.36 : 1.45, 1, 0.74]} rough={look.silhouette ? 0.85 : 0.65} />
          </group>
          {[-1, 1].map((s) => (
            <Ball key={s} r={look.slim ? 0.05 : 0.064} c={torsoC} p={[s * SHOULDER_X, SHOULDER_Y - HIP_Y + (look.slim ? -0.006 : 0.012), 0]} s={look.slim ? [1, 0.85, 0.95] : [1.05, 0.9, 1]} />
          ))}
          {look.slim && !look.wear ? <ShoulderSlope c={torsoC} /> : null}
          <group scale={[br, br, br]} position={[0, 0.31 * (1 - br), 0]}>
            <TorsoWear look={look} />
          </group>
          </group>
          <WaistWear look={look} />
          <CapeWear look={look} pose={pose} />
          {look.neckRing ? (
            // the cryo stasis collar: a steel band round the neck with a glowing core line and a lock block
            <group position={[0, NECK_BASE - HIP_Y + 0.075, 0.004]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <torusGeometry args={[0.05, 0.014, 10, 32]} />
                <meshStandardMaterial color="#B9C4D0" roughness={0.22} metalness={0.85} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.052, 0.005, 8, 32]} />
                <meshStandardMaterial color={look.neckRing} emissive={look.neckRing} emissiveIntensity={1.6} />
              </mesh>
              <Box s={[0.03, 0.03, 0.02]} c="#8A949E" p={[0, 0, 0.058]} rough={0.3} />
            </group>
          ) : null}
          {shika ? (
            <>
              <Ring r={0.062} t={0.026} c={look.top} p={[0, NECK_BASE - HIP_Y + 0.005, 0]} s={[1, 1, 0.9]} />
              {[
                [-0.065, 0.24], [0.065, 0.24], [-0.065, 0.36], [0.065, 0.36],
              ].map(([x, y], i) => (
                <Box key={i} s={[0.065, 0.075, 0.022]} c={look.top2} p={[x, y, 0.1]} />
              ))}
              <Ring r={0.036} t={0.007} c="#B3171F" p={[0, 0.33, -0.1]} rot={[0, 0, 0]} />
            </>
          ) : null}
          {look.coat && look.id !== "doll" && !look.wear
            ? [-1, 1].map((s) => <Box key={s} s={[0.06, 0.2, 0.012]} c={look.silhouette ? look.top2 : (look.coat ?? look.top)} p={[s * 0.07, 0.31, 0.09]} rot={[0, 0, s * 0.22]} rough={0.7} />)
            : null}
          {look.tie && !look.wear ? (
            <>
              <Box s={[0.06, 0.13, 0.01]} c={look.top2} p={[0, 0.39, 0.093]} rot={[0, 0, 0]} />
              <Box s={[0.028, 0.15, 0.012]} c={look.tie} p={[0, 0.34, 0.1]} />
            </>
          ) : null}
          {look.badge ? (
            <mesh position={[0.075, 0.38, 0.098]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.022, 0.022, 0.006, 5]} />
              <meshStandardMaterial color="#E1B84A" roughness={0.25} metalness={0.6} emissive="#5A4410" emissiveIntensity={look.silhouette ? 0.6 : 0} />
            </mesh>
          ) : null}
          {look.id === "follower" ? <Box s={[0.16, 0.08, 0.012]} c={look.top2} p={[0, 0.17, 0.075]} /> : null}
          {look.wings
            ? [-1, 1].map((s) => (
                <group key={s} position={[s * 0.13, 0.42, -0.12]} rotation={[0.25, s * 0.5, s * 0.35]}>
                  <mesh position={[s * 0.16, 0.12, -0.02]} scale={[0.26, 0.42, 0.03]} castShadow>
                    <sphereGeometry args={[1, 16, 10]} />
                    <meshStandardMaterial color={look.wings} roughness={0.8} />
                  </mesh>
                  {[0, 1, 2].map((i) => (
                    <mesh key={i} position={[s * (0.1 + i * 0.1), -0.18 - i * 0.04, -0.02]} rotation={[0, 0, s * 0.3]} castShadow>
                      <coneGeometry args={[0.035, 0.22, 6]} />
                      <meshStandardMaterial color={look.wings} roughness={0.8} />
                    </mesh>
                  ))}
                </group>
              ))
            : null}
          {look.highCollar ? (
            // EP60 Mephisto: an old-world devil's stand-up collar, flaring up and out behind the neck (open at the front)
            <mesh position={[0, NECK_BASE - HIP_Y + 0.08, -0.012]} castShadow>
              <cylinderGeometry args={[0.14, 0.075, 0.22, 28, 1, true, Math.PI * 0.58, Math.PI * 0.84]} />
              <meshStandardMaterial color={look.highCollar} roughness={0.55} side={2} />
            </mesh>
          ) : null}
          {look.collar ? <Cyl r={0.062} r2={0.07} h={0.13} c={look.collar} p={[0, NECK_BASE - HIP_Y + 0.05, 0]} open rough={0.6} /> : null}
          {look.collar ? <Box s={[0.006, 0.3, 0.01]} c="#C9A43A" p={[0, 0.33, 0.1]} rough={0.3} /> : null}
          {look.hood ? <Cyl r={0.075} r2={0.205} h={0.15} c={look.hood} p={[0, NECK_BASE - HIP_Y - 0.02, -0.005]} s={[1, 1, 0.8]} rough={0.85} /> : null}
          {look.cape && look.wear !== "batsuit" ? (
            <mesh position={[0, -0.2, -0.02]} scale={[1, 1, 0.7]} castShadow>
              <cylinderGeometry args={[0.2, 0.36, 1.25, 24, 1, true, Math.PI * 0.55, Math.PI * 0.9]} />
              <meshStandardMaterial color={look.cape} roughness={0.85} side={2} />
            </mesh>
          ) : null}
          {look.chain
            ? [0, 1, 2, 3, 4, 5].map((i) => (
                <Ring key={i} r={0.011} t={0.004} c={look.chain!} p={[-0.07 - i * 0.004, 0.43 - i * 0.03, 0.1]} rot={[0, i % 2 ? Math.PI / 2 : 0, 0.3]} />
              ))
            : null}
          {look.scarf ? (
            <>
              <Ring r={0.085} t={0.038} c={look.scarf} p={[0, NECK_BASE - HIP_Y + 0.04, -0.005]} rot={[Math.PI / 2 - 0.25, 0, 0]} s={[1.15, 1, 1]} />
              {[-1, 1].map((s) => (
                <Box key={s} s={[0.07, 0.32, 0.02]} c={look.scarf!} p={[s * 0.06, 0.3, -0.12]} rot={[-0.25, 0, s * 0.15]} />
              ))}
            </>
          ) : null}
          {look.pauldrons
            ? [-1, 1].map((s) => (
                <mesh key={s} position={[s * SHOULDER_X * 1.05, SHOULDER_Y - HIP_Y + 0.05, 0]} scale={[1.15, 0.75, 1.05]} castShadow>
                  <sphereGeometry args={[0.085, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                  <meshStandardMaterial color={look.pauldrons} roughness={0.3} metalness={0.5} />
                </mesh>
              ))
            : null}
          {look.belt && !look.wear ? (
            <>
              <Cyl r={0.135} h={0.035} c={look.belt} p={[0, 0.07, 0]} s={[1.18, 1, 0.8]} rough={0.3} />
              <Box s={[0.05, 0.05, 0.02]} c={look.belt} p={[0, 0.07, 0.11]} rough={0.25} />
            </>
          ) : null}

          {/* long thin tube neck */}
          <Cyl r={look.slim ? 0.045 : 0.036} r2={look.slim ? 0.054 : 0.04} h={0.26} c={look.skin} p={[0, NECK_BASE - HIP_Y + 0.11, 0]} rough={look.silhouette ? 0.85 : 0.6} />
          {props.R === "file" ? (
            // held open in both hands at the chest, tilted up toward his eyes
            <group position={[0, 0.27, 0.31]} rotation={[0.96, Math.PI, 0]} scale={[1.25, 1.25, 1.25]}>
              <FileProp page={pose.page ?? 0} shut={pose.fileShut ?? 0} />
            </group>
          ) : null}
          {props.R === "tray" ? (
            <group position={[0, 0.13, 0.3]}>
              <TrayProp />
            </group>
          ) : null}
          <ArmChain sx={1} arm={pose.armL} look={look} prop={props.L} plate={shika} />
          <ArmChain sx={-1} arm={pose.armR} look={look} prop={props.R} />
          <group position={[0, headPivot, 0]} rotation={[pose.headPitch ?? 0, pose.headYaw ?? 0, pose.headRoll ?? 0]} rotation-order="YXZ">
            <group position={[0, headC, 0]}>
              <LpsHead look={look} expr={expr} masked={masked} />
              {look.hairStyle === "braid" ? <Braid c={look.hair} swing={pose.braid ?? 0} /> : null}
              {look.wheel ? <Wheel c={look.wheel} angle={pose.wheel ?? 0} wob={pose.wheelWob ?? 0} /> : null}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
