import "@fontsource/montserrat/800.css";
import "@fontsource/inter/800.css";
import { ThreeCanvas } from "@remotion/three";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { CamRig2 } from "../InkMan/ep/stage";
import { LpsCharacter, type Prop } from "../Lps/Character";
import { LOOKS, type Expr, type Look, type Pose } from "../Lps/design";
import { LpsLights } from "../Lps/Lights";
import { blinkLid, ease, samplePose, sampleExpr, withLife, type Key } from "../LpsEp02/motion";
import { partWorld } from "../LpsEp02/fk";
import { Overlays } from "./overlays";
import { ANCHORS, SET_LIGHT, SET_VIEWS } from "./sets06";
import { SHOTS, type Shot } from "./storyboard";
import { END, FPS, SHOT_FRAMES, WORDS } from "./timing";

export const LPS06_DURATION = END;
export const LPS06_FPS = FPS;
export const lps06Schema = z.object({ audioFile: z.string() });

// ---------------------------------------------------------------- cast looks
const H = LOOKS.henchman;
const LOOK: Record<string, Look> = {
  ...LOOKS,
  walterLab: { ...LOOKS.walter, top: "#F2C230", top2: "#E0B020", sleeve: "#F2C230", pants: "#F2C230", shoes: "#2A2A2A", cap: undefined, hood: "#F2C230", wear: "hazmat" },
  h1: { ...H, top: "#2E3440", sleeve: "#2E3440" },
  h2: { ...H, top: "#3A3226", sleeve: "#3A3226", skin: "#C99A78", hairStyle: "none" },
  h3: { ...H, top: "#26343A", sleeve: "#26343A", skin: "#E2BC98" },
  h4: { ...H, top: "#3A2A2E", sleeve: "#3A2A2E", skin: "#B98A68", hairStyle: "none" },
  hT: { ...H, top: "#34303E", sleeve: "#34303E", skin: "#E0B898" },
  r1: { ...LOOKS.thug, wear: "jacket" },
  r2: { ...LOOKS.thug, wear: "jacket", top: "#2A5A3A", sleeve: "#2A5A3A", skin: "#C49470" },
} as Record<string, Look>;
const lookFor = (c: string): Look => LOOK[c];

// ---------------------------------------------------------------- per-shot fixes (authoring layer over the storyboard)
const SET_OVERRIDE: Record<string, string> = {};
const CAM_FIX: Record<string, Partial<Shot["cam"]>> = {};
const YAW_FIX: Record<string, number> = {};
const KEY_FIX: Record<string, Record<string, Key[]>> = {};
// seated characters face the way their seat faces (the set layout wins over storyboard yaws)
const SEATS = new Set<string>([]);
let CUR_SHOT = "";
const yawOf = (c: { at: string; yaw: number }) => (YAW_FIX[CUR_SHOT] ?? (SEATS.has(c.at) ? (ANCHORS[c.at]?.yaw ?? c.yaw) : c.yaw));
const isLying = (pose: string) => pose.startsWith("lie_");
const EXTRA_CAST: Record<string, Shot["cast"]> = {};
const ROBOTS = new Set<string>([]);
const propsFor = (shot: string, c: string, lf: number, len: number, pose: string): { L?: Prop; R?: Prop } => {
  if (pose === "aim_one" || pose === "aim_gun" || pose === "order_point") return c === "walter" && pose === "order_point" ? {} : { R: "gun" };
  if (pose === "offer_photo") return { R: "photo" };
  if (pose === "hold_flask" || pose === "crouch_cover" || pose === "throw_flask") return { R: "flask" };
  return {};
};

