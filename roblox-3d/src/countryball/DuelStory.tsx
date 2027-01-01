/* Shared engine for countryball "WHO WINS?" Shorts with many sword duels.
 *  - every takeover is a sword duel (Battle.tsx); every clash is on a clang of the music;
 *  - CONTEXT FIRST (owner, Dec 25 2026: "Stop just cutting to the fights without context and don't put the vs stuff just put
 *    context leading into the fight and expanding"): no "VS" titles. The line before a fight is spoken by the two who fight,
 *    standing exactly where they will fight (use `stand()`), so the talk turns into the fight in place, with no camera flight.
 *    After a win the empire lights up and the next shot starts wide enough to show what it now owns;
 *  - ONE continuous world: every ball lives at a place on the map. When the story moves on, the camera flies there
 *    and the same balls travel with it (the speaker of a line walks into his fight, a bystander grows into the
 *    next opponent). Nothing is ever cut, cross-faded or popped in on top of itself;
 *  - the other countries stay on the map and watch;
 *  - the soundtrack, gapped voice, timing and clash times come from scripts/build_cb_audio.py.
 * A video gives its talking shots (one per line), how each duel looks, who is watching, and the closing fight. */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { BallBody, BallShadow, BigCaptions, EndQuestion, FLOOD_SECONDS, MapLayer, Soundtrack, Sword, TalkProvider, Watermark, makeProjection, useTalk } from "./Countryball";
import type { Flag, Flood, Hat, Piece, SpeakerTag, View } from "./Countryball";
import { BattleLight, BattleTrails, R_FIGHT, battleActors, battleCam } from "./Battle";
import type { Actor, BattleSpec } from "./Battle";
import { PaintLayer, useTex } from "./props/PaintLayer";
import { lens } from "./props/track";
import type { Lens } from "./props/track";
import type { Ctx, Tex } from "./props/base";

export type { Actor } from "./Battle";
export const STORY_FPS = 30;
export type Proj = ReturnType<typeof makeProjection>;
export type ShotFn = (p: { t: number; d: number; proj: Proj; view: View }) => React.ReactNode;
export type PaintFn = (c: Ctx, tex: Tex, t: number, ln: Lens) => void;
/** A camera move inside a talking shot: at `t` (seconds into the shot) fly to `view` in `dur` seconds. */
export type CamKey = { t: number; view: View; dur?: number };
export type Shot = {
  /** simple shots: a slow move from one view to another */
  from?: View;
  to?: View;
  /** edited shots: a list of camera moves (first one = where the shot starts) */
  cam?: CamKey[];
  /** the balls in the shot, in pixels of its own view at that moment */
  actors?: (p: { t: number; d: number; proj: Proj; view: View }) => Actor[];
  /** props under / over the balls */
  behind?: ShotFn;
  front?: ShotFn;
  /** old-style shots draw everything themselves */
  draw?: ShotFn;
};
export type Attacker = { name: string; flag: Flag; hat: Hat; color: string };
export type DuelLook = {
  id: string;
  /** where the fight happens: the border between the two */
  view: View;
  /** +1: attacker on the right, the defender on the left */
  side: 1 | -1;
  flag: Flag;
  hat?: Hat;
  ids: string[];
  attacker: Attacker;
  /** "down" = knocked flat instead of thrown off the map */
  fall?: "launch" | "down";
  /** the loser comes back later in the story */
  survives?: boolean;
  /** who fights from the deck of a ship */
  deck?: BattleSpec["deck"];
  /** props under / over the fighters, in pixels of the fight's own view */
  behind?: ShotFn;
  front?: ShotFn;
};
/** A country that watches from its own land. */
export type Watcher = { flag: Flag; at: [number, number]; r?: number; hat?: Hat };
type Word = { text: string; start: number; end: number; speaker?: string };
export type StoryTiming = {
  words: Word[];
  lines: { start: number; end: number; speaker?: string }[];
  duels: { name: string; start: number; end: number; clashes: number[] }[];
  endClashes: number[];
};

/** The start of the video frame that contains time h: a clash is drawn on the frame of its clang, never late. */
export const onFrame = (h: number) => Math.floor(h * STORY_FPS + 1e-6) / STORY_FPS - 1e-4;

/** Sword state for old-style WHO WINS shots: clashes (seconds into the shot) are the clangs of the end fight. */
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
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease3 = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

