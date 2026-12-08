// LPS-EP07 sets: the bank vault (deposit-box walls, a hinged 3 m vault door, cage lamps, a reinforced steel wall
// that bursts), the bank lobby (marble, columns, teller counters, chandeliers, a skylight that shatters), a dead-silent
// Gotham street (gothic facades, SWAT van light bar, stopped car, dead traffic light, mist), a gargoyle rooftop over a
// dark skyline, and Makima's control void (chains, red threads). Every animation is a pure function of the frame;
// all physics comes from src/Lps/physkit.ts (deterministic, integrated from the shot's first frame).
import { useMemo } from "react";
import { AdditiveBlending, CanvasTexture, Quaternion, RepeatWrapping, SRGBColorSpace, Vector3 } from "three";
import type { Anchor, SetProps } from "../LpsEp03/sets";
import { bounceBody, burst, clamp01, frostFront, knockback, shockwave, smoke } from "../Lps/physkit";

type V3 = [number, number, number];

// ---------------------------------------------------------------- anchors
const ring = (prefix: string, n: number, r: number, a0: number, a1: number, cz = 0): Record<string, Anchor> => {
  const out: Record<string, Anchor> = {};
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / Math.max(1, n - 1);
    const x = Math.sin(a) * r;
    const z = cz + Math.cos(a) * r;
    out[`${prefix}${i + 1}`] = { p: [x, 0, z], yaw: ((a + Math.PI) * 180) / Math.PI }; // facing the centre
  }
  return out;
};
export const ANCHORS: Record<string, Anchor> = {
  // vault (Makima by the vault door, Batman mid-floor, the steel wall behind him at z = 3.6)
  "v.mak": { p: [0, 0, -1.3], yaw: 0 },
  "v.bat": { p: [0, 0, 1.1], yaw: 180 },
  "v.batIn": { p: [-0.4, 0, 2.6], yaw: 180 },
  "v.batNear": { p: [0, 0, -0.75], yaw: 180 },
  "v.batOut": { p: [0, 0, 3.3], yaw: 180 },
  "v.center": { p: [0, 1.1, 0], yaw: 0 },
  "v.side": { p: [0, 1.1, 1.0], yaw: 0 },
  "v.hole": { p: [0, 1.2, 3.6], yaw: 180 },
  // lobby (guards ringed close round the landing spot)
  "l.center": { p: [0, 1.0, 0], yaw: 0 },
  "l.sky": { p: [0, 4.6, 0], yaw: 0 },
  "l.bat": { p: [0, 0, 0], yaw: 0 },
  ...ring("l.g", 6, 1.35, 0.35, Math.PI * 2 - 0.35),
  // street
  "s.center": { p: [0, 1.2, -1.6], yaw: 0 },
  "s.w1": { p: [-2.0, 0, -2.0], yaw: 8 },
  "s.w2": { p: [-1.0, 0, -2.4], yaw: 4 },
  "s.w3": { p: [0, 0, -2.2], yaw: 0 },
  "s.w4": { p: [1.0, 0, -2.4], yaw: -4 },
  "s.w5": { p: [2.0, 0, -2.0], yaw: -8 },
  "s.cv": { p: [1.4, 0, 0.8], yaw: -30 },
  // rooftop + void
  "r.bat": { p: [0, 0.62, 0.2], yaw: 180 },
  "r.center": { p: [0, 1.3, 0], yaw: 180 },
  "c.mak": { p: [0, 0, 0], yaw: 0 },
  "c.center": { p: [0, 0.9, 0.6], yaw: 0 },
  ...ring("c.k", 6, 2.3, -1.2, 1.2),
};

// ---------------------------------------------------------------- shared physics timing (the Episode uses the same numbers)
export const ORDER = Array.from({ length: 41 }, (_, i) => `B${String(i + 1).padStart(2, "0")}`);
export const at = (shot: string, from: string) => ORDER.indexOf(shot) >= ORDER.indexOf(from);
// B17: guard i is hit at this fraction of the shot and topples (inverted pendulum, physkit.topple)
export const TAKEDOWN: Record<string, number> = { s1: 0.12, s2: 0.24, s3: 0.38, s4: 0.52, s5: 0.66, s6: 0.8 };
// B31: knockback of Batman (m/s) and the moment he reaches the steel wall
export const BLAST_V = 9.5;
export const BLAST_AT = 0.22; // fraction of B31 when the force hits him
export const WALL_DIST = 3.6 - 1.1; // from v.bat to the wall
export const blastImpactT = (() => {
  for (let t = 0; t < 2; t += 1 / 120) if (knockback(t, BLAST_V)[0] >= WALL_DIST) return t;
  return 0.3;
})();

