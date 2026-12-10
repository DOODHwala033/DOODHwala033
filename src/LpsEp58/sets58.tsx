// EP58 sets, fully dressed. Two worlds (the story): Hannibal's world is warm candlelight and elegance; Columbo's world is
// flat grey daylight and rain. The little grey man never enters the warm world. Busy, colourful, readable (reference:
// Polystick, "Could Patrick Jane Catch Jeff the Killer?": dense props, floor clutter, background people, bright frames).
//  dining — Hannibal's dining room: herringbone parquet, burgundy damask over oak wainscot, coffered ceiling, the long
//           table (white cloth, ten place settings, beautiful plates, crystal, silver cloches, rose petals), three
//           candelabras that burn down across the wait, a lit chandelier, the fire, paintings, sideboard with decanters,
//           the writing desk (the invitation, the replies), rain on the tall windows; police light at the end
//  street — Columbo's world: grey overcast rain, wet asphalt + puddles with rings, the kerb and sidewalk, a brick block,
//           Hannibal's townhouse with warm windows, a street lamp, mailbox, hydrant, newspaper box, Columbo's old car;
//           police cars with light bars at the end
//  porch  — a guest's house (different guests, different nights): clapboard siding, porch + columns + steps, the front
//           door with a porch light, picket fence, lawn, hedges, mailbox; colour and day/night change per shot
//  office — Columbo's desk in the squad room: lino floor, green-grey walls, desks, typewriter, the letters, an ashtray
//           with the cigar, coffee, a desk lamp, the corkboard of guest statements with string, filing cabinets, blinds
//  cell   — the prison visiting room: concrete, a glass partition with a counter and intercom handsets, one empty
//           visitor chair, harsh flat fluorescent light
import { AdditiveBlending, DoubleSide } from "three";
import type { Anchor, SetProps } from "../LpsEp03/sets";
import { Screen } from "../LpsEp02/sets";
import { useCanvas, useSurface, type Surface } from "../Lps/textures";
import { clamp01 } from "../Lps/physkit";

type V3 = [number, number, number];
// table: along z, head (Hannibal) at -z by the fire, the far chair (Columbo's, empty) at +z
const SEATS: { id: string; p: V3; yaw: number }[] = [
  { id: "d.g1", p: [-0.82, 0, -1.3], yaw: 90 },
  { id: "d.g2", p: [0.82, 0, -1.3], yaw: -90 },
  { id: "d.g3", p: [-0.82, 0, -0.2], yaw: 90 },
  { id: "d.g4", p: [0.82, 0, -0.2], yaw: -90 },
  { id: "d.g5", p: [-0.82, 0, 0.9], yaw: 90 },
  { id: "d.g6", p: [0.82, 0, 0.9], yaw: -90 },
];
export const ANCHORS: Record<string, Anchor> = {
  "d.center": { p: [0, 1.2, 0], yaw: 0 },
  "d.host": { p: [0, 0, -2.45], yaw: 0 },
  "d.hostStand": { p: [0, 0, -2.75], yaw: 0 },
  "d.serve": { p: [-0.55, 0, -1.85], yaw: 60 },
  "d.far": { p: [0, 0, 2.45], yaw: 180 },
  "d.prep": { p: [0.5, 0, 2.05], yaw: -110 },
  "d.farChair": { p: [0, 0.75, 2.45], yaw: 180 },
  "d.plate": { p: [0, 0.8, -1.98], yaw: 0 },
  "d.guestPlate": { p: [-0.42, 0.8, -0.2], yaw: 90 },
  "d.candle": { p: [-0.48, 1.0, -0.92], yaw: 0 },
  "d.letter": { p: [0.3, 0.79, -1.95], yaw: 0 },
  "d.writer": { p: [-2.5, 0, -1.55], yaw: 180 },
  "d.desk": { p: [-2.5, 0.8, -2.05], yaw: 0 },
  "d.card": { p: [-2.5, 0.8, -2.05], yaw: 0 },
  "d.clock": { p: [2.96, 1.95, -3.0], yaw: -34 },
  "d.door": { p: [2.55, 0, 1.6], yaw: -90 },
  "d.cop1": { p: [2.3, 0, 1.25], yaw: -90 },
  "d.cop2": { p: [2.65, 0, 1.75], yaw: -100 },
  "d.cop3": { p: [2.45, 0, 2.2], yaw: -110 },
  ...Object.fromEntries(SEATS.map((s) => [s.id, { p: s.p, yaw: s.yaw }])),
  // street: the road runs along x; the sidewalk is nearest the camera (+z); Hannibal's townhouse behind (-z)
  "st.center": { p: [0, 1.4, 0], yaw: 0 },
  "st.col": { p: [0.2, 0, 1.0], yaw: 0 },
  "st.colOut": { p: [-0.9, 0, 1.2], yaw: 20 },
  "st.walk": { p: [-1.65, 0, 1.1], yaw: 90 },
  "st.house": { p: [0, 1.6, -3.2], yaw: 0 },
  "st.ped1": { p: [2.2, 0, 1.6], yaw: -90 },
  "st.ped2": { p: [-3.0, 0, 1.9], yaw: 90 },
  "st.cop": { p: [1.6, 0, -0.6], yaw: 200 },
  // porch: the house at -z, porch deck at 0.45 m; the guest in the doorway, Columbo on the porch
  "p.center": { p: [0, 1.4, 0], yaw: 0 },
  "p.guest": { p: [0, 0.45, -1.65], yaw: 0 },
  "p.col": { p: [0.55, 0.45, -0.85], yaw: 205 },
  "p.door": { p: [0, 1.5, -1.95], yaw: 0 },
  // office: Columbo's desk against the back wall, the corkboard above
  "o.center": { p: [0, 1.3, 0], yaw: 0 },
  "o.col": { p: [0, 0, -0.35], yaw: 180 },
  "o.board": { p: [0.25, 0, -1.15], yaw: 180 },
  "o.letters": { p: [0.05, 0.79, -0.85], yaw: 0 },
  "o.corkboard": { p: [0, 1.65, -1.92], yaw: 0 },
  "o.cop1": { p: [-2.0, 0, 0.3], yaw: 130 },
  "o.cop2": { p: [2.1, 0, 0.6], yaw: -150 },
  // cell: glass partition at z = 0; Hannibal behind it (-z) facing the glass; the empty visitor chair in front
  "c.center": { p: [0, 1.2, 0], yaw: 0 },
  "c.han": { p: [0, 0, -0.9], yaw: 0 },
  "c.chair": { p: [0, 0.6, 0.95], yaw: 180 },
  "c.glass": { p: [0, 1.2, 0], yaw: 0 },
};
export const ORDER = Array.from({ length: 48 }, (_, i) => `H${String(i + 1).padStart(2, "0")}`);
export const at = (shot: string, from: string) => ORDER.indexOf(shot) >= ORDER.indexOf(from);
const idx = (shot: string) => ORDER.indexOf(shot);

// ---------------------------------------------------------------- primitives (shared LPS set kit)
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

