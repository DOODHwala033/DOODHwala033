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
import { bioPose, FEEL_HEAVY, FEEL_HUMAN, type Feel } from "../Lps/biokit";
import { capeChain, springTo } from "../Lps/physkit";
import { grip, holdSway, lifeHands, type Grip } from "../Lps/handkit";
import { blinkLid, ease, samplePose, sampleExpr, withLife, type Key } from "../LpsEp02/motion";
import { partWorld } from "../LpsEp02/fk";
import { Overlays } from "./overlays";
import { StyledCaption, DEFAULT_CAPTION_STYLE } from "../Lps/captionStyles";
import { ANCHORS, SET_LIGHT, SET_VIEWS } from "./sets58";
import { SHOTS, type Shot } from "./storyboard";
import { END, FPS, SHOT_FRAMES, WORDS } from "./timing";

// EP58 "Could Columbo Catch Hannibal Without Ever Meeting Him?"
// Two worlds: Hannibal's warm candlelight vs Columbo's flat grey rain (the little grey man never enters the warm world).
// Style reference: Polystick (Low Poly Stick) - frame-0 split-screen face-off, busy dressed sets, background people,
// bright readable frames, sepia memories, full-body acting that never stops moving.
export const LPS58_DURATION = END;
export const LPS58_FPS = FPS;
export const lps58Schema = z.object({ audioFile: z.string(), captionStyle: z.enum(["classic", "pop", "cinema", "comic", "hud", "karaoke", "impact"]).default(DEFAULT_CAPTION_STYLE) });

// ---------------------------------------------------------------- cast looks (worn wardrobe: src/Lps/Wardrobe.tsx)
const COP = LOOKS.cop;
const LOOK: Record<string, Look> = {
  ...LOOKS,
  guest5: { ...LOOKS.guest1, hair: "#2A1E18", brow: "#2A1E18", moustache: undefined, skin: "#D8A882", glasses: true },
  guest6: { ...LOOKS.guest4, top: "#5A3A8A", sleeve: "#5A3A8A", pants: "#5A3A8A", hair: "#E8D8B0", brow: "#C8B890", hairStyle: "ponytail" },
  cop1: { ...COP },
  cop2: { ...COP, skin: "#B8866A", hair: "#2A1E18" },
  cop3: { ...COP, skin: "#E8C4A4", hair: "#8A5A2A" },
  cop4: { ...COP, cap: undefined, skin: "#C89A7A" },
  cop5: { ...COP, skin: "#D9B08C" },
  ped1: { ...LOOKS.columbo, id: "vic1", height: 1.78, coat: "#4A5260", hair: "#6A6A6E", tie: undefined, hairStyle: "short" },
  ped2: { ...LOOKS.vic1, height: 1.72, top: "#7A3A2A", sleeve: "#7A3A2A", coat: undefined },
} as Record<string, Look>;
const lookFor = (c: string): Look => LOOK[c];
const FEEL: Record<string, Feel> = { columbo: FEEL_HUMAN, hannibal: FEEL_HEAVY };

// ---------------------------------------------------------------- per-shot fixes (authoring layer over the storyboard)
const SET_OVERRIDE: Record<string, string> = {};
const CAM_FIX: Record<string, Partial<Shot["cam"]>> = {};
const YAW_FIX: Record<string, number> = {};
const KEY_FIX: Record<string, Record<string, Key[]>> = {};
let CUR_SHOT = "";
const yawOf = (c: { at: string; yaw: number }) => YAW_FIX[CUR_SHOT] ?? (c.yaw === 999 ? (ANCHORS[c.at]?.yaw ?? 0) : c.yaw);
const isLying = (pose: string) => pose.startsWith("lie_");
const EXTRA_CAST: Record<string, Shot["cast"]> = {};
// the guests' memories are sepia (the reference's flashback grade)
const SEPIA = new Set(["H22", "H23", "H24"]);
// frame 0: the face-off split screen (top = the storyboard shot, bottom = this pane)
const SPLIT: Record<string, { set: string; cam: Shot["cam"]; cast: Shot["cast"] }> = {
  H01: { set: "dining", cam: { target: "hannibal.head", az: 0, el: 2, dist: 0.8, lens: 50, move: { push: 0.06 } }, cast: [{ c: "hannibal", at: "d.host", yaw: 999, keys: [[0, "han_sit", "han_calm"]] }] },
};
const propsFor = (_shot: string, c: string, pose: string): { L?: Prop; R?: Prop } => {
  if (c === "columbo") {
    if (pose === "col_read") return { R: "letter" };
    if (pose === "col_stand" || pose === "col_think" || pose === "col_point" || pose === "col_door") return { R: "cigar" };
    return {};
  }
  if (c === "hannibal") {
    if (pose === "han_toast") return { R: "wineglass" };
    if (pose === "han_write") return { R: "pen" };
    if (pose === "han_readletter") return { R: "letter" };
    return {};
  }
  if (c.startsWith("guest") && pose === "guest_toast") return { R: "wineglass" };
  return {};
};

