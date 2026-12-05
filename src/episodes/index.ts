import type { Episode } from "../LoreStyle/episode/types";
import exampleFounder from "./example-founder";
import swOpening from "./sw-opening";
import swOpening5s from "./sw-opening-5s";

// Register every episode here. Each one becomes two compositions in
// Remotion Studio: "<id>" (the video) and "<id>-sheet" (contact sheet).
export const EPISODES: Episode[] = [exampleFounder, swOpening, swOpening5s];
