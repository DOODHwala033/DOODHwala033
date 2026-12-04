import { useMemo } from "react";
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import type { Look } from "../Ep43/world";
import { rand, V3 } from "../Ep42/physics";
import { ADD, Dot, GOLD, textTex } from "./kit";

// EP47 sets. Bright, readable, low-poly. Each set is small and dressed only
// where the POV camera looks.
export const LOOK47: Record<string, Look> = {
  void: {
    sky: "radial-gradient(circle at 50% 46%, #1A1638 0%, #0A0A16 62%, #050509 100%)",
    fog: "#0A0A16",
    hemi: ["#9A9AD8", "#141420", 0.6],
    key: ["#FFE6B0", 1.4, [-6, 10, 8]],
    fill: ["#8AA0FF", 0.4, [8, 4, 6]],
    rim: ["#FFC83A", 2.0, [0, 6, -10]],
  },
  lounge: {
    sky: "linear-gradient(#2A2450 0%, #3A3070 100%)",
    fog: "#3A2E3E",
    hemi: ["#FFF1DE", "#6A4A3A", 1.35],
    key: ["#FFE8CC", 1.6, [4, 9, 6]],
    fill: ["#FFB27A", 0.8, [-8, 5, 4]],
    rim: ["#9AB8FF", 1.0, [2, 6, -10]],
  },
  roof: {
    sky: "linear-gradient(#3A5ACC 0%, #8C8CF0 28%, #FFA8A0 58%, #FFD7A0 78%, #FFF0D0 100%)",
    fog: "#F6C8B4",
    hemi: ["#FFE8DC", "#8A6A70", 1.3],
    key: ["#FFD8A8", 2.8, [-12, 9, -14]],
    fill: ["#9AB0FF", 0.9, [10, 6, 10]],
    rim: ["#FF9A6A", 1.6, [0, 4, -20]],
  },
  poker: {
    sky: "linear-gradient(#1A1210 0%, #2A1C16 100%)",
    fog: "#1E1612",
    hemi: ["#FFE2C0", "#3A2A20", 1.05],
    key: ["#FFE0B0", 1.2, [0, 10, 2]],
    fill: ["#FF9A5A", 0.4, [-6, 3, 4]],
    rim: ["#7AA0FF", 0.6, [4, 4, -8]],
  },
  corridor: {
    sky: "linear-gradient(#0C1420 0%, #101A28 100%)",
    fog: "#0E1622",
    hemi: ["#BFD6FF", "#1A2230", 0.85],
    key: ["#CFE0FF", 0.7, [2, 8, 4]],
    fill: ["#6A8AC8", 0.3, [-4, 3, 2]],
    rim: ["#FFC83A", 0.4, [0, 3, -12]],
  },
  desk: {
    sky: "linear-gradient(#7FC4F4 0%, #CBE8FB 100%)",
    fog: "#EAF2F8",
    hemi: ["#F2F8FF", "#A8988A", 1.4],
    key: ["#FFF4E0", 2.2, [-6, 8, -4]],
    fill: ["#CFE4FF", 0.8, [6, 4, 6]],
    rim: ["#FFE2B8", 0.6, [0, 6, -8]],
  },
};

// ---------------------------------------------------------------- textures
const planks = (a: string, b: string, n = 8) => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  for (let i = 0; i < n; i++) {
    g.fillStyle = i % 2 ? a : b;
    g.fillRect(0, (i * 256) / n, 256, 256 / n);
    g.fillStyle = "rgba(0,0,0,0.18)";
    g.fillRect(0, (i * 256) / n, 256, 2);
    g.fillRect(((i * 97) % 256), (i * 256) / n, 2, 256 / n);
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  return t;
};
const usePlanks = (a: string, b: string, rep: [number, number], n = 8) =>
  useMemo(() => {
    const t = planks(a, b, n);
    t.repeat.set(rep[0], rep[1]);
    return t;
  }, [a, b, rep[0], rep[1], n]); // eslint-disable-line react-hooks/exhaustive-deps

