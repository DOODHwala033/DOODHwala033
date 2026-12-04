import "@fontsource/anton/400.css";
import "@fontsource/montserrat/800.css";
import { spring, useCurrentFrame } from "remotion";
import { CHIP_EVENTS, END, h, S, SIL0 } from "./beats";
import { VOLT } from "./stage";
import { FPS } from "./timing";

export const ORANGE = "#FF8A1E";
export const pop = (f: number, at: number, stiffness = 320, damping = 13) =>
  f < at ? 0 : spring({ frame: f - at, fps: FPS, config: { stiffness, damping } });
export const STROKE = { WebkitTextStroke: "8px #0B0B10", paintOrder: "stroke fill" } as const;
export const GLOW = `drop-shadow(0 0 6px ${VOLT}) drop-shadow(0 0 20px rgba(255,190,40,0.55))`;

// ---------------------------------------------------------------- filters
// rgb split + ripple displacement, driven per frame (applied to the whole frame)
export const FxDefs: React.FC<{ split: number; ripple: number; seed: number }> = ({ split, ripple, seed }) => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <defs>
      <filter id="rgb46" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
        <feOffset in="r" dx={split} dy={0} result="r2" />
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb" />
        <feOffset in="gb" dx={-split} dy={0} result="gb2" />
        <feBlend in="r2" in2="gb2" mode="screen" />
      </filter>
      <filter id="rip46" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.008 0.03" numOctaves={2} seed={seed} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={ripple} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
);

// film grain + vignette (always on, very light)
export const Grain: React.FC<{ seed: number; o?: number }> = ({ seed, o = 0.07 }) => (
  <>
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: o, mixBlendMode: "screen" }}>
      <filter id={`gr${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="1080" height="1920" filter={`url(#gr${seed})`} />
    </svg>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
  </>
);

// ---------------------------------------------------------------- L/R chips
const lit = (side: "L" | "R", f: number) => {
  let v = 0;
  for (const e of CHIP_EVENTS) if (e.side === side && f >= e.at && f < e.at + 16) v = Math.max(v, 1 - (f - e.at) / 16);
  return v;
};
const EarGlyph: React.FC<{ flip: boolean; color: string }> = ({ flip, color }) => (
  <svg width="34" height="44" viewBox="-30 -40 60 80" style={{ transform: flip ? "scaleX(-1)" : undefined }}>
    <path d="M -12 -32 C 16 -40 30 -16 24 6 C 20 20 6 22 6 36 M -2 -14 C 8 -18 14 -8 8 2" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" />
  </svg>
);
export const EarChips: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 3 || (f >= S[4] && f < S[5])) return null;
  return (
    <>
      {(["L", "R"] as const).map((s) => {
        const v = lit(s, f);
        const on = v > 0;
        return (
          <div
            key={s}
            style={{
              position: "absolute",
              top: 60,
              [s === "L" ? "left" : "right"]: 44,
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 20px",
              borderRadius: 16,
              background: on ? `rgba(255,226,58,${0.25 + v * 0.75})` : "rgba(20,20,28,0.75)",
              border: `3px solid ${on ? VOLT : "rgba(255,226,58,0.35)"}`,
              boxShadow: on ? `0 0 ${20 + v * 30}px ${VOLT}` : undefined,
              transform: `scale(${1 + v * 0.18})`,
              transformOrigin: s === "L" ? "left center" : "right center",
              flexDirection: s === "L" ? "row" : "row-reverse",
            }}
          >
            <EarGlyph flip={s === "R"} color={on ? "#0B0B10" : VOLT} />
            <div style={{ fontFamily: "Anton", fontSize: 46, color: on ? "#0B0B10" : VOLT, lineHeight: 1 }}>{s}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- captions
// ONE line, ONE orange punch word, TOP (~15%). The punch word lights on its hit.
type Cap = { from: number; to: number; words: string[]; punch: number; at: number; sub?: string };
export const CAPS: Cap[] = [
  { from: h("point"), to: S[1], words: ["POINT."], punch: 0, at: h("point"), sub: "headphones on" },
  { from: S[1], to: S[2], words: ["YOU", "JUST", "CALCULATED"], punch: 2, at: h("calculated") },
  { from: S[2], to: S[3], words: ["HE", "HEARS", "THROUGH", "THE", "LIES"], punch: 4, at: h("lie") },
  { from: S[3], to: S[4], words: ["TWO", "EARS.", "ONE", "CALCULATION"], punch: 3, at: h("compares") },
  { from: S[4], to: S[5], words: ["800", "MICROSECONDS"], punch: 1, at: h("microseconds") },
  { from: S[5], to: S[6], words: ["SAME", "HARDWARE.", "DIFFERENT", "FILTER"], punch: 3, at: h("filter") },
  { from: S[6], to: END - 10, words: ["WHO'S", "REALLY", "LISTENING?"], punch: 2, at: h("hearing7") },
];
export const TopCaption: React.FC = () => {
  const f = useCurrentFrame();
  const c = CAPS.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  const inK = pop(f, c.from, 420, 16);
  const chars = c.words.join(" ").length;
  const size = Math.min(92, 940 / (chars * 0.66));
  const out = f > c.to - 5 ? (c.to - f) / 5 : 1;
  return (
    <div style={{ position: "absolute", left: 20, right: 20, top: 250, textAlign: "center", opacity: out }}>
      <div
        style={{
          fontFamily: "Montserrat",
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.1,
          color: "#FFFFFF",
          whiteSpace: "nowrap",
          transform: `scale(${0.82 + 0.18 * inK})`,
          ...STROKE,
          textShadow: "0 6px 18px rgba(0,0,0,0.6)",
        }}
      >
        {c.words.map((w, i) => {
          const isP = i === c.punch;
          const lit = isP && f >= c.at;
          const pk = isP ? pop(f, c.at, 500, 12) : 0;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                marginRight: i < c.words.length - 1 ? "0.3em" : 0,
                transformOrigin: "left center",
                color: lit ? ORANGE : "#FFFFFF",
                transform: `scale(${1 + (lit ? (1 - pk) * 0.5 + 0.06 : 0)})`,
                textShadow: lit ? `0 0 24px rgba(255,138,30,0.7)` : undefined,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
      {c.sub && f < SIL0 + 30 ? (
        <div style={{ marginTop: 14, fontFamily: "Montserrat", fontWeight: 800, fontSize: 40, color: "rgba(255,255,255,0.88)", ...STROKE, WebkitTextStroke: "6px #0B0B10", opacity: pop(f, c.from + 6), display: "flex", justifyContent: "center", alignItems: "center", gap: 14 }}>
          <svg width="48" height="44" viewBox="0 0 48 44">
            <path d="M 6 30 L 6 22 C 6 10 14 4 24 4 C 34 4 42 10 42 22 L 42 30" fill="none" stroke="#0B0B10" strokeWidth="9" />
            <path d="M 6 30 L 6 22 C 6 10 14 4 24 4 C 34 4 42 10 42 22 L 42 30" fill="none" stroke={VOLT} strokeWidth="4" />
            <rect x="2" y="24" width="11" height="18" rx="4" fill={VOLT} stroke="#0B0B10" strokeWidth="3" />
            <rect x="35" y="24" width="11" height="18" rx="4" fill={VOLT} stroke="#0B0B10" strokeWidth="3" />
          </svg>
          {c.sub}
        </div>
      ) : null}
    </div>
  );
};
