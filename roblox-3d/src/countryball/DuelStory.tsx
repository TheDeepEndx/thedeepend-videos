/* Shared engine for countryball "WHO WINS?" Shorts with many sword duels (owner rules, Dec 22 2026):
 *  - every takeover is an "<ATTACKER> VS <COUNTRY>" sword duel; every clash is on a clang of the music;
 *  - one continuous timeline: every change of place is a camera move on the beat, never a hard cut;
 *  - the soundtrack, gapped voice, timing and clash times come from scripts/build_cb_audio.py.
 * A video gives its talking shots (one per line, the last one is the WHO WINS fight), how each duel looks,
 * and its 1-line map overrides. */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { TalkProvider, Ball, BigCaptions, ClashFlash, DuelTitle, EndQuestion, Knocked, MapLayer, SpeedStreaks, Soundtrack, Swoosh, Takeover, Watermark, bump, makeProjection } from "./Countryball";
import type { Flag, Hat, View } from "./Countryball";

export const STORY_FPS = 30;
export type Proj = ReturnType<typeof makeProjection>;
export type ShotFn = (p: { t: number; d: number; proj: Proj }) => React.ReactNode;
export type Shot = { from: View; to: View; draw: ShotFn };
export type Attacker = { name: string; flag: Flag; hat: Hat; color: string };
export type DuelLook = {
  id: string;
  /** camera on the border: the attacker stands on its own land, the defender on its land */
  view: View;
  /** +1: attacker on the right, the defender on the left */
  side: 1 | -1;
  flag: Flag;
  hat?: Hat;
  ids: string[];
  attacker: Attacker;
};
type Word = { text: string; start: number; end: number; speaker?: string };
export type StoryTiming = {
  words: Word[];
  lines: { start: number; end: number; speaker?: string }[];
  duels: { name: string; start: number; end: number; clashes: number[] }[];
  endClashes: number[];
};

/** The start of the video frame that contains time h: a clash is drawn on the frame of its clang, never late. */
export const onFrame = (h: number) => Math.floor(h * STORY_FPS + 1e-6) / STORY_FPS - 1e-4;

