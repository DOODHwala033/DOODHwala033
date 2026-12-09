// EP54 sets, fully dressed. Every wall/floor/ceiling carries a procedural colour + bump texture (src/Lps/textures.ts);
// every room is lit for its feeling. Walls face inward (front-side only), so a camera outside a wall sees through it.
//  interview  — cold, clinical: cinder block, worn linoleum, flickering fluorescent troffer, two-way mirror, wire-glass door
//  lab        — clean + bright Miami lab: terrazzo, glass partitions, stainless benches, vials, spatter monitor, sun stripes
//  bullpen    — warm afternoon homicide floor: carpet, desks, monitors, case board with red string, Jane's leather couch
//  dexapt     — Dexter's apartment at night: oak floor, neon through blinds, the window AC unit + vent, bathroom mirror
//  door       — exterior night: stucco, wet concrete, porch light with moths, Dexter's front door
import { AdditiveBlending, BackSide } from "three";
import type { Anchor, SetProps } from "../LpsEp03/sets";
import { useCanvas, useSurface, type Surface } from "../Lps/textures";
import { bounceBody, clamp01, springTo } from "../Lps/physkit";

type V3 = [number, number, number];
export const ANCHORS: Record<string, Anchor> = {
  // interview room: table at the centre, Jane +z side, Dexter -z side
  "i.center": { p: [0, 1.1, 0], yaw: 0 },
  "i.jane": { p: [0, 0, 0.78], yaw: 180 },
  "i.dex": { p: [0, 0, -0.78], yaw: 0 },
  "i.det": { p: [0, 0, -0.78], yaw: 0 },
  "i.janeStand": { p: [0.7, 0, 0.9], yaw: 200 },
  "i.table": { p: [0, 0.78, 0], yaw: 0 },
  // lab
  "l.center": { p: [0, 1.2, 0], yaw: 0 },
  "l.dex": { p: [0, 0, -0.35], yaw: 180 },
  "l.desk": { p: [1.6, 0.76, -1.4], yaw: 0 },
  "l.door": { p: [-3.2, 1.5, 0.6], yaw: 90 },
  "l.jane": { p: [0.9, 0, 0.6], yaw: -130 },
  "l.dex2": { p: [0.2, 0, -0.1], yaw: 60 },
  // bullpen
  "b.center": { p: [0, 1.2, 0], yaw: 0 },
  "b.jane": { p: [-2.6, 0, -1.9], yaw: 20 },
  "b.janeStand": { p: [-0.4, 0, 0.4], yaw: 30 },
  "b.dexIn": { p: [2.0, 0, 1.2], yaw: -120 },
  "b.board": { p: [1.4, 0, -1.9], yaw: 180 },
  "b.boardC": { p: [1.4, 1.5, -2.6], yaw: 0 },
  "b.d1": { p: [0.5, 0, 0.0], yaw: -40 },
  "b.d2": { p: [1.6, 0, -0.2], yaw: -90 },
  "b.d3": { p: [-1.0, 0, 0.6], yaw: 120 },
  "b.cuffed": { p: [0.4, 0, -0.9], yaw: 20 },
  "b.escort": { p: [0.9, 0, -0.7], yaw: -40 },
  "b.phone": { p: [0.55, 0.78, 0.55], yaw: 0 },
  // apartment
  "a.center": { p: [0, 1.2, 0], yaw: 0 },
  "a.mirror": { p: [-2.0, 0, -0.9], yaw: -90 },
  "a.mirrorR": { p: [-3.4, 0, -0.9], yaw: 90 },
  "a.ac": { p: [1.8, 1.45, -2.55], yaw: 0 },
  "a.dex": { p: [0.4, 0, 0.4], yaw: 200 },
  // exterior door
  "x.center": { p: [0, 1.3, 0], yaw: 0 },
  "x.dex": { p: [0.2, 0, 1.2], yaw: 180 },
  "x.door": { p: [0, 1.1, -1.0], yaw: 0 },
};
export const ORDER = Array.from({ length: 42 }, (_, i) => `D${String(i + 1).padStart(2, "0")}`);
export const at = (shot: string, from: string) => ORDER.indexOf(shot) >= ORDER.indexOf(from);

// ---------------------------------------------------------------- primitives
const Bx: React.FC<{ p: V3; s: V3; c: string; r?: number; m?: number; e?: string; ei?: number; rot?: V3; o?: number }> = ({ p, s, c, r = 0.7, m = 0, e, ei = 0, rot = [0, 0, 0], o }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? "#000000"} emissiveIntensity={ei} transparent={o !== undefined} opacity={o ?? 1} />
  </mesh>
);
const Cy: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; seg?: number; rough?: number; m?: number; rot?: V3; e?: string; ei?: number; o?: number }> = ({ p, r, r2, h, c, seg = 20, rough = 0.6, m = 0, rot = [0, 0, 0], e, ei = 0, o }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[r, r2 ?? r, h, seg]} />
    <meshStandardMaterial color={c} roughness={rough} metalness={m} emissive={e ?? "#000000"} emissiveIntensity={ei} transparent={o !== undefined} opacity={o ?? 1} />
  </mesh>
);
const Glow: React.FC<{ p: V3; r: number; c: string; o?: number; s?: V3 }> = ({ p, r, c, o = 1, s = [1, 1, 1] }) => (
  <mesh position={p} scale={s}>
    <sphereGeometry args={[r, 16, 12]} />
    <meshBasicMaterial color={c} transparent opacity={o} blending={AdditiveBlending} depthWrite={false} />
  </mesh>
);
const hash = (x: number) => {
  const v = Math.sin(x * 91.17 + 7.3) * 43758.5453;
  return v - Math.floor(v);
};
// ---------------------------------------------------------------- atmosphere (deterministic from the frame)
const drawPuff = (g: CanvasRenderingContext2D) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,0.9)");
  gr.addColorStop(0.45, "rgba(255,255,255,0.35)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
};
// steam off hot tea: each wisp is born at the cup, rises (buoyancy), curls on a sine (convection) and fades as it spreads
const Steam: React.FC<{ f: number; p: V3; n?: number; life?: number; o?: number; seed?: number }> = ({ f, p, n = 7, life = 70, o = 0.32, seed = 1 }) => {
  const tex = useCanvas(128, 128, drawPuff, "puff");
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const age = (f + (i * life) / n + seed * 13) % life;
        const k = age / life;
        const ph = hash(seed * 7 + Math.floor((f + (i * life) / n + seed * 13) / life) * 3 + i);
        const y = 0.24 * k + 0.05 * k * k;
        const x = Math.sin(k * 5 + ph * 6) * 0.03 * k + (ph - 0.5) * 0.02;
        const z = Math.cos(k * 4 + ph * 5) * 0.02 * k;
        const r = 0.018 + 0.05 * k;
        const a = o * Math.min(1, k * 6) * (1 - k) ** 1.4;
        return (
          <sprite key={i} position={[p[0] + x, p[1] + y, p[2] + z]} scale={[r * 2.4, r * 3.2, 1]}>
            <spriteMaterial map={tex} color="#FFFFFF" transparent opacity={a} depthWrite={false} />
          </sprite>
        );
      })}
    </>
  );
};
// dust motes hanging in a beam of light: slow drift + Brownian wobble, each wraps inside its box (any frame is valid)
const Motes: React.FC<{ f: number; n: number; seed: number; box: [V3, V3]; vel?: V3; r?: number; c?: string; o?: number }> = ({ f, n, seed, box, vel = [0.02, -0.015, 0.01], r = 0.006, c = "#FFF2D8", o = 0.7 }) => {
  const [lo, hi] = box;
  const t = f / 30;
  const wrap = (x: number, a: number, b: number) => a + ((((x - a) % (b - a)) + (b - a)) % (b - a));
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const h = (k: number) => hash(seed * 31 + i * 7 + k);
        const q: V3 = [
          wrap(lo[0] + h(1) * (hi[0] - lo[0]) + vel[0] * t + Math.sin(t * (0.7 + h(6)) + i) * 0.05, lo[0], hi[0]),
          wrap(lo[1] + h(2) * (hi[1] - lo[1]) + vel[1] * t + Math.sin(t * (0.5 + h(7)) + i * 2) * 0.04, lo[1], hi[1]),
          wrap(lo[2] + h(3) * (hi[2] - lo[2]) + vel[2] * t + Math.cos(t * (0.6 + h(8)) + i) * 0.05, lo[2], hi[2]),
        ];
        const tw = 0.6 + 0.4 * Math.sin(t * (1 + h(9) * 2) + i); // glints as they turn in the light
        return <Glow key={i} p={q} r={r * (0.6 + h(4) * 0.9)} c={c} o={o * tw * (0.4 + 0.6 * h(5))} />;
      })}
    </>
  );
};