// ---------------------------------------------------------------- shared props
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
// live fire: layered flame cones that lick and flicker (a sum of incommensurate sines), embers rising, a flickering light
const Fire: React.FC<{ f: number; p: V3; s?: number; low?: number }> = ({ f, p, s = 1, low = 0 }) => {
  const k = 1 - low * 0.75;
  const flick = 0.82 + 0.1 * Math.sin(f * 0.71) + 0.08 * Math.sin(f * 1.93 + 1) + 0.05 * Math.sin(f * 3.1);
  return (
    <group position={p} scale={[s, s * k, s]}>
      {/* logs */}
      {[-0.12, 0.12].map((x, i) => <Cy key={x} p={[x, 0.05, 0]} r={0.05} h={0.5} c="#2A1A10" rot={[0, i ? 0.4 : -0.4, Math.PI / 2]} rough={0.9} />)}
      <Glow p={[0, 0.06, 0]} r={0.2} c="#FF5A10" o={0.35 * k} s={[1.6, 0.5, 1]} />
      {Array.from({ length: 9 }).map((_, i) => {
        const x = (i - 4) * 0.045;
        const hgt = (0.22 + 0.16 * Math.abs(Math.sin(f * (0.23 + i * 0.07) + i * 1.7))) * (1 - Math.abs(i - 4) * 0.08);
        const sway = Math.sin(f * 0.31 + i) * 0.04;
        return (
          <group key={i}>
            <mesh position={[x + sway * 0.5, 0.08 + hgt / 2, (i % 3 - 1) * 0.04]} rotation={[0, 0, sway]}>
              <coneGeometry args={[0.05, hgt, 8]} />
              <meshBasicMaterial color={i % 2 ? "#FF8A20" : "#FFB040"} transparent opacity={0.75} blending={AdditiveBlending} depthWrite={false} />
            </mesh>
            <mesh position={[x + sway * 0.5, 0.06 + hgt * 0.3, (i % 3 - 1) * 0.04]}>
              <coneGeometry args={[0.025, hgt * 0.5, 6]} />
              <meshBasicMaterial color="#FFF0B0" transparent opacity={0.8} blending={AdditiveBlending} depthWrite={false} />
            </mesh>
          </group>
        );
      })}
      {Array.from({ length: 8 }).map((_, i) => {
        const age = ((f * 0.9 + i * 11) % 60) / 60;
        return <Glow key={`e${i}`} p={[Math.sin(i * 2.1 + age * 6) * 0.12, 0.15 + age * 0.7, Math.cos(i * 1.3) * 0.06]} r={0.008} c="#FFB060" o={(1 - age) * k} />;
      })}
      <pointLight position={[0, 0.35, 0.5]} intensity={9 * flick * k} distance={6} color="#FF9A40" castShadow />
    </group>
  );
};
// a framed oil painting (canvas), with gilt frame
const drawPortrait = (g: CanvasRenderingContext2D) => {
  const gr = g.createLinearGradient(0, 0, 0, 300);
  gr.addColorStop(0, "#3A2A1A");
  gr.addColorStop(1, "#140C08");
  g.fillStyle = gr;
  g.fillRect(0, 0, 240, 300);
  g.fillStyle = "#C8A078";
  g.beginPath();
  g.ellipse(120, 120, 46, 58, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#1A1410";
  g.beginPath();
  g.moveTo(40, 300);
  g.quadraticCurveTo(120, 160, 200, 300);
  g.fill();
  g.fillStyle = "#2A1E14";
  g.beginPath();
  g.ellipse(120, 82, 50, 26, 0, Math.PI, 0);
  g.fill();
  g.fillStyle = "rgba(255,220,160,0.08)";
  g.fillRect(0, 0, 240, 300);
};
const Painting: React.FC<{ p: V3; ry?: number; w: number; h: number }> = ({ p, ry = 0, w, h }) => {
  const tex = useCanvas(240, 300, drawPortrait, "portrait");
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Bx p={[0, 0, -0.02]} s={[w + 0.12, h + 0.12, 0.05]} c="#8A6A2A" m={0.7} r={0.35} />
      <mesh position={[0, 0, 0.008]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} roughness={0.6} /></mesh>
      <pointLight position={[0, h / 2 + 0.15, 0.3]} intensity={0.8} distance={1.4} color="#FFD8A0" />
      <Bx p={[0, h / 2 + 0.1, 0.06]} s={[0.24, 0.03, 0.04]} c="#C9A84A" m={0.9} r={0.3} />
    </group>
  );
};
// Persian rug: medallion, borders, fringe
const drawRug = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#5A1416";
  g.fillRect(0, 0, 512, 340);
  g.strokeStyle = "#C9A060";
  g.lineWidth = 10;
  g.strokeRect(14, 14, 484, 312);
  g.strokeStyle = "#1E2A4A";
  g.lineWidth = 18;
  g.strokeRect(34, 34, 444, 272);
  g.fillStyle = "#1E2A4A";
  g.beginPath();
  g.ellipse(256, 170, 110, 76, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#C9A060";
  g.beginPath();
  g.ellipse(256, 170, 60, 40, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#8A2A22";
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.beginPath();
    g.ellipse(256 + Math.cos(a) * 88, 170 + Math.sin(a) * 60, 10, 6, a, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = `rgba(0,0,0,${hash(i) * 0.12})`;
    g.fillRect(hash(i * 3.1) * 512, hash(i * 7.3) * 340, 2, 2);
  }
};
// rain running down a window pane (redrawn each frame: drops slide, streak, merge)
const drawRain = (f: number, flash: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, `rgb(${18 + flash * 150},${26 + flash * 150},${44 + flash * 170})`);
  gr.addColorStop(1, `rgb(${8 + flash * 80},${12 + flash * 80},${22 + flash * 100})`);
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  // distant Gotham skyline + a few lit windows
  g.fillStyle = "#06080E";
  for (let i = 0; i < 14; i++) {
    const x = (i / 14) * W;
    const h = H * (0.25 + hash(i * 3.3) * 0.35);
    g.fillRect(x, H - h, W / 14 - 4, h);
  }
  for (let i = 0; i < 60; i++) {
    g.fillStyle = hash(i) > 0.4 ? "rgba(255,200,120,0.55)" : "rgba(160,200,255,0.4)";
    g.fillRect(hash(i * 2.7) * W, H * 0.45 + hash(i * 5.1) * H * 0.5, 3, 4);
  }
  for (let i = 0; i < 80; i++) {
    const x = hash(i * 1.37) * W;
    const sp = 2 + hash(i * 2.9) * 6;
    const y = ((hash(i * 4.1) * H + f * sp) % (H + 40)) - 20;
    g.strokeStyle = `rgba(200,220,255,${0.25 + hash(i) * 0.3})`;
    g.lineWidth = 1 + hash(i * 3) * 1.5;
    g.beginPath();
    g.moveTo(x, y - 10 - sp * 3);
    g.lineTo(x + Math.sin(i + y * 0.02) * 2, y);
    g.stroke();
    g.fillStyle = "rgba(220,235,255,0.55)";
    g.beginPath();
    g.arc(x, y, 1.5 + hash(i * 5) * 1.5, 0, Math.PI * 2);
    g.fill();
  }
};
// the antique cradle telephone: Bakelite base, rotary dial with finger holes, cradle prongs, handset (unless lifted)
const drawClock = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#EDE4CC";
  g.beginPath();
  g.arc(128, 128, 124, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#3A2A1A";
  g.lineWidth = 6;
  g.stroke();
  g.fillStyle = "#2A1E14";
  g.font = "700 26px Georgia, serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  const R = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  R.forEach((r, i) => {
    const a = (i / 12) * Math.PI * 2;
    g.fillText(r, 128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96);
  });
};
// tall-case clock: carved case, glass door, a swinging brass pendulum, hands at (h, m)
const GrandfatherClock: React.FC<{ p: V3; ry?: number; f: number; hh: number; mm: number }> = ({ p, ry = 0, f, hh, mm }) => {
  const face = useCanvas(256, 256, drawClock, "gclock");
  const sw = Math.sin(f * 0.21) * 0.22;
  const ha = -((hh % 12) / 12 + mm / 720) * Math.PI * 2;
  const ma = -(mm / 60) * Math.PI * 2;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Bx p={[0, 1.0, 0]} s={[0.52, 2.0, 0.32]} c="#3A2212" r={0.45} />
      <Bx p={[0, 2.12, 0]} s={[0.6, 0.28, 0.36]} c="#3A2212" r={0.45} />
      <Bx p={[0, 2.3, 0]} s={[0.66, 0.06, 0.4]} c="#2A180C" r={0.45} />
      <mesh position={[0, 1.95, 0.165]}><circleGeometry args={[0.2, 32]} /><meshStandardMaterial map={face} roughness={0.5} /></mesh>
      <Bx p={[0, 1.95 + 0.05 * Math.cos(ha), 0.172]} s={[0.012, 0.11, 0.004]} c="#1A1410" rot={[0, 0, ha]} />
      <group position={[0, 1.95, 0.175]} rotation={[0, 0, ma]}><Bx p={[0, 0.07, 0]} s={[0.008, 0.15, 0.004]} c="#1A1410" /></group>
      {/* glass door + pendulum */}
      <mesh position={[0, 1.0, 0.162]}><planeGeometry args={[0.36, 1.1]} /><meshPhysicalMaterial color="#C8D8E0" transparent opacity={0.18} roughness={0.05} /></mesh>
      <group position={[0, 1.5, 0.08]} rotation={[0, 0, sw]}>
        <Bx p={[0, -0.38, 0]} s={[0.012, 0.76, 0.006]} c="#C9A84A" m={0.9} r={0.25} />
        <Cy p={[0, -0.8, 0]} r={0.08} h={0.015} c="#D8B858" m={0.95} rough={0.2} rot={[Math.PI / 2, 0, 0]} />
      </group>
    </group>
  );
};
// ---------------------------------------------------------------- DINING (Hannibal's world: warm, elegant, calm)
// a place setting: gold charger, white plate, the dish (a seared medallion, a dark cherry sauce, green garnish, a herb
// sprig), silver cutlery, a red-wine glass, a folded napkin. `eaten` leaves crumbs and a smear (the guests' plates)
const Setting: React.FC<{ p: V3; ry: number; eaten?: number; seed: number }> = ({ p, ry, eaten = 0, seed }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cy p={[0, 0.006, 0]} r={0.15} h={0.008} c="#C9A84A" m={0.85} rough={0.3} />
    <Cy p={[0, 0.014, 0]} r={0.125} h={0.01} c="#F6F4EE" rough={0.25} />
    <Cy p={[0, 0.02, 0]} r={0.085} h={0.002} c="#F0ECE2" rough={0.2} />
    {eaten < 0.95 ? (
      <group scale={[1 - eaten * 0.6, 1, 1 - eaten * 0.6]}>
        <Cy p={[0.0, 0.03, 0.0]} r={0.045} h={0.022} c="#6A3420" rough={0.6} />
        <Cy p={[0.0, 0.042, 0.0]} r={0.04} h={0.003} c="#8A4A2A" rough={0.5} />
        <Cy p={[0.035, 0.022, 0.03]} r={0.03} h={0.003} c="#5A0E1A" rough={0.15} />
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[-0.04 + i * 0.012, 0.035, -0.035 + (i % 2) * 0.008]}><sphereGeometry args={[0.009, 8, 6]} /><meshStandardMaterial color={i % 2 ? "#3A7A2A" : "#5A9A3A"} roughness={0.7} /></mesh>
        ))}
        <Bx p={[0.0, 0.058, 0.005]} s={[0.035, 0.004, 0.01]} c="#4A8A2A" rot={[0, 0.6, 0]} />
      </group>
    ) : null}
    {eaten > 0 ? Array.from({ length: 5 }).map((_, i) => <Bx key={i} p={[(hash(seed + i) - 0.5) * 0.12, 0.022, (hash(seed + i * 3) - 0.5) * 0.12]} s={[0.006, 0.004, 0.005]} c="#7A4A2A" />) : null}
    {/* cutlery */}
    <Bx p={[-0.17, 0.004, 0]} s={[0.012, 0.004, 0.18]} c="#D8DCE0" m={0.9} r={0.2} />
    <Bx p={[-0.195, 0.004, 0]} s={[0.012, 0.004, 0.17]} c="#D8DCE0" m={0.9} r={0.2} />
    <Bx p={[0.17, 0.004, 0]} s={[0.014, 0.004, 0.19]} c="#D8DCE0" m={0.9} r={0.2} />
    <Bx p={[0.195, 0.004, 0.01]} s={[0.012, 0.004, 0.16]} c="#D8DCE0" m={0.9} r={0.2} />
    {/* wine glass (half full) + water glass */}
    <group position={[0.16, 0, -0.14]}>
      <Cy p={[0, 0.003, 0]} r={0.03} h={0.004} c="#EEF6FA" rough={0.05} o={0.5} />
      <Cy p={[0, 0.05, 0]} r={0.004} h={0.09} c="#EEF6FA" rough={0.05} o={0.6} />
      <mesh position={[0, 0.13, 0]}><sphereGeometry args={[0.04, 16, 10, 0, Math.PI * 2, Math.PI * 0.18, Math.PI * 0.82]} /><meshStandardMaterial color="#F4FAFF" transparent opacity={0.25} roughness={0.03} side={DoubleSide} /></mesh>
      <mesh position={[0, 0.12, 0]}><sphereGeometry args={[0.034, 14, 8, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45]} /><meshStandardMaterial color="#5A0A14" roughness={0.12} /></mesh>
    </group>
    <Cy p={[0.07, 0.05, -0.17]} r={0.028} r2={0.024} h={0.1} c="#EEF6FA" rough={0.05} o={0.3} />
    {/* folded napkin */}
    <Bx p={[-0.12, 0.012, -0.13]} s={[0.07, 0.02, 0.1]} c="#F4EFE4" rot={[0, 0.3, 0]} r={0.9} />
  </group>
);
// a five-arm silver candelabra; `burn` 0..1 melts the candles down (wax drips grow), each flame flickers
const Candelabra: React.FC<{ p: V3; f: number; burn: number; seed: number; light?: number }> = ({ p, f, burn, seed, light = 1 }) => {
  const h = 0.2 * (1 - burn * 0.85);
  const arms: [number, number][] = [[0, 0.36], [-0.12, 0.3], [0.12, 0.3], [-0.2, 0.25], [0.2, 0.25]];
  const flick = 0.85 + 0.1 * Math.sin(f * 0.9 + seed) + 0.06 * Math.sin(f * 2.3 + seed * 2);
  return (
    <group position={p}>
      <Cy p={[0, 0.015, 0]} r={0.08} r2={0.09} h={0.03} c="#D8DCE0" m={0.9} rough={0.2} />
      <Cy p={[0, 0.17, 0]} r={0.014} h={0.3} c="#D8DCE0" m={0.9} rough={0.2} />
      <mesh position={[0, 0.25, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.16, 0.008, 6, 24, Math.PI]} /><meshStandardMaterial color="#D8DCE0" metalness={0.9} roughness={0.2} /></mesh>
      {arms.map(([x, y], i) => {
        const fl = Math.sin(f * (0.7 + i * 0.13) + seed + i) * 0.006;
        return (
          <group key={i} position={[x, y, 0]}>
            <Cy p={[0, -0.005, 0]} r={0.022} r2={0.014} h={0.02} c="#D8DCE0" m={0.9} rough={0.2} />
            <Cy p={[0, h / 2, 0]} r={0.011} h={h} c="#F6F0E2" rough={0.5} />
            {burn > 0.1 ? <Cy p={[0.008, h * 0.6, 0.004]} r={0.004} h={h * 0.5 + burn * 0.04} c="#FBF6EA" rough={0.4} /> : null}
            {burn > 0.3 ? <Cy p={[0, 0.006, 0]} r={0.02 + burn * 0.01} h={0.008} c="#FBF6EA" rough={0.4} /> : null}
            <mesh position={[fl, h + 0.022, 0]} scale={[1, 1.8 + 0.3 * Math.sin(f * 1.7 + i), 1]}><sphereGeometry args={[0.009, 8, 6]} /><meshBasicMaterial color="#FFE08A" /></mesh>
            <Glow p={[fl, h + 0.025, 0]} r={0.035} c="#FFB050" o={0.28 * flick} />
          </group>
        );
      })}
      <pointLight position={[0, 0.5 + h, 0]} intensity={2.6 * flick * light * (1 - burn * 0.35)} distance={3.6} color="#FFB868" />
    </group>
  );
};
// high-back dining chair: dark oak frame, burgundy upholstered seat + back with brass nails
const DChair: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.46, 0]} s={[0.46, 0.06, 0.46]} c="#6A1A24" r={0.7} />
    <Bx p={[0, 0.42, 0]} s={[0.48, 0.04, 0.48]} c="#3A2212" r={0.45} />
    <Bx p={[0, 0.88, -0.22]} s={[0.44, 0.78, 0.05]} c="#3A2212" r={0.45} />
    <Bx p={[0, 0.88, -0.19]} s={[0.36, 0.66, 0.03]} c="#6A1A24" r={0.75} />
    <Bx p={[0, 1.3, -0.22]} s={[0.48, 0.07, 0.07]} c="#3A2212" r={0.45} />
    {[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z], i) => <Cy key={i} p={[x, 0.2, z]} r={0.02} r2={0.015} h={0.4} c="#3A2212" />)}
  </group>
);
const DINING_CANDLE = (shot: string, lf: number, len: number) =>
  idx(shot) < idx("H30") ? (at(shot, "H28") ? 0 : 0.08) : shot === "H30" ? 0.2 : shot === "H31" ? 0.3 + 0.35 * clamp01(lf / len) : shot === "H32" ? 0.72 : 0.86;
