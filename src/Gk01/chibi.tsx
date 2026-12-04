import { useMemo } from "react";
import { CanvasTexture, DoubleSide, Quaternion, SRGBColorSpace, Vector3 } from "three";
import type { V3 } from "./physics";
import { rand } from "./physics";

// ============================================================ chibi rig
// Big-head vinyl-figure chibis (the GK01 reference sheet): head r 0.2 m on a
// 0.3 m body. Root = floor under the hips, +z faces the table. Faces are
// painted every frame on a canvas wrapped over the front of the head, so
// every expression (blink, brow raise, gaze, grin, sweat) is exact and
// frame-driven. Arms are two-bone IK reaching for hand targets the shot
// supplies, so hands land exactly on chips and cards.

export type HairKind = "saiki" | "nendo" | "swept" | "messy" | "spiky" | "beanie" | "short" | "slick";
export type Look = {
  skin: string;
  hair: HairKind;
  hairC: string;
  hairC2?: string;
  top: "gakuran" | "hoodie" | "jacket";
  topC: string;
  topC2?: string;
  pants: string;
  eyes: "anime" | "blank" | "saiki";
  iris?: string;
  browC?: string;
  browW?: number;
  glasses?: boolean;
  antennae?: boolean;
  freckles?: boolean;
  seed: number;
};
export type Expr = {
  open?: number; // 0 closed .. 1 open
  lid?: number; // upper-lid droop 0..1
  gaze?: [number, number]; // -1..1 (x right, y down)
  brow?: number; // raise both -1..1
  browL?: number;
  browR?: number;
  browAng?: number; // + angry, - worried
  mouth?: "flat" | "smile" | "smirk" | "grin" | "shout" | "wobble" | "frown" | "o" | "gulp" | "clench";
  mouthOpen?: number;
  blush?: number;
  sweat?: number; // 0..1 drops
  tears?: number;
  pupil?: number;
  shine?: number; // eye highlights
};
export type Pose = {
  lean?: number; // torso pitch forward (rad)
  side?: number; // torso roll
  twist?: number; // torso yaw
  headYaw?: number;
  headPitch?: number;
  headRoll?: number;
  handL?: V3 | null; // IK targets in root space
  handR?: V3 | null;
  gripL?: "open" | "fist" | "point" | "card";
  gripR?: "open" | "fist" | "point" | "card";
  stand?: number; // 0 seated .. 1 standing
  bob?: number; // whole-body vertical offset
  antenna?: [number, number]; // twitch angles
  tremble?: number;
};

export const HEAD_R = 0.2;
const HIP_Y = 0.3;
const NECK_Y = 0.565;
const SHOULDER: V3 = [0.135, 0.515, 0];
const L1 = 0.15;
const L2 = 0.15;

// ------------------------------------------------------------ face painting
const PHI0 = Math.PI / 2 - 0.95;
const PHI_L = 1.9;
const TH0 = Math.PI / 2 - 0.95;
const TH_L = 1.8;
const FW = 512;
const ey0 = 293;
const ex0 = 104;
const my0 = 405;

