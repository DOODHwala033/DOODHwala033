// LPS-EP02 sets in Three.js (Y up, a seated/standing character at an anchor faces +Z at yaw 0).
// Dense, simple-primitive dressing (frame study: rich sets carry the saturation), practical
// lights per set, and canvas-texture screens whose UI changes with the shot.
import { useMemo } from "react";
import { CanvasTexture, DoubleSide, SRGBColorSpace } from "three";

type V3 = [number, number, number];
export type Anchor = { p: V3; yaw: number };
export const ANCHORS: Record<string, Anchor> = {
  "lroom.chair": { p: [0, 0.9, 0], yaw: 0 },
  "lroom.laptop": { p: [0, 0.78, 0.66], yaw: 180 },
  "lroom.plate": { p: [0.32, 0.66, 0.6], yaw: 180 },
  "cbi.center": { p: [0, 0.8, 0], yaw: 0 },
  "cbi.desk2": { p: [-2.2, 0, -1.0], yaw: 0 },
  "cbi.desk5": { p: [0, 0, 1.4], yaw: 0 },
  "cbi.archive": { p: [4.2, 1.4, -2.0], yaw: -90 },
  "cbi.evidence_wall": { p: [-0.6, 1.55, -4.85], yaw: 0 },
  "cbi.briefing": { p: [2.6, 0.86, 3.55], yaw: 180 },
  "cbi.briefing_screen": { p: [2.6, 1.65, 4.85], yaw: 180 },
  "cbi.brief1": { p: [2.0, 0, 3.0], yaw: 90 },
  "cbi.brief2": { p: [3.2, 0, 3.0], yaw: -90 },
  "cbi.clock": { p: [-4.85, 2.3, -1.5], yaw: 90 },
  "darkroom.wall": { p: [0, 1.5, -2.6], yaw: 0 },
  "darkroom.wall_front": { p: [0, 0, -1.6], yaw: 180 },
  "darkroom.chair": { p: [1.5, 0.75, 0.4], yaw: -25 },
  "darkroom.table": { p: [0.875, 0.62, 0.27], yaw: -25 },
  "darkroom.pace": { p: [0.4, 0, 0.9], yaw: 90 },
  "lab.bench": { p: [0, 0, 0], yaw: 0 },
  "car.driver": { p: [0, 0, 0], yaw: 0 },
  "office.desk": { p: [0, 0, 0], yaw: 0 },
  "office.clock": { p: [0.42, 0.8, 0.5], yaw: 180 },
  "office.screen": { p: [0, 0.98, 0.68], yaw: 180 },
  "office.door": { p: [0, 1.0, -2.6], yaw: 0 },
  "office.door_in": { p: [-0.2, 0, -2.2], yaw: 0 },
  "office.lot": { p: [0, 0, 0], yaw: 180 },
  "office.lot_b": { p: [0.9, 0, 0.5], yaw: 180 },
  "student.chair": { p: [0, 0, 0], yaw: 0 },
};

// ---------------------------------------------------------------- primitives
const Bx: React.FC<{ p: V3; s: V3; c: string; r?: number; e?: string; ei?: number; rot?: V3 }> = ({ p, s, c, r = 0.7, e, ei = 0, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={r} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);
const Cy: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; seg?: number; rough?: number; rot?: V3 }> = ({ p, r, r2, h, c, seg = 20, rough = 0.6, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[r, r2 ?? r, h, seg]} />
    <meshStandardMaterial color={c} roughness={rough} />
  </mesh>
);

/** A screen plane whose canvas is redrawn every frame. */
export const Screen: React.FC<{ p: V3; rot?: V3; w: number; h: number; draw: (g: CanvasRenderingContext2D, W: number, H: number) => void; glow?: number }> = ({ p, rot = [0, 0, 0], w, h, draw, glow = 1.1 }) => {
  const t = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = Math.round((512 * h) / w);
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    return { c, g: c.getContext("2d")!, tex };
  }, [w, h]);
  draw(t.g, t.c.width, t.c.height);
  t.tex.needsUpdate = true;
  return (
    <mesh position={p} rotation={rot}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={t.tex} emissiveMap={t.tex} emissive="#FFFFFF" emissiveIntensity={glow} roughness={0.4} side={DoubleSide} />
    </mesh>
  );
};

