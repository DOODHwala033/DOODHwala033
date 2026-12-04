import "@fontsource/anton/400.css";
import "@fontsource/montserrat/800.css";
import { ThreeCanvas } from "@remotion/three";
import { spring, useCurrentFrame } from "remotion";
import { rand } from "../Ep42/physics";
import { Glow } from "../WheelBattle2/fx";
import { counterAt, h, S, simFrame } from "./fight";
import { FPS, WORDS } from "./timing";

const ORANGE = "#FF8A1E";
const pop = (f: number, at: number, stiffness = 320, damping = 13) =>
  f < at ? 0 : spring({ frame: f - at, fps: FPS, config: { stiffness, damping } });
const STROKE = {
  WebkitTextStroke: "8px #0B0B10",
  paintOrder: "stroke fill",
} as const;

// ---------------------------------------------------------------- claim chips
const Chip: React.FC<{ txt: string; side: "l" | "r"; hot?: boolean; s: number; top: number }> = ({ txt, side, hot, s, top }) => (
  <div
    style={{
      position: "absolute",
      top,
      [side === "l" ? "left" : "right"]: 34,
      padding: "12px 22px",
      borderRadius: 14,
      background: hot ? ORANGE : "rgba(14,14,22,0.82)",
      border: `4px solid ${hot ? "#FFF2E0" : side === "l" ? "#FF5A5A" : "#9A7AFF"}`,
      color: "#FFFFFF",
      fontFamily: "Anton",
      fontSize: hot ? 54 : 40,
      letterSpacing: 1,
      transform: `scale(${s}) rotate(${side === "l" ? -1.5 : 1.5}deg)`,
      transformOrigin: side === "l" ? "left center" : "right center",
      boxShadow: "0 8px 22px rgba(0,0,0,0.35)",
      whiteSpace: "nowrap",
    }}
  >
    {txt}
  </div>
);
export const ClaimChips: React.FC = () => {
  const f = useCurrentFrame();
  const loop = f >= S[7];
  const slam = pop(f, Math.max(2, h("fifty1") + 2));
  const s = 1 + (1 - slam) * 0.35 * (f > 1 ? 1 : 0);
  const flip = !loop && f >= h("aim");
  const fs = flip ? 1 + (1 - pop(f, h("aim"), 380, 11)) * 0.4 : s;
  return (
    <>
      <Chip txt={flip ? "READ: BROKEN" : "SUKUNA READS EVERYTHING"} side="l" hot={flip} s={fs} top={196} />
      <Chip txt="TODO: UNREADABLE?" side="r" s={s} top={272} />
    </>
  );
};

