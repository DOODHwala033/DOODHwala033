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
import { bioPose, FEEL_HEAVY, FEEL_HUMAN, type Feel } from "../Lps/biokit";
import { ballistic, braidSwing, capeChain, kick, springTo } from "../Lps/physkit";
import { blinkLid, ease, samplePose, sampleExpr, withLife, type Key } from "../LpsEp02/motion";
import { partWorld } from "../LpsEp02/fk";
import { Overlays } from "./overlays";
import { ANCHORS, DROP_AT, HITS, SET_LIGHT, SET_VIEWS, SET_WIND, at } from "./sets53";
import { SHOTS, type Shot } from "./storyboard";
import { END, FPS, SHOT_FRAMES, WORDS } from "./timing";

export const LPS53_DURATION = END;
export const LPS53_FPS = FPS;
export const lps53Schema = z.object({ audioFile: z.string() });

// ---------------------------------------------------------------- cast looks (worn wardrobe: src/Lps/Wardrobe.tsx)
const LOOK: Record<string, Look> = {
  ...LOOKS,
  m1: { ...LOOKS.tsmaster },
  m2: { ...LOOKS.tsmaster, coat: "#3A2A2E", top: "#3A2A2E", sleeve: "#3A2A2E", skin: "#D4A07C" },
  g1: { ...LOOKS.mahoraga, silhouette: true },
  g2: { ...LOOKS.mahoraga, silhouette: true },
} as Record<string, Look>;
const lookFor = (c: string): Look => LOOK[c];
const FEEL: Record<string, Feel> = { doom53: FEEL_HEAVY, mahoraga: FEEL_HEAVY, g1: FEEL_HEAVY, g2: FEEL_HEAVY };

// ---------------------------------------------------------------- per-shot fixes (authoring layer over the storyboard)
const SET_OVERRIDE: Record<string, string> = {};
const CAM_FIX: Record<string, Partial<Shot["cam"]>> = {};
const YAW_FIX: Record<string, number> = {};
const KEY_FIX: Record<string, Record<string, Key[]>> = {};
let CUR_SHOT = "";
const yawOf = (c: { at: string; yaw: number }) => YAW_FIX[CUR_SHOT] ?? (c.yaw === 999 ? (ANCHORS[c.at]?.yaw ?? 0) : c.yaw);
const isLying = (pose: string) => pose.startsWith("lie_");
const EXTRA_CAST: Record<string, Shot["cast"]> = {};
const propsFor = (): { L?: Prop; R?: Prop } => ({});

// ---------------------------------------------------------------- the wheel: clicks of 45 degrees with a spring overshoot
// adaptation count before each shot + clicks inside it (fraction of the shot); in the loop it spins, searching
const CLICKS: Record<string, number[]> = { M06: [0.35], M17: [0.3], M24: [0.35] };
const BASE = (shot: string) => (at(shot, "M24") ? 1 : 0) + (at(shot, "M17") ? 1 : 0); // clicks already taken in the fight
const wheelAt = (shot: string, lf: number, len: number) => {
  if (at(shot, "M33") && shot !== "M40") return 2 * (Math.PI / 4) + lf * 0.09 + Math.sin(lf * 0.21) * 0.15; // searching spin
  let n = BASE(shot);
  for (const k of CLICKS[shot] ?? []) {
    const a = Math.round(k * len);
    if (lf >= a) n += 1 - Math.exp(-(lf - a) / 2.5) * Math.cos((lf - a) * 0.9); // spring click with overshoot
  }
  // strain without a click (M23): the wheel shivers
  const strain = shot === "M23" ? Math.sin(lf * 2.3) * 0.03 : 0;
  return n * (Math.PI / 4) + strain;
};

// ---------------------------------------------------------------- shot acting + physics (pure functions of the local frame)
type Act = { pose?: Partial<Pose>; expr?: Partial<Expr>; move?: number; lift?: number; turn?: number; fall?: number; hide?: boolean; wind?: number };
const act = (shot: string, c: string, lf: number, len: number, base: Pose): Act => {
  const t = lf / FPS;
  const T = len / FPS;
  if (c === "mahoraga") {
    // every weapon hit: a recoil kick through the spine + a step back
    // every weapon hit: a full-body reaction. The spine and head whip back (damped kick), the arms fling out and
    // recover, the feet slide back under friction (exponential settle), the wheel wobbles, the hakama flares.
    const hits = HITS[shot] ?? [];
    let rec = 0;
    let slide = 0;
    for (const k of hits) {
      const a0 = Math.round(k * len);
      rec += kick(lf, a0, 2.6, 0.38);
      if (lf >= a0) slide += 0.22 * (1 - Math.exp(-(lf - a0) / 3.5));
    }
    const fl = Math.abs(rec);
    const pose: Partial<Pose> = rec
      ? {
          spine: (base.spine ?? 0) - 0.22 * rec,
          headPitch: (base.headPitch ?? 0) - 0.18 * rec,
          armL: { ...base.armL, lift: base.armL.lift + 0.45 * fl, out: base.armL.out + 0.3 * fl },
          armR: { ...base.armR, lift: base.armR.lift + 0.35 * fl, out: base.armR.out + 0.25 * fl },
          hipDrop: (base.hipDrop ?? 0) + 0.06 * fl,
          wheelWob: rec * 0.35,
          flutter: fl,
        }
      : {};
    if (shot === "M32") {
      const td = t - T * DROP_AT;
      const y = td > 0 ? ballistic([0, 0, 0], [0, -0.5, 0], td, -9.8, 0.6)[1] : 0;
      return { lift: y, hide: y < -3.2, pose };
    }
    if (shot === "M37") return { pose: { headYaw: Math.sin(t * 3.2) * 0.55 } };
    if (shot === "M38") return { pose: { ...pose, armR: { ...base.armR, lift: 1.2 + 0.9 * Math.sin(Math.min(1, (lf % 30) / 30) * Math.PI) } } };
    // wheel clicks also rock the wheel on its axis
    const clickWob = (CLICKS[shot] ?? []).reduce((acc, k) => acc + kick(lf, Math.round(k * len) + 2, 3, 0.3) * 0.25, 0);
    return { pose: { ...pose, wheelWob: (pose.wheelWob ?? 0) + clickWob }, move: -slide };
  }
  if (c === "doom53") {
    if (HITS[shot]?.length) {
      // gauntlet recoil through the arm and spine; the blast backwash blows the cloak and tunic skirt back
      let rec = 0;
      for (const k of HITS[shot]) rec += kick(lf, Math.round(k * len), 4, 0.5);
      return { pose: { armR: { ...base.armR, lift: base.armR.lift + 0.08 * rec }, spine: (base.spine ?? 0) - 0.03 * rec, flutter: Math.abs(rec) * 0.5 }, wind: Math.abs(rec) * 4 };
    }
    if (shot === "M40") return { turn: 150 * ease((lf - 4) / (len * 0.6)) };
  }
  if (c === "m1" || c === "m2") return { fall: Math.PI / 2 }; // the fallen clan heads lie on their backs
  if (c === "g1" || c === "g2") return { pose: { headYaw: Math.sin(t * 3.2 + (c === "g1" ? 1 : 2)) * 0.55 } };
  return {};
};

