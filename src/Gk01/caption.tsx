import "@fontsource/montserrat/800.css";
import { WORDS } from "./timing";

// InkRush one-line top caption: white words, one orange punch word.
const ORANGE = "#FF8A1E";
const PUNCH = new Set(
  "saiki kusuo thought two hundred switch poker peeks broadcasts everything bluffs fake loud listens nine eighteen known stop nendo can't guarded barely deck nobody existence river hear need loser free math blinds declines gamble king controls bet unbeatable perfect sat".split(" "),
);
type Chunk = { words: string[]; from: number; to: number; at: number; punch: number };
const norm = (w: string) => w.toLowerCase().replace(/[^a-z']/g, "");
const CHUNKS: Chunk[] = (() => {
  const out: { idx: number[] }[] = [];
  WORDS.forEach((w, i) => {
    const cur = out[out.length - 1];
    const prev = WORDS[i - 1];
    const gap = prev ? w.s - prev.e : 0;
    if (!cur || w.lineStart || cur.idx.length >= 3 || gap > 0.28 || /[.?!—,]$/.test(prev?.w ?? "")) out.push({ idx: [i] });
    else cur.idx.push(i);
  });
  return out.map((c, k) => {
    const ws = c.idx.map((i) => WORDS[i]);
    let punch = ws.findIndex((w) => PUNCH.has(norm(w.w)));
    if (punch < 0) punch = ws.reduce((b, w, i) => (w.w.length > ws[b].w.length ? i : b), 0);
    const next = out[k + 1] ? WORDS[out[k + 1].idx[0]].s : ws[ws.length - 1].e + 0.4;
    return {
      words: ws.map((w) => w.w.replace(/[—]+$/g, "")),
      from: Math.round(ws[0].s * 30) - 2,
      to: Math.round(Math.min(next, ws[ws.length - 1].e + 0.5) * 30),
      at: Math.round(ws[punch].s * 30),
      punch,
    };
  });
})();
const pop = (f: number, at: number, len: number) => {
  const k = Math.min(1, Math.max(0, (f - at) / len));
  return 1 - Math.pow(1 - k, 3);
};
export const Caption: React.FC<{ f: number }> = ({ f }) => {
  const c = CHUNKS.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  const inK = pop(f, c.from, 5);
  const chars = c.words.join(" ").length;
  const size = Math.min(86, 900 / (chars * 0.66));
  return (
    <div style={{ position: "absolute", left: 20, right: 20, top: 236, textAlign: "center" }}>
      <div
        style={{
          fontFamily: "Montserrat",
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.1,
          color: "#FFFFFF",
          whiteSpace: "nowrap",
          transform: `scale(${0.82 + 0.18 * inK})`,
          WebkitTextStroke: "10px #000",
          paintOrder: "stroke fill",
          textShadow: "0 6px 18px rgba(0,0,0,0.6)",
        }}
      >
        {c.words.map((w, i) => {
          const lit = i === c.punch && f >= c.at;
          const pk = lit ? pop(f, c.at, 6) : 0;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                marginRight: i < c.words.length - 1 ? (i === c.punch ? "0.42em" : "0.3em") : 0,
                color: lit ? ORANGE : "#FFFFFF",
                transform: `scale(${1 + (lit ? (1 - pk) * 0.18 + 0.04 : 0)})`,
                textShadow: lit ? "0 0 24px rgba(255,138,30,0.7)" : undefined,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
