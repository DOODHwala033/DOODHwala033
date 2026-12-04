import "@fontsource/anton/400.css";
import "@fontsource/montserrat/800.css";
import { spring, useCurrentFrame } from "remotion";
import type { Cam } from "../InkMan/ep/stage";
import type { V3 } from "../Ep42/physics";
import { project } from "../Ep45/fx";
import {
  ALLIN,
  BACK,
  BREATH_ON,
  CALC,
  CIRCLE,
  CLAP,
  CLOCK,
  COLLAPSE,
  decay,
  DELETE,
  EARLY,
  EDGE_WAVE,
  END,
  EYES,
  FABRIC,
  FLASH,
  h,
  HEART_ON,
  HEEL,
  INHALE,
  ONE_BEAT,
  PROOF,
  PUNCH,
  ramp,
  READOUT,
  REFLECT_OFF,
  RETURN,
  S,
  SHOES_ON,
  smooth,
  STAMP,
  TRAFFIC,
  TREMOR,
  TWO,
  WHISPER_ON,
} from "./beats";
import { GOLD } from "./kit";
import { BREATHER, chestOf, GUESTS, HEART_LABEL, mouthOf, PAIR, walkerAt } from "./scenes1";
import { ATK_CHEST, ATK_HEEL, ATK_SHOULDER } from "./scenes2";
import { toneSide } from "./scenes3";
import { FPS } from "./timing";

export const ORANGE = "#FF8A1E";
const pop = (f: number, at: number, stiffness = 320, damping = 13) => (f < at ? 0 : spring({ frame: f - at, fps: FPS, config: { stiffness, damping } }));
const STROKE = { WebkitTextStroke: "8px #0B0B10", paintOrder: "stroke fill" } as const;
const GLOW = `drop-shadow(0 0 6px ${GOLD}) drop-shadow(0 0 18px rgba(255,170,40,0.55))`;

