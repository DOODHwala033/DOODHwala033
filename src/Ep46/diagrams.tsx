import { useCurrentFrame } from "remotion";
import {
  clamp01,
  easeInOut,
  easeOut,
  END,
  h,
  MECH,
  MECH_REPEAT,
  ramp,
  S,
  SIL0,
  SNAP,
  TICK_A,
  TICK_B,
  tickCount,
} from "./beats";
import { GLOW, pop } from "./hud";
import { VOLT } from "./stage";

// Black + ONE accent colour (electric yellow). Thin glowing strokes, diagram
// style, consistent across beats 1-5.
const Y = VOLT;
const DIM = "rgba(255,226,58,0.28)";

// ---------------------------------------------------------------- pieces
const EAR_D = "M -14 -44 C 22 -54 44 -24 38 8 C 34 28 14 32 12 52 C 10 66 -4 70 -14 62 M -2 -22 C 12 -26 20 -12 12 2 C 8 10 2 10 2 18";
export const EarIcon: React.FC<{ x: number; y: number; flip?: boolean; s?: number; o?: number; lit?: number }> = ({ x, y, flip = false, s = 2.2, o = 1, lit = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={o}>
    {lit > 0 ? <circle r={34 + lit * 14} fill={Y} opacity={0.18 * lit} /> : null}
    <path d={EAR_D} fill="none" stroke={Y} strokeWidth={lit > 0 ? 6 : 4.5} strokeLinecap="round" />
  </g>
);
const BRAIN_D = "M -170 20 C -190 -60 -120 -130 -40 -125 C 0 -150 80 -145 120 -110 C 175 -95 195 -30 175 20 C 185 70 130 110 70 100 C 40 125 -20 120 -45 100 C -110 120 -175 85 -170 20 Z";
const SULCI = [
  "M -120 -60 C -80 -40 -60 -80 -20 -60",
  "M 20 -100 C 30 -60 70 -70 90 -40",
  "M -140 30 C -90 20 -70 60 -20 40",
  "M 10 0 C 50 -10 80 30 130 10",
  "M -40 -30 C -30 10 10 -10 20 30",
  "M 60 60 C 80 40 110 60 140 50",
  "M -100 -100 C -70 -95 -60 -110 -40 -100",
];
export const Brain: React.FC<{ x: number; y: number; s?: number; o?: number; lit?: number; draw?: number }> = ({ x, y, s = 1, o = 1, lit = 0, draw = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {lit > 0 ? <path d={BRAIN_D} fill={Y} opacity={0.12 + 0.2 * lit} /> : null}
    <path d={BRAIN_D} fill="none" stroke={Y} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
    {SULCI.map((d, i) => (
      <path key={i} d={d} fill="none" stroke={Y} strokeWidth={3} strokeLinecap="round" opacity={lit > 0 ? 0.6 + 0.4 * lit : 0.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
    ))}
  </g>
);
const Burst: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 120 }) => {
  if (k < 0 || k > 1) return null;
  return (
    <g>
      {[0, 0.35].map((d) => {
        const kk = clamp01((k - d) / (1 - d));
        if (kk <= 0) return null;
        return <circle key={d} cx={x} cy={y} r={20 + kk * r} fill="none" stroke={Y} strokeWidth={6 * (1 - kk)} opacity={1 - kk} />;
      })}
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const r0 = 30 + k * r * 0.7;
        const r1 = r0 + 30 * (1 - k);
        return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={Y} strokeWidth={4} opacity={1 - k} />;
      })}
    </g>
  );
};
// POV silhouette hand pointing (drawn pointing UP, rotated toward the target)
const Hand: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1.35 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path
      d="M -40 -185 C -40 -207 -8 -207 -8 -185 L -8 -45 C -4 -62 26 -64 30 -40 C 36 -58 64 -54 66 -30 C 76 -44 98 -34 94 -10 L 92 40 C 92 80 82 108 70 122 L 76 820 L -58 820 L -52 122 C -66 102 -74 70 -68 30 C -84 18 -80 -14 -60 -16 C -50 -18 -44 -10 -40 -4 Z"
      fill="#15151D"
      stroke="rgba(255,226,58,0.6)"
      strokeWidth={3.5}
      strokeLinejoin="round"
    />
    <path d="M -8 -45 L -8 4 M 30 -40 L 30 6 M 66 -30 L 66 8 M -40 -4 C -34 14 -20 22 -8 20" fill="none" stroke="rgba(255,226,58,0.28)" strokeWidth={3} strokeLinecap="round" />
    <path d="M -36 -180 C -30 -192 -16 -194 -12 -186" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={3} />
  </g>
);

