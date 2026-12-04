import { useMemo } from "react";
import { BufferAttribute, CanvasTexture, PlaneGeometry, RepeatWrapping, SRGBColorSpace } from "three";
import { Glow } from "../WheelBattle2/fx";
import { rand, V3 } from "../Ep42/physics";
import type { Look } from "../Ep43/world";

// One locked stage (Kindlewis grammar): ruined Shibuya street, dusk-red sky,
// rubble line at ~62% frame height. Built once, reused for every beat.
// Kept bright (the user asked for clear, readable frames).
export const LOOK44: Record<string, Look> = {
  dusk: {
    sky: "linear-gradient(#C8405A 0%, #F07A5A 38%, #FFC08A 62%, #FFE4C8 100%)",
    fog: "#F4B898",
    hemi: ["#FFE8D8", "#7A5048", 1.25],
    key: ["#FFE4C4", 2.9, [-30, 40, 40]],
    fill: ["#FFC0A8", 0.8, [40, 20, 50]],
    rim: ["#FF6A5A", 1.6, [30, 30, -50]],
  },
  // beat 4: the stage dims to 30% behind the insert
  dim: {
    sky: "linear-gradient(#5A1A2A 0%, #6A3028 40%, #7A5040 62%, #806858 100%)",
    fog: "#6A4A40",
    hemi: ["#A08070", "#2A1A18", 0.55],
    key: ["#C0A090", 1.0, [-30, 40, 40]],
    fill: ["#906050", 0.3, [40, 20, 50]],
    rim: ["#A04040", 0.6, [30, 30, -50]],
  },
};

