import { useMemo } from "react";
import { Quaternion, Shape, Vector3 } from "three";
import { BaseCharacter, Pose, Skin } from "../InkMan/BaseCharacter";
import { GojoHair } from "../InkMan/characters";
import { SimpleHair } from "../InkMan/ep/cast";
import { FaceState, NEUTRAL } from "../InkMan/face";
import { HAND } from "../InkMan/motion";
import { V3 } from "./physics";

// EP42 cast, locked to the master character sheet. All three are the one
// InkMan body; costume, hair and props make the characters.
const HY = 0.14;
const rand = (i: number) => {
  const s = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
  return s - Math.floor(s);
};
const Mat: React.FC<{
  c: string;
  r?: number;
  m?: number;
  e?: string;
  ei?: number;
}> = ({ c, r = 0.55, m = 0, e, ei = 0 }) => (
  <meshPhysicalMaterial
    color={c}
    roughness={r}
    metalness={m}
    clearcoat={0.25}
    clearcoatRoughness={0.5}
    emissive={e ?? "#000000"}
    emissiveIntensity={ei}
  />
);

// ---------------------------------------------------------------- GOJO
// spiky white hair, black blindfold, dark high-collar uniform, smirk
export const GOJO_SKIN: Skin = {
  skin: "#F2DCCB",
  jacket: "#15171E",
  pants: "#15171E",
  shirt: "#15171E",
  tie: null,
  shoes: "#0C0C0F",
  upper: "#15171E",
  forearm: "#15171E",
  cuff: "#1E212A",
};
const GojoUniform: React.FC = () => (
  <group>
    {/* high standing collar */}
    <mesh position={[0, 0.47, 0]} scale={[1, 1, 0.92]}>
      <cylinderGeometry args={[0.07, 0.085, 0.09, 18, 1, true]} />
      <meshPhysicalMaterial color="#15171E" roughness={0.55} side={2} />
    </mesh>
    {/* gold buttons down the front */}
    {[0.38, 0.3, 0.22, 0.14, 0.06].map((y, i) => {
      const r = 0.15 + (0.05 * y) / 0.44;
      return (
        <mesh key={i} position={[0, y, r * 0.53 + 0.006]}>
          <sphereGeometry args={[0.011, 10, 8]} />
          <Mat c="#D9A532" r={0.25} m={0.9} />
        </mesh>
      );
    })}
    {/* belt line */}
    <mesh position={[0, 0.01, 0]} scale={[1, 1, 0.6]}>
      <cylinderGeometry args={[0.158, 0.157, 0.03, 16, 1, true]} />
      <meshPhysicalMaterial color="#0B0C10" roughness={0.6} side={2} />
    </mesh>
  </group>
);
const Blindfold: React.FC = () => (
  <group>
    <mesh position={[0, HY + 0.02, 0]} scale={[0.119, 1, 0.128]} castShadow>
      <cylinderGeometry args={[1, 1, 0.062, 30, 1, true]} />
      <meshPhysicalMaterial color="#0E0E11" roughness={0.6} side={2} />
    </mesh>
    {/* knot at the back of the head (tails are simulated in world space) */}
    <mesh position={[0.02, HY + 0.02, -0.13]} scale={[1, 0.8, 0.7]}>
      <sphereGeometry args={[0.025, 10, 8]} />
      <meshPhysicalMaterial color="#0E0E11" roughness={0.6} />
    </mesh>
  </group>
);
export const GOJO_FACE: FaceState = {
  ...NEUTRAL,
  mouth: "smirk",
  noEyes: true,
  lid: 0.15,
  browTilt: -0.05,
};
export const Gojo: React.FC<{
  pose?: Pose;
  face?: FaceState;
  // hair inertia: small tilt (rad) from the head's motion, from physics
  hair?: [number, number];
  handR?: React.ReactNode;
  handL?: React.ReactNode;
  // uniform colour override (EP43 sheet: navy)
  uniform?: string;
}> = ({ pose, face, hair = [0, 0], handR, handL, uniform }) => (
  <BaseCharacter
    skin={
      uniform
        ? { ...GOJO_SKIN, jacket: uniform, pants: uniform, shirt: uniform, upper: uniform, forearm: uniform }
        : GOJO_SKIN
    }
    pose={pose}
    face={{ ...GOJO_FACE, ...face }}
    headSlot={
      <>
        <group position={[0, HY, 0]} rotation={[hair[0], 0, hair[1]]}>
          <group position={[0, -HY, 0]}>
            <GojoHair />
          </group>
        </group>
        <Blindfold />
      </>
    }
    handLSlot={handL}
    handRSlot={handR}
    backSlot={<GojoUniform />}
  />
);
// world-space anchor of the blindfold knot, in head-local coordinates
export const GOJO_KNOT: V3 = [0.02, HY + 0.02, -0.14];