// ---------------------------------------------------------------- beats 1, silence, 2
export const EAR_L: [number, number] = [150, 1000];
export const EAR_R: [number, number] = [930, 1000];
const BRAIN_C: [number, number] = [560, 1000];
export const HookReveal: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= S[2]) return null;
  const earsO = ramp(f, 8, 10) * 0.45;
  const snapK = ramp(f, SNAP - 3, 3); // dot slams left
  const dotOn = f >= 6 && f < SNAP + 1;
  const dx = 540 + (EAR_L[0] + 40 - 540) * easeOut(snapK);
  const litL = f >= SNAP ? Math.max(0.55, 1 - (f - SNAP) / 20) : 0;
  // hand rises to point at the left ear, freezes through the silence
  const handK = easeOut(pop(f, SNAP + 3, 140, 18));
  const handOut = ramp(f, S[1] + 12, 14);
  // the line: creeps during the silence (never arrives), lands on the reveal
  const lineK = f < SIL0 ? 0 : f < S[1] + 4 ? 0.72 * easeInOut((f - SIL0) / (S[1] + 4 - SIL0)) : 0.72 + 0.28 * easeOut((f - S[1] - 4) / 6);
  const arrived = f >= S[1] + 10;
  const brainO = f < SIL0 ? 0 : 0.22 + (arrived ? 0.78 : 0);
  const brainLit = arrived ? 0.5 + 0.5 * Math.max(0, 1 - (f - S[1] - 10) / 30) : 0;
  const x0 = EAR_L[0] + 44;
  const x1 = BRAIN_C[0] - 175;
  const stamp = pop(f, h("calculated"), 420, 14);
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, filter: GLOW }}>
      <EarIcon x={EAR_L[0]} y={EAR_L[1]} o={Math.max(earsO, litL)} lit={litL} />
      <EarIcon x={EAR_R[0]} y={EAR_R[1]} flip o={earsO} />
      {dotOn ? (
        <g>
          {snapK > 0 ? <line x1={540} y1={1000} x2={dx} y2={1000} stroke={Y} strokeWidth={6} opacity={0.7 * (1 - snapK * 0.4)} /> : null}
          <circle cx={dx} cy={1000} r={11} fill={Y} />
          {snapK === 0 ? (
            <path
              d={Array.from({ length: 25 }, (_, i) => `${i ? "L" : "M"} ${510 + i * 2.5} ${1000 + Math.sin(i * 0.9 + f * 0.6) * 9 * Math.sin((i / 24) * Math.PI)}`).join(" ")}
              fill="none"
              stroke={Y}
              strokeWidth={3}
              opacity={0.8}
            />
          ) : null}
        </g>
      ) : null}
      <Burst x={EAR_L[0]} y={EAR_L[1]} k={(f - SNAP) / 14} r={170} />
      {/* line from the ear toward the brain */}
      {lineK > 0 ? (
        <g>
          <line x1={x0} y1={1000} x2={x0 + (x1 - x0) * lineK} y2={1000} stroke={Y} strokeWidth={4} strokeDasharray={arrived ? undefined : "14 10"} />
          <circle cx={x0 + (x1 - x0) * lineK} cy={1000} r={8} fill={Y} />
        </g>
      ) : null}
      {brainO > 0 ? <Brain x={BRAIN_C[0]} y={BRAIN_C[1]} o={brainO} lit={brainLit} draw={arrived ? 1 : 1} /> : null}
      {arrived ? <Burst x={x1} y={1000} k={(f - S[1] - 10) / 16} r={140} /> : null}
      {/* the direction arrow stamps beside the ear that caught it */}
      {stamp > 0 ? (
        <g transform={`translate(${EAR_L[0] + 10} ${1235}) scale(${1 + (1 - stamp) * 1.2}) rotate(-6)`} opacity={Math.min(1, stamp * 1.5)}>
          <path d="M -90 0 L -20 -60 L -20 -26 L 90 -26 L 90 26 L -20 26 L -20 60 Z" fill={Y} />
          <text x={0} y={120} textAnchor="middle" fontFamily="Anton" fontSize={64} fill={Y}>
            LEFT
          </text>
        </g>
      ) : null}
      {/* the vector: from the brain out toward where the snap came from */}
      {f >= h("vector") ? (
        <g opacity={ramp(f, h("vector"), 8)}>
          <line x1={BRAIN_C[0]} y1={1000} x2={BRAIN_C[0] - (BRAIN_C[0] - 120) * easeOut(ramp(f, h("vector"), 12))} y2={1000 - 260 * easeOut(ramp(f, h("vector"), 12))} stroke={Y} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" />
          <text x={300} y={820} fontFamily="Anton" fontSize={54} fill={Y} opacity={0.9}>
            θ
          </text>
        </g>
      ) : null}
      {handK > 0 && handOut < 1 ? (
        <g opacity={1 - handOut}>
          <Hand x={380 + (1 - handK) * 120} y={1360 + (1 - handK) * 1000} rot={-38} />
        </g>
      ) : null}
    </svg>
  );
};

