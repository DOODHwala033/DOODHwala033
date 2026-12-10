// EP59 sets: the grade darkens beat by beat, from clean school daylight to the near-black warehouse.
//  room      — Light's bedroom: DAY (sun through the window, the first page), DUSK (Ryuk in the shadows, the deal refused),
//              NIGHT (the lamp, one name at a time; the TV gone to static). Desk, lamp, the notebook with live handwriting,
//              bed, bookcase, posters, TV, window with sky/sunset/city
//  city      — a sunny plaza: cobbles, shops, trees, benches, planters, lamps, a giant screen on the tower showing KIRA,
//              a crowd looking up
//  board     — the task-force room: twelve FBI photos on a cork board, crossed out in red one by one; desks, files, blinds
//  studio    — a live TV studio: blue skyline backdrop, curved news desk, LIVE light, cameras on tripods, studio lights
//  misa      — Misa's gothic room: violet damask, black lace curtains, a round moon window, candles, vanity mirror, a plush bear
//  warehouse — huge, empty, night: concrete, steel columns, tall dark windows, crates; one diagonal shaft of cold light with
//              dust; Ryuk at its edge
import { AdditiveBlending, DoubleSide } from "three";
import type { Anchor, SetProps } from "../LpsEp03/sets";
import { Screen } from "../LpsEp02/sets";
import { useCanvas, useSurface, type Surface } from "../Lps/textures";
import { clamp01 } from "../Lps/physkit";

type V3 = [number, number, number];
export const ANCHORS: Record<string, Anchor> = {
  "r.center": { p: [0, 1.2, 0], yaw: 0 },
  "r.light": { p: [0, 0, -0.45], yaw: 180 },
  "r.note": { p: [0.05, 0.8, -0.98], yaw: 0 },
  "r.page": { p: [0.215, 0.806, -0.98], yaw: 0 },
  "r.ryuk": { p: [-0.85, 0, 0.15], yaw: 150 },
  "r.window": { p: [0.9, 0, -1.55], yaw: 0 },
  "r.tv": { p: [1.6, 1.0, 0.4], yaw: -90 },
  "c.center": { p: [0, 1.6, 0], yaw: 0 },
  "c.screen": { p: [0, 5.2, -6.8], yaw: 0 },
  "c.walk1": { p: [-2.2, 0, 1.2], yaw: 90 },
  "c.walk2": { p: [2.4, 0, 0.4], yaw: -90 },
  "c.walk3": { p: [-1.0, 0, -1.4], yaw: 60 },
  ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`c.crowd${i}`, { p: [-1.9 + (i % 5) * 0.95 + (Math.floor(i / 5) ? 0.45 : 0), 0, -2.6 + Math.floor(i / 5) * 1.0], yaw: 180 + (i % 3 - 1) * 8 }])),
  "b.center": { p: [0, 1.4, 0], yaw: 0 },
  "b.board": { p: [0, 1.65, -1.92], yaw: 0 },
  "b.agent": { p: [-1.6, 0, 0.4], yaw: 140 },
  "t.center": { p: [0, 1.3, 0], yaw: 0 },
  "t.anchor": { p: [0, 0, -0.95], yaw: 0 },
  "m.center": { p: [0, 1.2, 0], yaw: 0 },
  "m.misa": { p: [0.15, 0, -0.6], yaw: 10 },
  "m.light": { p: [-1.5, 0, 0.9], yaw: 120 },
  "w.center": { p: [0, 1.5, 0], yaw: 0 },
  "w.light": { p: [0, 0, 0.3], yaw: 180 },
  "w.ryuk": { p: [-1.5, 0, -0.9], yaw: 55 },
  "w.note": { p: [-1.32, 1.18, -0.62], yaw: 55 },
};
export const ORDER = Array.from({ length: 48 }, (_, i) => `I${String(i + 1).padStart(2, "0")}`);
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

// ---------------------------------------------------------------- the notebook page (live handwriting)
type PageState = { lines: string[]; partial: number; blank?: boolean };
const SCR = "~~~~~~~~";
const pageState = (shot: string, lf: number, len: number): PageState => {
  const k = clamp01(lf / (len * 0.8));
  switch (shot) {
    case "I02":
    case "I05":
      return { lines: [], partial: 0, blank: true };
    case "I06":
    case "I42":
      return { lines: [SCR], partial: k };
    case "I07":
    case "I08":
      return { lines: Array.from({ length: 2 + Math.floor((shot === "I08" ? 0.6 + k * 0.4 : k) * 8) }, () => SCR), partial: 1 };
    case "I22":
      return { lines: Array.from({ length: 3 + Math.floor(k * 3) }, () => SCR), partial: (k * 3) % 1 };
    case "I44":
      return { lines: ["Light Yagami"], partial: clamp01(k * 1.25) };
    default:
      return { lines: Array.from({ length: 9 }, () => SCR), partial: 1 };
  }
};
const drawPage = (st: PageState) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = "#EFE8D6";
  g.fillRect(0, 0, W, H);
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
    if (t.startsWith("~")) {
      g.strokeStyle = "#14141A";
      g.lineWidth = 3;
      g.beginPath();
      const L = (W - 60) * (last ? st.partial : 1) * (0.55 + hash(i * 3.3) * 0.4);
      for (let x = 0; x <= L; x += 4) {
        const y = (i + 2) * rowH - 10 + Math.sin(x * 0.15 + i) * 7;
        if (x === 0) g.moveTo(30 + x, y);
        else g.lineTo(30 + x, y);
      }
      g.stroke();
    } else {
      g.font = "italic 700 50px Georgia, serif";
      g.fillText(last ? t.slice(0, Math.round(t.length * st.partial)) : t, 30, (i + 2) * rowH - 6);
    }
  });
};
// openK: 0 = closed, 1 = flat open; between, the front cover (with its first page) swings over the spine (no snap)
const NoteBook: React.FC<{ p: V3; ry?: number; rx?: number; open: boolean; openK?: number; st: PageState; pen?: V3 | null }> = ({ p, ry = 0, rx = 0, open, openK = 1, st, pen }) => (
  <group position={p} rotation={[rx, ry, 0]}>
    {open ? (
      <>
        <group rotation={[0, 0, -(1 - openK) * Math.PI * 0.985]}>
          <Bx p={[-0.17, 0.004, 0]} s={[0.34, 0.008, 0.46]} c="#0C0C10" r={0.5} />
          <mesh position={[-0.165, 0.016, 0]} rotation={[-Math.PI / 2, 0.02, 0]}><planeGeometry args={[0.32, 0.44]} /><meshStandardMaterial color="#E8E0CC" roughness={0.9} /></mesh>
        </group>
        <Bx p={[0.17, 0.004, 0]} s={[0.34, 0.008, 0.46]} c="#0C0C10" r={0.5} />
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
      <group position={pen} rotation={[0.9, 0.2, -0.35]}>
        <Cy p={[0, 0.07, 0]} r={0.0045} h={0.13} c="#15151A" rough={0.25} m={0.3} />
        <Cy p={[0, 0.135, 0]} r={0.0047} h={0.012} c="#C9CED6" rough={0.2} m={0.9} />
        <Cy p={[0, -0.003, 0]} r={0.004} r2={0.0008} h={0.016} c="#C9CED6" rough={0.2} m={0.9} />
      </group>
    ) : null}
  </group>
);

