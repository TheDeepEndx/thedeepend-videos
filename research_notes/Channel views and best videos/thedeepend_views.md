# TheDeepEnd (@TheDeepEndx): public view counts and winning patterns

Counts were read from the live public YouTube pages on **2026-12-28 between 16:39:44 and 16:41:43 UTC** (11:39 to 11:41 AM US Eastern). Eastern = UTC minus 5 hours on all these dates. "Settled" = the 14 videos that are at least 6 days old. The permission slip video was only 13.2 hours old, so it is left out of every winner-versus-rest test unless stated.

Not available from public pages, so not guessed anywhere below: retention, swipe-away rate ("viewed vs swiped away"), watch time, traffic sources, engaged views, audience data. These are only in YouTube Studio.

## 1. What are the current views, likes and comments of every public video, and what is missing from the Buffer export?

### Takeaway
The channel has exactly 15 public videos, all Shorts, with 76,510 views, 1,003 likes and 19 comments in total. No public video is missing from the Buffer export. The only gap in it was the permission slip video (Buffer showed 0 and no link; live it has 1,158 views). None of the older animated Shorts are public on this channel.

### Cited Findings

Full table in upload order. Views, likes and comments: live watch page or Shorts page of each link. Posted: Buffer `sentAt`, converted to Eastern. Length: `ffprobe` on our local file, not YouTube (YouTube hid its own length field, see Gaps).

