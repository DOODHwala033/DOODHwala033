// LPS-EP01 visual design: palettes, proportions, poses and expressions.
// Mirrors blender/lps/lps_kit.py (SPECS / POSES / EXPRESSIONS) so the Three.js
// previews and the Blender build share one design. Proportions come from the
// frame study (docs/lps/06-frame-study.md): ~6.6 heads tall, long thin tube
// neck (~0.65 head), high narrow shoulders, smooth shading everywhere.

export type CharId = "shika" | "redjohn" | "follower" | "lawl" | "cop" | "labtech" | "fbi" | "student" | "sheriff" | "gojo" | "doom" | "doombot" | "kid" | "thug" | "light" | "ryuk" | "jotaro" | "starplat" | "doll" | "guard" | "player" | "oldman" | "johan" | "walter" | "henchman" | "batman" | "makima" | "swat" | "citizen" | "doom53" | "mahoraga" | "tsmaster" | "jane" | "dexter" | "detective" | "alfred" | "bruce" | "light55" | "doctor" | "puppet" | "l56" | "johan56" | "watari" | "vic1" | "vic2" | "vic3" | "dd" | "scp096" | "mtf"
  | "columbo" | "hannibal" | "guest1" | "guest2" | "guest3" | "guest4" | "misa"
  | "peter" | "spidey" | "mj" | "may" | "mephisto";

export const H = 1.8; // reference height (m); each character scales from it
export const HEADS = 6.6;
export const HEAD_H = H / HEADS; // 0.273
export const HEAD_R = 0.132; // egg: x = r, y = r * EGG_Y
export const EGG_Y = 1.16;
export const HEAD_CY = H - HEAD_R * EGG_Y; // head centre height
export const NECK_BASE = 0.745 * H;
export const SHOULDER_Y = 0.735 * H;
export const SHOULDER_X = 0.105 * H;
export const HIP_Y = 0.5 * H;
export const HIP_X = 0.053 * H;
export const UPPER_ARM = 0.3;
export const FOREARM = 0.27;
export const THIGH = 0.4;
export const SHIN = 0.4;

export type Look = {
  id: CharId;
  height: number;
  skin: string;
  hair: string;
  brow: string;
  top: string;
  top2: string; // trim / pockets
  sleeve: string;
  pants: string;
  shoes: string;
  nose: string;
  silhouette?: boolean;
  mask?: boolean;
  hairStyle?: "ponytail" | "messy" | "short" | "spiky" | "flow" | "bob" | "neat" | "braid" | "curly" | "slick" | "pigtails" | "long" | "bun" | "none";
  eyeBags?: boolean; // L's insomnia rings
  barefoot?: boolean;
  tie?: string;
  cap?: "flat" | "police" | "porkpie" | "helmet";
  coat?: string; // knee-length coat colour
  badge?: boolean; // gold star on the chest (the sheriff)
  glasses?: boolean;
  // ---- EP03 "Could Doctor Doom Survive Gojo's Domain Expansion?"
  iris?: string; // coloured iris ring (Gojo's Six Eyes)
  blindfold?: string; // band over the eyes (face hidden behind it)
  collar?: string; // high stand-up collar (Jujutsu High uniform)
  ironMask?: string; // metal face plate with eye slits; value = slit colour
  slitGlow?: number; // emissive strength of the slits (Doombot red glow)
  hood?: string; // cloth hood over the head
  cape?: string; // floor-length cloak behind the body
  belt?: string; // gold belt with buckle
  // ---- EP04 "Could Gojo Survive the Death Note?"
  irisRim?: string; // outer colour of the iris ring (default Six Eyes blue)
  wings?: string; // folded shinigami wings behind the shoulders
  // ---- EP05 "Could Jotaro Kujo Win Squid Game?"
  jojoCap?: string; // Jotaro's cap that melts into his hair at the back (value = badge colour)
  chain?: string; // gold chain hanging from the collar
  scarf?: string; // Star Platinum's scarf
  pauldrons?: string; // gold shoulder guards
  headband?: string; // metal headband
  faceMask?: "circle" | "triangle" | "square"; // guard mask: black plate with a white symbol
  // ---- EP06 "Could Johan Liebert Outsmart Walter White?"
  goatee?: string; // moustache + chin beard drawn on the face
  // worn wardrobe (rule since EP06): separate garment shells over the body, never painted on
  wear?: "coat" | "shirt" | "tactical" | "jacket" | "hazmat" | "batsuit" | "doomarmor" | "hakama" | "suit3" | "suit" | "tailcoat" | "tee" | "gown";
  // ---- EP07 "Could Batman Outsmart Makima?"
  cowl?: string; // Batman's cowl: a separate 3D mask shell with ears + white lenses (value = cowl colour)
  ringEyes?: string; // Makima's ringed eyes (value = ring colour)
  glove?: string; // hand colour when gloved
  neckRing?: string; // a worn metal collar (EP07 stasis collar); value = core light colour
  // ---- EP53 "Could Doctor Doom Beat Mahoraga Without Magic?"
  bulk?: number; // limb/torso thickness multiplier (Mahoraga's mass)
  bladeArm?: string; // Mahoraga's Sword of Extermination on the right forearm (value = steel colour)
  wheel?: string; // the eight-handled Dharma wheel floating above the head (value = colour); turned by pose.wheel
  headWings?: string; // Mahoraga's four head wings where the eyes would be (value = feather colour)
  // ---- EP54 "Could Patrick Jane Catch Dexter Without His Lab?"
  shortSleeve?: boolean; // short sleeves: bare forearms
  vest?: string; // waistcoat colour under an open suit jacket (wear "suit3")
  beltBadge?: boolean; // detective's gold badge clipped on the belt
  holster?: boolean; // hip holster with a pistol grip
  // ---- EP55 "Could Batman Survive the Death Note?"
  bowtie?: string; // a real bow tie at a wing collar (tailcoat)
  moustache?: string; // thin moustache drawn on the face
  watch?: string; // wristwatch on the left wrist (value = metal colour)
  stetho?: string; // stethoscope hung round the neck (doctors)
  // ---- EP56 "Could L Catch Johan Without Becoming His Pawn?"
  turtleneck?: string; // a rolled turtleneck under an open jacket (Johan); value = knit colour
  // ---- EP57 "Could Daredevil Survive SCP-096?"
  emblem?: "bat" | "dd" | "spider" | "none"; // chest emblem on the armoured suit (wear "batsuit"); dd = no forearm fins
  cowlHorns?: boolean; // the cowl has two short horns instead of pointed ears (Daredevil)
  lensColor?: string; // cowl lens colour (default white)
  blankFace?: boolean; // SCP-096: no features but two faint hollows (the face is never shown)
  armLen?: number; // arm length multiplier (096's long arms)
  // ---- EP59
  eyeGlow?: string; // glowing eyes (the Shinigami eye deal): additive glow colour over each eye
  // ---- EP60 "Spider-Man's Deal With the Devil"
  cannula?: string; // oxygen tube under the nose (hospital); value = tube colour
  highCollar?: string; // a flared stand-up collar behind the neck (Mephisto)
  // ---- EP60 refinement (reference body shape): narrow SLOPED shoulders (a trapezius slope from the neck instead of a
  // shoulder ball), slimmer arms, a fuller neck, a narrower chest. Geometry only: joint pivots (and FK) are unchanged.
  slim?: boolean;
};