// ---------------------------------------------------------------- primitives
const Bx: React.FC<{ p: V3; s: V3; c: string; r?: number; m?: number; e?: string; ei?: number; rot?: V3; o?: number }> = ({ p, s, c, r = 0.7, m = 0, e, ei = 0, rot = [0, 0, 0], o }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? "#000000"} emissiveIntensity={ei} transparent={o !== undefined} opacity={o ?? 1} />
  </mesh>
);
const Cy: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; seg?: number; rough?: number; m?: number; rot?: V3; e?: string; ei?: number }> = ({ p, r, r2, h, c, seg = 24, rough = 0.6, m = 0, rot = [0, 0, 0], e, ei = 0 }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[r, r2 ?? r, h, seg]} />
    <meshStandardMaterial color={c} roughness={rough} metalness={m} emissive={e ?? "#000000"} emissiveIntensity={ei} />
  </mesh>
);
const Glow: React.FC<{ p: V3; r: number; c: string; o?: number; s?: V3 }> = ({ p, r, c, o = 1, s = [1, 1, 1] }) => (
  <mesh position={p} scale={s}>
    <sphereGeometry args={[r, 18, 12]} />
    <meshBasicMaterial color={c} transparent opacity={o} blending={AdditiveBlending} depthWrite={false} />
  </mesh>
);
const UP = new Vector3(0, 1, 0);
const Rod: React.FC<{ a: V3; b: V3; r: number; c: string; e?: string; ei?: number; o?: number }> = ({ a, b, r, c, e, ei = 0, o }) => {
  const d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const L = d.length();
  const q = new Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q}>
      <cylinderGeometry args={[r, r, L, 8]} />
      <meshStandardMaterial color={c} emissive={e ?? "#000000"} emissiveIntensity={ei} transparent={o !== undefined} opacity={o ?? 1} />
    </mesh>
  );
};
// a chain of links from a to b (k = how much of it exists, 0..1, growing from a)
const Chain: React.FC<{ a: V3; b: V3; k?: number; link?: number; c?: string }> = ({ a, b, k = 1, link = 0.06, c = "#8A8E98" }) => {
  const d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const L = d.length() * clamp01(k);
  const n = Math.floor(L / (link * 0.8));
  const dir = d.clone().normalize();
  const q0 = new Quaternion().setFromUnitVectors(new Vector3(1, 0, 0), dir);
  const twist = new Quaternion().setFromAxisAngle(dir, Math.PI / 2);
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const p = new Vector3(...a).addScaledVector(dir, (i + 0.5) * link * 0.8);
        const q = i % 2 ? q0.clone().premultiply(twist) : q0;
        return (
          <mesh key={i} position={p} quaternion={q} castShadow>
            <torusGeometry args={[link * 0.5, link * 0.12, 6, 12]} />
            <meshStandardMaterial color={c} roughness={0.35} metalness={0.8} />
          </mesh>
        );
      })}
    </>
  );
};
const useTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d")!);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(rep[0], rep[1]);
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
const hash = (x: number) => {
  const v = Math.sin(x * 91.17 + 7.3) * 43758.5453;
  return v - Math.floor(v);
};

// soft smoke/dust: camera-facing sprites with a radial falloff (no hard sphere edges)
const drawPuff = (g: CanvasRenderingContext2D) => {
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.45, "rgba(255,255,255,0.55)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
};
const Puffs: React.FC<{ puffs: { p: V3; r: number; o: number }[]; c: string; k?: number }> = ({ puffs, c, k = 0.5 }) => {
  const tex = useTex(128, 128, drawPuff);
  return (
    <>
      {puffs.map((d, i) => (
        <sprite key={i} position={d.p} scale={[d.r * 2.6, d.r * 2.6, 1]}>
          <spriteMaterial map={tex} color={c} transparent opacity={d.o * k} depthWrite={false} />
        </sprite>
      ))}
    </>
  );
};

