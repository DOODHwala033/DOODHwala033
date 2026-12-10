// EP60 sets ("Spider-Man's Deal With the Devil"). The colour script is the story: the hospital is cold blue-white, the
// marriage memories are warm amber gold, and after the deal there is no warm light anywhere, even in daylight.
//  roof      — a city rooftop at night: parapet, water tower, AC units, the lit skyline below, the moon; the muzzle flash
//  void      — black, one cold light from above, a glossy floor: the ring in the red hand, Mephisto, the gold dust
//  wedding   — a small garden wedding at sunset: flower arch, string lights, white chairs, petals in the air
//  hospital  — May's room: bed with rails, live heart monitor, IV stand, visitor's chair, bedside table with the red mask
//              and the one warm lamp (it dies with the deal), tall window of city lights; the corner by the door stays
//              in full shadow. NIGHT (cold blue) / MORNING (cold flat daylight, May sits up with her tea)
//  corridor  — a long hospital corridor: doors with small windows (one slams), benches, handrail, ceiling panels
//  home      — their kitchen on a golden morning: sunny window with plants, a little round table with mugs and toast
import { AdditiveBlending, DoubleSide } from "three";
import type { Anchor, SetProps } from "../LpsEp03/sets";
import { Screen } from "../LpsEp02/sets";
import { useSurface, type Surface } from "../Lps/textures";
import { clamp01 } from "../Lps/physkit";

type V3 = [number, number, number];
export const ANCHORS: Record<string, Anchor> = {
  "r.spidey": { p: [0, 0, 0.6], yaw: 0 },
  "v.center": { p: [0, 1.2, 0], yaw: 0 },
  "v.ring": { p: [0, 1.3, 0], yaw: 0 },
  "v.spidey": { p: [0, 0, 0], yaw: 0 },
  "v.meph": { p: [0, 0, 0], yaw: 0 },
  "w.center": { p: [0, 1.25, 0], yaw: 0 },
  "w.hands": { p: [0, 1.0, 0.05], yaw: 0 },
  "w.peter": { p: [-0.36, 0, 0], yaw: 90 },
  "w.mj": { p: [0.36, 0, 0], yaw: -90 },
  "h.center": { p: [0, 1.2, -0.7], yaw: 0 },
  "h.may": { p: [0, 0.62, -0.4], yaw: 0 },
  "h.maysit": { p: [0, 0.2, -1.5], yaw: 0 },
  "h.peter": { p: [0.85, 0, -1.25], yaw: -90 },
  "h.hands": { p: [0.3, 0.74, -1.3], yaw: 0 },
  "h.mjhand": { p: [0.36, 0.78, -1.32], yaw: 0 },
  "h.monitor": { p: [-0.85, 1.45, -1.85], yaw: 35 },
  "h.corner": { p: [-1.75, 1.35, 1.5], yaw: 135 },
  "h.meph": { p: [-1.65, 0, 1.4], yaw: 135 },
  "h.meph2": { p: [-0.75, 0, 0.5], yaw: 140 },
  "h.mj": { p: [1.3, 0, -0.75], yaw: -125 },
  "c.center": { p: [0, 1.4, -0.6], yaw: 0 },
  "c.beg": { p: [0.35, 0, 1.2], yaw: 180 },
  "c.doc1": { p: [0.1, 0, 0.1], yaw: 0 },
  "c.phone": { p: [1.2, 0, 2.0], yaw: -90 },
  "c.doc2": { p: [-0.3, 0, -2.8], yaw: 180 },
  "c.door": { p: [-1.45, 1.1, 0.2], yaw: 90 },
  "c.alone": { p: [0, 0, -0.6], yaw: 180 },
  "c.walkp": { p: [0.42, 0, 0.6], yaw: 180 },
  "c.walkm": { p: [-0.42, 0, -1.0], yaw: 0 },
  "c.pass": { p: [0, 1.35, -0.2], yaw: 0 },
  "c.walkp2": { p: [0.4, 0, -2.6], yaw: 180 },
  "c.walkm2": { p: [-0.4, 0, 1.4], yaw: 0 },
  "k.table": { p: [0, 1.0, 0], yaw: 0 },
  "k.peter": { p: [-0.62, 0, 0], yaw: 90 },
  "k.mj": { p: [0.62, 0, 0], yaw: -90 },
  "k.mjwin": { p: [0.5, 0, -1.45], yaw: 20 },
  "k.hug": { p: [0, 1.3, -0.9], yaw: 0 },
  "k.hugp": { p: [-0.17, 0, -0.9], yaw: 90 },
  "k.hugm": { p: [0.17, 0, -0.9], yaw: -90 },
};
export const ORDER = Array.from({ length: 52 }, (_, i) => `D${String(i + 1).padStart(2, "0")}`);
export const at = (shot: string, from: string) => ORDER.indexOf(shot) >= ORDER.indexOf(from);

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