// ---------------------------------------------------------------- HANDS (hand kit): the grip each pose holds with, per side
const POSE_GRIPS: Record<string, { L?: Grip; R?: Grip; talkR?: number }> = {
  col_stand: { L: "relaxed", R: "pen" }, // the cigar between index + middle finger
  col_think: { L: "explain", R: "pen" }, // fingertips at the brow
  col_point: { L: "relaxed", R: "pen" },
  col_read: { L: "pinch", R: "pinch" },
  col_rain: { L: "fist", R: "fist" }, // hands balled in the raincoat pockets
  col_door: { L: "flat", R: "pen" },
  col_desk: { L: "point", R: "point", talkR: 0 }, // two-finger typing
  han_stand: { L: "relaxed", R: "relaxed" },
  han_toast: { L: "relaxed", R: "pinch" },
  han_pour: { L: "relaxed", R: "power" },
  han_plate: { L: "pinch", R: "pinch" }, // a surgeon's care
  han_sit: { L: "explain", R: "explain" }, // fingertips steepled
  han_write: { L: "flat", R: "pen" },
  han_readletter: { L: "relaxed", R: "pinch" },
  han_cell: { L: "relaxed", R: "relaxed" },
  guest_sit: { L: "relaxed", R: "relaxed", talkR: 0.5 },
  guest_toast: { L: "relaxed", R: "pinch" },
  guest_eat: { L: "relaxed", R: "pen" },
  guest_laugh: { L: "open", R: "open", talkR: 0.3 },
  guest_door: { L: "relaxed", R: "explain", talkR: 0.6 },
  cop_stand: { L: "relaxed", R: "relaxed" },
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
// laughter: the shoulders bounce on a decaying rhythm, the head tips back (every guest on their own phase)
const laugh = (base: Pose, lf: number, seed: number, k = 1): Partial<Pose> => {
  const b = Math.max(0, Math.sin(lf * 0.55 + seed)) * k;
  return { spine: (base.spine ?? 0) - 0.06 * b, headPitch: (base.headPitch ?? 0) - 0.08 * b, armR: { ...base.armR, lift: base.armR.lift + 0.05 * b } };
};
const act = (shot: string, c: string, lf: number, len: number, base: Pose): Act => {
  if (c.startsWith("guest")) {
    const seed = c.length + Number(c.slice(-1)) * 1.7;
    if (["H02", "H04", "H22", "H24"].includes(shot)) return { pose: laugh(base, lf, seed) };
    if (shot === "H06") {
      // the chew: the fork hand dips and rises, the head bobs with the jaw, eyes close with pleasure
      const ch = Math.sin(lf * 0.6);
      return { pose: { headPitch: (base.headPitch ?? 0) + 0.04 * ch, armR: { ...base.armR, lift: base.armR.lift - 0.25 * ss((lf - 4) / 8) + 0.06 * Math.max(0, ch) } }, expr: lf > len * 0.4 ? { lidL: 0.85, lidR: 0.85, mouth: "smile" } : {} };
    }
    if (shot === "H10" && c === "guest2") return { pose: { ...laugh(base, lf, seed, 0.6), headYaw: (base.headYaw ?? 0) + 0.15 * Math.sin(lf * 0.12) } };
    if (["H18", "H19", "H20"].includes(shot)) return { pose: { headYaw: (base.headYaw ?? 0) + 0.25 + 0.08 * Math.sin(lf * 0.15), spine: (base.spine ?? 0) + 0.02 * Math.sin(lf * 0.3) } };
    return { pose: { spine: (base.spine ?? 0) + 0.015 * Math.sin(lf * 0.2 + seed) } };
  }
  if (c === "hannibal") {
    if (shot === "H03" && base.armR) {
      // plating: the right hand places the garnish with tiny exact moves, the left steadies the plate
      const t = lf * 0.22;
      return { pose: { armR: { ...base.armR, lift: base.armR.lift + 0.04 * Math.sin(t), elbow: base.armR.elbow + 0.05 * Math.sin(t * 1.3), wrist: (base.armR.wrist ?? 0) + 0.08 * Math.sin(t * 0.8) } } };
    }
    if (["H07", "H23", "H24", "H09"].includes(shot)) {
      // he watches: the eyes travel guest to guest (the head barely follows); a slow nod while they talk
      const g = Math.sin(lf * 0.07) * 0.5;
      return { pose: { headYaw: (base.headYaw ?? 0) + g * 0.12, headPitch: (base.headPitch ?? 0) + (shot === "H09" ? 0.05 * Math.max(0, Math.sin(lf * 0.18)) : 0) }, expr: { gaze: [g, 0.05] } };
    }
    if (shot === "H22") return { pose: { armR: { ...base.armR, lift: base.armR.lift - 0.15 * Math.sin(lf * 0.12), wrist: (base.armR.wrist ?? 0) + 0.3 * ss((lf - 6) / 10) } } };
    if (shot === "H26") return { pose: { armR: { ...base.armR, lift: base.armR.lift - 0.35 * ss((lf - len * 0.45) / 14) } }, expr: lf > len * 0.6 ? { gaze: [0.1, -0.1] } : {} };
    if (shot === "H27") return { pose: { armR: { ...base.armR, lift: base.armR.lift - 0.08 * ss((lf - 6) / 4) + 0.08 * ss((lf - 14) / 6) } } };
    if (shot === "H28") return { pose: { armL: { ...base.armL, wrist: (base.armL.wrist ?? 0) + 0.06 * Math.sin(lf * 0.4) }, armR: { ...base.armR, wrist: (base.armR.wrist ?? 0) + 0.05 * Math.sin(lf * 0.33 + 1) } } };
    if (shot === "H29") return { expr: { mouth: lf > len * 0.45 ? "smile" : "smirk" } };
    if (shot === "H36" || (shot === "H39" && lf < len * 0.5)) {
      // the pen glides in small loops; in H39 it stops dead halfway
      const t = lf * 0.5;
      return { pose: { armR: { ...base.armR, wrist: (base.armR.wrist ?? 0) + 0.06 * Math.sin(t), twist: (base.armR.twist ?? 0) + 0.05 * Math.cos(t * 1.4) } } };
    }
    if (shot === "H42") return { pose: { headYaw: (base.headYaw ?? 0) - 0.75 * ss((lf - 6) / 14) }, expr: { gaze: [-0.4, 0] } };
    if (shot === "H46" || shot === "H47" || shot === "H30" || shot === "H33") return { expr: { gaze: [0, -0.15] } };
  }
  if (c === "columbo") {
    if (shot === "H01") return { pose: { headRoll: (base.headRoll ?? 0) + 0.06 * Math.sin(lf * 0.08) } };
    if (shot === "H14" && base.armR) return { pose: { armR: { ...base.armR, wrist: (base.armR.wrist ?? 0) + 0.12 * Math.sin(lf * 0.2), twist: (base.armR.twist ?? 0) + 0.1 * Math.sin(lf * 0.15) } } };
    if ((shot === "H15" || shot === "H21") && base.armL) {
      // fingertips rub the brow: a small circular rub, two taps
      const r = Math.sin(lf * 0.45);
      return { pose: { armL: { ...base.armL, wrist: (base.armL.wrist ?? 0) + 0.12 * r, fingers: (base.armL.fingers ?? [0.2, 0.25, 0.3, 0.35]).map((x, i) => x + 0.12 * Math.max(0, Math.sin(lf * 0.45 - i * 0.4))) } } };
    }
    if (shot === "H17") return walk(base, (ff) => (ff / 30) * 1.15, lf, 0.95);
    if (shot === "H18" || shot === "H19" || shot === "H20") return { pose: { headPitch: (base.headPitch ?? 0) + 0.06 * Math.max(0, Math.sin(lf * 0.2)) } };
    if (shot === "H35" && base.armR) {
      // two-finger typing: the index fingers peck alternately, the wrists bob
      const pk = (ph: number) => Math.max(0, Math.sin(lf * 0.9 + ph)) ** 3;
      return { pose: { armL: { ...base.armL, lift: base.armL.lift - 0.05 * pk(0), wrist: (base.armL.wrist ?? 0) + 0.15 * pk(0) }, armR: { ...base.armR, lift: base.armR.lift - 0.05 * pk(Math.PI), wrist: (base.armR.wrist ?? 0) + 0.15 * pk(Math.PI) } } };
    }
    if (shot === "H37" && base.armR) return { pose: { armR: grip(addArm(base.armR, { lift: 0.5 * ss((lf - 8) / 10), elbow: 0.4 * ss((lf - 8) / 10) }), "point", ss((lf - 10) / 10)) } };
    if (shot === "H40") return { pose: { headYaw: (base.headYaw ?? 0) + 0.2 * Math.sin(lf * 0.06), headPitch: (base.headPitch ?? 0) - 0.25 }, expr: { gaze: [Math.sin(lf * 0.06), 0.2] } };
    // he turns from the board to us through a spring (body inertia), the head lifting from the letter last
    if (shot === "H41") return { turn: 175 * ss((lf - 3) / 14), pose: { headPitch: (base.headPitch ?? 0) + 0.25 - 0.3 * ss((lf - 14) / 12) } };
    if (shot === "H45" && base.armR) return { pose: { armR: addArm(base.armR, { lift: 0.5 * ss((lf - 14) / 10), elbow: 0.8 * ss((lf - 14) / 10) }) } };
  }
  if (c.startsWith("cop")) {
    if (shot === "H43") return { move: -0.8 * (1 - ss(lf / 14)), pose: { spine: 0.02 * Math.sin(lf * 0.2) } };
    return {};
  }
  if (c.startsWith("ped") && shot === "H12") return walk(base, (ff) => (ff / 30) * 1.3, lf, 1.0);
  return {};
};
// head twitches: + = hard jerks, - = calm tilt
const TWITCH: Record<string, Record<string, number>> = {
  H08: { hannibal: -0.2 }, H11: { hannibal: -0.2 }, H16: { columbo: -0.25 }, H21: { columbo: -0.2 }, H25: { columbo: -0.2 },
  H30: { hannibal: -0.15 }, H33: { hannibal: -0.12 }, H39: { hannibal: 0.35 }, H42: { hannibal: -0.2 }, H47: { hannibal: -0.12 },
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
const shakeAt = (shot: string, lf: number) => (shot === "H43" ? 0.06 * Math.exp(-lf / 6) : 0);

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
  columbo: "#E0B850", "columbo?": "#E0B850", detective: "#E0B850", coat: "#E0B850", cigar: "#E0B850",
  hannibal: "#E04A5A", lecter: "#E04A5A", doctor: "#E04A5A",
  dinner: "#FF9A40", cooking: "#FF9A40", eating: "#FF9A40", food: "#FF9A40", served: "#FF9A40", candles: "#FF9A40",
  guests: "#7AD08A", "guests'": "#7AD08A", people: "#7AD08A", everyone: "#7AD08A",
  letter: "#8AC4FF", letters: "#8AC4FF", question: "#8AC4FF", answer: "#8AC4FF", statements: "#8AC4FF", invitation: "#8AC4FF", contradicted: "#8AC4FF",
  chair: "#C8C8D8", empty: "#C8C8D8", read: "#B88AE8", reading: "#B88AE8",
  police: "#4A8AFF", judge: "#4A8AFF", bars: "#4A8AFF", rain: "#4A8AFF",
  one: "#FFE45C", two: "#FFE45C", why: "#FFE45C",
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
      <LpsLights k={light.k} rim={light.rim} />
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
          // bodies turn through a spring (a body has inertia; no snapping)
          const cy = yawOf(c) + springTo(lf, (ff) => act(s.id, c.c, ff, len, poseAt(ff)).turn ?? 0, 2.2, 0.7);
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
  );
};