// ---------------------------------------------------------------- MAKIMA
// salmon-pink hair, one long braid, amber ringed eyes, black suit + tie
export const MAKIMA_PINK = "#F2907F";
export const MAKIMA_SKIN: Skin = {
  skin: "#F7E3D6",
  jacket: "#16161B",
  pants: "#16161B",
  shirt: "#F3F1EC",
  tie: "#0D0D10",
  shoes: "#0C0C0E",
  upper: "#16161B",
  forearm: "#16161B",
  cuff: "#F3F1EC",
};
export const MAKIMA_FACE: FaceState = {
  ...NEUTRAL,
  mouth: "smile",
  ring: true,
  iris: "#E8922A",
  lashes: true,
  lid: 0.22,
  browTilt: 0.04,
};
const MakimaHair: React.FC = () => (
  <group>
    <SimpleHair color={MAKIMA_PINK} long />
    {/* full back of the head down to the nape */}
    <mesh
      position={[0, HY + 0.005, -0.004]}
      scale={[0.121, 0.162, 0.13]}
      castShadow
    >
      <sphereGeometry args={[1, 24, 16, Math.PI, Math.PI, 0, Math.PI * 0.68]} />
      <Mat c={MAKIMA_PINK} r={0.5} />
    </mesh>
    {/* long side locks framing the face */}
    {[1, -1].map((s) => (
      <mesh
        key={s}
        position={[s * 0.106, HY - 0.05, 0.03]}
        rotation={[0.05, 0, s * 0.06]}
        castShadow
      >
        <capsuleGeometry args={[0.02, 0.2, 4, 8]} />
        <Mat c={MAKIMA_PINK} r={0.5} />
      </mesh>
    ))}
    {/* braid root at the nape */}
    <mesh position={[0, HY - 0.08, -0.105]} scale={[1, 1.1, 0.9]} castShadow>
      <sphereGeometry args={[0.045, 12, 10]} />
      <Mat c={MAKIMA_PINK} r={0.5} />
    </mesh>
  </group>
);
// braid root in head-local coordinates
export const MAKIMA_BRAID_ROOT: V3 = [0, HY - 0.11, -0.11];
export const Makima: React.FC<{
  pose?: Pose;
  face?: FaceState;
  handR?: React.ReactNode;
  handL?: React.ReactNode;
  ghost?: number;
}> = ({ pose, face, handR, handL }) => (
  <BaseCharacter
    skin={MAKIMA_SKIN}
    pose={pose}
    face={{ ...MAKIMA_FACE, ...face }}
    headSlot={<MakimaHair />}
    handLSlot={handL}
    handRSlot={handR}
    backSlot={
      // suit lapels
      <group>
        {[1, -1].map((s) => (
          <mesh
            key={s}
            position={[s * 0.05, 0.33, 0.104]}
            rotation={[0.07, 0, -s * 0.38]}
          >
            <boxGeometry args={[0.035, 0.2, 0.012]} />
            <Mat c="#0F0F13" r={0.45} />
          </mesh>
        ))}
      </group>
    }
  />
);

