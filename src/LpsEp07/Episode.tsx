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
import { ballistic, braidSwing, capeChain, kick, knockback, springTo, topple } from "../Lps/physkit";
import { blinkLid, ease, samplePose, sampleExpr, withLife, type Key } from "../LpsEp02/motion";
import { partWorld } from "../LpsEp02/fk";
import { Overlays } from "./overlays";
import { ANCHORS, BLAST_AT, BLAST_V, SET_LIGHT, SET_VIEWS, SET_WIND, TAKEDOWN, WALL_DIST, at } from "./sets07";
import { SHOTS, type Shot } from "./storyboard";
import { END, FPS, SHOT_FRAMES, WORDS } from "./timing";

export const LPS07_DURATION = END;
export const LPS07_FPS = FPS;
export const lps07Schema = z.object({ audioFile: z.string() });

// ---------------------------------------------------------------- cast looks (every garment is worn: src/Lps/Wardrobe.tsx)
const SW = LOOKS.swat;
const CI = LOOKS.citizen;
const LOOK: Record<string, Look> = {
  ...LOOKS,
  makimaC: { ...LOOKS.makima, neckRing: "#7FE3FF" },
  makimaF: { ...LOOKS.makima, neckRing: "#7FE3FF", skin: "#D6E8F0", hair: "#8A6A70", top: "#E4F2F8", sleeve: "#E4F2F8", pants: "#2A3440" },
  s1: { ...SW, skin: "#C99A78" },
  s2: { ...SW, skin: "#E2BC98", top2: "#262C38" },
  s3: { ...SW },
  s4: { ...SW, skin: "#B98A68" },
  s5: { ...SW, skin: "#E0B898", top2: "#2E3442" },
  s6: { ...SW, skin: "#D4A07C" },
  c1: { ...CI },
  c2: { ...CI, top: "#6A4A3A", sleeve: "#6A4A3A", skin: "#C99A78", hairStyle: "none" },
  c3: { ...CI, top: "#3A5A4A", sleeve: "#3A5A4A", wear: "shirt", top2: "#2E4A3E" },
  c4: { ...CI, top: "#7A6A8A", sleeve: "#7A6A8A", skin: "#E8CDB2" },
  c5: { ...CI, top: "#4A4E5A", sleeve: "#4A4E5A", wear: "coat", coat: "#4A4E5A", top2: "#E8E4DA", skin: "#B98A68" },
  c6: { ...CI, top: "#8A5A3A", sleeve: "#8A5A3A", hair: "#C9A050" },
  cv: { ...CI, top: "#5A6A8A", sleeve: "#5A6A8A", wear: "coat", coat: "#3A4456", top2: "#E8E4DA" },
} as Record<string, Look>;
const COLLAR_ON = (shot: string) => at(shot, "B33") && shot !== "B35";
const FROZEN = (shot: string, lf: number, len: number) => shot === "B40" || shot === "B37" || (shot === "B36" && lf > len * 0.55);
const lookFor = (c: string, shot: string, lf: number, len: number): Look => {
  if (c === "makima") return FROZEN(shot, lf, len) ? LOOK.makimaF : COLLAR_ON(shot) ? LOOK.makimaC : LOOK.makima;
  return LOOK[c];
};
const FEEL: Record<string, Feel> = { batman: FEEL_HEAVY, makima: FEEL_LIGHT };

// ---------------------------------------------------------------- per-shot fixes (authoring layer over the storyboard)
const SET_OVERRIDE: Record<string, string> = {};
const CAM_FIX: Record<string, Partial<Shot["cam"]>> = {};
const YAW_FIX: Record<string, number> = {};
const swatKeys = (from: string, to: string, e0: string, e1: string, t0: number, step: number): Record<string, Key[]> =>
  Object.fromEntries([1, 2, 3, 4, 5].map((i) => [`s${i}`, [[0, from, e0], [t0 + (i - 1) * step, to, e1]] as Key[]]));
