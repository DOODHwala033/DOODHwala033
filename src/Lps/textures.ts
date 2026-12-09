// Procedural surface textures (colour map + bump map) for detailed sets. Deterministic (seeded), drawn once per
// mount into canvases; the bump map is a grayscale height field drawn from the same layout (grout/mortar/seams are
// low, tiles/blocks/planks are high, pits and scratches are dents), so every surface catches light with real relief.
import { useMemo } from "react";
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

export type Surface = "cinder" | "lino" | "terrazzo" | "wood" | "subway" | "ceiling" | "carpet" | "stucco" | "drywall" | "concrete";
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
