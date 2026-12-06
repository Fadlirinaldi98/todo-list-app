import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, "../out");
fs.mkdirSync(outDir, { recursive: true });
const output = path.join(outDir, "bumi-geografi-run1-short-2k.mp4");

const bundleLocation = await bundle({
  entryPoint: path.resolve(__dirname, "./src/index.ts"),
  webpackOverride: (c) => c,
});
const composition = await selectComposition({
  serveUrl: bundleLocation,
  id: "BumiGeografiShort",
});
console.log("rendering", composition.id, composition.durationInFrames, "frames ->", output);
await renderMedia({
  composition,
  serveUrl: bundleLocation,
  codec: "h264",
  outputLocation: output,
  crf: 18,
  concurrency: 2,
});
console.log("DONE", output);