const asphaltTex = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = "#6A6460";
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2500; i++) {
    g.fillStyle = `rgba(${rand(i) > 0.5 ? 255 : 0},${rand(i) > 0.5 ? 255 : 0},${rand(i) > 0.5 ? 255 : 0},${rand(i + 1) * 0.05})`;
    g.fillRect(rand(i + 2) * 1024, rand(i + 3) * 1024, 3, 3);
  }
  // lane markings (faded)
  g.fillStyle = "rgba(240,236,220,0.55)";
  for (let k = 0; k < 8; k++) g.fillRect(500, k * 128 + 20, 24, 70);
  // zebra crossing in front
  for (let k = 0; k < 9; k++) g.fillRect(40 + k * 110, 860, 60, 140);
  // cracks
  g.strokeStyle = "rgba(30,24,22,0.7)";
  g.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    let x = rand(i + 9) * 1024;
    let y = rand(i + 19) * 1024;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 7; k++) {
      x += (rand(i * 11 + k) - 0.5) * 90;
      y += (rand(i * 13 + k) - 0.5) * 90;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 8;
  return t;
};
const facadeTex = (seed: number) => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#FFFFFF";
  g.fillRect(0, 0, 256, 512);
  for (let y = 14; y < 512; y += 30)
    for (let x = 12; x < 256; x += 34) {
      const broken = rand(seed * 97 + x * 3 + y) > 0.78;
      g.fillStyle = broken ? "#2A2028" : rand(x + y + seed) > 0.85 ? "#FFE0A8" : "#8E9AA8";
      g.fillRect(x, y, 22, 18);
    }
  // scorch marks
  for (let i = 0; i < 5; i++) {
    const gr = g.createRadialGradient(rand(seed + i) * 256, rand(seed + i + 5) * 512, 4, rand(seed + i) * 256, rand(seed + i + 5) * 512, 60);
    gr.addColorStop(0, "rgba(40,24,20,0.25)");
    gr.addColorStop(1, "rgba(40,24,20,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 512);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
};

// a ruined tower: box with a jagged broken crown and a blown-out hole
const Ruin: React.FC<{ p: V3; s: V3; c: string; seed: number; tilt?: number }> = ({ p, s, c, seed, tilt = 0 }) => {
  const map = useMemo(() => facadeTex(seed), [seed]);
  return (
    <group position={p} rotation={[0, 0, tilt]}>
      <mesh position={[0, s[1] / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={s} />
        <meshStandardMaterial color={c} map={map} roughness={0.85} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => {
        const w = s[0] / 6;
        const h = 0.5 + rand(seed * 7 + i) * s[1] * 0.18;
        return (
          <mesh key={i} position={[-s[0] / 2 + w * (i + 0.5), s[1] + h / 2 - 0.1, 0]} rotation={[0, 0, (rand(seed + i) - 0.5) * 0.4]} castShadow>
            <boxGeometry args={[w * 0.9, h, s[2] * (0.6 + rand(seed + i * 3) * 0.4)]} />
            <meshStandardMaterial color={c} roughness={0.9} flatShading />
          </mesh>
        );
      })}
      {/* rebar sticking out of the crown */}
      {Array.from({ length: 4 }, (_, i) => (
        <mesh key={`r${i}`} position={[-s[0] / 3 + i * (s[0] / 4), s[1] + 0.8, s[2] * 0.3]} rotation={[0.3 * (rand(i + seed) - 0.5), 0, 0.4 * (rand(i + seed + 3) - 0.5)]}>
          <cylinderGeometry args={[0.04, 0.04, 1.6, 4]} />
          <meshStandardMaterial color="#5A4038" />
        </mesh>
      ))}
    </group>
  );
};
const Rubble: React.FC<{ p: V3; n: number; spread: number; seed: number; scale?: number }> = ({ p, n, spread, seed, scale = 1 }) => (
  <group position={p}>
    {Array.from({ length: n }, (_, i) => {
      const s = (0.15 + rand(seed * 31 + i) * 0.5) * scale;
      const a = rand(seed * 17 + i) * Math.PI * 2;
      const r = Math.sqrt(rand(seed * 23 + i)) * spread;
      return (
        <mesh key={i} position={[Math.cos(a) * r, s * 0.35, Math.sin(a) * r * 0.6]} rotation={[a, a * 1.7, a * 0.3]} scale={[s, s * 0.7, s * 1.1]} castShadow receiveShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={i % 4 ? "#8C827A" : "#6A605A"} roughness={0.95} flatShading />
        </mesh>
      );
    })}
  </group>
);
// cursed-energy marker rock (a swap target): glows violet
export const MarkerRock: React.FC<{ p: V3; t: number; seed: number; on?: number }> = ({ p, t, seed, on = 1 }) => (
  <group position={p}>
    <mesh position={[0, 0.07, 0]} rotation={[seed, seed * 2, 0]} castShadow>
      <dodecahedronGeometry args={[0.085, 0]} />
      <meshStandardMaterial color="#6A5A72" emissive="#8A4AFF" emissiveIntensity={0.3 * on} roughness={0.7} flatShading />
    </mesh>
    <Glow position={[0, 0.1, 0]} size={(0.32 + 0.06 * Math.sin(t * 5 + seed)) * on} color="#A06AFF" opacity={0.55 * on} />
  </group>
);

const useGround = () =>
  useMemo(() => {
    const g = new PlaneGeometry(60, 40, 60, 40);
    const p = g.attributes.position as BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      // gentle buckling + raised rubble toward the back
      const back = Math.max(0, -y - 4) * 0.05;
      p.setZ(i, (rand(i) - 0.5) * 0.06 + back + Math.max(0, Math.abs(x) - 9) * 0.04);
    }
    g.computeVertexNormals();
    return g;
  }, []);

export const MARKERS: V3[] = [
  [-0.95, 0, -1.6],
  [1.55, 0, -1.9],
  [-1.6, 0, -2.6],
  [0.25, 0, 0.9],
  [0.1, 0, -3.0],
  [-0.2, 0, -1.0],
];