// camera shake: every impact is a damped kick in the camera (bigger on wides near the hit, the drop is the biggest)
const SHAKE: Record<string, number> = { M16: 0.9, M19: 0.5, M20: 0.8, M21: 0.5, M22: 0.9, M27: 0.6, M06: 0.25, M17: 0.25, M24: 0.4, M11: 0.2 };
const shakeAt = (shot: string, lf: number, len: number) => {
  let s = 0;
  const amp = SHAKE[shot] ?? 0;
  for (const k of [...(HITS[shot] ?? []), ...(CLICKS[shot] ?? [])]) s += Math.abs(kick(lf, Math.round(k * len), 5, 0.3)) * amp;
  if (shot === "M11") s += Math.abs(kick(lf, Math.round(len * 0.3), 5, 0.3)) * amp;
  if (shot === "M32") s += Math.abs(kick(lf, Math.round(len * DROP_AT) + 6, 3.5, 0.25)) * 1.2;
  return s;
};

// head twitches: + = hard jerks (hit, strain), - = calm (Doom's stillness behind the mask)
const TWITCH: Record<string, Record<string, number>> = {
  M04: { mahoraga: -0.5 }, M09: { doom53: -0.3 }, M16: { mahoraga: 1 }, M19: { mahoraga: 1 }, M20: { mahoraga: 1 }, M21: { mahoraga: 1 },
  M22: { mahoraga: 1 }, M23: { mahoraga: 0.8 }, M28: { doom53: -0.3 }, M29: { doom53: -0.4 }, M31: { mahoraga: 0.6 },
  M34: { mahoraga: 0.8 }, M35: { mahoraga: 0.7 }, M38: { mahoraga: 0.9 },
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
export const LpsEp53: React.FC<z.infer<typeof lps53Schema>> = ({ audioFile }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = SHOTS.find((x) => f >= SHOT_FRAMES[x.id][0] && f < SHOT_FRAMES[x.id][1]) ?? SHOTS[SHOTS.length - 1];
  CUR_SHOT = s.id;
  const [f0, f1] = SHOT_FRAMES[s.id];
  const lf0 = f - f0;
  const len = f1 - f0;
  const freeze = s.id === "M42" && lf0 > len * 0.6;
  const lf = freeze ? Math.floor(len * 0.6) : lf0;
  const scale = len / (s.dur * FPS);
  const setId = SET_OVERRIDE[s.id] ?? s.set;
  const SetView = SET_VIEWS[setId];
  const light = SET_LIGHT[setId];
  const cam = camFor(s, lf, len);
  const screens = {};
  const filter = freeze ? "contrast(1.12) saturate(0.8)" : undefined;
  const wind = SET_WIND[setId] ?? 0;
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
          if (look.wheel) pose = { ...pose, wheel: wheelAt(s.id, lf, len) };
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
          const cy = s.id === "M40" && c.c === "doom53" ? yawOf(c) + springTo(lf, (ff) => act(s.id, c.c, ff, len, poseAt(ff)).turn ?? 0, 2.2, 0.7) : yawOf(c) + (a.turn ?? 0);
          const fwd = rotY([0, 0, a.move ?? 0], cy);
          return (
            <group key={c.c} position={[an.p[0] + fwd[0], an.p[1] + (a.lift ?? 0), an.p[2] + fwd[2]]} rotation={[0, (cy * Math.PI) / 180, 0]}>
              {/* topple pivots at the feet: the body falls backward as a rigid pendulum (physkit.topple) */}
              <group rotation={[-(a.fall ?? 0), 0, 0]}>
                <LpsCharacter look={look} pose={pose} expr={expr} props={propsFor()} />
              </group>
            </group>
          );
        })}
      </ThreeCanvas>
      <Overlays shot={s.id} lf={lf0} len={len} w={width} h={height} />
      <Caption f={f} h={height} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.25) 100%)", pointerEvents: "none" }} />
      <Audio src={staticFile(audioFile)} />
    </AbsoluteFill>
  );
};
