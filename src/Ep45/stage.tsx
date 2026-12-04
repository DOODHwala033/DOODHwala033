import { useMemo } from "react";
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import { Glow } from "../WheelBattle2/fx";
import { rand, V3 } from "../Ep42/physics";
import type { Look } from "../Ep43/world";

// One locked stage: the Onigashima rooftop at night, skull dome behind,
// storm clouds. Night, but LIFTED (the user asked for clear, bright frames):
// a violet twilight sky, strong moon key, warm lantern fill.
export const LOOK45: Record<string, Look> = {
  night: {
    sky: "linear-gradient(#2E3488 0%, #5A4CB0 38%, #A47AC8 64%, #F0B4A8 100%)",
    fog: "#7A6AB0",
    hemi: ["#DCD8FF", "#6A4A5A", 1.3],
    key: ["#EEF0FF", 2.8, [-25, 40, 45]],
    fill: ["#FFB878", 1.0, [40, 15, 40]],
    rim: ["#9AB8FF", 1.8, [20, 30, -50]],
  },
};

const tileTex = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#6A4A44";
  g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 8; x++) {
      const v = 0.85 + rand(x * 31 + y) * 0.3;
      g.fillStyle = `rgb(${Math.round(120 * v)},${Math.round(78 * v)},${Math.round(70 * v)})`;
      g.beginPath();
      g.ellipse(x * 64 + (y % 2) * 32 + 32, y * 32 + 18, 30, 16, 0, 0, Math.PI);
      g.fill();
      g.strokeStyle = "rgba(40,24,22,0.6)";
      g.lineWidth = 2;
      g.stroke();
    }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(6, 6);
  t.anisotropy = 8;
  return t;
};

