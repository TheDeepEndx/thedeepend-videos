import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Ball } from "./Countryball";
import { PaintLayer, useTex } from "./props/PaintLayer";
import { drawGalleon } from "./props/galleon";
import { miniBall } from "./props/mini";
import { SEAT, blizzard, drawApple, drawField, drawFlag, drawThrone } from "./props/north";

/** Test sheet for new props (not a video): FRAMES=0,5,10 node scripts/qa.mjs PropLab <dir> 1 1 */
export const PropLab: React.FC = () => {
  const tex = useTex();
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill style={{ background: "#4f7a4a" }}>
      <svg width={1080} height={1920}>
        <PaintLayer
          tex={tex}
          draw={(c, x) => {
            c.fillStyle = "#15305c";
            c.fillRect(0, 300, 1080, 420);
            drawGalleon(c, x, 270, 640, 1.2, 1, { nation: "sweden", t, speed: 0.7, crew: Array.from({ length: 5 }, () => ({ flag: "sweden" as const, weapon: "none" as const })) });
            drawGalleon(c, x, 790, 640, 1.2, -1, { nation: "russia", t, speed: 0.7, seed: 3, crew: Array.from({ length: 5 }, () => ({ flag: "russia" as const, weapon: "none" as const })) });
            (["sweden", "russia", "poland", "denmark"] as const).forEach((f, i) => miniBall(c, 80 + i * 130, 120, 46, { flag: f, weapon: f === "poland" ? "spear" : "rifle", t, eyes: i % 2 ? "shock" : "angry", snow: i === 1 ? 1 : 0 }));
            miniBall(c, 660, 130, 70, { flag: "sweden", crown: true, eyes: "bored", look: 0.4, t });
            miniBall(c, 850, 130, 70, { flag: "sweden", crown: true, eyes: "happy", look: 0.4, t });
            miniBall(c, 1010, 130, 50, { flag: "sweden", crown: true, eyes: "shock", look: -0.4, t });
            drawApple(c, 760, 60, 24, 0.2);
            drawApple(c, 940, 60, 24, 0.2, true);
            drawThrone(c, 220, 1130, 1.2, { t });
            miniBall(c, 220, 1130 - (SEAT + 50) * 1.2, 60, { flag: "sweden", crown: true, eyes: "bored", t });
            drawThrone(c, 620, 1130, 0.9, { t, lift: 60, poles: 1, lean: 0.04 });
            drawField(c, x, 230, 1330, 170, t, -1, 1);
            drawField(c, x, 640, 1330, 170, t, t * 0.5, 2);
            drawField(c, x, 920, 1230, 120, t, 2 + t, 3);
            drawFlag(c, 860, 1100, 1.2, t, "sweden");
            drawFlag(c, 980, 1100, 0.8, t, "russia");
          }}
        />
        <Ball id="sw" x={170} y={1720} r={130} flag="sweden" hat="tricorne" eyes="angry" look={0.6} />
        <Ball id="ru" x={480} y={1720} r={130} flag="russia" hat="tsar" eyes="smug" look={-0.4} />
        <Ball id="pl" x={790} y={1720} r={130} flag="poland" hat="kingcrown" eyes="shock" look={0.4} />
        <Ball id="dk" x={1010} y={1780} r={80} flag="denmark" eyes="smug" look={-0.4} />
        <PaintLayer tex={tex} draw={(c, x) => {
          c.save();
          c.beginPath();
          c.rect(0, 1480, 1080, 440);
          c.clip();
          blizzard(c, x, t, t > 1 ? 1 : 0);
          c.restore();
        }} />
      </svg>
    </AbsoluteFill>
  );
};
