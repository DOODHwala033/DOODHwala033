// EP55 sets, fully dressed. Every floor/wall/ceiling carries a procedural colour + bump texture (src/Lps/textures.ts),
// every room is lit for its feeling, with ONE warm accent per scene. Walls face inward (front side only).
//  study     — Wayne Manor at night: herringbone oak parquet, raised oak wainscot under burgundy damask, a coffered ceiling,
//              the brick fireplace (live fire = the warm accent), grandfather clock, bookcases, wingback chairs, a Persian rug,
//              tall rain-streaked windows with heavy drapes, the antique cradle telephone on its side table
//  cave      — the Batcave: wet rock all round, a steel-grate platform, the monitor wall (Alfred's room glowing amber on it),
//              the console, stalactites, a waterfall with mist, bats overhead; cold blue
//  lightroom — Light's bedroom: oak boards, cream walls, the desk lamp (warm accent), the Death Note with live handwriting,
//              bed, bookcase, night window, a TV with the news
//  sickroom  — a manor bedroom turned ward: four-poster bed, IV stand with a drip, a live heart monitor, doctors; grey dawn
//  gala      — marble floor, fluted columns, chandeliers, bokeh, silhouetted guests, camera flashes
//  void      — black stage: a single spotlight on the notebook; the man on strings
import { AdditiveBlending, BackSide, DoubleSide } from "three";
import type { Anchor, SetProps } from "../LpsEp03/sets";
import { Screen } from "../LpsEp02/sets";
import { useCanvas, useSurface, type Surface } from "../Lps/textures";
import { burst, clamp01 } from "../Lps/physkit";

type V3 = [number, number, number];
export const ANCHORS: Record<string, Anchor> = {
  // study: fireplace on the back wall (-z), the phone table at the right, the window wall on the left
  "s.center": { p: [0, 1.3, 0], yaw: 0 },
  "s.alfred": { p: [-0.6, 0, 0.4], yaw: 30 },
  "s.alfTea": { p: [0.35, 0, -0.3], yaw: -70 },
  "s.phone": { p: [1.85, 0.82, -0.6], yaw: -90 },
  "s.alfPhone": { p: [1.45, 0, -0.35], yaw: 70 },
  "s.bat": { p: [-1.2, 0, 1.3], yaw: 140 },
  "s.batDoor": { p: [-0.4, 0, 1.9], yaw: 160 },
  "s.batSmash": { p: [1.4, 0, -0.1], yaw: 80 },
  "s.hold": { p: [1.2, 0, -0.2], yaw: 60 },
  "s.holdHead": { p: [1.14, 0.68, 0.75], yaw: 60 },
  "s.clock": { p: [-2.9, 1.4, -1.9], yaw: 45 },
  "s.cup": { p: [0.95, 0.66, -0.55], yaw: 0 },
  "s.fire": { p: [0, 0.6, -2.6], yaw: 0 },
  // cave
  "c.center": { p: [0, 1.4, 0], yaw: 0 },
  "c.bat": { p: [0, 0, 0.9], yaw: 180 },
  "c.console": { p: [0, 0.95, 0.2], yaw: 0 },
  "c.wall": { p: [0, 1.9, -0.9], yaw: 0 },
  "c.note": { p: [0.85, 0.98, 0.35], yaw: 0 },
  // Light's room
  "r.center": { p: [0, 1.2, 0], yaw: 0 },
  "r.light": { p: [0, 0, -0.45], yaw: 180 },
  "r.desk": { p: [0, 0.78, -1.0], yaw: 0 },
  "r.note": { p: [0.05, 0.8, -0.98], yaw: 0 },
  "r.page": { p: [0.215, 0.806, -0.98], yaw: 0 },
  "r.tv": { p: [1.6, 1.0, 0.4], yaw: -90 },
  // sickroom
  "k.center": { p: [0, 1.2, 0], yaw: 0 },
  "k.bed": { p: [0, 0.62, -0.4], yaw: 0 },
  "k.doc1": { p: [-1.0, 0, 0.2], yaw: 120 },
  "k.doc2": { p: [1.0, 0, 0.1], yaw: -110 },
  "k.doc3": { p: [0.3, 0, 1.1], yaw: 190 },
  "k.monitor": { p: [1.05, 1.25, -1.0], yaw: -40 },
  // gala
  "g.center": { p: [0, 1.5, 0], yaw: 0 },
  "g.bruce": { p: [0, 0, 0], yaw: 0 },
  // void
  "v.center": { p: [0, 1.0, 0], yaw: 0 },
  "v.note": { p: [0, 0.92, 0], yaw: 0 },
  "v.page": { p: [0.165, 0.916, 0], yaw: 0 },
  "v.puppet": { p: [0, 0.35, -0.4], yaw: 0 },
};
export const ORDER = Array.from({ length: 44 }, (_, i) => `E${String(i + 1).padStart(2, "0")}`);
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
const Telephone: React.FC<{ p: V3; ry?: number; ring?: number; lifted?: boolean; f: number }> = ({ p, ry = 0, ring = 0, lifted, f }) => {
  const j = ring * Math.sin(f * 2.6);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <mesh castShadow position={[0, 0.045, 0]} scale={[1, 0.6, 1.1]}>
        <sphereGeometry args={[0.1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#0E0E10" roughness={0.25} metalness={0.2} />
      </mesh>
      <Cy p={[0, 0.012, 0]} r={0.11} h={0.024} c="#0E0E10" rough={0.25} />
      {/* rotary dial: chrome ring, finger wheel with 10 holes, number card centre */}
      <group position={[0, 0.07, 0.085]} rotation={[-0.75, 0, 0]}>
        <Cy p={[0, 0, 0]} r={0.05} h={0.008} c="#D8DADE" m={0.9} rough={0.2} rot={[Math.PI / 2, 0, 0]} />
        {Array.from({ length: 10 }).map((_, i) => {
          const a = -0.5 + (i / 10) * Math.PI * 1.65;
          return <Cy key={i} p={[Math.cos(a) * 0.035, Math.sin(a) * 0.035, 0.005]} r={0.007} h={0.006} c="#1A1A1C" rot={[Math.PI / 2, 0, 0]} />;
        })}
        <Cy p={[0, 0, 0.006]} r={0.016} h={0.004} c="#F4F0E4" rot={[Math.PI / 2, 0, 0]} />
      </group>
      {/* cradle prongs */}
      {[-0.06, 0.06].map((x) => <Bx key={x} p={[x, 0.11, -0.01]} s={[0.018, 0.05, 0.03]} c="#0E0E10" r={0.3} />)}
      {lifted ? null : (
        <group position={[0, 0.15 + Math.abs(j) * 0.012, -0.01]} rotation={[0, 0, j * 0.06]}>
          <Bx p={[0, 0, 0]} s={[0.2, 0.032, 0.036]} c="#0E0E10" r={0.3} />
          {[-0.1, 0.1].map((x) => <Bx key={x} p={[x, -0.018, 0]} s={[0.05, 0.04, 0.05]} c="#0E0E10" r={0.3} />)}
        </group>
      )}
      {/* the cord */}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[-0.11 - i * 0.012, 0.02, 0.02 + i * 0.03]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.01, 0.003, 6, 12]} />
          <meshStandardMaterial color="#0E0E10" roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
};
// a handset hanging off the table on its coiled cord: a damped pendulum (released with a swing, settles)
const HangingHandset: React.FC<{ p: V3; t: number }> = ({ p, t }) => {
  const a = t <= 0 ? 0 : 0.9 * Math.exp(-t * 0.9) * Math.cos(t * 4.2);
  const drop = Math.min(1, t * 3);
  const L = 0.42 * drop;
  return (
    <group position={p} rotation={[a, 0, a * 0.3]}>
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} position={[0, -(i / 10) * L, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.012, 0.003, 6, 12]} />
          <meshStandardMaterial color="#0E0E10" roughness={0.4} />
        </mesh>
      ))}
      <group position={[0, -L - 0.08, 0]} rotation={[0, 0, Math.PI / 2 - 0.2]}>
        <Bx p={[0, 0, 0]} s={[0.2, 0.032, 0.036]} c="#0E0E10" r={0.3} />
        {[-0.1, 0.1].map((x) => <Bx key={x} p={[x, -0.018, 0]} s={[0.05, 0.04, 0.05]} c="#0E0E10" r={0.3} />)}
      </group>
    </group>
  );
};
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
const Wingback: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.3, 0]} s={[0.78, 0.3, 0.74]} c="#4A1A14" r={0.55} />
    <Bx p={[0, 0.48, 0.02]} s={[0.62, 0.1, 0.62]} c="#5A2218" r={0.6} />
    <Bx p={[0, 0.9, -0.32]} s={[0.78, 0.95, 0.14]} c="#4A1A14" r={0.55} />
    {[-1, 1].map((sd) => (
      <group key={sd}>
        <Bx p={[sd * 0.36, 0.56, 0]} s={[0.1, 0.22, 0.7]} c="#4A1A14" r={0.55} />
        <Bx p={[sd * 0.37, 1.05, -0.2]} s={[0.08, 0.5, 0.3]} c="#4A1A14" r={0.55} rot={[0, sd * -0.25, 0]} />
      </group>
    ))}
    {/* chesterfield buttons on the back */}
    {Array.from({ length: 12 }).map((_, i) => <mesh key={i} position={[-0.27 + (i % 4) * 0.18, 0.75 + Math.floor(i / 4) * 0.2, -0.245]}><sphereGeometry args={[0.012, 8, 6]} /><meshStandardMaterial color="#2A0E0A" roughness={0.4} /></mesh>)}
    {[[-0.32, -0.3], [0.32, -0.3], [-0.32, 0.3], [0.32, 0.3]].map(([x, z], i) => <Cy key={i} p={[x, 0.07, z]} r={0.025} r2={0.018} h={0.14} c="#2A180C" />)}
  </group>
);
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

