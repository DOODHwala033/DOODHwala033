import { AdditiveBlending } from "three";
import { Glow } from "../WheelBattle2/fx";
import { rand, V3 } from "../Ep42/physics";
import type { Look } from "../Ep43/world";

const ADD = { transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false } as const;
export const VOLT = "#FFE23A"; // the one accent colour (electric yellow)

// The listening grove: a moonlit wisteria pond. Dark, but LIFTED — a deep
// indigo sky with a warm horizon, a huge moon, lantern fill and a cool rim
// so the character always reads clearly.
export const LOOK46: Record<string, Look> = {
  grove: {
    sky: "linear-gradient(#0E1030 0%, #23205A 40%, #4A3478 66%, #B0607A 88%, #F0A070 100%)",
    fog: "#2A2450",
    hemi: ["#C8C8FF", "#2A2038", 1.15],
    key: ["#DDE4FF", 2.4, [-20, 35, 30]],
    fill: ["#FFB070", 0.9, [30, 10, 30]],
    rim: ["#FFE07A", 2.4, [10, 20, -40]],
  },
  void: {
    sky: "radial-gradient(circle at 50% 60%, #15142A 0%, #07070E 70%)",
    fog: "#07070E",
    hemi: ["#8A8AC8", "#101018", 0.6],
    key: ["#DDE4FF", 1.6, [-20, 35, 30]],
    fill: ["#FFB070", 0.4, [30, 10, 30]],
    rim: ["#FFE07A", 2.8, [10, 20, -40]],
  },
};

const WisteriaTree: React.FC<{ p: V3; t: number; seed: number; s?: number }> = ({ p, t, seed, s = 1 }) => (
  <group position={p} scale={[s, s, s]}>
    {/* leafy canopy mass the blossoms hang from */}
    {Array.from({ length: 6 }, (_, i) => (
      <mesh key={`c${i}`} position={[(rand(seed * 9 + i) - 0.5) * 2.4, 3.35 + rand(seed + i) * 0.4, (rand(seed * 4 + i) - 0.5) * 1.2]} scale={[0.9, 0.45, 0.7]}>
        <icosahedronGeometry args={[0.7, 0]} />
        <meshStandardMaterial color="#3A2A5A" roughness={0.9} flatShading />
      </mesh>
    ))}
    <mesh position={[0, 1.6, 0]} rotation={[0, 0, (rand(seed) - 0.5) * 0.25]} castShadow>
      <cylinderGeometry args={[0.12, 0.22, 3.2, 7]} />
      <meshStandardMaterial color="#2A1E26" roughness={0.9} flatShading />
    </mesh>
    {/* canopy + hanging blossom cones that sway */}
    {Array.from({ length: 34 }, (_, i) => {
      const a = rand(seed * 11 + i) * Math.PI * 2;
      const r = 0.3 + rand(seed * 7 + i) * 1.5;
      const y = 3.1 + rand(seed * 3 + i) * 0.5;
      const len = 0.28 + rand(seed + i * 5) * 0.4;
      const sw = Math.sin(t * 1.3 + i + seed) * 0.08;
      return (
        <group key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r * 0.6]} rotation={[sw, 0, sw * 0.6]}>
          <mesh position={[0, -len / 2, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.075, len, 6]} />
            <meshStandardMaterial color={i % 3 ? "#A27AE8" : "#C9A2FF"} emissive="#6A3AC8" emissiveIntensity={0.35} roughness={0.7} flatShading />
          </mesh>
        </group>
      );
    })}
    <Glow position={[0, 2.7, 0]} size={4.2} color="#9A6AF0" opacity={0.28} />
  </group>
);

const Lantern: React.FC<{ p: V3; t: number; seed: number }> = ({ p, t, seed }) => (
  <group position={p}>
    <mesh position={[0, 0.7, 0]}>
      <cylinderGeometry args={[0.025, 0.03, 1.4, 6]} />
      <meshStandardMaterial color="#2A1E1A" />
    </mesh>
    <mesh position={[0, 1.5, 0]}>
      <cylinderGeometry args={[0.13, 0.13, 0.3, 10]} />
      <meshStandardMaterial color="#FFC070" emissive="#FF8A30" emissiveIntensity={1.5 + Math.sin(t * 7 + seed) * 0.12} />
    </mesh>
    <Glow position={[0, 1.5, 0]} size={1.4} color="#FFB060" opacity={0.6} />
  </group>
);

