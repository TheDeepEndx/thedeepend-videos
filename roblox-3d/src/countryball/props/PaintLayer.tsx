import React, { useLayoutEffect, useRef, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { TEX_NAMES, makeTex } from "./base";
import type { Ctx, Tex } from "./base";

/** A canvas inside the picture's svg. The textures are loaded before the first frame is taken, so every frame is complete. */
let loaded: Tex | null = null;
export const useTex = (): Tex | null => {
  const [tex, setTex] = useState<Tex | null>(loaded);
  const [handle] = useState(() => (loaded ? null : delayRender("prop textures")));
  useLayoutEffect(() => {
    if (loaded) {
      setTex(loaded);
      if (handle !== null) continueRender(handle);
      return;
    }
    Promise.all(
      TEX_NAMES.map(async (n) => {
        const im = new Image();
        im.src = staticFile(`props/${n}.webp`);
        await im.decode();
        return [n, im] as const;
      }),
    )
      .then((list) => {
        loaded = makeTex(Object.fromEntries(list));
        setTex(loaded);
        requestAnimationFrame(() => requestAnimationFrame(() => handle !== null && continueRender(handle)));
      })
      .catch((e) => cancelRender(e));
  }, [handle]);
  return tex;
};
export const PaintLayer: React.FC<{ tex: Tex | null; draw: (c: Ctx, tex: Tex) => void }> = ({ tex, draw }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d", { willReadFrequently: true });
    if (!c || !tex) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, 1080, 1920);
    draw(c, tex);
  });
  return (
    <foreignObject x={0} y={0} width={1080} height={1920}>
      <canvas ref={ref} width={1080} height={1920} style={{ display: "block", width: 1080, height: 1920 }} />
    </foreignObject>
  );
};
