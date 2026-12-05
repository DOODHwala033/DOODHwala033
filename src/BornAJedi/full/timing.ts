// Locked frame table (24 fps), built from the measured voiceover (deliverables/born-a-jedi-full/vo_timing.json).
// [from, to) in absolute frames of the full cut.
export const T = {
  open: [0, 240],
  s2A: [240, 300],
  s2B: [300, 384],
  s2C: [384, 528],
  s2D: [528, 624],
  s3A: [624, 696],
  s3B: [696, 828],
  s4A: [828, 960],
  s4B: [960, 1032],
  s4C: [1032, 1236],
  s5A: [1236, 1332],
  s5B: [1332, 1392],
  s5C: [1392, 1524],
  s6A: [1524, 1620],
  s6B: [1620, 1788],
  s6C: [1788, 1872],
  s7A: [1872, 2004],
  s7B: [2004, 2088],
} as const;
export const FULL_FRAMES = 2088;
export type ShotKey = keyof typeof T;
export const dur = (k: ShotKey) => T[k][1] - T[k][0];