const Box: React.FC<{ p: V3; s: V3; c: string; r?: V3; e?: string; ei?: number; rough?: number; flat?: boolean; cast?: boolean }> = ({
  p,
  s,
  c,
  r,
  e,
  ei = 1,
  rough = 0.8,
  flat = true,
  cast = true,
}) => (
  <mesh position={p} rotation={r} castShadow={cast} receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={rough} flatShading={flat} emissive={e ?? "#000000"} emissiveIntensity={e ? ei : 0} />
  </mesh>
);
const Plant: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={[s, s, s]}>
    <mesh position={[0, 0.2, 0]} castShadow>
      <cylinderGeometry args={[0.18, 0.14, 0.4, 8]} />
      <meshStandardMaterial color="#C8683A" roughness={0.8} flatShading />
    </mesh>
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh key={i} position={[Math.sin(i * 1.3) * 0.12, 0.75 + i * 0.12, Math.cos(i * 1.3) * 0.12]} rotation={[Math.sin(i) * 0.3, i, Math.cos(i) * 0.3]} castShadow>
        <icosahedronGeometry args={[0.28 - i * 0.03, 0]} />
        <meshStandardMaterial color={i % 2 ? "#3F9A54" : "#2F7A44"} roughness={0.8} flatShading />
      </mesh>
    ))}
  </group>
);
const Lamp: React.FC<{ p: V3; c?: string; drop?: number }> = ({ p, c = "#FFD08A", drop = 1.1 }) => (
  <group position={p}>
    <mesh position={[0, -drop / 2, 0]}>
      <cylinderGeometry args={[0.008, 0.008, drop, 4]} />
      <meshStandardMaterial color="#1A1A1A" />
    </mesh>
    <mesh position={[0, -drop, 0]}>
      <coneGeometry args={[0.24, 0.22, 10, 1, true]} />
      <meshStandardMaterial color="#2A2A30" side={2} roughness={0.6} />
    </mesh>
    <mesh position={[0, -drop - 0.08, 0]}>
      <sphereGeometry args={[0.08, 10, 8]} />
      <meshBasicMaterial color={c} toneMapped={false} />
    </mesh>
    <Dot p={[0, -drop - 0.1, 0]} size={1.1} color={c} o={0.45} />
  </group>
);