// simulated braid drawn in world space from rope points
export const Braid: React.FC<{
  pts: V3[];
  color?: string;
  opacity?: number;
}> = ({ pts, color = MAKIMA_PINK, opacity = 1 }) => {
  const n = pts.length;
  return (
    <group>
      {pts.slice(1).map((p, i) => {
        const a = new Vector3(...pts[i]);
        const b = new Vector3(...p);
        const mid = a.clone().add(b).multiplyScalar(0.5);
        const dir = b.clone().sub(a);
        const len = dir.length();
        const q = new Quaternion().setFromUnitVectors(
          new Vector3(0, 1, 0),
          dir.normalize(),
        );
        const r = 0.036 * (1 - 0.45 * (i / n));
        return (
          <group key={i} position={mid.toArray()} quaternion={q}>
            {/* two interleaved lobes per segment read as a plait */}
            {[-1, 1].map((s) => (
              <mesh
                key={s}
                position={[s * r * 0.35, s * len * 0.18, 0]}
                rotation={[0, 0, s * 0.5]}
                scale={[1, 1.35, 0.9]}
                castShadow
              >
                <sphereGeometry args={[r, 10, 8]} />
                <meshPhysicalMaterial
                  color={i % 2 ? "#E57E6E" : color}
                  roughness={0.5}
                  clearcoat={0.3}
                  transparent={opacity < 1}
                  opacity={opacity}
                />
              </mesh>
            ))}
          </group>
        );
      })}
      {/* hair tie + tuft at the end */}
      <group position={pts[n - 1]}>
        <mesh>
          <torusGeometry args={[0.022, 0.008, 6, 12]} />
          <meshStandardMaterial color="#141418" />
        </mesh>
        <mesh position={[0, -0.06, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.03, 0.11, 8]} />
          <meshPhysicalMaterial
            color={color}
            roughness={0.5}
            transparent={opacity < 1}
            opacity={opacity}
          />
        </mesh>
      </group>
    </group>
  );
};

// ribbon (blindfold tail) from rope points
export const Ribbon: React.FC<{ pts: V3[]; w?: number; color?: string }> = ({
  pts,
  w = 0.04,
  color = "#0E0E11",
}) => (
  <group>
    {pts.slice(1).map((p, i) => {
      const a = new Vector3(...pts[i]);
      const b = new Vector3(...p);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const dir = b.clone().sub(a);
      const q = new Quaternion().setFromUnitVectors(
        new Vector3(0, 1, 0),
        dir.clone().normalize(),
      );
      return (
        <mesh key={i} position={mid.toArray()} quaternion={q} castShadow>
          <boxGeometry
            args={[w * (1 - i * 0.06), dir.length() + 0.008, 0.006]}
          />
          <meshPhysicalMaterial color={color} roughness={0.6} side={2} />
        </mesh>
      );
    })}
  </group>
);

