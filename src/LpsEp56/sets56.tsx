// EP56 sets, fully dressed. Every floor/wall/ceiling carries a procedural colour + bump texture (src/Lps/textures.ts).
// Two worlds: L's world is cold blue darkness and screen glow; Johan's world is soft warm light (the contrast IS the horror).
//  warm      — Johan's sitting room: cream damask, parquet, sheer curtains glowing, a fabric floor lamp, white flowers,
//              a writing desk with letters + an inkwell + a candle; behind him, a dark doorway and a shadow with a knife
//  kitchen   — a night kitchen: checker lino, subway tile, cabinets, a knife block, a dripping tap, moonlight through blinds
//  river     — night river: a stone bridge with a balustrade and iron lamps, animated black water, reeds, fog, the city far off
//  plaza     — a cobbled square at night: facades with lit windows, a lamp post, a crowd facing a blank wall where the
//              monster's shadow stands (and fades when they look away)
//  lroom     — L's hotel suite in the dark: carpet, blue-grey damask, closed drapes, the desk of monitors (the screen),
//              towers of sugar cubes, cake, tea, papers on the floor
//  concrete  — the empty room: bare concrete, one wooden chair, a hanging bulb swinging on its cord, a steel door, four
//              corner cameras with red lights
import { AdditiveBlending } from "three";
import type { Anchor, SetProps } from "../LpsEp03/sets";
import { Screen } from "../LpsEp02/sets";
import { useCanvas, useSurface, type Surface } from "../Lps/textures";
import { clamp01 } from "../Lps/physkit";
import { LpsCharacter } from "../Lps/Character";
import { LOOKS, POSES } from "../Lps/design";

type V3 = [number, number, number];
export const ANCHORS: Record<string, Anchor> = {
  // warm room: Johan stands centre facing the camera side (+z); the doorway with the shadow behind him (-z)
  "w.center": { p: [0, 1.4, 0], yaw: 0 },
  "w.johan": { p: [0, 0, 0], yaw: 0 },
  "w.vic": { p: [0.95, 0, 0.75], yaw: -125 },
  "w.shadow": { p: [-0.75, 0, -1.9], yaw: 15 },
  "w.read": { p: [0.9, 0, -0.6], yaw: -20 },
  "w.write": { p: [1.25, 0, -0.95], yaw: 180 },
  "w.paper": { p: [1.25, 0.8, -1.42], yaw: 0 },
  // kitchen: the man faces the counter (-z)
  "k.center": { p: [0, 1.3, 0], yaw: 0 },
  "k.vic": { p: [0.15, 0, 0.15], yaw: 180 },
  "k.block": { p: [0.42, 1.0, -0.42], yaw: 0 },
  // river: the bridge spans x at z = -3; the bank slopes up at z > 2
  "r.center": { p: [0, 2.2, 0], yaw: 0 },
  "r.rail": { p: [0, 3.25, -2.72], yaw: 0 },
  "r.wade": { p: [1.4, 0.05, 2.4], yaw: 180 },
  "r.water": { p: [1.3, 0.0, 0.6], yaw: 180 },
  // plaza
  "p.center": { p: [0, 2.2, 0], yaw: 0 },
  "p.wall": { p: [0, 3.0, -4.0], yaw: 0 },
  // L's room: L crouches facing the screens (-z)
  "l.center": { p: [0, 1.2, 0], yaw: 0 },
  "l.L": { p: [0, 0, 0.25], yaw: 180 },
  "l.screen": { p: [0, 1.28, -0.86], yaw: 0 },
  "l.watari": { p: [-0.85, 0, 0.55], yaw: 140 },
  "l.desk": { p: [0.45, 0.8, -0.45], yaw: 0 },
  // the concrete room: Johan in the chair facing the door (+z); L stands before him
  "c.center": { p: [0, 1.3, 0], yaw: 0 },
  "c.chair": { p: [0, 0, -0.65], yaw: 0 },
  "c.L": { p: [0.05, 0, 0.45], yaw: 180 },
  "c.Lin": { p: [0, 0, 1.95], yaw: 180 },
  "c.door": { p: [0, 1.1, 2.45], yaw: 180 },
};
export const ORDER = Array.from({ length: 44 }, (_, i) => `F${String(i + 1).padStart(2, "0")}`);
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
const Bookcase: React.FC<{ p: V3; ry: number; w: number; h: number }> = ({ p, ry, w, h }) => {
  const { map, bump } = useSurface("books", [w / 1.0, h / 1.0], "#3A2A4A");
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <mesh position={[0, h / 2, 0.01]}>
        <planeGeometry args={[w - 0.1, h - 0.15]} />
        <meshStandardMaterial map={map} bumpMap={bump} bumpScale={0.02} roughness={0.7} />
      </mesh>
      {[-1, 1].map((sd) => <Bx key={sd} p={[sd * (w / 2 - 0.03), h / 2, 0.1]} s={[0.06, h, 0.26]} c="#2E1A0C" r={0.45} />)}
      <Bx p={[0, h - 0.04, 0.12]} s={[w + 0.08, 0.1, 0.3]} c="#2E1A0C" r={0.45} />
      <Bx p={[0, 0.06, 0.12]} s={[w, 0.12, 0.28]} c="#2E1A0C" r={0.45} />
      {Array.from({ length: Math.round(h / 0.45) - 1 }).map((_, i) => <Bx key={i} p={[0, 0.12 + (i + 1) * ((h - 0.2) / Math.round(h / 0.45)), 0.13]} s={[w - 0.08, 0.025, 0.25]} c="#3A2212" r={0.45} />)}
    </group>
  );
};


