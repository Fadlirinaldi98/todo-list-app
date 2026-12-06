import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Stills for the full-length Remotion-first composition (VideoPanjang):
// one rich moment per segment + emphasis checks. Output: stills/long/*.png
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

// [name, global frame]
const jobs = [
  ["s01-lt", 40],
  ["s01-emphasis", 210],
  ["s01-route", 560],
  ["s01-manhattan", 770],
  ["s02-malaka", 1600],
  ["s03-yupa", 2700],
  ["s04-cow", 3372],
  ["s05-borobudur", 4626],
  ["s06-majapahit", 5554],
  ["s07-naskah", 6501],
  ["s08-australia", 7592],
  ["s09-pinisi", 8732],
  ["s10-jakarta", 9660],
  ["s11-rute-eropa", 10548],
  ["s12-vs", 11369],
  ["s13-batavia", 12509],
  ["s14-diponegoro", 13295],
  ["s15-radya", 14389],
  ["s16-sumedang", 15527],
  ["s17-kartini", 16510],
  ["s18-sumpah", 17433],
  ["s19-bahasa", 18444],
  ["s20-bpupki", 19137],
  ["s21-proklamasi", 20136],
  ["s22-bendera", 21092],
  ["s23-radio", 21790],
  ["s24-pesawat", 22585],
  ["s25-kaa", 23763],
  ["s26-gbk", 24666],
  ["s27-emphasis", 25320],
  ["s27-pulau", 25710],
  ["s28-penutup", 26341],
];

for (const [name, frame] of jobs) {
  await renderStill({
    composition: comp,
    serveUrl,
    frame,
    browserExecutable: BROWSER,
    output: path.join(projectDir, "stills", "long", `${name}.png`),
    overwrite: true,
  });
  console.log("STILL OK", name, frame);
}
console.log("ALL LONG STILLS DONE");