// ---------------------------------------------------------------- captions: TOP, one line, one orange punch word
type Cap = { from: number; to: number; words: string[]; punch: number; at: number };
export const CAPS: Cap[] = [
  { from: h("what"), to: S[1], words: ["HEARING:", "UNLOCKED"], punch: 1, at: FLASH },
  { from: S[1], to: S[2], words: ["SILENCE", "IS", "GONE"], punch: 2, at: RETURN },
  { from: S[2], to: S[3], words: ["HEAR", "THE", "WIND-UP"], punch: 2, at: INHALE },
  { from: S[3], to: S[4], words: ["A", "CLUE", "ISN'T", "PROOF"], punch: 3, at: PROOF },
  { from: S[4], to: S[5], words: ["9.95", "METRES", "AWAY"], punch: 1, at: STAMP },
  { from: S[5], to: S[6], words: ["TRAIN", "YOUR", "EAR"], punch: 2, at: h("train") },
  { from: S[6], to: S[7], words: ["SIGNAL", "ISN'T", "TRUTH"], punch: 2, at: h("truth") },
  { from: S[7], to: END - 8, words: ["WOULD", "YOU", "TAKE IT?"], punch: 2, at: h("take") },
];
export const TopCaption: React.FC = () => {
  const f = useCurrentFrame();
  const c = CAPS.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  const inK = pop(f, c.from, 420, 16);
  const chars = c.words.join(" ").length;
  const size = Math.min(96, 940 / (chars * 0.64));
  const out = f > c.to - 5 ? (c.to - f) / 5 : 1;
  return (
    <div style={{ position: "absolute", left: 20, right: 20, top: 250, textAlign: "center", opacity: out }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: size, lineHeight: 1.1, color: "#FFFFFF", whiteSpace: "nowrap", transform: `scale(${0.82 + 0.18 * inK})`, ...STROKE, textShadow: "0 6px 18px rgba(0,0,0,0.6)" }}>
        {c.words.map((w, i) => {
          const isP = i === c.punch;
          const lit = isP && f >= c.at;
          const pk = isP ? pop(f, c.at, 500, 12) : 0;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                marginRight: i < c.words.length - 1 ? (isP ? "0.42em" : "0.3em") : 0,
                transformOrigin: "left center",
                color: lit ? ORANGE : "#FFFFFF",
                transform: `scale(${1 + (lit ? (1 - pk) * 0.5 + 0.06 : 0)})`,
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

// ---------------------------------------------------------------- labelled sound layers (anchored to 3D points)
export const Tag: React.FC<{ x: number; y: number; dx?: number; dy?: number; text: string; color?: string; k: number; strike?: number; small?: boolean }> = ({
  x,
  y,
  dx = 0,
  dy = -150,
  text,
  color = GOLD,
  k,
  strike = 0,
  small = false,
}) => {
  if (k <= 0) return null;
  const s = 0.6 + 0.4 * Math.min(1, k * 1.4) + Math.max(0, 0.2 - Math.abs(k - 0.25)) * 1.5;
  const tx = x + dx;
  const ty = y + dy;
  const o = Math.min(1, k * 2) * (1 - strike * 0.55);
  return (
    <>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: o, filter: GLOW }}>
        <line x1={x} y1={y} x2={tx} y2={ty + 30} stroke={color} strokeWidth={3} strokeDasharray="8 6" />
        <circle cx={x} cy={y} r={7} fill={color} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: tx,
          top: ty,
          transform: `translate(-50%, -50%) scale(${s})`,
          opacity: o,
          padding: small ? "6px 16px" : "10px 24px",
          borderRadius: 999,
          background: "rgba(10,10,18,0.82)",
          border: `3px solid ${color}`,
          boxShadow: `0 0 22px ${color}88`,
          fontFamily: "Montserrat",
          fontWeight: 800,
          fontSize: small ? 30 : 40,
          letterSpacing: 2,
          color,
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ position: "relative" }}>
          {text}
          {strike > 0 ? <span style={{ position: "absolute", left: -6, right: -6, top: "52%", height: 5, background: "#FF4A4A", transform: `scaleX(${strike})`, transformOrigin: "left" }} /> : null}
        </span>
      </div>
    </>
  );
};
const P = (cam: Cam, w: V3) => project(cam, w);