// ---------------------------------------------------------------- canvases (backdrops, screens)
type Ctx = CanvasRenderingContext2D;
const skyline = (g: Ctx, W: number, H: number, top: string, bot: string, lit: number, seed: number, horizon = 0.62) => {
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, top);
  gr.addColorStop(1, bot);
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  for (let layer = 0; layer < 2; layer++) {
    let x = 0;
    let i = 0;
    while (x < W) {
      const bw = 18 + hash(seed + i * 3.1 + layer) * 46;
      const bh = (0.12 + hash(seed + i * 5.7 + layer * 9) * (layer ? 0.42 : 0.3)) * H;
      const y0 = H * horizon - bh + (layer ? 0 : H * 0.06);
      g.fillStyle = layer ? "#0C1220" : "#141C30";
      if (lit < 0.5) g.fillStyle = layer ? "#7A8696" : "#909AA8";
      g.fillRect(x, y0, bw, H - y0);
      for (let wy = y0 + 5; wy < H - 4; wy += 7) {
        for (let wx = x + 3; wx < x + bw - 3; wx += 6) {
          if (hash(wx * 1.3 + wy * 2.1 + seed) < 0.38 * lit) {
            g.fillStyle = hash(wx + wy) < 0.7 ? "#FFD890" : "#BFD8FF";
            g.fillRect(wx, wy, 3, 3);
          }
        }
      }
      x += bw + 2;
      i++;
    }
  }
};
const drawNightCity = (g: Ctx, W: number, H: number) => {
  skyline(g, W, H, "#060A18", "#1A2240", 1, 7);
  g.fillStyle = "#EEF2FF";
  g.beginPath();
  g.arc(W * 0.78, H * 0.16, 16, 0, Math.PI * 2);
  g.fill();
  for (let i = 0; i < 50; i++) {
    g.fillStyle = `rgba(255,255,255,${0.3 + hash(i) * 0.6})`;
    g.fillRect(hash(i * 2.3) * W, hash(i * 3.9) * H * 0.35, 1.5, 1.5);
  }
};
const drawMorningCity = (g: Ctx, W: number, H: number) => skyline(g, W, H, "#C8D2DC", "#E4E8EC", 0, 7);
// the heart monitor: green trace scrolling left; beat period and height follow the story (weaker, then healthy)
const drawEcg = (period: number, amp: number, f: number, hr: number) => (g: Ctx, W: number, H: number) => {
  g.fillStyle = "#040A08";
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(60,140,90,0.18)";
  g.lineWidth = 1;
  for (let x = 0; x < W; x += 24) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, H);
    g.stroke();
  }
  for (let y = 0; y < H; y += 24) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y);
    g.stroke();
  }
  const mid = H * 0.55;
  const px = 3.2; // pixels per frame
  g.strokeStyle = "#5BFF8A";
  g.lineWidth = 3.5;
  g.shadowColor = "#5BFF8A";
  g.shadowBlur = 8;
  g.beginPath();
  for (let x = 0; x <= W * 0.9; x += 2) {
    const t = f - (W * 0.9 - x) / px;
    const ph = ((t % period) + period) % period;
    let y = 0;
    if (ph < 3) y = -0.15 * Math.sin((ph / 3) * Math.PI);
    else if (ph < 4) y = 0.25 * (ph - 3);
    else if (ph < 5) y = 0.25 - 1.25 * (ph - 4);
    else if (ph < 6) y = -1 + 1.25 * (ph - 5);
    else if (ph < 10) y = -0.25 * Math.sin(((ph - 6) / 4) * Math.PI);
    const yy = mid + y * amp * H * 0.4;
    if (x === 0) g.moveTo(x, yy);
    else g.lineTo(x, yy);
  }
  g.stroke();
  g.shadowBlur = 0;
  g.fillStyle = "#5BFF8A";
  g.beginPath();
  g.arc(W * 0.9, mid, 5, 0, Math.PI * 2);
  g.fill();
  g.font = "bold 40px monospace";
  g.fillText(String(hr), W - 88, 50);
  g.font = "bold 18px monospace";
  g.fillText("HR", W - 88, 72);
};
const drawSunsetSky = (g: Ctx, W: number, H: number) => {
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "#5A3A6A");
  gr.addColorStop(0.45, "#E87A50");
  gr.addColorStop(0.75, "#FFC870");
  gr.addColorStop(1, "#FFE0A0");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  const s = g.createRadialGradient(W * 0.32, H * 0.78, 4, W * 0.32, H * 0.78, H * 0.5);
  s.addColorStop(0, "rgba(255,250,220,1)");
  s.addColorStop(0.15, "rgba(255,220,150,0.8)");
  s.addColorStop(1, "rgba(255,180,100,0)");
  g.fillStyle = s;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(255,236,190,${0.12 + hash(i) * 0.2})`;
    g.beginPath();
    g.arc(hash(i * 1.9) * W, H * (0.4 + hash(i * 2.7) * 0.5), 8 + hash(i * 3.3) * 22, 0, Math.PI * 2);
    g.fill();
  }
  // a line of trees on the horizon
  g.fillStyle = "#3A2A30";
  for (let x = 0; x < W; x += 14) g.fillRect(x, H * 0.86 - hash(x) * 40, 16, H);
};
const drawGoldenWindow = (g: Ctx, W: number, H: number) => {
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, "#FFE2A8");
  gr.addColorStop(1, "#FFF4D8");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  const s = g.createRadialGradient(W * 0.7, H * 0.35, 6, W * 0.7, H * 0.35, H * 0.7);
  s.addColorStop(0, "rgba(255,255,240,1)");
  s.addColorStop(1, "rgba(255,230,170,0)");
  g.fillStyle = s;
  g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(150,120,80,0.35)";
  for (let x = 0; x < W; x += 22) g.fillRect(x, H * 0.78 - hash(x * 0.7) * 60, 26, H);
};

// ---------------------------------------------------------------- ROOF (the suit, the night, the bullet)
const Roof: React.FC<SetProps> = ({ shot, lf, f }) => {
  const flash = shot === "D05" && lf >= 10 && lf < 14 ? 1 - (lf - 10) / 4 : 0;
  return (
    <group>
      <color attach="background" args={["#060A18"]} />
      <fog attach="fog" args={["#0A1024", 14, 40]} />
      <Surf kind="concrete" tint="#3A3C44" size={[14, 10]} rep={[7, 5]} p={[0, 0, 0]} rot={[-Math.PI / 2, 0, 0]} rough={0.9} />
      {/* parapet round the roof edge */}
      {[[0, -3.5, 14, 0], [-7, 1.5, 10, Math.PI / 2], [7, 1.5, 10, Math.PI / 2]].map(([x, z, L, ry], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, ry, 0]}>
          <Bx p={[0, 0.45, 0]} s={[L, 0.9, 0.3]} c="#4A4A52" r={0.9} />
          <Bx p={[0, 0.92, 0]} s={[L, 0.06, 0.38]} c="#5A5A62" r={0.8} />
        </group>
      ))}
      {/* water tower on its legs, AC units, vents, a roof door */}
      <group position={[-3.2, 0, -2.0]}>
        {[[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].map(([x, z], i) => <Cy key={i} p={[x, 1.0, z]} r={0.05} h={2.0} c="#3A2E28" rough={0.8} />)}
        <Cy p={[0, 2.8, 0]} r={0.95} h={1.6} c="#5A4232" rough={0.85} />
        <Cy p={[0, 3.8, 0]} r={0.2} r2={1.02} h={0.5} c="#3A2E28" rough={0.8} />
      </group>
      {[[2.4, -1.6], [3.6, -1.4], [2.9, 0.4]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Bx p={[0, 0.45, 0]} s={[0.9, 0.9, 0.9]} c="#8A9098" m={0.5} r={0.4} />
          <Cy p={[0, 0.92, 0]} r={0.32} h={0.04} c="#2A2E34" m={0.6} />
        </group>
      ))}
      <Bx p={[-1.4, 1.1, 2.6]} s={[1.4, 2.2, 1.2]} c="#4A4A52" r={0.9} />
      {/* the skyline below the parapet: a far backdrop + a few near buildings with lit windows */}
      <Screen p={[0, 3.0, -26]} w={70} h={22} glow={0.9} draw={drawNightCity} />
      {[[-9, -9, 3, 7], [-4, -12, 4, 9], [5, -10, 3.5, 8], [10, -13, 5, 11]].map(([x, z, w, h], i) => (
        <group key={i} position={[x, -6 + h / 2, z]}>
          <Bx p={[0, 0, 0]} s={[w, h, 3]} c="#101626" r={0.9} />
          {Array.from({ length: 18 }).map((_, k) => hash(i * 40 + k) < 0.6 ? <Bx key={k} p={[(hash(k * 3.1 + i) - 0.5) * (w - 0.4), (hash(k * 1.7 + i * 2) - 0.5) * (h - 0.6), 1.52]} s={[0.22, 0.3, 0.02]} c="#FFD890" e="#FFC870" ei={1.4} /> : null)}
        </group>
      ))}
      <directionalLight position={[3, 6, 2]} intensity={0.9} color="#9AB4E8" castShadow />
      <pointLight position={[0, -2, -8]} intensity={6} distance={18} color="#FF9A50" />
      {flash > 0 ? <pointLight position={[6, 1.5, -6]} intensity={40 * flash} distance={14} color="#FFE0A0" /> : null}
      {flash > 0 ? <Glow p={[6, 1.5, -6]} r={0.35} c="#FFE8B0" o={flash} /> : null}
      <Motes f={f} n={20} seed={60} box={[[-4, 0.5, -3], [4, 3.5, 3]]} c="#BFD0F0" o={0.25} />
      <hemisphereLight args={["#3A4A7A", "#140E10", 0.5]} />
    </group>
  );
};

// ---------------------------------------------------------------- VOID (the ring, the devil, the gold dust)
const GoldDust: React.FC<{ f: number; lf: number; len: number; c: V3; spread: number; fade: [number, number]; n?: number }> = ({ f, lf, len, c, spread, fade, n = 70 }) => {
  const o = 1 - clamp01((lf - len * fade[0]) / (len * (fade[1] - fade[0])));
  if (o <= 0) return null;
  const t = lf / 30;
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const h = (k: number) => hash(i * 7.3 + k * 1.9);
        const r = spread * (0.2 + h(1)) * (1 + t * 0.6);
        const a = h(2) * Math.PI * 2 + t * (0.2 + h(3) * 0.4);
        const q: V3 = [c[0] + Math.cos(a) * r, c[1] + (h(4) - 0.4) * spread + t * (0.12 + h(5) * 0.25), c[2] + Math.sin(a) * r * 0.6];
        return <Glow key={i} p={q} r={0.006 + h(6) * 0.01} c={h(7) < 0.7 ? "#FFD27A" : "#FFF2C8"} o={o * (0.5 + 0.5 * Math.sin(f * 0.3 + i))} />;
      })}
    </>
  );
};
const Void: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const ringOn = shot === "D37";
  const dissolve = ringOn ? clamp01((lf - len * 0.45) / (len * 0.35)) : 0;
  const meph = shot === "D46" || shot === "D47" || shot === "D48" || shot === "D01";
  return (
    <group>
      <color attach="background" args={["#000000"]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#050506" roughness={0.25} metalness={0.6} />
      </mesh>
      <spotLight position={[0, 3.4, 0.7]} angle={0.42} penumbra={0.55} intensity={meph ? 26 : 34} distance={8} color="#E8F0FF" castShadow target-position={[0, 1.2, 0.3]} />
      <mesh position={[0, 0.005, 0.3]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.9, 40]} /><meshBasicMaterial color="#8A94A8" transparent opacity={0.08} /></mesh>
      {meph ? <pointLight position={[-1.2, 1.6, -0.8]} intensity={1.6} distance={4} color="#C82030" /> : null}
      {ringOn && dissolve < 1 ? (
        <group position={[0, 1.3, 0]} rotation={[0.35, lf * 0.09, 0.1]} scale={1 - dissolve}>
          <mesh castShadow>
            <torusGeometry args={[0.07, 0.016, 16, 48]} />
            <meshStandardMaterial color="#E8B848" metalness={0.95} roughness={0.15} />
          </mesh>
        </group>
      ) : null}
      {ringOn ? <GoldDust f={f} lf={Math.max(0, lf - len * 0.45)} len={len * 0.55} c={[0, 1.3, 0]} spread={0.12} fade={[0.4, 1]} n={60} /> : null}
      {shot === "D28" ? <GoldDust f={f} lf={lf + 12} len={len} c={[0, 1.2, 0]} spread={0.9} fade={[0.25, 0.85]} n={120} /> : null}
      <hemisphereLight args={["#1A2030", "#000000", 0.12]} />
    </group>
  );
};

// ---------------------------------------------------------------- WEDDING (the golden memory)
const Flower: React.FC<{ p: V3; c: string; s?: number }> = ({ p, c, s = 1 }) => (
  <group position={p} scale={[s, s, s]}>
    <mesh><sphereGeometry args={[0.055, 10, 8]} /><meshStandardMaterial color={c} roughness={0.8} /></mesh>
    <mesh position={[0.03, -0.03, 0.02]}><sphereGeometry args={[0.035, 8, 6]} /><meshStandardMaterial color="#5A8A4A" roughness={0.8} /></mesh>
  </group>
);
const WChair: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Bx p={[0, 0.45, 0]} s={[0.42, 0.04, 0.4]} c="#F4F0E8" r={0.5} />
    <Bx p={[0, 0.75, 0.19]} s={[0.42, 0.5, 0.03]} c="#F4F0E8" r={0.5} />
    {[[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]].map(([x, z], i) => <Cy key={i} p={[x, 0.22, z]} r={0.015} h={0.44} c="#F4F0E8" />)}
    <Bx p={[0, 0.98, 0.2]} s={[0.12, 0.08, 0.04]} c="#F2C8C0" r={0.8} />
  </group>
);
const Wedding: React.FC<SetProps> = ({ f }) => {
  const FL = ["#FFF4F0", "#F8C8CC", "#FFE0C0", "#F4A8B0", "#FFFFFF"];
  return (
    <group>
      <color attach="background" args={["#E8905A"]} />
      <fog attach="fog" args={["#F0A868", 7, 22]} />
      <Screen p={[0, 3.0, -9]} w={22} h={9} glow={1.0} draw={drawSunsetSky} />
      <Surf kind="wood" tint="#B88A5A" size={[7, 8]} rep={[5, 6]} p={[0, 0, 1]} rot={[-Math.PI / 2, 0, 0]} rough={0.6} bump={0.012} />
      <mesh position={[0, -0.01, -4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 12]} /><meshStandardMaterial color="#7A8A42" roughness={0.95} /></mesh>
      {/* the flower arch behind the couple */}
      <group position={[0, 0, -0.6]}>
        {[-1, 1].map((sd) => <Cy key={sd} p={[sd * 1.05, 1.1, 0]} r={0.05} h={2.2} c="#F4F0E8" rough={0.5} />)}
        <mesh position={[0, 2.2, 0]}><torusGeometry args={[1.05, 0.05, 10, 40, Math.PI]} /><meshStandardMaterial color="#F4F0E8" roughness={0.5} /></mesh>
        {Array.from({ length: 30 }).map((_, i) => {
          const a = (i / 29) * Math.PI;
          return <Flower key={i} p={[Math.cos(a) * 1.05, 2.2 + Math.sin(a) * 1.05, 0.04]} c={FL[i % 5]} s={0.9 + hash(i) * 0.6} />;
        })}
        {Array.from({ length: 16 }).map((_, i) => <Flower key={`s${i}`} p={[(i % 2 ? 1 : -1) * 1.05, 0.4 + Math.floor(i / 2) * 0.24, 0.04]} c={FL[(i + 2) % 5]} s={0.9 + hash(i + 9) * 0.5} />)}
        {/* sheer drapes */}
        {[-1, 1].map((sd) => <Bx key={sd} p={[sd * 1.2, 1.6, -0.05]} s={[0.3, 2.4, 0.01]} c="#FFF8F0" o={0.45} />)}
      </group>
      {/* string lights strung between posts across the back */}
      {[-2.6, 2.6].map((x) => <Cy key={x} p={[x, 1.4, -1.6]} r={0.04} h={2.8} c="#5A4030" />)}
      {Array.from({ length: 24 }).map((_, i) => {
        const u = i / 23;
        return <Glow key={i} p={[-2.6 + u * 5.2, 2.75 - Math.sin(u * Math.PI) * 0.5, -1.6]} r={0.035} c="#FFE2A0" o={0.9 * (0.8 + 0.2 * Math.sin(f * 0.2 + i))} />;
      })}
      {/* the chairs, two blocks either side of the aisle, and a runner */}
      {[1.3, 2.0, 2.7].flatMap((z) => [-1.5, -0.95, 0.95, 1.5].map((x) => <WChair key={`${x}${z}`} p={[x, 0, z]} />))}
      <Bx p={[0, 0.006, 1.8]} s={[0.9, 0.01, 3.6]} c="#F4ECE0" r={0.9} />
      {Array.from({ length: 26 }).map((_, i) => <mesh key={`pf${i}`} position={[(hash(i * 1.3) - 0.5) * 1.6, 0.013, 0.3 + hash(i * 2.1) * 3.2]} rotation={[-Math.PI / 2, 0, hash(i) * 6]}><circleGeometry args={[0.02, 6]} /><meshStandardMaterial color={FL[i % 4 + 1]} roughness={0.8} /></mesh>)}
      {[[-3.4, -2.6, 1.2], [3.6, -2.4, 1.0], [-4.6, -4, 1.3]].map(([x, z, s], i) => (
        <group key={i} position={[x, 0, z]} scale={[s, s, s]}>
          <Cy p={[0, 0.9, 0]} r={0.08} r2={0.11} h={1.8} c="#5A3E28" rough={0.9} />
          <mesh position={[0, 2.2, 0]}><sphereGeometry args={[0.8, 12, 10]} /><meshStandardMaterial color="#6A7A3A" roughness={0.9} /></mesh>
        </group>
      ))}
      {/* falling petals + warm dust in the low sun */}
      <Motes f={f} n={46} seed={61} box={[[-2, 0.2, -1.2], [2, 3.0, 1.5]]} vel={[0.06, -0.12, 0.02]} r={0.012} c="#FFC8D0" o={0.85} />
      <Motes f={f} n={30} seed={62} box={[[-2, 0.4, -1.2], [2, 2.6, 1.5]]} c="#FFE8B0" o={0.5} />
      <directionalLight position={[-3, 2.2, -5]} intensity={3.4} color="#FFB870" castShadow />
      <directionalLight position={[2, 3, 4]} intensity={0.7} color="#FFE0C0" />
      <hemisphereLight args={["#FFD8A8", "#6A4A30", 0.85]} />
    </group>
  );
};

// ---------------------------------------------------------------- HOSPITAL (May's room)
type HTime = "night" | "morning";
const hTime = (shot: string): HTime => (at(shot, "D38") || shot === "D22" ? "morning" : "night");
// heartbeat by shot: weaker and slower through C2, flat-slow in C4/C6, healthy in the morning
const ecgFor = (shot: string, lf: number, len: number): [number, number, number] => {
  if (hTime(shot) === "morning") return [24, 0.9, 74];
  if (shot === "D08") {
    const k = clamp01(lf / len);
    return [30 + 16 * k, 0.8 - 0.35 * k, Math.round(58 - 14 * k)];
  }
  if (at(shot, "D17")) return [44, 0.4, 41];
  return [32, 0.7, 54];
};
const Mask: React.FC<{ p: V3; rot?: V3 }> = ({ p, rot = [0, 0, 0] }) => (
  <group position={p} rotation={rot}>
    <mesh scale={[1, 1.15, 0.5]} castShadow><sphereGeometry args={[0.1, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#B81C26" roughness={0.6} side={DoubleSide} /></mesh>
    {[-1, 1].map((e) => (
      <group key={e} position={[e * 0.042, 0.035, 0.035]} rotation={[-1.2, 0, e * -0.5]}>
        <mesh scale={[1, 1.5, 0.3]}><sphereGeometry args={[0.024, 12, 8]} /><meshStandardMaterial color="#121214" /></mesh>
        <mesh position={[0, 0.003, 0]} scale={[0.82, 1.3, 0.32]}><sphereGeometry args={[0.024, 12, 8]} /><meshStandardMaterial color="#F2F4F6" roughness={0.25} /></mesh>
      </group>
    ))}
  </group>
);
const Hospital: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const time = hTime(shot);
  const night = time === "night";
  const [per, amp, hr] = ecgFor(shot, lf, len);
  // the light flickers when the devil arrives; the one warm lamp dies with the deal
  const flick = shot === "D17" ? (Math.floor(lf / 3) % 7 === 3 || (lf > len * 0.6 && Math.floor(lf / 2) % 5 === 1) ? 0.25 : 1) : shot === "D18" ? 0.55 : 1;
  const lamp = at(shot, "D37") ? 0 : shot === "D36" ? 1 - clamp01((lf - len * 0.35) / (len * 0.4)) : 1;
  const vision = shot === "D22";
  return (
    <group>
      <color attach="background" args={[night ? "#04070E" : "#C8D2DC"]} />
      <Room w={5} d={5} h={2.8} floor={{ kind: "lino", tint: night ? "#8A96A0" : "#B8C2C8", tile: 0.6, rough: 0.35 }} wall={{ kind: "drywall", tint: night ? "#A8B8C0" : "#D4DEE2", tile: 1.0 }} ceil={{ kind: "ceiling", tint: "#C8D0D4", tile: 0.6 }} />
      {/* the bed: frame, mattress, rails, pillow (a raised wedge in the morning), the blanket over the legs */}
      <group>
        <Bx p={[0, 0.28, -1.25]} s={[0.96, 0.3, 2.0]} c="#9AA4AC" m={0.5} r={0.4} />
        <Bx p={[0, 0.52, -1.25]} s={[0.9, 0.16, 1.95]} c="#EEF2F4" r={0.85} />
        <Bx p={[0, 0.75, -2.27]} s={[1.02, 0.95, 0.05]} c="#C8D0D6" r={0.5} />
        <Bx p={[0, 0.6, -0.24]} s={[1.02, 0.6, 0.04]} c="#C8D0D6" r={0.5} />
        {[0.3, 0.42].map((y) => <Cy key={y} p={[-0.5, 0.6 + y * 0.3, -1.25]} r={0.012} h={1.4} c="#C8CED4" m={0.8} rough={0.3} rot={[Math.PI / 2, 0, 0]} />)}
        {[-0.4, 0.4].map((x) => [-2.15, -0.35].map((z) => <Cy key={`${x}${z}`} p={[x, 0.07, z]} r={0.05} h={0.08} c="#2A2E34" rot={[0, 0, Math.PI / 2]} />))}
        {night ? <Bx p={[0, 0.66, -1.95]} s={[0.62, 0.12, 0.36]} c="#F6F8FA" r={0.9} /> : <Bx p={[0, 0.82, -1.98]} s={[0.66, 0.5, 0.18]} c="#F6F8FA" r={0.9} rot={[0.5, 0, 0]} />}
        <Bx p={[0, 0.82, -0.78]} s={[0.96, 0.07, 1.06]} c={night ? "#8AA8C8" : "#A8BED4"} r={0.95} />
        <Bx p={[0, 0.84, -1.28]} s={[0.96, 0.08, 0.08]} c="#F2F4F6" r={0.9} />
        {[-1, 1].map((sd) => <Bx key={sd} p={[sd * 0.49, 0.66, -0.78]} s={[0.03, 0.3, 1.06]} c={night ? "#8AA8C8" : "#A8BED4"} r={0.95} />)}
      </group>
      {/* the heart monitor on its stand (live trace), the IV stand with its bag */}
      <group position={[-0.85, 0, -1.85]} rotation={[0, (35 * Math.PI) / 180, 0]}>
        <Cy p={[0, 0.65, 0]} r={0.025} h={1.3} c="#9AA0A8" m={0.7} rough={0.3} />
        <Cy p={[0, 0.03, 0]} r={0.25} h={0.04} c="#3A3E44" m={0.5} />
        <Bx p={[0, 1.45, -0.04]} s={[0.46, 0.34, 0.12]} c="#2A2E34" r={0.4} />
        <Screen p={[0, 1.45, 0.025]} w={0.4} h={0.28} glow={1.1} draw={drawEcg(per, amp, f, hr)} />
        <pointLight position={[0, 1.45, 0.25]} intensity={night ? 1.4 : 0.3} distance={1.6} color="#5BFF8A" />
      </group>
      <group position={[-0.72, 0, -0.95]}>
        <Cy p={[0, 0.95, 0]} r={0.015} h={1.9} c="#C8CED4" m={0.8} rough={0.3} />
        <Bx p={[0, 1.75, 0]} s={[0.14, 0.2, 0.04]} c="#E4F0F4" r={0.2} o={0.7} />
        <Cy p={[0.12, 1.2, 0.2]} r={0.004} h={1.1} c="#E4F0F4" rot={[0.5, 0, -0.2]} o={0.8} />
      </group>
      {/* the visitor's chair; the bedside table with the red mask, a cup, wilted flowers and the one warm lamp */}
      <Chair p={[0.92, 0, -1.25]} ry={-Math.PI / 2} c="#5A6A7A" />
      <group position={[0.85, 0, -2.0]}>
        <Bx p={[0, 0.3, 0]} s={[0.46, 0.6, 0.4]} c="#C8B8A0" r={0.6} />
        <Bx p={[0, 0.61, 0]} s={[0.48, 0.03, 0.42]} c="#D8CCB8" r={0.5} />
        {!at(shot, "D38") ? <Mask p={[-0.06, 0.66, 0.06]} rot={[-1.45, 0, 0.5]} /> : null}
        <Cy p={[0.14, 0.67, 0.12]} r={0.035} h={0.09} c="#F4F4F2" rough={0.3} />
        <Cy p={[0.12, 0.72, -0.1]} r={0.04} r2={0.03} h={0.16} c="#C8DCE8" rough={0.1} o={0.6} />
        {[0, 1, 2].map((i) => <mesh key={i} position={[0.1 + i * 0.02, 0.84, -0.1]} rotation={[0, 0, 0.6 - i * 0.4]}><sphereGeometry args={[0.025, 8, 6]} /><meshStandardMaterial color="#B88A7A" roughness={0.9} /></mesh>)}
        <group position={[-0.14, 0.62, -0.1]}>
          <Cy p={[0, 0.12, 0]} r={0.01} h={0.24} c="#3A3A3E" m={0.6} />
          <Cy p={[0, 0.27, 0]} r={0.05} r2={0.08} h={0.1} c="#E8D8B8" rough={0.7} />
          {lamp > 0 ? <Glow p={[0, 0.24, 0]} r={0.04} c="#FFC880" o={0.9 * lamp} /> : null}
          {lamp > 0 ? <pointLight position={[0, 0.3, 0.1]} intensity={2.6 * lamp} distance={2.2} color="#FFB870" /> : null}
        </group>
      </group>
      {/* the tall window: city lights at night, flat overcast white in the morning; blinds half down */}
      <group position={[2.47, 0, -0.9]} rotation={[0, -Math.PI / 2, 0]}>
        <Screen p={[0, 1.5, 0.0]} w={1.3} h={1.9} glow={night ? 0.75 : 1.0} draw={night ? drawNightCity : drawMorningCity} />
        <Bx p={[0, 1.5, -0.01]} s={[1.44, 2.04, 0.03]} c="#D8DEE2" r={0.5} />
        <Bx p={[0, 1.5, 0.02]} s={[0.04, 1.9, 0.03]} c="#D8DEE2" r={0.5} />
        {Array.from({ length: 10 }).map((_, i) => <Bx key={i} p={[0, 2.42 - i * 0.05, 0.05]} s={[1.32, 0.035, 0.01]} c="#E8ECEE" r={0.6} />)}
      </group>
      {/* the door + the dark corner (no light reaches it) */}
      <group position={[-1.5, 0, 2.47]} rotation={[0, Math.PI, 0]}>
        <Bx p={[0, 1.05, 0]} s={[0.95, 2.1, 0.05]} c="#7A8A96" r={0.5} />
        <Bx p={[0, 1.55, 0.03]} s={[0.24, 0.4, 0.01]} c="#2A3440" r={0.2} />
        <Cy p={[0.38, 1.0, 0.05]} r={0.012} h={0.12} c="#C8CED4" m={0.8} rot={[0, 0, Math.PI / 2]} />
      </group>
      <Bx p={[-2.0, 1.4, 2.0]} s={[1.0, 2.8, 1.0]} c="#05070C" r={1} o={night ? 0.55 : 0} />
      {/* light: cold blue night (overhead panel dimmed, window spill) or cold flat daylight */}
      {night ? (
        <>
          <pointLight position={[0, 2.6, -1.2]} intensity={3.2 * flick} distance={4.5} color="#B8D0F0" castShadow />
          <directionalLight position={[4, 2.5, -1]} intensity={0.55 * flick} color="#7A9AD8" />
          <hemisphereLight args={["#5A7098", "#0A0E16", 0.4 * flick]} />
        </>
      ) : (
        <>
          <directionalLight position={[5, 3, -1]} intensity={vision ? 2.4 : 2.0} color={vision ? "#FFF0D8" : "#E8F0F8"} castShadow />
          <hemisphereLight args={["#DCE6EE", "#6A747C", 0.9]} />
        </>
      )}
      {shot === "D17" || shot === "D18" || shot === "D19" ? <pointLight position={[-1.2, 1.7, 1.0]} intensity={0.9} distance={2.4} color="#B02030" /> : null}
      <Motes f={f} n={14} seed={63} box={[[-1, 0.8, -2], [1.5, 2.4, 0]]} c={night ? "#B8D0F0" : "#F0F4F8"} o={0.3} />
    </group>
  );
};

// ---------------------------------------------------------------- CORRIDOR (every door closes; the stranger)
const Corridor: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const after = at(shot, "D38");
  const dk = shot === "D15" ? clamp01((lf - 2) / (len * 0.45)) : 1;
  const bounce = shot === "D15" ? Math.max(0, Math.sin(clamp01((lf - 2 - len * 0.45) / 6) * Math.PI)) * 0.06 * (lf > 2 + len * 0.45 ? 1 : 0) : 0;
  const doorAng = shot === "D15" ? (1 - dk * dk * (3 - 2 * dk)) * 1.35 + bounce : 0;
  const hum = shot === "D16" ? (Math.floor(f / 2) % 11 === 4 ? 0.6 : 1) : 1;
  return (
    <group>
      <color attach="background" args={["#C8D0CC"]} />
      <group position={[0, 0, -2]}>
        <Room w={3} d={16} h={2.9} floor={{ kind: "lino", tint: after ? "#A8B0B0" : "#9AA8A4", tile: 0.6, rough: 0.28, bump: 0.004 }} wall={{ kind: "drywall", tint: after ? "#CCD4D2" : "#BCCAC4", tile: 1.0 }} ceil={{ kind: "ceiling", tint: "#D4D8D6", tile: 0.6 }} />
      </group>
      {/* wainscot band + handrails down both walls */}
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <Bx p={[sd * 1.49, 0.45, -2]} s={[0.01, 0.9, 16]} c="#8A9A94" r={0.6} />
          <Cy p={[sd * 1.44, 0.92, -2]} r={0.022} h={16} c="#D8D4CC" rough={0.4} rot={[Math.PI / 2, 0, 0]} />
        </group>
      ))}
      {/* doors with small windows along both walls */}
      {[-7.5, -4.5, -1.5, 3.0].flatMap((z) => [-1, 1].map((sd) => (
        <group key={`${z}${sd}`} position={[sd * 1.48, 0, z]} rotation={[0, -sd * Math.PI / 2, 0]}>
          <Bx p={[0, 1.05, 0]} s={[1.0, 2.15, 0.04]} c="#6A7A86" r={0.5} />
          <Bx p={[0, 1.05, -0.01]} s={[1.12, 2.25, 0.03]} c="#D8DCDA" r={0.5} />
          <Bx p={[0.2, 1.5, 0.025]} s={[0.22, 0.42, 0.01]} c="#2A3440" r={0.2} />
          <Cy p={[-0.38, 1.0, 0.04]} r={0.012} h={0.14} c="#C8CED4" m={0.8} rot={[0, 0, Math.PI / 2]} />
        </group>
      )))}
      {/* the door that slams (left wall at z 0.2): swings on its hinge */}
      <group position={[-1.47, 0, 0.2 + 0.5]} rotation={[0, Math.PI / 2, 0]}>
        <Bx p={[0.5, 1.05, -0.012]} s={[1.12, 2.25, 0.02]} c="#D8DCDA" r={0.5} />
        <group rotation={[0, -doorAng, 0]}>
          <Bx p={[0.5, 1.05, 0.03]} s={[1.0, 2.15, 0.045]} c="#5A6A78" r={0.5} />
          <Bx p={[0.7, 1.5, 0.055]} s={[0.22, 0.42, 0.01]} c="#1E2630" r={0.2} />
          <Cy p={[0.88, 1.0, 0.07]} r={0.012} h={0.14} c="#C8CED4" m={0.8} rot={[0, 0, Math.PI / 2]} />
        </group>
      </group>
      {/* benches, a water fountain, a far window */}
      {[[-1.25, -3.0], [1.25, 1.2], [-1.25, 2.4]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Bx p={[0, 0.44, 0]} s={[0.42, 0.05, 1.3]} c="#3A5A7A" r={0.5} />
          <Bx p={[x > 0 ? 0.19 : -0.19, 0.72, 0]} s={[0.04, 0.5, 1.3]} c="#3A5A7A" r={0.5} />
          {[-0.55, 0.55].map((dz) => <Cy key={dz} p={[0, 0.22, dz]} r={0.02} h={0.44} c="#9AA0A8" m={0.7} />)}
        </group>
      ))}
      <Screen p={[0, 1.5, -9.97]} w={1.8} h={1.6} glow={1.1} draw={drawMorningCity} />
      {/* ceiling panels (emissive) + the light they throw */}
      {Array.from({ length: 7 }).map((_, i) => <Bx key={i} p={[0, 2.88, 4 - i * 2]} s={[0.5, 0.02, 1.1]} c="#F4F8F6" e="#F4F8F0" ei={1.2 * hum} />)}
      {[3, -1, -5].map((z) => <pointLight key={z} position={[0, 2.6, z]} intensity={(after ? 3.2 : 2.6) * hum} distance={6} color={after ? "#E8F0F4" : "#DCE8E0"} />)}
      <hemisphereLight args={["#E0E8E6", "#5A6662", 0.75]} />
    </group>
  );
};

// ---------------------------------------------------------------- HOME (golden mornings)
const Home: React.FC<SetProps> = ({ f }) => (
  <group>
    <color attach="background" args={["#F2D8A8"]} />
    <Room w={4.4} d={4.2} h={2.7} floor={{ kind: "wood", tint: "#B08050", tile: 1.2, rough: 0.5, bump: 0.01 }} wall={{ kind: "stucco", tint: "#F0E2C8", tile: 1.0 }} ceil={{ kind: "drywall", tint: "#E8DCC8", tile: 1.0 }} />
    {/* the sunny window with plants on the sill + the sunbeam with dust */}
    <group position={[0.2, 0, -2.08]}>
      <Screen p={[0, 1.55, 0]} w={1.6} h={1.2} glow={1.2} draw={drawGoldenWindow} />
      <Bx p={[0, 1.55, -0.01]} s={[1.74, 1.34, 0.03]} c="#F8F4EC" r={0.5} />
      <Bx p={[0, 1.55, 0.02]} s={[0.04, 1.2, 0.03]} c="#F8F4EC" r={0.5} />
      <Bx p={[0, 0.92, 0.08]} s={[1.8, 0.05, 0.2]} c="#F8F4EC" r={0.5} />
      {[-0.6, -0.15, 0.5].map((x, i) => (
        <group key={x} position={[x, 0.95, 0.08]}>
          <Cy p={[0, 0.06, 0]} r={0.06} r2={0.045} h={0.12} c={["#C8704A", "#E8E0D0", "#5A7A9A"][i]} />
          {[0, 1, 2, 3].map((k) => <mesh key={k} position={[(hash(k + i * 4) - 0.5) * 0.1, 0.17 + k * 0.03, (hash(k * 2 + i) - 0.5) * 0.08]}><sphereGeometry args={[0.05, 8, 6]} /><meshStandardMaterial color={["#5A9A4A", "#6AAA52", "#4A8A3A"][k % 3]} roughness={0.85} /></mesh>)}
        </group>
      ))}
      {[-1, 1].map((sd) => <Bx key={sd} p={[sd * 1.0, 1.5, 0.08]} s={[0.3, 1.5, 0.04]} c="#E8C890" r={0.9} />)}
    </group>
    <mesh position={[0.2, 1.1, -1.0]} rotation={[0.55, 0, 0]}><coneGeometry args={[0.9, 2.4, 20, 1, true]} /><meshBasicMaterial color="#FFE8B8" transparent opacity={0.08} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} /></mesh>
    <Motes f={f} n={36} seed={64} box={[[-0.8, 0.6, -2.0], [1.2, 2.3, 0.4]]} c="#FFF0C8" o={0.55} />
    {/* the round table, two chairs, mugs, toast, a little vase */}
    <Cy p={[0, 0.74, 0]} r={0.45} h={0.04} c="#C89A6A" rough={0.45} />
    <Cy p={[0, 0.37, 0]} r={0.05} h={0.72} c="#8A6440" />
    <Cy p={[0, 0.02, 0]} r={0.25} h={0.04} c="#8A6440" />
    {[[-0.18, 0.08, "#E8E4DA"], [0.2, -0.05, "#C84A3A"]].map(([x, z, c], i) => <Cy key={i} p={[x as number, 0.8, z as number]} r={0.04} h={0.09} c={c as string} rough={0.3} />)}
    <Cy p={[0, 0.77, 0.12]} r={0.13} h={0.015} c="#F4F2EC" rough={0.3} />
    {[-0.04, 0.05].map((x) => <Bx key={x} p={[x, 0.79, 0.12]} s={[0.08, 0.015, 0.09]} c="#D89A50" r={0.9} />)}
    <Cy p={[0.02, 0.83, -0.18]} r={0.03} h={0.14} c="#E8F0F4" rough={0.1} o={0.7} />
    <mesh position={[0.02, 0.94, -0.18]}><sphereGeometry args={[0.04, 8, 6]} /><meshStandardMaterial color="#F4C048" roughness={0.8} /></mesh>
    <Chair p={[-0.68, 0, 0]} ry={Math.PI / 2} c="#A87A4A" />
    <Chair p={[0.68, 0, 0]} ry={-Math.PI / 2} c="#A87A4A" />
    {/* the counter + cabinets along the left wall, the fridge with photos, open shelves */}
    <group position={[-2.0, 0, -0.6]}>
      <Bx p={[0, 0.45, 0]} s={[0.6, 0.9, 2.4]} c="#7A9AA8" r={0.5} />
      <Bx p={[0, 0.92, 0]} s={[0.64, 0.04, 2.44]} c="#E8E0D0" r={0.3} />
      <Bx p={[0.05, 1.8, 0]} s={[0.36, 0.6, 2.4]} c="#7A9AA8" r={0.5} />
      <Cy p={[0.05, 1.0, 0.6]} r={0.08} h={0.14} c="#C8C8CC" m={0.7} rough={0.3} />
    </group>
    <group position={[-1.9, 0, 1.3]}>
      <Bx p={[0, 0.9, 0]} s={[0.7, 1.8, 0.7]} c="#F0F0EC" r={0.3} />
      {[[0.36, 1.3, 0.1, "#E8A0A0"], [0.36, 1.1, -0.15, "#A0C0E8"], [0.36, 1.45, -0.12, "#F0D890"]].map(([x, y, z, c], i) => <Bx key={i} p={[x as number, y as number, z as number]} s={[0.01, 0.14, 0.11]} c={c as string} r={0.6} />)}
    </group>
    {[1.3, 1.7].map((y) => <Bx key={y} p={[1.9, y, -1.2]} s={[0.4, 0.03, 1.0]} c="#A87A4A" r={0.5} />)}
    {[0, 1, 2, 3].map((i) => <Cy key={i} p={[1.9, 1.38, -1.55 + i * 0.22]} r={0.05} h={0.12} c={["#E8D8C0", "#C86A4A", "#5A7A9A", "#E8D8C0"][i]} rough={0.4} />)}
    <directionalLight position={[0.5, 2.6, -4]} intensity={3.0} color="#FFD8A0" castShadow />
    <pointLight position={[0.2, 1.6, -1.6]} intensity={2.0} distance={4} color="#FFD8A0" />
    <hemisphereLight args={["#FFE8C8", "#7A5A3A", 0.9]} />
  </group>
);

export const SET_VIEWS: Record<string, React.FC<SetProps>> = { roof: Roof, void: Void, wedding: Wedding, hospital: Hospital, corridor: Corridor, home: Home };
export const SET_LIGHT: Record<string, { k: number; rim: string; bg: string; fill?: number }> = {
  roof: { k: 0.45, rim: "#9AB4E8", bg: "#060A18", fill: 0.12 },
  void: { k: 0.12, rim: "#C8D4F0", bg: "#000000", fill: 0.03 },
  wedding: { k: 0.75, rim: "#FFD8A0", bg: "#E8905A", fill: 0.22 },
  hospital: { k: 0.42, rim: "#A8C4F0", bg: "#04070E", fill: 0.14 },
  corridor: { k: 0.6, rim: "#E0ECE8", bg: "#C8D0CC", fill: 0.2 },
  home: { k: 0.75, rim: "#FFE0B0", bg: "#F2D8A8", fill: 0.22 },
};