// a swivel chair (seat top 0.47) for L's crouch
const SwivelChair: React.FC<{ p?: V3; yaw?: number }> = ({ p = [0, 0, 0], yaw = 0 }) => (
  <group position={p} rotation={[0, (yaw * Math.PI) / 180, 0]}>
    <Cy p={[0, 0.44, 0]} r={0.27} h={0.07} c="#3B3F4A" seg={32} rough={0.5} />
    <Cy p={[0, 0.22, 0]} r={0.03} h={0.42} c="#9AA0AA" rough={0.3} />
    <Cy p={[0, 0.03, 0]} r={0.26} h={0.05} c="#2A2D35" seg={5} />
    <Bx p={[0, 0.8, -0.26]} s={[0.46, 0.62, 0.07]} c="#3B3F4A" r={0.5} rot={[-0.12, 0, 0]} />
  </group>
);
const OfficeChair: React.FC<{ p?: V3; yaw?: number; c?: string }> = ({ p = [0, 0, 0], yaw = 0, c = "#2B2F38" }) => (
  <group position={p} rotation={[0, (yaw * Math.PI) / 180, 0]}>
    <Bx p={[0, 0.43, 0]} s={[0.48, 0.07, 0.46]} c={c} r={0.6} />
    <Bx p={[0, 0.75, -0.24]} s={[0.46, 0.58, 0.06]} c={c} r={0.6} />
    <Cy p={[0, 0.2, 0]} r={0.03} h={0.4} c="#888E98" rough={0.3} />
  </group>
);

// ---------------------------------------------------------------- canvas painters
const smileyTex = (() => {
  let tex: CanvasTexture | null = null;
  return () => {
    if (tex) return tex;
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, 512, 512);
    g.strokeStyle = "#C21A26";
    g.fillStyle = "#C21A26";
    g.lineCap = "round";
    g.lineWidth = 34;
    g.beginPath();
    g.arc(256, 256, 200, 0, Math.PI * 2);
    g.stroke();
    g.fillRect(180, 160, 32, 80);
    g.fillRect(300, 160, 32, 80);
    g.beginPath();
    g.arc(256, 270, 120, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
    g.lineWidth = 12;
    for (const [x, l] of [[150, 90], [256, 120], [362, 70], [200, 60], [320, 100]]) {
      g.beginPath();
      g.moveTo(x, 440);
      g.lineTo(x, 440 + l * 0.5);
      g.stroke();
    }
    tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    return tex;
  };
})();

export const Smiley: React.FC<{ p: V3; size: number; rot?: V3; drip?: number }> = ({ p, size, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot}>
    <planeGeometry args={[size, size]} />
    <meshStandardMaterial map={smileyTex()} transparent roughness={0.8} />
  </mesh>
);

// ---------------------------------------------------------------- sets
export type SetProps = { f: number; shot: string; lf: number; len: number; screens: Record<string, (g: CanvasRenderingContext2D, W: number, H: number) => void> };

