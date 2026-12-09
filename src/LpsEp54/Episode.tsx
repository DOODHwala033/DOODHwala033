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
import { bioPose, FEEL_HUMAN, FEEL_LIGHT, type Feel } from "../Lps/biokit";
import { braidSwing, capeChain, springTo } from "../Lps/physkit";
import { blinkLid, ease, samplePose, sampleExpr, withLife, type Key } from "../LpsEp02/motion";
import { partWorld } from "../LpsEp02/fk";
import { Overlays } from "./overlays";
import { StyledCaption, DEFAULT_CAPTION_STYLE } from "../Lps/captionStyles";
import { ANCHORS, SET_LIGHT, SET_VIEWS } from "./sets54";
import { SHOTS, type Shot } from "./storyboard";
import { END, FPS, SHOT_FRAMES, WORDS } from "./timing";

export const LPS54_DURATION = END;
export const LPS54_FPS = FPS;
export const lps54Schema = z.object({ audioFile: z.string(), captionStyle: z.enum(["classic", "pop", "cinema", "comic", "hud", "karaoke", "impact"]).default(DEFAULT_CAPTION_STYLE) });

// ---------------------------------------------------------------- cast looks (worn wardrobe: src/Lps/Wardrobe.tsx)
const DET = LOOKS.detective;
const LOOK: Record<string, Look> = {
  ...LOOKS,
  d1: { ...DET },
  d2: { ...DET, skin: "#E2BC98", top: "#C8D4E0", sleeve: "#C8D4E0", top2: "#B8C4D0", tie: "#5A2A2A", hairStyle: "short", hair: "#3A2A20", brow: "#3A2A20" },
  d3: { ...DET, skin: "#C99A78", top: "#E8DCC8", sleeve: "#E8DCC8", top2: "#D8CCB8", tie: "#2A3A5A", hairStyle: "short", hair: "#1A1A1A", brow: "#1A1A1A" },
} as Record<string, Look>;
const lookFor = (c: string): Look => LOOK[c];
const FEEL: Record<string, Feel> = { jane: FEEL_LIGHT, dexter: FEEL_HUMAN };

// ---------------------------------------------------------------- per-shot fixes (authoring layer over the storyboard)
const SET_OVERRIDE: Record<string, string> = {};
const CAM_FIX: Record<string, Partial<Shot["cam"]>> = {};
const YAW_FIX: Record<string, number> = {};
const KEY_FIX: Record<string, Record<string, Key[]>> = {};
let CUR_SHOT = "";
const yawOf = (c: { at: string; yaw: number }) => YAW_FIX[CUR_SHOT] ?? (c.yaw === 999 ? (ANCHORS[c.at]?.yaw ?? 0) : c.yaw);
const isLying = (pose: string) => pose.startsWith("lie_");
const EXTRA_CAST: Record<string, Shot["cast"]> = {};
const propsFor = (shot: string, c: string, pose: string): { L?: Prop; R?: Prop } => {
  if (c === "jane" && (pose === "jane_tea_stand" || pose === "jane_tea_sit") && shot !== "D29") return { R: "teacup" };
  if (c === "dexter" && pose === "dex_carry") return { R: "donutbox" };
  return {};
};

