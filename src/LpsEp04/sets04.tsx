// LPS-EP04 sets: a rainy Shibuya-style night street (Gojo, Infinity raindrop dome, bullets, the fist),
// Light's bedroom (desk, the Death Note with live handwriting, news TV, Ryuk's corner), an x-ray chest
// cutaway (the heart: beating, stopping, restarting with Reverse Cursed Technique) and the student desk
// for the crush gag. Every animation is a pure function of the frame.
import { useMemo } from "react";
import { AdditiveBlending, DoubleSide } from "three";
import { LOOKS } from "../Lps/design";
import { partWorld } from "../LpsEp02/fk";
import { poseOf } from "../LpsEp02/motion";
import { Screen } from "../LpsEp02/sets";
import { InfinityRipple } from "../LpsEp03/sets03";
import { ANCHORS as A3, SET_LIGHT as L3, SET_VIEWS as V3 } from "../LpsEp03/sets03";
import type { Anchor, SetProps } from "../LpsEp03/sets";

type V3T = [number, number, number];
export const ANCHORS: Record<string, Anchor> = {
  ...A3,
  // night street: Gojo faces +Z down the crossing
  "nst.gojo": { p: [0, 0, 0], yaw: 0 },
  "nst.thug": { p: [0, 0, 2.6], yaw: 180 },
  "nst.thug_close": { p: [0, 0, 0.75], yaw: 180 },
  "nst.victim": { p: [2.4, 0, -1.5], yaw: 20 },
  "nst.center": { p: [0, 1.3, 1.3], yaw: 0 },
  "nst.bullet": { p: [0, 1.25, 0.3], yaw: 0 },
  "nst.gap": { p: [0, 1.7, 0.4], yaw: 0 }, // replaced below by the FK midpoint of fist and face
  "nst.wide": { p: [0, 1.5, 0], yaw: 0 },
  // Light's room: desk against the back wall, Light faces -Z at it; the TV hangs on the left wall
  "lroom.chair": { p: [0, 0, -0.25], yaw: 180 },
  "lroom.chair_tv": { p: [-0.6, 0, -0.1], yaw: -90 },
  "lroom.ryuk": { p: [0.85, 0, 0.35], yaw: 210 },
  "lroom.note": { p: [0.11, 0.77, -0.98], yaw: 0 },
  "lroom.tv": { p: [-1.85, 1.3, -0.3], yaw: 90 },
  "lroom.center": { p: [0, 1.1, -0.4], yaw: 0 },
  // x-ray chest
  "xray.heart": { p: [0.04, 1.3, 0.08], yaw: 0 },
  "xray.chest": { p: [0, 1.25, 0], yaw: 0 },
};
const FIST = partWorld(poseOf("punch_extend"), LOOKS.thug, ANCHORS["nst.thug_close"].p, ANCHORS["nst.thug_close"].yaw, "hand_r");
const FACE = partWorld(poseOf("pockets"), LOOKS.gojo, ANCHORS["nst.gojo"].p, 0, "eyes");
ANCHORS["nst.gap"] = { p: [(FIST[0] + FACE[0]) / 2, (FIST[1] + FACE[1]) / 2, (FIST[2] + FACE[2]) / 2], yaw: 0 };

const Bx: React.FC<{ p: V3T; s: V3T; c: string; r?: number; e?: string; ei?: number; rot?: V3T }> = ({ p, s, c, r = 0.7, e, ei = 0, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={r} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);
const Cy: React.FC<{ p: V3T; r: number; r2?: number; h: number; c: string; seg?: number; rough?: number; rot?: V3T; e?: string; ei?: number }> = ({ p, r, r2, h, c, seg = 20, rough = 0.6, rot = [0, 0, 0], e, ei = 0 }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[r, r2 ?? r, h, seg]} />
    <meshStandardMaterial color={c} roughness={rough} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);
