import "@fontsource/montserrat/800.css";
import "@fontsource/inter/800.css";
import { ThreeCanvas } from "@remotion/three";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { CamRig2 } from "../InkMan/ep/stage";
import { LpsCharacter, type Prop } from "../Lps/Character";
import { LOOKS, type Arm, type Expr, type Look, type Pose } from "../Lps/design";
import { LpsLights } from "../Lps/Lights";
import { bioPose, FEEL_HUMAN, FEEL_LIGHT, type Feel } from "../Lps/biokit";
import { capeChain, springTo } from "../Lps/physkit";
import { grip, holdSway, lifeHands, type Grip } from "../Lps/handkit";
import { blinkLid, ease, samplePose, sampleExpr, withLife, type Key } from "../LpsEp02/motion";
import { partWorld } from "../LpsEp02/fk";
import { Overlays } from "./overlays";
import { StyledCaption, DEFAULT_CAPTION_STYLE } from "../Lps/captionStyles";
import { ANCHORS, SET_LIGHT, SET_VIEWS } from "./sets57";
import { SHOTS, type Shot } from "./storyboard";
import { END, FPS, SHOT_FRAMES, WORDS } from "./timing";

export const LPS57_DURATION = END;
export const LPS57_FPS = FPS;
export const lps57Schema = z.object({ audioFile: z.string(), captionStyle: z.enum(["classic", "pop", "cinema", "comic", "hud", "karaoke", "impact"]).default(DEFAULT_CAPTION_STYLE) });

// ---------------------------------------------------------------- cast looks (worn wardrobe: src/Lps/Wardrobe.tsx)
const MTF = LOOKS.mtf;
const LOOK: Record<string, Look> = {
  ...LOOKS,
  res: { ...LOOKS.doctor, stetho: undefined, glasses: true, hair: "#5A4A3A", brow: "#5A4A3A" },
  m1: { ...MTF },
  m2: { ...MTF, skin: "#E2BC98", top: "#3A3E30", sleeve: "#3A3E30", pants: "#3A3E30" },
  m3: { ...MTF, skin: "#B8866A", top: "#2A2E26", sleeve: "#2A2E26", pants: "#2A2E26" },
} as Record<string, Look>;
// Daredevil's radar world: every body becomes a figure of blue light (darker cores, bright rims from the set lights)
const RADARIZE = (l: Look): Look => {
  const b = (x: string) => x;
  return {
    ...l, skin: "#2A5AC8", hair: "#1A3A9A", brow: "#1A3A9A", top: "#2A5AC8", top2: "#1E4AB0", sleeve: "#2A5AC8", pants: "#2050B8",
    shoes: "#1A3A9A", nose: "#3A6AD8", coat: l.coat ? "#2A5AC8" : undefined, cowl: l.cowl ? "#1E4AB0" : undefined, glove: l.glove ? "#1A3A9A" : undefined,
    belt: l.belt ? "#1A3A9A" : undefined, tie: l.tie ? b("#1A3A9A") : undefined, lensColor: l.lensColor ? "#0A1A4A" : undefined,
  };
};
let CUR_SET = "";
const lookFor = (c: string): Look => (CUR_SET === "radar" ? RADARIZE(LOOK[c]) : LOOK[c]);
const FEEL: Record<string, Feel> = { dd: FEEL_HUMAN, scp096: FEEL_LIGHT };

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
  if (c.startsWith("m") && (pose === "mtf_cower" || pose === "mtf_aim")) return { R: "rifle" };
  if (c === "res" && pose === "hold_photo") return { R: "photo" };
  return {};
};