// shot-specific acting on top of the keyed poses (all pure functions of the local frame)
type Act = { pose?: Partial<Pose>; expr?: Partial<Expr>; move?: number; lift?: number; turn?: number };
const GUARDS = new Set(["h1", "h2", "h3", "h4"]);
// where the ring of guards aims: at Johan until the flip in K27, at Walter after it
const aimYaw = (from: [number, number, number], to: [number, number, number]) => (Math.atan2(to[0] - from[0], to[2] - from[2]) * 180) / Math.PI;
const AT_WALTER = new Set(["K28", "K29", "K37", "K38", "K39"]);
const guardYaw = (shot: string, at: string, lf: number, len: number): number | undefined => {
  const g = ANCHORS[at]?.p;
  if (!g || !["K01", "K19", "K23", "K25", "K27", "K28", "K29", "K37", "K38", "K39"].includes(shot)) return undefined;
  const yJ = aimYaw(g, ANCHORS["wh.johan"].p);
  const yW = aimYaw(g, ANCHORS["wh.walter"].p);
  if (shot === "K27") {
    let d = yW - yJ;
    d = ((d + 540) % 360) - 180;
    return yJ + d * ease((lf - len * 0.25) / 8);
  }
  return AT_WALTER.has(shot) ? yW : yJ;
};
const act = (shot: string, c: string, lf: number, len: number, base: Pose): Act => {
  if (c === "walter") {
    if (shot === "K01" || shot === "K19") return { pose: { armR: { ...base.armR, wrist: Math.sin(lf * 1.7) * 0.02 } } };
    if (shot === "K17") return { pose: { armR: { ...base.armR, lift: 1.5 - 1.0 * ease((lf - 4) / 4), elbow: 0.1 + 0.6 * ease((lf - 4) / 4) } } };
    if (shot === "K20") return { pose: { headPitch: (base.headPitch ?? 0) + Math.max(0, Math.sin(lf * 0.5)) * 0.08 } };
    if (shot === "K30") return { move: -ease((lf - 4) / (len * 0.6)) * 2.0 };
    if (shot === "K39") return { pose: { armR: { ...base.armR, curl: 0.9 + 0.06 * ease((lf - len * 0.5) / 6) } } };
  }
  if (c === "johan") {
    if (shot === "K12") return { move: (lf / len) * 1.0 - 1.0 };
    if (shot === "K40") return { pose: { headRoll: 0.05 * ease(lf / 10) } };
  }
  if (GUARDS.has(c) && shot === "K25") return { move: ease(lf / 10) * 0.3 };
  if ((c === "h2" || c === "h3") && shot === "K09") return { move: (lf / len) * 1.5 };
  if (c === "hT" && shot === "K15") return { turn: -40 * ease((lf - 6) / 10) };
  return {};
};

