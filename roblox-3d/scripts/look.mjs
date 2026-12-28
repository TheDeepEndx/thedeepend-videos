// Quick stills: node scripts/look.mjs <entry> <CompositionId> <outDir> <frames> [scale] [publicDir]
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition, openBrowser } from "@remotion/renderer"; import path from "node:path"; import fs from "node:fs";
const [entry, id, out, frames, sc, pub] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve(entry), publicDir: path.resolve(pub ?? "lab-public") }); const x = "/opt/pw-browsers/chromium", g = { gl: "swangle" };
const browser = await openBrowser("chrome", { browserExecutable: x, chromiumOptions: g }); const o = { serveUrl, puppeteerInstance: browser, chromiumOptions: g, browserExecutable: x };
const comp = await selectComposition({ ...o, id, inputProps: {} }); for (const f of frames.split(",").map(Number)) await renderStill({ ...o, composition: comp, frame: f, output: path.join(out, `f${String(f).padStart(5, "0")}.jpg`), imageFormat: "jpeg", jpegQuality: 92, scale: Number(sc ?? 0.4), inputProps: {}, onBrowserLog: (l) => { if (l.type === "error") console.log(l.text.slice(0, 300)); } });
await browser.close({ silent: true }); fs.rmSync(serveUrl, { recursive: true, force: true }); console.log("done", frames);
