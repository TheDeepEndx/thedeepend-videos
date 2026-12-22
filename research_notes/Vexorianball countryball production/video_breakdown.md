# Vexorianball countryball Short: production breakdown, shot by shot

Primary source: the user's screen recording of "Britain Told Italy to Go Back to Rome… 🇮🇹💀" (video ID NIbdHeG13ls). Local file: `/root/.claude/uploads/551f0178-fd3c-5934-bb47-6c58ca72e226/79a880bc-ScreenRecording_12-21-2026_18-32-41_1.mp4`. Below it is cited as [REF]. All timestamps are recording time in seconds. Recording time appears to equal video time, because the YouTube progress bar sits at zero at t=0. Frame counts are at the source's 30 fps (see Q1).
Work files (contact sheets, crops, spectrograms): `/tmp/claude-0/s/347558349664/scratchpad/vexo/`

Source links:
- [REF] = local recording above (ffprobe, ffmpeg frame extraction, and librosa/ffmpeg audio analysis done in this session)
- [Channel Shorts page](https://www.youtube.com/@vexorianball/shorts)
- [Reference Short watch page](https://www.youtube.com/watch?v=NIbdHeG13ls)
- [oEmbed for reference](https://www.youtube.com/oembed?url=https://www.youtube.com/shorts/NIbdHeG13ls&format=json)
- [Russia Wanted Alaska Back](https://www.youtube.com/watch?v=G-Dz-JuUs6Y) · [They Thought Portugal Was Alone](https://www.youtube.com/watch?v=70xjxRKQQAI) · [They Kept Erasing Poland](https://www.youtube.com/watch?v=fblETT_nb4A) · [Never Underestimate France](https://www.youtube.com/watch?v=oT-fVAB5vPk)

---

## Q1. Visuals: shots, camera, transformation, conquest, balls, weapons, effects, captions, watermark, end card

### Takeaway
There are no hard cuts in the whole Short. The video is one continuous virtual camera moving over a single flat-colored Europe map. Each line of dialogue gets a slow push-in on the speaker's ball. Speakers are linked by fast whip zooms (about 6–8 frames: zoom out, pan, zoom in, with motion blur). The second half is a beat-synced sword-fight montage. Transformations are a 2–3-frame white/gold light-burst "flash swap": the old empire's ball, costume and map paint replace the modern country all at once. Hats and flags are animated in before the burst. A defeated country's ball shatters into flag-colored square particles, and its whole territory recolors to the conqueror in a single frame. There is no wipe.

### Cited findings

**Format / technical**
- The recording is 588×1280 at 60 fps, 26.19 s, with AAC 44.1 kHz stereo audio. The Short occupies the region y=243–893, which is 588×650 px (aspect ≈0.905, about 9:10), letterboxed in the Shorts player with black above and below. That means the uploaded Short itself is not 9:16. It is close to square, about 1080×1194–1200, or else the bars were baked in. — [REF]
- Frame-difference analysis shows every other 60 fps frame is a duplicate (YDIF alternates ~20 / ~0.1), so the source animation is **30 fps**. — [REF]
- Scene detection with `select='gt(scene,0.3)'` returned **no** frames, and the highest scene score in the whole video is 0.25. All framing changes are camera moves, never cuts. — [REF]
- The YouTube UI shows the credit "@VexorianBall and @Impe…", meaning it is a collab post. The description also credits "🎬 VexorianBall" and "🎵 ELECTROSOULS". — [REF], [Watch page](https://www.youtube.com/watch?v=NIbdHeG13ls)

**Shot list (recording time; 1 s = 30 source frames)**

| # | Time (s) | Framing / action | Caption on screen |
|---|---|---|---|
| S1 | 0.00–1.05 | France close-up on a blue France map. Ball ~45% of frame width, happy "^ ^" eyes, sword held low right. Thin glowing yellow "road" lines run from France toward Italy. Belgium is a small ball top-center and Switzerland is at the right edge. | "ROADS LEAD" 0.00–0.58 → "TO ROME?" 0.67–1.10 |
| T | 1.05–1.25 (~6 f) | Whip: zoom out to all of Western Europe (blurred, 1.08 s), pan east, zoom in on Germany. | caption fades with the move |
| S2 | 1.25–3.50 | Germany close-up on an orange Germany. Ball ~45% width, "^ ^" laughing eyes, with a blink/squint to "— —" around 1.5 s. Netherlands peeks in at the left edge. | "SO HE CAN" 2.0–2.2 → "RETREAT FROM" 2.33–2.9 → "ANYWHERE!" 3.0–3.4 |
| T | 3.50–3.80 (~9 f) | Whip: zoom out to a wide view (France+Germany+Italy, 3.6 s), then zoom in on Italy. | — |
| S3 | 3.80–4.85 | Italy close-up on green Italy. Flat half-lid unimpressed eyes "— —". Switzerland at the top-left edge, a small San Marino at bottom-right. | "YOU TWO" 3.83–4.1 → "REHEARSE THAT?" 4.17–4.75 |
| T | 4.85–5.10 (~8 f) | Whip: zoom out (4.93 s, wide Europe) then zoom in on Britain. A riser/whoosh plays on the audio. | — |
| S4 | 5.10–6.10 | UK close-up on red Great Britain, "^ ^" smug eyes, slow push-in. | "SAN MARINO'S" 5.17–6.05 |
| S5 | 6.15–6.75 | Travel move: the UK ball flies south-east across the map (over Belgium, Germany, the Alps) with the camera tracking it. The caption rides along above the ball as 2 stacked lines. | "BRITISH / NOW." 6.17–7.0 |
| S6 | 6.75–8.25 | UK at the Alps/Italy border with a sword drawn and pointed down-left. Italy is at the right edge. | "GO BACK" 7.17–7.6 → "TO ROME." 7.67–8.2 |
| S7 | 8.30–9.00 | Pan down to a small San Marino ball (light blue/white) with worried eyes. The UK sword points at it from the right. | "ITALY...?" 8.5–8.9 |
| S8 | 9.00–9.80 | Action: UK raises its sword, Italy enters from the left with a sword, and the swords cross over San Marino. Clash flash at **9.67** (gold radial flash + ring). | — |
| S9 | 10.00–11.50 | Italy two-shot. Swords locked in an X with UK, Italy's eyes flat to slightly angry. Slow push-in. | "BACK TO ROME?" 10.33–11.45 |
| S10 | 11.90–13.40 | Italy extreme close-up, ball ~55–60% width, angry slanted eyes. The map darkens/vignettes and thin gold light streaks ("roads") appear on it (13.0–13.3). | "HOW FAR BACK?" 12.0–13.4 |
| S11 | 13.45–15.40 | Whip out to an Italy-vs-UK two-shot (13.6–13.8). **Transformation** (detailed below) at 13.82–13.90. Rome-vs-UK fight: several sword slashes with white arc trails and clashes. UK's eyes turn into white circles (shock) around 15.07; clash at ~15.23; the UK ball shatters into red/white/blue square particles at 15.3–15.5. | none (battle section has no captions) |
| S12 | 15.40–17.30 | Camera pans up to Germany. Rome vs Germany: Germany's eyes go from round "O O" (shock, 16.9) to "> <" when hit (17.21). Clash spark at 17.13. Germany **shatters** at ~17.25. | — |
| S13 | 17.30–19.10 | Instant cut-free zoom-out to a wide map: Germany's territory is now Rome-crimson. Camera moves to Spain; France watches from above. Rome vs Spain; clash at ~18.9; Spain is hit with an orange shock ring at 19.08 and bursts into yellow/red particles that fly left (19.1–19.2). Spain's territory turns red. | — |
| S14 | 19.20–20.60 | Napoleonic **transformation of France** (detailed below). | — |
| S15 | 20.60–25.10 | Napoleon France vs Rome duel. A wide two-shot slowly drifts and pushes in, with clashes and slash arcs on roughly every beat (~0.46 s). French territory is painted as the imperial flag and Rome's territory is crimson with an "SPQR" label. | — |
| S16 | 25.10–26.16 (end) | Whip push-in to a tight two-shot (25.1), big clash spark (25.18), swords freeze crossed in an X (25.27), then **"WHO WINS?"** pops in at ~25.30 and holds to the end. The Short probably loops here. | "WHO WINS?" |

— all [REF]

**Camera**
- **Whip transitions** go zoom-out, pan, zoom-in in 6–9 source frames, with directional motion blur on the map. Example: S1→S2 runs close-up (1.00) → wide blurred Europe (1.08) → mid (1.17) → Germany close (1.25). — [REF]
- **On dialogue lines** the camera does a slow push-in. The ball grows slightly over about 1 s (estimated ~5–10%), and the caption drifts with it. — [REF]
- **In battle** the camera drifts constantly: per-frame luma difference stays ~20 on every new frame through 14–15 s, so the camera never fully stops. There is a slight rotational shake on impacts; the map tilts a few degrees around 17.13 and 19.08. — [REF]
- Close-up dialogue framing puts the speaker ball at ~45% of frame width (Germany: ~265/588 px) and centered slightly below middle (ball center ≈ 58% down). The caption sits above it at ≈30–35% down. — [REF]
- Two-shots put each ball at ~25–35% of frame width. Background balls (Belgium, Netherlands, Switzerland, San Marino) are 10–15% width and usually half-cropped at the frame edges. — [REF]

**Transformation 1: Italy → Roman Empire (≈13.0–13.95 s)**
1. 12.0–13.4: Italy holds the extreme close-up with angry eyes while the map darkens. From ~13.0 thin gold/yellow light lines (roads converging on Rome) streak across the map. The background gets a warm golden vignette.
2. 13.42–13.5: the caption fades out over ~2–3 frames.
3. 13.5–13.8 (~9 f): whip zoom out to the Italy-vs-UK two-shot. Italy still shows its modern tricolor. UK swings.
4. 13.82–13.90 (~2–3 f): **gold-white light burst** with radial light rays and a lens-flare-like glow behind the ball. The clash with UK's sword lands on the same frame (a star-shaped orange spark).
5. 13.90: Rome is fully revealed. It is a **solid crimson ball** with a gold Roman galea helmet (red horsehair crest) and a gold "{ SPQR }" band across the forehead. Italy's territory is now **crimson (#a11319–#b91e21)** with a large gold serif "{ SPQR }" map label. The helmet does not drop in; it appears with the flash.
6. 13.9–14.5: golden god-rays and a warm glow stay over the map while the fight continues.

— [REF]

**Transformation 2: France → Napoleonic French Empire (≈19.2–20.9 s)**
1. 19.08–19.20: Spain shatters and the camera pans up toward France, which has neutral "— —" eyes and is at ~25% width.
2. **19.20–19.45: the bicorne drops in.** A black bicorne with gold trim and a tricolor cockade slides/falls in from the upper left and hovers above-left of the ball.
3. 19.45–19.70: the camera zooms in on France (ball grows from ~25% to ~45% width) while the hat settles onto the top of the ball, tilted, at ~19.6–19.7. The Rome ball drops out of frame at the bottom.
4. ~19.75–19.85: France gets a sword in its right hand.
5. **19.85–20.00: a flag on a gold-tipped pole rises** from the bottom left: the French imperial tricolor with the Napoleonic coat of arms (Sodacan arms, CC BY-SA, credited in the description).
6. 20.10–20.35: the eyes change from flat "— —" to angry slanted.
7. **20.43–20.52: light burst.** A white radial flash with sun-ray streaks comes from the ball center. The imperial arms appear on the ball's white stripe, and a large coat of arms appears on the map below the ball.
8. **20.52–20.60: map recolor.** France's whole territory becomes a giant vertical blue | white | red tricolor clipped to the country outline, with the imperial arms centered on the white band. The flag pole vanishes.
9. 20.60–20.90: the camera zooms out to a medium-wide two-shot. Rome enters from the right, with "SPQR"-labeled crimson territory surrounding France. Thin glowing yellow road lines run across both territories.

Order in short: hat → camera push-in → weapon → flag on pole → eyes harden → light burst on the beat (20.48) → ball emblem + map flag texture → zoom out to the fight. — [REF], [description credit for arms](https://www.youtube.com/watch?v=NIbdHeG13ls)

**Conquest / territory**
- A defeated country's territory **recolors all at once in a single frame**, at the moment its ball shatters. Germany's orange land becomes Rome crimson at 17.25–17.3, revealed by an immediate zoom-out to a wide shot. Spain does the same at ~19.1–19.2. No directional wipe or flood-fill animation was seen. — [REF]
- Rome's area gets a gold "{ SPQR }" serif label, repeated as new regions join (visible over Italy, then Germany). — [REF]
- **Death effect:** the ball briefly shows "> <" or "O O" eyes and an orange expanding shock ring/flash. On the next ~2–4 frames it bursts into **square pixel particles in its flag colors** (Germany black/red/yellow, UK red/white/blue, Spain red/yellow) that scatter and drift with the camera move and fade within ~0.3 s. — [REF]

**Map look (sampled hex, approximate because of the screen recording / H.264)**
- Sea/background: slate blue-gray **#55627e–#5c6786**, with darker #404a6a toward the vignette edges. — [REF]
- France **#193fa6**, Germany **#e59928**, UK **#a63e3a**, Italy **#2a784c–#2d7d4f**, Rome **#a11319 / #b91e21** (with #7a161f–#911921 in vignette/shadow). The rest are flat colors: Switzerland and Poland pink/salmon, Czechia teal, Belgium/Netherlands/Lux purple, light blue and orange. — [REF] (k_*.png quantization)
- Borders are thin, slightly darker lines of the fill color. There is a subtle paper/noise texture and a soft vignette. During tense or epic moments a warm golden overlay with god-rays is added. — [REF]

**Countryball design**
- Flag-filled balls with a thick black outline (≈3–4% of diameter). They are slightly squashed: wider than tall, about 1.15–1.2:1, with a flatter bottom. There is subtle inner shading (darker toward the bottom and edges) and a small specular sheen. — [REF] (k_2.0.png, k_25.6.png)
- Eyes are white with a black outline and no pupils. Observed shapes: "^ ^" arcs (smug/laughing: France, Germany, UK), flat half-lid "— —" (unimpressed: Italy), angry slanted lids (Italy before the transform, Rome, Napoleon), "> <" (being hit), open circles "O O" (shock: Germany, UK), and small worried eyes (San Marino). Eyes change shape between lines and as reactions within a line. — [REF]
- Hands are small red circles with a black outline, ~10% of ball diameter, floating at the sword grip. Every character uses red hands. — [REF]
- Costume props are drawn bigger than "realistic": the bicorne is ~1.3× ball width and the Roman helmet covers the top ~55% of the ball. — [REF]

**Weapons and FX**
- Swords are long, straight, double-edged steel blades with a light-gray gradient and white edge highlight, a short crossguard, a dark grip and a red round pommel. Blade length is ~1–1.3× ball diameter. — [REF]
- **Slash trails** are white, semi-transparent crescent arc smears lasting ~2–3 frames. — [REF]
- **Impact** is a yellow-orange multi-point star spark with short white radial speed lines. Big hits add an orange expanding ring and a brief warm screen glow (9.67, 13.9, 17.13, 19.08, 25.18). — [REF]
- Impacts and transformation flashes land on music beats (see Q2). — [REF]

**Captions**
- All caps, heavy geometric sans (looks like Montserrat ExtraBold/Black), **white #FFFFFF** with a thin dark outline and a soft dark drop shadow. There is no colored highlight word. — [REF]
- Size: cap height ≈ 4.5–5% of frame height (~29–32 px of 650). "SAN MARINO'S" spans ~68% of frame width. Usually one line, with a 2-line stack when the shot is wide ("BRITISH / NOW."). — [REF]
- **Words per caption: 1–3** (2 is typical). There are 13 caption cards across 7 lines. Each card is on screen ~0.4–1.1 s and the caption track changes card about every 0.5–0.9 s. — [REF]
- Placement: centered above the speaking ball at ~30–35% from the top. Captions are **world-anchored**: they follow the speaker while the camera tracks it (S5), and wobble or rotate a few degrees from frame to frame. — [REF]
- In: a quick scale pop over ~2 frames. Out: alpha fade over ~2–3 frames, sometimes with a slight blur. Captions vanish during whip transitions. — [REF]
- No captions appear during the 11.7 s battle section, except the end card. — [REF]

**Watermark**
- "VEXORIANBALL" in bold caps sans, light gray/white at ~50–60% opacity, centered horizontally at ≈93% of frame height. Letter height ≈2.8% of frame height, width ≈42% of frame width. It is present on every frame. — [REF]

**End card**
- "WHO WINS?" is the same font, larger: cap height ≈6% of frame height, width ≈83%. It is placed at the top (~10% down) and pops in at ~25.30 s, about 3 frames after the final clash spark. Behind it, the two finalists hold crossed swords in an X between them with angry eyes, each ball ~40% width, over their recolored territories. The card is held to the end, ≥0.9 s in the recording, and probably loops. — [REF]

### Inferences
- The engine can match the whole look with: one continuous d3 map scene; a camera rig (center + scale + small rotation) keyframed with fast ease-in-out whips (~0.25 s) and slow linear push-ins; world-anchored captions; per-country fill overrides (solid color or a flag `<pattern>`/`clipPath` texture for the empire); and a particle burst component.
- Since the original is about 9:10, a 1080×1920 render should keep all action and captions inside a central ~1080×1200 band. Alternatively, render 1080×1200 to match exactly, but that letterboxes on phones just like the original.
- Approximate frame budgets at 30 fps: whip 6–9 f; light-burst flash 2–3 f; caption pop 2 f / fade 2–3 f; shatter 8–10 f; hat drop 7–8 f; flag rise 4–5 f.

### Gaps
- The recording's first frame already shows "ROADS LEAD". The line is very likely "(All) roads lead to Rome?", but it could not be confirmed whether "ALL" was missed before the recording started.
- Exact fonts could not be identified from compressed frames; Montserrat ExtraBold/Black is a visual match, not confirmed.
- Hex colors are approximations from a re-encoded screen recording and may be shifted by display/compression.

---

## Q2. Audio: narration vs characters, voices, music, SFX

### Takeaway
There is no narrator. Every line is spoken by the countryballs: 5 speaking characters (France, Germany, Italy, UK, San Marino) over a 129 BPM music bed credited to ELECTROSOULS. The bed is busy under the opening, turns into a tense sustained drone with dramatic dropouts under the Britain/Italy exchange, and becomes a hard phonk-style drop (cowbell-like ~700 Hz pattern plus heavy drums/808) exactly at the transformation (~13.8 s). Sword clashes and flashes are placed on beats.

### Cited findings
- The dialogue (reconstructed from the on-screen captions, which match the speech one card at a time):
  - France: "(All) roads lead to Rome?"
  - Germany: "So he can retreat from anywhere!"
  - Italy: "You two rehearse that?"
  - UK: "San Marino's British now." … "Go back to Rome."
  - San Marino: "Italy…?"
  - Italy: "Back to Rome?" … "How far back?"
  — [REF]
- The description confirms the setup: "France and Germany laughed at Italy. Then Britain threatened San Marino… Britain should've been more specific. 💀 Roman Empire 🇮🇹 vs Napoleon 🇫🇷 Who wins? 🎵 ELECTROSOULS". — [Watch page](https://www.youtube.com/watch?v=NIbdHeG13ls)
- Pitch tracking (librosa pyin): UK lines median F0 ≈ **110 Hz** (p10–p90 74–141 Hz), a fairly low male voice. Italy ≈ **140–160 Hz**. San Marino ≈ **336 Hz** (p10–p90 247–398 Hz), a high, small-character voice that is very likely pitched up or a child-like voice. In 0.5–4.9 s the music masked voicing detection, so France and Germany could not be pitch-measured. — [REF]
- Music tempo is steady at **≈129 BPM** (beat ≈0.465 s), with beat times 0.56, 1.02 … 9.68 … 13.82 … 17.18 … 19.06 … 20.48 … 25.18 s. Visual hits land on beats: the 9.67 clash, the 13.82–13.9 Rome flash, the 17.13–17.25 Germany hit, the 19.06–19.08 Spain hit, the 20.43–20.48 Napoleon burst, and the 25.18 final clash. — [REF]
- Spectrogram structure. 0.5–4.6 s: dense harmonic music + voices. 4.6–4.9 s: a rising tone/whoosh (riser) into the UK whip. 4.7–12 s: a sustained tonal pad at ~1.1–1.4 kHz with harmonics at ~2.4 and 3.4 kHz (a tension drone) under the dialogue. From ~13.5 s: a strongly periodic ~700 Hz pulsing melodic pattern (cowbell-like) with broadband drum transients on the beat, typical of phonk. — [REF] (spec.png, spec_a.png)
- **Dramatic dropouts** (near-silence) at 4.9–5.1 s (−30 dBFS, the whip), 9.1 s (−31), **10.0–10.3 s (−35, right before "Back to Rome?")**, **11.5–11.9 s (−32, before "How far back?")** and 13.5–13.7 s (−23, the breath before the drop). Otherwise RMS sits around −11 to −18 dBFS. — [REF]
- The recording measures −12.6 LUFS integrated with LRA 3.2 LU, so the mix is heavily compressed and loud. The battle section is not louder in RMS than the dialogue; the drop reads as more intense because of density and transients, not level. (Device playback volume affects absolute level.) — [REF]
- Strong onsets that look like SFX: 4.69 (whoosh), 7.24–7.66 (cluster as UK draws its sword: likely an unsheathe "shing"), 9.67 (clash), 10.43–10.6, 12.89 and 13.24 (pre-drop hits/risers), 17.09 (Germany hit), 19.78 (around the Napoleon flag rise). — [REF]
- The Shorts UI sound chip reads "ELECTROSOULS …", and every channel Short sampled credits 🎵 ELECTROSOULS. — [REF], [Portugal](https://www.youtube.com/watch?v=70xjxRKQQAI), [Russia/Alaska](https://www.youtube.com/watch?v=G-Dz-JuUs6Y)

### Inferences
- Voices appear to be characterful TTS or voice actors, one per country, with small countries pitched up. Keep voice level clearly above the bed. The bed is ducked or dropped entirely for punchline beats.
- Recipe for matching: a quiet tension bed under the dialogue, a hard cut to silence ~0.3–0.4 s before the last 1–2 lines, then the phonk drop exactly on the transformation flash, with all clashes quantized to the beat grid (beat ≈ 14 frames at 30 fps for 129 BPM).

### Gaps
- Accents, gender and whether the voices are AI could not be determined: no local speech model was available (huggingface.co is blocked) and voice timbre can't be judged from spectra alone.
- Whether the sword "clang" SFX are separate samples or part of the music could not be separated (no stem separation available). The track title behind "ELECTROSOULS" is unknown.

---

## Q3. Pacing

### Takeaway
The Short is ~26 s. A 13.4 s dialogue hook (7 lines, ~1.9 s per line, a camera move on every line) leads into an 11.7 s wordless, beat-driven battle montage. The first transformation lands at ~13.8–13.9 s, about 53% of the runtime. The Short ends on a "WHO WINS?" question card.

### Cited findings
- Total length: 26.16 s of audio / 26.19 s of video in the recording. — [REF]
- Hook/dialogue runs 0–13.4 s: 7 spoken lines and 13 caption cards. The speaker changes 6 times, with a whip transition or travel move each time. — [REF]
- Average line length is ≈1.9 s (range ~0.6 s for "Italy…?" to ~2.3 s for Germany's line). Caption cards average ~0.7 s. — [REF]
- First transformation (Italy → Rome flash) at 13.82–13.90 s. Second (France → Napoleon) builds from 19.2 to 20.6 s, with its burst at 20.48. — [REF]
- Kills/conquests come every ~2 s in the montage: UK ~15.3, Germany ~17.25, Spain ~19.1. Then a ~4.5 s final duel and the end card at 25.3 s. — [REF]
- A distinct framing or "shot" changes about every 1.6 s on average (16 segments in 26 s). There is never a static frame. — [REF]

### Inferences
- Template: hook joke exchange (3 lines, ~5 s) → escalation/threat (3 lines, ~4 s) → setup line + silence → "transformation drop" at ~50% → 2–3 quick conquests (~2 s each) → rival empire transformation → beat-synced duel → "WHO WINS?" at ~25 s (a comment-bait ending that also loops).

### Gaps
- Full YouTube runtime of the original isn't confirmed (the watch page returned LOGIN_REQUIRED, with no player metadata). The recording may be missing a few frames at the start.

---

## Q4. Cross-check with other Vexorianball Shorts

### Takeaway
The channel is a high-output countryball Shorts channel (about 50 Shorts listed), with posts almost daily in December 2026. Its top hits follow the same formula: a provocation/taunt story ("X laughed at Y…", "X wanted Y back…"), then an escalating sword fight, ending on "Who wins?". ELECTROSOULS music is credited across Shorts and some animation is co-made with an "IMPERIAL" collaborator. Video frames could not be fetched to verify the visual style on other Shorts.

### Cited findings
- Channel description: "Entertainment purposes only i love all countries! ⚠️ DO NOT REPOST…". — [Channel](https://www.youtube.com/@vexorianball/shorts)
- Top Shorts by views: "RUSSIA WANTED ALASKA BACK…" 17M; "THEY THOUGHT PORTUGAL WAS ALONE…" 8M; "Never Underestimate France" 7.8M; "They Kept Erasing Poland…" 7.4M; "Britain Told Italy to Go Back to Rome…" 7.1M; "Russia Made America Choose…" 4M; "SWITZERLAND FINALLY PICKED A SIDE" 3.2M. — [Channel](https://www.youtube.com/@vexorianball/shorts)
- Recurring series and formats: "IT'S MY TURN! (Ottoman/Napoleon's France/German Empire)", "TEAM X vs TEAM Y", "FLAGS THAT LOOK THE SAME #1–#7", "THEY LAUGHED AT X…", history timelines ("POLAND THROUGH HISTORY", "EUROPE 1900 → 2026"), "ROME VS OTTOMANS, WHO WINS?". — [Channel](https://www.youtube.com/@vexorianball/shorts)
- Titles use ALL CAPS or sentence case + "…" + flag emoji + 💀/⚔️, often with #countryballs. — [Channel](https://www.youtube.com/@vexorianball/shorts)
- "RUSSIA WANTED ALASKA BACK…" (Dec 18, 2026): "Russia wanted Alaska back. America refused. Then three more swords appeared… 💀 Four against one… Who wins the final battle? 🇺🇸⚔️🇷🇺 🎵 ELECTROSOULS 🎬 Animation by IMPERIAL". — [Watch page](https://www.youtube.com/watch?v=G-Dz-JuUs6Y)
- "THEY THOUGHT PORTUGAL WAS ALONE…" (Dec 20, 2026): a dialogue-quote setup ("You think a piece of paper can stop a sword?" / "Depends… on who signed it.") based on the Treaty of Windsor, ending "⚔️ Who wins the final battle? 🎵 ELECTROSOULS". — [Watch page](https://www.youtube.com/watch?v=70xjxRKQQAI)
- The reference was posted Dec 19, 2026; "They Kept Erasing Poland…" was posted Nov 24, 2026 with a "They erased Poland in 1795. They crushed it in 1939…" structure. — [Reference](https://www.youtube.com/watch?v=NIbdHeG13ls), [Poland](https://www.youtube.com/watch?v=fblETT_nb4A)
- oEmbed lists the author as "Vexorian" at @VexorianBall. — [oEmbed](https://www.youtube.com/oembed?url=https://www.youtube.com/shorts/NIbdHeG13ls&format=json)

### Inferences
- The "who wins" ending plus a historical-empire power-up (Rome, Napoleon, Ottoman, German Empire, the 1610 Polish–Lithuanian Commonwealth) is the channel's core hook. The breakdown above is likely the template for its best performers.

### Gaps
- Other Shorts' frames, thumbnails and storyboards could not be inspected: i.ytimg.com is blocked by the session network policy, and watch pages return LOGIN_REQUIRED, so no player data, lengths or resolutions were available. The visual details above are verified only on the reference Short.
- The collaborator's full handle ("@Impe…", likely "IMPERIAL") is truncated in the UI.