export const LOOKS: Record<CharId, Look> = {
  shika: {
    id: "shika", height: 1.8, skin: "#F2D3B3", hair: "#1C1C22", brow: "#1C1C22", top: "#5F7A3A", top2: "#4E6630",
    sleeve: "#2A3142", pants: "#2A3142", shoes: "#2C4A7A", nose: "#E9A99A", hairStyle: "ponytail",
  },
  redjohn: {
    id: "redjohn", height: 1.86, skin: "#0B0B0D", hair: "#0B0B0D", brow: "#0B0B0D", top: "#0B0B0D", top2: "#17171A",
    sleeve: "#0B0B0D", pants: "#0B0B0D", shoes: "#0B0B0D", nose: "#0B0B0D", silhouette: true, cap: "flat", coat: "#0B0B0D", hairStyle: "none",
  },
  follower: {
    id: "follower", height: 1.76, skin: "#EBC7A3", hair: "#3A2E26", brow: "#3A2E26", top: "#23252B", top2: "#30333B",
    sleeve: "#23252B", pants: "#3D4E6E", shoes: "#EDEDED", nose: "#E2A48F", mask: true, hairStyle: "none",
  },
  // ---- EP02 "Could L Catch Red John?"
  lawl: {
    id: "lawl", height: 1.79, skin: "#F3E7DC", hair: "#121216", brow: "#121216", top: "#F2F2EE", top2: "#E2E2DC",
    sleeve: "#F2F2EE", pants: "#4C6A99", shoes: "#F3E7DC", nose: "#E6B3A6", hairStyle: "messy", eyeBags: true, barefoot: true,
  },
  cop: {
    id: "cop", height: 1.8, skin: "#D9B08C", hair: "#1E1E1E", brow: "#1E1E1E", top: "#1E2A44", top2: "#2A3A5C",
    sleeve: "#1E2A44", pants: "#1E2A44", shoes: "#111111", nose: "#C98E78", hairStyle: "short", cap: "police", badge: true,
  },
  labtech: {
    id: "labtech", height: 1.72, skin: "#F0CDB0", hair: "#7A4A2A", brow: "#5A3A22", top: "#3E8A8A", top2: "#357676",
    sleeve: "#F2F4F6", pants: "#3A4050", shoes: "#EDEDED", nose: "#E2A48F", hairStyle: "short", coat: "#F2F4F6", glasses: true,
  },
  fbi: {
    id: "fbi", height: 1.83, skin: "#C99A78", hair: "#141414", brow: "#141414", top: "#16181D", top2: "#F2F2EE",
    sleeve: "#16181D", pants: "#16181D", shoes: "#0E0E0E", nose: "#B9826A", hairStyle: "short", tie: "#2A3A6A",
  },
  student: {
    id: "student", height: 1.72, skin: "#F2D3B3", hair: "#3B2A20", brow: "#3B2A20", top: "#8FB3D9", top2: "#7AA0C8",
    sleeve: "#8FB3D9", pants: "#33405A", shoes: "#EDEDED", nose: "#E9A99A", hairStyle: "messy",
  },
  sheriff: {
    id: "sheriff", height: 1.86, skin: "#0B0B0D", hair: "#0B0B0D", brow: "#0B0B0D", top: "#0B0B0D", top2: "#17171A",
    sleeve: "#0B0B0D", pants: "#0B0B0D", shoes: "#0B0B0D", nose: "#0B0B0D", silhouette: true, cap: "flat", badge: true, hairStyle: "none",
  },
  // ---- EP03: Gojo (white spiky hair, black blindfold, black high-collar uniform), Doom (silver mask + armour,
  // green hood, tunic and cloak), Doombot (identical, red glowing slits), the kid brother, a street thug
  gojo: {
    id: "gojo", height: 1.9, skin: "#F4DCC6", hair: "#F4F6FA", brow: "#E6EAF0", top: "#15171E", top2: "#2A2E3A",
    sleeve: "#15171E", pants: "#15171E", shoes: "#0E0E12", nose: "#EBB3A3", hairStyle: "spiky", blindfold: "#0C0C10", collar: "#15171E", iris: "#5EC8FF",
  },
  doom: {
    id: "doom", height: 1.92, skin: "#9EA6B0", hair: "#9EA6B0", brow: "#9EA6B0", top: "#2E6B3C", top2: "#25572F",
    sleeve: "#8E97A2", pants: "#8E97A2", shoes: "#6E7680", nose: "#9EA6B0", hairStyle: "none", ironMask: "#101114", hood: "#2E6B3C", cape: "#245A31", belt: "#C9A43A", coat: "#2E6B3C",
  },
  doombot: {
    id: "doombot", height: 1.92, skin: "#9AA2AC", hair: "#9AA2AC", brow: "#9AA2AC", top: "#2E6B3C", top2: "#25572F",
    sleeve: "#8A939E", pants: "#8A939E", shoes: "#6A727C", nose: "#9AA2AC", hairStyle: "none", ironMask: "#FF2A2A", slitGlow: 2.2, hood: "#2E6B3C", cape: "#245A31", belt: "#C9A43A", coat: "#2E6B3C",
  },
  kid: {
    id: "kid", height: 1.32, skin: "#F2D3B3", hair: "#3B2A20", brow: "#3B2A20", top: "#F2A541", top2: "#E0902C",
    sleeve: "#F2A541", pants: "#3D5A80", shoes: "#EDEDED", nose: "#E9A99A", hairStyle: "messy",
  },
  // ---- EP04: Light Yagami (tan school blazer, red tie, brown hair) and Ryuk (tall shinigami)
  light: {
    id: "light", height: 1.79, skin: "#F2D3B3", hair: "#7A4A2A", brow: "#6A3E22", top: "#B58A5A", top2: "#F2F2EE",
    sleeve: "#B58A5A", pants: "#3A3530", shoes: "#2A1E18", nose: "#E9A99A", hairStyle: "messy", tie: "#8A1F2B",
  },
  ryuk: {
    id: "ryuk", height: 2.2, skin: "#6E7C8C", hair: "#121216", brow: "#121216", top: "#16161A", top2: "#26262C",
    sleeve: "#16161A", pants: "#16161A", shoes: "#101014", nose: "#5E6B7A", hairStyle: "spiky", iris: "#F2D23A", irisRim: "#C2410C", wings: "#1A1A20",
  },
  // ---- EP05: Jotaro (long black coat, cap fused with hair, gold chain), Star Platinum (purple, flowing hair,
  // red scarf, gold pauldrons), the giant doll, masked guards, green-tracksuit players, the old man (player 001)
  jotaro: {
    id: "jotaro", height: 1.95, skin: "#E6C09C", hair: "#121216", brow: "#121216", top: "#16181E", top2: "#3E4A40",
    sleeve: "#16181E", pants: "#16181E", shoes: "#2A1E18", nose: "#D9A08C", hairStyle: "none", jojoCap: "#E8C24A", chain: "#E8C24A", collar: "#16181E", coat: "#16181E",
  },
  starplat: {
    id: "starplat", height: 2.15, skin: "#8C78D8", hair: "#141218", brow: "#141218", top: "#8C78D8", top2: "#E8C24A",
    sleeve: "#8C78D8", pants: "#8C78D8", shoes: "#6A58B0", nose: "#7A68C4", hairStyle: "flow", scarf: "#C8102E", pauldrons: "#E8C24A", headband: "#C9CED6", belt: "#E8C24A",
  },
  doll: {
    id: "doll", height: 5.2, skin: "#F4D6BC", hair: "#141418", brow: "#141418", top: "#F4D23C", top2: "#F4D23C",
    sleeve: "#F4D23C", pants: "#F4D6BC", shoes: "#3A2A20", nose: "#E9A99A", hairStyle: "bob", coat: "#F28C28",
  },
  guard: {
    id: "guard", height: 1.82, skin: "#E8C2A0", hair: "#E8417A", brow: "#111", top: "#E8417A", top2: "#D03068",
    sleeve: "#E8417A", pants: "#E8417A", shoes: "#111", nose: "#111", hairStyle: "none", hood: "#E8417A", faceMask: "circle",
  },
  player: {
    id: "player", height: 1.76, skin: "#E6C09C", hair: "#1C1C1C", brow: "#1C1C1C", top: "#2E8B7A", top2: "#F2F2EE",
    sleeve: "#2E8B7A", pants: "#2E8B7A", shoes: "#F2F2EE", nose: "#D9A08C", hairStyle: "short",
  },
  oldman: {
    id: "oldman", height: 1.66, skin: "#E2BC98", hair: "#D4D4D8", brow: "#D4D4D8", top: "#2E8B7A", top2: "#F2F2EE",
    sleeve: "#2E8B7A", pants: "#2E8B7A", shoes: "#F2F2EE", nose: "#D69A86", hairStyle: "short", eyeBags: true,
  },
  // ---- EP06: Johan (pale, neat blond fringe, pale-blue eyes, dark coat over a white shirt) and Walter White as
  // Heisenberg (bald, black porkpie hat, glasses, goatee, khaki jacket); his crew
  johan: {
    id: "johan", height: 1.8, skin: "#F4E0CE", hair: "#E9D59A", brow: "#D8C27E", top: "#262A36", top2: "#F4F4F0",
    sleeve: "#262A36", pants: "#262A36", shoes: "#1A1A1E", nose: "#EDB8A8", hairStyle: "neat", iris: "#8FB4E8", irisRim: "#3A5E9A", coat: "#262A36", tie: "#2A2E3A", wear: "coat",
  },
  walter: {
    id: "walter", height: 1.78, skin: "#EAC4A2", hair: "#2A2420", brow: "#5A4A3E", top: "#8A7A58", top2: "#D8CDB4",
    sleeve: "#8A7A58", pants: "#3A3A3E", shoes: "#2A1E18", nose: "#D9A08C", hairStyle: "none", glasses: true, cap: "porkpie", goatee: "#4A3E34", wear: "shirt",
  },
  henchman: {
    id: "henchman", height: 1.86, skin: "#D7A983", hair: "#1C1C1C", brow: "#1C1C1C", top: "#2E3440", top2: "#3A4250",
    sleeve: "#2E3440", pants: "#25262C", shoes: "#111", nose: "#C98E78", hairStyle: "short", wear: "tactical",
  },
  batman: {
    id: "batman", height: 1.9, skin: "#E2B998", hair: "#1A1A1E", brow: "#1A1A1E", top: "#3A3D46", top2: "#26282E",
    sleeve: "#3A3D46", pants: "#3A3D46", shoes: "#141416", nose: "#D69E86", hairStyle: "none", wear: "batsuit",
    cowl: "#1C1D22", glove: "#17181C", cape: "#15161B", belt: "#C9A23A",
  },
  makima: {
    id: "makima", height: 1.7, skin: "#F2DCCB", hair: "#B5513C", brow: "#A2463A", top: "#F4F2EC", top2: "#E4E0D6",
    sleeve: "#F4F2EC", pants: "#1C1D24", shoes: "#141418", nose: "#EBB4A4", hairStyle: "braid", wear: "shirt",
    tie: "#141418", ringEyes: "#E2B83A",
  },
  swat: {
    id: "swat", height: 1.86, skin: "#D7A983", hair: "#1C1C1C", brow: "#1C1C1C", top: "#1E2430", top2: "#2A3140",
    sleeve: "#1E2430", pants: "#1E2430", shoes: "#0E0E10", nose: "#C98E78", hairStyle: "none", wear: "tactical", cap: "helmet", glove: "#15171B",
  },
  citizen: {
    id: "citizen", height: 1.76, skin: "#E8C2A0", hair: "#3A2C24", brow: "#3A2C24", top: "#5A6A7A", top2: "#46525E",
    sleeve: "#5A6A7A", pants: "#3A3E48", shoes: "#2A2420", nose: "#D9A08C", hairStyle: "short", wear: "jacket",
  },
  doom53: {
    id: "doom53", height: 1.95, skin: "#9EA6B0", hair: "#9EA6B0", brow: "#9EA6B0", top: "#2F6B3A", top2: "#22502C",
    sleeve: "#9AA3AE", pants: "#8C95A0", shoes: "#3A3E46", nose: "#9EA6B0", hairStyle: "none", ironMask: "#101114",
    hood: "#2F6B3A", cape: "#25582F", belt: "#C9A43A", wear: "doomarmor", glove: "#2A2C30",
  },
  mahoraga: {
    id: "mahoraga", height: 2.55, skin: "#E9E6DE", hair: "#E9E6DE", brow: "#C9C4B8", top: "#E9E6DE", top2: "#D8D2C2",
    sleeve: "#E9E6DE", pants: "#2E2B36", shoes: "#E9E6DE", nose: "#E0D8CC", hairStyle: "none", wear: "hakama", bulk: 1.35,
    bladeArm: "#C8D0DA", wheel: "#D8C890", headWings: "#F2F0EA",
  },
  tsmaster: {
    id: "tsmaster", height: 1.78, skin: "#E2BC98", hair: "#1A1A1E", brow: "#1A1A1E", top: "#2A2E44", top2: "#E8E2D2",
    sleeve: "#2A2E44", pants: "#3A3648", shoes: "#1A1A1E", nose: "#D69E86", hairStyle: "short", wear: "coat", coat: "#2A2E44",
  },
  jane: {
    id: "jane", height: 1.82, skin: "#F0D2B8", hair: "#D8B06A", brow: "#B8904E", top: "#F2EEE4", top2: "#F2EEE4",
    sleeve: "#6A5E52", pants: "#6A5E52", shoes: "#3A2A20", nose: "#E2A894", hairStyle: "curly", wear: "suit3", coat: "#6A5E52", vest: "#5E5448",
    iris: "#7AA8D8", irisRim: "#3A5E8A",
  },
  dexter: {
    id: "dexter", height: 1.8, skin: "#E2B896", hair: "#3A2A20", brow: "#3A2A20", top: "#5A7A94", top2: "#4A6A82",
    sleeve: "#5A7A94", pants: "#B8A888", shoes: "#3A2E26", nose: "#D69E86", hairStyle: "short", wear: "shirt", shortSleeve: true,
  },
  detective: {
    id: "detective", height: 1.84, skin: "#7A5440", hair: "#141414", brow: "#141414", top: "#E6E2DA", top2: "#D6D2C8",
    sleeve: "#E6E2DA", pants: "#2E3038", shoes: "#141414", nose: "#6A4434", hairStyle: "none", wear: "shirt", beltBadge: true, holster: true, tie: "#3A2A4A",
  },
  // ---- EP55: Alfred (black tailcoat, charcoal waistcoat, wing collar + bow tie, white gloves, silver hair + moustache),
  // Bruce Wayne (open black suit, white shirt, no tie, silver watch, slicked-back hair), Light (tan blazer, loose red tie),
  // the doctors (white coats + stethoscopes) and the puppet man on strings (a faceless silhouette)
  alfred: {
    id: "alfred", height: 1.78, skin: "#EBCDB4", hair: "#D8D8DC", brow: "#C4C4C8", top: "#141418", top2: "#F4F4F0",
    sleeve: "#141418", pants: "#1E1E24", shoes: "#0C0C0E", nose: "#E0A898", hairStyle: "slick", wear: "tailcoat", coat: "#141418",
    vest: "#3A3A42", bowtie: "#0C0C0E", glove: "#F2F2EE", moustache: "#9A9AA2", eyeBags: true, iris: "#6A8AA8",
  },
  bruce: {
    id: "bruce", height: 1.88, skin: "#E2B998", hair: "#121216", brow: "#121216", top: "#16161C", top2: "#F4F4F0",
    sleeve: "#16161C", pants: "#16161C", shoes: "#0C0C0E", nose: "#D69E86", hairStyle: "slick", wear: "suit", coat: "#16161C",
    watch: "#C8CCD0", iris: "#5A7A9A",
  },
  light55: {
    id: "light55", height: 1.79, skin: "#F2D3B3", hair: "#7A4A2A", brow: "#6A3E22", top: "#B58A5A", top2: "#F2F2EE",
    sleeve: "#B58A5A", pants: "#3A3530", shoes: "#2A1E18", nose: "#E9A99A", hairStyle: "messy", tie: "#8A1F2B", wear: "suit", coat: "#B58A5A",
    iris: "#7A4A2A",
  },
  doctor: {
    id: "doctor", height: 1.76, skin: "#D9B08E", hair: "#2A2420", brow: "#2A2420", top: "#F4F4F2", top2: "#7A9AB8",
    sleeve: "#F4F4F2", pants: "#3A4A5A", shoes: "#1A1A1E", nose: "#C9967C", hairStyle: "short", wear: "coat", coat: "#F4F4F2",
    stetho: "#2A2A30", glasses: true,
  },
  puppet: {
    id: "puppet", height: 1.8, skin: "#0B0B0D", hair: "#0B0B0D", brow: "#0B0B0D", top: "#0B0B0D", top2: "#17171A",
    sleeve: "#0B0B0D", pants: "#0B0B0D", shoes: "#0B0B0D", nose: "#0B0B0D", silhouette: true, hairStyle: "none",
  },
  // ---- EP56: L (loose long-sleeve white crew-neck, baggy jeans, barefoot), Johan (dark suit over a black turtleneck),
  // Watari (dark suit + tie, white gloves, round glasses, white hair + moustache), the three smiling men (plain clothes)
  l56: {
    id: "l56", height: 1.79, skin: "#F3E7DC", hair: "#101014", brow: "#101014", top: "#F2F2EE", top2: "#E4E4DE",
    sleeve: "#F2F2EE", pants: "#4A6A98", shoes: "#F3E7DC", nose: "#E6B3A6", hairStyle: "messy", eyeBags: true, barefoot: true, wear: "tee",
    iris: "#1A1A1E",
  },
  johan56: {
    id: "johan56", height: 1.8, skin: "#F4E0CE", hair: "#E9D59A", brow: "#D8C27E", top: "#262A36", top2: "#121216",
    sleeve: "#262A36", pants: "#262A36", shoes: "#141416", nose: "#EDB8A8", hairStyle: "neat", iris: "#8FB4E8", irisRim: "#3A5E9A",
    coat: "#262A36", wear: "suit", turtleneck: "#121216",
  },
  watari: {
    id: "watari", height: 1.74, skin: "#EBCDB4", hair: "#ECECEE", brow: "#DCDCE0", top: "#1E1E24", top2: "#F2F2EE",
    sleeve: "#1E1E24", pants: "#1E1E24", shoes: "#0E0E10", nose: "#E0A898", hairStyle: "slick", wear: "suit", coat: "#1E1E24",
    tie: "#2A2A34", glove: "#F2F2EE", glasses: true, moustache: "#E4E4E8", eyeBags: true,
  },
  vic1: {
    id: "vic1", height: 1.76, skin: "#E2BC9A", hair: "#4A3A2E", brow: "#4A3A2E", top: "#6A707A", top2: "#4A4E56",
    sleeve: "#6A707A", pants: "#3A3E48", shoes: "#2A2420", nose: "#D9A08C", hairStyle: "short", wear: "jacket",
  },
  vic2: {
    id: "vic2", height: 1.78, skin: "#D9B08E", hair: "#2A2420", brow: "#2A2420", top: "#B8A888", top2: "#E8E4DA",
    sleeve: "#B8A888", pants: "#4A4A50", shoes: "#2A2420", nose: "#C9967C", hairStyle: "short", wear: "coat", coat: "#9A8A6A", tie: "#5A3A2A",
  },
  vic3: {
    id: "vic3", height: 1.75, skin: "#EBCDB4", hair: "#8A6A4A", brow: "#7A5A3A", top: "#7A8A9A", top2: "#E8E8EC",
    sleeve: "#7A8A9A", pants: "#3A3A40", shoes: "#2A2420", nose: "#E0A898", hairStyle: "short", wear: "shirt",
  },
  // ---- EP57: Daredevil (dark-red armoured suit, horned cowl with dark lenses, DD on the chest), SCP-096 (2.4 m,
  // emaciated, corpse-pale, long arms, a blank face that is never shown), MTF soldiers (tactical + helmet, rifles)
  dd: {
    id: "dd", height: 1.85, skin: "#E2B998", hair: "#2A1A14", brow: "#2A1A14", top: "#7A121A", top2: "#5A0E14",
    sleeve: "#7A121A", pants: "#7A121A", shoes: "#3A0A0E", nose: "#D69E86", hairStyle: "none", wear: "batsuit",
    cowl: "#6A0E16", glove: "#4A0A10", belt: "#4A0A10", emblem: "dd", cowlHorns: true, lensColor: "#2A0608",
  },
  scp096: {
    id: "scp096", height: 2.45, skin: "#E6E2DA", hair: "#E6E2DA", brow: "#E6E2DA", top: "#E6E2DA", top2: "#DCD8D0",
    sleeve: "#E6E2DA", pants: "#DCD8D0", shoes: "#D8D2C8", nose: "#E0D8CE", hairStyle: "none", barefoot: true, bulk: 0.72,
    blankFace: true, armLen: 1.32,
  },
  mtf: {
    id: "mtf", height: 1.82, skin: "#D7A983", hair: "#1C1C1C", brow: "#1C1C1C", top: "#2E3428", top2: "#3A4232",
    sleeve: "#2E3428", pants: "#2E3428", shoes: "#141614", nose: "#C98E78", hairStyle: "none", wear: "tactical", cap: "helmet", glove: "#1A1C18",
  },  // ---- EP58 "Could Columbo Catch Hannibal Without Ever Meeting Him?"
  // Columbo: short, hunched, messy dark hair, the rumpled beige raincoat over a wrinkled brown-grey suit, white shirt,
  // the loosened dark tie, a cigar always in one hand; the gentle squint (one lid lower than the other)
  columbo: {
    id: "columbo", height: 1.68, skin: "#E2B796", hair: "#2A221C", brow: "#2A221C", top: "#6E6656", top2: "#F0EEE6",
    sleeve: "#6E6656", pants: "#6E6656", shoes: "#3A2A20", nose: "#D69E84", hairStyle: "messy", wear: "coat", coat: "#C4B086",
    tie: "#34302A", iris: "#5A4030",
  },
  // Hannibal: distinguished, hair slicked back, maroon-brown calm eyes, an impeccable charcoal three-piece suit, a
  // burgundy silk tie, a gold watch; warm candlelight on him at all times
  hannibal: {
    id: "hannibal", height: 1.8, skin: "#EED2BA", hair: "#3A322C", brow: "#3A322C", top: "#2C2E36", top2: "#F4F0E8",
    sleeve: "#2C2E36", pants: "#2C2E36", shoes: "#141416", nose: "#E2AA96", hairStyle: "slick", wear: "suit3", coat: "#2C2E36",
    vest: "#3A2E30", tie: "#6E1A28", watch: "#C9A84A", iris: "#7A2E26", irisRim: "#3A1410",
  },
  // the dinner guests: evening wear around the candlelit table, warm and completely unaware
  guest1: {
    id: "guest1", height: 1.83, skin: "#E8C4A4", hair: "#8A8A90", brow: "#7A7A80", top: "#121216", top2: "#F4F4F0",
    sleeve: "#121216", pants: "#16161A", shoes: "#0C0C0E", nose: "#DCA690", hairStyle: "neat", wear: "tailcoat", coat: "#121216",
    vest: "#F0EEE8", bowtie: "#0C0C0E", moustache: "#8A8A90",
  },
  guest2: {
    id: "guest2", height: 1.7, skin: "#F2D4BC", hair: "#E2C27A", brow: "#C8A860", top: "#1E6A4E", top2: "#D8B860",
    sleeve: "#1E6A4E", pants: "#1E6A4E", shoes: "#C8A860", nose: "#E8AE9E", hairStyle: "bob", wear: "gown", iris: "#4A8A6A",
  },
  guest3: {
    id: "guest3", height: 1.78, skin: "#C8946E", hair: "#1E1A18", brow: "#1E1A18", top: "#1E2A44", top2: "#F2F0EA",
    sleeve: "#1E2A44", pants: "#1E2A44", shoes: "#141416", nose: "#B8806A", hairStyle: "short", wear: "suit", coat: "#1E2A44",
    tie: "#8A6A2A", glasses: true,
  },
  guest4: {
    id: "guest4", height: 1.68, skin: "#E6BC9C", hair: "#3A1E16", brow: "#3A1E16", top: "#8A1A2A", top2: "#C9A84A",
    sleeve: "#8A1A2A", pants: "#8A1A2A", shoes: "#3A0E14", nose: "#D8A08A", hairStyle: "braid", wear: "gown", iris: "#6A3A2A",
  },  // ---- EP59 "Could Light Win Without Losing His Humanity?"
  // Misa: long blonde hair in two high pigtails, big eyes (red after the deal: episode variant), the gothic black gown
  // with a dark-red sash
  misa: {
    id: "misa", height: 1.6, skin: "#F6E0D0", hair: "#F2D48A", brow: "#D8B86A", top: "#16161C", top2: "#6A0E1C",
    sleeve: "#16161C", pants: "#16161C", shoes: "#16161C", nose: "#EDB4A4", hairStyle: "pigtails", wear: "gown", iris: "#7A5A3A",
  },

  // ---- EP60 "Spider-Man's Deal With the Devil": Peter (messy brown hair, tired kind eyes, rumpled blue shirt with the
  // sleeves pushed up, jeans), Peter in the suit (red + blue, mask off, in his hand), Mary Jane (long red hair, green eyes,
  // a cream blouse + dark trousers), Aunt May (silver bun, pale blue hospital gown, the cannula), Mephisto (deep red skin,
  // slicked black hair, yellow eyes, black suit, the high red collar)
  peter: {
    id: "peter", slim: true, height: 1.78, skin: "#F0CDB0", hair: "#5A3A24", brow: "#4A2E1C", top: "#5A7AA8", top2: "#4A6A96",
    sleeve: "#5A7AA8", pants: "#34486A", shoes: "#3A2E26", nose: "#E2A894", hairStyle: "messy", wear: "shirt", shortSleeve: true,
    eyeBags: true, iris: "#6A4A2E",
  },
  spidey: {
    id: "spidey", slim: true, height: 1.78, skin: "#F0CDB0", hair: "#5A3A24", brow: "#4A2E1C", top: "#B81C26", top2: "#1E3A8A",
    sleeve: "#B81C26", pants: "#1E3A8A", shoes: "#B81C26", nose: "#E2A894", hairStyle: "messy", wear: "batsuit", emblem: "spider",
    glove: "#B81C26", belt: "#1E3A8A", iris: "#6A4A2E",
  },
  mj: {
    id: "mj", slim: true, height: 1.7, skin: "#F6DDCC", hair: "#B8381E", brow: "#9A3018", top: "#EFE6D6", top2: "#E2D6C2",
    sleeve: "#EFE6D6", pants: "#2E2E36", shoes: "#2A2020", nose: "#EDB4A4", hairStyle: "long", wear: "shirt", iris: "#3A9A5A", irisRim: "#1E5A34",
  },
  may: {
    id: "may", slim: true, height: 1.6, skin: "#EED2C0", hair: "#D8D8DE", brow: "#C8C8CE", top: "#A8C4D8", top2: "#94B2C8",
    sleeve: "#A8C4D8", pants: "#A8C4D8", shoes: "#E8E8EA", nose: "#E2AE9C", hairStyle: "bun", wear: "tee", eyeBags: true, cannula: "#DDEEF4",
    iris: "#6A8AA8",
  },
  mephisto: {
    id: "mephisto", slim: true, height: 1.96, skin: "#9A1E1E", hair: "#0E0A0C", brow: "#0E0A0C", top: "#141216", top2: "#E8E4DC",
    sleeve: "#141216", pants: "#141216", shoes: "#0A0A0C", nose: "#7A1414", hairStyle: "slick", wear: "suit", coat: "#141216", tie: "#7A0E14",
    iris: "#FFD028", irisRim: "#A86A00", highCollar: "#8A1018", goatee: "#0E0A0C",
  },

  thug: {
    id: "thug", height: 1.86, skin: "#D7A983", hair: "#1C1C1C", brow: "#1C1C1C", top: "#7A2E2E", top2: "#5E2222",
    sleeve: "#7A2E2E", pants: "#2E2E34", shoes: "#111", nose: "#C98E78", hairStyle: "short",
  },
};

