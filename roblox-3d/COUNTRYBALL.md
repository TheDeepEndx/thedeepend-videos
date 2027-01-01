# Conquered Kingdom: countryball "Who wins?" Shorts

Channel: **ConqueredKingdoms** (YouTube, Buffer channel `6b29bf8901be4a856ca6f5af`). One video a day.
These videos NEVER go on TheDeepEnd channels, and Roblox videos never go on this channel.
Profile picture: `branding/conquered-kingdom-pfp.png` (source `branding/pfp.svg`).

## PROPS THAT REALLY MOVE (owner, Dec 25 2026) — THIS SECTION WINS too
Owner: "The add stuff like wind, horses, etc... are not cool make them more realistic instead of just spawning there for example make the
horses move or something like that. It's just really plain fix it". Examples: src/countryball/props/mongolProps.ts, carthageProps.ts and armadaProps.ts
(a whole fleet, burning ships, a night that falls and lifts).
1. **Nothing may appear, fade in, grow or vanish while the camera can see it.** Everything comes in from outside the picture and leaves it
   (or is there from the first frame to the last): animals run in, ships sail in, soldiers hop in from the edge, storms roll in. If a prop
   must be taken away or replaced, do it at a second when the camera is somewhere else, and check that second in the stills.
2. **One way through the whole video.** Every animal and ship is ONE mover, `way([{t, ll}, ...], GALLOP | AMBLE | SAIL, size)` in seconds of
   the video. Legs, oars, dust and wake come from the ground it really covers, so nothing slides. The same place twice = it waits there
   (breathing, ears, tail, grazing, rearing, trumpeting). Ships: `steady: true`. The way at the last frame must match the first frame.
