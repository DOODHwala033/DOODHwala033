// Episode format: ONE plain object describes a whole video.
//
// A chat model turns a narration script into an Episode (see the skill's
// SKILL.md). The engine (Episode.tsx) turns the Episode into shots built
// from the LoreStyle kit: sets, characters, camera moves, overlays,
// transitions, voiceover and music. All times are in SECONDS so nobody has
// to count frames.

import type { ExprName, GestureName } from "../characters/Adult";
import type { Expression, Gesture, HairStyle, Motion } from "../characters/Chibi";
import type { Mood, SKIN } from "../theme";

export type SkinTone = keyof typeof SKIN;

// ------------------------------------------------------------------ cast
export type KidSpec = {
  type: "kid" | "baby";
  skin?: SkinTone;
  hair?: string; // hex colour
  hairStyle?: HairStyle; // spiky | short | cowlick | bald | puffs
  shirt?: string;
  stripe?: string;
  pants?: string;
  shoes?: string;
  freckles?: boolean;
};

export type AdultSpec = {
  type: "adult";
  skin?: SkinTone;
  hair?: string;
  hairStyle?: "short" | "swept";
  outfit?: "blazer" | "hoodie";
  jacket?: string;
  shirt?: string;
  eyes?: string;
  beard?: "none" | "stubble";
  glasses?: boolean;
};

export type CastMember = KidSpec | AdultSpec;

// ------------------------------------------------------------------ camera
export type CameraPreset =
  | "locked" // tripod, tiny breathing drift
  | "push" // slow push-in (the workhorse)
  | "pushFast" // dramatic push
  | "pullBack" // reveal
  | "dollyLeft"
  | "dollyRight"
  | "orbitLeft" // slow arc around the subject
  | "orbitRight"
  | "craneDown" // high -> eye level (establishing)
  | "craneUp"
  | "lowAngle" // hero / confident
  | "highAngle" // small / vulnerable / overview
  | "handheld"; // documentary energy, reactions

export type CameraKey = { t: number; x?: number; y?: number; z?: number; orbit?: number; tilt?: number; roll?: number; ease?: "inOut" | "in" | "out" | "linear" | "expo" };

export type CameraSpec = CameraPreset | { preset?: CameraPreset; keys?: CameraKey[]; handheld?: number; strength?: number };

// ------------------------------------------------------------------ transitions
export type TransitionName = "cut" | "whip" | "zoom" | "iris" | "wipe" | "lightSweep" | "depth" | "push" | "flash";
export type TransitionSpec = TransitionName | { type: TransitionName; dir?: 1 | -1; at?: [number, number]; seconds?: number };

// ------------------------------------------------------------------ overlays
export type Point = [number, number] | "subject"; // "subject" = the shot's main character head

export type Overlay =
  | { type: "label"; title: string; subtitle?: string; at?: [number, number]; to?: Point | Point[]; t?: number; size?: number }
  | { type: "age"; text: string; at?: [number, number]; t?: number }
  | { type: "location"; parts: string[]; t?: number }
  | { type: "bubble"; text: string; at?: [number, number]; tail?: Point; t?: number; size?: number }
  | { type: "impact"; at?: Point; t?: number; size?: number }
  | { type: "anger"; at?: Point; t?: number; size?: number }
  | { type: "caption"; text: string; t?: number }; // lower-third subtitle style line

// ------------------------------------------------------------------ timelines inside a shot (t = seconds from shot start)
export type ExprKey = { t: number; e: ExprName };
export type GestureKey = { t: number; g: GestureName };
export type LookDir = "camera" | "left" | "right" | "up" | "down" | "screen" | "audience" | "away";
export type LookKey = { t: number; dir: LookDir };

export type KidInShot = {
  who: string; // cast key
  expression?: Expression; // happy | grin | neutral | angry | shock | sad | ko
  gesture?: Gesture; // none | wave | cheer | point | fist | hips | shrug
  gestureAt?: number; // seconds
  motion?: Motion; // idle | walk | run | jump | tantrum | talk
  talking?: boolean;
  look?: number; // -1 (left) .. 1 (right)
};

