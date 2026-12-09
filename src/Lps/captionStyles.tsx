// Caption styles for the narrated shorts. One component, seven looks; every look is a pure function of the frame.
//  classic  — the channel's yellow 1–3 word captions (Montserrat, thick black stroke)
//  pop      — WORD POP: white caps, the word being said sits in a coloured box and pops in (keyword = its colour)
//  cinema   — CINEMA: slim Bebas Neue lower third, no stroke, soft shadow, a progress hairline (documentary)
//  comic    — COMIC PUNCH: Bangers, keywords colour-coded, chunks tilt and spring in with an offset shadow
//  hud      — TECH HUD: Space Mono typewriter in a bracketed panel with a blinking cursor (fits tech characters)
//  karaoke  — KARAOKE: the whole phrase is on screen; each word fills with colour as it is spoken
//  impact   — BIG IMPACT: one giant Anton word at a time, punch-scaled, keywords coloured (fast-cut energy)
import "@fontsource/montserrat/800.css";
import "@fontsource/bebas-neue/400.css";
import "@fontsource/bangers/400.css";
import "@fontsource/space-mono/700.css";
import "@fontsource/anton/400.css";

export type CaptionStyle = "classic" | "pop" | "cinema" | "comic" | "hud" | "karaoke" | "impact";
/** The channel's caption style (chosen by the user after EP53): WORD POP. Use it for every new episode. */
export const DEFAULT_CAPTION_STYLE: CaptionStyle = "pop";
export const CAPTION_STYLES: { id: CaptionStyle; name: string; idea: string }[] = [
  { id: "classic", name: "CLASSIC YELLOW", idea: "The channel look: 1–3 yellow words, thick stroke." },
  { id: "pop", name: "WORD POP", idea: "White caps; the spoken word pops in a coloured box (keyword = character colour)." },
  { id: "cinema", name: "CINEMA", idea: "Slim documentary lower third; calm, premium, lets the picture breathe." },
  { id: "comic", name: "COMIC PUNCH", idea: "Bangers font, colour-coded keywords, tilted spring pop-ins: anime/versus energy." },
  { id: "hud", name: "TECH HUD", idea: "Typewriter monospace in a bracketed panel with a cursor: tech and villain-genius beats." },
  { id: "karaoke", name: "KARAOKE", idea: "Whole phrase visible; each word fills as it's spoken: easy to follow, great for retention." },
  { id: "impact", name: "BIG IMPACT", idea: "One giant word at a time, punch-scaled: maximum energy for fast action." },
];