/* ---------- one flat world: everything has a place and a size on the map ---------- */
const BASE = 4000;
type Cam = { x: number; y: number; s: number };
const toCam = (v: View): Cam => ({ x: (v.lon * Math.PI) / 180, y: -Math.asinh(Math.tan((v.lat * Math.PI) / 180)), s: BASE * v.zoom });
const toView = (c: Cam): View => ({ lon: (c.x * 180) / Math.PI, lat: (Math.atan(Math.sinh(-c.y)) * 180) / Math.PI, zoom: c.s / BASE });
const mixCam = (a: Cam, b: Cam, u: number): Cam => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), u)) });
/** The same move seen from another view: turns "zoom z on pixel fx, fy" of a fight into a camera. */
const zoomed = (v: View, z: number, fx: number, fy: number): Cam => {
  const c = toCam(v);
  return { x: c.x + (fx - 540) / c.s, y: c.y + (fy - 1100) / c.s, s: c.s * z };
};

/** Where a fighter stands when its fight starts (place on the map, and radius for a view of zoom 1): put the two balls here
 *  in the talking shot before the fight and the talk turns into the fight without anyone moving. dx = steps back, in balls. */
export const stand = (look: { view: View; side: 1 | -1 }, who: "attacker" | "defender", dx = 0): { ll: [number, number]; R: number } => {
  const c = toCam(look.view);
  const sd = who === "attacker" ? look.side : -look.side;
  const v = toView({ x: c.x + (sd * (284 + dx * R_FIGHT)) / c.s, y: c.y - 20 / c.s, s: c.s });
  return { ll: [v.lon, v.lat], R: R_FIGHT / look.view.zoom };
};

/** An actor with its position and size on the map instead of in pixels. */
type Placed = Actor & { wx: number; wy: number; wr: number; grow: number };
const place = (a: Actor, native: Cam): Placed => ({ ...a, wx: native.x + (a.x - 540) / native.s, wy: native.y + (a.y - 1100) / native.s, wr: a.r / native.s, grow: 1 });
const mixPlaced = (a: Placed, b: Placed, u: number, steps = 1): Placed => {
  const near = u < 0.5 ? a : b;
  const num = (p: number | undefined, q: number | undefined, d: number) => lerp(p ?? d, q ?? d, u);
  // walk with hops: one per beat of the way, none for a small shift of the feet
  const way = Math.hypot(b.wx - a.wx, b.wy - a.wy) / Math.min(a.wr, b.wr);
  const hop = Math.abs(Math.sin(Math.PI * u * steps)) * 0.5 * clamp01((way - 0.4) / 1.6) * (steps > 1 ? 1.5 : 1);
  const blade =
    a.blade && b.blade
      ? { phi: lerp(a.blade.phi, b.blade.phi, u), hf: lerp(a.blade.hf, b.blade.hf, u), hy: lerp(a.blade.hy, b.blade.hy, u), len: lerp(a.blade.len ?? 1.62, b.blade.len ?? 1.62, u) }
      : near.blade;
  return {
    ...near,
    wx: lerp(a.wx, b.wx, u),
    wy: lerp(a.wy, b.wy, u) - hop * Math.min(a.wr, b.wr) * 0.35,
    wr: Math.exp(lerp(Math.log(a.wr), Math.log(b.wr), u)),
    look: num(a.look, b.look, 0),
    lean: num(a.lean, b.lean, 0),
    sx: num(a.sx, b.sx, 1),
    sy: num(a.sy, b.sy, 1),
    hatDrop: num(a.hat && a.hat !== "none" ? (a.hatDrop ?? 1) : 1, b.hat && b.hat !== "none" ? (b.hatDrop ?? 1) : 1, 1),
    blade,
    grow: 1,
  };
};

