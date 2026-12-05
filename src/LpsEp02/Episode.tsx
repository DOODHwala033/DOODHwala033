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
import { blinkLid, ease, samplePose, sampleExpr, withLife, type Key } from "./motion";
import { partWorld } from "./fk";
import { Overlays } from "./overlays";
import { makeScreens } from "./screens";
import { ANCHORS, SET_LIGHT, SET_VIEWS } from "./sets";
import { SHOTS, type Shot } from "./storyboard";
import { END, FPS, SHOT_FRAMES, WORDS } from "./timing";

export const LPS02_DURATION = END;
export const LPS02_FPS = FPS;
export const lps02Schema = z.object({ audioFile: z.string() });

// ---------------------------------------------------------------- cast looks
const LOOK: Record<string, Look> = {
  ...LOOKS,
  agentA: { ...LOOKS.fbi, id: "fbi", top: "#EDEFF2", top2: "#EDEFF2", sleeve: "#EDEFF2", pants: "#2B3240", tie: "#1E2A44", skin: "#E9C29C", hair: "#2B211B" },
  agentB: { ...LOOKS.fbi, id: "fbi", top: "#6A6F78", top2: "#E8E8E4", sleeve: "#6A6F78", pants: "#6A6F78", tie: "#7A1F2B", skin: "#C99A78" },
} as Record<string, Look>;

// ---------------------------------------------------------------- per-shot fixes (authoring layer over the storyboard)
const SET_OVERRIDE: Record<string, string> = { E41: "street" };
const CAM_FIX: Record<string, Partial<Shot["cam"]>> = {
  E01: { dist: 1.05 },
  E44: { dist: 1.05 },
  E36: { dist: 1.0 },
  E15: { az: 12, el: 14, dist: 1.05, lens: 50 },
  E29: { az: -90, el: 5, dist: 0.8, lens: 50 },
  E30: { dist: 0.95 },
  E32: { dist: 1.05 },
  E11: { dist: 1.05 },
  E17: { dist: 2.2 },
  E18: { target: "agentA.head", az: -35, el: 4, dist: 1.3, lens: 50 },
  E39: { target: "lroom.plate", az: 25, el: 42, dist: 0.9, lens: 50 },
  E42: { target: "lawl.chest", az: 30, el: 8, dist: 2.3, lens: 35 },
  E43: { target: "lawl.chest", az: 0, el: 14, dist: 4.4, lens: 24 },
  E09: { target: "lawl.chest", az: 25, el: 12, dist: 3.4, lens: 28 },
};
const KEY_FIX: Record<string, Record<string, Key[]>> = {
  E10: { lawl: [[0, "crouch_type", "l_stare"], [16, "crouch_think", "l_think"]] },
  E39: { lawl: [[0, "crouch_eat", "l_stare"], [12, "crouch_type", "l_smile"]] },
};
// seated characters face the way their seat faces (the set layout wins over storyboard yaws)
const SEATS = new Set(["darkroom.chair", "lroom.chair", "student.chair", "office.desk", "car.driver", "lab.bench", "cbi.desk2", "cbi.desk5", "cbi.brief1", "cbi.brief2"]);
const yawOf = (c: { at: string; yaw: number }) => (SEATS.has(c.at) ? (ANCHORS[c.at]?.yaw ?? c.yaw) : c.yaw);
// extra cast the storyboard implies but doesn't list
const EXTRA_CAST: Record<string, Shot["cast"]> = {
  E40: [{ c: "sheriff", at: "office.desk", yaw: 0, keys: [[0, "frozen_coat", "frozen_shock"]] }],
};
const propsFor = (shot: string, c: string, lf: number, len: number, pose: string): { L?: Prop; R?: Prop } => {
  if (c === "lawl") {
    if (shot === "E11" || shot === "E42") return { R: "cake", L: "cake" };
    if (shot === "E39") return lf < len * 0.55 ? { R: "cake" } : {};
    return {};
  }
  if (c === "student" && shot === "E12") return { R: "cake" };
  if (c === "redjohn" && shot === "E02") return { L: "bucket", R: "brush" };
  if (c === "redjohn" && (shot === "E25" || (shot === "E24" && lf > len * 0.45))) return { R: "phone" };
  if (pose === "sit_desk_phone" || pose === "phone_type" || pose === "car_seat") return { R: "phone" };
  return {};
};

