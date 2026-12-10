import "@fontsource/montserrat/800.css";
import "@fontsource/inter/800.css";
import { ThreeCanvas } from "@remotion/three";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { CanvasTexture } from "three";
import { CamRig2 } from "../InkMan/ep/stage";
import { LpsCharacter, type Prop } from "../Lps/Character";
import { LOOKS, type Expr, type Look, type Pose } from "../Lps/design";
import { LpsLights } from "../Lps/Lights";
import { bioPose, FEEL_HEAVY, FEEL_HUMAN, type Feel } from "../Lps/biokit";
import { capeChain, springTo } from "../Lps/physkit";
import { grip, holdSway, lifeHands, type Grip } from "../Lps/handkit";
import { plantedWalk } from "../Lps/walkkit";
import { blinkLid, ease, samplePose, sampleExpr, withLife, type Key } from "../LpsEp02/motion";
import { partWorld } from "../LpsEp02/fk";
import { Overlays } from "./overlays";
import { StyledCaption, DEFAULT_CAPTION_STYLE } from "../Lps/captionStyles";
import { ANCHORS, SET_LIGHT, SET_VIEWS } from "./sets60";
import { SHOTS, type Shot } from "./storyboard";
import { END, FPS, SHOT_FRAMES, WORDS } from "./timing";

// EP60 "Spider-Man's Deal With the Devil" (The Cost of Being a Hero #2)
// Colour script: the hospital is cold blue-white, the marriage memories warm amber gold; after the deal there is no warm
// light anywhere. Frame 0 is the split-screen face-off: Spider-Man with his mask off over the devil smiling in the dark.
// Recurring images: the ring (warm on her hand -> cold in the devil's palm) and the red hand in the top light (open and
// holding the ring -> empty).
export const LPS60_DURATION = END;
export const LPS60_FPS = FPS;
export const lps60Schema = z.object({ audioFile: z.string(), captionStyle: z.enum(["classic", "pop", "cinema", "comic", "hud", "karaoke", "impact"]).default(DEFAULT_CAPTION_STYLE) });

// ---------------------------------------------------------------- cast looks (worn wardrobe: src/Lps/Wardrobe.tsx)
const LOOK: Record<string, Look> = {
  ...LOOKS,
  peterwed: { ...LOOKS.peter, wear: "suit", coat: "#1E2028", top: "#F4F4F0", top2: "#F4F4F0", sleeve: "#1E2028", pants: "#1E2028", shoes: "#141416", tie: "#1E2028", shortSleeve: false, eyeBags: false },
  peterhome: { ...LOOKS.peter, wear: "tee", top: "#8A8E96", top2: "#7A7E86", sleeve: "#8A8E96", eyeBags: false },
  mjwed: { ...LOOKS.mj, wear: "gown", top: "#F6F2EA", top2: "#E8DCC4", sleeve: "#F6F2EA", pants: "#F6F2EA", shoes: "#F6F2EA" },
  mjhome: { ...LOOKS.mj, top: "#E2CFA8", top2: "#D4C098", sleeve: "#E2CFA8", pants: "#5A6A8A" },
  mephg: { ...LOOKS.mephisto, eyeGlow: "#FFC830" },
  doctor2: { ...LOOKS.doctor, skin: "#8A6048", hair: "#1A1614", brow: "#1A1614", nose: "#7A5038", glasses: false },
} as Record<string, Look>;
const lookFor = (c: string): Look => LOOK[c];
const FEEL: Record<string, Feel> = { mephisto: FEEL_HEAVY, mephg: FEEL_HEAVY };