const KEY_FIX: Record<string, Record<string, Key[]>> = {
  B11: swatKeys("swat_low", "swat_aim", "swat_hollow", "swat_hollow", 12, 3), // rifles rise in a ripple
  B29: swatKeys("swat_aim", "swat_low", "swat_hollow", "swat_alarm", 10, 3), // control breaks: rifles drop, eyes wake
};
let CUR_SHOT = "";
const yawOf = (c: { at: string; yaw: number }) => YAW_FIX[CUR_SHOT] ?? (c.yaw === 999 ? (ANCHORS[c.at]?.yaw ?? 0) : c.yaw);
const isLying = (pose: string) => pose.startsWith("lie_");
const EXTRA_CAST: Record<string, Shot["cast"]> = {};
const RIFLE_POSES = new Set(["swat_aim", "swat_low", "aim_gun"]);
const propsFor = (shot: string, c: string, lf: number, len: number, pose: string): { L?: Prop; R?: Prop } => {
  if (c.startsWith("s") && RIFLE_POSES.has(pose)) {
    if (shot === "B17" && lf > (TAKEDOWN[c] ?? 2) * len + 2) return {}; // knocked out of the hand (it flies: sets07)
    if (shot === "B29" && lf > len * 0.45) return {}; // dropped when the control breaks
    return { R: "rifle" };
  }
  if (c === "batman" && shot === "B35") return { R: "collar" };
  return {};
};

// ---------------------------------------------------------------- shot acting + physics (pure functions of the local frame)
type Act = { pose?: Partial<Pose>; expr?: Partial<Expr>; move?: number; lift?: number; turn?: number; fall?: number; hide?: boolean };
const SKY_H = 6.0;
const act = (shot: string, c: string, lf: number, len: number, base: Pose): Act => {
  const t = lf / FPS;
  const T = len / FPS;
  if (c === "batman") {
    if (shot === "B15") {
      // free fall from the skylight with air drag (physkit.ballistic); lands at the cut
      const y = SKY_H + ballistic([0, 0, 0], [0, -0.5, 0], t * (1.0 / Math.max(0.6, T)) * 1.12, -9.8, 0.35)[1];
      return { lift: Math.max(0, y) };
    }
    if (shot === "B16") return { pose: { hipDrop: (base.hipDrop ?? 0) + 0.12 * kick(lf, 0, 2.6, 0.45) } }; // landing load
    if (shot === "B17") {
      // turn into each guard as he hits them
      const ids = Object.keys(TAKEDOWN);
      const k = ids.findIndex((id) => lf < TAKEDOWN[id] * len + 4);
      return { turn: ANCHORS[`l.g${(k < 0 ? ids.length - 1 : k) + 1}`].yaw - 180 }; // unwrapped: guards ring in angle order
    }
    if (shot === "B18") return { move: (lf / 16) * 0.55 };
    if (shot === "B31") {
      const tb = t - T * BLAST_AT;
      const [x, y, tumble] = knockback(tb, BLAST_V);
      return { move: -Math.min(x, WALL_DIST + 1.6), lift: y, hide: x > WALL_DIST + 0.9, pose: { spine: (base.spine ?? 0) - tumble * 0.25 } };
    }
    if (shot === "B38") return { move: (lf / 16) * 0.5 };
  }
  if (c === "makima") {
    if (shot === "B07") return { pose: { spine: (base.spine ?? 0) - 0.12 * kick(lf, 9, 3, 0.4) } }; // the bullet: a recoil, nothing else
    if (shot === "B27") return { pose: { spine: (base.spine ?? 0) - 0.18 * kick(lf, 6, 2.4, 0.35) }, move: -0.25 * ease((lf - 6) / 10) };
    if (shot === "B31") return { pose: { spine: (base.spine ?? 0) + 0.1 * kick(lf, Math.round(len * BLAST_AT), 3, 0.5) } };
    if (shot === "B34") return { pose: { armR: { ...base.armR, wrist: Math.sin(lf * 2.1) * 0.06 } } };
  }
  if (shot === "B17" && TAKEDOWN[c] !== undefined) return { fall: topple(lf, TAKEDOWN[c] * len, 1.86, 0.25) };
  if (shot === "B08" && c === "cv") return { fall: topple(lf, 9, 1.76, 0.15) };
  return {};
};