// ---------------------------------------------------------------- expressions
export type Mouth = "flat" | "smile" | "smirk" | "tch" | "open" | "grin" | "yawn" | "o" | "frown" | "none";
export type Expr = {
  lidL?: number; // 0 open .. 1 shut
  lidR?: number;
  gaze?: [number, number]; // -1..1
  pupil?: number; // pupil scale
  mouth?: Mouth;
  browY?: number; // raise (m)
  browAng?: number; // + = angry (inner ends down)
  blush?: number;
  tears?: number;
  glow?: boolean; // eyes only (Red John reveal on the black silhouette)
  closedArc?: boolean; // happy "^ ^" eyes
  // EP60 refinement (from the Polystick references, frame by frame)
  sweat?: number; // a blue sweat drop on the forehead (nervous beats); 0..1 = size/opacity
  eyeScale?: number; // shock eyes: the whole eye grows (1 = normal; 1.2 = the reference's "snap wide" reaction)
};

export const EXPRESSIONS: Record<string, Expr> = {
  // EP57
  dd_calm: { lidL: 0.3, lidR: 0.3, mouth: "flat", browAng: 0.1 },
  dd_grit: { lidL: 0.45, lidR: 0.45, mouth: "tch", browAng: 0.35 },
  dd_pain: { lidL: 0.7, lidR: 0.7, mouth: "open", browAng: 0.5 },
  dd_listen: { lidL: 0.35, lidR: 0.35, mouth: "flat", browAng: 0.2 },
  mtf_shut: { lidL: 1, lidR: 1, mouth: "tch", browAng: -0.2 },
  // EP58
  col_squint: { lidL: 0.32, lidR: 0.5, mouth: "flat", browAng: -0.12, browY: 0.004, gaze: [0, -0.05] },
  col_think: { lidL: 0.38, lidR: 0.55, mouth: "tch", browAng: -0.2, browY: 0.008, gaze: [0.25, 0.3] },
  col_sorry: { lidL: 0.3, lidR: 0.48, mouth: "smile", browAng: -0.28, browY: 0.01 },
  col_onemore: { lidL: 0.25, lidR: 0.45, mouth: "o", browAng: -0.15, browY: 0.012, gaze: [-0.1, 0] },
  han_calm: { lidL: 0.22, lidR: 0.22, mouth: "smirk", browAng: 0.05, pupil: 0.8 },
  han_read: { lidL: 0.4, lidR: 0.4, mouth: "flat", browAng: 0.18, pupil: 0.7, gaze: [0.1, 0] },
  han_wait: { lidL: 0.3, lidR: 0.3, mouth: "flat", browAng: 0.02, pupil: 0.75, gaze: [0.4, 0] },
  han_cold: { lidL: 0.45, lidR: 0.45, mouth: "flat", browAng: 0.25, pupil: 0.6 },
  guest_laugh: { lidL: 0, lidR: 0, mouth: "grin", closedArc: true, blush: 0.3 },
  guest_happy: { lidL: 0.1, lidR: 0.1, mouth: "smile", blush: 0.2 },
  guest_puzzled: { lidL: 0.15, lidR: 0.15, mouth: "frown", browAng: -0.3, browY: 0.01, gaze: [0.3, 0.3] },
  cop_stern: { lidL: 0.25, lidR: 0.25, mouth: "flat", browAng: 0.25 },
  // EP60
  peter_tired: { lidL: 0.42, lidR: 0.42, mouth: "flat", browAng: -0.22, browY: 0.006, gaze: [0, 0.25] },
  peter_grief: { lidL: 0.35, lidR: 0.35, mouth: "frown", browAng: -0.5, browY: 0.012, tears: 0.55, gaze: [0, 0.2] },
  peter_hope: { lidL: 0.05, lidR: 0.05, mouth: "o", browAng: -0.3, browY: 0.012, pupil: 1.1, tears: 0.3 },
  peter_numb: { lidL: 0.3, lidR: 0.3, mouth: "flat", browAng: -0.12, pupil: 0.8 },
  peter_lost: { lidL: 0.1, lidR: 0.1, mouth: "o", browAng: -0.4, browY: 0.01, pupil: 0.75, tears: 0.35 },
  peter_happy: { lidL: 0.05, lidR: 0.05, mouth: "smile", blush: 0.25 },
  peter_laugh: { lidL: 0, lidR: 0, mouth: "grin", closedArc: true, blush: 0.25 },
  mj_calm: { lidL: 0.22, lidR: 0.22, mouth: "smile", browAng: -0.18, browY: 0.004, tears: 0.25 },
  mj_love: { lidL: 0.08, lidR: 0.08, mouth: "smile", blush: 0.35 },
  mj_laugh: { lidL: 0, lidR: 0, mouth: "grin", closedArc: true, blush: 0.35 },
  mj_yes: { lidL: 0.45, lidR: 0.45, mouth: "smile", browAng: -0.3, browY: 0.008, tears: 0.5 },
  mj_flat: { lidL: 0.15, lidR: 0.15, mouth: "flat", browAng: 0.0, gaze: [0.5, 0] },
  may_sleep: { lidL: 0.92, lidR: 0.92, mouth: "flat", browAng: -0.1 },
  may_smile: { lidL: 0.2, lidR: 0.2, mouth: "smile", blush: 0.25 },
  meph_smile: { lidL: 0.28, lidR: 0.28, mouth: "smirk", browAng: 0.18, pupil: 0.55 },
  meph_calm: { lidL: 0.3, lidR: 0.3, mouth: "smile", browAng: 0.1, pupil: 0.55 },
  doc_sorry: { lidL: 0.35, lidR: 0.35, mouth: "frown", browAng: -0.35, browY: 0.008, gaze: [0, 0.3] },
  // EP59
  light_beg: { lidL: 0, lidR: 0, pupil: 0.55, mouth: "open", browAng: -0.45, browY: 0.012, tears: 0.6 },
  light_cold: { lidL: 0.35, lidR: 0.35, mouth: "flat", browAng: 0.22, pupil: 0.7 },
  light_wrong: { lidL: 0.3, lidR: 0.3, mouth: "grin", browAng: 0.3, pupil: 0.6 },
  misa_smile: { lidL: 0.05, lidR: 0.05, mouth: "smile", blush: 0.35 },
  misa_love: { lidL: 0, lidR: 0, mouth: "smile", closedArc: true, blush: 0.45 },
  mtf_open: { lidL: 0, lidR: 0, mouth: "o", pupil: 0.55, browY: 0.006 },
  scp_none: { lidL: 0, lidR: 0, mouth: "none" },
  // EP56
  l_read: { lidL: 0.25, lidR: 0.25, mouth: "flat", pupil: 0.72, gaze: [0, 0.45] },
  l_see: { lidL: 0, lidR: 0, mouth: "o", pupil: 0.6, browY: 0.004 },
  johan_smile: { lidL: 0.32, lidR: 0.32, mouth: "smile", browAng: -0.08, pupil: 0.95 },
  johan_soft: { lidL: 0.42, lidR: 0.42, mouth: "smile", browAng: -0.12, gaze: [0.15, 0] },
  johan_less: { lidL: 0.25, lidR: 0.25, mouth: "smirk", browAng: 0.05 },
  johan_still: { lidL: 0.15, lidR: 0.15, mouth: "flat", browAng: 0.15, pupil: 0.85 },
  vic_smile: { lidL: 0.3, lidR: 0.3, mouth: "smile", pupil: 0.55, gaze: [0.2, -0.35] },
  watari_calm: { lidL: 0.4, lidR: 0.4, mouth: "flat", browAng: -0.08 },
  // EP55
  alf_warm: { lidL: 0.4, lidR: 0.4, mouth: "smile", browAng: -0.12 },
  alf_tired: { lidL: 0.55, lidR: 0.55, mouth: "flat", browAng: -0.18, pupil: 0.9 },
  alf_resolve: { lidL: 0.3, lidR: 0.3, mouth: "flat", browAng: 0.08 },
  alf_speak: { lidL: 0.35, lidR: 0.35, mouth: "open", browAng: 0.0 },
  alf_wince: { lidL: 0.6, lidR: 0.75, mouth: "tch", browAng: -0.25 },
  alf_dying: { lidL: 0.82, lidR: 0.82, mouth: "smile", browAng: -0.2, pupil: 0.8 },
  alf_gone: { lidL: 1, lidR: 1, mouth: "flat" },
  bruce_public: { lidL: 0.42, lidR: 0.42, mouth: "smile", browAng: 0.05 },
  light_calm: { lidL: 0.3, lidR: 0.3, mouth: "flat", browAng: 0.1 },
  light_smirk: { lidL: 0.38, lidR: 0.25, mouth: "smirk", browAng: 0.15 },
  light_listen: { lidL: 0.2, lidR: 0.2, mouth: "flat", gaze: [-0.3, 0.1], browAng: 0.05 },
  light_shock: { lidL: 0, lidR: 0, mouth: "o", browY: 0.006, pupil: 0.7 },
  doc_grim: { lidL: 0.4, lidR: 0.4, mouth: "frown", browAng: -0.1 },
  jane_calm: { lidL: 0.35, lidR: 0.35, mouth: "smile", browAng: -0.05 },
  jane_smirk: { lidL: 0.42, lidR: 0.3, mouth: "smirk", browY: 0.003, browAng: -0.1 },
  jane_closed: { lidL: 1, lidR: 1, mouth: "smile" },
  jane_read: { lidL: 0.45, lidR: 0.45, mouth: "flat", gaze: [0.15, 0], browAng: 0.1 },
  dex_smile: { lidL: 0.15, lidR: 0.15, mouth: "grin", browY: 0.004 },
  dex_blank: { lidL: 0.3, lidR: 0.3, mouth: "flat" },
  dex_cold: { lidL: 0.45, lidR: 0.45, mouth: "flat", browAng: 0.2 },
  dex_alert: { lidL: 0.0, lidR: 0.0, mouth: "o", pupil: 0.8, browY: 0.005 },
  dex_glance: { lidL: 0.1, lidR: 0.1, mouth: "flat", gaze: [0.85, 0.15], pupil: 0.85 },
  cop_hard: { lidL: 0.35, lidR: 0.35, mouth: "frown", browAng: 0.3 },
  cop_shock: { lidL: 0, lidR: 0, mouth: "o", browY: 0.005 },
  doom_still: { mouth: "none" },
  maho_idle: { mouth: "flat" },
  maho_roar: { mouth: "open" },
  master_dead: { lidL: 1, lidR: 1, mouth: "o" },
  // ---- EP07
  bat_stern: { lidL: 0.35, lidR: 0.35, mouth: "flat", browAng: 0.3 },
  bat_grit: { lidL: 0.5, lidR: 0.5, mouth: "tch", browAng: 0.45 },
  bat_strain: { lidL: 0.6, lidR: 0.45, mouth: "open", browAng: 0.5 },
  bat_smirk: { lidL: 0.4, lidR: 0.4, mouth: "smirk", browAng: 0.25 },
  mak_calm: { lidL: 0.42, lidR: 0.42, mouth: "smile", pupil: 0.9, browAng: -0.05 },
  mak_order: { lidL: 0.55, lidR: 0.55, mouth: "flat", pupil: 0.8, browAng: 0.05 },
  mak_crack: { lidL: 0.0, lidR: 0.0, mouth: "o", pupil: 0.65, browY: 0.006, browAng: -0.15 },
  mak_rage: { lidL: 0.3, lidR: 0.3, mouth: "open", pupil: 0.7, browAng: 0.5 },
  mak_frozen: { lidL: 0.05, lidR: 0.05, mouth: "o", pupil: 0.55, browY: 0.005, browAng: -0.1 },
  swat_hollow: { lidL: 0.3, lidR: 0.3, pupil: 0.3, mouth: "flat", browY: 0.003 },
  swat_alarm: { lidL: 0.0, lidR: 0.0, pupil: 0.8, mouth: "o", browY: 0.006, browAng: -0.1 },
  swat_ko: { lidL: 1, lidR: 1, mouth: "o" },
  cit_hollow: { lidL: 0.25, lidR: 0.25, pupil: 0.3, mouth: "flat" },
  default_bored: { lidL: 0.55, lidR: 0.55, mouth: "flat", browY: -0.002, browAng: 0.05 },
  smirk: { lidL: 0.45, lidR: 0.45, mouth: "smirk", browY: 0.0, browAng: 0.0 },
  tch: { lidL: 0.62, lidR: 0.45, mouth: "tch", browY: -0.004, browAng: 0.25, gaze: [-0.5, 0] },
  yawn: { lidL: 0.92, lidR: 0.92, mouth: "yawn", browY: 0.006, browAng: -0.15, tears: 1 },
  eyes_open_rare: { lidL: 0.0, lidR: 0.0, mouth: "flat", pupil: 0.85, browY: 0.002, browAng: 0.2 },
  sleepy_one_eye: { lidL: 1.0, lidR: 0.4, mouth: "flat", browY: -0.002 },
  eyes_closed: { lidL: 1, lidR: 1, mouth: "flat" },
  nervous: { lidL: 0.05, lidR: 0.05, mouth: "frown", pupil: 0.55, browY: 0.008, browAng: -0.35, blush: 0.3 },
  frozen_shock: { lidL: 0, lidR: 0, mouth: "none", pupil: 0.45, glow: true },
  calm_smile: { lidL: 0.35, lidR: 0.35, mouth: "smile" },
  laugh: { closedArc: true, mouth: "grin", blush: 0.8, browY: 0.008 },
  // L: wide unblinking stare, tiny pupils; the rest are small shifts of it
  l_stare: { lidL: 0.06, lidR: 0.06, pupil: 0.62, mouth: "flat", browY: 0.0 },
  l_think: { lidL: 0.12, lidR: 0.12, pupil: 0.62, gaze: [0.4, -0.6], mouth: "flat", browY: 0.004 },
  l_eat: { lidL: 0.06, lidR: 0.06, pupil: 0.62, mouth: "o", browY: 0.0 },
  l_smile: { lidL: 0.2, lidR: 0.2, pupil: 0.62, mouth: "smirk", browY: 0.002 },
  l_alert: { lidL: 0, lidR: 0, pupil: 0.45, mouth: "flat", browY: 0.008, browAng: -0.15 },
  phone_smile: { lidL: 0.4, lidR: 0.4, gaze: [0, 0.6], mouth: "smile" },
  // EP03
  gojo_grin: { lidL: 0.1, lidR: 0.1, mouth: "grin", browY: 0.004, pupil: 0.8 },
  gojo_smile: { lidL: 0.25, lidR: 0.25, mouth: "smile", browY: 0.002, pupil: 0.8 },
  gojo_calm: { lidL: 0.3, lidR: 0.3, mouth: "flat", pupil: 0.8 },
  gojo_surprise: { lidL: 0, lidR: 0, mouth: "o", browY: 0.01, pupil: 0.6 },
  kid_scared: { lidL: 0, lidR: 0, mouth: "frown", pupil: 0.5, browY: 0.008, browAng: -0.35 },
  thug_angry: { lidL: 0.15, lidR: 0.15, mouth: "open", browAng: 0.45, browY: -0.003 },
  thug_shock: { lidL: 0, lidR: 0, mouth: "o", pupil: 0.45, browY: 0.01 },
  kira_grin: { lidL: 0.32, lidR: 0.32, mouth: "grin", browAng: 0.38, browY: -0.003, gaze: [0, 0.35] },
  kira_focus: { lidL: 0.28, lidR: 0.28, mouth: "flat", browAng: 0.32, gaze: [0, 0.55] },
  kira_smirk: { lidL: 0.3, lidR: 0.3, mouth: "smirk", browAng: 0.3 },
  ryuk_grin: { lidL: 0, lidR: 0, pupil: 0.5, mouth: "grin", browAng: 0.1 },
  gojo_pain: { lidL: 0.5, lidR: 0.5, mouth: "frown", browAng: -0.35, browY: 0.006 },
  gojo_still: { lidL: 1, lidR: 1, mouth: "flat" },
  crush_blush: { closedArc: true, mouth: "smile", blush: 1 },
  jotaro_stern: { lidL: 0.42, lidR: 0.42, mouth: "flat", browAng: 0.4, browY: -0.004 },
  jotaro_yare: { lidL: 0.6, lidR: 0.6, mouth: "tch", browAng: 0.25, gaze: [-0.3, 0] },
  jotaro_soft: { lidL: 0.45, lidR: 0.45, mouth: "smile", browAng: 0.05 },
  sp_stern: { lidL: 0.3, lidR: 0.3, mouth: "flat", browAng: 0.5, pupil: 0.7 },
  sp_ora: { lidL: 0.1, lidR: 0.1, mouth: "yawn", browAng: 0.6, pupil: 0.6 },
  doll_stare: { lidL: 0, lidR: 0, pupil: 0.75, mouth: "smile" },
  player_fear: { lidL: 0, lidR: 0, pupil: 0.5, mouth: "frown", browAng: -0.35, browY: 0.008 },
  oldman_kind: { lidL: 0.55, lidR: 0.55, mouth: "smile", browAng: -0.1 },
  oldman_reveal: { lidL: 0.35, lidR: 0.35, mouth: "smirk", browAng: 0.25 },
  johan_calm: { lidL: 0.32, lidR: 0.32, mouth: "smile", browAng: -0.05, pupil: 0.75 },
  johan_eerie: { lidL: 0.02, lidR: 0.02, mouth: "smile", pupil: 0.42, browAng: -0.1 },
  johan_whisper: { lidL: 0.45, lidR: 0.45, mouth: "smirk", pupil: 0.7, gaze: [-0.4, 0] },
  walter_glare: { lidL: 0.4, lidR: 0.4, mouth: "frown", browAng: 0.45, browY: -0.004 },
  walter_yell: { lidL: 0.05, lidR: 0.05, mouth: "open", browAng: 0.55, pupil: 0.6 },
  walter_smug: { lidL: 0.35, lidR: 0.35, mouth: "smirk", browAng: 0.2 },
  walter_twitch: { lidL: 0.7, lidR: 0.15, mouth: "tch", browAng: 0.4 },
  walter_shock: { lidL: 0, lidR: 0, mouth: "o", pupil: 0.5, browY: 0.008 },
  hench_hollow: { lidL: 0.25, lidR: 0.25, pupil: 0.3, mouth: "flat", browY: 0.004 },
  hench_alarm: { lidL: 0, lidR: 0, pupil: 0.5, mouth: "o", browAng: -0.3, browY: 0.008 },
};