const Glow: React.FC<{ p: V3T; r: number; c: string; o?: number; s?: V3T }> = ({ p, r, c, o = 1, s = [1, 1, 1] }) => (
  <mesh position={p} scale={s}>
    <sphereGeometry args={[r, 16, 12]} />
    <meshBasicMaterial color={c} transparent opacity={o} toneMapped={false} blending={AdditiveBlending} depthWrite={false} />
  </mesh>
);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (k: number) => {
  const x = clamp01(k);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------------------------------------------------------------- shot state (story order)
const ORDER = Array.from({ length: 40 }, (_, i) => `G${String(i + 1).padStart(2, "0")}`);
const at = (shot: string, ref: string) => ORDER.indexOf(shot) >= ORDER.indexOf(ref);
// Infinity is on until Light's last order lands (G35)
const infinityOn = (shot: string) => !at(shot, "G35");

// ---------------------------------------------------------------- night street
const DOME_N = 90;
const DOME = Array.from({ length: DOME_N }, (_, i) => {
  // points on the upper part of a sphere around Gojo's head and shoulders
  const u = 0.15 + rnd(i) * 0.85;
  const th = rnd(i + 400) * Math.PI * 2;
  const s = Math.sqrt(1 - u * u);
  return [s * Math.cos(th), u, s * Math.sin(th)] as V3T;
});
const NightStreet: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const on = infinityOn(shot);
  const fallT = shot === "G35" ? Math.max(0, lf - 4) / 30 : at(shot, "G36") ? 3 : 0;
  const g = ANCHORS["nst.gojo"].p;
  const R = 0.95;
  const C: V3T = [g[0], 1.25, g[2]];
  const rain = useMemo(() => Array.from({ length: 220 }, (_, i) => [(rnd(i) - 0.5) * 14, rnd(i + 50) * 9, (rnd(i + 90) - 0.5) * 14] as V3T), []);
  const stopK = shot === "G09" ? 1 : 0;
  const rp: V3T = [FIST[0] + (FACE[0] - FIST[0]) * 0.35, FIST[1] + (FACE[1] - FIST[1]) * 0.35, FIST[2] + (FACE[2] - FIST[2]) * 0.35];
  const neon = ["#FF4FA3", "#4FD8FF", "#FFE45C", "#9C6BFF", "#FF7A3D"];
  return (
    <group>
      {/* wet asphalt, crossing stripes, sidewalks */}
      <Bx p={[0, -0.05, 0]} s={[30, 0.1, 30]} c="#3A3F4C" r={0.35} />
      {Array.from({ length: 8 }).map((_, i) => (
        <Bx key={i} p={[-3.15 + i * 0.9, 0.003, 1.6]} s={[0.5, 0.006, 2.4]} c="#D8DCE4" r={0.4} />
      ))}
      {[-4.6, 4.6].map((x) => (
        <Bx key={x} p={[x, 0.08, -2]} s={[2.2, 0.16, 20]} c="#3A3E48" r={0.8} />
      ))}
      {/* buildings with neon signs + billboards */}
      {Array.from({ length: 10 }).map((_, i) => {
        const side = i % 2 ? 1 : -1;
        const z = -2 - Math.floor(i / 2) * 3.2;
        const h = 9 + rnd(i + 7) * 9;
        return (
          <group key={i}>
            <Bx p={[side * 7.2, h / 2, z]} s={[4, h, 3]} c={["#454B60", "#4E546A", "#3E4458"][i % 3]} r={0.85} />
            <Bx p={[side * 5.17, 3 + rnd(i) * 3, z]} s={[0.06, 1.6, 0.9]} c={neon[i % 5]} e={neon[i % 5]} ei={1.6 + 0.4 * Math.sin(f / 7 + i)} />
            {Array.from({ length: 4 }).map((__, k) => (
              <Bx key={k} p={[side * 5.18, 1.6 + k * 1.6, z + 1]} s={[0.04, 0.5, 0.35]} c="#FFD48A" e="#FFC070" ei={rnd(i * 9 + k) > 0.4 ? 0.9 : 0.1} />
            ))}
          </group>
        );
      })}
      <Screen p={[0, 7.5, -12]} w={6} h={3.2} glow={1.3} draw={(c, W, H) => {
        const grd = c.createLinearGradient(0, 0, W, H);
        grd.addColorStop(0, "#2A1B5E");
        grd.addColorStop(1, "#0E4A7E");
        c.fillStyle = grd;
        c.fillRect(0, 0, W, H);
        c.fillStyle = "#FFFFFF";
        c.font = "800 64px Inter, sans-serif";
        c.fillText("SHIBUYA", 40, H / 2 + 22);
        c.fillStyle = "#FF4FA3";
        c.fillRect(40, H / 2 + 40, 260, 10);
      }} />
      {/* neon puddle reflections */}
      {neon.map((c, i) => (
        <mesh key={i} position={[(i - 2) * 1.6, 0.006, -2.5 - (i % 2)]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.5, 2.2]} />
          <meshBasicMaterial color={c} transparent opacity={0.16} toneMapped={false} />
        </mesh>
      ))}
      {/* street lamps */}
      {[-3.4, 3.4].map((x) => (
        <group key={x} position={[x, 0, 0.6]}>
          <Cy p={[0, 2.2, 0]} r={0.05} h={4.4} c="#2A2C32" />
          <Glow p={[0, 4.4, 0]} r={0.14} c="#FFE2A8" o={0.9} />
          <pointLight position={[0, 4.2, 0]} intensity={4} distance={9} decay={1.3} color="#FFD9A0" />
        </group>
      ))}
      {/* rain: streaks fall everywhere except inside Gojo's Infinity while it's on */}
      {rain.map(([x, y0, z], i) => {
        const y = (((y0 - f * 0.4) % 9) + 9) % 9;
        const d = Math.hypot(x - C[0], y - C[1], z - C[2]);
        if (on && d < R + 0.05 && y > C[1] - 0.3) return null;
        return (
          <mesh key={i} position={[x, y, z]} rotation={[0, 0, 0.1]}>
            <boxGeometry args={[0.008, 0.34, 0.008]} />
            <meshBasicMaterial color="#B8C8E0" transparent opacity={0.45} />
          </mesh>
        );
      })}
      {/* the Infinity dome: raindrops hanging on an invisible shell; when it switches off they fall */}
      {DOME.map(([x, y, z], i) => {
        const jit = on ? Math.sin(f / 5 + i) * 0.006 : 0;
        const p: V3T = [C[0] + x * R, C[1] + y * R + jit, C[2] + z * R];
        const fall = 4.9 * fallT * fallT;
        if (C[1] + y * R - fall < 0) return null;
        return (
          <mesh key={i} position={[p[0], p[1] - fall, p[2]]} scale={[1, 1.5, 1]}>
            <sphereGeometry args={[0.016, 8, 6]} />
            <meshStandardMaterial color="#DDEFFF" roughness={0.05} metalness={0.2} transparent opacity={0.85} />
          </mesh>
        );
      })}
      {on && (shot === "G07" || shot === "G22" || shot === "G01") ? (
        <mesh position={C}>
          <sphereGeometry args={[R, 36, 24]} />
          <meshBasicMaterial color="#8FE0FF" transparent opacity={0.05 + 0.03 * Math.sin(f / 6)} toneMapped={false} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} />
        </mesh>
      ) : null}
      {/* bullets: each halves its distance every 8 frames (G08, G10) */}
      {shot === "G08" || shot === "G10"
        ? [0, 1, 2, 3].map((i) => {
            const gap0 = 2.2 - i * 0.1;
            const gap = 0.08 + gap0 * Math.pow(0.5, (shot === "G10" ? lf + 40 : lf) / 8);
            return (
              <group key={i} position={[(i - 1.5) * 0.09, 1.2 + (i % 2) * 0.12, 0.22 + gap]} rotation={[Math.PI / 2, 0, 0]}>
                <Cy p={[0, 0, 0]} r={0.011} h={0.04} c="#C8A050" rough={0.25} />
                <mesh position={[0, -0.028, 0]}>
                  <coneGeometry args={[0.011, 0.018, 10]} />
                  <meshStandardMaterial color="#B88A40" roughness={0.25} metalness={0.5} />
                </mesh>
              </group>
            );
          })
        : null}
      {shot === "G08" && lf < 6 ? <Glow p={[0.05, 1.33, 2.0]} r={0.06} c="#FFD27A" o={1 - lf / 6} /> : null}
      {stopK ? <InfinityRipple p={rp} k={stopK} f={f} /> : null}
      {/* RCT glow on Gojo's hands/chest (G26-G27), fading in G36 */}
      {shot === "G27" || shot === "G36" ? (
        <Glow p={[0, 1.3, 0.12]} r={0.13} c="#BFFFD8" o={shot === "G36" ? 0.22 * (1 - ease(lf / (len * 0.6))) : 0.18} />
      ) : null}
      <hemisphereLight args={["#8A9ACA", "#3A3A4A", 1.2]} />
      <pointLight position={[-4, 3, -2]} intensity={5} distance={10} decay={1.3} color="#FF4FA3" />
      <pointLight position={[4, 3, -4]} intensity={5} distance={10} decay={1.3} color="#4FD8FF" />
      <directionalLight position={[2, 8, 6]} intensity={0.9} color="#C8D4FF" castShadow />
    </group>
  );
};

