// Screen painters for LPS-EP02 (canvas UIs that change with the shot and its local frame).
type G = CanvasRenderingContext2D;
type Painter = (g: G, W: number, H: number) => void;
const RED = "#E0283A";
const MONO = "'DejaVu Sans Mono', monospace";
const SANS = "Inter, 'DejaVu Sans', sans-serif";

const typed = (text: string, lf: number, cps = 1.4) => text.slice(0, Math.max(0, Math.floor(lf * cps)));
const fp = (g: G, cx: number, cy: number, r: number, scan: number, col = "#9FE0FF") => {
  g.strokeStyle = col;
  g.lineWidth = 3;
  for (let i = 1; i < 9; i++) {
    g.beginPath();
    g.ellipse(cx, cy + i * 1.5, r * (i / 9), r * 1.3 * (i / 9), 0, Math.PI * (0.1 + (i % 3) * 0.05), Math.PI * (1.9 - (i % 2) * 0.1));
    g.stroke();
  }
  if (scan >= 0) {
    const y = cy - r * 1.3 + scan * r * 2.6;
    g.fillStyle = "rgba(120,220,255,0.35)";
    g.fillRect(cx - r * 1.2, y - 3, r * 2.4, 6);
  }
};

export const makeScreens = (shot: string, lf: number, len: number): Record<string, Painter> => {
  const k = Math.min(1, lf / Math.max(1, len));
  return {
    laptop: (g, W, H) => {
      if (shot === "E34") {
        g.fillStyle = "#FFFFFF";
        g.fillRect(0, 0, W, H);
        g.fillStyle = "#555";
        g.font = `600 22px ${SANS}`;
        g.fillText("partial_print.dat", 24, 40);
        g.fillStyle = "#999";
        g.font = `500 18px ${SANS}`;
        g.fillText(k > 0.3 ? "(empty file · 0 bytes)" : "", 24, 74);
        return;
      }
      if (shot === "E37") {
        g.fillStyle = "#EEF1F6";
        g.fillRect(0, 0, W, H);
        const x = W * 0.08 + (1 - Math.min(1, lf / 6)) * W;
        g.fillStyle = "#FFFFFF";
        g.fillRect(x, H * 0.12, W * 0.84, H * 0.76);
        g.fillStyle = "#E1B84A";
        g.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          const r = i % 2 ? 22 : 48;
          g.lineTo(x + 90 + r * Math.cos(a), H * 0.45 + r * Math.sin(a));
        }
        g.fill();
        g.fillStyle = "#111";
        g.fillRect(x + 170, H * 0.3, W * 0.42, 30);
        g.font = `800 20px ${SANS}`;
        g.fillText("SHERIFF", x + 170, H * 0.56);
        g.fillStyle = RED;
        g.font = `700 16px ${SANS}`;
        g.fillText("RED JOHN TASK FORCE", x + 170, H * 0.68);
        g.fillStyle = "#666";
        g.fillText("last login 23:58 · deleted 1 file", x + 170, H * 0.78);
        return;
      }
      g.fillStyle = "#0E1220";
      g.fillRect(0, 0, W, H);
      if (shot === "E16") {
        g.fillStyle = "#E8EEF8";
        g.font = `600 17px ${MONO}`;
        const memo = "TO: RED JOHN TASK FORCE\nRE: CASE #1\nPartial fingerprint recovered.\nDatabase match runs at 00:00.\n— L";
        typed(memo, lf, 3.2)
          .split("\n")
          .forEach((l, i) => g.fillText(l, 18, 34 + i * 30));
        return;
      }
      if (shot === "E33" || shot === "E36") {
        const on = shot === "E36" || Math.floor(lf / 4) % 2 === 0;
        g.fillStyle = on ? "#3A0A10" : "#1A0A10";
        g.fillRect(0, 0, W, H);
        g.fillStyle = RED;
        g.font = `800 30px ${SANS}`;
        g.fillText("⚠ FILE ACCESSED", 24, 60);
        g.font = `600 20px ${MONO}`;
        g.fillStyle = "#FFB0B8";
        g.fillText("case#1/partial_print.dat", 24, 100);
        g.fillText("23:58  DELETE  by: [task force acct]", 24, 132);
        if (shot === "E36") for (let i = 0; i < 4; i++) g.fillText(`23:5${8 - i}  ${["LOGIN", "OPEN", "DELETE", "LOGOUT"][i]}`, 24, 172 + i * 26);
        return;
      }
      g.font = `500 14px ${MONO}`;
      for (let i = 0; i < 12; i++) {
        g.fillStyle = i % 4 === 0 ? "#7FE0A0" : "#8EA4C8";
        g.fillText("case_" + ((i * 37 + Math.floor(lf / 3)) % 997) + "  prob " + (((i * 13) % 9) + 1) + "%", 14, 20 + i * 22);
      }
    },
    mon: (g, W, H) => {
      g.fillStyle = "#0C1626";
      g.fillRect(0, 0, W, H);
      g.strokeStyle = "#3E6AA8";
      g.lineWidth = 3;
      g.strokeRect(10, 10, W - 20, H - 20);
      g.fillStyle = "#6E9CFF";
      g.font = `700 26px ${SANS}`;
      g.fillText("RED JOHN · 10 YRS", 24, 52);
      for (let i = 0; i < 5; i++) {
        g.fillStyle = "rgba(110,156,255,0.35)";
        g.fillRect(24, 80 + i * 32, 60 + ((i * 53) % 180), 16);
      }
    },
    brief_laptop: (g, W, H) => {
      g.fillStyle = "#FFFFFF";
      g.fillRect(0, 0, W, H);
      g.fillStyle = "#111";
      g.font = `900 ${H * 0.72}px "DejaVu Serif", Georgia, serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("L", W / 2, H * 0.53);
      g.textAlign = "left";
      g.textBaseline = "alphabetic";
    },
    brief_screen: (g, W, H) => {
      g.fillStyle = "#0B1220";
      g.fillRect(0, 0, W, H);
      if (shot === "E17" || shot === "E18") {
        // centre column only (the shot frames the middle ~45% of this wide screen)
        g.textAlign = "center";
        fp(g, W / 2, H * 0.3, H * 0.16, shot === "E17" ? k : -1);
        g.fillStyle = RED;
        g.font = `800 24px ${SANS}`;
        g.fillText("PARTIAL PRINT", W / 2, H * 0.62);
        g.fillText("RECOVERED", W / 2, H * 0.72);
        g.fillStyle = "#DDE6F2";
        g.font = `600 14px ${SANS}`;
        g.fillText("RED JOHN · CASE #1", W / 2, H * 0.8);
        g.fillStyle = "#FFE45C";
        g.font = `800 20px ${MONO}`;
        g.fillText("MATCH 00:00", W / 2, H * 0.9);
        g.textAlign = "left";
        return;
      }
      g.fillStyle = "#6E9CFF";
      g.font = `800 34px ${SANS}`;
      g.fillText("RED JOHN TASK FORCE", 30, H * 0.5);
    },
    clock: (g, W, H) => {
      g.fillStyle = "#F4F1EA";
      g.beginPath();
      g.arc(W / 2, H / 2, W / 2 - 6, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#222";
      g.lineWidth = 8;
      g.stroke();
      g.lineCap = "round";
      const hand = (a: number, l: number, w: number, c = "#222") => {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(W / 2, H / 2);
        g.lineTo(W / 2 + Math.sin(a) * l, H / 2 - Math.cos(a) * l);
        g.stroke();
      };
      hand(Math.PI, W * 0.25, 12);
      hand(0, W * 0.36, 8);
      hand((Math.floor(lf / 30) * Math.PI) / 30 + 0.3, W * 0.4, 3, RED);
    },
    strings: (g, W, H) => {
      g.fillStyle = "#B08A5A";
      g.fillRect(0, 0, W, H);
      const cx = W / 2;
      const cy = H / 2;
      const pins: [number, number][] = [];
      for (let i = 0; i < 10; i++) {
        const x = W * (0.1 + (i % 5) * 0.2);
        const y = H * (i < 5 ? 0.22 : 0.78);
        pins.push([x, y]);
        g.fillStyle = "#F3EEDF";
        g.fillRect(x - 34, y - 42, 68, 84);
        g.fillStyle = "#9A8F80";
        g.beginPath();
        g.arc(x, y - 8, 16, 0, Math.PI * 2);
        g.fill();
        g.fillRect(x - 22, y + 10, 44, 24);
      }
      g.fillStyle = "#0B0B0D";
      g.beginPath();
      g.arc(cx, cy - 26, 26, 0, Math.PI * 2);
      g.fill();
      g.fillRect(cx - 34, cy, 68, 70);
      const n = shot === "E05" ? Math.floor(k * 14) : 10;
      g.strokeStyle = RED;
      g.lineWidth = 4;
      pins.slice(0, n).forEach(([x, y]) => {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(cx, cy);
        g.stroke();
      });
    },
    rj_phone: (g, W, H) => {
      const lit = shot === "E23" ? k > 0.35 : shot === "E24" || shot === "E25";
      g.fillStyle = lit ? "#1B2030" : "#050608";
      g.fillRect(0, 0, W, H);
      if (!lit) return;
      g.fillStyle = "#FFFFFF";
      g.font = `800 ${W * 0.13}px ${SANS}`;
      g.fillText("PRINT FOUND.", W * 0.08, H * 0.42);
      g.fillStyle = RED;
      g.fillText("MIDNIGHT.", W * 0.08, H * 0.55);
    },
    office: (g, W, H) => {
      g.fillStyle = "#0E1424";
      g.fillRect(0, 0, W, H);
      g.fillStyle = "#8EA8FF";
      g.font = `800 26px ${SANS}`;
      g.fillText("EVIDENCE SYSTEM", 28, 44);
      if (shot === "E31") {
        g.fillStyle = "#1C2440";
        g.fillRect(28, 80, W - 56, 40);
        g.fillRect(28, 140, W - 56, 40);
        g.fillStyle = "#DDE6F2";
        g.font = `600 20px ${MONO}`;
        g.fillText("user: ••••••••", 40, 107);
        g.fillText("pass: " + "*".repeat(Math.min(8, Math.floor(lf / 3))), 40, 167);
        return;
      }
      if (shot === "E32" || shot === "E30") {
        const gone = lf > len * 0.62;
        g.font = `600 19px ${MONO}`;
        ["case#1/", "  photos/", "  partial_print.dat", "  notes.txt"].forEach((l, i) => {
          if (i === 2 && gone) return;
          if (i === 2) {
            g.fillStyle = "rgba(224,40,58,0.35)";
            g.fillRect(28, 72 + i * 30, W - 56, 28);
          }
          g.fillStyle = "#DDE6F2";
          g.fillText(l, 36, 92 + i * 30);
        });
        if (lf > len * 0.3 && !gone) {
          g.fillStyle = "#F4F6FA";
          g.fillRect(W * 0.22, H * 0.48, W * 0.56, H * 0.34);
          g.fillStyle = RED;
          g.font = `800 24px ${SANS}`;
          g.fillText("DELETE?", W * 0.3, H * 0.62);
          g.fillStyle = "#333";
          g.font = `700 18px ${SANS}`;
          g.fillText("[ YES ]", W * 0.3, H * 0.74);
        }
        return;
      }
      if (shot === "E38") {
        g.fillStyle = RED;
        g.font = `800 30px ${SANS}`;
        g.fillText("ACCESS LOGGED", 28, H * 0.55);
      }
    },
    digiclock: (g, W, H) => {
      g.fillStyle = "#050505";
      g.fillRect(0, 0, W, H);
      g.fillStyle = "#FF3A3A";
      g.font = `700 ${H * 0.8}px ${MONO}`;
      g.textBaseline = "middle";
      const t = shot === "E30" ? (lf < len * 0.45 ? "11:57" : "11:58") : shot === "E31" || shot === "E32" ? "11:58" : "11:59";
      g.fillText(t, W * 0.06, H * 0.55);
      g.textBaseline = "alphabetic";
    },
  };
};