export const ShibuyaSet: React.FC<{ t: number; markers?: number }> = ({ t, markers = 1 }) => {
  const asphalt = useMemo(() => asphaltTex(), []);
  const ground = useGround();
  return (
    <group>
      <mesh geometry={ground} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial map={asphalt} roughness={0.92} />
      </mesh>
      {/* ruined towers: both sides of the street + the back skyline */}
      <Ruin p={[-6.5, 0, -6]} s={[5, 14, 5]} c="#D8CFC2" seed={1} />
      <Ruin p={[-6.2, 0, -14]} s={[6, 22, 6]} c="#C9D2DA" seed={2} tilt={0.04} />
      <Ruin p={[6.8, 0, -7]} s={[5.5, 12, 5]} c="#E2D2C0" seed={3} tilt={-0.03} />
      <Ruin p={[7.5, 0, -16]} s={[7, 26, 6]} c="#D2D6DC" seed={4} />
      <Ruin p={[0, 0, -26]} s={[10, 30, 6]} c="#CFC4BA" seed={5} />
      <Ruin p={[-12, 0, -24]} s={[8, 18, 6]} c="#DCD0C4" seed={6} tilt={0.06} />
      <Ruin p={[13, 0, -22]} s={[8, 20, 6]} c="#C8CED6" seed={7} />
      {/* the rubble line (~62% frame height in the locked wide) */}
      <Rubble p={[-3.4, 0, -4.5]} n={26} spread={2.6} seed={11} scale={1.5} />
      <Rubble p={[3.6, 0, -4.8]} n={26} spread={2.6} seed={12} scale={1.5} />
      <Rubble p={[0.4, 0, -6]} n={20} spread={3} seed={13} scale={1.2} />
      <Rubble p={[0, 0, 1.6]} n={10} spread={3.5} seed={14} scale={0.4} />
      {/* tilted street sign + broken lamp post + a crushed car */}
      <group position={[-2.6, 0, -3.2]} rotation={[0, 0.3, 0.32]}>
        <mesh position={[0, 1.4, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.06, 2.8, 8]} />
          <meshStandardMaterial color="#6A6A70" metalness={0.5} roughness={0.5} />
        </mesh>
        <mesh position={[0.3, 2.5, 0]} castShadow>
          <boxGeometry args={[0.9, 0.5, 0.05]} />
          <meshStandardMaterial color="#1E6A3A" />
        </mesh>
      </group>
      <group position={[2.9, 0, -3.4]} rotation={[0, -0.4, -0.5]}>
        <mesh position={[0, 1.8, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.07, 3.6, 8]} />
          <meshStandardMaterial color="#4A4A52" metalness={0.5} roughness={0.5} />
        </mesh>
        <mesh position={[0.25, 3.5, 0]}>
          <boxGeometry args={[0.5, 0.12, 0.2]} />
          <meshStandardMaterial color="#3A3A40" />
        </mesh>
      </group>
      <group position={[-3.4, 0, -1.6]} rotation={[0.1, 0.8, 0.12]}>
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.0, 0.55, 0.95]} />
          <meshPhysicalMaterial color="#C8302A" roughness={0.4} clearcoat={0.6} />
        </mesh>
        <mesh position={[-0.1, 0.78, 0]} rotation={[0, 0, 0.12]} castShadow>
          <boxGeometry args={[1.1, 0.32, 0.88]} />
          <meshPhysicalMaterial color="#9A2620" roughness={0.4} />
        </mesh>
        {[-0.65, 0.65].map((x) =>
          [-0.45, 0.45].map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0.15, z]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.12, 12]} />
              <meshStandardMaterial color="#1A1A1E" />
            </mesh>
          )),
        )}
      </group>
      {/* dust haze drifting across */}
      {Array.from({ length: 16 }, (_, i) => {
        const u = (t * 0.04 + rand(i)) % 1;
        return <Glow key={i} position={[-8 + u * 16, 0.6 + rand(i + 3) * 2.5, -2 - rand(i + 5) * 6]} size={2.5 + rand(i + 7) * 3} color="#FFD8C0" opacity={0.18} />;
      })}
      {markers > 0 ? MARKERS.map((m, i) => <MarkerRock key={i} p={m} t={t} seed={i + 1} on={markers} />) : null}
    </group>
  );
};