// a textured surface plane (floor / wall / ceiling), front side only
const Surf: React.FC<{ kind: Surface; tint: string; size: [number, number]; rep: [number, number]; p: V3; rot: V3; rough?: number; bump?: number; m?: number }> = ({ kind, tint, size, rep, p, rot, rough = 0.85, bump = 0.012, m = 0 }) => {
  const { map, bump: bm } = useSurface(kind, rep, tint);
  return (
    <mesh position={p} rotation={rot} receiveShadow>
      <planeGeometry args={size} />
      <meshStandardMaterial map={map} bumpMap={bm} bumpScale={bump} roughness={rough} metalness={m} />
    </mesh>
  );
};
type SurfSpec = { kind: Surface; tint: string; tile: number; rough?: number; bump?: number; m?: number };
const Room: React.FC<{ w: number; d: number; h: number; floor: SurfSpec; wall: SurfSpec; ceil?: SurfSpec; wallB?: SurfSpec }> = ({ w, d, h, floor, wall, ceil, wallB }) => {
  const W = (spec: SurfSpec, len: number, p: V3, rot: V3) => <Surf kind={spec.kind} tint={spec.tint} size={[len, h]} rep={[len / spec.tile, h / spec.tile]} p={p} rot={rot} rough={spec.rough} bump={spec.bump} m={spec.m} />;
  return (
    <group>
      <Surf kind={floor.kind} tint={floor.tint} size={[w, d]} rep={[w / floor.tile, d / floor.tile]} p={[0, 0, 0]} rot={[-Math.PI / 2, 0, 0]} rough={floor.rough} bump={floor.bump} m={floor.m} />
      {W(wallB ?? wall, w, [0, h / 2, -d / 2], [0, 0, 0])}
      {W(wall, w, [0, h / 2, d / 2], [0, Math.PI, 0])}
      {W(wall, d, [-w / 2, h / 2, 0], [0, Math.PI / 2, 0])}
      {W(wall, d, [w / 2, h / 2, 0], [0, -Math.PI / 2, 0])}
      {ceil ? <Surf kind={ceil.kind} tint={ceil.tint} size={[w, d]} rep={[w / ceil.tile, d / ceil.tile]} p={[0, h, 0]} rot={[Math.PI / 2, 0, 0]} rough={ceil.rough} bump={ceil.bump} /> : null}
      {/* baseboards */}
      {[[0, -d / 2 + 0.01, 0, w], [0, d / 2 - 0.01, Math.PI, w], [-w / 2 + 0.01, 0, Math.PI / 2, d], [w / 2 - 0.01, 0, -Math.PI / 2, d]].map(([x, z, ry, L], i) => (
        <mesh key={i} position={[x as number, 0.05, z as number]} rotation={[0, ry as number, 0]}>
          <planeGeometry args={[L as number, 0.1]} />
          <meshStandardMaterial color="#2E2C28" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
};
// fluorescent troffer: frame, prismatic diffuser glowing (with a flicker value), real light
const Troffer: React.FC<{ p: V3; flick?: number; c?: string; light?: number }> = ({ p, flick = 1, c = "#EAF6F0", light = 7 }) => (
  <group position={p}>
    <Bx p={[0, 0, 0]} s={[1.2, 0.06, 0.6]} c="#C8C8C2" m={0.3} r={0.5} />
    <mesh position={[0, -0.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.12, 0.52]} />
      <meshBasicMaterial color={c} transparent opacity={0.5 + 0.5 * flick} />
    </mesh>
    {[-0.37, 0, 0.37].map((x) => (
      <Bx key={x} p={[x, -0.034, 0]} s={[0.012, 0.004, 0.52]} c="#9A9A94" />
    ))}
    <pointLight position={[0, -0.35, 0]} intensity={light * flick} distance={6} color={c} />
  </group>
);
// venetian blinds: slats tilted, with light leaking between them
const Blinds: React.FC<{ p: V3; w: number; h: number; ry?: number; c?: string; tilt?: number }> = ({ p, w, h, ry = 0, c = "#E8E4DA", tilt = 0.5 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {Array.from({ length: Math.floor(h / 0.05) }).map((_, i) => (
      <mesh key={i} position={[0, -h / 2 + i * 0.05, 0.02]} rotation={[tilt, 0, 0]}>
        <boxGeometry args={[w, 0.035, 0.002]} />
        <meshStandardMaterial color={c} roughness={0.5} />
      </mesh>
    ))}
    <Bx p={[0, h / 2 + 0.03, 0.02]} s={[w + 0.04, 0.05, 0.05]} c="#D8D4CA" />
  </group>
);
const Chair: React.FC<{ p: V3; ry: number; c?: string }> = ({ p, ry, c = "#3A4048" }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.46, 0]} s={[0.46, 0.04, 0.44]} c={c} r={0.5} />
    <Bx p={[0, 0.78, -0.21]} s={[0.44, 0.5, 0.04]} c={c} r={0.5} rot={[-0.08, 0, 0]} />
    {[[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]].map(([x, z], i) => (
      <Cy key={i} p={[x, 0.22, z]} r={0.012} h={0.44} c="#9AA0A8" m={0.8} rough={0.3} />
    ))}
  </group>
);

// ---------------------------------------------------------------- INTERVIEW room
const drawFolder = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#E8D8A8";
  g.fillRect(0, 0, 256, 180);
  g.fillStyle = "#F4F2EC";
  g.fillRect(14, 14, 110, 80);
  g.fillStyle = "#3A3A40";
  g.fillRect(24, 22, 90, 64);
  g.fillStyle = "#6A6A74";
  g.beginPath(); g.arc(69, 46, 14, 0, Math.PI * 2); g.fill();
  g.fillRect(52, 60, 34, 26);
  g.fillStyle = "#2A2A2A";
  for (let i = 0; i < 6; i++) g.fillRect(140, 20 + i * 14, 90 - (i % 3) * 14, 4);
  g.fillStyle = "#B3171F";
  g.font = "bold 18px sans-serif";
  g.fillText("CASE 0417", 140, 150);
};
const drawClockFace = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#F4F2EC";
  g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#1A1A1A";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(64 + Math.sin(a) * 50, 64 - Math.cos(a) * 50); g.lineTo(64 + Math.sin(a) * 58, 64 - Math.cos(a) * 58); g.stroke();
  }
};
const Interview: React.FC<SetProps> = ({ shot, lf, f }) => {
  const folder = useCanvas(256, 180, drawFolder);
  const clockFace = useCanvas(128, 128, drawClockFace);
  const flick = Math.floor(f / 47) % 7 === 0 && f % 47 < 3 ? 0.55 : 1; // the tube stutters now and then
  const sec = (f / 30) % 60;
  const teaDown = shot === "D29" ? clamp01((lf - 10) / 12) : 1;
  return (
    <group>
      <color attach="background" args={["#0E1212"]} />
      <Room w={5.2} d={4.4} h={2.8} floor={{ kind: "lino", tint: "#A8A496", tile: 1.2, rough: 0.55, bump: 0.008 }} wall={{ kind: "cinder", tint: "#9EA89C", tile: 1.6, rough: 0.9, bump: 0.02 }} ceil={{ kind: "ceiling", tint: "#D8D8D0", tile: 0.6 }} />
      <Troffer p={[0, 2.76, 0]} flick={flick} light={10} />
      {/* two-way mirror on the right wall: dark glass in a steel frame, a faint sheen */}
      <group position={[2.58, 1.45, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <Bx p={[0, 0, -0.02]} s={[2.1, 1.15, 0.04]} c="#5A6068" m={0.8} r={0.3} />
        <mesh>
          <planeGeometry args={[1.98, 1.03]} />
          <meshStandardMaterial color="#0A0E12" metalness={0.95} roughness={0.06} />
        </mesh>
        <mesh position={[-0.4, 0.2, 0.005]} rotation={[0, 0, -0.6]}>
          <planeGeometry args={[0.08, 1.4]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.05} />
        </mesh>
      </group>
      {/* steel door with wire-glass window and push bar (front wall) */}
      <group position={[-1.4, 0, 2.18]} rotation={[0, Math.PI, 0]}>
        <Bx p={[0, 1.05, 0]} s={[0.95, 2.1, 0.06]} c="#6A7068" m={0.5} r={0.45} />
        <Bx p={[0, 1.5, -0.035]} s={[0.3, 0.45, 0.01]} c="#9AB0B8" e="#3A4A50" ei={0.3} o={0.7} />
        {[0, 1, 2, 3].map((i) => <Bx key={i} p={[-0.15 + i * 0.1, 1.5, -0.04]} s={[0.004, 0.45, 0.004]} c="#2A2A2A" />)}
        <Bx p={[0, 1.0, -0.06]} s={[0.7, 0.05, 0.05]} c="#B8BEC6" m={0.8} r={0.3} />
      </group>
      {/* ceiling camera with a blinking red LED */}
      <group position={[-2.4, 2.6, -2.0]} rotation={[0.5, 0.7, 0]}>
        <Bx p={[0, 0, 0]} s={[0.12, 0.1, 0.22]} c="#E8E8E2" r={0.4} />
        <Cy p={[0, 0, 0.13]} r={0.04} h={0.05} c="#141414" rot={[Math.PI / 2, 0, 0]} />
        <Glow p={[0.04, 0.04, 0.11]} r={0.012} c="#FF2A2A" o={Math.floor(f / 20) % 2 ? 1 : 0.15} />
      </group>
      {/* wall clock: the second hand really ticks */}
      <group position={[0, 2.25, -2.18]}>
        <Cy p={[0, 0, 0]} r={0.17} h={0.04} c="#2A2A2A" rot={[Math.PI / 2, 0, 0]} />
        <mesh position={[0, 0, 0.022]}><circleGeometry args={[0.15, 32]} /><meshStandardMaterial map={clockFace} /></mesh>
        <Bx p={[0, 0, 0.03]} s={[0.006, 0.12, 0.004]} c="#1A1A1A" rot={[0, 0, -(Math.floor(sec) / 60) * Math.PI * 2]} />
        <Bx p={[0, 0, 0.032]} s={[0.004, 0.13, 0.004]} c="#B3171F" rot={[0, 0, -(Math.floor(sec * 1) / 60) * Math.PI * 2 - 0.4]} />
      </group>
      {/* conduit along the wall, a vent grille, thermostat, switch */}
      <Bx p={[0, 2.55, -2.17]} s={[5.0, 0.04, 0.04]} c="#8A8E88" m={0.6} r={0.4} />
      <Bx p={[2.1, 2.4, -2.17]} s={[0.5, 0.25, 0.02]} c="#B8BCB4" />
      {Array.from({ length: 6 }).map((_, i) => <Bx key={i} p={[2.1, 2.32 + i * 0.03, -2.15]} s={[0.46, 0.008, 0.01]} c="#6A6E68" />)}
      <Bx p={[-2.0, 1.4, -2.17]} s={[0.1, 0.14, 0.03]} c="#E8E8E2" />
      <Bx p={[-1.7, 1.2, 2.17]} s={[0.07, 0.11, 0.02]} c="#E8E8E2" />
      {/* the table: laminate top, steel legs, case folder, legal pad, pen, styrofoam cup, Jane's tea */}
      <Bx p={[0, 0.76, 0]} s={[1.6, 0.04, 0.9]} c="#8A8478" r={0.35} />
      {[[-0.72, -0.38], [0.72, -0.38], [-0.72, 0.38], [0.72, 0.38]].map(([x, z], i) => (
        <Cy key={i} p={[x, 0.37, z]} r={0.02} h={0.74} c="#7A8088" m={0.8} rough={0.35} />
      ))}
      <mesh position={[0.2, 0.785, -0.1]} rotation={[-Math.PI / 2, 0, 0.12]}>
        <planeGeometry args={[0.42, 0.3]} />
        <meshStandardMaterial map={folder} roughness={0.7} />
      </mesh>
      <Bx p={[-0.35, 0.782, 0.05]} s={[0.22, 0.004, 0.3]} c="#F2E68A" rot={[0, -0.2, 0]} />
      <Cy p={[-0.3, 0.786, 0.12]} r={0.004} h={0.14} c="#1A3A8A" rot={[Math.PI / 2, 0, 0.9]} />
      <Cy p={[0.55, 0.83, 0.15]} r={0.035} r2={0.028} h={0.1} c="#F4F2EC" rough={0.9} />
      {/* Jane's tea on its saucer (set down gently in D29) */}
      <group position={[0.1, 0.78 + 0.18 * (1 - teaDown), 0.28]}>
        <Cy p={[0, 0.005, 0]} r={0.06} r2={0.055} h={0.008} c="#F4F2EC" rough={0.25} />
        <Cy p={[0, 0.035, 0]} r={0.034} r2={0.026} h={0.05} c="#F4F2EC" rough={0.25} />
        <Cy p={[0, 0.058, 0]} r={0.031} h={0.003} c="#8A5A2A" rough={0.2} />
      </group>
      <Steam f={f} p={[0.1, 0.84 + 0.18 * (1 - teaDown), 0.28]} seed={2} />
      <Motes f={f} n={40} seed={4} box={[[-1.6, 0.6, -1.4], [1.6, 2.4, 1.4]]} c="#E0F4EC" o={0.45} r={0.005} />
      {shot === "D16" || shot === "D17" ? <Bx p={[-0.5, 0.82, -0.2]} s={[0.36, 0.07, 0.26]} c="#F2C8D4" /> : null}
      <Chair p={[0, 0, 0.98]} ry={Math.PI} />
      <Chair p={[0, 0, -0.98]} ry={0} />
      <Chair p={[1.6, 0, 1.4]} ry={-2.4} />
      <hemisphereLight args={["#C8E0D8", "#2A2A26", 0.45]} />
      <pointLight position={[0, 2.2, 0]} intensity={4 * flick} distance={6} color="#E0F4EC" castShadow />
    </group>
  );
};

// ---------------------------------------------------------------- LAB
const drawSpatter = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#0E1418";
  g.fillRect(0, 0, 320, 200);
  g.strokeStyle = "rgba(120,200,255,0.5)";
  g.lineWidth = 1;
  for (let i = 0; i < 9; i++) {
    g.beginPath(); g.moveTo(240, 40); g.lineTo(20 + i * 30, 190); g.stroke();
  }
  for (let i = 0; i < 40; i++) {
    const x = 30 + hash(i) * 260;
    const y = 60 + hash(i + 1) * 130;
    g.fillStyle = `rgba(${160 + hash(i) * 60},10,20,0.9)`;
    g.beginPath(); g.ellipse(x, y, 2 + hash(i + 2) * 7, 1 + hash(i + 3) * 3, hash(i + 4) * 3, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "#7CC8FF";
  g.font = "bold 14px monospace";
  g.fillText("POINT OF ORIGIN  x 2.41  y 1.08", 12, 22);
};
const drawPlate = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "rgba(244,246,248,0.85)"; // frosted vinyl band on the glass
  g.fillRect(0, 0, 512, 160);
  g.fillStyle = "#1A2A3A";
  g.font = "bold 46px sans-serif";
  g.fillText("DEXTER MORGAN", 20, 70);
  g.font = "28px sans-serif";
  g.fillText("FORENSICS · BLOOD SPATTER ANALYST", 20, 120);
};
const drawPhoto = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#F4F2EC";
  g.fillRect(0, 0, 128, 100);
  g.fillStyle = "#7AB8E0";
  g.fillRect(8, 8, 112, 60);
  g.fillStyle = "#3A6A3A";
  g.fillRect(8, 50, 112, 18);
  for (const [x, c] of [[40, "#E2B896"], [70, "#F0D2B8"], [92, "#E8C0A0"]] as const) {
    g.fillStyle = c;
    g.beginPath(); g.arc(x, 38, 8, 0, Math.PI * 2); g.fill();
    g.fillRect(x - 8, 46, 16, 20);
  }
};
const Lab: React.FC<SetProps> = ({ shot, lf, f }) => {
  const spatter = useCanvas(320, 200, drawSpatter);
  const plate = useCanvas(512, 160, drawPlate);
  const photo = useCanvas(128, 100, drawPhoto);
  // D05: the blood vial drops onto his desk, bounces, rolls a little (physkit.bounceBody)
  const vt = shot === "D05" ? Math.max(0, lf / 30 - 0.2) : 3;
  const vp = bounceBody(vt, [1.5, 1.35, -1.35], [0.25, 0, 0.05], { floorY: 0.8, e: 0.35, mu: 0.25 });
  return (
    <group>
      <color attach="background" args={["#C8DCE4"]} />
      <Room w={7} d={5.6} h={3.0} floor={{ kind: "terrazzo", tint: "#C8C8C0", tile: 1.4, rough: 0.25, bump: 0.004 }} wall={{ kind: "drywall", tint: "#9EC4C4", tile: 1.0, rough: 0.8 }} ceil={{ kind: "ceiling", tint: "#E8E8E2", tile: 0.6 }} />
      <Troffer p={[-1.2, 2.96, 0]} c="#F4FAFF" light={9} />
      <Troffer p={[1.4, 2.96, 0]} c="#F4FAFF" light={9} />
      {/* glass partition along the back with a frosted band and aluminium mullions */}
      <group position={[0, 0, -2.75]}>
        {[-3, -1.5, 0, 1.5, 3].map((x) => <Bx key={x} p={[x, 1.5, 0]} s={[0.05, 3, 0.06]} c="#C8CCD0" m={0.8} r={0.3} />)}
        <Bx p={[0, 1.5, 0.02]} s={[6.8, 2.9, 0.01]} c="#D8ECF0" o={0.18} r={0.05} />
        <Bx p={[0, 1.3, 0.03]} s={[6.8, 0.35, 0.01]} c="#F4F8FA" o={0.6} />
      </group>
      {/* dust turning in the sun stripes */}
      <Motes f={f} n={90} seed={9} box={[[-0.5, 0.2, -2.2], [3.2, 2.6, 2.2]]} vel={[-0.03, -0.01, 0.01]} c="#FFE8B8" o={0.75} r={0.006} />
      {/* window wall (right) with blinds; Miami sun cuts stripes across the floor */}
      <group position={[3.48, 1.7, 0]}>
        <Bx p={[0, 0, 0]} s={[0.02, 1.6, 3.0]} c="#FFF2D8" e="#FFE2B0" ei={0.9} />
        <Blinds p={[-0.05, 0, 0]} w={3.0} h={1.6} ry={-Math.PI / 2} tilt={0.9} />
      </group>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} position={[2.0 - i * 0.05, 0.004, -1.0 + i * 0.4]} rotation={[-Math.PI / 2, 0, 0.5]}>
          <planeGeometry args={[2.6, 0.12]} />
          <meshBasicMaterial color="#FFE2A8" transparent opacity={0.28} />
        </mesh>
      ))}
      <spotLight position={[4.5, 3.2, 0]} angle={0.6} penumbra={0.4} intensity={22} distance={10} color="#FFD8A0" castShadow />
      {/* stainless benches with drawers, microscope, centrifuge, vial racks, pipettes, glove box, sharps bin */}
      {[[0, -0.95], [-2.0, 1.6]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Bx p={[0, 0.9, 0]} s={[2.4, 0.05, 0.75]} c="#C8CED4" m={0.85} r={0.22} />
          <Bx p={[0, 0.45, 0]} s={[2.36, 0.85, 0.7]} c="#AEB4BA" m={0.7} r={0.35} />
          {[-0.8, 0, 0.8].map((dx) => (
            <group key={dx}>
              <Bx p={[dx, 0.7, 0.355]} s={[0.7, 0.3, 0.01]} c="#BCC2C8" m={0.7} r={0.3} />
              <Bx p={[dx, 0.72, 0.365]} s={[0.2, 0.025, 0.02]} c="#5A6068" m={0.8} />
            </group>
          ))}
        </group>
      ))}
      {/* microscope */}
      <group position={[-0.5, 0.925, -0.95]}>
        <Bx p={[0, 0.02, 0]} s={[0.2, 0.04, 0.24]} c="#E8E8E4" />
        <Cy p={[0, 0.2, -0.06]} r={0.025} h={0.36} c="#E8E8E4" />
        <Cy p={[0, 0.34, 0.02]} r={0.03} h={0.18} c="#2A2A2A" rot={[0.6, 0, 0]} />
        <Cy p={[0, 0.1, 0.04]} r={0.06} h={0.02} c="#3A3A3A" />
      </group>
      {/* centrifuge */}
      <group position={[0.7, 0.925, -1.0]}>
        <Cy p={[0, 0.1, 0]} r={0.16} h={0.2} c="#E8ECEE" rough={0.3} />
        <Cy p={[0, 0.205, 0]} r={0.15} h={0.01} c="#5A7A9A" o={0.6} />
        <Glow p={[0.12, 0.12, 0.14]} r={0.01} c="#5CFF7A" o={0.9} />
      </group>
      {/* vial racks */}
      {[0, 1].map((r) => (
        <group key={r} position={[0.15 + r * 0.25, 0.925, -0.8]}>
          <Bx p={[0, 0.04, 0]} s={[0.2, 0.08, 0.08]} c="#3A6AB8" />
          {[-0.075, -0.025, 0.025, 0.075].map((x) => (
            <group key={x}>
              <Cy p={[x, 0.09, 0]} r={0.008} h={0.1} c="#E8F0F4" rough={0.05} o={0.7} />
              <Cy p={[x, 0.07, 0]} r={0.007} h={0.06} c="#8A0A14" rough={0.2} />
            </group>
          ))}
        </group>
      ))}
      <Bx p={[1.05, 0.98, -0.85]} s={[0.2, 0.12, 0.1]} c="#3A6AD8" />
      <Bx p={[-1.0, 1.05, -1.0]} s={[0.14, 0.26, 0.14]} c="#D82A2A" />
      {/* evidence bags with red tags pinned to a light box; the spatter analysis monitor */}
      <group position={[-1.6, 1.7, -2.68]}>
        <Bx p={[0, 0, 0]} s={[1.2, 0.8, 0.05]} c="#F4F8FA" e="#F4F8FA" ei={0.9} />
        {[[-0.35, 0.1], [0.05, -0.12], [0.35, 0.14]].map(([x, y], i) => (
          <group key={i}>
            <Bx p={[x, y, 0.03]} s={[0.24, 0.3, 0.005]} c="#E0E8EC" o={0.55} />
            <Bx p={[x, y + 0.12, 0.034]} s={[0.24, 0.04, 0.005]} c="#C82A2A" />
          </group>
        ))}
      </group>
      <group position={[1.6, 1.25, -1.75]}>
        <Bx p={[0, 0, 0]} s={[0.62, 0.4, 0.04]} c="#1A1A1E" />
        <mesh position={[0, 0, 0.022]}><planeGeometry args={[0.58, 0.36]} /><meshBasicMaterial map={spatter} /></mesh>
        <Bx p={[0, -0.28, 0.02]} s={[0.06, 0.16, 0.04]} c="#2A2A2E" />
      </group>
      {/* Dexter's desk: family photo, mug, keyboard; the vial lands here */}
      <Bx p={[1.6, 0.76, -1.4]} s={[1.4, 0.04, 0.8]} c="#8A7A68" r={0.45} />
      {[[-0.65, -0.35], [0.65, -0.35], [-0.65, 0.35], [0.65, 0.35]].map(([x, z], i) => <Cy key={i} p={[1.6 + x, 0.37, -1.4 + z]} r={0.02} h={0.74} c="#5A6068" m={0.8} />)}
      <Bx p={[1.6, 0.79, -1.2]} s={[0.45, 0.02, 0.16]} c="#2A2A2E" />
      <group position={[2.1, 0.86, -1.55]} rotation={[-0.15, -0.4, 0]}>
        <Bx p={[0, 0, -0.01]} s={[0.15, 0.12, 0.01]} c="#3A2A20" />
        <mesh><planeGeometry args={[0.13, 0.1]} /><meshStandardMaterial map={photo} /></mesh>
      </group>
      <Cy p={[1.0, 0.83, -1.3]} r={0.04} h={0.1} c="#2A5A8A" rough={0.4} />
      <group position={vp}>
        <Cy p={[0, 0.01, 0]} r={0.009} h={0.08} c="#E8F0F4" rough={0.05} rot={[0, 0, vt > 0.4 ? Math.PI / 2 : 0]} />
        <Cy p={[0, 0.0, 0]} r={0.0075} h={0.05} c="#8A0A14" rot={[0, 0, vt > 0.4 ? Math.PI / 2 : 0]} />
      </group>
      {/* the lab door (left wall) with his nameplate on the glass */}
      <group position={[-3.46, 0, 0.6]} rotation={[0, Math.PI / 2, 0]}>
        <Bx p={[0, 1.1, 0]} s={[1.0, 2.2, 0.05]} c="#C8D8DC" o={0.35} r={0.05} />
        <Bx p={[0, 1.1, -0.01]} s={[1.08, 2.26, 0.04]} c="#B8BCC0" m={0.8} o={0.9} />
        <mesh position={[0, 1.5, 0.03]}><planeGeometry args={[0.9, 0.28]} /><meshBasicMaterial map={plate} transparent /></mesh>
        <Bx p={[0.38, 1.05, 0.05]} s={[0.04, 0.35, 0.04]} c="#9AA0A8" m={0.9} r={0.25} />
      </group>
      {/* lab stool + a plant */}
      <group position={[0.3, 0, -0.2]}>
        <Cy p={[0, 0.62, 0]} r={0.18} h={0.05} c="#2A2A2E" />
        <Cy p={[0, 0.32, 0]} r={0.025} h={0.6} c="#9AA0A8" m={0.8} />
      </group>
      <group position={[3.0, 0, -2.3]}>
        <Cy p={[0, 0.2, 0]} r={0.16} r2={0.12} h={0.4} c="#E8E4DA" />
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} position={[Math.cos(i) * 0.12, 0.65, Math.sin(i) * 0.12]} rotation={[Math.cos(i) * 0.5, 0, Math.sin(i) * 0.5]} scale={[0.4, 1, 0.15]}>
            <sphereGeometry args={[0.25, 10, 8]} />
            <meshStandardMaterial color="#3A7A3A" roughness={0.7} />
          </mesh>
        ))}
      </group>
      <hemisphereLight args={["#E8F4FF", "#8A8A84", 0.8]} />
    </group>
  );
};