// ---------------------------------------------------------------- STUDY (Wayne Manor)
const STUDY_NIGHT = ["E28", "E29", "E30", "E31", "E32", "E33", "E34", "E35", "E36", "E37", "E38", "E39", "E40", "E41"];
const Study: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const rug = useCanvas(512, 340, drawRug, "rug");
  const night = STUDY_NIGHT.includes(shot);
  // Alfred's warm light goes cold as he dies (E40 across the shot, held cold in E41)
  const cold = shot === "E40" ? clamp01((lf - len * 0.2) / (len * 0.6)) : shot === "E41" ? 1 : 0;
  const flashAt = shot === "E06" ? 18 : shot === "E28" ? 8 : -99;
  const flash = lf >= flashAt && lf < flashAt + 6 ? (lf - flashAt < 2 ? 1 : Math.exp(-(lf - flashAt - 2) * 0.9)) : 0;
  const ring = shot === "E29" ? (Math.floor(lf / 9) % 2 === 0 ? 1 : 0) : 0;
  const lifted = (shot === "E30" && lf > 9) || ["E33", "E34", "E39"].includes(shot);
  const fallen = shot === "E39" ? lf - len * 0.45 : shot === "E40" || shot === "E41" ? 60 + lf : -1;
  const smashT = shot === "E24" ? (lf - len * 0.45) / 30 : -1;
  const shards = smashT > 0 ? burst(smashT, { seed: 5, n: 18, origin: [1.85, 0.95, -0.6], dir: [0, 0.6, 0.4], speed: 2.2, spread: 1.6, size: [0.015, 0.04], floorY: 0.0 }) : [];
  // the clock: ticking toward midnight on the last night (E28-E39); 12:00 at E39
  const hh = night ? 11 : 9;
  const mm = shot === "E39" ? 59.6 + Math.min(0.4, lf / 30) : night ? 52 + ORDER.indexOf(shot) * 0.4 - 27 * 0.4 + 0 : 20;
  const W = 7;
  const D = 6;
  const Hh = 3.4;
  return (
    <group>
      <color attach="background" args={["#060408"]} />
      <Room w={W} d={D} h={Hh} floor={{ kind: "parquet", tint: "#6A4426", tile: 1.4, rough: 0.35, bump: 0.008 }} wall={{ kind: "damask", tint: "#4A1C22", tile: 1.1, rough: 0.8 }} ceil={{ kind: "panel", tint: "#2A1A10", tile: 1.4, rough: 0.6 }} />
      {/* raised oak wainscot (1.15 m) on all four walls + a moulded dado rail + crown moulding */}
      {[[0, -D / 2 + 0.02, 0, W], [0, D / 2 - 0.02, Math.PI, W], [-W / 2 + 0.02, 0, Math.PI / 2, D], [W / 2 - 0.02, 0, -Math.PI / 2, D]].map(([x, z, ry, L], i) => (
        <group key={i} position={[x as number, 0, z as number]} rotation={[0, ry as number, 0]}>
          <Surf kind="panel" tint="#4A2E18" size={[L as number, 1.15]} rep={[(L as number) / 1.0, 1]} p={[0, 0.575, 0.005]} rot={[0, 0, 0]} rough={0.45} bump={0.02} />
          <Bx p={[0, 1.17, 0.02]} s={[L as number, 0.05, 0.05]} c="#3A2212" r={0.4} />
          <Bx p={[0, Hh - 0.08, 0.04]} s={[L as number, 0.16, 0.08]} c="#3A2212" r={0.4} />
        </group>
      ))}
      {/* coffered ceiling beams */}
      {[-2, 0, 2].map((x) => <Bx key={`bx${x}`} p={[x, Hh - 0.08, 0]} s={[0.14, 0.14, D]} c="#2A180C" r={0.5} />)}
      {[-1.5, 0, 1.5].map((z) => <Bx key={`bz${z}`} p={[0, Hh - 0.08, z]} s={[W, 0.14, 0.14]} c="#2A180C" r={0.5} />)}
      {/* the fireplace: brick firebox, marble surround, carved mantel shelf, brass fender + tools; THE warm accent */}
      <group position={[0, 0, -D / 2 + 0.25]}>
        <Surf kind="brick" tint="#6A3424" size={[0.95, 0.85]} rep={[1, 1]} p={[0, 0.45, -0.18]} rot={[0, 0, 0]} rough={0.9} bump={0.02} />
        <Bx p={[0, 0.45, -0.1]} s={[0.04, 0.9, 0.2]} c="#1A100A" />
        <Bx p={[-0.6, 0.6, 0]} s={[0.28, 1.2, 0.3]} c="#D8D0C4" r={0.25} />
        <Bx p={[0.6, 0.6, 0]} s={[0.28, 1.2, 0.3]} c="#D8D0C4" r={0.25} />
        <Bx p={[0, 1.1, 0]} s={[1.5, 0.24, 0.3]} c="#D8D0C4" r={0.25} />
        <Bx p={[0, 1.25, 0.04]} s={[1.75, 0.06, 0.42]} c="#E4DCD0" r={0.2} />
        <Bx p={[0, 0.02, 0.25]} s={[1.6, 0.04, 0.4]} c="#C8C0B4" r={0.25} />
        <Bx p={[0, 0.06, 0.38]} s={[1.0, 0.06, 0.02]} c="#C9A84A" m={0.9} r={0.25} />
        {[-0.75, -0.7].map((x) => <Cy key={x} p={[x, 0.32, 0.3]} r={0.008} h={0.6} c="#C9A84A" m={0.9} rough={0.25} />)}
        <Fire f={f} p={[0, 0.08, -0.05]} s={1.1} low={night ? 0.35 + cold * 0.6 : 0} />
        {/* mantel: a carriage clock, two candlesticks, a framed photo (young Bruce + Alfred, back to camera) */}
        <Bx p={[0, 1.36, 0.05]} s={[0.16, 0.18, 0.08]} c="#3A2212" r={0.4} />
        <mesh position={[0, 1.38, 0.092]}><circleGeometry args={[0.05, 20]} /><meshStandardMaterial color="#EDE4CC" /></mesh>
        {[-0.55, 0.55].map((x) => (
          <group key={x} position={[x, 1.28, 0.05]}>
            <Cy p={[0, 0.1, 0]} r={0.025} r2={0.04} h={0.2} c="#C9A84A" m={0.9} rough={0.25} />
            <Cy p={[0, 0.25, 0]} r={0.012} h={0.1} c="#F4F0E4" />
            <Glow p={[0, 0.32, 0]} r={0.012} c="#FFC060" o={0.9} />
            <Glow p={[0, 0.32, 0]} r={0.05} c="#FFA040" o={0.18} />
          </group>
        ))}
        <Bx p={[0.3, 1.38, 0.05]} s={[0.14, 0.18, 0.02]} c="#8A6A2A" m={0.6} r={0.4} rot={[-0.1, 0.3, 0]} />
        <Painting p={[0, 2.25, -0.08]} w={0.8} h={1.0} />
      </group>
      {/* bookcases flanking the fireplace, floor to near-ceiling */}
      <Bookcase p={[-1.85, 0, -D / 2 + 0.08]} ry={0} w={1.5} h={2.9} />
      <Bookcase p={[1.85, 0, -D / 2 + 0.08]} ry={0} w={1.5} h={2.9} />
      {/* the window wall (left): two tall windows with rain, mullions, heavy velvet drapes on rings, tie-backs */}
      {[-1.2, 1.2].map((z, i) => (
        <group key={z} position={[-W / 2 + 0.03, 1.75, z]} rotation={[0, Math.PI / 2, 0]}>
          <Screen p={[0, 0, 0.01]} w={1.1} h={2.1} glow={0.55} draw={drawRain(f + i * 37, flash)} />
          <Bx p={[0, 0, 0.03]} s={[0.04, 2.1, 0.04]} c="#2A180C" />
          {[-0.5, 0, 0.5].map((y) => <Bx key={y} p={[0, y, 0.03]} s={[1.1, 0.035, 0.04]} c="#2A180C" />)}
          <Bx p={[0, 0, 0.0]} s={[1.24, 2.24, 0.03]} c="#2A180C" />
          {[-1, 1].map((sd) => (
            <group key={sd} position={[sd * 0.72, 0, 0.12]}>
              {Array.from({ length: 5 }).map((_, k) => <Cy key={k} p={[(k - 2) * 0.06, -0.05, Math.sin(k * 1.7) * 0.03]} r={0.05} h={2.5} c="#3A0E14" rough={0.85} />)}
              <Bx p={[0, -0.3, 0.06]} s={[0.36, 0.04, 0.06]} c="#C9A84A" m={0.8} />
            </group>
          ))}
          <Cy p={[0, 1.32, 0.14]} r={0.025} h={2.1} c="#C9A84A" m={0.9} rough={0.3} rot={[0, 0, Math.PI / 2]} />
        </group>
      ))}
      {flash > 0 ? <pointLight position={[-W / 2 + 0.5, 2.0, 0]} intensity={30 * flash} distance={9} color="#C8D8FF" /> : null}
      {/* Persian rug, two wingbacks facing the fire, a low tea table (cup + saucer = the "tea poured wrong" cup) */}
      <mesh position={[0, 0.006, -0.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[3.4, 2.3]} /><meshStandardMaterial map={rug} roughness={0.95} /></mesh>
      {Array.from({ length: 20 }).map((_, i) => <Bx key={`fr${i}`} p={[-1.62 + i * 0.17, 0.004, -1.78]} s={[0.012, 0.004, 0.08]} c="#E8DCC0" />)}
      <Wingback p={[-1.1, 0, -1.2]} ry={0.5} />
      <Wingback p={[1.1, 0, -1.4]} ry={-0.55} />
      <group position={[0.9, 0, -0.6]}>
        <Cy p={[0, 0.6, 0]} r={0.32} h={0.04} c="#3A2212" rough={0.35} />
        <Cy p={[0, 0.3, 0]} r={0.04} h={0.58} c="#2A180C" />
        <Cy p={[0, 0.03, 0]} r={0.18} h={0.04} c="#2A180C" />
        {/* the cup on its saucer */}
        <Cy p={[0.05, 0.625, 0.05]} r={0.06} r2={0.055} h={0.008} c="#F4F2EC" rough={0.25} />
        <Cy p={[0.05, 0.655, 0.05]} r={0.034} r2={0.026} h={0.05} c="#F4F2EC" rough={0.25} />
        <Cy p={[0.05, 0.679, 0.05]} r={0.031} h={0.003} c="#8A5A2A" rough={0.2} />
        {shot === "E21" || shot === "E20" ? <TeaSpill lf={lf} len={len} /> : <Steam f={f} p={[0.05, 0.69, 0.05]} seed={3} n={6} o={0.26} />}
      </group>
      {/* the phone table (right) + the telephone; a reading lamp with a green banker's shade */}
      <group position={[W / 2 - 1.65, 0, -0.6]}>
        <Bx p={[0, 0.78, 0]} s={[0.5, 0.04, 0.4]} c="#3A2212" r={0.35} />
        {[[-0.21, -0.16], [0.21, -0.16], [-0.21, 0.16], [0.21, 0.16]].map(([x, z], i) => <Cy key={i} p={[x, 0.39, z]} r={0.018} r2={0.012} h={0.78} c="#2A180C" />)}
        <Bx p={[0, 0.62, 0]} s={[0.44, 0.12, 0.34]} c="#3A2212" r={0.45} />
        {smashT > 0 ? null : <Telephone p={[0, 0.8, 0.02]} ry={-Math.PI / 2} ring={ring} lifted={lifted || fallen >= 0} f={f} />}
        {fallen >= 0 ? <HangingHandset p={[-0.24, 0.8, 0.05]} t={fallen / 30} /> : null}
      </group>
      {shards.map((c, i) => (
        <mesh key={i} position={c.p} rotation={c.rot}>
          <boxGeometry args={[c.s, c.s * 0.4, c.s * 0.7]} />
          <meshStandardMaterial color="#0E0E10" roughness={0.3} />
        </mesh>
      ))}
      <GrandfatherClock p={[-W / 2 + 0.45, 0, -D / 2 + 0.6]} ry={0.6} f={f} hh={hh} mm={mm} />
      {/* wall sconces (warm), a chandelier (cold crystals, unlit candles at night) */}
      {[-2.5, 2.5].map((x) => (
        <group key={x} position={[x, 2.0, -D / 2 + 0.06]}>
          <Bx p={[0, 0, 0.04]} s={[0.08, 0.2, 0.06]} c="#C9A84A" m={0.9} r={0.3} />
          <Cy p={[0, 0.14, 0.14]} r={0.06} r2={0.04} h={0.1} c="#F0D8A8" e="#FFC070" ei={0.9 * (1 - cold * 0.8)} />
          <pointLight position={[0, 0.1, 0.3]} intensity={2.2 * (1 - cold * 0.8)} distance={3} color="#FFB870" />
        </group>
      ))}
      <group position={[0, Hh - 0.6, -0.3]}>
        <Cy p={[0, 0.3, 0]} r={0.01} h={0.6} c="#C9A84A" m={0.9} />
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.35, 0.015, 8, 32]} /><meshStandardMaterial color="#C9A84A" metalness={0.9} roughness={0.3} /></mesh>
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <mesh key={i} position={[Math.cos(a) * 0.35, -0.08, Math.sin(a) * 0.35]}><octahedronGeometry args={[0.03]} /><meshPhysicalMaterial color="#E8F4FF" transparent opacity={0.6} roughness={0.02} /></mesh>;
        })}
      </group>
      {/* cold moonlight through the windows (stronger at night, and when he dies); dust in the firelight */}
      <spotLight position={[-W / 2 - 1, 2.6, 0]} angle={0.7} penumbra={0.6} intensity={(night ? 10 : 6) + cold * 22} distance={12} color="#7A9AD8" castShadow />
      <Motes f={f} n={50} seed={31} box={[[-1.2, 0.4, -2.6], [1.2, 2.2, 0.4]]} c="#FFC890" o={0.5 * (1 - cold)} r={0.005} />
      <pointLight position={[-0.4, 1.7, 0.9]} intensity={3.5 * (1 - cold)} distance={3.5} color="#FFB060" />
      <hemisphereLight args={["#3A3A5A", "#1A0E08", 0.35]} />
    </group>
  );
};
// tea poured wrong: the stream misses the cup, spills over the saucer and spreads on the table, droplets bounce
const TeaSpill: React.FC<{ lf: number; len: number }> = ({ lf, len }) => {
  const t = lf / 30;
  const pour = clamp01(lf / (len * 0.25));
  const pool = clamp01((lf - len * 0.2) / (len * 0.7));
  return (
    <group>
      {/* the stream: falls from above, just past the cup's rim */}
      <mesh position={[0.12, 0.85, 0.05]}>
        <cylinderGeometry args={[0.006, 0.009, 0.36 * pour, 8]} />
        <meshStandardMaterial color="#9A5A20" transparent opacity={0.8} roughness={0.1} />
      </mesh>
      <mesh position={[0.1, 0.623, 0.06]} rotation={[-Math.PI / 2, 0, 0]} scale={[1 + pool * 2.4, 1 + pool * 1.8, 1]}>
        <circleGeometry args={[0.04, 24]} />
        <meshStandardMaterial color="#7A4A1A" roughness={0.05} metalness={0.1} transparent opacity={0.85} />
      </mesh>
      {Array.from({ length: 8 }).map((_, i) => {
        const tt = ((t * 30 + i * 4) % 14) / 30;
        const vx = (hash(i) - 0.5) * 0.8;
        const vz = (hash(i * 3) - 0.5) * 0.8;
        const y = 0.63 + 0.9 * tt - 4.9 * tt * tt;
        return y > 0.62 && pour > 0.5 ? <mesh key={i} position={[0.12 + vx * tt, y, 0.05 + vz * tt]}><sphereGeometry args={[0.005, 6, 4]} /><meshStandardMaterial color="#9A5A20" /></mesh> : null;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- CAVE
const drawMonitor = (day: number, big: boolean, f: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  // the manor feed: Alfred's room, warm amber against the cave's blue (the one warm thing in here)
  g.fillStyle = "#0A0E14";
  g.fillRect(0, 0, W, H);
  const gr = g.createRadialGradient(W * 0.45, H * 0.55, 10, W * 0.45, H * 0.55, W * 0.6);
  gr.addColorStop(0, "rgba(255,170,90,0.85)");
  gr.addColorStop(1, "rgba(60,30,10,0.2)");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  // a bed + a slim figure (silhouette), a window
  g.fillStyle = "#2A1A10";
  g.fillRect(W * 0.2, H * 0.62, W * 0.5, H * 0.14);
  g.fillStyle = "#1A100A";
  g.beginPath();
  g.ellipse(W * 0.3, H * 0.58, W * 0.05, H * 0.07, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "rgba(140,170,220,0.35)";
  g.fillRect(W * 0.75, H * 0.2, W * 0.15, H * 0.35);
  // scanlines + a timestamp tag
  for (let y = 0; y < H; y += 4) {
    g.fillStyle = "rgba(0,0,0,0.18)";
    g.fillRect(0, y, W, 1);
  }
  g.fillStyle = "rgba(0,0,0,0.6)";
  g.fillRect(8, 8, big ? 180 : 120, big ? 44 : 30);
  g.fillStyle = "#7CE0FF";
  g.font = `700 ${big ? 30 : 20}px "Space Mono", monospace`;
  g.fillText(`DAY ${day}`, 16, big ? 40 : 30);
  if (Math.floor(f / 15) % 2 === 0) {
    g.fillStyle = "#FF3A3A";
    g.beginPath();
    g.arc(W - 20, 20, big ? 8 : 6, 0, Math.PI * 2);
    g.fill();
  }
};
const drawData = (seed: number, f: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = "#04121A";
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(90,200,255,0.75)";
  g.lineWidth = 2;
  g.beginPath();
  for (let x = 0; x <= W; x += 6) {
    const y = H * 0.5 + Math.sin((x + f * 4 + seed * 50) * 0.04) * H * 0.18 + Math.sin((x + seed * 20) * 0.13) * H * 0.06;
    if (x === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
  for (let i = 0; i < 9; i++) {
    g.fillStyle = `rgba(90,200,255,${0.25 + hash(i + seed) * 0.4})`;
    g.fillRect(10, 12 + i * (H / 10), (W - 20) * hash(i * 3 + seed + Math.floor(f / 20)), 4);
  }
};
const CAVE_DAY: Record<string, number> = { E01: 1, E26: 3, E27: 22, E44: 23 };
const Cave: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const day = shot === "E26" ? Math.min(22, 3 + Math.floor((lf / len) * 20)) : (CAVE_DAY[shot] ?? 1);
  const { map: rock, bump: rockB } = useSurface("rock", [6, 3], "#2E343C");
  const showNote = shot === "E01" || shot === "E44";
  return (
    <group>
      <color attach="background" args={["#020306"]} />
      <fog attach="fog" args={["#05080E", 5, 20]} />
      {/* the cavern: a rock drum + dome all round (inside faces), stalactites */}
      <mesh position={[0, 4, -2]}>
        <cylinderGeometry args={[9, 10, 9, 40, 1, true]} />
        <meshStandardMaterial map={rock} bumpMap={rockB} bumpScale={0.06} roughness={0.8} side={BackSide} />
      </mesh>
      <mesh position={[0, 8.4, -2]}>
        <sphereGeometry args={[9.2, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial map={rock} bumpMap={rockB} bumpScale={0.06} roughness={0.8} side={BackSide} />
      </mesh>
      {Array.from({ length: 26 }).map((_, i) => {
        const a = hash(i * 3.1) * Math.PI * 2;
        const r = 2 + hash(i * 1.7) * 6;
        const h = 0.6 + hash(i * 5.3) * 1.8;
        return <Cy key={i} p={[Math.cos(a) * r, 7.6 - h / 2 - hash(i) * 0.6, -2 + Math.sin(a) * r]} r={0.001} r2={0.08 + hash(i * 2) * 0.14} h={h} c="#20262E" seg={7} rough={0.9} />;
      })}
      {/* cave floor (wet rock, glossy) + the steel platform with grating, a hand rail */}
      <mesh position={[0, -0.6, -2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[10, 40]} />
        <meshStandardMaterial map={rock} bumpMap={rockB} bumpScale={0.04} roughness={0.25} metalness={0.2} />
      </mesh>
      <Surf kind="grate" tint="#5A626C" size={[6, 4.5]} rep={[10, 8]} p={[0, 0.0, 0]} rot={[-Math.PI / 2, 0, 0]} rough={0.4} bump={0.02} m={0.7} />
      <Bx p={[0, -0.1, 0]} s={[6.1, 0.18, 4.6]} c="#22272E" m={0.6} r={0.5} />
      {[-3, 3].map((x) => (
        <group key={x}>
          <Cy p={[x, 0.55, 0]} r={0.02} h={4.5} c="#7A828C" m={0.8} rough={0.3} rot={[Math.PI / 2, 0, 0]} />
          {[-2, -1, 0, 1, 2].map((z) => <Cy key={z} p={[x, 0.28, z]} r={0.018} h={0.55} c="#7A828C" m={0.8} rough={0.3} />)}
        </group>
      ))}
      {/* the monitor wall: a curved steel frame, six screens + the big centre screen (the manor feed) */}
      <group position={[0, 0, -1.1]}>
        <Screen p={[0, 1.95, 0]} w={1.9} h={1.08} glow={0.9} draw={drawMonitor(day, true, f)} />
        {[[-1.55, 2.25, 0.35], [1.55, 2.25, -0.35], [-1.55, 1.55, 0.35], [1.55, 1.55, -0.35]].map(([x, y, ry], i) => (
          <Screen key={i} p={[x, y, 0.18]} rot={[0, ry, 0]} w={1.05} h={0.6} glow={0.8} draw={i === 0 ? drawMonitor(day, false, f + 7) : drawData(i, f)} />
        ))}
        {[[-0.62, 2.82], [0.62, 2.82]].map(([x, y], i) => <Screen key={`t${i}`} p={[x, y, 0.02]} w={1.1} h={0.5} glow={0.7} draw={drawData(i + 5, f)} />)}
        <Bx p={[0, 1.95, -0.06]} s={[2.0, 1.18, 0.08]} c="#14181E" m={0.6} r={0.4} />
        <Bx p={[0, 0.7, -0.1]} s={[0.2, 1.4, 0.2]} c="#22272E" m={0.6} r={0.4} />
        <pointLight position={[0, 1.95, 0.8]} intensity={4} distance={4} color="#FFB070" />
      </group>
      {/* the console: a long steel desk, three keyboards, a trackball, cable runs to the floor */}
      <group position={[0, 0, 0.15]}>
        <Bx p={[0, 0.9, 0]} s={[2.6, 0.06, 0.7]} c="#2A3038" m={0.7} r={0.35} />
        <Bx p={[0, 0.45, -0.2]} s={[2.4, 0.9, 0.08]} c="#1A1E24" m={0.6} r={0.4} />
        {[-0.75, 0, 0.75].map((x) => (
          <group key={x} position={[x, 0.94, 0.12]}>
            <Bx p={[0, 0, 0]} s={[0.46, 0.02, 0.16]} c="#14181E" r={0.4} />
            {Array.from({ length: 36 }).map((_, i) => <Bx key={i} p={[-0.2 + (i % 12) * 0.036, 0.014, -0.05 + Math.floor(i / 12) * 0.045]} s={[0.028, 0.008, 0.032]} c="#2A3240" e="#3AA8FF" ei={0.25} r={0.4} />)}
          </group>
        ))}
        {Array.from({ length: 6 }).map((_, i) => <Cy key={i} p={[-1.1 + i * 0.44, 0.3, -0.3]} r={0.015} h={0.6} c="#0A0C10" />)}
      </group>
      {showNote ? (
        <group position={[0.95, 0.94, 0.3]} rotation={[0, -0.35, 0]}>
          <Bx p={[0, 0.01, 0]} s={[0.17, 0.02, 0.23]} c="#0C0C10" r={0.5} />
          <spotLight position={[0, 1.6, 0.2]} angle={0.22} penumbra={0.5} intensity={18} distance={3} color="#E8EEFF" />
        </group>
      ) : null}
      {/* the waterfall at the back: falling sheets (scrolling streak texture) + rising mist */}
      <Screen p={[-3.6, 2.4, -4.6]} rot={[0, 0.5, 0]} w={1.6} h={5} glow={0.35} draw={(g, Wd, Hd) => {
        g.fillStyle = "#0A1420";
        g.fillRect(0, 0, Wd, Hd);
        for (let i = 0; i < 70; i++) {
          const x = hash(i * 1.9) * Wd;
          const y = ((hash(i * 3.7) * Hd + f * (14 + hash(i) * 10)) % (Hd + 120)) - 60;
          g.fillStyle = `rgba(170,210,255,${0.2 + hash(i * 5) * 0.35})`;
          g.fillRect(x, y, 2 + hash(i * 2) * 4, 60 + hash(i * 7) * 90);
        }
      }} />
      <Mist f={f} n={14} seed={3} box={[[-4.6, -0.3, -4.6], [-2.6, 0.6, -3.6]]} vel={[0.05, 0.12, 0.05]} r={0.6} c="#8AA8C8" o={0.25} />
      {/* bats: dark shapes circling high, wings flapping */}
      {Array.from({ length: 9 }).map((_, i) => {
        const a = f * (0.02 + hash(i) * 0.015) + i * 0.7;
        const r = 3 + hash(i * 3) * 3;
        const flap = Math.sin(f * 0.9 + i * 2) * 0.7;
        return (
          <group key={i} position={[Math.cos(a) * r, 5 + hash(i * 7) * 1.5 + Math.sin(f * 0.05 + i) * 0.3, -2 + Math.sin(a) * r]} rotation={[0, -a, 0]}>
            {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.09, 0, 0]} rotation={[0, 0, sd * flap]}><boxGeometry args={[0.18, 0.005, 0.08]} /><meshBasicMaterial color="#050608" /></mesh>)}
            <mesh><sphereGeometry args={[0.03, 6, 4]} /><meshBasicMaterial color="#050608" /></mesh>
          </group>
        );
      })}
      {/* drips glinting down the rock */}
      {Array.from({ length: 10 }).map((_, i) => {
        const y = 6 - (((f + i * 13) % 50) / 50) * 6;
        return <Glow key={`d${i}`} p={[Math.cos(i * 1.3) * 7, y, -2 + Math.sin(i * 1.3) * 7]} r={0.015} c="#C8E0FF" o={0.7} />;
      })}
      <spotLight position={[0, 7, 3]} angle={0.5} penumbra={0.6} intensity={22} distance={16} color="#5A8AD8" castShadow />
      <pointLight position={[0, 1.4, 1.4]} intensity={3} distance={4} color="#4AA8FF" />
      <hemisphereLight args={["#2A3A5A", "#05060A", 0.3]} />
    </group>
  );
};

// ---------------------------------------------------------------- the Death Note page (live handwriting)
type PageState = { lines: string[]; partial: number; strike?: boolean; blot?: number; blank?: boolean };
const ORDER_TXT = ["dies of a heart attack", "in twenty-three days.", "On the last night he says the", "name he uses for his master,", "into a phone."];
const pageState = (shot: string, lf: number, len: number): PageState => {
  const k = clamp01(lf / (len * 0.8));
  switch (shot) {
    case "E02":
      return { lines: [], partial: 0, blank: true };
    case "E03":
      return { lines: ["~~~~~~~~"], partial: k };
    case "E11":
      return { lines: ["~~~~~~~~", "~~~~~~~~~~~~"], partial: 1 };
    case "E12":
      return { lines: ["~~~~~~~~", "exactly as written..."], partial: k };
    case "E13":
      return { lines: ["~~~~~~~~", "exactly as written..."], partial: 1, blot: clamp01(lf / len) };
    case "E15":
      return { lines: ["Alfred Pennyworth"], partial: k };
    case "E16":
      return { lines: ["Alfred Pennyworth", ORDER_TXT[0], ORDER_TXT[1]], partial: k };
    case "E17":
      return { lines: ["Alfred Pennyworth", ORDER_TXT[0], ORDER_TXT[1]], partial: 1 };
    case "E18":
      return { lines: ["Alfred Pennyworth", ORDER_TXT[0], ORDER_TXT[1], ORDER_TXT[2], ORDER_TXT[3]], partial: k };
    case "E19":
      return { lines: ["Alfred Pennyworth", ...ORDER_TXT], partial: 1 };
    case "E36":
      return { lines: ["Bruce"], partial: k };
    case "E37":
      return { lines: ["Bruce"], partial: 1 };
    case "E38":
      return { lines: ["Bruce"], partial: 1, strike: true };
    case "E42":
      return { lines: ["Bruce"], partial: 1 };
    case "E43":
      return { lines: [], partial: 0, blank: true };
    default:
      return { lines: ["Alfred Pennyworth", ...ORDER_TXT], partial: 1 };
  }
};
const drawPage = (st: PageState) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = "#EFE8D6";
  g.fillRect(0, 0, W, H);
  // aged edges + faint foxing
  const gr = g.createRadialGradient(W / 2, H / 2, W * 0.2, W / 2, H / 2, W * 0.75);
  gr.addColorStop(0, "rgba(0,0,0,0)");
  gr.addColorStop(1, "rgba(90,60,20,0.25)");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(90,110,150,0.3)";
  g.lineWidth = 2;
  const rowH = H / 12;
  for (let r = 2; r < 12; r++) {
    g.beginPath();
    g.moveTo(16, r * rowH);
    g.lineTo(W - 16, r * rowH);
    g.stroke();
  }
  g.fillStyle = "#14141A";
  st.lines.forEach((t, i) => {
    const last = i === st.lines.length - 1;
    const name = i === 0 && t !== "~~~~~~~~";
    g.font = name ? "italic 700 46px Georgia, serif" : "italic 600 30px Georgia, serif";
    const shown = last ? t.slice(0, Math.round(t.length * st.partial)) : t;
    if (t.startsWith("~")) {
      // unnamed scribble line (the generic victim): a wavy pen stroke
      g.strokeStyle = "#14141A";
      g.lineWidth = 3;
      g.beginPath();
      const L = (W - 60) * (last ? st.partial : 1) * (t.length / 12);
      for (let x = 0; x <= L; x += 4) {
        const y = (i + 2) * rowH - 10 + Math.sin(x * 0.15) * 7;
        if (x === 0) g.moveTo(30 + x, y);
        else g.lineTo(30 + x, y);
      }
      g.stroke();
    } else g.fillText(shown, 30, (i + 2) * rowH - 10);
  });
  if (st.strike) {
    g.strokeStyle = "rgba(180,20,30,0.9)";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(24, 2 * rowH - 24);
    g.lineTo(200, 2 * rowH - 4);
    g.stroke();
  }
  if (st.blot) {
    g.fillStyle = "#0E0E14";
    g.beginPath();
    g.arc(W * 0.72, 3 * rowH - 18, 10 + st.blot * 26, 0, Math.PI * 2);
    g.fill();
  }
};
const NoteBook: React.FC<{ p: V3; ry?: number; open: boolean; st: PageState; pen?: V3 | null }> = ({ p, ry = 0, open, st, pen }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {open ? (
      <>
        <Bx p={[-0.17, 0.004, 0]} s={[0.34, 0.008, 0.46]} c="#0C0C10" r={0.5} />
        <Bx p={[0.17, 0.004, 0]} s={[0.34, 0.008, 0.46]} c="#0C0C10" r={0.5} />
        <mesh position={[-0.165, 0.016, 0]} rotation={[-Math.PI / 2, 0.02, 0]}><planeGeometry args={[0.32, 0.44]} /><meshStandardMaterial color="#E8E0CC" roughness={0.9} /></mesh>
        <Screen p={[0.165, 0.016, 0]} rot={[-Math.PI / 2, 0, 0]} w={0.32} h={0.44} glow={0.08} draw={drawPage(st)} />
        <Cy p={[0, 0.012, 0]} r={0.008} h={0.46} c="#0C0C10" rot={[Math.PI / 2, 0, 0]} />
      </>
    ) : (
      <>
        <Bx p={[0, 0.015, 0]} s={[0.34, 0.03, 0.46]} c="#0C0C10" r={0.45} />
        <Bx p={[0.002, 0.015, 0]} s={[0.33, 0.024, 0.45]} c="#E8E0CC" r={0.9} />
        <Bx p={[0, 0.031, 0]} s={[0.34, 0.004, 0.46]} c="#0C0C10" r={0.45} />
      </>
    )}
    {pen ? (
      // slim black pen, silver nib touching the end of the line, leaning back toward the writer
      <group position={pen} rotation={[0.9, 0.2, -0.35]}>
        <Cy p={[0, 0.07, 0]} r={0.0045} h={0.13} c="#15151A" rough={0.25} m={0.3} />
        <Cy p={[0, 0.135, 0]} r={0.0047} h={0.012} c="#C9CED6" rough={0.2} m={0.9} />
        <Cy p={[0, -0.003, 0]} r={0.004} r2={0.0008} h={0.016} c="#C9CED6" rough={0.2} m={0.9} />
      </group>
    ) : null}
  </group>
);

// ---------------------------------------------------------------- LIGHT's room
const drawNews = (lf: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  // the evening news: Bruce Wayne's face on screen (the face Light already has)
  const gr = g.createLinearGradient(0, 0, W, H);
  gr.addColorStop(0, "#1A2440");
  gr.addColorStop(1, "#0A1020");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 30; i++) {
    g.fillStyle = `rgba(255,220,150,${0.1 + hash(i) * 0.25})`;
    g.beginPath();
    g.arc(hash(i * 2.1) * W, hash(i * 4.3) * H * 0.7, 6 + hash(i * 3) * 14, 0, Math.PI * 2);
    g.fill();
  }
  const cx = W * 0.5;
  const cy = H * 0.42;
  g.fillStyle = "#16161C";
  g.beginPath();
  g.moveTo(cx - 120, H);
  g.quadraticCurveTo(cx, cy + 40, cx + 120, H);
  g.fill();
  g.fillStyle = "#F4F4F0";
  g.beginPath();
  g.moveTo(cx - 24, cy + 80);
  g.lineTo(cx, cy + 130);
  g.lineTo(cx + 24, cy + 80);
  g.fill();
  g.fillStyle = "#E2B998";
  g.beginPath();
  g.ellipse(cx, cy, 52, 64, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#121216";
  g.beginPath();
  g.ellipse(cx, cy - 40, 56, 30, 0, Math.PI, 0);
  g.fill();
  g.fillStyle = "#1A1A1E";
  for (const sd of [-1, 1]) g.fillRect(cx + sd * 22 - 8, cy - 8, 16, 6);
  g.fillStyle = "#D7263D";
  g.fillRect(0, H * 0.8, W * 0.3, H * 0.12);
  g.fillStyle = "#FFFFFF";
  g.fillRect(W * 0.3, H * 0.8, W * 0.7, H * 0.12);
  g.font = "800 26px Inter, sans-serif";
  g.fillText("LIVE", 16, H * 0.88);
  g.fillStyle = "#0E1A2E";
  g.font = "800 24px Inter, sans-serif";
  g.fillText("GOTHAM GALA · B. WAYNE", W * 0.33, H * 0.88);
  if (Math.floor(lf / 10) % 2 === 0) {
    g.fillStyle = "#D7263D";
    g.beginPath();
    g.arc(W - 26, 26, 9, 0, Math.PI * 2);
    g.fill();
  }
};
const drawPhoneCall = (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = "#0A0E14";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#2AD86A";
  g.beginPath();
  g.arc(W / 2, H * 0.7, 26, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#E8F0F8";
  g.font = "700 22px Inter, sans-serif";
  g.textAlign = "center";
  g.fillText("00:14", W / 2, H * 0.3);
  for (let i = 0; i < 12; i++) {
    g.fillStyle = "#4AA8FF";
    const h = 10 + hash(i) * 40;
    g.fillRect(W * 0.2 + i * (W * 0.05), H * 0.45 - h / 2, 6, h);
  }
};
const LightRoom: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const st = pageState(shot, lf, len);
  const writing = ["E03", "E12", "E15", "E16", "E18", "E36"].includes(shot);
  const k = clamp01(lf / (len * 0.8));
  const penP: V3 | null = writing ? [0.035 + k * 0.24, 0.022, -0.22 + (st.lines.length + 1) * 0.0367] : shot === "E37" ? [0.13, 0.05 + Math.sin(f * 0.25) * 0.006, -0.13] : shot === "E43" ? null : [0.36, 0.012, 0.12];
  const call = ["E31", "E35"].includes(shot);
  return (
    <group>
      <color attach="background" args={["#05070C"]} />
      <Room w={4.6} d={4.4} h={2.6} floor={{ kind: "wood", tint: "#7A5636", tile: 1.4, rough: 0.5, bump: 0.01 }} wall={{ kind: "drywall", tint: "#BDB4A2", tile: 1.0 }} ceil={{ kind: "drywall", tint: "#8A8478", tile: 1.0 }} />
      {/* the desk: oak top, drawers, the lamp (warm accent), books, pencil cup, a chip bag, his phone */}
      <group position={[0, 0, -1.0]}>
        <Bx p={[0, 0.76, 0]} s={[1.6, 0.05, 0.7]} c="#6A4A2E" r={0.45} />
        <Bx p={[0.58, 0.38, 0]} s={[0.42, 0.74, 0.64]} c="#5A3E26" r={0.5} />
        {[0.2, 0.42, 0.62].map((y) => <Bx key={y} p={[0.58, y, 0.325]} s={[0.36, 0.16, 0.01]} c="#4A321E" r={0.5} />)}
        {[-0.75].map((x) => <Bx key={x} p={[x, 0.38, 0]} s={[0.06, 0.74, 0.64]} c="#5A3E26" r={0.5} />)}
        <NoteBook p={[0.05, 0.79, 0.02]} open={shot !== "E14" || true} st={st} pen={penP} />
        {/* the lamp: weighted base, jointed arm, shade glowing: the warm accent of the room */}
        <group position={[-0.55, 0.785, -0.15]}>
          <Cy p={[0, 0.015, 0]} r={0.08} h={0.03} c="#1A1A1E" m={0.6} />
          <Cy p={[0, 0.22, 0]} r={0.01} h={0.42} c="#2A2A2E" m={0.7} rot={[0, 0, 0.25]} />
          <Cy p={[0.12, 0.42, 0.06]} r={0.01} h={0.3} c="#2A2A2E" m={0.7} rot={[0.4, 0, -1.0]} />
          <group position={[0.24, 0.46, 0.14]} rotation={[0.6, 0, -0.5]}>
            <Cy p={[0, 0, 0]} r={0.04} r2={0.09} h={0.12} c="#2A3A2A" m={0.4} />
            <Glow p={[0, -0.06, 0]} r={0.03} c="#FFE0A0" o={1} />
          </group>
          <spotLight position={[0.24, 0.42, 0.14]} angle={0.75} penumbra={0.5} intensity={8} distance={3} color="#FFC880" castShadow />
        </group>
        {[[-0.35, 0.86, -0.25, 0.3], [-0.2, 0.84, -0.27, 0.12]].map(([x, y, z, ry], i) => <Bx key={i} p={[x, y, z]} s={[0.22, 0.12 - i * 0.04, 0.16]} c={i ? "#8A2A22" : "#2A3A5A"} r={0.6} rot={[0, ry, 0]} />)}
        <Cy p={[0.45, 0.84, -0.2]} r={0.04} h={0.12} c="#3A3A3E" />
        {[0, 1, 2].map((i) => <Cy key={i} p={[0.44 + i * 0.012, 0.92, -0.2 + i * 0.01]} r={0.004} h={0.12} c={["#D8A030", "#2A2A2A", "#C83A2A"][i]} rot={[0.1 * i, 0, 0.1]} />)}
        <Bx p={[-0.25, 0.8, 0.18]} s={[0.2, 0.05, 0.28]} c="#D84A2A" r={0.4} rot={[0, 0.5, 0.1]} />
        <group position={[0.42, 0.79, 0.15]} rotation={[0, -0.3, 0]}>
          <Bx p={[0, 0.005, 0]} s={[0.075, 0.01, 0.15]} c="#15171C" r={0.3} />
          {call ? <Screen p={[0, 0.011, 0]} rot={[-Math.PI / 2, 0, 0]} w={0.066} h={0.135} glow={1.0} draw={drawPhoneCall} /> : null}
        </group>
      </group>
      <Chair p={[0, 0, -0.45]} ry={Math.PI} c="#2A2E38" />
      {/* bed (blue sheets, pillow), bookcase, window with the city at night + curtains, a wall clock, the TV on its stand */}
      <group position={[-1.6, 0, 0.6]}>
        <Bx p={[0, 0.22, 0]} s={[1.0, 0.3, 2.0]} c="#3A2A1E" r={0.6} />
        <Bx p={[0, 0.42, 0]} s={[0.96, 0.14, 1.96]} c="#3A5A8A" r={0.85} />
        <Bx p={[0, 0.52, -0.78]} s={[0.6, 0.1, 0.32]} c="#E8E8EC" r={0.9} />
      </group>
      <Bookcase p={[-2.25, 0, -1.4]} ry={Math.PI / 2} w={1.0} h={1.8} />
      <Screen p={[0.9, 1.5, -2.18]} w={1.2} h={1.0} glow={0.6} draw={drawRain(f * 0.3, 0)} />
      <Bx p={[0.9, 1.5, -2.17]} s={[1.3, 1.1, 0.02]} c="#E8E4DA" />
      {[-1, 1].map((sd) => <Bx key={sd} p={[0.9 + sd * 0.78, 1.45, -2.08]} s={[0.3, 1.5, 0.06]} c="#5A6A7A" r={0.9} />)}
      <group position={[1.9, 0, 0.4]} rotation={[0, -Math.PI / 2, 0]}>
        <Bx p={[0, 0.3, 0]} s={[1.0, 0.6, 0.4]} c="#2A2A2E" r={0.5} />
        <Bx p={[0, 0.98, 0.0]} s={[1.0, 0.6, 0.05]} c="#0A0A0C" r={0.3} />
        <Screen p={[0, 0.98, 0.03]} w={0.94} h={0.54} glow={0.9} draw={drawNews(lf)} />
      </group>
      <pointLight position={[1.4, 1.0, 0.4]} intensity={1.5} distance={2.5} color="#6A8AD8" />
      <hemisphereLight args={["#2A3450", "#0A0806", 0.4]} />
      <spotLight position={[2, 2.2, -2]} angle={0.6} penumbra={0.7} intensity={4} distance={7} color="#6A7AB8" />
    </group>
  );
};

// ---------------------------------------------------------------- SICKROOM
const drawECG = (f: number, flat: boolean) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = "#020806";
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(40,120,60,0.35)";
  g.lineWidth = 1;
  for (let x = 0; x < W; x += 20) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, H);
    g.stroke();
  }
  g.strokeStyle = "#5CFF7A";
  g.lineWidth = 3;
  g.beginPath();
  for (let x = 0; x <= W; x += 2) {
    const ph = ((x + f * 6) % 120) / 120;
    let y = H * 0.55;
    if (!flat) {
      if (ph > 0.4 && ph < 0.44) y -= (ph - 0.4) * 1800;
      else if (ph >= 0.44 && ph < 0.48) y += (ph - 0.44) * 2600 - 72;
      else if (ph > 0.6 && ph < 0.7) y -= Math.sin(((ph - 0.6) / 0.1) * Math.PI) * 10;
    }
    if (x === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
  g.fillStyle = "#5CFF7A";
  g.font = '700 34px "Space Mono", monospace';
  g.fillText("62", W - 70, 40);
};
const Sickroom: React.FC<SetProps> = ({ lf, f }) => {
  const drip = (lf % 24) / 24;
  return (
    <group>
      <color attach="background" args={["#08090C"]} />
      <Room w={5.4} d={5} h={3.2} floor={{ kind: "parquet", tint: "#5A3A22", tile: 1.4, rough: 0.4, bump: 0.008 }} wall={{ kind: "damask", tint: "#4A5664", tile: 1.1, rough: 0.8 }} ceil={{ kind: "panel", tint: "#3A3A3E", tile: 1.4 }} />
      {/* the four-poster: turned posts, canopy rails, curtains tied back, a deep mattress, white linen, a quilt */}
      <group position={[0, 0, -0.6]}>
        {[[-0.75, -1.1], [0.75, -1.1], [-0.75, 1.1], [0.75, 1.1]].map(([x, z], i) => (
          <group key={i}>
            <Cy p={[x, 1.2, z]} r={0.045} h={2.4} c="#3A2212" rough={0.4} />
            <mesh position={[x, 2.42, z]}><sphereGeometry args={[0.06, 12, 8]} /><meshStandardMaterial color="#3A2212" roughness={0.4} /></mesh>
          </group>
        ))}
        {[-1.1, 1.1].map((z) => <Bx key={z} p={[0, 2.36, z]} s={[1.6, 0.08, 0.06]} c="#3A2212" r={0.4} />)}
        {[-0.75, 0.75].map((x) => <Bx key={x} p={[x, 2.36, 0]} s={[0.06, 0.08, 2.3]} c="#3A2212" r={0.4} />)}
        {[-0.8, 0.8].map((x) => <Cy key={`c${x}`} p={[x, 1.45, -1.05]} r={0.09} h={1.8} c="#5A6A7A" rough={0.9} />)}
        <Bx p={[0, 1.0, -1.15]} s={[1.5, 0.9, 0.08]} c="#3A2212" r={0.45} />
        <Bx p={[0, 0.3, 0]} s={[1.5, 0.3, 2.2]} c="#3A2212" r={0.45} />
        <Bx p={[0, 0.52, 0]} s={[1.42, 0.16, 2.12]} c="#F2F2EE" r={0.9} />
        <Bx p={[0, 0.62, 0.35]} s={[1.46, 0.06, 1.5]} c="#5A6A8A" r={0.95} />
        <Bx p={[0, 0.66, -0.82]} s={[0.7, 0.12, 0.34]} c="#F4F4F0" r={0.95} />
      </group>
      {/* IV stand: chrome pole on castors, the bag, the drip chamber with a falling drop, the line */}
      <group position={[-0.95, 0, -0.9]}>
        <Cy p={[0, 0.9, 0]} r={0.012} h={1.8} c="#C8CCD0" m={0.9} rough={0.25} />
        {[0, 1, 2, 3, 4].map((i) => <Cy key={i} p={[Math.cos(i * 1.256) * 0.18, 0.05, Math.sin(i * 1.256) * 0.18]} r={0.01} h={0.36} c="#C8CCD0" m={0.9} rot={[0, -i * 1.256, Math.PI / 2]} />)}
        <Bx p={[0, 1.72, 0]} s={[0.12, 0.2, 0.03]} c="#E8F4F8" r={0.1} />
        <Cy p={[0, 1.55, 0]} r={0.012} h={0.06} c="#E8F4F8" o={0.6} />
        <mesh position={[0, 1.57 - drip * 0.05, 0]}><sphereGeometry args={[0.005, 6, 4]} /><meshStandardMaterial color="#E8F4F8" transparent opacity={0.9} /></mesh>
        <Cy p={[0.25, 1.1, 0.2]} r={0.003} h={0.9} c="#E8F4F8" rot={[0.4, 0, -0.5]} />
      </group>
      {/* the heart monitor on a trolley (live trace) */}
      <group position={[1.05, 0, -1.0]} rotation={[0, -0.6, 0]}>
        <Bx p={[0, 0.45, 0]} s={[0.45, 0.9, 0.4]} c="#C8CCD0" m={0.4} r={0.4} />
        <Bx p={[0, 1.15, 0]} s={[0.5, 0.36, 0.12]} c="#2A2E34" r={0.4} />
        <Screen p={[0, 1.15, 0.065]} w={0.44} h={0.3} glow={0.9} draw={drawECG(f, false)} />
        <pointLight position={[0, 1.15, 0.4]} intensity={1.2} distance={1.5} color="#5CFF7A" />
      </group>
      {/* bedside table + lamp (dim), a glass of water, his folded gloves */}
      <group position={[1.15, 0, 0.0]}>
        <Bx p={[0, 0.3, 0]} s={[0.45, 0.6, 0.4]} c="#3A2212" r={0.45} />
        <Cy p={[0, 0.75, 0]} r={0.08} r2={0.14} h={0.18} c="#E8DCC0" e="#FFC880" ei={0.4} />
        <Cy p={[0.12, 0.65, 0.1]} r={0.03} h={0.1} c="#E8F4F8" o={0.4} />
        <Bx p={[-0.1, 0.61, 0.08]} s={[0.12, 0.02, 0.08]} c="#F2F2EE" r={0.9} />
      </group>
      {/* grey dawn through a tall window with sheers */}
      <Screen p={[-2.68, 1.6, 0.3]} rot={[0, Math.PI / 2, 0]} w={1.0} h={1.9} glow={0.5} draw={drawRain(f * 0.5, 0.15)} />
      <Bx p={[-2.66, 1.6, 0.3]} s={[0.02, 1.95, 1.05]} c="#E8E8EC" o={0.35} />
      <spotLight position={[-3.5, 2.4, 0.3]} angle={0.7} penumbra={0.6} intensity={9} distance={9} color="#9AAAC8" castShadow />
      <pointLight position={[1.15, 0.9, 0.0]} intensity={1.6} distance={2.5} color="#FFC070" />
      <hemisphereLight args={["#5A6478", "#14100C", 0.45]} />
    </group>
  );
};

// ---------------------------------------------------------------- GALA (the face)
const Gala: React.FC<SetProps> = ({ lf, f }) => {
  const flashes = [6, 15, 23, 31].map((t) => (lf >= t && lf < t + 4 ? Math.exp(-(lf - t) * 1.2) : 0));
  const fl = Math.max(...flashes);
  return (
    <group>
      <color attach="background" args={["#08060A"]} />
      <fog attach="fog" args={["#0A080C", 4, 14]} />
      <Surf kind="marble" tint="#D8D2C8" size={[16, 16]} rep={[8, 8]} p={[0, 0, 0]} rot={[-Math.PI / 2, 0, 0]} rough={0.12} bump={0.004} m={0.1} />
      {/* fluted columns with gilt capitals */}
      {[[-2.4, -2.5], [2.4, -2.5], [-2.4, -5], [2.4, -5], [-4, 0.5], [4, 0.5]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Cy p={[0, 2.2, 0]} r={0.28} h={4.4} c="#E8E2D6" seg={24} rough={0.3} />
          {Array.from({ length: 12 }).map((_, k) => <Bx key={k} p={[Math.cos(k * 0.5236) * 0.28, 2.2, Math.sin(k * 0.5236) * 0.28]} s={[0.03, 4.2, 0.03]} c="#CFC8BA" rot={[0, -k * 0.5236, 0]} />)}
          <Bx p={[0, 4.45, 0]} s={[0.72, 0.18, 0.72]} c="#C9A84A" m={0.85} r={0.3} />
          <Bx p={[0, 0.1, 0]} s={[0.7, 0.2, 0.7]} c="#E0DACE" r={0.3} />
        </group>
      ))}
      {/* chandeliers: rings of crystal drops + glowing candles */}
      {[[0, -3], [-3, -6], [3, -6]].map(([x, z], i) => (
        <group key={i} position={[x, 4.2, z]}>
          {[0.6, 0.4].map((r, j) => (
            <group key={j} position={[0, -j * 0.3, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.02, 8, 36]} /><meshStandardMaterial color="#C9A84A" metalness={0.9} roughness={0.25} /></mesh>
              {Array.from({ length: 14 }).map((_, k) => <Glow key={k} p={[Math.cos(k * 0.449) * r, -0.06, Math.sin(k * 0.449) * r]} r={0.025} c="#FFE8B8" o={0.9} />)}
            </group>
          ))}
          <pointLight position={[0, -0.4, 0]} intensity={8} distance={7} color="#FFD8A0" />
        </group>
      ))}
      {/* bokeh: out-of-focus party lights */}
      {Array.from({ length: 40 }).map((_, i) => <Glow key={i} p={[(hash(i) - 0.5) * 12, 0.8 + hash(i * 2) * 3, -4 - hash(i * 3) * 5]} r={0.06 + hash(i * 4) * 0.1} c={hash(i * 5) > 0.5 ? "#FFD8A0" : "#FFC0A0"} o={0.25 + 0.15 * Math.sin(f * 0.05 + i)} />)}
      {fl > 0 ? <pointLight position={[0.8, 1.8, 2.2]} intensity={40 * fl} distance={6} color="#FFFFFF" /> : null}
      <spotLight position={[0, 4, 3]} angle={0.4} penumbra={0.6} intensity={18} distance={10} color="#FFE8D0" castShadow />
      <hemisphereLight args={["#3A3448", "#120C08", 0.4]} />
    </group>
  );
};

// ---------------------------------------------------------------- VOID (the notebook, the man on strings)
const Void: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const st = pageState(shot, lf, len);
  const noteShots = ["E02", "E03", "E11", "E12", "E13", "E38"];
  const open = shot !== "E02";
  const k = clamp01(lf / (len * 0.8));
  const pen: V3 | null = ["E03", "E12"].includes(shot) ? [0.035 + k * 0.24, 0.022, -0.22 + (st.lines.length + 1) * 0.0367] : shot === "E13" ? [0.26, 0.022, -0.1] : null;
  const puppet = shot === "E04" || shot === "E05";
  // E05: the heart glows, beats twice, stops; the strings go slack
  const beat = shot === "E05" ? (lf < len * 0.55 ? Math.max(0, Math.sin((lf / 12) * Math.PI * 2)) : 0) : shot === "E04" ? Math.max(0, Math.sin((lf / 14) * Math.PI * 2)) : 0;
  return (
    <group>
      <color attach="background" args={["#020203"]} />
      {/* the floor fades to black; a soft pool of light */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[3, 48]} />
        <meshStandardMaterial color="#14141A" roughness={0.3} metalness={0.3} />
      </mesh>
      {noteShots.includes(shot) ? (
        <>
          {/* a black lacquered pedestal + the notebook under a single hard spotlight (visible light cone) */}
          <Cy p={[0, 0.45, 0]} r={0.22} r2={0.28} h={0.9} c="#0C0C10" rough={0.3} m={0.4} />
          <NoteBook p={[0, 0.9, 0]} open={open} st={st} pen={pen} />
          <mesh position={[0, 2.0, 0]}>
            <coneGeometry args={[0.55, 2.2, 32, 1, true]} />
            <meshBasicMaterial color="#E8EEFF" transparent opacity={0.06} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} />
          </mesh>
          <spotLight position={[0, 3.2, 0.1]} angle={0.2} penumbra={0.45} intensity={13} distance={5} color="#F0F4FF" castShadow />
          <Motes f={f} n={40} seed={44} box={[[-0.4, 0.95, -0.4], [0.4, 2.8, 0.4]]} c="#E8EEFF" o={0.6} />
        </>
      ) : null}
      {puppet ? (
        <>
          {/* strings rising from the wrists + head into the dark (the puppet body is cast in the episode) */}
          {[[-0.42, 1.25], [0.42, 1.25], [0, 1.75]].map(([x, y], i) => (
            <mesh key={i} position={[x, (y + 5) / 2 + 0.35, -0.4 + 0.02]}>
              <cylinderGeometry args={[0.003, 0.003, 5 - y, 4]} />
              <meshBasicMaterial color="#C8CCD8" transparent opacity={shot === "E05" && lf > len * 0.55 ? 0.25 : 0.7} />
            </mesh>
          ))}
          <Glow p={[0.04, 1.35, -0.28]} r={0.06 + beat * 0.04} c="#FF2A3A" o={0.25 + beat * 0.6} />
          <pointLight position={[0.04, 1.35, -0.1]} intensity={beat * 3} distance={1.5} color="#FF2A3A" />
          <spotLight position={[0, 4, 1.5]} angle={0.35} penumbra={0.6} intensity={20} distance={7} color="#B8C4E0" />
          {/* a cold backlight: the faceless body reads as a rimmed silhouette against the black */}
          <spotLight position={[0, 2.6, -2.6]} angle={0.5} penumbra={0.5} intensity={30} distance={6} color="#9AB8FF" />
          <mesh position={[0, 1.3, -1.6]}><circleGeometry args={[1.1, 40]} /><meshBasicMaterial color="#1A2238" transparent opacity={0.8} /></mesh>
        </>
      ) : null}
      <hemisphereLight args={["#14141E", "#000000", 0.15]} />
    </group>
  );
};

export const SET_VIEWS: Record<string, React.FC<SetProps>> = { study: Study, cave: Cave, lightroom: LightRoom, sickroom: Sickroom, gala: Gala, void: Void };
export const SET_LIGHT: Record<string, { k: number; rim: string; bg: string; fill?: number }> = {
  study: { k: 0.45, rim: "#FFB070", bg: "#060408", fill: 0.18 },
  cave: { k: 0.35, rim: "#6AAAFF", bg: "#020306", fill: 0.14 },
  lightroom: { k: 0.4, rim: "#FFC880", bg: "#05070C", fill: 0.16 },
  sickroom: { k: 0.55, rim: "#C8D4E8", bg: "#08090C", fill: 0.25 },
  gala: { k: 0.6, rim: "#FFD8A0", bg: "#08060A", fill: 0.2 },
  void: { k: 0.15, rim: "#C8D4FF", bg: "#020203", fill: 0.05 },
};
