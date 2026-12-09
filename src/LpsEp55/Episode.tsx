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
import { bioPose, FEEL_HEAVY, FEEL_HUMAN, FEEL_LIGHT, type Feel } from "../Lps/biokit";
import { capeChain, springTo } from "../Lps/physkit";
import { blinkLid, ease, poseOf, samplePose, sampleExpr, withLife, type Key } from "../LpsEp02/motion";
import { partWorld } from "../LpsEp02/fk";
import { Overlays } from "./overlays";
import { StyledCaption, DEFAULT_CAPTION_STYLE } from "../Lps/captionStyles";
import { ANCHORS, SET_LIGHT, SET_VIEWS } from "./sets55";
import { SHOTS, type Shot } from "./storyboard";
import { END, FPS, SHOT_FRAMES, WORDS } from "./timing";

export const LPS55_DURATION = END;
export const LPS55_FPS = FPS;
export const lps55Schema = z.object({ audioFile: z.string(), captionStyle: z.enum(["classic", "pop", "cinema", "comic", "hud", "karaoke", "impact"]).default(DEFAULT_CAPTION_STYLE) });

// ---------------------------------------------------------------- cast looks (worn wardrobe: src/Lps/Wardrobe.tsx)
const DOC = LOOKS.doctor;
const LOOK: Record<string, Look> = {
  ...LOOKS,
  doc1: { ...DOC },
  doc2: { ...DOC, skin: "#EBC9AA", hair: "#8A8A90", brow: "#7A7A80", glasses: false, top2: "#8AB8A8" },
  doc3: { ...DOC, skin: "#B88A68", hair: "#1A1A1A", brow: "#1A1A1A", top2: "#B8A8C8", height: 1.7 },
} as Record<string, Look>;
const lookFor = (c: string): Look => LOOK[c];
const FEEL: Record<string, Feel> = { alfred: FEEL_LIGHT, batman: FEEL_HEAVY, light55: FEEL_HUMAN, bruce: FEEL_HUMAN };

// ---------------------------------------------------------------- per-shot fixes (authoring layer over the storyboard)
const SET_OVERRIDE: Record<string, string> = {};
const CAM_FIX: Record<string, Partial<Shot["cam"]>> = {};
const YAW_FIX: Record<string, number> = {};
const KEY_FIX: Record<string, Record<string, Key[]>> = {};
let CUR_SHOT = "";
const yawOf = (c: { at: string; yaw: number }) => YAW_FIX[CUR_SHOT] ?? (c.yaw === 999 ? (ANCHORS[c.at]?.yaw ?? 0) : c.yaw);
const isLying = (pose: string) => pose.startsWith("lie_");
const EXTRA_CAST: Record<string, Shot["cast"]> = {};
const propsFor = (_shot: string, c: string, pose: string): { L?: Prop; R?: Prop } => {
  if (c === "alfred" && pose === "alf_tray") return { R: "tray" };
  if (c === "alfred" && pose === "alf_pour") return { R: "teapot" };
  if (c === "alfred" && pose === "alf_phone") return { R: "handset" };
  if (c === "light55" && pose === "light_write") return { R: "pen" };
  if (c === "light55" && pose === "light_phone") return { R: "phone" };
  if (c === "bruce" && pose === "bruce_gala") return { R: "flute" };
  return {};
};