export type SetName =
  | "office" // night office, city window, coworkers
  | "stage" // launch stage, LED wall, beams, audience
  | "desert" // dusk desert, wind, tumbleweed
  | "hill" // bright day hill (childhood)
  | "bedroom" // night nursery
  | "city"; // night skyline

// ------------------------------------------------------------------ shots
type ShotBase = {
  seconds: number; // on-screen length (≈2–3 s; one narration sentence)
  line?: string; // the narration this shot covers (notes + optional captions)
  in?: TransitionSpec; // transition FROM the previous shot
  camera?: CameraSpec;
  overlays?: Overlay[];
  sfx?: { src: string; t?: number; volume?: number }[]; // files in public/
};

export type Shot = ShotBase &
  (
    | { kind: "chapter"; kicker: string; title: string; emblemColor?: string }
    | { kind: "title"; text: string; sub?: string; mood?: Mood }
    | { kind: "bigNumber"; value: number; label?: string; prefix?: string; suffix?: string; mood?: Mood }
    | { kind: "baby"; who: string; expression?: Expression; motion?: Motion; gesture?: Gesture; framing?: "wide" | "close" }
    | { kind: "kids"; kids: KidInShot[]; set?: "hill" | "desert"; framing?: "wide" | "medium"; action?: "none" | "kingOfTheHill" }
    | { kind: "kidsWalk"; kids: KidInShot[] }
    | {
        kind: "adult";
        who: string;
        set: SetName | Mood; // a set, or a mood for a plain atmospheric backdrop
        framing?: "wide" | "medium" | "close";
        pos?: "left" | "center" | "right";
        expr?: ExprName | ExprKey[];
        gestures?: GestureName | GestureKey[];
        look?: LookDir | LookKey[];
        lean?: number; // -1 back .. 1 forward
        talk?: boolean | [number, number][]; // seconds ranges
        rim?: string;
        spill?: string; // screen/stage light colour on the face
      }
    | { kind: "bust"; who?: string; set: "desert" | "bedroom" | "hill" | Mood; framing?: "medium" | "close"; talking?: boolean; hat?: string; nameTape?: string; beard?: "none" | "stubble" | "full"; skin?: SkinTone; hair?: string; jacket?: string; shirt?: string }
    | { kind: "city"; windowAt?: [number, number] }
    | { kind: "screen"; device?: "laptop" | "wall"; content?: "code" | "dashboard" | "codeThenDashboard"; title?: string }
    | { kind: "phone"; title?: string; body?: string }
    | { kind: "desk"; photo?: KidInShot[]; pushIntoPhoto?: boolean; notification?: { title: string; body: string } }
    | { kind: "memory"; kids?: KidInShot[]; ageTag?: string } // flashback; continues seamlessly after a desk shot with pushIntoPhoto
    | { kind: "stage"; who: string; screenTitle?: string; clapAt?: number }
    | { kind: "audience"; clapAt?: number; phones?: number }
    | { kind: "map"; from: { x: number; y: number; label: string }; to: { x: number; y: number; label: string }; regions?: { x: number; y: number; label: string }[]; legend?: string }
    | { kind: "board"; items: { caption: string; who?: string; crossed?: boolean }[]; note?: boolean }
    | { kind: "endCard"; text: string; question?: string }
  );

export type ShotKind = Shot["kind"];

// ------------------------------------------------------------------ episode
export type Episode = {
  id: string; // Remotion composition id: letters, digits, dashes
  title: string;
  handle?: string; // watermark, e.g. "@yourchannel"
  voiceover?: string; // audio file in public/, starts at 0
  music?: { src: string; volume?: number }; // in public/, ducked under VO
  captions?: boolean; // burn each shot's `line` as a subtitle
  grain?: number; // film grain opacity (default 0.045)
  cast: Record<string, CastMember>;
  shots: Shot[];
};

export const defineEpisode = (e: Episode) => e;