const LRoom: React.FC<SetProps> = ({ screens, shot, lf, len }) => {
  const cakeOnPlate = (shot === "E39" && lf > len * 0.55) || shot === "E40";
  return (
  <group>
    <Bx p={[0, -0.05, 0]} s={[8, 0.1, 8]} c="#343A4A" r={0.85} />
    <Bx p={[0, 1.6, -2.4]} s={[8, 3.2, 0.1]} c="#2C3244" />
    <Bx p={[-3.2, 1.6, 0]} s={[0.1, 3.2, 8]} c="#2E3446" />
    <Bx p={[3.2, 1.6, 0]} s={[0.1, 3.2, 8]} c="#2E3446" />
    <SwivelChair />
    {/* low table + laptop facing L */}
    <Bx p={[0, 0.6, 0.66]} s={[1.1, 0.05, 0.6]} c="#3A2E26" r={0.55} />
    {[[-0.5, 0.42], [0.5, 0.42], [-0.5, 0.9], [0.5, 0.9]].map(([x, z], i) => (
      <Bx key={i} p={[x, 0.3, z]} s={[0.05, 0.6, 0.05]} c="#2A221C" />
    ))}
    <Bx p={[0, 0.635, 0.62]} s={[0.36, 0.015, 0.25]} c="#C9CED6" r={0.3} />
    <group position={[0, 0.76, 0.76]} rotation={[-0.25, Math.PI, 0]}>
      <Bx p={[0, 0, -0.006]} s={[0.36, 0.24, 0.012]} c="#C9CED6" r={0.3} />
      <Screen p={[0, 0, 0.004]} w={0.33} h={0.21} draw={screens.laptop} glow={1.6} />
    </group>
    {/* plate (cake goes here in E39) */}
    <Cy p={[0.32, 0.63, 0.6]} r={0.11} h={0.012} c="#F2F2EE" rough={0.3} seg={28} />
    {/* monitor wall BEHIND L: his cold blue backdrop + rim in every front shot */}
    {Array.from({ length: 6 }).map((_, i) => (
      <group key={i} position={[-1.15 + (i % 3) * 1.15, 1.05 + Math.floor(i / 3) * 0.75, -2.25]}>
        <Bx p={[0, 0, -0.03]} s={[1.05, 0.66, 0.05]} c="#15171C" />
        <Screen p={[0, 0, 0.0]} w={0.98} h={0.6} draw={screens[`mon${i}`] ?? screens.mon} glow={0.9} />
      </group>
    ))}
    {cakeOnPlate ? (
      <mesh position={[0.32, 0.665, 0.6]} rotation={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.05, 3, 1, false, 0, Math.PI / 2.2]} />
        <meshStandardMaterial color="#F6EDE3" roughness={0.6} />
      </mesh>
    ) : null}
    {/* sugar-cube towers + paper stacks around the chair */}
    {[[-0.85, 0.3], [0.9, -0.5], [-1.4, -1.2], [1.5, 0.6], [-0.6, -1.8]].map(([x, z], i) => (
      <group key={i}>
        {Array.from({ length: 4 + (i % 3) * 2 }).map((_, k) => (
          <Bx key={k} p={[x + ((k % 2) - 0.5) * 0.04, 0.05 + k * 0.1, z]} s={[0.1, 0.095, 0.1]} c="#F4F1EA" r={0.7} rot={[0, k * 0.3, 0]} />
        ))}
      </group>
    ))}
    {[[-2.6, -1.9], [2.5, -1.6], [2.7, 1.2]].map(([x, z], i) => (
      <Bx key={i} p={[x, 0.25 + i * 0.1, z]} s={[0.4, 0.5 + i * 0.2, 0.3]} c="#E9E4D8" r={0.85} />
    ))}
    {/* practical lights: monitor glow (key), laptop glow, cold back rim */}
    <pointLight position={[0, 1.2, 1.4]} intensity={5} distance={5} decay={1.4} color="#DCE6FF" />
    <pointLight position={[0, 0.95, 0.75]} intensity={2.4} distance={2.2} decay={1.6} color="#E6EEFF" />
    <pointLight position={[0, 1.6, -1.6]} intensity={6} distance={4} decay={1.4} color="#5E86FF" />
  </group>
  );
};