3. **Use the painted props, not flat SVG shapes** (canvas layer: `paint: { under, over }` in the story config; under = behind the balls):
   `drawHorse` (gallop, rear, brake, swim, shake, riders), `drawElephant` (walk, trumpet, tower with crew), `drawJunk` / `drawGalley` (oars,
   bow wave, heel, sink), `wreckage`, `miniBall` soldiers, and in props/fx.ts `dust`, `splash`, `ripples`, `bigWave`, `cyclone`, `rain`,
   `gusts`, `bolt`, `flash`, `stormSky`, `snow`, `pine`. A new animal or machine gets a file of the same quality (bones, shading,
   outline, idle motion): look at horse.ts first. Textures: `python3 scripts/make_prop_textures.py` -> public/props/*.webp.
4. **Let props act in the story**: the horse tests the water, refuses, leaps on a ship, is thrown off and swims home; one elephant guards Spain;
   he rides over the Alps on another; Rome jumps on a real galley. A prop that only stands there is not finished.
5. Weather builds up (sky, wind, waves, then the storm) and touches things: trees bend, ships heel, balls get wet.
6. Keep props out of the caption area (y 230-510) and off the middle of a sword fight; big enough to see the legs move (size about 1.0-1.3).
7. Check the MOTION, not only stills: render the 0.25 copy first (about 3 minutes) and look at strips of every 2nd-3rd frame.
8. **Sailing ships and fire (Dec 30 2026):** `drawGalleon` in props/galleon.ts (spain / england / portugal; crew, lamp, `wear` = shot to pieces, `burn`,
   `heel`, `sink`; part "back" / "front" so a ball stands IN it: ship scale k = R / 100, ship x = ball x - 5k*dir, waterline = ball y + R + 30k) and
   `flames`, `embers`, `smoke`, `fireLight` in props/fire.ts. Night = `dark()` in armadaProps.ts (blue shade with holes of light at fires and speakers).
9. **A fighter who stands on a ship:** set `deck: { attacker: true }` (and/or `defender`) on the duel or endDuel. Without it he crouches so low that
   the ball and the sword stick out under the hull.
10. **`way()` overshoots when something fast arrives and then only drifts.** Give the arrival place TWICE (`p(t, ...h), p(t + 0.2, ...h)`), it stops there
   and then goes on. The same before a sudden start after a slow drift.
11. **Many ships:** at least one ship-width apart (344 x scale world pixels) in staggered rows, never a pile; the fleet stays on its owner's side, off the
   captions and off the space between two fighters. An empty flagship belongs in the `under` layer or it vanishes when its ball leaves it.
12. The relief map ends at 66.9 N: a wide shot that shows more has a hard line in the sky. Zoom 0.56 at 52.5 N is the widest that is safe there.
13. **A prop must never cross the line where it changes layer (`split()`) while it overlaps a ball's ship:** it pops from behind to in front in one frame
    (Armada, 43.5 s). Let it come round off screen. Look at the frames that `finish.py` flags as a "jump" with your own eyes: it never replaces them.
14. After the full render, look at every camera flight frame by frame for leftovers of the last fight (a white star hung in the sky; removed from Battle.tsx).
    `render_chunked.mjs` keeps finished pieces: to redo part of a video remove only the `.done` files of those pieces, with their exact full paths.
15. **Trains and balloon (Dec 31 2026):** props/railway.ts. `track(points)`, one `Train` = keys of time and place, `cars` (loco, tender, flat, wagon with
   `crew` of miniBalls), `drawTrain`, and `seat(train, car, x, height, T)` = where a ball sits while it moves (Prussia rides on the boiler). `all: true` keeps the
   rails behind it for a train that waits or goes back. `drawBalloon(..., "back" | "front")` so a ball stands IN the basket. Test sheet: composition PropLab.
16. **A country as a jigsaw puzzle:** config `pieces: (t) => ({ list, whole })` in DuelStory; each `Piece` has its own color, offset, turn, lift, flash and EYES that
   look at the speaker, so the land itself acts. Shapes: src/countryball/german-pieces.json, built by scripts/make_german_pieces.py (needs Natural Earth 10m
   admin-1 states as geo/admin1.geojson in the folder where it runs). `same: { germanEmpire: "prussia" }` keeps one ball through a flag change.
17. **A ball that comes in by itself** (balloon, from the sky): `solid: true` on the actor, or the camera flight makes it grow or walk in from its last place.
   `paint.mid` = layer in front of the watching countries and behind the talking balls. A country that lost everything gets no `survives`, or its little
   watcher ball is seen shrinking on the taken land.
18. **A second character who never speaks (Jan 1 2027, Sweden.tsx):** the teenage king is a small crowned miniBall with his own path, `kingAt(T)`, and his own
   eyes, `kingFace(T)` (bored, hungry, shocked): he tosses an apple, sits on Poland's throne, is carried to Russia on it and gets thrown home with Sweden. He
   is the running joke and the voices only talk ABOUT him. props/swedenProps.ts holds all movement in one file, in seconds of the video.
19. props/north.ts: `drawThrone`, `drawField` (wheat that burns), `blizzard`, `drawFlag` (raise and swap), `drawApple`. Hats `tricorne`, `tsar`, `kingcrown`.
   `drawGalleon` nations sweden and russia. `snow: 0..1` puts snow on a miniBall's hat.
20. **Northern map:** `region: "north"` in the story config uses public/relief/north (up to 72 N), so wide shots of Scandinavia have no hard line in the sky.
21. **Both balls in BOTH shots of a flight:** if the next speaker is missing from the shot before, he shrinks or grows from a dot while the camera flies.
   Put him in the `actors` of the earlier shot too (off screen is fine), so he only slides into the picture.

## STORY BEFORE EVERY FIGHT (owner, Dec 25 2026) — THIS SECTION WINS over anything older in this file or in the task prompt
Owner: "Stop just cutting to the fights without context and don't put the vs stuff just put context leading into the fight and
expanding." Examples to copy: src/countryball/Mongol.tsx and src/countryball/Carthage.tsx (version 3 of both).
1. **No "X VS Y" titles, ever.** `DuelTitle` and the `title` field are gone from DuelStory.tsx. On screen: spoken captions with the
   speaker's flag + name, the watermark, and WHO WINS? at the very end.
2. **Every fight has a reason that is SPOKEN just before it, by the two who fight** (a demand and a refusal, 1-3 short lines):
   "Nobody gets past my wall!" / "Then I will go around it." -> fight. "Korea. Build me ships." / "No!" -> fight. No fight may
   follow another fight directly, takebacks included ("My turn." is enough). The final fight has its own lead-in line too.
3. **One chain of cause and effect.** Each fight changes what the next line is about (he needs ships -> he needs Korea -> now he
   has ships -> the wind sinks them). If two fights can be swapped without breaking the story, rewrite. One running joke carries it
   (the horses, the elephants).
4. **The fight grows out of the talk, in the same place.** In the talking shot put both balls where the fight starts:
   `stand({view, side}, "attacker" | "defender")` gives position and size, and use the duel's own `view` for the camera. They argue
   nose to nose, swords come up, first clash. No camera jump between the last word and the first blade.
5. **Travel is shown.** A country WALKS, sails or rides to the next one (`walk(t, way)` with a way of map points in video seconds,
   which may run on from one line into the next). The camera follows; it does not jump.
6. **Expanding.** The first line after each win starts on the wide map: the winner's whole empire lights up (`glow()` does it by
   itself) before the camera goes to the next country.
7. Things that stay on the map (a wall, mountains, an island, a fleet) belong in the config's `scenery`, which is drawn once with
   the live camera and never fades between scenes. Things that belong to one scene go in the shot's `behind` / `front`.
7b. **FAST TALK (owner, Dec 31, 2026: "I don't like how the videos are so slowed paced with lots of pauses between dialogue"):** the next country answers right away, about 0.25 s after the last word. `build_dialogue.py` now does this by itself; do not add longer gaps in the spec, and keep `"pause"`/`"settle"` in the config at the smallest value that still lands the fight on the beat. The only stretches without talking are the sword fights. Pick takes that are spoken at normal speed, not slow and dramatic.
8. **Length 40-50 s, 11-14 lines, 3-5 fights + WHO WINS?.** Fights are short (2-3.5 s; sections T = 3 clashes, K = 2 clashes, for quick
   takebacks). First fight by ~10-14 s is fine as long as something funny or visual happens in every line before it. Talk is brisk:
   tempo 1.08, about 0.15 s between lines (a dialogue line may have a 4th value: silence after it in seconds).
9. HOOK RULES 1-3 and 6 still hold (frame 0, the first line, the flip, the loop line). Rules 4 and 5 (first duel by ~6 s, wordless
   gauntlet, 30-35 s) are REPLACED by this section.
10. **ALWAYS take the second look** (a ball vanished for single frames in the middle of fights and no older check saw it):
   `node scripts/render_chunked.mjs <Id> raw.mp4 <dirA>` then `SCALE=0.25 node scripts/render_chunked.mjs <Id> small.mp4 <dirB>` then
   `python3 scripts/finish.py raw.mp4 out.mp4 <Id> --second small.mp4`. The renderer now runs 4 browsers with ONE page each; several
   pages in one browser spoil each other's drawing. After any change to the .tsx files delete dirA and dirB first (finished pieces are kept).
Scripts: `score_cb_music.py` now holds its breath only half a beat before a fight. Per-video files: spec -> build_dialogue.py ->
build_cb_audio.py -> score_cb_music.py -> check_score.py -> render_chunked.mjs -> finish.py -> check_clashes.py.

## SHOW WHERE IT HAPPENS (owner, Dec 27 2026: "zoom out to show where this is being taken place. Occasionally zoom out and show where this scene is happening instead of just talking about it") — every video, 3D and map look

- **4-6 zoom-outs per video**: the camera rises until the whole country and its neighbours are on screen, stays there 0.3-1 s, then
  dives back to the faces. Rise and dive take about 1 s each and land on a beat. Never a cut, no country names written on the map.
- **When**: (1) before the first fight, so we see which country they stand in; (2) every time the story moves to another country: keep
  BOTH places on screen and show the attacker actually crossing the map; (3) when a country falls, from high enough to see ALL of it
  change color; (4) when a line names a place ("Now, Greece!", "Keep the land", "I still have Egypt"): show that place on the word.
- **Not when**: the first 2.5 s (that is the face-to-face hook), a punchline that needs the face, or the middle of a sword fight.
- While the camera is high: the border and coast of the country the line is about glow, haze is thin, no cloud covers a ball or that country,
  and the balls stay in frame.
- 3D films: put the high views into `story.py` from the start (`view()` in `film3d/patch_zoom.py` gives point, distance, pitch, heading;
  distance 13-15 shows one country, 20-24 shows two). Map look: camera zoom about 0.35-0.5 on the same moments.

## Owner's rules (Dec 21-22, 2026) — copy the reference exactly
The reference is a VexorianBall-style Short ("Britain Told Italy to Go Back to Rome", 26 s): balls on a
map of Europe, each country's land in a soft color, the camera close on ONE big ball per line,
white 1-2 word captions, then two empires face off and the screen asks "WHO WINS?".
- **No narrator.** Every line is spoken by a country, in that country's own accent. Short, catchy
  lines in plain English. **No slang** (owner: "Don't use slang"): no "say less", "bro", "no cap", etc.
- **No extra on-screen text** (owner: "stop with the Viking mode no extra stuff like that ... don't do
  the titles like by lunch"): the ONLY text is the spoken captions, the faint CONQUERED KINGDOM
  watermark, and the closing "WHO WINS?".
- **Conquered land turns the conqueror's own map color** (owner: "instead of the conquered land showing
  up as dashed red lines make it the same country the color is"): no hatching, no dashed borders.
- **A conquest takes the WHOLE country at once** (owner, Dec 22: "when country's conquer each other they
  should take over the whole thing at one time instead of just a portion"): use `ConquerFill` with the
  conquered country's ids, fading in over 0.3 s on the key word ("England"), then a map `overrides`
  entry ({id: conqueror color}) in every later shot. Taking it back = `ConquerFill` in the owner's color.
- **Every video needs real takeovers, several of them** (owner, Dec 22: "none of the country's take over each
  other make it so they do like in the example video"): at least 2-3 countries get conquered on screen. On the
  takeover the whole country turns the winner's color, the losing ball is knocked off the map with `Knocked`
  (flies up, spins, falls away) and the winner bumps forward (`bump`). Land can be won back later (each final
  sword clash can free a country). See src/countryball/WW1.tsx.
- **Takeover effect** (owner, Dec 22: "make better effects when they take over a country"): use `Takeover`
  (Countryball.tsx), not a plain fade: the winner's color FLOODS across the whole country from the side the
  winner attacks from (`origin`), the border glows white, a shockwave ring rolls out, and the loser is knocked
  off with `Knocked` (squash, dust puff, spin away) while the winner bumps forward. Optional extras that read
  well: an invasion `Arrow` that draws itself along the route before the takeover, snow for a Russian winter.
  See src/countryball/WW2.tsx.
- **Sword strikes on the music beat for every takeover** (owner, Dec 22: "make sword effects hitting every
  country Germany takes matching the music beat"): the attacker's big sword chops the country (or its ball)
  with `SwordStrikes`, 2-3 chops on consecutive beats, and the takeover starts exactly on the last chop's beat.
  Beat times of the music are in src/countryball/music-countryball-beats.json (librosa beat track; the music
  loops every `dur` s, so add `dur` for the second loop). Snap the final WHO WINS? clashes to beats too.
  Visual only: slash streak, small ring, a few small sparks; still no sword sound and no flash or shake.
- **Zoom in on every country that gets taken** (owner, Dec 22): give the shot a `focus` list (see WW2.tsx);
  the camera punches in on the country just before the first sword chop and stays on it through the takeover;
  for a second takeover in the same shot, pan to that country.
- WW2 Germany uses the historical 1935-45 flag (`naziGermany`) at the owner's request (Dec 22). WW1 and
  earlier keep `germanEmpire`. Keep the video historical and Germany as the side that loses; never glorify.
- **Transformations like the reference** (owner: "Transition to the country's better"): the old-empire
  hat FALLS onto the ball (`hatDrop`, ease-out-back, 0.28 s), then a short light-line burst behind the
  ball (`TransformBurst`, 0.5 s) and a small scale pop; the sword appears when the hat lands. Use the
  `change(t, start)` helper in Vikings.tsx, timed to the word that triggers it ("Fine", "Viking", "Empire").
- **Better accents** (owner): each country's voice is a NATIVE speaker of that country's language,
  speaking the English lines, so the accent is real (see Voices).
- **Swords:** the detailed `Sword` in Countryball.tsx. Fights end with the blades crossed.
  Owner: "Those clanging effects look bad" → "Just a few sparks": only `ClashSparks` (6 small
  sparks), NO flash, NO glow circle, NO screen shake.
- **NO sword sound effects** (owner, Dec 22: "The sound effects for the swords are not good" → "Remove the
  sword sound effects"): no clangs, no sword-draw sounds, nothing in `public/sfx/`. Only the voices and the music. (Dec 25: the owner now wants
  a better sword hit; it is part of the score, see "Music and sword sounds". Nothing else.)
- ElevenLabs is for voices only.

## 3D FILM LOOK (Dec 26 2026, owner: "Make another video but make it as best as possible. Use new styles, different techniques and just make it really good")

First used for "Persia brought cats" (Persia, Egypt, Greece). A real 3D film drawn in Blender instead of the flat map look:
one miniature world with sun, sunset and sea light, one flying camera that never cuts, slow motion on the winning hits, faces
with real expressions, and running gags that carry the story (the cats). Everything is in `film3d/` (start with `film3d/README.md`);
captions, WHO WINS? and sound come from `src/countryball/Cats.tsx`.

- Sound peaks: if the finished mp4 peaks above -1 dBFS (`ebur128=peak=true`), run the mix through
  `aresample=192000,alimiter=limit=0.80:attack=3:release=60:level=false:latency=true,aresample=48000` and swap only the audio.
- It takes about 10-12 hours to draw a 51 s video at full size, so **a daily run cannot make one the same morning**. Only make a
  3D film when the owner asks for one, or when its post is at least a day away. All other videos keep the CURRENT LOOK below.
- All owner rules still hold: a spoken reason before every fight, no VS titles, no narrator, the whole country changes color,
  props move and never appear from nowhere, the WW2 song's clangs are the sword hits, the last frame flows into the first.
- Check a full small preview (every frame, not every tenth) before the long render, and check the first 3 s against the HOOK RULES.
- Second film: "America vs Mexico over the West" (`film3d/west/`, captions `src/countryball/West.tsx`): horses, a bear, a fleet, a
  castle with ladders, a money chest and a treaty that can all be reused. `build.sh` builds the scene in ~12 s, `stills.sh` renders test
  frames in four parallel parts.

## CURRENT LOOK (owner, Dec 24 2026: "Make the video a lot better zooming in more to the battles and very good editing
make it exactly like the video I sent you") — overrides older notes below where they differ
**Copy `src/countryball/Sweden.tsx`** (newest: a silent side character, snowstorm, burning fields, a throne that is carried), **`Prussia.tsx`** (land as living puzzle pieces, trains, balloon, a ball that rides), **`Armada.tsx`** (sea fights, fire, night), **`Mongol.tsx`** (storms, fleets, animals, counter-attacks) **or `Carthage.tsx`** (not WW1/WW2/Ottoman, which are
the old look). Mongol.tsx was remade on Dec 25 2026, so ignore any older text (also in the daily task) that calls it the old look. The engine does the hard part:
- **Map** (`MapLayer`): real terrain relief (public/relief/{europe,asia,world}, built by `scripts/build_relief.py`), navy sea, teal
  coast glow, rich colors (`rich()` deepens every hex you give it; use mid-tone hexes), vignette. The region is picked by the camera.
- **One continuous world** (`DuelStory.tsx`): every ball has a place on the map (`actors` in a shot, `crowd` for countries that watch).
  Between shots the camera flies there on the beat and the SAME balls travel with it. Never cut, cross-fade or pop a ball in.
  The last beat flies back to frame 0, so the video loops with no visible seam (needs `endDuel`).
- **Fights** (`Battle.tsx`): just give `view`, `side`, flags, hats, `ids`. One fighter dives from above, the other swings up from
  below, swapping every hit; both blades are solved to cross exactly at the flash; teal trail = attacker, orange = defender;
  golden flash with long light streaks; the camera pushes in through the fight, punches in on every hit, goes face to face once,
  and pulls out as the jagged, glowing front sweeps the WHOLE country (0.5 s) and the loser is thrown off the map
  (`fall: "down"` = knocked flat, `survives: true` = comes back later). `view` = the middle of the country being taken, zoom ~1.0-1.05.
- **Talking shots**: `cam` is a list of camera moves timed to words with `said(line, "Word")`: at least 2 framings per line
  (face -> the thing or person the line is about -> back). Hero ball r about 200-220 at zoom 1.0, camera zoom 1.3-1.7 on faces.
  Never a still camera. Reveal the joke with a pull-back (elephants, legion). Props go in `behind`/`front`.
- **Text**: captions in Anton, tilted, white; the last words of a sentence yellow; small flag + name of the speaker above (`tags`,
  as in the reference). NO fight titles (owner, Dec 25). Nothing else besides the watermark and WHO WINS?.
- **Watching countries** (`crowd`): 5-9 small balls on their own land; they look at the action and gasp on every hit. Keep them out of
  the caption area (screen y 200-500) in the main shots. `gone` is automatic for conquered countries.
- Hats need thick black outlines and shading like `galea` / `punic` in Countryball.tsx; the hat covers the top third only, flag marks
  sit low on the ball so eyes and hat do not cover them.
- A fight can have `behind` / `front` (props in the fight's own pixels, e.g. rain),
  `ids: []` (a fight at sea, nobody loses land). A country that was taken comes back by itself when it is the `attacker` later.
- A ball must not have the color of the land it stands on (China's red ball on red land vanished: its land is gold now).
- Check like this: dense sheets (every 2nd-5th frame) of every fight and flight next to the reference sheets, not only single stills.
- Render: `CONCURRENCY=4 node scripts/render_chunked.mjs <Id> raw.mp4 <workDir>` (about 4 min), then ALWAYS the small second copy and
  `python3 scripts/finish.py raw.mp4 out.mp4 <Id> --second small.mp4` (see STORY BEFORE EVERY FIGHT, 10): it finds scrambled frames (Chrome sometimes returns the corner of the picture
  repeated as tiles; deglitch.py misses them during camera flights), draws those frames again, compresses for upload and checks again.
  Then `python3 scripts/check_clashes.py out.mp4 src/countryball/<slug>-timing.json` must say "to check 0"
  (every flash on its own frame, every clang with it). Look at the dense sheets of the FINISHED file too.
- Terrain data: public/relief is made from the AWS "Terrain Tiles" open data (Mapzen/Tilezen; sources include SRTM, GMTED2010 and
  ETOPO1, courtesy of the U.S. Geological Survey and NOAA). Keep this credit here.

## HOOK RULES (Dec 24 2026, owner: "People aren't staying to watch make really good hooks")
Research: reports/Countryball Shorts hooks and retention.md. Our videos lose viewers in the first second: frame 0 was a
near-still map, the hero ball a tiny dot, the first caption a bare country name, the first fight at 7-9 s, then an
11-15 s talk block at the end and no loop. Every new video MUST follow these (all inside the owner's rules):
1. FRAME 0: the aggressor (who speaks line 1) close up (r 205-230), ALREADY holding its sword, smug/angry eyes; the target
   country's ball large and half-cropped at the frame edge (r >= 150), face readable. Camera already moving: 15-25% push-in
   over the line (not 6-10%). Saturated map, no more than a third of the frame flat colour (no zoom below ~0.8 for line 1).
2. LINE 1 = 4-8 words, aggressor speaks first, ends on the STAKES WORD (a number, threat or impossibility). Never open on a
   bare country name, a personal name (Xerxes, Hannibal...) or a date. Its first word must already be the caption at 0.00 s.
   Never reuse the "[Country], your empire is gone" template; every opener different.
3. LINE 2 = the underdog's flip, <= 6 words, landing by ~4 s; the hat/prop drops on the flip word. Whip to the target by ~1.1 s.
4. (REPLACED Dec 25, see STORY BEFORE EVERY FIGHT) ~~first duel by ~6 s~~
5. (REPLACED Dec 25, see STORY BEFORE EVERY FIGHT; only the loop line and the final clash framing still hold) Old beat map: L1 0-1.6 / L2 1.1-3.5 / duel 1 / duel 2 / L4 "BUT" re-hook (third country or odds rise)
   ~9 s / duel 3 / ~0.3 s music dip + the ONE quotable deadpan line ~14 s / transformation + drop at ~50% / WORDLESS
   gauntlet of 2-3 quick takebacks (~2-2.5 s each) / L6 loop line (<= 5 words, a question or prompt that line 1 answers)
   / final clash framed like frame 0 (same two balls, same sides) / WHO WINS? held ~1 s (spec "end" 1.5, not 3.0).
   No talk stretch longer than ~2.5 s after the midpoint. Lines are linked by "but"/"therefore", never "and then".
6. Write line 1 and the loop line (L6) together first. Titles state the premise (conflict in the first 10 s), never repeat line 1,
   never promise a moment that comes after the 50% mark.
Ready openers (check exact numbers before scripting):
- Carthage vs Rome: Rome "Eighty thousand men, Carthage. Kneel." / Carthage "Then stand closer together." (elephant) / loop "How many men did you bring?"
- (USED Dec 30 2026, Armada.tsx) Spanish Armada: Spain "Over a hundred ships, England." / England "I only need eight. Burning." (fire ships) / loop "How many ships now, Spain?"
- (USED Dec 31 2026, Prussia.tsx) Prussia vs France 1870: France "Berlin in one month, Prussia." / Prussia "Bring your emperor. I will keep him." / loop "Still one month, France?"
- (USED Dec 28 2026 in "Persia brought cats") Persia vs Sparta: Persia "Our arrows will blot out the sun." / Sparta "Then we fight in the shade." (300 shields) / loop "Shoot your arrows, Persia."
- (USED Jan 1 2027, Sweden.tsx) Sweden vs Russia: Russia "Sweden, your king is eighteen." / Sweden "Eighteen. And he brought a snowstorm." / loop "Say my king's age again."
- Netherlands 1672: France "Four armies, Netherlands. Run." / Netherlands "Run? I will flood my own land." (water) / loop "Ask me again, France."
- Byzantium 1453: Byzantium "My walls stood a thousand years." / Ottomans "My cannon is new." (cannon) / loop "How many years now?"
The owner's "go back" idea is kept by the hat drop: the underdog puts on its old-empire hat on its flip word (line 2), so
no separate "I used to be X" line is needed before the first duel.
NEEDS THE OWNER'S OK (do not do yet): two-ball opening frame bigger than above, a separate on-screen text hook, a "VS"
label in the first second, a cold open on the climax, any sound effect.

## Story shape (older notes; length and fight order: see STORY BEFORE EVERY FIGHT)
Research Dec 22 2026 (reports/Top performing countryball Shorts.md): the winning countryball Shorts are 20-37 s
"underdog payback" story duels; our 44-46 s cuts are too long. Target 30-40 s: 7-8 spoken lines of ~2 s each,
3-4 duels (keep the owner's sword-fight rule), final clash, WHO WINS?. Open on the insult in the FIRST 2 SECONDS,
in the target's accent, no intro. Put exactly ONE original deadpan comeback line right before the drop (this is
the line people quote in the comments). Never reuse another channel's lines, voices or title strings.
Owner, Dec 22 2026: "Change it so they all have a lot of sword fights." Every video has at least 3
sword duels plus the WHO WINS fight (WW1 has 4 duels, WW2 has 4): every country that gets taken is
taken in its own duel (no VS title since Dec 25), never by a color change alone. Like the reference:
one country insults or dares another to "go back" to what it used to be → it does (it puts on its
old empire's hat and grabs a sword) → duels as it takes land (each loser's whole country floods its
color) → a third country joins in → the victim answers by going back to ITS old empire too → the two
empires face off, swords clash on every clang → silent "WHO WINS?" (the comments argue). Each line ≤ 10 words. A laugh or a surprise every 2-3 lines. History must be
roughly right (Vikings/Danelaw, Rome, Ottomans, Napoleon's France, Holy Roman Empire, Mongols,
Spain's empire, Austria-Hungary, Sweden's Baltic empire, Poland-Lithuania, Byzantium...).
Keep it about history and borders, nothing about modern wars, real living people, religion as a
joke, slurs or stereotypes that insult a people. Never repeat a matchup already made (see
`src/countryball/*.tsx` and the countryball lines in NOTES.md).

## How a video is made
1. Write the lines (speaker code + text). Group each speaker's lines into ONE ElevenLabs take:
   `creative_generate_speech`, model `eleven_v4`, generations_count 1, the speaker's
   lines joined by " ... ", with the audio tags from the Voices table. Poll `creative_get_flow_run_status`; the result's `media[].words` gives
   word timings. Download each mp3 (`media[].url`).
   ElevenLabs word times are often 0.1-0.3 s off on the punch word, so measure the true ones:
   `python3 scripts/align_words.py take.mp3 "sentence 1" "sentence 2" ...` (needs `pip install pocketsphinx`) prints the words list
   for spec.json. If the last word of a line is much quieter than the rest, lift it in the take (+3 to +10 dB).
2. Write `spec.json` for `scripts/build_dialogue.py` (speakers → mp3 + words; lines in speaking
   order as [speaker, firstWordIndex, lastWordIndex] counting the "..." entries; "end": 3.0) and run
   `python3 scripts/build_dialogue.py spec.json public/vo-countryball/<slug>.mp3 src/countryball/<slug>-timing.json`.
3. Write `countryball-configs/<slug>.json` (see `scripts/build_cb_audio.py`: which duels go after
   which line and which fight section of the song each uses) and run
   `python3 scripts/build_cb_audio.py countryball-configs/<slug>.json`. It gaps the voice, builds the
   music and writes `<slug>-timing.json` and `<slug>-music.json`. Keep the ungapped voice and timing
   as `<slug>-orig` copies so it can be re-run. In a group, `"pause"` = quiet seconds before its first fight, `"settle"` = quiet seconds after its last one.
   Then copy `src/countryball/Carthage.tsx` (CURRENT LOOK; built on the shared engine `DuelStory.tsx` →
   `makeDuelStory`) to `src/countryball/<Name>.tsx` and rewrite SHOTS: one shot
   per spoken line plus the END shot. Framing as in CURRENT LOOK. New flags go in `FlagFill`, new hats (Roman helmet, bicorne, fez, etc.) in
   `HatShape` in Countryball.tsx. Conquered land is automatic (`ids` of the duel); land that is won
   back without a duel goes in `floods`.
   Register the composition in `src/Root.tsx` inside the Countryball folder.
4. Check stills: `node scripts/qa.mjs <Id> <dir> 1.0 0.4` (or FRAMES=a,b,c), then a contact sheet.
   Fix captions that join two speakers, balls cut off badly, swords that don't meet at a hit.
5. Render and finish as in CURRENT LOOK (render_chunked.mjs → finish.py → check_clashes.py).

## Voices (owner's picks, Dec 22, 2026 — model `eleven_v4` with audio tags)
| Country | Voice | voice_id | How it must sound |
|---|---|---|---|
| Sweden | Mattias (Swedish accent) | TAUpQPWzvx44IUwBMtpW | only a LITTLE deeper than his normal voice: no `[deep voice]` tag, just pitch the take down ~1 semitone (see below) |
| Denmark | Kall (Swedish/Nordic accent) | ZaovTqhD16YvmEG2nDUD | calm and relaxed, not serious or shouting: `[calmly] [relaxed]`, `[chuckles]` is fine |
| Norway | Fredrik (Norwegian, Bergen) | 9UU73sUGDAY1OgKIFS8W | a little deeper and not enthusiastic: `[calmly]` (no `[deep voice]` tag), then pitch down ~1 semitone |
| Britain | Romeo - Smooth Relaxing British | Y6FMJQzB8Hprka91pf7R | `[sighs]` etc. fine; in WW1 (Dec 22) owner asked "make all the voices a little deeper": pitch down ~1 semitone |
| Germany | Marcus - Deep German (owner pick) | 3mGjh1Ujzta5Mr4shzgM | `[smug]`, `[calmly]`, `[laughs]`; pitch down ~1 semitone |
| Austria(-Hungary) | Erik - Deep Hungarian Baritone (owner pick "Erik") | A9fIUjJSvi6o6ft9W7Eh | `[smug]`, `[deadpan]`; pitch down ~1 semitone |
| Serbia | Ivan - Clear Croatian Narrator (owner pick "Ivan"; closest to Serbian) | jJ1MUnCKtrOI23TlUUHc | `[calmly]`; pitch down ~1 semitone |
| Russia | Nick - Russian male (owner pick) | Md2pr26aPP0ssVmChwx5 | `[calmly]`; pitch down ~1 semitone |
| France | Emilio - Deep French (owner pick) | FmOMKTYDTzzmpxukR0kC | `[sighs]` fine; pitch down ~1 semitone |
| Belgium | Imrane - Deep, Calm (Belgian French, owner pick) | FnGq69F2SpULHaE1lO3P | pitch down ~1 semitone |
| Poland | Alex - Polish (picked by Claude for WW2, Dec 22) | H5xTcsAIeS5RAykjz57a | `[calmly]`; pitch down ~1 semitone |
| USA | Jacob L. - Action Hero (picked by Claude for WW2) | g7S4FQ2DWsoSDG2djJf4 | `[cheerful]`; pitch down ~1 semitone |
| Turkey / Ottomans | Oktay - Deep Turkish Narrator (picked by Claude, Dec 22) | Ba9a36HEmV7OhXbbfHDl | `[offended]`/`[smug]`/`[nervous]`; pitch down ~1 semitone |
| Greece | Antiochos - Deep & Emotional Greek (picked by Claude, Dec 22) | mm1uB9Of1vYdgDojeXpA | `[smug]`, `[laughs]`; pitch down ~1 semitone |
| Hungary | Erik - Deep Hungarian Baritone (owner's Austria-Hungary pick; he is Hungarian) | A9fIUjJSvi6o6ft9W7Eh | `[firm]`; pitch down ~1 semitone |
| Austria (alone) | Viennese Dandy - Arrogant & Cool (picked by Claude, Dec 22) | EHTxz8eIknhFQeMgNsM6 | `[smug]`, `[calmly]`; pitch down ~1 semitone |
| Prussia | Marcus (same as Germany; speaks in Prussia.tsx) | 3mGjh1Ujzta5Mr4shzgM | as Germany |
| Bavaria | Hobbs - Warm, Deep, Masculine (Bavarian accent; picked by Claude, Dec 31) | 3LE5xU7hhbe7q6eJpyFI | a little deeper |
| China | Wayne (Chinese-accented English) | dbSS2g4pdZBBa47xDqsF | a little deeper |
| Mongolia | Sokoo (Mongolian storyteller) | ZY2eShwTXxMs91i4OIqr | a little deeper |
| Persia / Iran | Peyman (deep Persian) | r1cYfgOxuf5xxbibU2hI | a little deeper |
| Japan | Hiro / Manato (Japanese-accented English) | GEu8gO3mtnzo1WzOahBv | a little deeper |
| Rome / Italy | Gianmarco (Roman Italian accent) | 5Tx1MD6uSVkbnlQz0OkN | a little deeper |
| Korea | Jay - Energetic Casual Narrator (Korean accent; picked by Claude, Dec 25) | ZWmIju6rHsWa2gdtehxR | a little deeper |
| Spain | Sebastian - English, Spanish Accent (picked by Claude, Dec 25) | KcKr4ICZEt7dUvSeC7gx | a little deeper |
| Portugal | Luis - European Portuguese (picked by Claude, Dec 30) | ejarTsrf33xoVlH9hMuy | `[defiant, Portuguese accent]`; a little deeper |
| Netherlands | Eric - Dutch, Deep, Epic (picked by Claude, Dec 30) | vY9oBYvK4JJ9fCOB5lmn | `[amused, Dutch accent]`, `[angry, Dutch accent]`; a little deeper |
| Egypt | Mahmoud (picked by Claude, Dec 26) | JO5oj5R7hpYIZUhs6DX2 | `[angry]`, `[shocked]`, `[smug]`; a little deeper |
| America / USA | Jacob L. (picked by Claude, Dec 26) | g7S4FQ2DWsoSDG2djJf4 | a little deeper |
| Mexico | Adriel - Deep Storyteller (picked by Claude, Dec 26) | TNuNcwk4LzbPpi1XEANc | `[deep chest voice, commanding, Mexican accent]`, `[deep, firm]`; other Mexican voices came out too weak |
| Texas | John Morgan (picked by Claude, Dec 26) | ruirxsoakN0GWmGNIo04 | a little deeper |
| Carthage / Tunisia | Gamal (Egyptian, deep and commanding; owner, Dec 25: "more masculine and not so quiet", Rayan is out) | JTMaHm6sHVI3NZgPaWDz | tags like `[deep, low, confident]`, `[deep chest voice, commanding]`; never "loud" or "shouting" (it goes high); no pitch-down needed; boost 1 dB |
| (all countries) | | | owner, Dec 22: "make all the voices a little deeper": pitch EVERY take down ~1 semitone (asetrate=44100*0.944,aresample=44100,atempo=1.0593) |
Pitch-down for Sweden and Norway (after download, before build_dialogue.py):
`ffmpeg -i in.mp3 -af "asetrate=44100*0.944,aresample=44100,atempo=1.0593" out.wav` (same length, slightly lower voice).
Owner, Dec 22: "Don't make them that deep just a little deeper than original" — never deeper than this.
Tags in square brackets are not spoken; drop them from the word list when building timings/captions.
Other countries: `creative_list_voices` with `languages: ["<ISO 639-1 code>"]`, `gender: "male"`,
`sort: "usage_character_count_1y"`; pick a clear, energetic native speaker (not a calm audiobook
narrator if a livelier one exists), and add it to this table. Use the same voice for a country every time.

## Posting
The OWNER uploads by hand in the YouTube app (Dec 29, 2026: "Upload myself"; Buffer's Free plan stopped auto-posting).
Never post through Buffer. Add each video to videos/UPLOAD_QUEUE.md and send the file with its title and description. One a day.
Title: a story setup cut off with "…" plus one emoji,
under ~10 words, e.g. "Rome Called Carthage A Trading Post… 🐘" (NOT the matchup as a question; "Who wins?"
goes in the description, never the title; avoid the copied strings "THEY WOKE UP X" / "THEY CALLED X WEAK").
Text: one line of setup, then "Who wins in their prime? 👇", then "Original fictional animation. Terrain data: Mapzen, USGS, NOAA.", blank
line, "#shorts #countryballs #history #map #<countries>".
Settings: Public. The "made for kids" setting is the OWNER's own decision (YouTube requires "Yes" for videos aimed at kids); remind them to pick it, never tell them which.


## Takeovers = sword duels (owner, Dec 22: "use this video too, for the sword effects and how I want it to look
when they take over a country"; second reference = a "GERMANY VS ..." montage)
- Every takeover is its own short duel scene (about 2.4-2.6 s), inserted as a silent gap in the voice track
  (cut the dialogue mp3 and shift the timing; see the WW2 build). NO title over the fight (owner, Dec 25: "don't put the vs
  stuff"); the last spoken caption may stay up until the first clash.
- The camera is already there (the two were just arguing on this spot), framed on the border: each big ball (r about
  215) stands on its own land, about 535 px apart, both holding swords.
- They trade swings on the music's beats; the swinging blade leaves a white crescent swoosh, and every clash
  shows a white-hot star flash with a yellow glow. The attacker lands the last hit: a much bigger flash with
  a warm wash over the frame, the loser is knocked flying, and the WHOLE country floods the winner's color in
  about 0.15 s and stays that way. Components: `ClashFlash`, `Swoosh`; scene:
  `DuelScene` in src/countryball/DuelStory.tsx (each duel names its attacker: flag, hat, color).
- Balls move while they talk (`speaker` + `TalkProvider`).
- No hard cuts (owner, Dec 22): every change of place is a smooth flight of 1-3 beats by distance, light blur, no streaks; the attacker keeps its screen spot from one duel to the next.
  See `SEGS` / `cameraAt` in src/countryball/WW2.tsx.
- Sword contacts land on the music's REAL hits (percussive onsets in
  src/countryball/music-countryball-hits.json), drawn on the frame that contains the hit, never a frame late.
  Do not snap to a beat grid: it drifts off the audible hits.

## MUSIC NOW: the song of the WW2 video (owner, Dec 25 2026, evening: "Change the music to the one we used for the ww2 video but keep the video the same")
This wins over the section after it (the original scores), which stays only in case the owner wants them back.
- In `countryball-configs/<slug>.json`: `"score": {"bed": "ww2"}` (optional `"boost": {"CAR": 1.0}` = that speaker 1 dB louder). Then the same
  order as always: `build_cb_audio.py <config>` (cuts the song `music-countryball.mp3` to the video: clang-free loop under the talking, fight
  sections whose clangs are the clashes) -> `score_cb_music.py <slug>` (mixes it with the levelled voices, -14 LUFS, nothing played on top: the
  song's own clangs are the sword hits, no recorded blades) -> `check_score.py <slug>` (its limits for low end, silence before fights and
  loudness are for the original scores; what counts here: no bright burst while someone talks, no clipping) -> after rendering `check_clashes.py`.
- Every line must print "over the music by" 10 dB or more. No speaker may be quieter than the others where speech is heard (300-4000 Hz).
- New voice or music under a finished video WITHOUT touching the picture: `scripts/revoice.py` (one speaker), then the two scripts above, then the
  ffmpeg line in revoice.py's header. The timing json must stay the same (`cmp` it with the old one).

## Music and sword sounds (owner, Dec 25 2026: "Change the sword effect sound for both videos and make the music better")
Every video gets its own hard-beat battle track (phonk style, clean, no distortion), written to its timing by
`scripts/score_cb_music.py`. Why: `reports/Countryball battle music and sword sounds.md`. It replaces the orchestral score and the anvil of
Dec 24, and the song cut out of the reference video (back in use since the evening of Dec 25, see the section above; `build_cb_audio.py` also
uses its beat grid for the timing). Never copy that song's tune or chords.
- Where the daily task's text still says theme/key pair, -14.0 LUFS, or that Mongol.tsx is the old look, THIS file wins: use the config keys
  below, expect -13.5 LUFS, and Mongol.tsx and Carthage.tsx are both good examples to copy.
- Order: `build_cb_audio.py <config>` (voice gaps + timing) -> `score_cb_music.py <slug>` (~40 s) -> `check_score.py <slug>`.
  It writes `public/music-<slug>.wav` (no voice) and `public/mix-<slug>.wav` (levelled voices + music, -13.5 LUFS). The composition plays
  only the mix: `mix: "mix-<slug>.wav"` next to `music:` in makeDuelStory. The mix is not in git: run the script again if it is missing.
- Config, all in `"score"` (speakers = the codes in the timing file; the first two speakers are the two sides):
  `hook` "steppe" (E minor, galloping; b = Japanese scale), "legion" (D minor, marching; b = southern) or "crown" (C minor, royal; b = Balkan/
  Anatolian); `key` -3..3; `leads` {speaker: erhu | shamisen | koto | shakuhachi | lute | horn | trumpet | strings | choir}; `tunes` {speaker: "b"};
  `by` {duel: who attacks}; `drone` {speaker: "throat" (Mongols, steppe peoples only) | "horn"}; `blades` "katana" (Asia) | "gladius" (everyone else);
  `dip_lines` [the deadpan line]; `bite` 1.5-4 (more = brighter lead), `levels` {bus: dB}, `seed`.
  A hook/key pair must differ from the last two videos (used: mongol steppe 0, carthage legion 0). For a new tune put `song` in the config, same
  shape as SONGS in the script: 4 bars, 5-6 notes a bar, strong notes from the chord, easy to hum, not a tune that exists.
- What it does: fights = kick and big drum on every beat, deep clean bass, clap on 2 and 4, gallop, and ONE hook that starts again at the first
  clash of every fight, on the attacker's instrument; each fight adds a layer, WHO WINS has both sides + choir. Talking = the same song held back,
  the speaker's instrument answers only between words; the deadpan line stands almost alone, then the band is back within half a beat.
  The last 3/4 beat before every fight is SILENT on purpose (no riser, no drum fill): that is what makes the first hit land.
- Sword hits: `music-kit/blades/` = real recorded blades (31 takes, CC0), loudest sample exactly on the clash, a second blade 8-14 ms later, a short
  ring tuned to the song; no take twice within 5 hits. Never an anvil, never a synth clang, nothing metallic anywhere else.
- Still true: no siren, no riser, no swoosh, no distortion, no other sound effects.
- `check_score.py` must say: steel peak vs picture within 15 ms; at most 2 "bright bursts away from a clash"; under 120 Hz 40-55 %;
  side/mid under -10 dB; the last 0.25 s before a new fight at -90 or lower. The script's printout: every line "over the music by" 11 dB or more, limiter near 0 %.
- Sound only changed? Do not render again: mux the new mix on the finished video (`-map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000`), then
  `check_clashes.py`.
- Instruments: `music-kit/` (VSCO 2 CE, VCSL: CC0), `music-kit/world/` (erhu and war tuba from sfzinstruments, lute and throat singing from
  enisn/music-harness: CC0; shamisen, koto, shakuhachi, choir from MuseScore General: MIT) and `music-kit/blades/` (CC0). Nothing to credit, no
  claim to expect. `make_music_kit.py`, `make_phonk_kit.py`, `make_blade_kit.py` rebuild them.

## Scene changes: never a cut
Use the WW2 `WHIPS` + `Reframe` approach: during a change both shots are drawn on the same moving map, each mapped from its own camera, and cross-fade; light blur and speed streaks. Every move starts and lands on beats of the music (the soundtrack is beat-continuous from frame 0, so beats are k x beat): one beat long, two beats for far-apart shots (pulls back over the map). It lands on the beat nearest the next speaker's first word, before a fight's first clash, after the previous fight's winning hit, and moves never overlap. Between two fights on the same side, one Germany ball stays fixed on screen.

- Audio sync: render_chunked.mjs renders the soundtrack as wav and encodes AAC in the final mux (raw .aac copy played ~44 ms late). Videos rendered before Dec 22 2026 have audio ~44 ms late.

## Idea bank (owner, Dec 22 2026: "just make new ideas"; no Vikings remake)
(In this list "X VS Y" only says who fights whom. Nothing like that goes on screen, and every fight needs its spoken reason.)
RESEARCH-RANKED LIST FIRST (Dec 22, owner: "find the videos that are performing the best and make videos
similar to that"). Full beats, draft lines and pinned questions are in reports/Top performing countryball
Shorts.md, section "Ten ready-to-make premises": use them. Order:
A. **MADE; version 3 of Dec 25 2026 is the example for STORY BEFORE EVERY FIGHT** (Mongol.tsx; the lines here are version 2): "Nobody has ever stopped my horses!" / "Can they
   swim?" / KOREA, CHINA / "But now I have four thousand ships." / "And I have one wind." / typhoon, JAPAN VS MONGOLIA / "The wind
   cheated." / CHINA and KOREA free themselves / "So, who stopped your horses?" / WHO WINS. Old version (flags, helmet and voices ready; 7 lines: China "Mongolia, you are just grass and
   horses." / Mongolia "Grass and horses took the world." [duels CHINA, RUSSIA] / Persia "Stop. Persia has
   stopped empires before." [duels PERSIA, POLAND] / Mongolia "Everything is mine. Except one island." /
   Japan "Come by sea. I have a wind for you." / Mongolia "Wind? I have a thousand ships." / Japan "That is
   the wind." (storm) / WHO WINS. Voices: China Wayne dbSS2g4pdZBBa47xDqsF, Mongolia Sokoo ZY2eShwTXxMs91i4OIqr,
   Persia Peyman r1cYfgOxuf5xxbibU2hI, Japan Hiro GEu8gO3mtnzo1WzOahBv.)
B. "Rome Called Carthage A Trading Post…" (Carthage vs Rome) — report premise 1. **MADE; version 3 of Dec 25 2026 (Carthage.tsx) is the second example for STORY BEFORE EVERY FIGHT.**
C. "Spain Sent 130 Ships At England…" (Spanish Empire vs England) — premise 2. **MADE Dec 30 2026 (Armada.tsx).**
D. "Germany Was A Puzzle…" (Prussia collects the 39 pieces: Denmark, Austria, France 1870) — premise 3. **MADE Dec 31 2026 (Prussia.tsx).**
E. "Persia Brought A Million. Greece Brought 300…" (Persia vs Greece) — premise 5.
F. "Three Countries Ganged Up On Sweden's Teenage King…" (Sweden vs Russia) — premise 10. **MADE Jan 1 2027 (Sweden.tsx).**
G. "Three Countries Attacked The Dutch At Once…" (Netherlands vs France 1672, dike flood) — premise 7.
H. "Everyone Lost To The Mongols… Except One" (Mongols vs Egypt, Part 2 after A) — premise 4.
I. "Poland Was Once The Biggest Country In Europe…" (Commonwealth vs Sweden) — premise 6.
J. "Rome's Last City Had The Thickest Walls Ever Built…" (Byzantium vs Ottomans; 10+ days after Vienna) — premise 8.
K. "England Wanted The French Crown…" (Hundred Years' War; 2+ weeks after Napoleon) — premise 9.
Reserves: Siege of Malta, Rome vs Persia from Persia's side. The older list below is the fallback.
The daily run takes the FIRST idea below that has not been made yet (check src/countryball/*.tsx and NOTES.md),
writes its lines from the beats given (keep the quoted lines, they are the hooks), and strikes nothing out here:
NOTES.md records what was made. Every idea has 3-4 duels plus the WHO WINS fight. Ideas are ranked by
"would the comments argue" first. Insults are about history and empires, never stereotypes about a people.

1. **Ottoman Empire vs Austria (Siege of Vienna)** — Greece: "Turkey, your empire is long gone." Turkey: "I used to be
   the Ottoman Empire." Duels: TURKEY VS GREECE, VS BULGARIA, VS SERBIA, VS HUNGARY. Austria: "Vienna again? You
   lost last time." Poland arrives (the winged hussars, 1683): "Did someone call for wings?" WHO WINS: Ottoman
   Empire vs Austria + Poland. Hats: fez/turban helmet, winged hussar helmet.
2. **Mongol Empire vs Japan** — China: "Mongolia, you are just grass and horses." Mongolia: "Grass and horses
   took the world." Duels: MONGOLIA VS CHINA, VS RUSSIA, VS IRAN (Persia), VS POLAND. Japan: "Come by sea. I have a
   wind for you." WHO WINS: Mongol Empire vs Japan (the kamikaze storms). Needs an east-Asia camera.
3. **Napoleon's France vs Britain** (MADE Dec 22: Napoleon.tsx) — Britain: "France, your empire is gone." France: "I used to be Napoleon."
   Duels: FRANCE VS SPAIN, VS AUSTRIA, VS PRUSSIA (Germany), VS ITALY. Russia: "Come visit. Bring a coat." France
   skips Russia. Britain: "Waterloo is right there." WHO WINS: Napoleon vs Britain. Hat: bicorne.
4. **Roman Empire vs Persia** — France: "Italy, you were Rome. Now look at you." Italy: "I used to be Rome." Duels:
   ITALY VS FRANCE (Gaul), VS SPAIN (Hispania), VS UK (Britannia), VS EGYPT. Iran: "I stopped Rome before. Ask
   Crassus." WHO WINS: Rome vs Persia. Hats: legionary helmet, Persian helmet.
5. **Swedish Empire vs Russia** — Russia: "Sweden, you are a quiet little country now." Sweden: "I used to own the Baltic."
   Duels: SWEDEN VS FINLAND, VS ESTONIA, VS LATVIA, VS POLAND. Russia: "Come to Poltava." WHO WINS: Swedish
   Empire vs Russia (1709). Uses the owner's Mattias voice for Sweden.
6. **Polish-Lithuanian Commonwealth vs Sweden** — Germany: "Poland, you are always in the middle." Poland: "I used
   to be the biggest country in Europe." Lithuania joins: "Together again?" Duels: POLAND VS BELARUS, VS UKRAINE,
   VS RUSSIA (Moscow, 1610). Sweden: "I flood things. They call it the Deluge." WHO WINS: Commonwealth vs Sweden.
7. (MADE Dec 31 2026) **Prussia vs France (1870)** — Austria: "Germany, you are not even one country." Germany: "I used to be
   Prussia." Duels: PRUSSIA VS DENMARK (1864), VS AUSTRIA (1866), VS BAVARIA (joins), VS FRANCE. Russia: "Do not
   look east." WHO WINS: Prussia vs Russia.
8. **Byzantium vs Ottomans** — Italy: "Greece, you used to matter." Greece: "I used to be
   Byzantium." Duels: GREECE VS BULGARIA, VS SERBIA, VS ITALY (Ravenna). Turkey: "Constantinople is Istanbul now."
   WHO WINS: Byzantium vs Ottoman Empire.
9. (MADE Dec 30 2026) **Spanish Empire vs England (the Armada)** — Portugal: "Spain, your empire is long gone." Spain: "The sun never set on me."
   Duels: SPAIN VS PORTUGAL, VS NETHERLANDS, VS NAPLES (Italy), VS FLANDERS (Belgium). Keep it to Europe. England:
   "Bring your boats. I have weather." WHO WINS: Spanish Empire vs England.
10. **Macedonia vs Rome** — Iran: "Greece, you are only islands." Greece: "I used to be Alexander." Duels: GREECE
    VS TURKEY (Anatolia), VS EGYPT, VS IRAN. Italy: "Nice empire. I will take it." WHO WINS: Macedonia vs Rome.
