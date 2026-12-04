import { AdditiveBlending } from "three";
import { BaseCharacter, Pose, Skin } from "../InkMan/BaseCharacter";
import { FaceState, NEUTRAL } from "../InkMan/face";
import { rand } from "../Ep42/physics";

// EP45 locked sheets. LUFFY: straw hat on his back (on a string), red vest,
// X chest scar, blue shorts, sandals, yellow sash. KAIDO: ~1.4x Luffy's
// height, horns, long black hair + beard, purple scale tattoo (left arm),
// purple rope belt, green hakama, the spiked club Hassaikai.
const HY = 0.14;
const ADD = { transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false } as const;

export const LUFFY_SKIN: Skin = {
  skin: "#F2C29A",
  jacket: "#D8282C",
  pants: "#2F62C4",
  shirt: "#F2C29A",
  tie: null,
  shoes: "#9A6232",
  upper: "#F2C29A",
  forearm: "#F2C29A",
  cuff: "#F2C29A",
  shin: "#F2C29A",
};
export const LUFFY_FACE: FaceState = {
  ...NEUTRAL,
  underScar: true,
  iris: "#1A1210",
  lid: 0.12,
  eyeOpen: 1.15,
  browTilt: 0.05,
  browW: 12,
  mouth: "grin",
};
const LuffyHair: React.FC = () => (
  <group>
    <mesh position={[0, HY + 0.02, -0.01]} scale={[0.123, 0.16, 0.13]} castShadow>
      <sphereGeometry args={[1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
      <meshPhysicalMaterial color="#111114" roughness={0.7} />
    </mesh>
    {/* messy spikes all round + front bangs */}
    {Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const up = 0.35 + rand(i * 5) * 0.5;
      const front = Math.cos(a) > 0.55;
      const r = 0.115;
      return (
        <mesh
          key={i}
          position={[Math.sin(a) * r * 0.95, HY + 0.07 + up * 0.04 - (front ? 0.04 : 0), Math.cos(a) * r]}
          rotation={[Math.cos(a) * (front ? 2.3 : 1.25), 0, -Math.sin(a) * 1.25]}
          castShadow
        >
          <coneGeometry args={[0.032, 0.085 + rand(i) * 0.04, 6]} />
          <meshPhysicalMaterial color="#111114" roughness={0.7} />
        </mesh>
      );
    })}
  </group>
);
// the straw hat, hanging on his back by its string. `hat` = [swing, sway]
export const StrawHat: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={[s, s, s]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.2, 0.2, 0.012, 32]} />
      <meshStandardMaterial color="#E8C35A" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.055, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.112, 0.1, 24]} />
      <meshStandardMaterial color="#E8C35A" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.03, 0]}>
      <cylinderGeometry args={[0.114, 0.114, 0.035, 24]} />
      <meshStandardMaterial color="#C8202A" roughness={0.6} />
    </mesh>
  </group>
);
const LuffyBody: React.FC<{ hat: [number, number]; torn: number }> = ({ hat, torn }) => (
  <group>
    {/* open vest: bare chest panel + the X scar */}
    <mesh position={[0, 0.215, 0.094]} rotation={[0.059, 0, 0]}>
      <planeGeometry args={[0.12, 0.42]} />
      <meshStandardMaterial color="#F2C29A" roughness={0.6} />
    </mesh>
    {[0.7, -0.7].map((r) => (
      <mesh key={r} position={[0, 0.3, 0.1]} rotation={[0.059, 0, r]}>
        <planeGeometry args={[0.012, 0.11]} />
        <meshStandardMaterial color="#9A4A3A" roughness={0.6} />
      </mesh>
    ))}
    {/* yellow sash */}
    <mesh position={[0, 0.0, 0]} scale={[1, 1, 0.62]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.155, 0.03, 8, 24]} />
      <meshStandardMaterial color="#F0C030" roughness={0.6} />
    </mesh>
    {/* torn sleeve patch on the right shoulder after the clip */}
    {torn > 0 ? (
      <group position={[-0.17, 0.37, 0.02]}>
        <mesh scale={[torn, torn, torn]}>
          <sphereGeometry args={[0.058, 8, 6]} />
          <meshStandardMaterial color="#F2C29A" roughness={0.6} />
        </mesh>
        {Array.from({ length: 5 }, (_, i) => (
          <mesh key={i} position={[0.02 * Math.cos(i * 1.3), 0.05, 0.03 * Math.sin(i * 1.3)]} rotation={[0.4 * i, 0, 0.6 + i * 0.3]}>
            <boxGeometry args={[0.012, 0.03 * torn, 0.005]} />
            <meshStandardMaterial color="#B81E22" />
          </mesh>
        ))}
      </group>
    ) : null}
    {/* the hat on its string */}
    <group position={[0, 0.43, -0.06]} rotation={[hat[0], 0, hat[1]]}>
      {[1, -1].map((sd) => (
        <mesh key={sd} position={[sd * 0.05, -0.1, -0.05]} rotation={[0.45, 0, sd * 0.18]}>
          <cylinderGeometry args={[0.003, 0.003, 0.22, 4]} />
          <meshStandardMaterial color="#5A3A20" />
        </mesh>
      ))}
      <group position={[0, -0.2, -0.13]} rotation={[-1.35, 0, 0]}>
        <StrawHat />
      </group>
    </group>
  </group>
);
export const Luffy: React.FC<{ pose?: Pose; face?: FaceState; hat?: [number, number]; torn?: number }> = ({
  pose,
  face,
  hat = [0, 0],
  torn = 0,
}) => (
  <group scale={[0.92, 0.9, 0.92]}>
    <BaseCharacter
      skin={LUFFY_SKIN}
      pose={pose}
      headScale={[1.16, 1.12, 1.16]}
      face={{ ...LUFFY_FACE, ...face }}
      headSlot={<LuffyHair />}
      backSlot={<LuffyBody hat={hat} torn={torn} />}
    />
  </group>
);

