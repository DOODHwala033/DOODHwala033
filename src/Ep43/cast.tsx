import { BaseCharacter, Pose, Skin } from "../InkMan/BaseCharacter";
import { GojoHair } from "../InkMan/characters";
import { FaceState, NEUTRAL } from "../InkMan/face";
import { HAND } from "../InkMan/motion";

// SUKUNA (EP43 sheet): pink spiky hair, black face markings, red eyes, wide
// grin; white kimono with black trim + patterned hem, black sash, black
// pants, sandals. The kimono skirt and sash are physics-driven (two-segment
// lag) by the caller via `cloth`.
const HY = 0.14;
const INK = "#121014";
export const SUKUNA_SKIN: Skin = {
  skin: "#F1D2BC",
  jacket: "#F6F4F0",
  pants: "#1A181C",
  shirt: "#F1D2BC",
  tie: null,
  shoes: "#6B4A32",
  upper: "#F6F4F0",
  forearm: "#F1D2BC",
  cuff: "#F6F4F0",
};
export const SUKUNA_FACE: FaceState = {
  ...NEUTRAL,
  marks: true,
  iris: "#C81D25",
  lid: 0.3,
  browTilt: -0.32,
  browW: 9,
  mouth: "teeth",
};

// black trim bands on the kimono (chest-local: origin at the waist)
const Kimono: React.FC<{ cloth: [number, number]; sash: [number, number] }> = ({
  cloth,
  sash,
}) => (
  <group>
    {/* crossed collar: black trim V over the open chest */}
    {[1, -1].map((s) => (
      <mesh
        key={s}
        position={[s * 0.045, 0.31, 0.112]}
        rotation={[0.08, 0, -s * 0.36]}
      >
        <boxGeometry args={[0.03, 0.27, 0.012]} />
        <meshStandardMaterial color={INK} roughness={0.7} />
      </mesh>
    ))}
    {/* black sash */}
    <mesh position={[0, 0.03, 0]} scale={[1, 1, 0.66]} castShadow>
      <cylinderGeometry args={[0.172, 0.17, 0.085, 16]} />
      <meshStandardMaterial color={INK} roughness={0.75} />
    </mesh>
    {/* sash tails: two-segment lag */}
    <group position={[0.07, 0.0, 0.11]} rotation={[sash[0], 0, sash[1]]}>
      <mesh position={[0, -0.07, 0]}>
        <boxGeometry args={[0.045, 0.14, 0.012]} />
        <meshStandardMaterial color={INK} roughness={0.75} />
      </mesh>
      <group
        position={[0, -0.14, 0]}
        rotation={[sash[0] * 0.8, 0, sash[1] * 0.8]}
      >
        <mesh position={[0, -0.06, 0]}>
          <boxGeometry args={[0.042, 0.12, 0.012]} />
          <meshStandardMaterial color={INK} roughness={0.75} />
        </mesh>
      </group>
    </group>
    {/* kimono skirt to mid-thigh: two segments, the tip lags the root */}
    <group position={[0, -0.02, 0]} rotation={[cloth[0], 0, cloth[1]]}>
      <mesh
        position={[0, -0.09, 0]}
        scale={[1, 1, 0.72]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.175, 0.2, 0.18, 16, 1, true]} />
        <meshPhysicalMaterial color="#F6F4F0" roughness={0.8} side={2} />
      </mesh>
      <group
        position={[0, -0.18, 0]}
        rotation={[cloth[0] * 0.9, 0, cloth[1] * 0.9]}
      >
        <mesh position={[0, -0.07, 0]} scale={[1, 1, 0.72]} castShadow>
          <cylinderGeometry args={[0.2, 0.225, 0.14, 16, 1, true]} />
          <meshPhysicalMaterial color="#F6F4F0" roughness={0.8} side={2} />
        </mesh>
        {/* patterned black hem band */}
        <mesh position={[0, -0.13, 0]} scale={[1, 1, 0.72]}>
          <cylinderGeometry args={[0.222, 0.227, 0.035, 16, 1, true]} />
          <meshStandardMaterial color={INK} roughness={0.7} side={2} />
        </mesh>
      </group>
    </group>
  </group>
);
// wrist tattoo bands (hand slot local)
const WristInk: React.FC = () => (
  <group position={[0, 0.07, 0]}>
    {[0, 0.03].map((y) => (
      <mesh key={y} position={[0, y, 0]}>
        <cylinderGeometry args={[0.033, 0.033, 0.012, 10, 1, true]} />
        <meshStandardMaterial color={INK} roughness={0.7} side={2} />
      </mesh>
    ))}
  </group>
);
export const Sukuna: React.FC<{
  pose?: Pose;
  face?: FaceState;
  cloth?: [number, number];
  sash?: [number, number];
  handFx?: React.ReactNode;
}> = ({ pose, face, cloth = [0, 0], sash = [0, 0], handFx }) => (
  <BaseCharacter
    skin={SUKUNA_SKIN}
    pose={pose}
    face={{ ...SUKUNA_FACE, ...face }}
    headSlot={
      <group position={[0, 0.006, 0]}>
        <GojoHair color="#F28AA0" scale={0.82} />
      </group>
    }
    handLSlot={<WristInk />}
    handRSlot={
      <>
        <WristInk />
        {handFx}
      </>
    }
    backSlot={<Kimono cloth={cloth} sash={sash} />}
  />
);
export const SUKUNA_POSE = {
  // stands on the steps and lets the domain work: weight on one leg, hands loose
  stand: {
    ground: true,
    hipShift: 0.035,
    hipRoll: 0.05,
    thighR: 0.1,
    kneeR: 0.12,
    headPitch: 0.08,
    armL: { x: 0.05, z: 0.12, elbow: -0.3, ...HAND.relaxed },
    armR: { x: 0.05, z: 0.12, elbow: -0.3, ...HAND.relaxed },
  } as Pose,
  // right hand raised, fingers flexing before the Shrine fires
  flex: {
    ground: true,
    hipShift: 0.035,
    headPitch: 0.12,
    armR: { x: -1.4, z: 0.35, elbow: -0.9, ...HAND.claw },
    armL: { x: 0.05, z: 0.12, elbow: -0.3, ...HAND.relaxed },
  } as Pose,
};

