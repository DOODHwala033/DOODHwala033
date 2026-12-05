// Style tokens decoded from the top Born in Lore videos.
// Every number is for a 1920x1080 frame (the 1280x720 measurements × 1.5).
// See docs/borninlore-decode/README.md for how each value was measured.
import "@fontsource/nunito/800.css";
import "@fontsource/nunito/900.css";
import "@fontsource/alegreya/700.css";
import "@fontsource/alegreya/800.css";
import "@fontsource/alegreya/700-italic.css";
import "@fontsource/permanent-marker/400.css";
import "@fontsource/grenze-gotisch/700.css";

export const FONTS = {
  // Labels, age tags, thumbnail words: heavy rounded sans
  label: "Nunito, sans-serif",
  // Chapter cards, watermark, newspaper headlines: bookish serif
  serif: "Alegreya, Georgia, serif",
  // Polaroid captions, red-marker circles and notes
  marker: "'Permanent Marker', cursive",
  // Chapter titles use an ornate, slightly gothic display serif
  chapter: "'Grenze Gotisch', Alegreya, serif",
};

// Outlines: never pure black. Warm near-black, slightly tinted by the scene.
export const INK = "#1f1612";

// Measured run widths: 3-4 px at 720p on characters, 1-2 px on background
// props. Converted to 1080p:
// v2: chibis measured separately: 4.5 px @720p (thicker than adults).
export const LINE = {
  chibi: 7, // chibi silhouette (babies, kids)
  character: 5, // adult silhouette
  inner: 3, // inner details: folds, eyebrows, pockets
  prop: 3.5, // props held / foreground objects
  background: 2, // background buildings (also blurred)
};

// One shadow tone per material: multiply the base by this colour.
export const SHADE = "rgba(40, 20, 60, 0.28)";

export type Mood = "dusk" | "night" | "interior" | "day" | "fire" | "scifi";

// Each mood = sky gradient, ground, rim light, ambient particles colour.
// Palettes are pulled from k-means clusters of the reference frames
// (docs/borninlore-decode/palettes.json).
export const MOODS: Record<
  Mood,
  {
    skyTop: string;
    skyBottom: string;
    ground: string;
    groundDark: string;
    rim: string;
    particle: string;
    vignette: number;
  }
> = {
  // Sunset desert / prairie: Ghost "Vernon", Arthur Morgan hero shots
  dusk: {
    skyTop: "#4a2c5e",
    skyBottom: "#e9a05b",
    ground: "#d29870",
    groundDark: "#835a38",
    rim: "#ffb347",
    particle: "#ffd9a0",
    vignette: 0.55,
  },
  // Blue moonlit bedrooms, streets: baby scenes, CJ night
  night: {
    skyTop: "#05040f",
    skyBottom: "#29203e",
    ground: "#1c162c",
    groundDark: "#0d0c0e",
    rim: "#8fb4ff",
    particle: "#c9d6ff",
    vignette: 0.7,
  },
  // Warm lamp-lit interiors: pubs, living rooms, cabins
  interior: {
    skyTop: "#31150a",
    skyBottom: "#6d3c23",
    ground: "#542812",
    groundDark: "#1a0b05",
    rim: "#ffcf7a",
    particle: "#ffe2b0",
    vignette: 0.6,
  },
  // Bright childhood days: playgrounds, Grove Street lawns
  day: {
    skyTop: "#5089b9",
    skyBottom: "#b3cee1",
    ground: "#60a93d",
    groundDark: "#43432e",
    rim: "#fff6d8",
    particle: "#ffffff",
    vignette: 0.25,
  },
  // War, burning houses, Kratos rage
  fire: {
    skyTop: "#110306",
    skyBottom: "#b56733",
    ground: "#642c1d",
    groundDark: "#391111",
    rim: "#ff7a2a",
    particle: "#ffb066",
    vignette: 0.7,
  },
  // Holograms, space, labs
  scifi: {
    skyTop: "#050718",
    skyBottom: "#282a55",
    ground: "#161e44",
    groundDark: "#070b2a",
    rim: "#5ee1ff",
    particle: "#9ff0ff",
    vignette: 0.65,
  },
};

export const SKIN = {
  light: { base: "#f2c9a0", shade: "#d9a27c" },
  tan: { base: "#d9a074", shade: "#b77a52" },
  brown: { base: "#9a6142", shade: "#764530" },
  dark: { base: "#6b4130", shade: "#4e2c20" },
};

export const UI = {
  labelText: "#ffffff",
  labelShadow: "rgba(20, 12, 8, 0.85)",
  tagBg: "#ffffff",
  tagText: "#1f1612",
  stampBg: "rgba(15, 12, 10, 0.78)",
  stampText: "#f3e9d8",
  bubbleBg: "#ffffff",
  marker: "#d6332a", // red marker: circles, crosses, dashed routes
  paper: "#efe2c4",
  paperDark: "#cdb48a",
};

// Pacing measured from the five videos
export const PACING = {
  wordsPerMinute: 154, // 149-160 across all five
  // v2 measurement (ORB feature matching between storyboard frames 4.95 s
  // apart): only 3-6 % of pairs are the same shot -> average shot ≈ 2-3 s.
  avgShotSeconds: 2.6,
  // Camera: ~30-60 % of shots are locked off; moving shots push in about
  // 2.3-3.2 % per 5 s (≈0.5-0.65 %/s) or pan ≈ 30 px/s at 1080p.
  pushInPerSecond: 0.006,
  panPxPerSecond: 30,
  chapterCount: 10, // prologue + I..IX, every video
};
