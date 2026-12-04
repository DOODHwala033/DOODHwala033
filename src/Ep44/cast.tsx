import { BaseCharacter, Pose, Skin } from "../InkMan/BaseCharacter";
import { FaceState, NEUTRAL } from "../InkMan/face";

// TODO (EP44 sheet): topknot, face scar, navy uniform, khaki trousers, brown
// boots, a big build — and the VIBRASLAP in his right hand (the swap trigger,
// visible in every swap beat). Topknot and jacket hem are driven by physics
// (`lag`) so they trail each swap landing by a frame.
const HY = 0.14;
export const TODO_SKIN: Skin = {
  skin: "#D9A57A",
  jacket: "#1F2A4C",
  pants: "#B8A47E",
  shirt: "#1F2A4C",
  tie: null,
  shoes: "#5A3A22",
  upper: "#1F2A4C",
  forearm: "#1F2A4C",
  cuff: "#2A365C",
};
export const TODO_FACE: FaceState = {
  ...NEUTRAL,
  scarEye: true,
  iris: "#2A1A12",
  lid: 0.2,
  browTilt: -0.3,
  browW: 13,
  mouth: "smirk",
};
const Hair: React.FC<{ lag: [number, number] }> = ({ lag }) => (
  <group>
    {/* close-cropped black cap */}
    <mesh position={[0, HY + 0.012, -0.006]} scale={[0.118, 0.155, 0.127]} castShadow>
      <sphereGeometry args={[1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.46]} />
      <meshPhysicalMaterial color="#121214" roughness={0.75} />
    </mesh>
    {/* the topknot trails the head by a frame */}
    <group position={[0, HY + 0.14, -0.04]} rotation={[lag[0], 0, lag[1]]}>
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.03, 0.04, 10]} />
        <meshPhysicalMaterial color="#121214" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.065, 0]} castShadow>
        <sphereGeometry args={[0.048, 14, 10]} />
        <meshPhysicalMaterial color="#121214" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <torusGeometry args={[0.026, 0.008, 6, 12]} />
        <meshStandardMaterial color="#C8A040" />
      </mesh>
    </group>
    {/* sideburns */}
    {[1, -1].map((s) => (
      <mesh key={s} position={[s * 0.108, HY - 0.03, 0.02]} scale={[0.4, 1, 0.6]}>
        <sphereGeometry args={[0.04, 8, 6]} />
        <meshPhysicalMaterial color="#121214" roughness={0.8} />
      </mesh>
    ))}
  </group>
);
// gakuran details: high collar, gold buttons, a hem that lags the hips
const Uniform: React.FC<{ hem: [number, number] }> = ({ hem }) => (
  <group>
    <mesh position={[0, 0.47, 0]} scale={[1, 1, 0.92]}>
      <cylinderGeometry args={[0.072, 0.086, 0.08, 16, 1, true]} />
      <meshPhysicalMaterial color="#1F2A4C" roughness={0.6} side={2} />
    </mesh>
    {[0.38, 0.29, 0.2, 0.11].map((y, i) => (
      <mesh key={i} position={[0, y, (0.15 + (0.05 * y) / 0.44) * 0.53 + 0.007]}>
        <sphereGeometry args={[0.012, 10, 8]} />
        <meshPhysicalMaterial color="#D9A532" metalness={0.9} roughness={0.25} />
      </mesh>
    ))}
    <group position={[0, 0.0, 0]} rotation={[hem[0], 0, hem[1]]}>
      <mesh position={[0, -0.05, 0]} scale={[1, 1, 0.66]} castShadow>
        <cylinderGeometry args={[0.165, 0.19, 0.11, 16, 1, true]} />
        <meshPhysicalMaterial color="#1F2A4C" roughness={0.6} side={2} />
      </mesh>
    </group>
  </group>
);

// the vibraslap: wooden ball on a bent steel rod, rattle box at the far end.
// Held by the rod's middle; `ring` 0..1 = how hard it is ringing (blur/shake)
export const Vibraslap: React.FC<{ ring?: number }> = ({ ring = 0 }) => {
  const j = ring * 0.02;
  return (
    <group position={[0, -0.02, 0.03]} rotation={[0.2, 0, 0]}>
      {/* rod: a U bend */}
      <mesh position={[0, 0.05, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.07, 0.006, 6, 24, Math.PI]} />
        <meshPhysicalMaterial color="#C8CCD4" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.05, 0.07]}>
        <cylinderGeometry args={[0.006, 0.006, 0.16, 6]} />
        <meshPhysicalMaterial color="#C8CCD4" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.05, -0.07]}>
        <cylinderGeometry args={[0.006, 0.006, 0.12, 6]} />
        <meshPhysicalMaterial color="#C8CCD4" metalness={0.9} roughness={0.25} />
      </mesh>
      {/* wooden ball (bottom of the long arm) */}
      <mesh position={[j, -0.035, 0.07]} castShadow>
        <sphereGeometry args={[0.032, 14, 10]} />
        <meshPhysicalMaterial color="#8A4A22" roughness={0.45} clearcoat={0.5} />
      </mesh>
      {/* rattle box (bottom of the short arm) */}
      <mesh position={[-j, -0.025, -0.07]} castShadow>
        <boxGeometry args={[0.05, 0.045, 0.1]} />
        <meshPhysicalMaterial color="#A86A32" roughness={0.5} clearcoat={0.4} />
      </mesh>
    </group>
  );
};

export const Todo: React.FC<{
  pose?: Pose;
  face?: FaceState;
  lag?: [number, number];
  ring?: number;
  handFx?: React.ReactNode;
}> = ({ pose, face, lag = [0, 0], ring = 0, handFx }) => (
  <group scale={[1.12, 1.05, 1.1]}>
    <BaseCharacter
      skin={TODO_SKIN}
      pose={pose}
      headScale={[0.95, 0.98, 0.96]}
      face={{ ...TODO_FACE, ...face }}
      headSlot={<Hair lag={lag} />}
      handRSlot={
        <>
          <Vibraslap ring={ring} />
          {handFx}
        </>
      }
      backSlot={<Uniform hem={[lag[0] * 0.6, lag[1] * 0.6]} />}
    />
  </group>
);