// ---------------------------------------------------------------- swap counter
export const SwapCounter: React.FC = () => {
  const f = useCurrentFrame();
  const sf = simFrame(f);
  let v = counterAt(sf);
  // beat 6: the count flickers before it freezes
  const flick = f >= S[5] && f < S[6] && rand(f * 1.7) > 0.8;
  if (flick) v = v + Math.round((rand(f) - 0.5) * 8);
  const burst = v !== counterAt(sf - 1) || flick;
  const frozen = f >= h("hit") && f < S[7];
  return (
    <div
      style={{
        position: "absolute",
        top: 70,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          padding: "10px 26px",
          borderRadius: 16,
          background: "rgba(14,14,22,0.85)",
          border: `4px solid ${frozen ? "#7FD8FF" : burst ? ORANGE : "rgba(255,255,255,0.4)"}`,
          fontFamily: "Anton",
          fontSize: 50,
          color: "#FFFFFF",
          letterSpacing: 1,
          transform: `scale(${burst ? 1.08 : 1})`,
          boxShadow: burst ? `0 0 30px ${ORANGE}` : "0 8px 22px rgba(0,0,0,0.35)",
        }}
      >
        SWAPS THIS SECOND:{" "}
        <span style={{ color: frozen ? "#7FD8FF" : ORANGE, display: "inline-block", minWidth: 62, textAlign: "right" }}>{Math.max(0, v)}</span>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- top captions
// One line at a time, white, ONE orange keyword (phrase) per line.
const KEYS: string[][][] = [
  [["fifty"]],
  [["isnt"]],
  [["cursed", "energy"], ["fifty"]],
  [["teleport"]],
  [["swaps"]],
  [["one", "clean", "hit"]],
  [["verdict"]],
  [],
];
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, "");
type Tok = { w: string; s: number; e: number; key: boolean };
const LINES: { s: number; e: number; toks: Tok[] }[] = (() => {
  const used = new Set<string>();
  // mark keyword words (first occurrence of each phrase in its scene)
  const isKey = WORDS.map(() => false);
  KEYS.forEach((phrases, sc) => {
    phrases.forEach((ph) => {
      for (let i = 0; i < WORDS.length; i++) {
        if (WORDS[i].scene !== sc) continue;
        if (ph.every((p, j) => WORDS[i + j] && norm(WORDS[i + j].w) === p)) {
          const id = `${sc}:${ph.join()}`;
          if (used.has(id)) break;
          used.add(id);
          ph.forEach((_, j) => (isKey[i + j] = true));
          break;
        }
      }
    });
  });
  // group keyword phrases as atomic units, then pack into <=18-char lines
  const units: { toks: Tok[]; len: number; lineStart: boolean }[] = [];
  for (let i = 0; i < WORDS.length; i++) {
    const w = WORDS[i];
    const tok = { w: w.w.replace(/[—]/g, "").toUpperCase(), s: w.s, e: w.e, key: isKey[i] };
    if (!tok.w) continue;
    const prev = units[units.length - 1];
    if (prev && isKey[i] && isKey[i - 1] && !w.lineStart) {
      prev.toks.push(tok);
      prev.len += tok.w.length + 1;
    } else units.push({ toks: [tok], len: tok.w.length, lineStart: w.lineStart });
  }
  const lines: { s: number; e: number; toks: Tok[] }[] = [];
  let cur: Tok[] = [];
  let len = 0;
  for (const u of units) {
    if (cur.length && (u.lineStart || len + 1 + u.len > 20 || (u.toks[0].key && cur.some((t) => t.key)))) {
      lines.push({ s: cur[0].s, e: cur[cur.length - 1].e, toks: cur });
      cur = [];
      len = 0;
    }
    cur.push(...u.toks);
    len += (len ? 1 : 0) + u.len;
  }
  if (cur.length) lines.push({ s: cur[0].s, e: cur[cur.length - 1].e, toks: cur });
  return lines;
})();
export const TopCaption: React.FC<{ hideFrom: number }> = ({ hideFrom }) => {
  const f = useCurrentFrame();
  if (f >= hideFrom) return null;
  const now = f / FPS;
  let li = -1;
  for (let i = 0; i < LINES.length; i++) if (LINES[i].s <= now + 0.03) li = i;
  if (li < 0) return null;
  const L = LINES[li];
  const next = LINES[li + 1];
  if (now > L.e + 0.6 && (!next || now < next.s)) return null;
  const inK = pop(f, Math.round(L.s * FPS) - 1, 420, 16);
  return (
    <div
      style={{
        position: "absolute",
        left: 30,
        right: 30,
        top: 360,
        textAlign: "center",
        fontFamily: "Montserrat",
        fontWeight: 800,
        fontSize: 64,
        lineHeight: 1.1,
        color: "#FFFFFF",
        ...STROKE,
        textShadow: "0 6px 16px rgba(0,0,0,0.5)",
        transform: `scale(${0.85 + 0.15 * inK})`,
        whiteSpace: "nowrap",
      }}
    >
      {L.toks.map((t, i) => {
        const said = now >= t.s - 0.03;
        return (
          <span
            key={i}
            style={{
              color: t.key ? ORANGE : "#FFFFFF",
              opacity: said ? 1 : 0.55,
              fontSize: t.key ? 74 : undefined,
              display: "inline-block",
              transform: `scale(${t.key && said && now < t.e + 0.1 ? 1.08 : 1})`,
            }}
          >
            {t.w}
            {i < L.toks.length - 1 ? " " : ""}
          </span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- shell game insert (beat 4)
const SLOT = [-0.62, 0, 0.62];
const SHUF: [number, number, number, number][] = [
  // [start, end, slotA, slotB] (frames relative to the insert start)
  [26, 40, 1, 0],
  [44, 58, 0, 2],
  [62, 76, 2, 1],
  [80, 92, 1, 0],
];
const cupX = (cup: number, k: number): [number, number] => {
  let slot = cup;
  let z = 0;
  let x = SLOT[slot];
  for (const [a, b, sa, sb] of SHUF) {
    if (k < a) break;
    if (slot !== sa && slot !== sb) continue;
    const to = slot === sa ? sb : sa;
    if (k >= b) {
      slot = to;
      x = SLOT[slot];
      continue;
    }
    const u = (k - a) / (b - a);
    const e = u * u * (3 - 2 * u);
    x = SLOT[slot] + (SLOT[to] - SLOT[slot]) * e;
    z = Math.sin(Math.PI * e) * (slot === sa ? 0.32 : -0.32);
    return [x, z];
  }
  return [x, z];
};
const Cup: React.FC<{ x: number; z: number; lift: number }> = ({ x, z, lift }) => (
  <group position={[x, 0.21 + lift * 0.42, z]} rotation={[0, 0, lift * 0.25]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.15, 0.22, 0.42, 28]} />
      <meshPhysicalMaterial color="#D8342C" roughness={0.35} clearcoat={0.6} />
    </mesh>
    <mesh position={[0, -0.12, 0]}>
      <cylinderGeometry args={[0.203, 0.211, 0.05, 28]} />
      <meshStandardMaterial color="#FFF4E6" />
    </mesh>
  </group>
);
export const CupsInsert: React.FC = () => {
  const f = useCurrentFrame();
  const a = S[3];
  const b = S[4];
  if (f < a - 2 || f >= b) return null;
  const k = f - a;
  const inn = pop(f, a, 260, 16);
  const outK = Math.max(0, (f - (b - 8)) / 8);
  const sc = inn * (1 - outK);
  // lifts: ball under the middle cup (cup 1) at the start; the last lift
  // (on "targets") shows it's gone; it pops under cup 2 on "teleport"
  const tLift = h("targets") - a;
  const tTel = h("teleport") - a;
  const liftOf = (cup: number) => {
    const bump = (c: number, d: number) => Math.max(0, Math.min(1, (k - c) / 5, (c + d - k) / 5));
    let l = 0;
    if (cup === 1) l = Math.max(bump(8, 16), bump(tLift, 22));
    if (cup === 2) l = bump(tTel, 30);
    return l;
  };
  const ballCup = k >= tTel ? 2 : 1;
  const [bx, bz] = cupX(ballCup, k);
  const ballVis = (ballCup === 1 && k < 30) || (ballCup === 2 && k >= tTel);
  const flash = k >= tTel && k < tTel + 6 ? 1 - (k - tTel) / 6 : 0;
  const D = 820;
  return (
    <div
      style={{
        position: "absolute",
        left: (1080 - D) / 2,
        top: 640,
        width: D,
        height: D,
        borderRadius: "50%",
        overflow: "hidden",
        border: "12px solid #FFFFFF",
        boxShadow: "0 18px 60px rgba(0,0,0,0.55)",
        transform: `scale(${sc})`,
        background: "linear-gradient(#FFE6C8, #F0B888)",
      }}
    >
      <ThreeCanvas width={D} height={D} shadows camera={{ position: [0, 0, 3.1], fov: 36 }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[2, 4, 3]} intensity={2.2} castShadow />
        <group position={[0, -0.25, 0]} rotation={[0.55, 0, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[2.2, 48]} />
            <meshStandardMaterial color="#8A5A34" roughness={0.8} />
          </mesh>
          {[0, 1, 2].map((c) => {
            const [x, z] = cupX(c, k);
            return <Cup key={c} x={x} z={z} lift={liftOf(c)} />;
          })}
          {ballVis ? (
            <mesh position={[bx, 0.08 + (ballCup === 2 ? flash * 0.15 : 0), bz]} castShadow>
              <sphereGeometry args={[0.08, 20, 14]} />
              <meshPhysicalMaterial color="#FFC02A" roughness={0.3} clearcoat={0.8} />
            </mesh>
          ) : null}
          {flash > 0 ? <Glow position={[bx, 0.15, bz]} size={1.6 * flash + 0.3} color="#FFF0B0" opacity={flash} /> : null}
        </group>
      </ThreeCanvas>
    </div>
  );
};

// ---------------------------------------------------------------- verdict stamp
export const Stamp: React.FC = () => {
  const f = useCurrentFrame();
  const at = h("scramble");
  if (f < at || f >= S[7]) return null;
  const k = pop(f, at, 520, 18);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1020, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          padding: "14px 34px",
          border: "10px solid #E8232A",
          borderRadius: 18,
          color: "#E8232A",
          fontFamily: "Anton",
          fontSize: 118,
          letterSpacing: 3,
          background: "rgba(255,245,240,0.82)",
          transform: `rotate(-11deg) scale(${2.4 - 1.4 * k})`,
          opacity: Math.min(1, k * 2),
          boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
        }}
      >
        AIM: SCRAMBLED
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- A/B vote cards
const Card: React.FC<{ letter: string; txt: string; color: string; x: number; top: number }> = ({ letter, txt, color, x, top }) => (
  <div
    style={{
      position: "absolute",
      top,
      left: 50,
      right: 50,
      transform: `translateX(${x}px)`,
      display: "flex",
      alignItems: "center",
      gap: 26,
      padding: "22px 30px",
      borderRadius: 26,
      background: "rgba(14,14,22,0.88)",
      border: `6px solid ${color}`,
      boxShadow: "0 14px 40px rgba(0,0,0,0.45)",
    }}
  >
    <div
      style={{
        width: 110,
        height: 110,
        borderRadius: 22,
        background: color,
        color: "#FFFFFF",
        fontFamily: "Anton",
        fontSize: 86,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {letter}
    </div>
    <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 52, color: "#FFFFFF", lineHeight: 1.1 }}>{txt}</div>
  </div>
);
export const VoteCards: React.FC<{ end: number }> = ({ end }) => {
  const f = useCurrentFrame();
  if (f < S[7]) return null;
  const out = Math.max(0, (f - (end - 14)) / 10);
  const xa = (1 - pop(f, h("a8") - 2, 240, 18)) * -1100 - out * 1100;
  const xb = (1 - pop(f, h("b8") - 2, 240, 18)) * 1100 + out * 1100;
  return (
    <>
      <Card letter="A" txt="TODO CREATES THE OPENING" color="#7A5AFF" x={xa} top={720} />
      <Card letter="B" txt="SUKUNA CATCHES THE RHYTHM" color="#E8323A" x={xb} top={960} />
    </>
  );
};
