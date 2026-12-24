# ConqueredKingdoms: why viewers swipe away (own-channel diagnosis)

Method: frames pulled with ffmpeg at 0 / 0.25 / 0.5 / 1 / 1.5 / 2 / 3 s plus a 1-fps contact sheet of every video (saved in /tmp/claude-0/s/347558349664/scratchpad/ownhooks/<video>/), all viewed. Line, duel and end-fight timings come from the word-level timing files the renders were built from (`/home/user/remotion-videos/src/countryball/*-timing.json`). Ball sizes and camera moves come from the shot code (`*.tsx`). Every video is 1080x1920 at 30 fps.

Local sources used below:
- [videos](file:///home/user/thedeepend-videos/videos/countryball/)
- [timing JSON](file:///home/user/remotion-videos/src/countryball/)
- [shot code](file:///home/user/remotion-videos/src/countryball/)
- [COUNTRYBALL.md](file:///home/user/thedeepend-videos/roblox-3d/COUNTRYBALL.md)
- Buffer `list_posts` (org 6b183e5179ff02e84cee69db, channel 6b29bf8901be4a856ca6f5af, read-only, fetched 2026-12-24)
- [YouTube Shorts tab, @ConqueredKingdomsX](https://www.youtube.com/@ConqueredKingdomsX/shorts) (fetched 2026-12-24 ~18:38 UTC)

## Q1. First 3 seconds and overall pacing of each video

### Takeaway
All six videos open the same way. A slow-drifting map shows one big smug ball (the insulter) and one small ball (the hero, about 18-21% of screen width). Frame 0 has no text. The first caption is just a country name, and the insult doesn't finish until 2.7-3.5 s. The first real visual event is a hat or sword "power-up" at about 4.5-7 s, and the first sword duel comes at 8.9 s (7.0 s in Mongol, about 15 s in Vikings). Audio is not the problem: the voice starts at 0.06 s with music under it from frame 0. The problems are the visuals and the pacing: nothing happens on screen for the first 3 s, and every video ends with an 11.5-15.3 s talking stretch with no takeover, followed by a 3-4.2 s "WHO WINS?" end shot that does not loop back to the opening.

### Cited Findings

**Things all six share**
- **Frame 0:** a map, one big speaking ball, one small listening ball, and only the faint "CONQUERED KINGDOM" watermark. No caption, title or hook text (the first caption shows up by the 0.25 s frame). — [frames f_0.png / f_0.25.png](file:///tmp/claude-0/s/347558349664/scratchpad/ownhooks/)
- **Ball sizes in shot 1:**
  - The insulter (speaker) is r=205-230 px, about 410-460 px wide, or 38-43% of the 1080 px frame.
  - The insulted country, who is the hero of 5 of the 6 stories, is r=85-115 px, about 170-230 px wide, or 16-21% of the frame.
  - Values in shot 1 for each video:

    | Video | Speaker | Listener |
    |---|---|---|
    | Vikings | Sweden r=230 | Denmark r=95; Norway and Finland r=85 |
    | WW1 | Austria-Hungary r=225 | Serbia r=95 |
    | WW2 | Germany r=205 | Poland r=115 |
    | Ottoman | Greece r=225 | Ottoman/Turkey r=110 |
    | Napoleon | UK r=215 | France r=110 |
    | Mongol | China r=225 | Mongolia r=110 |

  — [Vikings.tsx L55-58, WW1.tsx L63-64, WW2.tsx L138-139, Ottoman.tsx L72-73, Napoleon.tsx L71-72, Mongol.tsx L105-106](file:///home/user/remotion-videos/src/countryball/)
- **Camera in shot 1:** a slow push-in of only 6-10% over about 3 s (WW1 zoom 1.15→1.25; WW2 1.10→1.18; Ottoman 0.95→1.02; Napoleon 1.15→1.24; Vikings 1.2→1.3; Mongol 0.62→0.68). In the 0-2 s frames it looks static. The first real camera move is a whip pan with speed streaks at about 3.07-3.5 s, when the second speaker starts; it shows up as motion blur in the 3 s frame for WW1, WW2, Ottoman and Napoleon. — [*.tsx](file:///home/user/remotion-videos/src/countryball/); [first3 strips](file:///tmp/claude-0/s/347558349664/scratchpad/ownhooks/)
- **First word:** heard at 0.06 s in all six (timing JSON). Measured audio RMS on vikings.mp4 rises from -81 dB at 0.02 s to -31 dB at 0.043 s and -14 dB by 0.21 s. `silencedetect` (-30 dB, 0.3 s) found no silent gaps anywhere in the six files, because the music bed runs under everything. So there is no dead air. — [*-timing.json](file:///home/user/remotion-videos/src/countryball/); ffmpeg on [videos](file:///home/user/thedeepend-videos/videos/countryball/)
- **Captions:** white, 1-2 words, about 18-20% down from the top of the frame, changing every 0.3-0.8 s. The first caption is always just a country name ("DENMARK", "SERBIA", "POLAND", "TURKEY", "FRANCE", "MONGOLIA"). It stays up for about 0.8-1.0 s before the insult itself starts. — [first3 strips](file:///tmp/claude-0/s/347558349664/scratchpad/ownhooks/)
- **Ending:** every video ends on a two-empire sword face-off under "WHO WINS?".
  - In the duel videos the END shot lasts 4.22 s. Its clashes are at 0.47-2.35 s into the shot, which leaves about 1.9 s of hold after the last clash. Vikings' END shot is 3.0 s.
  - The music is not looped in the duel engine (`loopMusic={false}`).
  - The opening (the insulter alone on a map) does not match the ending (two empires, crossed swords), so on replay the picture visibly jumps. These are not loops. — [timing JSON "lines"/"endClashes"](file:///home/user/remotion-videos/src/countryball/); [DuelStory.tsx L300-301](file:///home/user/remotion-videos/src/countryball/DuelStory.tsx); [contact sheets](file:///tmp/claude-0/s/347558349664/scratchpad/ownhooks/)

**Per video.** Times are in seconds. "Talk block" means spoken lines with no duel or takeover; there may still be whip pans or small props.

- **vikings.mp4 (30.9 s)**
  - Frame 0: a big Sweden ball in the middle of yellow Sweden, small Norway at left, small Denmark at the bottom left, over a purple, yellow and grey Scandinavian map.
  - First caption: "DENMARK" (0.25 s). Line 1: "Denmark, you are the most boring country in Europe." (0.06-3.50). Denmark's eyes change to shock at 1.6 s, but Denmark is only r=95.
  - Lines 2-3 run 3.80-9.04 ("Boring? I used to be the Vikings." / "Then go back to being Vikings.").
  - First visual events: longships appear in the GBR shot at about 11 s; the Viking helmet and sword at about 15 s ("Hello again, England" 15.88). England turns Denmark's colour at about 16-17 s.
  - There are no duels. The only sword fight is the final clash, 27.9-30.9.
  - Longest talk block with no fight: 0 → 27.9 (27.9 s).
  - Ending: "WHO WINS?" Denmark (Viking) vs crowned Britain. Not a loop.
  - Source: [vikings-timing.json](file:///home/user/remotion-videos/src/countryball/vikings-timing.json); [contact sheet](file:///tmp/claude-0/s/347558349664/scratchpad/ownhooks/vikings/contact.png)
- **ww1.mp4 (50.2 s)**
  - Frame 0: a big black-and-yellow Austria-Hungary ball over the Balkans, a small Serbia below right.
  - First caption: "SERBIA". Line 1: "Serbia. You have forty-eight hours." (0.06-2.86). Then "We accept... almost everything." (3.31-6.15) and "Almost is not enough." (6.46-8.06). The sword is drawn at about 7 s.
  - First duel, AUSTRIA-HUNGARY VS SERBIA: 8.91-12.24.
  - Talk blocks: 12.24-25.79 (13.6 s: Russia, Germany and France "deal with me" chain, plus Belgium's "Excuse me?") and 32.09-40.79 (8.7 s: treaty and "scrap of paper").
  - Duels: Luxembourg 25.79-28.19, Belgium 29.54-32.09, France 40.79-43.81. Then "Yes." (43.97) and END 45.96-50.18.
  - Source: [ww1-timing.json](file:///home/user/remotion-videos/src/countryball/ww1-timing.json); [contact](file:///tmp/claude-0/s/347558349664/scratchpad/ownhooks/ww1/contact.png)
- **ww2.mp4 (48.3 s)**
  - Frame 0: a big Nazi-flag Germany ball with a stahlhelm at left (a swastika on screen from frame 0), a small Poland at right on pink land.
  - First caption: "POLAND". Line 1: "Poland. That corridor belongs to me." (0.06-3.06). No hat change or sword before the duel.
  - First duel, GERMANY VS POLAND: 8.91-12.24.
  - Talk blocks: 12.24-23.92 (11.7 s: Britain declares war, the Maginot Line, "Through the forest?") and 34.44-44.08 (9.6 s: USSR, winter, USA, "Oh no").
  - Duels: Netherlands, Belgium and France, nearly back to back, 23.92-34.44. END 44.08-48.30.
  - Source: [ww2-timing.json](file:///home/user/remotion-videos/src/countryball/ww2-timing.json); [contact](file:///tmp/claude-0/s/347558349664/scratchpad/ownhooks/ww2/contact.png)
- **ottoman-vienna.mp4 (44.6 s)**
  - Frame 0: a big Greece ball at the bottom left over the Aegean, a small Turkey on red Anatolia at right. Most of the frame is map, with the balls in the bottom third.
  - First caption: "TURKEY". Line 1: "Turkey, your empire is long gone." (0.06-2.74). The turban and sword power-up with a glint comes at about 5.1-5.5 s ("Ottoman Empire").
  - Duels: Greece 8.91-12.09, Bulgaria 12.66-15.06, Serbia 16.41-18.96. Hungary's line runs 18.96-22.04, then the Hungary duel 22.04-25.06.
  - Talk block: 25.06-40.33 (15.3 s: Vienna, "I brought everyone", Poland's hussar entrance, "Oh no. Not the hussars."). END 40.33-44.55.
  - Source: [ottoman-timing.json](file:///home/user/remotion-videos/src/countryball/ottoman-timing.json); [contact](file:///tmp/claude-0/s/347558349664/scratchpad/ownhooks/ottoman-vienna/contact.png)
- **napoleon-waterloo.mp4 (46.4 s)**
  - Frame 0: a big UK ball on red Britain at the top, a small France (r=110) on blue France at the bottom right, half covered by the watermark.
  - First caption: "FRANCE". Line 1: "France, your empire is gone." (0.06-2.74). The bicorne power-up comes at about 4.5-5 s ("Napoleon").
  - Duels: Spain 8.91-12.09, Italy 12.66-15.21. Austria's line runs 15.21-20.17 (5 s). Then duels with Austria 20.17-22.56 and Prussia 23.91-26.93.
  - Talk block: 26.93-42.21 (15.3 s: Russia's coat line, "Now, Britain", Waterloo exchange). END 42.21-46.43.
  - Source: [napoleon-timing.json](file:///home/user/remotion-videos/src/countryball/napoleon-timing.json); [contact](file:///tmp/claude-0/s/347558349664/scratchpad/ownhooks/napoleon-waterloo/contact.png)
- **mongol-japan.mp4 (40.8 s)**
  - Frame 0: the most zoomed-out opening of the six (zoom 0.62). Blue Mongolia sits in a band across the middle with a small Mongolia ball (r=110, about 21% wide). A big China ball is at the bottom over flat red China. More than half the frame is flat colour.
  - First caption: "MONGOLIA". Line 1: "Mongolia, you are just grass and horses." (0.06-3.34). Mongolia's reply runs 3.62-5.86, with the helmet and sword power-up at about 5 s.
  - Duels: China 7.03-10.21 (the earliest first duel of the six), then Russia 10.79-13.33. Persia's line runs 13.33-18.29 (5 s). Then duels with Persia 18.29-20.69 and Poland 22.04-25.06.
  - Talk block: 25.06-36.58 (11.5 s: island, wind, ships; there is a storm and ship prop). END 36.58-40.80.
  - Source: [mongol-timing.json](file:///home/user/remotion-videos/src/countryball/mongol-timing.json); [Mongol.tsx L101-106](file:///home/user/remotion-videos/src/countryball/Mongol.tsx); [contact](file:///tmp/claude-0/s/347558349664/scratchpad/ownhooks/mongol-japan/contact.png)

### Inferences
- **The first 0.5 s tells a scroller nothing.** Frame 0 is a mostly-static map with no text. The only clear subject is the insulter, and in 5 of 6 videos that is the villain or bystander, not the hero. The hero, the ball the story is about, is a 170-230 px dot (Mongolia, Turkey, France, Serbia, Poland, Denmark).
- **The hook line is back-loaded.** For the first ~1 s the caption is just a country name. The insult only lands at 2.7-3.5 s, and the "I used to be X" twist only at about 5.5-6.4 s. Someone deciding in the first 1-2 s has seen a map and heard a country's name.
- **The video's real promise comes late.** Sword fights and conquest are what the format offers, and they arrive at 8.9 s (7.0 s in Mongol). A viewer has to sit through about 9 s of three-line dialogue on near-still shots first.
- **There is a predictable second-half sag.** Every duel video ends with an 11.5-15.3 s talk block that has no takeover, and then 4.2 s of end shot, about 1.9 s of which is a still hold. The final 16-20 s, roughly the last 35-45% of the runtime, has one sword fight at the very end.
- **The ending does not invite a replay.** The final frame (a two-empire face-off) doesn't match frame 0 (the insulter alone), and the music stops instead of carrying over, so a replay looks like a restart.

### Gaps
- Without YouTube Studio retention curves, the exact second where viewers drop off can't be confirmed. The diagnosis here comes from what is on screen and from timing.
- The "first sword or hat" times (about 4.5-7 s) were read from the 1-fps contact sheets and the timed lines, not frame-exact.
- The Napoleon video on YouTube was uploaded directly, not through Buffer (`via: "network"`). Whether it is byte-identical to the local napoleon-waterloo.mp4 was not checked.

## Q2. Performance data (Buffer and YouTube)

### Takeaway
Only views, likes and comments are available. Buffer returns no watch time, average view duration or retention for this YouTube channel. Three Shorts are live, each with roughly 0.5-1.8K views, on a channel with 8 subscribers. Napoleon has been live about 2 days and is at about 1.8K. That fits Shorts that got their first small test audience and then were not pushed further, but without retention data this can't be confirmed.

### Cited Findings
- **The Buffer metrics** returned for each post are only `reactions`, `comments`, `engagementRate` and `views`, with no watch-time or average-view-duration field. — Buffer list_posts, org 6b183e5179ff02e84cee69db, channel 6b29bf8901be4a856ca6f5af (read-only, 2026-12-24)
- **Napoleon:** "Napoleon has never heard of Waterloo… #empire #history #napoleon" ([aszgKJYmJmo](https://www.youtube.com/shorts/aszgKJYmJmo)). Published 2026-12-22 16:02 UTC, uploaded directly to YouTube rather than through Buffer. 1,768 views, 27 likes, 4 comments, engagement rate 1.75% (metrics as of 2026-12-24 07:54 UTC). The Shorts tab shows 1.8K views. — Buffer list_posts; [oEmbed](https://www.youtube.com/oembed?url=https://www.youtube.com/shorts/aszgKJYmJmo&format=json); [Shorts tab](https://www.youtube.com/@ConqueredKingdomsX/shorts)
- **WW2:** "Germany Went Around The Maginot Line… Then Winter Came ❄️" (on YouTube). Sent 2026-12-23 16:32 UTC. 1,360 views, 22 likes, 4 comments, engagement rate 1.91% (as of 2026-12-24 07:54 UTC). The Shorts tab shows 1.3K views. — Buffer list_posts; [Shorts tab](https://www.youtube.com/@ConqueredKingdomsX/shorts)
- **WW1:** "Germany Laughed At A Scrap Of Paper… ⚔️" (on YouTube). Sent 2026-12-24 17:17 UTC. The Shorts tab showed 491 views about 1 h 20 min later. Buffer still showed 0 because its metrics are stale. — Buffer list_posts; [Shorts tab](https://www.youtube.com/@ConqueredKingdomsX/shorts)
- **Vikings:** Buffer marks it "sent" on 2026-12-22 01:21 UTC with 0 views, but those metrics were last updated about 1.5 min after sending. The video does not appear on the channel's Shorts tab, which lists only the three videos above. — Buffer list_posts; [Shorts tab](https://www.youtube.com/@ConqueredKingdomsX/shorts)
- **Ottoman and Mongol** are still scheduled, not live: Ottoman for 2026-12-25 18:02 UTC, Mongol for 2026-12-26 18:47 UTC. — Buffer list_posts (status scheduled)
- **The channel** page shows 8 subscribers. — [Shorts tab](https://www.youtube.com/@ConqueredKingdomsX/shorts)
- **Titles vs openings:** each title points at a payoff that only arrives late in the video. "Scrap of paper" is spoken at 36.66-39.34 s of 50.2. "Maginot Line" comes at 15.82-19.05 s, and "winter" at 36.86-38.90 s. "Waterloo" comes at 36.04-39.65 s. — [timing JSON](file:///home/user/remotion-videos/src/countryball/)

### Inferences
- **Likely stall:** Napoleon reached about 1.8K in about 2 days and WW2 about 1.36K in about 1 day. Both fit Shorts that were shown to a first test audience and then not pushed wider. Low early retention is one possible reason, but it can't be confirmed without Studio data.
- **Likes:** like-to-view ratios of about 1.5-1.6% show viewers who do stay react somewhat. They don't tell us anything about swipe-away rate.

### Gaps
- No average view duration, percent viewed, "viewed vs swiped away" or retention curve is available through Buffer, and the YouTube watch pages returned no stats when fetched. The owner needs to export YouTube Studio → Content → Short → Analytics → "Viewed vs. swiped away" and the audience-retention graph for each Short to confirm where people leave.
- Why Vikings is missing from the channel (deleted, private, or a failed upload) could not be determined from read-only data.
- The Napoleon upload's title has hashtags in it and no description in Buffer, because it was uploaded directly. What effect that has is unknown.

## Q3. How the openings compare with the channel's own written rules

### Takeaway
The videos follow the written rules, and some of those rules cause the hook problems. The rules ban any hook or title text on screen, start every video on a wide map with the insulter speaking, and put the first duel after three lines of dialogue. COUNTRYBALL.md's own research note says the 44-46 s cuts are too long and sets a 30-40 s target, yet 5 of the 6 videos are 40.8-50.2 s.

### Cited Findings
- **Length rule:** COUNTRYBALL.md says "the winning countryball Shorts are 20-37 s 'underdog payback' story duels; our 44-46 s cuts are too long. Target 30-40 s: 7-8 spoken lines of ~2 s each." Actual lengths: Vikings 30.9 s, Mongol 40.8, Ottoman 44.6, Napoleon 46.4, WW2 48.3, WW1 50.2 (ffprobe). — [COUNTRYBALL.md L57-60](file:///home/user/thedeepend-videos/roblox-3d/COUNTRYBALL.md)
- **Opening rule:** "Open on the insult in the FIRST 2 SECONDS, in the target's accent, no intro." The videos meet this, since the insult starts at 0.06 s, but the line runs 2.7-3.5 s, so its punch word ("boring", "48 hours", "corridor", "long gone", "gone", "grass and horses") lands at about 1.7-2.9 s. — [COUNTRYBALL.md L60](file:///home/user/thedeepend-videos/roblox-3d/COUNTRYBALL.md); [timing JSON](file:///home/user/remotion-videos/src/countryball/)
- **No extra on-screen text** (owner): "the ONLY text is the spoken captions, the faint CONQUERED KINGDOM watermark, and the closing 'WHO WINS?'". This is why frame 0 has no hook or premise text. — [COUNTRYBALL.md L13-15](file:///home/user/thedeepend-videos/roblox-3d/COUNTRYBALL.md)
- **Camera rule:** "Camera zoom about 1.2-2.0 (several countries visible)" and "the camera close on ONE big ball per line". In the opening shots, two balls are visible and the listener/hero is about half the speaker's size. — [COUNTRYBALL.md L9, L91](file:///home/user/thedeepend-videos/roblox-3d/COUNTRYBALL.md)
- **Story shape:** "insults or dares another to 'go back' … → it does (it puts on its old empire's hat and grabs a sword) → duels as it takes land …". With three opening lines of about 2.2-3.5 s each, this shape puts the first duel at 8.91 s in four videos. — [COUNTRYBALL.md L66-69](file:///home/user/thedeepend-videos/roblox-3d/COUNTRYBALL.md); [timing JSON](file:///home/user/remotion-videos/src/countryball/)
- **Ending rule:** "silent 'WHO WINS?' (the comments argue)". Nothing in the rules asks for the ending to loop back to the opening. — [COUNTRYBALL.md L68-69](file:///home/user/thedeepend-videos/roblox-3d/COUNTRYBALL.md)

### Inferences
- **The written rules are the cause.** The no-text rule plus the three-line dialogue opening locks in a 0-9 s stretch with no event in every video. Fixing the hook means changing the rules (or the engine's defaults), not just the scripts.
- **Mostly non-compliance with one rule:** the overlong runtimes break the channel's own 30-40 s target, and the extra time sits almost entirely in the second-half talk blocks.

### Gaps
- None of the scripts were A/B tested, so which rule matters most can only be estimated.

## Q4. Ranked likely causes of swipe-away

### Takeaway
Ranked by how likely each is to drive early swipes, given what is on screen and the timings. These are inferences; none is confirmed by retention data.

### Cited Findings
The supporting numbers are all in Q1-Q3, from the frames, the [timing JSON](file:///home/user/remotion-videos/src/countryball/), the [shot code](file:///home/user/remotion-videos/src/countryball/) and [COUNTRYBALL.md](file:///home/user/thedeepend-videos/roblox-3d/COUNTRYBALL.md).

### Inferences
1. **Nothing happens on screen for the first ~3 s, and no action until 7-9 s.** Frame 0 to 3 s is a near-static map (a 6-10% push-in) with two balls standing still. The first whip pan comes at about 3.1-3.5 s. The first hat or sword power-up comes at about 4.5-7 s (none in WW2; about 15 s in Vikings). The first sword duel comes at 8.91 s (WW1, WW2, Ottoman, Napoleon), 7.03 s (Mongol), or never before the 27.9 s end fight (Vikings). The thing people come for, swords and land changing colour, is missing from the decision window.
2. **Frame 0 says nothing without sound and has no hook text.** No caption on frame 0, and the first caption is a bare country name for about 0.8-1.0 s. The owner's no-extra-text rule removes any premise line such as "Greece told Turkey its empire is gone". Muted scrollers get a map and a word.
3. **The hero is tiny and the villain fills the frame.** The hero is r=85-115 px (16-21% of width) and the insulter is r=205-230 px (38-43%). Mongol's opening is also the most zoomed out (zoom 0.62), with more than half the frame flat red or blue. The eye goes to the wrong character, and the small ball's shocked face, its main reaction beat, is too small to read on a phone.
4. **The insult line is too long and its punch comes late.** The first line runs 2.7-3.5 s, and the punch word lands at about 1.7-2.9 s. The "I used to be the Vikings / Napoleon / Ottoman Empire" twist, the real hook, finishes at 5.5-6.4 s.
5. **The videos are too long, with a talk-heavy second half.** Five of six run 40.8-50.2 s, against the channel's own 30-40 s target. Each duel video ends with an 11.5-15.3 s talk block with no takeover (Ottoman 25.06-40.33, Napoleon 26.93-42.21, Mongol 25.06-36.58, WW1 32.09-40.79 after a 13.6 s block at 12.24-25.79, WW2 34.44-44.08 after an 11.7 s block at 12.24-23.92). That is followed by a 4.2 s END shot with about 1.9 s of still hold. Vikings has 27.9 s of talk before its only fight. This mainly hurts average percent viewed and completion rate, the second signal after viewed-vs-swiped.
6. **No loop.** The END shot (two empires with crossed swords, "WHO WINS?") doesn't match frame 0 (the insulter alone on a map), and the music is not looped, so there is no replay boost.
7. **Titles promise payoffs that come late.** "Scrap of paper" comes at 36.7 s of 50.2, "Waterloo" at 36-40 s of 46.4, and "winter" at 36.9 s of 48.3. Viewers who arrive from the title wait 35+ s for the promised moment. This matters less than 1-6 because most Shorts views come from the feed without a title.
8. **Possible distribution or brand-safety drag on WW2 (low confidence).** A swastika-flag Germany ball is on screen from frame 0 and in most shots. This is a guess and isn't backed by a source here. WW2's 1.36K views in about 1 day is close to Napoleon's pace, so there's no clear sign of suppression.

**Ruled out:** dead air or a late first word. The voice starts at 0.06 s, music runs from frame 0, and silencedetect found no silent gaps.

### Gaps
- The ranking is judgement-based. Confirming it needs Studio "viewed vs swiped away" percentages (the first-seconds decision) and the retention graphs (dips at about 3 s, about 9 s, and in the 25-40 s talk block) for Napoleon, WW2 and WW1.
- No competitor numbers were collected here; other researchers cover what top countryball Shorts do in their first second.