// ---------------------------------------------------------------- BULLPEN (Miami Metro homicide, afternoon)
const drawBoard = (g: CanvasRenderingContext2D, wrong: boolean) => {
  g.fillStyle = "#F4F6F4";
  g.fillRect(0, 0, 640, 360);
  const pins: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const x = 30 + (i % 3) * 200 + hash(i) * 30;
    const y = 30 + Math.floor(i / 3) * 170 + hash(i + 3) * 20;
    g.fillStyle = "#E8E4DA";
    g.fillRect(x, y, 110, 120);
    g.fillStyle = ["#3A3A40", "#4A3A34", "#2A3A4A"][i % 3];
    g.fillRect(x + 8, y + 8, 94, 80);
    g.fillStyle = "#8A8A90";
    g.beginPath(); g.arc(x + 55, y + 38, 16, 0, Math.PI * 2); g.fill();
    g.fillRect(x + 35, y + 56, 40, 32);
    g.fillStyle = "#1A1A1A";
    g.font = "16px sans-serif";
    g.fillText(["VICTIM", "TIMELINE", "WITNESS", "SUSPECT?", "SCENE", "LAB"][i], x + 10, y + 108);
    pins.push([x + 55, y + 6]);
  }
  g.strokeStyle = "#C82A2A";
  g.lineWidth = 3;
  g.beginPath();
  pins.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.lineTo(pins[0][0], pins[0][1]);
  g.stroke();
  pins.forEach(([x, y]) => {
    g.fillStyle = "#D82A2A";
    g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill();
  });
  g.fillStyle = "#1A3A8A";
  g.font = "bold 22px sans-serif";
  g.fillText("WHO KNEW?  3 DETAILS → 3 EARS", 300, 340);
  if (wrong) {
    // the wrong man's photo, pinned dead centre and circled in red
    g.fillStyle = "#E8E4DA";
    g.fillRect(250, 110, 140, 150);
    g.fillStyle = "#5A3A2A";
    g.fillRect(260, 120, 120, 100);
    g.fillStyle = "#3A2418";
    g.beginPath(); g.arc(320, 155, 22, 0, Math.PI * 2); g.fill();
    g.fillRect(292, 178, 56, 42);
    g.strokeStyle = "#D82A2A";
    g.lineWidth = 6;
    g.beginPath(); g.ellipse(320, 175, 90, 95, 0, 0, Math.PI * 2); g.stroke();
  }
};
const drawScreen = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#1A2A3A";
  g.fillRect(0, 0, 160, 100);
  g.fillStyle = "#7CC8FF";
  for (let i = 0; i < 8; i++) g.fillRect(10, 10 + i * 10, 60 + hash(i) * 80, 4);
};
const Couch: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  // tufted brown leather: seat, back, rolled arms, button tufts, wooden feet
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.3, 0]} s={[1.9, 0.22, 0.85]} c="#5A341E" r={0.42} />
    <Bx p={[0, 0.62, -0.36]} s={[1.9, 0.6, 0.18]} c="#5A341E" r={0.42} rot={[-0.1, 0, 0]} />
    {[-1, 1].map((s) => <Cy key={s} p={[s * 0.98, 0.5, 0]} r={0.14} h={0.85} c="#5A341E" rough={0.42} rot={[Math.PI / 2, 0, 0]} />)}
    {[-0.6, -0.2, 0.2, 0.6].flatMap((x) => [0.5, 0.72].map((y) => (
      <mesh key={`${x}${y}`} position={[x, y, -0.26]}>
        <sphereGeometry args={[0.012, 8, 6]} />
        <meshStandardMaterial color="#3A2012" roughness={0.4} />
      </mesh>
    )))}
    {[[-0.85, -0.35], [0.85, -0.35], [-0.85, 0.35], [0.85, 0.35]].map(([x, z], i) => <Cy key={i} p={[x, 0.08, z]} r={0.03} h={0.16} c="#3A2416" />)}
  </group>
);
const Bullpen: React.FC<SetProps> = ({ shot, lf, f }) => {
  const board = useCanvas(640, 360, (g) => drawBoard(g, false), "b0");
  const boardWrong = useCanvas(640, 360, (g) => drawBoard(g, true), "b1");
  const screen = useCanvas(160, 100, drawScreen);
  const dawn = shot === "D23";
  const phoneOn = shot === "D23" && lf > 12 && Math.floor(lf / 6) % 2 === 0;
  const pinned = at(shot, "D26") && !at(shot, "D29");
  return (
    <group>
      <color attach="background" args={[dawn ? "#3A3A58" : "#F2D8B0"]} />
      <Room w={8} d={6} h={2.9} floor={{ kind: "carpet", tint: "#5A6070", tile: 1.0, rough: 0.95 }} wall={{ kind: "drywall", tint: "#D8D0BE", tile: 1.0 }} ceil={{ kind: "ceiling", tint: "#E0DED6", tile: 0.6 }} />
      {[[-2, -1], [2, -1], [-2, 1.5], [2, 1.5]].map(([x, z], i) => <Troffer key={i} p={[x, 2.86, z]} c="#FFF6E8" light={dawn ? 2 : 5} />)}
      {/* windows with blinds; palms and afternoon sky outside */}
      <group position={[0, 1.6, -2.98]}>
        {[-2.6, 0, 2.6].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <Bx p={[0, 0, -0.04]} s={[2.0, 1.5, 0.02]} c={dawn ? "#6A6A9A" : "#FFE0A8"} e={dawn ? "#7A7AB8" : "#FFD890"} ei={0.9} />
            <mesh position={[0.4, -0.1, -0.03]} scale={[0.6, 1.2, 1]}>
              <circleGeometry args={[0.5, 7]} />
              <meshBasicMaterial color={dawn ? "#2A2A44" : "#3A5A3A"} />
            </mesh>
            <Blinds p={[0, 0, 0]} w={2.0} h={1.5} tilt={0.7} />
          </group>
        ))}
      </group>
      <spotLight position={[0, 2.6, -4.5]} angle={0.7} penumbra={0.5} intensity={dawn ? 6 : 26} distance={11} color={dawn ? "#9A9AE0" : "#FFD49A"} castShadow />
      {/* desks with monitors, keyboards, desk phones, file stacks, chairs */}
      {[[0.5, 0.55], [2.0, 0.55], [-1.0, 1.4], [0.6, 2.0]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Bx p={[0, 0.76, 0]} s={[1.3, 0.04, 0.7]} c="#8A7058" r={0.45} />
          <Bx p={[0, 0.38, -0.3]} s={[1.26, 0.72, 0.04]} c="#6A5440" />
          <Bx p={[-0.2, 1.02, -0.2]} s={[0.5, 0.32, 0.03]} c="#1A1A1E" />
          <mesh position={[-0.2, 1.02, -0.18]}><planeGeometry args={[0.46, 0.28]} /><meshBasicMaterial map={screen} /></mesh>
          <Bx p={[-0.2, 0.79, 0.05]} s={[0.42, 0.02, 0.14]} c="#2A2A2E" />
          <Bx p={[0.4, 0.8, 0.0]} s={[0.18, 0.05, 0.2]} c="#2A2A2E" />
          {Array.from({ length: 4 }).map((_, k) => <Bx key={k} p={[0.38, 0.8 + k * 0.018, -0.22]} s={[0.24, 0.016, 0.3]} c={k % 2 ? "#E8D8A8" : "#D8C890"} />)}
          <Chair p={[0, 0, 0.55]} ry={Math.PI} c="#2A2E3A" />
        </group>
      ))}
      {/* the desk phone that lights up at dawn (D23) */}
      <group position={phoneOn ? [0.9 + (hash(lf * 1.3) - 0.5) * 0.008, 0.79, 0.62 + (hash(lf * 2.1) - 0.5) * 0.008] : [0.9, 0.79, 0.62]} rotation={[0, phoneOn ? (hash(lf * 3.7) - 0.5) * 0.06 : 0, 0]}>
        <Bx p={[0, 0, 0]} s={[0.07, 0.012, 0.14]} c="#16181C" r={0.3} />
        <Bx p={[0, 0.007, 0]} s={[0.062, 0.002, 0.13]} c={phoneOn ? "#3A8A5A" : "#0A0C10"} e={phoneOn ? "#5CFF7A" : undefined} ei={phoneOn ? 0.8 : 0} r={0.1} />
      </group>
      <Glow p={[0.9, 0.84, 0.55]} r={0.03} c="#5CFF7A" o={phoneOn ? 1 : 0.1} />
      {phoneOn ? <pointLight position={[0.9, 0.95, 0.55]} intensity={2} distance={1.5} color="#5CFF7A" /> : null}
      {/* case board with photos + red string (the wrong man's photo pinned from D26) */}
      <group position={[1.4, 1.5, -2.95]}>
        <Bx p={[0, 0, -0.02]} s={[2.1, 1.25, 0.04]} c="#B8BCC0" m={0.6} />
        {/* both versions stay mounted (no texture swap mid-render, which can drop a frame to blank); one is shown */}
        <mesh visible={!pinned}><planeGeometry args={[2.0, 1.15]} /><meshStandardMaterial map={board} roughness={0.35} /></mesh>
        <mesh visible={pinned} position={[0, 0, 0.001]}><planeGeometry args={[2.0, 1.15]} /><meshStandardMaterial map={boardWrong} roughness={0.35} /></mesh>
        <Bx p={[0, -0.64, 0.04]} s={[2.0, 0.03, 0.06]} c="#9AA0A8" m={0.6} />
      </group>
      {/* filing cabinets, water cooler, coat rack, plants */}
      {[-3.6, -3.1].map((x) => (
        <group key={x} position={[x, 0, -2.6]}>
          <Bx p={[0, 0.66, 0]} s={[0.46, 1.32, 0.6]} c="#7A8088" m={0.5} r={0.4} />
          {[0.3, 0.65, 1.0].map((y) => <Bx key={y} p={[0, y, 0.305]} s={[0.12, 0.025, 0.02]} c="#C8CCD0" m={0.8} />)}
        </group>
      ))}
      <group position={[3.6, 0, -2.4]}>
        <Bx p={[0, 0.5, 0]} s={[0.32, 1.0, 0.32]} c="#E8E8E2" />
        <Cy p={[0, 1.2, 0]} r={0.14} h={0.4} c="#7AB8E8" o={0.6} rough={0.1} />
      </group>
      <group position={[-3.6, 0, 2.4]}>
        <Cy p={[0, 0.9, 0]} r={0.02} h={1.8} c="#3A2A20" />
        <Bx p={[0.05, 1.5, 0.1]} s={[0.2, 0.7, 0.12]} c="#2A3A5A" rot={[0, 0, 0.1]} />
      </group>
      {[[3.5, 2.4], [-1.2, -2.6]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Cy p={[0, 0.2, 0]} r={0.18} r2={0.14} h={0.4} c="#B86A3A" />
          {Array.from({ length: 9 }).map((_, k) => (
            <mesh key={k} position={[Math.cos(k * 0.7) * 0.15, 0.7 + (k % 3) * 0.1, Math.sin(k * 0.7) * 0.15]} rotation={[Math.cos(k) * 0.6, k, Math.sin(k) * 0.6]} scale={[0.35, 1, 0.12]}>
              <sphereGeometry args={[0.3, 10, 8]} />
              <meshStandardMaterial color="#3A7A3A" roughness={0.7} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Jane's corner: the leather couch, side table, tea pot, cups */}
      <Couch p={[-2.6, 0, -2.2]} ry={0} />
      <group position={[-1.4, 0, -2.2]}>
        <Cy p={[0, 0.28, 0]} r={0.25} h={0.04} c="#6A4A30" rough={0.4} />
        <Cy p={[0, 0.14, 0]} r={0.03} h={0.28} c="#4A3020" />
        <Cy p={[0, 0.36, 0]} r={0.07} r2={0.06} h={0.12} c="#F4F2EC" rough={0.25} />
        <Cy p={[0.12, 0.33, 0.05]} r={0.03} r2={0.025} h={0.05} c="#F4F2EC" rough={0.25} />
      </group>
      <Steam f={f} p={[-1.4, 0.44, -2.2]} seed={5} n={6} o={0.28} />
      <Steam f={f} p={[-1.28, 0.37, -2.15]} seed={8} n={5} o={0.22} />
      <Motes f={f} n={60} seed={12} box={[[-3.5, 0.4, -2.6], [3.5, 2.4, 0.5]]} c={dawn ? "#E0C8FF" : "#FFE8C0"} o={0.55} />
      {/* dawn: long purple shadows, the office empty and still (D23) */}
      <hemisphereLight args={[dawn ? "#8A8AC0" : "#FFF0D8", "#5A4A3A", dawn ? 0.4 : 0.75]} />
    </group>
  );
};

// ---------------------------------------------------------------- DEXTER'S APARTMENT (night)
const drawBoat = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#7AB8D8";
  g.fillRect(0, 0, 160, 110);
  g.fillStyle = "#3A6A9A";
  g.fillRect(0, 70, 160, 40);
  g.fillStyle = "#F4F2EC";
  g.beginPath(); g.moveTo(30, 72); g.lineTo(130, 72); g.lineTo(115, 88); g.lineTo(42, 88); g.closePath(); g.fill();
  g.fillRect(70, 40, 4, 32);
  g.fillStyle = "#1A1A1A";
  g.font = "bold 10px sans-serif";
  g.fillText("SLICE OF LIFE", 52, 84);
};
const Apartment: React.FC<SetProps> = ({ shot, f }) => {
  const boat = useCanvas(160, 110, drawBoat);
  const neon = 0.75 + 0.25 * Math.sin(f * 0.11);
  const acGlow = shot === "D34" || shot === "D39";
  return (
    <group>
      <color attach="background" args={["#0A0A14"]} />
      <Room w={7} d={5.4} h={2.7} floor={{ kind: "wood", tint: "#8A5E3C", tile: 1.6, rough: 0.45, bump: 0.01 }} wall={{ kind: "drywall", tint: "#6A6460", tile: 1.0 }} ceil={{ kind: "drywall", tint: "#4A4644", tile: 1.0 }} />
      {/* the window with blinds: neon pink + blue city light cuts in */}
      <group position={[0, 1.5, -2.68]}>
        <Bx p={[0, 0, -0.03]} s={[2.2, 1.4, 0.02]} c="#2A2A5A" e="#5A4AC8" ei={0.8 * neon} />
        <Blinds p={[0, 0, 0]} w={2.2} h={1.4} tilt={0.8} c="#B8B0A8" />
      </group>
      <Motes f={f} n={50} seed={21} box={[[-1.2, 0.5, -2.5], [1.2, 2.4, 0.5]]} vel={[0.01, -0.01, 0.02]} c="#B8A8FF" o={0.6} />
      <spotLight position={[0, 1.6, -4]} angle={0.55} penumbra={0.4} intensity={14 * neon} distance={9} color="#7A6AFF" castShadow />
      <pointLight position={[-2.5, 1.4, -2.0]} intensity={4 * neon} distance={5} color="#FF4AA8" />
      {/* THE AC UNIT: a window unit in the wall, louvered vent grille, control knobs (hero prop) */}
      <group position={[1.8, 1.45, -2.62]}>
        {shot === "D33" ? (
          // cutaway housing: open front frame, dark cavity so the hidden box reads
          <group>
            <Bx p={[0, 0, -0.02]} s={[0.66, 0.44, 0.02]} c="#1A1814" r={0.9} />
            <Bx p={[0, 0.205, 0.12]} s={[0.66, 0.03, 0.3]} c="#E4E0D6" r={0.5} />
            <Bx p={[0, -0.205, 0.12]} s={[0.66, 0.03, 0.3]} c="#E4E0D6" r={0.5} />
            <Bx p={[-0.315, 0, 0.12]} s={[0.03, 0.44, 0.3]} c="#E4E0D6" r={0.5} />
            <Bx p={[0.315, 0, 0.12]} s={[0.03, 0.44, 0.3]} c="#E4E0D6" r={0.5} />
            <Bx p={[0.24, 0, 0.12]} s={[0.12, 0.44, 0.3]} c="#E4E0D6" r={0.5} />
            {/* the grille panel, unscrewed, hanging open on its bottom edge */}
            <group position={[-0.08, -0.2, 0.28]} rotation={[1.1, 0, 0]}>
              <Bx p={[0, 0.19, 0]} s={[0.46, 0.38, 0.012]} c="#B8B4AA" r={0.5} />
            </group>
          </group>
        ) : (
          <Bx p={[0, 0, 0.12]} s={[0.66, 0.44, 0.3]} c="#E4E0D6" r={0.5} />
        )}
        {(shot === "D33" ? [] : Array.from({ length: 9 })).map((_, i) => (
          <Bx key={i} p={[-0.08, -0.16 + i * 0.038, 0.275]} s={[0.42, 0.012, 0.03]} c="#B8B4AA" rot={[0.5, 0, 0]} />
        ))}
        {shot === "D33" ? null : <Bx p={[-0.08, 0, 0.268]} s={[0.46, 0.38, 0.01]} c="#3A3832" />}
        {shot === "D33" ? (
          // cutaway: the wooden box of glass slides hidden behind the grille, a drop of blood on each slide
          <group position={[-0.08, -0.08, 0.22]}>
            <Bx p={[0, 0, 0]} s={[0.36, 0.14, 0.2]} c="#5A3A22" r={0.6} />
            {Array.from({ length: 14 }).map((_, i) => (
              <group key={i} position={[-0.16 + i * 0.024, 0.08, 0]}>
                <Bx p={[0, 0, 0]} s={[0.004, 0.07, 0.18]} c="#DDEEF4" o={0.8} r={0.05} />
                <mesh position={[0.003, 0.012, 0.02 - (i % 3) * 0.02]}><sphereGeometry args={[0.011, 10, 8]} /><meshStandardMaterial color="#8A0A14" roughness={0.2} /></mesh>
              </group>
            ))}
            <pointLight position={[0, 0.25, 0.35]} intensity={0.8} distance={0.9} color="#FFD8A0" />
          </group>
        ) : null}
        {[0.1, -0.06].map((y) => <Cy key={y} p={[0.24, y, 0.28]} r={0.03} h={0.02} c="#8A8680" rot={[Math.PI / 2, 0, 0]} />)}
        <Glow p={[0.24, 0.14, 0.28]} r={0.008} c="#5CFF7A" o={0.9} />
        {acGlow ? <pointLight position={[0, 0, 0.6]} intensity={1.5} distance={1.5} color="#FFE8C0" /> : null}
      </group>
      {/* living room: couch, coffee table with remote + mug, rug, floor lamp (warm pool), ceiling fan, boat photo */}
      <group position={[0.4, 0, 1.4]}>
        <Bx p={[0, 0.3, 0]} s={[2.0, 0.3, 0.8]} c="#3A3E4A" r={0.8} />
        <Bx p={[0, 0.62, 0.32]} s={[2.0, 0.5, 0.18]} c="#3A3E4A" r={0.8} />
        {[-0.5, 0.5].map((x) => <Bx key={x} p={[x, 0.5, -0.05]} s={[0.4, 0.1, 0.45]} c="#5A5E6A" r={0.85} />)}
      </group>
      <Bx p={[0.4, 0.4, 0.4]} s={[1.1, 0.05, 0.55]} c="#3A2416" r={0.4} />
      <Bx p={[0.2, 0.44, 0.35]} s={[0.05, 0.02, 0.16]} c="#1A1A1A" />
      <Cy p={[0.65, 0.47, 0.45]} r={0.04} h={0.09} c="#B83A2A" />
      <mesh position={[0.4, 0.006, 0.7]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.6, 1.8]} />
        <meshStandardMaterial color="#5A3A3A" roughness={0.95} />
      </mesh>
      <group position={[2.4, 0, 1.6]}>
        <Cy p={[0, 0.8, 0]} r={0.015} h={1.6} c="#2A2A2A" m={0.6} />
        <Cy p={[0, 1.62, 0]} r={0.12} r2={0.2} h={0.25} c="#E8D8B8" e="#FFC880" ei={0.8} />
        <pointLight position={[0, 1.5, 0]} intensity={6} distance={4} color="#FFB870" castShadow />
      </group>
      <group position={[0.2, 2.55, 0.6]} rotation={[0, f * 0.08, 0]}>
        <Cy p={[0, 0.1, 0]} r={0.015} h={0.2} c="#2A2A2A" />
        <Cy p={[0, 0, 0]} r={0.09} h={0.08} c="#3A3A3A" />
        {[0, 1, 2, 3].map((i) => <Bx key={i} p={[Math.cos((i * Math.PI) / 2) * 0.4, -0.02, Math.sin((i * Math.PI) / 2) * 0.4]} s={[0.6, 0.012, 0.13]} c="#5A3A24" rot={[0, (-i * Math.PI) / 2, 0]} />)}
      </group>
      <group position={[3.47, 1.6, 0.3]} rotation={[0, -Math.PI / 2, 0]}>
        <Bx p={[0, 0, -0.01]} s={[0.5, 0.36, 0.02]} c="#2A1E14" />
        <mesh><planeGeometry args={[0.44, 0.3]} /><meshStandardMaterial map={boat} /></mesh>
      </group>
      {/* kitchen: counter, sink, fridge */}
      <group position={[2.6, 0, -1.8]}>
        <Bx p={[0, 0.45, 0]} s={[1.6, 0.9, 0.6]} c="#E8E4DA" r={0.5} />
        <Bx p={[0, 0.92, 0]} s={[1.64, 0.04, 0.64]} c="#3A3A3E" r={0.2} m={0.2} />
        <Bx p={[0.9, 0.9, -0.05]} s={[0.7, 1.8, 0.65]} c="#C8CCD0" m={0.6} r={0.3} />
      </group>
      {/* bathroom zone: subway tile wall, sink, mirror (Dexter's reflection is rendered behind the glass) */}
      <group position={[-2.68, 0, -0.9]}>
        <Surf kind="subway" tint="#E8EEF0" size={[1.8, 2.7]} rep={[2, 3]} p={[-0.82, 1.35, 0]} rot={[0, Math.PI / 2, 0]} rough={0.25} bump={0.01} />
        <Bx p={[0.0, 0.85, 0]} s={[0.4, 0.06, 0.6]} c="#F4F4F0" r={0.25} />
        <Cy p={[0.02, 0.42, 0]} r={0.06} h={0.8} c="#F4F4F0" />
        <Bx p={[-0.75, 1.55, 0]} s={[0.04, 0.75, 0.62]} c="#9AA0A8" m={0.8} r={0.2} />
        <mesh position={[-0.72, 1.55, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.56, 0.7]} />
          <meshPhysicalMaterial color="#CFE0E8" transparent opacity={0.22} roughness={0.02} metalness={0.4} side={2} />
        </mesh>
        <pointLight position={[0.3, 2.1, 0]} intensity={3.5} distance={3} color="#E8F4FF" />
      </group>
      <hemisphereLight args={["#4A4A8A", "#1A1418", 0.45]} />
    </group>
  );
};

// ---------------------------------------------------------------- EXTERIOR: Dexter's front door at night
const drawNumber = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#C9A84A";
  g.font = "bold 72px serif";
  g.fillText("B-2", 8, 70);
};
const Door: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const num = useCanvas(160, 90, drawNumber);
  // the door swings on its hinge like a mass on a spring: it overshoots, rebounds and settles (physkit springTo)
  const open = shot === "D42" ? springTo(lf, (ff) => (ff > len * 0.22 ? 0.75 : 0), 1.6, 0.32) : 0;
  const { map, bump } = useSurface("stucco", [3, 2], "#C8B8A0");
  return (
    <group>
      <color attach="background" args={["#0C1018"]} />
      <fog attach="fog" args={["#1A2230", 4, 18]} />
      <Surf kind="concrete" tint="#5A5A58" size={[10, 8]} rep={[5, 4]} p={[0, 0, 1]} rot={[-Math.PI / 2, 0, 0]} rough={0.18} bump={0.01} m={0.2} />
      <mesh position={[0, 1.6, -1.05]} receiveShadow>
        <planeGeometry args={[8, 3.2]} />
        <meshStandardMaterial map={map} bumpMap={bump} bumpScale={0.02} roughness={0.9} />
      </mesh>
      {/* the door: painted panels, peephole, brass knob + number, frame */}
      <group position={[-0.5, 0, -1.0]}>
        {/* frame: jambs + head only, so the dark room shows through when the door opens */}
        <Bx p={[0.0, 1.07, 0]} s={[0.08, 2.18, 0.08]} c="#E8E0D0" />
        <Bx p={[1.0, 1.07, 0]} s={[0.08, 2.18, 0.08]} c="#E8E0D0" />
        <Bx p={[0.5, 2.13, 0]} s={[1.08, 0.08, 0.08]} c="#E8E0D0" />
        <group position={[0.02, 0, 0.04]} rotation={[0, -open * 1.4, 0]}>
          <group position={[0.48, 0, 0]}>
            <Bx p={[0, 1.05, 0]} s={[0.94, 2.08, 0.05]} c="#2E4A5A" r={0.5} />
            {[[0.6, 1.55], [0.6, 0.6]].map(([w, y], i) => <Bx key={i} p={[0, y, 0.028]} s={[w, 0.6, 0.01]} c="#3A5A6A" r={0.5} />)}
            <Cy p={[0, 1.6, 0.03]} r={0.012} h={0.02} c="#C9A84A" rot={[Math.PI / 2, 0, 0]} m={0.9} />
            <mesh position={[-0.33, 1.0, 0.05]}><sphereGeometry args={[0.03, 12, 8]} /><meshStandardMaterial color="#C9A84A" metalness={0.9} roughness={0.25} /></mesh>
            <mesh position={[0, 1.85, 0.031]}><planeGeometry args={[0.24, 0.13]} /><meshBasicMaterial map={num} transparent /></mesh>
          </group>
        </group>
        {/* a slice of the dark room beyond the door */}
        <mesh position={[0.5, 1.05, -0.035]}><planeGeometry args={[0.94, 2.1]} /><meshBasicMaterial color="#040507" /></mesh>
        {/* a sliver of the AC unit's pilot light, deep inside the dark flat */}
        <Glow p={[0.78, 1.4, -0.03]} r={0.01} c="#5CFF7A" o={0.9} />
      </group>
      {/* porch light: sconce, glow halo, moths circling */}
      <group position={[0.85, 2.05, -0.98]}>
        <Bx p={[0, 0, 0.04]} s={[0.14, 0.22, 0.08]} c="#2A2A2A" m={0.6} />
        <Bx p={[0, 0, 0.09]} s={[0.1, 0.16, 0.02]} c="#FFD890" e="#FFC060" ei={1.5} />
        <Glow p={[0, 0, 0.15]} r={0.35} c="#FFC060" o={0.18} />
        <pointLight position={[0, -0.1, 0.4]} intensity={7} distance={4.5} color="#FFC070" castShadow />
        {[0, 1, 2].map((i) => (
          <Glow key={i} p={[Math.cos(f * 0.21 + i * 2) * 0.22, Math.sin(f * 0.17 + i) * 0.15, 0.25 + Math.sin(f * 0.13 + i) * 0.1]} r={0.008} c="#FFF0D0" o={0.9} />
        ))}
      </group>
      <Bx p={[0, 0.01, -0.6]} s={[0.8, 0.02, 0.5]} c="#5A4A34" r={0.95} />
      {/* metal stair rail, potted palm, distant neon */}
      {[1.8, 2.4, 3.0].map((z) => <Cy key={z} p={[1.6, 0.5, -0.9 + z]} r={0.02} h={1.0} c="#3A3A3E" m={0.7} />)}
      <Cy p={[1.6, 1.0, 1.5]} r={0.025} h={1.8} c="#3A3A3E" m={0.7} rot={[Math.PI / 2, 0, 0]} />
      <group position={[-1.8, 0, -0.6]}>
        <Cy p={[0, 0.22, 0]} r={0.2} r2={0.15} h={0.44} c="#8A5A3A" />
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh key={i} position={[Math.cos(i) * 0.15, 0.9, Math.sin(i) * 0.1]} rotation={[Math.cos(i) * 0.8, i, Math.sin(i) * 0.8]} scale={[0.2, 1, 0.05]}>
            <sphereGeometry args={[0.45, 10, 8]} />
            <meshStandardMaterial color="#2A4A2A" roughness={0.7} />
          </mesh>
        ))}
      </group>
      <Glow p={[-4, 2.4, -6]} r={0.8} c="#FF4AA8" o={0.25} />
      <Glow p={[4, 2.0, -7]} r={0.9} c="#4AA8FF" o={0.2} />
      <hemisphereLight args={["#3A4A6A", "#0A0A0C", 0.35]} />
      <mesh position={[0, 1.4, 3]}>
        <sphereGeometry args={[12, 16, 12]} />
        <meshBasicMaterial color="#0C1018" side={BackSide} />
      </mesh>
    </group>
  );
};

export const SET_VIEWS: Record<string, React.FC<SetProps>> = { interview: Interview, lab: Lab, bullpen: Bullpen, dexapt: Apartment, door: Door };
export const SET_LIGHT: Record<string, { k: number; rim: string; bg: string; fill?: number }> = {
  interview: { k: 0.55, rim: "#BFF4E0", bg: "#0E1212", fill: 0.35 },
  lab: { k: 0.85, rim: "#FFE2B0", bg: "#C8DCE4", fill: 0.45 },
  bullpen: { k: 0.8, rim: "#FFD49A", bg: "#F2D8B0", fill: 0.45 },
  dexapt: { k: 0.4, rim: "#FF6AB8", bg: "#0A0A14", fill: 0.3 },
  door: { k: 0.45, rim: "#FFC070", bg: "#0C1018", fill: 0.3 },
};
