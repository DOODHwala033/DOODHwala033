// EP57 sets, fully dressed (procedural colour + bump surfaces from src/Lps/textures.ts).
//  cell      — SCP-096's containment cell: a riveted steel cube, hazard stripes, a floor drain, rust, a caged lamp that
//              stutters, an observation window with red light behind thick glass, a wheel-locked door, a camera
//  corridor  — the facility corridor in breach: painted block walls, hazard-striped floor edges, pipes + cable trays
//              overhead, red rotating beacons, flickering tubes, a buckled blast door, debris, haze
//  archive   — a researcher's desk: a steel desk, a lamp, the 096 file, THE photograph (redacted), a monitor, a mug
//  radar     — Daredevil's world: black, every surface drawn as blue outlines, sound turning into ripples of light;
//              faces rebuilt from contour rings (a man's, then 096's — cut before it completes)
import { AdditiveBlending, BoxGeometry, EdgesGeometry } from "three";
import { useMemo } from "react";
import type { Anchor, SetProps } from "../LpsEp03/sets";
import { Screen } from "../LpsEp02/sets";
import { useCanvas, useSurface, type Surface } from "../Lps/textures";
import { burst, clamp01 } from "../Lps/physkit";

type V3 = [number, number, number];
export const ANCHORS: Record<string, Anchor> = {
  // cell: 096 crouches in the back-left corner facing the wall
  "s.center": { p: [0, 1.4, 0], yaw: 0 },
  "s.scp": { p: [-1.3, 0, -1.5], yaw: 200 },
  "s.scpMid": { p: [0, 0, -0.6], yaw: 0 },
  "s.door": { p: [1.9, 1.2, 1.6], yaw: -90 },
  // corridor: runs along z; the blast door at -z; soldiers along the walls; DD walks in from +z toward -z
  "c.center": { p: [0, 1.4, 0], yaw: 0 },
  "c.dd": { p: [0, 0, 3.2], yaw: 180 },
  "c.ddMid": { p: [0, 0, 0.6], yaw: 180 },
  "c.ddWall": { p: [0.82, 0, 0.9], yaw: 180 },
  "c.ddWallC": { p: [0.7, 1.25, 0.45], yaw: 180 },
  "c.ddKneel": { p: [0, 0, 0.2], yaw: 180 },
  "c.m1": { p: [-1.05, 0, 1.4], yaw: 40 },
  "c.m2": { p: [1.05, 0, 0.9], yaw: -40 },
  "c.m3": { p: [-1.0, 0, -0.6], yaw: 120 },
  "c.scpRun": { p: [0, 0, -4.5], yaw: 0 },
  "c.blast": { p: [0, 1.4, -5.4], yaw: 0 },
  // archive desk
  "a.center": { p: [0, 1.2, 0], yaw: 0 },
  "a.res": { p: [0, 0, 0.45], yaw: 180 },
  "a.photo": { p: [0.0, 0.83, -0.05], yaw: 0 },
  // radar
  "r.center": { p: [0, 1.3, 0], yaw: 0 },
  "r.dd": { p: [0, 0, 1.2], yaw: 180 },
  "r.ddKneel": { p: [0, 0, 0.2], yaw: 180 },
  "r.scp": { p: [0, 0, -1.6], yaw: 0 },
  "r.m1": { p: [1.2, 0, -0.3], yaw: -60 },
  "r.face": { p: [0, 1.5, -0.6], yaw: 0 },
};
export const ORDER = Array.from({ length: 44 }, (_, i) => `G${String(i + 1).padStart(2, "0")}`);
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