// ---------------------------------------------------------------- poses (radians)
export type Arm = {
  lift: number; out: number; elbow: number; twist?: number; curl: number; thumb?: number; wrist?: number;
  // ---- hand kit (EP56): per-finger curl [index, middle, ring, pinky] 0..1 (overrides curl), finger spread 0..1,
  // thumb opposition 0..1 (across the palm), wrist flexion toward the palm (rad), held-prop inertia lag (rad)
  fingers?: number[]; spread?: number; thumbOp?: number; wristFlex?: number; sway?: number;
};
export type Leg = { lift: number; out: number; knee: number; foot?: number };
export type Pose = {
  armL: Arm;
  armR: Arm;
  legL: Leg;
  legR: Leg;
  spine?: number; // + = forward bend
  twist?: number; // torso yaw
  headYaw?: number;
  headPitch?: number; // + = look down
  headRoll?: number;
  hipDrop?: number; // m
  breathe?: number; // 0..1
  cape?: number[]; // physics: cape panel angles (rad, + = swung back), from physkit.capeChain
  page?: number; // EP56: the held case file's page count (continuous: 2.4 = third page 40% turned)
  fileShut?: number; // EP56: 0 = file open, 1 = cover slammed shut
  braid?: number; // physics: braid swing (rad), from physkit.braidSwing
  wheel?: number; // Mahoraga's wheel angle (rad), turned in 45-degree clicks with a spring overshoot
  wheelWob?: number; // physics: the wheel's wobble/bob after a hit or click (rad)
  flutter?: number; // physics: impulse that flares skirt/hakama panels (hit shockwave, blast backwash)
};