// ---------------------------------------------------------------- WARM room (Johan)
const drawSheer = (f: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  // a sheer curtain lit from outside: soft warm gradient with slow-breathing vertical folds
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "#FFF2D8");
  gr.addColorStop(1, "#E8C898");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 18; i++) {
    const x = (i / 18) * W + Math.sin(f * 0.03 + i) * 4;
    g.fillStyle = `rgba(180,130,80,${0.06 + 0.05 * Math.sin(i * 1.7)})`;
    g.fillRect(x, 0, W / 36, H);
  }
};
const drawLandscape = (g: CanvasRenderingContext2D) => {
  const gr = g.createLinearGradient(0, 0, 0, 200);
  gr.addColorStop(0, "#E8D4A8");
  gr.addColorStop(1, "#8A9A6A");
  g.fillStyle = gr;
  g.fillRect(0, 0, 300, 200);
  g.fillStyle = "#5A6A4A";
  g.beginPath();
  g.moveTo(0, 140);
  g.quadraticCurveTo(150, 90, 300, 130);
  g.lineTo(300, 200);
  g.lineTo(0, 200);
  g.fill();
  g.fillStyle = "#3A4A3A";
  for (let i = 0; i < 5; i++) g.fillRect(40 + i * 55, 100 + (i % 2) * 10, 8, 40);
};
const Warm: React.FC<SetProps> = ({ shot, f }) => {
  const land = useCanvas(300, 200, drawLandscape, "land");
  const shadowShot = shot === "F01" || shot === "F02";
  return (
    <group>
      <color attach="background" args={["#1A1008"]} />
      <Room w={6} d={5.4} h={3.1} floor={{ kind: "parquet", tint: "#8A5E36", tile: 1.4, rough: 0.35, bump: 0.008 }} wall={{ kind: "damask", tint: "#C8B48E", tile: 1.0, rough: 0.85 }} ceil={{ kind: "panel", tint: "#6A5238", tile: 1.4 }} />
      {/* tall window with a sheer curtain glowing warm (stage right) + heavy side drapes */}
      <group position={[2.97, 1.6, -0.6]} rotation={[0, -Math.PI / 2, 0]}>
        <Screen p={[0, 0, 0.01]} w={1.3} h={2.2} glow={0.9} draw={drawSheer(f)} />
        {[-1, 1].map((sd) => (
          <group key={sd} position={[sd * 0.8, -0.05, 0.1]}>
            {Array.from({ length: 4 }).map((_, k) => <Cy key={k} p={[(k - 1.5) * 0.06, 0, Math.sin(k * 1.9) * 0.03]} r={0.05} h={2.5} c="#7A4A2A" rough={0.85} />)}
          </group>
        ))}
      </group>
      <spotLight position={[4.2, 2.4, -0.6]} angle={0.7} penumbra={0.9} intensity={16} distance={10} color="#FFD8A0" castShadow />
      {/* the soft fabric floor lamp (the warm key on Johan), an armchair, a side table with white flowers */}
      <group position={[-1.3, 0, 0.4]}>
        <Cy p={[0, 0.02, 0]} r={0.16} h={0.04} c="#3A2A1A" m={0.4} />
        <Cy p={[0, 0.8, 0]} r={0.014} h={1.6} c="#5A4A3A" m={0.6} />
        <Cy p={[0, 1.66, 0]} r={0.16} r2={0.24} h={0.28} c="#F4E4C4" e="#FFD8A0" ei={0.9} />
        <pointLight position={[0, 1.55, 0.1]} intensity={9} distance={5} color="#FFC890" castShadow />
      </group>
      <group position={[-1.6, 0, -0.5]} rotation={[0, 0.6, 0]}>
        <Bx p={[0, 0.28, 0]} s={[0.78, 0.28, 0.72]} c="#8A6A4A" r={0.7} />
        <Bx p={[0, 0.45, 0.02]} s={[0.62, 0.08, 0.6]} c="#A88A6A" r={0.8} />
        <Bx p={[0, 0.85, -0.3]} s={[0.78, 0.85, 0.14]} c="#8A6A4A" r={0.7} />
        {[-1, 1].map((sd) => <Bx key={sd} p={[sd * 0.36, 0.55, 0]} s={[0.1, 0.25, 0.68]} c="#8A6A4A" r={0.7} />)}
      </group>
      <group position={[-0.95, 0, -1.05]}>
        <Cy p={[0, 0.62, 0]} r={0.24} h={0.03} c="#5A3A22" rough={0.35} />
        <Cy p={[0, 0.31, 0]} r={0.03} h={0.62} c="#4A2E18" />
        <Cy p={[0, 0.74, 0]} r={0.05} r2={0.07} h={0.2} c="#E8E8EC" rough={0.15} o={0.6} />
        {Array.from({ length: 7 }).map((_, i) => {
          const a = i * 0.9;
          return (
            <group key={i}>
              <Cy p={[Math.cos(a) * 0.03, 0.9, Math.sin(a) * 0.03]} r={0.003} h={0.28} c="#5A7A3A" rot={[Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25]} />
              <mesh position={[Math.cos(a) * 0.09, 1.03 + (i % 3) * 0.03, Math.sin(a) * 0.09]}><sphereGeometry args={[0.035, 10, 8]} /><meshStandardMaterial color="#F8F6F0" roughness={0.7} /></mesh>
            </group>
          );
        })}
      </group>
      {/* the writing desk: inkwell, a candle (lit), stacked letters, a framed landscape above */}
      <group position={[1.25, 0, -1.55]}>
        <Bx p={[0, 0.76, 0]} s={[1.2, 0.05, 0.6]} c="#5A3A22" r={0.4} />
        {[[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]].map(([x, z], i) => <Cy key={i} p={[x, 0.38, z]} r={0.022} r2={0.016} h={0.76} c="#4A2E18" />)}
        <Cy p={[-0.35, 0.81, -0.12]} r={0.03} h={0.05} c="#1A1A2A" rough={0.15} />
        <Cy p={[-0.32, 0.86, -0.12]} r={0.003} h={0.14} c="#E8E0CC" rot={[0, 0, 0.4]} />
        <Cy p={[0.45, 0.84, -0.15]} r={0.02} h={0.12} c="#F4F0E4" />
        <Glow p={[0.45, 0.92, -0.15]} r={0.012} c="#FFC060" o={0.95} />
        <Glow p={[0.45, 0.92, -0.15]} r={0.06} c="#FFA040" o={0.2} />
        <pointLight position={[0.45, 1.0, -0.1]} intensity={1.6} distance={2} color="#FFB060" />
        {[0, 1, 2].map((i) => <Bx key={i} p={[0.1 + i * 0.01, 0.79 + i * 0.004, -0.05]} s={[0.21, 0.002, 0.28]} c="#EFE8D6" rot={[0, 0.1 * i - 0.1, 0]} r={0.9} />)}
        <group position={[0, 1.65, -0.27]}>
          <Bx p={[0, 0, -0.02]} s={[0.72, 0.52, 0.04]} c="#8A6A2A" m={0.7} r={0.35} />
          <mesh position={[0, 0, 0.002]}><planeGeometry args={[0.62, 0.42]} /><meshStandardMaterial map={land} roughness={0.6} /></mesh>
        </group>
      </group>
      <Bookcase p={[-2.2, 0, -2.62]} ry={0} w={1.2} h={2.4} />
      {/* the dark doorway behind him (the only darkness in his room); the shadow with the knife stands in it */}
      <group position={[-0.75, 0, -2.66]}>
        <mesh position={[0, 1.05, 0.02]}><planeGeometry args={[0.95, 2.1]} /><meshBasicMaterial color="#050304" /></mesh>
        {[-0.52, 0.52].map((x) => <Bx key={x} p={[x, 1.05, 0.04]} s={[0.1, 2.2, 0.08]} c="#4A3220" r={0.45} />)}
        <Bx p={[0, 2.18, 0.04]} s={[1.14, 0.1, 0.08]} c="#4A3220" r={0.45} />
      </group>
      {shadowShot ? (
        <group position={[-0.75, 0, -2.45]} rotation={[0, 0.2, 0]}>
          <LpsCharacter look={LOOKS.puppet} pose={{ ...POSES.stand_idle, armR: { lift: 0.1, out: 0.12, elbow: 0.3, curl: 0.85, thumb: 0.8, fingers: [0.85, 0.9, 0.93, 0.95], thumbOp: 0.85 } }} expr={{ mouth: "none" }} props={{ R: "knife" }} />
        </group>
      ) : null}
      <Motes f={f} n={50} seed={3} box={[[-1.5, 0.5, -1.5], [2.5, 2.4, 1.2]]} c="#FFE4B0" o={0.55} />
      <hemisphereLight args={["#FFE8C8", "#3A2410", 0.55]} />
    </group>
  );
};

