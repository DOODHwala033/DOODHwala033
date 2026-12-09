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
import { ANCHORS, SET_LIGHT, SET_VIEWS } from "./sets56";
import { SHOTS, type Shot } from "./storyboard";
import { END, FPS, SHOT_FRAMES, WORDS } from "./timing";

export const LPS56_DURATION = END;
export const LPS56_FPS = FPS;
export const lps56Schema = z.object({ audioFile: z.string(), captionStyle: z.enum(["classic", "pop", "cinema", "comic", "hud", "karaoke", "impact"]).default(DEFAULT_CAPTION_STYLE) });

// ---------------------------------------------------------------- cast looks (worn wardrobe: src/Lps/Wardrobe.tsx)
const LOOK: Record<string, Look> = { ...LOOKS } as Record<string, Look>;
const lookFor = (c: string): Look => LOOK[c];
const FEEL: Record<string, Feel> = { l56: FEEL_HUMAN, johan56: FEEL_LIGHT };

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
  if (c === "l56" && pose === "l_cube") return { R: "sugar" };
  if (c === "l56" && pose === "l_file") return { R: "file" };
  if (c === "johan56" && pose === "johan_read") return shot === "F22" ? { L: "letter" } : { R: "letter" };
  if (c === "johan56" && pose === "dex_bench") return { R: "pen" };
  if (c === "vic1" && (pose === "vic_knife" || pose === "vic_reach_grip")) return { R: "knife" };
  if (c === "watari" && pose === "alf_tray") return { R: "tray" };
  return {};
};

// ---------------------------------------------------------------- HANDS (hand kit): the grip each pose holds with, per side
// (applied to the keyed pose, so the bio kit's per-finger springs roll grips closed/open finger by finger)
const POSE_GRIPS: Record<string, { L?: Grip; R?: Grip; talkR?: number }> = {
  l_thumb: { L: "relaxed", R: "thumb" },
  l_cube: { L: "relaxed", R: "lpinch" },
  l_type: { L: "relaxed", R: "relaxed" },
  l_hunch: { L: "power", R: "power" }, // hands balled in his pockets
  l_file: { L: "flat", R: "flat" },
  johan_explain: { L: "relaxed", R: "explain", talkR: 1 },
  johan_stand: { L: "relaxed", R: "relaxed" },
  johan_read: { L: "cradle", R: "pinch" },
  johan_sit: { L: "relaxed", R: "relaxed" },
  johan_sit_open: { L: "relaxed", R: "explain", talkR: 0.6 },
  dex_bench: { L: "flat", R: "pen" },
  vic_knife: { L: "relaxed", R: "power" },
  vic_reach: { L: "relaxed", R: "open" },
  vic_reach_grip: { L: "relaxed", R: "power" },
  vic_rail: { L: "open", R: "open" },
  vic_wade: { L: "relaxed", R: "relaxed" },
  alf_tray: { L: "flat", R: "flat" },
  stand_idle: { L: "relaxed", R: "relaxed" },
};
const SHOT_GRIPS: Record<string, Record<string, { L?: Grip; R?: Grip }>> = {
  F22: { johan56: { L: "pinch", R: "point" } },
};
const keyName = (keys: Key[], ff: number, scale: number) => keys.filter(([k]) => k * scale <= ff).pop()?.[1] ?? keys[0][1];

