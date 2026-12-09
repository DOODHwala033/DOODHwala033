// Procedural surface textures (colour map + bump map) for detailed sets. Deterministic (seeded), drawn once per
// mount into canvases; the bump map is a grayscale height field drawn from the same layout (grout/mortar/seams are
// low, tiles/blocks/planks are high, pits and scratches are dents), so every surface catches light with real relief.
import { useMemo } from "react";
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

export type Surface = "cinder" | "lino" | "terrazzo" | "wood" | "subway" | "ceiling" | "carpet" | "stucco" | "drywall" | "concrete"
  // EP55: Wayne Manor, the cave, the gala
  | "parquet" | "panel" | "damask" | "rock" | "grate" | "marble" | "books" | "brick"
  // EP56: the plaza and the stone bridge
  | "cobble" | "stoneblock"
  // EP57: the containment site
  | "steelplate" | "hazard";
const H = (x: number) => {
  const v = Math.sin(x * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
type Ctx = CanvasRenderingContext2D;
const speckle = (g: Ctx, n: number, S: number, col: (i: number) => string, size = 2, seed = 1) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = col(i);
    g.fillRect(H(i * 3.1 + seed) * S, H(i * 7.7 + seed) * S, size * (0.5 + H(i + seed)), size * (0.5 + H(i * 1.3 + seed)));
  }
};
const DRAW: Record<Surface, { size: number; draw: (g: Ctx, b: Ctx, S: number, tint: string) => void }> = {
  cinder: {
    size: 512,
    draw: (g, b, S, tint) => {
      g.fillStyle = tint;
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#C0C0C0";
      b.fillRect(0, 0, S, S);
      const bw = S / 2;
      const bh = S / 4;
      for (let r = 0; r < 4; r++)
        for (let c = -1; c < 3; c++) {
          const x = c * bw + (r % 2) * (bw / 2);
          const y = r * bh;
          g.fillStyle = `rgba(0,0,0,${0.02 + H(r * 9 + c) * 0.05})`;
          g.fillRect(x + 4, y + 4, bw - 8, bh - 8);
          // mortar joints (recessed)
          g.fillStyle = "rgba(60,60,55,0.45)";
          g.fillRect(x, y, bw, 5);
          g.fillRect(x, y, 5, bh);
          b.fillStyle = "#606060";
          b.fillRect(x, y, bw, 6);
          b.fillRect(x, y, 6, bh);
        }
      // pores + pits in the paint
      speckle(g, 2600, S, (i) => `rgba(0,0,0,${0.05 + H(i) * 0.12})`, 2.4);
      speckle(b, 2600, S, () => "#8A8A8A", 2.4);
      // water stain streaks + scuffs low on the wall
      for (let k = 0; k < 5; k++) {
        const x = H(k * 31) * S;
        const grd = g.createLinearGradient(x, 0, x, S);
        grd.addColorStop(0, "rgba(90,80,60,0.0)");
        grd.addColorStop(1, "rgba(90,80,60,0.10)");
        g.fillStyle = grd;
        g.fillRect(x, 0, 18 + H(k) * 30, S);
      }
    },
  },
  lino: {
    size: 512,
    draw: (g, b, S, tint) => {
      const n = 4;
      const t = S / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          g.fillStyle = (i + j) % 2 ? tint : "#8C8A82";
          g.fillRect(i * t, j * t, t, t);
          b.fillStyle = "#B0B0B0";
          b.fillRect(i * t, j * t, t, t);
        }
      speckle(g, 5000, S, (i) => (H(i) > 0.5 ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.16)"), 2);
      // seams
      g.strokeStyle = "rgba(40,38,34,0.55)";
      b.strokeStyle = "#5A5A5A";
      g.lineWidth = b.lineWidth = 2;
      for (let i = 0; i <= n; i++) {
        g.beginPath(); g.moveTo(i * t, 0); g.lineTo(i * t, S); g.stroke();
        g.beginPath(); g.moveTo(0, i * t); g.lineTo(S, i * t); g.stroke();
        b.beginPath(); b.moveTo(i * t, 0); b.lineTo(i * t, S); b.stroke();
        b.beginPath(); b.moveTo(0, i * t); b.lineTo(S, i * t); b.stroke();
      }
      // a dull walked-in wear path + black scuff marks
      const wg = g.createRadialGradient(S * 0.5, S * 0.5, 10, S * 0.5, S * 0.5, S * 0.55);
      wg.addColorStop(0, "rgba(255,255,255,0.08)");
      wg.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = wg;
      g.fillRect(0, 0, S, S);
      g.strokeStyle = "rgba(20,20,20,0.35)";
      g.lineWidth = 3;
      for (let k = 0; k < 14; k++) {
        const x = H(k * 5) * S;
        const y = H(k * 9) * S;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + 20, y + 6, x + 30 + H(k) * 30, y + H(k + 2) * 12);
        g.stroke();
      }
    },
  },
  terrazzo: {
    size: 512,
    draw: (g, b, S, tint) => {
      g.fillStyle = tint;
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#A0A0A0";
      b.fillRect(0, 0, S, S);
      const cols = ["#9AA4A8", "#6A7478", "#C8CCC4", "#B8A890", "#4A5458", "#E8E4DA"];
      for (let i = 0; i < 1800; i++) {
        g.fillStyle = cols[i % cols.length];
        g.beginPath();
        const x = H(i) * S;
        const y = H(i + 0.5) * S;
        const r = 1.5 + H(i * 1.7) * 5;
        g.moveTo(x + r, y);
        for (let k = 1; k < 6; k++) g.lineTo(x + Math.cos(k * 1.26) * r * (0.6 + H(i + k) * 0.6), y + Math.sin(k * 1.26) * r * (0.6 + H(i + k) * 0.6));
        g.fill();
      }
      // brass divider strips
      g.fillStyle = "rgba(170,140,70,0.7)";
      g.fillRect(0, 0, S, 3);
      g.fillRect(0, 0, 3, S);
      b.fillStyle = "#D0D0D0";
      b.fillRect(0, 0, S, 3);
      b.fillRect(0, 0, 3, S);
    },
  },
  wood: {
    size: 512,
    draw: (g, b, S, tint) => {
      const rows = 6;
      const ph = S / rows;
      for (let r = 0; r < rows; r++) {
        let x = -H(r) * S * 0.6;
        while (x < S) {
          const L = S * (0.45 + H(r * 13 + x) * 0.5);
          const shade = 0.82 + H(r * 7 + x * 0.01) * 0.3;
          g.fillStyle = tint;
          g.globalAlpha = 1;
          g.fillRect(x, r * ph, L, ph);
          g.fillStyle = `rgba(0,0,0,${1 - shade})`;
          g.fillRect(x, r * ph, L, ph);
          // grain
          g.strokeStyle = "rgba(60,36,20,0.25)";
          g.lineWidth = 1.2;
          for (let k = 0; k < 9; k++) {
            g.beginPath();
            const y0 = r * ph + (k + 0.5) * (ph / 9);
            g.moveTo(x, y0);
            for (let s = 0; s <= 10; s++) g.lineTo(x + (L * s) / 10, y0 + Math.sin(s * 0.9 + k + r) * 2.2);
            g.stroke();
          }
          // a knot sometimes
          if (H(r * 3 + x) > 0.7) {
            g.fillStyle = "rgba(60,34,18,0.45)";
            g.beginPath();
            g.ellipse(x + L * 0.5, r * ph + ph * 0.5, 9, 5, 0, 0, Math.PI * 2);
            g.fill();
          }
          // seams (recessed)
          g.fillStyle = "rgba(30,18,10,0.7)";
          g.fillRect(x, r * ph, 3, ph);
          b.fillStyle = "#B8B8B8";
          b.fillRect(x, r * ph, L, ph);
          b.fillStyle = "#505050";
          b.fillRect(x, r * ph, 3, ph);
          x += L;
        }
        g.fillStyle = "rgba(30,18,10,0.7)";
        g.fillRect(0, r * ph, S, 2);
        b.fillStyle = "#505050";
        b.fillRect(0, r * ph, S, 3);
      }
    },
  },
  subway: {
    size: 512,
    draw: (g, b, S, tint) => {
      g.fillStyle = "#B8B8B0";
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#505050";
      b.fillRect(0, 0, S, S);
      const tw = S / 4;
      const th = S / 8;
      for (let r = 0; r < 8; r++)
        for (let c = -1; c < 5; c++) {
          const x = c * tw + (r % 2) * (tw / 2) + 3;
          const y = r * th + 3;
          const grd = g.createLinearGradient(x, y, x, y + th - 6);
          grd.addColorStop(0, "#FFFFFF");
          grd.addColorStop(1, tint);
          g.fillStyle = grd;
          g.fillRect(x, y, tw - 6, th - 6);
          b.fillStyle = "#E0E0E0";
          b.fillRect(x + 2, y + 2, tw - 10, th - 10);
        }
    },
  },
  ceiling: {
    size: 256,
    draw: (g, b, S, tint) => {
      g.fillStyle = tint;
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#B0B0B0";
      b.fillRect(0, 0, S, S);
      speckle(g, 1400, S, () => "rgba(70,70,64,0.4)", 2.2);
      speckle(b, 1400, S, () => "#707070", 2.2);
      g.fillStyle = "#C8C8C2";
      g.fillRect(0, 0, S, 5);
      g.fillRect(0, 0, 5, S);
      b.fillStyle = "#E8E8E8";
      b.fillRect(0, 0, S, 6);
      b.fillRect(0, 0, 6, S);
    },
  },
  carpet: {
    size: 256,
    draw: (g, b, S, tint) => {
      g.fillStyle = tint;
      g.fillRect(0, 0, S, S);
      speckle(g, 9000, S, (i) => (H(i) > 0.5 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.1)"), 1.4);
      b.fillStyle = "#909090";
      b.fillRect(0, 0, S, S);
      speckle(b, 9000, S, (i) => (H(i) > 0.5 ? "#A8A8A8" : "#787878"), 1.4);
      // faint loop-pile pattern
      g.strokeStyle = "rgba(0,0,0,0.05)";
      for (let i = 0; i < S; i += 16) {
        g.beginPath(); g.moveTo(0, i); g.lineTo(S, i + 8); g.stroke();
      }
    },
  },
  stucco: {
    size: 512,
    draw: (g, b, S, tint) => {
      g.fillStyle = tint;
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#909090";
      b.fillRect(0, 0, S, S);
      for (let i = 0; i < 4000; i++) {
        const x = H(i) * S;
        const y = H(i + 0.3) * S;
        const r = 2 + H(i * 2.1) * 7;
        g.fillStyle = `rgba(${H(i) > 0.5 ? "255,255,255" : "0,0,0"},${0.04 + H(i * 1.1) * 0.06})`;
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
        b.fillStyle = H(i) > 0.5 ? "#B0B0B0" : "#707070";
        b.beginPath(); b.arc(x, y, r, 0, Math.PI * 2); b.fill();
      }
    },
  },
  drywall: {
    size: 256,
    draw: (g, b, S, tint) => {
      g.fillStyle = tint;
      g.fillRect(0, 0, S, S);
      speckle(g, 2500, S, (i) => `rgba(${H(i) > 0.5 ? "255,255,255" : "0,0,0"},0.035)`, 3);
      b.fillStyle = "#A0A0A0";
      b.fillRect(0, 0, S, S);
      speckle(b, 2500, S, (i) => (H(i) > 0.5 ? "#A8A8A8" : "#989898"), 3);
    },
  },
  concrete: {
    size: 512,
    draw: (g, b, S, tint) => {
      g.fillStyle = tint;
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#909090";
      b.fillRect(0, 0, S, S);
      speckle(g, 5000, S, (i) => `rgba(${H(i) > 0.5 ? "255,255,255" : "0,0,0"},${0.05 + H(i) * 0.07})`, 2.5);
      speckle(b, 5000, S, (i) => (H(i) > 0.5 ? "#A0A0A0" : "#808080"), 2.5);
      // expansion joint + wet patches
      g.fillStyle = "rgba(0,0,0,0.4)";
      g.fillRect(0, S / 2, S, 3);
      b.fillStyle = "#404040";
      b.fillRect(0, S / 2, S, 4);
      for (let k = 0; k < 6; k++) {
        const grd = g.createRadialGradient(H(k) * S, H(k + 1) * S, 4, H(k) * S, H(k + 1) * S, 60 + H(k + 2) * 60);
        grd.addColorStop(0, "rgba(0,0,0,0.18)");
        grd.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = grd;
        g.fillRect(0, 0, S, S);
      }
    },
  },
  // ---------------------------------------------------------------- EP55
  parquet: {
    // herringbone oak: blocks laid at 45° in alternating rows, varied tone + grain, dark joints, wax sheen
    size: 512,
    draw: (g, b, S, tint) => {
      g.fillStyle = tint;
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#B0B0B0";
      b.fillRect(0, 0, S, S);
      const L = S / 4;
      const W = L / 4;
      for (let i = -8; i < 16; i++)
        for (let j = -2; j < 10; j++) {
          for (const dir of [1, -1]) {
            g.save();
            b.save();
            const x = j * L * 0.7071 * 2 + (dir > 0 ? 0 : L * 0.7071);
            const y = i * W * 1.4142;
            for (const c of [g, b]) {
              c.translate(x, y);
              c.rotate((dir * Math.PI) / 4);
            }
            const tone = H(i * 13.1 + j * 7.3 + dir) * 0.22;
            g.fillStyle = `rgba(${dir > 0 ? "40,22,10" : "255,230,190"},${0.06 + tone * 0.5})`;
            g.fillRect(0, 0, L, W);
            for (let k = 0; k < 6; k++) {
              g.fillStyle = `rgba(30,15,5,${0.05 + H(i + j * 3 + k) * 0.08})`;
              g.fillRect(0, (k + H(i * 2 + k)) * (W / 6), L, 1.2);
            }
            g.strokeStyle = "rgba(20,10,4,0.55)";
            g.lineWidth = 1.6;
            g.strokeRect(0, 0, L, W);
            b.strokeStyle = "#5A5A5A";
            b.lineWidth = 2;
            b.strokeRect(0, 0, L, W);
            g.restore();
            b.restore();
          }
        }
    },
  },
  panel: {
    // raised oak wall panelling (wainscot): rails + stiles, each panel with a bevelled raised field and grain
    size: 512,
    draw: (g, b, S, tint) => {
      g.fillStyle = tint;
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#909090";
      b.fillRect(0, 0, S, S);
      for (let k = 0; k < 90; k++) {
        g.fillStyle = `rgba(20,10,4,${0.04 + H(k) * 0.06})`;
        g.fillRect(H(k * 3.3) * S, 0, 1 + H(k * 1.7) * 2, S);
      }
      const cols = 2;
      const rows = 2;
      const pw = S / cols;
      const ph = S / rows;
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const x = c * pw + 26;
          const y = r * ph + 26;
          const w = pw - 52;
          const h = ph - 52;
          // the bevel: light top/left, dark bottom/right
          g.fillStyle = "rgba(255,230,190,0.10)";
          g.fillRect(x, y, w, 10);
          g.fillRect(x, y, 10, h);
          g.fillStyle = "rgba(0,0,0,0.28)";
          g.fillRect(x, y + h - 10, w, 10);
          g.fillRect(x + w - 10, y, 10, h);
          g.fillStyle = `rgba(0,0,0,${0.04 + H(r * 5 + c) * 0.05})`;
          g.fillRect(x + 14, y + 14, w - 28, h - 28);
          b.fillStyle = "#6A6A6A";
          b.fillRect(x, y, w, h);
          b.fillStyle = "#D8D8D8";
          b.fillRect(x + 14, y + 14, w - 28, h - 28);
        }
    },
  },
  damask: {
    // flocked damask wallpaper: repeating medallions in a darker tone, fine vertical stripes, a little sheen
    size: 512,
    draw: (g, b, S, tint) => {
      g.fillStyle = tint;
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#A0A0A0";
      b.fillRect(0, 0, S, S);
      for (let x = 0; x < S; x += 8) {
        g.fillStyle = "rgba(0,0,0,0.04)";
        g.fillRect(x, 0, 2, S);
      }
      const motif = (cx: number, cy: number, sc: number) => {
        for (const c of [g, b]) {
          c.save();
          c.translate(cx, cy);
          c.scale(sc, sc);
          c.fillStyle = c === g ? "rgba(0,0,0,0.22)" : "#C8C8C8";
          c.beginPath();
          c.moveTo(0, -60);
          c.bezierCurveTo(34, -40, 40, -6, 16, 18);
          c.bezierCurveTo(30, 34, 22, 56, 0, 70);
          c.bezierCurveTo(-22, 56, -30, 34, -16, 18);
          c.bezierCurveTo(-40, -6, -34, -40, 0, -60);
          c.fill();
          for (const sd of [-1, 1]) {
            c.beginPath();
            c.ellipse(sd * 34, -8, 14, 26, sd * 0.5, 0, Math.PI * 2);
            c.fill();
          }
          c.restore();
        }
      };
      for (const [cx, cy] of [[128, 128], [384, 128], [0, 384], [256, 384], [512, 384], [128, 640 - 256]]) motif(cx, cy, 1.15);
    },
  },
  rock: {
    // wet cave rock: layered strata, fractured blocks, mineral streaks, damp dark patches + glints
    size: 512,
    draw: (g, b, S, tint) => {
      g.fillStyle = tint;
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#808080";
      b.fillRect(0, 0, S, S);
      for (let k = 0; k < 160; k++) {
        const x = H(k * 1.7) * S;
        const y = H(k * 2.9) * S;
        const w = 30 + H(k * 4.1) * 110;
        const h = 14 + H(k * 5.3) * 50;
        const v = H(k * 6.7);
        g.fillStyle = `rgba(${v > 0.5 ? "255,255,255" : "0,0,0"},${0.04 + H(k) * 0.09})`;
        g.beginPath();
        g.ellipse(x, y, w / 2, h / 2, (H(k * 8) - 0.5) * 0.6, 0, Math.PI * 2);
        g.fill();
        b.fillStyle = `rgb(${Math.round(90 + v * 120)},${Math.round(90 + v * 120)},${Math.round(90 + v * 120)})`;
        b.beginPath();
        b.ellipse(x, y, w / 2, h / 2, (H(k * 8) - 0.5) * 0.6, 0, Math.PI * 2);
        b.fill();
      }
      // cracks
      g.strokeStyle = "rgba(0,0,0,0.5)";
      b.strokeStyle = "#202020";
      for (let k = 0; k < 26; k++) {
        let x = H(k * 9.1) * S;
        let y = H(k * 3.7) * S;
        for (const c of [g, b]) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineWidth = 1.5 + H(k) * 2;
        }
        for (let st = 0; st < 6; st++) {
          x += (H(k * 11 + st) - 0.5) * 60;
          y += 10 + H(k * 13 + st) * 30;
          g.lineTo(x, y);
          b.lineTo(x, y);
        }
        g.stroke();
        b.stroke();
      }
      // wet streaks running down
      for (let k = 0; k < 12; k++) {
        const x = H(k * 21) * S;
        const grd = g.createLinearGradient(x, 0, x, S);
        grd.addColorStop(0, "rgba(0,0,0,0.25)");
        grd.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = grd;
        g.fillRect(x, 0, 6 + H(k) * 14, S);
      }
      speckle(g, 900, S, (i) => `rgba(200,220,255,${0.15 + H(i) * 0.3})`, 1.4, 7);
    },
  },
  grate: {
    // steel bar grating over a dark pit: bearing bars + cross rods, worn bright edges
    size: 256,
    draw: (g, b, S, tint) => {
      g.fillStyle = "#050607";
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#101010";
      b.fillRect(0, 0, S, S);
      for (let x = 0; x < S; x += 16) {
        g.fillStyle = tint;
        g.fillRect(x, 0, 6, S);
        g.fillStyle = "rgba(255,255,255,0.18)";
        g.fillRect(x, 0, 1.5, S);
        b.fillStyle = "#E0E0E0";
        b.fillRect(x, 0, 6, S);
      }
      for (let y = 0; y < S; y += 64) {
        g.fillStyle = tint;
        g.fillRect(0, y, S, 5);
        b.fillStyle = "#C0C0C0";
        b.fillRect(0, y, S, 5);
      }
    },
  },
  marble: {
    // polished marble slabs: soft clouding + veins, thin grout lines between slabs
    size: 512,
    draw: (g, b, S, tint) => {
      g.fillStyle = tint;
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#C8C8C8";
      b.fillRect(0, 0, S, S);
      for (let k = 0; k < 40; k++) {
        const grd = g.createRadialGradient(H(k) * S, H(k * 2) * S, 0, H(k) * S, H(k * 2) * S, 60 + H(k * 3) * 120);
        grd.addColorStop(0, `rgba(${H(k * 5) > 0.5 ? "255,255,255" : "90,90,100"},0.12)`);
        grd.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = grd;
        g.fillRect(0, 0, S, S);
      }
      for (let k = 0; k < 14; k++) {
        g.strokeStyle = `rgba(60,60,72,${0.18 + H(k) * 0.3})`;
        g.lineWidth = 0.8 + H(k * 2) * 2.2;
        g.beginPath();
        let x = H(k * 7) * S;
        let y = 0;
        g.moveTo(x, y);
        while (y < S) {
          x += (H(k * 17 + y) - 0.5) * 50;
          y += 18 + H(k + y) * 30;
          g.lineTo(x, y);
        }
        g.stroke();
      }
      g.fillStyle = "rgba(40,40,46,0.4)";
      b.fillStyle = "#808080";
      for (const c of [g, b]) {
        c.fillRect(0, 0, S, 2);
        c.fillRect(0, 0, 2, S);
      }
    },
  },
  books: {
    // shelved book spines: varied heights, widths and leather/cloth colours, gilt bands, gaps + leaning books
    size: 512,
    draw: (g, b, S, tint) => {
      g.fillStyle = "#120C08";
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#202020";
      b.fillRect(0, 0, S, S);
      const pal = ["#5A1E1A", "#2A3A2A", "#3A2A1A", "#1E2A44", "#6A4A22", "#4A1A2A", "#2A2A2E", tint];
      const rows = 4;
      const rh = S / rows;
      for (let r = 0; r < rows; r++) {
        let x = 4;
        let k = r * 100;
        while (x < S - 8) {
          const w = 10 + H(k * 1.3) * 18;
          const h = rh * (0.62 + H(k * 2.1) * 0.3);
          const y = r * rh + rh - 8 - h;
          if (H(k * 5.7) > 0.93) {
            x += 14;
            k++;
            continue;
          }
          g.fillStyle = pal[Math.floor(H(k * 3.9) * pal.length)];
          g.fillRect(x, y, w - 1.5, h);
          g.fillStyle = "rgba(255,255,255,0.08)";
          g.fillRect(x + 1, y, 2, h);
          g.fillStyle = "rgba(220,180,90,0.55)";
          g.fillRect(x, y + h * 0.12, w - 1.5, 2);
          g.fillRect(x, y + h * 0.82, w - 1.5, 2);
          b.fillStyle = "#B0B0B0";
          b.fillRect(x, y, w - 1.5, h);
          x += w;
          k++;
        }
        // the shelf board
        g.fillStyle = "#2A1A0E";
        g.fillRect(0, r * rh + rh - 8, S, 8);
        b.fillStyle = "#E0E0E0";
        b.fillRect(0, r * rh + rh - 8, S, 8);
      }
    },
  },
  brick: {
    // old fireplace brick: running bond, sooty top, varied fired colours, recessed mortar
    size: 512,
    draw: (g, b, S, tint) => {
      g.fillStyle = "#3A3430";
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#404040";
      b.fillRect(0, 0, S, S);
      const bw = S / 4;
      const bh = S / 10;
      for (let r = 0; r < 10; r++)
        for (let c = -1; c < 5; c++) {
          const x = c * bw + (r % 2) * (bw / 2) + 3;
          const y = r * bh + 3;
          const v = H(r * 17 + c * 5);
          g.fillStyle = tint;
          g.fillRect(x, y, bw - 6, bh - 6);
          g.fillStyle = `rgba(${v > 0.5 ? "255,200,160" : "0,0,0"},${0.05 + v * 0.12})`;
          g.fillRect(x, y, bw - 6, bh - 6);
          b.fillStyle = "#C8C8C8";
          b.fillRect(x, y, bw - 6, bh - 6);
        }
      const soot = g.createLinearGradient(0, 0, 0, S);
      soot.addColorStop(0, "rgba(0,0,0,0.5)");
      soot.addColorStop(0.5, "rgba(0,0,0,0.1)");
      soot.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = soot;
      g.fillRect(0, 0, S, S);
      speckle(g, 1500, S, (i) => `rgba(0,0,0,${0.08 + H(i) * 0.15})`, 2, 3);
    },
  },
  cobble: {
    // wet cobblestones: rounded setts in staggered rows, dark gaps, a sheen on each crown, puddle patches
    size: 512,
    draw: (g, b, S, tint) => {
      g.fillStyle = "#1A1A1C";
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#202020";
      b.fillRect(0, 0, S, S);
      const rows = 10;
      const rh = S / rows;
      for (let r = 0; r < rows; r++) {
        let x = (r % 2) * rh * 0.5 - rh * 0.5;
        let k = r * 50;
        while (x < S + rh) {
          const w = rh * (0.8 + H(k) * 0.4);
          const cx = x + w / 2;
          const cy = r * rh + rh / 2;
          const v = H(k * 3.3);
          g.fillStyle = tint;
          g.beginPath();
          g.ellipse(cx, cy, w / 2 - 3, rh / 2 - 3, (H(k * 2) - 0.5) * 0.3, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = `rgba(${v > 0.5 ? "255,255,255" : "0,0,0"},${0.05 + v * 0.1})`;
          g.fill();
          const hl = g.createRadialGradient(cx - w * 0.12, cy - rh * 0.15, 1, cx, cy, w / 2);
          hl.addColorStop(0, "rgba(255,255,255,0.18)");
          hl.addColorStop(1, "rgba(255,255,255,0)");
          g.fillStyle = hl;
          g.fill();
          const bg = b.createRadialGradient(cx, cy, 1, cx, cy, w / 2);
          bg.addColorStop(0, "#E8E8E8");
          bg.addColorStop(1, "#606060");
          b.fillStyle = bg;
          b.beginPath();
          b.ellipse(cx, cy, w / 2 - 3, rh / 2 - 3, 0, 0, Math.PI * 2);
          b.fill();
          x += w;
          k++;
        }
      }
      for (let p = 0; p < 4; p++) {
        g.fillStyle = "rgba(20,24,30,0.35)";
        g.beginPath();
        g.ellipse(H(p * 7) * S, H(p * 9) * S, 40 + H(p) * 60, 18 + H(p * 2) * 30, 0, 0, Math.PI * 2);
        g.fill();
      }
    },
  },
  stoneblock: {
    // dressed stone blocks (bridge parapet + piers): large ashlar courses, chisel texture, moss in the joints
    size: 512,
    draw: (g, b, S, tint) => {
      g.fillStyle = "#2A2A26";
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#3A3A3A";
      b.fillRect(0, 0, S, S);
      const bh = S / 4;
      for (let r = 0; r < 4; r++) {
        let x = (r % 2) * -S * 0.18;
        let k = r * 20;
        while (x < S) {
          const w = S * (0.3 + H(k) * 0.2);
          g.fillStyle = tint;
          g.fillRect(x + 3, r * bh + 3, w - 6, bh - 6);
          g.fillStyle = `rgba(0,0,0,${0.05 + H(k * 3) * 0.12})`;
          g.fillRect(x + 3, r * bh + 3, w - 6, bh - 6);
          for (let i = 0; i < 40; i++) {
            g.fillStyle = `rgba(0,0,0,${0.06 + H(i + k) * 0.08})`;
            g.fillRect(x + 3 + H(i * 2 + k) * (w - 8), r * bh + 3 + H(i * 3 + k) * (bh - 8), 3, 1);
          }
          b.fillStyle = "#C8C8C8";
          b.fillRect(x + 3, r * bh + 3, w - 6, bh - 6);
          g.fillStyle = "rgba(60,80,40,0.35)";
          g.fillRect(x, r * bh + bh - 4, w * H(k * 5), 4);
          x += w;
          k++;
        }
      }
      speckle(g, 1500, S, (i) => `rgba(0,0,0,${0.06 + H(i) * 0.1})`, 2, 9);
    },
  },
  steelplate: {
    // riveted steel wall plates: big panels, raised seams, rivet rows, rust weeping from the rivets, scuffs
    size: 512,
    draw: (g, b, S, tint) => {
      g.fillStyle = tint;
      g.fillRect(0, 0, S, S);
      b.fillStyle = "#A0A0A0";
      b.fillRect(0, 0, S, S);
      for (let i = 0; i < 260; i++) {
        g.fillStyle = `rgba(${H(i) > 0.5 ? "255,255,255" : "0,0,0"},${0.02 + H(i * 3) * 0.05})`;
        g.fillRect(H(i * 1.7) * S, H(i * 2.9) * S, 40 + H(i * 5) * 120, 1 + H(i * 7) * 2);
      }
      const n = 2;
      const P = S / n;
      for (let r = 0; r < n; r++)
        for (let c = 0; c < n; c++) {
          const x = c * P;
          const y = r * P;
          g.fillStyle = "rgba(0,0,0,0.35)";
          g.fillRect(x, y, P, 4);
          g.fillRect(x, y, 4, P);
          g.fillStyle = "rgba(255,255,255,0.08)";
          g.fillRect(x + 4, y + 4, P - 4, 2);
          b.fillStyle = "#505050";
          b.fillRect(x, y, P, 5);
          b.fillRect(x, y, 5, P);
          for (let k = 0; k < 8; k++) {
            for (const [rx, ry] of [[x + 14 + k * (P - 28) / 7, y + 14], [x + 14, y + 14 + k * (P - 28) / 7]]) {
              g.fillStyle = "rgba(0,0,0,0.4)";
              g.beginPath();
              g.arc(rx, ry, 5, 0, Math.PI * 2);
              g.fill();
              g.fillStyle = "rgba(255,255,255,0.18)";
              g.beginPath();
              g.arc(rx - 1.5, ry - 1.5, 2.5, 0, Math.PI * 2);
              g.fill();
              const rg = g.createLinearGradient(rx, ry, rx, ry + 40 + H(rx + ry) * 60);
              rg.addColorStop(0, "rgba(120,60,20,0.35)");
              rg.addColorStop(1, "rgba(120,60,20,0)");
              g.fillStyle = rg;
              g.fillRect(rx - 2, ry, 4, 40 + H(rx + ry) * 60);
              b.fillStyle = "#F0F0F0";
              b.beginPath();
              b.arc(rx, ry, 5, 0, Math.PI * 2);
              b.fill();
            }
          }
        }
    },
  },
  hazard: {
    // painted hazard stripes (yellow/black at 45°), worn through to the concrete in patches
    size: 256,
    draw: (g, b, S, tint) => {
      g.fillStyle = tint;
      g.fillRect(0, 0, S, S);
      g.fillStyle = "#141414";
      for (let k = -S; k < S * 2; k += 64) {
        g.beginPath();
        g.moveTo(k, 0);
        g.lineTo(k + 32, 0);
        g.lineTo(k + 32 - S, S);
        g.lineTo(k - S, S);
        g.fill();
      }
      b.fillStyle = "#909090";
      b.fillRect(0, 0, S, S);
      for (let i = 0; i < 40; i++) {
        g.fillStyle = `rgba(120,118,110,${0.5 + H(i) * 0.4})`;
        g.beginPath();
        g.ellipse(H(i * 3) * S, H(i * 7) * S, 4 + H(i * 2) * 16, 2 + H(i * 5) * 8, H(i) * 3, 0, Math.PI * 2);
        g.fill();
      }
    },
  },
};

/** colour + bump textures for a surface, tiled `rep` times; tint sets the base colour */
export const useSurface = (kind: Surface, rep: [number, number], tint: string) =>
  useMemo(() => {
    const { size: S, draw } = DRAW[kind];
    const c = document.createElement("canvas");
    const bc = document.createElement("canvas");
    c.width = c.height = bc.width = bc.height = S;
    draw(c.getContext("2d")!, bc.getContext("2d")!, S, tint);
    const map = new CanvasTexture(c);
    map.colorSpace = SRGBColorSpace;
    const bump = new CanvasTexture(bc);
    for (const t of [map, bump]) {
      t.wrapS = t.wrapT = RepeatWrapping;
      t.repeat.set(rep[0], rep[1]);
      t.anisotropy = 8;
    }
    return { map, bump };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, tint]);

/** a canvas texture drawn by a function (screens, whiteboards, signs, photos) */
export const useCanvas = (w: number, h: number, draw: (g: Ctx) => void, key = "") =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d")!);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, key]);