// ---------------------------------------------------------------- KITCHEN (night)
const drawMoon = (g: CanvasRenderingContext2D, W: number, H: number) => {
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "#0E1830");
  gr.addColorStop(1, "#1A2440");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#E8EEF8";
  g.beginPath();
  g.arc(W * 0.7, H * 0.3, 26, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#070A12";
  for (let i = 0; i < 9; i++) g.fillRect((i / 9) * W, H * (0.6 + Math.sin(i * 2.3) * 0.15), W / 9 - 3, H);
};
const Kitchen: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  // F05: the hand closes on the knife and lifts it; the knife leaves the block (it is in the man's hand from then on)
  const taken = shot === "F06" || (shot === "F05" && lf > len * 0.38);
  const dripT = (f % 36) / 36;
  return (
    <group>
      <color attach="background" args={["#05070A"]} />
      <Room w={4.4} d={4} h={2.6} floor={{ kind: "lino", tint: "#C8C4B8", tile: 0.9, rough: 0.5 }} wall={{ kind: "subway", tint: "#D8DCD8", tile: 0.8, rough: 0.3 }} ceil={{ kind: "drywall", tint: "#7A7A76", tile: 1.0 }} />
      {/* counter run along the back wall: base cabinets with doors + handles, a stone top, wall cabinets above */}
      <group position={[0, 0, -1.7]}>
        <Bx p={[0, 0.45, 0]} s={[3.6, 0.9, 0.6]} c="#E8E4DA" r={0.5} />
        {Array.from({ length: 6 }).map((_, i) => (
          <group key={i}>
            <Bx p={[-1.5 + i * 0.6, 0.45, 0.302]} s={[0.56, 0.8, 0.01]} c="#E0DCD0" r={0.45} />
            <Bx p={[-1.3 + i * 0.6, 0.72, 0.315]} s={[0.012, 0.12, 0.02]} c="#9A9A9E" m={0.85} r={0.25} />
          </group>
        ))}
        <Surf kind="marble" tint="#3A3A40" size={[3.64, 0.64]} rep={[3, 0.6]} p={[0, 0.925, 0]} rot={[-Math.PI / 2, 0, 0]} rough={0.18} bump={0.003} />
        <Bx p={[0, 0.91, 0]} s={[3.64, 0.04, 0.64]} c="#2E2E34" r={0.2} />
        {Array.from({ length: 4 }).map((_, i) => <Bx key={`u${i}`} p={[-1.35 + i * 0.9, 1.85, -0.12]} s={[0.86, 0.7, 0.34]} c="#E8E4DA" r={0.5} />)}
        {/* the sink + a dripping tap */}
        <Bx p={[-0.8, 0.9, 0.02]} s={[0.55, 0.04, 0.42]} c="#B8BCC0" m={0.8} r={0.25} />
        <Cy p={[-0.8, 1.05, -0.18]} r={0.012} h={0.3} c="#C8CCD0" m={0.9} rough={0.2} />
        <Cy p={[-0.8, 1.19, -0.08]} r={0.01} h={0.2} c="#C8CCD0" m={0.9} rough={0.2} rot={[Math.PI / 2, 0, 0]} />
        <mesh position={[-0.8, 1.17 - dripT * 0.22, 0.02]}><sphereGeometry args={[0.005, 6, 4]} /><meshStandardMaterial color="#C8E0F0" transparent opacity={0.8} /></mesh>
        {/* cutting board, half an onion, a kettle, a dish rack */}
        <Bx p={[0.0, 0.95, 0.08]} s={[0.42, 0.025, 0.28]} c="#B88A5A" r={0.6} />
        <mesh position={[0.05, 0.98, 0.08]} scale={[1, 0.7, 1]}><sphereGeometry args={[0.04, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#E8DCC0" roughness={0.6} /></mesh>
        <Cy p={[1.2, 1.02, -0.05]} r={0.08} r2={0.1} h={0.18} c="#B8BCC0" m={0.8} rough={0.2} />
        {/* the knife block: walnut, five handles (one gone once he takes it) */}
        <group position={[0.42, 0.93, 0.0]} rotation={[0.3, 0, 0]}>
          <Bx p={[0, 0.1, 0]} s={[0.14, 0.2, 0.1]} c="#3A2416" r={0.45} />
          {[-0.05, -0.025, 0, 0.025, 0.05].map((x, i) => (i === 2 && taken ? null : <Bx key={x} p={[x, 0.24 + (i % 2) * 0.01, 0]} s={[0.018, 0.1, 0.03]} c="#1A1A1E" r={0.4} />))}
        </group>
      </group>
      {/* window over the sink with blinds; moonlight in stripes */}
      <group position={[-0.8, 1.6, -1.98]}>
        <Screen p={[0, 0, 0.005]} w={0.9} h={0.7} glow={0.5} draw={drawMoon} />
        {Array.from({ length: 12 }).map((_, i) => <Bx key={i} p={[0, -0.33 + i * 0.06, 0.03]} s={[0.92, 0.03, 0.004]} c="#D8D4CA" rot={[0.7, 0, 0]} />)}
      </group>
      <spotLight position={[-0.8, 1.7, -2.6]} angle={0.5} penumbra={0.5} intensity={10} distance={6} color="#8AA8E8" castShadow />
      {/* the fridge (its little light), a pendant lamp hanging still */}
      <Bx p={[1.85, 0.95, -1.6]} s={[0.7, 1.9, 0.65]} c="#D8DCE0" m={0.4} r={0.35} />
      <Glow p={[1.62, 1.4, -1.27]} r={0.012} c="#5CFF7A" o={0.9} />
      <group position={[0.2, 2.6, -0.6]}>
        <Cy p={[0, -0.35, 0]} r={0.004} h={0.7} c="#1A1A1A" />
        <Cy p={[0, -0.75, 0]} r={0.05} r2={0.18} h={0.14} c="#2A3A3A" m={0.5} />
        <pointLight position={[0, -0.9, 0]} intensity={3.5} distance={3.5} color="#C8E0E0" castShadow />
      </group>
      <hemisphereLight args={["#5A6A8A", "#141618", 0.45]} />
    </group>
  );
};

// ---------------------------------------------------------------- RIVER + BRIDGE (night)
const drawWater = (f: number, ripple: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = "#04070C";
  g.fillRect(0, 0, W, H);
  // long reflections of the bridge lamps, broken by the moving surface
  for (const [x0, c] of [[0.3, "255,200,120"], [0.7, "255,200,120"], [0.52, "200,220,255"]] as [number, string][]) {
    for (let y = 0; y < H; y += 6) {
      const wob = Math.sin(y * 0.09 + f * 0.12) * 10 + Math.sin(y * 0.031 - f * 0.07) * 6;
      const a = 0.35 * (1 - y / H);
      g.fillStyle = `rgba(${c},${a})`;
      g.fillRect(x0 * W + wob - 6, y, 12 + Math.abs(wob) * 0.4, 3);
    }
  }
  // drifting ripple lines
  for (let i = 0; i < 60; i++) {
    const y = ((i * 37 + f * 0.6) % H);
    const x = (Math.sin(i * 9.1) * 0.5 + 0.5) * W;
    g.strokeStyle = `rgba(140,170,210,${0.08 + (i % 5) * 0.02})`;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x - 30, y);
    g.quadraticCurveTo(x, y - 3, x + 30, y);
    g.stroke();
  }
  // the rings where a body went in (expanding, fading)
  if (ripple > 0) {
    for (let k = 0; k < 4; k++) {
      const r = (ripple * 160 + k * 40) % 220;
      g.strokeStyle = `rgba(190,210,240,${0.5 * (1 - r / 220)})`;
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(W * 0.62, H * 0.7, r, r * 0.35, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }
};
const drawSkyline = (g: CanvasRenderingContext2D, W: number, H: number) => {
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "#060A16");
  gr.addColorStop(1, "#1A2238");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#04060C";
  for (let i = 0; i < 22; i++) {
    const h = H * (0.2 + Math.abs(Math.sin(i * 3.3)) * 0.4);
    g.fillRect((i / 22) * W, H - h, W / 22 - 2, h);
  }
  for (let i = 0; i < 90; i++) {
    g.fillStyle = Math.sin(i) > 0 ? "rgba(255,200,120,0.6)" : "rgba(160,200,255,0.5)";
    g.fillRect((Math.sin(i * 7.7) * 0.5 + 0.5) * W, H * 0.55 + (Math.sin(i * 3.1) * 0.5 + 0.5) * H * 0.42, 3, 3);
  }
  g.fillStyle = "#E8EEF8";
  g.beginPath();
  g.arc(W * 0.8, H * 0.18, 18, 0, Math.PI * 2);
  g.fill();
};
const River: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const ripple = shot === "F24" ? lf / len : shot === "F08" ? Math.max(0, (lf - len * 0.6) / (len * 0.4)) : 0;
  const { map: st, bump: stB } = useSurface("stoneblock", [6, 1], "#6A665E");
  return (
    <group>
      <color attach="background" args={["#04060C"]} />
      <fog attach="fog" args={["#0A1220", 6, 26]} />
      <Screen p={[0, 4, -16]} w={40} h={10} glow={0.5} draw={drawSkyline} />
      {/* the water: a wide plane with live reflections + ripples */}
      <Screen p={[0, 0, -3]} rot={[-Math.PI / 2, 0, 0]} w={30} h={12} glow={0.35} draw={drawWater(f, ripple)} />
      {/* the near bank: mud slope, stones, reeds that sway */}
      <mesh position={[0, -0.25, 5.2]} rotation={[-Math.PI / 2 + 0.08, 0, 0]}>
        <planeGeometry args={[30, 7]} />
        <meshStandardMaterial color="#1E1A16" roughness={0.6} metalness={0.1} />
      </mesh>
      {Array.from({ length: 40 }).map((_, i) => {
        const x = -6 + (i / 40) * 12 + Math.sin(i * 3.1) * 0.2;
        const sway = Math.sin(f * 0.05 + i * 0.7) * 0.06;
        return <Cy key={i} p={[x, 0.45, 1.9 + Math.sin(i * 1.7) * 0.25]} r={0.006} r2={0.012} h={0.9 + Math.sin(i * 2.3) * 0.2} c="#2A3220" rot={[sway, 0, sway * 0.5]} />;
      })}
      {Array.from({ length: 10 }).map((_, i) => <mesh key={`s${i}`} position={[-4 + i * 0.9, 0.02, 2.1 + Math.sin(i) * 0.3]} scale={[1, 0.5, 0.8]}><sphereGeometry args={[0.12 + (i % 3) * 0.05, 10, 8]} /><meshStandardMaterial color="#2A2A2A" roughness={0.4} /></mesh>)}
      {/* the stone bridge: deck, balustrade (stone blocks), two piers + arches, iron lamps with halos */}
      <group position={[0, 0, -3]}>
        <mesh position={[0, 2.5, 0]}>
          <boxGeometry args={[14, 0.5, 2.6]} />
          <meshStandardMaterial map={st} bumpMap={stB} bumpScale={0.03} roughness={0.85} />
        </mesh>
        <mesh position={[0, 2.95, 1.25]}>
          <boxGeometry args={[14, 0.4, 0.2]} />
          <meshStandardMaterial map={st} bumpMap={stB} bumpScale={0.03} roughness={0.85} />
        </mesh>
        <Bx p={[0, 3.18, 1.25]} s={[14.1, 0.07, 0.26]} c="#7A766E" r={0.8} />
        {Array.from({ length: 28 }).map((_, i) => <Cy key={i} p={[-6.75 + i * 0.5, 2.82, 1.25]} r={0.05} r2={0.07} h={0.0} c="#6A665E" />)}
        {[-3.2, 3.2].map((x) => (
          <mesh key={x} position={[x, 1.2, 0]}>
            <boxGeometry args={[1.2, 2.4, 2.4]} />
            <meshStandardMaterial map={st} bumpMap={stB} bumpScale={0.03} roughness={0.85} />
          </mesh>
        ))}
        {[-4.8, 0, 4.8].map((x) => (
          <group key={x} position={[x, 3.2, 1.25]}>
            <Cy p={[0, 0.9, 0]} r={0.04} h={1.8} c="#1A1A1E" m={0.7} />
            <Bx p={[0, 1.88, 0]} s={[0.22, 0.3, 0.22]} c="#1A1A1E" m={0.6} />
            <Glow p={[0, 1.86, 0]} r={0.09} c="#FFD090" o={0.95} />
            <Glow p={[0, 1.86, 0]} r={0.5} c="#FFB060" o={0.12} />
            <pointLight position={[0, 1.7, 0.4]} intensity={6} distance={7} color="#FFC080" />
          </group>
        ))}
      </group>
      <Mist f={f} n={18} seed={7} box={[[-7, 0.1, -4], [7, 0.8, 1.5]]} vel={[0.08, 0.02, 0]} r={1.1} c="#5A6A88" o={0.22} />
      <spotLight position={[3, 8, 6]} angle={0.6} penumbra={0.8} intensity={10} distance={24} color="#7A9AD8" castShadow />
      <hemisphereLight args={["#2A3A5A", "#05060A", 0.35]} />
    </group>
  );
};