// ---------------------------------------------------------------- composition
export const LpsEp58: React.FC<z.infer<typeof lps58Schema>> = ({ audioFile, captionStyle = DEFAULT_CAPTION_STYLE }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = SHOTS.find((x) => f >= SHOT_FRAMES[x.id][0] && f < SHOT_FRAMES[x.id][1]) ?? SHOTS[SHOTS.length - 1];
  const [f0, f1] = SHOT_FRAMES[s.id];
  const lf = f - f0;
  const len = f1 - f0;
  const setId = SET_OVERRIDE[s.id] ?? s.set;
  const light = SET_LIGHT[setId];
  const split = SPLIT[s.id];
  const filter = SEPIA.has(s.id) ? "sepia(0.85) saturate(1.15) brightness(1.05) contrast(1.04)" : undefined;
  return (
    <AbsoluteFill style={{ background: light.bg }}>
      {split ? (
        <>
          <AbsoluteFill style={{ height: height / 2, overflow: "hidden" }}>
            <SceneView s={s} setId={setId} f={f} lf={lf} len={len} w={width} h={height / 2} />
          </AbsoluteFill>
          <AbsoluteFill style={{ top: height / 2, height: height / 2, overflow: "hidden", background: SET_LIGHT[split.set].bg }}>
            <SceneView s={s} setId={split.set} f={f} lf={lf} len={len} w={width} h={height / 2} camShot={split.cam} cast={split.cast} />
          </AbsoluteFill>
        </>
      ) : (
        <AbsoluteFill style={{ filter }}>
          <SceneView s={s} setId={setId} f={f} lf={lf} len={len} w={width} h={height} />
        </AbsoluteFill>
      )}
      <Overlays shot={s.id} lf={lf} len={len} w={width} h={height} />
      <StyledCaption style={captionStyle} words={WORDS} f={f} fps={FPS} w={width} h={height} keywords={KEYWORDS} accent="#8A1A28" />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.22) 100%)", pointerEvents: "none" }} />
      <Audio src={staticFile(audioFile)} />
    </AbsoluteFill>
  );
};
