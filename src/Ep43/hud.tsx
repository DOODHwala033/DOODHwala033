import "@fontsource/anton/400.css";
import "@fontsource/montserrat/800.css";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { rand } from "../Ep42/physics";
import { FPS, WORDS } from "./timing";

const pop = (
  f: number,
  at: number,
  fps: number,
  stiffness = 320,
  damping = 13,
) =>
  f < at ? 0 : spring({ frame: f - at, fps, config: { stiffness, damping } });

// ---------------------------------------------------------------- timer
// top-right countdown with electric jitter on the digits
export const Timer: React.FC<{
  value: number;
  flash?: boolean;
  frozen?: boolean;
}> = ({ value, flash = false, frozen = false }) => {
  const f = useCurrentFrame();
  const jit = frozen ? 0 : rand(f * 3.1) > 0.85 ? (rand(f) - 0.5) * 6 : 0;
  const v = Math.max(0, value);
  const txt = `0:0${Math.floor(v)}.${Math.floor((v % 1) * 10)}`;
  const hund = frozen ? "0" : String(Math.floor((v * 100) % 10));
  const hot = flash && Math.floor(f / 3) % 2 === 0;
  return (
    <div
      style={{
        position: "absolute",
        top: 80,
        right: 40,
        padding: "8px 22px",
        borderRadius: 16,
        background: hot ? "rgba(220,30,40,0.92)" : "rgba(12,12,20,0.78)",
        border: `4px solid ${v <= 0.001 ? "#FF3B3B" : "#FFFFFF"}`,
        boxShadow: `0 0 30px ${v <= 0.001 ? "rgba(255,60,60,0.8)" : "rgba(120,220,255,0.5)"}`,
        transform: `translateX(${jit}px)`,
        fontFamily: "Anton",
        fontSize: 80,
        letterSpacing: 2,
        color: v <= 0.001 ? "#FF5A5A" : "#FFFFFF",
        lineHeight: 1,
      }}
    >
      {txt}
      <span style={{ fontSize: 44, opacity: 0.85 }}>{hund}</span>
    </div>
  );
};

