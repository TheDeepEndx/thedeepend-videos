# Sword clash sounds: how to build them, and real recordings we can use

Method note for the writer: only GitHub-type hosts were reachable. OpenGameArt, Freesound, Kenney, Sonniss, Archive.org, GitLab, Codeberg, jsDelivr, BBC and PC Gamer were blocked (HTTP 403 from the network proxy). Web articles below were read through the search tool's extracts, not as full pages. All audio numbers marked "measured" come from files downloaded on 2026-12-25 and analysed with numpy/scipy/soundfile. **Nobody has listened to the files**: "sounds like" judgements are from file names, the makers' descriptions and measurements. A person should audition the shortlist.

## Which real sword/steel recordings under CC0/CC-BY can be downloaded here?

### Takeaway
The best find is the Still North Media "Medieval sound effects - Weapon impacts" pack: professional 192 kHz / 24-bit recordings of real blades hitting each other, including sabre on katana and Norse sword on seax, under CC0. It is mirrored in full on GitHub. I cut 71 clean single hits from it, far above the target of 12.

### Cited Findings

**Rank 1: Still North Media, "Medieval sound effects - Weapon impacts" (USE THIS)**
- What it is: single strikes of named weapon pairs, recorded by Ben Jaszczak and Brian Nelson; submitted to OpenGameArt by MedicineStorm — [source page](https://opengameart.org/content/medieval-sound-effects-weapon-impacts), [CC0 mirror on GitHub](https://github.com/zuujis-cc0/opengameart-sound-effect-8)
- License: CC0 1.0. Read in the [mirror's README](https://raw.githubusercontent.com/zuujis-cc0/opengameart-sound-effect-8/HEAD/README.md) ("dedicated to the public domain under CC0 ... Use them in any game, free or paid ... no credit is needed"). Commercial use allowed, no attribution required.
- License cross-check: another project's verified research quotes the OpenGameArt page word for word: "You may use any of our sounds freely, with no royalties, and no credit needs to be given", and the makers' own Kickstarter text: "our library will have a CC0 license". It also notes that the CC0 label on OpenGameArt was set by the submitter, not by the authors, which is why the Kickstarter line matters — [Kibryant/jogo-acrobatico F-225](https://github.com/Kibryant/jogo-acrobatico/blob/HEAD/docs/fontes/F-225-pesquisa-dos-pacotes-de-som-cc0-para-a-task-12-6.md)
- Optional courtesy credit: "Sword recordings by Ben Jaszczak & Brian Nelson (Still North Media), CC0".
- Format (measured, ffprobe): WAV, 192 kHz, 24-bit, mono, 4.9 to 22.5 s per file, 12 to 21 strikes per file. The pack has 48 files of weapon pairs; 12 sword-relevant files were downloaded (87 MB).
- Downloaded files match the mirror's SHA-256 manifest. The strike times also match times that other projects published for the original files (for example Norse Sword/Katana strikes at 4.887 s and 19.645 s in [Ollie1o1/3d_shooter credits](https://github.com/Ollie1o1/3d_shooter/blob/HEAD/assets/sfx/CREDITS.md); I measured 4.89 and 19.65). So the mirror is the same recording.
- Other people already use it for this exact job: a samurai game trailer credits it for "sword foley" — [rebel-samurai-trailer](https://github.com/RashidDerev/rebel-samurai-trailer); a sword duel game describes its sabre/katana take as a "fuller, lower real blade-on-blade clash" than the StarNinjas ones — [Gammja17/SwordDuel credits](https://github.com/Gammja17/SwordDuel/blob/HEAD/assets/CREDITS.md)

Direct URLs. Base for part 1: `https://raw.githubusercontent.com/zuujis-cc0/opengameart-sound-effect-8/HEAD/medieval-sound-effects-weapon-impacts/medieval_sfx_weapon_on_weapon_1_of_2/`, for part 2 the same with `_2_of_2/`. (Commit on the day: f6a6985c6e6afd51e6219e77f01a789f82cc0c66; put it in place of HEAD to pin the version.)

| File (add to base) | Part | Strikes found | Clean takes cut | Median-type character (measured) |
|---|---|---|---|---|
| `Sabre%20Katana%20Blade%20on%20Blade.wav` | 1 | 18 | 12 | centroid 4.1-5.2 kHz, -20 dB in 48-115 ms. Literally sabre against katana: **Mongols vs Japan** |
| `Norse%20Sword%20Katana%20Blade%20on%20Blade.wav` | 1 | 21 | 5 | centroid 5.0-5.4 kHz; two very hard hits (22.08 s, 13.86 s) |
| `Dagger%20Katana%20Blade%20on%20Blade.wav` | 1 | 13 | 7 | short and dry, -20 dB in 43-56 ms: good light hits |
| `Sabre%20Norse%20Sword%20Blade%20on%20Blade.wav` | 1 | 19 | 7 | brighter, a little more ring (-20 dB in 76-119 ms) |
| `Dagger%20Norse%20Sword%20Blade%20on%20Blade.wav` | 1 | 14 | 9 | short, centroid 4.8-6.1 kHz |
| `Seax%20Norse%20Sword%20Blade%20on%20Blade.wav` | 2 | 15 | 9 | hard, bright, slightly more pitched: **Rome vs Carthage** |
| `Seax%20Katana%20Blade%20on%20Blade.wav` | 2 | 13 | 8 | lowest and driest (centroid 2.3-4.5 kHz, -20 dB in 22-64 ms): **Rome vs Carthage** |
| `Seax%20Dagger%20Blade%20on%20Blade.wav` | 2 | 17 | 4 | small blades; light hits only |
| `Spear%20Katana%20Blade%20on%20Blade.wav` | 2 | 12 | 7 | rings more, some takes bell-like (one mode at 6.3 kHz) |
| `Spear%20Norse%20Sword%20Blade%20on%20Blade.wav` | 2 | 16 | 3 | rings more, clear modes at 3.06, 4.0, 4.98, 6.3 kHz |
| `Sabre%20Katana%20Hilt%20on%20Blade.wav`, `Sabre%20Norse%20Sword%20Hilt%20on%20Blade.wav` | 1, 2 | 15, 17 | 0 | NOT for the main hit: slow build-ups of 10-98 ms, and mains hum at 180 Hz |

**Ready-cut takes:** `/tmp/claude-0/s/347558349664/scratchpad/audio-finds/swords/_selected_takes/` holds 71 WAVs (48 kHz, 24-bit, mono, peak at -3 dBFS, high-passed at 150 Hz) plus `manifest.json` with source file, time and all measurements. The number in each name is the time of the hit in the source file. The hit peak sits 3.5-6.4 ms after the start of each file (median 4.2 ms): find the peak sample of each file and put that sample on the clash time. This folder is temporary: copy the chosen ones into the project's `music-kit`.

Measured over the 71 takes (10th percentile / median / 90th percentile): attack 0.6 / 1.2 / 2.4 ms; time to -20 dB 47 / 67 / 101 ms; time to -40 dB 167 / 200 / 428 ms; spectral centroid 3.9 / 5.1 / 5.9 kHz; 98 / 156 / 199 spectral peaks in the tail. Noise floor of the source files -81 to -87 dBFS. The sound just before each hit is 61 dB or more under the hit, so there is no swoosh in these cuts. Clipping: none in 10 of 12 files; `Seax Norse Sword` has 54 full-scale samples, all in the hits at 1.38 s and 6.05 s (check these two by ear), and `Sabre Katana` has 1 sample, at 12.29 s (harmless).

Suggested set A, **Mongols vs Japan** (12 different takes, chosen for the largest spectral difference; "raw" = level in the source, which tells how hard the strike was):
- Heavy: `sabre_katana_12.290` (raw 0.0 dB), `norse_sword_katana_13.864` (-1.0), `norse_sword_katana_22.082` (-1.1), `sabre_katana_00.465` (-2.5), `sabre_katana_02.653` (-3.5), `sabre_katana_01.253` (-4.1), `sabre_katana_13.152` (-4.6)
- Medium: `sabre_katana_04.258`, `sabre_katana_06.527`, `norse_sword_katana_07.091`, `sabre_katana_05.745`
- Light, a little more ring: `sabre_katana_01.828`

Suggested set B, **Rome vs Carthage** (14 takes):
- Heavy: `seax_norse_sword_01.383` (+0.6), `seax_norse_sword_06.049` (+0.2), `seax_norse_sword_01.885` (-0.6), `sabre_norse_sword_12.463` (-2.4), `seax_katana_00.129` (-4.2), `dagger_norse_sword_00.501` (-4.3)
- Medium: `seax_katana_07.480`, `sabre_norse_sword_13.393` (very bright, centroid 7.0 kHz; use rarely), `dagger_norse_sword_04.420`, `seax_katana_06.541`, `seax_katana_07.044`
- Light: `seax_norse_sword_08.522`, `dagger_norse_sword_01.519`, `seax_katana_01.688` (dark, centroid 2.3 kHz)

**Rank 2: Vehicle (Jan Schupke), "Fantasy Weapons and Apparel SFX Library" (USE ONLY AS A QUIET RING LAYER)**
- License: CC0. Read in the [mirror README](https://raw.githubusercontent.com/zuujis-cc0/opengameart-sound-effect-11/HEAD/README.md) and a second project's provenance record ("The creator-submitted source page explicitly identifies this pack as CC0") — [polyworld_art PROVENANCE.json](https://github.com/softmax-universe/polyworld_art/blob/HEAD/sounds/vehicle-weapons-apparel/PROVENANCE.json); original page [OpenGameArt](https://opengameart.org/content/fantasy-weapons-and-apparel-sfx-library). Commercial use allowed, no attribution needed.
- URL pattern: `https://raw.githubusercontent.com/zuujis-cc0/opengameart-sound-effect-11/HEAD/fantasy-weapons-and-apparel-sfx-library/weapons-apparel/sfx/sword-knife-clash-01.wav` up to `-43.wav`; 43 files, 44.1 kHz stereo, 11 MB. (Commit a9b33a0416afc42cff1f4fbbe86b80396819818d.)
- Measured: sharp attack (0.7-2.4 ms) and a real ring in 01, 02, 03, 04, 05 and 27: -40 dB after 420-1,360 ms, few clear partials (13-28). But very bright: centroid 8.9-11.8 kHz, only 2-11% of the energy below 5 kHz.
- 13-16, 28, 29, 31-33 and 37 are short single hits (usable, thin). NOT wanted: 06, 07, 09, 10, 17, 20-26 and 39 have no sharp onset or build up over 11-92 ms, so they are slides or scrapes; 35 and 36 are described by another project as "steel blade grinding along another steel blade" — [Gammja17/SwordDuel credits](https://github.com/Gammja17/SwordDuel/blob/HEAD/assets/CREDITS.md)

**Rank 3: StarNinjas, "20 Sword Sound Effects (Attacks and Clashes)" (BACKUP)**
- License: CC0, read in an [archived copy of the OpenGameArt page](https://github.com/taping233/OperationSalvation7) (file `搜打撤/docs/evidence/2026-09-30-sfx-alternatives/C-cc0-action/starninjas-swords-source.html`) and the [mirror README](https://raw.githubusercontent.com/zuujis-cc0/opengameart-sound-effect-9/HEAD/README.md). Page text: "Credit is appreciated, thanks! (Just put a link to my OGA profile)". Not required. Commercial use allowed.
- How it was made: "I created these by moving two knives against each other, then editing them a bit in Audacity" (same page). So these are knives, not swords.
- URL pattern: `https://raw.githubusercontent.com/zuujis-cc0/opengameart-sound-effect-9/HEAD/20-sword-sound-effects-attacks-and-clashes/sword_clash_-_starninjas_0/sword_clash.1.ogg` up to `.10.ogg`; 10 clashes, 44.1 kHz stereo OGG. (Commit 4c8ca812745b12d1bc4322097e7869a861de629e.)
- Measured: thin and bright (centroid 7.1-9.4 kHz). 9 of 10 decode to +3.3 to +6.7 dB above full scale, so they distort unless turned down in floating point first. Noise floor only -55 to -66 dBFS.
- The other half, `sword.1` to `sword.10`, are swings: NOT wanted.

**Rejected**
- "Metal clang sounds" by bart (CC0, [mirror](https://github.com/zuujis-cc0/opengameart-sound-effect-11)): measured centroid 142-447 Hz and still ringing after 1.9 s. A big dull plate, not a sword.
- 0 A.D. audio: Creative Commons Attribution-ShareAlike 3.0 — [0 A.D. LICENSE.txt](https://github.com/0ad/0ad/blob/HEAD/LICENSE.txt). Avoid: share-alike can require the video itself to be shared under the same license.
- Battle for Wesnoth: GPL version 2 or later for the project — [Wesnoth copyright file](https://github.com/wesnoth/wesnoth/blob/HEAD/copyright). Avoid for a monetized video.
- plinkfx and similar "CC0 SFX as code" packs contain sword-clash files, but they are generated in code ("Game sound effects as code") — [plinkfx](https://github.com/maximilianfeix/plinkfx). The owner already disliked synthetic clangs.
- Kenney Impact Sounds / RPG Audio (CC0): no sword hit or clang in them, according to the check in [F-225](https://github.com/Kibryant/jogo-acrobatico/blob/HEAD/docs/fontes/F-225-pesquisa-dos-pacotes-de-som-cc0-para-a-task-12-6.md)

### Inferences
- The Still North pack alone is enough: 17 clean katana-with-sword takes and 33 clean Norse sword/seax takes, so no take needs to play more than 2-3 times in a 27-31 clash video.
- For Rome vs Carthage no gladius or falcata recording was found. Norse sword (straight, double-edged) against seax (short, heavy, single-edged) is the closest match by blade type.
- For the owner's "no swoosh" rule: Still North cuts are safe. In the same family, the sister pack "Weapon Textures" holds katana swings, draws and sheaths and should not be used.

### Gaps
- No human listening test was done.
- OpenGameArt pages themselves could not be opened (blocked). License wording comes from the mirror, an archived page copy and two independent projects that quote the pages.
- Freesound, Sonniss GDC and BBC libraries could not be checked: blocked.
- Flare, Veloren, Hypersomnia, Dungeon Crawl and Cataclysm soundpacks were not checked, because better CC0 material had been found.

## What layers make a great blade clash?

### Takeaway
Designers build a clash from a sharp click, a mid metal burst, two blades ringing, a little scrape and a thump. For this channel, the real blade recording should BE the clash, with a quiet ring and a short low knock added, not the other way round.

### Cited Findings
- One maker's heavy clash has six layers: two ringing blades, three short noise layers (a click band around 2.5-4.5 kHz, a mid burst around 1.4-2.4 kHz, a hiss around 4-7 kHz), a low sine thump, light saturation and a small room. Two blades with different lowest notes are used because "a clash is two pieces of steel". Total length 1.52-1.60 s — [REEBOO Labs devlog](https://reeboolabs.itch.io/melee-combat-sfx/devlog/1833216/layering-a-heavy-sword-clash-two-blades-ringing-on-struck-bar-ratios-three-short-noise-layers-and-a-thump) (synthetic pack, sales-linked)
- A game sound designer names scrapes, impacts and "enhancers" (plus swings, which we must not use) as the parts of a sword sound — [David Dumais Audio](https://www.daviddumaisaudio.com/the-4-secret-layers-behind-epic-sword-sound-effects/); his companion guide uses at least a deep bass layer, a body layer and a top "shing" layer, lowers one or two sources by 12 semitones or more, boosts 5-10 kHz, cuts lows and keeps reverb decay very short — [David Dumais Audio](https://www.daviddumaisaudio.com/how-to-make-sword-sound-effects/) (the site says one of its articles was written with AI, so treat as a guide only)
- Capcom, Onimusha: Way of the Sword (2026): real swords used naturally do "not always produce the best sounds" for clashing, so the team had a special katana forged for recording. They wanted a "very raw, kind of rough feel ... really kind of grating, kind of scraping sound" — audio director Shunichi Suwa, [PC Gamer](https://www.pcgamer.com/games/action/a-special-weapon-was-forged-to-create-onimusha-way-of-the-swords-brutal-blade-sound-effects-we-wanted-that-very-raw-kind-of-rough-feel/), [GameSpot](https://www.gamespot.com/articles/a-lot-went-into-making-onimusha-way-of-the-sword-sound-so-good/)
- Film: most sword sound is added after filming, by striking or scraping metal or combining several recordings — [Nottingham Trent University](https://www.ntu.ac.uk/news/articles/2026/12/are-real-swords-used-in-hollywood-films). Gladiator's sound editor aimed for an "organic, natural sound" — [RedShark News](https://www.redsharknews.com/gladiator-is-20-years-old.-this-is-a-look-back-at-its-exceptional-sound-design)
- Layers that hit at exactly the same moment can smear the transient — [SonusGearFlow](https://sonusgearflow.com/sounddesign/how-to-layer-rhythmic-elements-for-rich-weapon-sounds)
- Measured on 71 real blade hits: attack about 1.2 ms, -20 dB after 67 ms, -40 dB after 200 ms, strongest energy between 2.5 and 10 kHz (median 86% of the energy in the first 50 ms; 10th-90th percentile 73-94%) — [Still North pack](https://github.com/zuujis-cc0/opengameart-sound-effect-8)

### Inferences
Recipe to start from (my design, based on the measurements and sources above; tune by ear). Levels are peak levels against layer 1.

| Layer | Source | Band | Start | Length | Level |
|---|---|---|---|---|---|
| 1. Main blade hit (click + body) | one Still North take | high-pass 250 Hz | peak exactly on the beat and flash frame | natural, -40 dB by ~200 ms | 0 dB |
| 2. Second blade | a different take, other weapon pair, 2-4 semitones lower | high-pass 250 Hz, low-pass 7 kHz | +8 to +14 ms | natural | -7 dB (-5 heavy, off on light) |
| 3. Ring ("shing" after the hit) | Vehicle 01/02/03/05, or a spear/katana take | 2-8 kHz, soft low-pass at 8-9 kHz | +3 to +5 ms | -40 dB by 350-450 ms; final hit 900-1,200 ms | -16 dB medium, -13 dB heavy, none on light |
| 4. Grit | 40-90 ms of a double-contact take (e.g. `Norse Sword Katana` at 18.13 s) | 3-7 kHz | +12 to +25 ms, never before the hit | 40-90 ms | -18 dB, heavy hits only |
| 5. Knock (weight heard on phones) | short wood/drum/taiko edge hit | 200-450 Hz | 0 to +3 ms | 50-70 ms | -9 dB |
| 6. Sub thump | the taiko/bass drum already in the score | 50-120 Hz | 0 ms | 100-160 ms | felt on headphones only |

- Take out the anvil completely. The present clash plays the anvil twice per hit (the second one 5 semitones lower), plus a crash, taiko, tenor drum and bass drum (`roblox-3d/scripts/score_cb_music.py`, lines 373-385). Keep the crash only on the winning hit.
- Nothing should rise before the hit: any pre-hit scrape reads as the forbidden swoosh.

### Gaps
- No professional source with exact layer levels in dB was found. The levels above are my starting points.

## What separates a sword clash from an anvil or bell, and what sounds cheap or tiring?

### Takeaway
A blade clash is a short, dense, almost noise-like crack. An anvil or bell is a few clear notes that hang on. The present sound is an anvil, so it can only read as "blacksmith".

### Cited Findings
- Measured side by side (same script):

| | Attack | to -20 dB | to -40 dB | Peaks in the tail | Share of tail energy in the 12 strongest frequency bins |
|---|---|---|---|---|---|
| Real blades (71 takes) | 0.6-2.4 ms | 47-101 ms | 167-428 ms | 98-199 | 3-14% |
| The anvil used now (`music-kit/anvil_00-05`) | 4.4-5.5 ms | 109-312 ms | 325-795 ms | 11-22 | 47-80% |
| StarNinjas knives | 0.9-13 ms | 57-232 ms | 162-873 ms | 14-72 | 10-66% |
| Vehicle ringing hits (01-05, 27) | 0.7-2.4 ms | 67-292 ms | 420-1,360 ms | 13-28 | 42-74% |

- The anvil samples also repeat the same notes (5,631, 6,092 and 6,989 Hz, or 1,242 and 3,965 Hz), measured in `music-kit`.
- Listeners tell materials apart largely by how fast each frequency dies (damping), more than by pitch. Metal has a richer spectrum and rings longer than wood or glass — [Hjortkjaer & McAdams 2016](https://www.mcgill.ca/mpcl/files/mpcl/hjortkjaer_2016_jasa.pdf), [Giordano & McAdams 2006](https://www.mcgill.ca/mpcl/files/mpcl/blg_smc_2006_jasa.pdf). Studies disagree on how strong the damping cue is (same sources).
- Synthesis: a study built weapon sounds from 16-22 modes and matched recordings in only 4 of 7 cases; broadband (noisy) sounds were the weak point — [Mengual, Moffat & Reiss, AES 2016](https://www.researchgate.net/publication/301285709_Modal_Synthesis_of_Weapon_Sounds)

### Inferences
- That explains the owner's reaction: the old synthetic clang in `make_sword_sfx.py` uses 7 sine partials with decay constants up to 0.9 s, against about 150 peaks and a 0.2 s decay in a real clash. Too few notes, ringing far too long, sounds like a toy bell.
- Swords stop quickly because two hands, two grips and the other blade damp them. An anvil is a free heavy block.
- Likely causes of "cheap, harsh, tiring": (1) the same few ringing notes every time, (2) long tails that pile up when clashes are only 0.23-0.46 s apart (the anvil needs 0.33-0.80 s to reach -40 dB), (3) most energy above 8 kHz (thin, "cutlery"), (4) a slow attack of 5 ms or more, which feels soft, (5) digital clipping, (6) a cymbal wash on every hit.
- Target for a finished clash: attack under 2.5 ms, -20 dB by 60-110 ms, centroid 4-6 kHz, and no single tail frequency standing more than about 6 dB above its neighbours.

### Gaps
- No study was found that compares sword, anvil and bell directly. The comparison is from my own measurements of a limited set.

## How to avoid the machine-gun effect across about 30 hits?

### Takeaway
Use 10-14 different real takes in a shuffled order with no quick repeats, small pitch and level changes, and three strengths plus one special winning hit.

### Cited Findings
- Number of variations: at least four unique sounds per gun in a random container — [Audiokinetic blog](https://audiokinetic.com/en/blog/syncing-music-and-gameplay-in-bpm)
- Timing of our clashes, read from the project files: Carthage 27 clashes, Mongol 31; in both, the gap between hits inside a duel is 0.234 s at the shortest, 0.464 s in the middle and 0.938 s at the longest — `roblox-3d/src/countryball/carthage-timing.json`, `mongol-timing.json`
- Pitch: about ±2 semitones at most; "if you can hear it as pitch shifting, it is too much" — [StraySpark MetaSounds guide](https://www.strayspark.studio/blog/metasounds-unreal-engine-complete-beginners-guide); wider swings start to sound comic — [Violet Recording](https://violetrecording.com/sound-design-for-video-games/)
- Pitch and level, concrete: one game-audio guide sets ±1 semitone and ±2 dB, with a sample pool and no immediate repeats — [audio-design guide, gamedev-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/audio-design/SKILL.md) (lines 122-135, read directly). No official Wwise or FMOD figure was found.
- Pure random choice can play the same sample twice in a row; round robin avoids that — [MusicRadar](https://musicradar.com/tuition/tech/how-to-avoid-the-machine-gun-effect-using-round-robin-sampling-632302)
- For film sword fights: vary the pitch and resonance of each clash, and mix in blade-on-blade scrapes between big hits — [Pixflow](https://pixflow.net/blog/?p=90160) (vendor blog)

### Inferences
Plan for 27-31 clashes:
- Shuffle-bag of 12-14 takes; no take returns within 5 hits; seed fixed per video so renders repeat exactly.
- Pitch by resampling: main hit ±0.7 semitone; light hits 0 to +1.5; heavy hits -1.5 to 0. Ring layer: do not randomise, tune it (see next section).
- Level: light -4 dB, medium -2 dB, heavy 0 dB, each ±1 dB. Suggested mix 25% light, 45% medium, 30% heavy; build up inside each duel.
- Pan alternates about ±0.12-0.15; keep the transient near the centre because phones are nearly mono.
- Winning hit: heaviest take + second blade 4-5 semitones lower + ring 900-1,200 ms + crash + 2 dB louder, with 100-150 ms of thinner music just before it. That is a gap, not a riser.
- Real blades reach -40 dB in about 200 ms, so they stop before the next hit even in the fastest runs (0.234 s). Fade any ring layer to -20 dB within 20 ms when the next clash starts.

### Gaps
- No published numbers exist (that I found) for listener fatigue against number of repeats.

## How should clashes sit against music and voice on phones and Shorts?

### Takeaway
Put the crack where phones are strong (2-6 kHz), let the music step back 4-6 dB for about 150 ms, keep the hit sample-accurate, and master to about -14 LUFS with peaks under -1 dBTP.

### Cited Findings
- Phone speakers lose bass from about 150-300 Hz downward, depending on the phone — [Axis AI Studios](https://www.axisaistudios.com/blog/how-to-mix-audio-for-phone-speakers-the-complete-technical-approach) and [mastrng](https://mastrng.substack.com/p/mixing-for-phone-speakers); one laptop/phone measurement seen in a search extract puts the usable range at about 600 Hz to 9 kHz (sources disagree; page not confirmed). Audiokinetic measured several phones — [Audiokinetic blog](https://blog.audiokinetic.com/loudness-and-frequency-response-on-popular-smart-phones/)
- Measured: in the 71 real takes, the median share of energy between 600 Hz and 9 kHz is 87% (lowest 61%). They will survive a phone speaker without added bass — [Still North pack](https://github.com/zuujis-cc0/opengameart-sound-effect-8)
- Trailer practice: duck the score for a fraction of a second under each hit — [Violet Recording](https://violetrecording.com/sound-design-for-trailers/); hits with a ringing tail carry a note and sound subtly wrong if it is not in the key of the music — [Morphic trailer guide](https://morphic.com/resources/use-cases/sound-effects-for-trailers)
- Voice: duck music 6-10 dB as a start, up to 10-15 dB for video, with 5-20 ms attack and 200-500 ms release — [voicefinder](https://voicefinder.io/en/blog/audio-ducking) and other guides found in the same search
- Loudness: guides agree on -14 LUFS and -1 dBTP for YouTube and Shorts, and that loud videos are turned down, but YouTube's own upload page gives no loudness target — [AudioForge](https://audioforgepro.com/blog/best-audio-format-quality-settings-youtube-shorts-2026), [Loudfix](https://www.loudfix.com/lufs-standard-youtube-2026/) (vendor blogs)
- Measured: the ringing Vehicle hits share one set of partials at 3,460, 3,876, 4,298, 4,721, 5,142, 5,594 and 6,031 Hz, evenly spaced by about 430 Hz (harmonics 8 to 14). So that ring has a pitch, about A4 minus 40 cents — [Vehicle pack mirror](https://github.com/zuujis-cc0/opengameart-sound-effect-11)

### Inferences
- **Tuning:** the main blade hit needs no tuning, because it is dense and noise-like. Only the ring layer must be tuned: raise it by 0.4 semitone to reach A, then shift to the root or fifth of the piece (keep within about ±3 semitones). Spear takes have fixed modes too (3.06, 4.0, 4.98, 6.3 kHz) and need the same care.
- **Ducking:** the present score already dips strings 4 dB, pads and brass 5 dB, theme 2.5 dB and bass 6 dB, starting 10 ms before the hit and recovering with a 100 ms time constant. That is close to good practice; keep it. Add a dip of 4-6 dB at 2.5-6 kHz (Q about 0.8) on strings, theme, ticks, stabs and drums for 120-150 ms. The drums and stabs are not ducked now, and they land exactly on the clash.
- **Level:** the metal bus is now set at -21.5 dB RMS in the fights, 2 dB under the drums at -19.5. Because real blades are much shorter than the anvil, their RMS will read lower for the same impact: set them by peak, not RMS. Start with clash peaks about 6-9 dB above the music's short-term level in the 2-6 kHz band, and total clash loudness adding no more than about 1-1.5 LU to the fight section.
- **Limiter:** a 1 ms transient is what a limiter eats first. Soft-clip the clash bus by 2-3 dB before the master and keep master limiting on clashes below about 3 dB, or the crack disappears.
- **Harshness:** if it bites, cut 2-3 dB around 3-4 kHz on the clash bus and low-pass at 12-13 kHz. Do not cut 5-6 kHz: that is where steel lives.
- **Timing:** align the peak of the main take, not the file start, to the music hit and the first bright frame of the flash. At 30 fps one frame is 33 ms, so sound and flash must share the same frame.
- **Voice:** avoid a heavy clash on a spoken word. If it must happen, use a light take 4-6 dB lower without the ring layer.
- **Stereo and reverb:** main hit mono; ring and room may be wide. Room send no more than about 0.3-0.5 s decay at -20 dB. The present concert-hall reverb (0.8-1.7 s depending on frequency) is too long for hits 0.23-0.46 s apart, so give the metal bus a short room and keep the hall for the winning hit.

### Gaps
- No source gives a standard level for effects against music in Shorts. The 6-9 dB figure is my starting point and should be checked on a real phone.
- The new blend has not been built or tested in the two videos yet.
