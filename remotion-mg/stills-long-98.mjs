import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Stills for the 98%-MG rebuild of VideoPanjang: one still inside the insert
// window of EVERY segment that had a photo/footage card (14 converted to
// MgCard + 3 kept PhotoCards). Output: stills/long98/*.png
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
  id: "VideoPanjang",
  browserExecutable: BROWSER,
});
console.log(
  `Composition VideoPanjang: ${comp.width}x${comp.height}, ${comp.durationInFrames} frames @${comp.fps}fps`
);

// [name, global frame] — each frame sits inside that segment's insert window
const jobs = [
  ["s01-card-mg", 760], // MgCard Castello map, window 695-825
  ["s03-card-mg", 2830], // MgCard Yupa, window 2757-2897
  ["s05-card-mg", 4680], // MgCard relief ship, window 4586-4766
  ["s07-card-mg", 6520], // MgCard lontar, window 6411-6611
  ["s08-card-mg", 7592], // MgCard pelari, window 7522-7692
  ["s09-card-mg", 8640], // MgCard pinisi build, window 8542-8722
  ["s11-card-mg", 9960], // MgCard nutmeg, window 9903-10018
  ["s12-card-mg", 11369], // MgCard clove, window 11249-11429
  ["s14-card-photo", 13295], // KEPT Diponegoro photo, window 13185-13335
  ["s15-card-mg", 14389], // MgCard gamelan, window 14299-14479
  ["s16-card-mg", 15527], // MgCard nisan, window 15442-15612
  ["s17-card-mg", 16370], // MgCard pen, window 16280-16450
  ["s21-card-photo", 20136], // KEPT Proklamasi photo, window 20046-20196
  ["s22-card-mg", 21092], // MgCard stitch, window 20962-21132
  ["s25-card-mg", 23763], // MgCard Gedung Merdeka, window 23658-23818
  ["s26-card-mg", 24666], // MgCard medal, window 24571-24721
  ["s27-card-footage", 25040], // KEPT Pexels islands clip, window 24965-25115
];

for (const [name, frame] of jobs) {
  await renderStill({
    composition: comp,
    serveUrl,
    frame,
    browserExecutable: BROWSER,
    output: path.join(projectDir, "stills", "long98", `${name}.png`),
    overwrite: true,
  });
  console.log("STILL OK", name, frame);
}
console.log("ALL 98% STILLS DONE");