// shot-specific acting on top of the keyed poses (all pure functions of the local frame)
type Act = { pose?: Partial<Pose>; expr?: Partial<Expr>; move?: number; walkSteps?: (lf: number) => number };
const act = (shot: string, c: string, lf: number, len: number, base: Pose): Act => {
  const tapL = Math.max(0, Math.sin((lf / 6) * Math.PI)) * 0.06;
  const tapR = Math.max(0, -Math.sin((lf / 6) * Math.PI)) * 0.06;
  const typing = (): Partial<Pose> => ({
    armL: { ...base.armL, elbow: base.armL.elbow + tapL, wrist: -tapL * 2 },
    armR: { ...base.armR, elbow: base.armR.elbow + tapR, wrist: -tapR * 2 },
  });
  const bite = (at: number): Partial<Pose> => {
    const up = lf < at ? 0 : lf < at + 6 ? ease((lf - at) / 6) : lf < at + 10 ? 1 : lf < at + 18 ? 1 - ease((lf - at - 10) / 8) : 0;
    return { armR: { ...base.armR, elbow: 1.55 + up * 0.62, lift: 1.05 + up * 0.25 } };
  };
  if (c === "lawl") {
    if (shot === "E01" || shot === "E44") return { expr: { gaze: lf < 18 && shot === "E01" ? [0, 0.3] : [0, -0.12] } };
    if (shot === "E09" || shot === "E16") return { pose: typing() };
    if (shot === "E11" || shot === "E42") {
      const at = Math.round(len * 0.25);
      const open = lf >= at + 3 && lf < at + 12;
      return { pose: bite(at), expr: { mouth: open ? "o" : "flat" } };
    }
    if (shot === "E36") return { expr: { lidL: lf > len * 0.45 && lf < len * 0.45 + 4 ? 1 : 0.2, lidR: lf > len * 0.45 && lf < len * 0.45 + 4 ? 1 : 0.2 } };
    if (shot === "E39") {
      const dn = ease(lf / (len * 0.55));
      return { pose: { armR: { ...base.armR, lift: 1.25 - dn * 0.45, elbow: 1.6 - dn * 1.0 } } };
    }
  }
  if (c === "student" && shot === "E12") {
    const at = Math.round(len * 0.35);
    return { pose: bite(at), expr: { mouth: lf >= at + 3 && lf < at + 12 ? "o" : "flat" } };
  }
  if (c === "redjohn") {
    if (shot === "E02") return { pose: { headYaw: 0.28 * ease((lf - 6) / 22) } };
    if (shot === "E29") return { pose: { armR: { ...base.armR, lift: 0.5, elbow: 1.2, curl: 0.2 + 0.8 * ease(lf / 12) } } };
    if (shot === "E26") return { move: (lf / 16) * 0.45 - 0.9 };
  }
  if (shot === "E03" || shot === "E08" || shot === "E31") return { pose: typing() };
  if (["E20", "E21", "E22", "E14"].includes(shot)) return { pose: { armR: { ...base.armR, wrist: Math.sin(lf * 1.9) * 0.05 } } };
  if (shot === "E40" && c === "cop") return { move: (lf / 16) * 0.6 };
  if (shot === "E41") return { move: (lf / 16) * 0.45 - 0.6 };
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
    T = partWorld(mid, LOOK[who], a.p, yawOf(castMember), part);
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
    const lw = w.w.replace(/[,.:]+$/, "").toLowerCase();
    cur!.words.push({ w: lw === "l" ? "L" : lw, s: w.s });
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
export const LpsEp02: React.FC<z.infer<typeof lps02Schema>> = ({ audioFile }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = SHOTS.find((x) => f >= SHOT_FRAMES[x.id][0] && f < SHOT_FRAMES[x.id][1]) ?? SHOTS[SHOTS.length - 1];
  const [f0, f1] = SHOT_FRAMES[s.id];
  const lf = f - f0;
  const len = f1 - f0;
  const scale = len / (s.dur * FPS);
  const setId = SET_OVERRIDE[s.id] ?? s.set;
  const SetView = SET_VIEWS[setId];
  const light = SET_LIGHT[setId];
  const cam = camFor(s, lf, len);
  const screens = makeScreens(s.id, lf, len);
  return (
    <AbsoluteFill style={{ background: light.bg }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ alpha: true }}>
        <CamRig2 cam={cam} shake={0} t={0} />
        <LpsLights k={light.k} rim={light.rim} />
        {/* shadow fill for the dark sets: lifts blacks to the reference's p5 (~L* 12) */}
        {light.fill ? <ambientLight intensity={light.fill} color="#B8C4E0" /> : null}
        <SetView f={f} shot={s.id} lf={lf} len={len} screens={screens} />
        {[...s.cast, ...(EXTRA_CAST[s.id] ?? [])].map((c, i) => {
          const look = LOOK[c.c];
          if (!look) return null;
          const keys = (KEY_FIX[s.id]?.[c.c] ?? c.keys) as Key[];
          let pose = samplePose(keys, lf, scale);
          const a = act(s.id, c.c, lf, len, pose);
          pose = { ...pose, ...(a.pose ?? {}) };
          const isL = c.c === "lawl";
          pose = withLife(pose, f, i + c.c.length, isL || c.c === "redjohn" || c.c === "sheriff");
          let expr: Expr = { ...sampleExpr(keys, lf, scale), ...(a.expr ?? {}) };
          if (!isL && !look.silhouette) {
            const b = blinkLid(f, i * 3 + c.c.length);
            expr = { ...expr, lidL: Math.max(expr.lidL ?? 0, b), lidR: Math.max(expr.lidR ?? 0, b) };
          }
          const an = ANCHORS[c.at] ?? { p: [0, 0, 0], yaw: 0 };
          const cy = yawOf(c);
          const fwd = rotY([0, 0, a.move ?? 0], cy);
          const curPose = keys.filter(([k]) => k * scale <= lf).pop()?.[1] ?? keys[0][1];
          return (
            <group key={c.c} position={[an.p[0] + fwd[0], 0, an.p[2] + fwd[2]]} rotation={[0, (cy * Math.PI) / 180, 0]}>
              <LpsCharacter look={look} pose={pose} expr={expr} props={propsFor(s.id, c.c, lf, len, curPose)} />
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
