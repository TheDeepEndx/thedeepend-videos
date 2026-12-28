# ConqueredKingdoms: public views of every video and what the best ones share

Channel: [@ConqueredKingdomsX](https://www.youtube.com/@ConqueredKingdomsX/shorts), channel ID UCbSbGKm78Z1GhLL3HHRDBJQ. All times are UTC unless marked ET (US Eastern, UTC-5).

How the numbers were read: the exact view count, like count and comment button were taken from the data inside each public `/shorts/<id>` page on 2026-12-28 between 16:39:42 and 16:39:58 UTC. A repeat at 16:42:13-16:42:29 UTC gave the same views and likes for all six and confirmed the comment counts. (A reading in between, at 16:41:26, showed America vs Mexico at 2,010 instead of 2,008: YouTube's servers disagree by a view or two, so do not read growth from readings minutes apart.) `/watch` pages and the player data were behind YouTube's "confirm you're not a bot" check, so they were not used.

"Buffer 12-27" = the Buffer export, metrics as of 2026-12-27 21:59:27 UTC: `/home/user/thedeepend-videos/research_notes/Channel views and best videos/buffer_metrics_2026-12-28.json`. A fresh read-only Buffer query at about 16:41 UTC on 12-28 still returned those same 12-27 metrics.

## 1. What are the current views, likes and comments of every public video? Is Vikings up? Which is the untitled one?

### Takeaway
Six Shorts are public, with 12,210 views, 167 likes and 17 comments in total. WW1 leads with 3,719 views. The Vikings video is not public on the channel. The untitled video is the Napoleon one.

### Cited Findings

| # | Live title | Topic | Posted (UTC) | Posted (ET) | Views | Likes | Comments | Length | Count read at (12-28 UTC) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | [Germany Laughed At A Scrap Of Paper… ⚔️](https://www.youtube.com/shorts/QC3NS2CZzzU) | WW1 | 12-24 17:17:03 | Thu 12:17 PM | **3,719** | 20 | 3 | 50.2 s | 16:39:52 |
| 2 | [America Tried To Buy Half Of Mexico… 💰](https://www.youtube.com/shorts/ymezcZz6i4M) | America vs Mexico | 12-27 18:43:53 | Sun 1:43 PM | **2,008** | 52 | 2 | 52.1 s | 16:39:42 |
| 3 | [Napoleon has never heard of Waterloo… #empire #history #napoleon](https://www.youtube.com/shorts/aszgKJYmJmo) | Napoleon | 12-22 16:02:10 | Tue 11:02 AM | **1,933** | 30 | 5 | 46.4 s (our file) | 16:39:58 |
| 4 | [The Ottomans Came Back For Vienna… 🪽](https://www.youtube.com/shorts/VtgSj4bSdNc) | Ottomans | 12-25 18:07:35 | Fri 1:07 PM | **1,671** | 18 | 2 | 44.6 s | 16:39:48 |
| 5 | [Germany Went Around The Maginot Line… Then Winter Came ❄️](https://www.youtube.com/shorts/QNkJ_5Tu3QQ) | WW2 | 12-23 16:32:31 | Wed 11:32 AM | **1,534** | 32 | 5 | 48.3 s | 16:39:55 |
| 6 | [Japan Had One Question For The Mongols… 🐎](https://www.youtube.com/shorts/H4KhcD44aj4) | Mongols vs Japan | 12-26 17:51:58 | Sat 12:51 PM | **1,345** | 15 | 0 | 50.2 s | 16:39:46 |

- Views, likes, comments, titles and dates come from each linked page. Posting times to the second come from the Buffer export. Lengths come from Buffer (`durationMs`) and match `ffprobe` on `/home/user/thedeepend-videos/videos/countryball/*.mp4`.
- Sums: 3,719 + 2,008 + 1,933 + 1,671 + 1,534 + 1,345 = **12,210 views**. Likes 20 + 52 + 30 + 18 + 32 + 15 = **167**. Comments 3 + 2 + 5 + 2 + 5 + 0 = **17**.
- The channel itself shows 6 videos, 22 subscribers, 12,104 total views, joined Dec 21, 2026 (read 16:39:29 and 16:42:32 UTC) — [channel About](https://www.youtube.com/@ConqueredKingdomsX/about). Its total is 106 below the sum of the videos.
- There is only a Shorts tab. Opening `/videos` and `/streams` returns the Shorts tab, so there are no long videos or public streams — [videos URL](https://www.youtube.com/@ConqueredKingdomsX/videos).
- **Vikings is not public.** The Shorts tab lists the six videos above and the channel says "6 videos". Buffer marks it sent 2026-12-22 01:21:16 UTC, but its 0 views were read at 01:22:53, 97 seconds later, and never refreshed — [Shorts tab](https://www.youtube.com/@ConqueredKingdomsX/shorts); Buffer export.
- It was already missing on 2026-12-24 — `/home/user/thedeepend-videos/research_notes/Countryball Shorts hooks and retention/own_channel_diagnosis.md` (lines 111, 122).
- **The untitled video is Napoleon.** Buffer has no text for it because it was uploaded straight to YouTube, not through Buffer (Buffer field `via: network`). The live page says "No description has been added to this video" — [aszgKJYmJmo](https://www.youtube.com/shorts/aszgKJYmJmo).

### Inferences
- The 106-view gap between the channel total and the video sum looks like a slower-updating channel counter. The channel total (12,104) sits between the 12-27 sum (11,000) and today's (12,210), so it gives no sign of extra hidden Vikings views.

### Gaps
- Vikings' real view count: **not available**. Whether it was deleted, set to private or unlisted, or never finished processing cannot be seen from outside. The owner can check YouTube Studio > Content. Do not report it as "0 views".
- Napoleon's live length could not be read; 46.4 s is our own file `napoleon-waterloo.mp4`, matched by title only.
- Who wrote the comments (viewers or the owner) was not checked.

## 2. Ranking and spread: how many passed 1K, 2K, 3K? Top 1 and top 3 share? Median? Views per day?

### Takeaway
All 6 passed 1K, 2 passed 2K (America vs Mexico only just), and 1 passed 3K. One video stands out at 3.7K; the other five sit close together at 1.3K-2.0K. Compare total views, not views per day, because these Shorts nearly stop getting views after one to two days.

### Cited Findings
All computed from the table in section 1 (16:39 UTC, 2026-12-28).
- Over 1,000: **6 of 6**. Over 2,000: **2 of 6** (WW1 3,719; America vs Mexico 2,008). Over 3,000: **1 of 6** (WW1).
- Top 1 share: 3,719 / 12,210 = **30.5%** (an even split would be 16.7%).
- Top 3 share: (3,719 + 2,008 + 1,933) / 12,210 = 7,660 / 12,210 = **62.7%** (an even split would be 50%).
- Median: (1,933 + 1,671) / 2 = **1,802**. Mean: 12,210 / 6 = **2,035**.
- WW1 against the rest: the other five average 8,491 / 5 = 1,698, so WW1 has 2.2 times that.

| Video | Views | Share | Age when read | Views per day | Buffer 12-27 21:59 | Gained in the next ~18.7 h |
|---|---|---|---|---|---|---|
| WW1 | 3,719 | 30.5% | 95.4 h (3.97 d) | 936 | 3,688 | +31 |
| America vs Mexico | 2,008 | 16.4% | 21.9 h (0.91 d) | 2,198 | 892 | **+1,116** |
| Napoleon | 1,933 | 15.8% | 144.6 h (6.03 d) | 321 | 1,933 | 0 |
| Ottomans | 1,671 | 13.7% | 70.5 h (2.94 d) | 569 | 1,613 | +58 |
| WW2 | 1,534 | 12.6% | 120.1 h (5.01 d) | 306 | 1,533 | +1 |
| Mongols vs Japan | 1,345 | 11.0% | 46.8 h (1.95 d) | 690 | 1,341 | +4 |

- In those 18.7 hours the channel gained 1,210 views, and 1,116 of them (92%) went to America vs Mexico — Buffer export vs live pages.
- Earlier readings show the same early finish. Napoleon had 1,768 views at 39.9 h (91% of today's count). WW2 had 1,360 at 15.4 h (89% of today's). Both were read 2026-12-24 07:54 UTC. WW1 had 491 about 1 h 20 min after posting — `own_channel_diagnosis.md` lines 108-110. Mongols vs Japan had 1,341 at 28.1 h (99.7% of today's) — Buffer export.

### Inferences
- **Views per day is misleading here.** It mostly measures how young a video is: Napoleon's 321 a day is not a pace it still has, since it gained 0 in the last 18.7 h. The figure for every stopped video falls each day by itself.
- Total views are a fair comparison for the five older videos, which have nearly stopped. America vs Mexico is the exception: it is under a day old, so 2,008 is probably not its final number.
- At a similar age America vs Mexico is ahead of the two videos with a usable early reading: 2,008 at 21.9 h, against WW2's 1,360 at 15.4 h and Mongols vs Japan's 1,341 at 28.1 h. It has already passed Mongols vs Japan by about 50% at a younger age. No reading of WW1 near 22 h exists, so it cannot be said whether it is on WW1's path.

### Gaps
- No hourly history exists. The exact hour each video stopped, and the final number for America vs Mexico, are unknown. A fair re-check time is 48 hours after posting: 2026-12-29 18:44 UTC (1:44 PM ET).

## 3. What do the best ones share that the rest lack?

### Takeaway
No tested trait separates the winners from the rest. Six videos is too few, and only one of them is a clear winner. The cleanest results are negative: length, "modern war" and the description question do not explain the order. The best lead to test next is an opening line that is an ultimatum with a number, which only the top two have.

### Cited Findings
Counts from section 1; scripts and looks from the files named.

| Trait tested | Has it (views) | Does not (views) | What it says |
|---|---|---|---|
| World war (WW1, WW2) | 2: 3,719 and 1,534 | 4: 2,008, 1,933, 1,671, 1,345 | One is first, one is fifth of six. Not supported. |
| "Germany" is first word of the title | 2: 3,719 and 1,534 | same 4 | Same two videos, so the same answer. Cannot be told apart from "world war". |
| "Who wins?" in description | 3: 3,719, 1,671, 1,534 | 1 with no description: 1,933 | No effect visible; ranks 1, 4, 5. |
| "Who wins in their prime?" in description | 2: 2,008 and 1,345 | see above | Ranks 2 and 6. No effect visible. |
| Old flat map look | 4: 3,719, 1,933, 1,671, 1,534 (median 1,802) | 2: 2,008, 1,345 | Too small; the flat look holds both first and fifth place. |
| Terrain-map look | 1: 1,345 (last place) | | One video. No conclusion. |
| Full 3D look | 1: 2,008 (second, still rising) | | One video. Encouraging, not proof. |
| First line is an ultimatum with a number | 2: 3,719 and 2,008 (ranks 1 and 2) | 4: 1,933, 1,671, 1,534, 1,345 | Clean split, but spotted after seeing the views. Idea to test. |

- **Length:** all six are 44.6-52.1 s. WW1 (first) and Mongols vs Japan (last) are both exactly 50.2 s, so length does not explain the gap. Rank correlation with views is +0.29.
- **Posting time:** all six went out between 11:02 AM and 1:43 PM ET, a window of 2 h 41 min, each on a different weekday. Rank correlation with views is +0.09. There is no evening or morning video to compare with, so this data says nothing about the best time. (Vikings went out at 8:21 PM ET but is not public.)
- **Likes per 1,000 views:** America vs Mexico 25.9, WW2 20.9, Napoleon 15.5, Mongols vs Japan 11.2, Ottomans 10.8, WW1 **5.4**. The most-viewed video has the *lowest* like rate. Rank correlation with views is -0.14.
- **Comments:** WW2 5, Napoleon 5, WW1 3, Ottomans 2, America vs Mexico 2, Mongols vs Japan 0. Napoleon has no description and no question, yet ties for the most comments, so the written question is not what brings them. The numbers are too small for more.
- **Title wording:** all six name a country, empire or leader at the start and all use "…", so those two cannot explain anything. Five of six end in one emoji; Napoleon has three hashtags and no emoji and is third. Title lengths by rank are 39, 38, 64, 36, 57 and 41 characters, with no pattern.
- **Opening lines** (from `/home/user/thedeepend-videos/roblox-3d/src/countryball/*-timing.json`), by rank:
  1. WW1: "Serbia. You have forty-eight hours."
  2. America vs Mexico: "Twenty five million for your West, or war!"
  3. Napoleon: "France, your empire is gone."
  4. Ottomans: "Turkey, your empire is long gone."
  5. WW2: "Poland. That corridor belongs to me."
  6. Mongols vs Japan: "Nobody has ever stopped my horses!"
- Which video used which look is from the assignment and `/home/user/thedeepend-videos/NOTES.md`.

### Inferences
- With six videos, a rank correlation must reach about ±0.89 to count as real at the usual 5% level. None here passes ±0.45.
- **The ultimatum opening is a lead, not a finding.** Any trait held by exactly two videos lands on the top two by luck 1 time in 15, and many traits were checked.
- The top three titles all describe one absurd act that needs no history knowledge (laughing at a scrap of paper, trying to buy half a country, never having heard of Waterloo). The bottom three rely more on knowing Vienna or the Maginot Line, or hold back what happens. This is an opinion formed after seeing the views; a 3-against-3 split like this happens by luck 1 time in 20.
- The first video in the terrain look, with its newer script rules, is currently last. That does not show the new look or rules are worse (one video, posted the day after Christmas), but there is no sign yet that they helped.
- Everything is mixed together: look, topic, date and holiday week all changed at once. To learn something, change one thing at a time, for example several videos in the same look at the same hour with and without an ultimatum opening.

### Gaps
- **Not readable from outside:** retention, viewed vs swiped away, watch time, traffic sources, subscribers gained per video and viewer country are only in YouTube Studio. "Viewed vs swiped away" for WW1 against Mongols vs Japan (same 50.2 s length) would be the most useful comparison.
- Why WW1 got twice the views of the others cannot be determined from public numbers.

## 4. America vs Mexico had 52 likes on 892 views. Is it still far above the others?

### Takeaway
It still has the best like rate, but no longer by far. It has 52 likes on 2,008 views (25.9 per 1,000), down from 58.3, and only 1.2 times WW2's rate. The like count did not move while 1,116 views came in, which is odd, so do not build on it yet.

### Cited Findings
- 2026-12-27 21:59 UTC (3.3 h after posting): 892 views, 52 likes, 0 comments = 52 / 892 = **58.3 likes per 1,000** — Buffer export.
- 2026-12-28 16:39 UTC (21.9 h after posting): 2,008 views, 52 likes, 2 comments = 52 / 2,008 = **25.9 per 1,000** — [live page](https://www.youtube.com/shorts/ymezcZz6i4M).
- Next best: WW2 at 32 / 1,534 = 20.9 per 1,000; Napoleon 30 / 1,933 = 15.5. The other five together: 115 / 10,202 = 11.3 per 1,000.
- It has the most likes of any video in plain numbers: 52, against 32 for WW2.
- No video's like count changed between the two readings (52, 32, 30, 20, 18 and 15 both times), although comments did change: America vs Mexico 0 to 2, Ottomans 1 to 2.
- Like counts have moved before: WW2 went from 22 to 32 and Napoleon from 27 to 30 after 2026-12-24 07:54 UTC — `own_channel_diagnosis.md` lines 108-109.

### Inferences
- At the other videos' rate, 1,116 new views should have brought about 13 likes (1,116 x 0.0113 = 12.6). Zero is very unlikely by luck. Either the public like count is running behind, or the first 52 likes came from an unusually keen early group and later viewers did not like it at that rate. Public data cannot tell which.
- Likes have not predicted views on this channel (WW1 has the most views and the lowest like rate), so the high rate is not evidence that this video will overtake WW1.

### Gaps
- The true current like count and where the early likes came from need YouTube Studio (Reach and Engagement tabs for this video).