// ---------------------------------------------------------------- ROOM (day -> dusk -> night)
type Time = "day" | "dusk" | "night";
const timeOf = (shot: string): Time => (idx(shot) <= idx("I08") ? "day" : idx(shot) <= idx("I19") ? "dusk" : "night");
const drawWindow = (time: Time, f: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  const gr = g.createLinearGradient(0, 0, 0, H);
  if (time === "day") {
    gr.addColorStop(0, "#5A9AE0");
    gr.addColorStop(1, "#CFE6F6");
  } else if (time === "dusk") {
    gr.addColorStop(0, "#3A2A6A");
    gr.addColorStop(0.55, "#E0603A");
    gr.addColorStop(1, "#FFC070");
  } else {
    gr.addColorStop(0, "#04060E");
    gr.addColorStop(1, "#141A30");
  }
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  if (time !== "night") {
    g.fillStyle = time === "day" ? "rgba(255,255,230,0.95)" : "rgba(255,210,140,0.95)";
    g.beginPath();
    g.arc(W * 0.72, time === "day" ? H * 0.22 : H * 0.62, time === "day" ? 26 : 38, 0, Math.PI * 2);
    g.fill();
  }
  if (time === "day") {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = "rgba(255,255,255,0.75)";
      g.beginPath();
      g.ellipse(((hash(i) * W + f * 0.2) % (W + 120)) - 60, H * (0.15 + hash(i * 2.3) * 0.3), 50 + hash(i * 3) * 40, 14, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  // the rooftops of the town
  g.fillStyle = time === "day" ? "#6A7A8A" : time === "dusk" ? "#2A1A2A" : "#06080E";
  for (let i = 0; i < 12; i++) {
    const x = (i / 12) * W;
    const h = H * (0.18 + hash(i * 3.3) * 0.22);
    g.fillRect(x, H - h, W / 12 - 3, h);
  }
  if (time !== "day") {
    for (let i = 0; i < 50; i++) {
      g.fillStyle = hash(i) > 0.4 ? "rgba(255,200,120,0.75)" : "rgba(160,200,255,0.5)";
      g.fillRect(hash(i * 2.7) * W, H * 0.66 + hash(i * 5.1) * H * 0.32, 3, 4);
    }
  }
};
// the TV: the live challenge, then static
const drawTV = (staticOn: boolean, f: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  if (staticOn) {
    for (let i = 0; i < 1600; i++) {
      const v = Math.floor(hash(i * 1.37 + f * 7.1) * 255);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(hash(i * 2.1 + f) * W, hash(i * 3.7 + f * 1.3) * H, 6, 3);
    }
    return;
  }
  g.fillStyle = "#14244A";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#E2B998";
  g.beginPath();
  g.ellipse(W / 2, H * 0.42, 46, 56, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#1A1A20";
  g.beginPath();
  g.moveTo(W / 2 - 110, H);
  g.quadraticCurveTo(W / 2, H * 0.55, W / 2 + 110, H);
  g.fill();
  g.fillStyle = "#D7263D";
  g.fillRect(0, H * 0.8, W * 0.3, H * 0.12);
  g.fillStyle = "#FFFFFF";
  g.fillRect(W * 0.3, H * 0.8, W * 0.7, H * 0.12);
  g.font = "800 26px Inter, sans-serif";
  g.fillText("LIVE", 16, H * 0.88);
};
const Room59: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const time = timeOf(shot);
  const st = pageState(shot, lf, len);
  const writing = ["I02", "I06", "I07", "I08", "I20", "I22"].includes(shot);
  const k = clamp01(lf / (len * 0.8));
  const penP: V3 | null = writing ? [0.035 + ((k * 4) % 1) * 0.24, 0.022, -0.22 + Math.min(10, st.lines.length + 1) * 0.0367] : [0.36, 0.012, 0.12];
  const open = shot !== "I04";
  const openK = shot === "I05" ? clamp01((lf - len * 0.15) / (len * 0.55)) ** 2 * (3 - 2 * clamp01((lf - len * 0.15) / (len * 0.55))) : 1;
  const sun = time === "day" ? 1 : time === "dusk" ? 0.55 : 0;
  return (
    <group>
      <color attach="background" args={[time === "day" ? "#BFD8EE" : time === "dusk" ? "#3A2030" : "#04060C"]} />
      <Room w={4.6} d={4.4} h={2.6} floor={{ kind: "wood", tint: "#8A6440", tile: 1.4, rough: 0.5, bump: 0.01 }} wall={{ kind: "drywall", tint: time === "day" ? "#E2D8C4" : "#BDB4A2", tile: 1.0 }} ceil={{ kind: "drywall", tint: "#9A9488", tile: 1.0 }} />
      {/* the desk under the window: oak top, drawers, lamp, books, pencil cup, the notebook */}
      <group position={[0, 0, -1.0]}>
        <Bx p={[0, 0.76, 0]} s={[1.6, 0.05, 0.7]} c="#6A4A2E" r={0.45} />
        <Bx p={[0.58, 0.38, 0]} s={[0.42, 0.74, 0.64]} c="#5A3E26" r={0.5} />
        {[0.2, 0.42, 0.62].map((y) => <Bx key={y} p={[0.58, y, 0.325]} s={[0.36, 0.16, 0.01]} c="#4A321E" r={0.5} />)}
        <Bx p={[-0.75, 0.38, 0]} s={[0.06, 0.74, 0.64]} c="#5A3E26" r={0.5} />
        <NoteBook p={[0.05, 0.79, 0.02]} open={open} openK={openK} st={st} pen={shot === "I05" ? null : penP} />
        <group position={[-0.55, 0.785, -0.15]}>
          <Cy p={[0, 0.015, 0]} r={0.08} h={0.03} c="#1A1A1E" m={0.6} />
          <Cy p={[0, 0.22, 0]} r={0.01} h={0.42} c="#2A2A2E" m={0.7} rot={[0, 0, 0.25]} />
          <group position={[0.24, 0.46, 0.14]} rotation={[0.6, 0, -0.5]}>
            <Cy p={[0, 0, 0]} r={0.04} r2={0.09} h={0.12} c="#2A3A2A" m={0.4} />
            {time === "night" ? <Glow p={[0, -0.06, 0]} r={0.03} c="#FFE0A0" o={1} /> : null}
          </group>
          {time === "night" ? <spotLight position={[0.24, 0.42, 0.14]} angle={0.75} penumbra={0.5} intensity={9} distance={3} color="#FFC880" castShadow /> : null}
        </group>
        {[[-0.35, 0.86, -0.25, 0.3], [-0.2, 0.84, -0.27, 0.12]].map(([x, y, z, ry], i) => <Bx key={i} p={[x, y, z]} s={[0.22, 0.12 - i * 0.04, 0.16]} c={i ? "#8A2A22" : "#2A3A5A"} r={0.6} rot={[0, ry, 0]} />)}
        <Cy p={[0.45, 0.84, -0.2]} r={0.04} h={0.12} c="#3A3A3E" />
        {[0, 1, 2].map((i) => <Cy key={i} p={[0.44 + i * 0.012, 0.92, -0.2 + i * 0.01]} r={0.004} h={0.12} c={["#D8A030", "#2A2A2A", "#C83A2A"][i]} rot={[0.1 * i, 0, 0.1]} />)}
        {/* textbooks + an apple (Ryuk's) on the corner */}
        <Bx p={[0.62, 0.8, -0.22]} s={[0.24, 0.04, 0.3]} c="#2A6A4A" r={0.6} />
        <Bx p={[0.6, 0.84, -0.2]} s={[0.22, 0.04, 0.28]} c="#C8A23A" r={0.6} rot={[0, 0.2, 0]} />
        {time !== "day" ? <mesh position={[-0.62, 0.83, 0.2]}><sphereGeometry args={[0.04, 14, 10]} /><meshStandardMaterial color="#C8102E" roughness={0.35} /></mesh> : null}
      </group>
      <Chair p={[0, 0, -0.45]} ry={Math.PI} c="#2A2E38" />
      {/* the window behind the desk: sky, sunset or the night town; curtains; the sun's shaft by day */}
      <Screen p={[0.0, 1.55, -2.18]} w={1.4} h={1.05} glow={time === "night" ? 0.5 : 0.95} draw={drawWindow(time, f)} />
      <Bx p={[0.0, 1.55, -2.17]} s={[1.5, 1.15, 0.02]} c="#E8E4DA" />
      <Bx p={[0.0, 1.55, -2.15]} s={[0.04, 1.05, 0.03]} c="#E8E4DA" />
      {[-1, 1].map((sd) => <Bx key={sd} p={[sd * 0.9, 1.45, -2.08]} s={[0.32, 1.6, 0.06]} c={time === "day" ? "#6A8AAA" : "#3A4A5A"} r={0.9} />)}
      {sun > 0 ? <directionalLight position={[0.3, 2.4, -3.2]} intensity={3.2 * sun} color={time === "day" ? "#FFF0D8" : "#FF9A5A"} castShadow /> : null}
      {sun > 0 ? <mesh position={[0, 1.1, -1.2]} rotation={[0.6, 0, 0]}><coneGeometry args={[0.9, 2.4, 20, 1, true]} /><meshBasicMaterial color={time === "day" ? "#FFF4D8" : "#FFB070"} transparent opacity={0.07 * sun} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} /></mesh> : null}
      <Motes f={f} n={time === "day" ? 34 : 18} seed={59} box={[[-0.8, 0.8, -2.0], [0.8, 2.2, -0.4]]} c={time === "day" ? "#FFF8E0" : "#FFC890"} o={0.55 * Math.max(0.3, sun)} />
      {/* bed (blue sheets), bookcase, posters, the TV, a wall clock, school bag on the floor */}
      <group position={[-1.6, 0, 0.6]}>
        <Bx p={[0, 0.22, 0]} s={[1.0, 0.3, 2.0]} c="#3A2A1E" r={0.6} />
        <Bx p={[0, 0.42, 0]} s={[0.96, 0.14, 1.96]} c="#3A5A8A" r={0.85} />
        <Bx p={[0, 0.52, -0.78]} s={[0.6, 0.1, 0.32]} c="#E8E8EC" r={0.9} />
      </group>
      <Bookcase p={[-2.25, 0, -1.4]} ry={Math.PI / 2} w={1.0} h={1.8} />
      <Bx p={[-1.2, 1.7, -2.18]} s={[0.5, 0.7, 0.01]} c="#2A4A7A" />
      <Bx p={[-1.2, 1.7, -2.17]} s={[0.42, 0.6, 0.01]} c="#D8C890" />
      <group position={[1.4, 0, 0.6]} rotation={[0, -0.4, 0]}>
        <Bx p={[0, 0.12, 0]} s={[0.36, 0.24, 0.16]} c="#3A2A1E" r={0.8} />
        <Bx p={[0, 0.27, 0]} s={[0.3, 0.06, 0.14]} c="#2A1E14" r={0.8} />
      </group>
      <group position={[1.9, 0, 0.4]} rotation={[0, -Math.PI / 2, 0]}>
        <Bx p={[0, 0.3, 0]} s={[1.0, 0.6, 0.4]} c="#2A2A2E" r={0.5} />
        <Bx p={[0, 0.98, 0.0]} s={[1.0, 0.6, 0.05]} c="#0A0A0C" r={0.3} />
        <Screen p={[0, 0.98, 0.03]} w={0.94} h={0.54} glow={0.9} draw={drawTV(at(shot, "I29"), f)} />
      </group>
      {time === "night" ? <pointLight position={[1.4, 1.0, 0.4]} intensity={at(shot, "I29") ? 2.6 + Math.sin(f * 1.7) * 0.6 : 1.2} distance={3} color="#9AB0E0" /> : null}
      {/* the corner shadow where the death god waits */}
      <hemisphereLight args={[time === "day" ? "#F4F0E4" : time === "dusk" ? "#C8805A" : "#2A3450", "#1A1210", time === "day" ? 0.9 : time === "dusk" ? 0.5 : 0.35]} />
    </group>
  );
};

// ---------------------------------------------------------------- CITY (Kira's peace: sunny plaza, the giant screen)
const drawKira = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#0A0A0E";
  g.fillRect(0, 0, 512, 288);
  const gr = g.createRadialGradient(256, 144, 10, 256, 144, 260);
  gr.addColorStop(0, "rgba(200,20,30,0.55)");
  gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 288);
  g.font = "italic 900 150px Georgia, serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineWidth = 8;
  g.strokeStyle = "#000";
  g.strokeText("KIRA", 256, 150);
  g.fillStyle = "#F4F0E8";
  g.fillText("KIRA", 256, 150);
};
const drawSkyDay = (g: CanvasRenderingContext2D) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#4A8AD8");
  gr.addColorStop(1, "#CFE4F4");
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 18; i++) {
    g.fillStyle = "rgba(255,255,255,0.7)";
    g.beginPath();
    g.ellipse(hash(i * 2.3) * 512, hash(i * 3.7) * 300, 50 + hash(i * 5.1) * 70, 14 + hash(i) * 14, 0, 0, Math.PI * 2);
    g.fill();
  }
};
const Win: React.FC<{ p: V3; w: number; h: number; c?: string }> = ({ p, w, h, c = "#8AA8C8" }) => (
  <group position={p}>
    <Bx p={[0, 0, -0.02]} s={[w + 0.1, h + 0.1, 0.05]} c="#E8E2D6" r={0.6} />
    <Bx p={[0, 0, 0]} s={[w, h, 0.02]} c={c} r={0.15} m={0.5} />
    <Bx p={[0, 0, 0.015]} s={[0.025, h, 0.02]} c="#E8E2D6" />
  </group>
);
const Tree: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={[s, s, s]}>
    <Cy p={[0, 0.9, 0]} r={0.08} r2={0.11} h={1.8} c="#5A3E28" rough={0.9} />
    {[[0, 2.2, 0, 0.75], [0.45, 1.9, 0.2, 0.55], [-0.45, 2.0, -0.15, 0.6], [0.1, 2.6, -0.2, 0.5]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} castShadow><sphereGeometry args={[r, 12, 10]} /><meshStandardMaterial color={["#4A8A3A", "#5A9A42", "#3A7A32", "#6AAA4A"][i]} roughness={0.85} /></mesh>)}
  </group>
);
const City: React.FC<SetProps> = ({ f }) => {
  const kira = useCanvas(512, 288, drawKira, "kira59");
  const sky = useCanvas(512, 512, drawSkyDay, "sky59");
  return (
    <group>
      <color attach="background" args={["#BCD8EE"]} />
      <fog attach="fog" args={["#C8DCEC", 14, 40]} />
      <mesh position={[0, 8, -16]}><planeGeometry args={[60, 24]} /><meshBasicMaterial map={sky} /></mesh>
      <Surf kind="cobble" tint="#B8AC98" size={[20, 14]} rep={[16, 11]} p={[0, 0, -1]} rot={[-Math.PI / 2, 0, 0]} rough={0.8} />
      {/* the tower with the giant screen, shopfronts both sides */}
      <group position={[0, 0, -7.2]}>
        <Surf kind="stoneblock" tint="#D8D0C0" size={[5, 9]} rep={[4, 7]} p={[0, 4.5, 0]} rot={[0, 0, 0]} rough={0.8} />
        <Bx p={[0, 5.2, 0.25]} s={[4.0, 2.3, 0.3]} c="#141418" r={0.4} m={0.5} />
        <mesh position={[0, 5.2, 0.41]}><planeGeometry args={[3.8, 2.14]} /><meshBasicMaterial map={kira} toneMapped={false} /></mesh>
        <pointLight position={[0, 5.0, 2.0]} intensity={6 + Math.sin(f * 0.2) * 1} distance={10} color="#FF6A6A" />
        {[1.2, 2.6].map((y) => [-1.6, -0.55, 0.55, 1.6].map((x) => <Win key={`${x}${y}`} p={[x, y, 0.04]} w={0.6} h={0.9} />))}
      </group>
      {[-6, 6].map((x, j) => (
        <group key={x} position={[x, 0, -5.8]} rotation={[0, j ? -0.35 : 0.35, 0]}>
          <Surf kind="brick" tint={j ? "#B8705A" : "#A8604A"} size={[7, 6]} rep={[9, 7]} p={[0, 3, 0]} rot={[0, 0, 0]} rough={0.85} />
          {[-2.2, 0, 2.2].map((wx) => <Win key={wx} p={[wx, 3.6, 0.04]} w={1.0} h={1.0} />)}
          {[-2.2, 0, 2.2].map((wx, i) => (
            <group key={`s${wx}`} position={[wx, 0, 0.05]}>
              <Bx p={[0, 1.1, 0]} s={[1.6, 1.8, 0.04]} c="#A8C8D8" r={0.1} m={0.3} />
              <Bx p={[0, 2.15, 0.4]} s={[1.8, 0.05, 0.8]} c={["#C83A3A", "#2A7A5A", "#E8B030"][i]} rot={[0.3, 0, 0]} />
            </group>
          ))}
        </group>
      ))}
      <Tree p={[-3.6, 0, -2.4]} />
      <Tree p={[3.8, 0, -2.0]} s={0.9} />
      <Tree p={[-4.6, 0, 1.8]} s={1.1} />
      {[-2.6, 2.8].map((x) => (
        <group key={x} position={[x, 0, -0.6]} rotation={[0, x > 0 ? -0.3 : 0.3, 0]}>
          <Bx p={[0, 0.42, 0]} s={[1.4, 0.06, 0.4]} c="#8A5A3A" r={0.7} />
          <Bx p={[0, 0.7, -0.18]} s={[1.4, 0.4, 0.05]} c="#8A5A3A" r={0.7} />
          {[-0.6, 0.6].map((bx) => <Bx key={bx} p={[bx, 0.2, 0]} s={[0.06, 0.4, 0.4]} c="#2A2A2E" m={0.5} />)}
        </group>
      ))}
      {[[-1.5, -3.0], [1.6, -3.2], [-3.2, 0.9], [3.4, 1.2]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Bx p={[0, 0.25, 0]} s={[0.8, 0.5, 0.8]} c="#C8C0B0" r={0.8} />
          {Array.from({ length: 6 }).map((_, k) => <mesh key={k} position={[-0.25 + (k % 3) * 0.25, 0.58, -0.15 + Math.floor(k / 3) * 0.3]}><sphereGeometry args={[0.12, 8, 6]} /><meshStandardMaterial color={["#E84A6A", "#F2C83A", "#9A4AE8"][k % 3]} roughness={0.7} /></mesh>)}
        </group>
      ))}
      {[-4.4, 4.4].map((x) => (
        <group key={x} position={[x, 0, -1.2]}>
          <Cy p={[0, 1.8, 0]} r={0.05} h={3.6} c="#2A3036" m={0.6} />
          <mesh position={[0, 3.7, 0]}><sphereGeometry args={[0.18, 12, 10]} /><meshStandardMaterial color="#F4F0E0" roughness={0.3} /></mesh>
        </group>
      ))}
      {/* pigeons + petals on the cobbles */}
      {Array.from({ length: 30 }).map((_, i) => <mesh key={i} position={[(hash(i * 1.3) - 0.5) * 9, 0.005, (hash(i * 2.1) - 0.5) * 7]} rotation={[-Math.PI / 2, 0, hash(i) * 6]}><circleGeometry args={[0.02 + hash(i * 3) * 0.02, 6]} /><meshStandardMaterial color={["#F4B8C8", "#E8D8A0", "#FFFFFF"][i % 3]} roughness={0.7} /></mesh>)}
      {[[-1.2, 1.6], [1.8, 2.0], [0.4, -2.0]].map(([x, z], i) => (
        <group key={`b${i}`} position={[x, 0, z]} rotation={[0, i * 2.1, 0]}>
          <mesh position={[0, 0.07, 0]} scale={[1, 0.8, 1.4]}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color="#8A8E98" roughness={0.7} /></mesh>
          <mesh position={[0, 0.13, 0.08]}><sphereGeometry args={[0.035, 8, 6]} /><meshStandardMaterial color="#5A6070" roughness={0.6} /></mesh>
        </group>
      ))}
      <hemisphereLight args={["#E4F0FA", "#8A7A5A", 1.0]} />
      <directionalLight position={[-4, 8, 5]} intensity={1.4} color="#FFF4E0" castShadow />
    </group>
  );
};