// ---------------------------------------------------------------- void
export const VoidSet: React.FC<{ f: number; glow?: number }> = ({ f, glow = 0 }) => (
  <group>
    {/* faint golden floor grid fading into the dark */}
    {Array.from({ length: 13 }, (_, i) => (
      <mesh key={`x${i}`} position={[(i - 6) * 1.2, 0.001, -6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.012, 24]} />
        <meshBasicMaterial color={GOLD} opacity={0.12 + glow * 0.25} {...ADD} />
      </mesh>
    ))}
    {Array.from({ length: 16 }, (_, i) => (
      <mesh key={`z${i}`} position={[0, 0.001, 4 - i * 1.2]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
        <planeGeometry args={[0.012, 16]} />
        <meshBasicMaterial color={GOLD} opacity={(0.12 + glow * 0.25) * (1 - i / 16)} {...ADD} />
      </mesh>
    ))}
    {/* drifting dust */}
    {Array.from({ length: 40 }, (_, i) => {
      const t = f / 30;
      const x = (rand(i) - 0.5) * 7 + Math.sin(t * 0.3 + i) * 0.2;
      const y = 0.3 + rand(i * 3) * 3 + Math.sin(t * 0.4 + i * 2) * 0.1;
      const z = -1 - rand(i * 5) * 8;
      return <Dot key={i} p={[x, y, z]} size={0.05 + rand(i * 7) * 0.05} o={0.25 + glow * 0.5} />;
    })}
  </group>
);

// ---------------------------------------------------------------- lounge
// Warm evening party room. Camera walks in from z = +4 toward the middle.
export const LOUNGE_WIN_Z = -6;
export const LoungeSet: React.FC<{ f: number }> = ({ f }) => {
  const floor = usePlanks("#B07A4A", "#A06A3E", [6, 10]);
  const t = f / 30;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={floor} roughness={0.55} />
      </mesh>
      {/* rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.4, 0.005, -1.2]} receiveShadow>
        <circleGeometry args={[2.2, 24]} />
        <meshStandardMaterial color="#D8574A" roughness={0.95} />
      </mesh>
      {/* walls */}
      <Box p={[0, 2, LOUNGE_WIN_Z - 0.1]} s={[16, 4.2, 0.2]} c="#F0DCC0" cast={false} />
      <Box p={[-6, 2, 0]} s={[0.2, 4.2, 16]} c="#2F8C84" cast={false} />
      <Box p={[6, 2, 0]} s={[0.2, 4.2, 16]} c="#2F8C84" cast={false} />
      <Box p={[0, 4.1, 0]} s={[16, 0.2, 16]} c="#E8D6BE" cast={false} />
      {/* big window to the night street (traffic outside) */}
      <mesh position={[0.8, 2.0, LOUNGE_WIN_Z + 0.02]}>
        <planeGeometry args={[6.4, 2.6]} />
        <meshBasicMaterial color="#1C2450" />
      </mesh>
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={`b${i}`} position={[-2.2 + i * 0.5, 1.2 + rand(i) * 1.2, LOUNGE_WIN_Z + 0.03]}>
          <planeGeometry args={[0.45, 1.6 + rand(i * 2) * 1.6]} />
          <meshBasicMaterial color={i % 2 ? "#2A3468" : "#323C78"} />
        </mesh>
      ))}
      {Array.from({ length: 40 }, (_, i) => (
        <mesh key={`w${i}`} position={[-2.1 + rand(i * 3) * 6.2, 1.4 + rand(i * 5) * 1.6, LOUNGE_WIN_Z + 0.04]}>
          <planeGeometry args={[0.06, 0.08]} />
          <meshBasicMaterial color="#FFD890" toneMapped={false} />
        </mesh>
      ))}
      {/* traffic: headlights / tail lights sliding past */}
      {Array.from({ length: 6 }, (_, i) => {
        const dir = i % 2 ? 1 : -1;
        const x = ((t * (0.9 + rand(i) * 0.6) + rand(i * 9) * 8) % 8) - 4;
        return (
          <group key={`c${i}`} position={[0.8 + dir * x * 0.8, 0.95 + (i % 2) * 0.06, LOUNGE_WIN_Z + 0.05]}>
            <mesh>
              <planeGeometry args={[0.5, 0.14]} />
              <meshBasicMaterial color={["#E85A4A", "#4A7AE8", "#F2C23A"][i % 3]} />
            </mesh>
            <mesh position={[dir * 0.26, -0.02, 0.001]}>
              <circleGeometry args={[0.03, 8]} />
              <meshBasicMaterial color={dir > 0 ? "#FFF6D0" : "#FF4040"} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
      {/* window frame */}
      {[-2.4, 0.8, 4.0].map((x) => (
        <Box key={x} p={[x, 2.0, LOUNGE_WIN_Z + 0.08]} s={[0.12, 2.7, 0.1]} c="#3A2A22" cast={false} />
      ))}
      <Box p={[0.8, 0.68, LOUNGE_WIN_Z + 0.08]} s={[6.6, 0.12, 0.1]} c="#3A2A22" cast={false} />
      <Box p={[0.8, 3.32, LOUNGE_WIN_Z + 0.08]} s={[6.6, 0.12, 0.1]} c="#3A2A22" cast={false} />
      {/* bar counter on the left */}
      <Box p={[-4.6, 0.55, -1.5]} s={[1.0, 1.1, 5]} c="#5A3A2A" />
      <Box p={[-4.6, 1.12, -1.5]} s={[1.2, 0.06, 5.2]} c="#E8E0D4" rough={0.3} />
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={`bt${i}`} position={[-5.7, 1.65 + (i % 2) * 0.45, -3.4 + i * 0.6]}>
          <cylinderGeometry args={[0.05, 0.06, 0.3, 8]} />
          <meshPhysicalMaterial color={["#3AA06A", "#C8683A", "#E8D06A", "#5A8AD8"][i % 4]} roughness={0.15} transmission={0.3} />
        </mesh>
      ))}
      <Box p={[-5.8, 1.65, -1.5]} s={[0.1, 0.05, 4.6]} c="#3A2A22" />
      <Box p={[-5.8, 2.1, -1.5]} s={[0.1, 0.05, 4.6]} c="#3A2A22" />
      {/* sofa on the right */}
      <group position={[4.4, 0, -2.2]} rotation={[0, -Math.PI / 2, 0]}>
        <Box p={[0, 0.25, 0]} s={[2.4, 0.5, 0.9]} c="#E8B44A" />
        <Box p={[0, 0.7, -0.38]} s={[2.4, 0.6, 0.2]} c="#E0A83E" />
        <Box p={[-1.15, 0.45, 0]} s={[0.2, 0.5, 0.9]} c="#D89A34" />
        <Box p={[1.15, 0.45, 0]} s={[0.2, 0.5, 0.9]} c="#D89A34" />
      </group>
      <Plant p={[-5.3, 0, 3]} s={1.3} />
      <Plant p={[5.3, 0, -5.2]} s={1.4} />
      <Plant p={[-3.2, 0, -5.3]} s={1.1} />
      {/* pendant lamps + string lights */}
      <Lamp p={[-1.5, 4.0, -1]} />
      <Lamp p={[1.8, 4.0, -2]} />
      <Lamp p={[0.2, 4.0, 1.5]} />
      {Array.from({ length: 22 }, (_, i) => {
        const x = -5.5 + i * 0.52;
        const y = 3.7 - Math.sin((i / 21) * Math.PI) * 0.45;
        return <Dot key={`sl${i}`} p={[x, y, -5.7]} size={0.22} color={i % 3 ? "#FFD08A" : "#FF9A6A"} o={0.85} />;
      })}
      <pointLight position={[0, 3.2, 0]} intensity={14} distance={12} color="#FFD8A8" />
      <pointLight position={[-3.5, 2.5, -2]} intensity={6} distance={8} color="#FFB07A" />
    </group>
  );
};