// ---------------------------------------------------------------- HANDS (hand kit): the grip each pose holds with, per side
const POSE_GRIPS: Record<string, { L?: Grip; R?: Grip; talkR?: number }> = {
  scp_crouch: { L: "open", R: "open" }, // long fingers spread over its face
  scp_stand: { L: "open", R: "open" },
  scp_sit: { L: "open", R: "open" },
  scp_sprint: { L: "relaxed", R: "relaxed" },
  scp_scream: { L: "open", R: "open" },
  scp_claw: { L: "open", R: "cradle" },
  dd_stand: { L: "cradle", R: "cradle" }, // half-closed, ready
  dd_feel: { L: "cradle", R: "open" },
  dd_listen: { L: "relaxed", R: "relaxed" },
  kneel_clutch: { L: "explain", R: "explain" }, // fingers spread, clamped on his head
  mtf_cower: { L: "power", R: "power" },
  mtf_aim: { L: "power", R: "power" },
  hold_photo: { L: "relaxed", R: "pinch" },
  calm_smile: {},
};
const SHOT_GRIPS: Record<string, Record<string, { L?: Grip; R?: Grip }>> = {};
const keyName = (keys: Key[], ff: number, scale: number) => keys.filter(([k]) => k * scale <= ff).pop()?.[1] ?? keys[0][1];
const ss = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// ---------------------------------------------------------------- shot acting (pure functions of the local frame)
type Act = { pose?: Partial<Pose>; expr?: Partial<Expr>; move?: number; lift?: number; turn?: number; fall?: number; hide?: boolean; wind?: number; recline?: number; off?: [number, number, number]; spin?: number };
const gait = (base: Pose, dist: number, speed: number, stride: number): { pose: Partial<Pose>; lift: number } => {
  const ph = (dist / stride) * Math.PI * 2;
  const a = Math.min(1, speed * 1.4);
  const sw = Math.sin(ph) * (stride > 1.3 ? 0.6 : 0.36) * a;
  const kn = (x: number) => Math.max(0, x) * (stride > 1.3 ? 1.0 : 0.65) * a + 0.12;
  return {
    pose: {
      legL: { ...base.legL, lift: (base.legL?.lift ?? 0) * (1 - a) + sw, knee: kn(Math.cos(ph)) },
      legR: { ...base.legR, lift: (base.legR?.lift ?? 0) * (1 - a) - sw, knee: kn(-Math.cos(ph)) },
      armL: { ...base.armL, lift: base.armL.lift - sw * 0.5 },
      armR: { ...base.armR, lift: base.armR.lift + sw * 0.5 },
    },
    lift: Math.abs(Math.cos(ph)) * (stride > 1.3 ? 0.05 : 0.014) * a,
  };
};
const walk = (base: Pose, move: (ff: number) => number, lf: number, stride = 1.0): Act => {
  const m = move(lf);
  const v = (Math.abs(move(lf + 1) - move(Math.max(0, lf - 1))) / 2) * 30;
  const g = gait(base, Math.abs(m - move(0)), v, stride);
  return { move: m, pose: g.pose, lift: g.lift };
};
const addArm = (a: Arm, d: Partial<Arm>): Arm => ({ ...a, lift: a.lift + (d.lift ?? 0), out: a.out + (d.out ?? 0), elbow: a.elbow + (d.elbow ?? 0), twist: (a.twist ?? 0) + (d.twist ?? 0), wrist: (a.wrist ?? 0) + (d.wrist ?? 0) });
const tremble = (a: Arm, lf: number, k: number, seed: number): Arm => {
  const f0 = a.fingers ?? [a.curl, a.curl, a.curl, a.curl];
  return { ...a, fingers: f0.map((x, i) => x + k * (0.05 * Math.sin(lf * 1.9 + i * 1.3 + seed) + 0.03 * Math.sin(lf * 3.1 + i + seed))), wrist: (a.wrist ?? 0) + k * 0.04 * Math.sin(lf * 2.3 + seed) };
};
const act = (shot: string, c: string, lf: number, len: number, base: Pose): Act => {
  if (c === "scp096") {
    const sob = (k: number) => ({ spine: (base.spine ?? 0) + k * 0.03 * Math.max(0, Math.sin(lf * 0.42)), headPitch: (base.headPitch ?? 0) + k * 0.04 * Math.max(0, Math.sin(lf * 0.42 + 0.4)) });
    if (shot === "G01" || shot === "G02" || shot === "G26" || shot === "G03") return { pose: { ...sob(1), armL: tremble(base.armL, lf, 1, 0), armR: tremble(base.armR, lf, 1, 2) } };
    if (shot === "G06") return { pose: { spine: (base.spine ?? 0) + 0.12 * Math.sin(lf * 0.14) } }; // rocking
    if (shot === "G05") return { pose: { armR: tremble(base.armR, lf, 0.8, 1) } };
    if (shot === "G07") return { pose: { headPitch: (base.headPitch ?? 0) - 0.95 * ss((lf - 7) / 3) } }; // the head snaps up
    if (shot === "G10") {
      // the jerk: head whips up, hands fall from the face
      const k = ss((lf - 8) / 4);
      return { pose: { headPitch: (base.headPitch ?? 0) - 0.9 * k, headYaw: 0.15 * Math.exp(-Math.max(0, lf - 8) / 4) * Math.sin(lf * 2), armL: addArm(base.armL, { lift: -1.4 * k, elbow: -1.8 * k }), armR: addArm(base.armR, { lift: -1.4 * k, elbow: -1.8 * k }) } };
    }
    if (shot === "G11") return walk(base, (ff) => -(ff / 30) * 3.2, lf, 1.7); // sprinting away down the corridor (-z)
    if (shot === "G31") return walk(base, (ff) => (ff / 30) * 3.4, lf, 1.7); // charging toward him
    if (shot === "G33") return { ...walk(base, () => -1.4, 0, 1.7), off: [0.6, 0, 0] }; // held, a stride away
    if (shot === "G34") return { ...walk(base, (ff) => -1.4 + (ff / 30) * 4.2, lf, 1.7), off: [0.6, 0, 0] }; // right past him
    if (shot === "G35") return walk(base, (ff) => -3 + (ff / 30) * 3.6, lf, 1.7);
    if (shot === "G24") {
      // the claw rakes: fingers curl as the hand drags back along the floor, then lift and reach again
      const ph = (lf % 18) / 18;
      const drag = ss(ph / 0.7);
      return { pose: { armR: { ...addArm(base.armR, { lift: 0.25 - 0.35 * drag, elbow: 0.1 * drag }), fingers: [0.35, 0.4, 0.45, 0.5].map((x, i) => x + 0.45 * ss((ph - i * 0.04) / 0.5)) } } };
    }
  }
  if (c.startsWith("m")) {
    // terror: the whole body shivers, the fingers shake on the rifle
    const sh = { spine: (base.spine ?? 0) + 0.015 * Math.sin(lf * 2.1 + c.length), armL: tremble(base.armL, lf, 1, 1), armR: tremble(base.armR, lf, 1.2, 3) };
    if (shot === "G18" && c === "m2") return { pose: { ...sh, armR: { ...sh.armR, fingers: (sh.armR.fingers ?? []).map((x, i) => x - 0.3 * Math.max(0, Math.sin(lf * 0.5 - i * 0.3))) } } }; // grip loosens and clenches
    if (shot === "G25") return { pose: { spine: (base.spine ?? 0) + 0.06 * Math.sin(lf * 0.35), headPitch: (base.headPitch ?? 0) + 0.04 * Math.sin(lf * 0.35 + 0.5) } };
    if (shot === "G27" && c === "m3") return { pose: { ...sh, headYaw: (base.headYaw ?? 0) - 0.5 * ss((lf - 14) / 8) } }; // he turns to look
    return { pose: sh };
  }
  if (c === "dd") {
    if (shot === "G19") return walk(base, (ff) => (ff / 30) * 1.25, lf, 1.0); // walks straight down the corridor
    if (shot === "G20" && base.armR) return { pose: { armR: grip(base.armR, "fist", ss((lf - 4) / 16)) } }; // the fist rolls closed
    if (shot === "G21" && base.armR) {
      // fingertips trailing along the wall while he walks: the hand bumps over each block joint
      const a = walk(base, (ff) => (ff / 30) * 0.9, lf, 1.0);
      const bump = Math.max(0, Math.sin(lf * 0.9)) ** 4;
      return { ...a, pose: { ...a.pose, armR: { ...base.armR, wrist: (base.armR.wrist ?? 0) + 0.12 * bump, fingers: [0.12, 0.15, 0.2, 0.25].map((x, i) => x + 0.1 * Math.max(0, Math.sin(lf * 0.9 - i * 0.4)) ** 4) } } };
    }
    if (shot === "G22") return { pose: { headYaw: (base.headYaw ?? 0) + 0.45 * ss((lf - 6) / 12) } };
    if (shot === "G30") return { pose: { headYaw: (base.headYaw ?? 0) + 0.15 * Math.sin(lf * 0.9), headRoll: (base.headRoll ?? 0) + 0.1 * Math.sin(lf * 0.7) } };
    if (shot === "G32" && base.armR) return { pose: { armL: grip(base.armL, "power", 0.5 * ss(lf / 20)), armR: grip(base.armR, "power", 0.5 * ss(lf / 20)) } };
    if (shot === "G36") return { pose: { headYaw: (base.headYaw ?? 0) - 0.9 * ss((lf - 3) / 10) } };
    if (shot === "G37" && base.armR) return { pose: { armL: grip(base.armL, "open", ss((lf - 18) / 14)), armR: grip(base.armR, "open", ss((lf - 22) / 14)) } }; // fists open finger by finger
  }
  if (c === "res" && shot === "G08" && base.armR) return { pose: { armR: tremble(base.armR, lf, 0.5, 2) } };
  return {};
};
// head twitches: + = hard jerks, - = calm tilt
const TWITCH: Record<string, Record<string, number>> = {
  G02: { scp096: 0.5 }, G15: { dd: -0.2 }, G17: { m1: 0.6 }, G22: { dd: -0.3 }, G27: { m3: 0.5 }, G29: { dd: 0.8 }, G30: { dd: 0.9 }, G32: { dd: 0.6 }, G40: { dd: -0.2 },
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
  if (shot === "G12") return lf > len * 0.3 ? 0.12 * Math.exp(-(lf - len * 0.3) / 8) : 0;
  if (shot === "G28" || shot === "G29") return 0.06;
  if (shot === "G30") return 0.09;
  if (shot === "G34") return 0.05 * Math.exp(-Math.abs(lf - len * 0.4) / 5);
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
      T = partWorld(mid, LOOK[who], a.p, yawOf(castMember), part === "file" ? "chest" : part);
      if (part === "file") {
        const o = rotY([0, 0.24, 0.36], yawOf(castMember));
        T = [T[0] + o[0], T[1] + o[1], T[2] + o[2]];
      }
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
  daredevil: "#E04A4A", "daredevil's": "#E04A4A", matt: "#E04A4A", murdock: "#E04A4A", blind: "#E04A4A",
  scp: "#C8D0DA", "096": "#C8D0DA", monster: "#C8D0DA", creature: "#C8D0DA", face: "#C8D0DA",
  sees: "#B88AE8", seen: "#B88AE8", seeing: "#B88AE8", photograph: "#B88AE8", eyes: "#B88AE8", looking: "#B88AE8",
  hears: "#4A8AFF", screams: "#4A8AFF", sound: "#4A8AFF", noise: "#4A8AFF", claws: "#4A8AFF", breath: "#4A8AFF", sobbing: "#4A8AFF", radar: "#4A8AFF",
  eight: "#FFE45C", single: "#FFE45C", first: "#FFE45C", one: "#FFE45C",
};

