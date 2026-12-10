// Face painting for the LPS egg head: tall oval eyes with a thick black rim,
// a thick straight lid line (skin above it), a dot pupil with a glint, and a
// thick ink mouth. Painted on a canvas mapped to a front patch of the head
// sphere (see FACE_PATCH); the 3D brows and nose are meshes placed with sph().
import type { Expr, Look } from "./design";

export const FW = 512;
// sphereGeometry patch: phi (around Y) and theta (from the top), centred on +Z
export const FACE_PATCH = { phi0: Math.PI / 2 - 0.95, phiL: 1.9, th0: Math.PI / 2 - 0.95, thL: 1.8 };
export const EYE_V = 0.5;
export const EYE_DU = 0.19; // eye centre offset (fraction of canvas width)
export const MOUTH_V = 0.735;
export const NOSE_V = 0.6;
const RX = 52;
const RY = 64;

/** Point on the (unscaled) head sphere for canvas coords (u, v in 0..1). */
export const sph = (u: number, v: number, r: number): [number, number, number] => {
  const phi = FACE_PATCH.phi0 + u * FACE_PATCH.phiL;
  const th = FACE_PATCH.th0 + v * FACE_PATCH.thL;
  return [-r * Math.cos(phi) * Math.sin(th), r * Math.cos(th), r * Math.sin(phi) * Math.sin(th)];
};