// ---------------------------------------------------------------- rooftop
export const RoofSet: React.FC<{ f: number }> = ({ f }) => {
  const t = f / 30;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#B8A8A0" roughness={0.95} />
      </mesh>
      {/* tar seams */}
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 3 - i * 2.2]}>
          <planeGeometry args={[30, 0.05]} />
          <meshStandardMaterial color="#8A7C76" />
        </mesh>
      ))}
      {/* parapets */}
      <Box p={[0, 0.5, -9]} s={[20, 1.0, 0.4]} c="#D8C4B4" />
      <Box p={[-6, 0.5, -2]} s={[0.4, 1.0, 14]} c="#D8C4B4" />
      <Box p={[6, 0.5, -2]} s={[0.4, 1.0, 14]} c="#D8C4B4" />
      {/* water tank on stilts */}
      <group position={[-3.8, 0, -6.5]}>
        {[[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].map(([x, z], i) => (
          <Box key={i} p={[x, 1.0, z]} s={[0.1, 2.0, 0.1]} c="#5A4A44" />
        ))}
        <mesh position={[0, 2.8, 0]} castShadow>
          <cylinderGeometry args={[1.0, 1.0, 1.6, 12]} />
          <meshStandardMaterial color="#9A6A4A" roughness={0.85} flatShading />
        </mesh>
        <mesh position={[0, 3.85, 0]} castShadow>
          <coneGeometry args={[1.08, 0.6, 12]} />
          <meshStandardMaterial color="#6A4A3A" roughness={0.85} flatShading />
        </mesh>
      </group>
      {/* AC units + vents */}
      <Box p={[3.6, 0.45, -5.5]} s={[1.4, 0.9, 1.0]} c="#E6E2DA" />
      <mesh position={[3.6, 0.92, -5.5]} rotation={[-Math.PI / 2, 0, t * 6]}>
        <circleGeometry args={[0.38, 6]} />
        <meshStandardMaterial color="#5A5A60" />
      </mesh>
      <Box p={[4.6, 0.3, -3.2]} s={[0.6, 0.6, 0.6]} c="#9AA0A8" />
      {/* skyline beyond the parapet */}
      {Array.from({ length: 18 }, (_, i) => {
        const h = 6 + rand(i * 3) * 18;
        const x = -26 + i * 3.1 + rand(i) * 1.5;
        return (
          <group key={i}>
            <Box p={[x, h / 2 - 8, -30 - rand(i * 5) * 12]} s={[2.6, h, 2.6]} c={i % 2 ? "#7A6A98" : "#8C78A8"} cast={false} />
          </group>
        );
      })}
      {/* string lights across */}
      {Array.from({ length: 18 }, (_, i) => {
        const x = -5.6 + i * 0.66;
        const y = 2.8 - Math.sin((i / 17) * Math.PI) * 0.6;
        return <Dot key={`l${i}`} p={[x, y, -8.6]} size={0.25} color="#FFE0A0" o={0.9} />;
      })}
      {/* the sun, low and huge */}
      <mesh position={[-14, 4, -60]}>
        <circleGeometry args={[6, 32]} />
        <meshBasicMaterial color="#FFE2A8" toneMapped={false} />
      </mesh>
      <Dot p={[-14, 4, -59]} size={40} color="#FFB070" o={0.55} />
    </group>
  );
};