const relaxedArm: Arm = { lift: 0.06, out: 0.1, elbow: 0.16, curl: 0.35, thumb: 0.2 };
const straightLeg: Leg = { lift: 0, out: 0.02, knee: 0.02 };

// L's crouch: feet ON the seat (seat top 0.5 m), knees up to the chest.
const crouchLegs = { legL: { lift: 2.3, out: 0.16, knee: 2.55, foot: 0.25 }, legR: { lift: 2.3, out: 0.16, knee: 2.55, foot: 0.25 } };
export const POSES: Record<string, Pose> = {
  crouch_chair: {
    ...crouchLegs, armL: { lift: 0.95, out: 0.05, elbow: 0.75, curl: 0.5 }, armR: { lift: 0.95, out: 0.05, elbow: 0.75, curl: 0.5 },
    spine: 0.42, headPitch: -0.32, hipDrop: 0.21,
  },
  crouch_type: {
    ...crouchLegs, armL: { lift: 1.2, out: 0.0, elbow: 0.55, curl: 0.25 }, armR: { lift: 1.2, out: 0.0, elbow: 0.55, curl: 0.25 },
    spine: 0.48, headPitch: -0.28, hipDrop: 0.21,
  },
  crouch_eat: {
    ...crouchLegs, armL: { lift: 0.95, out: 0.05, elbow: 0.75, curl: 0.6 }, armR: { lift: 1.25, out: -0.1, elbow: 2.05, curl: 0.7, thumb: 0.8 },
    spine: 0.4, headPitch: -0.3, hipDrop: 0.21,
  },
  crouch_think: {
    ...crouchLegs, armL: { lift: 0.95, out: 0.05, elbow: 0.75, curl: 0.5 }, armR: { lift: 1.05, out: -0.12, elbow: 2.35, curl: 0.85, thumb: 0.2, twist: -0.4 },
    spine: 0.4, headPitch: -0.24, headRoll: 0.08, hipDrop: 0.21,
  },
  stand_idle: { armL: relaxedArm, armR: relaxedArm, legL: straightLeg, legR: straightLeg, spine: 0.02 },
  slouch: {
    armL: { lift: -0.18, out: 0.14, elbow: 0.5, curl: 0.9, thumb: 0.4 },
    armR: { lift: -0.18, out: 0.14, elbow: 0.5, curl: 0.9, thumb: 0.4 },
    legL: { lift: 0.04, out: 0.05, knee: 0.08 }, legR: { lift: -0.02, out: 0.03, knee: 0.02 },
    spine: 0.12, headPitch: -0.08, hipDrop: 0.01,
  },
  seal_anticip: {
    armL: { lift: 0.25, out: 0.18, elbow: 0.7, curl: 0.5 }, armR: { lift: 0.25, out: 0.18, elbow: 0.7, curl: 0.5 },
    legL: straightLeg, legR: { lift: -0.06, out: 0.06, knee: 0.1 }, spine: -0.04, headPitch: -0.05,
  },
  seal_rat: {
    armL: { lift: 1.02, out: -0.05, elbow: 1.35, curl: 0.85, thumb: 0.9, twist: -0.68, wrist: 0.25 },
    armR: { lift: 1.02, out: -0.05, elbow: 1.35, curl: 0.85, thumb: 0.9, twist: -0.68, wrist: 0.25 },
    legL: { lift: 0.0, out: 0.08, knee: 0.06 }, legR: { lift: -0.04, out: 0.1, knee: 0.1 }, spine: 0.06, headPitch: 0.06,
  },
  rj_props: {
    armL: { lift: 0.02, out: 0.12, elbow: 0.08, curl: 0.95, thumb: 0.9 },
    armR: { lift: 0.18, out: 0.08, elbow: 0.45, curl: 0.85, thumb: 0.8 },
    legL: straightLeg, legR: { lift: 0.0, out: 0.03, knee: 0.03 }, spine: 0.05, headPitch: 0.05,
  },
  follower_knife: {
    armL: { lift: 0.2, out: 0.2, elbow: 0.5, curl: 0.6 },
    armR: { lift: 0.35, out: 0.12, elbow: 0.75, curl: 0.95, thumb: 0.9 },
    legL: { lift: 0.18, out: 0.04, knee: 0.3 }, legR: { lift: -0.12, out: 0.04, knee: 0.25 }, spine: 0.22, headPitch: -0.12, hipDrop: 0.05,
  },
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const mixArm = (a: Arm, b: Arm, k: number): Arm => ({
  lift: lerp(a.lift, b.lift, k), out: lerp(a.out, b.out, k), elbow: lerp(a.elbow, b.elbow, k),
  twist: lerp(a.twist ?? 0, b.twist ?? 0, k), curl: lerp(a.curl, b.curl, k), thumb: lerp(a.thumb ?? 0, b.thumb ?? 0, k),
  wrist: lerp(a.wrist ?? 0, b.wrist ?? 0, k),
});
const mixLeg = (a: Leg, b: Leg, k: number): Leg => ({
  lift: lerp(a.lift, b.lift, k), out: lerp(a.out, b.out, k), knee: lerp(a.knee, b.knee, k), foot: lerp(a.foot ?? 0, b.foot ?? 0, k),
});
export const mixPose = (a: Pose, b: Pose, k: number): Pose => ({
  armL: mixArm(a.armL, b.armL, k), armR: mixArm(a.armR, b.armR, k), legL: mixLeg(a.legL, b.legL, k), legR: mixLeg(a.legR, b.legR, k),
  spine: lerp(a.spine ?? 0, b.spine ?? 0, k), twist: lerp(a.twist ?? 0, b.twist ?? 0, k),
  headYaw: lerp(a.headYaw ?? 0, b.headYaw ?? 0, k), headPitch: lerp(a.headPitch ?? 0, b.headPitch ?? 0, k),
  headRoll: lerp(a.headRoll ?? 0, b.headRoll ?? 0, k), hipDrop: lerp(a.hipDrop ?? 0, b.hipDrop ?? 0, k),
  breathe: lerp(a.breathe ?? 0, b.breathe ?? 0, k),
});

// Measured from the 23 reference frames (docs/lps/07-camera-lighting.md).
export const LIGHT_TARGET = { meanL: 41, p5: 12, p95: 82, sat: 0.31 };
export const CAPTION_YELLOW = "#FFE45C";