// ---------------------------------------------------------------- shot acting (pure functions of the local frame)
// recline: lay the body back by an angle about its hips (Alfred across Batman's arms); off: local offset (anchor frame);
// spin: extra yaw (deg) for the body
type Act = { pose?: Partial<Pose>; expr?: Partial<Expr>; move?: number; lift?: number; turn?: number; fall?: number; hide?: boolean; wind?: number; recline?: number; off?: [number, number, number]; spin?: number };
const STRIDE = 1.1;
const gait = (base: Pose, dist: number, speed: number): { pose: Partial<Pose>; lift: number } => {
  const ph = (dist / STRIDE) * Math.PI * 2;
  const a = Math.min(1, speed * 1.6);
  const sw = Math.sin(ph) * 0.4 * a;
  const kn = (x: number) => Math.max(0, x) * 0.7 * a + 0.06;
  return {
    pose: {
      legL: { ...base.legL, lift: (base.legL?.lift ?? 0) * (1 - a) + sw, knee: kn(Math.cos(ph)) },
      legR: { ...base.legR, lift: (base.legR?.lift ?? 0) * (1 - a) - sw, knee: kn(-Math.cos(ph)) },
    },
    lift: Math.abs(Math.cos(ph)) * 0.016 * a,
  };
};
const walk = (base: Pose, move: (ff: number) => number, lf: number): Act => {
  const m = move(lf);
  const v = (Math.abs(move(lf + 1) - move(Math.max(0, lf - 1))) / 2) * 30;
  const g = gait(base, Math.abs(m - move(0)), v);
  return { move: m, pose: g.pose, lift: g.lift };
};
// speech: the jaw opens on syllables (~7 Hz), with small irregularities so it never looks mechanical
const talk = (lf: number) => (Math.sin(lf * 1.45) + 0.4 * Math.sin(lf * 2.9 + 1) > 0.35 ? "open" : "flat");
const SPEAK: Record<string, string> = { E10: "alfred", E33: "alfred", E34: "alfred" };
const act = (shot: string, c: string, lf: number, len: number, base: Pose): Act => {
  const a0 = actBody(shot, c, lf, len, base);
  if (SPEAK[shot] === c) return { ...a0, expr: { ...(a0.expr ?? {}), mouth: talk(lf) as Expr["mouth"] } };
  // writing: the pen hand makes small strokes (wrist + elbow), the head follows the line
  if (c === "light55" && base.armR && ["E14", "E15", "E16", "E17", "E18", "E36"].includes(shot)) {
    const st = Math.sin(lf * 0.9) * 0.06 + Math.sin(lf * 2.3) * 0.025;
    return { ...a0, pose: { ...(a0.pose ?? {}), armR: { ...base.armR, elbow: base.armR.elbow + st, twist: (base.armR.twist ?? 0) + st * 1.5 }, headYaw: (base.headYaw ?? 0) + Math.sin(lf * 0.12) * 0.06 } };
  }
  return a0;
};
const actBody = (shot: string, c: string, lf: number, len: number, base: Pose): Act => {
  if (c === "alfred") {
    if (shot === "E06") return walk(base, (ff) => ease(Math.min(1, ff / (len * 0.8))) * 0.7 - 0.7, lf); // walks in with the tray
    // the fall at midnight: knees give, he sinks (the episode cuts to him in Batman's arms)
    if (shot === "E39" && lf > len * 0.5) {
      const t = (lf - len * 0.5) / 30;
      return { lift: -Math.min(0.45, 4.9 * t * t), fall: -Math.min(0.5, t * 1.4) };
    }
    if (shot === "E40" || shot === "E41") return { recline: -1.42, off: [0.78, 0.56, 0.42], spin: 90 }; // across Batman's arms, head on his left
  }
  if (c === "batman" && shot === "E20") return { turn: springTo(lf, (ff) => (ff > 10 ? -25 : 0), 1.6, 0.7) };
  // grief: his head sinks over Alfred through the shot
  if (c === "batman" && shot === "E41") return { pose: { headPitch: (base.headPitch ?? 0) + 0.25 * ease(lf / len) } };
  // the cave draft stirs the cape while he stands still
  if (c === "batman" && (shot === "E01" || shot === "E44")) return { wind: 0.5 + 0.3 * Math.sin(lf * 0.07) };
  // nothing to find: a slow head shake
  if (c === "doc2" && shot === "E23") return { pose: { headYaw: Math.sin(lf * 0.28) * 0.22 * Math.min(1, lf / 8) } };
  // the glass lifts a little toward the cameras
  if (c === "bruce" && shot === "E09") return { pose: { armR: { ...base.armR, lift: base.armR.lift + 0.12 * ease(lf / len) } } };
  if (c === "puppet") {
    // the man on strings sways like a pendulum; in E05 the strings release and he drops under gravity
    const sway = Math.sin(lf * 0.12) * 4;
    if (shot === "E05" && lf > len * 0.55) {
      const t = (lf - len * 0.55) / 30;
      const y = Math.min(0.35, 4.9 * t * t);
      return { lift: -y, pose: y >= 0.35 ? poseOf("kneel_slump") : {}, turn: sway };
    }
    return { turn: sway, pose: { headRoll: Math.sin(lf * 0.12 + 1) * 0.12 } };
  }
  return {};
};