// ---------------------------------------------------------------- poker room
export const TABLE_Y = 0.78;
export const Chip: React.FC<{ p: V3; c: string; n?: number }> = ({ p, c, n = 1 }) => (
  <group position={p}>
    {Array.from({ length: n }, (_, i) => (
      <mesh key={i} position={[Math.sin(i * 2.3) * 0.002, 0.008 + i * 0.0145, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.013, 14]} />
        <meshStandardMaterial color={i % 4 === 3 ? "#F4F0E8" : c} roughness={0.5} />
      </mesh>
    ))}
  </group>
);
export const Card: React.FC<{ p: V3; r?: V3; back?: boolean; label?: string }> = ({ p, r = [0, 0, 0], back = true, label }) => (
  <group position={p} rotation={r}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow>
      <boxGeometry args={[0.064, 0.09, 0.002]} />
      <meshStandardMaterial color={back ? "#B8303A" : "#FFFFFF"} roughness={0.5} />
    </mesh>
    {label ? (
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0015, 0]}>
        <planeGeometry args={[0.06, 0.085]} />
        <meshBasicMaterial map={textTex(label, label.includes("♥") || label.includes("♦") ? "#D02030" : "#111111", "#FFFFFF", "800 300px Montserrat", 512, 720)} />
      </mesh>
    ) : null}
  </group>
);
export const PokerSet: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[16, 16]} />
      <meshStandardMaterial color="#5A1E22" roughness={0.95} />
    </mesh>
    <Box p={[0, 2, -4]} s={[12, 4.2, 0.2]} c="#3A2A26" cast={false} />
    <Box p={[-4, 2, 0]} s={[0.2, 4.2, 12]} c="#33241F" cast={false} />
    <Box p={[4, 2, 0]} s={[0.2, 4.2, 12]} c="#33241F" cast={false} />
    {/* framed pictures + sconces on the back wall */}
    {[-2.2, 2.2].map((x) => (
      <group key={x}>
        <Box p={[x, 2.1, -3.88]} s={[1.0, 0.7, 0.04]} c="#C8A050" cast={false} />
        <Box p={[x, 2.1, -3.85]} s={[0.86, 0.56, 0.02]} c="#2A4A3A" cast={false} />
        <Dot p={[x, 2.9, -3.7]} size={1.0} color="#FFB060" o={0.6} />
      </group>
    ))}
    {/* the table: green felt oval, wooden rail */}
    <group position={[0, 0, -1.1]}>
      <mesh position={[0, TABLE_Y - 0.03, 0]} scale={[1.5, 1, 0.95]} receiveShadow castShadow>
        <cylinderGeometry args={[1, 1, 0.06, 40]} />
        <meshStandardMaterial color="#1E7A4A" roughness={0.95} />
      </mesh>
      <mesh position={[0, TABLE_Y, 0]} scale={[1.5, 1, 0.95]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[1.0, 0.055, 8, 40]} />
        <meshStandardMaterial color="#5A3020" roughness={0.5} />
      </mesh>
      <mesh position={[0, TABLE_Y - 0.42, 0]}>
        <cylinderGeometry args={[0.2, 0.35, 0.8, 10]} />
        <meshStandardMaterial color="#2A1A14" />
      </mesh>
      {/* the opponent's chair back */}
      <Box p={[0, 0.75, -1.25]} s={[0.6, 1.1, 0.1]} c="#2A1A14" />
    </group>
    {/* the lamp over the table */}
    <group position={[0, 2.3, -1.1]}>
      <mesh>
        <coneGeometry args={[0.5, 0.35, 12, 1, true]} />
        <meshStandardMaterial color="#1E3A2A" side={2} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.12, 0]}>
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshBasicMaterial color="#FFF0C8" toneMapped={false} />
      </mesh>
      <Dot p={[0, -0.15, 0]} size={1.4} color="#FFE0A0" o={0.5} />
    </group>
    <spotLight position={[0, 2.25, -1.1]} target-position={[0, 0, -1.1]} angle={0.95} penumbra={0.6} intensity={40} distance={6} color="#FFE6B8" castShadow />
    <pointLight position={[0, 1.6, 0.6]} intensity={2.5} distance={4} color="#FFD8A8" />
  </group>
);