// one electric-yellow sound ripple expanding across the pond (k 0..1)
export const Ripple: React.FC<{ p: V3; k: number; max?: number }> = ({ p, k, max = 4 }) => {
  if (k < 0 || k > 1) return null;
  const r = 0.3 + k * max;
  const o = (1 - k) * (1 - k);
  return (
    <group position={[p[0], 0.02, p[2]]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <ringGeometry args={[r * 0.97, r, 72]} />
        <meshBasicMaterial color={VOLT} opacity={o * 0.9} {...ADD} />
      </mesh>
      <mesh>
        <ringGeometry args={[r * 0.88, r * 1.02, 72]} />
        <meshBasicMaterial color="#FFB020" opacity={o * 0.25} {...ADD} />
      </mesh>
    </group>
  );
};

// tiny lightning filaments crawling over the ground near his feet
export const Crawl: React.FC<{ f: number; p: V3; on: number }> = ({ f, p, on }) => {
  if (on <= 0) return null;
  const seed = Math.floor(f / 2);
  return (
    <group position={p}>
      {Array.from({ length: 4 }, (_, i) => {
        if (rand(seed * 5 + i) > 0.55) return null;
        const a = rand(seed * 3 + i) * Math.PI * 2;
        const r = 0.35 + rand(seed + i * 9) * 0.4;
        return (
          <group key={i} position={[Math.cos(a) * r, 0.03, Math.sin(a) * r]} rotation={[0, a, 0]}>
            {[0, 1, 2, 3].map((k) => (
              <mesh key={k} position={[k * 0.05, 0.005, (k % 2 ? 0.025 : -0.02)]} rotation={[-Math.PI / 2, 0, k % 2 ? 0.7 : -0.7]}>
                <planeGeometry args={[0.07, 0.008]} />
                <meshBasicMaterial color={VOLT} opacity={on} {...ADD} side={2} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

export const Grove: React.FC<{ t: number; f: number; dim?: number }> = ({ t, f, dim = 0 }) => (
  <group>
    {/* pond: dark, glossy, catches the moon and lantern highlights */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[60, 60]} />
      <meshPhysicalMaterial color="#1A1838" roughness={0.18} metalness={0.25} clearcoat={1} clearcoatRoughness={0.1} />
    </mesh>
    {/* the stone he stands on */}
    <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
      <cylinderGeometry args={[0.85, 0.95, 0.14, 10]} />
      <meshStandardMaterial color="#5A5468" roughness={0.85} flatShading />
    </mesh>
    {/* stepping stones */}
    {Array.from({ length: 6 }, (_, i) => (
      <mesh key={i} position={[-1.2 - i * 0.7 + rand(i) * 0.3, 0.04, 0.9 + i * 0.55]} receiveShadow>
        <cylinderGeometry args={[0.3, 0.34, 0.08, 7]} />
        <meshStandardMaterial color="#4A4458" roughness={0.9} flatShading />
      </mesh>
    ))}
    <WisteriaTree p={[-2.6, 0, -2.2]} t={t} seed={1} s={1.15} />
    <WisteriaTree p={[2.9, 0, -2.8]} t={t} seed={2} s={1.25} />
    <WisteriaTree p={[-5.5, 0, -6]} t={t} seed={3} s={1.4} />
    <WisteriaTree p={[6, 0, -7]} t={t} seed={4} s={1.5} />
    <WisteriaTree p={[0.5, 0, -9]} t={t} seed={5} s={1.6} />
    <Lantern p={[-1.5, 0, -1.2]} t={t} seed={1} />
    <Lantern p={[1.7, 0, -1.6]} t={t} seed={2} />
    {/* the moon + halo, low behind him */}
    <mesh position={[1.2, 7.5, -40]}>
      <circleGeometry args={[4.2, 48]} />
      <meshBasicMaterial color="#FFF4D8" toneMapped={false} />
    </mesh>
    <Glow position={[1.2, 7.5, -39]} size={22} color="#FFE8B0" opacity={0.45 * (1 - dim)} />
    {/* low mist banks */}
    {Array.from({ length: 7 }, (_, i) => (
      <Glow key={i} position={[-8 + i * 2.8 + Math.sin(t * 0.2 + i) * 0.6, 0.4, -3 - (i % 3) * 2]} size={4.5} color="#6A60B0" opacity={0.22} />
    ))}
    {/* fireflies */}
    {Array.from({ length: 22 }, (_, i) => {
      const ph = rand(i * 13) * 6.28;
      const x = -3.5 + rand(i) * 7 + Math.sin(t * 0.6 + ph) * 0.3;
      const y = 0.4 + rand(i * 3) * 2.4 + Math.sin(t * 0.9 + ph * 2) * 0.15;
      const z = -3.2 + rand(i * 5) * 3.5;
      const on = 0.5 + 0.5 * Math.sin(t * 2.4 + ph);
      return <Glow key={`f${i}`} position={[x, y, z]} size={0.16} color={VOLT} opacity={on * (1 - dim)} />;
    })}
    {/* falling petals */}
    {Array.from({ length: 26 }, (_, i) => {
      const u = (t * (0.08 + rand(i) * 0.05) + rand(i * 7)) % 1;
      const x = -3 + rand(i * 2) * 6 + Math.sin(t + i) * 0.4;
      const y = 4 - u * 4.2;
      const z = -2.5 + rand(i * 3) * 3;
      return (
        <mesh key={`p${i}`} position={[x, y, z]} rotation={[t * 2 + i, t * 1.3 + i, 0]}>
          <planeGeometry args={[0.05, 0.035]} />
          <meshStandardMaterial color="#D8B8FF" emissive="#8A5AD8" emissiveIntensity={0.3} side={2} />
        </mesh>
      );
    })}
    {f < 0 ? null : null}
  </group>
);