// ---------------------------------------------------------------- beat 4: mechanism
const HEAD_C: [number, number] = [540, 1010];
const EL: [number, number] = [298, 1010];
const ER: [number, number] = [782, 1010];
const nerve = (from: [number, number], k: number): [number, number] => {
  // gentle curve from an ear into the brain centre
  const c: [number, number] = [(from[0] + HEAD_C[0]) / 2, HEAD_C[1] + 70];
  const u = 1 - k;
  return [u * u * from[0] + 2 * u * k * c[0] + k * k * HEAD_C[0], u * u * from[1] + 2 * u * k * c[1] + k * k * (HEAD_C[1] - 10)];
};
const Wavefront: React.FC<{ src: [number, number]; r: number; o: number }> = ({ src, r, o }) =>
  r > 0 && r < 1500 ? (
    <g opacity={o}>
      {[0, 34, 68].map((d, i) => (r - d > 0 ? <circle key={i} cx={src[0]} cy={src[1]} r={r - d} fill="none" stroke={Y} strokeWidth={4 - i} opacity={1 - i * 0.32} /> : null))}
    </g>
  ) : null;
const Signal: React.FC<{ from: [number, number]; k: number }> = ({ from, k }) => {
  if (k < 0) return null;
  const kk = Math.min(1, k);
  const pts = Array.from({ length: 12 }, (_, i) => nerve(from, (kk * i) / 11));
  const [x, y] = nerve(from, kk);
  return (
    <g>
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={Y} strokeWidth={4} opacity={0.75} />
      <circle cx={x} cy={y} r={11} fill="#FFFFFF" />
    </g>
  );
};
const Trace: React.FC<{ y: number; f: number; arr: number[]; label: string }> = ({ y, f, arr, label }) => {
  const W0 = 160;
  const W1 = 980;
  const span = 110;
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const t = f - span + (span * i) / 120;
    let a = 0;
    for (const at of arr) {
      const d = t - at;
      if (d >= 0 && d < 10) a += Math.sin(d * 2.4) * Math.exp(-d * 0.35) * 46;
    }
    a += Math.sin(t * 1.7 + y) * 2;
    pts.push(`${W0 + ((W1 - W0) * i) / 120},${y - a}`);
  }
  return (
    <g>
      <text x={80} y={y + 18} fontFamily="Anton" fontSize={52} fill={Y}>
        {label}
      </text>
      <line x1={W0} y1={y} x2={W1} y2={y} stroke={DIM} strokeWidth={2} />
      <polyline points={pts.join(" ")} fill="none" stroke={Y} strokeWidth={4} />
    </g>
  );
};
export const Mechanism: React.FC = () => {
  const f = useCurrentFrame();
  if (f < S[3] || f >= S[4]) return null;
  const inK = easeOut(ramp(f, S[3], 14));
  const SRC: [number, number] = [90, 760];
  const dL = Math.hypot(EL[0] - SRC[0], EL[1] - SRC[1]);
  const dR = Math.hypot(ER[0] - SRC[0], ER[1] - SRC[1]);
  const v = (dR - dL) / (MECH.rArr - MECH.lArr);
  const r = (f - MECH.lArr) * v + dL;
  const emit0 = MECH.lArr - dL / v;
  const conv = MECH.rArr + 14;
  const arrL: number[] = [MECH.lArr];
  const arrR: number[] = [MECH.rArr];
  for (const c of MECH_REPEAT) {
    (c.near === "L" ? arrL : arrR).push(c.nArr);
    (c.near === "L" ? arrR : arrL).push(c.fArr);
  }
  const lastL = arrL.filter((a) => a <= f).pop();
  const lastR = arrR.filter((a) => a <= f).pop();
  const earLit = (a: number | undefined) => (a === undefined ? 0 : Math.max(0, 1 - (f - a) / 14));
  const showDt = f >= MECH.rArr && f < MECH.lArr + 100;
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, filter: GLOW, opacity: inK }}>
      {/* top panel: the head from above */}
      <ellipse cx={HEAD_C[0]} cy={HEAD_C[1]} rx={240} ry={285} fill="none" stroke={Y} strokeWidth={4} />
      <path d={`M ${HEAD_C[0] - 34} ${HEAD_C[1] - 280} L ${HEAD_C[0]} ${HEAD_C[1] - 330} L ${HEAD_C[0] + 34} ${HEAD_C[1] - 280}`} fill="none" stroke={Y} strokeWidth={4} />
      <ellipse cx={HEAD_C[0] - 62} cy={HEAD_C[1] - 10} rx={58} ry={150} fill="none" stroke={DIM} strokeWidth={3} />
      <ellipse cx={HEAD_C[0] + 62} cy={HEAD_C[1] - 10} rx={58} ry={150} fill="none" stroke={DIM} strokeWidth={3} />
      {[EL, ER].map((e, i) => (
        <g key={i}>
          <path d={i ? `M ${e[0]} ${e[1] - 40} C ${e[0] + 46} ${e[1] - 40} ${e[0] + 46} ${e[1] + 40} ${e[0]} ${e[1] + 40}` : `M ${e[0]} ${e[1] - 40} C ${e[0] - 46} ${e[1] - 40} ${e[0] - 46} ${e[1] + 40} ${e[0]} ${e[1] + 40}`} fill={i ? (earLit(lastR) > 0 ? Y : "none") : earLit(lastL) > 0 ? Y : "none"} fillOpacity={0.4} stroke={Y} strokeWidth={5} />
          <text x={e[0] + (i ? 60 : -60)} y={e[1] + 110} textAnchor="middle" fontFamily="Anton" fontSize={44} fill={Y}>
            {i ? "R" : "L"}
          </text>
        </g>
      ))}
      <circle cx={HEAD_C[0]} cy={HEAD_C[1] - 10} r={14} fill={f >= conv ? Y : "none"} stroke={Y} strokeWidth={4} />
      {/* the main wave from the left */}
      {f >= emit0 - 6 ? (
        <g>
          <g transform={`translate(${SRC[0]} ${SRC[1]})`} opacity={1 - ramp(f, MECH.rArr + 20, 10)}>
            {Array.from({ length: 8 }, (_, i) => (
              <line key={i} x1={0} y1={0} x2={Math.cos((i / 8) * 6.28) * 26} y2={Math.sin((i / 8) * 6.28) * 26} stroke={Y} strokeWidth={5} strokeLinecap="round" />
            ))}
          </g>
          <Wavefront src={SRC} r={r} o={1 - ramp(f, MECH.rArr + 6, 14)} />
        </g>
      ) : null}
      <Burst x={EL[0]} y={EL[1]} k={(f - MECH.lArr) / 12} r={80} />
      <Burst x={ER[0]} y={ER[1]} k={(f - MECH.rArr) / 12} r={80} />
      <Signal from={EL} k={f < MECH.lArr ? -1 : f < conv + 8 ? (f - MECH.lArr) / 14 : -1} />
      <Signal from={ER} k={f < MECH.rArr ? -1 : f < conv + 8 ? (f - MECH.rArr) / 14 : -1} />
      <Burst x={HEAD_C[0]} y={HEAD_C[1] - 10} k={(f - conv) / 16} r={150} />
      {/* never shuts off: repeating cycles, alternating sides */}
      {MECH_REPEAT.map((c, i) => {
        if (f < c.emit - 2 || f > c.fArr + 12) return null;
        const src: [number, number] = c.near === "L" ? [90, 760] : [990, 760];
        const near = c.near === "L" ? EL : ER;
        const far = c.near === "L" ? ER : EL;
        const dn = Math.hypot(near[0] - src[0], near[1] - src[1]);
        const df = Math.hypot(far[0] - src[0], far[1] - src[1]);
        const vv = (df - dn) / (c.fArr - c.nArr);
        return (
          <g key={i}>
            <Wavefront src={src} r={(f - c.nArr) * vv + dn} o={0.7 * (1 - ramp(f, c.fArr + 2, 8))} />
            <Signal from={near} k={f >= c.nArr ? (f - c.nArr) / 10 : -1} />
            <Signal from={far} k={f >= c.fArr ? (f - c.fArr) / 10 : -1} />
          </g>
        );
      })}
      {/* split line + bottom panel: the two ears' traces, offset */}
      <line x1={60} y1={1420} x2={1020} y2={1420} stroke={DIM} strokeWidth={2} />
      <Trace y={1530} f={f} arr={arrL} label="L" />
      <Trace y={1680} f={f} arr={arrR} label="R" />
      {showDt ? (
        (() => {
          const W0 = 160;
          const W1 = 980;
          const xOf = (t: number) => W0 + ((W1 - W0) * (t - (f - 110))) / 110;
          const xa = xOf(MECH.lArr);
          const xb = xOf(MECH.rArr);
          if (xa < W0) return null;
          return (
            <g>
              <line x1={xa} y1={1460} x2={xa} y2={1740} stroke="#FFFFFF" strokeWidth={2} strokeDasharray="6 6" />
              <line x1={xb} y1={1460} x2={xb} y2={1740} stroke="#FFFFFF" strokeWidth={2} strokeDasharray="6 6" />
              <line x1={xa} y1={1790} x2={xb} y2={1790} stroke={Y} strokeWidth={5} />
              <text x={(xa + xb) / 2} y={1850} textAnchor="middle" fontFamily="Anton" fontSize={46} fill={Y}>
                Δt
              </text>
            </g>
          );
        })()
      ) : null}
    </svg>
  );
};