// ---------------------------------------------------------------- per-shot fixes (authoring layer over the storyboard)
const SET_OVERRIDE: Record<string, string> = {};
const CAM_FIX: Record<string, Partial<Shot["cam"]>> = {};
const YAW_FIX: Record<string, number> = {};
const KEY_FIX: Record<string, Record<string, Key[]>> = {};
let CUR_SHOT = "";
const yawOf = (c: { at: string; yaw: number }) => YAW_FIX[CUR_SHOT] ?? (c.yaw === 999 ? (ANCHORS[c.at]?.yaw ?? 0) : c.yaw);
const isLying = (pose: string) => pose.startsWith("lie_");
const EXTRA_CAST: Record<string, Shot["cast"]> = {};
// the grade follows the colour script: memories warm, the hospital cold, after the deal everything desaturated
const GRADE = (clip: number, set: string): string | undefined => {
  if (set === "wedding" || set === "home") return "sepia(0.16) saturate(1.12) brightness(1.03)";
  if (set === "void") return undefined;
  if (clip >= 7) return "saturate(0.62) contrast(1.06)";
  if (set === "hospital") return "saturate(0.82)";
  if (set === "corridor") return "saturate(0.78)";
  return "saturate(0.92)";
};
// frame 0: the face-off split screen (top = the storyboard shot, bottom = this pane): the hero vs the devil
const SPLIT: Record<string, { set: string; cam: Shot["cam"]; cast: Shot["cast"] }> = {
  D01: { set: "void", cam: { target: "mephisto.head", az: 0, el: 2, dist: 1.05, lens: 50, move: { push: 0.06 } }, cast: [{ c: "mephisto", at: "v.meph", yaw: 999, keys: [[0, "meph_stand", "meph_smile"]] }] },
};
const propsFor = (shot: string, c: string, pose: string): { L?: Prop; R?: Prop } => {
  if (c === "spidey" && pose === "spidey_mask") return { R: "spidermask" };
  if (c === "spidey" && pose === "spidey_ring" && shot !== "D49") return { R: "ring" };
  if (c === "mephisto" && pose === "meph_palm") return { R: "ringpalm" };
  if (c === "may" && pose === "may_tea") return { R: "teacup" };
  if (c === "mjwed" && shot === "D03") return { L: "ring" };
  if (c === "mj" && shot === "D33") return { R: "ring" };
  if (c === "peter" && pose === "peter_phone") return { R: "phone" };
  return {};
};

