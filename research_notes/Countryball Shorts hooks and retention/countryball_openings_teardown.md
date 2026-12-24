# Countryball / map-battle "Who wins?" Shorts: openings (0–3 s) and retention teardown

**Method and limits (read first).** Collected 2026-12-24.
- **Video downloads were blocked.** yt-dlp failed because the video hosts (`*.googlevideo.com`) and the thumbnail host (`i.ytimg.com`) are not allowed in this session. After the first few page loads, YouTube's comment API (`youtubei/v1/next`) and the Shorts pages answered with a "Sign in to confirm you're not a bot" / "Sorry…" wall. I stopped requesting from YouTube at that point and did not try to get around it.
- **Frame-level observation (OBSERVED)** comes from the two screen recordings the user uploaded earlier, analysed with ffmpeg in this session:
  - **[REC-A]** Vexorian, "Britain Told Italy to Go Back to Rome… 🇮🇹💀" (NIbdHeG13ls). Recorded from video t=0 to the end; 26.19 s, 588×1280 @60 fps. File: `/root/.claude/uploads/551f0178-fd3c-5934-bb47-6c58ca72e226/79a880bc-ScreenRecording_12-21-2026_18-32-41_1.mp4`. A full shot list made in an earlier session is in `/home/user/thedeepend-videos/research_notes/Vexorianball countryball production/video_breakdown.md`; I re-checked the opening frames myself.
  - **[REC-B]** epicccountryballs, "France Called Germany Soft. Then It Went for Luxembourg 🇱🇺" (hH2Gfx_BxO4). File: `/root/.claude/uploads/551f0178-fd3c-5934-bb47-6c58ca72e226/171502cd-ScreenRecording_12-21-2026_22-32-12_1.mp4`; 23.9 s recorded. The player's progress bar starts at ~22% full and advances ~19 px/s across a 588 px bar. That puts the recording's start **~6.7 s into the 31 s Short** and its end ~30.6 s. **The true first 6.7 s were not recorded**, but the middle, escalation and ending were.
  - Frames I extracted (contact sheets): `/tmp/claude-0/s/347558349664/scratchpad/hookref/frames/` (`a_open.png`, `b_open.png`, `b_rest.png`, `b_caps.png` = caption region every 1/3 s).
- **Everything else is INFERRED** from titles, descriptions and the first description line (which on these channels mirrors the opening dialogue), plus view and comment counts. Those come from the earlier report's data (`/home/user/thedeepend-videos/research_notes/Top performing countryball Shorts/`) and a fresh page fetch on 2026-12-24.
- I found no third-party written breakdown of any of these specific Shorts. Web searches for the titles returned only unrelated news. The countryball animator community "Ballistic Animators" on skool.com could not be opened (host not allowed).

---

## 1. What is on screen and heard in seconds 0–3? (first frame, sound from frame 0, character size, camera motion), with a per-Short teardown

### Takeaway
In the one top Short observed from frame 0 (Vexorian, 8.5M views), **frame 0 is already a close-up of the speaking ball** (~45% of frame width) with **a dialogue caption on screen from 0.00 s**. The ball is already holding a sword over a brightly coloured map. The camera does a slow push-in, and a **whip-zoom to a second speaker lands at ~1.05–1.25 s**. There is no title card, logo sting or establishing wide shot. Speaker changes and caption changes come every ~0.5–1 s from the first second. In the epicccountryballs Short (observed from 6.7 s), the dialogue phase has the same grammar. Inferred from descriptions, the other top Shorts also open straight on a character line, not a narrator or a title.

### Cited Findings