// ---------------------------------------------------------------- composition
export const LpsEp57: React.FC<z.infer<typeof lps57Schema>> = ({ audioFile, captionStyle = DEFAULT_CAPTION_STYLE }) => {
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
  CUR_SET = setId;
  const SetView = SET_VIEWS[setId];
  const light = SET_LIGHT[setId];
  const cam = camFor(s, lf, len);
  const screens = {};
  const filter = undefined;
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
          // hands: the grip of the current key pose goes INTO the keyed pose (so the finger springs animate every change)
          const gripped = (p: Pose, ff: number): Pose => {
            const g = { ...(POSE_GRIPS[keyName(keys, ff, scale)] ?? {}), ...(SHOT_GRIPS[s.id]?.[c.c] ?? {}) };
            return { ...p, armL: g.L ? grip(p.armL, g.L) : p.armL, armR: g.R ? grip(p.armR, g.R) : p.armR };
          };
          const poseAt = (ff: number) => {
            const p = gripped(samplePose(keys, ff, scale), ff);
            return { ...p, ...(act(s.id, c.c, ff, len, p).pose ?? {}) };
          };
          let pose = frozen ? poseAt(0) : bioPose(lf, poseAt, FEEL[c.c] ?? FEEL_HUMAN);
          pose = withLife(pose, f, i + c.c.length, frozen || isLying(keys[0][1]));
          // finger life (never frozen) + a talking hand's rolling wave
          const talkR = POSE_GRIPS[keyName(keys, lf, scale)]?.talkR ?? 0;
          pose = lifeHands(pose, f, i * 3 + c.c.length, 0, talkR);
          // holding physics: a held prop lags the hand (swing = shoulder lift + elbow, through a soft wrist spring)
          const held = propsFor(s.id, c.c, keyName(keys, lf, scale));
          if (held.R && held.R !== "file" && held.R !== "tray") pose = { ...pose, armR: { ...pose.armR, sway: holdSway(lf, (ff) => poseAt(ff).armR.lift + poseAt(ff).armR.elbow) } };
          if (held.L) pose = { ...pose, armL: { ...pose.armL, sway: holdSway(lf, (ff) => poseAt(ff).armL.lift + poseAt(ff).armL.elbow) } };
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
      <StyledCaption style={captionStyle} words={WORDS} f={f} fps={FPS} w={width} h={height} keywords={KEYWORDS} accent="#3A6AA8" />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.25) 100%)", pointerEvents: "none" }} />
      <Audio src={staticFile(audioFile)} />
    </AbsoluteFill>
  );
};