// head twitches in the serious beats: sparse, sharp 3-frame jerks that decay, each one flickering the
// face (one lid squints, brows snap). Walter twitches hard (stress), guards jerk while being turned,
// Johan barely moves: a slow eerie tilt with one micro-twitch.
const TWITCH: Record<string, Record<string, number>> = {
  K01: { walter: 0.5 }, K02: { johan: 0.5 }, K06: { walter: 0.6 }, K10: { walter: 0.8 }, K13: { johan: 0.4, hT: 0.5 },
  K14: { hT: 0.9, h1: 0.9, h2: 0.9, h3: 0.9, h4: 0.9 }, K15: { hT: 0.7 }, K16: { r1: 0.7, r2: 0.7 }, K17: { walter: 0.6 }, K19: { walter: 1 }, K20: { walter: 1 },
  K21: { johan: 0.4 }, K23: { walter: 0.7, h1: 0.5, h2: 0.5, h3: 0.5, h4: 0.5 }, K24: { walter: 0.7 }, K25: { walter: 0.8 }, K26: { johan: 0.5, hT: 0.8 },
  K27: { walter: 1, h1: 0.6, h2: 0.6, h3: 0.6, h4: 0.6 }, K28: { walter: 1 }, K29: { walter: 1, h1: 0.8, h2: 0.8, h3: 0.8, h4: 0.8 }, K30: { walter: 1 },
  K32: { walter: 0.9 }, K33: { johan: 0.3 }, K34: { johan: 0.6 }, K35: { walter: 0.6, johan: 0.3 }, K36: { walter: 0.8 },
  K37: { walter: 0.7 }, K38: { walter: 0.7 }, K39: { walter: 1 }, K40: { johan: 0.5 },
};
const hash = (x: number) => {
  const v = Math.sin(x * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
const twitchAt = (shot: string, c: string, lf: number, seed: number) => {
  const amp = TWITCH[shot]?.[c];
  if (!amp) return null;
  const calm = c === "johan";
  const period = calm ? 34 : 13 + (seed % 5);
  const t = lf + seed * 7;
  const ph = t % period;
  const n = Math.floor(t / period);
  const jerk = ph < 1 ? ph : ph < 5 ? Math.exp(-(ph - 1) * 0.85) : 0;
  const r1 = hash(n + seed) - 0.5;
  const r2 = hash(n * 3.1 + seed) - 0.5;
  const tilt = calm ? 0.09 * ease(lf / 24) : 0; // Johan's slow head-tilt
  // eyes: stressed characters' gaze snaps between points (saccades, held ~9 frames); Johan's never moves
  const m = Math.floor((lf + seed * 5) / 9);
  const gaze: [number, number] = calm ? [0, 0] : [(hash(m + seed * 2) - 0.5) * 0.55 * amp, (hash(m * 1.7 + 9) - 0.5) * 0.25 * amp];
  return {
    gaze,
    calm,
    yaw: amp * jerk * r1 * (calm ? 0.08 : 0.26),
    roll: tilt + amp * jerk * r2 * (calm ? 0.06 : 0.2),
    pitch: amp * jerk * (calm ? 0.02 : 0.06),
    spike: amp * jerk,
  };
};

// ---------------------------------------------------------------- camera + targets
const rotY = (v: [number, number, number], yawDeg: number): [number, number, number] => {
  const a = (yawDeg * Math.PI) / 180;
  return [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
};
const fovOf = (lens: number) => (2 * Math.atan(36 / (2 * lens)) * 180) / Math.PI;

const camFor = (s: Shot, lf: number, len: number) => {
  const cam = { ...s.cam, ...(CAM_FIX[s.id] ?? {}) };
  const [who, part] = cam.target.split(".");
  let T: [number, number, number];
  let yaw: number;
  const castMember = s.cast.find((c) => c.c === who);
  if (castMember && LOOK[who]) {
    const a = ANCHORS[castMember.at];
    // aim at the real body part, sampled at the middle of the shot (stable framing)
    const keys = (KEY_FIX[s.id]?.[who] ?? castMember.keys) as Key[];
    const mid = samplePose(keys, len * 0.5, len / (s.dur * FPS));
    const pose0 = keys[0][1];
    if (isLying(pose0)) {
      // FK upright at the origin, then lay the body on its back (head toward -Z), then yaw + anchor
      const q = partWorld(mid, LOOK[who], [0, 0, 0], 0, part);
      const lyingP: [number, number, number] = [q[0], q[2] + 0.13, -q[1]];
      const r = rotY(lyingP, yawOf(castMember));
      T = [a.p[0] + r[0], r[1], a.p[2] + r[2]];
    } else {
      T = partWorld(mid, LOOK[who], a.p, yawOf(castMember), part);
    }
    if (who === "starplat") T = [T[0], T[1] + 0.15, T[2]]; // Stands float 15 cm up
    yaw = yawOf(castMember);
  } else {
    const a = ANCHORS[cam.target] ?? { p: [0, 1, 0] as [number, number, number], yaw: 0 };
    T = a.p;
    yaw = a.yaw;
  }
  const k = ease(lf / Math.max(1, len - 1));
  const mv = cam.move;
  const az = cam.az + (mv.orbit ?? 0) * k;
  const dist = cam.dist * (1 - (mv.push ?? 0) * k);
  const el = (Math.min(cam.el, 89) * Math.PI) / 180;
  const dir = rotY([0, 0, 1], yaw + az);
  const p: [number, number, number] = [T[0] + dir[0] * dist * Math.cos(el), T[1] + dist * Math.sin(el) + (mv.crane ?? 0) * k, T[2] + dir[2] * dist * Math.cos(el)];
  const panK = Math.tan(((mv.pan ?? 0) * Math.PI * k) / 180) * dist;
  const right = rotY([1, 0, 0], yaw + az);
  const t: [number, number, number] = [T[0] + right[0] * panK, T[1], T[2] + right[2] * panK];
  // top-down: nudge so lookAt never degenerates
  if (cam.el >= 80) p[2] += 0.001;
  return { p, t, fov: fovOf(cam.lens) };
};

// ---------------------------------------------------------------- captions (yellow, lowercase, accumulate 1-3 words)
type Chunk = { words: { w: string; s: number }[]; from: number; to: number; hook: boolean };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let cur: Chunk | null = null;
  WORDS.forEach((w, i) => {
    const prev = WORDS[i - 1];
    const brk = !cur || cur.words.length >= 3 || /[,.:?!]$/.test(prev?.w ?? "") || w.s - (prev?.e ?? 0) > 0.25;
    if (brk) {
      cur = { words: [], from: Math.round(w.s * FPS) - 1, to: 0, hook: i < 8 };
      out.push(cur);
    }
    cur!.words.push({ w: w.w.replace(/[,.:]+$/, "").toLowerCase(), s: w.s });
  });
  out.forEach((c, i) => (c.to = i + 1 < out.length ? out[i + 1].from : Math.round((WORDS[WORDS.length - 1].e + 0.4) * FPS)));
  return out;
})();
const Caption: React.FC<{ f: number; h: number }> = ({ f, h }) => {
  const ci = CHUNKS.findIndex((x) => f >= x.from && f < x.to);
  if (ci < 0) return null;
  const t = f / FPS;
  let c = CHUNKS[ci];
  let shown = c.words.filter((w) => w.s <= t + 0.02);
  // no blank frame between chunks: hold the previous chunk until the next word lands
  if (!shown.length && ci > 0) {
    c = CHUNKS[ci - 1];
    shown = c.words;
  }
  if (!shown.length) return null;
  const pop = Math.min(1, (f - Math.round(shown[shown.length - 1].s * FPS) + 1) / 4);
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: (c.hook ? 0.47 : 0.65) * h, textAlign: "center" }}>
      <span
        style={{
          fontFamily: "Montserrat", fontWeight: 800, fontSize: 88, lineHeight: 1.05, color: "#FFE45C",
          WebkitTextStroke: "13px #000", paintOrder: "stroke fill", textShadow: "0 6px 16px rgba(0,0,0,0.45)",
          display: "inline-block", transform: `scale(${0.9 + 0.1 * pop})`,
        }}
      >
        {shown.map((w) => w.w).join(" ")}
      </span>
    </div>
  );
};