/** Sword state for the WHO WINS shot: clashes (seconds into the shot) are the clangs of the end fight. */
export function makeClashState(timing: StoryTiming) {
  const endStart = timing.lines[timing.lines.length - 1].start;
  const CLASHES = timing.endClashes.map((c) => onFrame(endStart + c) - endStart);
  const state = (t: number) => {
    let n = -1;
    CLASHES.forEach((c, i) => {
      if (t >= c) n = i;
    });
    const since = n >= 0 ? t - CLASHES[n] : -1;
    let pull: number;
    if (n < 0) pull = 1 - Math.pow(Math.max(0, t / CLASHES[0]), 3);
    else if (n === CLASHES.length - 1) pull = 0;
    else {
      const hold = 0.12;
      const u = Math.max(0, since - hold) / (CLASHES[n + 1] - CLASHES[n] - hold);
      pull = Math.sin(Math.PI * Math.min(1, u));
    }
    return { pull, since, n };
  };
  return { CLASHES, state };
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const R_DUEL = 215;
const GAP = 268;
const C_ANG = 30;
const W_ANG = -38;

function bladeAngle(t: number, hits: number[], mine: boolean[], finalIdx: number) {
  let prev = 0.15;
  for (let n = 0; n < hits.length; n++) {
    const c = hits[n];
    if (t < c) {
      const big = n === finalIdx;
      const wind = big ? -75 : W_ANG;
      if (!mine[n]) return C_ANG - 14 + 14 * Math.max(0, 1 - (c - t) / 0.1);
      const swingStart = c - (big ? 0.11 : 0.085);
      if (t >= swingStart) {
        const u = (t - swingStart) / (c - swingStart);
        return wind + ((big ? 95 : C_ANG) - wind) * u * u;
      }
      const u = Math.min(1, Math.max(0, (t - prev - 0.05) / Math.max(0.05, swingStart - prev - 0.05)));
      return C_ANG + (wind - C_ANG) * (1 - Math.pow(1 - u, 2));
    }
    prev = c;
  }
  return C_ANG;
}

type Duel = DuelLook & { name: string; start: number; end: number; hits: number[] };

const DuelScene: React.FC<{ du: Duel; t: number; proj: Proj; hideAttacker?: boolean }> = ({ du, t, proj, hideAttacker = false }) => {
  const hits = du.hits;
  const final = hits[hits.length - 1];
  const finalIdx = hits.length - 1;
  // the attacker swings first, then they trade; the attacker always lands the last, winning hit
  const aSwings = hits.map((_, n) => n === finalIdx || n % 2 === 0);
  const s = du.side;
  const lunge = hits.reduce((acc, c) => acc + 30 * Math.exp(-Math.pow((t - c) / 0.07, 2)), 0);
  const press = Math.min(1, t / (du.end - du.start));
  const hop = (mine: boolean[]) => hits.reduce((acc, c, n) => acc + (mine[n] ? 46 * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (t - c + 0.2) / 0.32)))) : 0), 0);
  const recoil = hits.reduce((acc, c, n) => acc + (aSwings[n] && t > c ? 22 * Math.min(1, (t - c) / 0.12) : 0), 0);
  const ax = 540 + s * GAP - s * lunge - s * bump(t, final) * 40 - s * 40 * press;
  const ay = 1150 - hop(aSwings) + Math.sin(t * 7) * 6;
  const bx = 540 - s * GAP + s * lunge - s * Math.min(60, recoil * 0.5);
  const by = 1120 - hop(aSwings.map((g) => !g)) + Math.sin(t * 7 + 2) * 6;
  const aAng = t > final ? 95 : bladeAngle(t, hits, aSwings, finalIdx);
  const bAng = bladeAngle(t, hits, aSwings.map((g) => !g), finalIdx);
  const len = R_DUEL * 1.7;
  const gripA: [number, number] = [ax - s * R_DUEL * 0.85, ay + R_DUEL * 0.4];
  const gripB: [number, number] = [bx + s * R_DUEL * 0.85, by + R_DUEL * 0.4];
  const dirA = [-s * Math.sin((C_ANG * Math.PI) / 180), -Math.cos((C_ANG * Math.PI) / 180)];
  const dirB = [s * Math.sin((C_ANG * Math.PI) / 180), -Math.cos((C_ANG * Math.PI) / 180)];
  const den = dirA[0] * dirB[1] - dirA[1] * dirB[0];
  const ua = ((gripB[0] - gripA[0]) * dirB[1] - (gripB[1] - gripA[1]) * dirB[0]) / den;
  const cx = gripA[0] + dirA[0] * ua;
  const cy = gripA[1] + dirA[1] * ua;
  const won = t >= final;
  const A = du.attacker;
  return (
    <>
      <Takeover id={`du-${du.id}`} proj={proj} ids={du.ids} color={A.color} t={(t - final) * 3} origin={[cx, cy]} />
      <Knocked t={t} start={final + 0.02} x={bx} y={by} r={R_DUEL} dir={(-s) as 1 | -1}>
        <Ball id={`du-${du.id}-d`} x={bx} y={by} r={R_DUEL} flag={du.flag} hat={du.hat ?? "none"} eyes={won ? "shock" : "angry"} look={s} sword={won ? undefined : bAng} swordSide={s} />
      </Knocked>
      {hideAttacker ? null : <Ball id={`du-${du.id}-a`} x={ax} y={ay} r={R_DUEL + 10} flag={A.flag} hat={A.hat} eyes={won ? "smug" : "angry"} look={-s} sword={aAng} swordSide={(-s) as 1 | -1} />}
      {hits.map((c, n) => (
        <Swoosh
          key={`w${n}`}
          cx={aSwings[n] ? gripA[0] : gripB[0]}
          cy={aSwings[n] ? gripA[1] : gripB[1]}
          R={len * 0.95}
          a0={(aSwings[n] ? -s : s) * (n === finalIdx ? -75 : W_ANG)}
          a1={(aSwings[n] ? -s : s) * (n === finalIdx ? 95 : C_ANG)}
          t={t - c}
        />
      ))}
      {hits.map((c, n) => (
        <ClashFlash key={`f${n}`} x={cx} y={cy} t={t - c} big={n === finalIdx} seed={n + 2} />
      ))}
    </>
  );
};