type Word = { w: string; s: number; e: number };
type Chunk = { words: Word[]; from: number; to: number };
const PER: Record<CaptionStyle, number> = { classic: 3, pop: 3, cinema: 4, comic: 3, hud: 5, karaoke: 6, impact: 1 };
const chunksCache = new Map<string, Chunk[]>();
const chunk = (words: Word[], per: number, key: string): Chunk[] => {
  const ck = `${key}:${per}`;
  const hit = chunksCache.get(ck);
  if (hit) return hit;
  const out: Chunk[] = [];
  let cur: Chunk | null = null;
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const brk = !cur || cur.words.length >= per || /[,.:?!]$/.test(prev?.w ?? "") || w.s - (prev?.e ?? 0) > 0.25;
    if (brk) {
      cur = { words: [], from: w.s - 0.03, to: 0 };
      out.push(cur);
    }
    cur!.words.push({ ...w, w: w.w.replace(/[,.:;!?]+$/, "") });
  });
  out.forEach((c, i) => (c.to = i + 1 < out.length ? out[i + 1].from : words[words.length - 1].e + 0.4));
  chunksCache.set(ck, out);
  return out;
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const springPop = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2));
const hash = (x: number) => {
  const v = Math.sin(x * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

export const StyledCaption: React.FC<{
  style: CaptionStyle;
  words: Word[];
  f: number;
  fps: number;
  w: number;
  h: number;
  keywords?: Record<string, string>; // lowercase word -> colour
  accent?: string;
  hookY?: number;
}> = ({ style, words, f, fps, w, h, keywords = {}, accent = "#B3171F" }) => {
  const t = f / fps;
  const chunks = chunk(words, PER[style], `${words.length}:${words[0]?.s}`);
  let ci = chunks.findIndex((c) => t >= c.from && t < c.to);
  if (ci < 0) return null;
  let c = chunks[ci];
  let shown = c.words.filter((x) => x.s <= t + 0.02);
  if (!shown.length && ci > 0) {
    ci -= 1;
    c = chunks[ci];
    shown = c.words;
  }
  if (!shown.length) return null;
  const last = shown[shown.length - 1];
  const age = (x: Word) => (t - x.s) * fps; // frames since the word landed
  const kw = (x: Word) => keywords[x.w.toLowerCase()];
  const stroke = (px: number, col = "#000"): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${col}`, paintOrder: "stroke fill" });

  if (style === "classic") {
    const pop = Math.min(1, (age(last) + 1) / 4);
    return (
      <div style={{ position: "absolute", left: 30, right: 30, top: 0.65 * h, textAlign: "center" }}>
        <span style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 88, lineHeight: 1.05, color: "#FFE45C", ...stroke(13), textShadow: "0 6px 16px rgba(0,0,0,0.45)", display: "inline-block", transform: `scale(${0.9 + 0.1 * pop})` }}>
          {shown.map((x) => x.w.toLowerCase()).join(" ")}
        </span>
      </div>
    );
  }
  if (style === "pop") {
    return (
      <div style={{ position: "absolute", left: 40, right: 40, top: 0.64 * h, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 18px" }}>
        {shown.map((x, i) => {
          const live = x === last;
          const k = springPop(clamp01((age(x) + 1) / 5));
          const col = kw(x) ?? accent;
          return (
            <span key={i} style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 84, lineHeight: 1.1, textTransform: "uppercase", color: "#FFFFFF", ...stroke(live ? 0 : 10), padding: live ? "0 16px" : "0 2px", borderRadius: 16, background: live ? col : "transparent", boxShadow: live ? "0 8px 0 rgba(0,0,0,0.35)" : undefined, display: "inline-block", transform: `scale(${k}) rotate(${live ? -2 : 0}deg)`, textShadow: live ? "none" : "0 6px 14px rgba(0,0,0,0.5)" }}>
              {x.w}
            </span>
          );
        })}
      </div>
    );
  }
  if (style === "cinema") {
    const prog = clamp01((t - c.from) / Math.max(0.2, c.to - c.from));
    return (
      <div style={{ position: "absolute", left: 0, right: 0, top: 0.79 * h, textAlign: "center" }}>
        <div style={{ fontFamily: "Bebas Neue", fontSize: 96, letterSpacing: 6, color: "#F4F2EC", textShadow: "0 3px 18px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)", textTransform: "uppercase" }}>
          {shown.map((x, i) => (
            <span key={i} style={{ opacity: clamp01((age(x) + 1) / 4), color: kw(x) ?? "#F4F2EC", marginRight: 18 }}>
              {x.w}
            </span>
          ))}
        </div>
        <div style={{ margin: "6px auto 0", width: w * 0.32, height: 4, background: "rgba(255,255,255,0.25)" }}>
          <div style={{ width: `${prog * 100}%`, height: "100%", background: accent }} />
        </div>
      </div>
    );
  }
  if (style === "comic") {
    const rot = (hash(ci + 3) - 0.5) * 7;
    return (
      <div style={{ position: "absolute", left: 30, right: 30, top: 0.62 * h, textAlign: "center", transform: `rotate(${rot}deg)` }}>
        {shown.map((x, i) => {
          const k = springPop(clamp01((age(x) + 1) / 6));
          return (
            <span key={i} style={{ fontFamily: "Bangers", fontSize: 112, letterSpacing: 3, lineHeight: 1.05, color: kw(x) ?? "#FFFFFF", ...stroke(11), textShadow: "7px 7px 0 #000", display: "inline-block", margin: "0 12px", transform: `scale(${k}) translateY(${(1 - k) * 30}px)` }}>
              {x.w.toUpperCase()}
            </span>
          );
        })}
      </div>
    );
  }
  if (style === "hud") {
    const text = shown.map((x) => {
      const n = Math.floor(clamp01((t - x.s) / Math.max(0.06, x.e - x.s)) * x.w.length);
      return x === last ? x.w.slice(0, Math.max(1, n)) : x.w;
    });
    const cursor = Math.floor(f / 8) % 2 === 0;
    const br = (pos: React.CSSProperties): React.CSSProperties => ({ position: "absolute", width: 34, height: 34, borderColor: "#7CFF9A", borderStyle: "solid", borderWidth: 0, ...pos });
    return (
      <div style={{ position: "absolute", left: w * 0.08, right: w * 0.08, top: 0.66 * h, padding: "22px 30px", background: "rgba(6,14,10,0.72)", fontFamily: "Space Mono", fontWeight: 700, fontSize: 58, color: "#7CFF9A", textTransform: "uppercase", letterSpacing: 2, textShadow: "0 0 12px rgba(124,255,154,0.6)", textAlign: "left" }}>
        <div style={br({ left: -4, top: -4, borderLeftWidth: 6, borderTopWidth: 6 })} />
        <div style={br({ right: -4, top: -4, borderRightWidth: 6, borderTopWidth: 6 })} />
        <div style={br({ left: -4, bottom: -4, borderLeftWidth: 6, borderBottomWidth: 6 })} />
        <div style={br({ right: -4, bottom: -4, borderRightWidth: 6, borderBottomWidth: 6 })} />
        <span style={{ fontSize: 26, color: "#3A8A50", display: "block", marginBottom: 6 }}>{`> LOG ${String(ci).padStart(3, "0")}`}</span>
        {text.join(" ")}
        <span style={{ opacity: cursor ? 1 : 0 }}>█</span>
      </div>
    );
  }
  if (style === "karaoke") {
    return (
      <div style={{ position: "absolute", left: 40, right: 40, top: 0.66 * h, textAlign: "center", lineHeight: 1.15 }}>
        {c.words.map((x, i) => {
          const p = clamp01((t - x.s) / Math.max(0.05, x.e - x.s)) * 100;
          const fill = kw(x) ?? "#FFE45C";
          return (
            <span key={i} style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 74, margin: "0 10px", display: "inline-block", backgroundImage: `linear-gradient(90deg, ${fill} ${p}%, rgba(255,255,255,0.55) ${p}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextStroke: "3px rgba(0,0,0,0.85)", filter: "drop-shadow(0 5px 10px rgba(0,0,0,0.6))" }}>
              {x.w.toLowerCase()}
            </span>
          );
        })}
      </div>
    );
  }
  // impact
  const k = 1 + 0.28 * Math.exp(-age(last) / 2.2);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0.6 * h, textAlign: "center" }}>
      <span style={{ fontFamily: "Anton", fontSize: 176, lineHeight: 1, letterSpacing: 2, color: kw(last) ?? "#FFFFFF", ...stroke(14), textShadow: "0 10px 24px rgba(0,0,0,0.55)", display: "inline-block", transform: `scale(${k})`, textTransform: "uppercase" }}>
        {last.w}
      </span>
    </div>
  );
};