const Dining: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const rug = useCanvas(512, 340, drawRug, "rug58");
  const two = at(shot, "H28"); // from the invitation on: only Hannibal's place and the far chair are set
  const burn = DINING_CANDLE(shot, lf, len);
  const police = at(shot, "H42");
  const pol = police ? (Math.floor(f / 7) % 2 === 0 ? 1 : 0) : 0;
  const letters = shot === "H38" ? 2 + Math.min(4, Math.floor(lf / 5)) : at(shot, "H39") ? 6 : at(shot, "H36") ? 2 : at(shot, "H34") ? 1 : 0;
  const mm = idx(shot) < idx("H30") ? 31 : 40 + (idx(shot) - idx("H30")) * 9 + (shot === "H32" ? lf * 0.6 : 0);
  const W = 7;
  const D = 7.4;
  const Hh = 3.4;
  return (
    <group>
      <color attach="background" args={["#0A0605"]} />
      <Room w={W} d={D} h={Hh} floor={{ kind: "parquet", tint: "#8A5A34", tile: 1.4, rough: 0.32, bump: 0.008 }} wall={{ kind: "damask", tint: "#7A2630", tile: 1.0, rough: 0.8 }} ceil={{ kind: "panel", tint: "#3A2414", tile: 1.4, rough: 0.6 }} />
      {/* oak wainscot + dado + crown on four walls */}
      {[[0, -D / 2 + 0.02, 0, W], [0, D / 2 - 0.02, Math.PI, W], [-W / 2 + 0.02, 0, Math.PI / 2, D], [W / 2 - 0.02, 0, -Math.PI / 2, D]].map(([x, z, ry, L], i) => (
        <group key={i} position={[x as number, 0, z as number]} rotation={[0, ry as number, 0]}>
          <Surf kind="panel" tint="#5A3618" size={[L as number, 1.1]} rep={[(L as number) / 1.0, 1]} p={[0, 0.55, 0.005]} rot={[0, 0, 0]} rough={0.45} bump={0.02} />
          <Bx p={[0, 1.12, 0.02]} s={[L as number, 0.05, 0.05]} c="#3A2212" r={0.4} />
          <Bx p={[0, Hh - 0.08, 0.04]} s={[L as number, 0.16, 0.08]} c="#C9A84A" m={0.6} r={0.4} />
        </group>
      ))}
      {[-2, 0, 2].map((x) => <Bx key={`bx${x}`} p={[x, Hh - 0.08, 0]} s={[0.14, 0.14, D]} c="#2A180C" r={0.5} />)}
      {[-2.4, -0.8, 0.8, 2.4].map((z) => <Bx key={`bz${z}`} p={[0, Hh - 0.08, z]} s={[W, 0.14, 0.14]} c="#2A180C" r={0.5} />)}
      {/* the fireplace behind the host: marble surround, live fire, mantel candles, a portrait above */}
      <group position={[0, 0, -D / 2 + 0.25]}>
        <Surf kind="brick" tint="#6A3424" size={[0.95, 0.85]} rep={[1, 1]} p={[0, 0.45, -0.18]} rot={[0, 0, 0]} rough={0.9} bump={0.02} />
        <Bx p={[-0.6, 0.6, 0]} s={[0.28, 1.2, 0.3]} c="#E2DACE" r={0.25} />
        <Bx p={[0.6, 0.6, 0]} s={[0.28, 1.2, 0.3]} c="#E2DACE" r={0.25} />
        <Bx p={[0, 1.1, 0]} s={[1.5, 0.24, 0.3]} c="#E2DACE" r={0.25} />
        <Bx p={[0, 1.25, 0.04]} s={[1.75, 0.06, 0.42]} c="#EEE6DA" r={0.2} />
        <Bx p={[0, 0.02, 0.25]} s={[1.6, 0.04, 0.4]} c="#C8C0B4" r={0.25} />
        <Fire f={f} p={[0, 0.08, -0.05]} s={1.1} low={burn * 0.5} />
        {[-0.6, 0.6].map((x) => <Candelabra key={x} p={[x, 1.28, 0.05]} f={f} burn={burn} seed={x * 10} light={0.4} />)}
        <Painting p={[0, 2.3, -0.08]} w={0.9} h={1.1} />
      </group>
      {/* the long table: white damask cloth to the floor, runner, settings, cloches, candelabras, rose petals */}
      <group>
        <Bx p={[0, 0.765, 0]} s={[1.42, 0.03, 5.62]} c="#E4D9C6" r={0.85} />
        <Bx p={[0, 0.5, 0]} s={[1.44, 0.5, 5.64]} c="#D8CCB8" r={0.9} />
        <Bx p={[0, 0.782, 0]} s={[0.42, 0.004, 5.4]} c="#7A1A28" r={0.6} />
        {two ? (
          <>
            <Setting p={[0, 0.78, -1.98]} ry={0} seed={1} />
            <Setting p={[0, 0.78, 1.98]} ry={Math.PI} seed={2} />
          </>
        ) : (
          <>
            <Setting p={[0, 0.78, -1.98]} ry={0} seed={1} />
            {SEATS.map((s, i) => <Setting key={s.id} p={[s.p[0] * 0.5, 0.78, s.p[2]]} ry={s.yaw > 0 ? Math.PI / 2 : -Math.PI / 2} eaten={0.25 + (i % 3) * 0.2} seed={10 + i * 7} />)}
          </>
        )}
        {(two ? [] : [-0.75, 0.35]).map((z) => (
          <group key={z} position={[0, 0.79, z]}>
            <Cy p={[0, 0.005, 0]} r={0.15} h={0.01} c="#D8DCE0" m={0.9} rough={0.18} />
            <mesh position={[0, 0.01, 0]}><sphereGeometry args={[0.13, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#E4E8EC" metalness={0.92} roughness={0.12} /></mesh>
            <mesh position={[0, 0.15, 0]}><sphereGeometry args={[0.018, 10, 8]} /><meshStandardMaterial color="#D8DCE0" metalness={0.9} roughness={0.2} /></mesh>
          </group>
        ))}
        {/* with two places set the candelabras step to alternating sides: the aisle to the far chair stays clear */}
        {[-0.95, 0.25, 1.45].map((z, i) => <Candelabra key={z} p={[two ? (i % 2 ? 0.48 : -0.48) : 0, 0.78, z]} f={f} burn={burn} seed={i * 3 + 1} />)}
        {/* decanter + fruit bowl */}
        {two ? null : (
          <group position={[0.18, 0.78, 0.9]}>
            <Cy p={[0, 0.08, 0]} r={0.06} r2={0.08} h={0.16} c="#F0F6FA" rough={0.04} o={0.35} />
            <Cy p={[0, 0.06, 0]} r={0.055} r2={0.074} h={0.1} c="#5A0A14" rough={0.15} />
            <Cy p={[0, 0.2, 0]} r={0.016} h={0.12} c="#F0F6FA" rough={0.04} o={0.4} />
          </group>
        )}
        {Array.from({ length: two ? 18 : 44 }).map((_, i) => (
          <mesh key={`pt${i}`} position={[(hash(i * 1.7) - 0.5) * 0.5, 0.786, (hash(i * 2.9) - 0.5) * 5.0]} rotation={[-Math.PI / 2, 0, hash(i * 4.1) * 6]}>
            <circleGeometry args={[0.012 + hash(i) * 0.008, 8]} />
            <meshStandardMaterial color={hash(i * 5.3) > 0.3 ? "#B0182A" : "#E4486A"} roughness={0.6} />
          </mesh>
        ))}
        {/* the letters by Hannibal's plate (the correspondence grows) */}
        {letters > 0 ? Array.from({ length: Math.min(letters, 2) }).map((_, i) => <Bx key={`lt${i}`} p={[0.33 + i * 0.02, 0.786 + i * 0.003, -1.92 + i * 0.03]} s={[0.15, 0.002, 0.2]} c="#E2CC9A" rot={[0, 0.25 - i * 0.3, 0]} r={0.9} />) : null}
      </group>
      {/* chairs: the head (Hannibal's), the far end (Columbo's: always empty), the six guests */}
      <DChair p={[0, 0, -2.45]} ry={0} />
      <DChair p={[0, 0, 2.45]} ry={Math.PI} />
      {SEATS.map((s) => <DChair key={s.id} p={s.p} ry={(s.yaw * Math.PI) / 180} />)}
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow><planeGeometry args={[6.6, 3.2]} /><meshStandardMaterial map={rug} roughness={0.95} /></mesh>
      {/* the chandelier, lit (crystal drops, eight candle bulbs) */}
      <group position={[0, Hh - 0.75, 0]}>
        <Cy p={[0, 0.38, 0]} r={0.012} h={0.72} c="#C9A84A" m={0.9} />
        {[0.45, 0.28].map((r, k) => (
          <group key={r} position={[0, k * 0.18, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.016, 8, 32]} /><meshStandardMaterial color="#C9A84A" metalness={0.9} roughness={0.3} /></mesh>
            {Array.from({ length: k ? 6 : 8 }).map((_, i) => {
              const a = (i / (k ? 6 : 8)) * Math.PI * 2;
              return (
                <group key={i} position={[Math.cos(a) * r, 0.04, Math.sin(a) * r]}>
                  <Cy p={[0, 0.03, 0]} r={0.012} h={0.06} c="#F6F0E2" />
                  <Glow p={[0, 0.075, 0]} r={0.022} c="#FFD890" o={0.9} />
                  <mesh position={[0, -0.08, 0]}><octahedronGeometry args={[0.022]} /><meshPhysicalMaterial color="#F4FAFF" transparent opacity={0.65} roughness={0.02} /></mesh>
                </group>
              );
            })}
          </group>
        ))}
        <pointLight position={[0, -0.2, 0]} intensity={3.2 * (1 - burn * 0.4)} distance={6} color="#FFD8A0" />
      </group>
      {/* window wall (left): two tall windows with rain + drapes; police light flashes through at the end */}
      {[-1.6, 1.0].map((z, i) => (
        <group key={z} position={[-W / 2 + 0.03, 1.75, z]} rotation={[0, Math.PI / 2, 0]}>
          <Screen p={[0, 0, 0.01]} w={1.1} h={2.1} glow={0.5} draw={drawRain(f + i * 37, 0)} />
          <Bx p={[0, 0, 0.03]} s={[0.04, 2.1, 0.04]} c="#2A180C" />
          {[-0.5, 0, 0.5].map((y) => <Bx key={y} p={[0, y, 0.03]} s={[1.1, 0.035, 0.04]} c="#2A180C" />)}
          {[-1, 1].map((sd) => (
            <group key={sd} position={[sd * 0.72, 0, 0.12]}>
              {Array.from({ length: 5 }).map((_, k) => <Cy key={k} p={[(k - 2) * 0.06, -0.05, Math.sin(k * 1.7) * 0.03]} r={0.05} h={2.5} c="#4A1018" rough={0.85} />)}
              <Bx p={[0, -0.3, 0.06]} s={[0.36, 0.04, 0.06]} c="#C9A84A" m={0.8} />
            </group>
          ))}
          <Cy p={[0, 1.32, 0.14]} r={0.025} h={2.1} c="#C9A84A" m={0.9} rough={0.3} rot={[0, 0, Math.PI / 2]} />
        </group>
      ))}
      {police ? (
        <>
          <pointLight position={[-W / 2 + 0.6, 1.9, -1.6]} intensity={14 * pol} distance={7} color="#FF2A2A" />
          <pointLight position={[-W / 2 + 0.6, 1.9, 1.0]} intensity={14 * (1 - pol)} distance={7} color="#2A5AFF" />
        </>
      ) : null}
      {/* right wall: paintings, the sideboard with decanters + a silver tray, the double door, the clock */}
      <Painting p={[W / 2 - 0.05, 1.9, -1.2]} ry={-Math.PI / 2} w={0.7} h={0.9} />
      <Painting p={[W / 2 - 0.05, 1.9, 0.2]} ry={-Math.PI / 2} w={0.6} h={0.8} />
      <group position={[W / 2 - 0.3, 0, -0.5]} rotation={[0, -Math.PI / 2, 0]}>
        <Bx p={[0, 0.45, 0]} s={[1.8, 0.9, 0.45]} c="#3A2212" r={0.4} />
        <Bx p={[0, 0.91, 0]} s={[1.86, 0.03, 0.5]} c="#2A180C" r={0.3} />
        {[-0.6, 0, 0.6].map((x) => <Bx key={x} p={[x, 0.45, 0.228]} s={[0.5, 0.7, 0.01]} c="#4A2C16" r={0.4} />)}
        {[-0.7, -0.5, -0.3].map((x, i) => (
          <group key={x} position={[x, 0.93, 0]}>
            <Cy p={[0, 0.12, 0]} r={0.05} r2={0.07} h={0.22} c={["#F0F6FA", "#3A6A2A", "#5A0A14"][i]} rough={0.05} o={i ? 0.85 : 0.35} />
            <Cy p={[0, 0.28, 0]} r={0.015} h={0.12} c="#F0F6FA" rough={0.05} o={0.5} />
          </group>
        ))}
        <Cy p={[0.4, 0.935, 0]} r={0.2} h={0.012} c="#D8DCE0" m={0.92} rough={0.15} />
        <Candelabra p={[0.15, 0.93, 0.05]} f={f} burn={burn} seed={9} light={0.5} />
      </group>
      <group position={[W / 2 - 0.02, 0, 1.6]} rotation={[0, -Math.PI / 2, 0]}>
        <Bx p={[0, 1.2, 0]} s={[1.4, 2.4, 0.06]} c="#2A160A" r={0.45} />
        {[-0.34, 0.34].map((x) => (
          <group key={x}>
            <Bx p={[x, 1.2, 0.035]} s={[0.62, 2.28, 0.02]} c="#4A2A14" r={0.45} />
            <Bx p={[x, 1.65, 0.05]} s={[0.46, 0.8, 0.02]} c="#3A2010" r={0.45} />
            <Bx p={[x, 0.65, 0.05]} s={[0.46, 0.8, 0.02]} c="#3A2010" r={0.45} />
            <mesh position={[x * 0.15, 1.15, 0.07]}><sphereGeometry args={[0.025, 10, 8]} /><meshStandardMaterial color="#C9A84A" metalness={0.9} roughness={0.25} /></mesh>
          </group>
        ))}
        {police ? <pointLight position={[0, 1.4, 1.2]} intensity={6} distance={4} color={pol ? "#FF4A4A" : "#4A6AFF"} /> : null}
      </group>
      <GrandfatherClock p={[W / 2 - 0.45, 0, -D / 2 + 0.55]} ry={-0.6} f={f} hh={9} mm={mm} />
      {/* the writing desk (back-left corner): leather top, green lamp, inkwell + fountain pen, the invitation, replies */}
      <group position={[-2.5, 0, -2.25]}>
        <Bx p={[0, 0.76, 0]} s={[1.2, 0.05, 0.6]} c="#3A2212" r={0.35} />
        <Bx p={[0, 0.79, 0]} s={[1.0, 0.004, 0.45]} c="#1E3A2A" r={0.6} />
        <Bx p={[-0.42, 0.38, 0]} s={[0.32, 0.74, 0.56]} c="#3A2212" r={0.4} />
        <Bx p={[0.42, 0.38, 0]} s={[0.32, 0.74, 0.56]} c="#3A2212" r={0.4} />
        {[0.2, 0.42, 0.62].map((y) => [-0.42, 0.42].map((x) => <Bx key={`${x}${y}`} p={[x, y, 0.285]} s={[0.26, 0.16, 0.01]} c="#4A2C16" r={0.4} />))}
        <group position={[-0.4, 0.79, -0.12]}>
          <Cy p={[0, 0.02, 0]} r={0.07} h={0.03} c="#C9A84A" m={0.9} rough={0.3} />
          <Cy p={[0, 0.2, 0]} r={0.01} h={0.36} c="#C9A84A" m={0.9} rough={0.3} />
          <mesh position={[0, 0.4, 0.08]} rotation={[0.3, 0, 0]}><cylinderGeometry args={[0.05, 0.11, 0.1, 16, 1, true]} /><meshStandardMaterial color="#1E6A3A" roughness={0.3} side={DoubleSide} emissive="#0A2A14" /></mesh>
          <pointLight position={[0, 0.32, 0.15]} intensity={2.4} distance={2.2} color="#FFD8A0" />
        </group>
        <Cy p={[0.3, 0.81, -0.12]} r={0.03} h={0.04} c="#1A1A22" rough={0.2} />
        <Bx p={[0.18, 0.795, 0.05]} s={[0.01, 0.01, 0.15]} c="#141414" rot={[0, 0.5, 0]} r={0.3} />
        {shot === "H27" ? (
          <group position={[0, 0.8, 0.12]}>
            <Bx p={[0, 0, 0]} s={[0.19, 0.004, 0.13]} c="#C9A040" r={0.3} />
            <Bx p={[0, 0.003, 0]} s={[0.18, 0.004, 0.12]} c="#F2E8D2" r={0.8} />
            <Cy p={[0.05, 0.007, 0.03]} r={0.016} h={0.004} c="#8A1420" rough={0.5} />
          </group>
        ) : null}
        {letters > 0 ? Array.from({ length: letters }).map((_, i) => <Bx key={`st${i}`} p={[0.12 + (i % 2) * 0.01, 0.8 + i * 0.004, 0.08 - (i % 3) * 0.01]} s={[0.15, 0.003, 0.21]} c={i % 2 ? "#F2EAD6" : "#E8DFC8"} rot={[0, (hash(i) - 0.5) * 0.4, 0]} r={0.9} />) : null}
      </group>
      <DChair p={[-2.5, 0, -1.55]} ry={Math.PI} />
      <Motes f={f} n={36} seed={58} box={[[-2.4, 0.9, -3.0], [2.4, 2.8, 2.6]]} c="#FFE8C0" o={0.5} />
      <hemisphereLight args={["#FFD8A8", "#3A1A10", 0.35]} />
    </group>
  );
};

// ---------------------------------------------------------------- shared weather: falling rain + puddle rings
// every streak falls at its own speed and wraps inside the box (any frame is valid, no state)
const Rain: React.FC<{ f: number; n: number; box: [V3, V3]; o?: number; seed?: number }> = ({ f, n, box, o = 0.32, seed = 1 }) => {
  const [lo, hi] = box;
  const Hy = hi[1] - lo[1];
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const h = (k: number) => hash(seed * 17 + i * 3.1 + k);
        const sp = 0.32 + h(1) * 0.18;
        const y = hi[1] - ((h(2) * Hy + f * sp) % Hy);
        return (
          <mesh key={i} position={[lo[0] + h(3) * (hi[0] - lo[0]) + (y - lo[1]) * 0.04, y, lo[2] + h(4) * (hi[2] - lo[2])]} rotation={[0, 0, 0.04]}>
            <boxGeometry args={[0.005, 0.22 + h(5) * 0.12, 0.005]} />
            <meshBasicMaterial color="#DDE6EE" transparent opacity={o * (0.5 + h(6) * 0.5)} depthWrite={false} />
          </mesh>
        );
      })}
    </>
  );
};
const Puddle: React.FC<{ p: V3; r: number; f: number; seed: number; y?: number }> = ({ p, r, f, seed }) => (
  <group position={p}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.6 + hash(seed) * 0.4, 1]}>
      <circleGeometry args={[r, 24]} />
      <meshStandardMaterial color="#3A4248" metalness={0.75} roughness={0.06} />
    </mesh>
    {[0, 1, 2].map((k) => {
      const per = 26 + k * 7;
      const age = ((f + seed * 13 + k * 9) % per) / per;
      const q: V3 = [(hash(seed + k + Math.floor((f + seed * 13 + k * 9) / per)) - 0.5) * r, 0.003, (hash(seed * 2 + k) - 0.5) * r * 0.6];
      return (
        <mesh key={k} position={q} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[age * 0.09, age * 0.09 + 0.004, 20]} />
          <meshBasicMaterial color="#E8F0F6" transparent opacity={0.5 * (1 - age)} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

// ---------------------------------------------------------------- STREET (Columbo's world: grey daylight, rain)
const drawSky = (g: CanvasRenderingContext2D) => {
  const W = 512;
  const H = 512;
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "#7E8894");
  gr.addColorStop(1, "#B4BCC4");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(90,98,108,${0.08 + hash(i) * 0.1})`;
    g.beginPath();
    g.ellipse(hash(i * 2.3) * W, hash(i * 3.7) * H * 0.7, 60 + hash(i * 5.1) * 120, 18 + hash(i) * 30, 0, 0, Math.PI * 2);
    g.fill();
  }
};
// a window: frame, sill, panes; warm-lit (Hannibal's house) or cold grey glass (the neighbours)
const Win: React.FC<{ p: V3; w: number; h: number; warm?: boolean; f?: number }> = ({ p, w, h, warm, f = 0 }) => (
  <group position={p}>
    <Bx p={[0, 0, -0.02]} s={[w + 0.12, h + 0.12, 0.06]} c="#E8E2D6" r={0.6} />
    <Bx p={[0, 0, 0.0]} s={[w, h, 0.02]} c={warm ? "#FFC878" : "#6A7480"} r={warm ? 0.6 : 0.15} m={warm ? 0 : 0.5} e={warm ? "#FFB060" : "#000000"} ei={warm ? 0.8 + 0.06 * Math.sin(f * 0.3) : 0} />
    <Bx p={[0, 0, 0.015]} s={[0.025, h, 0.02]} c="#E8E2D6" />
    <Bx p={[0, 0, 0.015]} s={[w, 0.025, 0.02]} c="#E8E2D6" />
    <Bx p={[0, -h / 2 - 0.08, 0.05]} s={[w + 0.2, 0.05, 0.12]} c="#D8D0C2" r={0.6} />
    {warm ? <Bx p={[-w * 0.3, 0, 0.012]} s={[w * 0.3, h * 0.95, 0.01]} c="#B8423A" e="#5A1A12" ei={0.4} /> : null}
  </group>
);
// Columbo's old convertible: rounded beige-grey body, chrome bumpers, whitewall tyres, a ragged soft top
const OldCar: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.5, 0]} s={[1.65, 0.42, 4.1]} c="#A49C88" r={0.35} m={0.3} />
    <Bx p={[0, 0.82, -0.35]} s={[1.5, 0.36, 1.7]} c="#6A6458" r={0.85} />
    <Bx p={[0, 0.85, 0.6]} s={[1.42, 0.34, 0.03]} c="#C8D4DC" r={0.05} m={0.4} rot={[-0.35, 0, 0]} />
    {[-1.75, 1.75].map((z) => <Bx key={z} p={[0, 0.36, z * 1.18]} s={[1.7, 0.1, 0.1]} c="#D8DCE0" m={0.9} r={0.2} />)}
    {[[-0.78, 1.3], [0.78, 1.3], [-0.78, -1.3], [0.78, -1.3]].map(([x, z], i) => (
      <group key={i} position={[x, 0.3, z]} rotation={[0, 0, Math.PI / 2]}>
        <Cy p={[0, 0, 0]} r={0.3} h={0.2} c="#141414" rough={0.8} />
        <Cy p={[0, 0, 0]} r={0.19} h={0.21} c="#E8E8E4" rough={0.6} />
        <Cy p={[0, 0, 0]} r={0.12} h={0.22} c="#C8CCD0" m={0.9} rough={0.2} />
      </group>
    ))}
    {[-0.55, 0.55].map((x) => <mesh key={x} position={[x, 0.55, 2.06]}><sphereGeometry args={[0.1, 12, 10]} /><meshStandardMaterial color="#F0EEE4" emissive="#4A4A40" roughness={0.2} /></mesh>)}
  </group>
);
const PoliceCar: React.FC<{ p: V3; ry: number; f: number; seed: number }> = ({ p, ry, f, seed }) => {
  const on = Math.floor((f + seed * 3) / 6) % 2 === 0;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Bx p={[0, 0.55, 0]} s={[1.8, 0.5, 4.4]} c="#141618" r={0.3} m={0.4} />
      <Bx p={[0, 0.56, 0]} s={[1.82, 0.32, 1.9]} c="#F2F2F0" r={0.35} m={0.2} />
      <Bx p={[0, 0.95, -0.2]} s={[1.6, 0.4, 2.0]} c="#1E2228" r={0.1} m={0.5} />
      {[[-0.8, 1.4], [0.8, 1.4], [-0.8, -1.4], [0.8, -1.4]].map(([x, z], i) => <Cy key={i} p={[x, 0.32, z]} r={0.32} h={0.22} c="#141414" rot={[0, 0, Math.PI / 2]} />)}
      <Bx p={[-0.3, 1.2, -0.2]} s={[0.5, 0.1, 0.25]} c="#FF2A2A" e="#FF2A2A" ei={on ? 3 : 0.2} />
      <Bx p={[0.3, 1.2, -0.2]} s={[0.5, 0.1, 0.25]} c="#2A5AFF" e="#2A5AFF" ei={on ? 0.2 : 3} />
      <pointLight position={[0, 1.6, -0.2]} intensity={10} distance={8} color={on ? "#FF3A3A" : "#3A6AFF"} />
    </group>
  );
};
const Street: React.FC<SetProps> = ({ shot, f }) => {
  const sky = useCanvas(512, 512, drawSky, "sky58");
  const police = at(shot, "H42");
  return (
    <group>
      <color attach="background" args={["#9AA2AC"]} />
      <fog attach="fog" args={["#9CA4AE", 7, 24]} />
      <mesh position={[0, 6, -9]}><planeGeometry args={[40, 16]} /><meshBasicMaterial map={sky} /></mesh>
      {/* the road (wet asphalt, 12 cm below the kerb), lane line, the near + far sidewalks */}
      <Surf kind="concrete" tint="#4A5058" size={[24, 3.0]} rep={[12, 1.5]} p={[0, -0.12, -0.95]} rot={[-Math.PI / 2, 0, 0]} rough={0.22} m={0.15} />
      {Array.from({ length: 8 }).map((_, i) => <Bx key={i} p={[-10 + i * 3, -0.115, -0.95]} s={[1.4, 0.004, 0.08]} c="#D8C860" r={0.5} />)}
      <Bx p={[0, -0.06, 0.52]} s={[24, 0.12, 0.12]} c="#9A9A96" r={0.6} />
      <Surf kind="concrete" tint="#A8A8A4" size={[24, 3.2]} rep={[24, 3.2]} p={[0, 0, 2.1]} rot={[-Math.PI / 2, 0, 0]} rough={0.35} m={0.08} />
      <Bx p={[0, -0.06, -2.42]} s={[24, 0.12, 0.12]} c="#9A9A96" r={0.6} />
      <Surf kind="concrete" tint="#A8A8A4" size={[24, 0.9]} rep={[24, 0.9]} p={[0, 0, -2.9]} rot={[-Math.PI / 2, 0, 0]} rough={0.35} m={0.08} />
      {[[-1.2, 1.4, 0.4], [1.4, 2.1, 0.3], [-3.0, 1.9, 0.35], [0.4, -1.2, 0.5], [2.8, -0.6, 0.45], [-2.2, -1.5, 0.4]].map(([x, z, r], i) => <Puddle key={i} p={[x, z > 0.5 ? 0.004 : -0.116, z]} r={r} f={f} seed={i * 5 + 1} />)}
      {/* wet leaves + litter on the sidewalk */}
      {Array.from({ length: 34 }).map((_, i) => (
        <mesh key={`lf${i}`} position={[(hash(i * 1.3) - 0.5) * 9, 0.004, 0.7 + hash(i * 2.1) * 2.6]} rotation={[-Math.PI / 2, 0, hash(i * 3.3) * 6]}>
          <circleGeometry args={[0.025 + hash(i) * 0.02, 6]} />
          <meshStandardMaterial color={["#8A5A2A", "#A86A2A", "#6A4A2A", "#C8B890"][i % 4]} roughness={0.6} />
        </mesh>
      ))}
      {/* Hannibal's townhouse: cream stone, three warm-lit storeys, a green door, lanterns, steps + iron railings */}
      <group position={[0, 0, -3.35]}>
        <Surf kind="stoneblock" tint="#D8CCB4" size={[3.6, 7.5]} rep={[3, 6]} p={[0, 3.75, 0]} rot={[0, 0, 0]} rough={0.8} bump={0.02} />
        <Bx p={[0, 7.55, 0.1]} s={[3.8, 0.2, 0.3]} c="#E8E0D0" r={0.6} />
        {[1.0, 3.2, 5.2].flatMap((y, r) => [-1.1, 0, 1.1].map((x) => (r === 0 && x === 0 ? null : <Win key={`${x}${y}`} p={[x, y + 0.6, 0.04]} w={0.62} h={1.2} warm f={f + x * 10} />)))}
        <Bx p={[0, 1.15, 0.05]} s={[0.9, 2.1, 0.08]} c="#1E3A2E" r={0.4} />
        <Bx p={[0, 2.3, 0.08]} s={[1.1, 0.14, 0.14]} c="#E8E0D0" r={0.6} />
        <mesh position={[0.25, 1.15, 0.1]}><sphereGeometry args={[0.03, 10, 8]} /><meshStandardMaterial color="#C9A84A" metalness={0.9} roughness={0.25} /></mesh>
        {[-0.65, 0.65].map((x) => (
          <group key={x} position={[x, 1.75, 0.15]}>
            <Bx p={[0, 0, 0]} s={[0.14, 0.24, 0.14]} c="#141414" r={0.4} />
            <Bx p={[0, 0, 0]} s={[0.1, 0.18, 0.1]} c="#FFD080" e="#FFB040" ei={1.6} />
            <pointLight position={[0, 0, 0.3]} intensity={1.6} distance={3} color="#FFC070" />
          </group>
        ))}
        {[0, 1, 2].map((k) => <Bx key={k} p={[0, 0.06 + k * 0.12, 0.35 + (2 - k) * 0.22]} s={[1.3, 0.12, 0.3]} c="#C8C0B0" r={0.7} />)}
        {[-0.75, 0.75].map((x) => Array.from({ length: 6 }).map((_, k) => <Cy key={`${x}${k}`} p={[x, 0.55, 0.3 + k * 0.12]} r={0.01} h={0.9} c="#141414" m={0.6} rough={0.4} />))}
      </group>
      {/* the neighbours: red-brick blocks with cold grey windows and a shopfront awning */}
      {[-4.0, 4.0].map((x, j) => (
        <group key={x} position={[x, 0, -3.45]}>
          <Surf kind="brick" tint={j ? "#8A5442" : "#7A4A3A"} size={[4.2, 7]} rep={[5, 8]} p={[0, 3.5, 0]} rot={[0, 0, 0]} rough={0.85} bump={0.02} />
          {[1.5, 3.4, 5.3].flatMap((y) => [-1.3, 0, 1.3].map((wx) => <Win key={`${wx}${y}`} p={[wx, y, 0.04]} w={0.7} h={1.1} />))}
          <Bx p={[0, 2.4, 0.5]} s={[3.2, 0.06, 1.0]} c={j ? "#2A6A4A" : "#8A2A2A"} rot={[0.25, 0, 0]} r={0.7} />
        </group>
      ))}
      {/* street furniture: lamp post, blue mailbox, red hydrant, newspaper box, bin, a bare tree in a grate */}
      <group position={[-1.9, 0, 0.75]}>
        <Cy p={[0, 2.1, 0]} r={0.05} r2={0.07} h={4.2} c="#2A3036" m={0.6} rough={0.4} />
        <Bx p={[0.35, 4.15, 0]} s={[0.7, 0.05, 0.05]} c="#2A3036" m={0.6} />
        <Bx p={[0.68, 4.05, 0]} s={[0.24, 0.14, 0.3]} c="#2A3036" m={0.6} />
        <Bx p={[0.68, 3.97, 0]} s={[0.2, 0.02, 0.26]} c="#F0F0E8" e="#C8C8B8" ei={0.5} />
      </group>
      <group position={[1.15, 0, 0.95]}>
        <Bx p={[0, 0.55, 0]} s={[0.45, 0.7, 0.45]} c="#1E3A8A" r={0.4} m={0.3} />
        <mesh position={[0, 0.9, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.225, 0.225, 0.45, 16, 1, false, 0, Math.PI]} /><meshStandardMaterial color="#1E3A8A" roughness={0.4} metalness={0.3} /></mesh>
        {[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].map(([x, z], i) => <Cy key={i} p={[x, 0.1, z]} r={0.025} h={0.2} c="#1E3A8A" />)}
      </group>
      <group position={[2.4, 0, 0.75]}>
        <Cy p={[0, 0.3, 0]} r={0.1} h={0.6} c="#C8281E" rough={0.4} />
        <mesh position={[0, 0.62, 0]}><sphereGeometry args={[0.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#C8281E" roughness={0.4} /></mesh>
        {[-1, 1].map((s) => <Cy key={s} p={[s * 0.13, 0.4, 0]} r={0.04} h={0.08} c="#C8281E" rot={[0, 0, Math.PI / 2]} />)}
      </group>
      <group position={[-3.0, 0, 0.85]}>
        <Bx p={[0, 0.55, 0]} s={[0.45, 1.1, 0.4]} c="#C89A2A" r={0.5} />
        <Bx p={[0, 0.85, 0.205]} s={[0.36, 0.3, 0.01]} c="#E8E4D8" r={0.3} />
      </group>
      <Cy p={[3.4, 0.4, 0.8]} r={0.24} r2={0.22} h={0.8} c="#3A4A3A" m={0.4} rough={0.5} />
      <group position={[-4.6, 0, 0.9]}>
        <Cy p={[0, 1.4, 0]} r={0.08} r2={0.12} h={2.8} c="#3A2A1E" rough={0.9} />
        {[[0.4, 2.6, 0.6], [-0.5, 2.9, -0.5], [0.2, 3.2, 0.3]].map(([x, y, r], i) => <Cy key={i} p={[x / 2, y, 0]} r={0.025} h={1.0} c="#3A2A1E" rot={[0, 0, r]} />)}
      </group>
      <OldCar p={[3.2, -0.12, -0.65]} ry={Math.PI / 2} />
      {police ? (
        <>
          <PoliceCar p={[-1.6, -0.12, -1.0]} ry={Math.PI / 2 + 0.15} f={f} seed={1} />
          <PoliceCar p={[1.4, -0.12, -1.3]} ry={-Math.PI / 2 + 0.2} f={f} seed={4} />
        </>
      ) : null}
      <Rain f={f} n={260} box={[[-5, -0.1, -2.5], [5, 5.5, 3.5]]} />
      <Mist f={f} n={10} seed={8} box={[[-6, 0.2, -3], [6, 1.6, 1]]} vel={[0.06, 0, 0]} r={1.2} c="#C8D0D8" o={0.12} />
      <hemisphereLight args={["#C8D2DC", "#4A5058", 0.7]} />
      <directionalLight position={[-3, 6, 4]} intensity={0.8} color="#E4ECF4" />
    </group>
  );
};

// ---------------------------------------------------------------- PORCH (different guests, different nights)
const PORCH: Record<string, { wall: string; door: string; shutter: string; night: boolean }> = {
  H18: { wall: "#E8E4D8", door: "#2A4A7A", shutter: "#2A4A7A", night: true },
  H19: { wall: "#A8C4D8", door: "#8A2A2A", shutter: "#F2F2EE", night: false },
  H20: { wall: "#E8D498", door: "#2A5A3A", shutter: "#2A5A3A", night: true },
};
const drawNightSky = (g: CanvasRenderingContext2D) => {
  const W = 512;
  const H = 512;
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "#1A1440");
  gr.addColorStop(1, "#4A3A7A");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) {
    g.fillStyle = `rgba(255,255,240,${0.4 + hash(i) * 0.6})`;
    const r = hash(i * 7.1) > 0.9 ? 2.2 : 1.1;
    g.fillRect(hash(i * 2.3) * W, hash(i * 3.9) * H * 0.85, r, r);
  }
};
const drawDaySky = (g: CanvasRenderingContext2D) => {
  const W = 512;
  const H = 512;
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "#9AB0C4");
  gr.addColorStop(1, "#D8DEE2");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(240,242,246,${0.35 + hash(i) * 0.3})`;
    g.beginPath();
    g.ellipse(hash(i * 2.3) * W, hash(i * 3.7) * H * 0.6, 50 + hash(i * 5.1) * 110, 16 + hash(i) * 26, 0, 0, Math.PI * 2);
    g.fill();
  }
};
const Porch: React.FC<SetProps> = ({ shot }) => {
  const v = PORCH[shot] ?? PORCH.H18;
  const night = useCanvas(512, 512, drawNightSky, "nsky58");
  const day = useCanvas(512, 512, drawDaySky, "dsky58");
  const trim = "#F6F4EE";
  return (
    <group>
      <color attach="background" args={[v.night ? "#1A1440" : "#B8C4CE"]} />
      <mesh position={[0, 5, -8]}><planeGeometry args={[30, 14]} /><meshBasicMaterial map={v.night ? night : day} /></mesh>
      {/* lawn, the concrete path to the steps, a hedge line */}
      <Surf kind="carpet" tint={v.night ? "#3A5A2A" : "#5A8A3A"} size={[14, 10]} rep={[18, 13]} p={[0, 0, 2]} rot={[-Math.PI / 2, 0, 0]} rough={0.95} bump={0.03} />
      <Surf kind="concrete" tint="#B8B4AC" size={[1.1, 4.5]} rep={[1.1, 4.5]} p={[0, 0.004, 1.8]} rot={[-Math.PI / 2, 0, 0]} rough={0.7} />
      {Array.from({ length: 40 }).map((_, i) => (
        <mesh key={`lv${i}`} position={[(hash(i * 1.7) - 0.5) * 8, 0.006, -0.2 + hash(i * 2.3) * 3.8]} rotation={[-Math.PI / 2, 0, hash(i * 3.1) * 6]}>
          <circleGeometry args={[0.025 + hash(i) * 0.015, 6]} />
          <meshStandardMaterial color={["#C8781E", "#A84A1A", "#D8A82A", "#7A5A2A"][i % 4]} roughness={0.7} />
        </mesh>
      ))}
      {[-2.6, -1.6, 1.6, 2.6].map((x) => (
        <group key={x} position={[x, 0, -0.35]}>
          {[0, 1, 2].map((k) => <mesh key={k} position={[(k - 1) * 0.28, 0.3 + (k % 2) * 0.05, 0]}><sphereGeometry args={[0.3, 12, 10]} /><meshStandardMaterial color={v.night ? "#2A4A22" : "#3A6A2A"} roughness={0.9} /></mesh>)}
        </group>
      ))}
      {/* the house: clapboard siding (boards with overlap shadow), corner boards, roof edge */}
      <group position={[0, 0, -2.0]}>
        {Array.from({ length: 21 }).map((_, i) => (
          <group key={i}>
            <Bx p={[0, 0.5 + i * 0.15, 0.0]} s={[7.2, 0.15, 0.04]} c={v.wall} r={0.75} />
            <Bx p={[0, 0.43 + i * 0.15, 0.025]} s={[7.2, 0.012, 0.01]} c="#000000" o={0.18} />
          </group>
        ))}
        {[-3.6, 3.6].map((x) => <Bx key={x} p={[x, 2.0, 0.04]} s={[0.12, 3.3, 0.08]} c={trim} r={0.6} />)}
        <Bx p={[0, 3.7, 0.3]} s={[7.6, 0.2, 0.7]} c="#5A4A44" r={0.8} />
        <Bx p={[0, 3.62, 0.66]} s={[7.6, 0.08, 0.04]} c={trim} r={0.6} />
        {/* the front door: panels, window, knob, porch light, a doormat */}
        <Bx p={[0, 1.5, 0.03]} s={[1.15, 2.25, 0.06]} c={trim} r={0.6} />
        <Bx p={[0, 1.48, 0.06]} s={[0.95, 2.1, 0.04]} c={v.door} r={0.45} />
        <Bx p={[0, 2.1, 0.085]} s={[0.5, 0.45, 0.01]} c={v.night ? "#FFD890" : "#8A9AA8"} e={v.night ? "#FFB860" : "#000000"} ei={v.night ? 0.9 : 0} />
        {[1.0, 1.55].map((y) => <Bx key={y} p={[0, y, 0.085]} s={[0.7, 0.4, 0.01]} c={v.door} r={0.45} />)}
        <mesh position={[0.36, 1.4, 0.1]}><sphereGeometry args={[0.03, 10, 8]} /><meshStandardMaterial color="#C9A84A" metalness={0.9} roughness={0.25} /></mesh>
        <group position={[0.8, 2.05, 0.08]}>
          <Bx p={[0, 0, 0]} s={[0.14, 0.24, 0.12]} c="#1E1E1E" r={0.4} />
          <Bx p={[0, -0.02, 0.02]} s={[0.1, 0.16, 0.08]} c="#FFE0A0" e="#FFC060" ei={v.night ? 2 : 0.2} />
          {v.night ? <pointLight position={[0, -0.1, 0.4]} intensity={4.5} distance={4} color="#FFC878" /> : null}
        </group>
        {/* windows with shutters + curtains; warm inside at night */}
        {[-2.2, 2.2].map((x) => (
          <group key={x} position={[x, 1.75, 0.04]}>
            <Bx p={[0, 0, 0]} s={[1.0, 1.3, 0.05]} c={trim} r={0.6} />
            <Bx p={[0, 0, 0.02]} s={[0.86, 1.16, 0.02]} c={v.night ? "#FFC878" : "#7A8A98"} e={v.night ? "#FFA850" : "#000000"} ei={v.night ? 0.7 : 0} r={0.2} m={v.night ? 0 : 0.4} />
            <Bx p={[0, 0, 0.035]} s={[0.025, 1.16, 0.02]} c={trim} />
            <Bx p={[0, 0, 0.035]} s={[0.86, 0.025, 0.02]} c={trim} />
            <Bx p={[-0.3, 0.05, 0.03]} s={[0.22, 1.05, 0.01]} c="#E8D8C8" />
            {[-1, 1].map((s) => <Bx key={s} p={[s * 0.68, 0, 0.03]} s={[0.32, 1.3, 0.04]} c={v.shutter} r={0.55} />)}
            <Bx p={[0, -0.72, 0.1]} s={[1.1, 0.06, 0.18]} c={trim} r={0.6} />
            <Bx p={[0, -0.85, 0.16]} s={[0.95, 0.18, 0.2]} c="#6A4A2A" r={0.8} />
            {Array.from({ length: 6 }).map((_, k) => <mesh key={k} position={[-0.38 + k * 0.15, -0.72, 0.18]}><sphereGeometry args={[0.06, 8, 6]} /><meshStandardMaterial color={["#E84A6A", "#F2C83A", "#E86A2A"][k % 3]} roughness={0.7} /></mesh>)}
          </group>
        ))}
      </group>
      {/* porch deck, steps, white columns, railing with balusters, the roof over it, a rocking chair + potted plants */}
      <Bx p={[0, 0.21, -1.25]} s={[4.4, 0.42, 1.5]} c="#C8B8A0" r={0.8} />
      <Surf kind="wood" tint="#B8A488" size={[4.4, 1.5]} rep={[4, 1.4]} p={[0, 0.425, -1.25]} rot={[-Math.PI / 2, 0, 0]} rough={0.7} />
      {[0, 1, 2].map((k) => <Bx key={k} p={[0, 0.07 + k * 0.14, -0.2 - k * 0.2]} s={[1.3, 0.14, 0.3 + k * 0.0]} c="#D8CCB8" r={0.75} />)}
      {[-2.1, -0.75, 0.75, 2.1].map((x) => (
        <group key={x} position={[x, 0.42, -0.6]}>
          <Cy p={[0, 1.15, 0]} r={0.07} h={2.3} c={trim} rough={0.5} />
          <Bx p={[0, 0.06, 0]} s={[0.2, 0.12, 0.2]} c={trim} />
          <Bx p={[0, 2.26, 0]} s={[0.2, 0.1, 0.2]} c={trim} />
        </group>
      ))}
      {[-1.42, 1.42].map((x) => (
        <group key={x} position={[x, 0.42, -0.6]}>
          <Bx p={[0, 0.85, 0]} s={[1.3, 0.05, 0.07]} c={trim} />
          <Bx p={[0, 0.1, 0]} s={[1.3, 0.04, 0.06]} c={trim} />
          {Array.from({ length: 9 }).map((_, k) => <Bx key={k} p={[-0.6 + k * 0.15, 0.47, 0]} s={[0.03, 0.74, 0.03]} c={trim} />)}
        </group>
      ))}
      <Bx p={[0, 2.78, -1.2]} s={[4.7, 0.1, 1.6]} c={trim} r={0.6} />
      <Bx p={[0, 2.86, -1.2]} s={[4.8, 0.06, 1.7]} c="#5A4A44" r={0.8} />
      <group position={[-1.6, 0.42, -1.4]} rotation={[0, 0.5, 0]}>
        <Bx p={[0, 0.42, 0]} s={[0.5, 0.05, 0.45]} c="#F2F2EE" r={0.6} />
        <Bx p={[0, 0.8, -0.22]} s={[0.5, 0.7, 0.04]} c="#F2F2EE" r={0.6} />
        {[-0.25, 0.25].map((x) => <mesh key={x} position={[x, 0.06, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.32, 0.015, 6, 16, Math.PI * 0.6]} /><meshStandardMaterial color="#F2F2EE" roughness={0.6} /></mesh>)}
      </group>
      {[[-0.95, -1.75], [0.95, -1.75]].map(([x, z], i) => (
        <group key={i} position={[x, 0.42, z]}>
          <Cy p={[0, 0.15, 0]} r={0.14} r2={0.1} h={0.3} c="#B85A3A" rough={0.8} />
          {[0, 1, 2, 3].map((k) => <mesh key={k} position={[Math.sin(k * 1.6) * 0.08, 0.38 + (k % 2) * 0.06, Math.cos(k * 1.6) * 0.08]}><sphereGeometry args={[0.12, 10, 8]} /><meshStandardMaterial color="#3A7A2A" roughness={0.85} /></mesh>)}
        </group>
      ))}
      <Bx p={[0, 0.43, -1.55]} s={[0.7, 0.012, 0.4]} c="#8A6A3A" r={0.95} />
      {/* picket fence + gate, the mailbox on its post, a maple with autumn leaves */}
      {Array.from({ length: 30 }).map((_, i) => (i >= 13 && i <= 16 ? null : (
        <group key={i} position={[-4.35 + i * 0.3, 0, 3.2]}>
          <Bx p={[0, 0.42, 0]} s={[0.09, 0.84, 0.025]} c={trim} r={0.6} />
          <mesh position={[0, 0.86, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.064, 0.064, 0.025]} /><meshStandardMaterial color={trim} roughness={0.6} /></mesh>
        </group>
      )))}
      {[0.28, 0.62].map((y) => [-1, 1].map((s) => <Bx key={`${y}${s}`} p={[s * 2.95, y, 3.18]} s={[2.75, 0.06, 0.02]} c={trim} r={0.6} />))}
      <group position={[1.4, 0, 2.7]}>
        <Cy p={[0, 0.5, 0]} r={0.04} h={1.0} c="#5A4A3A" />
        <Bx p={[0, 1.08, 0]} s={[0.2, 0.2, 0.42]} c="#2A2E34" r={0.4} m={0.4} />
        <Bx p={[0.11, 1.15, -0.1]} s={[0.01, 0.12, 0.04]} c="#C8281E" />
      </group>
      <group position={[3.6, 0, 0.8]}>
        <Cy p={[0, 1.3, 0]} r={0.12} r2={0.16} h={2.6} c="#4A3424" rough={0.9} />
        {[[0, 3.0, 0, 1.0], [0.6, 2.6, 0.3, 0.75], [-0.6, 2.7, -0.2, 0.8], [0.1, 3.5, -0.3, 0.7]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]}><sphereGeometry args={[r, 12, 10]} /><meshStandardMaterial color={["#C8601E", "#D8902A", "#B8401A", "#E0A030"][i]} roughness={0.85} /></mesh>)}
      </group>
      <hemisphereLight args={[v.night ? "#5A5AA8" : "#DCE4EC", v.night ? "#1A1A2A" : "#4A5A3A", v.night ? 0.5 : 0.8]} />
      {v.night ? <directionalLight position={[3, 5, 3]} intensity={0.5} color="#8A8AE0" /> : <directionalLight position={[-3, 6, 4]} intensity={1.1} color="#FFF4E4" />}
    </group>
  );
};