function duelView(du: Duel, t: number): View {
  const k = Math.min(1, t / (du.end - du.start));
  return { ...du.view, lon: du.view.lon - du.side * 0.25 * k, zoom: du.view.zoom * (1 + 0.06 * k) };
}

type Seg = { start: number; end: number; view: (lt: number) => View; draw: (lt: number, proj: Proj, hideAttacker?: boolean) => React.ReactNode; duel?: Duel };

const mixView = (a: View, b: View, u: number): View => ({
  lon: lerp(a.lon, b.lon, u),
  lat: lerp(a.lat, b.lat, u),
  zoom: Math.exp(lerp(Math.log(a.zoom), Math.log(b.zoom), u)),
});
const shotDistance = (a: View, b: View) => {
  const [x, y] = makeProjection(a)([b.lon, b.lat]) as [number, number];
  return Math.hypot(x - 540, y - 1100);
};
const ease3 = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const Reframe: React.FC<{ native: View; cur: View; opacity: number; children: (proj: Proj) => React.ReactNode }> = ({ native, cur, opacity, children }) => {
  if (opacity <= 0.001) return null;
  const s = cur.zoom / native.zoom;
  const [px, py] = makeProjection(cur)([native.lon, native.lat]) as [number, number];
  return (
    <g transform={`translate(${px} ${py}) scale(${s}) translate(-540 -1100)`} opacity={opacity}>
      {children(makeProjection(native))}
    </g>
  );
};

export type StoryConfig = {
  timing: StoryTiming;
  beat: number;
  shots: Shot[];
  duels: Record<string, DuelLook>;
  /** map colors at the start */
  base: Record<string, string>;
  /** extra map colors by video time (on top of base and everything taken in duels) */
  overrides?: (t: number) => Record<string, string>;
  voice: string;
  music: string;
  endText?: string;
  endAt?: number;
};