// ---------------------------------------------------------------- beat 5: the number
const wave = (x: number) => Math.sin(x * 0.09) * Math.exp(-Math.pow((x - 260) / 150, 2)) * 60 + Math.sin(x * 0.23) * Math.exp(-Math.pow((x - 300) / 70, 2)) * 22;
export const NumberBeat: React.FC = () => {
  const f = useCurrentFrame();
  if (f < S[4] || f >= S[5]) return null;
  const punch = pop(f, h("eight"), 260, 11);
  const re = pop(f, h("eight2"), 380, 12);
  const sc = f < h("eight") ? 0 : 1 + (1 - punch) * 1.4 + (f >= h("eight2") ? (1 - re) * 0.25 : 0);
  const ca = f < h("eight") ? 0 : Math.max(0, 1 - (f - h("eight")) / 10) * 18 + (f >= h("eight2") ? Math.max(0, 1 - (f - h("eight2")) / 8) * 10 : 0);
  const stopped = f >= TICK_B;
  const flash = stopped && f < TICK_B + 4 ? 1 - (f - TICK_B) / 4 : 0;
  const n = tickCount(f);
  const ringO = ramp(f, TICK_A, 10);
  const waveO = ramp(f, h("gap"), 10);
  const OFF = 7; // the hairline
  const pathA = Array.from({ length: 140 }, (_, i) => `${i ? "L" : "M"} ${160 + i * 5.5} ${1400 - wave(i * 4)}`).join(" ");
  const pathB = Array.from({ length: 140 }, (_, i) => `${i ? "L" : "M"} ${160 + OFF + i * 5.5} ${1400 - wave(i * 4)}`).join(" ");
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, filter: GLOW }}>
        {/* tick ring: one lit tick racing round, accelerating, then DEAD STOP */}
        {ringO > 0 ? (
          <g opacity={ringO}>
            {Array.from({ length: 60 }, (_, i) => {
              const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
              const d = (((n % 60) - i) + 60) % 60;
              const litK = stopped ? (flash > 0 ? 1 : 0.35) : d < 6 ? 1 - d / 6 : 0;
              const r0 = 392;
              const r1 = i % 5 === 0 ? 432 : 416;
              return <line key={i} x1={540 + Math.cos(a) * r0} y1={830 + Math.sin(a) * r0} x2={540 + Math.cos(a) * r1} y2={830 + Math.sin(a) * r1} stroke={litK > 0.05 ? (flash > 0 ? "#FFFFFF" : Y) : DIM} strokeWidth={i % 5 === 0 ? 6 : 4} opacity={0.35 + litK * 0.65} />;
            })}
          </g>
        ) : null}
        {/* the two waveforms + the hairline gap, magnified */}
        {waveO > 0 ? (
          <g opacity={waveO}>
            <path d={pathA} fill="none" stroke={Y} strokeWidth={4} />
            <path d={pathB} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.75} />
            <text x={160} y={1300} fontFamily="Anton" fontSize={40} fill={Y}>
              L
            </text>
            <text x={210} y={1300} fontFamily="Anton" fontSize={40} fill="#FFFFFF" opacity={0.8}>
              R
            </text>
            <g>
              <defs>
                <clipPath id="mag46">
                  <circle cx={800} cy={1530} r={130} />
                </clipPath>
              </defs>
              <circle cx={800} cy={1530} r={134} fill="#000" stroke={Y} strokeWidth={5} />
              <g clipPath="url(#mag46)">
                <rect x={800 - 30} y={1400} width={OFF * 9} height={260} fill={Y} opacity={0.32 + 0.12 * Math.sin(f * 0.3)} />
                <line x1={800 - 30} y1={1400} x2={800 - 30} y2={1660} stroke={Y} strokeWidth={8} />
                <line x1={800 - 30 + OFF * 9} y1={1400} x2={800 - 30 + OFF * 9} y2={1660} stroke="#FFFFFF" strokeWidth={6} />
              </g>
              <line x1={590} y1={1420} x2={690} y2={1470} stroke={Y} strokeWidth={3} strokeDasharray="6 6" />
              <text x={800} y={1720} textAnchor="middle" fontFamily="Anton" fontSize={46} fill={Y}>
                THE GAP
              </text>
            </g>
          </g>
        ) : null}
      </svg>
      {/* the readout */}
      {f >= h("roughly") ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: "Anton", fontSize: 54, letterSpacing: 8, color: Y, opacity: ramp(f, h("roughly"), 6), filter: GLOW }}>ROUGHLY</div>
      ) : null}
      {sc > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 620,
            textAlign: "center",
            fontFamily: "Anton",
            fontSize: 330,
            lineHeight: 1,
            color: flash > 0 ? "#FFFFFF" : Y,
            transform: `scale(${sc})`,
            textShadow: `${ca}px 0 0 rgba(255,40,80,0.8), ${-ca}px 0 0 rgba(40,220,255,0.8), 0 0 40px rgba(255,200,40,0.7)`,
            whiteSpace: "nowrap",
          }}
        >
          800<span style={{ fontSize: 150, marginLeft: 14 }}>µs</span>
        </div>
      ) : null}
      {f >= h("thousandth") ? (
        <div
          style={{
            position: "absolute",
            left: 120,
            top: 1270 - 150,
            padding: "10px 24px",
            border: `3px solid ${Y}`,
            borderRadius: 14,
            fontFamily: "Anton",
            fontSize: 50,
            color: Y,
            filter: GLOW,
            transform: `scale(${0.6 + 0.4 * pop(f, h("thousandth"))})`,
            transformOrigin: "left center",
          }}
        >
          {"< 1/1000 SECOND"}
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- beat 7: question + loop
export const LoopBeat: React.FC = () => {
  const f = useCurrentFrame();
  if (f < S[6]) return null;
  const earsO = 0.45 * ramp(f, S[6], 10);
  // a faint waveform creeps in at the bottom edge — cut before it picks an ear
  const k = ramp(f, END - 70, 66);
  const y0 = 1920 - k * 420;
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, filter: GLOW }}>
      <EarIcon x={EAR_L[0]} y={EAR_L[1]} o={earsO} />
      <EarIcon x={EAR_R[0]} y={EAR_R[1]} flip o={earsO} />
      {k > 0 ? (
        <path
          d={Array.from({ length: 40 }, (_, i) => `${i ? "L" : "M"} ${540 + Math.sin(i * 0.8 + f * 0.5) * 14 * (i / 39)} ${y0 + i * 12}`).join(" ")}
          fill="none"
          stroke={Y}
          strokeWidth={3}
          opacity={0.5}
        />
      ) : null}
    </svg>
  );
};