// ---------------------------------------------------------------- corridor
export const WALL_Z = -9.95; // the far wall is exactly 9.95 m from the eye
export const CorridorSet: React.FC<{ lit?: number }> = ({ lit = 0 }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -5]} receiveShadow>
      <planeGeometry args={[2.4, 14]} />
      <meshStandardMaterial color="#3A4250" roughness={0.35} metalness={0.2} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.8, -5]}>
      <planeGeometry args={[2.4, 14]} />
      <meshStandardMaterial color="#2A3040" roughness={0.9} />
    </mesh>
    {[-1.2, 1.2].map((x) => (
      <mesh key={x} position={[x, 1.4, -5]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[14, 2.8]} />
        <meshStandardMaterial color="#4A5466" roughness={0.85} />
      </mesh>
    ))}
    {/* the far wall: a steel door in a concrete face */}
    <mesh position={[0, 1.4, WALL_Z]} receiveShadow>
      <planeGeometry args={[2.4, 2.8]} />
      <meshStandardMaterial color="#56606E" roughness={0.9} emissive="#FFC83A" emissiveIntensity={lit * 0.25} />
    </mesh>
    <Box p={[0, 1.0, WALL_Z + 0.02]} s={[0.9, 2.0, 0.04]} c="#3A4452" cast={false} />
    <Box p={[0.3, 1.0, WALL_Z + 0.05]} s={[0.12, 0.03, 0.04]} c="#C8C8D0" cast={false} />
    {/* side doors */}
    {[-3, -6.2].map((z, i) => (
      <group key={z}>
        <Box p={[i % 2 ? 1.18 : -1.18, 1.0, z]} s={[0.04, 2.0, 0.9]} c="#38424F" cast={false} />
      </group>
    ))}
    {/* ceiling light panels */}
    {[-1.2, -3.8, -6.4, -9.0].map((z) => (
      <group key={z}>
        <mesh position={[0, 2.79, z]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.5, 1.0]} />
          <meshBasicMaterial color="#DDEBFF" toneMapped={false} />
        </mesh>
        <pointLight position={[0, 2.5, z]} intensity={3.2} distance={4.5} color="#CFE0FF" />
      </group>
    ))}
    {/* exit sign */}
    <mesh position={[0, 2.45, WALL_Z + 0.03]}>
      <planeGeometry args={[0.5, 0.16]} />
      <meshBasicMaterial map={textTex("EXIT", "#FFFFFF", "#1FA860", "800 140px Montserrat", 512, 160)} toneMapped={false} />
    </mesh>
  </group>
);

