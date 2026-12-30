import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Ball } from "./Countryball";
import { PaintLayer, useTex } from "./props/PaintLayer";
import { drawGalleon } from "./props/galleon";
import { fireLight } from "./props/fire";

/** Test sheet for new props (not a video): FRAMES=0,5,10 node scripts/qa.mjs PropLab <dir> 1 1 */
export const PropLab: React.FC = () => {
  const tex = useTex();
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill style={{ background: "#12305c" }}>
      <svg width={1080} height={1920}>
        <PaintLayer
          tex={tex}
          draw={(c, x) => {
            drawGalleon(c, x, 280, 400, 1.35, 1, { nation: "spain", t, speed: 0.9, seed: 1, crew: [{ flag: "spain", weapon: "spear" }, { flag: "spain" }] });
            drawGalleon(c, x, 800, 400, 1.35, -1, { nation: "england", t, speed: 0.6, seed: 2, crew: [{ flag: "england" }] });
            drawGalleon(c, x, 280, 880, 1.35, 1, { nation: "england", t, speed: 0.8, seed: 3, burn: 1 });
            fireLight(c, 280, 740, 420, t, 1, 1);
            drawGalleon(c, x, 820, 860, 1.2, 1, { nation: "spain", t, speed: 0.5, seed: 4, wear: 1, lamp: 1, rough: 0.4 });
            drawGalleon(c, x, 300, 1560, 2.05, 1, { nation: "spain", t, speed: 0.5, seed: 5, part: "back" });
            for (let i = 0; i < 5; i++) drawGalleon(c, x, 90 + i * 190, 1820, 0.42, 1, { nation: i % 2 ? "england" : "spain", t, speed: 0.8, seed: i + 7, burn: i === 3 ? 1 : 0 });
          }}
        />
        <Ball id="s" x={310} y={1293} r={205} flag="spain" hat="morion" eyes="angry" look={0.6} />
        <Ball id="e" x={840} y={1340} r={150} flag="england" hat="tudor" eyes="smug" look={-0.6} />
        <Ball id="p" x={640} y={1640} r={100} flag="portugal" eyes="angry" look={0.4} />
        <Ball id="i" x={900} y={1640} r={90} flag="ireland" eyes="flat" look={0.4} />
        <PaintLayer tex={tex} draw={(c, x) => drawGalleon(c, x, 300, 1560, 2.05, 1, { nation: "spain", t, speed: 0.5, seed: 5, part: "front" })} />
      </svg>
    </AbsoluteFill>
  );
};
