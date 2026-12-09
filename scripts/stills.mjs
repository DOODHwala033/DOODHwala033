import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
const [id, frameList, outDir, propsJson] = process.argv.slice(2);
const frames = frameList.split(",").map(Number);
const root = process.cwd();
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
// Browser: REMOTION_BROWSER (a Chrome/Chromium path) if set; in the cloud container the path in /tmp/br.txt;
// otherwise Remotion's own downloaded headless shell. GL: REMOTION_GL, else "swangle" (no GPU) in the container,
// "angle" (GPU) on a desktop.
const inBox = fs.existsSync("/tmp/br.txt");
const browserExecutable = process.env.REMOTION_BROWSER || (inBox ? fs.readFileSync("/tmp/br.txt", "utf8").trim() : null);
const gl = process.env.REMOTION_GL || (inBox ? "swangle" : "angle");
const inputProps = propsJson ? JSON.parse(propsJson) : {};
const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable, chromiumOptions: { gl } });
fs.mkdirSync(outDir, { recursive: true });
for (const frame of frames) {
  await renderStill({ composition, serveUrl, frame, inputProps, output: path.join(outDir, `f${String(frame).padStart(4, "0")}.jpg`), imageFormat: "jpeg", jpegQuality: 70, scale: 0.4, browserExecutable, chromiumOptions: { gl } });
  process.stdout.write(frame + " ");
}