// ---------------------------------------------------------------- VAULT
const drawBoxes = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#5A5F68";
  g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 6; x++) {
      const X = x * 85 + 4;
      const Y = y * 64 + 4;
      const grd = g.createLinearGradient(X, Y, X, Y + 56);
      grd.addColorStop(0, "#8C929C");
      grd.addColorStop(1, "#6A707A");
      g.fillStyle = grd;
      g.fillRect(X, Y, 78, 56);
      g.strokeStyle = "#3A3E46";
      g.lineWidth = 3;
      g.strokeRect(X, Y, 78, 56);
      g.fillStyle = "#C9A23A";
      g.beginPath();
      g.arc(X + 39, Y + 28, 5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#2A2C30";
      g.fillRect(X + 37, Y + 32, 4, 8);
      g.fillStyle = "#D8DCE2";
      g.fillRect(X + 8, Y + 8, 18, 6);
    }
};
const drawPlates = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#4A4E56";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      g.fillStyle = (i + j) % 2 ? "#50555E" : "#474B53";
      g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124);
      g.fillStyle = "#30333A";
      for (const [x, y] of [[10, 10], [118, 10], [10, 118], [118, 118]]) {
        g.beginPath();
        g.arc(i * 128 + x, j * 128 + y, 3, 0, Math.PI * 2);
        g.fill();
      }
      g.strokeStyle = "rgba(255,255,255,0.05)";
      for (let k = 0; k < 14; k++) {
        g.beginPath();
        g.moveTo(i * 128 + 10 + k * 8, j * 128 + 20);
        g.lineTo(i * 128 + 16 + k * 8, j * 128 + 110);
        g.stroke();
      }
    }
};
const Vault: React.FC<SetProps> = ({ shot, lf, len }) => {
  const boxes = useTex(512, 512, drawBoxes, [2, 1]);
  const plates = useTex(256, 256, drawPlates, [6, 6]);
  const t = lf / 30;
  const breached = at(shot, "B31");
  // force hit + wall breach (B31) and its aftermath
  const hitT = shot === "B31" ? t - (len / 30) * BLAST_AT - blastImpactT : breached ? 10 : -1;
  const debris = hitT > 0 ? burst(Math.min(hitT, 4), { seed: 7, n: 26, origin: [0, 1.2, 3.62], dir: [0, 0.25, 1], speed: 6, spread: 1.4, size: [0.06, 0.22], e: 0.25, spin: 12 }) : [];
  const inside = hitT > 0 ? burst(Math.min(hitT, 4), { seed: 11, n: 12, origin: [0, 1.0, 3.5], dir: [0, 0.3, -1], speed: 2.4, spread: 1.6, size: [0.04, 0.12], e: 0.25 }) : [];
  const dust = shot === "B31" && hitT > 0 ? smoke(hitT, { seed: 3, n: 22, origin: [0, 0.9, 3.4], spread: 1.4, r0: 0.14, rise: 0.3 }) : shot === "B32" || shot === "B38" ? smoke(t + 1.2, { seed: 5, n: 22, origin: [0, 0.5, 3.2], spread: 1.8, r0: 0.14, rise: 0.12, life: 7 }) : [];
  const flashT = shot === "B27" ? t - 0.15 : -1;
  const sw = shockwave(flashT, 7);
  const ice = shot === "B36" ? clamp01(frostFront(t, 0.42) / 1.6) : at(shot, "B37") && shot !== "B38" && shot !== "B39" && shot !== "B41" ? 1 : 0;
  const iceOn = shot === "B36" || shot === "B40";
  const discOn = at(shot, "B26") && !at(shot, "B30");
  const tremor = shot === "B31" && hitT > 0 ? Math.exp(-hitT * 5) * 0.04 * Math.sin(hitT * 70) : 0;
  return (
    <group position={[tremor, 0, 0]}>
      {/* floor of riveted steel plates */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9, 10]} />
        <meshStandardMaterial map={plates} roughness={0.5} metalness={0.45} />
      </mesh>
      {/* deposit-box walls */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 3.2, 1.75, -0.2]} rotation={[0, -s * Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[7.6, 3.5]} />
          <meshStandardMaterial map={boxes} roughness={0.45} metalness={0.55} />
        </mesh>
      ))}
      {/* back wall + the vault door, hinged open */}
      <Bx p={[-2.1, 1.9, -3.9]} s={[2.4, 3.8, 0.4]} c="#3E424A" r={0.6} m={0.4} />
      <Bx p={[2.1, 1.9, -3.9]} s={[2.4, 3.8, 0.4]} c="#3E424A" r={0.6} m={0.4} />
      <Bx p={[0, 3.55, -3.9]} s={[1.8, 0.5, 0.4]} c="#3E424A" r={0.6} m={0.4} />
      <mesh position={[0, 1.65, -3.72]}>
        <torusGeometry args={[1.45, 0.14, 16, 48]} />
        <meshStandardMaterial color="#9AA0AA" roughness={0.25} metalness={0.85} />
      </mesh>
      <Bx p={[0, 1.6, -4.4]} s={[2.6, 3.0, 0.1]} c="#2A1E10" e="#C99A3A" ei={0.35} />
      {[0.7, 1.3, 1.9, 2.5].map((y) => (
        <Bx key={y} p={[0, y, -4.3]} s={[2.4, 0.04, 0.3]} c="#7A5A28" r={0.4} m={0.5} />
      ))}
      <group position={[1.45, 1.65, -3.6]} rotation={[0, -1.25, 0]}>
        <group position={[-1.45, 0, 0]}>
          <Cy p={[0, 0, 0.12]} r={1.4} h={0.5} c="#A8AEB8" rot={[Math.PI / 2, 0, 0]} rough={0.22} m={0.9} seg={48} />
          <Cy p={[0, 0, 0.4]} r={0.45} h={0.08} c="#7A808A" rot={[Math.PI / 2, 0, 0]} rough={0.3} m={0.9} />
          {Array.from({ length: 6 }).map((_, i) => (
            <Bx key={i} p={[0, 0, 0.46]} s={[0.06, 0.8, 0.05]} c="#C9CED6" rot={[0, 0, (i * Math.PI) / 6]} m={0.9} r={0.25} />
          ))}
          {Array.from({ length: 14 }).map((_, i) => (
            <Cy key={i} p={[Math.cos((i / 14) * Math.PI * 2) * 1.3, Math.sin((i / 14) * Math.PI * 2) * 1.3, -0.12]} r={0.06} h={0.3} c="#D0D4DA" rot={[Math.PI / 2, 0, 0]} m={0.9} rough={0.2} />
          ))}
        </group>
      </group>
      {/* reinforced steel wall behind Batman (z = 3.6): solid until B31, torn open after */}
      {!breached ? (
        <group position={[0, 1.9, 3.6]}>
          <Bx p={[0, 0, 0]} s={[6.4, 3.8, 0.3]} c="#545962" r={0.45} m={0.6} />
          {[-2.4, -1.2, 0, 1.2, 2.4].map((x) => (
            <Bx key={x} p={[x, 0, -0.17]} s={[0.12, 3.8, 0.06]} c="#3A3E46" m={0.7} />
          ))}
        </group>
      ) : (
        <group position={[0, 1.9, 3.6]}>
          <Bx p={[-2.25, 0, 0]} s={[1.9, 3.8, 0.3]} c="#545962" r={0.45} m={0.6} />
          <Bx p={[2.25, 0, 0]} s={[1.9, 3.8, 0.3]} c="#545962" r={0.45} m={0.6} />
          <Bx p={[0, 1.45, 0]} s={[2.6, 0.9, 0.3]} c="#545962" r={0.45} m={0.6} />
          {/* torn petals bent outward + the dark beyond */}
          {Array.from({ length: 9 }).map((_, i) => {
            const a = (i / 9) * Math.PI * 2;
            return <Bx key={i} p={[Math.cos(a) * 1.05, Math.sin(a) * 1.15 - 0.4, 0.25]} s={[0.5, 0.18, 0.05]} c="#6A6F78" rot={[0.6 * Math.sin(a), -0.6 * Math.cos(a), a]} m={0.7} r={0.35} />;
          })}
          <Bx p={[0, -0.4, 0.6]} s={[2.4, 3.0, 0.05]} c="#050608" />
        </group>
      )}
      {/* ceiling cage lamps */}
      {[[-1.6, -1.5], [1.6, -1.5], [-1.6, 1.6], [1.6, 1.6]].map(([x, z], i) => (
        <group key={i} position={[x, 3.4, z]}>
          <Cy p={[0, 0.3, 0]} r={0.01} h={0.6} c="#222" />
          <Cy p={[0, 0, 0]} r={0.08} r2={0.22} h={0.18} c="#2A2C30" m={0.6} />
          <Glow p={[0, -0.08, 0]} r={0.1} c="#FFD7A0" o={0.8} />
        </group>
      ))}
      <pointLight position={[0, 3.0, -1.2]} intensity={14} distance={9} color="#FFD9A8" castShadow />
      <pointLight position={[0, 3.0, 1.8]} intensity={9} distance={8} color="#FFE3BA" />
      <spotLight position={[0, 3.2, -3.4]} angle={0.7} penumbra={0.6} intensity={18} distance={8} color="#FFC877" />
      {/* the sonic disc on the floor (B26-B29) */}
      {discOn ? (
        <group position={[0.22, 0.02, 0.72]}>
          <Cy p={[0, 0, 0]} r={0.07} h={0.025} c="#2A2C30" m={0.8} rough={0.3} />
          <Glow p={[0, 0.02, 0]} r={0.06 + 0.02 * Math.sin(lf * 1.3)} c="#BFE8FF" o={0.9} />
        </group>
      ) : null}
      {/* sonic flash: white sphere + floor shockwave ring */}
      {flashT > 0 ? (
        <>
          <Glow p={[0.22, 0.4, 0.72]} r={0.3 + sw.r * 0.5} c="#FFFFFF" o={sw.k * 0.9} />
          <mesh position={[0.22, 0.05, 0.72]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[Math.max(0.01, sw.r - 0.18), sw.r, 64]} />
            <meshBasicMaterial color="#EAF6FF" transparent opacity={sw.k} blending={AdditiveBlending} depthWrite={false} />
          </mesh>
          <pointLight position={[0.22, 0.6, 0.72]} intensity={60 * sw.k} distance={10} color="#EAF6FF" />
        </>
      ) : null}
      {/* the invisible force (a refracting ripple) from her palm toward him */}
      {shot === "B31" ? (() => {
        const k = clamp01((t - (len / 30) * BLAST_AT + 0.12) / 0.25);
        return k > 0 && k < 1 ? <Glow p={[0, 1.25, -1.0 + k * 2.2]} r={0.25 + k * 0.5} c="#B37AFF" o={0.35 * (1 - k)} s={[1.6, 1, 0.3]} /> : null;
      })() : null}
      {/* debris (ballistic chunks with bounces) + dust */}
      {[...debris, ...inside].map((d, i) => (
        <mesh key={i} position={d.p} rotation={d.rot} castShadow>
          <boxGeometry args={[d.s, d.s * 0.4, d.s * 0.7]} />
          <meshStandardMaterial color={i % 3 ? "#5A5F68" : "#8A8F98"} roughness={0.5} metalness={0.6} />
        </mesh>
      ))}
      {breached && shot !== "B31" ? (
        // settled debris on the floor after the breach
        burst(4, { seed: 11, n: 12, origin: [0, 1.0, 3.5], dir: [0, 0.3, -1], speed: 2.4, spread: 1.6, size: [0.04, 0.12], e: 0.25 }).map((d, i) => (
          <mesh key={`s${i}`} position={[d.p[0], Math.max(0.02, d.p[1]), d.p[2]]} rotation={d.rot}>
            <boxGeometry args={[d.s, d.s * 0.4, d.s * 0.7]} />
            <meshStandardMaterial color="#5A5F68" roughness={0.5} metalness={0.6} />
          </mesh>
        ))
      ) : null}
      <Puffs puffs={dust} c="#A89C88" k={0.55} />
      {/* cryo: frost on the floor + the ice block that grows round Makima */}
      {ice > 0 && iceOn ? (
        <group position={[0, 0, -1.3]}>
          <mesh position={[0, (1.85 * ice) / 2, 0]} scale={[1, Math.max(0.01, ice), 1]}>
            <boxGeometry args={[0.95, 1.85, 0.75]} />
            <meshPhysicalMaterial color="#BFEFFF" roughness={0.08} transmission={0.6} thickness={0.4} transparent opacity={0.45} emissive="#5FD6FF" emissiveIntensity={0.25} />
          </mesh>
          {Array.from({ length: 10 }).map((_, i) => (
            <mesh key={i} position={[(hash(i) - 0.5) * 0.9, 1.85 * ice * hash(i + 3), (hash(i + 7) - 0.5) * 0.7]} rotation={[hash(i) * 3, hash(i + 1) * 3, 0]}>
              <octahedronGeometry args={[0.06 + hash(i + 2) * 0.06, 0]} />
              <meshStandardMaterial color="#E4FAFF" emissive="#7FE3FF" emissiveIntensity={0.6} transparent opacity={0.8} />
            </mesh>
          ))}
          <pointLight position={[0, 1.2, 0.8]} intensity={8 * ice} distance={5} color="#7FE3FF" />
        </group>
      ) : null}
      {at(shot, "B33") ? (
        <mesh position={[0, 0.006, -1.3]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.3 + 1.2 * (shot === "B33" ? clamp01(t) : shot === "B34" ? 0.5 : 1), 40]} />
          <meshStandardMaterial color="#D8F4FF" roughness={0.2} transparent opacity={0.5} emissive="#5FD6FF" emissiveIntensity={0.2} />
        </mesh>
      ) : null}
      <hemisphereLight args={["#B8C4D8", "#2A2622", 0.55]} />
    </group>
  );
};