| # | Video (live title) | Posted, US Eastern | Views | Likes | Comments | Length s | Opening | Rule is about | Read at UTC |
|---|---|---|---|---|---|---|---|---|---|
| 1 | [Never open the door after midnight in this town 😨 #roblox](https://www.youtube.com/shorts/CK_2hQfT4qA) | Thu Dec 10, 6:01 PM | 1,514 | 17 | 1 | 34.3 | In this town | other (scary) | 16:41:43 |
| 2 | [The richest kid in town was secretly a scammer 💰 #roblox](https://www.youtube.com/shorts/RYUm1aAntG8) | Fri Dec 11, 6:02 PM | 1,566 | 21 | none shown | 34.8 | In this town | other (rich kid) | 16:40:06 |
| 3 | [Parents can't lie?! 🔔 #roblox](https://www.youtube.com/shorts/9kUoXlhozX4) | Sat Dec 12, 11:45 AM | 1,756 | 21 | none shown | 30.8 | In this world | both parents (mostly Dad) | 16:40:04 |
| 4 | [Mom's words come true… 😳 #roblox](https://www.youtube.com/shorts/ipebr0_QI5k) | Sat Dec 12, 7:21 PM | **24,476** | 589 | 8 | 33.8 | In this world | Mom | 16:40:02 |
| 5 | [Food at home?! 🍔 #roblox](https://www.youtube.com/shorts/DzCmnFBmEzY) | Sun Dec 13, 11:51 AM | **15,661** | 54 | 3 | 31.0 | In this world | Mom | 16:40:01 |
| 6 | [No homework = no sun?! ☀️ #roblox](https://www.youtube.com/shorts/g8vajV0x1lI) | Sun Dec 13, 7:32 PM | 1,706 | 16 | 1 | 34.5 | In this town | other (homework) | 16:39:59 |
| 7 | [Siblings swap when they fight?! 🔄](https://www.youtube.com/shorts/Vkc0j8yVbl8) | Mon Dec 14, 11:58 AM | 1,811 | 25 | none shown | 37.7 | In this world | siblings | 16:39:58 |
| 8 | [My Dog Snitches On EVERYONE. Except My Mom. 💀](https://www.youtube.com/shorts/hMc3C_5qohY) | Mon Dec 14, 7:40 PM | 1,523 | 21 | none shown | 36.2 | In this town | other (pets) | 16:39:56 |
| 9 | [My Egg Hatched. Then The Town Billed Us $50,000. 💀](https://www.youtube.com/shorts/Pf45y0DrTFE) | Wed Dec 16, 12:16 PM | 1,332 | 31 | 2 | 141.1 | In this town | other (pet egg) | 16:39:54 |
| 10 | [Every Rewind Made Me 1 Year Younger. Now I'm 7. 💀](https://www.youtube.com/shorts/qxbvb-TsNwo) | Thu Dec 17, 12:35 PM | 1,729 | 35 | 1 | 137.1 | In this town | other (time power) | 16:39:53 |
| 11 | [Every Word Costs $1. The Rich Kid Couldn't SHUT UP. 💀](https://www.youtube.com/shorts/a1J9_XSk2fY) | Fri Dec 18, 1:11 PM | 1,307 | 16 | 1 | 34.9 | In this town | money | 16:39:51 |
| 12 | [Everything Dad Says Comes True. He Only Tells Dad Jokes 😳](https://www.youtube.com/shorts/nAheEfKmNK8) | Sat Dec 19, 1:41 PM | 1,411 | 9 | none shown | 28.3 | In this town | Dad | 16:39:49 |
| 13 | [Every Time Dad Says When I Was Your Age, He Shrinks 👶](https://www.youtube.com/shorts/Y41cspTg3f4) | Sun Dec 20, 6:01 PM | **6,422** | 39 | none shown | 27.9 | In this town | Dad | 16:39:47 |
| 14 | [Mom Said Do You Think I'm Made Of Money? Now She IS 💀](https://www.youtube.com/shorts/UT5sNKPXXlM) | Mon Dec 21, 6:35 PM | **13,138** | 101 | 2 | 27.5 | In this town | Mom | 16:39:46 |
| 15 | [I Signed Everybody's Permission Slip. Grandma Has A NAME.](https://www.youtube.com/shorts/19NtcN36LIA) | Sun Dec 27, 10:28 PM | 1,158 (13 h old) | 8 | none shown | 34.3 | In this town | Mom | 16:39:44 |
| | **Total** | | **76,510** | **1,003** | **19** | | | | |

"None shown" = YouTube displays no comment number; Buffer reports 0 for these (it has no useful figure yet for video 15).

- The channel's public About data says "15 videos", "76,505 views", "174 subscribers", "Joined Dec 1, 2026" (read 16:39:24 UTC). — [Channel page](https://www.youtube.com/@TheDeepEndx/about)
- The sum of the 15 watch pages (76,510) is 5 views above the channel total (76,505), so there is no sign of extra public views from any other video. — [Channel page](https://www.youtube.com/@TheDeepEndx/about)
- The channel shows only one content tab, Shorts, with 15 items. The /videos, /streams and /playlists addresses all return that same Shorts tab, so there are no public long videos, streams or playlists. — [Shorts tab](https://www.youtube.com/@TheDeepEndx/shorts)
- Channel handle @TheDeepEndx, ID UC6J2PwbWxZ8lUPaBTzkDXpg. — [Channel page](https://www.youtube.com/@TheDeepEndx/about)
- Buffer lists the same 15 posts; its earliest TheDeepEnd post is the midnight video, Dec 10. — [Buffer export](file:///home/user/thedeepend-videos/research_notes/Channel%20views%20and%20best%20videos/buffer_metrics_2026-12-28.json); checked read-only in Buffer for Dec 1 to 13, about 16:41 UTC.
- Older animated Shorts (raft, hippo, Titanic baker, Centralia, lightning, plane fall, leaving a party) exist as local files, but none is on the public channel page. — [Shorts tab](https://www.youtube.com/@TheDeepEndx/shorts); [NOTES.md](file:///home/user/thedeepend-videos/NOTES.md)
- The only old numbers on record: "old raft Short on YouTube had 16 views, 3 likes" (Dec 9), and "raft ~2.3K views, hippo ~350 views" (Dec 9, platform not named). These are old notes, not live counts. — [NOTES.md](file:///home/user/thedeepend-videos/NOTES.md)
- Finished Roblox files with no public video on this channel: garden, superpower, Jake hotel, lemonade tax, touch tax, bump tax, subscription tax, shadow rent, go-to-your-room, food-at-home restaurants, turn-this-car-around. Tell-mom-first is finished and scheduled for Tue Dec 29, 6 PM. — [NOTES.md](file:///home/user/thedeepend-videos/NOTES.md); [Shorts tab](https://www.youtube.com/@TheDeepEndx/shorts)

### Inferences
- The older animated Shorts were deleted, made private or unlisted, or were on another channel. Public pages cannot tell which.

### Gaps
- Current views of the older animated Shorts: not available (not public here).
- YouTube's own `lengthSeconds` field: not available. The player part of the page answered "Sign in to confirm you're not a bot", and that check was not bypassed. Lengths come from our local files. The one length Buffer holds (permission slip, 34.267 s) matches the local file exactly; the other 14 are assumed to be the uploaded versions.

## 2. How are the views spread across the videos?

### Takeaway
Four videos bring 78% of all views; one alone brings 32%. The other 10 settled videos all landed in a narrow band of 1,307 to 1,811 views, with nothing between 1,811 and 6,422.

### Cited Findings
All arithmetic uses the live counts in section 1 (each video link is there). Total = 76,510.

| Rank | Video | Views | Share | Running total | Running share |
|---|---|---|---|---|---|
| 1 | Mom's words come true | 24,476 | 31.99% | 24,476 | 31.99% |
| 2 | Food at home | 15,661 | 20.47% | 40,137 | 52.46% |
| 3 | Made of money | 13,138 | 17.17% | 53,275 | 69.63% |
| 4 | When I was your age | 6,422 | 8.39% | 59,697 | 78.03% |
| 5 | Siblings swap | 1,811 | 2.37% | 61,508 | 80.39% |
| 6 | Parents can't lie | 1,756 | 2.30% | 63,264 | 82.69% |
| 7 | Rewind | 1,729 | 2.26% | 64,993 | 84.95% |
| 8 | No homework, no sun | 1,706 | 2.23% | 66,699 | 87.18% |
| 9 | Richest kid | 1,566 | 2.05% | 68,265 | 89.22% |
| 10 | Dog snitches | 1,523 | 1.99% | 69,788 | 91.21% |
| 11 | Midnight door | 1,514 | 1.98% | 71,302 | 93.19% |
| 12 | Dad words | 1,411 | 1.84% | 72,713 | 95.04% |
| 13 | Egg | 1,332 | 1.74% | 74,045 | 96.78% |
| 14 | Every word costs $1 | 1,307 | 1.71% | 75,352 | 98.49% |
| 15 | Permission slip (13 h old) | 1,158 | 1.51% | 76,510 | 100.00% |

- Passed 1,000 views: 15 of 15. Passed 5,000: 4 of 15. Passed 10,000: 3 of 15. Passed 20,000: 1 of 15. — [Shorts tab](https://www.youtube.com/@TheDeepEndx/shorts)
- Top 1: 24,476 / 76,510 = 31.99%. — [Mom's words](https://www.youtube.com/shorts/ipebr0_QI5k)
- Top 3: 24,476 + 15,661 + 13,138 = 53,275; / 76,510 = 69.63%. — [Shorts tab](https://www.youtube.com/@TheDeepEndx/shorts)
- Top 4: 53,275 + 6,422 = 59,697; / 76,510 = 78.03%. The other 11 bring 16,813 = 21.97%. — [Shorts tab](https://www.youtube.com/@TheDeepEndx/shorts)
- Median of all 15 = 1,706 (8th place, No homework). Median of the 14 settled = (1,706 + 1,729) / 2 = 1,717.5. Mean of all 15 = 76,510 / 15 = 5,100.7, about three times the median. — [Shorts tab](https://www.youtube.com/@TheDeepEndx/shorts)
- The 10 settled non-winners: lowest 1,307, highest 1,811, mean 15,655 / 10 = 1,565.5. 4th place has 6,422 / 1,811 = 3.5 times the views of 5th. — [Shorts tab](https://www.youtube.com/@TheDeepEndx/shorts)

### Inferences
- The narrow 1,300 to 1,800 band looks like a fixed first showing YouTube gives every Short here, after which a video either breaks out or stops. This fits the numbers but only Studio's traffic data could confirm it.
- For planning, the typical result is about 1,700 views. The average (5,101) is misleading because of the four hits.

### Gaps
- Why 10 videos stopped at nearly the same place: needs "viewed vs swiped away" and retention from Studio.

## 3. What do the winners share that the rest lack?

### Takeaway
"Winner" here = over 5,000 views (4 of 14 settled videos). The clearest split is a rule about something a parent says or does: 4 of 6 won, against 0 of 8 for every other subject. Mom is stronger than Dad: all 3 settled Mom videos passed 13,000. But exactly the same 6 videos are also the 6 shortest, so subject and length cannot be told apart yet. Opening words, posting time and upload order show no usable effect.

### Cited Findings
Each test counts winners on both sides, 14 settled videos, live counts from section 1 ([Shorts tab](https://www.youtube.com/@TheDeepEndx/shorts)). "Chance" = two-sided Fisher exact test: how often a split this uneven appears by luck. The groups were chosen after seeing the data and about 15 were tested, so treat even low values as leads, not proof.

| Test | Yes side: winners / videos (median views) | No side: winners / videos (median views) | Chance | Verdict |
|---|---|---|---|---|
| Rule about Mom | 3 / 3 (15,661) | 1 / 11 (1,566) | 1.1% | Strongest lead, only 3 cases |
| Rule about Mom, Dad or both parents | 4 / 6 (9,780) | 0 / 8 (1,544.5) | 1.5% | Strong lead |
| Length 34 s or less | 4 / 6 (9,780) | 0 / 8 (1,544.5) | 1.5% | The same 6 videos as the row above |
| Title quotes a well-known parent saying | 3 / 3 (13,138) | 1 / 11 (1,566) | 1.1% | Strong lead, overlaps with Mom and Dad |
| Title names Mom or Dad | 3 / 5 (6,422) | 1 / 9 (1,706) | 9.5% | Too small to conclude |
| Length under 30 s | 2 / 3 (6,422) | 2 / 11 (1,706) | 18% | Too small to conclude |
| Posted Sat, Sun or Mon | 4 / 9 (1,811) | 0 / 5 (1,514) | 22% | Too small; no parent video was posted Tue to Fri |
| Posted Sat or Sun | 3 / 6 (4,089) | 1 / 8 (1,544.5) | 24% | Too small |
| "In this world" vs "In this town" | world 2 / 4 (8,736) | town 2 / 10 (1,544.5) | 52% | No proven effect |
| Evening (6 to 8 PM) vs midday (11:45 AM to 1:41 PM) | evening 3 / 7 (1,706) | midday 1 / 7 (1,729) | 56% | No proven effect |
| First 7 uploads vs last 7 | 2 / 7 (1,756) | 2 / 7 (1,523) | 100% | No effect |
| #roblox in the title | 2 / 6 (1,731) | 2 / 8 (1,626) | 100% | No effect |
| 💀 in the title | 1 / 5 (1,523) | 3 / 9 (1,756) | 100% | No effect |
| Two-sentence title | 1 / 6 (1,467) | 3 / 8 (1,783.5) | 58% | No proven effect |
| Dollar amount in the title | 0 / 2 (1,319.5) | 4 / 12 (1,742.5) | 100% | Only 2 cases |
| Over 2 minutes long | 0 / 2 (1,530.5) | 4 / 12 (1,731) | 100% | Only 2 cases, but neither beat the usual band |

**By subject of the rule**
- Mom: 3 of 3 settled won: [24,476](https://www.youtube.com/shorts/ipebr0_QI5k), [15,661](https://www.youtube.com/shorts/DzCmnFBmEzY), [13,138](https://www.youtube.com/shorts/UT5sNKPXXlM). The fourth, [Permission slip](https://www.youtube.com/shorts/19NtcN36LIA), is too new to count (1,158 at 13 h).
- Dad: 1 of 2: [6,422](https://www.youtube.com/shorts/Y41cspTg3f4) and [1,411](https://www.youtube.com/shorts/nAheEfKmNK8). Both parents: 0 of 1, [1,756](https://www.youtube.com/shorts/9kUoXlhozX4).
- Siblings: 0 of 1, [1,811](https://www.youtube.com/shorts/Vkc0j8yVbl8). Money rule: 0 of 1, [1,307](https://www.youtube.com/shorts/a1J9_XSk2fY), the lowest settled video. One case each: no conclusion possible.
- Other (scary, rich kid, homework, pets, egg, rewind): 0 of 6, all 1,332 to 1,729. — [Shorts tab](https://www.youtube.com/@TheDeepEndx/shorts)

**Closest thing to a fair test**
- "Everything a dad says comes true" got [1,411](https://www.youtube.com/shorts/nAheEfKmNK8); "Everything a mom says comes true" got [13,138](https://www.youtube.com/shorts/UT5sNKPXXlM) two days later. That is 9.3 times more. Same town, almost the same length (28.3 s and 27.5 s), and both use the $5 request and the "made of money" joke. — [dadwords.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/dadwords.tsx), [madeofmoney.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/madeofmoney.tsx)
- They also differ in other ways: the Dad script is a chain of separate puns, while the Mom script follows one joke that keeps growing ($5, $50, bald Mom, tax man). Dad went out Sat 1:41 PM, Mom Mon 6:35 PM. — same two script files

**Posting time: same-day pairs point both ways**
- Sat Dec 12: evening won ([24,476](https://www.youtube.com/shorts/ipebr0_QI5k) vs [1,756](https://www.youtube.com/shorts/9kUoXlhozX4) at midday).
- Sun Dec 13: midday won ([15,661](https://www.youtube.com/shorts/DzCmnFBmEzY) vs [1,706](https://www.youtube.com/shorts/g8vajV0x1lI) in the evening).
- Mon Dec 14: no difference ([1,811](https://www.youtube.com/shorts/Vkc0j8yVbl8) midday, [1,523](https://www.youtube.com/shorts/hMc3C_5qohY) evening).

**Weekday (winners / settled videos, Eastern)**
- Sat 1/3, Sun 2/3, Mon 1/3, Tue no posts, Wed 0/1, Thu 0/2, Fri 0/2. — [Buffer export](file:///home/user/thedeepend-videos/research_notes/Channel%20views%20and%20best%20videos/buffer_metrics_2026-12-28.json)

**Upload order**
- Winners were uploads 4, 5, 13 and 14: two back-to-back pairs with seven under-2K videos between them. — [Shorts tab](https://www.youtube.com/@TheDeepEndx/shorts)

**Opening words**
- The two "In this world" winners are both Mom videos; the two "In this world" videos without Mom as the subject got 1,756 and 1,811. Two "In this town" videos also won. — [Shorts tab](https://www.youtube.com/@TheDeepEndx/shorts)

**A partial check on fresh data**
- On Dec 18 the recipe file already said family rules win, based on two hits. — [RECIPE.md](file:///home/user/thedeepend-videos/roblox-3d/RECIPE.md) (commit e01f1e4, 2026-12-18 19:47 UTC)
- The next three uploads followed that advice: 1,411, 6,422 and 13,138. That is 2 of 3 winners, against 2 of 11 before. — [Shorts tab](https://www.youtube.com/@TheDeepEndx/shorts)

### Inferences
- Best current formula, as a lead: a rule about Mom, built on a sentence every kid has heard her say, taken literally, in about 27 to 34 seconds.
- The winning ingredient is probably the familiar parent sentence, not the family setting alone. All 3 titles quoting one won. Family rules without one (bell, siblings, dad jokes) stayed at 1,400 to 1,800. Mom's words is the exception: it won without a quoted saying in the title.
- "The kid uses the rule for a plan" does not separate winners: the bell, dog and rewind stories have it too and stayed in the usual band.
- The 34-second line is fragile. Mom's words (33.8 s) and Midnight (34.3 s) are half a second apart. Do not read it as a real limit.
- Permission slip (Mom, 34.3 s) and tell-mom-first (Mom, 39.7 s, due Dec 29) are the first Mom videos over 34 s, so they start to separate subject from length. They also use the new Roblox look, which adds a second change.

### Gaps
- 14 settled videos with 4 winners is too small to prove any single cause. Voice, look, script quality and title style also changed between Dec 10 and Dec 27.
- Whether winners held viewers better or were swiped away less: Studio only.

## 4. Which videos have surprisingly high or low likes per 1,000 views?

### Takeaway
Mom's words is the stand-out: 24.1 likes per 1,000 views with the most views too, and 59% of all likes on the channel. Food at home is the opposite: second in views, last in likes (3.4 per 1,000). A high like rate alone does not predict views here.

### Cited Findings
Likes / views x 1,000, live counts from section 1. Channel overall: 1,003 / 76,510 = 13.1. Without Mom's words: 414 / 52,034 = 8.0.

| Video | Likes per 1,000 views | Likes | Views |
|---|---|---|---|
| [Mom's words](https://www.youtube.com/shorts/ipebr0_QI5k) | **24.1** | 589 | 24,476 |
| [Egg (141 s)](https://www.youtube.com/shorts/Pf45y0DrTFE) | 23.3 | 31 | 1,332 |
| [Rewind (137 s)](https://www.youtube.com/shorts/qxbvb-TsNwo) | 20.2 | 35 | 1,729 |
| [Siblings swap](https://www.youtube.com/shorts/Vkc0j8yVbl8) | 13.8 | 25 | 1,811 |
| [Dog snitches](https://www.youtube.com/shorts/hMc3C_5qohY) | 13.8 | 21 | 1,523 |
| [Richest kid](https://www.youtube.com/shorts/RYUm1aAntG8) | 13.4 | 21 | 1,566 |
| [Every word costs $1](https://www.youtube.com/shorts/a1J9_XSk2fY) | 12.2 | 16 | 1,307 |
| [Parents can't lie](https://www.youtube.com/shorts/9kUoXlhozX4) | 12.0 | 21 | 1,756 |
| [Midnight door](https://www.youtube.com/shorts/CK_2hQfT4qA) | 11.2 | 17 | 1,514 |
| [No homework](https://www.youtube.com/shorts/g8vajV0x1lI) | 9.4 | 16 | 1,706 |
| [Made of money](https://www.youtube.com/shorts/UT5sNKPXXlM) | 7.7 | 101 | 13,138 |
| [Permission slip (13 h)](https://www.youtube.com/shorts/19NtcN36LIA) | 6.9 | 8 | 1,158 |
| [Dad words](https://www.youtube.com/shorts/nAheEfKmNK8) | 6.4 | 9 | 1,411 |
| [When I was your age](https://www.youtube.com/shorts/Y41cspTg3f4) | 6.1 | 39 | 6,422 |
| [Food at home](https://www.youtube.com/shorts/DzCmnFBmEzY) | **3.4** | 54 | 15,661 |

- Mom's words has 589 / 1,003 = 58.7% of all likes and 8 of 19 comments (42.1%). — [Mom's words](https://www.youtube.com/shorts/ipebr0_QI5k)
- The other three winners together: 194 / 35,221 = 5.5 per 1,000. The 10 settled non-winners together: 212 / 15,655 = 13.5. — [Shorts tab](https://www.youtube.com/@TheDeepEndx/shorts)
- The two long videos together: 66 / 3,061 = 21.6 per 1,000. The eight short non-winners: 146 / 12,594 = 11.6. — [Egg](https://www.youtube.com/shorts/Pf45y0DrTFE), [Rewind](https://www.youtube.com/shorts/qxbvb-TsNwo)
- Rank correlation of views with like rate, 14 settled videos: -0.15, close to none. — computed from section 1 ([Shorts tab](https://www.youtube.com/@TheDeepEndx/shorts))
- YouTube counts a Shorts view each time the Short starts to play or replays, with no minimum watch time; the stricter "engaged views" number is in YouTube Analytics. — [YouTube Help](https://support.google.com/youtube/answer/10059070?hl=en) (read as a search result summary only; the page could not be opened from this machine)

### Inferences
- Possible reasons only, none provable from public data:
  - Food at home, Made of money and When I was your age: YouTube showed them far beyond the usual audience, and casual viewers like less often. Loops may also add replays, which count as views but not likes.
  - Mom's words: the story is about playing Roblox (Mom becomes "the richest player"), so it may suit Roblox fans, who like more. It is the only winner where Roblox is part of the plot.
  - Egg and Rewind: people who stay for a 2-minute story may be the most interested ones.
- With fewer than about 40 likes, these rates move a lot by luck (Dad words has only 9). The gap between Mom's words and Food at home is far too big to be luck.

### Gaps
- Like rate per engaged view, replays, and subscriber versus non-subscriber likes: Studio only.

## 5. Are any videos still gaining views?

### Takeaway
No settled video is growing in any way that matters: all 14 together gained 9 views in about 15.7 hours. The two oldest hits had stopped by Dec 18, within about 5 to 6 days of posting. Only the permission slip video is new, and it already reached 1,158 views in its first 13 hours.

### Cited Findings
Buffer count 2026-12-28 01:00:22 UTC against the live count 16:39 to 16:41 UTC.

| Video | Buffer 01:00 UTC | Live | Change |
|---|---|---|---|
| [Mom's words](https://www.youtube.com/shorts/ipebr0_QI5k) | 24,472 | 24,476 | +4 |
| [Food at home](https://www.youtube.com/shorts/DzCmnFBmEzY) | 15,659 | 15,661 | +2 |
| [Made of money](https://www.youtube.com/shorts/UT5sNKPXXlM) | 13,136 | 13,138 | +2 |
| [When I was your age](https://www.youtube.com/shorts/Y41cspTg3f4) | 6,421 | 6,422 | +1 |
| The other 10 settled videos | 15,655 | 15,655 | 0 each |
| **14 settled videos** | **75,343** | **75,352** | **+9** |
| [Permission slip](https://www.youtube.com/shorts/19NtcN36LIA) | not posted yet | 1,158 | new |

- Likes and comments on the 14 settled videos did not change between the two readings. — [Buffer export](file:///home/user/thedeepend-videos/research_notes/Channel%20views%20and%20best%20videos/buffer_metrics_2026-12-28.json); live links above
- An earlier reading, saved 2026-12-18 19:47 UTC: Mom's words 24,448 views and 591 likes; Food at home 15,647 views. — [RECIPE.md](file:///home/user/thedeepend-videos/roblox-3d/RECIPE.md) (commit e01f1e4)
- Since then, in 9.9 days, Mom's words gained 28 views and lost 2 likes, and Food at home gained 14 views. So 99.9% of their views came in the first 5.8 and 5.1 days. — [RECIPE.md](file:///home/user/thedeepend-videos/roblox-3d/RECIPE.md); [Mom's words](https://www.youtube.com/shorts/ipebr0_QI5k); [Food at home](https://www.youtube.com/shorts/DzCmnFBmEzY)
- Second reading, 16:43:14 to 16:43:38 UTC, of the permission slip and the top 4: every number unchanged. — same live links

### Inferences
- A Short here gets nearly all its views within its first week. Old videos do not build up views later.
- Permission slip, 1,158 at 13 hours, cannot be judged yet. It is close to the usual 1,300 to 1,800 band. Whether it passes about 1,900 in the next few days is the sign to watch.

### Gaps
- No hour-by-hour or day-by-day history exists for any video, so it is unknown on which day each hit took off or how the hits looked at 13 hours. YouTube Studio has this.
- Public counts can update late, so the 3.5 minutes between the two live readings says little on its own.
