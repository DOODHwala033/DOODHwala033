import { useMemo } from "react";
import {
  AdditiveBlending,
  CanvasTexture,
  CatmullRomCurve3,
  DoubleSide,
  MeshStandardMaterial,
  SRGBColorSpace,
  Vector3,
} from "three";
import type { V3 } from "./physics";
import { rand } from "./physics";

// ============================================================ THE STAGE
// Oval green-felt table, 9 seats, one warm lamp cone, near-black room (kept
// lifted so every face reads). The camera never leaves it.
export const TABLE_Y = 0.43; // felt height
export const FELT_RX = 1.43;
export const FELT_RZ = 0.8;
export const RAIL_RX = 1.5;
export const RAIL_RZ = 0.87;
export const SEAT_RX = 1.7;
export const SEAT_RZ = 1.07;
export const LAMP_Y = 2.3;

// seats: angle on the ellipse (deg). 0 = east end, 90 = south (+z).
export const SEAT_DEG = {
  saiki: 180,
  bluff: 205,
  scared: 235,
  raise: 265,
  trapped: 295,
  call: 325,
  slowplay: 0,
  nendo: 72,
  check: 125,
} as const;
export type SeatId = keyof typeof SEAT_DEG;
export const seatPos = (id: SeatId, out = 0): V3 => {
  const a = (SEAT_DEG[id] * Math.PI) / 180;
  return [(SEAT_RX + out) * Math.cos(a), 0, (SEAT_RZ + out) * Math.sin(a)];
};
// yaw so local +z faces the table centre
export const seatYaw = (id: SeatId) => {
  const [x, , z] = seatPos(id);
  return Math.atan2(-x, -z);
};
// seat-local -> world
export const toWorld = (id: SeatId, p: V3, out = 0): V3 => {
  const [x, , z] = seatPos(id, out);
  const a = seatYaw(id);
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [x + p[0] * c + p[2] * s, p[1], z - p[0] * s + p[2] * c];
};
// world -> seat-local
export const toLocal = (id: SeatId, w: V3, out = 0): V3 => {
  const [x, , z] = seatPos(id, out);
  const a = seatYaw(id);
  const c = Math.cos(a);
  const s = Math.sin(a);
  const dx = w[0] - x;
  const dz = w[2] - z;
  return [dx * c - dz * s, w[1], dx * s + dz * c];
};
export const headOf = (id: SeatId, stand = 0, out = 0): V3 => {
  const p = toWorld(id, [0, 0.76 + stand * 0.02, 0.04], out);
  return p;
};

// ------------------------------------------------------------ textures
const cache = new Map<string, CanvasTexture>();
const canvasTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
};

