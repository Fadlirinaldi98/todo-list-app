import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Stills for the production 2-minute Short (ShortSeg01 = Short2MenitVideo)
// and the badge-fix check on the 28.8s mini (ShortSeg01Mini @22s).
const projectDir = path.dirname(fileURLToPath(import.meta.url));
const BROWSER =
  "/home/hatch/workspace/remotion-mg/.browser/chrome-headless-shell-linux64/chrome-headless-shell";

const serveUrl = await bundle({
  entryPoint: path.join(projectDir, "src/index.ts"),
  publicDir: path.join(projectDir, "public"),
  onProgress: () => {},
});

const jobs = [
  { id: "ShortSeg01Mini", frame: 660, out: "stills/mini-badge-t22.png" },
  { id: "ShortSeg01", frame: 60, out: "stills/short2-t2.png" },
  { id: "ShortSeg01", frame: 660, out: "stills/short2-t22.png" },
  { id: "ShortSeg01", frame: 1200, out: "stills/short2-t40.png" },
  { id: "ShortSeg01", frame: 1694, out: "stills/short2-t56.png" },
  { id: "ShortSeg01", frame: 2400, out: "stills/short2-t80.png" },
  { id: "ShortSeg01", frame: 3300, out: "stills/short2-t110.png" },
  { id: "ShortSeg01", frame: 3462, out: "stills/short2-t115.png" },
  { id: "ShortSeg01", frame: 3750, out: "stills/short2-t125.png" },
];

const comps = {};
for (const job of jobs) {
  if (!comps[job.id]) {
    comps[job.id] = await selectComposition({
      serveUrl,
      id: job.id,
      browserExecutable: BROWSER,
    });
    console.log(
      `Composition ${job.id}: ${comps[job.id].width}x${comps[job.id].height}, ${comps[job.id].durationInFrames} frames @${comps[job.id].fps}fps`
    );
  }
  await renderStill({
    composition: comps[job.id],
    serveUrl,
    frame: job.frame,
    browserExecutable: BROWSER,
    output: path.join(projectDir, job.out),
    overwrite: true,
  });
  console.log("STILL OK", job.out);
}
console.log("ALL SHORT2 STILLS DONE");
