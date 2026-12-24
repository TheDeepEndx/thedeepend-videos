// Resumable render: node scripts/render_chunked.mjs <CompositionId> <out.mp4> [workDir]
// Renders the video in 300-frame pieces (kept in workDir, skipped when already done),
// renders the audio once, then joins everything. Safe to re-run after a restart.
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [id, out, workArg] = process.argv.slice(2);
const work = path.resolve(workArg ?? `${out}.parts`);
fs.mkdirSync(work, { recursive: true });
const CHUNK = 300;
const chromiumOptions = { gl: "swangle" };
const browserExecutable = "/opt/pw-browsers/chromium";

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browser = await openBrowser("chrome", { browserExecutable, chromiumOptions });
const base = { serveUrl, puppeteerInstance: browser, chromiumOptions, browserExecutable, inputProps: {} };
const composition = await selectComposition({ ...base, id });
const total = composition.durationInFrames;

const parts = [];
for (let start = 0; start < total; start += CHUNK) {
  const end = Math.min(total - 1, start + CHUNK - 1);
  const file = path.join(work, `v_${String(start).padStart(6, "0")}.mp4`);
  parts.push(file);
  if (fs.existsSync(`${file}.done`)) continue;
  const t = Date.now();
  await renderMedia({ ...base, composition, codec: "h264", outputLocation: file, frameRange: [start, end], muted: true, concurrency: Number(process.env.CONCURRENCY ?? 1), overwrite: true });
  fs.writeFileSync(`${file}.done`, "");
  console.log(`${id}: frames ${start}-${end} of ${total} in ${Math.round((Date.now() - t) / 1000)}s`);
}
const audio = path.join(work, "audio.wav"); // wav, not raw .aac: raw ADTS loses the encoder delay and plays ~44 ms late
if (!fs.existsSync(`${audio}.done`)) {
  await renderMedia({ ...base, composition, codec: "wav", outputLocation: audio, overwrite: true });
  fs.writeFileSync(`${audio}.done`, "");
}
await browser.close({ silent: true });

const list = path.join(work, "list.txt");
fs.writeFileSync(list, parts.map((p) => `file '${p}'`).join("\n"));
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-i", audio, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out]);
console.log(`${id}: done -> ${out}`);