const Body: React.FC<{ a: Placed; cam: Cam }> = ({ a, cam }) => {
  const m = useTalk(a.speaker);
  const r = a.wr * cam.s;
  const x = 540 + (a.wx - cam.x) * cam.s;
  const y = 1100 + (a.wy - cam.y) * cam.s;
  if (a.grow <= 0.01 || x < -r * 3 || x > 1080 + r * 3 || y < -r * 3 || y > 1920 + r * 3) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${a.grow})`}>
      {a.noShadow ? null : <BallShadow r={r} id={`s-${a.key}`} />}
      <g transform={`translate(0 ${r - m.hop * r * 0.16}) rotate(${m.tilt}) scale(${m.sx} ${m.sy}) translate(0 ${-r}) rotate(${a.lean ?? 0}) scale(${a.sx ?? 1} ${a.sy ?? 1})`}>
        <BallBody r={r} flag={a.flag} eyes={a.eyes} hat={a.hat} look={a.look} hatDrop={a.hatDrop} id={`b-${a.key}`} />
      </g>
    </g>
  );
};
const Weapon: React.FC<{ a: Placed; cam: Cam }> = ({ a, cam }) => {
  const m = useTalk(a.speaker);
  if (!a.blade || a.grow < 0.05) return null;
  const r = a.wr * cam.s;
  const x = 540 + (a.wx - cam.x) * cam.s;
  const y = 1100 + (a.wy - cam.y) * cam.s;
  const face = a.face ?? 1;
  const { phi, hf, hy, len = 1.62, ghosts } = a.blade;
  return (
    <g transform={`translate(${x} ${y}) scale(${a.grow}) translate(0 ${r - m.hop * r * 0.16}) rotate(${m.tilt}) scale(${m.sx} ${m.sy}) translate(0 ${-r})`}>
      {ghosts
        ? ghosts.map((g, i) => (
            <g key={i} opacity={0.32 - i * 0.09}>
              <Sword x={face * hf * r} y={hy * r} angle={face * g} len={r * len} />
            </g>
          ))
        : null}
      <Sword x={face * hf * r} y={hy * r} angle={face * phi} len={r * len} />
    </g>
  );
};

/** Things drawn in the pixels of one scene's own view, shown through the current camera. */
const Through: React.FC<{ native: Cam; cam: Cam; opacity?: number; children: React.ReactNode }> = ({ native, cam, opacity = 1, children }) => {
  if (opacity <= 0.001) return null;
  const s = cam.s / native.s;
  const px = 540 + (native.x - cam.x) * cam.s;
  const py = 1100 + (native.y - cam.y) * cam.s;
  return (
    <g transform={`translate(${px} ${py}) scale(${s}) translate(-540 -1100)`} opacity={opacity}>
      {children}
    </g>
  );
};

type Duel = DuelLook & { name: string; start: number; end: number; spec: BattleSpec };
type Seg = {
  start: number;
  end: number;
  cam: (lt: number) => Cam;
  native: (lt: number) => Cam;
  actors: (lt: number) => Actor[];
  behind?: (lt: number) => React.ReactNode;
  front?: (lt: number) => React.ReactNode;
  duel?: Duel;
  spec?: BattleSpec;
};

export type StoryConfig = {
  timing: StoryTiming;
  beat: number;
  shots: Shot[];
  duels: Record<string, DuelLook>;
  /** the WHO WINS fight; without it the last shot draws its own */
  endDuel?: { view: View; side: 1 | -1; attacker: { flag: Flag; hat: Hat }; defender: { flag: Flag; hat: Hat }; deck?: BattleSpec["deck"]; behind?: ShotFn; front?: ShotFn };
  /** things that stand on the map through several scenes (a wall, an island, a harbour): t = seconds of the video. Drawn once
   *  with the current camera, so they never fade between scenes */
  scenery?: (p: { t: number; proj: Proj; view: View }) => React.ReactNode;
  /** moving props (horses, elephants, ships, weather) painted on a canvas: t = seconds of the video. They live on the map through the
   *  whole story, so they never fade, pop up or restart between scenes. under = behind the balls, over = in front of them */
  paint?: { under?: PaintFn; over?: PaintFn; /** in front of the watching countries, behind the balls of the scene; only between these seconds */ mid?: { from: number; to: number; draw: PaintFn } };
  /** Germany as a jigsaw puzzle (list of pieces and how much the seams are gone), t = seconds of the video */
  pieces?: (t: number) => { list: Piece[]; whole: number };
  /** two flags of the same ball (Prussia becomes the German Empire): it stays one ball when the camera flies between scenes */
  same?: Partial<Record<Flag, Flag>>;
  /** the other countries, always on the map */
  crowd?: Watcher[];
  /** flag + name over the captions, by speaker code */
  tags?: Record<string, SpeakerTag>;
  /** one terrain picture for the whole video (see MapLayer) */
  region?: "north";
  /** map colors at the start */
  base: Record<string, string>;
  /** extra map colors by video time (on top of base and everything taken in duels) */
  overrides?: (t: number) => Record<string, string>;
  /** extra land changes: at (video seconds) this land sweeps to this color */
  floods?: { at: number; ids: string[]; color: string; dir: 1 | -1 }[];
  voice: string;
  music: string;
  /** Finished soundtrack from scripts/score_cb_music.py; plays instead of voice + music. */
  mix?: string;
  endText?: string;
  endAt?: number;
};

export function makeDuelStory(cfg: StoryConfig): React.FC {
  const { timing } = cfg;
  const BEAT = cfg.beat;
  const END = timing.lines.length - 1;
  const endStart = timing.lines[END].start;
  const DUELS: Duel[] = timing.duels.map((d) => {
    const look = cfg.duels[d.name];
    const spec: BattleSpec = {
      id: look.id,
      side: look.side,
      attacker: look.attacker,
      defender: { flag: look.flag, hat: look.hat ?? "none" },
      hits: d.clashes.map((c) => onFrame(d.start + c) - d.start),
      dur: d.end - d.start,
      win: true,
      fall: look.fall,
      deck: look.deck,
    };
    return { ...look, name: d.name, start: d.start, end: d.end, spec };
  });
  const lastHit = (s: BattleSpec) => s.hits[s.hits.length - 1];
  const LAND: { at: number; ids: string[]; color: string; dir: 1 | -1 }[] = [
    ...DUELS.filter((d) => d.ids.length).map((d) => ({ at: d.start + lastHit(d.spec), ids: d.ids, color: d.attacker.color, dir: d.side })),
    ...(cfg.floods ?? []),
  ].sort((a, b) => a.at - b.at);
  const landAt = (t: number) => {
    const taken: Record<string, string> = {};
    const floods: Flood[] = [];
    for (const l of LAND) {
      if (t >= l.at + FLOOD_SECONDS) l.ids.forEach((id) => (taken[id] = l.color));
      if (t >= l.at && t < l.at + 1) floods.push({ ids: l.ids, color: l.color, t: t - l.at, dir: l.dir });
    }
    return { taken, floods };
  };
  /** right after a win the whole empire of that color lights up once: this is all theirs now */
  const glow = (t: number, colors: Record<string, string>) => {
    const l = LAND.filter((q) => t >= q.at + FLOOD_SECONDS * 0.7 && t < q.at + FLOOD_SECONDS * 0.7 + 0.9).pop();
    if (!l) return colors;
    const u = (t - l.at - FLOOD_SECONDS * 0.7) / 0.9;
    const k = 0.42 * Math.sin(Math.PI * Math.pow(u, 0.55));
    const lit = (hex: string) => `#${[1, 3, 5].map((i) => Math.round(lerp(parseInt(hex.slice(i, i + 2), 16), 255, k)).toString(16).padStart(2, "0")).join("")}`;
    return Object.fromEntries(Object.entries(colors).map(([id, c]) => [id, c === l.color ? lit(c) : c]));
  };

  // ---- a small push on the last word of every sentence
  const PUNCH = timing.words.filter((w) => /[.?!]$/.test(w.text) && !w.text.endsWith("...")).map((w) => w.start);
  const punch = (t: number) => PUNCH.reduce((z, p) => (t >= p && t < p + 0.8 ? z * (1 + 0.055 * Math.exp(-(t - p) / 0.16)) : z), 1);

  const SEGS: Seg[] = [];
  timing.lines.forEach((l, i) => {
    const d = l.end - l.start;
    if (i === END && cfg.endDuel) {
      const e = cfg.endDuel;
      const spec: BattleSpec = { id: "end", side: e.side, attacker: e.attacker, defender: e.defender, hits: timing.endClashes.map((c) => onFrame(l.start + c) - l.start), dur: d, win: false, deck: e.deck };
      const native = toCam(e.view);
      const proj = makeProjection(e.view);
      SEGS.push({
        start: l.start,
        end: l.end,
        cam: (lt) => {
          const c = battleCam(spec, lt);
          return zoomed(e.view, c.z, c.fx, c.fy);
        },
        native: () => native,
        actors: (lt) => battleActors(spec, lt),
        behind: (lt) => e.behind?.({ t: lt, d, proj, view: e.view }),
        front: (lt) => e.front?.({ t: lt, d, proj, view: e.view }),
        spec,
      });
      return;
    }
    const shot = cfg.shots[i];
    const base = (lt: number): Cam => {
      if (shot.cam) {
        let c = toCam(shot.cam[0].view);
        for (const k of shot.cam.slice(1)) c = mixCam(c, toCam(k.view), ease3(clamp01((lt - k.t) / (k.dur ?? 0.45))));
        // never a dead camera: always creeping in
        return { ...c, s: c.s * (1 + 0.018 * Math.max(0, lt)) };
      }
      const k = clamp01(lt / d);
      return mixCam(toCam(shot.from as View), toCam(shot.to as View), k * k * (3 - 2 * k));
    };
    const cam = (lt: number): Cam => {
      const c = base(lt);
      return { ...c, s: c.s * punch(l.start + lt) };
    };
    const at = (lt: number) => ({ t: lt, d, proj: makeProjection(toView(base(lt))), view: toView(base(lt)) });
    SEGS.push({
      start: l.start,
      end: l.end,
      cam,
      native: base,
      actors: (lt) => shot.actors?.(at(lt)) ?? [],
      behind: (lt) => shot.behind?.(at(lt)),
      front: (lt) => (shot.draw ? shot.draw(at(lt)) : shot.front?.(at(lt))),
    });
  });
  DUELS.forEach((du) => {
    const native = toCam(du.view);
    SEGS.push({
      start: du.start,
      end: du.end,
      cam: (lt) => {
        const c = battleCam(du.spec, lt);
        return zoomed(du.view, c.z, c.fx, c.fy);
      },
      native: () => native,
      actors: (lt) => battleActors(du.spec, lt),
      behind: (lt) => du.behind?.({ t: lt, d: du.end - du.start, proj: makeProjection(du.view), view: du.view }),
      front: (lt) => du.front?.({ t: lt, d: du.end - du.start, proj: makeProjection(du.view), view: du.view }),
      duel: du,
      spec: du.spec,
    });
  });
  SEGS.sort((x, y) => x.start - y.start);

  // ---- camera flights on the beat: one beat (two for far places), landing on the next speaker's first word or
  // before a duel's first clash, after the previous duel's winning hit; never overlapping
  const WHIPS: { A: Seg; B: Seg; len: number; dist: number; t0: number; t1: number }[] = [];
  let prev = 0;
  SEGS.slice(1).forEach((B, k) => {
    const A = SEGS[k];
    const b = B.start;
    const cA = A.cam(b - A.start);
    const cB = B.cam(0);
    const dist = Math.hypot(cB.x - cA.x, cB.y - cA.y) * Math.sqrt(cA.s * cB.s);
    // near: one beat; far: slower, so you see the way there
    const len = (dist > 2600 ? 3 : dist > 900 ? 2 : 1) * BEAT;
    const first = timing.words.find((w) => w.start >= b - 0.15);
    const target = !B.duel && B.start < endStart && first ? first.start : b + len / 2;
    let t1 = Math.round(target / BEAT) * BEAT;
    if (B.spec) while (t1 > B.start + B.spec.hits[0] - 0.12) t1 -= BEAT;
    if (A.spec) while (t1 - len < A.start + lastHit(A.spec) + 0.34) t1 += BEAT;
    while (t1 - len < prev) t1 += BEAT;
    prev = t1;
    WHIPS.push({ A, B, len, dist, t0: t1 - len, t1 });
  });

  // ---- the loop: in the last beat the camera flies from the closing fight back to the opening shot
  if (cfg.endDuel) {
    const TOTAL = timing.lines[END].end;
    const A = SEGS[SEGS.length - 1];
    WHIPS.push({ A, B: { ...SEGS[0], start: TOTAL }, len: BEAT, dist: 600, t0: TOTAL - BEAT, t1: TOTAL + 1 / STORY_FPS });
  }

  // ---- who is on the map at time t in a scene: its own balls + everyone who is only watching
  // (a country that was taken is gone until it attacks again itself)
  const back = (flag: Flag, d: Duel, t: number) => DUELS.some((e) => e.attacker.flag === flag && e.start > d.start && t >= e.start + e.spec.hits[0] - 0.1);
  const gone = (flag: Flag, t: number) => DUELS.some((d) => d.flag === flag && !d.survives && t > d.start + lastHit(d.spec) + 0.05 && !back(flag, d, t));
  const HITS = [...DUELS.flatMap((d) => d.spec.hits.map((h) => d.start + h)), ...timing.endClashes.map((c) => endStart + c)];
  const who = (f: Flag) => cfg.same?.[f] ?? f;
  const cast = (seg: Seg, t: number): Placed[] => {
    const lt = t - seg.start;
    const own = seg.actors(lt).map((a) => place(a, seg.native(lt)));
    const c = seg.cam(lt);
    const keys = new Set(own.map((a) => who(a.flag)));
    const crowd = (cfg.crowd ?? [])
      .filter((w) => !keys.has(who(w.flag)) && !gone(w.flag, t))
      .map((w, i): Placed => {
        const p = toCam({ lon: w.at[0], lat: w.at[1], zoom: 1 });
        const near = HITS.reduce((m, h) => (t >= h && t < h + 0.5 ? Math.max(m, Math.exp(-(t - h) / 0.16)) : m), 0);
        const r = (w.r ?? 74) / BASE;
        return {
          key: `w-${w.flag}`,
          flag: w.flag,
          hat: w.hat,
          eyes: near > 0.25 ? "shock" : i % 3 === 0 ? "angry" : "flat",
          look: Math.max(-1, Math.min(1, (c.x - p.x) * 9)),
          x: 0,
          y: 0,
          r: 0,
          lean: Math.sin(t * 2.4 + i * 1.7) * 4,
          wx: p.x,
          wy: p.y - r * (0.22 * near + 0.05 * Math.abs(Math.sin(t * 4.2 + i))),
          wr: r,
          grow: 1,
        };
      });
    return [...crowd, ...own];
  };

  const Story: React.FC = () => {
    const tex = useTex();
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const t = frame / fps;
    const w = WHIPS.find((x) => t >= x.t0 && t < x.t1);
    let seg = SEGS[0];
    for (const x of WHIPS) if (t >= x.t1) seg = x.B;
    let cam = seg.cam(t - seg.start);
    let people = cast(seg, t);
    let layers: { s: Seg; o: number }[] = [{ s: seg, o: 1 }];
    // the flash of the last hit may still be dying while the camera leaves
    const from = WHIPS.filter((x) => t >= x.t1).pop();
    if (from && t - from.t1 < 0.3 && from.A.spec) layers = [{ s: from.A, o: 0 }, ...layers];
    let titleSeg = seg;
    let mapFilter: string | undefined;
    let blur: [number, number] = [0, 0];
    if (w) {
      const u = clamp01((t - w.t0) / w.len);
      const e = ease3(u);
      const camAt = (q: number, tt: number) => {
        const k = ease3(clamp01(q));
        const m = mixCam(w.A.cam(tt - w.A.start), w.B.cam(tt - w.B.start), k);
        return { ...m, s: m.s * (1 - (w.dist < 700 ? 0 : Math.min(0.42, w.dist / 5200)) * Math.sin(Math.PI * clamp01(q))) };
      };
      cam = camAt(u, t);
      const before = camAt(u - 1 / (fps * w.len), t - 1 / fps);
      blur = [Math.min(9, Math.abs(cam.x - before.x) * cam.s * 0.08), Math.min(9, Math.abs(cam.y - before.y) * cam.s * 0.08)];
      if (blur[0] + blur[1] > 1.5) mapFilter = "url(#fly)";
      const A = cast(w.A, t);
      const B = cast(w.B, t);
      const out: Placed[] = [];
      for (const a of A) {
        const b = B.find((q) => !q.solid && who(q.flag) === who(a.flag) && !q.key.includes("#") && !a.key.includes("#"));
        if (b) out.push({ ...mixPlaced(a, b, e, Math.round(w.len / BEAT)), key: a.key.startsWith("w-") && b.key.startsWith("w-") ? a.key : who(a.flag) });
        else out.push({ ...a, grow: 1 - ease3(clamp01(u / 0.6)) });
      }
      for (const b of B) if (b.solid) out.push(b);
      else if (!A.some((q) => who(q.flag) === who(b.flag) && !q.key.includes("#") && !b.key.includes("#"))) out.push({ ...b, key: `${b.key}-in`, grow: ease3(clamp01((u - 0.4) / 0.6)) });
      people = out;
      layers = [
        // the new props are fully there before the old ones go: something that stands in both scenes never flickers
        { s: w.A, o: 1 - clamp01((u - 0.5) / 0.4) },
        { s: w.B, o: clamp01(u / 0.5) },
      ];
      titleSeg = u < 0.45 ? w.A : w.B;
    }
    const order = [...people].sort((a, b) => (a.key.startsWith("w-") ? 0 : 1) - (b.key.startsWith("w-") ? 0 : 1) || a.wy - b.wy);
    const { taken, floods } = landAt(t);
    const fight = titleSeg.spec ? 1 : 0;
    return (
      <AbsoluteFill style={{ background: "#0c1630" }}>
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id="fly" x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation={`${blur[0].toFixed(1)} ${blur[1].toFixed(1)}`} />
          </filter>
        </svg>
        <TalkProvider t={t} words={timing.words as never}>
          <MapLayer view={toView(cam)} overrides={glow(t, { ...cfg.base, ...taken, ...(cfg.overrides ? cfg.overrides(t) : {}) })} floods={floods} pieces={cfg.pieces?.(t)} region={cfg.region} mapFilter={mapFilter}>
            {() => (
              <>
                {cfg.scenery?.({ t, proj: makeProjection(toView(cam)), view: toView(cam) })}
                {cfg.paint?.under ? <PaintLayer tex={tex} draw={(c, x) => cfg.paint?.under?.(c, x, t, lens(toView(cam)))} /> : null}
                {layers.map((L, k) => (
                  <Through key={`b${k}`} native={L.s.native(t - L.s.start)} cam={cam} opacity={L.o}>
                    {L.s.behind?.(t - L.s.start)}
                  </Through>
                ))}
                {order.filter((a) => a.key.startsWith("w-")).map((a) => (
                  <Body key={a.key} a={a} cam={cam} />
                ))}
                {cfg.paint?.mid && t >= cfg.paint.mid.from && t <= cfg.paint.mid.to ? <PaintLayer tex={tex} draw={(c, x) => cfg.paint?.mid?.draw(c, x, t, lens(toView(cam)))} /> : null}
                {order.filter((a) => !a.key.startsWith("w-")).map((a) => (
                  <Body key={a.key} a={a} cam={cam} />
                ))}
                {layers.map((L, k) =>
                  L.s.spec && L.o > 0 ? (
                    <Through key={`t${k}`} native={L.s.native(0)} cam={cam}>
                      <BattleTrails spec={L.s.spec} t={t - L.s.start} />
                    </Through>
                  ) : null,
                )}
                {order.map((a) => (
                  <Weapon key={a.key} a={a} cam={cam} />
                ))}
                {layers.map((L, k) => (
                  <Through key={`f${k}`} native={L.s.native(t - L.s.start)} cam={cam} opacity={L.o}>
                    {L.s.front?.(t - L.s.start)}
                  </Through>
                ))}
                {layers.map((L, k) =>
                  L.s.spec ? (
                    <Through key={`l${k}`} native={L.s.native(0)} cam={cam} opacity={w && k === 0 && w.t1 > timing.lines[END].end ? L.o : 1}>
                      <BattleLight spec={L.s.spec} t={t - L.s.start} />
                    </Through>
                  ) : null,
                )}
                {cfg.paint?.over ? <PaintLayer tex={tex} draw={(c, x) => cfg.paint?.over?.(c, x, t, lens(toView(cam)))} /> : null}
              </>
            )}
          </MapLayer>
        </TalkProvider>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 78% 62% at 50% 54%, rgba(4,6,18,0) 55%, rgba(4,6,18,${fight ? 0.62 : 0.5}) 100%), linear-gradient(180deg, rgba(4,6,18,0.62) 0%, rgba(4,6,18,0) 30%)` }} />
        <Watermark text="CONQUERED KINGDOM" />
        <BigCaptions words={timing.words} tags={cfg.tags} />
        <EndQuestion text={cfg.endText ?? "WHO WINS?"} start={endStart + (cfg.endAt ?? 0.6)} />
        <Soundtrack voice={cfg.voice} music={cfg.music} mix={cfg.mix} loopMusic={false} />
      </AbsoluteFill>
    );
  };
  return Story;
}
