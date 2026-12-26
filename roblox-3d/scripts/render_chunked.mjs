// Resumable render: node scripts/render_chunked.mjs <CompositionId> <out.mp4> [workDir]
// Renders the video in 100-frame pieces (kept in workDir, skipped when already done),
// renders the audio once, then joins everything. Safe to re-run after a restart.
// SCALE=0.25 draws a small silent copy: the "second look" that finish.py compares with the real video.
// CONCURRENCY = how many BROWSERS work side by side, each with ONE page. Never several pages in one browser: they disturb each
// other's drawing and in busy scenes 1 frame in 10 lost its balls, or half of them (Dec 25 2026). Same speed, no broken frames.
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [id, out, workArg] = process.argv.slice(2);
const work = path.resolve(workArg ?? `${out}.parts`);
fs.mkdirSync(work, { recursive: true });
const CHUNK = 100;
const scale = Number(process.env.SCALE ?? 1);
const chromiumOptions = { gl: "swangle" };
const browserExecutable = "/opt/pw-browsers/chromium";

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
process.on("exit", () => fs.rmSync(serveUrl, { recursive: true, force: true })); // a full copy of public/: do not leave it behind
const open = () => openBrowser("chrome", { browserExecutable, chromiumOptions });
const browser = await open();
const base = { serveUrl, puppeteerInstance: browser, chromiumOptions, browserExecutable, inputProps: {} };
const composition = await selectComposition({ ...base, id });
const total = composition.durationInFrames;

const parts = [];
const todo = [];
for (let start = 0; start < total; start += CHUNK) {
  const end = Math.min(total - 1, start + CHUNK - 1);
  const file = path.join(work, `v_${String(start).padStart(6, "0")}.mp4`);
  parts.push(file);
  if (!fs.existsSync(`${file}.done`)) todo.push({ start, end, file });
}
const worker = async () => {
  if (!todo.length) return;
  const own = await open();
  for (let job = todo.shift(); job; job = todo.shift()) {
    const t = Date.now();
    await renderMedia({ ...base, puppeteerInstance: own, composition, codec: "h264", outputLocation: job.file, frameRange: [job.start, job.end], muted: true, concurrency: 1, scale, overwrite: true });
    fs.writeFileSync(`${job.file}.done`, "");
    console.log(`${id}: frames ${job.start}-${job.end} of ${total} in ${Math.round((Date.now() - t) / 1000)}s`);
  }
  await own.close({ silent: true });
};
await Promise.all(Array.from({ length: Number(process.env.CONCURRENCY ?? 4) }, worker));
const list = path.join(work, "list.txt");
fs.writeFileSync(list, parts.map((p) => `file '${p}'`).join("\n"));
if (scale !== 1) {
  await browser.close({ silent: true });
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", out]);
  console.log(`${id}: small copy done -> ${out}`);
  process.exit(0);
}
const audio = path.join(work, "audio.wav"); // wav, not raw .aac: raw ADTS loses the encoder delay and plays ~44 ms late
if (!fs.existsSync(`${audio}.done`)) {
  await renderMedia({ ...base, composition, codec: "wav", outputLocation: audio, overwrite: true });
  fs.writeFileSync(`${audio}.done`, "");
}
await browser.close({ silent: true });

execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-i", audio, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out]);
console.log(`${id}: done -> ${out}`);
