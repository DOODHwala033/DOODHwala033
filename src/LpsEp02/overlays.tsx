import "@fontsource/inter/800.css";
// 2D overlays for LPS-EP02 (outside the ThreeCanvas): the channel's sticker vocabulary.
const Y = "#FFE45C";
const RED = "#E0283A";
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
// stickers grow in with an overshoot (easeOutBack) instead of appearing at full size
const popK = (lf: number, at: number, len = 6) => {
  const x = clamp01((lf - at) / len);
  if (x <= 0) return 0;
  const c1 = 1.9;
  return 1 + (c1 + 1) * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

const Q: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) =>
  k > 0 ? (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, fontFamily: "Inter", fontWeight: 800, fontSize: s, color: Y, WebkitTextStroke: `${s * 0.09}px #000`, paintOrder: "stroke fill" }}>?</div>
  ) : null;

const Sparkle: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) =>
  k > 0 ? (
    <svg style={{ position: "absolute", left: x - s / 2, top: y - s / 2, transform: `scale(${k}) rotate(${k * 20}deg)` }} width={s} height={s} viewBox="-50 -50 100 100">
      <path d="M0,-48 C6,-10 10,-6 48,0 C10,6 6,10 0,48 C-6,10 -10,6 -48,0 C-10,-6 -6,-10 0,-48Z" fill={Y} stroke="#000" strokeWidth="6" />
    </svg>
  ) : null;

const Gogo: React.FC<{ lf: number; x: number; y: number }> = ({ lf, x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "flex", flexDirection: "column", gap: 4 }}>
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} style={{ fontFamily: "'Noto Sans CJK JP','IPAGothic',sans-serif", fontWeight: 900, fontSize: 110, color: "#7A3FD0", WebkitTextStroke: "8px #FFF", paintOrder: "stroke fill", transform: `translate(${Math.sin(lf * 2.3 + i) * 3}px, ${Math.cos(lf * 1.9 + i) * 3}px)`, opacity: clamp01(lf / 5) }}>ゴ</div>
    ))}
  </div>
);

const Bubble: React.FC<{ x: number; y: number; w: number; h: number; k: number; children: React.ReactNode }> = ({ x, y, w, h, k, children }) =>
  k > 0 ? (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `translate(-50%,-50%) scale(${k})` }}>
      <svg width={w} height={h + 120} style={{ position: "absolute", left: 0, top: 0 }} viewBox={`0 0 ${w} ${h + 120}`}>
        <ellipse cx={w / 2} cy={h / 2} rx={w / 2 - 8} ry={h / 2 - 8} fill="#FFF" stroke="#111" strokeWidth={8} />
        <circle cx={w * 0.38} cy={h + 30} r={22} fill="#FFF" stroke="#111" strokeWidth={7} />
        <circle cx={w * 0.33} cy={h + 82} r={13} fill="#FFF" stroke="#111" strokeWidth={6} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>{children}</div>
    </div>
  ) : null;

const Head: React.FC<{ c: string; hair: string; cross?: number; q?: number }> = ({ c, hair, cross = 0, q = 0 }) => (
  <svg width={130} height={130} viewBox="-65 -65 130 130">
    <ellipse cx={0} cy={6} rx={42} ry={50} fill={c} stroke="#111" strokeWidth={5} />
    <path d="M-44,-6 Q-40,-56 0,-58 Q40,-56 44,-6 Q20,-30 -44,-6Z" fill={hair} />
    <ellipse cx={-15} cy={4} rx={9} ry={11} fill="#FFF" stroke="#111" strokeWidth={4} />
    <ellipse cx={15} cy={4} rx={9} ry={11} fill="#FFF" stroke="#111" strokeWidth={4} />
    <circle cx={-15} cy={6} r={3.5} fill="#111" />
    <circle cx={15} cy={6} r={3.5} fill="#111" />
    <path d="M-12,30 Q0,36 12,30" stroke="#111" strokeWidth={4} fill="none" />
    {cross > 0 ? <path d={`M-48,-48 L${-48 + 96 * Math.min(1, cross * 2)},${-48 + 96 * Math.min(1, cross * 2)}`} stroke={RED} strokeWidth={12} strokeLinecap="round" /> : null}
    {cross > 0.5 ? <path d={`M48,-48 L${48 - 96 * Math.min(1, (cross - 0.5) * 2)},${-48 + 96 * Math.min(1, (cross - 0.5) * 2)}`} stroke={RED} strokeWidth={12} strokeLinecap="round" /> : null}
    {q > 0 ? <text x={36} y={-30} fontSize={56 * q} fontWeight={900} fill={Y} stroke="#000" strokeWidth={4} fontFamily="Inter">?</text> : null}
  </svg>
);
const FOLLOWERS: [string, string][] = [["#D9B08C", "#1E1E1E"], ["#F0CDB0", "#7A4A2A"], ["#C99A78", "#141414"]];

