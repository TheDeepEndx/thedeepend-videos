import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
/** Open-licence (OFL) fonts for signs, chalk and signatures. Painted textures need them BEFORE the first draw, so the story waits. */
const F: [string, string, string][] = [["Patrick Hand", "patrick-hand-latin-400-normal", "400"], ["Dancing Script", "dancing-script-latin-700-normal", "700"], ["Montserrat", "montserrat-latin-800-normal", "800"], ["Luckiest Guy", "luckiest-guy-latin-400-normal", "400"], ["Inter Heavy", "inter-latin-900-normal", "900"]];
let done = false; let job: Promise<void> | null = null;
const load = () => (job ??= Promise.all(F.map(async ([n, f, w]) => { const x = new FontFace(n, `url(${staticFile(`fonts/${f}.woff2`)})`, { weight: w }); await x.load(); (document.fonts as unknown as { add: (f: FontFace) => void }).add(x); })).then(() => { done = true; }));
export const useFonts = () => {
  const [ok, set] = useState(done); const [h] = useState(() => (done ? null : delayRender("fonts")));
  useEffect(() => { if (h === null) return; load().then(() => { set(true); continueRender(h); }).catch((e) => cancelRender(e)); }, [h]);
  return ok;
};
