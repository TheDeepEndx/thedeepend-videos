// Usage: node scripts/qa.mjs <CompositionId> <outDir> [everySec=2.5] [scale=0.3]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [id, outDir, everyArg, scaleArg] = process.argv.slice(2);
const every = Number(everyArg ?? 2.5);
const scale = Number(scaleArg ?? 0.3);
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browser = await openBrowser("chrome", { browserExecutable: "/opt/pw-browsers/chromium", chromiumOptions: { gl: "swangle" } });
const opts = { serveUrl, puppeteerInstance: browser, chromiumOptions: { gl: "swangle" }, browserExecutable: "/opt/pw-browsers/chromium" };
const comp = await selectComposition({ ...opts, id, inputProps: {} });
const frames = [];
for (let f = Math.round(0.5 * comp.fps); f < comp.durationInFrames; f += Math.round(every * comp.fps)) frames.push(f);
frames.push(comp.durationInFrames - 1);
if (process.env.FRAMES) { frames.length = 0; frames.push(...process.env.FRAMES.split(",").map(Number)); }
let i = 0;
for (const frame of frames) {
  await renderStill({ ...opts, composition: comp, frame, output: path.join(outDir, `f${String(i++).padStart(3, "0")}.jpg`), imageFormat: "jpeg", scale, inputProps: {} });
}
await browser.close({ silent: true });
fs.rmSync(serveUrl, { recursive: true, force: true }); // the bundle is a full copy of public/: hundreds of them filled the disk
console.log(`${frames.length} stills, duration ${(comp.durationInFrames / comp.fps).toFixed(1)}s`);