// ---------------------------------------------------------------- the Death Note pages
const NAMES = ["Kurou Otoharada", "Gojo Satoru"];
const ORDERS = ["switches off his Infinity,", "stops healing himself,", "and dies of a heart attack."];
const pageState = (shot: string, lf: number, len: number): { lines: string[]; partial: number } => {
  const k = clamp01(lf / (len * 0.8));
  if (shot === "G03") return { lines: [NAMES[0]], partial: k };
  if (!at(shot, "G14")) return { lines: [NAMES[0]], partial: 1 };
  if (shot === "G14") return { lines: [NAMES[0], NAMES[1]], partial: k };
  if (!at(shot, "G34")) return { lines: [NAMES[0], NAMES[1]], partial: 1 };
  if (shot === "G34") return { lines: [NAMES[0], NAMES[1], ...ORDERS], partial: k };
  if (shot === "G40") return { lines: [NAMES[0], NAMES[1], ...ORDERS, "S"], partial: clamp01(lf / len) };
  return { lines: [NAMES[0], NAMES[1], ...ORDERS], partial: 1 };
};
const drawPage = (shot: string, lf: number, len: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = "#F3EFE4";
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(90,110,150,0.35)";
  g.lineWidth = 2;
  const rowH = H / 11;
  for (let r = 2; r < 11; r++) {
    g.beginPath();
    g.moveTo(14, r * rowH);
    g.lineTo(W - 14, r * rowH);
    g.stroke();
  }
  const { lines, partial } = pageState(shot, lf, len);
  g.fillStyle = "#16161C";
  g.font = "italic 700 44px Georgia, serif";
  // every line but the last is complete; the last is written up to `partial`
  let row = 2;
  lines.forEach((t, i) => {
    const last = i === lines.length - 1;
    const isOrder = ORDERS.includes(t);
    const txt = last ? t.slice(0, Math.ceil(t.length * partial)) : t;
    g.font = isOrder ? "italic 600 33px Georgia, serif" : "italic 700 44px Georgia, serif";
    g.fillText(txt, 22, row * rowH - 8);
    row += 1;
  });
};
const drawRules = (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = "#121216";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#E8E8EC";
  g.font = "700 26px Georgia, serif";
  g.fillText("HOW TO USE IT", 22, 44);
  g.font = "500 16px Georgia, serif";
  const rules = [
    "I. The human whose name is written",
    "   in this note shall die.",
    "II. ...with their face in mind.",
    "III. If no cause is written, they die",
    "   of a heart attack in 40 seconds.",
    "IV. After the cause, the details of",
    "   the death may be written within",
    "   6 minutes and 40 seconds.",
  ];
  rules.forEach((t, i) => g.fillText(t, 22, 86 + i * 30));
};
const drawTV = (shot: string, lf: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  const alive = at(shot, "G29");
  g.fillStyle = "#0E1A2E";
  g.fillRect(0, 0, W, H);
  // studio backdrop + a simple Gojo: black uniform, white spiky hair, black blindfold
  const grd = g.createLinearGradient(0, 0, W, 0);
  grd.addColorStop(0, "#1E3A6A");
  grd.addColorStop(1, "#0E2244");
  g.fillStyle = grd;
  g.fillRect(0, 0, W, H * 0.8);
  const cx = W * 0.5;
  const hy = H * 0.32;
  g.fillStyle = "#15171E";
  g.fillRect(cx - 70, hy + 48, 140, H * 0.5);
  g.fillStyle = "#F4DCC6";
  g.beginPath();
  g.ellipse(cx, hy, 44, 52, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#F4F6FA";
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.95 + (i / 8) * Math.PI * 0.9;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * 30, hy - 20 + Math.sin(a) * 20);
    g.lineTo(cx + Math.cos(a) * 80, hy - 30 + Math.sin(a) * 70);
    g.lineTo(cx + Math.cos(a + 0.25) * 30, hy - 20 + Math.sin(a + 0.25) * 20);
    g.fill();
  }
  g.fillStyle = "#0C0C10";
  g.fillRect(cx - 46, hy - 12, 92, 20);
  // lower third
  g.fillStyle = "#D7263D";
  g.fillRect(0, H * 0.78, W * 0.32, H * 0.1);
  g.fillStyle = "#FFFFFF";
  g.fillRect(W * 0.32, H * 0.78, W * 0.68, H * 0.1);
  g.font = "800 26px Inter, sans-serif";
  g.fillText(alive ? "LIVE" : "BREAKING", 14, H * 0.85);
  g.fillStyle = "#0E1A2E";
  g.font = "800 22px Inter, sans-serif";
  g.fillText(alive ? "STRONGEST SORCERER STILL WALKING" : "THE STRONGEST SORCERER ALIVE", W * 0.34, H * 0.85);
  if (Math.floor(lf / 10) % 2 === 0) {
    g.fillStyle = "#D7263D";
    g.beginPath();
    g.arc(W - 30, 30, 10, 0, Math.PI * 2);
    g.fill();
  }
};
const LightRoom: React.FC<SetProps> = ({ shot, lf, len, f }) => (
  <group>
    <Bx p={[0, -0.05, -0.2]} s={[4.2, 0.1, 4.4]} c="#5A4636" r={0.8} />
    <Bx p={[0, 1.4, -1.45]} s={[4.2, 2.8, 0.1]} c="#D9D2C2" r={0.9} />
    <Bx p={[-2.0, 1.4, -0.2]} s={[0.1, 2.8, 4.4]} c="#CFC7B6" r={0.9} />
    <Bx p={[2.0, 1.4, -0.2]} s={[0.1, 2.8, 4.4]} c="#CFC7B6" r={0.9} />
    {/* window with the night city on the right wall */}
    <Screen p={[1.94, 1.55, -0.5]} rot={[0, -Math.PI / 2, 0]} w={1.3} h={1.0} glow={0.8} draw={(g, W, H) => {
      g.fillStyle = "#0B1630";
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) {
        g.fillStyle = rnd(i) > 0.5 ? "#FFD48A" : "#9FD8FF";
        g.fillRect(rnd(i + 3) * W, H * 0.45 + rnd(i + 7) * H * 0.5, 4, 4);
      }
      g.fillStyle = "#E8EEF8";
      g.beginPath();
      g.arc(W * 0.78, H * 0.2, 22, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#3A3A3A";
      g.lineWidth = 10;
      g.strokeRect(0, 0, W, H);
      g.beginPath();
      g.moveTo(W / 2, 0);
      g.lineTo(W / 2, H);
      g.stroke();
    }} />
    {/* desk, lamp, books */}
    <Bx p={[0, 0.74, -1.05]} s={[1.5, 0.05, 0.65]} c="#7A5A3E" r={0.6} />
    {[-0.68, 0.68].map((x) => (
      <Bx key={x} p={[x, 0.36, -1.05]} s={[0.06, 0.72, 0.6]} c="#6A4E36" r={0.6} />
    ))}
    <Cy p={[0.55, 0.9, -1.2]} r={0.012} h={0.3} c="#2A2A2A" />
    <Cy p={[0.5, 1.07, -1.15]} r={0.05} r2={0.09} h={0.1} c="#2A2A2A" e="#FFE2A0" ei={0.4} />
    <pointLight position={[0.45, 1.0, -1.05]} intensity={3.2} distance={2.6} decay={1.5} color="#FFDDA0" />
    {[0, 1, 2].map((i) => (
      <Bx key={i} p={[-0.55 + i * 0.07, 0.86, -1.3]} s={[0.05, 0.22, 0.16]} c={["#8A1F2B", "#2E4A7A", "#3E6A3E"][i]} r={0.7} />
    ))}
    {/* the Death Note: black cover under two open pages (left: rules, right: names) */}
    <Bx p={[0.0, 0.772, -0.98]} s={[0.5, 0.012, 0.34]} c="#0E0E12" r={0.6} />
    <Screen key={`rules`} p={[-0.11, 0.7795, -0.98]} rot={[-Math.PI / 2, 0, 0]} w={0.22} h={0.3} glow={0.15} draw={drawRules} />
    <Screen key={`page-${shot}-${Math.floor(lf / 2)}`} p={[0.115, 0.7795, -0.98]} rot={[-Math.PI / 2, 0, 0]} w={0.22} h={0.3} glow={0.25} draw={drawPage(shot, lf, len)} />
    {/* rolling chair */}
    <group position={[0, 0, -0.25]}>
      <Cy p={[0, 0.25, 0]} r={0.03} h={0.42} c="#2A2A2A" />
      <Bx p={[0, 0.46, 0]} s={[0.48, 0.07, 0.46]} c="#2E3240" r={0.7} />
      <Bx p={[0, 0.85, 0.23]} s={[0.46, 0.7, 0.06]} c="#2E3240" r={0.7} />
    </group>
    {/* TV on the left wall */}
    <Bx p={[-1.92, 1.3, -0.3]} s={[0.05, 0.72, 1.18]} c="#111" r={0.3} />
    <Screen key={`tv-${shot}-${Math.floor(lf / 10)}`} p={[-1.89, 1.3, -0.3]} rot={[0, Math.PI / 2, 0]} w={1.1} h={0.64} glow={1.1} draw={drawTV(shot, lf)} />
    <pointLight position={[-1.4, 1.3, -0.3]} intensity={1.6 + 0.3 * Math.sin(f / 4)} distance={3} decay={1.5} color="#8FB4FF" />
    {/* bed + poster */}
    <Bx p={[-1.3, 0.25, 1.1]} s={[1.2, 0.5, 2.0]} c="#3E5A8A" r={0.9} />
    <Bx p={[1.2, 1.9, -1.39]} s={[0.5, 0.7, 0.01]} c="#E8C24A" r={0.6} />
    <hemisphereLight args={["#8A96C8", "#2A2220", 0.5]} />
  </group>
);