// ------------------------------------------------------------------ Kaido
export const KAIDO_SKIN: Skin = {
  skin: "#C98C62",
  jacket: "#C98C62",
  pants: "#3E5C3A",
  shirt: "#C98C62",
  tie: null,
  shoes: "#2E241E",
  upper: "#C98C62",
  upperL: "#7A4AB0",
  forearm: "#C98C62",
  cuff: "#C98C62",
};
export const KAIDO_FACE: FaceState = {
  ...NEUTRAL,
  iris: "#3A1A10",
  lid: 0.34,
  browTilt: -0.5,
  browW: 15,
  mouth: "teeth",
};
const KaidoHead: React.FC = () => (
  <group>
    {/* hair: cap + a long mane down the back */}
    <mesh position={[0, HY + 0.03, -0.015]} scale={[0.126, 0.162, 0.134]} castShadow>
      <sphereGeometry args={[1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
      <meshPhysicalMaterial color="#141216" roughness={0.75} />
    </mesh>
    {Array.from({ length: 9 }, (_, i) => {
      const x = (i - 4) * 0.028;
      return (
        <mesh key={i} position={[x, HY - 0.12 - rand(i) * 0.04, -0.1 - Math.abs(x) * 0.2]} rotation={[0.18, 0, x * 1.5]} castShadow>
          <coneGeometry args={[0.035, 0.42 + rand(i + 4) * 0.12, 6]} />
          <meshPhysicalMaterial color="#141216" roughness={0.75} />
        </mesh>
      );
    })}
    {/* horns: curve up and back from the temples */}
    {[1, -1].map((sd) => (
      <group key={sd} position={[sd * 0.085, HY + 0.12, 0.0]} rotation={[-0.35, 0, sd * -0.45]}>
        <mesh position={[0, 0.05, 0]} castShadow>
          <coneGeometry args={[0.025, 0.11, 10]} />
          <meshPhysicalMaterial color="#EDE4D0" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.12, -0.03]} rotation={[-0.6, 0, 0]} castShadow>
          <coneGeometry args={[0.016, 0.08, 10]} />
          <meshPhysicalMaterial color="#EDE4D0" roughness={0.4} />
        </mesh>
      </group>
    ))}
    {/* mustache + beard */}
    <mesh position={[0, HY - 0.075, 0.108]} scale={[1, 0.35, 0.5]}>
      <sphereGeometry args={[0.045, 12, 8]} />
      <meshPhysicalMaterial color="#141216" roughness={0.8} />
    </mesh>
    <mesh position={[0, HY - 0.15, 0.085]} rotation={[0.35, 0, 0]} castShadow>
      <coneGeometry args={[0.05, 0.12, 8]} />
      <meshPhysicalMaterial color="#141216" roughness={0.8} />
    </mesh>
  </group>
);
const KaidoBody: React.FC = () => (
  <group>
    {/* pecs + abs (bare torso) */}
    {[1, -1].map((sd) => (
      <mesh key={sd} position={[sd * 0.07, 0.33, 0.085]} scale={[1, 0.75, 0.45]}>
        <sphereGeometry args={[0.075, 12, 8]} />
        <meshStandardMaterial color="#C48660" roughness={0.6} />
      </mesh>
    ))}
    {[0.22, 0.16, 0.1].map((y) =>
      [1, -1].map((sd) => (
        <mesh key={`${y}${sd}`} position={[sd * 0.032, y, 0.088]} scale={[1, 0.8, 0.4]}>
          <sphereGeometry args={[0.03, 8, 6]} />
          <meshStandardMaterial color="#BE8058" roughness={0.6} />
        </mesh>
      )),
    )}
    {/* purple rope belt + knot */}
    <mesh position={[0, 0.0, 0]} scale={[1, 1, 0.62]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.158, 0.03, 8, 28]} />
      <meshStandardMaterial color="#7A3AA8" roughness={0.7} />
    </mesh>
    <mesh position={[0.06, -0.03, 0.1]}>
      <sphereGeometry args={[0.035, 10, 8]} />
      <meshStandardMaterial color="#7A3AA8" roughness={0.7} />
    </mesh>
    {[0.04, 0.08].map((x) => (
      <mesh key={x} position={[x, -0.14, 0.1]} rotation={[0, 0, 0.1]}>
        <cylinderGeometry args={[0.012, 0.01, 0.2, 6]} />
        <meshStandardMaterial color="#7A3AA8" roughness={0.7} />
      </mesh>
    ))}
  </group>
);