// ---------------------------------------------------------------- DENJI
// messy blond hair, chainsaw blade from the forehead, white shirt, hearts
export const DENJI_SKIN: Skin = {
  skin: "#F4D6C0",
  jacket: "#F5F5F1",
  pants: "#3A2A1E",
  shirt: "#F5F5F1",
  tie: "#121214",
  shoes: "#6E4C2F",
  upper: "#F5F5F1",
  forearm: "#F5F5F1",
  cuff: "#F5F5F1",
};
const DENJI_SPIKES = Array.from({ length: 22 }, (_, i) => {
  const yaw = rand(i) * Math.PI * 2;
  const e = 0.2 + rand(i + 40) * 1.15;
  const n = new Vector3(
    Math.sin(e) * Math.sin(yaw),
    Math.cos(e),
    Math.sin(e) * Math.cos(yaw),
  );
  const dir = n
    .clone()
    .add(new Vector3((rand(i + 7) - 0.5) * 0.9, 0.2, (rand(i + 9) - 0.5) * 0.9))
    .normalize();
  const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir);
  const len = 0.08 + rand(i + 3) * 0.07;
  const base = new Vector3(
    n.x * 0.112,
    0.03 + n.y * 0.13,
    n.z * 0.12,
  ).multiplyScalar(0.95);
  return {
    pos: base.addScaledVector(dir, len * 0.35).toArray() as V3,
    q: q.toArray() as [number, number, number, number],
    len,
  };
}).filter((s) => !(s.pos[2] > 0.07 && s.pos[1] < 0.1));
const DenjiHair: React.FC = () => (
  <group position={[0, HY, 0]}>
    <mesh position={[0, 0.03, -0.006]} scale={[0.118, 0.13, 0.127]} castShadow>
      <sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
      <Mat c="#F2C14E" r={0.6} />
    </mesh>
    {DENJI_SPIKES.map((s, i) => (
      <mesh key={i} position={s.pos} quaternion={s.q} castShadow>
        <coneGeometry args={[0.034, s.len, 5]} />
        <Mat c={i % 3 ? "#F2C14E" : "#E4AE3A"} r={0.6} />
      </mesh>
    ))}
  </group>
);
const blade = (() => {
  const s = new Shape();
  s.moveTo(-0.035, 0);
  s.lineTo(0.035, 0);
  s.lineTo(0.035, 0.24);
  s.absarc(0, 0.24, 0.035, 0, Math.PI, false);
  s.lineTo(-0.035, 0);
  return s;
})();
const Chainsaw: React.FC = () => (
  <group position={[0, HY + 0.15, 0.07]} rotation={[-0.35, 0, 0]}>
    {/* orange housing in the forehead */}
    <mesh position={[0, -0.01, 0]}>
      <boxGeometry args={[0.07, 0.05, 0.05]} />
      <Mat c="#E0482A" r={0.4} />
    </mesh>
    <mesh position={[0, 0.02, -0.006]}>
      <extrudeGeometry args={[blade, { depth: 0.012, bevelEnabled: false }]} />
      <Mat c="#C9CDD4" r={0.25} m={0.75} />
    </mesh>
    {/* chain teeth along the edge */}
    {Array.from({ length: 16 }, (_, i) => {
      const u = i / 15;
      const side = i < 8 ? -1 : 1;
      const y = 0.03 + (i < 8 ? u * 2 : (1 - u) * 2) * 0.22;
      return (
        <mesh key={i} position={[side * 0.041, Math.min(0.26, y), 0]}>
          <boxGeometry args={[0.012, 0.018, 0.016]} />
          <Mat c="#6E737C" r={0.35} m={0.8} />
        </mesh>
      );
    })}
  </group>
);
export const DENJI_FACE: FaceState = {
  ...NEUTRAL,
  happy: true,
  mouth: "grin",
  blush: 0.85,
  freckles: true,
  browTilt: 0.15,
};
export const Denji: React.FC<{ pose?: Pose }> = ({ pose }) => (
  <BaseCharacter
    skin={DENJI_SKIN}
    pose={pose}
    face={DENJI_FACE}
    headSlot={
      <>
        <DenjiHair />
        <Chainsaw />
      </>
    }
  />
);

// ---------------------------------------------------------------- citizens / silhouettes
// grey citizen silhouette (cheap, for crowds)
export const Citizen: React.FC<{
  c?: string;
  t: number;
  seed: number;
  glow?: number;
  opacity?: number;
}> = ({ c = "#7E838C", t, seed, glow = 0, opacity = 1 }) => {
  const sway = Math.sin(t * 1.3 + seed * 2.7) * 0.02;
  const tr = opacity < 1;
  return (
    <group rotation={[0, 0, sway]}>
      <mesh position={[0, 0.62, 0]} castShadow>
        <capsuleGeometry args={[0.17, 0.62, 4, 10]} />
        <meshStandardMaterial
          color={c}
          roughness={0.85}
          emissive="#FFC24A"
          emissiveIntensity={glow}
          transparent={tr}
          opacity={opacity}
        />
      </mesh>
      <mesh position={[0, 1.36, 0]} castShadow>
        <sphereGeometry args={[0.13, 14, 10]} />
        <meshStandardMaterial
          color={c}
          roughness={0.85}
          emissive="#FFC24A"
          emissiveIntensity={glow}
          transparent={tr}
          opacity={opacity}
        />
      </mesh>
    </group>
  );
};