// ---------------------------------------------------------------- on-screen lines
export const OnScreen: React.FC<{
  lines: { text: string; at: number; color?: string }[];
  y?: number;
}> = ({ lines, y = 210 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 36,
        right: 36,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        alignItems: "flex-start",
      }}
    >
      {lines.map((l, i) => {
        const s = pop(f, l.at, fps, 300, 15);
        if (s <= 0) return null;
        return (
          <div
            key={i}
            style={{
              transform: `translateX(${(1 - s) * -420}px)`,
              background: "rgba(14,14,22,0.82)",
              borderLeft: `10px solid ${l.color ?? "#FF4A4A"}`,
              padding: "8px 18px",
              fontFamily: "Montserrat",
              fontWeight: 800,
              fontSize: 32,
              color: "#FFFFFF",
              letterSpacing: 1,
              boxShadow: "0 8px 22px rgba(0,0,0,0.35)",
            }}
          >
            {l.text}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- karaoke captions
// word-level karaoke, bottom safe zone; ONE punch phrase per beat in red
type Page = {
  words: { w: string; s: number; e: number; punch: boolean }[];
  start: number;
};
const PUNCH: string[][] = [
  ["one", "second"],
  ["two", "hundred", "meters"],
  ["nothing", "is", "spared"],
  ["clash"],
  ["zero-point-two", "seconds"],
  ["one", "hundred", "twenty-five", "thousand", "square", "meters"],
  ["deadline"],
  ["vote", "a", "or", "b"],
];
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9-]/g, "");
const PAGES: Page[] = (() => {
  const pages: Page[] = [];
  let cur: Page | null = null;
  let len = 0;
  WORDS.forEach((wd, i) => {
    const scene = wd.scene;
    const pw = PUNCH[scene];
    // punch = the word is part of this beat's punch phrase (matched as a run)
    let punch = false;
    for (let k = 0; k < pw.length; k++) {
      const st = i - k;
      if (st < 0) continue;
      if (
        pw.every(
          (p, j) =>
            WORDS[st + j] &&
            norm(WORDS[st + j].w) === p &&
            WORDS[st + j].scene === scene,
        )
      )
        punch = true;
    }
    const brk = !cur || wd.lineStart || len + wd.w.length + 1 > 22;
    if (brk) {
      cur = { words: [], start: wd.s };
      pages.push(cur);
      len = 0;
    }
    cur!.words.push({ w: wd.w, s: wd.s, e: wd.e, punch });
    len += wd.w.length + 1;
  });
  return pages;
})();
export const Karaoke: React.FC<{
  offset: number;
  hideFrom?: number;
  hideTo?: number;
}> = ({ offset, hideFrom = Infinity, hideTo = -1 }) => {
  const f = useCurrentFrame();
  const g = f + offset; // global frame
  if (g >= hideFrom && g < hideTo) return null;
  const now = g / FPS;
  let pi = -1;
  for (let i = 0; i < PAGES.length; i++)
    if (PAGES[i].start <= now + 0.02) pi = i;
  if (pi < 0) return null;
  const page = PAGES[pi];
  const last = page.words[page.words.length - 1];
  const next = PAGES[pi + 1];
  if (now > last.e + 0.9 && (!next || now < next.start)) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: 1440,
        textAlign: "center",
        fontFamily: "Montserrat",
        fontWeight: 800,
        fontSize: 72,
        lineHeight: 1.12,
        textTransform: "uppercase",
        WebkitTextStroke: "9px #0B0B10",
        paintOrder: "stroke fill",
        textShadow: "0 6px 16px rgba(0,0,0,0.45)",
      }}
    >
      {page.words.map((w, i) => {
        const said = now >= w.s - 0.02;
        const active = said && now < w.e + 0.05;
        const color = w.punch
          ? "#FF3B3B"
          : said
            ? "#FFE14A"
            : "rgba(255,255,255,0.92)";
        return (
          <span
            key={i}
            style={{
              color,
              display: "inline-block",
              transform: `scale(${active ? 1.08 : 1})`,
              margin: "0 4px",
              fontSize: w.punch ? 82 : undefined,
            }}
          >
            {w.w.replace(/[—]/g, "")}
            {i < page.words.length - 1 ? "\u00a0" : ""}
          </span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- area counter (S6)
export const AreaCounter: React.FC<{
  from: number;
  spinAt: number;
  lockAt: number;
  unknownAt: number;
}> = ({ from, spinAt, lockAt, unknownAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < from) return null;
  const s = pop(f, from, fps, 260, 15);
  const k = interpolate(f, [spinAt, lockAt], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const v =
    Math.round((12500 + (125000 - 12500) * Math.pow(k, 0.7)) / 100) * 100;
  const locked = f >= lockAt;
  const thud = locked
    ? 1 + 0.08 * Math.exp(-(f - lockAt) * 0.3) * Math.cos((f - lockAt) * 0.8)
    : 1;
  return (
    <div
      style={{
        position: "absolute",
        top: 520,
        left: 0,
        right: 0,
        textAlign: "center",
        opacity: s,
        transform: `scale(${(0.7 + s * 0.3) * thud})`,
      }}
    >
      <div
        style={{
          fontFamily: "Montserrat",
          fontWeight: 800,
          fontSize: 30,
          letterSpacing: 4,
          color: "#FFFFFF",
          textShadow: "0 3px 10px rgba(0,0,0,0.6)",
        }}
      >
        AREA HIT AT ONCE
      </div>
      <div
        style={{
          display: "inline-block",
          marginTop: 8,
          padding: "6px 30px",
          background: "rgba(14,14,22,0.85)",
          border: `5px solid ${locked ? "#FF3B3B" : "#FFFFFF"}`,
          borderRadius: 18,
          fontFamily: "Anton",
          fontSize: 120,
          color: locked ? "#FF5A5A" : "#FFFFFF",
          lineHeight: 1.05,
        }}
      >
        ≈{v.toLocaleString("en-US")} m²
      </div>
      <div
        style={{
          marginTop: 16,
          display: "inline-block",
          background: "rgba(14,14,22,0.85)",
          padding: "6px 22px",
          borderRadius: 12,
          fontFamily: "Montserrat",
          fontWeight: 800,
          fontSize: 36,
          color: f >= unknownAt ? "#FFD02A" : "#B8C0D0",
          marginLeft: 20,
        }}
      >
        SLASH RATE:{" "}
        {f >= unknownAt
          ? "UNKNOWN ?"
          : `${Math.floor(rand(Math.floor(f / 2)) * 900 + 100)}/s`}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- vote card (S8)
export const VoteCard: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const d = f - at;
  const sc = d < 4 ? 1.1 - (d / 4) * 0.1 + (d === 0 ? 0.2 : 0) : 1;
  return (
    <div
      style={{
        position: "absolute",
        top: 960,
        left: "50%",
        transform: `translate(-50%,-50%) scale(${sc})`,
      }}
    >
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: 28,
          padding: "22px 54px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.55)",
          border: "8px solid #121218",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: "Anton",
            fontSize: 128,
            lineHeight: 1,
            color: "#121218",
            letterSpacing: 2,
          }}
        >
          VOTE <span style={{ color: "#2A7BFF" }}>A</span> OR{" "}
          <span style={{ color: "#E8262E" }}>B</span>
        </div>
      </div>
    </div>
  );
};
export const HalfLabel: React.FC<{
  letter: string;
  text: string;
  color: string;
  top: number;
  at: number;
}> = ({ letter, text, color, top, at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, at, fps, 300, 14);
  if (s <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 40,
        right: 40,
        display: "flex",
        alignItems: "center",
        gap: 18,
        transform: `scale(${0.7 + s * 0.3})`,
        transformOrigin: "left center",
        opacity: s,
      }}
    >
      <div
        style={{
          width: 110,
          height: 110,
          borderRadius: 24,
          background: color,
          display: "grid",
          placeItems: "center",
          fontFamily: "Anton",
          fontSize: 86,
          color: "#FFFFFF",
          boxShadow: `0 0 30px ${color}`,
        }}
      >
        {letter}
      </div>
      <div
        style={{
          fontFamily: "Anton",
          fontSize: 64,
          color: "#FFFFFF",
          WebkitTextStroke: "7px #0B0B10",
          paintOrder: "stroke fill",
          lineHeight: 1.0,
        }}
      >
        {text}
      </div>
    </div>
  );
};
