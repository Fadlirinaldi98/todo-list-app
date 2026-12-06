import { bundle } from "@remotion/bundler";
import { selectComposition, renderMedia } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Finishing render: composite ALL motion graphics over the CapCut raw video
// (public/base/base-video.mp4, 1080p) and render the FINAL video at
// 2560x1440 (overlays native 2K, base upscaled). Runs on GitHub Actions.
const projectDir = path.dirname(fileURLToPath(import.meta.url));
const basePath = path.join(projectDir, "public/base/base-video.mp4");
const outDir = path.join(projectDir, "kisah-sejarah-run3");
const outPath = path.join(outDir, "final-kisah-sejarah-run3-2k.mp4");
const BROWSER = process.env.REMOTION_BROWSER || null;

if (!fs.existsSync(basePath)) {
  console.error(
    "ERROR: base video tidak ditemukan di public/base/base-video.mp4 — " +
      "job finishing GitHub harus mengunduh ekspor CapCut ke path itu dulu."
  );
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });

const durationSeconds = parseFloat(
  execFileSync(
    "ffprobe",
    [
      "-v", "error",
      "-show_entries", "format=duration",
      "-of", "csv=p=0",
      basePath,
    ],
    { encoding: "utf8" }
  ).trim()
);
const durationInFrames = Math.round(durationSeconds * 30);
console.log(
  `Base video: ${durationSeconds.toFixed(2)}s -> ${durationInFrames} frames @30fps`
);

console.log("Bundling...");
const serveUrl = await bundle({
  entryPoint: path.join(projectDir, "src/index.ts"),
  publicDir: path.join(projectDir, "public"),
  onProgress: () => {},
});

const comp = await selectComposition({
  serveUrl,
  id: "FinalVideo",
  inputProps: { durationInFrames },
  ...(BROWSER ? { browserExecutable: BROWSER } : {}),
});
console.log(
  `Composition FinalVideo: ${comp.width}x${comp.height}, ${comp.durationInFrames} frames`
);

await renderMedia({
  composition: comp,
  serveUrl,
  codec: "h264",
  pixelFormat: "yuv420p",
  crf: 18,
  outputLocation: outPath,
  ...(BROWSER ? { browserExecutable: BROWSER } : {}),
  concurrency: 2,
  overwrite: true,
});
console.log("FINAL RENDER OK:", outPath);
