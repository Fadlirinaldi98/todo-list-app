import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = path.dirname(fileURLToPath(import.meta.url));
const BROWSER =
  "/home/hatch/workspace/remotion-mg/.browser/chrome-headless-shell-linux64/chrome-headless-shell";

const serveUrl = await bundle({
  entryPoint: path.join(projectDir, "src/index.ts"),
  publicDir: path.join(projectDir, "public"),
  onProgress: () => {},
});

const stills = [
  { comp: "LowerThird", frame: 45, props: { title: "Pulau Run Ditukar Manhattan", kicker: "Kisah Sejarah" }, out: "stills/lt-01-mid.png" },
  { comp: "LowerThird", frame: 45, props: { title: "Sunda Kelapa → Jakarta", kicker: "Kisah Sejarah" }, out: "stills/lt-10-mid.png" },
  { comp: "Emphasis", frame: 60, props: { text: "1667 — MANHATTAN DITUKAR PULAU RUN" }, out: "stills/em-01-mid.png" },
  { comp: "Emphasis", frame: 60, props: { text: "17.000+ PULAU" }, out: "stills/em-27-mid.png" },
  { comp: "DiagramShow", frame: 90, props: { image: "diagrams/diag_tukar.png", title: "Perjanjian Breda 1667 — Run Ditukar Manhattan" }, out: "stills/dg-01-mid.png" },
];

for (const s of stills) {
  const comp = await selectComposition({
    serveUrl, id: s.comp, inputProps: s.props, browserExecutable: BROWSER,
  });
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
console.log("ALL STILLS DONE");