// ---------------------------------------------------------------- LOBBY
const drawMarble = (g: CanvasRenderingContext2D) => {
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      g.fillStyle = (i + j) % 2 ? "#E8E2D6" : "#2A2A2E";
      g.fillRect(i * 64, j * 64, 64, 64);
    }
  g.strokeStyle = "rgba(160,150,140,0.35)";
  g.lineWidth = 1.5;
  for (let k = 0; k < 18; k++) {
    g.beginPath();
    let x = hash(k) * 256;
    let y = 0;
    g.moveTo(x, y);
    while (y < 256) {
      x += (hash(k * 13 + y) - 0.5) * 30;
      y += 18;
      g.lineTo(x, y);
    }
    g.stroke();
  }
};
const Lobby: React.FC<SetProps> = ({ shot, lf }) => {
  const marble = useTex(256, 256, drawMarble, [5, 5]);
  const t = lf / 30;
  const smash = shot === "B15" ? t : -1;
  const shards = smash > 0 ? burst(smash, { seed: 21, n: 40, origin: [0, 6.3, 0], dir: [0, -0.4, 0], speed: 3.2, spread: 2.2, size: [0.05, 0.18], e: 0.15, spin: 14 }) : [];
  const landed = shot === "B16" || shot === "B17";
  const ringSmoke = shot === "B16" ? smoke(t, { seed: 9, n: 26, origin: [0, 0.1, 0], spread: 2.6, r0: 0.12, rise: 0.08, life: 3 }) : shot === "B17" ? smoke(t + 1.2, { seed: 9, n: 26, origin: [0, 0.1, 0], spread: 2.6, r0: 0.12, rise: 0.08, life: 4 }) : [];
  const fallSmoke = shot === "B15" ? smoke(t, { seed: 4, n: 18, origin: [0, 5.6, 0], spread: 1.2, r0: 0.18, rise: -0.5, life: 3 }) : [];
  // rifles knocked out of guards' hands in B17 (ballistic + bounces)
  const rifles =
    shot === "B17"
      ? Object.entries(TAKEDOWN).map(([id, k], i) => {
          const a = ANCHORS[`l.g${i + 1}`];
          const tt = t - (k * 1.6 + 0.08);
          const dir = [a.p[0] / 1.35, 0, a.p[2] / 1.35];
          return { id, show: tt > 0, p: bounceBody(Math.max(0, tt), [a.p[0], 1.2, a.p[2]], [dir[0] * 2.2, 3.0, dir[2] * 2.2], { e: 0.3 }), rot: tt * 9 };
        })
      : [];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={marble} roughness={0.18} metalness={0.1} />
      </mesh>
      {/* walls with tall arched windows */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Bx p={[s * 5.5, 3.5, 0]} s={[0.3, 7, 14]} c="#CFC6B4" r={0.8} />
          {[-4, -1.3, 1.3, 4].map((z) => (
            <Bx key={z} p={[s * 5.33, 3.4, z]} s={[0.05, 3.6, 1.2]} c="#2A3A5A" e="#3A5A8A" ei={0.5} />
          ))}
        </group>
      ))}
      <Bx p={[0, 3.5, -6.5]} s={[11, 7, 0.3]} c="#CFC6B4" r={0.8} />
      {/* marble columns with bases and capitals */}
      {[-3.6, -1.2, 1.2, 3.6].flatMap((x) =>
        [-4.2, 4.2].map((z) => (
          <group key={`${x}${z}`} position={[x, 0, z]}>
            <Cy p={[0, 3, 0]} r={0.32} h={6} c="#E6DED0" rough={0.25} seg={20} />
            <Bx p={[0, 0.15, 0]} s={[0.85, 0.3, 0.85]} c="#D8CFBF" r={0.3} />
            <Bx p={[0, 6.0, 0]} s={[0.9, 0.3, 0.9]} c="#D8CFBF" r={0.3} />
          </group>
        )),
      )}
      {/* teller counters with brass rails */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 3.6, 0, -1.0]}>
          <Bx p={[0, 0.55, 0]} s={[0.7, 1.1, 4.5]} c="#5A3A26" r={0.45} />
          <Bx p={[0, 1.12, 0]} s={[0.8, 0.05, 4.6]} c="#E6DED0" r={0.2} />
          <Cy p={[-s * 0.3, 1.4, 0]} r={0.015} h={4.5} c="#C9A23A" m={0.9} rough={0.25} rot={[Math.PI / 2, 0, 0]} />
        </group>
      ))}
      {/* chandeliers */}
      {[-3, 3].map((z) => (
        <group key={z} position={[0, 5.0, z]}>
          <Cy p={[0, 0.6, 0]} r={0.01} h={1.2} c="#333" />
          <mesh>
            <torusGeometry args={[0.6, 0.03, 8, 32]} />
            <meshStandardMaterial color="#C9A23A" metalness={0.9} roughness={0.3} />
          </mesh>
          {Array.from({ length: 8 }).map((_, i) => (
            <Glow key={i} p={[Math.cos((i / 8) * Math.PI * 2) * 0.6, 0.08, Math.sin((i / 8) * Math.PI * 2) * 0.6]} r={0.06} c="#FFE2B0" o={0.9} />
          ))}
          <pointLight position={[0, -0.2, 0]} intensity={8} distance={8} color="#FFE2B0" />
        </group>
      ))}
      {/* skylight: frame grid, glass (gone after the smash) */}
      <group position={[0, 6.5, 0]}>
        {[-1.5, -0.5, 0.5, 1.5].map((x) => (
          <Bx key={x} p={[x, 0, 0]} s={[0.06, 0.1, 4]} c="#2A2C30" m={0.6} />
        ))}
        {[-1.5, -0.5, 0.5, 1.5].map((z) => (
          <Bx key={`z${z}`} p={[0, 0, z]} s={[4, 0.1, 0.06]} c="#2A2C30" m={0.6} />
        ))}
        {!at(shot, "B15") || (shot === "B15" && t < 0.05) ? <Bx p={[0, 0.02, 0]} s={[3.9, 0.01, 3.9]} c="#7FA0C8" e="#3A5A8A" ei={0.4} o={0.4} /> : <Bx p={[0, 0.3, 0]} s={[3.9, 0.01, 3.9]} c="#0A1020" e="#1A2A4A" ei={0.6} />}
      </group>
      <spotLight position={[0, 9, 0]} angle={0.45} penumbra={0.5} intensity={30} distance={14} color="#AFC6FF" castShadow />
      {/* glass shards falling (ballistic, spinning, bouncing on the marble) */}
      {shards.map((d, i) => (
        <mesh key={i} position={d.p} rotation={d.rot}>
          <planeGeometry args={[d.s, d.s * 1.6]} />
          <meshStandardMaterial color="#D8ECFF" emissive="#9FC8FF" emissiveIntensity={0.5} transparent opacity={0.75} side={2} metalness={0.3} roughness={0.05} />
        </mesh>
      ))}
      <Puffs puffs={[...fallSmoke, ...ringSmoke]} c="#B4B4BE" k={0.6} />
      {rifles.map((r) =>
        r.show ? (
          <group key={r.id} position={[r.p[0], Math.max(0.03, r.p[1]), r.p[2]]} rotation={[r.rot, r.rot * 0.6, 0]}>
            <Bx p={[0, 0, 0]} s={[0.04, 0.06, 0.7]} c="#1A1B20" r={0.4} />
          </group>
        ) : null,
      )}
      {landed ? <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.2, 0.55, 32]} />
        <meshStandardMaterial color="#1A1A1A" transparent opacity={0.35} />
      </mesh> : null}
      <hemisphereLight args={["#E8E2F0", "#3A3028", 0.7]} />
    </group>
  );
};