// head twitches: + = hard stress jerks (3-frame jerk that decays, lid squint, brow snap, pupils shrink, eyes dart);
// - = calm (slow tilt + one micro-twitch, locked stare). Makima is calm until her control cracks.
const TWITCH: Record<string, Record<string, number>> = {
  B02: { makima: -0.5 }, B04: { makima: -0.4 }, B06: { c1: 0.6 }, B09: { makima: -0.5 }, B12: { batman: 0.45 },
  B13: { s1: 1, s2: 1, s3: 1, s4: 1, s5: 1 }, B19: { makima: -0.4 }, B21: { makima: -0.6 }, B22: { batman: 0.5 }, B24: { makima: -0.5 },
  B25: { batman: 0.4 }, B28: { makima: 1 }, B29: { s1: 0.9, s2: 0.9, s3: 0.9, s4: 0.9, s5: 0.9 }, B30: { makima: 1 },
  B33: { makima: 1 }, B34: { makima: 0.9 }, B39: { batman: 0.3 }, B40: { makima: 0.6 },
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
export const LpsEp07: React.FC<z.infer<typeof lps07Schema>> = ({ audioFile }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = SHOTS.find((x) => f >= SHOT_FRAMES[x.id][0] && f < SHOT_FRAMES[x.id][1]) ?? SHOTS[SHOTS.length - 1];
  CUR_SHOT = s.id;
  const [f0, f1] = SHOT_FRAMES[s.id];
  const lf0 = f - f0;
  const len = f1 - f0;
  const freeze = s.id === "B41" && lf0 > len * 0.5;
  const lf = freeze ? Math.floor(len * 0.5) : s.id === "B35" ? lf0 * 0.3 : lf0; // B35 slow-motion replay
  const scale = len / (s.dur * FPS);
  const setId = SET_OVERRIDE[s.id] ?? s.set;
  const SetView = SET_VIEWS[setId];
  const light = SET_LIGHT[setId];
  const cam = camFor(s, lf, len);
  const screens = {};
  const filter = freeze ? "contrast(1.12) saturate(0.8)" : s.id === "B35" ? "saturate(0.6) contrast(1.08)" : undefined;
  const wind = SET_WIND[setId] ?? 0;
  return (
    <AbsoluteFill style={{ background: light.bg, filter }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ alpha: true }}>
        <CamRig2 cam={cam} shake={0} t={0} />
        <LpsLights k={light.k} rim={light.rim} />
        {light.fill ? <ambientLight intensity={light.fill} color="#B8C4E0" /> : null}
        <SetView f={f} shot={s.id} lf={lf} len={len} screens={screens} />
        {[...s.cast, ...(EXTRA_CAST[s.id] ?? [])].map((c, i) => {
          const look = lookFor(c.c, s.id, lf, len);
          if (!look) return null;
          const keys = (KEY_FIX[s.id]?.[c.c] ?? c.keys) as Key[];
          const a = act(s.id, c.c, lf, len, samplePose(keys, lf, scale));
          if (a.hide) return null;
          const frozen = c.c === "makima" && FROZEN(s.id, lf, len);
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
          if (look.cape && look.wear === "batsuit") {
            const drive = (ff: number) => {
              const a0 = act(s.id, c.c, Math.max(0, ff - 1), len, poseAt(ff));
              const a1 = act(s.id, c.c, ff + 1, len, poseAt(ff));
              const fwd = (((a1.move ?? 0) - (a0.move ?? 0)) / 2) * FPS;
              const up = (((a1.lift ?? 0) - (a0.lift ?? 0)) / 2) * FPS;
              return { fwd: fwd + wind, up, lean: poseAt(ff).spine ?? 0 };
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
          const cy = s.id === "B17" && c.c === "batman" ? springTo(lf, (ff) => act(s.id, c.c, ff, len, poseAt(ff)).turn ?? 0, 3.2, 0.75) : yawOf(c) + (a.turn ?? 0);
          const fwd = rotY([0, 0, a.move ?? 0], cy);
          const curPose = keys.filter(([k]) => k * scale <= lf).pop()?.[1] ?? keys[0][1];
          return (
            <group key={c.c} position={[an.p[0] + fwd[0], an.p[1] + (a.lift ?? 0), an.p[2] + fwd[2]]} rotation={[0, (cy * Math.PI) / 180, 0]}>
              {/* topple pivots at the feet: the body falls backward as a rigid pendulum (physkit.topple) */}
              <group rotation={[-(a.fall ?? 0), 0, 0]}>
                <LpsCharacter look={look} pose={pose} expr={expr} props={propsFor(s.id, c.c, lf, len, curPose)} />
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