export function makeDuelStory(cfg: StoryConfig): React.FC {
  const { timing } = cfg;
  const BEAT = cfg.beat;
  const END = timing.lines.length - 1;
  const endStart = timing.lines[END].start;
  const DUELS: Duel[] = timing.duels.map((d) => ({ ...cfg.duels[d.name], name: d.name, start: d.start, end: d.end, hits: d.clashes.map((c) => onFrame(d.start + c) - d.start) }));
  const takenAt = (t: number) => {
    const out: Record<string, string> = {};
    for (const du of DUELS) if (t >= du.start + du.hits[du.hits.length - 1]) du.ids.forEach((id) => (out[id] = du.attacker.color));
    return out;
  };
  const SEGS: Seg[] = [];
  timing.lines.forEach((l, i) => {
    const shot = cfg.shots[i];
    const d = l.end - l.start;
    SEGS.push({
      start: l.start,
      end: l.end,
      view: (lt) => {
        const k = Math.min(1, Math.max(0, lt / d));
        const e = k * k * (3 - 2 * k);
        return { lon: lerp(shot.from.lon, shot.to.lon, e), lat: lerp(shot.from.lat, shot.to.lat, e), zoom: lerp(shot.from.zoom, shot.to.zoom, e) };
      },
      draw: (lt, proj) => shot.draw({ t: lt, d, proj }),
    });
  });
  DUELS.forEach((du) => SEGS.push({ start: du.start, end: du.end, view: (lt) => duelView(du, lt), draw: (lt, proj, hide) => <DuelScene du={du} t={lt} proj={proj} hideAttacker={hide} />, duel: du }));
  SEGS.sort((x, y) => x.start - y.start);
  const hitsOf = (g: Seg) => (g.duel ? g.duel.hits : []);
  // camera moves on the beat: one beat (two for far shots), landing on the next speaker's first word,
  // before a duel's first clash, after the previous duel's winning hit; never overlapping
  const WHIPS: { A: Seg; B: Seg; len: number; dist: number; t0: number; t1: number }[] = [];
  let prev = 0;
  SEGS.slice(1).forEach((B, k) => {
    const A = SEGS[k];
    const b = B.start;
    const dist = shotDistance(A.view(b - A.start), B.view(0));
    const len = (dist > 900 ? 2 : 1) * BEAT;
    const first = timing.words.find((w) => w.start >= b - 0.15);
    const target = !B.duel && B.start < endStart && first ? first.start : b + len / 2;
    let t1 = Math.round(target / BEAT) * BEAT;
    const hB = hitsOf(B);
    if (hB.length) while (t1 > B.start + hB[0] - 0.12) t1 -= BEAT;
    const hA = hitsOf(A);
    if (hA.length) while (t1 - len < A.start + hA[hA.length - 1] + 0.3) t1 += BEAT;
    while (t1 - len < prev) t1 += BEAT;
    prev = t1;
    WHIPS.push({ A, B, len, dist, t0: t1 - len, t1 });
  });

  const Story: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const t = frame / fps;
    const w = WHIPS.find((x) => t >= x.t0 && t < x.t1);
    let seg = SEGS[0];
    for (const x of WHIPS) if (t >= x.t1) seg = x.B;
    let view = seg.view(t - seg.start);
    let layers: { s: Seg; native: View; opacity: number }[] = [{ s: seg, native: view, opacity: 1 }];
    let fixed: React.ReactNode = null;
    let titleSeg = seg;
    let streak = -1;
    let dir: 1 | -1 = 1;
    let blur = 0;
    if (w) {
      const u = Math.min(1, Math.max(0, (t - w.t0) / w.len));
      const e = ease3(u);
      const vA = w.A.view(Math.max(0, w.t0 - w.A.start));
      const vB = w.B.view(Math.max(0, w.t1 - w.B.start));
      view = mixView(vA, vB, e);
      const pull = Math.min(0.5, w.dist / 4200) * Math.sin(Math.PI * u);
      view = { ...view, zoom: view.zoom * (1 - pull) };
      const fade = Math.min(1, Math.max(0, (u - 0.3) / 0.4));
      layers = [
        { s: w.A, native: w.A.view(t - w.A.start), opacity: 1 - fade },
        { s: w.B, native: w.B.view(Math.max(0, t - w.B.start)), opacity: fade },
      ];
      titleSeg = u < 0.5 ? w.A : w.B;
      const dA = w.A.duel;
      const dB = w.B.duel;
      if (dA && dB && dA.side === dB.side && dA.attacker.flag === dB.attacker.flag) {
        const sd = dA.side;
        fixed = <Ball id="du-fixed-a" x={540 + sd * (GAP - 40 + 40 * e)} y={1150} r={R_DUEL + 10} flag={dA.attacker.flag} hat={dA.attacker.hat} eyes={u < 0.5 ? "smug" : "angry"} look={-sd} sword={95 + (C_ANG - 95) * e} swordSide={(-sd) as 1 | -1} />;
      }
      streak = u * 0.34;
      dir = (vB.lon >= vA.lon ? -1 : 1) as 1 | -1;
      blur = 6 * Math.sin(Math.PI * u);
    }
    return (
      <AbsoluteFill style={{ background: "#5b6276" }}>
        <AbsoluteFill style={{ filter: blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : undefined }}>
          <TalkProvider t={t} words={timing.words as never}>
            <MapLayer view={view} overrides={{ ...cfg.base, ...takenAt(t), ...(cfg.overrides ? cfg.overrides(t) : {}) }}>
              {() => (
                <>
                  {layers.map((L, k) => (
                    <Reframe key={k} native={L.native} cur={view} opacity={L.opacity}>
                      {(proj) => L.s.draw(t - L.s.start, proj, fixed !== null)}
                    </Reframe>
                  ))}
                  {fixed}
                </>
              )}
            </MapLayer>
          </TalkProvider>
        </AbsoluteFill>
        {streak >= 0 ? (
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
            <SpeedStreaks t={streak} dir={dir} />
          </svg>
        ) : null}
        <Watermark text="CONQUERED KINGDOM" />
        {titleSeg.duel ? <DuelTitle vs={`${titleSeg.duel.attacker.name} VS`} name={titleSeg.duel.name} t={Math.max(0.2, t - titleSeg.start)} /> : <BigCaptions words={timing.words} />}
        <EndQuestion text={cfg.endText ?? "WHO WINS?"} start={endStart + (cfg.endAt ?? 0.6)} />
        <Soundtrack voice={cfg.voice} music={cfg.music} loopMusic={false} />
      </AbsoluteFill>
    );
  };
  return Story;
}
