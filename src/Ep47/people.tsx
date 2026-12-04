import { BaseCharacter, Pose, Skin } from "../InkMan/BaseCharacter";
import { FaceState, NEUTRAL } from "../InkMan/face";
import { alive, over } from "../InkMan/motion";
import { rand, V3 } from "../Ep42/physics";

// Everyone the viewer hears: one body, re-skinned. Hair is a few low-poly
// pieces in the head frame (head sphere centre y 0.14, radii .112/.15/.12).
export type Hair = "short" | "bun" | "long" | "cap" | "curly" | "buzz";
export type PLook = { skin: Skin; hair: Hair; hairCol: string; shades?: boolean; face?: FaceState };

const Cap: React.FC<{ c: string; s?: [number, number, number]; y?: number }> = ({ c, s = [0.122, 0.135, 0.132], y = 0.165 }) => (
  <mesh position={[0, y, -0.012]} scale={s} castShadow>
    <sphereGeometry args={[1, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
    <meshStandardMaterial color={c} roughness={0.75} flatShading />
  </mesh>
);
export const HairMesh: React.FC<{ hair: Hair; c: string; shades?: boolean }> = ({ hair, c, shades }) => (
  <group>
    {hair === "buzz" ? <Cap c={c} s={[0.116, 0.12, 0.125]} y={0.17} /> : null}
    {hair === "short" || hair === "bun" || hair === "long" ? <Cap c={c} /> : null}
    {hair === "short" ? (
      <mesh position={[0.03, 0.27, 0.07]} rotation={[0.9, 0, -0.3]} castShadow>
        <coneGeometry args={[0.07, 0.09, 5]} />
        <meshStandardMaterial color={c} roughness={0.75} flatShading />
      </mesh>
    ) : null}
    {hair === "bun" ? (
      <mesh position={[0, 0.3, -0.07]} castShadow>
        <icosahedronGeometry args={[0.055, 0]} />
        <meshStandardMaterial color={c} roughness={0.75} flatShading />
      </mesh>
    ) : null}
    {hair === "long" ? (
      <mesh position={[0, 0.07, -0.085]} rotation={[0.08, 0, 0]} castShadow>
        <boxGeometry args={[0.235, 0.3, 0.07]} />
        <meshStandardMaterial color={c} roughness={0.75} flatShading />
      </mesh>
    ) : null}
    {hair === "curly"
      ? Array.from({ length: 11 }, (_, i) => {
          const a = (i / 11) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.sin(a) * 0.09, 0.22 + (i % 3) * 0.02, Math.cos(a) * 0.09 - 0.02]} castShadow>
              <icosahedronGeometry args={[0.055, 0]} />
              <meshStandardMaterial color={c} roughness={0.8} flatShading />
            </mesh>
          );
        })
      : null}
    {hair === "curly" ? <Cap c={c} /> : null}
    {hair === "cap" ? (
      <group>
        <Cap c={c} s={[0.125, 0.12, 0.135]} y={0.175} />
        <mesh position={[0, 0.2, 0.125]} rotation={[0.12, 0, 0]} castShadow>
          <boxGeometry args={[0.18, 0.014, 0.12]} />
          <meshStandardMaterial color={c} roughness={0.7} />
        </mesh>
      </group>
    ) : null}
    {shades ? (
      <group position={[0, 0.15, 0.118]}>
        {[1, -1].map((s) => (
          <mesh key={s} position={[s * 0.045, 0, 0]}>
            <boxGeometry args={[0.07, 0.038, 0.012]} />
            <meshPhysicalMaterial color="#0A0A10" roughness={0.1} clearcoat={1} metalness={0.4} />
          </mesh>
        ))}
        <mesh>
          <boxGeometry args={[0.03, 0.008, 0.01]} />
          <meshStandardMaterial color="#0A0A10" />
        </mesh>
      </group>
    ) : null}
  </group>
);