// ---------------------------------------------------------------- BOARD (the twelve)
const drawTwelve = (crossed: number) => (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#B8864E";
  g.fillRect(0, 0, 640, 400);
  for (let i = 0; i < 3000; i++) {
    g.fillStyle = `rgba(${hash(i) > 0.5 ? "90,50,20" : "230,190,140"},${0.15 + hash(i * 1.3) * 0.25})`;
    g.fillRect(hash(i * 2.1) * 640, hash(i * 3.3) * 400, 2, 2);
  }
  g.strokeStyle = "#5A3A1E";
  g.lineWidth = 16;
  g.strokeRect(0, 0, 640, 400);
  for (let n = 0; n < 12; n++) {
    const x = 70 + (n % 6) * 100;
    const y = 110 + Math.floor(n / 6) * 170;
    g.fillStyle = "rgba(0,0,0,0.25)";
    g.fillRect(x - 36, y - 52, 76, 100);
    g.fillStyle = "#F4F2EC";
    g.fillRect(x - 40, y - 56, 76, 100);
    g.fillStyle = "#5A6A7A";
    g.fillRect(x - 34, y - 50, 64, 64);
    g.fillStyle = ["#E2BC9A", "#C8946E", "#F0D2B8", "#B8866A"][n % 4];
    g.beginPath();
    g.ellipse(x - 2, y - 22, 15, 19, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#1E1E24";
    g.beginPath();
    g.moveTo(x - 30, y + 14);
    g.quadraticCurveTo(x - 2, y - 6, x + 26, y + 14);
    g.fill();
    g.fillStyle = "#2A2A30";
    g.fillRect(x - 32, y + 24, 60, 4);
    g.fillRect(x - 32, y + 32, 42, 4);
    g.fillStyle = "#C8281E";
    g.beginPath();
    g.arc(x - 2, y - 58, 5, 0, Math.PI * 2);
    g.fill();
    if (n < crossed) {
      g.strokeStyle = "rgba(220,20,30,0.95)";
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(x - 38, y - 52);
      g.lineTo(x + 34, y + 40);
      g.moveTo(x + 34, y - 52);
      g.lineTo(x - 38, y + 40);
      g.stroke();
    }
  }
};
const Board: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const crossed = shot === "I23" ? 0 : shot === "I24" ? Math.min(12, Math.floor((lf / len) * 13)) : 12;
  const board = useCanvas(640, 400, drawTwelve(crossed), `twelve${crossed}`);
  return (
    <group>
      <color attach="background" args={["#1A1E20"]} />
      <Room w={6} d={5} h={3} floor={{ kind: "lino", tint: "#8A928A", tile: 0.6, rough: 0.5 }} wall={{ kind: "drywall", tint: "#8E9A94", tile: 1.2, rough: 0.85 }} ceil={{ kind: "ceiling", tint: "#C8C8C0", tile: 0.6 }} />
      {[-1.6, 1.6].map((x) => <Bx key={x} p={[x, 2.97, 0]} s={[1.2, 0.04, 0.3]} c="#F6F6F0" e="#F0F4E8" ei={0.7} />)}
      <pointLight position={[0, 2.6, 0.4]} intensity={2.8} distance={7} color="#E8EEE8" />
      <group position={[0, 1.65, -2.46]}>
        <Bx p={[0, 0, 0]} s={[2.4, 1.5, 0.04]} c="#5A3A1E" r={0.6} />
        <mesh position={[0, 0, 0.025]}><planeGeometry args={[2.3, 1.44]} /><meshStandardMaterial map={board} roughness={0.85} /></mesh>
        <Bx p={[0, -0.86, 0.06]} s={[2.4, 0.04, 0.12]} c="#6A6A6E" m={0.5} />
      </group>
      {/* desks with monitors (surveillance feeds), files, a phone; blinds over the night windows */}
      {[[-1.8, 0.6, 0.3], [1.8, 0.8, -0.3], [0, 1.4, 0]].map(([x, z, r], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, r, 0]}>
          <Bx p={[0, 0.75, 0]} s={[1.3, 0.05, 0.7]} c="#6A7472" r={0.45} m={0.3} />
          <Bx p={[0, 0.37, -0.3]} s={[1.2, 0.72, 0.05]} c="#5A6462" r={0.45} m={0.3} />
          <Bx p={[-0.3, 0.98, -0.15]} s={[0.4, 0.3, 0.04]} c="#141418" r={0.3} />
          <Bx p={[-0.3, 0.98, -0.128]} s={[0.36, 0.26, 0.004]} c="#2A4A6A" e="#2A6AB8" ei={0.6 + 0.1 * Math.sin(f * 0.3 + i)} />
          <Bx p={[0.3, 0.8, 0.05]} s={[0.3, 0.06, 0.24]} c={i ? "#C8A86A" : "#8AA8C8"} r={0.8} />
        </group>
      ))}
      <group position={[-2.97, 1.6, -0.6]} rotation={[0, Math.PI / 2, 0]}>
        <Bx p={[0, 0, -0.01]} s={[1.5, 1.4, 0.02]} c="#0A1020" e="#0A1428" ei={0.4} />
        {Array.from({ length: 18 }).map((_, i) => <Bx key={i} p={[0, -0.62 + i * 0.072, 0.05]} s={[1.42, 0.035, 0.005]} c="#C8C4B8" rot={[0.6, 0, 0]} r={0.5} />)}
      </group>
      {Array.from({ length: 6 }).map((_, i) => <Bx key={`pf${i}`} p={[(hash(i * 1.9) - 0.5) * 4, 0.003, (hash(i * 2.7) - 0.3) * 3]} s={[0.21, 0.002, 0.28]} c="#F4F0E4" rot={[0, hash(i) * 6, 0]} r={0.9} />)}
      <hemisphereLight args={["#D8E0DC", "#3A403C", 0.6]} />
    </group>
  );
};