// a cursed spirit (Shibuya flashback): hunched purple silhouette with horns
export const Curse: React.FC<{ pose?: Pose }> = ({ pose }) => (
  <group scale={[1.25, 1.1, 1.25]}>
    <BaseCharacter
      skin={{
        skin: "#5A2E7A",
        jacket: "#43215C",
        pants: "#2E1840",
        shirt: "#43215C",
        tie: null,
        shoes: "#1E1028",
      }}
      pose={pose}
      face={{
        ...NEUTRAL,
        iris: "#FFD02A",
        lid: 0,
        eyeOpen: 1.3,
        mouth: "teeth",
        browTilt: -0.5,
        glow: "#FFD02A",
      }}
      headSlot={
        <group>
          {[1, -1].map((s) => (
            <mesh
              key={s}
              position={[s * 0.08, HY + 0.17, 0]}
              rotation={[0, 0, -s * 0.4]}
            >
              <coneGeometry args={[0.035, 0.18, 6]} />
              <meshStandardMaterial color="#E8D8C0" />
            </mesh>
          ))}
        </group>
      }
    />
  </group>
);
export const CURSE_LUNGE: Pose = {
  ground: true,
  lean: 0.55,
  thighL: -0.9,
  kneeL: 1.0,
  thighR: 0.55,
  kneeR: 0.3,
  headPitch: -0.3,
  armL: { x: -1.6, z: 0.4, elbow: -0.3, ...HAND.claw },
  armR: { x: -1.3, z: 0.3, elbow: -0.5, ...HAND.claw },
};