const Puffs: React.FC<{ puffs: { p: V3; r: number; o: number }[]; c: string; k?: number }> = ({ puffs, c, k = 0.5 }) => {
  const tex = useCanvas(128, 128, drawPuff, "puff");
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
// a looping wisp field (mist, smoke): each puff is born, drifts and fades on its own cycle, so every frame is valid
const Mist: React.FC<{ f: number; n: number; seed: number; box: [V3, V3]; vel: V3; r: number; c: string; o?: number; life?: number }> = ({ f, n, seed, box, vel, r, c, o = 0.3, life = 120 }) => {
  const [lo, hi] = box;
  const puffs = Array.from({ length: n }).map((_, i) => {
    const age = (f + (i * life) / n + seed * 17) % life;
    const k = age / life;
    const h = (j: number) => hash(seed * 31 + i * 7 + j + Math.floor((f + (i * life) / n + seed * 17) / life) * 13);
    const p: V3 = [lo[0] + h(1) * (hi[0] - lo[0]) + vel[0] * age / 30, lo[1] + h(2) * (hi[1] - lo[1]) + vel[1] * age / 30, lo[2] + h(3) * (hi[2] - lo[2]) + vel[2] * age / 30];
    return { p, r: r * (0.7 + k * 0.9), o: Math.sin(Math.PI * k) * o };
  });
  return <Puffs puffs={puffs} c={c} k={1} />;
};
// ---------------------------------------------------------------- CELL (SCP-096's containment)
const drawWarn = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#E8C21A";
  g.fillRect(0, 0, 320, 140);
  g.fillStyle = "#141414";
  g.fillRect(8, 8, 304, 124);
  g.fillStyle = "#E8C21A";
  g.font = "800 34px Inter, sans-serif";
  g.textAlign = "center";
  g.fillText("DO NOT LOOK", 160, 60);
  g.font = "700 24px Inter, sans-serif";
  g.fillText("AT THE SUBJECT", 160, 100);
};
const Cell: React.FC<SetProps> = ({ shot, lf, f }) => {
  const warn = useCanvas(320, 140, drawWarn, "warn");
  const flick = Math.floor(f / 37) % 5 === 0 && f % 37 < 3 ? 0.35 : 1;
  const W = 4.4;
  const D = 4.4;
  const Hh = 3.6;
  return (
    <group>
      <color attach="background" args={["#030404"]} />
      <Room w={W} d={D} h={Hh} floor={{ kind: "steelplate", tint: "#4A4E4E", tile: 1.4, rough: 0.55, bump: 0.02, m: 0.5 }} wall={{ kind: "steelplate", tint: "#5A6060", tile: 1.6, rough: 0.6, bump: 0.025, m: 0.45 }} ceil={{ kind: "steelplate", tint: "#3A3E3E", tile: 1.6 }} />
      {/* hazard stripes along the base of every wall + a floor drain with rust bloom */}
      {[[0, -D / 2 + 0.02, 0, W], [0, D / 2 - 0.02, Math.PI, W], [-W / 2 + 0.02, 0, Math.PI / 2, D], [W / 2 - 0.02, 0, -Math.PI / 2, D]].map(([x, z, ry, L], i) => (
        <Surf key={i} kind="hazard" tint="#D8B21A" size={[L as number, 0.22]} rep={[(L as number) / 0.5, 0.44]} p={[x as number, 0.13, z as number]} rot={[0, ry as number, 0]} rough={0.7} bump={0.005} />
      ))}
      <Cy p={[0.3, 0.004, 0.2]} r={0.14} h={0.008} c="#1A1A1A" m={0.6} />
      {Array.from({ length: 6 }).map((_, i) => <Bx key={i} p={[0.3 + (i - 2.5) * 0.04, 0.009, 0.2]} s={[0.012, 0.004, 0.24]} c="#3A3A3A" m={0.6} />)}
      <mesh position={[0.3, 0.003, 0.2]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.45, 24]} /><meshStandardMaterial color="#5A3A20" transparent opacity={0.35} roughness={0.9} /></mesh>
      {/* the caged lamp: wire cage, bulb, a hard cone of light that stutters */}
      <group position={[0, Hh - 0.2, 0]}>
        <Cy p={[0, 0.05, 0]} r={0.16} h={0.06} c="#2A2A2A" m={0.6} />
        <mesh position={[0, -0.1, 0]}><sphereGeometry args={[0.12, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#1A1A1A" wireframe /></mesh>
        <mesh position={[0, -0.06, 0]}><sphereGeometry args={[0.06, 14, 10]} /><meshStandardMaterial color="#F4F8F0" emissive="#E8F4E8" emissiveIntensity={2 * flick} /></mesh>
        <spotLight position={[0, -0.1, 0]} angle={0.85} penumbra={0.5} intensity={30 * flick} distance={8} color="#E0F0E4" castShadow />
      </group>
      {/* observation window (thick glass, red-lit control room behind), a camera, the wheel-locked door */}
      <group position={[0.6, 2.2, -D / 2 + 0.03]}>
        <mesh position={[0, 0, -0.01]}><planeGeometry args={[1.4, 0.6]} /><meshBasicMaterial color="#3A0A0A" /></mesh>
        <mesh position={[0, 0, 0.02]}><planeGeometry args={[1.4, 0.6]} /><meshPhysicalMaterial color="#C8E0E0" transparent opacity={0.18} roughness={0.05} /></mesh>
        <Bx p={[0, 0, 0.03]} s={[1.52, 0.72, 0.04]} c="#2A2E2E" m={0.6} r={0.4} />
        <Glow p={[0.4, -0.1, -0.05]} r={0.05} c="#FF3A2A" o={0.8} />
        <pointLight position={[0, 0, 0.6]} intensity={2} distance={3} color="#FF4A3A" />
      </group>
      <group position={[-1.95, 3.1, 1.9]} rotation={[0.5, 2.4, 0]}>
        <Bx p={[0, 0, 0]} s={[0.1, 0.08, 0.2]} c="#D8DCE0" m={0.4} r={0.4} />
        <Glow p={[0.035, 0.03, 0.1]} r={0.008} c="#FF2A2A" o={Math.floor(f / 20) % 2 ? 1 : 0.4} />
      </group>
      <group position={[W / 2 - 0.03, 0, 1.0]} rotation={[0, -Math.PI / 2, 0]}>
        <Bx p={[0, 1.1, 0]} s={[1.1, 2.2, 0.08]} c="#4A5050" m={0.6} r={0.4} />
        <mesh position={[0, 1.2, 0.08]} rotation={[0, 0, f * 0.0]}><torusGeometry args={[0.18, 0.02, 8, 24]} /><meshStandardMaterial color="#8A9090" metalness={0.8} roughness={0.35} /></mesh>
        {[0, 1, 2].map((k) => <Bx key={k} p={[0, 1.2, 0.09]} s={[0.36, 0.02, 0.02]} c="#8A9090" m={0.8} rot={[0, 0, (k * Math.PI) / 3]} />)}
        <mesh position={[0, 1.85, 0.05]}><planeGeometry args={[0.5, 0.22]} /><meshStandardMaterial map={warn} roughness={0.6} /></mesh>
      </group>
      <Motes f={f} n={40} seed={7} box={[[-1.2, 0.4, -1.2], [1.2, 3.2, 1.2]]} c="#E0F0E4" o={0.45} />
      <hemisphereLight args={["#3A4A4A", "#0A0A0A", 0.3 + 0.0 * lf + (shot === "G01" ? 0 : 0)]} />
    </group>
  );
};

// ---------------------------------------------------------------- CORRIDOR (the breach)
const drawSign = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#E8E4DA";
  g.fillRect(0, 0, 360, 120);
  g.fillStyle = "#1A1A1A";
  g.fillRect(0, 0, 360, 36);
  g.fillStyle = "#E8E4DA";
  g.font = "800 24px Inter, sans-serif";
  g.fillText("SITE-19  ·  WING C", 14, 26);
  g.fillStyle = "#B3171F";
  g.font = "800 34px Inter, sans-serif";
  g.fillText("EUCLID", 14, 82);
  g.fillStyle = "#1A1A1A";
  g.font = "700 20px Inter, sans-serif";
  g.fillText("CONTAINMENT · 096", 150, 82);
};
const Beacon: React.FC<{ p: V3; f: number; ph: number }> = ({ p, f, ph }) => {
  const a = f * 0.22 + ph;
  return (
    <group position={p}>
      <Cy p={[0, 0, 0]} r={0.06} h={0.1} c="#2A2A2A" m={0.5} />
      <Cy p={[0, 0.09, 0]} r={0.05} r2={0.045} h={0.1} c="#E81A1A" e="#FF2A1A" ei={1.2} o={0.85} />
      <spotLight position={[0, 0.09, 0]} target-position={[p[0] + Math.cos(a) * 3, p[1] - 1.2, p[2] + Math.sin(a) * 3]} angle={0.5} penumbra={0.4} intensity={22} distance={9} color="#FF2A1A" />
      <Glow p={[0, 0.09, 0]} r={0.16} c="#FF3A2A" o={0.35 + 0.25 * Math.max(0, Math.cos(a))} />
    </group>
  );
};
const Corridor: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const sign = useCanvas(360, 120, drawSign, "sign");
  const breach = at(shot, "G11") || shot === "G01";
  const tube = (i: number) => (breach && (Math.floor((f + i * 13) / 9) % 7 === 0) ? 0.25 : 1);
  const doorBurst = shot === "G12" ? (lf - len * 0.3) / 30 : -1;
  const chunks = doorBurst > 0 ? burst(doorBurst, { seed: 3, n: 22, origin: [0, 1.4, -5.2], dir: [0, 0.35, 1], speed: 6, spread: 1.4, size: [0.05, 0.16], floorY: 0 }) : [];
  const L = 12;
  const Wd = 3.0;
  const Hh = 3.0;
  return (
    <group>
      <color attach="background" args={["#030303"]} />
      <fog attach="fog" args={["#0A0606", 5, 16]} />
      <group position={[0, 0, -0.5]}>
        <Room w={Wd} d={L} h={Hh} floor={{ kind: "concrete", tint: "#5A5A56", tile: 1.4, rough: 0.6, bump: 0.015 }} wall={{ kind: "cinder", tint: "#7A8478", tile: 1.0, rough: 0.85 }} ceil={{ kind: "concrete", tint: "#3A3A38", tile: 1.4 }} />
        {/* hazard-striped floor edges */}
        {[-1, 1].map((sd) => <Surf key={sd} kind="hazard" tint="#D8B21A" size={[0.18, L]} rep={[0.36, L / 0.5]} p={[sd * (Wd / 2 - 0.12), 0.004, 0]} rot={[-Math.PI / 2, 0, 0]} rough={0.7} bump={0.004} />)}
        {/* overhead: three pipes, a cable tray, hanger rods */}
        {[[-0.9, 2.75, 0.09, "#6A5A3A"], [-0.65, 2.8, 0.06, "#3A5A6A"], [0.95, 2.72, 0.11, "#5A5E62"]].map(([x, y, r, c], i) => <Cy key={i} p={[x as number, y as number, 0]} r={r as number} h={L} c={c as string} m={0.6} rough={0.4} rot={[Math.PI / 2, 0, 0]} />)}
        <Bx p={[0.3, 2.85, 0]} s={[0.4, 0.04, L]} c="#4A4E52" m={0.6} r={0.4} />
        {Array.from({ length: 12 }).map((_, i) => <Cy key={`h${i}`} p={[0.3, 2.93, -L / 2 + 0.5 + i]} r={0.008} h={0.16} c="#3A3A3A" m={0.7} />)}
        {/* fluorescent tubes (they stutter in the breach) */}
        {Array.from({ length: 5 }).map((_, i) => (
          <group key={`t${i}`} position={[0, Hh - 0.08, -L / 2 + 1.5 + i * 2.4]}>
            <Bx p={[0, 0, 0]} s={[0.25, 0.06, 1.3]} c="#C8C8C2" m={0.3} r={0.5} />
            <Bx p={[0, -0.035, 0]} s={[0.12, 0.012, 1.2]} c="#EAF6F0" e="#EAF6F0" ei={1.5 * tube(i)} />
            <pointLight position={[0, -0.3, 0]} intensity={(breach ? 3.5 : 6) * tube(i)} distance={4} color="#E0EEE8" />
          </group>
        ))}
        {/* the site sign, wall junction boxes, a fire extinguisher cabinet */}
        <mesh position={[-Wd / 2 + 0.01, 1.7, 1.2]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.9, 0.3]} /><meshStandardMaterial map={sign} roughness={0.6} /></mesh>
        {[-2, 2.5].map((z) => <Bx key={z} p={[Wd / 2 - 0.04, 1.4, z]} s={[0.06, 0.3, 0.24]} c="#5A5E62" m={0.5} r={0.5} />)}
        <Bx p={[-Wd / 2 + 0.06, 1.0, -1.6]} s={[0.1, 0.6, 0.3]} c="#B3171F" r={0.4} />
      </group>
      {/* the blast door at the far end: buckled outward, a gap torn in it */}
      <group position={[0, 0, -6.4]}>
        {[-1, 1].map((sd) => (
          <group key={sd} position={[sd * 0.75, 1.4, 0]} rotation={[0, sd * (breach ? -0.25 : 0), breach ? sd * 0.04 : 0]}>
            <Bx p={[0, 0, 0]} s={[1.5, 2.8, 0.2]} c="#5A5E5A" m={0.6} r={0.45} />
            <Surf kind="hazard" tint="#D8B21A" size={[1.5, 0.2]} rep={[3, 0.4]} p={[0, -1.3, 0.11]} rot={[0, 0, 0]} />
          </group>
        ))}
        {breach ? <mesh position={[0, 1.4, -0.2]}><planeGeometry args={[0.5, 2.4]} /><meshBasicMaterial color="#1A0404" /></mesh> : null}
      </group>
      {chunks.map((c, i) => <mesh key={i} position={c.p} rotation={c.rot}><boxGeometry args={[c.s, c.s * 0.5, c.s * 0.8]} /><meshStandardMaterial color="#6A6E6A" metalness={0.5} roughness={0.5} /></mesh>)}
      {/* debris + spent casings on the floor once it has broken out */}
      {breach ? Array.from({ length: 30 }).map((_, i) => <Bx key={`d${i}`} p={[(Math.sin(i * 7.1) * 0.5) * 2.4, 0.01, -5 + (Math.sin(i * 3.3) * 0.5 + 0.5) * 7]} s={[0.05 + (i % 3) * 0.03, 0.02, 0.04 + (i % 2) * 0.04]} c={i % 4 ? "#5A5A56" : "#C8A040"} r={0.6} m={i % 4 ? 0.1 : 0.8} rot={[0, i, 0]} />) : null}
      {breach ? (
        <>
          <Beacon p={[-1.3, 2.6, 1.2]} f={f} ph={0} />
          <Beacon p={[1.3, 2.6, -2.2]} f={f} ph={2} />
        </>
      ) : null}
      <Mist f={f} n={16} seed={9} box={[[-1.3, 0.1, -5], [1.3, 1.4, 4]]} vel={[0.02, 0.03, 0.06]} r={0.8} c={breach ? "#5A2A2A" : "#4A4E52"} o={0.25} />
      <hemisphereLight args={[breach ? "#4A2A2A" : "#3A4448", "#080606", 0.35]} />
    </group>
  );
};

