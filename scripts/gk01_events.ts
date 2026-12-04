// Exports GK01 beat frames for the sound script:
//   npx esbuild scripts/gk01_events.ts --bundle --platform=node --format=esm --outfile=out/gk01_events.mjs
//   node out/gk01_events.mjs > out/gk01_events.json
import * as B from "../src/Gk01/beats";
import { HITS, HIT_ENDS } from "../src/Gk01/timing";

const out: Record<string, unknown> = { HITS, HIT_ENDS };
for (const [k, v] of Object.entries(B)) if (typeof v === "number" || Array.isArray(v)) out[k] = v;
console.log(JSON.stringify(out));
