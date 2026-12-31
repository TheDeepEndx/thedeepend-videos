import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Ball } from "./Countryball";
import { PaintLayer, useTex } from "./props/PaintLayer";
import { drawBalloon, drawTrain, seat, track } from "./props/railway";
import type { Train } from "./props/railway";
import { lens } from "./props/track";
import { miniBall } from "./props/mini";

/** Test sheet for new props (not a video): FRAMES=0,5,10 node scripts/qa.mjs PropLab <dir> 1 1 */
const V = { lon: 10, lat: 50, zoom: 1.5 };
const crew = (flag: "prussia" | "bavaria", n = 4) => Array.from({ length: n }, () => ({ flag, weapon: "rifle" as const, look: 0.5 }));
const A: Train = { tr: track([[0, 52.6], [8, 52.4], [13, 52.8], [22, 52.7]]), keys: [{ t: 0, s: 700 }, { t: 2, s: 1500 }], k: 1, from: 0, to: 9, seed: 1, cars: [{ kind: "loco" }, { kind: "tender" }, { kind: "wagon", crew: crew("prussia") }, { kind: "wagon", crew: crew("prussia") }] };
const B: Train = { tr: track([[22, 49.0], [14, 48.6], [8, 48.9], [0, 48.4]]), keys: [{ t: 0, s: 800 }, { t: 0.7, s: 990 }, { t: 1.6, s: 990 }], k: 1.05, from: 0, to: 9, seed: 2, cars: [{ kind: "loco" }, { kind: "tender" }, { kind: "flat" }, { kind: "wagon", crew: crew("bavaria") }] };
export const PropLab: React.FC = () => {
  const tex = useTex();
  const t = useCurrentFrame() / 30;
  const ln = lens(V);
  const p = seat(B, 0, -42, 98, t);
  const [px, py] = ln.of([p.x, p.y]);
  return (
    <AbsoluteFill style={{ background: "#4f7a4a" }}>
      <svg width={1080} height={1920}>
        <PaintLayer
          tex={tex}
          draw={(c, x) => {
            drawTrain(c, x, A, t, ln);
            drawTrain(c, x, B, t, ln);
            drawBalloon(c, 820, 480, 0.72, t, "back");
            (["prussia", "france", "bavaria", "spain"] as const).forEach((f, i) => miniBall(c, 90 + i * 110, 90, 40, { flag: f, weapon: "rifle", t }));
            miniBall(c, 540, 90, 40, { flag: "france", crown: true, eyes: "shock", t });
          }}
        />
        <Ball id="pr" x={px} y={py - 125 * 1.5} r={118 * 1.5} flag="prussia" hat="spike" eyes="smug" look={-0.6} />
        <Ball id="fr" x={820} y={480} r={72} flag="france" hat="kepi" eyes="smug" look={0.4} />
        <Ball id="fr2" x={180} y={330} r={130} flag="france" hat="kepi" eyes="angry" look={0.6} />
        <Ball id="by" x={480} y={330} r={120} flag="bavaria" hat="raupenhelm" eyes="flat" look={-0.4} />
        <Ball id="at" x={180} y={1740} r={120} flag="austria" hat="kaiserkrone" eyes="angry" look={0.4} />
        <Ball id="ge" x={500} y={1740} r={120} flag="germanEmpire" hat="spike" eyes="smug" look={0.4} />
        <Ball id="p2" x={820} y={1740} r={120} flag="prussia" hat="spike" eyes="angry" look={-0.4} />
        <PaintLayer tex={tex} draw={(c) => drawBalloon(c, 820, 480, 0.72, t, "front")} />
      </svg>
    </AbsoluteFill>
  );
};