// ---------------------------------------------------------------- STREET
const drawFacade = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#2A2C34";
  g.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 4; x++) {
      const X = x * 64 + 14;
      const Y = y * 64 + 12;
      g.fillStyle = "#3A3D46";
      g.fillRect(X - 4, Y - 4, 44, 52);
      g.fillStyle = hash(x * 9 + y * 31) > 0.93 ? "#E8B870" : "#10131A"; // dead city: almost every window dark
      g.beginPath();
      g.moveTo(X, Y + 44);
      g.lineTo(X, Y + 12);
      g.quadraticCurveTo(X + 18, Y - 6, X + 36, Y + 12);
      g.lineTo(X + 36, Y + 44);
      g.closePath();
      g.fill();
      g.fillStyle = "#2A2C34";
      g.fillRect(X + 16, Y + 4, 4, 40);
    }
};
const Street: React.FC<SetProps> = ({ shot, lf }) => {
  const facade = useTex(256, 512, drawFacade, [1, 1]);
  const t = lf / 30;
  const flash = Math.floor(lf / 6) % 2;
  const chainsBreak = shot === "B29" ? t - 0.4 : -1;
  const links = chainsBreak > 0 ? [1, 2, 3, 4, 5].flatMap((i) => burst(chainsBreak, { seed: 40 + i, n: 6, origin: [ANCHORS[`s.w${i}`].p[0], 1.55, ANCHORS[`s.w${i}`].p[2] + 0.05], dir: [0, 0.6, 0.3], speed: 2.2, spread: 1.6, size: [0.02, 0.03], e: 0.3 })) : [];
  return (
    <group>
      <fog attach="fog" args={["#1A2030", 6, 26]} />
      {/* wet asphalt + sidewalks + kerbs */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9, 40]} />
        <meshStandardMaterial color="#16181E" roughness={0.25} metalness={0.4} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Bx p={[s * 5.6, 0.08, -6]} s={[2.4, 0.16, 40]} c="#3A3C42" r={0.8} />
          {/* gothic facades: textured blocks with cornices and pointed roofs */}
          {[-14, -7, 0, 7].map((z, i) => (
            <group key={z} position={[s * 8.2, 0, z - 3]}>
              <mesh position={[0, 7 + (i % 2) * 2, 0]} rotation={[0, -s * Math.PI / 2, 0]}>
                <planeGeometry args={[6.8, 14 + (i % 2) * 4]} />
                <meshStandardMaterial map={facade} roughness={0.8} />
              </mesh>
              <Bx p={[-s * 0.05, 14.2 + (i % 2) * 4, 0]} s={[0.5, 0.3, 6.8]} c="#3A3C44" />
              <mesh position={[-s * 0.2, 15.6 + (i % 2) * 4, 0]}>
                <coneGeometry args={[1.1, 2.6, 4]} />
                <meshStandardMaterial color="#26282E" roughness={0.8} />
              </mesh>
            </group>
          ))}
          {/* street lamps */}
          {[-10, -3, 4].map((z) => (
            <group key={z} position={[s * 4.6, 0, z]}>
              <Cy p={[0, 2.2, 0]} r={0.05} h={4.4} c="#1E2024" m={0.6} />
              <Bx p={[-s * 0.35, 4.35, 0]} s={[0.7, 0.06, 0.06]} c="#1E2024" m={0.6} />
              <Glow p={[-s * 0.65, 4.25, 0]} r={0.14} c="#FFC98A" o={0.9} />
              <pointLight position={[-s * 0.65, 4.1, 0]} intensity={5} distance={9} color="#FFC98A" />
            </group>
          ))}
        </group>
      ))}
      {/* SWAT van with a flashing light bar */}
      <group position={[-1.8, 0, -5.8]} rotation={[0, 0.35, 0]}>
        <Bx p={[0, 1.2, 0]} s={[2.1, 2.0, 4.4]} c="#1A1E28" r={0.5} m={0.3} />
        <Bx p={[0, 1.4, 2.25]} s={[1.9, 0.7, 0.05]} c="#2A3A50" e="#1A2A44" ei={0.3} />
        {[-1.6, 1.4].map((z) =>
          [-1, 1].map((s) => <Cy key={`${z}${s}`} p={[s * 1.0, 0.38, z]} r={0.38} h={0.28} c="#0E0E10" rot={[0, 0, Math.PI / 2]} />),
        )}
        <Bx p={[-0.45, 2.3, 1.2]} s={[0.8, 0.14, 0.3]} c={flash ? "#FF2A2A" : "#401010"} e="#FF2A2A" ei={flash ? 3 : 0} />
        <Bx p={[0.45, 2.3, 1.2]} s={[0.8, 0.14, 0.3]} c={flash ? "#101840" : "#2A5AFF"} e="#2A5AFF" ei={flash ? 0 : 3} />
        <pointLight position={[0, 2.8, 1.4]} intensity={18} distance={10} color={flash ? "#FF3030" : "#3A6AFF"} />
      </group>
      {/* a stopped car, door open */}
      <group position={[2.6, 0, -1.2]} rotation={[0, -0.25, 0]}>
        <Bx p={[0, 0.55, 0]} s={[1.7, 0.6, 4.0]} c="#5A1E22" r={0.35} m={0.5} />
        <Bx p={[0, 1.05, -0.2]} s={[1.5, 0.5, 2.0]} c="#2A2E38" r={0.1} m={0.3} />
        {[-1.3, 1.3].map((z) =>
          [-1, 1].map((s) => <Cy key={`${z}${s}`} p={[s * 0.85, 0.32, z]} r={0.32} h={0.22} c="#0E0E10" rot={[0, 0, Math.PI / 2]} />),
        )}
        <Bx p={[-1.15, 0.75, 0.4]} s={[0.05, 0.6, 1.0]} c="#5A1E22" rot={[0, -0.9, 0]} r={0.35} m={0.5} />
        <Glow p={[0, 0.6, 2.02]} r={0.08} c="#FFF2D0" o={0.7} s={[3, 1, 1]} />
      </group>
      {/* dead traffic light */}
      <group position={[-4.2, 0, 1.5]}>
        <Cy p={[0, 2.0, 0]} r={0.06} h={4} c="#1E2024" m={0.6} />
        <Bx p={[0, 3.6, 0.15]} s={[0.3, 0.8, 0.25]} c="#14161A" />
        {[3.85, 3.6, 3.35].map((y, i) => (
          <Glow key={y} p={[0, y, 0.3]} r={0.06} c={i === 0 ? "#FF3A3A" : "#2A2A2A"} o={i === 0 && Math.floor(lf / 15) % 2 ? 0.9 : 0.15} />
        ))}
      </group>
      {/* mist layers (smooth gradients, no noise) */}
      {[-2, -8, -14].map((z, i) => (
        <mesh key={z} position={[0, 0.6, z]}>
          <planeGeometry args={[20, 1.6]} />
          <meshBasicMaterial color="#8A9AB8" transparent opacity={0.06 + i * 0.02} depthWrite={false} />
        </mesh>
      ))}
      {/* B08: the red thread arriving at the victim */}
      {shot === "B08" ? (
        <Rod a={[6, 6, -12]} b={[1.4 + (6 - 1.4) * (1 - clamp01(t / 0.3)), 1.4 + (6 - 1.4) * (1 - clamp01(t / 0.3)), 0.8 + (-12 - 0.8) * (1 - clamp01(t / 0.3))]} r={0.015} c="#FF2A3A" e="#FF2A3A" ei={3} />
      ) : null}
      {/* controlled officers: a thin chain glint at each neck until B29 breaks them */}
      {(shot === "B13" || shot === "B11") &&
        [1, 2, 3, 4, 5].map((i) => {
          const a = ANCHORS[`s.w${i}`].p;
          return <Glow key={i} p={[a[0], 1.52, a[2] + 0.06]} r={0.025} c="#FF4A5A" o={0.8} />;
        })}
      {links.map((d, i) => (
        <mesh key={`l${i}`} position={d.p} rotation={d.rot}>
          <torusGeometry args={[0.02, 0.006, 6, 10]} />
          <meshStandardMaterial color="#9A9EA8" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      <directionalLight position={[3, 10, 6]} intensity={0.6} color="#9AB0E0" />
      <hemisphereLight args={["#7A8AB8", "#202028", 0.95]} />
    </group>
  );
};

// ---------------------------------------------------------------- ROOFTOP
const Roof: React.FC<SetProps> = ({ lf }) => {
  const facade = useTex(256, 512, drawFacade, [1, 1]);
  return (
    <group>
      <color attach="background" args={["#0E1424"]} />
      {/* stone roof + ledge + gargoyle */}
      <Bx p={[0, -0.05, 3]} s={[8, 0.1, 6]} c="#3A3A40" r={0.9} />
      <Bx p={[0, 0.3, 0.2]} s={[3, 0.6, 0.7]} c="#4A4A52" r={0.85} />
      <group position={[1.1, 0.6, 0.0]}>
        <Bx p={[0, 0.2, 0]} s={[0.35, 0.4, 0.5]} c="#55555E" r={0.9} />
        <Bx p={[0, 0.45, -0.25]} s={[0.25, 0.25, 0.3]} c="#55555E" r={0.9} rot={[0.4, 0, 0]} />
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.25, 0.45, 0.05]} rotation={[0.2, 0, s * 0.9]}>
            <coneGeometry args={[0.12, 0.5, 3]} />
            <meshStandardMaterial color="#4A4A52" roughness={0.9} />
          </mesh>
        ))}
      </group>
      {/* skyline: towers with (dark) window facades at three depths */}
      {Array.from({ length: 22 }).map((_, i) => {
        const x = -16 + i * 1.6 + hash(i) * 0.6;
        const d = 10 + (i % 3) * 7;
        const h = 6 + hash(i + 4) * 14;
        return (
          <group key={i} position={[x, -12 + h / 2, -d]}>
            <mesh>
              <boxGeometry args={[1.4, h, 1.4]} />
              <meshStandardMaterial map={facade} color={i % 3 === 2 ? "#6A708A" : "#9AA0B8"} roughness={0.8} />
            </mesh>
            {hash(i + 9) > 0.6 ? (
              <mesh position={[0, h / 2 + 1, 0]}>
                <coneGeometry args={[0.5, 2.2, 4]} />
                <meshStandardMaterial color="#1E2230" roughness={0.8} />
              </mesh>
            ) : null}
          </group>
        );
      })}
      {/* the moon + halo, cloud bands drifting with the frame */}
      <Glow p={[-6, 9, -38]} r={2.2} c="#F4F0E0" o={0.95} />
      <Glow p={[-6, 9, -38.5]} r={4.2} c="#8A9AC8" o={0.25} />
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[-10 + ((lf * 0.01 + i * 7) % 24), 6 + i * 2.2, -30 + i]}>
          <planeGeometry args={[12, 1.0]} />
          <meshBasicMaterial color="#3A4668" transparent opacity={0.35} depthWrite={false} />
        </mesh>
      ))}
      <directionalLight position={[-6, 9, -10]} intensity={1.2} color="#C8D4F4" castShadow />
      <hemisphereLight args={["#7A8AC0", "#202028", 0.95]} />
    </group>
  );
};