const feltTex = () =>
  canvasTex("felt", 1024, 1024, (g) => {
    const grd = g.createRadialGradient(512, 512, 30, 512, 512, 520);
    grd.addColorStop(0, "#2E8A4E");
    grd.addColorStop(0.7, "#1F6E3C");
    grd.addColorStop(1, "#16542E");
    g.fillStyle = grd;
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgba(${rand(i) > 0.5 ? "255,255,255" : "0,0,0"},0.035)`;
      g.fillRect(rand(i + 1) * 1024, rand(i + 2) * 1024, 2, 2);
    }
    // the betting line
    g.strokeStyle = "rgba(235,215,150,0.55)";
    g.lineWidth = 5;
    g.beginPath();
    g.ellipse(512, 512, 512 * 0.7, 512 * 0.7, 0, 0, Math.PI * 2);
    g.stroke();
    g.font = "700 34px Montserrat";
    g.fillStyle = "rgba(235,215,150,0.35)";
    g.textAlign = "center";
    g.fillText("GAMBLE  KING", 512, 512 + 8);
  });

export const CHIP_COL: Record<string, [string, string]> = {
  red: ["#D23A3A", "#F4F0E6"],
  blue: ["#2E5BD0", "#F4F0E6"],
  black: ["#1E1E24", "#E8C25A"],
  purple: ["#7A3AC8", "#F4F0E6"],
  yellow: ["#E8B830", "#FFFFFF"],
  green: ["#2E9A5A", "#F4F0E6"],
  white: ["#ECE8DE", "#2E5BD0"],
};
const chipSide = (col: string) =>
  canvasTex(`cs${col}`, 256, 32, (g) => {
    const [a, b] = CHIP_COL[col];
    g.fillStyle = a;
    g.fillRect(0, 0, 256, 32);
    g.fillStyle = b;
    for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 8, 0, 14, 32);
  });
const chipTop = (col: string) =>
  canvasTex(`ct${col}`, 128, 128, (g) => {
    const [a, b] = CHIP_COL[col];
    g.fillStyle = a;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = b;
    for (let i = 0; i < 8; i++) {
      g.save();
      g.translate(64, 64);
      g.rotate((i / 8) * Math.PI * 2);
      g.fillRect(-7, -64, 14, 18);
      g.restore();
    }
    g.strokeStyle = b;
    g.lineWidth = 4;
    g.beginPath();
    g.arc(64, 64, 34, 0, Math.PI * 2);
    g.stroke();
  });
const chipMats = new Map<string, MeshStandardMaterial[]>();
const chipMat = (col: string) => {
  const hit = chipMats.get(col);
  if (hit) return hit;
  const side = new MeshStandardMaterial({ map: chipSide(col), roughness: 0.45 });
  const top = new MeshStandardMaterial({ map: chipTop(col), roughness: 0.45 });
  const m = [side, top, top];
  chipMats.set(col, m);
  return m;
};
export const CHIP_R = 0.028;
export const CHIP_H = 0.0095;
// one chip; rotation = [tilt about x, spin about y] for edge physics
export const Chip: React.FC<{ p: V3; col: string; rot?: V3; s?: number }> = ({ p, col, rot = [0, 0, 0], s = 1 }) => (
  <mesh position={p} rotation={rot} scale={s} material={chipMat(col)} castShadow receiveShadow>
    <cylinderGeometry args={[CHIP_R, CHIP_R, CHIP_H, 28]} />
  </mesh>
);
export const Stack: React.FC<{ p: V3; n: number; col: string; seed?: number; cols?: string[] }> = ({ p, n, col, seed = 0, cols }) => (
  <group position={p}>
    {Array.from({ length: n }, (_, i) => (
      <Chip
        key={i}
        p={[(rand(seed + i) - 0.5) * 0.004, CHIP_H / 2 + i * CHIP_H, (rand(seed + i + 50) - 0.5) * 0.004]}
        col={cols ? cols[i % cols.length] : col}
        rot={[0, rand(seed + i + 9) * 6, 0]}
      />
    ))}
  </group>
);

// ------------------------------------------------------------ cards
export const CARD_W = 0.09;
export const CARD_H = 0.126;
const SUIT: Record<string, [string, string]> = { s: ["♠", "#16161C"], c: ["♣", "#16161C"], h: ["♥", "#D0262E"], d: ["♦", "#D0262E"] };
export const cardFaceTex = (code: string) =>
  canvasTex(`cf${code}`, 360, 504, (g) => {
    const rank = code.slice(0, -1);
    const [sym, col] = SUIT[code.slice(-1)];
    g.fillStyle = "#FBF8F0";
    g.fillRect(0, 0, 360, 504);
    g.strokeStyle = "#D8D2C4";
    g.lineWidth = 6;
    g.strokeRect(6, 6, 348, 492);
    g.fillStyle = col;
    g.textAlign = "center";
    g.font = "800 92px Anton, Montserrat";
    g.fillText(rank, 64, 106);
    g.font = "64px serif";
    g.fillText(sym, 64, 170);
    g.font = "230px serif";
    g.fillText(sym, 180, 340);
    g.save();
    g.translate(296, 398);
    g.rotate(Math.PI);
    g.font = "800 92px Anton, Montserrat";
    g.fillText(rank, 0, 0);
    g.restore();
  });
export const cardBackTex = () =>
  canvasTex("cback", 360, 504, (g) => {
    g.fillStyle = "#FBF8F0";
    g.fillRect(0, 0, 360, 504);
    g.fillStyle = "#2A3170";
    g.fillRect(18, 18, 324, 468);
    g.strokeStyle = "#C83C5A";
    g.lineWidth = 3;
    for (let i = -20; i < 40; i++) {
      g.beginPath();
      g.moveTo(18 + i * 18, 18);
      g.lineTo(18 + i * 18 + 468, 486);
      g.stroke();
      g.beginPath();
      g.moveTo(18 + i * 18, 486);
      g.lineTo(18 + i * 18 + 468, 18);
      g.stroke();
    }
    g.strokeStyle = "#F2D27A";
    g.lineWidth = 8;
    g.strokeRect(34, 34, 292, 436);
    g.fillStyle = "#2A3170";
    g.beginPath();
    g.ellipse(180, 252, 70, 92, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#F2D27A";
    g.lineWidth = 6;
    g.stroke();
    g.fillStyle = "#F2D27A";
    g.font = "800 64px Anton, Montserrat";
    g.textAlign = "center";
    g.fillText("GK", 180, 274);
  });
const edgeMat = new MeshStandardMaterial({ color: "#F2EEE4", roughness: 0.6 });
// a card lying in the felt plane: rot = [pitch, yaw, roll]; up = face shown on top
export const Card: React.FC<{ p: V3; code?: string; up?: boolean; rot?: V3; s?: number; grey?: number; glow?: number }> = ({
  p,
  code = "As",
  up = false,
  rot = [0, 0, 0],
  s = 1,
  grey = 0,
  glow = 0,
}) => {
  const face = cardFaceTex(code);
  const back = cardBackTex();
  const tint = grey > 0 ? `rgb(${Math.round(255 - grey * 90)},${Math.round(255 - grey * 70)},${Math.round(255 - grey * 60)})` : "#FFFFFF";
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[CARD_W, 0.0016, CARD_H]} />
        <meshStandardMaterial attach="material-0" {...{ color: "#F2EEE4" }} />
        <meshStandardMaterial attach="material-1" {...{ color: "#F2EEE4" }} />
        <meshStandardMaterial attach="material-2" map={up ? face : back} color={tint} roughness={0.45} emissive={glow > 0 ? "#FFE0A0" : "#000000"} emissiveIntensity={glow * 0.35} emissiveMap={up ? face : back} />
        <meshStandardMaterial attach="material-3" map={up ? back : face} color={tint} roughness={0.45} />
        <meshStandardMaterial attach="material-4" {...{ color: "#F2EEE4" }} />
        <meshStandardMaterial attach="material-5" {...{ color: "#F2EEE4" }} />
      </mesh>
    </group>
  );
};
void edgeMat;
export const Deck: React.FC<{ p: V3; yaw?: number; grey?: number }> = ({ p, yaw = 0, grey = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0.018, 0]} castShadow receiveShadow>
      <boxGeometry args={[CARD_W, 0.036, CARD_H]} />
      <meshStandardMaterial attach="material-0" color="#EDE8DC" />
      <meshStandardMaterial attach="material-1" color="#EDE8DC" />
      <meshStandardMaterial attach="material-2" map={cardBackTex()} color={grey ? "#B8BCC8" : "#FFFFFF"} roughness={0.45} />
      <meshStandardMaterial attach="material-3" color="#EDE8DC" />
      <meshStandardMaterial attach="material-4" color="#EDE8DC" />
      <meshStandardMaterial attach="material-5" color="#EDE8DC" />
    </mesh>
  </group>
);

// ------------------------------------------------------------ furniture
const WOOD = "#5A2E1C";
const WOOD_D = "#3A1C12";
export const Table: React.FC = () => {
  const rail = useMemo(() => {
    const pts: Vector3[] = [];
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      pts.push(new Vector3(RAIL_RX * Math.cos(a), TABLE_Y - 0.03, RAIL_RZ * Math.sin(a)));
    }
    return new CatmullRomCurve3(pts, true);
  }, []);
  return (
    <group>
      <mesh position={[0, TABLE_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[FELT_RX, FELT_RZ, 1]} receiveShadow>
        <circleGeometry args={[1, 96]} />
        <meshStandardMaterial map={feltTex()} roughness={0.95} />
      </mesh>
      <mesh position={[0, TABLE_Y - 0.05, 0]} scale={[RAIL_RX, 1, RAIL_RZ]} receiveShadow castShadow>
        <cylinderGeometry args={[1, 0.97, 0.07, 96]} />
        <meshStandardMaterial color={WOOD_D} roughness={0.6} />
      </mesh>
      <mesh castShadow receiveShadow>
        <tubeGeometry args={[rail, 192, 0.062, 14, true]} />
        <meshStandardMaterial color={WOOD} roughness={0.32} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.19, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.45, 0.38, 24]} />
        <meshStandardMaterial color={WOOD_D} roughness={0.5} />
      </mesh>
    </group>
  );
};
export const Chair: React.FC<{ p: V3; yaw: number; pull?: number }> = ({ p, yaw, pull = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <group position={[0, 0, -pull]}>
      <mesh position={[0, 0.265, -0.01]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.045, 0.32]} />
        <meshStandardMaterial color="#2C2228" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.5, -0.17]} rotation={[-0.08, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.46, 0.045]} />
        <meshStandardMaterial color="#2C2228" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.5, -0.2]} rotation={[-0.08, 0, 0]} castShadow>
        <boxGeometry args={[0.37, 0.5, 0.03]} />
        <meshStandardMaterial color={WOOD} roughness={0.4} />
      </mesh>
      {[
        [-0.15, -0.14],
        [0.15, -0.14],
        [-0.15, 0.13],
        [0.15, 0.13],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.125, z]} castShadow>
          <cylinderGeometry args={[0.016, 0.014, 0.25, 8]} />
          <meshStandardMaterial color={WOOD} roughness={0.4} />
        </mesh>
      ))}
    </group>
  </group>
);

// ------------------------------------------------------------ lamp + light cone
const coneTex = () =>
  canvasTex("cone", 8, 256, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, "rgba(255,230,170,0.9)");
    grd.addColorStop(0.5, "rgba(255,210,140,0.35)");
    grd.addColorStop(1, "rgba(255,200,120,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 8, 256);
  });
const glowTex = () =>
  canvasTex("glow", 128, 128, (g) => {
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.3, "rgba(255,255,255,0.45)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
  });
export { glowTex };
export const Lamp: React.FC<{ k?: number; flick?: number; visual?: boolean }> = ({ k = 1, flick = 1, visual = true }) => {
  const I = k * flick;
  return (
    <group visible={true}>
      <group visible={visual}>
      <mesh position={[0, LAMP_Y + 1.2, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 2.4, 6]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh position={[0, LAMP_Y + 0.06, 0]} castShadow>
        <coneGeometry args={[0.3, 0.24, 32, 1, true]} />
        <meshStandardMaterial color="#5A4A32" metalness={0.6} roughness={0.35} side={DoubleSide} />
      </mesh>
      <mesh position={[0, LAMP_Y - 0.06, 0]}>
        <sphereGeometry args={[0.07, 16, 12]} />
        <meshBasicMaterial color={I > 0.5 ? "#FFF2C8" : "#8A7A5A"} toneMapped={false} />
      </mesh>
      <sprite position={[0, LAMP_Y - 0.08, 0]} scale={[0.9, 0.9, 0.9]}>
        <spriteMaterial map={glowTex()} color="#FFD89A" opacity={0.75 * I} transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </sprite>
      </group>
      {/* fake volumetric cone */}
      <mesh position={[0, (LAMP_Y - 0.08 + TABLE_Y) / 2, 0]} visible={visual}>
        <cylinderGeometry args={[0.24, 1.35, LAMP_Y - 0.08 - TABLE_Y, 48, 1, true]} />
        <meshBasicMaterial map={coneTex()} color="#FFD8A0" transparent opacity={0.11 * I} depthWrite={false} blending={AdditiveBlending} side={DoubleSide} toneMapped={false} />
      </mesh>
      <spotLight
        position={[0, LAMP_Y - 0.1, 0]}
        angle={0.78}
        penumbra={0.55}
        intensity={6.5 * I}
        decay={0}
        color="#FFE2B0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
      />
    </group>
  );
};

// distant warm bokeh practicals so the dark room has depth and parallax
export const Room: React.FC<{ k?: number }> = ({ k = 1 }) => {
  const lights = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * Math.PI * 2 + rand(i) * 0.2;
        const r = 6.5 + rand(i + 10) * 2.5;
        return { p: [Math.cos(a) * r, 1.4 + rand(i + 20) * 1.8, Math.sin(a) * r] as V3, s: 0.35 + rand(i + 30) * 0.5, c: rand(i + 40) > 0.7 ? "#FF7AA8" : "#FFB45A" };
      }),
    [],
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#2A1C1A" roughness={0.95} />
      </mesh>
      {lights.map((l, i) => (
        <sprite key={i} position={l.p} scale={[l.s, l.s, l.s]}>
          <spriteMaterial map={glowTex()} color={l.c} opacity={0.5 * k} transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
        </sprite>
      ))}
    </group>
  );
};