// ---------------------------------------------------------------- shot acting (pure functions of the local frame)
type Act = { pose?: Partial<Pose>; expr?: Partial<Expr>; move?: number; lift?: number; turn?: number; fall?: number; hide?: boolean; wind?: number };
// walking gait, phase-locked to the distance travelled (no foot sliding): legs swing in antiphase, the swing knee
// folds, the arms counter-swing (unless they carry something), and the pelvis bobs twice per stride
const STRIDE = 1.1;
const gait = (base: Pose, dist: number, speed: number, carry = false): { pose: Partial<Pose>; lift: number } => {
  const ph = (dist / STRIDE) * Math.PI * 2;
  const a = Math.min(1, speed * 1.6);
  const sw = Math.sin(ph) * 0.42 * a;
  const kn = (x: number) => Math.max(0, x) * 0.7 * a + 0.06;
  const pose: Partial<Pose> = {
    legL: { ...base.legL, lift: (base.legL?.lift ?? 0) * (1 - a) + sw, knee: kn(Math.cos(ph)) },
    legR: { ...base.legR, lift: (base.legR?.lift ?? 0) * (1 - a) - sw, knee: kn(-Math.cos(ph)) },
    twist: (base.twist ?? 0) + Math.sin(ph) * 0.06 * a,
  };
  if (!carry) {
    pose.armL = { ...base.armL, lift: (base.armL?.lift ?? 0) - sw * 0.55 };
    pose.armR = { ...base.armR, lift: (base.armR?.lift ?? 0) + sw * 0.55 };
  }
  return { pose, lift: Math.abs(Math.cos(ph)) * 0.018 * a };
};
const walk = (base: Pose, move: (ff: number) => number, lf: number, carry = false): Act => {
  const m = move(lf);
  const v = Math.abs(move(lf + 1) - move(Math.max(0, lf - 1))) / 2 * 30;
  const g = gait(base, Math.abs(m - move(0)), v, carry);
  return { move: m, pose: g.pose, lift: g.lift };
};
const act = (shot: string, c: string, lf: number, len: number, base: Pose): Act => {
  if (c === "dexter") {
    if (shot === "D17") return walk(base, (ff) => ease(Math.min(1, ff / (len * 0.6))) * 0.6 - 0.6, lf, true);
    if (shot === "D41") return walk(base, (ff) => (ff / 16) * 0.55, lf);
  }
  if (c === "jane") {
    if (shot === "D10") return { turn: Math.sin(lf / 9) * 18 }; // reading the room, person to person
    if (shot === "D20") return { pose: { spine: (base.spine ?? 0) + 0.25 * ease(lf / 8), headRoll: 0.15 * ease(lf / 8) } }; // leans in to whisper
    if (shot === "D29") return { pose: { armR: { ...base.armR, lift: base.armR.lift - 0.5 * ease((lf - 6) / 14), elbow: base.armR.elbow - 0.6 * ease((lf - 6) / 14) } } }; // sets the tea down
  }
  if (c === "d1" && shot === "D27") return walk(base, (ff) => -(ff / 16) * 0.4, lf, true); // cuffed: hands locked behind
  if (c === "d2" && shot === "D27") return walk(base, (ff) => -(ff / 16) * 0.4, lf, true); // hand on his arm
  return {};
};