export const EffectTags: React.FC<{ f: number; cam: Cam }> = ({ f, cam }) => {
  if (f < S[1] || f >= S[2]) return null;
  const strike = smooth(ramp(f, DELETE, 10)) * (1 - smooth(ramp(f, RETURN, 6)));
  const k = (a: number) => ramp(f, a, 12) * (1 - ramp(f, S[2] - 8, 8));
  const hc = P(cam, chestOf(GUESTS[HEART_LABEL]));
  const br = P(cam, mouthOf(GUESTS[BREATHER]));
  const m0 = mouthOf(GUESTS[PAIR[0]]);
  const m1 = mouthOf(GUESTS[PAIR[1]]);
  const wh = P(cam, [(m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2, (m0[2] + m1[2]) / 2]);
  const wk = walkerAt(f);
  const sh = P(cam, [wk[0], 0.08, wk[2]]);
  const tr = P(cam, [0.6, 1.0, -5.8]);
  return (
    <>
      {hc[2] ? <Tag x={hc[0]} y={hc[1]} dy={-170} text="HEARTBEAT" color="#FF7A5A" k={k(HEART_ON + 6)} strike={strike} /> : null}
      {br[2] ? <Tag x={br[0]} y={br[1]} dx={60} dy={-160} text="BREATH" color="#9AE0FF" k={k(BREATH_ON)} strike={strike} /> : null}
      {wh[2] ? <Tag x={wh[0]} y={wh[1]} dx={-40} dy={-170} text="WHISPER" color="#E6A0FF" k={k(WHISPER_ON)} strike={strike} /> : null}
      {sh[2] ? <Tag x={sh[0]} y={sh[1]} dy={110} text="SHOES" color="#7AF0B0" k={k(SHOES_ON)} strike={strike} /> : null}
      {tr[2] ? <Tag x={tr[0]} y={tr[1]} dy={-130} text="TRAFFIC" k={k(TRAFFIC)} small /> : null}
    </>
  );
};

// ---------------------------------------------------------------- beat 3: telegraph tags + the reaction readout
export const FightTags: React.FC<{ f: number; cam: Cam }> = ({ f, cam }) => {
  if (f < S[2] || f >= READOUT) return null;
  const k = (a: number) => ramp(f, a, 8) * (1 - ramp(f, PUNCH + 6, 8));
  const c = P(cam, ATK_CHEST(f));
  const s = P(cam, ATK_SHOULDER(f));
  const he = P(cam, ATK_HEEL(f));
  return (
    <>
      {c[2] ? <Tag x={c[0]} y={c[1]} dx={0} dy={-260} text="1 · INHALE" color="#9AE0FF" k={k(INHALE)} /> : null}
      {s[2] ? <Tag x={s[0]} y={s[1]} dx={-120} dy={-140} text="2 · FABRIC" k={k(FABRIC)} /> : null}
      {he[2] ? <Tag x={he[0]} y={he[1]} dx={110} dy={-120} text="3 · HEEL" color="#FF9A4A" k={k(HEEL)} /> : null}
    </>
  );
};
export const ReactionReadout: React.FC<{ f: number }> = ({ f }) => {
  if (f < READOUT || f >= S[3]) return null;
  const inK = pop(f, READOUT, 260, 18);
  const out = f > S[3] - 6 ? (S[3] - f) / 6 : 1;
  const ms = Math.round(200 * smooth(ramp(f, TWO - 4, 14)));
  const W = 820;
  // timeline: inhale .. punch (+200 ms) mapped onto the bar
  const a0 = INHALE;
  const a1 = PUNCH + 14;
  const X = (fr: number) => ((fr - a0) / (a1 - a0)) * W;
  const normal = smooth(ramp(f, CLOCK, 10));
  const you = smooth(ramp(f, h("starting"), 8));
  const early = pop(f, EARLY, 380, 12);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1340, opacity: out, transform: `translateY(${(1 - inK) * 80}px)` }}>
      <div style={{ background: "rgba(10,10,18,0.86)", border: `3px solid ${GOLD}`, borderRadius: 26, padding: "26px 40px 34px", boxShadow: `0 0 30px rgba(255,200,58,0.35)` }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 22, fontFamily: "Montserrat", fontWeight: 800, color: "#FFFFFF" }}>
          <span style={{ fontSize: 44, letterSpacing: 3, opacity: 0.85 }}>REACTION:</span>
          <span style={{ fontFamily: "Anton", fontSize: 96, color: GOLD, lineHeight: 1 }}>{ms}</span>
          <span style={{ fontSize: 44, color: GOLD }}>ms</span>
          <span style={{ fontSize: 30, opacity: 0.6, marginLeft: "auto" }}>≈ 1/5 s</span>
        </div>
        <svg width={W} height={150} style={{ marginTop: 14, overflow: "visible" }}>
          <line x1={0} y1={60} x2={W} y2={60} stroke="rgba(255,255,255,0.35)" strokeWidth={4} />
          {[
            [INHALE, "INHALE", "#9AE0FF"],
            [FABRIC, "FABRIC", GOLD],
            [HEEL, "HEEL", "#FF9A4A"],
            [PUNCH, "PUNCH", "#FFFFFF"],
          ].map(([fr, l, c]) => (
            <g key={l as string}>
              <circle cx={X(fr as number)} cy={60} r={10} fill={c as string} />
              <text x={X(fr as number)} y={30} textAnchor="middle" fill={c as string} fontFamily="Montserrat" fontWeight={800} fontSize={24}>
                {l as string}
              </text>
            </g>
          ))}
          {/* the normal starting gun: 200 ms after the punch launches */}
          <g opacity={0.35 + normal * 0.65}>
            <rect x={X(PUNCH)} y={52} width={X(PUNCH + 6) - X(PUNCH)} height={16} fill="#FF4A4A" />
            <text x={X(PUNCH + 6)} y={112} textAnchor="end" fill="#FF6A6A" fontFamily="Montserrat" fontWeight={800} fontSize={24}>
              NORMAL START
            </text>
          </g>
          {/* yours: at the inhale */}
          <g opacity={you}>
            <polygon points={`${X(INHALE) - 14},${92} ${X(INHALE) + 14},${92} ${X(INHALE)},${74}`} fill={ORANGE} />
            <text x={X(INHALE)} y={124} textAnchor="start" fill={ORANGE} fontFamily="Montserrat" fontWeight={800} fontSize={26}>
              YOUR START
            </text>
          </g>
        </svg>
      </div>
      {f >= EARLY ? (
        <div
          style={{
            position: "absolute",
            right: 10,
            top: -70,
            transform: `rotate(-6deg) scale(${1.8 - early * 0.8})`,
            opacity: Math.min(1, early * 2),
            fontFamily: "Anton",
            fontSize: 74,
            color: "#0B0B10",
            background: ORANGE,
            padding: "4px 22px",
            borderRadius: 10,
            border: "5px solid #0B0B10",
          }}
        >
          STARTED EARLY
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- beat 4: the waveform over his voice
export const VoiceWave: React.FC<{ f: number; cam: Cam; head: V3 }> = ({ f, cam, head }) => {
  if (f < ALLIN - 6 || f >= PROOF + 40) return null;
  const [x, y] = P(cam, head);
  const W = 560;
  const Hh = 150;
  const draw = ramp(f, ALLIN - 2, 26);
  const jagX = W * 0.68;
  const jag = f >= TREMOR;
  const o = (1 - ramp(f, PROOF + 24, 16)) * ramp(f, ALLIN - 6, 6);
  const pts: string[] = [];
  for (let i = 0; i <= 140; i++) {
    const u = i / 140;
    if (u > draw) break;
    const xx = u * W;
    const env = u < 0.08 || u > 0.94 ? 0.08 : 0.5 + 0.5 * Math.sin(u * 11) ** 2;
    let yy = Math.sin(u * 140 + (i % 3)) * env * 34 + Math.sin(u * 61) * env * 10;
    // the micro-tremor: one jagged spike
    if (Math.abs(xx - jagX) < 14) yy += (i % 2 ? -1 : 1) * (jag ? 62 : 30) * (1 - Math.abs(xx - jagX) / 14);
    pts.push(`${xx.toFixed(1)},${(Hh / 2 + yy).toFixed(1)}`);
  }
  const circ = smooth(ramp(f, CIRCLE, 12));
  const cx = Math.min(940, Math.max(140, x));
  const cy = Math.max(470, y - 250);
  return (
    <div style={{ position: "absolute", left: cx - W / 2, top: cy - Hh / 2, width: W, height: Hh, opacity: o }}>
      <div style={{ position: "absolute", inset: -18, background: "rgba(10,10,18,0.7)", borderRadius: 24, border: "2px solid rgba(255,200,58,0.45)" }} />
      <div style={{ position: "absolute", left: 0, top: -54, fontFamily: "Montserrat", fontWeight: 800, fontSize: 30, color: "rgba(255,255,255,0.85)", letterSpacing: 2 }}>“I’M ALL IN.”</div>
      <svg width={W} height={Hh} style={{ position: "absolute", inset: 0, overflow: "visible", filter: GLOW }}>
        <polyline points={pts.join(" ")} fill="none" stroke={GOLD} strokeWidth={4} strokeLinejoin="round" />
        {circ > 0 ? (
          <ellipse cx={jagX} cy={Hh / 2} rx={52} ry={84} fill="none" stroke={ORANGE} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform={`rotate(-8 ${jagX} ${Hh / 2})`} />
        ) : null}
      </svg>
      {circ > 0.6 ? (
        <div style={{ position: "absolute", left: jagX + 70, top: Hh / 2 + 40, fontFamily: "Montserrat", fontWeight: 800, fontSize: 30, color: ORANGE, whiteSpace: "nowrap", opacity: (circ - 0.6) / 0.4, ...STROKE, WebkitTextStroke: "6px #0B0B10" }}>
          MICRO-TREMOR
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- beat 5: 9.95 m stamp (hero) + the small calculation
export const EchoMath: React.FC<{ f: number; cam: Cam; wall: V3 }> = ({ f, cam, wall }) => {
  if (f < CLAP || f >= S[5]) return null;
  const out = f > S[5] - 6 ? (S[5] - f) / 6 : 1;
  const ms = Math.round(58 * ramp(f, CLAP, BACK - CLAP));
  const calc = "343 m/s × 0.058 s ÷ 2";
  const n = Math.round(calc.length * ramp(f, CALC, Math.max(10, STAMP - CALC - 4)));
  const [x, y] = P(cam, wall);
  const st = pop(f, STAMP, 420, 14);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out }}>
      {f >= STAMP ? (
        <div
          style={{
            position: "absolute",
            left: x,
            top: y,
            transform: `translate(-50%, -50%) rotate(-4deg) scale(${2.2 - st * 1.2})`,
            opacity: Math.min(1, st * 2),
            fontFamily: "Anton",
            fontSize: 210,
            lineHeight: 1,
            color: GOLD,
            WebkitTextStroke: "10px #0B0B10",
            paintOrder: "stroke fill",
            filter: GLOW,
            whiteSpace: "nowrap",
          }}
        >
          9.95 m
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 120, right: 120, top: 1430, background: "rgba(10,12,20,0.82)", border: "2px solid rgba(255,200,58,0.55)", borderRadius: 22, padding: "18px 30px", fontFamily: "Montserrat", fontWeight: 800, color: "#FFFFFF" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, letterSpacing: 2 }}>
          <span style={{ opacity: 0.7 }}>ECHO RETURNS</span>
          <span style={{ color: GOLD }}>{ms} ms</span>
        </div>
        <div style={{ marginTop: 10, fontSize: 34, color: "rgba(255,255,255,0.92)", minHeight: 42 }}>
          {calc.slice(0, n)}
          {f >= STAMP ? <span style={{ color: GOLD }}> = 9.95 m</span> : f >= CALC && f % 16 < 8 ? "▍" : ""}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- beat 6: L/R chips lit by the alternating tones
export const ToneChips: React.FC<{ f: number }> = ({ f }) => {
  if (f < S[5] + 20 || f >= S[6]) return null;
  const side = toneSide(f);
  return (
    <>
      {(["L", "R"] as const).map((s) => {
        const on = side === s;
        return (
          <div
            key={s}
            style={{
              position: "absolute",
              top: 70,
              [s === "L" ? "left" : "right"]: 44,
              padding: "10px 26px",
              borderRadius: 16,
              background: on ? GOLD : "rgba(20,20,28,0.75)",
              border: `3px solid ${on ? GOLD : "rgba(255,200,58,0.35)"}`,
              boxShadow: on ? `0 0 34px ${GOLD}` : undefined,
              transform: `scale(${on ? 1.12 : 1})`,
              transformOrigin: s === "L" ? "left center" : "right center",
              fontFamily: "Anton",
              fontSize: 46,
              color: on ? "#0B0B10" : GOLD,
            }}
          >
            {s === "L" ? "◀ L" : "R ▶"}
          </div>
        );
      })}
    </>
  );
};
export const Melody: React.FC<{ f: number }> = ({ f }) => {
  const a = h("comparisons");
  if (f < a || f >= S[6]) return null;
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, filter: GLOW }}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const k = ramp(f, a + i * 4, 26);
        if (k <= 0 || k >= 1) return null;
        const x = 300 + i * 95;
        const y = 820 - k * 260 - (i % 3) * 40;
        return (
          <g key={i} transform={`translate(${x} ${y})`} opacity={1 - k * k}>
            <ellipse cx={0} cy={0} rx={22} ry={16} fill={GOLD} transform="rotate(-20)" />
            <line x1={19} y1={-4} x2={19} y2={-70} stroke={GOLD} strokeWidth={6} />
          </g>
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- beat 7: overload tags flicker, then ONE
export const OverloadTags: React.FC<{ f: number; cam: Cam; one: V3 }> = ({ f, cam, one }) => {
  if (f < S[6] || f >= S[7]) return null;
  const names = ["HEARTBEAT", "BREATH", "WHISPER", "SHOES", "TRAFFIC", "CHATTER", "HEARTBEAT", "GLASSES", "BREATH", "LAUGH"];
  const show = f >= REFLECT_OFF + 14 && f < COLLAPSE;
  const [ox, oy, ov] = P(cam, one);
  return (
    <>
      {show
        ? GUESTS.slice(0, 10).map((g, i) => {
            const [x, y, v] = P(cam, chestOf(g));
            const flick = (Math.floor(f / 3) + i) % 4 !== 0;
            return v && flick ? <Tag key={i} x={x} y={y} dy={-110 - (i % 3) * 40} dx={(i % 2 ? 1 : -1) * 30} text={names[i]} k={ramp(f, REFLECT_OFF + 14 + i * 2, 6)} small color={["#FF7A5A", "#9AE0FF", "#E6A0FF", "#7AF0B0", GOLD][i % 5]} /> : null;
          })
        : null}
      {f >= ONE_BEAT && ov ? <Tag x={ox} y={oy} dy={-200} text="ONE HEARTBEAT" color="#FF7A5A" k={ramp(f, ONE_BEAT, 10)} /> : null}
    </>
  );
};

// ---------------------------------------------------------------- beat 1: the flash + eyes opening
export const Flash: React.FC<{ f: number }> = ({ f }) => {
  const white = f >= FLASH && f < EYES + 2 ? 1 : decay(f, EYES + 2, 10) * 0.8;
  const lid = f >= EYES && f < EYES + 18 ? 1 - smooth((f - EYES) / 18) : 0;
  const closed = f >= FLASH + 3 && f < EYES;
  const hh = 960 * lid;
  return (
    <>
      {white > 0 ? <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: white }} /> : null}
      {closed ? <div style={{ position: "absolute", inset: 0, background: "#000" }} /> : null}
      {lid > 0 ? (
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
          <path d={`M0,0 H1080 V${hh} Q540,${hh + 300 * lid} 0,${hh} Z`} fill="#000" />
          <path d={`M0,1920 H1080 V${1920 - hh} Q540,${1920 - hh - 300 * lid} 0,${1920 - hh} Z`} fill="#000" />
        </svg>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------- beat 8: a tiny sound-wave at the frame edge, source unseen
export const EdgeWave: React.FC<{ f: number }> = ({ f }) => {
  if (f < EDGE_WAVE) return null;
  const k = ramp(f, EDGE_WAVE, 20);
  const pts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const x = i * 4;
    const y = 980 + Math.sin(i * 0.7 - f * 0.5) * 16 * (1 - i / 40) * k;
    pts.push(`${x},${y}`);
  }
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, filter: GLOW, opacity: k * (0.6 + 0.4 * Math.sin(f * 0.4)) }}>
      <polyline points={pts.join(" ")} fill="none" stroke={GOLD} strokeWidth={4} />
      {[0, 1].map((i) => {
        const a = ((f - EDGE_WAVE) / 24 + i * 0.5) % 1;
        return <circle key={i} cx={-30} cy={980} r={40 + a * 120} fill="none" stroke={GOLD} strokeWidth={3} opacity={(1 - a) * k} />;
      })}
    </svg>
  );
};