const eye = (g: CanvasRenderingContext2D, cx: number, cy: number, lid: number, e: Expr, look: Look, side: number) => {
  const ink = "#121214";
  if (e.closedArc) {
    g.strokeStyle = ink;
    g.lineWidth = 11;
    g.lineCap = "round";
    g.beginPath();
    g.arc(cx, cy + 14, RX * 0.7, Math.PI * 1.1, Math.PI * 1.9);
    g.stroke();
    return;
  }
  if (lid >= 0.98) {
    g.strokeStyle = ink;
    g.lineWidth = 11;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(cx - RX * 0.85, cy + 6);
    g.quadraticCurveTo(cx, cy + 20, cx + RX * 0.85, cy + 6);
    g.stroke();
    return;
  }
  g.save();
  g.beginPath();
  g.ellipse(cx, cy, RX, RY, 0, 0, Math.PI * 2);
  g.fillStyle = "#FFFFFF";
  g.fill();
  g.clip();
  const [gx, gy] = e.gaze ?? [0, 0];
  const pr = 15 * (e.pupil ?? 1);
  const px = cx + gx * RX * 0.45;
  const py = cy + 6 + gy * RY * 0.35;
  if (e.glow) {
    g.fillStyle = "#121214";
    g.beginPath();
    g.arc(px, py, pr * 0.9, 0, Math.PI * 2);
    g.fill();
  } else {
    if (look.ringEyes) {
      // Makima: a gold iris with concentric darker rings and a small pupil
      const ir = pr * 2.1;
      g.fillStyle = look.ringEyes;
      g.beginPath();
      g.arc(px, py, ir, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "rgba(120,80,10,0.85)";
      for (const [k, wdt] of [[0.97, 5], [0.74, 4], [0.52, 4]] as const) {
        g.lineWidth = wdt;
        g.beginPath();
        g.arc(px, py, ir * k, 0, Math.PI * 2);
        g.stroke();
      }
    }
    if (look.iris) {
      // Six Eyes: a big bright iris ring with a pale inner ring, a small pupil
      const ir = pr * 2.05;
      const grd = g.createRadialGradient(px, py, ir * 0.2, px, py, ir);
      grd.addColorStop(0, "#DFF6FF");
      grd.addColorStop(0.45, look.iris);
      grd.addColorStop(1, look.irisRim ?? "#1C5FA8");
      g.fillStyle = grd;
      g.beginPath();
      g.arc(px, py, ir, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = "#151517";
    g.beginPath();
    g.arc(px, py, look.iris || look.ringEyes ? pr * 0.5 : pr, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#FFFFFF";
    g.beginPath();
    g.arc(px + pr * 0.35, py - pr * 0.4, pr * 0.32, 0, Math.PI * 2);
    g.fill();
  }
  // upper lid: skin above a thick straight lid line (slight outward tilt)
  if (lid > 0.01) {
    const ly = cy - RY + lid * 2 * RY;
    const tilt = side * 5;
    g.fillStyle = look.skin;
    g.beginPath();
    g.moveTo(cx - RX - 4, cy - RY - 6);
    g.lineTo(cx + RX + 4, cy - RY - 6);
    g.lineTo(cx + RX + 4, ly + tilt);
    g.lineTo(cx - RX - 4, ly - tilt);
    g.closePath();
    g.fill();
    g.strokeStyle = "#121214";
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(cx - RX - 4, ly - tilt);
    g.lineTo(cx + RX + 4, ly + tilt);
    g.stroke();
  }
  g.restore();
  // thick rim
  g.strokeStyle = "#121214";
  g.lineWidth = 12;
  g.beginPath();
  g.ellipse(cx, cy, RX, RY, 0, 0, Math.PI * 2);
  g.stroke();
};

const mouth = (g: CanvasRenderingContext2D, e: Expr) => {
  const cx = FW / 2;
  const cy = MOUTH_V * FW;
  const w = 64;
  g.strokeStyle = "#121214";
  g.lineCap = "round";
  g.lineJoin = "round";
  g.lineWidth = 10;
  const m = e.mouth ?? "flat";
  if (m === "none") return;
  if (m === "flat") {
    g.beginPath();
    g.moveTo(cx - w * 0.55, cy);
    g.quadraticCurveTo(cx, cy + 4, cx + w * 0.55, cy);
    g.stroke();
  } else if (m === "smile") {
    g.beginPath();
    g.moveTo(cx - w * 0.75, cy - 8);
    g.quadraticCurveTo(cx, cy + 24, cx + w * 0.75, cy - 8);
    g.stroke();
  } else if (m === "smirk") {
    g.beginPath();
    g.moveTo(cx - w * 0.6, cy + 4);
    g.quadraticCurveTo(cx + w * 0.2, cy + 10, cx + w * 0.75, cy - 12);
    g.stroke();
  } else if (m === "tch") {
    g.beginPath();
    g.moveTo(cx - w * 0.65, cy + 10);
    g.quadraticCurveTo(cx - w * 0.2, cy - 2, cx + w * 0.2, cy + 2);
    g.lineTo(cx + w * 0.55, cy - 1);
    g.stroke();
  } else if (m === "frown") {
    g.beginPath();
    g.moveTo(cx - w * 0.55, cy + 10);
    g.quadraticCurveTo(cx, cy - 10, cx + w * 0.55, cy + 10);
    g.stroke();
  } else if (m === "o") {
    g.fillStyle = "#3A1A1C";
    g.beginPath();
    g.ellipse(cx, cy + 4, 16, 20, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  } else if (m === "open" || m === "grin" || m === "yawn") {
    const rw = m === "yawn" ? 40 : m === "grin" ? 70 : 46;
    const rh = m === "yawn" ? 54 : m === "grin" ? 40 : 30;
    g.fillStyle = "#3A1A1C";
    g.beginPath();
    if (m === "grin") {
      g.moveTo(cx - rw, cy - 12);
      g.quadraticCurveTo(cx, cy - 4, cx + rw, cy - 12);
      g.quadraticCurveTo(cx, cy + rh * 1.6, cx - rw, cy - 12);
    } else {
      g.ellipse(cx, cy + rh * 0.35, rw, rh, 0, 0, Math.PI * 2);
    }
    g.fill();
    if (m === "grin") {
      // teeth grid
      g.save();
      g.clip();
      g.fillStyle = "#FFFFFF";
      g.fillRect(cx - rw, cy - 14, rw * 2, 22);
      g.strokeStyle = "#121214";
      g.lineWidth = 3;
      for (let i = -3; i <= 3; i++) {
        g.beginPath();
        g.moveTo(cx + i * 16, cy - 14);
        g.lineTo(cx + i * 16, cy + 8);
        g.stroke();
      }
      g.restore();
      g.lineWidth = 10;
      g.strokeStyle = "#121214";
      g.beginPath();
      g.moveTo(cx - rw, cy - 12);
      g.quadraticCurveTo(cx, cy - 4, cx + rw, cy - 12);
      g.quadraticCurveTo(cx, cy + rh * 1.6, cx - rw, cy - 12);
      g.stroke();
    } else {
      if (m === "yawn") {
        g.fillStyle = "#E07A86";
        g.beginPath();
        g.ellipse(cx, cy + rh * 0.95, rw * 0.6, rh * 0.32, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.strokeStyle = "#121214";
      g.lineWidth = 10;
      g.beginPath();
      g.ellipse(cx, cy + rh * 0.35, rw, rh, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }
};

export const drawFace = (g: CanvasRenderingContext2D, look: Look, e: Expr) => {
  g.fillStyle = look.skin;
  g.fillRect(0, 0, FW, FW);
  if (look.silhouette && !e.glow) return; // faceless black silhouette
  const ex = EYE_DU * FW;
  const ey = EYE_V * FW;
  if (e.blush && !look.silhouette) {
    g.fillStyle = `rgba(240,120,130,${0.45 * e.blush})`;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.ellipse(FW / 2 + s * (ex + 26), ey + 82, 34, 18, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  if (look.eyeBags) {
    // L's insomnia: two soft grey arcs under each eye
    g.strokeStyle = "rgba(70,60,80,0.55)";
    g.lineCap = "round";
    for (const s of [-1, 1]) {
      for (const [dy, w] of [[74, 9], [88, 6]] as const) {
        g.lineWidth = w;
        g.beginPath();
        g.arc(FW / 2 + s * ex, ey + dy - 60, 52, Math.PI * 0.18, Math.PI * 0.82);
        g.stroke();
      }
    }
  }
  if (look.blankFace) {
    // SCP-096: no eyes, no mouth worth showing: two faint hollow shadows where the eyes would be, a long faint seam
    for (const sd of [-1, 1]) {
      const gr = g.createRadialGradient(FW / 2 + sd * ex, ey, 4, FW / 2 + sd * ex, ey, 46);
      gr.addColorStop(0, "rgba(40,30,30,0.55)");
      gr.addColorStop(1, "rgba(40,30,30,0)");
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(FW / 2 + sd * ex, ey, 46, 58, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = "rgba(60,40,40,0.25)";
    g.fillRect(FW / 2 - 70, MOUTH_V * FW, 140, 5);
    return;
  }
  if (!look.headWings) {
    const k = e.eyeScale ?? 1;
    for (const [cx, lid, sd] of [[FW / 2 - ex, e.lidR ?? 0, -1], [FW / 2 + ex, e.lidL ?? 0, 1]] as const) {
      g.save();
      if (k !== 1) {
        g.translate(cx, ey);
        g.scale(k, k);
        g.translate(-cx, -ey);
      }
      eye(g, cx, ey, lid, e, look, sd);
      g.restore();
    }
  }
  if (e.sweat) {
    // the reference's sweat drop: a blue teardrop with a white glint, high on the forehead beside the brow
    const x = FW / 2 + ex + RX + 34, y = ey - 48, r = 20 * (0.7 + 0.3 * e.sweat);
    g.fillStyle = `rgba(110,190,255,${0.95 * Math.min(1, e.sweat * 1.4)})`;
    g.strokeStyle = "rgba(30,70,140,0.9)";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(x, y - r * 1.9);
    g.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x, y + r);
    g.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.9);
    g.fill();
    g.stroke();
    g.fillStyle = "rgba(255,255,255,0.85)";
    g.beginPath();
    g.ellipse(x - r * 0.3, y - r * 0.1, r * 0.22, r * 0.35, 0, 0, Math.PI * 2);
    g.fill();
  }
  if (e.tears) {
    g.fillStyle = `rgba(120,190,255,${0.9 * e.tears})`;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.ellipse(FW / 2 + s * (ex + RX * 0.9), ey + 22, 9, 13, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  if (look.goatee) {
    // Heisenberg's goatee: a moustache over the mouth and a chin beard joined at the corners
    const cx = FW / 2;
    const my = MOUTH_V * FW;
    g.fillStyle = look.goatee;
    g.beginPath();
    g.ellipse(cx, my - 26, 64, 15, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(cx - 62, my - 20);
    g.quadraticCurveTo(cx - 70, my + 50, cx - 34, my + 92);
    g.quadraticCurveTo(cx, my + 112, cx + 34, my + 92);
    g.quadraticCurveTo(cx + 70, my + 50, cx + 62, my - 20);
    g.lineTo(cx + 44, my - 16);
    g.quadraticCurveTo(cx + 48, my + 40, cx, my + 62);
    g.quadraticCurveTo(cx - 48, my + 40, cx - 44, my - 16);
    g.closePath();
    g.fill();
  }
  if (look.moustache) {
    // a thin, neatly trimmed moustache: two tapered wings meeting under the nose
    const cx = FW / 2;
    const my = MOUTH_V * FW;
    g.fillStyle = look.moustache;
    for (const sd of [-1, 1]) {
      g.beginPath();
      g.moveTo(cx, my - 34);
      g.quadraticCurveTo(cx + sd * 40, my - 46, cx + sd * 78, my - 14);
      g.quadraticCurveTo(cx + sd * 40, my - 20, cx, my - 16);
      g.closePath();
      g.fill();
    }
  }
  if (!look.silhouette) mouth(g, e);
};

/** The follower's white mask with a painted red smiley (drips included). */
export const drawMask = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#F4F1EA";
  g.fillRect(0, 0, FW, FW);
  g.fillStyle = "#B3171F";
  g.strokeStyle = "#B3171F";
  g.lineCap = "round";
  for (const s of [-1, 1]) {
    g.beginPath();
    g.ellipse(FW / 2 + s * 80, 250, 18, 34, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.lineWidth = 18;
  g.beginPath();
  g.arc(FW / 2, 300, 110, Math.PI * 0.15, Math.PI * 0.85);
  g.stroke();
  // drips
  g.lineWidth = 9;
  for (const [x, l] of [[FW / 2 - 70, 40], [FW / 2 + 30, 58], [FW / 2 + 95, 30]] as const) {
    const y = 300 + Math.sqrt(Math.max(0, 110 * 110 - (x - FW / 2) ** 2));
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y + l);
    g.stroke();
    g.beginPath();
    g.arc(x, y + l, 7, 0, Math.PI * 2);
    g.fill();
  }
  // eye holes
  g.fillStyle = "#1A1A1C";
  for (const s of [-1, 1]) {
    g.beginPath();
    g.ellipse(FW / 2 + s * 92, 195, 26, 14, 0, 0, Math.PI * 2);
    g.fill();
  }
};

/** Doctor Doom's iron face plate: brushed silver, brow ridge, two eye slits, a nose ridge,
 *  a slotted mouth grille and rivets. The slits take the look's ironMask colour (dark for Doom,
 *  red for a Doombot; the 3D glow is added in Character.tsx). */
export const drawIronMask = (g: CanvasRenderingContext2D, look: Look) => {
  const grd = g.createLinearGradient(0, 0, FW, 0);
  grd.addColorStop(0, "#6E7680");
  grd.addColorStop(0.5, look.skin);
  grd.addColorStop(1, "#6E7680");
  g.fillStyle = grd;
  g.fillRect(0, 0, FW, FW);
  const ex = EYE_DU * FW;
  const ey = EYE_V * FW;
  // brow ridge
  g.fillStyle = "rgba(40,44,52,0.55)";
  g.beginPath();
  g.moveTo(FW / 2 - ex - 80, ey - 40);
  g.lineTo(FW / 2, ey - 18);
  g.lineTo(FW / 2 + ex + 80, ey - 40);
  g.lineTo(FW / 2 + ex + 80, ey - 62);
  g.lineTo(FW / 2, ey - 40);
  g.lineTo(FW / 2 - ex - 80, ey - 62);
  g.closePath();
  g.fill();
  // eye slits (slanted inward = stern)
  g.fillStyle = look.ironMask ?? "#101114";
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(FW / 2 + s * (ex - 52), ey - 6);
    g.lineTo(FW / 2 + s * (ex + 58), ey - 16);
    g.lineTo(FW / 2 + s * (ex + 58), ey + 4);
    g.lineTo(FW / 2 + s * (ex - 52), ey + 12);
    g.closePath();
    g.fill();
  }
  // nose ridge + cheek seams
  g.strokeStyle = "rgba(30,34,40,0.6)";
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(FW / 2, ey + 10);
  g.lineTo(FW / 2, ey + 118);
  g.stroke();
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(FW / 2 + s * 40, ey + 60);
    g.lineTo(FW / 2 + s * 150, ey + 150);
    g.stroke();
  }
  // mouth grille: horizontal slots
  g.fillStyle = "#1A1C20";
  for (let i = 0; i < 3; i++) {
    g.fillRect(FW / 2 - 70 + i * 8, ey + 150 + i * 16, 140 - i * 16, 8);
  }
  // rivets
  g.fillStyle = "#4A5058";
  for (const [x, y] of [[-150, -70], [150, -70], [-175, 70], [175, 70], [-120, 190], [120, 190]] as const) {
    g.beginPath();
    g.arc(FW / 2 + x, ey + y, 8, 0, Math.PI * 2);
    g.fill();
  }
};

/** Squid-Game-style guard mask: a black plate with one white symbol (circle, triangle or square). */
export const drawSymbolMask = (g: CanvasRenderingContext2D, shape: "circle" | "triangle" | "square") => {
  g.fillStyle = "#0E0E12";
  g.fillRect(0, 0, FW, FW);
  g.strokeStyle = "#F4F4F4";
  g.lineWidth = 26;
  const cx = FW / 2;
  const cy = EYE_V * FW + 30;
  g.beginPath();
  if (shape === "circle") g.arc(cx, cy, 95, 0, Math.PI * 2);
  if (shape === "triangle") {
    g.moveTo(cx, cy - 110);
    g.lineTo(cx + 115, cy + 85);
    g.lineTo(cx - 115, cy + 85);
    g.closePath();
  }
  if (shape === "square") g.rect(cx - 90, cy - 90, 180, 180);
  g.stroke();
};