// floating hearts (Denji vignette, the Gojo gag)
const heartShape = (() => {
  const s = new Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(-0.15, -0.35, -0.6, -0.1, -0.6, 0.2);
  s.bezierCurveTo(-0.6, 0.5, -0.25, 0.62, 0, 0.35);
  s.bezierCurveTo(0.25, 0.62, 0.6, 0.5, 0.6, 0.2);
  s.bezierCurveTo(0.6, -0.1, 0.15, -0.35, 0, -0.5);
  return s;
})();
export const Heart: React.FC<{ s?: number; color?: string; pop?: number }> = ({
  s = 0.1,
  color = "#FF6F9C",
  pop = 0,
}) => {
  const geo = useMemo(() => heartShape, []);
  if (pop >= 1) return null;
  const k = s * (1 + pop * 0.6);
  return (
    <mesh scale={[k, k, k]}>
      <extrudeGeometry
        args={[
          geo,
          {
            depth: 0.25,
            bevelEnabled: true,
            bevelThickness: 0.08,
            bevelSize: 0.08,
            bevelSegments: 3,
          },
        ]}
      />
      <meshPhysicalMaterial
        color={color}
        roughness={0.25}
        clearcoat={1}
        emissive={color}
        emissiveIntensity={0.25}
        transparent={pop > 0}
        opacity={1 - pop}
      />
    </mesh>
  );
};

// ---------------------------------------------------------------- poses
export const POSE = {
  // Gojo: cocky, relaxed, hands in pockets
  pockets: {
    ground: true,
    hipShift: 0.03,
    hipRoll: 0.04,
    headPitch: -0.06,
    headRoll: 0.05,
    thighL: -0.06,
    thighR: 0.08,
    kneeR: 0.1,
    armL: { x: 0.18, z: 0.12, elbow: -0.7, twist: -0.5, ...HAND.fist },
    armR: { x: 0.18, z: 0.12, elbow: -0.7, twist: -0.5, ...HAND.fist },
  } as Pose,
  // Gojo pressing down on the cube (slam)
  slam: {
    ground: true,
    lean: 0.35,
    thighL: -0.5,
    kneeL: 0.7,
    thighR: 0.3,
    kneeR: 0.35,
    headPitch: 0.25,
    armR: { x: -1.25, z: 0.15, elbow: -0.25, ...HAND.open, wrist: -0.6 },
    armL: { x: 0.3, z: 0.25, elbow: -0.4, ...HAND.relaxed },
  } as Pose,
  // Gojo: two fingers raised (Hollow Purple)
  twoFinger: {
    ground: true,
    lean: -0.05,
    thighL: -0.2,
    thighR: 0.25,
    kneeL: 0.15,
    headPitch: -0.1,
    armR: { x: -1.6, z: 0.35, elbow: -1.35, ...HAND.twoFinger, wrist: 0.1 },
    armL: { x: 0.18, z: 0.12, elbow: -0.7, twist: -0.5, ...HAND.fist },
  } as Pose,
  // Gojo swats a heart away
  swat: {
    ground: true,
    headYaw: 0.25,
    armR: { x: -1.2, z: 0.9, elbow: -0.5, ...HAND.open },
    armL: { x: 0.18, z: 0.12, elbow: -0.7, twist: -0.5, ...HAND.fist },
  } as Pose,
  // Makima: still, centred, hands behind back
  behind: {
    ground: true,
    headPitch: 0.02,
    armL: { x: 0.45, z: -0.02, twist: -1.3, elbow: -1.45, ...HAND.relaxed },
    armR: { x: 0.45, z: -0.02, twist: 1.3, elbow: -1.45, ...HAND.relaxed },
  } as Pose,
  // Denji: hands behind back, happy rock on the heels
  denji: {
    ground: true,
    headRoll: 0.12,
    headPitch: -0.05,
    armL: { x: 0.45, z: -0.02, twist: -1.3, elbow: -1.45, ...HAND.relaxed },
    armR: { x: 0.45, z: -0.02, twist: 1.3, elbow: -1.45, ...HAND.relaxed },
  } as Pose,
  // PM signing at a desk (seated)
  signing: {
    ground: false,
    thighL: -1.5,
    thighR: -1.5,
    kneeL: 1.5,
    kneeR: 1.5,
    lean: 0.35,
    headPitch: 0.4,
    armR: { x: -1.2, z: 0.1, elbow: -0.9, ...HAND.claw },
    armL: { x: -0.9, z: 0.15, elbow: -1.1, ...HAND.open },
  } as Pose,
};