const drawEye = (g: CanvasRenderingContext2D, look: Look, e: Expr, cx: number, side: number) => {
  const open = e.open ?? 1;
  const lid = e.lid ?? 0;
  const [gx, gy] = e.gaze ?? [0, 0];
  const saiki = look.eyes === "saiki";
  const rx = saiki ? 33 : 40;
  const ry = saiki ? 37 : 48;
  const cy = ey0;
  if (open < 0.08) {
    // closed: a soft curved lash line
    g.strokeStyle = "#2A1A1A";
    g.lineWidth = 7;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(cx - rx, cy + 4);
    g.quadraticCurveTo(cx, cy + 18, cx + rx, cy + 4);
    g.stroke();
    return;
  }
  const h = ry * open;
  g.save();
  g.beginPath();
  g.ellipse(cx, cy, rx, h, 0, 0, Math.PI * 2);
  g.closePath();
  g.fillStyle = "#FFFFFF";
  g.fill();
  g.clip();
  if (look.eyes !== "blank") {
    const ix = cx + gx * rx * 0.42;
    const iy = cy + gy * h * 0.3 + (saiki ? 4 : 2);
    const ir = saiki ? 24 : 31;
    const grd = g.createRadialGradient(ix, iy - ir * 0.3, 2, ix, iy, ir);
    grd.addColorStop(0, look.iris ?? "#6A4A3A");
    grd.addColorStop(1, "#1A1012");
    g.fillStyle = grd;
    g.beginPath();
    g.arc(ix, iy, ir, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#0E0808";
    g.beginPath();
    g.arc(ix, iy, ir * 0.45 * (e.pupil ?? 1), 0, Math.PI * 2);
    g.fill();
    const sh = e.shine ?? 1;
    if (sh > 0) {
      g.fillStyle = `rgba(255,255,255,${0.95 * sh})`;
      g.beginPath();
      g.arc(ix - ir * 0.35, iy - ir * 0.4, ir * 0.26, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.arc(ix + ir * 0.3, iy + ir * 0.35, ir * 0.12, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    // Nendo: blank, bright, unfocused
    const grd = g.createRadialGradient(cx - 8, cy - 10, 4, cx, cy, rx);
    grd.addColorStop(0, "#FFFFFF");
    grd.addColorStop(1, "#E4E8F0");
    g.fillStyle = grd;
    g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  }
  // upper lid (droop)
  if (lid > 0) {
    g.fillStyle = look.skin;
    g.fillRect(cx - rx - 2, cy - h - 2, rx * 2 + 4, 2 * h * lid + 2);
  }
  g.restore();
  // lash line on the lid
  g.strokeStyle = "#24161A";
  g.lineWidth = look.eyes === "blank" ? 5 : 8;
  g.lineCap = "round";
  g.beginPath();
  const ly = cy - h + 2 * h * lid;
  if (lid > 0.05) {
    g.moveTo(cx - rx, ly);
    g.lineTo(cx + rx, ly + side * -1);
  } else {
    g.ellipse(cx, cy, rx, h, 0, Math.PI * 1.05, Math.PI * 1.95);
  }
  g.stroke();
  if (look.eyes === "blank") {
    g.lineWidth = 4;
    g.strokeStyle = "rgba(40,30,30,0.6)";
    g.beginPath();
    g.ellipse(cx, cy, rx, h, 0, 0, Math.PI * 2);
    g.stroke();
  }
};

const drawFace = (g: CanvasRenderingContext2D, look: Look, e: Expr) => {
  g.fillStyle = look.skin;
  g.fillRect(0, 0, FW, FW);
  // cheeks
  const blush = e.blush ?? (look.eyes === "saiki" ? 0.15 : 0.35);
  if (blush > 0) {
    for (const s of [-1, 1]) {
      const grd = g.createRadialGradient(256 + s * 118, 362, 2, 256 + s * 118, 362, 46);
      grd.addColorStop(0, `rgba(240,120,120,${0.55 * blush})`);
      grd.addColorStop(1, "rgba(240,120,120,0)");
      g.fillStyle = grd;
      g.fillRect(256 + s * 118 - 50, 312, 100, 100);
    }
  }
  if (look.freckles) {
    g.fillStyle = "rgba(150,90,70,0.6)";
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.arc(256 + s * (100 + (i % 2) * 18 + i * 4), 345 + (i > 1 ? 12 : 0), 3.2, 0, Math.PI * 2);
      g.fill();
    }
  }
  drawEye(g, look, e, 256 - ex0, -1);
  drawEye(g, look, e, 256 + ex0, 1);
  // brows
  const bw = look.browW ?? 9;
  g.strokeStyle = look.browC ?? "#3A2420";
  g.lineCap = "round";
  g.lineWidth = bw;
  const ang = e.browAng ?? 0;
  for (const s of [-1, 1]) {
    const raise = (e.brow ?? 0) + (s < 0 ? e.browL ?? 0 : e.browR ?? 0);
    const cx = 256 + s * ex0;
    const by = 210 - raise * 26 - (look.eyes === "blank" ? 8 : 0);
    const inner = cx - s * 34;
    const outer = cx + s * 36;
    g.beginPath();
    g.moveTo(inner, by + ang * 16);
    g.quadraticCurveTo(cx, by - 8 - raise * 4, outer, by - ang * 6 + 2);
    g.stroke();
  }
  // nose dot
  g.fillStyle = "rgba(190,110,100,0.5)";
  g.beginPath();
  g.ellipse(256, 352, 6, 4, 0, 0, Math.PI * 2);
  g.fill();
  // mouth
  const m = e.mouth ?? "flat";
  const mo = e.mouthOpen ?? 0.5;
  g.strokeStyle = "#5A2A2A";
  g.lineWidth = 6;
  g.lineCap = "round";
  g.lineJoin = "round";
  const y = my0;
  g.beginPath();
  switch (m) {
    case "flat":
      g.moveTo(240, y);
      g.lineTo(272, y);
      g.stroke();
      break;
    case "frown":
      g.moveTo(238, y + 6);
      g.quadraticCurveTo(256, y - 8, 274, y + 6);
      g.stroke();
      break;
    case "smile":
      g.moveTo(232, y - 4);
      g.quadraticCurveTo(256, y + 16, 280, y - 4);
      g.stroke();
      break;
    case "smirk":
      g.moveTo(236, y + 2);
      g.quadraticCurveTo(262, y + 6, 284, y - 10);
      g.stroke();
      break;
    case "wobble":
      g.moveTo(226, y + 4);
      for (let i = 0; i <= 8; i++) g.lineTo(226 + i * 7.5, y + (i % 2 ? -6 : 5));
      g.stroke();
      break;
    case "gulp":
      g.moveTo(240, y);
      g.quadraticCurveTo(248, y - 7, 256, y);
      g.quadraticCurveTo(264, y + 7, 272, y);
      g.stroke();
      break;
    case "clench": {
      g.fillStyle = "#FFFFFF";
      g.fillRect(222, y - 12, 68, 24);
      g.strokeRect(222, y - 12, 68, 24);
      g.lineWidth = 3;
      for (let i = 1; i < 5; i++) {
        g.beginPath();
        g.moveTo(222 + i * 13.6, y - 12);
        g.lineTo(222 + i * 13.6, y + 12);
        g.stroke();
      }
      g.beginPath();
      g.moveTo(222, y);
      g.lineTo(290, y);
      g.stroke();
      break;
    }
    case "o": {
      const r = 10 + mo * 26;
      g.fillStyle = "#5A1E24";
      g.ellipse(256, y + r * 0.3, r * 0.75, r, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      break;
    }
    case "shout": {
      const hh = 18 + mo * 40;
      g.fillStyle = "#6A1E24";
      g.moveTo(214, y - 10);
      g.lineTo(298, y - 10);
      g.quadraticCurveTo(296, y + hh, 256, y + hh);
      g.quadraticCurveTo(216, y + hh, 214, y - 10);
      g.fill();
      g.stroke();
      g.fillStyle = "#FFFFFF";
      g.fillRect(222, y - 9, 68, 9);
      g.fillStyle = "#E8707A";
      g.beginPath();
      g.ellipse(256, y + hh - 8, 22, 9, 0, 0, Math.PI * 2);
      g.fill();
      break;
    }
    case "grin": {
      // Nendo: a huge vacant grin, ear to ear
      const w = 112;
      const hh = 46 + mo * 20;
      g.fillStyle = "#FFFFFF";
      g.moveTo(256 - w, y - 26);
      g.quadraticCurveTo(256, y - 6, 256 + w, y - 26);
      g.quadraticCurveTo(256 + w * 0.8, y + hh, 256, y + hh);
      g.quadraticCurveTo(256 - w * 0.8, y + hh, 256 - w, y - 26);
      g.closePath();
      g.fill();
      g.lineWidth = 7;
      g.stroke();
      g.lineWidth = 3;
      g.strokeStyle = "rgba(90,60,60,0.55)";
      g.beginPath();
      g.moveTo(256 - w * 0.86, y + 2);
      g.quadraticCurveTo(256, y + 18, 256 + w * 0.86, y + 2);
      g.stroke();
      for (let i = -4; i <= 4; i++) {
        g.beginPath();
        g.moveTo(256 + i * 22, y - 12 + Math.abs(i) * -2);
        g.lineTo(256 + i * 21, y + hh * 0.75 - Math.abs(i) * 3);
        g.stroke();
      }
      break;
    }
  }
  // sweat and tears
  const sw = e.sweat ?? 0;
  if (sw > 0) {
    const drops: [number, number, number][] = [
      [100, 150, 1],
      [420, 175, 0.85],
      [60, 260, 0.7],
      [455, 300, 0.75],
      [150, 110, 0.6],
    ];
    drops.slice(0, Math.ceil(sw * drops.length)).forEach(([x, y2, s]) => {
      g.fillStyle = "rgba(170,225,255,0.95)";
      g.strokeStyle = "rgba(60,140,200,0.9)";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, y2 - 22 * s);
      g.quadraticCurveTo(x + 14 * s, y2, x, y2 + 10 * s);
      g.quadraticCurveTo(x - 14 * s, y2, x, y2 - 22 * s);
      g.fill();
      g.stroke();
    });
  }
  const te = e.tears ?? 0;
  if (te > 0) {
    g.fillStyle = `rgba(170,225,255,${0.85 * te})`;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.ellipse(256 + s * ex0 + s * 20, ey0 + 46 + te * 30, 8, 14 + te * 26, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
};

// ------------------------------------------------------------ mesh helpers
const UP = new Vector3(0, 1, 0);
const quatTo = (d: V3) => {
  const v = new Vector3(...d).normalize();
  return new Quaternion().setFromUnitVectors(UP, v);
};
export const Limb: React.FC<{ a: V3; b: V3; r: number; color: string; r2?: number }> = ({ a, b, r, color, r2 }) => {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = Math.hypot(...d) || 1e-4;
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const q = quatTo(d);
  return (
    <>
      <mesh position={mid} quaternion={q} scale={[1, len, 1]} castShadow>
        <cylinderGeometry args={[r2 ?? r, r, 1, 14]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>
      <mesh position={b} castShadow>
        <sphereGeometry args={[r2 ?? r, 14, 10]} />
        <meshStandardMaterial color={color} roughness={0.75} />
      </mesh>
    </>
  );
};
const Spike: React.FC<{ p: V3; d: V3; len: number; r: number; color: string }> = ({ p, d, len, r, color }) => {
  const q = quatTo(d);
  const v = new Vector3(...d).normalize().multiplyScalar(len / 2);
  return (
    <mesh position={[p[0] + v.x, p[1] + v.y, p[2] + v.z]} quaternion={q} castShadow>
      <coneGeometry args={[r, len, 10]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
  );
};

const toward = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
// two-bone IK: shoulder S, target T, bone lengths, pole hint -> elbow, hand
export const ik = (S: V3, T: V3, pole: V3): [V3, V3] => {
  const s = new Vector3(...S);
  let t = new Vector3(...T);
  const dir = t.clone().sub(s);
  const maxR = (L1 + L2) * 0.999;
  let d = dir.length();
  if (d > maxR) {
    dir.setLength(maxR);
    t = s.clone().add(dir);
    d = maxR;
  }
  d = Math.max(d, 0.03);
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const n = dir.clone().normalize();
  const p = new Vector3(...pole).sub(s);
  const perp = p.sub(n.clone().multiplyScalar(p.dot(n))).normalize();
  const elbow = s.clone().add(n.multiplyScalar(a)).add(perp.multiplyScalar(h));
  return [elbow.toArray() as V3, t.toArray() as V3];
};

// ------------------------------------------------------------ hair
const capC = (hair: HairKind): [V3, number] =>
  hair === "nendo" ? [[0, 0.03, -0.02], 0.211] : hair === "slick" ? [[0, 0.04, -0.045], 0.208] : [[0, 0.035, -0.03], 0.212];

const Hair: React.FC<{ look: Look; antenna: [number, number] }> = ({ look, antenna }) => {
  const c = look.hairC;
  const c2 = look.hairC2 ?? c;
  const [cp, cr] = capC(look.hair);
  const parts: React.ReactNode[] = [];
  const R = (i: number) => rand(look.seed * 100 + i);
  const ring = (n: number, y: number, rad: number, a0: number, a1: number, dir: (a: number, i: number) => V3, len: number, r: number, col = c) => {
    for (let i = 0; i < n; i++) {
      const a = a0 + ((a1 - a0) * i) / Math.max(1, n - 1);
      parts.push(<Spike key={`${parts.length}`} p={[Math.sin(a) * rad, y, Math.cos(a) * rad]} d={dir(a, i)} len={len * (0.85 + R(i + parts.length) * 0.3)} r={r} color={col} />);
    }
  };
  switch (look.hair) {
    case "saiki":
      // fringe ends above the glasses so the brows stay readable
      ring(7, 0.155, 0.15, -0.9, 0.9, (a) => [Math.sin(a) * 0.35, -1, 0.75], 0.06, 0.042);
      // bob drapes: sides and back, down to the jaw
      ring(9, 0.06, 0.19, 1.05, 5.25, (a) => [Math.sin(a) * 0.45, -1, Math.cos(a) * 0.45], 0.17, 0.065);
      ring(5, 0.17, 0.13, 2.3, 4.0, (a) => [Math.sin(a) * 0.6, 0.35, Math.cos(a) * 0.9], 0.1, 0.05);
      // side flicks outward
      parts.push(<Spike key="fl1" p={[0.17, -0.02, 0.07]} d={[0.8, -0.6, 0.2]} len={0.11} r={0.035} color={c} />);
      parts.push(<Spike key="fl2" p={[-0.17, -0.02, 0.07]} d={[-0.8, -0.6, 0.2]} len={0.11} r={0.035} color={c} />);
      break;
    case "nendo":
      for (let i = 0; i < 26; i++) {
        const a = R(i) * Math.PI * 2;
        const el = 0.35 + R(i + 40) * 0.95;
        const dir: V3 = [Math.sin(a) * Math.cos(el) * 1.1, Math.sin(el) + 0.25, Math.cos(a) * Math.cos(el) * 0.8 - 0.25];
        const p: V3 = [Math.sin(a) * 0.15 * Math.cos(el), 0.06 + Math.sin(el) * 0.13, Math.cos(a) * 0.15 * Math.cos(el) - 0.04];
        parts.push(<Spike key={`n${i}`} p={p} d={dir} len={0.15 + R(i + 80) * 0.1} r={0.05} color={c} />);
      }
      ring(6, 0.13, 0.16, -0.7, 0.7, (a) => [Math.sin(a) * 0.4, 0.9, 0.6], 0.1, 0.045);
      break;
    case "swept":
      ring(6, 0.13, 0.16, -0.9, 0.6, (a) => [0.9 + Math.sin(a) * 0.3, -0.7, 0.45], 0.14, 0.05, c);
      ring(8, 0.06, 0.19, 1.2, 5.1, (a) => [Math.sin(a) * 0.4, -1, Math.cos(a) * 0.45], 0.14, 0.06, c2);
      parts.push(<Spike key="sw" p={[-0.06, 0.2, 0.05]} d={[1, 0.35, 0.3]} len={0.2} r={0.06} color={c} />);
      break;
    case "messy":
      for (let i = 0; i < 18; i++) {
        const a = R(i) * Math.PI * 2;
        const up = R(i + 50);
        parts.push(<Spike key={`m${i}`} p={[Math.sin(a) * 0.15, 0.07 + up * 0.12, Math.cos(a) * 0.15 - 0.02]} d={[Math.sin(a), 0.2 + up, Math.cos(a) * 0.8]} len={0.09 + R(i + 9) * 0.06} r={0.045} color={i % 3 ? c : c2} />);
      }
      ring(6, 0.13, 0.165, -0.8, 0.8, (a) => [Math.sin(a) * 0.5, -1, 0.5], 0.09, 0.045);
      break;
    case "spiky":
      for (let i = 0; i < 15; i++) {
        const a = -1.3 + (i / 14) * 2.6 + (R(i) - 0.5) * 0.3;
        const back = i % 2 ? 0.55 : 0.2;
        parts.push(<Spike key={`s${i}`} p={[Math.sin(a) * 0.14, 0.12, Math.cos(a) * 0.1 - 0.06]} d={[Math.sin(a) * 0.7, 1, -back + Math.cos(a) * 0.2]} len={0.17 + R(i + 30) * 0.09} r={0.055} color={i % 4 ? c : c2} />);
      }
      ring(5, 0.13, 0.16, -0.7, 0.7, (a) => [Math.sin(a) * 0.5, -0.6, 0.6], 0.08, 0.045);
      break;
    case "beanie":
      ring(7, 0.08, 0.18, -0.9, 0.9, (a) => [Math.sin(a) * 0.35, -1, 0.35], 0.1, 0.045);
      ring(7, 0.02, 0.2, 1.3, 5.0, (a) => [Math.sin(a) * 0.3, -1, Math.cos(a) * 0.3], 0.12, 0.05);
      parts.push(
        <mesh key="bn" position={[0, 0.045, -0.012]} rotation={[-0.18, 0, 0]} castShadow>
          <sphereGeometry args={[0.226, 28, 18, 0, Math.PI * 2, 0, 1.22]} />
          <meshStandardMaterial color={c2} roughness={0.95} />
        </mesh>,
        <mesh key="bb" position={[0, 0.045 + 0.226 * Math.cos(1.22) - 0.004, -0.012 + 0.226 * Math.cos(1.22) * 0.18]} rotation={[Math.PI / 2 - 0.18, 0, 0]} castShadow>
          <torusGeometry args={[0.226 * Math.sin(1.22), 0.024, 10, 36]} />
          <meshStandardMaterial color={c2} roughness={1} />
        </mesh>,
      );
      break;
    case "short":
      ring(7, 0.13, 0.165, -0.8, 0.8, (a) => [Math.sin(a) * 0.4, -1, 0.5], 0.07, 0.045);
      ring(7, 0.07, 0.19, 1.3, 5.0, (a) => [Math.sin(a) * 0.4, -1, Math.cos(a) * 0.4], 0.1, 0.05);
      break;
    case "slick":
      ring(6, 0.12, 0.17, -0.7, 0.7, (a) => [Math.sin(a) * 0.2, 0.25, -1], 0.14, 0.05);
      ring(6, 0.04, 0.19, 1.6, 4.7, (a) => [Math.sin(a) * 0.3, -0.7, Math.cos(a) * 0.5 - 0.4], 0.1, 0.05);
      break;
  }
  return (
    <group>
      <mesh position={cp} castShadow>
        <sphereGeometry args={[cr, 30, 22]} />
        <meshStandardMaterial color={c} roughness={0.55} />
      </mesh>
      {parts}
      {look.antennae
        ? ([-1, 1] as const).map((s, i) => (
            <group key={s} position={[s * 0.075, 0.19, -0.03]} rotation={[0, 0, -s * 0.42 + antenna[i]]}>
              <mesh position={[0, 0.08, 0]} castShadow>
                <cylinderGeometry args={[0.009, 0.011, 0.16, 8]} />
                <meshStandardMaterial color="#F36AA0" roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.19, 0]} castShadow>
                <torusGeometry args={[0.032, 0.0095, 10, 28]} />
                <meshStandardMaterial color="#F36AA0" roughness={0.35} emissive="#FF5AA0" emissiveIntensity={0.15} />
              </mesh>
            </group>
          ))
        : null}
    </group>
  );
};

// ------------------------------------------------------------ the figure
const Hand: React.FC<{ p: V3; from: V3; grip: string; skin: string }> = ({ p, from, grip, skin }) => {
  const d = new Vector3(p[0] - from[0], p[1] - from[1], p[2] - from[2]).normalize();
  const q = quatTo(d.toArray() as V3);
  return (
    <group position={p} quaternion={q}>
      <mesh scale={[1, grip === "fist" ? 0.9 : 1.15, 0.75]} castShadow>
        <sphereGeometry args={[0.04, 14, 10]} />
        <meshStandardMaterial color={skin} roughness={0.7} />
      </mesh>
      <mesh position={[0.03, 0.01, 0.015]} rotation={[0, 0, -0.7]} castShadow>
        <capsuleGeometry args={[0.012, 0.025, 4, 8]} />
        <meshStandardMaterial color={skin} roughness={0.7} />
      </mesh>
      {grip === "point" ? (
        <mesh position={[0, 0.06, 0]} castShadow>
          <capsuleGeometry args={[0.011, 0.045, 4, 8]} />
          <meshStandardMaterial color={skin} roughness={0.7} />
        </mesh>
      ) : null}
    </group>
  );
};

export const Chibi: React.FC<{ look: Look; pose?: Pose; expr?: Expr; f?: number }> = ({ look, pose = {}, expr = {}, f = 0 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = FW;
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    return { c, g: c.getContext("2d")!, t };
  }, []);
  drawFace(tex.g, look, expr);
  tex.t.needsUpdate = true;

  const stand = pose.stand ?? 0;
  const hipY = HIP_Y + 0.19 * stand;
  const lean = pose.lean ?? 0.05;
  const trem = pose.tremble ? Math.sin(f * 2.7) * 0.006 * pose.tremble : 0;
  const bob = (pose.bob ?? 0) + trem;
  // torso pivot at the hips
  const cl = Math.cos(lean);
  const sl = Math.sin(lean);
  const tw = pose.twist ?? 0;
  const toTorso = (p: V3): V3 => {
    // yaw twist then pitch lean about the hip pivot, in root space
    const x0 = p[0] * Math.cos(tw) + p[2] * Math.sin(tw);
    const z0 = -p[0] * Math.sin(tw) + p[2] * Math.cos(tw);
    const y = p[1] - HIP_Y;
    return [x0, hipY + y * cl - z0 * sl + bob, z0 * cl + y * sl];
  };
  const shL = toTorso([-SHOULDER[0], SHOULDER[1], SHOULDER[2]]);
  const shR = toTorso([SHOULDER[0], SHOULDER[1], SHOULDER[2]]);
  const restL: V3 = [-0.17, hipY + 0.03 + bob, 0.1];
  const restR: V3 = [0.17, hipY + 0.03 + bob, 0.1];
  const [elL, haL] = ik(shL, pose.handL ?? restL, [-0.5, -0.3, -0.25]);
  const [elR, haR] = ik(shR, pose.handR ?? restR, [0.5, -0.3, -0.25]);
  const topC = look.topC;
  const skin = look.skin;
  // legs
  const legs = ([-1, 1] as const).map((s) => {
    const hip: V3 = [s * 0.07, hipY - 0.01 + bob * (1 - stand), 0.02];
    const kneeS: V3 = [s * 0.08, HIP_Y - 0.01, 0.17];
    const footS: V3 = [s * 0.085, HIP_Y - 0.15, 0.2];
    const kneeU: V3 = [s * 0.07, 0.25, 0.03];
    const footU: V3 = [s * 0.07, 0.03, 0.03];
    const k: V3 = [kneeS[0] + (kneeU[0] - kneeS[0]) * stand, kneeS[1] + (kneeU[1] - kneeS[1]) * stand, kneeS[2] + (kneeU[2] - kneeS[2]) * stand];
    const ft: V3 = [footS[0] + (footU[0] - footS[0]) * stand, footS[1] + (footU[1] - footS[1]) * stand, footS[2] + (footU[2] - footS[2]) * stand];
    return { hip, k, ft, s };
  });
  const neck = toTorso([0, NECK_Y, 0]);
  const hy = pose.headYaw ?? 0;
  const hp = (pose.headPitch ?? 0) + lean * 0.6;
  const hr = (pose.headRoll ?? 0) + (pose.side ?? 0);
  const ant = pose.antenna ?? [0, 0];
  return (
    <group>
      {/* legs */}
      {legs.map(({ hip, k, ft, s }) => (
        <group key={s}>
          <Limb a={hip} b={k} r={0.05} color={look.pants} />
          <Limb a={k} b={ft} r={0.045} color={look.pants} />
          <mesh position={[ft[0], ft[1] - 0.02, ft[2] + 0.03]} scale={[0.9, 0.6, 1.4]} castShadow>
            <sphereGeometry args={[0.045, 12, 8]} />
            <meshStandardMaterial color="#1A1A1E" roughness={0.4} />
          </mesh>
        </group>
      ))}
      {/* torso */}
      <group position={[0, hipY + bob, 0]} rotation={[lean, tw, pose.side ?? 0]}>
        <mesh position={[0, 0.0, 0.0]} scale={[1, 0.6, 0.85]} castShadow>
          <sphereGeometry args={[0.135, 20, 14]} />
          <meshStandardMaterial color={look.top === "gakuran" ? topC : look.pants} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.13, 0]} scale={[1, 1, 0.8]} castShadow receiveShadow>
          <capsuleGeometry args={[0.128, 0.13, 8, 18]} />
          <meshStandardMaterial color={topC} roughness={0.78} />
        </mesh>
        {look.top === "gakuran" ? (
          <>
            {[0.2, 0.135, 0.07].map((y) => (
              <mesh key={y} position={[0, y, 0.104]}>
                <sphereGeometry args={[0.011, 10, 8]} />
                <meshStandardMaterial color="#E8B84A" metalness={0.8} roughness={0.25} />
              </mesh>
            ))}
            <mesh position={[0, 0.255, 0]}>
              <cylinderGeometry args={[0.072, 0.082, 0.05, 18]} />
              <meshStandardMaterial color={look.topC2 ?? topC} roughness={0.7} />
            </mesh>
          </>
        ) : look.top === "hoodie" ? (
          <>
            <mesh position={[0, 0.235, -0.06]} rotation={[1.2, 0, 0]} castShadow>
              <torusGeometry args={[0.085, 0.04, 10, 22]} />
              <meshStandardMaterial color={look.topC2 ?? topC} roughness={0.9} />
            </mesh>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.03, 0.15, 0.104]}>
                <cylinderGeometry args={[0.005, 0.005, 0.09, 6]} />
                <meshStandardMaterial color="#F4F0E8" />
              </mesh>
            ))}
            <mesh position={[0, 0.03, 0.1]} scale={[1.3, 0.55, 0.3]}>
              <sphereGeometry args={[0.06, 12, 8]} />
              <meshStandardMaterial color={look.topC2 ?? topC} roughness={0.9} />
            </mesh>
          </>
        ) : (
          <>
            <mesh position={[0, 0.13, 0.03]} scale={[0.45, 1, 0.8]}>
              <capsuleGeometry args={[0.125, 0.12, 6, 12]} />
              <meshStandardMaterial color={look.topC2 ?? "#1C1C22"} roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.245, 0]}>
              <torusGeometry args={[0.08, 0.02, 8, 20]} />
              <meshStandardMaterial color={topC} roughness={0.7} />
            </mesh>
          </>
        )}
      </group>
      {/* arms */}
      <Limb a={shL} b={elL} r={0.042} r2={0.04} color={topC} />
      <Limb a={elL} b={toward(elL, haL, 0.72)} r={0.037} r2={0.04} color={topC} />
      <Hand p={haL} from={elL} grip={pose.gripL ?? "open"} skin={skin} />
      <Limb a={shR} b={elR} r={0.042} r2={0.04} color={topC} />
      <Limb a={elR} b={toward(elR, haR, 0.72)} r={0.037} r2={0.04} color={topC} />
      <Hand p={haR} from={elR} grip={pose.gripR ?? "open"} skin={skin} />
      {/* head */}
      <group position={neck} rotation={[hp, hy, hr]} rotation-order="YXZ">
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.045, 0.05, 0.06, 12]} />
          <meshStandardMaterial color={skin} roughness={0.7} />
        </mesh>
        <group position={[0, 0.19, 0.005]}>
          <mesh castShadow>
            <sphereGeometry args={[HEAD_R, 36, 26]} />
            <meshStandardMaterial color={skin} roughness={0.62} />
          </mesh>
          <mesh>
            <sphereGeometry args={[HEAD_R * 1.004, 40, 30, PHI0, PHI_L, TH0, TH_L]} />
            <meshStandardMaterial map={tex.t} roughness={0.6} transparent={false} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.198, -0.01, -0.005]} scale={[0.55, 1, 0.8]} castShadow>
              <sphereGeometry args={[0.048, 12, 10]} />
              <meshStandardMaterial color={skin} roughness={0.7} />
            </mesh>
          ))}
          <Hair look={look} antenna={ant} />
          {look.glasses ? <Glasses /> : null}
        </group>
      </group>
    </group>
  );
};

// glare-free green specs: flat lenses, matte rims
const Glasses: React.FC = () => (
  <group>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 0.074, -0.016, 0.205]} rotation={[0, s * 0.33, 0]}>
        <mesh>
          <torusGeometry args={[0.055, 0.009, 10, 32]} />
          <meshStandardMaterial color="#47B45E" roughness={0.65} metalness={0} />
        </mesh>
        <mesh>
          <circleGeometry args={[0.052, 28]} />
          <meshBasicMaterial color="#7CE08E" transparent opacity={0.2} depthWrite={false} side={DoubleSide} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, -0.012, 0.222]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.006, 0.006, 0.04, 6]} />
      <meshStandardMaterial color="#47B45E" roughness={0.65} />
    </mesh>
  </group>
);