// ---------------------------------------------------------------- STUDIO (the live challenge)
const drawSkyline = (g: CanvasRenderingContext2D) => {
  const gr = g.createLinearGradient(0, 0, 0, 300);
  gr.addColorStop(0, "#0A1A44");
  gr.addColorStop(1, "#2A4A8A");
  g.fillStyle = gr;
  g.fillRect(0, 0, 800, 300);
  for (let i = 0; i < 30; i++) {
    const x = (i / 30) * 800;
    const h = 60 + hash(i * 3.3) * 160;
    g.fillStyle = "#081430";
    g.fillRect(x, 300 - h, 800 / 30 - 3, h);
    for (let k = 0; k < 8; k++) {
      g.fillStyle = hash(i * 7 + k) > 0.5 ? "rgba(255,220,140,0.8)" : "rgba(140,200,255,0.5)";
      g.fillRect(x + 3 + hash(i + k) * 14, 300 - h + 8 + k * (h / 9), 3, 3);
    }
  }
};
const Studio: React.FC<SetProps> = ({ shot, f }) => {
  const sky = useCanvas(800, 300, drawSkyline, "skyline59");
  const live = Math.floor(f / 12) % 2 === 0;
  return (
    <group>
      <color attach="background" args={["#05070E"]} />
      <Surf kind="marble" tint="#2A2E38" size={[8, 6]} rep={[6, 4]} p={[0, 0, 0]} rot={[-Math.PI / 2, 0, 0]} rough={0.25} />
      <mesh position={[0, 1.9, -2.6]}><planeGeometry args={[6.4, 2.4]} /><meshBasicMaterial map={sky} toneMapped={false} /></mesh>
      <Bx p={[0, 1.9, -2.62]} s={[6.6, 2.6, 0.02]} c="#0A0E18" />
      {[-2.4, 2.4].map((x) => <Bx key={x} p={[x, 1.5, -2.4]} s={[0.12, 3.0, 0.12]} c="#C8CCD4" m={0.8} r={0.25} />)}
      {/* the curved anchor desk with the network stripe + a LIVE lamp */}
      <group position={[0, 0, -0.55]}>
        <Bx p={[0, 0.45, 0]} s={[2.2, 0.9, 0.5]} c="#1A2440" r={0.3} m={0.4} />
        <Bx p={[0, 0.92, 0.02]} s={[2.3, 0.05, 0.62]} c="#E8ECF4" r={0.2} m={0.3} />
        <Bx p={[0, 0.45, 0.255]} s={[2.0, 0.1, 0.01]} c="#2A8AFF" e="#2A8AFF" ei={1.2} />
        <Bx p={[0.4, 0.96, 0.1]} s={[0.22, 0.004, 0.3]} c="#F4F2EC" />
        <Cy p={[-0.5, 0.99, 0.12]} r={0.03} h={0.1} c="#E8E4DA" />
      </group>
      <group position={[1.6, 2.4, -1.8]}>
        <Bx p={[0, 0, 0]} s={[0.5, 0.18, 0.06]} c={live ? "#E01E2A" : "#5A0A10"} e="#E01E2A" ei={live ? 1.6 : 0.1} />
      </group>
      {/* cameras on tripods + studio lights on stands, facing the desk */}
      {[[-1.4, 2.2, 0.4], [1.3, 2.4, -0.3]].map(([x, z, r], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, r + Math.PI, 0]}>
          {[0, 2.1, 4.2].map((a) => <Cy key={a} p={[Math.sin(a) * 0.2, 0.55, Math.cos(a) * 0.2]} r={0.015} h={1.15} c="#2A2A2E" m={0.6} rot={[Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3]} />)}
          <Bx p={[0, 1.25, 0]} s={[0.3, 0.3, 0.55]} c="#2A2E36" r={0.4} m={0.5} />
          <Cy p={[0, 1.27, -0.36]} r={0.1} h={0.2} c="#141418" rot={[Math.PI / 2, 0, 0]} />
          <Bx p={[0, 1.45, 0.1]} s={[0.24, 0.16, 0.04]} c="#E01E2A" e="#E01E2A" ei={i === 0 && live ? 1.2 : 0.1} />
        </group>
      ))}
      {[[-2.4, 1.0], [2.5, 1.2]].map(([x, z], i) => (
        <group key={`l${i}`} position={[x, 0, z]}>
          <Cy p={[0, 1.1, 0]} r={0.02} h={2.2} c="#2A2A2E" m={0.6} />
          <Bx p={[0, 2.25, 0]} s={[0.4, 0.4, 0.3]} c="#141418" rot={[0.4, x > 0 ? 0.6 : -0.6, 0]} />
          <spotLight position={[0, 2.25, 0]} angle={0.6} penumbra={0.6} intensity={7} distance={7} color="#F4F0E8" target-position={[0, 1, -0.9]} />
        </group>
      ))}
      <pointLight position={[0, 2.2, 0.8]} intensity={5} distance={6} color={shot === "I28" ? "#8A9AB8" : "#F4F0E8"} />
      <hemisphereLight args={["#8AA0D0", "#0A0A10", 0.5]} />
    </group>
  );
};

