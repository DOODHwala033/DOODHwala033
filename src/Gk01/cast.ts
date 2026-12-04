import type { Look } from "./chibi";
import type { SeatId } from "./stage";

// The cast, from the GK01 character sheet.
const SKIN = "#F6D2BC";
export const LOOKS: Record<SeatId, Look> = {
  // pink hair, twin pink antenna limiters, green glasses, dark-green gakuran
  saiki: { skin: SKIN, hair: "saiki", hairC: "#F78DB8", top: "gakuran", topC: "#1F4A30", topC2: "#163A24", pants: "#1A3E28", eyes: "saiki", iris: "#7A4A8A", browC: "#A8346A", browW: 12, glasses: true, antennae: true, seed: 1 },
  // spiky black hair, thick brows, blank white eyes, same gakuran
  nendo: { skin: "#F2C8AC", hair: "nendo", hairC: "#15151A", top: "gakuran", topC: "#1F4A30", topC2: "#163A24", pants: "#1A3E28", eyes: "blank", browC: "#15151A", browW: 20, seed: 2 },
  // the table arc (Shot 3), left to right
  bluff: { skin: SKIN, hair: "swept", hairC: "#7A4AC8", hairC2: "#5E34A6", top: "jacket", topC: "#22222A", topC2: "#6A6A74", pants: "#2A2A34", eyes: "anime", iris: "#8A5AE0", browC: "#4A2A80", freckles: true, seed: 3 },
  scared: { skin: SKIN, hair: "messy", hairC: "#6EC4E8", hairC2: "#4AA6D0", top: "hoodie", topC: "#F2D04A", topC2: "#E0B830", pants: "#3A3A48", eyes: "anime", iris: "#3A6A9A", browC: "#2A6A90", seed: 4 },
  raise: { skin: SKIN, hair: "spiky", hairC: "#F26A2A", hairC2: "#E04A1A", top: "jacket", topC: "#C8282E", topC2: "#1A1A1E", pants: "#2A2A30", eyes: "anime", iris: "#B0601A", browC: "#A03A10", browW: 11, seed: 5 },
  trapped: { skin: SKIN, hair: "beanie", hairC: "#8AD8B0", hairC2: "#5EB88E", top: "hoodie", topC: "#7ACCA0", topC2: "#5EB88E", pants: "#3A4A48", eyes: "anime", iris: "#3A8A6A", browC: "#3A7A5A", seed: 6 },
  // the rest of the table
  call: { skin: "#EEC4A4", hair: "short", hairC: "#6A4028", top: "hoodie", topC: "#3A5AA8", topC2: "#2E4A90", pants: "#2A2A34", eyes: "anime", iris: "#5A3A2A", seed: 7 },
  slowplay: { skin: SKIN, hair: "slick", hairC: "#E8C860", hairC2: "#D0A840", top: "jacket", topC: "#E8E4DA", topC2: "#2A2A30", pants: "#2A2A30", eyes: "anime", iris: "#4A6AA0", browC: "#B09040", seed: 8 },
  check: { skin: "#D8A88A", hair: "short", hairC: "#2A2228", top: "hoodie", topC: "#4A3A4A", topC2: "#3A2E3A", pants: "#2A2228", eyes: "anime", iris: "#3A2A2A", seed: 9 },
};

// Bubble content per player: hole cards + intent word. (Pre-build fix:
// aces are never labelled BLUFF; the bluffer holds 7-2 offsuit.)
export const HANDS: Partial<Record<SeatId, { cards: [string, string]; word: string; col: string }>> = {
  slowplay: { cards: ["As", "Ad"], word: "SLOWPLAY", col: "#FF6FB5" },
  bluff: { cards: ["7c", "2d"], word: "BLUFF", col: "#A070F0" },
  scared: { cards: ["9h", "8h"], word: "SCARED", col: "#5EC8F0" },
  raise: { cards: ["Qs", "Jd"], word: "RAISE", col: "#FF5A4A" },
  trapped: { cards: ["Kc", "3s"], word: "TRAPPED", col: "#5ED8A0" },
  call: { cards: ["Th", "Tc"], word: "CALL", col: "#FFC83A" },
  check: { cards: ["5d", "4c"], word: "CHECK", col: "#C8B8D8" },
};
export const SAIKI_HAND: [string, string] = ["Kh", "Ks"];
export const BOARD = ["Kd", "9c", "4h", "Js"];
export const PINK = "#FF6FB5";
export const GOLD = "#FFC83A";