// ---------------------------------------------------------------- HANDS (hand kit): the grip each pose holds with, per side
const POSE_GRIPS: Record<string, { L?: Grip; R?: Grip; talkR?: number }> = {
  peter_sit_hold: { L: "relaxed", R: "power" }, // holding May's hand
  peter_sit_bow: { L: "fist", R: "cradle" },
  peter_sit_knee: { L: "relaxed", R: "relaxed" },
  peter_stand: { L: "relaxed", R: "relaxed" },
  peter_phone: { L: "relaxed", R: "power" },
  peter_beg: { L: "open", R: "open" },
  spidey_mask: { L: "relaxed", R: "pinch" },
  spidey_ring: { L: "relaxed", R: "pinch" },
  wed_hold: { L: "power", R: "power" },
  hug: { L: "flat", R: "flat" },
  mj_stand: { L: "relaxed", R: "relaxed" },
  mj_reach: { L: "relaxed", R: "cradle" },
  may_tea: { L: "cradle", R: "power" },
  lie_may: { L: "relaxed", R: "relaxed" },
  meph_stand: { L: "relaxed", R: "relaxed" },
  meph_offer: { L: "relaxed", R: "open" },
  meph_palm: { L: "relaxed", R: "open" },
  doc_stand: { L: "flat", R: "relaxed" },
  guest_laugh: { L: "relaxed", R: "relaxed" },
};
const SHOT_GRIPS: Record<string, Record<string, { L?: Grip; R?: Grip }>> = {};
const keyName = (keys: Key[], ff: number, scale: number) => keys.filter(([k]) => k * scale <= ff).pop()?.[1] ?? keys[0][1];
const ss = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// ---------------------------------------------------------------- shot acting (pure functions of the local frame)
type Act = { pose?: Partial<Pose>; expr?: Partial<Expr>; move?: number; lift?: number; turn?: number; fall?: number; hide?: boolean; wind?: number; recline?: number; off?: [number, number, number]; spin?: number; plant?: boolean };
// walks: the foot-locked walk kit (src/Lps/walkkit.ts). The distance the body travels drives the legs, so the planted
// foot never slides; the legs bypass the joint springs (`plant`) because any lag would make the feet skate.
const walk = (base: Pose, move: (ff: number) => number, lf: number, c: string, stride = 0.55, heavy = 0): Act => {
  const m = move(lf);
  const v = (Math.abs(move(lf + 1) - move(Math.max(0, lf - 1))) / 2) * 30;
  const w = plantedWalk(base, Math.abs(m - move(0)), (LOOK[c]?.height ?? 1.8) / 1.8, stride, v, heavy);
  return { move: m, pose: w.pose, plant: true };
};
const laugh = (base: Pose, lf: number, seed: number, k = 1): Partial<Pose> => {
  const b = Math.max(0, Math.sin(lf * 0.55 + seed)) * k;
  return { spine: (base.spine ?? 0) - 0.06 * b, headPitch: (base.headPitch ?? 0) - 0.08 * b, armR: { ...base.armR, lift: base.armR.lift + 0.05 * b } };
};
const act = (shot: string, c: string, lf: number, len: number, base: Pose): Act => {
  const peterLike = c === "peter" || c === "spidey" || c === "peterwed" || c === "peterhome";
  if (shot === "D04" && (c === "peterwed" || c === "mjwed")) {
    // they lean in for the kiss... and the frame freezes before it lands (see FREEZE)
    const k = ss(lf / (len * 0.75));
    return { pose: { spine: (base.spine ?? 0) + 0.1 * k, headPitch: (base.headPitch ?? 0) - 0.06 * k }, move: 0.05 * k };
  }
  if ((shot === "D03" || shot === "D25") && (c === "peterwed" || c === "mjwed")) return { pose: { armL: { ...base.armL, lift: base.armL.lift + 0.04 * Math.sin(lf * 0.12) }, armR: { ...base.armR, lift: base.armR.lift + 0.04 * Math.sin(lf * 0.12 + 1) } } };
  if (peterLike) {
    if (shot === "D01") return { pose: { headPitch: (base.headPitch ?? 0) + 0.05 * Math.sin(lf * 0.05) }, expr: { gaze: [0, 0.35] } };
    if (shot === "D02") {
      // the thumb rolls the ring a quarter turn; one tremble
      return { pose: { armR: { ...base.armR, wrist: (base.armR.wrist ?? 0) + 0.12 * ss((lf - 6) / 20), twist: (base.armR.twist ?? 0) + 0.015 * Math.sin(lf * 2.3) * Math.exp(-Math.abs(lf - 30) / 6) } } };
    }
    if (shot === "D49") return { pose: { armR: grip(base.armR, "fist", 0.55 * ss((lf - len * 0.3) / (len * 0.35))) } };
    if (shot === "D05") return { pose: { headYaw: (base.headYaw ?? 0) + 0.8 * ss((lf - 12) / 5), spine: (base.spine ?? 0) + 0.05 * ss((lf - 12) / 6) }, turn: 25 * ss((lf - 14) / 8) };
    if (shot === "D07" || shot === "D31") {
      // the thumb strokes her knuckles; in D31 the grip tightens and the fingers shake
      const tight = shot === "D31" ? ss(lf / 20) : 0;
      return { pose: { armR: { ...grip(base.armR, "fist", 0.35 * tight), wrist: (base.armR.wrist ?? 0) + 0.06 * Math.sin(lf * 0.18) + 0.02 * tight * Math.sin(lf * 2.1) } } };
    }
    if (shot === "D09" || shot === "D23") return { expr: { gaze: shot === "D09" ? [-0.6 * ss((lf - 10) / 6) * (1 - ss((lf - 30) / 6)), 0.1] : [0, -0.1] }, pose: shot === "D23" ? { headPitch: (base.headPitch ?? 0) - 0.18 * ss(lf / 10) } : {} };
    if (shot === "D20") return { pose: { headYaw: (base.headYaw ?? 0) - 0.7 * ss((lf - 6) / 12), headPitch: (base.headPitch ?? 0) - 0.1 * ss(lf / 12) } };
    if (shot === "D30") return { pose: { headYaw: (base.headYaw ?? 0) + 0.65 * ss((lf - 8) / 20), headPitch: (base.headPitch ?? 0) + 0.12 * ss((lf - 8) / 20) } };
    if (shot === "D33") return { pose: { armR: { ...base.armR, wrist: (base.armR.wrist ?? 0) + 0.025 * Math.sin(lf * 2.2) * (1 - ss((lf - 14) / 8)) } } };
    if (shot === "D12") return { pose: { armL: { ...base.armL, lift: base.armL.lift + 0.06 * Math.sin(lf * 0.5) }, armR: { ...base.armR, lift: base.armR.lift + 0.06 * Math.sin(lf * 0.5 + 0.6) } } };
    if (shot === "D13") return { pose: { headPitch: (base.headPitch ?? 0) + 0.1 * ss((lf - len * 0.5) / 8) }, expr: lf > len * 0.5 ? { lidL: 0.85, lidR: 0.85 } : {} };
    if (shot === "D40") return walk(base, (ff) => (ff / 30) * 0.9 - 0.8, lf, c, 0.36, 0.6);
    if (shot === "D41") return walk(base, (ff) => (ff / 30) * 1.0 - 0.9, lf, c, 0.38, 0.5);
    if (shot === "D43") return walk(base, (ff) => (ff / 30) * 0.95, lf, c, 0.36, 0.6);
    if (shot === "D44") return { pose: { headYaw: (base.headYaw ?? 0) + 0.55 * ss((lf - 10) / 26), headPitch: (base.headPitch ?? 0) - 0.05 }, expr: { gaze: [0.7 * ss((lf - 4) / 10), 0] } };
    if (shot === "D26") return { pose: laugh(base, lf, 1) };
    if (shot === "D27") return { pose: { headRoll: (base.headRoll ?? 0) + 0.05 * Math.sin(lf * 0.08) }, off: [0, 0, 0.012 * Math.sin(lf * 0.08)] };
  }
  if (c === "mj" || c === "mjhome") {
    if (shot === "D24") return { pose: { headYaw: (base.headYaw ?? 0) - 0.5 + 0.5 * ss((lf - 6) / 20), headRoll: (base.headRoll ?? 0) + 0.06 * Math.sin(lf * 0.1) } };
    if (shot === "D26") return { pose: laugh(base, lf, 2.2) };
    if (shot === "D27") return { pose: { headRoll: (base.headRoll ?? 0) - 0.05 * Math.sin(lf * 0.08) }, off: [0, 0, -0.012 * Math.sin(lf * 0.08)] };
    if (shot === "D35") return { pose: { headPitch: (base.headPitch ?? 0) + 0.14 * Math.sin(Math.PI * ss((lf - len * 0.3) / 14)) } };
    if (shot === "D34") return { pose: { headRoll: (base.headRoll ?? 0) + 0.04 * Math.sin(lf * 0.1) } };
    if (shot === "D41") return walk(base, (ff) => (ff / 30) * 1.2 - 1.05, lf, c, 0.4, 0);
    if (shot === "D42") return walk(base, (ff) => (ff / 30) * 1.15 - 0.85, lf, c, 0.4, 0);
    if (shot === "D43") return walk(base, (ff) => (ff / 30) * 1.2, lf, c, 0.4, 0);
  }
  if (c === "may") {
    if (shot === "D10") return { pose: { spine: (base.spine ?? 0) + 0.01 * Math.sin(lf * 0.16) } };
    if (shot === "D38") return { pose: { armR: { ...base.armR, lift: base.armR.lift + 0.12 * Math.sin(Math.PI * ss((lf - 10) / 24)) }, headPitch: (base.headPitch ?? 0) + 0.06 * Math.sin(Math.PI * ss((lf - 10) / 24)) } };
    if (shot === "D22") return { pose: { headPitch: (base.headPitch ?? 0) - 0.1 * ss(lf / 20) } };
  }
  if (c === "mephisto" || c === "mephg") {
    if (shot === "D19") return { move: 0.12 * ss(lf / 22), pose: { headRoll: (base.headRoll ?? 0) + 0.06 * ss((lf - 10) / 20) } };
    if (shot === "D20") return { pose: { spine: (base.spine ?? 0) + 0.12 * Math.sin(Math.PI * ss((lf - 8) / 26)), headPitch: (base.headPitch ?? 0) + 0.1 * Math.sin(Math.PI * ss((lf - 8) / 26)) } };
    if (shot === "D36") return { pose: { armR: grip(base.armR, "fist", ss((lf - len * 0.3) / (len * 0.3))) } };
    if (shot === "D48") return { pose: { armR: grip(base.armR, "fist", ss((lf - 4) / (len * 0.6))) } };
    if (shot === "D46" || shot === "D01") return { pose: { headRoll: (base.headRoll ?? 0) + 0.1 * ss(lf / 40) } };
  }
  if ((c === "doctor") && shot === "D12") return { pose: { headYaw: (base.headYaw ?? 0) + 0.22 * Math.sin(lf * 0.28) * ss(lf / 6) } };
  if (c === "doctor2" && shot === "D14") return walk(base, (ff) => (ff / 30) * 1.15 - 0.6, lf, c, 0.42, 0);
  return {};
};
// head twitches: + = hard jerks, - = calm tilt
const TWITCH: Record<string, Record<string, number>> = {
  D09: { peter: 0.25 }, D11: { peter: 0.3 }, D13: { peter: 0.35 }, D16: { peter: -0.12 }, D19: { mephisto: -0.1 },
  D23: { peter: 0.2 }, D30: { peter: -0.15 }, D34: { mj: -0.12 }, D39: { may: -0.1 }, D44: { peter: -0.15 }, D46: { mephisto: -0.1 },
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
const shakeAt = (shot: string, lf: number) => (shot === "D02" ? 0.012 * Math.exp(-Math.max(0, lf - 33) / 4) * (lf >= 33 ? 1 : 0) : shot === "D36" ? 0.02 * Math.exp(-Math.max(0, lf - 22) / 5) * (lf >= 22 ? 1 : 0) : shot === "D15" ? 0.035 * Math.exp(-Math.max(0, lf - 12) / 5) * (lf >= 12 ? 1 : 0) : shot === "D05" ? 0.02 * Math.exp(-Math.max(0, lf - 10) / 4) * (lf >= 10 ? 1 : 0) : 0);

// ---------------------------------------------------------------- camera + targets
const rotY = (v: [number, number, number], yawDeg: number): [number, number, number] => {
  const a = (yawDeg * Math.PI) / 180;
  return [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
};
const fovOf = (lens: number) => (2 * Math.atan(36 / (2 * lens)) * 180) / Math.PI;

// camera tables from the frame-by-frame reference study (docs/lps/28-ep60-reference-frame-study.md)
const CAM_TRACK: Record<string, number> = { D14: 0.85, D40: 0.9, D42: 1 };
const SNAP: Record<string, [number, number]> = { D19: [18, 0.22], D23: [8, 0.2], D44: [16, 0.18], D46: [16, 0.15], D35: [12, 0.12] };
// per-beat expression accents: [from local frame, partial expression] (sweat drops, shock eyes, eyes shut on the nod)
const EXPR_FX: Record<string, Record<string, [number, Partial<Expr>][]>> = {
  D13: { peter: [[18, { sweat: 0.8 }]] },
  D20: { peter: [[6, { sweat: 0.9, eyeScale: 1.08 }]] },
  D23: { peter: [[8, { eyeScale: 1.16, pupil: 0.8 }]] },
  D44: { peter: [[16, { eyeScale: 1.2, pupil: 0.55 }]] },
  D19: { mephisto: [[18, { lidL: 0.42, lidR: 0.18 }]] },
  D46: { mephisto: [[18, { lidL: 0.45, lidR: 0.2 }]] },
  D35: { mj: [[16, { lidL: 0.9, lidR: 0.9 }], [26, { lidL: 0.45, lidR: 0.45 }]] },
  D42: { mj: [[0, { gaze: [0.35, 0] }]] },
};
const fxAt = (shot: string, c: string, lf: number): Partial<Expr> => {
  const list = EXPR_FX[shot]?.[c];
  if (!list) return {};
  let out: Partial<Expr> = {};
  for (const [f0, e] of list) if (lf >= f0) out = { ...out, ...e };
  return out;
};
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
  // tracking dolly (the reference keeps a walker centred while the set slides past): follow the target's walk
  const tr = CAM_TRACK[s.id];
  if (tr && castMember) {
    const keys = (KEY_FIX[s.id]?.[who] ?? castMember.keys) as Key[];
    const m = act(s.id, who, lf, len, samplePose(keys, lf, len / (s.dur * FPS))).move ?? 0;
    const o = rotY([0, 0, m * tr], yawOf(castMember));
    T = [T[0] + o[0], T[1], T[2] + o[2]];
  }
  const k = ease(lf / Math.max(1, len - 1));
  // every locked shot drifts a little (a slow 3% push), so no frame is ever a dead still
  const mv = Object.keys(cam.move).length ? cam.move : { push: 0.03 };
  const az = cam.az + (mv.orbit ?? 0) * k;
  // snap zoom on a reaction beat (the reference punches in over ~6 frames on the word)
  const sn = SNAP[s.id];
  const dist = cam.dist * (1 - (mv.push ?? 0) * k) * (sn ? 1 - sn[1] * ss((lf - sn[0]) / 6) : 1);
  const el = (Math.min(cam.el, 89) * Math.PI) / 180;
  const dir = rotY([0, 0, 1], yaw + az);
  // handheld: a slow deterministic drift (a camera operator breathing), scaled with distance, never a jitter
  const hh = 0.006 * Math.min(4, dist) * (s.size === "ECU" || s.size === "INSERT" ? 0.5 : 1);
  const hx = hh * (Math.sin(lf * 0.071 + s.line) + 0.5 * Math.sin(lf * 0.163 + 2));
  const hy = hh * 0.7 * (Math.sin(lf * 0.053 + 1.3 + s.line) + 0.4 * Math.sin(lf * 0.131));
  const p: [number, number, number] = [T[0] + dir[0] * dist * Math.cos(el) + hx * dir[2], T[1] + dist * Math.sin(el) + (mv.crane ?? 0) * k + hy, T[2] + dir[2] * dist * Math.cos(el) - hx * dir[0]];
  const panK = Math.tan(((mv.pan ?? 0) * Math.PI * k) / 180) * dist;
  const right = rotY([1, 0, 0], yaw + az);
  const t: [number, number, number] = [T[0] + right[0] * panK, T[1], T[2] + right[2] * panK];
  // top-down: nudge so lookAt never degenerates
  if (cam.el >= 80) p[2] += 0.001;
  return { p, t, fov: fovOf(cam.lens) };
};

// ---------------------------------------------------------------- captions (channel style: WORD POP)
const KEYWORDS: Record<string, string> = {
  "spider-man": "#E0283A", peter: "#6A9AE8", "peter's": "#6A9AE8", hero: "#E0283A", heroes: "#E0283A",
  devil: "#E0283A", mephisto: "#E0283A", darkness: "#9A6AE8", deal: "#FFE45C", price: "#FFE45C", soul: "#FFE45C",
  may: "#B8D0F0", aunt: "#B8D0F0", mary: "#FF7A5A", jane: "#FF7A5A", woman: "#FF7A5A", wedding: "#FFD27A", love: "#FF7A9A", loved: "#FF7A9A",
  happiest: "#FFD27A", laughter: "#FFD27A", erased: "#9A6AE8", destroyed: "#E0283A", yes: "#FFE45C", alive: "#7AD0A0", live: "#7AD0A0", life: "#7AD0A0",
  bullet: "#E0283A", dying: "#E0283A", door: "#9A9AA8",
};
// the devil in the dark corner: almost no key light, only his eyes and a faint red edge
const SHOT_K: Record<string, number> = { D18: 0.08 };

// a radial soft-shadow texture (made once)
let BLOB: CanvasTexture | null = null;
const blobTex = () => {
  if (BLOB) return BLOB;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(0,0,0,0.85)");
  gr.addColorStop(0.45, "rgba(0,0,0,0.45)");
  gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  BLOB = new CanvasTexture(cv);
  return BLOB;
};

// ---------------------------------------------------------------- one 3D view (a shot, or one pane of a split screen)
const SceneView: React.FC<{ s: Shot; setId: string; f: number; lf: number; len: number; w: number; h: number; camShot?: Shot["cam"]; cast?: Shot["cast"] }> = ({ s, setId, f, lf, len, w, h, camShot, cast: castOver }) => {
  CUR_SHOT = s.id;
  const scale = len / (s.dur * FPS);
  const SetView = SET_VIEWS[setId];
  const light = SET_LIGHT[setId];
  const shotForCam: Shot = { ...s, cam: camShot ?? s.cam, cast: castOver ?? s.cast };
  const cam = camFor(shotForCam, lf, len);
  const screens = {};
  const wind = 0;
  const castList = castOver ?? [...s.cast, ...(EXTRA_CAST[s.id] ?? [])];
  return (
    <ThreeCanvas width={w} height={h} shadows gl={{ alpha: true }}>
      <CamRig2 cam={cam} shake={shakeAt(s.id, lf)} t={f} />
      <LpsLights k={light.k * (SHOT_K[s.id] ?? 1)} rim={light.rim} />
      {light.fill ? <ambientLight intensity={light.fill} color="#C8CCD8" /> : null}
      <SetView f={f} shot={s.id} lf={lf} len={len} screens={screens} />
        {castList.map((c, i) => {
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
          // planted walk: the legs and the pelvis height come straight from the IK (no spring lag = no skating feet)
          if (a.plant && a.pose) pose = { ...pose, legL: a.pose.legL ?? pose.legL, legR: a.pose.legR ?? pose.legR, hipDrop: a.pose.hipDrop ?? pose.hipDrop };
          pose = withLife(pose, f, i + c.c.length, frozen || isLying(keys[0][1]));
          // finger life (never frozen) + a talking hand's rolling wave
          const talkR = POSE_GRIPS[keyName(keys, lf, scale)]?.talkR ?? 0;
          pose = lifeHands(pose, f, i * 3 + c.c.length, 0, talkR);
          // holding physics: a held prop lags the hand (swing = shoulder lift + elbow, through a soft wrist spring)
          const held = propsFor(s.id, c.c, keyName(keys, lf, scale));
          if (held.R && held.R !== "pen") pose = { ...pose, armR: { ...pose.armR, sway: holdSway(lf, (ff) => poseAt(ff).armR.lift + poseAt(ff).armR.elbow) } };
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
          let expr: Expr = { ...sampleExpr(keys, lf, scale), ...(a.expr ?? {}), ...fxAt(s.id, c.c, lf) };
          // eye darts between beats in close-ups (the reference: a quick saccade every 6-10 frames, small amplitude)
          if ((s.size === "CU" || s.size === "ECU") && !isLying(keys[0][1]) && !a.expr?.gaze && !EXPR_FX[s.id]?.[c.c]?.some(([, e]) => e.gaze)) {
            const n = Math.floor((lf + i * 5) / 8);
            const g0 = expr.gaze ?? [0, 0];
            expr = { ...expr, gaze: [g0[0] + (hash(n * 1.7 + i) - 0.5) * 0.32, g0[1] + (hash(n * 2.9 + 3) - 0.5) * 0.12] };
          }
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
          // bodies turn through a spring (a body has inertia; no snapping)
          const cy = yawOf(c) + springTo(lf, (ff) => act(s.id, c.c, ff, len, poseAt(ff)).turn ?? 0, 2.2, 0.7);
          const fwd = rotY([0, 0, a.move ?? 0], cy);
          const off = a.off ? rotY(a.off, cy) : [0, 0, 0];
          const lying = isLying(keys[0][1]);
          return (
            <group key={c.c} position={[an.p[0] + fwd[0] + off[0], an.p[1] + (a.lift ?? 0) + off[1], an.p[2] + fwd[2] + off[2]]} rotation={[0, ((cy + (a.spin ?? 0)) * Math.PI) / 180, 0]}>
              {/* lying: laid on the back (head toward -Z), 13 cm up for the body's thickness; recline: tipped back about the hips */}
              {/* contact shadow: a soft dark pool on the floor under the body (grounds the feet; follows the walk) */}
              {!lying && an.p[1] === 0 && setId !== "void" ? (
                <mesh position={[0, 0.006 - (a.lift ?? 0), 0.03]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.8, 1]} renderOrder={1}>
                  <circleGeometry args={[0.36, 32]} />
                  <meshBasicMaterial map={blobTex()} transparent depthWrite={false} opacity={0.55} />
                </mesh>
              ) : null}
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
  );
};

const FREEZE: Record<string, number> = { D04: 8 };

// ---------------------------------------------------------------- composition
export const LpsEp60: React.FC<z.infer<typeof lps60Schema>> = ({ audioFile, captionStyle = DEFAULT_CAPTION_STYLE }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = SHOTS.find((x) => f >= SHOT_FRAMES[x.id][0] && f < SHOT_FRAMES[x.id][1]) ?? SHOTS[SHOTS.length - 1];
  const [f0, f1] = SHOT_FRAMES[s.id];
  // D04 freezes before the kiss: the whole frame (bodies, petals, lights) holds for the last 8 frames
  const fz = FREEZE[s.id] ? Math.min(f, f1 - FREEZE[s.id]) : f;
  const lf = fz - f0;
  const len = f1 - f0;
  const setId = SET_OVERRIDE[s.id] ?? s.set;
  const light = SET_LIGHT[setId];
  const split = SPLIT[s.id];
  const filter = GRADE(s.clip, setId);
  return (
    <AbsoluteFill style={{ background: light.bg }}>
      {split ? (
        <>
          <AbsoluteFill style={{ height: height / 2, overflow: "hidden" }}>
            <SceneView s={s} setId={setId} f={fz} lf={lf} len={len} w={width} h={height / 2} />
          </AbsoluteFill>
          <AbsoluteFill style={{ top: height / 2, height: height / 2, overflow: "hidden", background: SET_LIGHT[split.set].bg }}>
            <SceneView s={s} setId={split.set} f={fz} lf={lf} len={len} w={width} h={height / 2} camShot={split.cam} cast={split.cast} />
          </AbsoluteFill>
        </>
      ) : (
        <AbsoluteFill style={{ filter }}>
          <SceneView s={s} setId={setId} f={fz} lf={lf} len={len} w={width} h={height} />
        </AbsoluteFill>
      )}
      <Overlays shot={s.id} lf={lf} len={len} w={width} h={height} />
      <StyledCaption style={captionStyle} words={WORDS} f={f} fps={FPS} w={width} h={height} keywords={KEYWORDS} accent="#3A3A4A" />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.22) 100%)", pointerEvents: "none" }} />
      <Audio src={staticFile(audioFile)} />
    </AbsoluteFill>
  );
};
