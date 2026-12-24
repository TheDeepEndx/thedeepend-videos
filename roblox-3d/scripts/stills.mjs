// Usage: node scripts/stills.mjs <CompositionId> <outDir> <frame,frame,...>   full-size PNGs named f<frame>.png
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
const [id, outDir, list] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const opts = { serveUrl: await bundle({ entryPoint: path.resolve("src/index.ts") }), chromiumOptions: { gl: "swangle" }, browserExecutable: "/opt/pw-browsers/chromium", inputProps: {} };
const browser = await openBrowser("chrome", { browserExecutable: opts.browserExecutable, chromiumOptions: opts.chromiumOptions });
const composition = await selectComposition({ ...opts, id, puppeteerInstance: browser });
for (const f of list.split(",").map(Number)) await renderStill({ ...opts, puppeteerInstance: browser, composition, frame: f, output: path.join(outDir, `f${f}.png`), imageFormat: "png" });
await browser.close({ silent: true });