// ---------------------------------------------------------------- the file: page turns locked to the words
// sheet k is turned just before the word that its NEXT page shows (page 1 = the orphanage photo, 2 = 511, 3 = his sister,
// 4 = the record with his real name, 5 = "with each page")
const wordT = (w: string, nth = 0) => WORDS.filter((x) => x.w.toLowerCase().replace(/[^a-z0-9']/g, "") === w)[nth]?.s ?? 999;
const FLIPS = [wordT("page", 1) - 0.05, wordT("511") - 0.55, wordT("sister") - 0.5, wordT("real") - 0.5, wordT("page", 2) - 0.2].map((t) => t * FPS);
const FLIP_LEN = 14; // frames a sheet takes to turn
const ss = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const pageAt = (f: number) => FLIPS.reduce((a, t) => a + ss((f - t) / FLIP_LEN), 0);
// the right hand during a turn: reach the corner (pinch closes), carry the sheet over the spine on an arc, let go
const turnPhase = (f: number) => {
  for (const t of FLIPS) {
    const x = (f - (t - 6)) / (FLIP_LEN + 10);
    if (x > 0 && x < 1) return x;
  }
  return -1;
};

// ---------------------------------------------------------------- shot acting (pure functions of the local frame)
type Act = { pose?: Partial<Pose>; expr?: Partial<Expr>; move?: number; lift?: number; turn?: number; fall?: number; hide?: boolean; wind?: number; recline?: number; off?: [number, number, number]; spin?: number };
const STRIDE = 1.0;
const gait = (base: Pose, dist: number, speed: number): { pose: Partial<Pose>; lift: number } => {
  const ph = (dist / STRIDE) * Math.PI * 2;
  const a = Math.min(1, speed * 1.6);
  const sw = Math.sin(ph) * 0.36 * a;
  const kn = (x: number) => Math.max(0, x) * 0.65 * a + 0.12;
  return {
    pose: {
      legL: { ...base.legL, lift: (base.legL?.lift ?? 0) * (1 - a) + sw, knee: kn(Math.cos(ph)) },
      legR: { ...base.legR, lift: (base.legR?.lift ?? 0) * (1 - a) - sw, knee: kn(-Math.cos(ph)) },
    },
    lift: Math.abs(Math.cos(ph)) * 0.014 * a,
  };
};
const walk = (base: Pose, move: (ff: number) => number, lf: number): Act => {
  const m = move(lf);
  const v = (Math.abs(move(lf + 1) - move(Math.max(0, lf - 1))) / 2) * 30;
  const g = gait(base, Math.abs(m - move(0)), v);
  return { move: m, pose: g.pose, lift: g.lift };
};
const addArm = (a: Arm, d: Partial<Arm>): Arm => ({ ...a, lift: a.lift + (d.lift ?? 0), out: a.out + (d.out ?? 0), elbow: a.elbow + (d.elbow ?? 0), twist: (a.twist ?? 0) + (d.twist ?? 0), wrist: (a.wrist ?? 0) + (d.wrist ?? 0) });
const act = (shot: string, c: string, lf: number, len: number, base: Pose): Act => {
  const F = (SHOT_FRAMES[shot]?.[0] ?? 0) + lf; // absolute frame (the file's page schedule runs on it)
  if (c === "l56") {
    if (shot === "F32") return walk(base, (ff) => ease(Math.min(1, ff / (len * 0.9))) * 1.0, lf); // walks in, hands in pockets
    if (base.armR && ["F35", "F36", "F37", "F38", "F39", "F42", "F44"].includes(shot)) {
      const page = pageAt(F);
      const ph = turnPhase(F);
      const shut = shot === "F44" ? Math.min(1.04, Math.max(0, springTo(lf, (ff) => (ff > len * 0.62 ? 1 : 0), 3.6, 0.42))) : 0;
      let armR = base.armR;
      if (ph >= 0) {
        // reach right to the corner, carry left over the spine on a little arc, release; the pinch closes for the carry
        const carry = ss((ph - 0.15) / 0.6);
        const w = Math.sin(Math.PI * Math.min(1, ph / 0.85));
        armR = addArm(base.armR, { out: 0.12 * (1 - carry) - 0.32 * carry, twist: 0.55 * carry, elbow: -0.12 + 0.25 * Math.sin(Math.PI * carry), lift: 0.08 * Math.sin(Math.PI * carry) });
        armR = grip(armR, "pinch", Math.max(0, w));
      }
      if (shot === "F44") {
        // both hands swing together and clap the cover shut
        const k = Math.min(1, shut);
        return { pose: { page, fileShut: shut, armL: addArm(base.armL, { out: -0.18 * k, twist: 0.3 * k }), armR: addArm(armR, { out: -0.12 * k }) } };
      }
      return { pose: { page, armR } };
    }
    if (shot === "F12" && base.armR) return { pose: { armR: addArm(base.armR, { elbow: 0.07 * Math.max(0, Math.sin(lf * 0.38)) }) } }; // the thumb taps his lip
    if (shot === "F25" && base.armR) return { pose: { armR: addArm(base.armR, { elbow: -1.0 * ss((lf - 10) / 8), lift: -0.3 * ss((lf - 10) / 8) }) } }; // the thumb leaves his lips
    if ((shot === "F19" || shot === "F21") && base.armR) {
      // typing: each finger strikes in turn (the finger springs make the strike + rebound), wrists bob with the keys
      const tap = (i: number, seed: number) => 0.18 + 0.38 * Math.max(0, Math.sin(lf * 0.95 - i * 1.4 + seed)) ** 3;
      const fingersL = [0, 1, 2, 3].map((i) => tap(i, 0));
      const fingersR = [0, 1, 2, 3].map((i) => tap(i, 2.1));
      return { pose: { armL: { ...base.armL, fingers: fingersL, wrist: (base.armL.wrist ?? 0) + 0.04 * Math.sin(lf * 0.9) }, armR: { ...base.armR, fingers: fingersR, wrist: (base.armR.wrist ?? 0) + 0.04 * Math.sin(lf * 0.9 + 1) } } };
    }
  }
  if (c === "johan56") {
    // the explaining hand: the wrist turns slowly and the forearm floats while he talks
    if (base.armR && (shot === "F01" || shot === "F03" || shot === "F04" || shot === "F26" || shot === "F34")) {
      return { pose: { armR: addArm(base.armR, { twist: 0.16 * Math.sin(lf * 0.075), lift: 0.05 * Math.sin(lf * 0.05 + 1), elbow: 0.05 * Math.sin(lf * 0.06) }) } };
    }
    if (shot === "F33" && base.armR) {
      // one finger taps his thigh, slow and patient
      const f0 = base.armR.fingers ?? [0.28, 0.36, 0.44, 0.52];
      return { pose: { armR: { ...base.armR, fingers: [0.15 + 0.32 * Math.max(0, Math.sin(lf * 0.32)) ** 2, f0[1], f0[2], f0[3]] } } };
    }
    if ((shot === "F40" || shot === "F41") && base.armR) return { pose: { armR: grip(base.armR, "power", 0.6 * ss(lf / 16)), armL: grip(base.armL, "power", 0.5 * ss(lf / 20)) } }; // the hands tighten on his thighs
    if (shot === "F27" && base.armR) {
      const st = Math.sin(lf * 0.9) * 0.05 + Math.sin(lf * 2.3) * 0.02;
      return { pose: { armR: addArm(base.armR, { elbow: st, twist: st * 1.5 + 0.12 * Math.sin(lf * 0.12) }) } };
    }
  }
  if (c === "vic1" && shot === "F04") return { pose: { headPitch: (base.headPitch ?? 0) + 0.1 * Math.max(0, Math.sin(lf * 0.25)) } }; // nodding along
  if (c === "vic2" && shot === "F08") {
    // tips forward off the rail (rigid pendulum about the feet), then drops under gravity
    const t = Math.max(0, (lf - len * 0.2) / 30);
    const tip = Math.min(1.5, 2.2 * t * t);
    const drop = tip > 0.7 ? 4.9 * (t - 0.56) ** 2 : 0;
    return { fall: -tip, lift: -Math.min(4, drop), turn: 0 };
  }
  if (c === "vic2" && shot === "F07") return { pose: { armL: addArm(base.armL, { lift: 0.08 * Math.sin(lf * 0.2) }), armR: addArm(base.armR, { lift: -0.08 * Math.sin(lf * 0.2) }) }, turn: 3 * Math.sin(lf * 0.12) }; // balancing
  if (c === "vic3" && shot === "F23") {
    // walks down the bank into the river; the riverbed drops away so the water rises over him
    const a = walk(base, (ff) => (ff / 30) * 0.75, lf);
    const d = Math.abs(a.move ?? 0);
    return { ...a, lift: (a.lift ?? 0) - Math.min(1.9, Math.max(0, d - 0.35) * 1.15) };
  }
  if (c === "puppet") return {};
  return {};
};
// head twitches: + = hard jerks, - = calm tilt (both men are composed; Johan's mask slips only at the end)
const TWITCH: Record<string, Record<string, number>> = {
  F02: { l56: -0.25 }, F12: { l56: -0.25 }, F13: { l56: -0.2 }, F25: { l56: 0.4 }, F20: { johan56: -0.3 }, F34: { johan56: -0.3 },
  F40: { johan56: 0.25 }, F41: { johan56: 0.35 }, F43: { johan56: -0.15 }, F33: { johan56: -0.25 },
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
  if (shot === "F44") return lf > len * 0.66 ? 0.08 * Math.exp(-(lf - len * 0.66) / 6) : 0;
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
  l: "#9FC8F8", "l.": "#9FC8F8", johan: "#E8C070", "johan's": "#E8C070", liebert: "#E8C070",
  knife: "#E04A4A", bridge: "#E04A4A", river: "#E04A4A", drowns: "#E04A4A", murders: "#E04A4A", weapon: "#E04A4A",
  monster: "#B88AE8", belief: "#B88AE8", believe: "#B88AE8", mystery: "#B88AE8",
  twenty: "#FFE45C", three: "#FFE45C", one: "#FFE45C", "511": "#FFE45C",
  file: "#7AD8C8", page: "#7AD8C8", name: "#7AD8C8", life: "#7AD8C8", past: "#7AD8C8", screen: "#9FC8F8", screens: "#9FC8F8",
};

// ---------------------------------------------------------------- composition
export const LpsEp56: React.FC<z.infer<typeof lps56Schema>> = ({ audioFile, captionStyle = DEFAULT_CAPTION_STYLE }) => {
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