const CBI: React.FC<SetProps> = ({ screens }) => (
  <group>
    <Bx p={[0, -0.05, 0]} s={[10, 0.1, 10]} c="#6E7280" r={0.85} />
    <Bx p={[0, 1.6, -5]} s={[10, 3.2, 0.12]} c="#D9D2C2" />
    <Bx p={[-5, 1.6, 0]} s={[0.12, 3.2, 10]} c="#CFC7B6" />
    <Bx p={[5, 1.6, 0]} s={[0.12, 3.2, 10]} c="#CFC7B6" />
    <Bx p={[0, 1.6, 5]} s={[10, 3.2, 0.12]} c="#D3CCBD" />
    {/* windows with blinds on the left wall */}
    {[-3, 0, 3].map((z) => (
      <group key={z}>
        <Bx p={[-4.93, 1.7, z]} s={[0.02, 1.3, 1.6]} c="#FFE2B8" e="#FFD9A0" ei={1.2} />
        {Array.from({ length: 9 }).map((_, k) => (
          <Bx key={k} p={[-4.9, 1.1 + k * 0.14, z]} s={[0.02, 0.05, 1.6]} c="#E9E1D0" />
        ))}
      </group>
    ))}
    {/* desk grid */}
    {[-2.2, 0, 2.2].flatMap((x) =>
      [-1.0, 0.2, 1.4].filter((z) => !(x > 2 && z > 1)).map((z) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <Bx p={[0, 0.72, 0.6]} s={[1.4, 0.05, 0.7]} c="#8A6A4A" r={0.55} />
          <Bx p={[0, 1.0, 0.85]} s={[0.5, 0.32, 0.04]} c="#1B1E24" r={0.3} />
          <Bx p={[0, 1.0, 0.83]} s={[0.46, 0.28, 0.01]} c="#7FA6D9" e="#7FA6D9" ei={0.6} />
          <Bx p={[0.45, 0.78, 0.5]} s={[0.25, 0.06, 0.3]} c="#F3EEDF" />
          <OfficeChair />
        </group>
      )),
    )}
    {/* case board + evidence wall with strings converging on a silhouette */}
    <Bx p={[-0.6, 1.55, -4.92]} s={[3.2, 1.6, 0.04]} c="#B08A5A" r={0.9} />
    {Array.from({ length: 10 }).map((_, i) => (
      <Bx key={i} p={[-1.9 + (i % 5) * 0.65, 1.95 - Math.floor(i / 5) * 0.75, -4.88]} s={[0.36, 0.44, 0.01]} c={i % 3 ? "#F3EEDF" : "#E9E4D8"} />
    ))}
    <Bx p={[-0.6, 1.55, -4.87]} s={[0.36, 0.5, 0.01]} c="#0B0B0D" />
    <Screen p={[-0.6, 1.55, -4.86]} w={3.2} h={1.6} draw={screens.strings} glow={0.0} />
    {/* archive wall: case boxes to the ceiling, stamped with smileys */}
    {Array.from({ length: 40 }).map((_, i) => (
      <group key={i} position={[4.65, 0.22 + Math.floor(i / 8) * 0.44, -3.6 + (i % 8) * 0.46]}>
        <Bx p={[0, 0, 0]} s={[0.5, 0.42, 0.44]} c={["#B89A6E", "#C6A97C", "#A88B60"][i % 3]} r={0.85} />
        <Smiley p={[-0.252, 0, 0]} size={0.18} rot={[0, -Math.PI / 2, 0]} />
      </group>
    ))}
    {/* briefing corner: table, laptop with the gothic L, wall screen */}
    <Bx p={[2.6, 0.72, 3.0]} s={[1.0, 0.05, 1.6]} c="#4A4E58" r={0.4} />
    <group position={[2.6, 0.86, 3.55]} rotation={[-0.25, 0, 0]}>
      <Bx p={[0, 0, 0.006]} s={[0.36, 0.24, 0.012]} c="#C9CED6" />
      <Screen p={[0, 0, -0.002]} rot={[0, Math.PI, 0]} w={0.33} h={0.21} draw={screens.brief_laptop} glow={1.4} />
    </group>
    <Bx p={[2.6, 1.65, 4.92]} s={[2.0, 1.15, 0.05]} c="#15171C" />
    <Screen p={[2.6, 1.65, 4.89]} rot={[0, Math.PI, 0]} w={1.9} h={1.05} draw={screens.brief_screen} glow={1.2} />
    <OfficeChair p={[2.0, 0, 3.0]} yaw={90} />
    <OfficeChair p={[3.2, 0, 3.0]} yaw={-90} />
    {/* wall clock */}
    <group position={[-4.92, 2.3, -1.5]} rotation={[0, Math.PI / 2, 0]}>
      <Screen p={[0, 0, 0.01]} w={0.5} h={0.5} draw={screens.clock} glow={0.6} />
    </group>
    <hemisphereLight args={["#F1EEE8", "#7A6A5A", 0.5]} />
    <pointLight position={[0, 3, 0]} intensity={6} distance={10} decay={1.2} color="#E8EEF6" />
  </group>
);