// ---------------------------------------------------------------- composition
export const LpsEp06: React.FC<z.infer<typeof lps06Schema>> = ({ audioFile }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = SHOTS.find((x) => f >= SHOT_FRAMES[x.id][0] && f < SHOT_FRAMES[x.id][1]) ?? SHOTS[SHOTS.length - 1];
  CUR_SHOT = s.id;
  const [f0, f1] = SHOT_FRAMES[s.id];
  const lf = f - f0;
  const len = f1 - f0;
  const scale = len / (s.dur * FPS);
  const setId = SET_OVERRIDE[s.id] ?? s.set;
  const SetView = SET_VIEWS[setId];
  const light0 = SET_LIGHT[setId];
  const light = light0;
  const cam = camFor(s, lf, len);
  const screens = {};
  // the final freeze: everything holds on Johan's smile at 50% of the last shot
  const filter = s.id === "K40" && lf > len * 0.5 ? "contrast(1.1) saturate(0.85)" : undefined;
  return (
    <AbsoluteFill style={{ background: light.bg, filter }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ alpha: true }}>
        <CamRig2 cam={cam} shake={0} t={0} />
        <LpsLights k={light.k} rim={light.rim} />
        {/* shadow fill for the dark sets: lifts blacks to the reference's p5 (~L* 12) */}
        {light.fill ? <ambientLight intensity={light.fill} color="#B8C4E0" /> : null}
        <SetView f={f} shot={s.id} lf={lf} len={len} screens={screens} />
        {[...s.cast, ...(EXTRA_CAST[s.id] ?? [])].map((c, i) => {
          const look = lookFor(c.c);
          if (!look) return null;
          const keys = (KEY_FIX[s.id]?.[c.c] ?? c.keys) as Key[];
          let pose = samplePose(keys, lf, scale);
          const a = act(s.id, c.c, lf, len, pose);
          pose = { ...pose, ...(a.pose ?? {}) };
          const robot = ROBOTS.has(c.c);
          pose = withLife(pose, f, i + c.c.length, robot || isLying(keys[0][1]));
          const tw = twitchAt(s.id, c.c, lf, i + c.c.length);
          if (tw) pose = { ...pose, headYaw: (pose.headYaw ?? 0) + tw.yaw, headRoll: (pose.headRoll ?? 0) + tw.roll, headPitch: (pose.headPitch ?? 0) + tw.pitch };
          let expr: Expr = { ...sampleExpr(keys, lf, scale), ...(a.expr ?? {}) };
          if (tw && tw.spike > 0.05) {
            // the face flickers with the jerk: one lid squints, the brows snap down
            expr = { ...expr, lidL: Math.min(0.9, (expr.lidL ?? 0) + 0.35 * tw.spike), browAng: (expr.browAng ?? 0) + 0.18 * tw.spike, pupil: (expr.pupil ?? 1) * (1 - 0.15 * tw.spike) };
          }
          if (tw) {
            const g0 = expr.gaze ?? [0, 0];
            // Johan: locked stare, pupils slowly tighten; everyone else: eyes dart
            expr = tw.calm ? { ...expr, gaze: [g0[0] * 0.3, g0[1] * 0.3], pupil: (expr.pupil ?? 1) * (1 - 0.12 * ease(lf / 30)) } : { ...expr, gaze: [g0[0] + tw.gaze[0], g0[1] + tw.gaze[1]] };
          }
          if (!robot && !look.silhouette && !look.ironMask) {
            const b = blinkLid(f, i * 3 + c.c.length);
            expr = { ...expr, lidL: Math.max(expr.lidL ?? 0, b), lidR: Math.max(expr.lidR ?? 0, b) };
          }
          const an = ANCHORS[c.at] ?? { p: [0, 0, 0], yaw: 0 };
          const cy = (GUARDS.has(c.c) ? guardYaw(s.id, c.at, lf, len) : undefined) ?? yawOf(c) + (a.turn ?? 0);
          const fwd = rotY([0, 0, a.move ?? 0], cy);
          const curPose = keys.filter(([k]) => k * scale <= lf).pop()?.[1] ?? keys[0][1];
          const lying = isLying(keys[0][1]);
          return (
            <group key={c.c} position={[an.p[0] + fwd[0], a.lift ?? 0, an.p[2] + fwd[2]]} rotation={[0, (cy * Math.PI) / 180, 0]}>
              <group position={[0, lying ? 0.13 : 0, 0]} rotation={[lying ? -Math.PI / 2 : 0, 0, 0]}>
                <LpsCharacter look={look} pose={pose} expr={expr} masked={keys.some(([, , e]) => e === "masked")} props={propsFor(s.id, c.c, lf, len, curPose)} />
              </group>
            </group>
          );
        })}
      </ThreeCanvas>
      <Overlays shot={s.id} lf={lf} len={len} w={width} h={height} />
      <Caption f={f} h={height} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.22) 100%)", pointerEvents: "none" }} />
      <Audio src={staticFile(audioFile)} />
    </AbsoluteFill>
  );
};