// ---------------------------------------------------------------- ARCHIVE (the photograph)
const drawPhoto = (g: CanvasRenderingContext2D) => {
  // an old print: a pale shape in the dark of a corridor; the face area hidden under a black redaction bar
  g.fillStyle = "#1A1A1A";
  g.fillRect(0, 0, 300, 220);
  const gr = g.createRadialGradient(150, 110, 10, 150, 110, 120);
  gr.addColorStop(0, "#9A9A94");
  gr.addColorStop(1, "#1A1A1A");
  g.fillStyle = gr;
  g.fillRect(0, 0, 300, 220);
  g.fillStyle = "#D8D4CC";
  g.filter = "blur(3px)";
  g.beginPath();
  g.ellipse(150, 70, 34, 42, 0, 0, Math.PI * 2);
  g.fill();
  g.fillRect(118, 108, 64, 112);
  g.filter = "none";
  g.fillStyle = "#050505";
  g.fillRect(96, 46, 108, 50);
  for (let i = 0; i < 600; i++) {
    g.fillStyle = `rgba(255,255,255,${hash(i) * 0.06})`;
    g.fillRect((i * 37) % 300, (i * 53) % 220, 2, 2);
  }
  g.strokeStyle = "#F4F2EA";
  g.lineWidth = 12;
  g.strokeRect(0, 0, 300, 220);
};
const drawFolder = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#C8A868";
  g.fillRect(0, 0, 300, 220);
  g.fillStyle = "#1A1A1A";
  g.font = "800 30px Inter, sans-serif";
  g.fillText("SCP-096", 20, 50);
  g.fillStyle = "#B3171F";
  g.fillRect(20, 70, 160, 34);
  g.fillStyle = "#FFFFFF";
  g.font = "800 22px Inter, sans-serif";
  g.fillText("LEVEL 4 ONLY", 28, 95);
  g.fillStyle = "rgba(30,30,30,0.7)";
  for (let r = 0; r < 5; r++) g.fillRect(20, 130 + r * 16, 240 - r * 20, 6);
};
const Archive: React.FC<SetProps> = ({ shot, lf, f }) => {
  const folder = useCanvas(300, 220, drawFolder, "folder");
  const photo = useCanvas(300, 220, drawPhoto, "photo096");
  // G09: a camera flash pops off the photograph (the shutter)
  const flash = shot === "G09" && lf >= 6 && lf < 12 ? Math.exp(-(lf - 6) * 0.7) : 0;
  return (
    <group>
      <color attach="background" args={["#050505"]} />
      <Room w={4} d={4} h={2.6} floor={{ kind: "lino", tint: "#8A8A84", tile: 0.9, rough: 0.6 }} wall={{ kind: "drywall", tint: "#6A6E6A", tile: 1.0 }} ceil={{ kind: "ceiling", tint: "#8A8A86", tile: 0.6 }} />
      {/* steel desk, an anglepoise lamp (the only light), the open file, a monitor, a mug, filing cabinets */}
      <Bx p={[0, 0.76, -0.1]} s={[1.5, 0.05, 0.7]} c="#5A5E62" m={0.5} r={0.45} />
      <Bx p={[0.55, 0.38, -0.1]} s={[0.4, 0.74, 0.66]} c="#4A4E52" m={0.5} r={0.5} />
      {[0.2, 0.42, 0.62].map((y) => <Bx key={y} p={[0.55, y, 0.235]} s={[0.36, 0.16, 0.01]} c="#3A3E42" m={0.5} r={0.5} />)}
      <Bx p={[-0.72, 0.38, -0.1]} s={[0.05, 0.74, 0.66]} c="#4A4E52" m={0.5} />
      <mesh position={[-0.35, 0.788, -0.05]} rotation={[-Math.PI / 2, 0, 0.1]}><planeGeometry args={[0.32, 0.23]} /><meshStandardMaterial map={folder} roughness={0.8} /></mesh>
      <group position={[0.45, 0.785, -0.32]}>
        <Bx p={[0, 0.2, 0]} s={[0.5, 0.32, 0.03]} c="#14161A" r={0.3} />
        <Screen p={[0, 0.2, 0.017]} w={0.46} h={0.28} glow={0.6} draw={(g, W, H) => {
          g.fillStyle = "#0A1210";
          g.fillRect(0, 0, W, H);
          g.fillStyle = "#4ADA8A";
          g.font = `700 ${Math.round(H * 0.1)}px "Space Mono", monospace`;
          ["> SCP-096", "> CLASS: EUCLID", "> SUBJECT IS DOCILE", "> DO NOT VIEW FACE"].forEach((t, i) => g.fillText(t, 10, H * (0.2 + i * 0.18)));
          if (Math.floor(f / 15) % 2) g.fillRect(10, H * 0.86, 12, H * 0.06);
        }} />
        <Bx p={[0, 0.03, 0.02]} s={[0.08, 0.06, 0.06]} c="#14161A" r={0.3} />
      </group>
      <Cy p={[-0.6, 0.83, 0.12]} r={0.04} r2={0.035} h={0.1} c="#E8E4DA" rough={0.4} />
      <Steam f={f} p={[-0.6, 0.88, 0.12]} seed={2} n={5} o={0.22} />
      {/* a second print of the photograph on the desk, redaction bar over the face */}
      <mesh position={[0.05, 0.789, 0.08]} rotation={[-Math.PI / 2, 0, -0.2]}><planeGeometry args={[0.18, 0.13]} /><meshStandardMaterial map={photo} roughness={0.5} /></mesh>
      <Chair p={[0, 0, 0.55]} ry={Math.PI} c="#2A2E34" />
      <group position={[-0.6, 0.785, -0.32]}>
        <Cy p={[0, 0.01, 0]} r={0.07} h={0.02} c="#1A1A1A" m={0.6} />
        <Cy p={[0.05, 0.2, 0]} r={0.008} h={0.38} c="#2A2A2A" m={0.6} rot={[0, 0, -0.25]} />
        <group position={[0.18, 0.36, 0.1]} rotation={[0.7, 0, -0.6]}>
          <Cy p={[0, 0, 0]} r={0.04} r2={0.08} h={0.1} c="#2A2A2A" m={0.5} />
          <Glow p={[0, -0.05, 0]} r={0.025} c="#FFF0D0" o={1} />
        </group>
        <spotLight position={[0.18, 0.36, 0.1]} angle={0.7} penumbra={0.5} intensity={14} distance={3} color="#FFE8C0" castShadow />
      </group>
      {[-1.5, -1.0].map((x) => <Bx key={x} p={[x, 0.66, -1.6]} s={[0.46, 1.32, 0.6]} c="#5A5E62" m={0.5} r={0.4} />)}
      {flash > 0 ? <pointLight position={[0.2, 1.4, 0.8]} intensity={60 * flash} distance={5} color="#FFFFFF" /> : null}
      <hemisphereLight args={["#3A3E42", "#0A0A08", 0.3]} />
    </group>
  );
};

