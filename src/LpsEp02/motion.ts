// LPS-EP02 motion: extra poses, pose-key sampling with anticipation/settle,
// procedural walk cycles, idle life (breathing, weight shift, blinks) and
// expression blending. Everything is a pure function of the frame.
import { EXPRESSIONS, mixPose, POSES, type Arm, type Expr, type Leg, type Pose } from "../Lps/design";

const seatLegs = (drop = 0.4): Pick<Pose, "legL" | "legR" | "hipDrop"> => ({
  legL: { lift: 1.5, out: 0.1, knee: 1.48, foot: 0.05 },
  legR: { lift: 1.5, out: 0.1, knee: 1.48, foot: 0.05 },
  hipDrop: drop,
});
const relaxed: Arm = { lift: 0.06, out: 0.1, elbow: 0.16, curl: 0.35, thumb: 0.2 };
const phoneArms = { armL: { lift: 0.5, out: -0.05, elbow: 1.45, curl: 0.5, twist: -0.55 }, armR: { lift: 0.52, out: -0.05, elbow: 1.5, curl: 0.55, twist: -0.6, thumb: 0.7 } };

export const EXTRA_POSES: Record<string, Pose> = {
  sit_desk_type: { ...seatLegs(), armL: { lift: 0.75, out: 0.02, elbow: 0.95, curl: 0.25, twist: -0.25 }, armR: { lift: 0.75, out: 0.02, elbow: 0.95, curl: 0.25, twist: -0.25 }, spine: 0.12, headPitch: 0.12 },
  sit_desk_phone: { ...seatLegs(), ...phoneArms, spine: 0.14, headPitch: 0.34 },
  anchor_sit: { ...seatLegs(), armL: { lift: 0.62, out: 0.05, elbow: 0.85, curl: 0.4, twist: -0.2 }, armR: { lift: 0.62, out: 0.05, elbow: 0.85, curl: 0.4, twist: -0.2 }, spine: 0.1, headPitch: 0.05 },
  sit_armchair_grip: { ...seatLegs(0.43), armL: { lift: 0.3, out: 0.28, elbow: 0.7, curl: 0.95, thumb: 0.8 }, armR: { lift: 0.3, out: 0.28, elbow: 0.7, curl: 0.95, thumb: 0.8 }, spine: -0.12, headPitch: 0.05 },
  sit_phone_look: { ...seatLegs(0.43), armL: { lift: 0.3, out: 0.28, elbow: 0.7, curl: 0.7 }, armR: { lift: 0.62, out: -0.08, elbow: 1.75, curl: 0.6, twist: -0.5, thumb: 0.7 }, spine: 0.02, headPitch: 0.22, headRoll: -0.12 },
  car_seat: { ...seatLegs(0.38), ...phoneArms, spine: -0.05, headPitch: 0.3 },
  phone_type: { legL: { lift: 0, out: 0.04, knee: 0.04 }, legR: { lift: 0.02, out: 0.04, knee: 0.08 }, ...phoneArms, spine: 0.1, headPitch: 0.36 },
  stand_coat: { ...POSES.stand_idle, armL: { ...relaxed, curl: 0.6 }, armR: { ...relaxed, curl: 0.6 }, spine: 0.06, headPitch: 0.08 },
  // ---- EP01 v2 (shared library)
  // lying poses: the episode wraps the character in a lying root (back on the ground, head toward -Z)
  lie_clouds: { legL: { lift: 0.65, out: 0.1, knee: 1.25 }, legR: { lift: 0.05, out: 0.05, knee: 0.05 }, armL: { lift: 2.75, out: 0.42, elbow: 2.3, curl: 0.5 }, armR: { lift: 2.75, out: 0.42, elbow: 2.3, curl: 0.5 }, headPitch: -0.12 },
  lie_catch_paper: { legL: { lift: 0.65, out: 0.1, knee: 1.25 }, legR: { lift: 0.05, out: 0.05, knee: 0.05 }, armL: { lift: 2.75, out: 0.42, elbow: 2.3, curl: 0.5 }, armR: { lift: 1.55, out: 0.12, elbow: 0.08, curl: 0.75, thumb: 0.6 }, headPitch: -0.12 },
  lie_yawn_stretch: { legL: { lift: 0.2, out: 0.1, knee: 0.3 }, legR: { lift: 0.05, out: 0.05, knee: 0.05 }, armL: { lift: 2.95, out: 0.2, elbow: 0.2, curl: 0.2 }, armR: { lift: 2.95, out: 0.2, elbow: 0.2, curl: 0.2 }, headPitch: -0.25 },
  guest_chair_slouch: { legL: { lift: 1.35, out: -0.32, knee: 0.95 }, legR: { lift: 1.5, out: 0.1, knee: 1.45 }, hipDrop: 0.42, armL: { lift: 0.25, out: 0.45, elbow: 0.35, curl: 0.4 }, armR: { lift: 0.4, out: 0.12, elbow: 0.9, curl: 0.5 }, spine: -0.2, headPitch: 0.05, headRoll: 0.06 },
  yawn_sit: { legL: { lift: 1.35, out: -0.32, knee: 0.95 }, legR: { lift: 1.5, out: 0.1, knee: 1.45 }, hipDrop: 0.42, armL: { lift: 2.6, out: 0.35, elbow: 0.9, curl: 0.6 }, armR: { lift: 2.6, out: 0.35, elbow: 0.9, curl: 0.6 }, spine: -0.18, headPitch: -0.28 },
  sit_bed_edge: { legL: { lift: 1.45, out: 0.16, knee: 1.5 }, legR: { lift: 1.45, out: 0.16, knee: 1.5 }, hipDrop: 0.45, armL: { lift: 0.62, out: 0.05, elbow: 1.05, curl: 0.5, twist: -0.3 }, armR: { lift: 0.62, out: 0.05, elbow: 1.05, curl: 0.5, twist: -0.3 }, spine: 0.38, headPitch: 0.0 },
  reach_lamp: { legL: { lift: 1.45, out: 0.16, knee: 1.5 }, legR: { lift: 1.45, out: 0.16, knee: 1.5 }, hipDrop: 0.45, armL: { lift: 0.62, out: 0.05, elbow: 1.05, curl: 0.5, twist: -0.3 }, armR: { lift: 1.15, out: 0.45, elbow: 0.25, curl: 0.3 }, spine: 0.25, twist: -0.25, headYaw: -0.3 },
  frozen_step: { legL: { lift: 0.62, out: 0.05, knee: 0.95 }, legR: { lift: -0.15, out: 0.05, knee: 0.3 }, armL: { lift: 0.5, out: 0.3, elbow: 0.5, curl: 0.6 }, armR: { lift: 1.1, out: 0.2, elbow: 0.9, curl: 0.8 }, spine: 0.25, headPitch: -0.12, hipDrop: 0.06 },
  paint_a: { ...POSES.stand_idle, armR: { lift: 1.62, out: 0.1, elbow: 0.4, curl: 0.85, thumb: 0.8 }, armL: { lift: 0.1, out: 0.15, elbow: 0.3, curl: 0.5 }, twist: -0.12, spine: 0.06 },
  paint_b: { ...POSES.stand_idle, armR: { lift: 1.2, out: 0.5, elbow: 0.75, curl: 0.85, thumb: 0.8 }, armL: { lift: 0.1, out: 0.15, elbow: 0.3, curl: 0.5 }, twist: 0.12, spine: 0.06 },
  sit_wall_lean: { legL: { lift: 1.25, out: 0.18, knee: 1.95 }, legR: { lift: 1.25, out: 0.18, knee: 1.95 }, hipDrop: 0.8, armL: { lift: 0.75, out: 0.1, elbow: 0.6, curl: 0.5 }, armR: { lift: 0.75, out: 0.1, elbow: 0.6, curl: 0.5 }, spine: -0.18, headPitch: 0.08 },
  sit_wall_seal: { legL: { lift: 1.25, out: 0.18, knee: 1.95 }, legR: { lift: 1.25, out: 0.18, knee: 1.95 }, hipDrop: 0.8, armL: { lift: 1.02, out: -0.05, elbow: 1.35, curl: 0.85, thumb: 0.9, twist: -0.68, wrist: 0.25 }, armR: { lift: 1.02, out: -0.05, elbow: 1.35, curl: 0.85, thumb: 0.9, twist: -0.68, wrist: 0.25 }, spine: -0.05, headPitch: 0.0 },
  admire_tilt: { ...POSES.stand_idle, armL: { lift: -0.42, out: -0.05, elbow: 0.6, curl: 0.8, twist: 0.7 }, armR: { lift: -0.42, out: -0.05, elbow: 0.6, curl: 0.8, twist: 0.7 }, headRoll: 0.2, headPitch: -0.05, spine: -0.03 },
  door_open_step: { legL: { lift: 0.25, out: 0.04, knee: 0.15 }, legR: { lift: -0.1, out: 0.04, knee: 0.15 }, armR: { lift: 1.0, out: 0.4, elbow: 0.2, curl: 0.3 }, armL: { lift: -0.1, out: 0.12, elbow: 0.3, curl: 0.5 }, spine: 0.05 },
  frozen_coat: {
    legL: { lift: 0.35, out: 0.04, knee: 0.25 }, legR: { lift: -0.22, out: 0.04, knee: 0.2 },
    armL: { lift: -0.25, out: 0.12, elbow: 0.3, curl: 0.5 }, armR: { lift: 0.3, out: 0.12, elbow: 0.4, curl: 0.5 }, spine: 0.04,
  },
};
// ---- EP03 "Could Doctor Doom Survive Gojo's Domain Expansion?"
const pocket: Arm = { lift: -0.14, out: 0.2, elbow: 0.42, curl: 0.95, thumb: 0.8, twist: 0.3 };
const standLegs = { legL: { lift: 0.02, out: 0.07, knee: 0.04 }, legR: { lift: -0.02, out: 0.06, knee: 0.03 } };
const clutch = (): Arm => ({ lift: 2.25, out: 0.5, elbow: 2.25, curl: 0.75, thumb: 0.6, twist: -0.2 });
const kneel = { legL: { lift: 0.05, out: 0.1, knee: 1.6, foot: -0.4 }, legR: { lift: 0.25, out: 0.1, knee: 1.75, foot: -0.4 }, hipDrop: 0.42 };
Object.assign(EXTRA_POSES, {
  pockets: { ...standLegs, armL: pocket, armR: pocket, spine: -0.05, headPitch: -0.06 },
  pockets_lean: { ...standLegs, armL: pocket, armR: pocket, spine: -0.1, headPitch: -0.14, headRoll: 0.08 },
  domain_sign: { ...standLegs, armL: pocket, armR: { lift: 1.32, out: -0.3, elbow: 2.05, curl: 0.12, thumb: 0.4, twist: -0.25 }, spine: 0.0, headPitch: 0.02 },
  lift_blindfold: { ...standLegs, armL: pocket, armR: { lift: 2.35, out: -0.18, elbow: 2.45, curl: 0.55, thumb: 0.5, twist: -0.3 }, spine: -0.04, headPitch: -0.05 },
  punch_wind: { legL: { lift: 0.3, out: 0.08, knee: 0.4 }, legR: { lift: -0.2, out: 0.08, knee: 0.25 }, armL: { lift: 0.95, out: 0.1, elbow: 1.9, curl: 1.0, thumb: 0.9 }, armR: { lift: 0.45, out: 0.35, elbow: 1.95, curl: 1.0, thumb: 0.9 }, spine: 0.08, twist: -0.32, hipDrop: 0.04 },
  punch_extend: { legL: { lift: 0.5, out: 0.08, knee: 0.55 }, legR: { lift: -0.35, out: 0.08, knee: 0.15 }, armL: { lift: 0.85, out: 0.1, elbow: 1.95, curl: 1.0, thumb: 0.9 }, armR: { lift: 2.2, out: -0.05, elbow: 0.06, curl: 1.0, thumb: 0.9 }, spine: 0.08, twist: 0.25, hipDrop: 0.07 },
  throne_sit: { ...seatLegs(0.42), armL: { lift: 0.42, out: 0.32, elbow: 0.85, curl: 0.7, thumb: 0.5 }, armR: { lift: 0.42, out: 0.32, elbow: 0.85, curl: 0.7, thumb: 0.5 }, spine: -0.08, headPitch: 0.04 },
  throne_lean: { ...seatLegs(0.42), armL: { lift: 0.42, out: 0.32, elbow: 0.85, curl: 0.7, thumb: 0.5 }, armR: { lift: 1.05, out: -0.12, elbow: 2.3, curl: 0.95, thumb: 0.8 }, spine: 0.24, headPitch: -0.12 },
  throne_clutch: { ...seatLegs(0.42), armL: clutch(), armR: clutch(), spine: 0.38, headPitch: 0.3 },
  throne_point: { ...seatLegs(0.42), armL: { lift: 0.42, out: 0.32, elbow: 0.85, curl: 0.7, thumb: 0.5 }, armR: { lift: 1.25, out: 0.1, elbow: 0.08, curl: 0.15, thumb: 0.3 }, spine: 0.08, headPitch: 0.0 },
  doom_cross: { ...standLegs, armL: { lift: 0.95, out: -0.5, elbow: 1.8, curl: 0.85, twist: -0.45 }, armR: { lift: 1.05, out: -0.5, elbow: 1.75, curl: 0.85, twist: -0.45 }, spine: -0.04, headPitch: -0.04 },
  doom_send: { ...standLegs, armL: { lift: 0.06, out: 0.14, elbow: 0.2, curl: 0.6 }, armR: { lift: 1.25, out: 0.35, elbow: 0.12, curl: 0.12, thumb: 0.3 }, spine: 0.02, twist: -0.1, headPitch: -0.02 },
  clutch_head: { legL: { lift: 0.2, out: 0.1, knee: 0.35 }, legR: { lift: 0.05, out: 0.1, knee: 0.3 }, armL: clutch(), armR: clutch(), spine: 0.35, headPitch: 0.3, hipDrop: 0.06 },
  kneel_clutch: { ...kneel, armL: clutch(), armR: clutch(), spine: 0.42, headPitch: 0.35 },
  robot_stand: { legL: { lift: 0, out: 0.06, knee: 0.0 }, legR: { lift: 0, out: 0.06, knee: 0.0 }, armL: { lift: 0.0, out: 0.12, elbow: 0.05, curl: 0.55, thumb: 0.3 }, armR: { lift: 0.0, out: 0.12, elbow: 0.05, curl: 0.55, thumb: 0.3 }, spine: 0, headPitch: 0 },
  robot_scan: { legL: { lift: 0, out: 0.08, knee: 0.0 }, legR: { lift: 0, out: 0.08, knee: 0.0 }, armL: { lift: 0.0, out: 0.3, elbow: 0.05, curl: 0.2, thumb: 0.2 }, armR: { lift: 0.0, out: 0.3, elbow: 0.05, curl: 0.2, thumb: 0.2 }, spine: -0.06, headPitch: -0.38 },
  robot_transmit: { legL: { lift: 0, out: 0.08, knee: 0.0 }, legR: { lift: 0, out: 0.08, knee: 0.0 }, armL: { lift: 0.0, out: 0.14, elbow: 0.05, curl: 0.55 }, armR: { lift: 2.85, out: 0.12, elbow: 0.05, curl: 0.1, thumb: 0.2 }, spine: -0.05, headPitch: -0.3 },
  kid_nervous: { ...standLegs, armL: { lift: 0.4, out: -0.22, elbow: 0.95, curl: 0.85 }, armR: { lift: 0.4, out: -0.22, elbow: 0.95, curl: 0.85 }, spine: 0.06, headPitch: 0.1 },
  couch_point: { legL: { lift: 1.35, out: -0.32, knee: 0.95 }, legR: { lift: 1.5, out: 0.1, knee: 1.45 }, hipDrop: 0.42, armL: { lift: 0.25, out: 0.45, elbow: 0.35, curl: 0.4 }, armR: { lift: 1.3, out: 0.55, elbow: 0.1, curl: 0.85, thumb: 0.6 }, spine: -0.15, headPitch: 0.0, headYaw: -0.3 },
});
// ---- EP04 "Could Gojo Survive the Death Note?"
const handOnChest: Arm = { lift: 0.95, out: -0.42, elbow: 1.95, curl: 0.75, thumb: 0.5, twist: -0.3 };
Object.assign(EXTRA_POSES, {
  sit_write: { ...seatLegs(0.4), armL: { lift: 0.75, out: 0.0, elbow: 1.1, curl: 0.5, twist: -0.35 }, armR: { lift: 0.82, out: -0.06, elbow: 1.2, curl: 0.85, thumb: 0.8, twist: -0.3 }, spine: 0.22, headPitch: 0.38 },
  sit_think: { ...seatLegs(0.4), armL: { lift: 0.75, out: 0.0, elbow: 1.1, curl: 0.5, twist: -0.35 }, armR: { lift: 1.0, out: -0.1, elbow: 2.2, curl: 0.85, thumb: 0.8 }, spine: 0.1, headPitch: 0.12 },
  sit_lean_back: { ...seatLegs(0.4), armL: { lift: 0.2, out: 0.3, elbow: 0.6, curl: 0.6 }, armR: { lift: 0.82, out: -0.06, elbow: 1.2, curl: 0.85, thumb: 0.8, twist: -0.3 }, spine: -0.18, headPitch: -0.05 },
  ryuk_apple: { legL: { lift: 0.1, out: 0.1, knee: 0.2 }, legR: { lift: -0.05, out: 0.1, knee: 0.15 }, armL: { lift: 0.1, out: 0.25, elbow: 0.4, curl: 0.6 }, armR: { lift: 1.05, out: -0.15, elbow: 1.9, curl: 0.8, thumb: 0.7 }, spine: 0.3, headPitch: -0.12 },
  ryuk_laugh: { legL: { lift: 0.1, out: 0.1, knee: 0.2 }, legR: { lift: -0.05, out: 0.1, knee: 0.15 }, armL: { lift: 0.4, out: 0.5, elbow: 0.9, curl: 0.5 }, armR: { lift: 0.4, out: 0.5, elbow: 0.9, curl: 0.5 }, spine: -0.1, headPitch: -0.3 },
  aim_gun: { legL: { lift: 0.2, out: 0.1, knee: 0.25 }, legR: { lift: -0.15, out: 0.1, knee: 0.15 }, armL: { lift: 1.35, out: -0.25, elbow: 0.35, curl: 0.8 }, armR: { lift: 1.5, out: -0.1, elbow: 0.05, curl: 0.9, thumb: 0.8 }, spine: 0.05, headPitch: 0.05 },
  chest_clutch: { legL: { lift: 0.15, out: 0.08, knee: 0.3 }, legR: { lift: 0.02, out: 0.08, knee: 0.25 }, armL: { lift: 0.1, out: 0.2, elbow: 0.5, curl: 0.7 }, armR: handOnChest, spine: 0.32, headPitch: 0.25, hipDrop: 0.05 },
  kneel_chest: { legL: { lift: 0.05, out: 0.1, knee: 1.6, foot: -0.4 }, legR: { lift: 0.25, out: 0.1, knee: 1.75, foot: -0.4 }, hipDrop: 0.42, armL: { lift: 0.3, out: 0.25, elbow: 0.4, curl: 0.6 }, armR: handOnChest, spine: 0.45, headPitch: 0.35 },
  kneel_slump: { legL: { lift: 0.05, out: 0.12, knee: 1.6, foot: -0.4 }, legR: { lift: 0.25, out: 0.12, knee: 1.75, foot: -0.4 }, hipDrop: 0.42, armL: { lift: 0.05, out: 0.15, elbow: 0.15, curl: 0.4 }, armR: { lift: 0.05, out: 0.15, elbow: 0.15, curl: 0.4 }, spine: 0.62, headPitch: 0.55 },
  dust_off: { ...standLegs, armL: pocket, armR: { lift: 0.4, out: -0.3, elbow: 1.3, curl: 0.3, twist: -0.4 }, spine: 0.0, headPitch: 0.05 },
});
// ---- EP05 "Could Jotaro Kujo Win Squid Game?"
const kneelLegs = { legL: { lift: 0.05, out: 0.12, knee: 1.6, foot: -0.4 }, legR: { lift: 0.25, out: 0.12, knee: 1.75, foot: -0.4 }, hipDrop: 0.42 };
Object.assign(EXTRA_POSES, {
  cap_tip: { ...standLegs, armL: pocket, armR: { lift: 2.2, out: -0.12, elbow: 2.35, curl: 0.7, thumb: 0.5, twist: -0.3 }, spine: -0.03, headPitch: 0.12 },
  jojo_point: { legL: { lift: 0.1, out: 0.12, knee: 0.12 }, legR: { lift: -0.12, out: 0.1, knee: 0.08 }, armL: pocket, armR: { lift: 1.45, out: 0.35, elbow: 0.05, curl: 0.95, thumb: 0.8 }, spine: -0.05, twist: -0.2, headPitch: -0.04 },
  sp_guard: { ...standLegs, armL: { lift: 1.1, out: 0.05, elbow: 1.9, curl: 1.0, thumb: 0.9 }, armR: { lift: 1.1, out: 0.05, elbow: 1.9, curl: 1.0, thumb: 0.9 }, spine: 0.12, headPitch: 0.05 },
  sp_punch_l: { ...standLegs, armL: { lift: 1.5, out: -0.05, elbow: 0.08, curl: 1.0, thumb: 0.9 }, armR: { lift: 1.0, out: 0.05, elbow: 1.95, curl: 1.0, thumb: 0.9 }, spine: 0.18, twist: -0.2 },
  sp_punch_r: { ...standLegs, armL: { lift: 1.0, out: 0.05, elbow: 1.95, curl: 1.0, thumb: 0.9 }, armR: { lift: 1.5, out: -0.05, elbow: 0.08, curl: 1.0, thumb: 0.9 }, spine: 0.18, twist: 0.2 },
  sp_catch: { ...standLegs, armL: { lift: 0.3, out: 0.2, elbow: 0.6, curl: 0.8 }, armR: { lift: 1.55, out: -0.1, elbow: 0.25, curl: 0.25, thumb: 0.5 }, spine: 0.05, headPitch: 0.0 },
  sp_pull: { legL: { lift: 0.55, out: 0.12, knee: 0.45 }, legR: { lift: -0.35, out: 0.12, knee: 0.15 }, armL: { lift: 0.95, out: -0.22, elbow: 0.25, curl: 0.95, thumb: 0.9 }, armR: { lift: 0.85, out: -0.22, elbow: 0.3, curl: 0.95, thumb: 0.9 }, spine: -0.3, headPitch: -0.1, hipDrop: 0.1 },
  sp_needle: { ...standLegs, armL: { lift: 0.9, out: -0.1, elbow: 1.3, curl: 0.5 }, armR: { lift: 1.0, out: -0.28, elbow: 1.45, curl: 0.55, thumb: 0.6, twist: -0.3 }, spine: 0.42, headPitch: 0.45 },
  kneel_give: { ...kneelLegs, armL: { lift: 0.2, out: 0.2, elbow: 0.4, curl: 0.6 }, armR: { lift: 1.15, out: -0.05, elbow: 0.3, curl: 0.35, thumb: 0.3 }, spine: 0.35, headPitch: 0.25 },
  kneel_watch: { ...kneelLegs, armL: { lift: 0.4, out: 0.1, elbow: 1.2, curl: 0.6 }, armR: { lift: 0.4, out: 0.1, elbow: 1.2, curl: 0.6 }, spine: 0.25, headPitch: 0.15 },
  at_ease: { ...standLegs, armL: { lift: -0.42, out: -0.05, elbow: 0.6, curl: 0.8, twist: 0.7 }, armR: { lift: -0.42, out: -0.05, elbow: 0.6, curl: 0.8, twist: 0.7 }, spine: 0.0, headPitch: 0.0 },
  doll_stand: { legL: { lift: 0, out: 0.04, knee: 0 }, legR: { lift: 0, out: 0.04, knee: 0 }, armL: { lift: 0.02, out: 0.08, elbow: 0.1, curl: 0.3 }, armR: { lift: 0.02, out: 0.08, elbow: 0.1, curl: 0.3 }, spine: 0, headPitch: 0 },
  fall_back: { legL: { lift: 0.7, out: 0.2, knee: 0.6 }, legR: { lift: 0.4, out: 0.2, knee: 0.9 }, armL: { lift: 2.4, out: 0.6, elbow: 0.5, curl: 0.3 }, armR: { lift: 2.4, out: 0.6, elbow: 0.5, curl: 0.3 }, spine: -0.5, headPitch: -0.4 },
});
// ---- EP06 "Could Johan Liebert Outsmart Walter White?"
Object.assign(EXTRA_POSES, {
  offer_photo: { ...standLegs, armL: pocket, armR: { lift: 1.05, out: -0.12, elbow: 0.75, curl: 0.35, thumb: 0.6, twist: -0.3 }, spine: 0.02, headPitch: 0.06, headRoll: 0.08 },
  hold_flask: { ...standLegs, armL: { lift: 0.3, out: 0.1, elbow: 0.9, curl: 0.6 }, armR: { lift: 0.95, out: -0.15, elbow: 1.5, curl: 0.8, thumb: 0.7 }, spine: 0.08, headPitch: 0.18 },
  crouch_cover: { ...kneelLegs, armL: { lift: 0.5, out: 0.2, elbow: 1.2, curl: 0.7 }, armR: { lift: 0.9, out: -0.2, elbow: 1.8, curl: 0.85, thumb: 0.8 }, spine: 0.45, headPitch: 0.0 },
  throw_flask: { ...kneelLegs, armL: { lift: 0.9, out: 0.1, elbow: 0.4, curl: 0.4 }, armR: { lift: 2.6, out: 0.35, elbow: 1.5, curl: 0.85, thumb: 0.8 }, spine: 0.1, twist: -0.35, headPitch: -0.1 },
  whisper_lean: { ...standLegs, armL: pocket, armR: pocket, spine: 0.14, headPitch: 0.05, headRoll: 0.18, headYaw: -0.25 },
  glasses_adjust: { ...standLegs, armL: { lift: 0.06, out: 0.12, elbow: 0.25, curl: 0.5 }, armR: { lift: 1.25, out: -0.32, elbow: 2.35, curl: 0.35, thumb: 0.3 }, spine: 0.02, headPitch: 0.05 },
  aim_one: { ...standLegs, armL: { lift: 0.1, out: 0.15, elbow: 0.3, curl: 0.6 }, armR: { lift: 1.5, out: -0.05, elbow: 0.08, curl: 0.9, thumb: 0.8 }, spine: 0.02, twist: 0.12, headPitch: 0.02 },
  order_point: { ...standLegs, armL: { lift: 0.1, out: 0.15, elbow: 0.3, curl: 0.6 }, armR: { lift: 1.35, out: 0.55, elbow: 0.1, curl: 0.95, thumb: 0.7 }, spine: -0.03, twist: -0.25, headYaw: -0.3 },
  hands_up: { ...standLegs, armL: { lift: 2.7, out: 0.55, elbow: 1.3, curl: 0.2 }, armR: { lift: 2.7, out: 0.55, elbow: 1.3, curl: 0.2 }, spine: -0.02, headPitch: -0.05 },
  dive: { legL: { lift: 1.2, out: 0.2, knee: 1.4 }, legR: { lift: 0.4, out: 0.15, knee: 1.9 }, armL: { lift: 1.6, out: 0.2, elbow: 0.4, curl: 0.4 }, armR: { lift: 1.2, out: -0.2, elbow: 1.6, curl: 0.85 }, spine: 0.7, hipDrop: 0.45, headPitch: -0.3 },
});
// ---- EP07 "Could Batman Outsmart Makima?" (keyed from real body mechanics; biokit springs between them)
const fist = (lift: number, out: number, elbow: number) => ({ lift, out, elbow, curl: 1.0, thumb: 0.9 });
Object.assign(EXTRA_POSES, {
  // gargoyle crouch: deep hip flexion, knees folded, forearms on the knees, head up over the city
  bat_ledge: { legL: { lift: 1.45, out: 0.22, knee: 2.3, foot: 0.3 }, legR: { lift: 1.35, out: 0.2, knee: 2.35, foot: 0.3 }, hipDrop: 0.6, armL: { lift: 0.75, out: 0.15, elbow: 0.9, curl: 0.85 }, armR: { lift: 0.75, out: 0.15, elbow: 0.9, curl: 0.85 }, spine: 0.55, headPitch: -0.35 },
  // free fall through the skylight: arms spread to open the cape, knees drawn up, eyes on the floor
  bat_drop: { legL: { lift: 0.7, out: 0.18, knee: 1.1 }, legR: { lift: 0.35, out: 0.15, knee: 0.8 }, armL: { lift: 1.25, out: 1.15, elbow: 0.25, curl: 0.6 }, armR: { lift: 1.25, out: 1.15, elbow: 0.25, curl: 0.6 }, spine: 0.15, headPitch: 0.45 },
  // three-point landing: front leg folded, back knee near the floor, one fist on the ground
  bat_land: { legL: { lift: 1.3, out: 0.18, knee: 2.2, foot: 0.2 }, legR: { lift: -0.35, out: 0.14, knee: 1.95, foot: -0.4 }, hipDrop: 0.55, armL: { lift: 1.0, out: 0.7, elbow: 0.45, curl: 0.5 }, armR: fist(0.55, 0.12, 0.08), spine: 0.6, headPitch: -0.5 },
  bat_guard: { legL: { lift: 0.25, out: 0.16, knee: 0.38 }, legR: { lift: -0.2, out: 0.14, knee: 0.3 }, hipDrop: 0.07, armL: fist(1.15, -0.2, 1.95), armR: fist(1.0, -0.15, 2.05), spine: 0.12, twist: 0.15 },
  bat_elbow: { legL: { lift: 0.35, out: 0.16, knee: 0.45 }, legR: { lift: -0.3, out: 0.12, knee: 0.2 }, hipDrop: 0.08, armL: fist(1.0, -0.1, 2.0), armR: { ...fist(1.6, -0.55, 2.35), twist: 0.5 }, spine: 0.1, twist: -0.45 },
  bat_kick: { legL: { lift: -0.1, out: 0.12, knee: 0.25 }, legR: { lift: 1.55, out: 0.05, knee: 0.2, foot: 0.4 }, armL: fist(1.2, -0.2, 2.0), armR: fist(0.6, 0.35, 1.2), spine: -0.18, twist: 0.2 },
  bat_stand: { legL: { lift: 0.03, out: 0.12, knee: 0.05 }, legR: { lift: -0.03, out: 0.11, knee: 0.04 }, armL: fist(0.1, 0.16, 0.25), armR: fist(0.1, 0.16, 0.25), spine: 0.03, headPitch: 0.06 },
  // the fake kneel: sinks deep, head bowed, right hand slides to the belt
  bat_kneel_fake: { legL: { lift: 1.15, out: 0.16, knee: 2.05, foot: 0.25 }, legR: { lift: 0.35, out: 0.14, knee: 2.2, foot: -0.3 }, hipDrop: 0.56, armL: { lift: 0.55, out: 0.12, elbow: 0.35, curl: 0.4 }, armR: { lift: 0.15, out: 0.28, elbow: 1.2, curl: 0.7 }, spine: 0.42, headPitch: 0.4 },
  // slams the sonic charge into the floor, eyes up at her
  bat_flash: { legL: { lift: 1.15, out: 0.16, knee: 2.05, foot: 0.25 }, legR: { lift: 0.35, out: 0.14, knee: 2.2, foot: -0.3 }, hipDrop: 0.56, armL: { lift: 0.9, out: 0.55, elbow: 0.4, curl: 0.6 }, armR: fist(0.35, 0.1, 0.15), spine: 0.5, headPitch: -0.35 },
  bat_blasted: { legL: { lift: 0.9, out: 0.22, knee: 0.85 }, legR: { lift: 0.5, out: 0.2, knee: 1.25 }, armL: { lift: 1.85, out: 0.95, elbow: 0.35, curl: 0.4 }, armR: { lift: 1.6, out: 0.8, elbow: 0.5, curl: 0.4 }, spine: -0.6, headPitch: 0.45 },
  // both hands forward at her throat height: the collar snap
  bat_collar: { legL: { lift: 0.65, out: 0.14, knee: 0.75 }, legR: { lift: -0.45, out: 0.12, knee: 0.2 }, hipDrop: 0.1, armL: { lift: 1.45, out: -0.28, elbow: 0.75, curl: 0.55, twist: 0.4 }, armR: { lift: 1.45, out: -0.28, elbow: 0.75, curl: 0.55, twist: 0.4 }, spine: 0.22, headPitch: 0.1 },
  bat_rise: { legL: { lift: 0.5, out: 0.14, knee: 0.9 }, legR: { lift: -0.1, out: 0.12, knee: 0.5 }, hipDrop: 0.2, armL: fist(0.3, 0.2, 0.5), armR: fist(0.3, 0.2, 0.5), spine: 0.25, headPitch: -0.1 },
  // Makima
  mak_stand: { ...standLegs, armL: { lift: 0.38, out: -0.36, elbow: 0.95, curl: 0.4, thumb: 0.3 }, armR: { lift: 0.38, out: -0.4, elbow: 0.9, curl: 0.4, thumb: 0.3 }, spine: -0.01, headPitch: -0.03, headRoll: 0.07 },
  mak_point_down: { ...standLegs, armL: { lift: 0.38, out: -0.36, elbow: 0.95, curl: 0.4 }, armR: { lift: 0.85, out: -0.05, elbow: 0.12, curl: 0.75, thumb: 0.6, wrist: -0.45 }, spine: -0.04, headPitch: 0.16, headRoll: 0.05 },
  mak_chains: { ...standLegs, armL: { lift: 0.9, out: 0.75, elbow: 0.25, curl: 0.15 }, armR: { lift: 0.9, out: 0.75, elbow: 0.25, curl: 0.15 }, spine: -0.05, headPitch: -0.02 },
  mak_recoil: { legL: { lift: -0.3, out: 0.09, knee: 0.22 }, legR: { lift: 0.2, out: 0.08, knee: 0.3 }, armL: { lift: 2.15, out: 0.32, elbow: 2.25, curl: 0.5 }, armR: { lift: 1.3, out: 0.45, elbow: 1.3, curl: 0.3 }, spine: -0.25, headPitch: -0.25, headYaw: 0.3 },
  mak_blast: { legL: { lift: 0.45, out: 0.1, knee: 0.4 }, legR: { lift: -0.3, out: 0.09, knee: 0.15 }, armL: { lift: 0.2, out: 0.3, elbow: 0.4, curl: 0.4 }, armR: { lift: 1.55, out: 0.0, elbow: 0.03, curl: 0.0, thumb: 0.0, wrist: -0.6 }, spine: 0.12, twist: 0.25 },
  mak_throat: { ...standLegs, armL: { lift: 0.4, out: 0.25, elbow: 0.6, curl: 0.3 }, armR: { lift: 1.0, out: -0.35, elbow: 2.2, curl: 0.4, twist: 0.3 }, spine: -0.06, headPitch: -0.22 },
  mak_frozen: { ...standLegs, armL: { lift: 0.55, out: 0.3, elbow: 0.7, curl: 0.3 }, armR: { lift: 1.0, out: -0.32, elbow: 2.15, curl: 0.4, twist: 0.3 }, spine: -0.08, headPitch: -0.24 },
  // controlled people
  cit_kneel: { ...kneelLegs, armL: { lift: 0.08, out: 0.12, elbow: 0.2, curl: 0.3 }, armR: { lift: 0.08, out: 0.12, elbow: 0.2, curl: 0.3 }, spine: 0.4, headPitch: 0.5 },
  cit_hang: { ...standLegs, armL: { lift: 0.02, out: 0.08, elbow: 0.08, curl: 0.25 }, armR: { lift: 0.02, out: 0.08, elbow: 0.08, curl: 0.25 }, spine: 0.06, headPitch: 0.18 },
  swat_aim: { legL: { lift: 0.25, out: 0.14, knee: 0.35 }, legR: { lift: -0.2, out: 0.12, knee: 0.22 }, hipDrop: 0.05, armL: { lift: 1.4, out: -0.3, elbow: 0.45, curl: 0.85 }, armR: { lift: 1.35, out: -0.15, elbow: 0.55, curl: 0.95, thumb: 0.8 }, spine: 0.1, headPitch: 0.05 },
  swat_low: { ...standLegs, armL: { lift: 0.6, out: -0.3, elbow: 1.0, curl: 0.85 }, armR: { lift: 0.55, out: -0.12, elbow: 0.9, curl: 0.95, thumb: 0.8 }, spine: 0.04 },
});
// ---- EP53 "Could Doctor Doom Beat Mahoraga Without Magic?"
Object.assign(EXTRA_POSES, {
  doom_stand: { legL: { lift: 0.04, out: 0.13, knee: 0.05 }, legR: { lift: -0.04, out: 0.12, knee: 0.04 }, armL: fist(0.12, 0.18, 0.3), armR: fist(0.12, 0.18, 0.3), spine: -0.02, headPitch: 0.02 },
  doom_aim: { legL: { lift: 0.28, out: 0.14, knee: 0.3 }, legR: { lift: -0.25, out: 0.12, knee: 0.12 }, hipDrop: 0.04, armL: fist(0.25, 0.2, 0.5), armR: { lift: 1.52, out: -0.04, elbow: 0.04, curl: 0.2, thumb: 0.3, wrist: -0.35 }, spine: 0.06, twist: 0.18 },
  doom_aim2: { legL: { lift: 0.28, out: 0.14, knee: 0.3 }, legR: { lift: -0.25, out: 0.12, knee: 0.12 }, hipDrop: 0.04, armL: { lift: 1.5, out: -0.05, elbow: 0.05, curl: 0.2, thumb: 0.3, wrist: -0.35 }, armR: { lift: 1.45, out: -0.12, elbow: 0.1, curl: 0.2, wrist: -0.35 }, spine: 0.08 },
  doom_lower: { legL: { lift: 0.06, out: 0.13, knee: 0.06 }, legR: { lift: -0.06, out: 0.12, knee: 0.05 }, armL: fist(0.12, 0.18, 0.3), armR: { lift: 0.35, out: 0.1, elbow: 0.35, curl: 0.4, wrist: 0.1 }, spine: -0.03, headPitch: -0.04 },
  doom_rise: { legL: { lift: 0.75, out: 0.15, knee: 0.9 }, legR: { lift: 0.4, out: 0.14, knee: 0.75 }, hipDrop: 0.25, armL: { lift: 0.65, out: 0.35, elbow: 0.5, curl: 0.8 }, armR: { lift: 0.65, out: 0.35, elbow: 0.5, curl: 0.8 }, spine: 0.25, headPitch: -0.1 },
  maho_stand: { legL: { lift: 0.05, out: 0.12, knee: 0.08 }, legR: { lift: -0.05, out: 0.12, knee: 0.06 }, armL: { lift: 0.12, out: 0.22, elbow: 0.35, curl: 0.6 }, armR: { lift: 0.18, out: 0.25, elbow: 0.25, curl: 0.9 }, spine: 0.06, headPitch: 0.05 },
  maho_guard: { legL: { lift: 0.4, out: 0.15, knee: 0.5 }, legR: { lift: -0.3, out: 0.14, knee: 0.25 }, hipDrop: 0.08, armL: { lift: 1.0, out: 0.3, elbow: 1.2, curl: 0.9 }, armR: { lift: 1.25, out: 0.15, elbow: 0.7, curl: 1.0, twist: 0.4 }, spine: 0.18 },
  maho_hit: { legL: { lift: -0.25, out: 0.14, knee: 0.3 }, legR: { lift: 0.3, out: 0.12, knee: 0.4 }, armL: { lift: 0.9, out: 0.75, elbow: 0.5, curl: 0.4 }, armR: { lift: 0.8, out: 0.7, elbow: 0.4, curl: 0.8 }, spine: -0.35, headPitch: -0.3 },
  maho_down: { legL: { lift: 0.05, out: 0.14, knee: 0.1 }, legR: { lift: -0.05, out: 0.14, knee: 0.1 }, armL: { lift: 0.3, out: 0.35, elbow: 0.4, curl: 0.5 }, armR: { lift: 0.35, out: 0.35, elbow: 0.3, curl: 0.9 }, spine: 0.3, headPitch: 0.6 },
  maho_search: { legL: { lift: 0.15, out: 0.15, knee: 0.2 }, legR: { lift: -0.1, out: 0.14, knee: 0.12 }, armL: { lift: 0.5, out: 0.4, elbow: 0.6, curl: 0.7 }, armR: { lift: 0.7, out: 0.3, elbow: 0.5, curl: 1.0 }, spine: 0.1, headYaw: 0.5 },
});
// ---- EP54 "Could Patrick Jane Catch Dexter Without His Lab?"
Object.assign(EXTRA_POSES, {
  // Jane sprawled on the couch, one arm along the back, legs crossed, eyes up
  jane_couch: { legL: { lift: 1.25, out: -0.25, knee: 1.1 }, legR: { lift: 1.6, out: 0.18, knee: 1.55 }, hipDrop: 0.43, armL: { lift: 0.5, out: 1.15, elbow: 0.4, curl: 0.3 }, armR: { lift: 0.3, out: 0.2, elbow: 1.3, curl: 0.4 }, spine: -0.32, headPitch: -0.15, headRoll: 0.06 },
  jane_tea_sit: { ...seatLegs(0.4), armL: { lift: 0.55, out: -0.12, elbow: 1.35, curl: 0.4 }, armR: { lift: 0.75, out: -0.15, elbow: 1.55, curl: 0.85, thumb: 0.7 }, spine: -0.05, headPitch: 0.04 },
  jane_lean: { ...seatLegs(0.4), armL: { lift: 0.95, out: 0.0, elbow: 1.5, curl: 0.4, twist: -0.3 }, armR: { lift: 0.9, out: -0.05, elbow: 1.55, curl: 0.4, twist: -0.3 }, spine: 0.3, headPitch: -0.12 },
  jane_tea_stand: { legL: { lift: 0.04, out: 0.08, knee: 0.05 }, legR: { lift: -0.04, out: 0.07, knee: 0.04 }, armL: { lift: 0.6, out: -0.1, elbow: 1.4, curl: 0.4 }, armR: { lift: 0.85, out: -0.12, elbow: 1.6, curl: 0.85, thumb: 0.7 }, spine: 0.02, headPitch: 0.06, headRoll: 0.05 },
  jane_set_chair: { legL: { lift: 0.55, out: 0.1, knee: 0.8 }, legR: { lift: -0.1, out: 0.1, knee: 0.5 }, hipDrop: 0.14, armL: { lift: 0.75, out: 0.15, elbow: 0.5, curl: 0.8 }, armR: { lift: 0.75, out: 0.15, elbow: 0.5, curl: 0.8 }, spine: 0.45, headPitch: 0.1 },
  dex_carry: { legL: { lift: 0.05, out: 0.08, knee: 0.06 }, legR: { lift: -0.05, out: 0.08, knee: 0.05 }, armL: { lift: 0.45, out: -0.2, elbow: 1.35, curl: 0.6 }, armR: { lift: 0.45, out: -0.2, elbow: 1.35, curl: 0.6 }, spine: -0.05, headPitch: 0.02 },
  dex_sit: { ...seatLegs(0.4), armL: { lift: 0.85, out: -0.15, elbow: 1.45, curl: 0.6, twist: -0.3 }, armR: { lift: 0.85, out: -0.15, elbow: 1.45, curl: 0.6, twist: -0.3 }, spine: 0.08, headPitch: 0.0 },
  dex_board: { legL: { lift: 0.06, out: 0.1, knee: 0.06 }, legR: { lift: -0.06, out: 0.1, knee: 0.06 }, armL: { lift: 0.15, out: 0.15, elbow: 0.3, curl: 0.6 }, armR: { lift: 2.1, out: 0.2, elbow: 0.5, curl: 0.4, thumb: 0.5 }, spine: -0.04, headPitch: -0.15 },
  dex_bench: { legL: { lift: 0.08, out: 0.1, knee: 0.1 }, legR: { lift: -0.04, out: 0.1, knee: 0.06 }, armL: { lift: 0.9, out: 0.05, elbow: 1.0, curl: 0.5 }, armR: { lift: 0.95, out: 0.0, elbow: 1.05, curl: 0.7 }, spine: 0.38, headPitch: 0.3 },
  dex_sink: { legL: { lift: 0.05, out: 0.1, knee: 0.08 }, legR: { lift: -0.05, out: 0.1, knee: 0.06 }, armL: { lift: 0.8, out: 0.25, elbow: 0.45, curl: 0.7 }, armR: { lift: 0.8, out: 0.25, elbow: 0.45, curl: 0.7 }, spine: 0.25, headPitch: -0.1 },
  cop_cuffed: { legL: { lift: 0.05, out: 0.08, knee: 0.06 }, legR: { lift: -0.05, out: 0.08, knee: 0.05 }, armL: { lift: -0.55, out: -0.1, elbow: 0.6, curl: 0.8, twist: 0.6 }, armR: { lift: -0.55, out: -0.1, elbow: 0.6, curl: 0.8, twist: 0.6 }, spine: 0.12, headPitch: 0.2 },
  cop_escort: { legL: { lift: 0.25, out: 0.1, knee: 0.3 }, legR: { lift: -0.2, out: 0.1, knee: 0.15 }, armL: { lift: 0.7, out: -0.35, elbow: 0.5, curl: 0.9 }, armR: { lift: 0.2, out: 0.15, elbow: 0.3, curl: 0.6 }, spine: 0.06 },
});
export const poseOf = (name: string): Pose => EXTRA_POSES[name] ?? POSES[name] ?? POSES.stand_idle;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (k: number) => {
  const x = clamp01(k);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
// ---------------------------------------------------------------- procedural walks
const isWalk = (n: string) => n === "walk_a" || n === "walk_b" || n === "cuffed_walk_a" || n === "cuffed_walk_b" || n === "sneak";
export const walkPose = (t: number, cuffed: boolean, sneak = false): Pose => {
  // t in steps (1 step = 16 frames); phase 0..2pi per two steps
  const ph = t * Math.PI;
  const s = Math.sin(ph);
  const c = Math.cos(ph);
  const leg = (sg: number): Leg => {
    const sw = sg * s;
    return { lift: 0.36 * sw, out: 0.03, knee: 0.08 + Math.max(0, sg * c) * 0.7, foot: -0.2 * sw };
  };
  const armSwing = (sg: number): Arm =>
    cuffed ? { lift: -0.5, out: -0.08, elbow: 0.55, curl: 0.8, twist: 0.7 } : { lift: -0.3 * sg * s, out: 0.1, elbow: 0.25 + 0.15 * Math.max(0, -sg * s), curl: 0.4 };
  if (sneak) {
    // crouched sneak: bent knees, shorter swing, arms held forward, head low
    return {
      legL: { ...leg(1), lift: 0.3 * s + 0.25, knee: 0.55 + Math.max(0, c) * 0.5 }, legR: { ...leg(-1), lift: -0.3 * s + 0.25, knee: 0.55 + Math.max(0, -c) * 0.5 },
      armL: { lift: 0.45, out: 0.2, elbow: 0.8, curl: 0.6 }, armR: { lift: 0.5, out: 0.15, elbow: 0.9, curl: 0.7 },
      spine: 0.32, twist: 0.05 * s, headPitch: -0.15, hipDrop: 0.09 + 0.01 * Math.abs(c),
    };
  }
  return {
    legL: leg(1), legR: leg(-1), armL: armSwing(1), armR: armSwing(-1),
    spine: cuffed ? 0.18 : 0.05, twist: 0.06 * s, headPitch: cuffed ? 0.25 : 0.02,
    hipDrop: 0.012 + 0.012 * Math.abs(c), // lowest at contact, highest at passing
  };
};

// ---------------------------------------------------------------- key sampling
export type Key = [number, string, string];
/** Pose at frame f (inside the shot) from storyboard keys, scaled to the shot length. */
export const samplePose = (keys: Key[], f: number, scale: number, walkSteps?: (f: number) => number): Pose => {
  const ks = keys.map(([k, p, e]) => [k * scale, p, e] as [number, string, string]);
  if (ks.some(([, p]) => isWalk(p))) {
    const cuffed = ks.some(([, p]) => p.startsWith("cuffed"));
    const sneak = ks.some(([, p]) => p === "sneak");
    return walkPose(walkSteps ? walkSteps(f) : f / (sneak ? 18 : 16), cuffed, sneak);
  }
  let cur = poseOf(ks[0][1]);
  for (let i = 1; i < ks.length; i++) {
    const [k, p] = ks[i];
    const len = Math.min(14, Math.max(4, k - ks[i - 1][0]));
    const a = k - len;
    if (f >= k) {
      cur = poseOf(p);
      continue;
    }
    if (f > a) {
      const x = (f - a) / len;
      // anticipation: first 25% backs off slightly, then eases in with a tiny overshoot
      const kk = x < 0.25 ? -0.06 * Math.sin((x / 0.25) * Math.PI) : ease((x - 0.25) / 0.75) * 1.04 - 0.04 * Math.max(0, (x - 0.9) / 0.1);
      cur = mixPose(cur, poseOf(p), kk);
    }
    break;
  }
  return cur;
};

/** Idle life layered on any pose: breathing, slow weight shift, tiny head drift. */
export const withLife = (p: Pose, f: number, seed: number, still = false): Pose => {
  const br = 0.5 + 0.5 * Math.sin((f + seed * 17) / 42);
  if (still) return { ...p, breathe: br * 0.4 };
  return {
    ...p,
    breathe: br,
    headYaw: (p.headYaw ?? 0) + Math.sin((f + seed * 31) / 53) * 0.035,
    headPitch: (p.headPitch ?? 0) + Math.sin((f + seed * 11) / 61) * 0.02,
    twist: (p.twist ?? 0) + Math.sin((f + seed * 7) / 70) * 0.015,
  };
};

// ---------------------------------------------------------------- expressions
const num = (e: Expr, k: keyof Expr, d = 0) => (typeof e[k] === "number" ? (e[k] as number) : d);
export const exprOf = (name: string): Expr => EXPRESSIONS[name] ?? (name === "neutral" ? { lidL: 0.3, lidR: 0.3, mouth: "flat" } : name === "seat_stare" ? { lidL: 0.3, lidR: 0.3, mouth: "flat", gaze: [0, 0.4] } : { mouth: "none" });
/** Expression at frame f; numeric fields blend over 4 frames, the mouth switches at the midpoint. */
export const sampleExpr = (keys: Key[], f: number, scale: number): Expr => {
  const ks = keys.filter(([, , e]) => e).map(([k, , e]) => [k * scale, e] as [number, string]);
  if (!ks.length) return {};
  let a = exprOf(ks[0][1]);
  let b = a;
  let x = 1;
  for (let i = 1; i < ks.length; i++) {
    if (f >= ks[i][0]) {
      a = exprOf(ks[i][1]);
      b = a;
      continue;
    }
    if (f > ks[i][0] - 4) {
      b = exprOf(ks[i][1]);
      x = (f - (ks[i][0] - 4)) / 4;
    }
    break;
  }
  if (a === b) return a;
  const mix = (k: keyof Expr, d = 0) => num(a, k, d) + (num(b, k, d) - num(a, k, d)) * x;
  return {
    ...(x < 0.5 ? a : b),
    lidL: mix("lidL"), lidR: mix("lidR"), pupil: mix("pupil", 1), browY: mix("browY"), browAng: mix("browAng"),
  };
};
/** Natural blinks every ~2.5-4 s (never for L: he doesn't blink on screen). */
export const blinkLid = (f: number, seed: number) => {
  const period = 84 + (seed % 5) * 9;
  const d = (f + seed * 23) % period;
  if (d < 2) return d / 2;
  if (d < 4) return 1;
  if (d < 7) return 1 - (d - 4) / 3;
  return 0;
};

// ---- EP55 "Could Batman Survive the Death Note?"
const trayArm: Arm = { lift: 0.28, out: 0.2, elbow: 1.42, curl: 0.3, thumb: 0.5, twist: -0.9 };
Object.assign(EXTRA_POSES, {
  // Alfred: ramrod straight; the tray carried level on both palms; pouring; the landline at his ear; faltering
  alf_stand: { legL: { lift: 0.0, out: 0.05, knee: 0.02 }, legR: { lift: 0.0, out: 0.05, knee: 0.02 }, armL: { lift: 0.04, out: 0.08, elbow: 0.25, curl: 0.45, thumb: 0.3 }, armR: { lift: 0.04, out: 0.08, elbow: 0.25, curl: 0.45, thumb: 0.3 }, spine: -0.04, headPitch: -0.03 },
  alf_tray: { legL: { lift: 0.0, out: 0.05, knee: 0.02 }, legR: { lift: 0.0, out: 0.05, knee: 0.02 }, armL: trayArm, armR: trayArm, spine: -0.03, headPitch: 0.04 },
  alf_pour: { ...standLegs, armL: trayArm, armR: { lift: 0.95, out: 0.2, elbow: 0.75, curl: 0.85, thumb: 0.7, twist: 0.35 }, spine: 0.14, headPitch: 0.3, headRoll: 0.04 },
  alf_phone: { legL: { lift: 0.0, out: 0.05, knee: 0.02 }, legR: { lift: 0.0, out: 0.05, knee: 0.02 }, armL: { lift: 0.08, out: 0.1, elbow: 0.3, curl: 0.5 }, armR: { lift: 0.62, out: -0.08, elbow: 1.85, curl: 0.6, twist: -0.5, thumb: 0.7 }, spine: -0.02, headPitch: 0.04, headRoll: -0.1 },
  alf_falter: { legL: { lift: 0.12, out: 0.08, knee: 0.3 }, legR: { lift: 0.02, out: 0.08, knee: 0.22 }, armL: { lift: 0.62, out: 0.3, elbow: 0.4, curl: 0.5 }, armR: handOnChest, spine: 0.24, headPitch: 0.2, hipDrop: 0.04 },
  // lying in the sickbed (the episode lays the body back): arms on the blanket
  lie_bed: { legL: { lift: 0.04, out: 0.04, knee: 0.06 }, legR: { lift: 0.04, out: 0.04, knee: 0.06 }, armL: { lift: 0.12, out: 0.18, elbow: 0.5, curl: 0.4 }, armR: { lift: 0.3, out: 0.05, elbow: 1.1, curl: 0.45, twist: -0.3 }, headPitch: -0.08, headRoll: 0.12 },
  // held in Batman's arms (the episode reclines him): knees folded over an arm, one arm hanging, head rolled back
  alf_limp: { legL: { lift: 1.1, out: 0.06, knee: 1.25 }, legR: { lift: 0.95, out: 0.06, knee: 1.1 }, armL: { lift: 0.0, out: 0.3, elbow: 0.12, curl: 0.3 }, armR: { lift: 0.9, out: -0.3, elbow: 1.55, curl: 0.55, twist: -0.3 }, spine: -0.1, headPitch: -0.1, headRoll: 0.3, hipDrop: 0.05 },
  // Batman: kneeling with Alfred across his arms; watching (arms folded); hands on the console; smashing a phone
  bat_hold: { legL: { lift: 1.15, out: 0.18, knee: 2.05, foot: 0.25 }, legR: { lift: 0.3, out: 0.16, knee: 2.15, foot: -0.3 }, hipDrop: 0.56, armL: { lift: 0.95, out: 0.12, elbow: 1.35, curl: 0.6 }, armR: { lift: 0.75, out: 0.05, elbow: 0.95, curl: 0.7 }, spine: 0.38, headPitch: 0.5 },
  bat_watch: { legL: { lift: 0.03, out: 0.12, knee: 0.05 }, legR: { lift: -0.03, out: 0.11, knee: 0.04 }, armL: { lift: 0.95, out: -0.5, elbow: 1.8, curl: 0.85, twist: -0.45 }, armR: { lift: 1.05, out: -0.5, elbow: 1.75, curl: 0.85, twist: -0.45 }, spine: 0.02, headPitch: 0.06 },
  bat_console: { legL: { lift: 0.08, out: 0.13, knee: 0.1 }, legR: { lift: -0.06, out: 0.12, knee: 0.06 }, armL: { lift: 0.85, out: 0.14, elbow: 0.35, curl: 0.3 }, armR: { lift: 0.85, out: 0.14, elbow: 0.35, curl: 0.3 }, spine: 0.32, headPitch: -0.2 },
  bat_smash_up: { legL: { lift: 0.2, out: 0.14, knee: 0.3 }, legR: { lift: -0.12, out: 0.12, knee: 0.2 }, armL: { lift: 0.5, out: 0.3, elbow: 0.6, curl: 0.8 }, armR: { lift: 2.6, out: 0.2, elbow: 0.7, curl: 1.0, thumb: 0.9 }, spine: -0.1, twist: 0.2, headPitch: 0.1 },
  bat_smash_down: { legL: { lift: 0.3, out: 0.14, knee: 0.45 }, legR: { lift: -0.18, out: 0.12, knee: 0.3 }, armL: { lift: 0.5, out: 0.3, elbow: 0.6, curl: 0.8 }, armR: { lift: 0.75, out: 0.1, elbow: 0.15, curl: 1.0, thumb: 0.9 }, spine: 0.4, twist: -0.15, headPitch: 0.35, hipDrop: 0.05 },
  // Light: writing, listening on the phone (sitting), leaning back with the pen
  light_write: { ...seatLegs(0.4), armL: { lift: 0.75, out: 0.0, elbow: 1.1, curl: 0.5, twist: -0.35 }, armR: { lift: 0.82, out: -0.06, elbow: 1.2, curl: 0.85, thumb: 0.8, twist: -0.3 }, spine: 0.22, headPitch: 0.38 },
  light_phone: { ...seatLegs(0.43), armL: { lift: 0.75, out: 0.0, elbow: 1.1, curl: 0.5, twist: -0.35 }, armR: { lift: 0.62, out: -0.08, elbow: 1.75, curl: 0.6, twist: -0.5, thumb: 0.7 }, spine: 0.06, headPitch: 0.1, headRoll: -0.12 },
  // Bruce at the gala: one hand in the pocket, the other holding a glass at the chest
  bruce_gala: { ...standLegs, armL: pocket, armR: { lift: 0.55, out: -0.1, elbow: 1.55, curl: 0.8, thumb: 0.6, twist: -0.3 }, spine: -0.02, headPitch: -0.02 },
  doc_fold: { ...standLegs, armL: { lift: 0.95, out: -0.5, elbow: 1.8, curl: 0.85, twist: -0.45 }, armR: { lift: 1.05, out: -0.5, elbow: 1.75, curl: 0.85, twist: -0.45 }, spine: 0.05, headPitch: 0.2 },
  doc_check: { ...standLegs, armL: { lift: 0.6, out: -0.05, elbow: 1.5, curl: 0.5, twist: -0.4 }, armR: { lift: 0.7, out: 0.0, elbow: 1.3, curl: 0.85, thumb: 0.7 }, spine: 0.18, headPitch: 0.35 },
  // the man on strings: hung from the wrists, feet dangling, head lolling
  puppet_hang: { legL: { lift: 0.08, out: 0.06, knee: 0.25, foot: -0.6 }, legR: { lift: -0.02, out: 0.06, knee: 0.3, foot: -0.6 }, armL: { lift: 1.0, out: 0.75, elbow: 0.7, curl: 0.3 }, armR: { lift: 1.0, out: 0.75, elbow: 0.7, curl: 0.3 }, spine: 0.15, headPitch: 0.5, headRoll: 0.15 },
});

// ---- EP56 "Could L Catch Johan Without Becoming His Pawn?"
const crouchL = { legL: { lift: 2.3, out: 0.16, knee: 2.55, foot: 0.25 }, legR: { lift: 2.3, out: 0.16, knee: 2.55, foot: 0.25 }, hipDrop: 0.21 };
Object.assign(EXTRA_POSES, {
  // L crouched ON the chair: thumb at the lips (the thinking pose); holding a sugar cube up to the light; typing
  l_thumb: { ...crouchL, armL: { lift: 0.95, out: 0.05, elbow: 0.75, curl: 0.5 }, armR: { lift: 1.08, out: -0.14, elbow: 2.3, curl: 0.7, thumb: 0.05, twist: -0.35 }, spine: 0.4, headPitch: -0.24, headRoll: 0.06 },
  l_cube: { ...crouchL, armL: { lift: 0.95, out: 0.05, elbow: 0.75, curl: 0.5 }, armR: { lift: 1.45, out: 0.05, elbow: 1.55, curl: 0.4, twist: -0.25 }, spine: 0.36, headPitch: -0.38 },
  l_type: { ...crouchL, armL: { lift: 1.2, out: 0.0, elbow: 0.6, curl: 0.25 }, armR: { lift: 1.2, out: 0.0, elbow: 0.6, curl: 0.25 }, spine: 0.48, headPitch: -0.28 },
  // L standing: hunched, hands in his pockets, head pushed forward; holding the open file at his chest
  l_hunch: { legL: { lift: 0.08, out: 0.1, knee: 0.18 }, legR: { lift: -0.02, out: 0.1, knee: 0.14 }, armL: { lift: -0.1, out: 0.18, elbow: 0.5, curl: 0.85, thumb: 0.5, twist: 0.3 }, armR: { lift: -0.1, out: 0.18, elbow: 0.5, curl: 0.85, thumb: 0.5, twist: 0.3 }, spine: 0.36, headPitch: -0.3 },
  l_file: { legL: { lift: 0.08, out: 0.1, knee: 0.18 }, legR: { lift: -0.02, out: 0.1, knee: 0.14 }, armL: { lift: 0.82, out: 0.0, elbow: 1.3, curl: 0.25, twist: -0.75 }, armR: { lift: 0.86, out: 0.04, elbow: 1.25, curl: 0.3, twist: -0.55 }, spine: 0.3, headPitch: 0.22 },
  // Johan: upright, unhurried; the explaining hand raised palm-up; seated straight in the chair, hands on his thighs
  johan_stand: { legL: { lift: 0.0, out: 0.06, knee: 0.02 }, legR: { lift: 0.0, out: 0.06, knee: 0.02 }, armL: { lift: 0.05, out: 0.08, elbow: 0.2, curl: 0.3 }, armR: { lift: 0.05, out: 0.08, elbow: 0.2, curl: 0.3 }, spine: -0.03, headPitch: -0.02 },
  johan_explain: { legL: { lift: 0.0, out: 0.06, knee: 0.02 }, legR: { lift: 0.0, out: 0.06, knee: 0.02 }, armL: { lift: 0.05, out: 0.08, elbow: 0.2, curl: 0.3 }, armR: { lift: 0.62, out: 0.12, elbow: 1.35, curl: 0.15, twist: 0.65 }, spine: -0.02, headPitch: 0.02, headRoll: 0.05 },
  johan_read: { legL: { lift: 0.0, out: 0.06, knee: 0.02 }, legR: { lift: 0.0, out: 0.06, knee: 0.02 }, armL: { lift: 0.55, out: -0.05, elbow: 1.5, curl: 0.4, twist: -0.4 }, armR: { lift: 0.6, out: -0.05, elbow: 1.45, curl: 0.4, twist: -0.4 }, spine: 0.06, headPitch: 0.3 },
  johan_sit: { ...seatLegs(0.4), armL: { lift: 0.38, out: 0.04, elbow: 0.95, curl: 0.3, twist: -0.1 }, armR: { lift: 0.38, out: 0.04, elbow: 0.95, curl: 0.3, twist: -0.1 }, spine: -0.04, headPitch: -0.04 },
  johan_sit_open: { ...seatLegs(0.4), armL: { lift: 0.38, out: 0.04, elbow: 0.95, curl: 0.3, twist: -0.1 }, armR: { lift: 0.62, out: 0.12, elbow: 1.3, curl: 0.15, twist: 0.6 }, spine: -0.04, headPitch: -0.04 },
  // the smiling men: a knife held loose at the side; reaching for the knife block; balanced on a bridge rail
  vic_knife: { legL: { lift: 0.0, out: 0.07, knee: 0.04 }, legR: { lift: 0.0, out: 0.07, knee: 0.04 }, armL: { lift: 0.04, out: 0.1, elbow: 0.25, curl: 0.4 }, armR: { lift: 0.08, out: 0.12, elbow: 0.3, curl: 0.75, thumb: 0.7 }, spine: 0.0, headPitch: -0.06, headRoll: 0.08 },
  vic_reach: { legL: { lift: 0.05, out: 0.07, knee: 0.06 }, legR: { lift: -0.02, out: 0.07, knee: 0.04 }, armL: { lift: 0.04, out: 0.1, elbow: 0.25, curl: 0.4 }, armR: { lift: 0.95, out: -0.02, elbow: 0.75, curl: 0.15, twist: -0.3 }, spine: 0.18, headPitch: 0.15 },
  // the hand closed on the knife at the block, lifting it out (the blade slides free)
  vic_reach_grip: { legL: { lift: 0.05, out: 0.07, knee: 0.06 }, legR: { lift: -0.02, out: 0.07, knee: 0.04 }, armL: { lift: 0.04, out: 0.1, elbow: 0.25, curl: 0.4 }, armR: { lift: 1.08, out: -0.02, elbow: 0.62, curl: 0.85, twist: -0.3 }, spine: 0.14, headPitch: 0.12 },
  vic_rail: { legL: { lift: 0.0, out: 0.06, knee: 0.03 }, legR: { lift: 0.0, out: 0.06, knee: 0.03 }, armL: { lift: 0.25, out: 0.55, elbow: 0.25, curl: 0.3 }, armR: { lift: 0.25, out: 0.55, elbow: 0.25, curl: 0.3 }, spine: -0.05, headPitch: -0.2 },
  vic_wade: { legL: { lift: 0.0, out: 0.07, knee: 0.05 }, legR: { lift: 0.0, out: 0.07, knee: 0.05 }, armL: { lift: 0.15, out: 0.25, elbow: 0.3, curl: 0.3 }, armR: { lift: 0.15, out: 0.25, elbow: 0.3, curl: 0.3 }, spine: 0.04, headPitch: -0.15 },
});

// ---- EP57 "Could Daredevil Survive SCP-096?"
const coverArms = { armL: { lift: 1.62, out: -0.2, elbow: 2.3, curl: 0.25, twist: -0.55 }, armR: { lift: 1.62, out: -0.2, elbow: 2.3, curl: 0.25, twist: -0.55 } };
Object.assign(EXTRA_POSES, {
  // SCP-096: crouched facing the wall, long hands over its face; standing hunched, still covering; sitting rocking;
  // the sprint (arms trailing low, head down); the scream (arms flung wide, head thrown back); a claw raking the floor
  scp_crouch: { legL: { lift: 1.9, out: 0.2, knee: 2.35, foot: 0.3 }, legR: { lift: 1.85, out: 0.2, knee: 2.35, foot: 0.3 }, hipDrop: 0.62, ...coverArms, spine: 0.7, headPitch: 0.6 },
  scp_stand: { legL: { lift: 0.04, out: 0.08, knee: 0.12 }, legR: { lift: -0.02, out: 0.08, knee: 0.1 }, ...coverArms, spine: 0.42, headPitch: 0.62 },
  scp_sit: { legL: { lift: 1.55, out: 0.25, knee: 2.2, foot: 0.2 }, legR: { lift: 1.5, out: 0.25, knee: 2.2, foot: 0.2 }, hipDrop: 0.78, ...coverArms, spine: 0.55, headPitch: 0.62 },
  scp_sprint: { legL: { lift: 0.3, out: 0.08, knee: 0.5 }, legR: { lift: -0.2, out: 0.08, knee: 0.3 }, armL: { lift: -0.5, out: 0.22, elbow: 0.25, curl: 0.35 }, armR: { lift: -0.5, out: 0.22, elbow: 0.25, curl: 0.35 }, spine: 0.62, headPitch: 0.45 },
  scp_scream: { legL: { lift: 0.1, out: 0.16, knee: 0.25 }, legR: { lift: -0.06, out: 0.16, knee: 0.2 }, armL: { lift: 0.55, out: 1.05, elbow: 0.35, curl: 0.15 }, armR: { lift: 0.55, out: 1.05, elbow: 0.35, curl: 0.15 }, spine: -0.18, headPitch: -0.55 },
  scp_claw: { legL: { lift: 1.9, out: 0.2, knee: 2.35, foot: 0.3 }, legR: { lift: 1.85, out: 0.2, knee: 2.35, foot: 0.3 }, hipDrop: 0.62, armL: coverArms.armL, armR: { lift: 0.55, out: 0.1, elbow: 0.35, curl: 0.7 }, spine: 0.8, headPitch: 0.25 },
  // Daredevil: ready stance; walking tall; fingertips reading the wall; listening (head cocked, weight low)
  dd_stand: { legL: { lift: 0.06, out: 0.13, knee: 0.08 }, legR: { lift: -0.04, out: 0.12, knee: 0.06 }, armL: { lift: 0.12, out: 0.14, elbow: 0.35, curl: 0.55 }, armR: { lift: 0.12, out: 0.14, elbow: 0.35, curl: 0.55 }, spine: 0.04, headPitch: -0.02 },
  dd_feel: { legL: { lift: 0.06, out: 0.13, knee: 0.08 }, legR: { lift: -0.04, out: 0.12, knee: 0.06 }, armL: { lift: 0.12, out: 0.14, elbow: 0.35, curl: 0.55 }, armR: { lift: 0.75, out: 0.85, elbow: 0.35, curl: 0.2, twist: 0.4 }, spine: 0.05, headPitch: 0.05, headYaw: -0.25, headRoll: -0.12 },
  dd_listen: { legL: { lift: 0.3, out: 0.16, knee: 0.45 }, legR: { lift: -0.12, out: 0.15, knee: 0.35 }, hipDrop: 0.06, armL: { lift: 0.45, out: 0.3, elbow: 0.6, curl: 0.3 }, armR: { lift: 0.45, out: 0.3, elbow: 0.6, curl: 0.3 }, spine: 0.2, headPitch: 0.05, headRoll: 0.28, headYaw: 0.2 },
  // MTF soldiers: rifle up; cowering with the rifle low, face turned away, eyes shut
  mtf_aim: { legL: { lift: 0.2, out: 0.1, knee: 0.25 }, legR: { lift: -0.15, out: 0.1, knee: 0.15 }, armL: { lift: 1.35, out: -0.25, elbow: 0.35, curl: 0.8 }, armR: { lift: 1.5, out: -0.1, elbow: 0.05, curl: 0.9, thumb: 0.8 }, spine: 0.05, headPitch: 0.05 },
  mtf_cower: { legL: { lift: 0.25, out: 0.12, knee: 0.45 }, legR: { lift: -0.05, out: 0.12, knee: 0.35 }, hipDrop: 0.06, armL: { lift: 0.75, out: -0.2, elbow: 1.3, curl: 0.85 }, armR: { lift: 0.55, out: -0.1, elbow: 1.1, curl: 0.9, thumb: 0.8 }, spine: 0.38, headPitch: 0.4, headYaw: 0.55 },
  hold_photo: { legL: { lift: 0.0, out: 0.07, knee: 0.04 }, legR: { lift: 0.0, out: 0.07, knee: 0.04 }, armL: { lift: 0.05, out: 0.1, elbow: 0.25, curl: 0.4 }, armR: { lift: 0.85, out: -0.08, elbow: 1.35, curl: 0.5, twist: -0.5 }, spine: 0.12, headPitch: 0.35 },
});

// ---- EP58 "Could Columbo Catch Hannibal Without Ever Meeting Him?"
const colStandArms = { armL: { lift: 0.1, out: 0.12, elbow: 0.35, curl: 0.45 }, armR: { lift: 0.55, out: 0.06, elbow: 1.55, curl: 0.5, twist: -0.4 } };
Object.assign(EXTRA_POSES, {
  // Columbo: hunched, the cigar hand up by the chest; thinking (fingers to the forehead); the cigar point; reading a
  // letter; hands in the raincoat pockets in the rain; holding a door; writing at his desk
  col_stand: { legL: { lift: 0.05, out: 0.09, knee: 0.1 }, legR: { lift: -0.03, out: 0.08, knee: 0.08 }, ...colStandArms, spine: 0.14, headPitch: -0.02, headRoll: 0.04 },
  col_think: { legL: { lift: 0.05, out: 0.09, knee: 0.1 }, legR: { lift: -0.03, out: 0.08, knee: 0.08 }, armL: { lift: 1.25, out: -0.15, elbow: 2.45, curl: 0.4, twist: -0.3 }, armR: colStandArms.armR, spine: 0.12, headPitch: 0.08, headRoll: -0.08 },
  col_point: { legL: { lift: 0.08, out: 0.09, knee: 0.12 }, legR: { lift: -0.05, out: 0.08, knee: 0.08 }, armL: { lift: 0.1, out: 0.12, elbow: 0.35, curl: 0.45 }, armR: { lift: 1.15, out: 0.0, elbow: 0.75, curl: 0.55, twist: -0.2 }, spine: 0.08, headPitch: -0.04 },
  col_read: { legL: { lift: 0.04, out: 0.09, knee: 0.1 }, legR: { lift: -0.03, out: 0.08, knee: 0.08 }, armL: { lift: 0.75, out: -0.12, elbow: 1.5, curl: 0.5, twist: -0.4 }, armR: { lift: 0.8, out: -0.1, elbow: 1.45, curl: 0.5, twist: -0.35 }, spine: 0.16, headPitch: 0.35 },
  col_rain: { legL: { lift: 0.02, out: 0.08, knee: 0.06 }, legR: { lift: 0.0, out: 0.08, knee: 0.05 }, armL: { lift: 0.18, out: 0.18, elbow: 0.75, curl: 0.8, twist: 0.3 }, armR: { lift: 0.18, out: 0.18, elbow: 0.75, curl: 0.8, twist: 0.3 }, spine: 0.18, headPitch: 0.12 },
  col_door: { legL: { lift: 0.1, out: 0.09, knee: 0.14 }, legR: { lift: -0.06, out: 0.08, knee: 0.1 }, armL: { lift: 0.9, out: 0.35, elbow: 0.5, curl: 0.7 }, armR: colStandArms.armR, spine: 0.1, headPitch: 0.0 },
  col_desk: { ...seatLegs(0.4), armL: { lift: 0.75, out: 0.0, elbow: 1.15, curl: 0.45, twist: -0.35 }, armR: { lift: 0.9, out: -0.08, elbow: 1.5, curl: 0.5, twist: -0.4 }, spine: 0.22, headPitch: 0.42 },
  // Hannibal: the host standing (hands clasped low), pouring, plating; seated at the head of the table, fingers
  // steepled; writing a reply; reading a letter; seated in the cell, hands folded
  han_stand: { legL: { lift: 0.0, out: 0.06, knee: 0.02 }, legR: { lift: 0.0, out: 0.06, knee: 0.02 }, armL: { lift: 0.25, out: -0.15, elbow: 0.9, curl: 0.4, twist: -0.6 }, armR: { lift: 0.25, out: -0.15, elbow: 0.95, curl: 0.4, twist: -0.6 }, spine: -0.04, headPitch: -0.03 },
  han_toast: { legL: { lift: 0.0, out: 0.06, knee: 0.02 }, legR: { lift: 0.0, out: 0.06, knee: 0.02 }, armL: { lift: 0.25, out: -0.15, elbow: 0.9, curl: 0.4, twist: -0.6 }, armR: { lift: 1.5, out: 0.08, elbow: 1.05, curl: 0.55, twist: -0.3 }, spine: -0.06, headPitch: -0.08 },
  han_pour: { legL: { lift: 0.04, out: 0.06, knee: 0.05 }, legR: { lift: -0.02, out: 0.06, knee: 0.04 }, armL: { lift: 0.3, out: -0.1, elbow: 1.2, curl: 0.4, twist: -0.6 }, armR: { lift: 0.95, out: 0.0, elbow: 0.85, curl: 0.6, twist: -0.6 }, spine: 0.18, headPitch: 0.3 },
  han_plate: { legL: { lift: 0.04, out: 0.06, knee: 0.05 }, legR: { lift: -0.02, out: 0.06, knee: 0.04 }, armL: { lift: 0.7, out: -0.05, elbow: 1.0, curl: 0.5, twist: -0.3 }, armR: { lift: 0.75, out: -0.05, elbow: 1.05, curl: 0.6, twist: -0.3 }, spine: 0.3, headPitch: 0.45 },
  han_sit: { ...seatLegs(0.4), armL: { lift: 0.62, out: -0.1, elbow: 1.55, curl: 0.15, twist: -0.6 }, armR: { lift: 0.62, out: -0.1, elbow: 1.55, curl: 0.15, twist: -0.6 }, spine: -0.06, headPitch: 0.02 },
  han_write: { ...seatLegs(0.4), armL: { lift: 0.72, out: 0.0, elbow: 1.1, curl: 0.3, twist: -0.35 }, armR: { lift: 0.8, out: -0.06, elbow: 1.2, curl: 0.6, twist: -0.3 }, spine: 0.16, headPitch: 0.36 },
  han_readletter: { ...seatLegs(0.4), armL: { lift: 0.4, out: 0.05, elbow: 1.0, curl: 0.4 }, armR: { lift: 0.85, out: -0.1, elbow: 1.5, curl: 0.5, twist: -0.4 }, spine: -0.02, headPitch: 0.3 },
  han_cell: { ...seatLegs(0.42), armL: { lift: 0.35, out: -0.12, elbow: 1.2, curl: 0.35, twist: -0.7 }, armR: { lift: 0.35, out: -0.12, elbow: 1.2, curl: 0.35, twist: -0.7 }, spine: -0.08, headPitch: -0.02 },
  // the guests: seated at the table, raising a glass, eating, laughing back; standing at their front door, talking
  guest_sit: { ...seatLegs(0.4), armL: { lift: 0.62, out: 0.02, elbow: 1.15, curl: 0.4, twist: -0.25 }, armR: { lift: 0.62, out: 0.02, elbow: 1.15, curl: 0.4, twist: -0.25 }, spine: 0.06, headPitch: 0.04 },
  guest_toast: { ...seatLegs(0.4), armL: { lift: 0.6, out: 0.02, elbow: 1.15, curl: 0.4, twist: -0.25 }, armR: { lift: 1.45, out: 0.05, elbow: 1.0, curl: 0.55, twist: -0.3 }, spine: -0.04, headPitch: -0.1 },
  guest_eat: { ...seatLegs(0.4), armL: { lift: 0.6, out: 0.02, elbow: 1.15, curl: 0.5, twist: -0.25 }, armR: { lift: 0.95, out: -0.15, elbow: 2.0, curl: 0.6, twist: -0.4 }, spine: 0.14, headPitch: 0.12 },
  guest_laugh: { ...seatLegs(0.4), armL: { lift: 0.55, out: 0.05, elbow: 1.0, curl: 0.4 }, armR: { lift: 0.75, out: 0.1, elbow: 1.3, curl: 0.3 }, spine: -0.16, headPitch: -0.18 },
  guest_door: { legL: { lift: 0.03, out: 0.07, knee: 0.04 }, legR: { lift: -0.02, out: 0.07, knee: 0.03 }, armL: { lift: 0.2, out: 0.05, elbow: 0.6, curl: 0.35 }, armR: { lift: 0.55, out: 0.12, elbow: 1.25, curl: 0.2, twist: 0.4 }, spine: 0.02, headPitch: 0.04 },
  cop_stand: { legL: { lift: 0.0, out: 0.1, knee: 0.04 }, legR: { lift: 0.0, out: 0.1, knee: 0.04 }, armL: { lift: 0.08, out: 0.12, elbow: 0.25, curl: 0.6 }, armR: { lift: 0.08, out: 0.12, elbow: 0.25, curl: 0.6 }, spine: 0.0, headPitch: 0.0 },
});

// ---- EP59 "Could Light Win Without Losing His Humanity?"
Object.assign(EXTRA_POSES, {
  // Light: standing with the notebook held at the chest; watching (arms folded, chin up); on his knees, one hand reaching
  light_hold: { legL: { lift: 0.02, out: 0.07, knee: 0.04 }, legR: { lift: -0.02, out: 0.07, knee: 0.03 }, armL: { lift: 0.62, out: -0.2, elbow: 1.55, curl: 0.5, twist: -0.6 }, armR: { lift: 0.1, out: 0.1, elbow: 0.3, curl: 0.4 }, spine: 0.0, headPitch: 0.05 },
  light_watch: { legL: { lift: 0.0, out: 0.08, knee: 0.03 }, legR: { lift: 0.0, out: 0.08, knee: 0.03 }, armL: { lift: 0.55, out: -0.3, elbow: 2.0, curl: 0.5, twist: -0.8 }, armR: { lift: 0.5, out: -0.32, elbow: 2.05, curl: 0.5, twist: -0.8 }, spine: -0.04, headPitch: -0.06 },
  light_kneel: { legL: { lift: 1.45, out: 0.12, knee: 2.5, foot: 0.4 }, legR: { lift: 0.2, out: 0.12, knee: 2.35, foot: 0.4 }, hipDrop: 0.52, armL: { lift: 0.3, out: 0.1, elbow: 0.6, curl: 0.6 }, armR: { lift: 1.25, out: 0.0, elbow: 0.25, curl: 0.25 }, spine: 0.25, headPitch: -0.2 },
  // Ryuk: hunched over the notebook, writing
  ryuk_write: { legL: { lift: 0.05, out: 0.12, knee: 0.15 }, legR: { lift: -0.05, out: 0.12, knee: 0.12 }, armL: { lift: 0.75, out: -0.1, elbow: 1.45, curl: 0.5, twist: -0.5 }, armR: { lift: 0.82, out: -0.08, elbow: 1.5, curl: 0.7, twist: -0.4 }, spine: 0.45, headPitch: 0.4 },
  // Misa: standing, hands clasped, devoted; signing the page standing (notebook in the left hand, pen in the right)
  // the TV challenger: seated at the news desk, then the heart attack (slumped over the desk)
  anchor_slump: { legL: { lift: 1.45, out: 0.12, knee: 1.5 }, legR: { lift: 1.45, out: 0.12, knee: 1.5 }, hipDrop: 0.42, armL: { lift: 0.9, out: 0.1, elbow: 0.6, curl: 0.6 }, armR: { lift: 0.75, out: -0.15, elbow: 1.9, curl: 0.95, twist: -0.4 }, spine: 0.85, headPitch: 0.5, headRoll: 0.25 },
  misa_stand: { legL: { lift: 0.0, out: 0.05, knee: 0.03 }, legR: { lift: 0.0, out: 0.05, knee: 0.06 }, armL: { lift: 0.3, out: -0.2, elbow: 1.2, curl: 0.4, twist: -0.6 }, armR: { lift: 0.3, out: -0.2, elbow: 1.25, curl: 0.4, twist: -0.6 }, spine: 0.04, headPitch: 0.06, headRoll: 0.1 },
  misa_sign: { legL: { lift: 0.0, out: 0.05, knee: 0.03 }, legR: { lift: 0.0, out: 0.05, knee: 0.06 }, armL: { lift: 0.75, out: -0.15, elbow: 1.5, curl: 0.5, twist: -0.6 }, armR: { lift: 0.8, out: -0.1, elbow: 1.45, curl: 0.7, twist: -0.4 }, spine: 0.15, headPitch: 0.35 },
});


// ---- EP60 "Spider-Man's Deal With the Devil"
const stand60 = { legL: { lift: 0.02, out: 0.08, knee: 0.05 }, legR: { lift: -0.02, out: 0.08, knee: 0.04 } };
Object.assign(EXTRA_POSES, {
  // Peter at the bedside: hunched on the visitor's chair, his right hand reaching forward to hold May's; bowed over his
  // clasped hands; standing slumped; the phone at his ear; pleading with both open hands
  peter_sit_hold: { ...seatLegs(0.4), armL: { lift: 0.3, out: 0.04, elbow: 0.85, curl: 0.45, twist: -0.3 }, armR: { lift: 1.35, out: -0.04, elbow: 0.35, curl: 0.35, twist: -0.2 }, spine: 0.3, headPitch: 0.3 },
  // his trembling hand pulled back onto his own knee (where Mary Jane's hand finds it: checked with FK)
  peter_sit_knee: { ...seatLegs(0.4), armL: { lift: 0.3, out: 0.04, elbow: 0.85, curl: 0.45, twist: -0.3 }, armR: { lift: 0.75, out: -0.05, elbow: 1.0, curl: 0.45, twist: -0.3 }, spine: 0.3, headPitch: 0.3 },
  peter_sit_bow: { ...seatLegs(0.4), armL: { lift: 0.95, out: -0.16, elbow: 2.05, curl: 0.7, twist: -0.55 }, armR: { lift: 0.95, out: -0.16, elbow: 2.05, curl: 0.7, twist: -0.55 }, spine: 0.52, headPitch: 0.42 },
  peter_stand: { ...stand60, armL: { lift: 0.06, out: 0.1, elbow: 0.22, curl: 0.5 }, armR: { lift: 0.06, out: 0.1, elbow: 0.22, curl: 0.5 }, spine: 0.08, headPitch: 0.14 },
  peter_phone: { ...stand60, armL: { lift: 0.1, out: 0.12, elbow: 0.3, curl: 0.55 }, armR: { lift: 0.62, out: -0.06, elbow: 2.35, curl: 0.6, twist: -0.6, thumb: 0.7 }, spine: 0.1, headPitch: 0.12, headRoll: -0.1 },
  peter_beg: { ...stand60, armL: { lift: 0.85, out: -0.08, elbow: 0.95, curl: 0.2, twist: 0.4 }, armR: { lift: 0.85, out: -0.08, elbow: 0.95, curl: 0.2, twist: 0.4 }, spine: 0.12, headPitch: -0.04 },
  // Spider-Man on the roof, the mask hanging from his right hand; the hand raised to the face holding the ring
  spidey_mask: { ...stand60, armL: { lift: 0.08, out: 0.14, elbow: 0.3, curl: 0.6 }, armR: { lift: 0.18, out: 0.12, elbow: 0.4, curl: 0.75 }, spine: 0.06, headPitch: 0.3 },
  spidey_ring: { ...stand60, armL: { lift: 0.08, out: 0.14, elbow: 0.3, curl: 0.6 }, armR: { lift: 1.05, out: -0.12, elbow: 1.7, curl: 0.55, twist: -0.35, thumb: 0.8 }, spine: 0.1, headPitch: 0.35 },
  // the couple: hands joined at the wedding (both hands forward); the embrace (arms round each other)
  wed_hold: { ...stand60, armL: { lift: 0.62, out: -0.06, elbow: 0.7, curl: 0.5, twist: -0.3 }, armR: { lift: 0.62, out: -0.06, elbow: 0.7, curl: 0.5, twist: -0.3 }, spine: 0.04, headPitch: -0.02 },
  hug: { ...stand60, armL: { lift: 1.15, out: 0.22, elbow: 1.55, curl: 0.5, twist: -0.9 }, armR: { lift: 1.1, out: 0.24, elbow: 1.5, curl: 0.5, twist: -0.9 }, spine: 0.06, headPitch: 0.05, headRoll: 0.18 },
  // Mary Jane: standing calm; reaching down for Peter's hand (beside the chair)
  mj_stand: { ...stand60, armL: { lift: 0.28, out: -0.2, elbow: 1.15, curl: 0.4, twist: -0.6 }, armR: { lift: 0.28, out: -0.2, elbow: 1.2, curl: 0.4, twist: -0.6 }, spine: 0.02, headPitch: 0.04, headRoll: 0.06 },
  mj_reach: { ...stand60, armL: { lift: 0.2, out: 0.06, elbow: 0.6, curl: 0.4 }, armR: { lift: 1.0, out: -0.08, elbow: 0.4, curl: 0.35, twist: -0.2 }, spine: 0.68, headPitch: 0.0, headRoll: 0.08 },
  // Aunt May lying in the bed, arms resting flat along her sides (lying: "lift" would point the arm at the ceiling)
  lie_may: { legL: { lift: 0.03, out: 0.04, knee: 0.05 }, legR: { lift: 0.03, out: 0.04, knee: 0.05 }, armL: { lift: -0.02, out: 0.3, elbow: 0.12, curl: 0.35 }, armR: { lift: -0.02, out: 0.12, elbow: 0.12, curl: 0.35 }, headPitch: -0.06, headRoll: 0.14 },
  // Aunt May sitting up in the bed (legs straight under the blanket, back on the pillows), the tea in both hands
  may_tea: { legL: { lift: 1.55, out: 0.06, knee: 0.04 }, legR: { lift: 1.55, out: 0.06, knee: 0.04 }, hipDrop: 0.42, armL: { lift: 0.62, out: -0.22, elbow: 1.62, curl: 0.5, twist: -0.4 }, armR: { lift: 0.66, out: -0.2, elbow: 1.55, curl: 0.7, twist: -0.4 }, spine: -0.16, headPitch: 0.02 },
  // Mephisto: upright, hands loosely clasped at the waist; one hand offered palm up (the pen for a signature); the palm
  // lower, the ring resting in it
  meph_stand: { legL: { lift: 0.0, out: 0.07, knee: 0.02 }, legR: { lift: 0.0, out: 0.07, knee: 0.02 }, armL: { lift: 0.32, out: -0.24, elbow: 1.28, curl: 0.4, twist: -0.6 }, armR: { lift: 0.32, out: -0.24, elbow: 1.3, curl: 0.4, twist: -0.6 }, spine: -0.05, headPitch: -0.04, headRoll: 0.06 },
  meph_offer: { legL: { lift: 0.04, out: 0.07, knee: 0.04 }, legR: { lift: -0.02, out: 0.07, knee: 0.02 }, armL: { lift: 0.3, out: -0.24, elbow: 1.25, curl: 0.4, twist: -0.6 }, armR: { lift: 1.08, out: -0.02, elbow: 0.45, curl: 0.15, twist: 1.25 }, spine: 0.02, headPitch: -0.02, headRoll: 0.08 },
  meph_palm: { legL: { lift: 0.0, out: 0.07, knee: 0.02 }, legR: { lift: 0.0, out: 0.07, knee: 0.02 }, armL: { lift: 0.3, out: -0.24, elbow: 1.25, curl: 0.4, twist: -0.6 }, armR: { lift: 0.75, out: -0.1, elbow: 1.05, curl: 0.15, twist: 1.25 }, spine: 0.0, headPitch: 0.25 },
  // the doctors: standing with a clipboard held at the chest
  doc_stand: { ...stand60, armL: { lift: 0.6, out: -0.18, elbow: 1.6, curl: 0.5, twist: -0.6 }, armR: { lift: 0.1, out: 0.1, elbow: 0.3, curl: 0.5 }, spine: 0.04, headPitch: 0.1 },
});
