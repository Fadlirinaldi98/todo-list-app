// Render still QC lokal memakai chrome-headless-shell yang sudah ada di VM
// (dipakai juga proyek Tubuh Kita run2). Env: REMOTION_BROWSER, OUT_DIR.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const browser = process.env.REMOTION_BROWSER;
const outDir = process.env.OUT_DIR || path.resolve(__dirname, "../stills");
fs.mkdirSync(outDir, { recursive: true });

const bundleLocation = await bundle({
  entryPoint: path.resolve(__dirname, "./src/index.ts"),
  webpackOverride: (c) => c,
});

// [compositionId, frame, namaFile]
const shots = JSON.parse(process.env.SHOTS || "[]");
for (const [id, frame, name] of shots) {
  const composition = await selectComposition({ serveUrl: bundleLocation, id, browserExecutable: browser });
  const output = path.join(outDir, name);
  await renderStill({ composition, serveUrl: bundleLocation, frame, output, browserExecutable: browser });
  console.log("still", name);
}
console.log("STILLS DONE");
