# Butterbloxe (@butterbloxe, "butter blox"): catalog, lengths, views, cadence

Data collected 2026-12-11 (about 22:30 UTC) by fetching public YouTube pages with curl and parsing the embedded ytInitialData JSON:
- Channel Videos tab: https://www.youtube.com/@butterbloxe/videos (22 long-form videos, all of them)
- Channel Shorts tab: https://www.youtube.com/@butterbloxe/shorts (first 48 Shorts)
- All-uploads playlist (UU…): https://www.youtube.com/playlist?list=UU4S92k4CuQkFvblKjdKxP2g (latest 100 uploads, **with exact durations**, rounded view counts, relative age)
- Shorts-uploads playlist (UUSH…): https://www.youtube.com/playlist?list=UUSH4S92k4CuQkFvblKjdKxP2g (156 Shorts in total)
- RSS feed: https://www.youtube.com/feeds/videos.xml?channel_id=UC4S92k4CuQkFvblKjdKxP2g (exact publish timestamps and exact view counts for the 15 newest uploads)

Method limits: individual watch pages could not be fetched. YouTube redirected them to its google.com/sorry bot check, and that host is blocked here, so `lengthSeconds` was not read per video. The durations come from the thumbnail duration badges on the all-uploads playlist page, which show m:ss and match the video length. Upload dates are YouTube's relative "X ago" labels, except for the 15 newest, which have exact RSS timestamps. Durations and views were captured for the **latest 100 of 178 uploads**: all 22 long-form videos, plus the 78 most recent of 156 Shorts. The 56 older Shorts (older than about 5 months, before the current format) were not reached because the page shows only 100 items and the continuation API was not used.

Channel ID: UC4S92k4CuQkFvblKjdKxP2g. Display name: "butter blox".

## 1. How long are its videos? (Shorts vs long-form, exact durations, median/min/max)

### Takeaway
The current format is **vertical story Shorts lasting just under 3 minutes**. The 20 newest run 2:42 to 2:58 (median **2:53.5 = 173.5 s**). The top 10 by views all run **2:44 to 2:59** (164 to 179 s, median 175.5 s). The channel also has 22 old long-form Roblox gameplay videos (9:06 to 43:26, median about 25 min) and 25 old 7 to 47 s gameplay clips, but neither is what drives views now.