const DarkRoom: React.FC<SetProps> = ({ screens }) => (
  <group>
    <Bx p={[0, -0.05, 0]} s={[7, 0.1, 7]} c="#3A302C" r={0.9} />
    <Bx p={[0, 1.6, -2.7]} s={[7, 3.2, 0.1]} c="#5B6B55" r={0.85} />
    {Array.from({ length: 14 }).map((_, i) => (
      <Bx key={i} p={[-3.2 + i * 0.5, 1.6, -2.64]} s={[0.04, 3.2, 0.01]} c="#4E5D49" />
    ))}
    <Smiley p={[0, 1.6, -2.62]} size={2.6} />
    {/* armchair + side table + phone at the chair anchor (off the wall axis), CRT to the side */}
    <group position={[1.5, 0, 0.4]} rotation={[0, (-25 * Math.PI) / 180, 0]}>
      <Bx p={[0, 0.42, 0.02]} s={[0.78, 0.16, 0.7]} c="#4A1E1E" r={0.8} />
      <Bx p={[0, 0.85, -0.34]} s={[0.78, 0.8, 0.16]} c="#4A1E1E" r={0.8} />
      {[-1, 1].map((sg) => (
        <Bx key={sg} p={[sg * 0.42, 0.6, 0.02]} s={[0.12, 0.3, 0.7]} c="#4A1E1E" r={0.8} />
      ))}
      <Bx p={[-0.62, 0.58, 0.15]} s={[0.42, 0.04, 0.42]} c="#3A2A20" r={0.6} />
      <Cy p={[-0.62, 0.3, 0.15]} r={0.03} h={0.56} c="#2A1E16" />
      <group position={[-0.62, 0.61, 0.15]} rotation={[-Math.PI / 2, 0, 0.3]}>
        <Bx p={[0, 0, 0]} s={[0.07, 0.14, 0.012]} c="#15171C" />
        <Screen p={[0, 0, 0.007]} w={0.062} h={0.124} draw={screens.rj_phone} glow={1.6} />
      </group>
    </group>
    <Bx p={[-1.9, 0.55, 1.4]} s={[0.6, 0.6, 0.8]} c="#222" r={0.4} rot={[0, 0.9, 0]} />
    <pointLight position={[-1.4, 0.8, 1.2]} intensity={3} distance={4} decay={1.5} color="#9FC4FF" />
    <pointLight position={[1.4, 2.2, -1.4]} intensity={4} distance={5} decay={1.4} color="#C2202A" />
    <pointLight position={[0, 2.6, 0.8]} intensity={3.2} distance={7} decay={1.4} color="#FFE2C0" />
  </group>
);

const Lab: React.FC<SetProps> = () => (
  <group>
    <Bx p={[0, -0.05, 0]} s={[7, 0.1, 7]} c="#D7DEE2" r={0.35} />
    <Bx p={[0, 1.6, 2.4]} s={[7, 3.2, 0.1]} c="#E8F0F0" />
    <Bx p={[0, 1.6, -2.4]} s={[7, 3.2, 0.1]} c="#E2EAEA" />
    <Bx p={[0, 0.9, 0.62]} s={[2.2, 0.06, 0.7]} c="#F0F4F4" r={0.3} />
    <Bx p={[0, 0.45, 0.62]} s={[2.1, 0.86, 0.66]} c="#C8D2D4" r={0.5} />
    <Cy p={[0.45, 1.08, 0.62]} r={0.05} r2={0.03} h={0.3} c="#2B2F38" rough={0.3} />
    <Cy p={[-0.5, 0.98, 0.62]} r={0.12} h={0.12} c="#B8C4C8" rough={0.3} />
    {Array.from({ length: 12 }).map((_, i) => (
      <Cy key={i} p={[-1.6 + (i % 6) * 0.6, 1.45 + Math.floor(i / 6) * 0.45, -2.25]} r={0.06} h={0.22} c={["#7FC8C2", "#F2C14E", "#E86A5A", "#A6D6F0"][i % 4]} rough={0.2} />
    ))}
    {[1.3, 1.75].map((y) => (
      <Bx key={y} p={[0, y - 0.13, -2.25]} s={[4, 0.03, 0.3]} c="#9AA6AA" />
    ))}
    <pointLight position={[0, 2.8, 0.2]} intensity={7} distance={8} decay={1.2} color="#EAF8F8" />
  </group>
);

const Car: React.FC<SetProps> = ({ lf }) => {
  const sweep = Math.sin(lf / 9) * 1.6;
  return (
    <group>
      <Bx p={[0, 0.3, -0.05]} s={[0.62, 0.14, 0.6]} c="#1E1E22" />
      <Bx p={[0, 0.75, -0.36]} s={[0.6, 0.8, 0.12]} c="#1E1E22" />
      <Bx p={[0, 0.78, 0.85]} s={[1.6, 0.25, 0.45]} c="#121214" r={0.5} />
      <Cy p={[0, 0.95, 0.62]} r={0.17} h={0.025} c="#1A1A1E" rot={[1.1, 0, 0]} seg={28} />
      <Bx p={[0.75, 1.0, 0.0]} s={[0.04, 0.6, 1.4]} c="#0E1626" e="#1B2A44" ei={0.6} />
      <Bx p={[0, 1.42, 0.0]} s={[1.6, 0.05, 1.8]} c="#0F0F12" />
      <Bx p={[0, 1.05, 1.1]} s={[1.6, 0.6, 0.02]} c="#101A2C" e="#203050" ei={0.5} />
      <pointLight position={[1.6, 1.4, sweep]} intensity={5} distance={4} decay={1.4} color="#FFB45A" />
      <pointLight position={[0, 1.1, 0.7]} intensity={0.8} distance={2} decay={1.6} color="#7FA6FF" />
    </group>
  );
};