// ---------------------------------------------------------------- x-ray chest (Zack-D-style cutaway)
type HeartMode = "beat" | "stop" | "rct" | "final";
const HEART: Record<string, HeartMode> = { G23: "stop", G26: "rct", G37: "final" };
const beat = (f: number) => Math.pow(Math.max(0, Math.sin((f / 24) * Math.PI * 2)), 4);
export const heartK = (shot: string, lf: number, len: number, f: number) => {
  const mode = HEART[shot] ?? "beat";
  if (mode === "stop") return lf < len * 0.45 ? beat(f) * (1 - lf / (len * 0.45)) : 0;
  if (mode === "rct") return lf < len * 0.35 ? 0 : beat(f) * clamp01((lf - len * 0.35) / 8);
  if (mode === "final") return lf < len * 0.4 ? beat(f) : 0;
  return beat(f);
};
const Xray: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const mode = HEART[shot] ?? "beat";
  const k = heartK(shot, lf, len, f);
  const dead = (mode === "stop" && lf >= len * 0.45) || (mode === "final" && lf >= len * 0.4) || (mode === "rct" && lf < len * 0.35);
  const rct = mode === "rct" ? clamp01((lf - len * 0.25) / 10) * (1 - clamp01((lf - len * 0.8) / 10)) : 0;
  const glass = (c: string, o: number) => <meshStandardMaterial color={c} transparent opacity={o} roughness={0.2} emissive={c} emissiveIntensity={0.25} depthWrite={false} />;
  const H = ANCHORS["xray.heart"].p;
  return (
    <group>
      {/* glass torso, neck, head, white hair silhouette */}
      <mesh position={[0, 1.18, 0]} scale={[1.25, 1, 0.75]}>
        <capsuleGeometry args={[0.26, 0.5, 12, 24]} />
        {glass("#8FC8FF", 0.16)}
      </mesh>
      <mesh position={[0, 1.62, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.2, 16]} />
        {glass("#8FC8FF", 0.16)}
      </mesh>
      <mesh position={[0, 1.86, 0]} scale={[1, 1.16, 0.96]}>
        <sphereGeometry args={[0.15, 24, 16]} />
        {glass("#8FC8FF", 0.16)}
      </mesh>
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (i / 8 - 0.5) * 2.2;
        return (
          <mesh key={i} position={[Math.sin(a) * 0.1, 2.02 + Math.cos(a) * 0.06, -0.02]} rotation={[0, 0, -a]}>
            <coneGeometry args={[0.035, 0.18, 6]} />
            <meshStandardMaterial color="#F4F6FA" transparent opacity={0.55} emissive="#F4F6FA" emissiveIntensity={0.3} />
          </mesh>
        );
      })}
      <mesh position={[0, 1.86, 0.135]}>
        <boxGeometry args={[0.3, 0.05, 0.03]} />
        <meshStandardMaterial color="#0C0C10" transparent opacity={0.7} />
      </mesh>
      {/* spine + ribs */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} position={[0, 0.88 + i * 0.07, -0.13]}>
          <cylinderGeometry args={[0.028, 0.028, 0.05, 10]} />
          <meshStandardMaterial color="#EAF2FF" emissive="#BFD8FF" emissiveIntensity={0.4} />
        </mesh>
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[0, 1.04 + i * 0.075, -0.02]} rotation={[Math.PI / 2, 0, 0]} scale={[1.18 - i * 0.03, 0.78, 1]}>
          <torusGeometry args={[0.24, 0.011, 6, 40, Math.PI * 1.6]} />
          <meshStandardMaterial color="#EAF2FF" transparent opacity={0.38} emissive="#BFD8FF" emissiveIntensity={0.2} depthWrite={false} />
        </mesh>
      ))}
      {/* lungs */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.13, 1.3, -0.01]} scale={[0.1 * (1 + 0.04 * Math.sin(f / 20)), 0.17 * (1 + 0.04 * Math.sin(f / 20)), 0.09]}>
          <sphereGeometry args={[1, 20, 14]} />
          <meshStandardMaterial color="#F2A0B0" transparent opacity={0.5} emissive="#F27A90" emissiveIntensity={0.25} depthWrite={false} />
        </mesh>
      ))}
      {/* the heart */}
      <group position={H} scale={1 + 0.14 * k} rotation={[0, 0, -0.35]}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.028, 0.02, 0]}>
            <sphereGeometry args={[0.042, 20, 14]} />
            <meshStandardMaterial color={dead ? "#6A2A30" : "#D8243A"} emissive={dead ? "#200808" : "#B0101E"} emissiveIntensity={dead ? 0.2 : 0.6 + 0.8 * k} roughness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, -0.04, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.06, 0.09, 20]} />
          <meshStandardMaterial color={dead ? "#6A2A30" : "#D8243A"} emissive={dead ? "#200808" : "#B0101E"} emissiveIntensity={dead ? 0.2 : 0.6 + 0.8 * k} roughness={0.4} />
        </mesh>
      </group>
      {!dead ? <pointLight position={[H[0], H[1], H[2] + 0.15]} intensity={1.2 + 2.5 * k} distance={1.2} decay={1.6} color="#FF3A4A" /> : null}
      {/* Reverse Cursed Technique: a white-green ring sweeping through the chest */}
      {rct > 0 ? (
        <>
          <mesh position={H} rotation={[Math.PI / 2, 0, 0]} scale={0.3 + 1.6 * clamp01((lf - len * 0.25) / (len * 0.5))}>
            <torusGeometry args={[0.2, 0.012, 8, 48]} />
            <meshBasicMaterial color="#C8FFE0" transparent opacity={rct} toneMapped={false} blending={AdditiveBlending} depthWrite={false} />
          </mesh>
          <Glow p={H} r={0.09} c="#C8FFE0" o={0.3 * rct} />
          <pointLight position={[H[0], H[1], H[2] + 0.2]} intensity={5 * rct} distance={1.6} decay={1.5} color="#C8FFE0" />
        </>
      ) : null}
      <hemisphereLight args={["#9FC8FF", "#101828", 0.8]} />
    </group>
  );
};