// ---------------------------------------------------------------- MISA's room (gothic, violet, candles)
const drawMoon = (g: CanvasRenderingContext2D) => {
  const gr = g.createRadialGradient(256, 256, 20, 256, 256, 256);
  gr.addColorStop(0, "#2A2050");
  gr.addColorStop(1, "#080614");
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#F4F0E0";
  g.beginPath();
  g.arc(300, 210, 70, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#080614";
  g.beginPath();
  g.arc(330, 195, 64, 0, Math.PI * 2);
  g.fill();
  for (let i = 0; i < 80; i++) {
    g.fillStyle = `rgba(255,255,240,${0.4 + hash(i) * 0.6})`;
    g.fillRect(hash(i * 2.3) * 512, hash(i * 3.9) * 512, 2, 2);
  }
};
const MisaRoom: React.FC<SetProps> = ({ f }) => {
  const moon = useCanvas(512, 512, drawMoon, "moon59");
  const fl = (s: number) => 0.85 + 0.1 * Math.sin(f * 0.8 + s) + 0.05 * Math.sin(f * 2.1 + s * 2);
  return (
    <group>
      <color attach="background" args={["#0A0612"]} />
      <Room w={5} d={4.6} h={2.8} floor={{ kind: "parquet", tint: "#3A2430", tile: 1.2, rough: 0.35 }} wall={{ kind: "damask", tint: "#4A2A6A", tile: 0.9, rough: 0.8 }} ceil={{ kind: "panel", tint: "#1E1220", tile: 1.2 }} />
      {/* the round moon window with black lace curtains */}
      <group position={[0, 1.6, -2.28]}>
        <mesh><circleGeometry args={[0.65, 40]} /><meshBasicMaterial map={moon} toneMapped={false} /></mesh>
        <mesh position={[0, 0, 0.01]}><torusGeometry args={[0.66, 0.05, 10, 40]} /><meshStandardMaterial color="#141418" roughness={0.4} /></mesh>
        <Bx p={[0, 0, 0.015]} s={[0.03, 1.3, 0.02]} c="#141418" />
        <Bx p={[0, 0, 0.015]} s={[1.3, 0.03, 0.02]} c="#141418" />
        {[-1, 1].map((sd) => <Bx key={sd} p={[sd * 0.85, -0.2, 0.08]} s={[0.4, 2.2, 0.03]} c="#0E0E12" o={0.85} />)}
      </group>
      <pointLight position={[0, 1.6, -1.6]} intensity={2.2} distance={4} color="#9A8AE8" />
      {/* the vanity with a round mirror, perfume bottles; a candelabra; crosses on the wall; a plush bear on the bed */}
      <group position={[1.6, 0, -1.6]} rotation={[0, -0.5, 0]}>
        <Bx p={[0, 0.72, 0]} s={[1.0, 0.05, 0.45]} c="#1E1418" r={0.35} />
        <Bx p={[0, 0.36, 0]} s={[0.95, 0.7, 0.42]} c="#2A1A20" r={0.45} />
        <mesh position={[0, 1.3, -0.18]}><circleGeometry args={[0.35, 32]} /><meshStandardMaterial color="#B8C0D0" metalness={0.9} roughness={0.08} /></mesh>
        <mesh position={[0, 1.3, -0.185]}><torusGeometry args={[0.36, 0.03, 8, 32]} /><meshStandardMaterial color="#C9A84A" metalness={0.9} roughness={0.3} /></mesh>
        {[-0.3, -0.18, 0.25].map((x, i) => <Cy key={x} p={[x, 0.8, 0.05]} r={0.03} r2={0.04} h={0.1 + i * 0.03} c={["#E8A0C8", "#A0C8E8", "#F0E0A0"][i]} rough={0.05} o={0.75} />)}
      </group>
      {[[-1.9, 0.0, -1.9], [0.9, 0.0, -2.0]].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <Cy p={[0, 0.6, 0]} r={0.025} h={1.2} c="#141418" m={0.6} />
          {[-0.12, 0, 0.12].map((cx) => (
            <group key={cx} position={[cx, 1.25, 0]}>
              <Cy p={[0, 0.06, 0]} r={0.015} h={0.12} c="#F4F0E4" />
              <Glow p={[0, 0.14, 0]} r={0.012} c="#FFE08A" o={1} />
              <Glow p={[0, 0.14, 0]} r={0.05} c="#FFA050" o={0.22 * fl(cx * 10 + i)} />
            </group>
          ))}
          <pointLight position={[0, 1.5, 0.2]} intensity={1.8 * fl(i)} distance={3} color="#FFB060" />
        </group>
      ))}
      {[-1.2, 1.2].map((x) => (
        <group key={x} position={[x, 2.05, -2.27]}>
          <Bx p={[0, 0, 0]} s={[0.05, 0.36, 0.02]} c="#C9C9D0" m={0.8} r={0.3} />
          <Bx p={[0, 0.06, 0]} s={[0.22, 0.05, 0.02]} c="#C9C9D0" m={0.8} r={0.3} />
        </group>
      ))}
      <group position={[-1.7, 0, 0.7]}>
        <Bx p={[0, 0.22, 0]} s={[1.2, 0.3, 2.0]} c="#141018" r={0.6} />
        <Bx p={[0, 0.42, 0]} s={[1.16, 0.14, 1.96]} c="#2A1A3A" r={0.85} />
        <mesh position={[0.1, 0.62, -0.6]}><sphereGeometry args={[0.13, 12, 10]} /><meshStandardMaterial color="#E8C8D8" roughness={0.9} /></mesh>
        <mesh position={[0.1, 0.8, -0.6]}><sphereGeometry args={[0.09, 12, 10]} /><meshStandardMaterial color="#E8C8D8" roughness={0.9} /></mesh>
        {[-1, 1].map((sd) => <mesh key={sd} position={[0.1 + sd * 0.06, 0.88, -0.6]}><sphereGeometry args={[0.035, 8, 6]} /><meshStandardMaterial color="#E8C8D8" roughness={0.9} /></mesh>)}
      </group>
      {Array.from({ length: 20 }).map((_, i) => <mesh key={`pt${i}`} position={[(hash(i * 1.7) - 0.5) * 3.5, 0.004, (hash(i * 2.9) - 0.5) * 3]} rotation={[-Math.PI / 2, 0, hash(i) * 6]}><circleGeometry args={[0.015 + hash(i * 3) * 0.01, 6]} /><meshStandardMaterial color="#1A0A10" roughness={0.6} /></mesh>)}
      <Motes f={f} n={20} seed={7} box={[[-2, 0.6, -2], [2, 2.4, 1.5]]} c="#C8B8FF" o={0.4} />
      <hemisphereLight args={["#6A5AA8", "#140A18", 0.45]} />
    </group>
  );
};

