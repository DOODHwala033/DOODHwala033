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
import { ANCHORS, SET_LIGHT, SET_VIEWS } from "./sets04";
import { SHOTS, type Shot } from "./storyboard";
import { END, FPS, SHOT_FRAMES, WORDS } from "./timing";

export const LPS04_DURATION = END;
export const LPS04_FPS = FPS;
export const lps04Schema = z.object({ audioFile: z.string() });

// ---------------------------------------------------------------- cast looks
const LOOK: Record<string, Look> = {
  ...LOOKS,
  gojoE: { ...LOOKS.gojo, blindfold: undefined }, // Six Eyes revealed
  doombotOff: { ...LOOKS.doombot, ironMask: "#101114", slitGlow: undefined }, // looks exactly like Doom until the slits ignite
  you: { ...LOOKS.student, hairStyle: "short" },
} as Record<string, Look>;
// per-frame look switches (the blindfold comes off in G17)
const lookFor = (shot: string, c: string, lf: number, len: number): Look => {
  if (c === "gojo" && shot === "G17" && lf > len * 0.55) return LOOK.gojoE;
  return LOOK[c];
};

// ---------------------------------------------------------------- per-shot fixes (authoring layer over the storyboard)
const SET_OVERRIDE: Record<string, string> = {};
const CAM_FIX: Record<string, Partial<Shot["cam"]>> = {};
const YAW_FIX: Record<string, number> = {};
const KEY_FIX: Record<string, Record<string, Key[]>> = {};
// seated characters face the way their seat faces (the set layout wins over storyboard yaws)
const SEATS = new Set(["lroom.chair", "lroom.chair_tv", "student.chair"]);
let CUR_SHOT = "";
const yawOf = (c: { at: string; yaw: number }) => (YAW_FIX[CUR_SHOT] ?? (SEATS.has(c.at) ? (ANCHORS[c.at]?.yaw ?? c.yaw) : c.yaw));
const isLying = (pose: string) => pose.startsWith("lie_");
const EXTRA_CAST: Record<string, Shot["cast"]> = {};
const ROBOTS = new Set<string>([]);
const propsFor = (shot: string, c: string, lf: number, len: number, pose: string): { L?: Prop; R?: Prop } => {
  if ((c === "light" || c === "you") && pose.startsWith("sit_write")) return { R: "pen" };
  if (c === "light" && pose === "sit_lean_back" && !shot.startsWith("G1") && shot !== "G29") return { R: "pen" };
  if (c === "ryuk" && pose === "ryuk_apple") return { R: "apple" };
  if (c === "thug" && pose === "aim_gun") return { R: "gun" };
  return {};
};

// shot-specific acting on top of the keyed poses (all pure functions of the local frame)
type Act = { pose?: Partial<Pose>; expr?: Partial<Expr>; move?: number };
const act = (shot: string, c: string, lf: number, len: number, base: Pose): Act => {
  // writing: the pen hand scribbles in small loops
  const scribble = (speed: number): Partial<Pose> => ({
    armR: { ...base.armR, wrist: Math.sin(lf * speed) * 0.08, twist: (base.armR.twist ?? 0) + Math.cos(lf * speed) * 0.06 },
  });
  if (c === "light" && ["G03", "G14", "G34", "G40"].includes(shot)) return { pose: scribble(1.3) };
  if (c === "light" && shot === "G32") return { pose: scribble(2.2) };
  if (c === "you" && shot === "G15") return { pose: scribble(1.1) };
  if (c === "light" && shot === "G12") return { pose: { headRoll: 0.05 * ease(lf / 20) } };
  if (c === "light" && shot === "G29") return { expr: { lidL: 0.28 + 0.2 * ease(lf / 6), lidR: 0.28 + 0.2 * ease(lf / 6) } };
  if (c === "ryuk" && (shot === "G16" || shot === "G33")) return { pose: { spine: (base.spine ?? 0) + Math.sin(lf * 0.9) * 0.05, headPitch: (base.headPitch ?? 0) + Math.sin(lf * 0.9) * 0.06 } };
  if (c === "gojoE" && shot === "G18") return { expr: { gaze: [Math.sin(lf / 6) * 0.6, 0] } };
  if (c === "gojoE" && shot === "G21") return { move: (lf / len) * 0.9 };
  if (c === "gojoE" && shot === "G28") return { move: (lf / len) * 1.1 };
  if (c === "thug" && shot === "G09") return { pose: { armR: { ...base.armR, elbow: base.armR.elbow + (lf % 2 ? 0.015 : -0.015) } } };
  if (c === "thug" && shot === "G08") return { pose: { armR: { ...base.armR, lift: base.armR.lift + 0.12 * Math.max(0, 1 - lf / 5) } } };
  if (c === "gojo" && shot === "G11") return { pose: { headRoll: 0.06 * ease(lf / 10) } };
  return {};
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
export const LpsEp04: React.FC<z.infer<typeof lps04Schema>> = ({ audioFile }) => {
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
  return (
    <AbsoluteFill style={{ background: light.bg }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ alpha: true }}>
        <CamRig2 cam={cam} shake={0} t={0} />
        <LpsLights k={light.k} rim={light.rim} />
        {/* shadow fill for the dark sets: lifts blacks to the reference's p5 (~L* 12) */}
        {light.fill ? <ambientLight intensity={light.fill} color="#B8C4E0" /> : null}
        <SetView f={f} shot={s.id} lf={lf} len={len} screens={screens} />
        {[...s.cast, ...(EXTRA_CAST[s.id] ?? [])].map((c, i) => {
          const look = lookFor(s.id, c.c, lf, len);
          if (!look) return null;
          const keys = (KEY_FIX[s.id]?.[c.c] ?? c.keys) as Key[];
          let pose = samplePose(keys, lf, scale);
          const a = act(s.id, c.c, lf, len, pose);
          pose = { ...pose, ...(a.pose ?? {}) };
          const robot = ROBOTS.has(c.c);
          pose = withLife(pose, f, i + c.c.length, robot || isLying(keys[0][1]));
          let expr: Expr = { ...sampleExpr(keys, lf, scale), ...(a.expr ?? {}) };
          if (!robot && !look.silhouette && !look.ironMask) {
            const b = blinkLid(f, i * 3 + c.c.length);
            expr = { ...expr, lidL: Math.max(expr.lidL ?? 0, b), lidR: Math.max(expr.lidR ?? 0, b) };
          }
          const an = ANCHORS[c.at] ?? { p: [0, 0, 0], yaw: 0 };
          const cy = yawOf(c);
          const fwd = rotY([0, 0, a.move ?? 0], cy);
          const curPose = keys.filter(([k]) => k * scale <= lf).pop()?.[1] ?? keys[0][1];
          const lying = isLying(keys[0][1]);
          return (
            <group key={c.c} position={[an.p[0] + fwd[0], 0, an.p[2] + fwd[2]]} rotation={[0, (cy * Math.PI) / 180, 0]}>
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