// ---------------------------------------------------------------- PLAZA (the rule)
const drawMonster = (g: CanvasRenderingContext2D, W: number, H: number) => {
  // a tall shadow-man: elongated, long arms and fingers, no face (soft edges, like a cast shadow)
  g.clearRect(0, 0, W, H);
  g.filter = "blur(6px)";
  g.fillStyle = "rgba(0,0,0,0.92)";
  g.beginPath();
  g.ellipse(W / 2, H * 0.14, W * 0.09, H * 0.08, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(W * 0.38, H * 0.22);
  g.quadraticCurveTo(W / 2, H * 0.2, W * 0.62, H * 0.22);
  g.lineTo(W * 0.58, H * 0.62);
  g.lineTo(W * 0.62, H);
  g.lineTo(W * 0.38, H);
  g.lineTo(W * 0.42, H * 0.62);
  g.closePath();
  g.fill();
  for (const sd of [-1, 1]) {
    g.beginPath();
    g.moveTo(W / 2 + sd * W * 0.1, H * 0.24);
    g.quadraticCurveTo(W / 2 + sd * W * 0.32, H * 0.42, W / 2 + sd * W * 0.36, H * 0.72);
    g.lineTo(W / 2 + sd * W * 0.3, H * 0.72);
    g.quadraticCurveTo(W / 2 + sd * W * 0.24, H * 0.45, W / 2 + sd * W * 0.08, H * 0.32);
    g.fill();
    for (let k = 0; k < 4; k++) {
      g.fillRect(W / 2 + sd * W * (0.3 + k * 0.016), H * 0.72, W * 0.008, H * (0.08 + (k % 2) * 0.03));
    }
  }
  g.filter = "none";
};
const CROWD: [number, number, number][] = [[-1.6, 1.2, 0.1], [-0.9, 1.6, -0.1], [-0.2, 1.1, 0.05], [0.5, 1.5, -0.08], [1.2, 1.25, 0.1], [1.9, 1.7, -0.05], [-1.3, 2.3, 0.06], [0.1, 2.2, -0.04], [1.0, 2.4, 0.08]];
const Plaza: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const mon = useCanvas(256, 512, (g) => drawMonster(g, 256, 512), "monster");
  // belief: the shadow is full while they stare; in F16 they turn away and it fades
  const away = shot === "F16" ? clamp01((lf - len * 0.25) / (len * 0.4)) : 0;
  const { map: wall, bump: wallB } = useSurface("stoneblock", [5, 3], "#8A8478");
  return (
    <group>
      <color attach="background" args={["#05060A"]} />
      <fog attach="fog" args={["#0A0C14", 6, 22]} />
      <Surf kind="cobble" tint="#4A4A4C" size={[20, 14]} rep={[10, 7]} p={[0, 0, -1]} rot={[-Math.PI / 2, 0, 0]} rough={0.3} bump={0.02} m={0.15} />
      {/* the blank wall where the shadow stands; facades with lit windows either side */}
      <mesh position={[0, 3, -4.05]}>
        <planeGeometry args={[7, 6]} />
        <meshStandardMaterial map={wall} bumpMap={wallB} bumpScale={0.03} roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.6, -4.0]}><planeGeometry args={[2.6, 5.2]} /><meshBasicMaterial map={mon} transparent opacity={0.95 * (1 - away)} depthWrite={false} /></mesh>
      {[-5.5, 5.5].map((x, j) => (
        <group key={x} position={[x, 0, -3.2]} rotation={[0, j ? -0.5 : 0.5, 0]}>
          <Bx p={[0, 4, 0]} s={[4, 8, 0.4]} c="#3A3632" r={0.9} />
          {Array.from({ length: 12 }).map((_, i) => <Bx key={i} p={[-1.3 + (i % 4) * 0.85, 1.6 + Math.floor(i / 4) * 1.6, 0.21]} s={[0.5, 0.8, 0.02]} c={(i * 7) % 3 ? "#FFC880" : "#2A2A30"} e={(i * 7) % 3 ? "#FFB060" : undefined} ei={(i * 7) % 3 ? 0.7 : 0} />)}
        </group>
      ))}
      {/* the crowd: faceless silhouettes staring at the wall (turning away in F16) */}
      {CROWD.map(([x, z, ry], i) => {
        const turn = away * (1.4 + (i % 3) * 0.6) * (i % 2 ? 1 : -1);
        return (
          <group key={i} position={[x, 0, z]} rotation={[0, Math.PI + ry + turn + Math.sin(f * 0.02 + i) * 0.03, 0]}>
            <LpsCharacter look={{ ...LOOKS.puppet, height: 1.65 + (i % 4) * 0.06 }} pose={{ ...POSES.stand_idle, headPitch: -0.35 + away * 0.3 }} expr={{ mouth: "none" }} />
          </group>
        );
      })}
      {/* a lamp post throwing the light that casts the shadow */}
      <group position={[0.4, 0, 3.2]}>
        <Cy p={[0, 1.8, 0]} r={0.06} h={3.6} c="#1A1A1E" m={0.6} />
        <Bx p={[0, 3.7, 0]} s={[0.3, 0.4, 0.3]} c="#1A1A1E" m={0.6} />
        <Glow p={[0, 3.65, 0]} r={0.12} c="#FFD090" o={0.95} />
        <spotLight position={[0, 3.6, 0]} angle={0.7} penumbra={0.5} intensity={30} distance={14} color="#FFC890" castShadow />
      </group>
      <hemisphereLight args={["#2A3048", "#0A0806", 0.35]} />
    </group>
  );
};