### Cited Findings
- Header shows **941K subscribers, 179 videos** — [Channel page](https://www.youtube.com/@butterbloxe/videos)
- The all-uploads playlist lists 178 videos and the Shorts playlist lists 156, so there are **156 Shorts + 22 long-form**. The Videos tab shows exactly 22. — [UU playlist](https://www.youtube.com/playlist?list=UU4S92k4CuQkFvblKjdKxP2g); [UUSH playlist](https://www.youtube.com/playlist?list=UUSH4S92k4CuQkFvblKjdKxP2g)
- **Story Shorts (current format, 70 observed, all titled "The X + emoji"-style):** median 172 s (2:52), mean 159 s, min 94 s (1:34), max 180 s (3:00) — [UU playlist](https://www.youtube.com/playlist?list=UU4S92k4CuQkFvblKjdKxP2g)
  - The 56 story Shorts at 2:25 or longer (roughly the last 4 to 5 weeks): median **174 s (2:54)**, range 2:27 to 3:00.
  - The 14 early story Shorts under 2:25 (about 1 month or more ago): median 108.5 s (1:48), range 1:34 to 2:24.
  - The latest 20 Shorts: median 173.5 s, min 2:42 (162 s), max 2:58 (178 s).
  - Duration histogram of story Shorts in 10 s bins: 90s:6, 100s:2, 110s:3, 120s:1, 140s:4, 150s:3, 160s:10, **170s:40**, 180s:1. So 40 of 70 fall between 2:50 and 2:59.
  - Exact frequency of story-Short durations: 1:34×1, 1:36×2, 1:37×2, 1:39×1, 1:48×1, 1:49×1, 1:50×2, 1:55×1, 2:07×1, 2:24×2, 2:27×1, 2:28×1, 2:30×2, 2:31×1, 2:42×2, 2:44×1, 2:45×3, 2:46×2, 2:47×1, 2:48×1, 2:50×1, 2:51×3, 2:52×4, 2:53×2, 2:54×5, 2:55×6, 2:56×2, 2:57×5, **2:58×7**, 2:59×5, 3:00×1.
- **Old gameplay clip Shorts (25 observed, hashtag titles such as "#roblox #mm2", "#roblox #animalhospital", 2 to 5 months old):** median 27 s, range 0:07 to 0:47, median views about 170K — [UU playlist](https://www.youtube.com/playlist?list=UU4S92k4CuQkFvblKjdKxP2g)
- **Long-form (all 22, horizontal Roblox gameplay: 99 Nights In The Forest, Animal Hospital, Steal An Egg, The Forge):** durations 15:00, 29:33, 28:24, 19:31, 9:06, 16:53, 23:29, 21:45, 22:30, 9:55, 26:48, 29:07, 38:38, 31:15, 23:29, 27:06, 35:22, 35:15, 43:26, 22:23, 37:09, 14:17. Median 1508.5 s (about **25:09**), min 9:06, max 43:26. Newest is 3 months old ("Noob to Pro with Best ETERNAL In Steal An Egg", 15:00, 9.2K views). — [Videos tab](https://www.youtube.com/@butterbloxe/videos)
- Long-form views range from 5.8K to 958K. The best is "I Built The ULTIMATE SKYBASE using ADMIN COMMANDS in 99 Nights In The Forest" (35:22, 958K, about 1 year ago). — [Videos tab](https://www.youtube.com/@butterbloxe/videos)
- Top 10 by views (all story Shorts): duration range **2:44 to 2:59 (164 to 179 s), median 175.5 s** — [UU playlist](https://www.youtube.com/playlist?list=UU4S92k4CuQkFvblKjdKxP2g)
- Across all 100 observed uploads: median 165.5 s, min 7 s, max 29:33 (1,773 s; the 100-item window includes only 5 of the long-form videos).

### Inferences
- The story Shorts use YouTube's 3-minute Shorts limit (Shorts up to 3:00 count as Shorts, and all 70 sit in the Shorts playlist, so they are vertical). The creator aims at about **2:50 to 2:59** and rarely goes under 2:40 now. The target length for a copy is **about 2:50 to 2:58**.
- Across story Shorts, duration and log(views) correlate at r = 0.69 (computed from the table below). This is confounded: the longer videos are also the newer, more polished ones posted after the channel's breakout. It does not show that length alone causes views.
- The early test phase (about 1 month or more ago) used 1:34 to 2:28 Shorts with plain titles and no emoji. Those mostly got 30K to 1.3M views. One outlier, "The Steps" (1:39), reached 4.6M. After the switch to about 2:50 plus emoji titles, the median per Short rose to about 4.9M.

### Gaps
- `lengthSeconds` from individual watch pages could not be read (YouTube bot check redirect). The durations are playlist badge values (m:ss), which is the same precision.
- Aspect ratio was not measured directly. "Vertical" is inferred from the videos being classed as Shorts (they appear in the UUSH Shorts playlist and Shorts tab).
- The 56 oldest Shorts (older than 5 months) were not reached.

## 2. Which uploads have the most views? (top 15)

### Takeaway
All top-15 uploads are story Shorts of about 2:45 to 2:59 posted in the last month. The biggest is "The Lion 🦁" (29M views in 8 days). The 15 newest Shorts average about 9.3M views each (exact RSS counts).

### Cited Findings
Top 15 of the latest 100 uploads by views (views rounded as YouTube displays them; exact RSS counts are in brackets where available) — [UU playlist](https://www.youtube.com/playlist?list=UU4S92k4CuQkFvblKjdKxP2g), [RSS](https://www.youtube.com/feeds/videos.xml?channel_id=UC4S92k4CuQkFvblKjdKxP2g)

| # | Title | Duration | Views | Uploaded |
|---|---|---|---|---|
| 1 | The Lion 🦁 | 2:51 | 29M [29,589,069] | 2026-12-03 03:07 UTC |
| 2 | The Birds 🐦 | 2:58 | 19M | about 3 weeks ago (around Nov 14–20) |
| 3 | The Number ❓ | 2:53 | 16M [16,791,744] | 2026-12-09 18:55 UTC |
| 4 | The Wings 🪽 | 2:59 | 15M | about 3 weeks ago |
| 5 | The Dragon 🐉 | 2:50 | 14M [14,792,035] | 2026-12-06 05:37 UTC |
| 6 | The Timer ☠️ | 2:44 | 14M | about 2 weeks ago |
| 7 | The Dragon Lizard 🦎 | 2:45 | 13M [13,588,804] | 2026-12-06 11:00 UTC |
| 8 | The Hero 🦸 | 2:58 | 12M | about 4 weeks ago |
| 9 | The Birthday 🎂 | 2:58 | 11M [11,080,717] | 2026-12-05 22:44 UTC |
| 10 | The Thoughts 💭 | 2:59 | 11M | 13 days ago |
| 11 | The Superpower 🦸 (jeDjUcZimAI) | 2:54 | 10M | 12 days ago |
| 12 | The Fear King 😰 | 2:55 | 10M | 13 days ago |
| 13 | The Immortal 🦸 | 2:48 | 10M | about 2 weeks ago |
| 14 | The Sword 🗡️ | 2:46 | 9.8M [9,824,010] | 2026-12-08 00:05 UTC |
| 15 | The Goose 🪿 | 2:58 | 9.1M | 10 days ago |

- Next after these: Carrot Man 🥕 2:45, 8.8M [8,889,409]; The Astronaut 🧑‍🚀 2:47, 8.1M; The Fish 🐟 2:52, 7.5M; The Dream 😴 2:51, 7.3M; The Button 🔴 2:30, 7M — [UU playlist](https://www.youtube.com/playlist?list=UU4S92k4CuQkFvblKjdKxP2g)
- Weakest recent story Shorts: The Platform ⚠️ (3:00) 118K; The Smile 😄 (2:27) 118K; The Island 🏝️ (2:46) 345K; The Memories 💭 (2:55) 565K; The Gift 🎁 (2:55) 686K. Views are very uneven from one Short to the next. — [UU playlist](https://www.youtube.com/playlist?list=UU4S92k4CuQkFvblKjdKxP2g)
- Totals over the 70 story Shorts observed: about 359.7M views (sum of rounded counts). Median 3.45M per Short. Median 4.9M for those of 2:25 or longer. Median 6.5M for the latest 20.
- The 25 gameplay clip Shorts total about 9.2M views (median about 170K). The 5 long-form videos in the 100-item window total about 0.35M.

### Inferences
- The pivot to story Shorts (about 1 to 2 months ago) produced roughly 360M views in about 6 to 8 weeks. That is more than the channel's earlier total (the About text mentions "325 million views" claimed historically; see section 5).
- Animal and creature titles (Lion, Birds, Wings, Dragon, Dragon Lizard, Goose, Fish) and superpower or fantasy titles (Hero, Superpower, Immortal, Timer, Number) are overrepresented in the top 15.

### Gaps
- Exact view counts exist only for the 15 RSS items. All others are YouTube's rounded display values (e.g. "29M").
- Older Shorts beyond the 100-item window could rank higher on all-time views, but YouTube's Shorts tab "Popular" sort was not reachable without the continuation API. Older gameplay clips mostly drew 50K to 2M, so this is unlikely.

## 3. Subscribers, total uploads, upload frequency (last 2–3 months)

### Takeaway
941K subscribers and 179 videos (156 Shorts + 22 long-form + 1 not in the public uploads list). Cadence is currently about **11 to 13 story Shorts per week (about 1.5 to 2 per day)**. About 53 were posted in the last ~30 days and about 70 since the format began roughly 5 to 8 weeks ago. Before that the channel was nearly dormant (about 4 uploads in months 2 to 3).

### Cited Findings
- 941K subscribers, 179 videos — [Channel header](https://www.youtube.com/@butterbloxe/videos)
- Exact RSS timestamps, newest 15 (UTC): Dec 11 03:59; Dec 9 18:55; Dec 8 15:24, 11:00, 00:05; Dec 6 11:00, 05:37; Dec 5 22:44; Dec 4 19:18, 09:00, 04:53; Dec 3 09:00, 03:07; Dec 2 09:00, 00:37. That is **15 uploads in 9.1 days, about 11.5 per week**, with up to 3 per day. — [RSS](https://www.youtube.com/feeds/videos.xml?channel_id=UC4S92k4CuQkFvblKjdKxP2g)
- Several RSS timestamps fall at :00 past the hour (09:00:15, 09:00:24, 09:00:33, 09:00:15 on different days; 11:00:15, 11:00:36). This suggests scheduled releases at 09:00 or 11:00 UTC alongside ad-hoc manual posts. — [RSS](https://www.youtube.com/feeds/videos.xml?channel_id=UC4S92k4CuQkFvblKjdKxP2g)
- Relative-age counts from the UU playlist (latest 100): ≤7 days: 11; 8–13 days: 11; "2w ago": 12; "3w ago": 15; "4w ago": 4. That makes **53 story Shorts in about the last 30 days**. "1mo ago" (30–59 days): 17, all early-format story Shorts. "2mo ago": 2 (MM2 clips). "3mo ago": 2 (1 long-form, 1 clip). "4mo ago": 16 and "5mo ago": 10 (Animal Hospital and MM2 clips plus 4 long-form). — [UU playlist](https://www.youtube.com/playlist?list=UU4S92k4CuQkFvblKjdKxP2g)

### Inferences
- Estimated weekly cadence by week (from relative labels, approximate): Dec 4–11 ≈ 11; Nov 27–Dec 3 ≈ 11; "2w" week ≈ 12; "3w" week ≈ 15; the earlier "1mo" period ≈ 17 Shorts spread over about 2 to 4 weeks (about 4 to 8 per week while testing the format). Over the last 2 to 3 months overall, that is about 70 story Shorts in about 6 to 8 weeks, or **about 9 to 12 per week on average, rising to about 11 to 15 per week at peak**.
- The story format probably started around mid-October to early November 2026 (the oldest story Short, "Time is Money..", is labelled "1mo ago"). This is an estimate.

### Gaps
- Exact upload dates beyond the newest 15 were not retrievable (watch pages were blocked by YouTube's bot check), so weekly counts older than about 9 days are estimates from relative labels.
- Social Blade and similar third-party history could not be found or reached (a web search returned nothing for this channel).

## 4. Title style

### Takeaway
Titles are minimal, in the form **"The <Noun> <emoji>"**: 1 to 4 words, median 2 words and about 12 characters, Title Case, one trailing emoji, no hashtags, no punctuation besides the occasional apostrophe or "..". The titles never include "In this town…". That phrasing (if used) would be in the video's opening voiceover or caption, which could not be checked.

### Cited Findings (all from [UU playlist](https://www.youtube.com/playlist?list=UU4S92k4CuQkFvblKjdKxP2g))
- 63 of 70 story-Short titles start with "The ". Exceptions: "Grounded 😢", "Carrot Man 🥕", "Mirror Day 🪞", "Luck 🍀", "Supermarket Apocalypse", "Superpower with a Cost...", "Time is Money..".
- 55 of 70 end in an emoji. Every Short in roughly the last 4 weeks has exactly one emoji (two in "The Two Heroes 🦸🦸"). The early-format titles (about 1 month or more ago) had no emoji, e.g. "The Volcano", "The Word", "The Steps", "The Submarine".
- Title length for story Shorts: median 12 characters (min 6, max 25); median 2 words (min 1, max 4).
- Capitalisation is Title Case. Occasional ALL-CAPS emphasis appears ("The REAL Hero 🦸"). There are no question marks or exclamation marks, and "❓" is used as an emoji instead.
- Topics repeat: "The Superpower 🦸" appears twice (IAy3AT_k5Fg, 3.1M; jeDjUcZimAI, 10M), "The Ogre" twice, "The Birthday" / "The Birthday Wish", "The Gift" / "The Ultimate Present", and "The Hero" / "The REAL Hero" / "The Two Heroes". Death or danger topics use ☠️ (The Timer, The Psycho, The Grim Reaper, The Notebook).
- Contrast with older content: the long-form titles are clickbait gameplay titles in heavy caps ("I Survived 10,000 NIGHTS On The TALLEST BASE In 99 Nights In The Forest"). The gameplay clip Shorts used lowercase meme text plus hashtags ("do NOT give this guy coffee😭 #roblox #animalhospital").

### Inferences
- The concept noun (one magical object, creature or rule) is the whole hook. Titles reveal nothing and invite a tap. A copy should use "The <Thing> <matching emoji>".

### Gaps
- Whether each Short opens with "In this town…" / "In this world…" narration was not verified. That needs transcripts or watch pages, which were blocked.

## 5. Channel description / About text

### Takeaway
The About text is not marketing copy. It is a disclaimer saying the channel is run by a student ("M.Z.") and listed on college applications, plus a warning against reuploads.

### Cited Findings
- Verbatim description (from channelMetadataRenderer): "This YouTube channel is owned and operated by M.Z. (Initialized for privacy purposes), who founded and manages the channel. This channel is listed as the 3rd extracurricular activity in my undergraduate college applications for Fall 2027 admission. Tennis is listed as the first extracurricular activity. I have a total of 8 extracurricular activities. Name has been redacted for privacy purposes. If more proof of ownership is needed please email [redacted in these notes] or the email listed on commonapp. The total view count displayed is less than the 325 million views claimed on my application as some videos had to be privated due to copyright concerns. Do not reupload or translate any of my videos without my permission. Doing so will result in a copyright strike." — [Channel page](https://www.youtube.com/@butterbloxe/videos)
- Keywords field is empty. The channel is marked family safe. Tabs: Home, Videos, Shorts, Playlists, Posts (no Live tab). — [Channel page](https://www.youtube.com/@butterbloxe/videos)

### Inferences
- "Some videos had to be privated due to copyright concerns" plus the strong anti-reupload warning suggests the creator expects copycats of the story format.

### Gaps
- Joined date and total channel view count were not extracted from the About panel. The about page returned the Home tab layout, and its About modal loads through the API, which was not used.

## Appendix: full observed catalog (latest 100 uploads, newest first)

Cat: story = narrative story Short; clip = gameplay clip Short; long = long-form video. Views are YouTube-rounded. Age is YouTube's relative label as of 2026-12-11. Source: [UU playlist](https://www.youtube.com/playlist?list=UU4S92k4CuQkFvblKjdKxP2g).

| # | Title | Duration | Seconds | Views | Age | Cat | Video ID |
|---|---|---|---|---|---|---|---|
long n 22 median 1508.5 min 546 max 2606
| 1 | The Hours ⌛ | 2:51 | 171 | 3.5M | 18h ago | story | YsHPfc3HS-w |
| 2 | The Number ❓ | 2:53 | 173 | 16M | 2d ago | story | yU-D_3PPuDA |
| 3 | Grounded 😢 | 2:42 | 162 | 1.6M | 3d ago | story | 0Q0-ABhqytw |
| 4 | Carrot Man 🥕 | 2:45 | 165 | 8.8M | 3d ago | story | KwMHlhF7neE |
| 5 | The Sword 🗡️ | 2:46 | 166 | 9.8M | 3d ago | story | YbdurFWI3iI |
| 6 | The Dragon Lizard 🦎 | 2:45 | 165 | 13M | 5d ago | story | G8crmPKV2Y4 |
| 7 | The Dragon 🐉 | 2:50 | 170 | 14M | 5d ago | story | EiAgbZyD3Ow |
| 8 | The Birthday 🎂 | 2:58 | 178 | 11M | 5d ago | story | 3u5oCX1Uk70 |
| 9 | The Lawyer ⚖️ | 2:52 | 172 | 4.6M | 7d ago | story | p6aw6FHbVnE |
| 10 | The King 👑 | 2:57 | 177 | 2.9M | 7d ago | story | AH0Kop4aKlY |
| 11 | The Fish 🐟 | 2:52 | 172 | 7.5M | 7d ago | story | 8Qz3VAb0N6U |
| 12 | The Ultimate Present 🎁 | 2:56 | 176 | 5.3M | 8d ago | story | rtepm5aTCTY |
| 13 | The Lion 🦁 | 2:51 | 171 | 29M | 8d ago | story | l6_FdQdBOz0 |
| 14 | The Ogre 👹 | 2:57 | 177 | 5.5M | 9d ago | story | wOcIkH6nWVk |
| 15 | The Gold Coin 💰 | 2:54 | 174 | 2.9M | 9d ago | story | Z4ks7gstr3w |
| 16 | The REAL Hero 🦸 | 2:58 | 178 | 3.7M | 10d ago | story | HlzVCFj3jko |
| 17 | The Goose 🪿 | 2:58 | 178 | 9.1M | 10d ago | story | UEwKVviMKGA |
| 18 | The Psycho ☠️ | 2:58 | 178 | 5.3M | 11d ago | story | bEiKftaup0E |
| 19 | The Superpower 🦸 | 2:54 | 174 | 10M | 12d ago | story | jeDjUcZimAI |
| 20 | The Gorilla 🦍 | 2:55 | 175 | 1.5M | 12d ago | story | ydYabYa9erY |
| 21 | The Fear King 😰 | 2:55 | 175 | 10M | 13d ago | story | aQZaZNtulMg |
| 22 | The Thoughts 💭 | 2:59 | 179 | 11M | 13d ago | story | f2ClYGYv56E |
| 23 | The Grim Reaper ☠️ | 2:57 | 177 | 5.1M | 2w ago | story | 8HQsnL7YoUU |
| 24 | The Devil's Deal 👿 | 2:58 | 178 | 6.6M | 2w ago | story | 8SaFCwQspdg |
| 25 | Mirror Day 🪞 | 2:56 | 176 | 2.2M | 2w ago | story | 4cWjRaoMHoA |
| 26 | The Birthday Wish 🎂 | 2:52 | 172 | 3M | 2w ago | story | MaPlxeEs9O8 |
| 27 | The Memories 💭 | 2:55 | 175 | 565K | 2w ago | story | CObDMaaKVKw |
| 28 | The Toy 🧸 | 2:55 | 175 | 3.9M | 2w ago | story | -L3Tm5m4qGQ |
| 29 | The Twins ✌️ | 2:57 | 177 | 5M | 2w ago | story | mL_sP8fFq4g |
| 30 | The Skips ⏩ | 2:54 | 174 | 2.6M | 2w ago | story | EphCtOXBRyY |
| 31 | The Timer ☠️ | 2:44 | 164 | 14M | 2w ago | story | sfA5y7bTM68 |
| 32 | The Astronaut 🧑‍🚀 | 2:47 | 167 | 8.1M | 2w ago | story | vlRjv0FMumc |
| 33 | The Wolf 🐺 | 2:59 | 179 | 3.4M | 2w ago | story | XyRYieEBXjQ |
| 34 | The Immortal 🦸 | 2:48 | 168 | 10M | 2w ago | story | V_FGcpCKSlM |
| 35 | The Dream 😴 | 2:51 | 171 | 7.3M | 3w ago | story | YoP8guBkXVE |
| 36 | The Gift 🎁 | 2:55 | 175 | 686K | 3w ago | story | On8PiuOOr8Q |
| 37 | The Swap 🔄 | 2:59 | 179 | 1.4M | 3w ago | story | a-c0Dg0A09c |
| 38 | Luck 🍀 | 2:53 | 173 | 5.2M | 3w ago | story | p8o7-95O8O0 |
| 39 | The Superpower 🦸 | 2:54 | 174 | 3.1M | 3w ago | story | IAy3AT_k5Fg |
| 40 | The Genie 🧞 | 2:45 | 165 | 1.9M | 3w ago | story | ops60TBgB6s |
| 41 | The Island 🏝️ | 2:46 | 166 | 345K | 3w ago | story | pjkcMtpdD1E |
| 42 | The Lives 🌱 | 2:52 | 172 | 4.8M | 3w ago | story | FoNkU6M_zWk |
| 43 | The Future ⏰ | 2:54 | 174 | 5.6M | 3w ago | story | yZpZrjmvb24 |
| 44 | The Two Heroes 🦸🦸 | 2:57 | 177 | 2.5M | 3w ago | story | mHSbMGtN77s |
| 45 | The Breaths 💨 | 2:55 | 175 | 4.8M | 3w ago | story | ADb3rrOR5bM |
| 46 | The Wings 🪽 | 2:59 | 179 | 15M | 3w ago | story | WMXzuTDbHWw |
| 47 | The Birds 🐦 | 2:58 | 178 | 19M | 3w ago | story | GnZv3p1e4zA |
| 48 | The Platform ⚠️ | 3:00 | 180 | 118K | 3w ago | story | BYk1OE3Ehzg |
| 49 | The Notebook ☠️ | 2:59 | 179 | 2.7M | 3w ago | story | aVdWisVL3Cw |
| 50 | The Brother 🫂 | 2:30 | 150 | 1.3M | 4w ago | story | oTJ2UC5Dav8 |
| 51 | The Hero 🦸 | 2:58 | 178 | 12M | 4w ago | story | GGa4VQGFfLU |
| 52 | The Button 🔴 | 2:30 | 150 | 7M | 4w ago | story | UdHJAhEYDtw |
| 53 | The Smile 😄 | 2:27 | 147 | 118K | 4w ago | story | AjvEXO-V4l8 |
| 54 | The Rating ✅ | 2:31 | 151 | 2M | 1mo ago | story | 9fLLYa82ifY |
| 55 | The Last Spaceship | 2:42 | 162 | 739K | 1mo ago | story | Fxn-MIo3ZYg |
| 56 | The Volcano | 1:36 | 96 | 77K | 1mo ago | story | cGFyUWFW0uQ |
| 57 | The Word | 1:49 | 109 | 83K | 1mo ago | story | ISFCcVdDC4A |
| 58 | Supermarket Apocalypse | 1:37 | 97 | 32K | 1mo ago | story | 0LkhOxe0Fbk |
| 59 | The Steps | 1:39 | 99 | 4.6M | 1mo ago | story | _bFtT8-61k4 |
| 60 | The Snowman | 1:50 | 110 | 73K | 1mo ago | story | STet2-dd8zM |
| 61 | The Ghost | 1:50 | 110 | 388K | 1mo ago | story | Hj_kB-smtqw |
| 62 | The Apocalypse | 1:37 | 97 | 132K | 1mo ago | story | KCGuiJsexa4 |
| 63 | Superpower with a Cost... | 1:34 | 94 | 84K | 1mo ago | story | -EGlrUC8r_c |
| 64 | The Simulation | 2:24 | 144 | 80K | 1mo ago | story | aQIZT5bKSyM |
| 65 | The Submarine | 2:28 | 148 | 1.3M | 1mo ago | story | YbS5CNG9gPM |
| 66 | The Ogre | 1:36 | 96 | 125K | 1mo ago | story | bDiA4797T9Q |
| 67 | The Superhero | 1:48 | 108 | 2M | 1mo ago | story | 7o-cBpvjKgQ |
| 68 | The Underground City | 2:24 | 144 | 726K | 1mo ago | story | 1Z0hmyGVCto |
| 69 | The Last Astronaut 🚀 | 2:07 | 127 | 598K | 1mo ago | story | qEBg1QoJjHg |
| 70 | Time is Money.. | 1:55 | 115 | 1.3M | 1mo ago | story | givMegYBAHc |
| 71 | #roblox #mm2 | 0:24 | 24 | 55K | 2mo ago | clip | QPT7W2w-LNQ |
| 72 | how did they lose this😭 #roblox #mm2 | 0:18 | 18 | 50K | 2mo ago | clip | oBVjNvoOd3I |
| 73 | Noob to Pro with Best ETERNAL In Steal An Egg | 15:00 | 900 | 9.2K | 3mo ago | long | BC4b8Jkhbh8 |
| 74 | fattest murderer 😭🙏 #roblox #mm2 | 0:29 | 29 | 42K | 3mo ago | clip | xj6XcaKbJjU |
| 75 | I Found 100 Anomalies In Animal Hospital | 29:33 | 1773 | 17K | 4mo ago | long | eNvxoWYeOmM |
| 76 | #roblox #animalhospital | 0:37 | 37 | 84K | 4mo ago | clip | V9ClUZ2jyBg |
| 77 | #roblox #animalhospital | 0:41 | 41 | 571K | 4mo ago | clip | f0_0S5e3im4 |
| 78 | #roblox #animalhospital | 0:41 | 41 | 1.5M | 4mo ago | clip | KKB2Id83Now |
| 79 | #roblox #animalhospital | 0:40 | 40 | 506K | 4mo ago | clip | c2phF3EQiSs |
| 80 | #roblox #animalhospital | 0:41 | 41 | 2M | 4mo ago | clip | OF1XguLIC7k |
| 81 | #roblox #animalhospital #animalhospitalanomaly #animalhospitalroblox | 0:43 | 43 | 132K | 4mo ago | clip | U_di9RXRShk |
| 82 | smallest anomaly 😭 #roblox #animalhospital | 0:47 | 47 | 132K | 4mo ago | clip | eTz9wMWHpzw |
| 83 | #roblox #mm2 | 0:40 | 40 | 88K | 4mo ago | clip | 0cPIfwLWH2o |
| 84 | biggest chair disguise #roblox #mm2 | 0:41 | 41 | 65K | 4mo ago | clip | p8k8rVBu-vY |
| 85 | #roblox #animalhospital | 0:38 | 38 | 197K | 4mo ago | clip | u7fY0sxKF9w |
| 86 | #roblox #animalhospital | 0:27 | 27 | 230K | 4mo ago | clip | rmHIJyxIAb0 |
| 87 | infinite shifts in animal hospital?  #animalhospital #roblox | 0:26 | 26 | 309K | 4mo ago | clip | KGW3zkbEcIo |
| 88 | bro these interns😨  #roblox #animalhospital #usa | 0:16 | 16 | 70K | 4mo ago | clip | 1fVkCgq_C0s |
| 89 | bro😭 #animalhospital #roblox | 0:13 | 13 | 154K | 4mo ago | clip | BQ5ZeQJQ1LI |
| 90 | I Maxxed Out EVERYTHING In Animal Hospital | 28:24 | 1704 | 9.6K | 4mo ago | long | aWCgMMxijDQ |
| 91 | bro got OBLITERATED😭😭😭  #roblox #animalhospital | 0:14 | 14 | 158K | 5mo ago | clip | -ldDEVy3Pqc |
| 92 | #roblox #animalhospital | 0:29 | 29 | 1.5M | 5mo ago | clip | p-21HYhhyXM |
| 93 | dance anomaly 😹 #roblox #animalhospital | 0:07 | 7 | 166K | 5mo ago | clip | ZkukXzpMluA |
| 94 | easy ambulance😹  #roblox #animalhospital | 0:14 | 14 | 180K | 5mo ago | clip | Z5HWtAdfqms |
| 95 | im done with these players dawg..  #roblox #animalhospital | 0:23 | 23 | 252K | 5mo ago | clip | AqNbFOQXsvI |
| 96 | Finding Every Anomaly in Under 1 Hour in Animal Hospital | 19:31 | 1171 | 176K | 5mo ago | long | zYUcfAzeuuA |
| 97 | worst teammates ever.. #roblox #animalhospital | 0:23 | 23 | 264K | 5mo ago | clip | KNA_i1-VB6o |
| 98 | worst teammate ever??  #roblox #animalhospital | 0:22 | 22 | 442K | 5mo ago | clip | j51k-nfZg3g |
| 99 | Busting 17 Rare Myths In Animal Hospital | 9:06 | 546 | 138K | 5mo ago | long | oEnvD8eU3JQ |
| 100 | he killed ratthew..  #roblox #animalhospital | 0:08 | 8 | 92K | 5mo ago | clip | FJzJgbGMZyo |

Remaining long-form videos not in the 100-item window (from the [Videos tab](https://www.youtube.com/@butterbloxe/videos)): 99 Nights, But All Chests Are OP!! 16:53 17K 10mo; 99 Nights, But BUILDINGS Are EVERYWHERE!! 23:29 14K 10mo; 99 Nights But ALL DROPS Are Random And OP! 21:45 319K 11mo; I Survived 10,000 NIGHTS On The TALLEST BASE In 99 Nights In The Forest 22:30 383K 11mo; 19 SECRETS You NEED To Know In The Forge 9:55 9.1K 1y; 99 Nights But Every Drop Is RANDOM.. 26:48 292K 1y; 99 Nights In The Forest, But On ONE BLOCK (99 Nights SKYBLOCK) 29:07 94K 1y; I Built The Best SECRET BUNKER Using ADMIN COMMANDS in 99 Nights In The Forest! 38:38 54K 1y; ADMIN Vs DEER, But I'M The DEER.. (99 Nights In The Forest) 31:15 11K 1y; Surviving 1000 Nights In The SAFEST UNDERGROUND BUNKER Base in 99 Nights In The Forest.. 23:29 155K 1y; The EASIEST Base To Survive 1000+ Nights in 99 Nights In The Forest!! 27:06 13K 1y; I Built The ULTIMATE SKYBASE using ADMIN COMMANDS in 99 Nights In The Forest 35:22 958K 1y; I Built The BIGGEST BASE In Survive 99 Nights In The Forest 35:15 10K 1y; Building The BEST AFK BASE in Survive 99 Nights In The Forest 43:26 187K 1y; Can I Beat 99 Nights WITHOUT A BASE? 22:23 5.8K 1y; How I SPEEDRAN 5000 DAYS In The Forest (42+ HOURS) 37:09 416K 1y; How Fast Can I SPEEDRUN 99 Nights In A Forest With NO WEAPONS? 14:17 22K 1y.