export const Person: React.FC<{ look: PLook; pose: Pose; p: V3; yaw?: number; face?: FaceState; scale?: number; handR?: React.ReactNode; handL?: React.ReactNode }> = ({
  look: L,
  pose,
  p,
  yaw = 0,
  face,
  scale = 1,
  handR,
  handL,
}) => (
  <group position={p} rotation={[0, yaw, 0]} scale={[scale, scale, scale]}>
    <BaseCharacter
      skin={L.skin}
      pose={pose}
      face={{ ...NEUTRAL, ...L.face, ...face }}
      headSlot={<HairMesh hair={L.hair} c={L.hairCol} shades={L.shades} />}
      handRSlot={handR}
      handLSlot={handL}
    />
  </group>
);

// a bright, varied crowd palette (party clothes, readable against warm walls)
const SKINS = ["#F1D2BC", "#D9A985", "#B98262", "#8C5C3E", "#F5DCC8", "#C99572"];
const TOPS = ["#E0475A", "#2F9C8C", "#F2B33A", "#5A6BD8", "#E8E2D6", "#8A4FB8", "#2F7FD0", "#F07A3A", "#3FB06A", "#D8558E"];
const PANTS = ["#2A2E3A", "#3B4A6A", "#5A4636", "#1E2028", "#6A6E78"];
const HAIRS: Hair[] = ["short", "bun", "long", "cap", "curly", "buzz"];
const HCOL = ["#1C1612", "#4A2E1E", "#7A4A28", "#C8A060", "#2A2A30", "#8A3A2A"];
export const crowdLook = (i: number): PLook => {
  const top = TOPS[i % TOPS.length];
  return {
    skin: {
      skin: SKINS[(i * 7) % SKINS.length],
      jacket: top,
      pants: PANTS[(i * 3) % PANTS.length],
      shirt: i % 3 === 0 ? "#F4F0E8" : top,
      tie: null,
      shoes: i % 2 ? "#F2F2F2" : "#22222A",
    },
    hair: HAIRS[(i * 5) % HAIRS.length],
    hairCol: HCOL[(i * 4 + 1) % HCOL.length],
    face: { mouth: (["smile", "open", "line", "grin", "smirk"] as const)[i % 5] },
  };
};

// people talking: idle + conversational hand gestures + head turns
export const chat = (t: number, seed: number, toward = 0, energy = 1): Pose => {
  const g = (Math.sin(t * 2.1 + seed * 3) + 1) / 2;
  const g2 = (Math.sin(t * 1.4 + seed * 5) + 1) / 2;
  const talkArm = rand(seed * 13) > 0.5;
  const gesture = {
    x: -0.45 - g * 0.5 * energy,
    z: 0.12 + g2 * 0.15,
    elbow: -1.35 - g * 0.5 * energy,
    twist: -0.3 + g2 * 0.4,
    curl: 0.15 + g2 * 0.3,
    wrist: -0.2 + g * 0.3,
  };
  return alive(t + seed * 7, {
    headYaw: toward + Math.sin(t * 0.8 + seed) * 0.18,
    headPitch: -0.04 + Math.sin(t * 2.6 + seed) * 0.04,
    lean: 0.03 + Math.sin(t * 0.9 + seed) * 0.03,
    ...(talkArm ? { armR: gesture } : { armL: gesture }),
  });
};
// holding a drink at chest height
export const withDrink = (p: Pose, t: number, seed: number): Pose =>
  over(p, { armL: { x: -0.35 + Math.sin(t * 0.7 + seed) * 0.08, z: 0.05, elbow: -2.0, twist: 0.4, curl: 0.7 } });
export const Cup: React.FC<{ c?: string }> = ({ c = "#E8F4FF" }) => (
  <mesh position={[0, -0.02, 0.03]} rotation={[0, 0, 0]}>
    <cylinderGeometry args={[0.035, 0.028, 0.11, 10]} />
    <meshPhysicalMaterial color={c} roughness={0.1} transmission={0.4} transparent opacity={0.8} />
  </mesh>
);
