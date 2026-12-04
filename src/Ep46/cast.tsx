import { useLayoutEffect, useMemo, useRef } from "react";
import { CanvasTexture, Color, Group, Mesh, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from "three";
import { BaseCharacter, Pose, Skin } from "../InkMan/BaseCharacter";
import { FaceState, NEUTRAL } from "../InkMan/face";
import { rand } from "../Ep42/physics";

// EP46 locked sheet. ZENITSU: chibi, gradient yellow-orange spiky hair,
// yellow haori with white triangles (yellow at the shoulders, orange at the
// hem), dark brown kimono + hakama, sandals, katana at the left hip.
// Eyes CLOSED in every appearance. Never fighting, never panicking.
const HY = 0.14;
const HAORI_KEY = "#ffb020"; // placeholder colour that gets the patterned map

// yellow -> orange gradient with rows of white triangles (the haori print)
const haoriTex = () => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#FFD84A");
  gr.addColorStop(0.55, "#FFB52E");
  gr.addColorStop(1, "#FF7E1C");
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 512);
  g.fillStyle = "#FFFDF4";
  const S = 32;
  for (let y = 0; y < 512 / S; y++)
    for (let x = 0; x < 256 / S + 1; x++) {
      const cx = x * S + (y % 2) * (S / 2);
      const cy = y * S + 8;
      const s = 9 + (y / 16) * 3;
      g.beginPath();
      g.moveTo(cx, cy - s * 0.6);
      g.lineTo(cx + s * 0.7, cy + s * 0.6);
      g.lineTo(cx - s * 0.7, cy + s * 0.6);
      g.closePath();
      g.fill();
    }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 8;
  return t;
};

// paints the haori print onto every mesh that carries the placeholder colour
const HaoriPaint: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ref = useRef<Group>(null);
  const tex = useMemo(() => haoriTex(), []);
  const key = useMemo(() => new Color(HAORI_KEY).getHexString(), []);
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      const m = o as Mesh;
      if (!m.isMesh) return;
      const mats = (Array.isArray(m.material) ? m.material : [m.material]) as MeshStandardMaterial[];
      mats.forEach((mm) => {
        if (!mm.color) return;
        if (mm.userData.haori || mm.color.getHexString() === key) {
          if (!mm.userData.haori) {
            mm.userData.haori = true;
            mm.map = tex;
            mm.color.set("#FFFFFF");
            mm.needsUpdate = true;
          }
        }
      });
    });
  });
  return <group ref={ref}>{children}</group>;
};

export const ZEN_SKIN: Skin = {
  skin: "#FBE0C8",
  jacket: HAORI_KEY,
  pants: "#3A2418",
  shirt: "#3A2418",
  tie: null,
  shoes: "#B8875A",
  upper: HAORI_KEY,
  forearm: HAORI_KEY,
  cuff: "#FBE0C8",
  shin: "#3A2418",
};
export const ZEN_FACE: FaceState = {
  ...NEUTRAL,
  closed: true,
  browW: 11,
  browTilt: 0.12,
  browLift: 2,
  mouth: "line",
  blush: 0.25,
};

// gradient hair: big chibi mop of spikes, yellow on top, orange at the tips
const hairCol = (k: number) => {
  // k 0 = crown .. 1 = lowest spikes
  const a = new Color("#FFDC3C");
  const b = new Color("#FF7A1A");
  return "#" + a.lerp(b, Math.min(1, Math.max(0, k))).getHexString();
};
const ZenHair: React.FC<{ sway: [number, number] }> = ({ sway }) => (
  <group>
    <mesh position={[0, HY + 0.03, -0.012]} scale={[0.134, 0.16, 0.142]} castShadow>
      <sphereGeometry args={[1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
      <meshPhysicalMaterial color="#FFD43A" roughness={0.55} clearcoat={0.3} />
    </mesh>
    {/* four tiers of chunky spikes flowing DOWN the head; bangs over the brow */}
    {[0, 1, 2, 3].flatMap((tier) => {
      const n = [7, 12, 14, 9][tier];
      return Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + tier * 0.35;
        const front = Math.cos(a) > 0.55;
        if (tier === 3 && !front && Math.cos(a) > -0.2) return null; // tier 3 = bangs + back fringe only
        const r = [0.05, 0.11, 0.13, 0.12][tier];
        const y = HY + [0.16, 0.12, 0.05, -0.02][tier];
        const tilt = [0.45, 1.5, 2.15, 2.55][tier] + (front && tier >= 2 ? 0.2 : 0);
        const sw = (tier + 1) * 0.05;
        const len = [0.12, 0.14, 0.14, 0.12][tier] + rand(i * 7 + tier) * 0.05;
        return (
          <mesh
            key={`${tier}-${i}`}
            position={[Math.sin(a) * r, y, Math.cos(a) * r]}
            rotation={[Math.cos(a) * tilt + sway[0] * sw, 0, -Math.sin(a) * tilt + sway[1] * sw]}
            castShadow
          >
            <coneGeometry args={[[0.05, 0.05, 0.048, 0.04][tier], len, 5]} />
            <meshPhysicalMaterial color={hairCol(tier / 3 + rand(i) * 0.12)} roughness={0.55} flatShading />
          </mesh>
        );
      });
    })}
    {/* ears (visible in the beat-6 extreme close-up) */}
    {[1, -1].map((s) => (
      <group key={s} position={[s * 0.118, HY - 0.01, 0.0]} rotation={[0, s * 0.25, 0]}>
        <mesh scale={[0.35, 1, 0.75]}>
          <sphereGeometry args={[0.032, 12, 10]} />
          <meshPhysicalMaterial color="#F6D2B6" roughness={0.6} />
        </mesh>
        <mesh position={[s * 0.004, 0, 0.002]} scale={[0.2, 0.7, 0.5]}>
          <torusGeometry args={[0.024, 0.006, 6, 14]} />
          <meshPhysicalMaterial color="#E9B898" roughness={0.6} />
        </mesh>
      </group>
    ))}
  </group>
);

