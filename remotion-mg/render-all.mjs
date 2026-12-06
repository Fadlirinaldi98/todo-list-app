import { bundle } from "@remotion/bundler";
import { selectComposition, renderMedia } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(projectDir, "kisah-sejarah-run3");
fs.mkdirSync(outDir, { recursive: true });

const FPS = 30;

// Single source of truth, shared with src/FinalVideo.tsx.
const DATA = JSON.parse(
  fs.readFileSync(path.join(projectDir, "overlays.json"), "utf8")
);
const SEG_START = Object.fromEntries(
  Object.entries(DATA.segmentStart).map(([k, v]) => [Number(k), v])
);
const LT_TITLES = Object.fromEntries(
  Object.entries(DATA.lowerThirdTitles).map(([k, v]) => [Number(k), v])
);
const EMPHASIS = Object.fromEntries(
  Object.entries(DATA.emphasis).map(([k, v]) => [Number(k), v])
);
const DIAGRAMS = DATA.diagrams;

const round2 = (n) => Math.round(n * 100) / 100;
const pad = (n) => String(n).padStart(2, "0");

// Build the job list.
const jobs = [];
for (let seg = 1; seg <= 28; seg++) {
  jobs.push({
    file: `lt-${pad(seg)}.mov`,
    type: "lower-third",
    segment: seg,
    compId: "LowerThird",
    start: round2(SEG_START[seg] + 0.3),
    duration: 3.5,
    props: { title: LT_TITLES[seg], kicker: seg === 28 ? "Penutup" : "Kisah Sejarah" },
    label: LT_TITLES[seg],
  });
}
for (const [segStr, text] of Object.entries(EMPHASIS)) {
  const seg = Number(segStr);
  // seg01 emphasis at +5s; seg27 emphasis after its diagram (+13s); others +6s.
  const offset = seg === 1 ? 5 : seg === 27 ? 13 : 6;
  jobs.push({
    file: `em-${pad(seg)}.mov`,
    type: "emphasis",
    segment: seg,
    compId: "Emphasis",
    start: round2(SEG_START[seg] + offset),
    duration: 4.0,
    props: { text },
    label: text,
  });
}
for (const d of DIAGRAMS) {
  jobs.push({
    file: `dg-${pad(d.seg)}.mov`,
    type: "diagram",
    segment: d.seg,
    compId: "DiagramShow",
    start: round2(SEG_START[d.seg] + d.startOffset),
    duration: 6.0,
    props: { image: d.image, title: d.title },
    label: d.title,
  });
}
jobs.sort((a, b) => a.start - b.start);

const manifestPath = path.join(outDir, "manifest.json");
const writeManifest = (entries) => {
  fs.writeFileSync(
    manifestPath,
    JSON.stringify(
      {
        video: "Kisah Sejarah Dunia run3 (test, CapCut x Remotion)",
        resolution: "2560x1440",
        fps: FPS,
        format: "ProRes 4444 MOV with alpha (yuva444p10le)",
        overlays: entries,
      },
      null,
      2
    )
  );
};

console.log("Bundling...");
const serveUrl = await bundle({
  entryPoint: path.join(projectDir, "src/index.ts"),
  publicDir: path.join(projectDir, "public"),
  onProgress: () => {},
});
console.log("Bundle ready:", serveUrl);

const BROWSER = process.env.REMOTION_BROWSER || null;

const done = [];
const failed = [];
// Resume support: keep previously finished entries.
if (fs.existsSync(manifestPath)) {
  try {
    const prev = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    for (const e of prev.overlays ?? []) {
      if (fs.existsSync(path.join(outDir, e.file))) done.push(e);
    }
  } catch {}
}

for (const job of jobs) {
  const outPath = path.join(outDir, job.file);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 10000) {
    console.log(`SKIP ${job.file} (exists)`);
    if (!done.find((e) => e.file === job.file)) {
      done.push({
        file: job.file, start: job.start, duration: job.duration,
        type: job.type, segment: job.segment, text: job.label,
      });
      writeManifest(done);
    }
    continue;
  }
  console.log(`RENDER ${job.file} [${job.compId}] start=${job.start}s ...`);
  const t0 = Date.now();
  try {
    const comp = await selectComposition({
      serveUrl,
      id: job.compId,
      inputProps: job.props,
      ...(BROWSER ? { browserExecutable: BROWSER } : {}),
    });
    await renderMedia({
      composition: comp,
      serveUrl,
      codec: "prores",
      // NOTE: the option name is proResProfile (capital R). A lowercase
      // "proresProfile" is silently ignored by Remotion 4.0.548 and the
      // render falls back to profile 3 (ProRes HQ), which CANNOT carry
      // alpha — that was the 2026-12-06 overlay bug (yuv444p10le, no alpha).
      proResProfile: "4444",
      pixelFormat: "yuva444p10le",
      imageFormat: "png",
      outputLocation: outPath,
      ...(BROWSER ? { browserExecutable: BROWSER } : {}),
      concurrency: 2,
      overwrite: true,
    });
    const secs = ((Date.now() - t0) / 1000).toFixed(1);
    console.log(`OK ${job.file} in ${secs}s`);
    done.push({
      file: job.file, start: job.start, duration: job.duration,
      type: job.type, segment: job.segment, text: job.label,
    });
    writeManifest(done);
  } catch (err) {
    console.error(`FAIL ${job.file}: ${err.message}`);
    failed.push({ file: job.file, error: String(err.message).slice(0, 300) });
  }
}

console.log(`DONE ok=${done.length} failed=${failed.length}`);
if (failed.length) console.log("FAILED:", JSON.stringify(failed, null, 2));