// head twitches: + = hard jerks, - = calm tilt. Dexter is controlled (calm) except where the mask slips.
const TWITCH: Record<string, Record<string, number>> = {
  D02: { dexter: -0.3 }, D11: { jane: -0.4 }, D13: { dexter: -0.3 }, D18: { dexter: -0.3 }, D25: { dexter: 0.4 },
  D27: { d1: 0.9 }, D32: { jane: -0.4 }, D35: { dexter: -0.2 }, D40: { dexter: 0.5 },
};
const hash = (x: number) => {
  const v = Math.sin(x * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
const twitchAt = (shot: string, c: string, lf: number, seed: number) => {
  const raw = TWITCH[shot]?.[c];
  if (!raw) return null;
  const calm = raw < 0;
  const amp = Math.abs(raw);
  const period = calm ? 34 : 13 + (seed % 5);
  const t = lf + seed * 7;
  const ph = t % period;
  const n = Math.floor(t / period);
  const jerk = ph < 1 ? ph : ph < 5 ? Math.exp(-(ph - 1) * 0.85) : 0;
  const r1 = hash(n + seed) - 0.5;
  const r2 = hash(n * 3.1 + seed) - 0.5;
  const tilt = calm ? 0.09 * ease(lf / 24) : 0;
  const m = Math.floor((lf + seed * 5) / 9);
  const gaze: [number, number] = calm ? [0, 0] : [(hash(m + seed * 2) - 0.5) * 0.55 * amp, (hash(m * 1.7 + 9) - 0.5) * 0.25 * amp];
  return { gaze, calm, yaw: amp * jerk * r1 * (calm ? 0.08 : 0.26), roll: tilt + amp * jerk * r2 * (calm ? 0.06 : 0.2), pitch: amp * jerk * (calm ? 0.02 : 0.06), spike: amp * jerk };
};
const shakeAt = (shot: string, lf: number) => (shot === "D27" ? 0.15 * Math.exp(-lf / 10) : 0);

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
    T = [T[0], T[1] + a.p[1], T[2]]; // anchors can stand on raised ground (the rooftop ledge)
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

// ---------------------------------------------------------------- captions (channel style: WORD POP)
const KEYWORDS: Record<string, string> = {
  jane: "#4A8AD8", "jane's": "#4A8AD8", patrick: "#4A8AD8", dexter: "#D84A4A", "dexter's": "#D84A4A", morgan: "#D84A4A",
  lab: "#7AB8C8", evidence: "#7AB8C8", blood: "#D82A2A", slides: "#D82A2A", slide: "#D82A2A", killed: "#D82A2A", "killer's": "#D82A2A",
  hundred: "#FFE45C", three: "#FFE45C", fourth: "#FFE45C", twenty: "#FFE45C", one: "#FFE45C",
  trap: "#E2A040", smile: "#E2A040", rehearsed: "#E2A040", wrong: "#FF4A4A", eyes: "#B88AE8", vent: "#B88AE8", box: "#B88AE8",
};

// ---------------------------------------------------------------- composition
export const LpsEp54: React.FC<z.infer<typeof lps54Schema>> = ({ audioFile, captionStyle = DEFAULT_CAPTION_STYLE }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = SHOTS.find((x) => f >= SHOT_FRAMES[x.id][0] && f < SHOT_FRAMES[x.id][1]) ?? SHOTS[SHOTS.length - 1];
  CUR_SHOT = s.id;
  const [f0, f1] = SHOT_FRAMES[s.id];
  const lf0 = f - f0;
  const len = f1 - f0;
  const freeze = s.id === "D42" && lf0 > len * 0.6;
  const lf = freeze ? Math.floor(len * 0.6) : lf0;
  const scale = len / (s.dur * FPS);
  const setId = SET_OVERRIDE[s.id] ?? s.set;
  const SetView = SET_VIEWS[setId];
  const light = SET_LIGHT[setId];
  const cam = camFor(s, lf, len);
  const screens = {};
  const filter = freeze ? "contrast(1.12) saturate(0.8)" : s.id === "D31" ? "saturate(0.5) contrast(1.06) sepia(0.18) brightness(0.95)" : undefined;
  const wind = 0;
  return (
    <AbsoluteFill style={{ background: light.bg, filter }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ alpha: true }}>
        <CamRig2 cam={cam} shake={shakeAt(s.id, lf)} t={f} />
        <LpsLights k={light.k} rim={light.rim} />
        {light.fill ? <ambientLight intensity={light.fill} color="#B8C4E0" /> : null}
        <SetView f={f} shot={s.id} lf={lf} len={len} screens={screens} />
        {[...s.cast, ...(EXTRA_CAST[s.id] ?? [])].map((c, i) => {
          const look = lookFor(c.c);
          if (!look) return null;
          const keys = (KEY_FIX[s.id]?.[c.c] ?? c.keys) as Key[];
          const a = act(s.id, c.c, lf, len, samplePose(keys, lf, scale));
          if (a.hide) return null;
          const frozen = false;
          // bio kit: spring-mass joints chase the keyed + acted pose, then balance + anatomical limits
          const poseAt = (ff: number) => {
            const p = samplePose(keys, ff, scale);
            return { ...p, ...(act(s.id, c.c, ff, len, p).pose ?? {}) };
          };
          let pose = frozen ? poseAt(0) : bioPose(lf, poseAt, FEEL[c.c] ?? FEEL_HUMAN);
          pose = withLife(pose, f, i + c.c.length, frozen || isLying(keys[0][1]));
          const tw = twitchAt(s.id, c.c, lf, i + c.c.length);
          if (tw && !frozen) pose = { ...pose, headYaw: (pose.headYaw ?? 0) + tw.yaw, headRoll: (pose.headRoll ?? 0) + tw.roll, headPitch: (pose.headPitch ?? 0) + tw.pitch };
          // physics: cape (driven by the body's speed through the air + set wind) and braid (driven by head turns)
          if (look.cape && (look.wear === "batsuit" || look.wear === "doomarmor")) {
            const drive = (ff: number) => {
              const a0 = act(s.id, c.c, Math.max(0, ff - 1), len, poseAt(ff));
              const a1 = act(s.id, c.c, ff + 1, len, poseAt(ff));
              const fwd = (((a1.move ?? 0) - (a0.move ?? 0)) / 2) * FPS;
              const up = (((a1.lift ?? 0) - (a0.lift ?? 0)) / 2) * FPS;
              return { fwd: fwd + wind + (a1.wind ?? 0), up, lean: poseAt(ff).spine ?? 0 };
            };
            pose = { ...pose, cape: capeChain(lf, drive, 4, i) };
          }
          if (look.hairStyle === "braid") pose = { ...pose, braid: braidSwing(lf, (ff) => (poseAt(ff).headYaw ?? 0) + (poseAt(ff).twist ?? 0) + (poseAt(ff).spine ?? 0) * 0.5) };
          let expr: Expr = { ...sampleExpr(keys, lf, scale), ...(a.expr ?? {}) };
          if (tw && tw.spike > 0.05) expr = { ...expr, lidL: Math.min(0.9, (expr.lidL ?? 0) + 0.35 * tw.spike), browAng: (expr.browAng ?? 0) + 0.18 * tw.spike, pupil: (expr.pupil ?? 1) * (1 - 0.15 * tw.spike) };
          if (tw) {
            const g0 = expr.gaze ?? [0, 0];
            expr = tw.calm ? { ...expr, gaze: [g0[0] * 0.3, g0[1] * 0.3], pupil: (expr.pupil ?? 1) * (1 - 0.12 * ease(lf / 30)) } : { ...expr, gaze: [g0[0] + tw.gaze[0], g0[1] + tw.gaze[1]] };
          }
          if (!frozen && !look.cowl) {
            const b = blinkLid(f, i * 3 + c.c.length);
            expr = { ...expr, lidL: Math.max(expr.lidL ?? 0, b), lidR: Math.max(expr.lidR ?? 0, b) };
          }
          const an = ANCHORS[c.at] ?? { p: [0, 0, 0], yaw: 0 };
          // B17: Batman turns into each guard through a spring (a body has inertia; no snapping)
          const cy = s.id === "D10" && c.c === "jane" ? yawOf(c) + springTo(lf, (ff) => act(s.id, c.c, ff, len, poseAt(ff)).turn ?? 0, 2.2, 0.7) : yawOf(c) + (a.turn ?? 0);
          const fwd = rotY([0, 0, a.move ?? 0], cy);
          return (
            <group key={c.c} position={[an.p[0] + fwd[0], an.p[1] + (a.lift ?? 0), an.p[2] + fwd[2]]} rotation={[0, (cy * Math.PI) / 180, 0]}>
              {/* topple pivots at the feet: the body falls backward as a rigid pendulum (physkit.topple) */}
              <group rotation={[-(a.fall ?? 0), 0, 0]}>
                <LpsCharacter look={look} pose={pose} expr={expr} props={propsFor(s.id, c.c, keys.filter(([k]) => k * scale <= lf).pop()?.[1] ?? keys[0][1])} />
              </group>
            </group>
          );
        })}
      </ThreeCanvas>
      <Overlays shot={s.id} lf={lf0} len={len} w={width} h={height} />
      <StyledCaption style={captionStyle} words={WORDS} f={f} fps={FPS} w={width} h={height} keywords={KEYWORDS} accent="#B3171F" />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.25) 100%)", pointerEvents: "none" }} />
      <Audio src={staticFile(audioFile)} />
    </AbsoluteFill>
  );
};