// head twitches: + = hard jerks, - = calm tilt (Alfred and Light stay composed; Batman's rage leaks)
const TWITCH: Record<string, Record<string, number>> = {
  E08: { alfred: -0.3 }, E19: { light55: -0.3 }, E23: { doc2: -0.3 }, E25: { alfred: 0.5 }, E27: { batman: 0.6 },
  E31: { light55: -0.2 }, E32: { alfred: -0.4 }, E35: { light55: 0.4 }, E40: { batman: 0.5 }, E17: { light55: -0.3 },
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
const shakeAt = (shot: string, lf: number, len: number) => {
  if (shot === "E24") return lf > len * 0.45 ? 0.14 * Math.exp(-(lf - len * 0.45) / 8) : 0;
  if (shot === "E39") return lf > len * 0.5 ? 0.06 * Math.exp(-(lf - len * 0.5) / 10) : 0;
  return 0;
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
    T = [T[0], T[1] + a.p[1], T[2]]; // anchors can stand on raised ground (the rooftop ledge)
    if (who === "starplat") T = [T[0], T[1] + 0.15, T[2]]; // Stands float 15 cm up
    yaw = yawOf(castMember);
  } else {
    const a = ANCHORS[cam.target] ?? { p: [0, 1, 0] as [number, number, number], yaw: 0 };
    T = a.p;
    yaw = a.yaw;
  }
  const k = ease(lf / Math.max(1, len - 1));
  // every locked shot drifts a little (a slow 3% push), so no frame is ever a dead still
  const mv = Object.keys(cam.move).length ? cam.move : { push: 0.03 };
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
  batman: "#7AA8E8", "batman's": "#7AA8E8", bruce: "#7AA8E8", wayne: "#7AA8E8", master: "#7AA8E8",
  alfred: "#E8A84A", "alfred's": "#E8A84A", butler: "#E8A84A", light: "#E05A5A",
  death: "#E04A4A", note: "#E04A4A", heart: "#E04A4A", kill: "#E04A4A", dies: "#E04A4A", midnight: "#E04A4A",
  "twenty-three": "#FFE45C", "twenty-two": "#FFE45C", forty: "#FFE45C", two: "#FFE45C", one: "#FFE45C",
  name: "#B88AE8", words: "#B88AE8", order: "#B88AE8", exactly: "#B88AE8", phone: "#4AD8C8", empty: "#C8C8D0", page: "#C8C8D0",
};

// ---------------------------------------------------------------- composition
export const LpsEp55: React.FC<z.infer<typeof lps55Schema>> = ({ audioFile, captionStyle = DEFAULT_CAPTION_STYLE }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = SHOTS.find((x) => f >= SHOT_FRAMES[x.id][0] && f < SHOT_FRAMES[x.id][1]) ?? SHOTS[SHOTS.length - 1];
  CUR_SHOT = s.id;
  const [f0, f1] = SHOT_FRAMES[s.id];
  const lf0 = f - f0;
  const len = f1 - f0;
  const lf = lf0;
  const scale = len / (s.dur * FPS);
  const setId = SET_OVERRIDE[s.id] ?? s.set;
  const SetView = SET_VIEWS[setId];
  const light = SET_LIGHT[setId];
  const cam = camFor(s, lf, len);
  const screens = {};
  // grades: Alfred's death drains colour; Light's room is cooler when he listens
  const filter = s.id === "E40" ? `saturate(${1 - 0.45 * Math.min(1, lf / len)})` : s.id === "E41" ? "saturate(0.5) contrast(1.05)" : undefined;
  const wind = 0;
  return (
    <AbsoluteFill style={{ background: light.bg, filter }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ alpha: true }}>
        <CamRig2 cam={cam} shake={shakeAt(s.id, lf, len)} t={f} />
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
          const off = a.off ? rotY(a.off, cy) : [0, 0, 0];
          const lying = isLying(keys[0][1]);
          return (
            <group key={c.c} position={[an.p[0] + fwd[0] + off[0], an.p[1] + (a.lift ?? 0) + off[1], an.p[2] + fwd[2] + off[2]]} rotation={[0, ((cy + (a.spin ?? 0)) * Math.PI) / 180, 0]}>
              {/* lying: laid on the back (head toward -Z), 13 cm up for the body's thickness; recline: tipped back about the hips */}
              <group position={[0, lying ? 0.13 : 0, 0]} rotation={[lying ? -Math.PI / 2 : (a.recline ?? 0), 0, 0]}>
                {/* topple pivots at the feet: the body falls as a rigid pendulum */}
                <group rotation={[-(a.fall ?? 0), 0, 0]}>
                  <LpsCharacter look={look} pose={pose} expr={expr} props={propsFor(s.id, c.c, keys.filter(([k]) => k * scale <= lf).pop()?.[1] ?? keys[0][1])} />
                </group>
              </group>
            </group>
          );
        })}
      </ThreeCanvas>
      <Overlays shot={s.id} lf={lf0} len={len} w={width} h={height} />
      <StyledCaption style={captionStyle} words={WORDS} f={f} fps={FPS} w={width} h={height} keywords={KEYWORDS} accent="#2A5AA8" />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.25) 100%)", pointerEvents: "none" }} />
      <Audio src={staticFile(audioFile)} />
    </AbsoluteFill>
  );
};