// ---------------------------------------------------------------- the crush gag: student desk + a doodled notebook
const StudentNote: React.FC<SetProps> = (props) => {
  const Base = V3.student;
  const k = clamp01(props.lf / (props.len * 0.7));
  return (
    <group>
      <Base {...props} />
      <Screen key={`crush-${Math.floor(props.lf / 2)}`} p={[0, 0.751, 0.55]} rot={[-Math.PI / 2, 0, Math.PI]} w={0.3} h={0.22} glow={0.4} draw={(g, W, H) => {
        g.fillStyle = "#FBF8F0";
        g.fillRect(0, 0, W, H);
        g.strokeStyle = "rgba(90,110,150,0.35)";
        g.lineWidth = 2;
        for (let r = 1; r < 8; r++) {
          g.beginPath();
          g.moveTo(10, (r * H) / 8);
          g.lineTo(W - 10, (r * H) / 8);
          g.stroke();
        }
        g.fillStyle = "#E0407A";
        g.font = "italic 700 44px Georgia, serif";
        const t = "Aiko ♥";
        g.fillText(t.slice(0, Math.ceil(t.length * k)), 30, H * 0.5);
        for (let i = 0; i < 6; i++) {
          if (k < (i + 1) / 7) continue;
          g.font = "700 26px Georgia, serif";
          g.fillText("♥", 20 + rnd(i) * (W - 40), 30 + rnd(i + 5) * (H - 40));
        }
      }} />
    </group>
  );
};

export const SET_VIEWS: Record<string, React.FC<SetProps>> = {
  ...V3,
  night_street: NightStreet,
  light_room: LightRoom,
  xray: Xray,
  student_note: StudentNote,
};
export const SET_LIGHT: Record<string, { k: number; rim: string; bg: string; fill?: number }> = {
  ...L3,
  night_street: { k: 0.85, rim: "#FF4FA3", bg: "linear-gradient(180deg, #121A36 0%, #263158 55%, #3A4470 100%)", fill: 1.25 },
  light_room: { k: 0.5, rim: "#8FB4FF", bg: "#14161E", fill: 0.55 },
  xray: { k: 0.55, rim: "#8FC8FF", bg: "radial-gradient(ellipse at 50% 45%, #1C3E78 0%, #0C1A3A 45%, #050A18 100%)", fill: 0.5 },
  student_note: { k: 0.7, rim: "#9CC8FF", bg: "#1A1E2E", fill: 0.5 },
};