const Office: React.FC<SetProps> = ({ lf, screens, shot }) => {
  const sirens = shot === "E38" || shot === "E40";
  const red = sirens && Math.floor(lf / 8) % 2 === 0;
  return (
    <group>
      <Bx p={[0, -0.05, 0]} s={[8, 0.1, 8]} c="#4A3E34" r={0.85} />
      <Bx p={[0, 1.6, 2.6]} s={[8, 3.2, 0.1]} c="#6C5E4E" />
      <Bx p={[0, 1.6, -2.7]} s={[8, 3.2, 0.1]} c="#6A5C4C" />
      <Bx p={[-2.6, 1.6, 0]} s={[0.1, 3.2, 8]} c="#665848" />
      {/* blinds window on the left: police lights come through here */}
      <Bx p={[-2.55, 1.6, 0.4]} s={[0.02, 1.4, 2.0]} c="#2A3550" e={red ? "#FF3040" : sirens ? "#3060FF" : "#1A2236"} ei={sirens ? 1.6 : 0.4} />
      {Array.from({ length: 10 }).map((_, k) => (
        <Bx key={k} p={[-2.52, 0.95 + k * 0.14, 0.4]} s={[0.02, 0.06, 2.0]} c="#8C8270" />
      ))}
      <Bx p={[0, 0.72, 0.55]} s={[1.5, 0.05, 0.75]} c="#5A3E2A" r={0.55} />
      <Bx p={[0, 0.36, 0.55]} s={[1.45, 0.7, 0.7]} c="#4E3624" r={0.6} />
      <group position={[0, 0.98, 0.72]}>
        <Bx p={[0, 0, 0.03]} s={[0.6, 0.38, 0.04]} c="#15171C" />
        <Screen p={[0, 0, 0.005]} rot={[0, Math.PI, 0]} w={0.56} h={0.34} draw={screens.office} glow={1.4} />
      </group>
      <group position={[0.42, 0.8, 0.5]} rotation={[0.3, Math.PI, 0]}>
        <Bx p={[0, 0, -0.012]} s={[0.22, 0.1, 0.03]} c="#111" />
        <Screen p={[0, 0, 0.004]} w={0.2} h={0.08} draw={screens.digiclock} glow={1.8} />
      </group>
      <OfficeChair />
      <Bx p={[0, 1.05, -2.62]} s={[0.95, 2.1, 0.06]} c={shot === "E40" ? "#FFF2D0" : "#5A3A24"} e={shot === "E40" ? "#FFE8B0" : "#000"} ei={shot === "E40" ? 1.2 : 0} />
      <Bx p={[1.6, 0.9, -2.5]} s={[0.6, 1.8, 0.35]} c="#7A6A58" />
      <pointLight position={[0, 1.1, 0.9]} intensity={1.6} distance={2.5} decay={1.6} color="#BFD4FF" />
      <pointLight position={[-2.2, 1.6, 0.4]} intensity={sirens ? 7 : 1.2} distance={5} decay={1.4} color={red ? "#FF3040" : sirens ? "#3A6AFF" : "#6A7AA0"} />
      <pointLight position={[0.8, 2.6, -0.8]} intensity={1.8} distance={6} decay={1.4} color="#FFD9A8" />
    </group>
  );
};

