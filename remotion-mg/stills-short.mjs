import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Stills for the vertical Short (ShortSeg01) — map-style rebuild verification.
const projectDir = path.dirname(fileURLToPath(import.meta.url));
const BROWSER =
  "/home/hatch/workspace/remotion-mg/.browser/chrome-headless-shell-linux64/chrome-headless-shell";

const serveUrl = await bundle({
  entryPoint: path.join(projectDir, "src/index.ts"),
  publicDir: path.join(projectDir, "public"),
  onProgress: () => {},
});

const comp = await selectComposition({
  serveUrl,
  id: "ShortSeg01",
  browserExecutable: BROWSER,
});

const frames = [
  { frame: 60, out: "stills/short-map-t2.png" },
  { frame: 210, out: "stills/short-map-t7.png" },
  { frame: 390, out: "stills/short-map-t13.png" },
  { frame: 750, out: "stills/short-map-t25.png" },
];

for (const s of frames) {
  await renderStill({
    composition: comp,
    serveUrl,
    frame: s.frame,
    browserExecutable: BROWSER,
    output: path.join(projectDir, s.out),
    overwrite: true,
  });
  console.log("STILL OK", s.out);
}
console.log("ALL SHORT STILLS DONE");