const Msg: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.9 + 0.1 * k})`, background: "#3A8BFF", color: "#FFF", fontFamily: "Inter", fontWeight: 800, fontSize: 34, padding: "16px 26px", borderRadius: 30, border: "5px solid #111" }}>
    PRINT FOUND 🔍
  </div>
);

export const Overlays: React.FC<{ shot: string; lf: number; len: number; w: number; h: number }> = ({ shot, lf, len, w, h }) => {
  const k = lf / Math.max(1, len);
  switch (shot) {
    case "E02":
    case "E26":
      return <Gogo lf={lf} x={w * 0.8} y={h * 0.16} />;
    case "E05":
      return <Q x={w * 0.5} y={h * 0.28} s={190} k={popK(lf, len * 0.62)} />;
    case "E08":
      return (
        <>
          {[[0.22, 0.32], [0.7, 0.28], [0.4, 0.55], [0.78, 0.6], [0.2, 0.72], [0.58, 0.8]].map(([x, y], i) => {
            const pk = popK(lf, 2 + i * 3, 5);
            return pk > 0 ? (
              <svg key={i} style={{ position: "absolute", left: x * w - 70, top: y * h - 70, transform: `scale(${pk})` }} width={140} height={140} viewBox="-70 -70 140 140">
                <circle r={52} fill="none" stroke={RED} strokeWidth={9} />
                <path d="M0,-66 V-38 M0,38 V66 M-66,0 H-38 M38,0 H66" stroke={RED} strokeWidth={9} />
              </svg>
            ) : null;
          })}
        </>
      );
    case "E10":
      return (
        <>
          <Sparkle x={w * 0.24} y={h * 0.22} s={120} k={popK(lf, 4)} />
          <Sparkle x={w * 0.78} y={h * 0.18} s={90} k={popK(lf, 9)} />
          <Sparkle x={w * 0.7} y={h * 0.4} s={70} k={popK(lf, 14)} />
        </>
      );
    case "E18":
      return lf > len * 0.35 ? (
        <svg style={{ position: "absolute", left: w * 0.62, top: h * 0.2 + Math.min(1, (lf - len * 0.35) / 14) * 60 }} width={60} height={90} viewBox="0 0 60 90">
          <path d="M30,4 C30,4 54,46 54,62 A24,24 0 0 1 6,62 C6,46 30,4 30,4Z" fill="#7FC8FF" stroke="#1B4A8A" strokeWidth={5} />
        </svg>
      ) : null;
    case "E19": {
      const sec = 6 * 3600 - Math.floor(lf / 30);
      const hh = String(Math.floor(sec / 3600)).padStart(2, "0");
      const mm = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
      const ss = String(sec % 60).padStart(2, "0");
      return (
        <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.12, textAlign: "center", fontFamily: "Inter", fontWeight: 800, fontSize: 96, color: "#FFF", WebkitTextStroke: "8px #000", paintOrder: "stroke fill" }}>
          <div style={{ fontSize: 40, color: Y }}>MATCH IN</div>
          {hh}:{mm}:{ss}
        </div>
      );
    }
    case "E20":
    case "E21":
    case "E22": {
      const t = clamp01((k - 0.45) / 0.45);
      return t > 0 ? <Msg x={w * (0.5 + t * 0.6)} y={h * (0.42 - t * 0.12)} k={1} /> : null;
    }
    case "E23":
      return (
        <>
          {[[-0.2, 0.3], [0.5, -0.05], [1.2, 0.35]].map(([sx, sy], i) => {
            const t = clamp01((lf - i * 6) / 14);
            const e = 1 - Math.pow(1 - t, 3);
            return t > 0 && t < 1 ? <Msg key={i} x={w * (sx + (0.5 - sx) * e)} y={h * (sy + (0.5 - sy) * e)} k={e} /> : null;
          })}
        </>
      );
    case "E25":
      return (
        <Bubble x={w * 0.5} y={h * 0.2} w={760} h={300} k={popK(lf, 0, 6)}>
          {FOLLOWERS.map(([c, hr], i) => (
            <Head key={i} c={c} hair={hr} q={clamp01((lf - 4 - i * 6) / 4)} />
          ))}
        </Bubble>
      );
    case "E27":
      return (
        <Bubble x={w * 0.5} y={h * 0.2} w={760} h={300} k={popK(lf, 0, 6)}>
          {[0, 1, 2].map((i) => {
            const on = Math.floor(lf / 6) % 3 === i;
            return (
              <div key={i} style={{ width: 170, height: 200, background: on ? "#E8D3A8" : "#C8B48C", border: "6px solid #5A4630", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${(i - 1) * 6}deg) scale(${on ? 1.08 : 1})` }}>
                <span style={{ fontFamily: "Inter", fontWeight: 900, fontSize: 90, color: on ? "#8EE0FF" : "#7A6A50", WebkitTextStroke: "4px #222" }}>?</span>
              </div>
            );
          })}
        </Bubble>
      );
    case "E28":
      return (
        <Bubble x={w * 0.5} y={h * 0.2} w={760} h={300} k={popK(lf, 0, 6)}>
          {FOLLOWERS.map(([c, hr], i) => (
            <Head key={i} c={c} hair={hr} cross={clamp01((lf - 6 - i * 8) / 8)} />
          ))}
        </Bubble>
      );
    case "E35": {
      const drop = clamp01(lf / 10);
      return (
        <svg style={{ position: "absolute", left: 0, top: 0 }} width={w} height={h * 0.5} viewBox={`0 0 ${w} ${h * 0.5}`}>
          <rect x={w * 0.18} y={h * 0.08} width={200} height={250} rx={14} fill="#FFF" stroke="#111" strokeWidth={8} />
          <path d={`M${w * 0.18 + 150},${h * 0.08} l50,50 h-50z`} fill="#DDD" stroke="#111" strokeWidth={6} />
          <text x={w * 0.18 + 100} y={h * 0.08 + 300} fontSize={34} fontWeight={800} fontFamily="Inter" textAnchor="middle" fill="#FFF" stroke="#000" strokeWidth={6} paintOrder="stroke">EMPTY</text>
          <path d={`M${w * 0.18 + 100},${h * 0.08 + 60} v${80 * drop} a26,26 0 1 1 -40,20`} fill="none" stroke="#C9CED6" strokeWidth={12} strokeLinecap="round" />
          <path d={`M${w * 0.18 + 160},${h * 0.08 + 140} Q${w * 0.55},${h * 0.32} ${w * 0.78},${h * 0.18}`} fill="none" stroke={RED} strokeWidth={8} strokeDasharray={`${1200 * clamp01((lf - 8) / 12)} 2000`} />
          <circle cx={w * 0.8} cy={h * 0.13} r={34} fill="#0B0B0D" />
          <rect x={w * 0.8 - 40} y={h * 0.13 + 30} width={80} height={110} rx={20} fill="#0B0B0D" />
        </svg>
      );
    }
    case "E38":
      return <Q x={w * 0.66} y={h * 0.2} s={150} k={popK(lf, len * 0.35)} />;
    default:
      return null;
  }
};
