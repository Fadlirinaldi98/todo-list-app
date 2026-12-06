import { bundle } from "@remotion/bundler";
import { selectComposition, renderMedia } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Render the FULL-LENGTH Remotion-first Kisah Sejarah run3 video
// (composition VideoPanjang, 1920x1080, 880.71s) — the CapCut-base
// replacement. Intended for a GitHub Actions job (CPU render of 26.422
// frames takes a long time; split renders by frame ranges if needed).
// Output: out/video-panjang-kisah-sejarah-run3.mp4
const projectDir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(projectDir, "out");
const outPath = path.join(outDir, "video-panjang-kisah-sejarah-run3.mp4");
const BROWSER = process.env.REMOTION_BROWSER || null;
fs.mkdirSync(outDir, { recursive: true });

console.log("Bundling...");
const serveUrl = await bundle({
  entryPoint: path.join(projectDir, "src/index.ts"),
  publicDir: path.join(projectDir, "public"),
  onProgress: () => {},
});

const comp = await selectComposition({
  serveUrl,
  id: "VideoPanjang",
  ...(BROWSER ? { browserExecutable: BROWSER } : {}),
});
console.log(
  `Composition VideoPanjang: ${comp.width}x${comp.height}, ${comp.durationInFrames} frames @${comp.fps}fps`
);

await renderMedia({
  composition: comp,
  serveUrl,
  codec: "h264",
  pixelFormat: "yuv420p",
  crf: 18,
  audioCodec: "aac",
  outputLocation: outPath,
  ...(BROWSER ? { browserExecutable: BROWSER } : {}),
  concurrency: 2,
  overwrite: true,
});
console.log("LONG RENDER OK:", outPath);