// ---------------------------------------------------------------- CONTROL VOID
const Ctrl: React.FC<SetProps> = ({ shot, lf }) => {
  const t = lf / 30;
  const mk: V3 = [0, 1.05, 0];
  const kneelers = [1, 2, 3, 4, 5, 6].map((i) => ANCHORS[`c.k${i}`].p);
  const rise = shot === "B03" ? clamp01((t - 0.3) / 0.9) : 1;
  const threads = shot === "B14" || shot === "B37";
  return (
    <group>
      <color attach="background" args={["#3A1014"]} />
      <fog attach="fog" args={["#3A1014", 7, 20]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#2A1416" roughness={0.2} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.66, 64]} />
        <meshBasicMaterial color="#FF3A4A" transparent opacity={0.6} />
      </mesh>
      {/* chains rising from the floor to her hands */}
      {(shot === "B03" || shot === "B04" || shot === "B05") &&
        [-1, 1].map((s) => <Chain key={s} a={[s * 2.4, 0, -1.6]} b={[s * 0.55, 1.15, 0.2]} k={rise} link={0.08} c="#7A7E88" />)}
      {/* chains to the kneelers' necks (rule 1) */}
      {shot === "B05" || shot === "B06" ? kneelers.map((p, i) => <Chain key={i} a={[p[0] * 0.25, 0.9, p[2] * 0.25]} b={[p[0], 0.95, p[2]]} k={clamp01((t - 0.2 - i * 0.08) / 0.4)} link={0.05} />) : null}
      {/* red threads (rule 2): one to each person; B37 they go dark in order */}
      {threads
        ? kneelers.map((p, i) => {
            const fade = shot === "B37" ? 1 - clamp01((t - 0.2 - i * 0.12) / 0.25) : 1;
            return <Rod key={i} a={mk} b={[p[0], 0.95, p[2]]} r={0.01} c="#FF2A3A" e="#FF2A3A" ei={2.5 * fade} o={0.3 + 0.7 * fade} />;
          })
        : null}
      {/* rule 2: the bullet streak and the thread leaving her (B07) */}
      {shot === "B07" ? (
        <>
          {t < 0.35 ? <Rod a={[3.5 - t * 10, 1.25, 2.5 - t * 7]} b={[3.2 - t * 10, 1.25, 2.3 - t * 7]} r={0.012} c="#FFE2A0" e="#FFE2A0" ei={4} /> : null}
          {t > 0.3 ? <Rod a={mk} b={[Math.min(1, (t - 0.3) / 0.4) * -6, 1.05 + Math.min(1, (t - 0.3) / 0.4) * 2, Math.min(1, (t - 0.3) / 0.4) * -9]} r={0.012} c="#FF2A3A" e="#FF2A3A" ei={3} /> : null}
        </>
      ) : null}
      <spotLight position={[0, 6, 2]} angle={0.5} penumbra={0.7} intensity={26} distance={12} color="#FF9A9A" castShadow />
      <pointLight position={[0, 0.4, 0]} intensity={4 + Math.sin(lf / 8) * 0.5} distance={5} color="#FF3A4A" />
      <hemisphereLight args={["#E09098", "#301014", 0.95]} />
    </group>
  );
};

export const SET_VIEWS: Record<string, React.FC<SetProps>> = { vault: Vault, lobby: Lobby, gstreet: Street, groof: Roof, ctrl: Ctrl };
export const SET_LIGHT: Record<string, { k: number; rim: string; bg: string; fill?: number }> = {
  vault: { k: 0.7, rim: "#FFD9A8", bg: "#1A1C22", fill: 0.6 },
  lobby: { k: 0.85, rim: "#AFC6FF", bg: "#2A2A30", fill: 0.5 },
  gstreet: { k: 0.85, rim: "#9AB0E0", bg: "#1A2030", fill: 1.15 },
  groof: { k: 0.85, rim: "#C8D4F4", bg: "#0E1424", fill: 1.05 },
  ctrl: { k: 0.9, rim: "#FF7A80", bg: "#2A0C10", fill: 1.0 },
};
// wind (m/s, along the character's facing) per set: drives the cape and braid physics
export const SET_WIND: Record<string, number> = { groof: 2.2, gstreet: 0.6, lobby: 0, vault: 0, ctrl: 0.3 };