// haori skirt panels + kimono front + collar + katana, in the torso group
const ZenBody: React.FC<{ wind: number }> = ({ wind }) => (
  <group>
    {/* dark kimono strip down the front, white-edged collar V */}
    <mesh position={[0, 0.2, 0.098]} rotation={[0.06, 0, 0]}>
      <planeGeometry args={[0.1, 0.44]} />
      <meshStandardMaterial color="#3A2418" roughness={0.8} />
    </mesh>
    {[1, -1].map((s) => (
      <mesh key={s} position={[s * 0.04, 0.32, 0.1]} rotation={[0.06, 0, s * 0.42]}>
        <planeGeometry args={[0.022, 0.22]} />
        <meshStandardMaterial color="#F4EFE4" roughness={0.7} />
      </mesh>
    ))}
    {/* haori hem panels, flaring + fluttering */}
    {[
      { p: [0.105, -0.18, 0.09], w: 0.16, r: [0.12, 0, 0.08], ph: 0 },
      { p: [-0.105, -0.18, 0.09], w: 0.16, r: [0.12, 0, -0.08], ph: 1.3 },
      { p: [0, -0.18, -0.1], w: 0.38, r: [-0.12, 0, 0], ph: 2.1 },
      { p: [0.18, -0.18, 0], w: 0.2, r: [0, Math.PI / 2, 0.1], ph: 0.6 },
      { p: [-0.18, -0.18, 0], w: 0.2, r: [0, Math.PI / 2, -0.1], ph: 2.7 },
    ].map((pn, i) => (
      <group key={i} position={[pn.p[0], 0.02, pn.p[2]]} rotation={[pn.r[0] + Math.sin(wind * 2 + pn.ph) * 0.06 * (i === 2 ? -1 : 1), pn.r[1], pn.r[2]]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[pn.w, 0.46, 0.012]} />
          <meshStandardMaterial color={HAORI_KEY} roughness={0.75} />
        </mesh>
      </group>
    ))}
    {/* obi */}
    <mesh position={[0, 0.02, 0]} scale={[1, 1, 0.66]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.152, 0.032, 8, 24]} />
      <meshStandardMaterial color="#2A1A12" roughness={0.7} />
    </mesh>
    {/* katana at the left hip, angled back */}
    <group position={[0.17, 0.02, 0.04]} rotation={[1.25, 0.15, 0.12]}>
      <mesh position={[0, -0.25, 0]} castShadow>
        <boxGeometry args={[0.026, 0.62, 0.02]} />
        <meshPhysicalMaterial color="#1A1414" roughness={0.35} clearcoat={0.6} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.012, 12]} />
        <meshPhysicalMaterial color="#C8A040" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[0.022, 0.19, 0.018]} />
        <meshStandardMaterial color="#F2EEE4" roughness={0.8} />
      </mesh>
    </group>
  </group>
);

// wide kimono sleeve bell around the wrist (slot sits at the hand)
const Sleeve: React.FC<{ wind: number; ph: number }> = ({ wind, ph }) => (
  <group position={[0, 0.2, 0]} rotation={[Math.sin(wind * 2.2 + ph) * 0.08, 0, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.062, 0.115, 0.34, 14, 1, true]} />
      <meshStandardMaterial color={HAORI_KEY} roughness={0.75} side={2} />
    </mesh>
  </group>
);

export const Zenitsu: React.FC<{ pose?: Pose; face?: FaceState; sway?: [number, number]; wind?: number }> = ({
  pose,
  face,
  sway = [0, 0],
  wind = 0,
}) => (
  <HaoriPaint>
    <group scale={[0.95, 0.88, 0.95]}>
      <BaseCharacter
        skin={ZEN_SKIN}
        pose={pose}
        headScale={[1.62, 1.55, 1.62]}
        face={{ ...ZEN_FACE, ...face }}
        headSlot={<ZenHair sway={sway} />}
        backSlot={<ZenBody wind={wind} />}
        handLSlot={<Sleeve wind={wind} ph={0} />}
        handRSlot={<Sleeve wind={wind} ph={1.7} />}
      />
    </group>
  </HaoriPaint>
);

// a plain "you" figure for the beat-6 two-silhouette pull-back
export const YOU_SKIN: Skin = {
  skin: "#D8C8B8",
  jacket: "#4A5060",
  pants: "#30343E",
  shirt: "#4A5060",
  tie: null,
  shoes: "#22242A",
};
export const You: React.FC<{ pose?: Pose }> = ({ pose }) => (
  <BaseCharacter skin={YOU_SKIN} pose={pose} face={{ ...NEUTRAL, blank: true }} />
);