// ---------------------------------------------------------------- WAREHOUSE (where gods end)
const Warehouse: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const st = pageState(shot, lf, len);
  const open = true;
  const ok = shot === "I41" ? clamp01((lf - len * 0.2) / (len * 0.5)) : 1;
  const openK = ok * ok * (3 - 2 * ok);
  const writing = shot === "I42" || shot === "I44";
  const k = clamp01(lf / (len * 0.8));
  return (
    <group>
      <color attach="background" args={["#020306"]} />
      <fog attach="fog" args={["#020306", 6, 18]} />
      <Room w={12} d={12} h={7} floor={{ kind: "concrete", tint: "#4A4C50", tile: 2, rough: 0.6 }} wall={{ kind: "steelplate", tint: "#2A2E34", tile: 2, rough: 0.6 }} />
      {/* tall dark windows high on the back wall: the source of the shaft */}
      {[-3.5, 0, 3.5].map((x) => (
        <group key={x} position={[x, 4.5, -5.97]}>
          <Bx p={[0, 0, 0]} s={[2.0, 3.0, 0.04]} c="#0A1428" e="#1A2A4A" ei={0.5} />
          {[-0.5, 0.5].map((dx) => <Bx key={dx} p={[dx, 0, 0.03]} s={[0.05, 3.0, 0.04]} c="#141418" />)}
          {[-0.75, 0, 0.75].map((dy) => <Bx key={dy} p={[0, dy, 0.03]} s={[2.0, 0.05, 0.04]} c="#141418" />)}
        </group>
      ))}
      {[-4, -1.3, 1.3, 4].map((x) => <Bx key={x} p={[x, 3.5, -2]} s={[0.3, 7, 0.3]} c="#3A3E44" m={0.6} r={0.45} />)}
      <Bx p={[0, 6.8, -2]} s={[12, 0.4, 0.3]} c="#3A3E44" m={0.6} r={0.45} />
      {[[-3.8, 0.5, 1.5, 0.3], [-4.2, 0.5, 2.6, -0.2], [3.9, 0.5, -0.8, 0.5], [4.4, 0.5, 0.5, 0.1], [-4.0, 1.5, 2.0, 0.25]].map(([x, y, z, r], i) => <Bx key={i} p={[x, y, z]} s={[1.0, 1.0, 1.0]} c={i % 2 ? "#5A4A32" : "#4A3E2A"} rot={[0, r, 0]} r={0.85} />)}
      {/* the shaft of cold light (diagonal, from the high window to Light on his knees) + dust inside it */}
      <mesh position={[0, 3.4, -1.4]} rotation={[0.55, 0, 0]}>
        <cylinderGeometry args={[0.55, 1.35, 8.2, 24, 1, true]} />
        <meshBasicMaterial color="#C8D8F0" transparent opacity={0.09} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} />
      </mesh>
      <spotLight position={[0, 6.2, -5.4]} angle={0.28} penumbra={0.4} intensity={60} distance={16} color="#D8E4F4" castShadow target-position={[0, 0, 0.3]} />
      <mesh position={[0, 0.006, 0.3]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1.5, 1]}><circleGeometry args={[1.2, 32]} /><meshBasicMaterial color="#9AAAC0" transparent opacity={0.22} /></mesh>
      <Motes f={f} n={60} seed={11} box={[[-1.2, 0.2, -3.5], [1.2, 5.0, 1.2]]} vel={[0.01, -0.02, 0.02]} c="#E4ECF8" o={0.6} />
      {/* Ryuk's notebook, open in his hands at the edge of the light */}
      <NoteBook p={[-1.32, 1.18, -0.62]} ry={(55 * Math.PI) / 180} rx={-0.5} open={open} openK={openK} st={st} pen={writing ? [0.035 + k * 0.24, 0.022, -0.22 + 1 * 0.0367] : null} />
      <hemisphereLight args={["#1A2440", "#000000", 0.25]} />
    </group>
  );
};

export const SET_VIEWS: Record<string, React.FC<SetProps>> = { room: Room59, city: City, board: Board, studio: Studio, misa: MisaRoom, warehouse: Warehouse };
export const SET_LIGHT: Record<string, { k: number; rim: string; bg: string; fill?: number }> = {
  room: { k: 0.55, rim: "#FFE0B0", bg: "#04060C", fill: 0.15 },
  city: { k: 0.8, rim: "#FFF0D8", bg: "#BCD8EE", fill: 0.2 },
  board: { k: 0.6, rim: "#E0E8E4", bg: "#1A1E20", fill: 0.18 },
  studio: { k: 0.55, rim: "#8AB0FF", bg: "#05070E", fill: 0.15 },
  misa: { k: 0.4, rim: "#B89AFF", bg: "#0A0612", fill: 0.15 },
  warehouse: { k: 0.18, rim: "#9AB0D8", bg: "#020306", fill: 0.06 },
};