**A. OBSERVED: Vexorian "Britain Told Italy to Go Back to Rome…" (NIbdHeG13ls).** 8,479,672 views and 6.7K comments on 2026-12-24 ([page](https://www.youtube.com/shorts/NIbdHeG13ls)). Published 2026-12-19, 26 s. On-screen counters at recording time (2026-12-21): 122K likes, 5,854 comments, 21K saves [REC-A].

| Sec | On screen [REC-A] | Text | Audio |
|---|---|---|---|
| 0.0 | Tight close-up of France on a blue France map. Ball ≈45% of frame width, centered slightly low, smug "^ ^" eyes, sword already in hand pointing down-right. Animated glowing yellow "road" lines run from France toward Italy. Belgium and Switzerland balls are half-cropped at the edges. Watermark "VEXORIANBALL" at the bottom. | **"ROADS LEAD"** in big white bold caps with a dark outline, directly above the ball (≈30–35% from the top), on screen from 0.00 s | The recording's audio track is digital silence for the first ~0.53 s, then the music bed and voices start at about −27 to −21 dBFS RMS. This may be screen-recorder lag rather than a silent lead in the Short itself (unresolved). The earlier spectrogram analysis found "dense harmonic music + voices" from 0.5 s. |
| 0.5 | Same shot, slow push-in | "ROADS LEAD" (to 0.58) | France voice line + music |
| 1.0 | "TO ROME?" (0.67–1.10). A whip-zoom starts at 1.05 s: zoom out to a blurred Western Europe, pan, zoom in | "TO ROME?" | — |
| 1.5 | Germany close-up on an orange map, laughing "^ ^" eyes, blinks to "— —" | (caption appears at 2.0) | Germany voice |
| 2.0–3.4 | Germany holds | "SO HE CAN" → "RETREAT FROM" → "ANYWHERE!" | joke punchline at ~3 s |
| 3.5–4.85 | Whip to Italy with flat "— —" unimpressed eyes | "YOU TWO" → "REHEARSE THAT?" | — |

- The video is **not full 9:16**. It is ≈588×650 px inside the 588×1280 player (aspect ≈0.9, about 9:10), letterboxed with black above and below — [REC-A]; [prior breakdown](file:///home/user/thedeepend-videos/research_notes/Vexorianball%20countryball%20production/video_breakdown.md)
- There are no hard cuts anywhere. It is one continuous virtual camera over one map, and the highest scene-change score is 0.25 — [prior breakdown]
- Voices: every line is spoken by the countryballs (5 voiced characters). There is no narrator. The music is a 129 BPM ELECTROSOULS bed — [prior breakdown]

**B. OBSERVED (from 6.7 s): epicccountryballs "France Called Germany Soft. Then It Went for Luxembourg" (hH2Gfx_BxO4).** 337,077 views and 293 comments on 2026-12-24 ([page](https://www.youtube.com/shorts/hH2Gfx_BxO4)); 3.39K-subscriber channel. On-screen counters at recording time: 4.1K likes, 289 comments, 1,008 saves. The sound chip reads "ELECTROSOULS", and YouTube's search prompt above the channel name reads "countryballs war memes" [REC-B].
- **Full 9:16 frame.** A terrain-relief political map of Western Europe (blue France, yellow Germany, red Britain). Speaking balls are ~25–35% of frame width, with 4–6 background balls visible in every frame (Belgium, Netherlands, Luxembourg, UK, Italy) — [REC-B]
- **Two-tier text at the top:**
  - a small speaker name tag with the flag emoji at the very top center ("🇩🇪 GERMANY ✦", "🇫🇷 FRANCE ✦", "🇱🇺 LUXEMBOURG"). It sits where the YouTube header overlays it;
  - beneath it, a huge caption in condensed heavy caps (≈6–7% of frame height, about 75% of frame width). Mostly yellow with a dark outline, white for some words, and **light blue for Luxembourg's line**, so the text color tracks the speaker.
  - [REC-B], frames `b_open.png`, `b_caps.png`
- Caption sequence in video time (recording time + 6.7 s; read at 3 fps, so about ±0.3 s):
  - "A PROMISE." (Germany, ~6.7)
  - France: "THEN YOU" (~7.0) → "WON'T MIND" (~7.4) → "IF I TAKE" (~7.7) → "LUXEMBOURG." (~8.4–9.0). France's eyes flip from "^ ^" to angry and its sword swings out with a white slash arc on "IF I TAKE".
  - Luxembourg: "GERMANY?" (~9.4–9.7, light blue)
  - France: "REMEMBER" (~10.0–10.4) → "YOUR PROMISE." (~10.7–11.0)
  - camera move, no caption (~11.4–12.0)
  - Germany: "I PROMISED" (~12.4) → "I'D NEVER" (~13.0) → "START ONE." (~13.4–14.0) → "I NEVER SAID" (~14.4–15.0) → "I WOULDN'T" (~15.4) → "FINISH ONE." (~15.7–16.4)
  - — [REC-B]
- Each spoken phrase shows **1–3 words at a time**, swapped every ~0.3–0.7 s, timed to the voice. It is never a full sentence on screen — [REC-B]

**C. Per-Short teardown table.** Views and comments fetched 2026-12-24. Dates and lengths are from the earlier report's page fetches (2026-12-22). "Opening (inferred)" = the description's first line, which on these channels restates the first dialogue beats. It was **not seen on screen** unless marked OBSERVED.

| # | Short (channel) | Views / comments | Date, length | Opening 0–3 s | Hook type |
|---|---|---|---|---|---|
| 1 | THEY WOKE UP GERMANY… 🇩🇪💀 (Thracian) | 51,138,117 / 13K | 2026-11-14, 24 s | Inferred: "🇩🇪 Germany had enough… 💀" (the whole description); countries provoke Germany until it snaps | provocation → snap |
| 2 | RUSSIA WANTED ALASKA BACK… (Vexorian × ImperialAnimationz collab) | 19,775,115 / 46K | 2026-12-18, 29 s | Inferred: Russia demands Alaska, the US refuses; "then three more swords appeared… Four against one. Or so they thought." | territorial demand / threat |
| 3 | THEY CALLED GERMANY WEAK… (ImperialAnimationz) | 14,192,781 / 8.1K | 2026-12-14, 31 s | Inferred: "Germany promised he would never start another war. He never said he wouldn't finish one…" | insult + promise rule |
| 4 | GERMANY KEPT HIS PROMISE… (Vexorian) | 11,723,463 / 9.4K | 2026-12-21, 35 s | Inferred (description verified 12-24): "Germany promised never to start another war. He never said he wouldn't finish one. But nobody expected what Poland would do…" | promise rule + twist tease |
| 5 | THEY THOUGHT PORTUGAL WAS ALONE… (Vexorian) | 11,284,007 / 9.1K | 2026-12-20, 37 s | Inferred: Spain, France and Italy gang up on Portugal. Key exchange: "You think a piece of paper can stop a sword?" / "Depends… on who signed it." | gang-up / outnumbered |
| 6 | Britain Told Italy to Go Back to Rome… (Vexorian) | 8,479,672 / 6.7K | 2026-12-19, 26 s | **OBSERVED**: France close-up, "ROADS LEAD / TO ROME?" at 0.00–1.10; whip to a laughing Germany at 1.1 s | mocking joke (insult banter) |
| 7 | France Called Germany Soft. Then It Went for Luxembourg (epicccountryballs) | 337,077 / 293 | 2026-12-17, 31 s | Inferred: "Germany promised it wouldn't start a fight. France decided to test that promise…" (OBSERVED from 6.7 s, see B) | promise rule + provocation |
| 8 | They Forgot About the British Empire… (ImperialAnimationz) | 9,100,782 / 8.6K | 2026-12-13, 27 s | Inferred from the title: a forgotten empire returns | "forgotten/underestimated" |
| 9 | FRANCE HAD ENOUGH… (Thracian) | 10,254,623 / 3.5K | 2026-12-07, 24 s | Inferred: an underdog snaps after being mocked | provocation → snap |
| 10 | 🇮🇹 ITALY VS GREECE… (Thracian) | 9,979,011 / 14K | 2026-10-16, 33 s | Inferred: "Two empires, one Rome…" | rivalry claim |
| 11 | Italy "Revives" the Roman Empire (GlobalBalls) | 21,013,617 / 6.2K | 2025-06-04, n/a | Inferred: a "what if the empire returned" map takeover | what-if / empire returns |
| 12 | Germany Becomes the Fourth Reich (GlobalBalls) | 13,571,782 / 4K | 2026-04-19, 70 s | Inferred: "Germany tries it again… maybe this time he succeeded" | what-if alt-history |
| 13 | EVERY COUNTRY IN EUROPE GOT THEIR EMPIRE BACK💀 | 5,327,098 / 6.7K | Dec 2026 | Inferred: "Britain gave every country in Europe its empire back. Spain had one question. 'What if two of us want the same land?'" | rule / premise + question |
| 14 | They Erased Poland From the Map (Realm Drama, 7.9K subs) | 4,126,702 / 543 | 2026-12-18 | Inferred: "Three empires split the last piece of Poland. Then they heard a heartbeat." | mid-situation + mystery |
| 15 | Japan Interrupted the Wrong Fight (Realm Drama) | 2,996,508 / 260 | 2026-12-19, 22 s | Inferred: "North Korea lost his sword. South Korea had a clear shot. Then Japan offered to help." | **mid-fight cold open** |
| 16 | They Tried to Erase Three Countries… (Spheroid, 5.6K subs) | 3,521,574 / 819 | 2026-12-21, 24 s | Inferred: Baltic Way 1989; "Then a white line appeared on the map" | real-history mystery |
| 17 | Indonesia Flipped the Wrong Flag (Spheroid) | 4,675,805 / 808 | 2026-12-19, 20 s | Inferred: a flag-confusion gag (Indonesia/Poland/Monaco) | visual gag |
| 18 | They Laughed at Japan's Red Dot (Spheroid) | 823,110 (12-22) | 2026-12-20, 25 s | Inferred: "One rule. You can only fight with what's on your flag… Japan gets… a dot?" | **stated rule** |

- Sources for rows: each Short's page at `https://www.youtube.com/shorts/<ID>`: [EgUe-yr4Kf0](https://www.youtube.com/shorts/EgUe-yr4Kf0), [G-Dz-JuUs6Y](https://www.youtube.com/shorts/G-Dz-JuUs6Y), [R-NebINCNg8](https://www.youtube.com/shorts/R-NebINCNg8), [X6IsQDLKvb8](https://www.youtube.com/shorts/X6IsQDLKvb8), [70xjxRKQQAI](https://www.youtube.com/shorts/70xjxRKQQAI), [NIbdHeG13ls](https://www.youtube.com/shorts/NIbdHeG13ls), [hH2Gfx_BxO4](https://www.youtube.com/shorts/hH2Gfx_BxO4), [jISHpb2KQ0Q](https://www.youtube.com/shorts/jISHpb2KQ0Q), [r3iNeonTa5U](https://www.youtube.com/shorts/r3iNeonTa5U), [VlkUcOFm42k](https://www.youtube.com/shorts/VlkUcOFm42k), [tQ152lLyBwA](https://www.youtube.com/shorts/tQ152lLyBwA), [Vk1jG4Q62ZM](https://www.youtube.com/shorts/Vk1jG4Q62ZM), [63gtrsGQRzU](https://www.youtube.com/shorts/63gtrsGQRzU), [y-gWqIAd34o](https://www.youtube.com/shorts/y-gWqIAd34o), [pdHXru4MB0U](https://www.youtube.com/shorts/pdHXru4MB0U), [4LtELW7cudo](https://www.youtube.com/shorts/4LtELW7cudo), [PnoNPqugRkE](https://www.youtube.com/shorts/PnoNPqugRkE), [gRZKdQ7ozm4](https://www.youtube.com/shorts/gRZKdQ7ozm4). Description lines are quoted in `/home/user/thedeepend-videos/research_notes/Top performing countryball Shorts/formats_hooks_packaging.md` and `top_shorts_outliers.md`.
- The collab page for the Alaska Short shows "@VexorianBall and @ImperialAnimationz", with 144K and 72.7K subscribers on 2026-12-24 (Vexorian was 117K on 2026-12-22) — [page](https://www.youtube.com/shorts/G-Dz-JuUs6Y)
- The Thracian "THEY WOKE UP GERMANY" page lists only an auto-generated English caption track (`asr`). It has no uploaded subtitle file, so any on-screen text is burned into the video — [page](https://www.youtube.com/shorts/EgUe-yr4Kf0)

### Inferences
- Frame-0 template (high confidence for the Vexorian/Imperial family, medium for the others):
  - a single speaking ball in close-up (~45% width in Vexorian's near-square frame, ~30% in a 9:16 frame with background balls);
  - a weapon already visible;
  - the speaker's map region filled with saturated colour;
  - a 1–3-word caption on screen from the first frame;
  - camera already moving (slow push-in).
- Nothing in the observed opening is "setup" that delays the conflict. Within 1 s the viewer knows **who is talking, which country is being targeted, and that a sword fight is coming**.
- Voiced characters, not text alone: both the earlier audio analysis and the speaker-timed caption chunks point to spoken dialogue in the Vexorian Short. The earlier report's inference that top hits are "music + text only" is **contradicted** for at least this one.

### Gaps
- I saw frame 0 of only **one** top-15 Short. The other openings are inferred from descriptions.
- I could not confirm whether sound starts at exactly frame 0. The 0.53 s silent lead in REC-A may be screen-recorder latency.
- I could not measure ball size or camera motion in the first 3 s for the Thracian, GlobalBalls, Realm Drama or Spheroid styles. Thracian in particular (the 51M outlier) is unobserved.

---

## 2. First spoken line / on-screen text: what kind of hook is it?

### Takeaway
The opening line is almost always **a character's taunt or a stated "rule/promise"** that sets up a power imbalance. It is never a narrator's question and never a "what if" in voiceover (except in the GlobalBalls what-if map genre). The observed Vexorian opener is a **mocking joke at a third country's expense** ("Roads lead to Rome? So he can retreat from anywhere!"). The epicccountryballs, ImperialAnimationz and Vexorian "Germany promise" family all build on a **promise line** whose punchline flips it: "I promised I'd never START one. I never said I wouldn't FINISH one." The rest split into a few types: **threat or demand** (Russia wants Alaska), **gang-up** (Portugal alone), **stated rule** ("One rule. You can only fight with what's on your flag"), and **mid-fight cold open** (Realm Drama's "North Korea lost his sword").

### Cited Findings
- OBSERVED, Vexorian (NIbdHeG13ls): line 1 (France, 0.0–1.1 s) "ROADS LEAD / TO ROME?" → line 2 (Germany, 2.0–3.4 s) "SO HE CAN / RETREAT FROM / ANYWHERE!" → line 3 (Italy, 3.8–4.75 s) "YOU TWO / REHEARSE THAT?" The joke lands by ~3.4 s, and the comeback at ~4.7 s sets up the Italy-vs-everyone conflict. Britain's insult "GO BACK TO ROME." arrives at 7.2–8.2 s — [REC-A]
- OBSERVED, epicccountryballs (hH2Gfx_BxO4): France's threat "THEN YOU WON'T MIND IF I TAKE LUXEMBOURG." (~7.0–9.0 s) → Luxembourg "GERMANY?" → France "REMEMBER YOUR PROMISE." → Germany "I PROMISED I'D NEVER START ONE. I NEVER SAID I WOULDN'T FINISH ONE." (~12.4–16.4 s). The description gives the opening as "Germany promised it wouldn't start a fight. France decided to test that promise…" — [REC-B]; [page](https://www.youtube.com/shorts/hH2Gfx_BxO4)
- The same promise punchline is used as the description hook on ImperialAnimationz's 14.2M Short ("Germany promised he would never start another war. He never said he wouldn't finish one…") and on Vexorian's 11.7M Short — [R-NebINCNg8](https://www.youtube.com/shorts/R-NebINCNg8); [X6IsQDLKvb8](https://www.youtube.com/shorts/X6IsQDLKvb8)
- Rule hook: "One rule. You can only fight with what's on your flag… Japan gets… a dot?" — [gRZKdQ7ozm4](https://www.youtube.com/shorts/gRZKdQ7ozm4)
- Mid-fight cold open: "North Korea lost his sword. South Korea had a clear shot. Then Japan offered to help." — [pdHXru4MB0U](https://www.youtube.com/shorts/pdHXru4MB0U)
- Mystery or heartbeat hook: "Three empires split the last piece of Poland. Then they heard a heartbeat." — [y-gWqIAd34o](https://www.youtube.com/shorts/y-gWqIAd34o)
- Premise-plus-question hook: "Britain gave every country in Europe its empire back. Spain had one question. 'What if two of us want the same land?'" — [63gtrsGQRzU](https://www.youtube.com/shorts/63gtrsGQRzU)
- Thracian's rivalry duels use an "It started with [disputed land]…" opener ("It started with Alaska…", "It started with Ireland…") — [zEySv8yghyo](https://www.youtube.com/shorts/zEySv8yghyo); [Jb4m4R5Sl8c](https://www.youtube.com/shorts/Jb4m4R5Sl8c)
- General Shorts guidance (vendor blogs, not platform data): the first ~3 s decide the "swipe", and blogs commonly cite targets of ~70–80% hold at 3 s. One source says the first distribution test is "likely dead" if more than half of viewers leave in 3 s. These figures are inconsistent and unverified — [Opus Clip](https://www.opus.pro/blog/youtube-shorts-hook-formulas); [aibrify](https://aibrify.com/en/blog/youtube-shorts-retention-curve-playbook); [virvid](https://virvid.ai/blog/first-3-seconds-hook-faceless-shorts-2026)

### Inferences
- The hook is **an insult or claim aimed at a named country, spoken in-character within 1 s**, and the target is obvious from the camera (it is in close-up). Viewers from the targeted nation get an immediate identity trigger. That is plausibly why these Shorts collect 0.1–0.23% comment rates (see Q6).
- The strongest lines are **two-part set-up/flip lines**: "I promised I'd never start one / I never said I wouldn't finish one", "Roads lead to Rome? / So he can retreat from anywhere", "a piece of paper vs a sword / depends who signed it". The flip lands 2–4 s after the set-up, which pays off the viewer who stayed past second 1.
- "What if…" narration openers seem to belong to the older GlobalBalls/BattleBalls map genre, not to the December 2026 breakout duel format.

### Gaps
- I could not verify the exact first spoken word or the timing for any Short except Vexorian's Rome Short. Auto-captions exist but returned empty (the timedtext request is gated).
- Accent and voice casting for the other channels are unknown.

---

## 3. When does the first visual "event" happen, and how often does the screen change after that?

### Takeaway
Something changes on screen **every ~0.3–0.7 s (caption chunk) and every ~1–2 s (camera move to a new speaker)** from the first second. The first *action* event (sword swing or clash) comes later: ~7.7 s in the epicccountryballs Short and **9.67 s** in Vexorian's. The **big transformation or "drop" lands at ~50% of runtime** (13.8 s of 26 s in Vexorian's). After the drop, the Short becomes a wordless, beat-synced montage with a new opponent every ~1.5–2 s and a longer "final boss" segment before the question card.

### Cited Findings
- Vexorian (NIbdHeG13ls), OBSERVED:
  - Whip-zoom transitions at 1.05, 3.50, 4.85 s, then a tracking move at 6.15 s: a new speaker roughly every 1.3–2 s through the 13.4 s dialogue phase (7 lines, ~1.9 s per line).
  - First sword clash 9.67 s; Rome transformation flash 13.82–13.90 s with a phonk drop.
  - Kills: UK shatters 15.3 s, Germany 17.25 s, Spain 19.1 s.
  - Napoleon transformation at 20.48 s; final clash 25.18 s; "WHO WINS?" 25.30 s.
  - All hits land on the 129 BPM beat grid (~0.465 s).
  - — [REC-A]; [prior breakdown](file:///home/user/thedeepend-videos/research_notes/Vexorianball%20countryball%20production/video_breakdown.md)
- epicccountryballs (hH2Gfx_BxO4), OBSERVED, video time:
  - France's sword swings out with a slash arc on "IF I TAKE" (~7.7 s).
  - Dialogue ends ~16.4 s (~53% of 31 s).
  - Then a **"GERMANY VS ___" gauntlet**, labelled at the top in the speaker-tag slot ("GERMANY VS") with the opponent's name in the big caption: FRANCE (~16.7–18.4 s; France now wears a Napoleon bicorne), NETHERLANDS (~18.7–20.0), POLAND (~20.4–22.0; Germany in a Pickelhaube), BELGIUM (~22.4–24.0), BRITAIN (~24.4–28.4; Britain in a crown, the longest segment).
  - "WHO WINS?" from ~28.7 s to the end (~30.6 s).
  - Opponents change every ~1.3–1.7 s, and the final opponent gets ~4 s.
  - — [REC-B]
- Earlier analysis of the Vexorian template: "hook joke exchange (3 lines, ~5 s) → escalation/threat (3 lines, ~4 s) → setup line + silence → 'transformation drop' at ~50% → 2–3 quick conquests (~2 s each) → rival empire transformation → beat-synced duel → 'WHO WINS?' at ~25 s" — [prior breakdown](file:///home/user/thedeepend-videos/research_notes/Vexorianball%20countryball%20production/video_breakdown.md)
- Audio staging in Vexorian's: a busy bed under the opening, a tense drone under the insult exchange, a dropout ~0.3–0.4 s before the last line, then the phonk drop exactly on the transformation flash — [prior breakdown]

### Inferences
- The retention engine has three layers:
  1. **micro-change** every ~0.5 s (a new caption chunk or an eye-expression swap);
  2. **shot change** every ~1–2 s (whip to a new speaker, or a new opponent);
  3. **macro beat** at ~50% (transformation plus music drop), which re-hooks viewers just as the dialogue would start to drag.
  - Second half: a **ladder of escalating opponents** with costume changes (bicorne, Pickelhaube, crown), so each ~1.5 s brings a new country that someone in the audience is rooting for.
- Weapons appear in frame 0 (Vexorian) or within ~1 s of the observed start (epicc), so a fight is promised visually long before the first clash at 8–10 s.

### Gaps
- No observed cadence data for Thracian (the 51M outlier), GlobalBalls or Realm Drama.
- No retention curves (Studio data) to show where viewers actually drop.

---

## 4. Flash-forwards, on-screen text hooks above characters, big captions

### Takeaway
**Neither observed Short uses a flash-forward or cold-open payoff.** Both play strictly in order, and the payoff is withheld for the ending. Text is used heavily: **huge 1–3-word burned-in captions sit directly above the speaking ball** (world-anchored, popping in over ~2 frames). epicccountryballs adds a small **speaker name tag with the flag emoji** above the caption, and later reuses that slot for a "GERMANY VS" scoreboard label. Neither uses a persistent title banner or a "Who wins?" banner at the start. The question is held until the end card.

### Cited Findings
- Vexorian captions:
  - white heavy caps with an outline; cap height ≈4.5–5% of frame height; centered above the speaker at ~30–35% from the top;
  - world-anchored (they follow the speaker), pop in over ~2 frames, fade over 2–3 frames, and vanish during whips;
  - no captions during the battle section.
  - The end card "WHO WINS?" is larger (cap height ≈6%, ≈83% of width) at the top.
  - — [REC-A]; [prior breakdown]
- epicccountryballs captions: yellow or white condensed heavy caps (light blue for Luxembourg), ≈6–7% of frame height, plus a small "🇫🇷 FRANCE ✦" style speaker tag above. In the battle phase the tag becomes "GERMANY VS" and the caption becomes the opponent's name — [REC-B] (`b_caps.png`)
- Neither recording shows anything from later in the video (a transformation, an empire costume, a battle) before its natural place in the timeline — [REC-A]; [REC-B]

### Inferences
- Countryball duel Shorts replace a flash-forward with **visual promises**: a sword in frame, smug or angry eyes, the targeted country in close-up, and the title (e.g. "…💀") already telling you a reversal is coming. The title and "…" carry the curiosity gap. The video doesn't need to spoil the climax.
- A "GERMANY VS X" scoreboard label during the montage is a cheap, readable way to keep sound-off viewers oriented.

### Gaps
- I can't rule out flash-forwards in the unobserved Thracian, GlobalBalls, Spheroid or Realm Drama Shorts.

---

## 5. How does the ending connect back to the opening (loop)?

### Takeaway
Both observed Shorts end on an **unresolved "WHO WINS?" card over a frozen clash**, and the music keeps going. The loop is **thematic rather than seamless**: in Vexorian's, the very first line ("Roads lead to Rome?") names the final matchup (France vs Rome). epicccountryballs adds a **last-second twist on the end card**: an Ireland ball sneaks in behind Britain with the caption "WAIT… IRELAND?!". That gives the viewer a reason to rewatch or comment in the final second.

### Cited Findings
- Vexorian ending: a whip push-in to a tight two-shot (25.1 s), a big clash spark (25.18), swords frozen crossed in an X (25.27), and "WHO WINS?" popping in at ~25.30 and holding to the end (≥0.9 s). Napoleon-France and SPQR-Rome face each other over their recoloured territories. The opening frame is a France close-up with the line "ROADS LEAD TO ROME?", so the first line sets up the last duel — [REC-A]; frames `a_open.png`
- epicccountryballs ending (~28.7–30.6 s):
  - "WHO WINS?" at the top over a Britain (crown) vs Germany (Pickelhaube) clash;
  - an Ireland ball with a sword enters at the top-left;
  - the secondary caption "WAIT… IRELAND?!" appears mid-frame.
  - — [REC-B]; frame `b_23.5.png`
- Descriptions end with an explicit question ("Who wins the final battle?", "Who wins at the end? 👀", "Who wins the duel, Britain or Denmark?", "who did you think would last longest? 👇") — [G-Dz-JuUs6Y](https://www.youtube.com/shorts/G-Dz-JuUs6Y); [R-NebINCNg8](https://www.youtube.com/shorts/R-NebINCNg8); [CQGyf5C-6MA](https://www.youtube.com/shorts/CQGyf5C-6MA); [HWML2sRyih8](https://www.youtube.com/shorts/HWML2sRyih8)
- Vendor guidance describes ending-to-opening loops as a way to raise average percentage viewed. The only figure found is a single creator anecdote (rewatches 4% → 21% after adding an open-and-close loop) — [search summary of HookConfessions](https://t.me/s/HookConfessions/11); [crescitaly](https://blog.crescitaly.com/youtube-shorts-hooks-curiosity-loops/)

### Inferences
- The end card does three jobs:
  1. withholds resolution, which drives comments;
  2. holds a high-energy freeze so the auto-replay into the frame-0 close-up feels like a continuation;
  3. adds a **last-second surprise** (the Ireland cameo), so a viewer who caught it late replays to check.
- A seamless pixel loop is **not** what these channels do. The loop works on story (first line = final matchup) and energy (the music never stops).

### Gaps
- I could not measure loop or rewatch rates. Average percentage viewed is not public.
- I could not observe whether the Thracian, ImperialAnimationz or Realm Drama Shorts end on the same card.

---

## 6. Comments that reveal what made viewers stay or rewatch

### Takeaway
**I could not read comment text.** YouTube's comment API returned a bot-check page and no third-party archive was found. Comment *counts* (fetched 2026-12-24) do show that the **Vexorian/ImperialAnimationz/Thracian duel family draws about 10× the comment rate of micro-channel duels and history timelines**. The territorial-claim Shorts (Alaska, Italy vs Greece) lead.

### Cited Findings
- Comment counts / views (2026-12-24):
  - RUSSIA WANTED ALASKA BACK 46K / 19.78M (**0.23%**)
  - ITALY VS GREECE 14K / 9.98M (0.14%)
  - THEY FORGOT ABOUT THE BRITISH EMPIRE 8.6K / 9.10M (0.09%)
  - GERMANY KEPT HIS PROMISE 9.4K / 11.72M (0.08%)
  - THEY THOUGHT PORTUGAL WAS ALONE 9.1K / 11.28M (0.08%)
  - Britain Told Italy… 6.7K / 8.48M (0.08%)
  - EVERY COUNTRY GOT THEIR EMPIRE BACK 6.7K / 5.33M (0.13%)
  - THEY CALLED GERMANY WEAK 8.1K / 14.19M (0.06%)
  - THEY WOKE UP GERMANY 13K / 51.14M (0.025%)
  - FRANCE HAD ENOUGH 3.5K / 10.25M (0.03%)
  - Italy "Revives" the Roman Empire 6.2K / 21.01M (0.03%)
  - Fourth Reich 4K / 13.57M (0.03%)
  - COUNTRIES UNITED 2.4K / 12.42M (0.02%)
  - Japan's Economic Miracle (timeline) 2.4K / 29.17M (0.008%)
  - Spheroid Indonesia 808 / 4.68M (0.017%); Spheroid Baltic 819 / 3.52M (0.023%)
  - Realm Drama Poland 543 / 4.13M (0.013%); Realm Drama Japan 260 / 3.00M (0.009%)
  - epicccountryballs Luxembourg 293 / 337K (0.09%)
  - — pages linked in the Q1 table, plus [LS95cVVhukk](https://www.youtube.com/shorts/LS95cVVhukk), [RR0fEb4FTzM](https://www.youtube.com/shorts/RR0fEb4FTzM)
- On-screen engagement in REC-A at ~2 days old: 122K likes, 5,854 comments, **21K saves**. Saves at ~17% of likes suggest rewatch intent — [REC-A]
- The earlier report noted that the highest comment ratios go to territorial claims (Alaska, Texas, Rome's legacy, Persian lands) and rankings — [formats_hooks_packaging.md](file:///home/user/thedeepend-videos/research_notes/Top%20performing%20countryball%20Shorts/formats_hooks_packaging.md)

### Inferences
- Unresolved "who wins" duels between **countries with large, rival online audiences** (Russia/USA, Italy/Greece, Britain-led gang-ups) convert viewers into commenters far better than timelines or flag gags. The comment section becomes a nationalist vote, which likely feeds back into distribution.
- Micro-channels (Realm Drama, Spheroid) get big views with very few comments. Their reach is probably driven by the feed and swipe-through retention rather than by debate.

### Gaps
- No comment text, so nothing direct on *why* viewers stayed or rewatched (e.g. "the Ireland at the end 💀", "rewatched for the flip"). A later session with comment access, or the user pasting top comments, would fill this.
- No retention or APV data for any Short.

---

### Distilled recurring opening patterns (synthesis of the above; observed where marked)
1. **Frame 0 = speaking ball in close-up, already armed, caption already on screen, camera already moving** (OBSERVED, Vexorian). No title card, no establishing shot, no narrator.
2. **Line 1 is an in-character taunt, threat, rule or promise aimed at a named country**, and its flip lands by ~3–4 s ("…retreat from anywhere!", "…never said I wouldn't finish one") (OBSERVED ×2, inferred across descriptions).
3. **Captions are huge, 1–3 words, swapped every ~0.3–0.7 s, centered just above the speaker**, optionally with a flag-emoji name tag (OBSERVED ×2).
4. **A new speaker every ~1–2 s via whip-zooms over one continuous map**. No hard cuts (OBSERVED, Vexorian).
5. **No flash-forward.** The title's "…💀" and the visible swords carry the promise (OBSERVED ×2).
6. **~50% mark: a transformation flash plus music drop**, then a wordless, beat-synced gauntlet of opponents (~1.5–2 s each, costume swaps), with a longer final-boss duel (OBSERVED ×2).
7. **End on a frozen clash + "WHO WINS?"**, sometimes with a last-second twist cameo ("WAIT… IRELAND?!"). The first line names or sets up the final matchup, so the replay reads as a continuation (OBSERVED ×2).
8. Length 20–37 s; music credited to ELECTROSOULS or slowed phonk/funk; voiced characters at least on Vexorian (OBSERVED audio), probably across the family (inferred).
