// Forward kinematics that mirrors src/Lps/Character.tsx exactly, so cameras aim at the
// real head / eyes / hands of a posed character (no guessed offsets).
import { Euler, Matrix4, Vector3 } from "three";
import { FOREARM, HEAD_CY, HEAD_R, HIP_Y, NECK_BASE, SHOULDER_X, SHOULDER_Y, UPPER_ARM, type Look, type Pose } from "../Lps/design";

const T = (x: number, y: number, z: number) => new Matrix4().makeTranslation(x, y, z);
const R = (x: number, y: number, z: number, order: "XYZ" | "YXZ" | "XZY" = "XYZ") => new Matrix4().makeRotationFromEuler(new Euler(x, y, z, order));

export const partWorld = (pose: Pose, look: Look, at: [number, number, number], yawDeg: number, part: string): [number, number, number] => {
  const k = look.height / 1.8;
  const root = T(at[0], 0, at[2]).multiply(R(0, (yawDeg * Math.PI) / 180, 0)).multiply(new Matrix4().makeScale(k, k, k));
  const hips = root.clone().multiply(T(0, HIP_Y - (pose.hipDrop ?? 0), 0));
  const torso = hips.clone().multiply(R(pose.spine ?? 0, pose.twist ?? 0, 0));
  const pt = (m: Matrix4, v: [number, number, number] = [0, 0, 0]) => {
    const p = new Vector3(...v).applyMatrix4(m);
    return [p.x, p.y, p.z] as [number, number, number];
  };
  if (part === "hips") return pt(hips);
  if (part === "chest") return pt(torso, [0, 0.31, 0.04]);
  if (part === "neck") return pt(torso, [0, NECK_BASE - HIP_Y + 0.06, 0.04]);
  if (part === "feet") return pt(root, [0, 0.08, 0.12]);
  const headPivot = NECK_BASE + 0.14 - HIP_Y;
  const headC = HEAD_CY - (NECK_BASE + 0.14);
  const head = torso
    .clone()
    .multiply(T(0, headPivot, 0))
    .multiply(R(pose.headPitch ?? 0, pose.headYaw ?? 0, pose.headRoll ?? 0, "YXZ"))
    .multiply(T(0, headC, 0));
  if (part === "head") return pt(head);
  if (part === "eyes") return pt(head, [0, 0.03, HEAD_R * 0.9]);
  if (part === "hand_r" || part === "phone") {
    const sx = -1;
    const arm = pose.armR;
    const m = torso
      .clone()
      .multiply(T(sx * SHOULDER_X, SHOULDER_Y - HIP_Y, 0))
      .multiply(R(-arm.lift, sx * (arm.twist ?? 0), sx * arm.out, "XZY"))
      .multiply(T(0, -UPPER_ARM, 0))
      .multiply(R(-arm.elbow, 0, 0))
      .multiply(T(0, -FOREARM, 0))
      .multiply(new Matrix4().makeScale(1.15, 1.15, 1.15))
      .multiply(R(arm.wrist ?? 0, 0, 0));
    return pt(m, [0, -0.06, 0]);
  }
  return pt(torso, [0, 0.31, 0]);
};