// ---------------------------------------------------------------- OFFICE (Columbo's desk in the squad room)
// the corkboard: guest statements (index cards with typed lines), four guest photos, red string, push pins; from H40 the
// letters are pinned up beside the statements and one line on each is ringed in red (the contradiction)
const drawBoard = (letters: boolean) => (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#B8864E";
  g.fillRect(0, 0, 512, 320);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(${hash(i) > 0.5 ? "90,50,20" : "230,190,140"},${0.15 + hash(i * 1.3) * 0.25})`;
    g.fillRect(hash(i * 2.1) * 512, hash(i * 3.3) * 320, 2, 2);
  }
  g.strokeStyle = "#5A3A1E";
  g.lineWidth = 14;
  g.strokeRect(0, 0, 512, 320);
  const card = (x: number, y: number, c: string, rot: number, w = 90, h = 62) => {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.fillStyle = "rgba(0,0,0,0.25)";
    g.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
    g.fillStyle = c;
    g.fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle = "#3A3A44";
    for (let k = 0; k < 6; k++) g.fillRect(-w / 2 + 8, -h / 2 + 12 + k * 8, w - 16 - (k % 3) * 10, 2);
    g.fillStyle = "#C8281E";
    g.beginPath();
    g.arc(0, -h / 2 + 4, 4, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };
  const photo = (x: number, y: number, skin: string, hair: string) => {
    g.fillStyle = "#F4F2EC";
    g.fillRect(x - 28, y - 34, 56, 68);
    g.fillStyle = "#4A5A6A";
    g.fillRect(x - 23, y - 29, 46, 46);
    g.fillStyle = skin;
    g.beginPath();
    g.ellipse(x, y - 8, 12, 15, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = hair;
    g.beginPath();
    g.ellipse(x, y - 18, 13, 7, 0, Math.PI, 0);
    g.fill();
    g.fillStyle = "#2A6AC8";
    g.beginPath();
    g.arc(x, y - 32, 4, 0, Math.PI * 2);
    g.fill();
  };
  const P: [number, number, string, string][] = [[70, 70, "#E8C4A4", "#8A8A90"], [180, 60, "#F2D4BC", "#E2C27A"], [310, 75, "#C8946E", "#1E1A18"], [430, 62, "#E6BC9C", "#3A1E16"]];
  P.forEach(([x, y, s, h]) => photo(x, y, s, h));
  const C: [number, number, string, number][] = [[80, 190, "#F8F4E8", -0.06], [190, 210, "#F6E88A", 0.05], [300, 195, "#F8F4E8", -0.03], [420, 205, "#F6E88A", 0.07]];
  C.forEach(([x, y, c, r]) => card(x, y, c, r));
  g.strokeStyle = "#C8281E";
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(70, 100);
  g.lineTo(190, 210);
  g.lineTo(310, 105);
  g.lineTo(420, 205);
  g.lineTo(430, 92);
  g.stroke();
  if (letters) {
    [[130, 270, 0.08], [250, 280, -0.05], [370, 272, 0.04]].forEach(([x, y, r]) => card(x, y, "#F2EAD6", r, 100, 56));
    g.strokeStyle = "#E01E1E";
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(250, 282, 40, 10, -0.05, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.ellipse(190, 214, 38, 9, 0.05, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(250, 272);
    g.lineTo(190, 222);
    g.stroke();
  }
};
const Typewriter: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.05, 0]} s={[0.38, 0.1, 0.3]} c="#2A3A34" r={0.4} m={0.3} />
    <Bx p={[0, 0.11, -0.08]} s={[0.4, 0.06, 0.1]} c="#2A3A34" r={0.4} m={0.3} />
    <Cy p={[0, 0.15, -0.1]} r={0.025} h={0.44} c="#141414" rot={[0, 0, Math.PI / 2]} />
    <Bx p={[0, 0.25, -0.12]} s={[0.24, 0.2, 0.004]} c="#F6F4EE" rot={[-0.2, 0, 0]} />
    {Array.from({ length: 30 }).map((_, i) => <Cy key={i} p={[-0.14 + (i % 10) * 0.031, 0.105 + Math.floor(i / 10) * 0.012, 0.05 + Math.floor(i / 10) * 0.035]} r={0.011} h={0.01} c="#E8E4D8" />)}
  </group>
);
const Office: React.FC<SetProps> = ({ shot, f }) => {
  const pinned = at(shot, "H40");
  const board = useCanvas(512, 320, drawBoard(pinned), pinned ? "board58b" : "board58a");
  const n = at(shot, "H40") ? 5 : at(shot, "H37") ? 3 : 2;
  const smoke = Array.from({ length: 6 }).map((_, i) => ((f + i * 12) % 72) / 72);
  return (
    <group>
      <color attach="background" args={["#2A3430"]} />
      <Room w={6} d={5} h={3} floor={{ kind: "lino", tint: "#A8B0A4", tile: 0.6, rough: 0.5 }} wall={{ kind: "drywall", tint: "#98B4A0", tile: 1.2, rough: 0.85 }} ceil={{ kind: "ceiling", tint: "#E4E4DC", tile: 0.6 }} />
      <Bx p={[0, 1.0, -2.47]} s={[6, 0.04, 0.03]} c="#6A7A6E" />
      {/* fluorescent fixtures */}
      {[-1.6, 1.6].map((x) => [-1, 1].map((z) => (
        <group key={`${x}${z}`} position={[x, 2.97, z]}>
          <Bx p={[0, 0, 0]} s={[1.2, 0.04, 0.3]} c="#F6F6F0" e="#F0F4E8" ei={0.9} />
        </group>
      )))}
      <pointLight position={[0, 2.6, 0]} intensity={3.5} distance={7} color="#F0F4E8" />
      {/* Columbo's desk: grey-green steel, the letters, typewriter, ashtray with the smoking cigar, coffee, lamp, phone */}
      <group position={[0, 0, -0.85]}>
        <Bx p={[0, 0.75, 0]} s={[1.5, 0.05, 0.75]} c="#7A8A7E" r={0.45} m={0.3} />
        <Bx p={[-0.55, 0.37, 0]} s={[0.38, 0.72, 0.7]} c="#6A7A6E" r={0.45} m={0.3} />
        {[0.15, 0.37, 0.59].map((y) => <Bx key={y} p={[-0.55, y, 0.355]} s={[0.32, 0.18, 0.01]} c="#7A8A7E" r={0.4} m={0.3} />)}
        <Bx p={[0.62, 0.37, 0]} s={[0.05, 0.72, 0.7]} c="#6A7A6E" r={0.45} m={0.3} />
        <Typewriter p={[-0.42, 0.775, -0.12]} ry={0.25} />
        {Array.from({ length: n }).map((_, i) => <Bx key={i} p={[0.05 + (i % 3 - 1) * 0.16, 0.778 + i * 0.002, 0.05 + Math.floor(i / 3) * 0.12]} s={[0.15, 0.003, 0.2]} c={i % 2 ? "#F2EAD6" : "#FAF6EA"} rot={[0, (hash(i * 3.3) - 0.5) * 0.5, 0]} r={0.9} />)}
        <group position={[0.45, 0.78, 0.15]}>
          <Cy p={[0, 0.015, 0]} r={0.07} r2={0.06} h={0.03} c="#8A9A9E" m={0.6} rough={0.3} />
          <Cy p={[0.03, 0.035, 0]} r={0.008} h={0.1} c="#6A4426" rot={[0, 0, 1.4]} />
          <Glow p={[0.085, 0.037, 0]} r={0.008} c="#FF6A20" o={0.9} />
          {smoke.map((k, i) => <Glow key={i} p={[0.085 + Math.sin(k * 6 + i) * 0.02 * k, 0.05 + k * 0.45, Math.cos(k * 5 + i) * 0.015]} r={0.012 + k * 0.03} c="#C8CCD0" o={0.25 * (1 - k)} />)}
        </group>
        <group position={[0.3, 0.78, -0.2]}>
          <Cy p={[0, 0.05, 0]} r={0.04} h={0.1} c="#E8E4D8" rough={0.4} />
          <Cy p={[0, 0.098, 0]} r={0.036} h={0.004} c="#3A2414" />
          <Steam f={f} p={[0, 0.1, 0]} seed={2} n={5} o={0.22} />
        </group>
        <group position={[0.58, 0.78, -0.22]}>
          <Cy p={[0, 0.015, 0]} r={0.07} h={0.03} c="#1E3A2A" m={0.4} />
          <Cy p={[0, 0.2, 0]} r={0.01} h={0.36} c="#1E3A2A" m={0.4} />
          <mesh position={[-0.06, 0.38, 0.05]} rotation={[0.3, 0, 0.5]}><cylinderGeometry args={[0.04, 0.1, 0.1, 16, 1, true]} /><meshStandardMaterial color="#1E5A3A" side={DoubleSide} roughness={0.35} /></mesh>
          <pointLight position={[-0.1, 0.3, 0.15]} intensity={1.8} distance={2} color="#FFE0B0" />
        </group>
        <Bx p={[-0.15, 0.79, 0.25]} s={[0.22, 0.03, 0.3]} c="#C8A86A" r={0.8} rot={[0, 0.2, 0]} />
      </group>
      <Chair p={[0, 0, -0.3]} ry={Math.PI} c="#4A4A3E" />
      {/* the corkboard of statements above the desk */}
      <group position={[0, 1.7, -2.46]}>
        <Bx p={[0, 0, 0]} s={[1.75, 1.1, 0.04]} c="#5A3A1E" r={0.6} />
        <mesh position={[0, 0, 0.025]}><planeGeometry args={[1.66, 1.02]} /><meshStandardMaterial map={board} roughness={0.85} /></mesh>
      </group>
      {/* window with venetian blinds + rain behind (left wall), filing cabinets (right), coat rack, water cooler, clock */}
      <group position={[-2.97, 1.6, -0.6]} rotation={[0, Math.PI / 2, 0]}>
        <Screen p={[0, 0, 0.01]} w={1.4} h={1.3} glow={0.35} draw={drawRain(f, 0)} />
        {Array.from({ length: 18 }).map((_, i) => <Bx key={i} p={[0, -0.62 + i * 0.072, 0.05]} s={[1.42, 0.035, 0.005]} c="#D8D4C8" rot={[0.6, 0, 0]} r={0.5} />)}
        <Bx p={[0, 0, 0.0]} s={[1.5, 1.4, 0.03]} c="#5A6A60" />
      </group>
      {[1.4, 1.9, 2.4].map((z) => (
        <group key={z} position={[2.72, 0, z - 2.6]}>
          <Bx p={[0, 0.66, 0]} s={[0.5, 1.32, 0.48]} c="#6A7472" r={0.45} m={0.35} />
          {[0.25, 0.65, 1.05].map((y) => <Bx key={y} p={[-0.255, y, 0]} s={[0.01, 0.34, 0.42]} c="#7A8482" r={0.4} m={0.35} />)}
        </group>
      ))}
      <group position={[2.4, 0, 1.6]}>
        <Cy p={[0, 0.9, 0]} r={0.02} h={1.8} c="#3A2A1E" />
        <mesh position={[0.05, 1.55, 0.05]} rotation={[0.2, 0, 0.3]}><cylinderGeometry args={[0.12, 0.14, 0.9, 12]} /><meshStandardMaterial color="#C4B086" roughness={0.9} /></mesh>
      </group>
      <group position={[-2.5, 0, 1.4]}>
        <Bx p={[0, 0.5, 0]} s={[0.32, 1.0, 0.32]} c="#E8E8E4" r={0.5} />
        <Cy p={[0, 1.2, 0]} r={0.14} h={0.4} c="#9AC4E8" rough={0.05} o={0.6} />
      </group>
      <group position={[1.6, 2.35, -2.46]}>
        <Cy p={[0, 0, 0]} r={0.16} h={0.03} c="#F6F4EE" rot={[Math.PI / 2, 0, 0]} />
        <Bx p={[0, 0.05, 0.02]} s={[0.01, 0.12, 0.005]} c="#141414" rot={[0, 0, 0.4]} />
        <Bx p={[0, 0.03, 0.022]} s={[0.012, 0.07, 0.005]} c="#141414" rot={[0, 0, 2.1]} />
      </group>
      {/* the squad room behind: two more desks with lamps + files, papers on the floor */}
      {[[-1.9, 0.6, 0.4], [1.9, 0.9, -0.3]].map(([x, z, r], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, r, 0]}>
          <Bx p={[0, 0.75, 0]} s={[1.3, 0.05, 0.7]} c="#7A8A7E" r={0.45} m={0.3} />
          <Bx p={[0, 0.37, 0]} s={[1.2, 0.72, 0.05]} c="#6A7A6E" r={0.45} m={0.3} />
          <Bx p={[0.3, 0.8, 0]} s={[0.3, 0.06, 0.24]} c={i ? "#C8A86A" : "#8AA8C8"} r={0.8} />
          <Bx p={[-0.3, 0.86, -0.1]} s={[0.3, 0.18, 0.22]} c="#2A2A2E" r={0.4} />
        </group>
      ))}
      {Array.from({ length: 7 }).map((_, i) => <Bx key={`pf${i}`} p={[(hash(i * 1.9) - 0.5) * 4, 0.003, (hash(i * 2.7) - 0.3) * 3]} s={[0.21, 0.002, 0.28]} c="#F4F0E4" rot={[0, hash(i) * 6, 0]} r={0.9} />)}
      <hemisphereLight args={["#E4ECE4", "#4A5048", 0.6]} />
    </group>
  );
};

// ---------------------------------------------------------------- CELL (the visiting room: the chair that stays empty)
const Cell: React.FC<SetProps> = ({ f }) => {
  const tube = 0.92 + 0.08 * (hash(Math.floor(f / 4)) > 0.85 ? -1 : 1);
  return (
    <group>
      <color attach="background" args={["#1A1C1E"]} />
      <Room w={5.4} d={5.6} h={2.9} floor={{ kind: "concrete", tint: "#8E8E88", tile: 1.0, rough: 0.6 }} wall={{ kind: "cinder", tint: "#B4B8B2", tile: 0.8, rough: 0.85 }} ceil={{ kind: "ceiling", tint: "#C8C8C0", tile: 0.6 }} />
      <Bx p={[0, 0.6, -2.78]} s={[5.4, 1.2, 0.02]} c="#7A8278" r={0.7} />
      <Bx p={[0, 0.6, 2.78]} s={[5.4, 1.2, 0.02]} c="#7A8278" r={0.7} />
      {/* the partition: a counter wall, a ledge, thick glass, steel posts, a handset each side */}
      <Bx p={[0, 0.47, 0]} s={[5.4, 0.94, 0.25]} c="#9A9E98" r={0.7} />
      <Bx p={[0, 0.96, 0]} s={[5.4, 0.05, 0.6]} c="#7A7E78" r={0.4} m={0.3} />
      <mesh position={[0, 1.95, 0]}><boxGeometry args={[5.4, 1.9, 0.03]} /><meshPhysicalMaterial color="#C8DCE4" transparent opacity={0.16} roughness={0.04} metalness={0.1} /></mesh>
      {[-2.6, -1.3, 1.3, 2.6].map((x) => <Bx key={x} p={[x, 1.95, 0]} s={[0.08, 1.9, 0.08]} c="#6A6E6A" m={0.6} r={0.35} />)}
      <Bx p={[0, 2.9, 0]} s={[5.4, 0.1, 0.12]} c="#6A6E6A" m={0.6} r={0.35} />
      {[-1, 1].map((s) => (
        <group key={s} position={[0.62, 1.3, s * 0.12]}>
          <Bx p={[0, 0, 0]} s={[0.12, 0.22, 0.05]} c="#3A3E3A" r={0.4} m={0.4} />
          <Bx p={[0, 0.03, s * 0.04]} s={[0.05, 0.2, 0.04]} c="#141414" r={0.3} />
        </group>
      ))}
      {/* Hannibal's side: a bolted steel chair; a door with a small wire-glass window behind him */}
      <group position={[0, 0, -0.9]}>
        <Bx p={[0, 0.45, 0]} s={[0.44, 0.04, 0.42]} c="#7A7E7A" m={0.6} r={0.35} />
        <Bx p={[0, 0.75, -0.2]} s={[0.42, 0.55, 0.03]} c="#7A7E7A" m={0.6} r={0.35} />
        {[[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].map(([x, z], i) => <Cy key={i} p={[x, 0.22, z]} r={0.015} h={0.44} c="#6A6E6A" m={0.6} />)}
      </group>
      <group position={[1.6, 0, -2.76]}>
        <Bx p={[0, 1.05, 0]} s={[0.95, 2.1, 0.06]} c="#5A6A72" r={0.45} m={0.4} />
        <Bx p={[0, 1.55, 0.035]} s={[0.25, 0.35, 0.01]} c="#9AB0B8" r={0.1} />
      </group>
      {/* the visitor side: ONE plain chair, alone, facing the glass */}
      <group position={[0, 0, 0.95]} rotation={[0, Math.PI, 0]}>
        <Bx p={[0, 0.46, 0]} s={[0.44, 0.04, 0.42]} c="#5A6A78" r={0.5} />
        <Bx p={[0, 0.78, -0.2]} s={[0.42, 0.5, 0.03]} c="#5A6A78" r={0.5} rot={[-0.08, 0, 0]} />
        {[[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].map(([x, z], i) => <Cy key={i} p={[x, 0.22, z]} r={0.012} h={0.44} c="#9AA0A8" m={0.8} rough={0.3} />)}
      </group>
      {/* harsh flat fluorescent light (one tube flickers), scuffs on the floor */}
      {[-1.4, 1.4].map((z) => (
        <group key={z} position={[0, 2.87, z]}>
          <Bx p={[0, 0, 0]} s={[1.6, 0.04, 0.22]} c="#F4F8F4" e="#F0F6F0" ei={z > 0 ? tube : 1} />
          <pointLight position={[0, -0.3, 0]} intensity={(z > 0 ? tube : 1) * 4.5} distance={6} color="#E8F0EC" />
        </group>
      ))}
      {Array.from({ length: 10 }).map((_, i) => <mesh key={i} position={[(hash(i * 1.3) - 0.5) * 4, 0.003, (hash(i * 2.9) - 0.5) * 4.5]} rotation={[-Math.PI / 2, 0, hash(i) * 6]}><planeGeometry args={[0.3 + hash(i * 4.1) * 0.4, 0.03]} /><meshBasicMaterial color="#3A3A38" transparent opacity={0.3} /></mesh>)}
      <hemisphereLight args={["#E8EEEA", "#5A5E5A", 0.5]} />
    </group>
  );
};

export const SET_VIEWS: Record<string, React.FC<SetProps>> = { dining: Dining, street: Street, porch: Porch, office: Office, cell: Cell };
export const SET_LIGHT: Record<string, { k: number; rim: string; bg: string; fill?: number }> = {
  dining: { k: 0.42, rim: "#FFC890", bg: "#0A0605", fill: 0.12 },
  street: { k: 0.62, rim: "#D4DCE6", bg: "#9AA2AC", fill: 0.25 },
  porch: { k: 0.68, rim: "#FFE0B0", bg: "#1A1440", fill: 0.2 },
  office: { k: 0.64, rim: "#E8F0E4", bg: "#2A3430", fill: 0.2 },
  cell: { k: 0.6, rim: "#E0ECEC", bg: "#1A1C1E", fill: 0.25 },
};