// ---------------------------------------------------------------- RADAR (Daredevil's world)
const RADAR = "#4A8AFF";
const Edges: React.FC<{ p: V3; s: V3; c?: string; o?: number }> = ({ p, s, c = RADAR, o = 0.7 }) => {
  const [sx, sy, sz] = s;
  const geo = useMemo(() => new EdgesGeometry(new BoxGeometry(sx, sy, sz)), [sx, sy, sz]);
  return (
    <lineSegments position={p} geometry={geo}>
      <lineBasicMaterial color={c} transparent opacity={o} />
    </lineSegments>
  );
};
// a sound ripple: rings of light spreading from a source on the floor (and up the walls), fading as they travel
const Ripple: React.FC<{ p: V3; t: number; period?: number; n?: number; speed?: number; c?: string; amp?: number }> = ({ p, t, period = 0.9, n = 3, speed = 2.2, c = RADAR, amp = 1 }) => (
  <group position={p}>
    {Array.from({ length: n }).map((_, k) => {
      const age = (t + (k * period) / n) % period;
      const r = 0.05 + age * speed;
      const o = Math.max(0, 1 - age / period) * 0.8 * amp;
      return (
        <mesh key={k} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r, r + 0.025 * (1 + amp), 64]} />
          <meshBasicMaterial color={c} transparent opacity={o} blending={AdditiveBlending} depthWrite={false} side={2} />
        </mesh>
      );
    })}
  </group>
);
// a face rebuilt from contour rings, bottom to top; the 096 version is long, its mouth a gaping hole
const ContourFace: React.FC<{ k: number; scp: boolean }> = ({ k, scp }) => {
  const N = 26;
  const H = scp ? 0.5 : 0.36;
  return (
    <group>
      {Array.from({ length: N }).map((_, i) => {
        const v = i / (N - 1);
        if (v > k) return null;
        const y = (v - 0.5) * H;
        const rx = Math.sin(Math.PI * (0.08 + v * 0.86)) * (scp ? 0.15 : 0.13);
        const rz = rx * 0.85;
        const mouth = scp ? v > 0.12 && v < 0.42 : v > 0.25 && v < 0.3;
        const eyes = v > (scp ? 0.55 : 0.55) && v < (scp ? 0.68 : 0.66);
        const fresh = Math.max(0, 1 - (k - v) * 6);
        return (
          <group key={i} position={[0, y, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[1, rz / rx, 1]}>
              <ringGeometry args={[rx - 0.006, rx, 64, 1, mouth ? Math.PI * 0.62 : eyes ? Math.PI * 0.72 : 0, mouth ? Math.PI * 1.76 : eyes ? Math.PI * 1.56 : Math.PI * 2]} />
              <meshBasicMaterial color={fresh > 0.2 ? "#E8F2FF" : "#7AB0FF"} transparent opacity={0.85 + 0.15 * fresh} blending={AdditiveBlending} depthWrite={false} side={2} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
const RADAR_SRC: Record<string, { p: V3; amp: number; period: number }[]> = {
  G23: [{ p: [0, 0.02, -1.6], amp: 0.6, period: 1.2 }, { p: [1.2, 0.02, -0.3], amp: 0.5, period: 1.0 }],
  G24: [{ p: [0.35, 0.02, -1.3], amp: 1, period: 0.5 }],
  G25: [{ p: [1.2, 1.2, -0.3], amp: 0.8, period: 0.8 }],
  G26: [{ p: [0, 1.0, -1.6], amp: 1, period: 0.7 }],
  G28: [{ p: [0, 1.8, -1.6], amp: 2.2, period: 0.35 }],
  G29: [{ p: [0, 1.8, -1.6], amp: 2.4, period: 0.3 }],
  G30: [{ p: [0, 1.8, -1.6], amp: 2.4, period: 0.25 }],
  G38: [{ p: [0, 0.02, 0.6], amp: 0.4, period: 1.6 }],
  G40: [{ p: [0, 1.6, 1.2], amp: 0.5, period: 1.0 }],
  G41: [{ p: [0, 1.6, 1.2], amp: 0.6, period: 0.9 }],
};
const Radar: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const t = f / 30;
  const noise = shot === "G29" || shot === "G30";
  const faceK = shot === "G39" ? clamp01(lf / (len * 0.85)) : shot === "G42" ? clamp01(lf / len) * 0.82 : -1;
  return (
    <group>
      <color attach="background" args={["#000208"]} />
      <fog attach="fog" args={["#000208", 3, 10]} />
      {/* the corridor as outlines: floor grid, walls, ceiling pipes, the blast door */}
      {Array.from({ length: 13 }).map((_, i) => <Edges key={`x${i}`} p={[0, 0, -5 + i * 0.8]} s={[3, 0.001, 0.001]} o={0.25} />)}
      {Array.from({ length: 5 }).map((_, i) => <Edges key={`z${i}`} p={[-1.5 + i * 0.75, 0, -0.2]} s={[0.001, 0.001, 9.6]} o={0.25} />)}
      <Edges p={[0, 1.5, -0.2]} s={[3, 3, 9.6]} o={0.35} />
      {[-0.9, -0.65, 0.95].map((x, i) => <Edges key={`p${i}`} p={[x, 2.75, -0.2]} s={[0.12, 0.12, 9.6]} o={0.3} />)}
      <Edges p={[0, 1.4, -4.9]} s={[1.5, 2.8, 0.2]} o={0.5} />
      {(RADAR_SRC[shot] ?? []).map((r, i) => <Ripple key={i} p={r.p} t={t + i * 0.3} amp={r.amp} period={r.period} n={noise ? 6 : 3} speed={noise ? 4.5 : 2.2} c={noise ? "#FFFFFF" : RADAR} />)}
      {faceK >= 0 ? (
        <group position={[0, 1.5, -0.6]}>
          <ContourFace k={faceK} scp={shot === "G42"} />
        </group>
      ) : null}
      {noise ? Array.from({ length: 40 }).map((_, i) => <Edges key={`n${i}`} p={[Math.sin(i * 12.9 + f) * 1.4, 0.2 + Math.abs(Math.sin(i * 3.7 + f * 0.7)) * 2.6, -2 + Math.sin(i * 5.1 + f * 1.3) * 2]} s={[0.4 + (i % 3) * 0.2, 0.01, 0.01]} c="#FFFFFF" o={0.6} />) : null}
      <pointLight position={[0, 2.4, 1.5]} intensity={6} distance={7} color="#4A8AFF" />
      <pointLight position={[0, 1.2, -2]} intensity={4} distance={6} color="#2A5AE8" />
      <hemisphereLight args={["#1A3A8A", "#000000", 0.6]} />
    </group>
  );
};

export const SET_VIEWS: Record<string, React.FC<SetProps>> = { cell: Cell, corridor: Corridor, archive: Archive, radar: Radar };
export const SET_LIGHT: Record<string, { k: number; rim: string; bg: string; fill?: number }> = {
  cell: { k: 0.45, rim: "#C8E0D8", bg: "#030404", fill: 0.18 },
  corridor: { k: 0.4, rim: "#FF5A4A", bg: "#030303", fill: 0.16 },
  archive: { k: 0.35, rim: "#FFE0B0", bg: "#050505", fill: 0.14 },
  radar: { k: 0.2, rim: "#6AA8FF", bg: "#000208", fill: 0.3 },
};
