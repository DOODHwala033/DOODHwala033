import "@fontsource/anton/400.css";
import "@fontsource/montserrat/800.css";
import { ThreeCanvas } from "@remotion/three";
import { spring, useCurrentFrame } from "remotion";
import { Glow } from "../WheelBattle2/fx";
import { BaseCharacter } from "../InkMan/BaseCharacter";
import { gapState, h, LATE, S, seenAt } from "./fight";
import { FPS, WORDS } from "./timing";

const ORANGE = "#FF8A1E";
const pop = (f: number, at: number, stiffness = 320, damping = 13) =>
  f < at ? 0 : spring({ frame: f - at, fps: FPS, config: { stiffness, damping } });
const STROKE = {
  WebkitTextStroke: "8px #0B0B10",
  paintOrder: "stroke fill",
} as const;

// ---------------------------------------------------------------- chips
const Chip: React.FC<{ txt: string; side: "l" | "r"; color: string; fill?: string; s: number; top: number }> = ({ txt, side, color, fill, s, top }) => (
  <div
    style={{
      position: "absolute",
      top,
      [side === "l" ? "left" : "right"]: 40,
      padding: "12px 24px",
      borderRadius: 14,
      background: fill ?? "rgba(14,14,26,0.84)",
      border: `4px solid ${color}`,
      color: "#FFFFFF",
      fontFamily: "Anton",
      fontSize: 48,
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
export const Chips: React.FC = () => {
  const f = useCurrentFrame();
  const loop = f >= S[7];
  const slam = f < 2 ? 1 : pop(f, 2);
  const s = 1 + (1 - slam) * 0.35;
  const seen = !loop && f >= seenAt;
  const ss = seen ? 1 + (1 - pop(f, seenAt, 380, 11)) * 0.3 : s;
  const clipped = !loop && f >= S[6];
  const cs = clipped ? 1 + (1 - pop(f, S[6], 380, 11)) * 0.4 : s;
  return (
    <>
      <Chip txt={seen ? "SEEN: \u2713" : "SEEN: ?"} side="l" color={seen ? "#4AE07A" : "#9AB8FF"} fill={seen ? "#1E8A44" : undefined} s={ss} top={70} />
      <Chip txt={clipped ? "DODGED: \u2717 CLIPPED" : "DODGED: ?"} side="r" color={clipped ? "#FFF2E0" : "#FF8A8A"} fill={clipped ? ORANGE : undefined} s={cs} top={70} />
    </>
  );
};

// ---------------------------------------------------------------- reaction gap bar
// EYE = when Luffy sees it; BODY = when he actually moves. The distance
// between the two markers IS the argument.
export const GapBar: React.FC = () => {
  const f = useCurrentFrame();
  const { eye, bodyIn, widen } = gapState(f);
  if (!eye) return null;
  const inK = pop(f, S[1], 300, 16);
  const W = 860;
  const xe = 0.2 * W;
  const pulse = widen ? 0.5 + 0.5 * Math.sin(f * 0.35) : 0;
  const xb = (0.56 + widen * 0.14) * W;
  const bx = xe + (xb - xe) * bodyIn;
  const Marker: React.FC<{ x: number; label: string; color: string; o?: number }> = ({ x, label, color, o = 1 }) => (
    <div style={{ position: "absolute", left: x - 60, top: -54, width: 120, textAlign: "center", opacity: o }}>
      <div style={{ fontFamily: "Anton", fontSize: 30, color, ...STROKE, WebkitTextStroke: "5px #0B0B10" }}>{label}</div>
      <div style={{ margin: "4px auto 0", width: 0, height: 0, borderLeft: "14px solid transparent", borderRight: "14px solid transparent", borderTop: `18px solid ${color}` }} />
    </div>
  );
  return (
    <div style={{ position: "absolute", left: (1080 - W) / 2, top: 220, width: W, transform: `scaleX(${inK})` }}>
      <div style={{ position: "absolute", left: 0, top: -2, fontFamily: "Anton", fontSize: 26, color: "rgba(255,255,255,0.9)", transform: "translate(-4px, 22px)", ...STROKE, WebkitTextStroke: "5px #0B0B10" }}>REACTION GAP</div>
      <div style={{ position: "relative", height: 16, borderRadius: 8, background: "rgba(14,14,26,0.8)", border: "3px solid rgba(255,255,255,0.7)" }}>
        {bodyIn > 0 ? (
          <div style={{ position: "absolute", left: xe, width: bx - xe, top: 0, bottom: 0, borderRadius: 6, background: `rgba(255,${Math.round(90 - pulse * 40)},60,${0.75 + pulse * 0.25})`, boxShadow: widen ? `0 0 ${18 + pulse * 20}px #FF5A3A` : undefined }} />
        ) : null}
        <Marker x={xe} label="EYE" color="#5AE8FF" />
        {bodyIn > 0 ? <Marker x={bx} label="BODY" color="#FF7A5A" o={bodyIn} /> : null}
      </div>
      {bodyIn >= 1 ? (
        <div style={{ position: "absolute", left: (xe + bx) / 2 - 140, width: 280, top: 22, textAlign: "center", fontFamily: "Anton", fontSize: 30, color: "#FFD0C0", ...STROKE, WebkitTextStroke: "5px #0B0B10", transform: `scale(${1 + pulse * 0.12})` }}>
          {LATE} FRAMES LATE
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- top captions
// One line at a time, white, ONE orange keyword (phrase) per line.
const KEYS: string[][][] = [
  [["sees", "it", "coming"]],
  [["not", "extra", "speed"]],
  [["few", "seconds", "ahead"]],
  [["reach", "it"]],
  [["still"]],
  [["reaction"]],
  [["not", "impossible", "to", "hit"]],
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
        top: 340,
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
              marginRight: i < L.toks.length - 1 ? "0.26em" : 0,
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

// ---------------------------------------------------------------- goalkeeper insert (beat 4)
// He reads the shot early, dives the right way — and the ball still beats
// his fingertips into the corner. Net ripple. Disc wipes out.
const Keeper: React.FC<{ k: number; read: number }> = ({ k, read }) => {
  // k: 0..1 through the dive (jump arc to his right / screen left)
  const e = k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(1 - k, 2);
  const x = -1.05 * e;
  const y = Math.sin(Math.PI * Math.min(1, k * 1.15)) * 0.42;
  const roll = 1.2 * e;
  const pose = {
    ground: k <= 0,
    lean: k <= 0 ? 0.2 : 0.05,
    kneeL: k <= 0 ? 0.5 : 0.25,
    kneeR: k <= 0 ? 0.5 : 0.6,
    thighL: k <= 0 ? -0.2 : 0.1,
    thighR: k <= 0 ? 0.1 : -0.5,
    headYaw: read * 0.5,
    armL: { x: k <= 0 ? -0.6 : -2.9, z: k <= 0 ? 0.5 : 0.3, elbow: k <= 0 ? -0.9 : -0.1, curl: 0.1 },
    armR: { x: k <= 0 ? -0.6 : -2.7, z: k <= 0 ? 0.5 : 0.5, elbow: k <= 0 ? -0.9 : -0.2, curl: 0.1 },
  };
  return (
    <group position={[x, y, 0]} rotation={[0, 0, roll]}>
      <BaseCharacter skin={KEEPER} pose={pose} face={{ mouth: k > 0 ? "teeth" : "line", eyeOpen: 1.2, look: [read * 8, 0] }} />
    </group>
  );
};
const KEEPER = { skin: "#E8B890", jacket: "#2AC86A", pants: "#1A1A22", shirt: "#2AC86A", tie: null, shoes: "#F0F0F0", upper: "#2AC86A", forearm: "#2AC86A", cuff: "#F0F0F0" };
export const KeeperInsert: React.FC = () => {
  const f = useCurrentFrame();
  const a = S[3];
  const b = S[4];
  if (f < a - 2 || f >= b) return null;
  const inn = pop(f, a, 260, 16);
  // wipe out: the disc slides off left
  const outK = Math.max(0, (f - (b - 9)) / 9);
  const kRead = h("knows"); // keeper's eyes go to the corner early
  const kick = h("corner") - 6;
  const ballT = (f - kick) / 16; // ball flight 0..1
  const dive = (f - (h("dive") - 4)) / 14;
  const read = Math.min(1, Math.max(0, (f - kRead) / 6));
  const bt = Math.min(1, Math.max(0, ballT));
  // ball: from the spot (front) into the top-left corner, just past his hand
  const ball: [number, number, number] = [-1.55 * bt, 0.12 + 1.55 * bt - 0.25 * bt * bt, 3.2 - 3.35 * bt];
  const net = ballT >= 1 ? Math.max(0, 1 - (f - kick - 16) / 14) : 0;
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
        transform: `translateX(${-outK * 1100}px) scale(${inn})`,
        background: "linear-gradient(#7EC8FF, #CDEBFF 55%, #5AB85A 56%, #3E9A3E)",
      }}
    >
      <ThreeCanvas width={D} height={D} camera={{ position: [0, 1.0, 5.6], fov: 38 }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[2, 5, 4]} intensity={2.2} />
        <group position={[0, -1.0, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[12, 12]} />
            <meshStandardMaterial color="#4AAE4A" />
          </mesh>
          {/* goal frame + net (bulges where the ball lands) */}
          {[-1.8, 1.8].map((x) => (
            <mesh key={x} position={[x, 1.0, -0.2]}>
              <cylinderGeometry args={[0.05, 0.05, 2.0, 10]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
          ))}
          <mesh position={[0, 2.0, -0.2]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.05, 0.05, 3.7, 10]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0, 1.0, -0.75]} scale={[1, 1, 1]}>
            <planeGeometry args={[3.6, 2.0, 18, 10]} />
            <meshBasicMaterial color="#FFFFFF" wireframe transparent opacity={0.55} />
          </mesh>
          {net > 0 ? <mesh position={[-1.4, 1.6, -0.9 - net * 0.25]} scale={[net, net, net]}><sphereGeometry args={[0.35, 12, 8]} /><meshBasicMaterial color="#FFFFFF" wireframe transparent opacity={0.6} /></mesh> : null}
          <Keeper k={dive} read={read} />
          <mesh position={ball}>
            <icosahedronGeometry args={[0.13, 1]} />
            <meshStandardMaterial color="#FFFFFF" flatShading />
          </mesh>
          {ballT > 0 && ballT < 1 ? <Glow position={ball} size={0.6} color="#FFFFFF" opacity={0.5} /> : null}
        </group>
      </ThreeCanvas>
    </div>
  );
};

// ---------------------------------------------------------------- verdict stamp
export const Stamp: React.FC = () => {
  const f = useCurrentFrame();
  const at = S[6];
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
        STILL HIT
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
      <Card letter="A" txt="SEEING AHEAD IS ENOUGH" color="#7A5AFF" x={xa} top={720} />
      <Card letter="B" txt="SPEED STILL WINS" color="#E8323A" x={xb} top={960} />
    </>
  );
};