// Hassaikai: iron club, spiked head. Held at the grip; `tilt` turns it
// relative to the hand (1.3 = resting back over the shoulder, ~0.2 = in
// line with a swinging arm). `bolt` 0..1 = lightning crawling on it.
export const Hassaikai: React.FC<{ tilt?: number; bolt?: number; f?: number }> = ({ tilt = 0, bolt = 0, f = 0 }) => (
  <group position={[0, -0.06, 0.02]} rotation={[tilt, 0, 0]}>
    <mesh position={[0, -0.18, 0]} castShadow>
      <cylinderGeometry args={[0.022, 0.026, 0.5, 10]} />
      <meshPhysicalMaterial color="#3A2E2A" roughness={0.6} />
    </mesh>
    <mesh position={[0, -0.72, 0]} castShadow>
      <cylinderGeometry args={[0.07, 0.045, 0.62, 12]} />
      <meshPhysicalMaterial color="#2A2A30" metalness={0.45} roughness={0.45} />
    </mesh>
    {Array.from({ length: 18 }, (_, i) => {
      const a = (i % 6) * (Math.PI / 3) + Math.floor(i / 6) * 0.5;
      const y = -0.5 - Math.floor(i / 6) * 0.18;
      const r = 0.06 + Math.floor(i / 6) * 0.006;
      return (
        <mesh key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]} rotation={[0, -a, -Math.PI / 2]} castShadow>
          <coneGeometry args={[0.02, 0.07, 6]} />
          <meshPhysicalMaterial color="#C8CCD4" metalness={0.8} roughness={0.3} />
        </mesh>
      );
    })}
    {bolt > 0
      ? Array.from({ length: 6 }, (_, i) => {
          const seed = Math.floor(f / 2) * 7 + i;
          const y = -0.3 - rand(seed) * 0.7;
          const a = rand(seed + 3) * Math.PI * 2;
          return (
            <group key={i} position={[Math.cos(a) * 0.09, y, Math.sin(a) * 0.09]} rotation={[rand(seed + 1) * 3, a, rand(seed + 2) * 3]}>
              {[0, 1, 2].map((k) => (
                <mesh key={k} position={[0, k * 0.05, (k % 2) * 0.03]} rotation={[0, 0, (k % 2 ? 0.8 : -0.8)]}>
                  <boxGeometry args={[0.008, 0.07, 0.008]} />
                  <meshBasicMaterial color={i % 2 ? "#E8D8FF" : "#B080FF"} opacity={bolt} {...ADD} />
                </mesh>
              ))}
            </group>
          );
        })
      : null}
  </group>
);

export const Kaido: React.FC<{
  pose?: Pose;
  face?: FaceState;
  club?: { tilt: number; bolt: number; f: number };
}> = ({ pose, face, club = { tilt: 1.3, bolt: 0, f: 0 } }) => (
  <group scale={[1.5, 1.26, 1.45]}>
    <BaseCharacter
      skin={KAIDO_SKIN}
      pose={pose}
      headScale={[0.86, 1.0, 0.88]}
      face={{ ...KAIDO_FACE, ...face }}
      headSlot={<KaidoHead />}
      backSlot={<KaidoBody />}
      handRSlot={<Hassaikai {...club} />}
    />
  </group>
);
// a ghost body (no club props needed): same rig, for Recolor
export const KaidoGhost: React.FC<{ pose?: Pose; club?: { tilt: number; bolt: number; f: number } }> = ({ pose, club }) => (
  <Kaido pose={pose} club={club} />
);