// ---------------------------------------------------------------- desk
export const DESK_Y = 0.75;
export const SCREEN: { p: V3; w: number; h: number } = { p: [0, 1.1, -0.62], w: 0.62, h: 0.36 };
export const DeskSet: React.FC<{ screen: React.ReactNode }> = ({ screen }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[10, 10]} />
      <meshStandardMaterial color="#C8B8A8" roughness={0.9} />
    </mesh>
    <Box p={[0, 1.6, -1.1]} s={[6, 3.2, 0.1]} c="#F2E6D6" cast={false} />
    {/* window with daylight */}
    <mesh position={[-1.4, 1.9, -1.04]}>
      <planeGeometry args={[1.2, 1.1]} />
      <meshBasicMaterial color="#9AD4FA" />
    </mesh>
    <Box p={[-1.4, 1.9, -1.03]} s={[0.05, 1.15, 0.03]} c="#FFFFFF" cast={false} />
    <Box p={[-1.4, 1.9, -1.03]} s={[1.25, 0.05, 0.03]} c="#FFFFFF" cast={false} />
    {/* posters */}
    <Box p={[1.15, 1.95, -1.04]} s={[0.5, 0.7, 0.01]} c="#F2B33A" cast={false} />
    <Box p={[1.15, 1.85, -1.03]} s={[0.36, 0.3, 0.01]} c="#2F4C8C" cast={false} />
    <Box p={[1.75, 1.75, -1.04]} s={[0.4, 0.5, 0.01]} c="#E0475A" cast={false} />
    {/* desk */}
    <Box p={[0, DESK_Y - 0.03, -0.45]} s={[1.9, 0.06, 0.9]} c="#E8D2B0" />
    {[-0.88, 0.88].map((x) => (
      <Box key={x} p={[x, DESK_Y / 2 - 0.03, -0.45]} s={[0.06, DESK_Y - 0.06, 0.8]} c="#D8C2A0" />
    ))}
    {/* monitor */}
    <Box p={[0, SCREEN.p[1], SCREEN.p[2] - 0.025]} s={[SCREEN.w + 0.04, SCREEN.h + 0.04, 0.03]} c="#1A1C22" />
    <Box p={[0, DESK_Y + 0.09, SCREEN.p[2] - 0.06]} s={[0.05, 0.18, 0.04]} c="#2A2C34" />
    <Box p={[0, DESK_Y + 0.01, SCREEN.p[2] - 0.05]} s={[0.24, 0.02, 0.16]} c="#2A2C34" />
    <group position={SCREEN.p}>{screen}</group>
    {/* keyboard */}
    <Box p={[0, DESK_Y + 0.012, -0.25]} s={[0.44, 0.022, 0.14]} c="#2A2C34" />
    {Array.from({ length: 36 }, (_, i) => (
      <Box key={i} p={[-0.19 + (i % 12) * 0.0345, DESK_Y + 0.027, -0.295 + Math.floor(i / 12) * 0.035]} s={[0.028, 0.01, 0.028]} c="#E8E8EE" cast={false} />
    ))}
    {/* mouse, mug, lamp, plant */}
    <mesh position={[0.36, DESK_Y + 0.02, -0.24]} scale={[1, 0.5, 1.4]} castShadow>
      <sphereGeometry args={[0.035, 10, 8]} />
      <meshStandardMaterial color="#F4F4F6" roughness={0.4} />
    </mesh>
    <mesh position={[-0.55, DESK_Y + 0.06, -0.4]} castShadow>
      <cylinderGeometry args={[0.045, 0.045, 0.11, 12]} />
      <meshStandardMaterial color="#E0475A" roughness={0.5} />
    </mesh>
    <group position={[0.72, DESK_Y, -0.6]}>
      <Box p={[0, 0.01, 0]} s={[0.14, 0.02, 0.14]} c="#2A2C34" />
      <Box p={[0, 0.2, 0]} s={[0.02, 0.38, 0.02]} c="#2A2C34" />
      <mesh position={[-0.06, 0.38, 0.02]} rotation={[0, 0, 0.8]}>
        <coneGeometry args={[0.07, 0.1, 10, 1, true]} />
        <meshStandardMaterial color="#F2B33A" side={2} />
      </mesh>
    </group>
    <Plant p={[-0.78, DESK_Y, -0.75]} s={0.35} />
    <pointLight position={[0, 1.9, 0.5]} intensity={5} distance={5} color="#FFF2E0" />
  </group>
);