const Street: React.FC<SetProps> = ({ lf }) => {
  const red = Math.floor(lf / 8) % 2 === 0;
  return (
    <group>
      <Bx p={[0, -0.05, 0]} s={[30, 0.1, 30]} c="#4A4C52" r={0.4} />
      <Bx p={[0, 3, -5]} s={[24, 6, 0.4]} c="#B9A88E" r={0.85} />
      {Array.from({ length: 8 }).map((_, i) => (
        <Bx key={i} p={[-7 + i * 2, 2.6, -4.78]} s={[1.0, 1.2, 0.04]} c="#FFE2A8" e="#FFD48A" ei={0.6} />
      ))}
      <Bx p={[0, 1.1, -4.75]} s={[1.2, 2.2, 0.06]} c="#5A3A24" />
      {[[-3.2, 1.2], [3.6, 2.4]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, 0.3 - i * 0.6, 0]}>
          <Bx p={[0, 0.55, 0]} s={[1.9, 0.8, 4.2]} c="#F2F2EE" r={0.35} />
          <Bx p={[0, 1.1, -0.2]} s={[1.7, 0.5, 2.2]} c="#1E2A44" r={0.3} />
          <Bx p={[-0.4, 1.42, -0.2]} s={[0.5, 0.12, 0.3]} c={red ? "#FF2A3A" : "#3A2020"} e={red ? "#FF2A3A" : "#000"} ei={red ? 2 : 0} />
          <Bx p={[0.4, 1.42, -0.2]} s={[0.5, 0.12, 0.3]} c={!red ? "#2A5AFF" : "#20203A"} e={!red ? "#2A5AFF" : "#000"} ei={!red ? 2 : 0} />
        </group>
      ))}
      <pointLight position={[-3.2, 2, 1]} intensity={red ? 8 : 1} distance={7} decay={1.3} color="#FF3040" />
      <pointLight position={[3.6, 2, 2]} intensity={!red ? 8 : 1} distance={7} decay={1.3} color="#3A6AFF" />
      <hemisphereLight args={["#FFC89A", "#5A5048", 0.9]} />
    </group>
  );
};

const Student: React.FC<SetProps> = () => (
  <group>
    <Bx p={[0, -0.05, 0]} s={[6, 0.1, 6]} c="#4A4452" r={0.85} />
    <Bx p={[0, 1.5, -2]} s={[6, 3, 0.1]} c="#2E3A52" />
    <Bx p={[0.6, 1.6, -1.94]} s={[0.6, 0.8, 0.01]} c="#E86A5A" />
    <Bx p={[-0.6, 1.8, -1.94]} s={[0.5, 0.5, 0.01]} c="#F2C14E" />
    <group position={[1.4, 2.2, -1.93]}>
      <Screen p={[0, 0, 0]} w={0.4} h={0.4} draw={(g, W, H) => {
        g.fillStyle = "#F4F1EA";
        g.beginPath();
        g.arc(W / 2, H / 2, W / 2 - 4, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "#222";
        g.lineWidth = 14;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(W / 2, H / 2);
        g.lineTo(W / 2 + W * 0.17, H / 2 - H * 0.12);
        g.moveTo(W / 2, H / 2);
        g.lineTo(W / 2, H / 2 - H * 0.36);
        g.stroke();
      }} glow={0.5} />
    </group>
    <SwivelChair />
    <Bx p={[-1.6, 0.3, -0.6]} s={[1.2, 0.5, 2.0]} c="#5A6E9A" r={0.85} />
    <Bx p={[0, 0.72, 0.62]} s={[1.0, 0.05, 0.55]} c="#8A6A4A" />
    <pointLight position={[0, 1.25, 0.35]} intensity={2.4} distance={2.2} decay={1.6} color="#DDE8FF" />
    <pointLight position={[-1.4, 2.4, 1.2]} intensity={2} distance={5} decay={1.4} color="#6E7FFF" />
  </group>
);

export const SET_VIEWS: Record<string, React.FC<SetProps>> = {
  l_room: LRoom, cbi: CBI, darkroom: DarkRoom, lab: Lab, car: Car, office: Office, street: Street, student: Student,
};
// rig strength + rim per set (frame-mean targets: L's room / dark room dark, lab bright)
export const SET_LIGHT: Record<string, { k: number; rim: string; bg: string; fill?: number }> = {
  l_room: { k: 0.62, rim: "#6E9CFF", bg: "#1C2030", fill: 0.9 },
  cbi: { k: 0.95, rim: "#FFD2A8", bg: "#B8B0A0" },
  darkroom: { k: 0.78, rim: "#E0303A", bg: "#24191A", fill: 1.1 },
  lab: { k: 1.1, rim: "#BFF0F0", bg: "#DDE6E8" },
  car: { k: 0.55, rim: "#FFB45A", bg: "#141A28", fill: 1.0 },
  office: { k: 0.65, rim: "#8EA8FF", bg: "#241C26", fill: 0.9 },
  street: { k: 0.9, rim: "#FFC89A", bg: "#E8A87A" },
  student: { k: 0.6, rim: "#6E7FFF", bg: "#1C2030", fill: 0.9 },
};