// the skull dome: Onigashima's silhouette, far behind the roof
const SkullDome: React.FC<{ flash: number }> = ({ flash }) => (
  <group position={[0, -4, -46]} scale={[1.6, 1.6, 1.6]}>
    <mesh position={[0, 12, 0]} castShadow>
      <sphereGeometry args={[11, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
      <meshStandardMaterial color="#3A3050" roughness={0.9} emissive="#C8B8FF" emissiveIntensity={flash * 0.25} />
    </mesh>
    <mesh position={[0, 7, 4]} scale={[1, 0.8, 0.8]}>
      <boxGeometry args={[14, 8, 10]} />
      <meshStandardMaterial color="#342A48" roughness={0.9} />
    </mesh>
    {[1, -1].map((s) => (
      <group key={s}>
        {/* eye sockets with a faint fire inside */}
        <mesh position={[s * 4.2, 13, 9.6]}>
          <sphereGeometry args={[2.6, 20, 14]} />
          <meshBasicMaterial color="#1A1020" />
        </mesh>
        <Glow position={[s * 4.2, 13, 11]} size={5} color="#FF8A4A" opacity={0.55} />
        {/* horns */}
        <mesh position={[s * 9, 19, 0]} rotation={[0, 0, -s * 0.7]}>
          <coneGeometry args={[1.6, 9, 12]} />
          <meshStandardMaterial color="#4A3E5E" roughness={0.8} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, 9.5, 10.5]} rotation={[0, 0, Math.PI]}>
      <coneGeometry args={[1.4, 2.6, 3]} />
      <meshBasicMaterial color="#1A1020" />
    </mesh>
  </group>
);

const Debris: React.FC<{ p: V3; n: number; spread: number; seed: number; scale?: number }> = ({ p, n, spread, seed, scale = 1 }) => (
  <group position={p}>
    {Array.from({ length: n }, (_, i) => {
      const s = (0.12 + rand(seed * 31 + i) * 0.4) * scale;
      const a = rand(seed * 17 + i) * Math.PI * 2;
      const r = Math.sqrt(rand(seed * 23 + i)) * spread;
      const tile = i % 3 === 0;
      return (
        <mesh key={i} position={[Math.cos(a) * r, s * 0.3, Math.sin(a) * r * 0.5]} rotation={[a, a * 1.7, a * 0.3]} scale={tile ? [s * 1.4, s * 0.25, s] : [s, s * 0.7, s * 1.1]} castShadow receiveShadow>
          {tile ? <boxGeometry args={[1, 1, 1]} /> : <dodecahedronGeometry args={[1, 0]} />}
          <meshStandardMaterial color={tile ? "#8A5A50" : i % 2 ? "#7A7280" : "#5E5868"} roughness={0.95} flatShading />
        </mesh>
      );
    })}
  </group>
);

const Lantern: React.FC<{ p: V3; t: number; seed: number }> = ({ p, t, seed }) => (
  <group position={p}>
    <mesh position={[0, 1.1, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 2.2, 6]} />
      <meshStandardMaterial color="#3A2A22" />
    </mesh>
    <mesh position={[0, 2.2, 0]}>
      <sphereGeometry args={[0.2, 14, 10]} />
      <meshStandardMaterial color="#FFB060" emissive="#FF8A30" emissiveIntensity={1.4 + Math.sin(t * 9 + seed) * 0.15} />
    </mesh>
    <Glow position={[0, 2.2, 0]} size={1.6} color="#FFB060" opacity={0.6} />
  </group>
);

// sky flashes (lightning in the storm clouds) on a fixed pseudo-random beat
export const skyFlash = (f: number) => {
  const k = Math.floor(f / 50);
  const at = k * 50 + Math.floor(rand(k * 7) * 30);
  const d = f - at;
  return rand(k * 3) > 0.45 && d >= 0 && d < 5 ? [1, 0.3, 0.8, 0.2, 0.05][d] : 0;
};

export const Rooftop: React.FC<{ t: number; f: number; flash?: number }> = ({ t, f, flash = 0 }) => {
  const tiles = useMemo(() => tileTex(), []);
  const sky = Math.max(skyFlash(f), flash);
  return (
    <group>
      {/* the roof plate: slight pitch toward the camera */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 24]} />
        <meshStandardMaterial map={tiles} roughness={0.85} />
      </mesh>
      {/* ridge beam at the back edge + gold ornaments */}
      <mesh position={[0, 0.25, -4.2]} castShadow receiveShadow>
        <boxGeometry args={[30, 0.5, 0.7]} />
        <meshStandardMaterial color="#5A3A34" roughness={0.8} />
      </mesh>
      {[-6, -2, 2, 6].map((x) => (
        <mesh key={x} position={[x, 0.75, -4.2]} castShadow>
          <coneGeometry args={[0.18, 0.5, 6]} />
          <meshStandardMaterial color="#D8A84A" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      {/* debris line (62% frame height in the wide) */}
      <Debris p={[-2.8, 0, -3.3]} n={22} spread={2.2} seed={3} scale={1.3} />
      <Debris p={[3.0, 0, -3.5]} n={22} spread={2.2} seed={4} scale={1.3} />
      <Debris p={[0.2, 0, -3.8]} n={14} spread={2.6} seed={5} />
      <Debris p={[0, 0, 1.8]} n={8} spread={3.2} seed={6} scale={0.35} />
      {/* broken shachihoko statue + lanterns */}
      <group position={[-3.2, 0.5, -4.4]} rotation={[0, 0.4, 0.25]}>
        <mesh castShadow>
          <boxGeometry args={[0.5, 1.2, 0.5]} />
          <meshStandardMaterial color="#D8A84A" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>
      <Lantern p={[-2.4, 0, -2.6]} t={t} seed={1} />
      <Lantern p={[2.6, 0, -2.8]} t={t} seed={2} />
      {/* far rooftops (lower tiers of the castle) */}
      {[-14, -7, 7, 14].map((x, i) => (
        <group key={x} position={[x, -3 - i * 0.4, -16 - (i % 2) * 5]}>
          <mesh>
            <boxGeometry args={[6, 3, 4]} />
            <meshStandardMaterial color="#4A3448" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.2, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[4.8, 1.6, 4]} />
            <meshStandardMaterial color="#3A2A3E" roughness={0.9} />
          </mesh>
        </group>
      ))}
      <SkullDome flash={sky} />
      {/* storm clouds: soft violet masses, lit from inside on a flash */}
      {Array.from({ length: 12 }, (_, i) => {
        const u = (t * 0.01 + rand(i)) % 1;
        return <Glow key={i} position={[-40 + u * 80, 18 + rand(i + 3) * 10, -60 - rand(i + 5) * 20]} size={22 + rand(i + 7) * 14} color={sky > 0.3 ? "#E8E0FF" : "#6A5AA0"} opacity={0.35 + sky * 0.3} />;
      })}
      {sky > 0 ? <pointLight position={[0, 30, -30]} intensity={sky * 900} distance={120} color="#D8D0FF" /> : null}
      {/* embers drifting up across the roof */}
      {Array.from({ length: 14 }, (_, i) => {
        const u = (t * 0.12 + rand(i * 9)) % 1;
        return <Glow key={`e${i}`} position={[-4 + rand(i) * 8 + Math.sin(t + i) * 0.3, u * 4, -1 - rand(i + 2) * 3]} size={0.12} color="#FFB060" opacity={0.8 * (1 - u)} />;
      })}
    </group>
  );
};