// ---------------------------------------------------------------- L's ROOM
const drawLScreen = (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = "#F4F6F8";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#0A0A0C";
  g.font = `italic 900 ${Math.round(H * 0.72)}px Georgia, serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("L", W / 2, H * 0.54);
};
const caseCard = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, n: number, solved: boolean) => {
  g.fillStyle = "#C8A868";
  g.fillRect(x, y, w, h);
  g.fillStyle = "#B8985A";
  g.fillRect(x, y, w * 0.4, h * 0.08);
  g.fillStyle = "#3A3A3A";
  g.fillRect(x + w * 0.08, y + h * 0.18, w * 0.38, h * 0.36);
  g.fillStyle = "rgba(30,30,30,0.7)";
  for (let r = 0; r < 6; r++) g.fillRect(x + w * 0.52, y + h * (0.2 + r * 0.06), w * 0.38, 4);
  g.fillStyle = "#1A1A1E";
  g.font = `800 ${Math.round(h * 0.09)}px Inter, sans-serif`;
  g.fillText(`CASE ${n}`, x + w * 0.08, y + h * 0.7);
  // the wax-like seal (each case arrives "stamped like a letter")
  g.fillStyle = "#9A1A20";
  g.beginPath();
  g.arc(x + w * 0.8, y + h * 0.8, h * 0.09, 0, Math.PI * 2);
  g.fill();
  if (solved) {
    g.strokeStyle = "#2AD86A";
    g.lineWidth = 6;
    g.strokeRect(x + w * 0.05, y + h * 0.62, w * 0.5, h * 0.14);
    g.fillStyle = "#2AD86A";
    g.fillText("SOLVED", x + w * 0.08, y + h * 0.88);
  }
};
const drawCases = (lf: number, len: number, solvedN: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = "#081018";
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 3; i++) {
    const t0 = len * (0.1 + i * 0.25);
    const k = clamp01((lf - t0) / 8);
    if (k <= 0) continue;
    const e = 1 - Math.pow(1 - k, 3);
    const x = W * (0.05 + i * 0.32);
    caseCard(g, x, H * 0.18 - (1 - e) * H * 0.5, W * 0.28, H * 0.62, i + 1, i < solvedN);
  }
};
const drawLetter = (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = "#081018";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#EFE8D6";
  g.fillRect(W * 0.2, H * 0.08, W * 0.6, H * 0.84);
  g.fillStyle = "#1A1A22";
  g.font = `italic 600 ${Math.round(H * 0.07)}px Georgia, serif`;
  g.textAlign = "center";
  g.fillText("Wiesenstraße 9", W / 2, H * 0.46);
  g.fillText("Room 0", W / 2, H * 0.56);
  g.fillStyle = "#9A1A20";
  g.beginPath();
  g.arc(W / 2, H * 0.8, H * 0.05, 0, Math.PI * 2);
  g.fill();
};
const drawCam = (i: number, dead: boolean, f: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  if (dead) {
    g.fillStyle = "#020203";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(255,255,255,0.25)";
    g.font = `700 ${Math.round(H * 0.08)}px "Space Mono", monospace`;
    g.fillText("NO SIGNAL", W * 0.32, H * 0.55);
    return;
  }
  g.fillStyle = "#4A4C4E";
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "#2A2C2E";
  g.lineWidth = 3;
  const vx = W * (0.35 + i * 0.1);
  for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(vx + (x ? 60 : -60), H * 0.45 + (y ? 40 : -40));
    g.stroke();
  }
  g.fillStyle = "#6A4A2A";
  g.fillRect(vx - 14, H * 0.5, 28, 30);
  g.fillRect(vx - 14, H * 0.38, 6, 30);
  for (let y = 0; y < H; y += 4) {
    g.fillStyle = "rgba(0,0,0,0.15)";
    g.fillRect(0, y, W, 1);
  }
  g.fillStyle = "#E8F0F8";
  g.font = `700 ${Math.round(H * 0.08)}px "Space Mono", monospace`;
  g.fillText(`CAM ${i + 1}`, 10, H * 0.12);
  if (Math.floor(f / 15) % 2 === 0) {
    g.fillStyle = "#FF3A3A";
    g.beginPath();
    g.arc(W - 16, 16, 6, 0, Math.PI * 2);
    g.fill();
  }
};
const SugarTower: React.FC<{ p: V3; n: number }> = ({ p, n }) => (
  <group position={p}>
    {Array.from({ length: n }).map((_, i) => {
      const lvl = Math.floor(Math.sqrt(i * 2));
      return <Bx key={i} p={[((i * 7) % 3 - 1) * 0.017, 0.009 + lvl * 0.017, ((i * 5) % 3 - 1) * 0.017]} s={[0.016, 0.016, 0.016]} c="#F8F6F0" r={0.95} rot={[0, (i * 0.37) % 0.4, 0]} />;
    })}
  </group>
);
const LRoom: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const mode = ["F17", "F18"].includes(shot) ? "cases" : ["F19", "F21"].includes(shot) ? "solve" : shot === "F28" ? "letter" : ["F30", "F31"].includes(shot) ? "cams" : "L";
  const deadN = shot === "F31" ? Math.min(4, Math.floor((lf / len) * 5)) : 0;
  const solvedN = shot === "F19" ? 1 : shot === "F21" ? 2 : 0;
  const screenDraw =
    mode === "cases" ? drawCases(shot === "F17" ? lf * 0.4 : lf + len, len, 0)
    : mode === "solve" ? drawCases(len * 2, len, solvedN)
    : mode === "letter" ? drawLetter
    : null;
  return (
    <group>
      <color attach="background" args={["#020306"]} />
      <Room w={5.6} d={5} h={2.8} floor={{ kind: "carpet", tint: "#2A2E3A", tile: 1.0, rough: 0.95 }} wall={{ kind: "damask", tint: "#2A3240", tile: 1.0, rough: 0.85 }} ceil={{ kind: "drywall", tint: "#2A2C30", tile: 1.0 }} />
      {/* heavy drapes drawn shut on the window wall, a sliver of city light between them */}
      <group position={[2.77, 1.4, 0.4]} rotation={[0, -Math.PI / 2, 0]}>
        {Array.from({ length: 14 }).map((_, k) => <Cy key={k} p={[(k - 6.5) * 0.13 + (k > 6 ? 0.06 : -0.06), 0, Math.sin(k * 1.9) * 0.04]} r={0.07} h={2.7} c="#1A1E2A" rough={0.9} />)}
        <mesh position={[0, 0, -0.06]}><planeGeometry args={[0.1, 2.4]} /><meshBasicMaterial color="#5A6A8A" /></mesh>
      </group>
      <spotLight position={[3.5, 1.6, 0.4]} angle={0.15} penumbra={0.7} intensity={6} distance={6} color="#7A8AB8" />
      {/* the desk of screens: the big centre screen (L / the cases / the letter / the camera feeds) + side monitors */}
      <group position={[0, 0, -1.0]}>
        <Bx p={[0, 0.76, 0.1]} s={[2.4, 0.05, 0.8]} c="#2A2420" r={0.4} />
        {[-1.1, 1.1].map((x) => <Bx key={x} p={[x, 0.38, 0.1]} s={[0.06, 0.76, 0.76]} c="#2A2420" r={0.5} />)}
        {mode === "cams" ? (
          [0, 1, 2, 3].map((i) => <Screen key={i} p={[-0.33 + (i % 2) * 0.66, 1.48 - Math.floor(i / 2) * 0.38, 0.12]} w={0.64} h={0.36} glow={1.0} draw={drawCam(i, i < deadN, f + i * 7)} />)
        ) : (
          <Screen p={[0, 1.3, 0.12]} w={1.3} h={0.74} glow={1.0} draw={screenDraw ?? drawLScreen} />
        )}
        <Bx p={[0, 1.3, 0.08]} s={[1.38, 0.82, 0.05]} c="#0A0A0C" r={0.3} />
        {[-1, 1].map((sd) => (
          <group key={sd} position={[sd * 0.95, 1.12, 0.25]} rotation={[0, -sd * 0.45, 0]}>
            <Bx p={[0, 0, -0.02]} s={[0.5, 0.32, 0.03]} c="#0A0A0C" r={0.3} />
            <Screen p={[0, 0, 0.001]} w={0.46} h={0.28} glow={0.7} draw={(g, W, H) => {
              g.fillStyle = "#06121A";
              g.fillRect(0, 0, W, H);
              for (let i = 0; i < 14; i++) {
                g.fillStyle = `rgba(90,200,255,${0.25 + (i % 3) * 0.12})`;
                g.fillRect(10, 10 + i * (H / 15), (W - 20) * (0.3 + 0.6 * Math.abs(Math.sin(i * 1.7 + sd + Math.floor(f / 30)))), 3);
              }
            }} />
          </group>
        ))}
        {/* laptop, keyboard, a plate of strawberry shortcake, tea, sugar-cube towers, wrappers, papers */}
        <Bx p={[0.0, 0.795, 0.42]} s={[0.46, 0.02, 0.15]} c="#14161A" r={0.4} />
        <group position={[0.68, 0.79, 0.35]}>
          <Cy p={[0, 0.006, 0]} r={0.1} h={0.008} c="#F4F2EC" rough={0.2} />
          <mesh position={[0, 0.04, 0]} rotation={[0, 0.6, 0]}><cylinderGeometry args={[0.06, 0.06, 0.06, 3, 1, false, 0, 1.2]} /><meshStandardMaterial color="#F4ECDC" roughness={0.6} /></mesh>
          <mesh position={[0.02, 0.08, 0.01]}><sphereGeometry args={[0.014, 10, 8]} /><meshStandardMaterial color="#D8243A" roughness={0.4} /></mesh>
        </group>
        <Cy p={[-0.62, 0.81, 0.4]} r={0.034} r2={0.026} h={0.05} c="#F4F2EC" rough={0.25} />
        <Steam f={f} p={[-0.62, 0.84, 0.4]} seed={4} n={6} o={0.22} />
        <SugarTower p={[-0.85, 0.785, 0.2]} n={15} />
        <SugarTower p={[0.95, 0.785, 0.12]} n={10} />
        <SugarTower p={[-0.4, 0.785, 0.25]} n={6} />
        {Array.from({ length: 6 }).map((_, i) => <Bx key={i} p={[-0.3 + i * 0.12, 0.79, 0.3 - (i % 2) * 0.1]} s={[0.04, 0.004, 0.025]} c={["#E84A5A", "#4AA8E8", "#E8C84A"][i % 3]} rot={[0, i, 0]} r={0.3} />)}
        <pointLight position={[0.0, 0.85, 1.05]} intensity={1.3} distance={2.2} color="#B8D4FF" />
      </group>
      {Array.from({ length: 9 }).map((_, i) => <Bx key={`p${i}`} p={[-1.2 + (i % 3) * 0.8 + Math.sin(i) * 0.2, 0.004, 0.6 + Math.floor(i / 3) * 0.5]} s={[0.21, 0.002, 0.29]} c="#E8E4DA" rot={[0, i * 0.8, 0]} r={0.9} />)}
      <Chair p={[0, 0, 0.25]} ry={Math.PI} c="#1E2028" />
      {/* the sofa in the dark, a standing lamp switched off */}
      <group position={[-1.9, 0, 1.4]} rotation={[0, 0.9, 0]}>
        <Bx p={[0, 0.25, 0]} s={[1.6, 0.4, 0.8]} c="#20242E" r={0.8} />
        <Bx p={[0, 0.6, -0.32]} s={[1.6, 0.5, 0.16]} c="#20242E" r={0.8} />
      </group>
      <hemisphereLight args={["#1A2238", "#020204", 0.25]} />
    </group>
  );
};

// ---------------------------------------------------------------- the CONCRETE room
const Concrete: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const sw = Math.sin(f * 0.045) * 0.07 + Math.sin(f * 0.017) * 0.03; // the bulb drifts on its cord
  const camsOn = !at(shot, "F31");
  const doorOpen = shot === "F32" ? clamp01((lf - 4) / (len * 0.45)) : at(shot, "F33") ? 0.2 : 0;
  const L = 0.7;
  return (
    <group>
      <color attach="background" args={["#030304"]} />
      <Room w={4.6} d={5} h={3} floor={{ kind: "concrete", tint: "#5A5A58", tile: 1.4, rough: 0.7, bump: 0.015 }} wall={{ kind: "concrete", tint: "#6A6A66", tile: 1.6, rough: 0.9, bump: 0.02 }} ceil={{ kind: "concrete", tint: "#4A4A48", tile: 1.6 }} />
      {/* a floor drain, damp patches, a crack */}
      <Cy p={[0.6, 0.004, 0.4]} r={0.08} h={0.006} c="#2A2A2A" m={0.6} />
      <mesh position={[-0.8, 0.003, 0.9]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.45, 24]} /><meshStandardMaterial color="#3A3A38" roughness={0.15} metalness={0.2} transparent opacity={0.6} /></mesh>
      {/* the one wooden chair */}
      <group position={[0, 0, -0.65]}>
        <Bx p={[0, 0.45, 0]} s={[0.46, 0.04, 0.44]} c="#7A5634" r={0.6} />
        <Bx p={[0, 0.8, -0.2]} s={[0.44, 0.06, 0.03]} c="#7A5634" r={0.6} />
        <Bx p={[0, 0.66, -0.2]} s={[0.44, 0.04, 0.03]} c="#7A5634" r={0.6} />
        {[[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]].map(([x, z], i) => <Bx key={i} p={[x, z < 0 ? 0.42 : 0.22, z]} s={[0.035, z < 0 ? 0.84 : 0.44, 0.035]} c="#6A4A2A" r={0.6} />)}
      </group>
      {/* the bulb on its cord: a pendulum drifting; its light moves the shadows */}
      <group position={[0, 3, -0.35]} rotation={[sw, 0, sw * 0.6]}>
        <Cy p={[0, -L / 2, 0]} r={0.004} h={L} c="#1A1A1A" />
        <Cy p={[0, -L - 0.03, 0]} r={0.016} h={0.05} c="#3A3A3A" m={0.6} />
        <mesh position={[0, -L - 0.09, 0]}><sphereGeometry args={[0.045, 16, 12]} /><meshStandardMaterial color="#FFF4D8" emissive="#FFD8A0" emissiveIntensity={2.2} /></mesh>
        <Glow p={[0, -L - 0.09, 0]} r={0.25} c="#FFD8A0" o={0.15} />
        <pointLight position={[0, -L - 0.1, 0]} intensity={20} distance={7} color="#FFD8A8" castShadow />
      </group>
      {/* the heavy steel door (+z wall): frame, rivets, a lever handle; opens onto cold corridor light */}
      <group position={[0, 0, 2.47]}>
        <mesh position={[0, 1.05, -0.01]}><planeGeometry args={[1.0, 2.1]} /><meshBasicMaterial color={doorOpen > 0 ? "#BFD0E8" : "#0A0A0A"} /></mesh>
        <group position={[0.5, 0, -0.03]} rotation={[0, doorOpen * 1.5, 0]}>
          <group position={[-0.5, 0, 0]}>
            <Bx p={[0, 1.05, 0]} s={[0.98, 2.08, 0.06]} c="#3A3E44" m={0.6} r={0.45} />
            {Array.from({ length: 16 }).map((_, i) => <mesh key={i} position={[-0.42 + (i % 2) * 0.84, 0.15 + Math.floor(i / 2) * 0.26, -0.035]}><sphereGeometry args={[0.012, 8, 6]} /><meshStandardMaterial color="#5A5E64" metalness={0.8} roughness={0.35} /></mesh>)}
            <Bx p={[0.36, 1.05, -0.05]} s={[0.14, 0.03, 0.03]} c="#8A8E94" m={0.9} r={0.25} />
          </group>
        </group>
        {[-0.55, 0.55].map((x) => <Bx key={x} p={[x, 1.08, -0.02]} s={[0.1, 2.2, 0.1]} c="#2A2C30" m={0.5} r={0.5} />)}
        <Bx p={[0, 2.17, -0.02]} s={[1.2, 0.1, 0.1]} c="#2A2C30" m={0.5} r={0.5} />
        {doorOpen > 0 ? <spotLight position={[0, 1.6, 1.5]} angle={0.5} penumbra={0.4} intensity={25 * doorOpen} distance={7} color="#BFD4FF" castShadow /> : null}
      </group>
      {/* four corner cameras with red lights (dead after F31) */}
      {[[-2.2, -2.4], [2.2, -2.4], [-2.2, 2.4], [2.2, 2.4]].map(([x, z], i) => (
        <group key={i} position={[x, 2.75, z]} rotation={[0.5, Math.atan2(-x, -z), 0]}>
          <Bx p={[0, 0, 0]} s={[0.1, 0.08, 0.18]} c="#D8DCE0" m={0.4} r={0.4} />
          <Cy p={[0, 0, 0.1]} r={0.03} h={0.04} c="#1A1A1E" rot={[Math.PI / 2, 0, 0]} />
          {camsOn ? <Glow p={[0.035, 0.03, 0.09]} r={0.008} c="#FF2A2A" o={Math.floor(f / 20) % 2 ? 1 : 0.4} /> : null}
        </group>
      ))}
      <Motes f={f} n={50} seed={5} box={[[-0.9, 0.5, -1.4], [0.9, 2.4, 0.6]]} c="#FFE8C0" o={0.5} />
      <hemisphereLight args={["#3A3E48", "#0A0908", 0.25]} />
    </group>
  );
};

export const SET_VIEWS: Record<string, React.FC<SetProps>> = { warm: Warm, kitchen: Kitchen, river: River, plaza: Plaza, lroom: LRoom, concrete: Concrete };
export const SET_LIGHT: Record<string, { k: number; rim: string; bg: string; fill?: number }> = {
  warm: { k: 0.75, rim: "#FFD8A0", bg: "#1A1008", fill: 0.35 },
  kitchen: { k: 0.4, rim: "#9AB8E8", bg: "#05070A", fill: 0.18 },
  river: { k: 0.35, rim: "#8AA8E8", bg: "#04060C", fill: 0.14 },
  plaza: { k: 0.35, rim: "#FFC890", bg: "#05060A", fill: 0.12 },
  lroom: { k: 0.22, rim: "#8AB8FF", bg: "#020306", fill: 0.12 },
  concrete: { k: 0.5, rim: "#BFD0E8", bg: "#030304", fill: 0.24 },
};
