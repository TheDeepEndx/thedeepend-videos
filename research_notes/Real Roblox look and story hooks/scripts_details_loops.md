# Scripts, details and loops for 30-40 second "In this town" Shorts

Researched 28 Dec 2026. **How to read the evidence.** Web pages other than YouTube and GitHub were blocked in this session, so every non-YouTube, non-GitHub source below was read through search extracts, not the full page. YouTube refused the video player and captions ("Sign in to confirm you're not a bot"), so **no Short was watched or transcribed by me**; view counts and titles come from YouTube search pages and link checks on 28 Dec 2026. Labels: **[Measured]** = counted from data; **[Vendor]** = a company or creator blog's own number or advice; **[Craft]** = teaching or opinion. "Our files" = the timing data inside `/home/user/thedeepend-videos/roblox-3d/src/stories/`.

## 1. Structure: how should a 30-40 second story be timed?

### Takeaway
Our own voice runs about 4 words a second, so 30 seconds needs roughly 115-130 words, or about 100 words plus 5-6 seconds of silent picture jokes. Put the rule in the first 3 seconds, a finished three-step ladder by about 40%, the hero's idea at 40-45%, the twist near 75%, and give every line (about 2 seconds) one new thing.

### Cited Findings

**Speed and length**
- [Measured, our files] 13 of our short stories run 3.2-4.6 words a second, median 3.99. The six newest have a median of about 4.1. Median time per line (one line = one shot) is about 2.1 s. — [our story files](file:///home/user/thedeepend-videos/roblox-3d/src/stories/)
- [Measured, our files] Our two 10x winners: "momwords" = 128 words, 33.7 s, 17 lines, 1.98 s per line; "fridge" = 132 words, 30.8 s, 16 lines, 1.93 s per line. Both have a median of 7 words per line. Views (24,448 and 15,647 against 1,300-1,800 for the rest) are from [RECIPE.md](file:///home/user/thedeepend-videos/roblox-3d/RECIPE.md).
- [Vendor-measured, 30 transcripts + 15 full video reads of "In this town/world" Shorts] Median 264 words a minute (4.4 words a second), median sentence 7 words, rule sentence 8-12 words heard within about 3 s, about 3 quoted lines read by the narrator. — [ViewGum skill](https://github.com/viewgum/in-this-town-story-skill). Another vendor's three originals ran at 226, 240 and 263 words a minute — [search extract, inthistown.io](https://inthistown.io/in-this-town-ai-voice).
- [Measured by me from a public transcript set] 57 Zack D. Films Shorts: median 36 s, 101 words, 2.7 words a second, 6 sentences of about 16 words. 44 of 57 contain "but". Only 1 of 57 ends on a question. — [transcript corpus](https://github.com/meris01/zackdfilms-creator). This is a different style (slow, long sentences) that also works at 35 s.

**Beats in the genre** (shares of runtime, ViewGum's measurement; seconds for 32 s are my scaling) — [beats.md](https://github.com/viewgum/in-this-town-story-skill/blob/main/skills/in-this-town-story/beats.md)

| Beat | Share | In 32 s |
|---|---|---|
| Rule | 0-3% (longer in a short cut) | 0-3 s |
| How it works, life under it | 3-16% | 3-5 s |
| "Me" and planted details | 9-33% | 4-10 s |
| Trouble | about 35% | ~11 s |
| Gets worse | 35-62% | 11-20 s |
| Idea | about 64% | ~20 s |
| Turn / twist | 64-80%, twist near 74% | 20-26 s |
| Payoff, new normal | 80-100% | 26-32 s |

- [Measured, our files] Our winners move **faster** than that genre pattern: the "So I came up with a plan" line starts at 41% (fridge) and 44% (momwords), after a complete three-step ladder. The last surprise (empty fridge) lands at 75%. — [our story files](file:///home/user/thedeepend-videos/roblox-3d/src/stories/)

**Shots and openings**
- [Vendor-measured, 8 videos per channel] A new shot every 2.5-3.5 s for explainer Shorts; Zack D. Films' top videos leave the first shot at 1.5 s against 2.0 s for the rest — [ReelPantry](https://www.reelpantry.com/guides/how-to-make-animated-explainer-videos-like-zack-d-films). **Conflicts with** a study of 46 animated Shorts with 60M+ views each: 43 of 46 have movement in the first second, but 16 of 18 explainers hold one unbroken shot for the first 6 s — [Clean Capture](https://cleancapture.co.uk/animated-shorts-hook-study). Shared point: **movement in second one matters more than an early cut.**
- [Vendor-measured] Median Shorts hook is 11 words (middle half 9-13), and asking a question gives no clear edge inside the same channels (10.8% vs 10.6%) — [OverseerOS, 1,178 Shorts](https://www.overseeros.com/blog/youtube-shorts-hooks-study).
- [Measured, one video only] YouTube's public "most replayed" curve on a 58 s "In this town" Short (719K views): replay intensity falls to 26% of its peak by 2.9 s, 9% by 7 s, 2% by 15 s, and under 0.5% from about 25 s, then rises slightly (about 0.2% to 1.1%) over the last 14 s. — [neck grows](https://www.youtube.com/watch?v=2B4sj2boGJc). It shows where replaying clusters, not true retention.

**Length**
- [Vendor-measured] 16,537 Shorts: 16-30 s had the highest pooled median views (36,970), but comparing videos inside the same channel put 121-180 s on top; the 30-40 s band is not reported — [OverseerOS](https://www.overseeros.com/blog/best-youtube-shorts-length). A quso.ai study of 108,138 Shorts was quoted in the same search with a peak at 11-20 s (original page not confirmed). Not settled.

### Inferences
- **A 75-100 word script is too short for 30 s in our voice.** 100 words = about 25 s. Either write 115-130 words, or keep 95-100 words and add 5-6 s of holds where only the picture tells the joke. Recommended: test the second. Silent holds give eyes time for the background details (section 4), and none of our scripts does this on purpose now.
- **Recommended beat sheet, 32 s, 13-16 shots:**

| Time | Beat | Rule for the line |
|---|---|---|
| 0-3 s | Rule | 9-13 words, normal voice, something already moving. The picture proves the rule before the sentence ends |
| 3-5 s | Local cost | 4-8 words: what it did to **my** house ("Ours is taller than the house.") |
| 5-13 s | Ladder, three steps | Same sentence shape, bigger result each time; step 3 breaks the pattern and hits "me" |
| 13-15 s | Idea | I use the rule on purpose |
| 15-21 s | It works too well | Biggest picture of the video (whole street or sky). Good place for the wide shot |
| 21-25 s | Twist | The rule turns on the person who used it most |
| 25-29 s | Button | 3-7 words, flat |
| 29-32 s | Loop line | Ends on something that makes "In this town" the natural next words |

- Something new every ~2 s; one bigger surprise every ~6-8 s (at about 5, 13, 21 and 27 s).

### Gaps
- No source gives measured retention for 30-40 s narrated story Shorts. Only our Studio curves can.
- I could not check shot counts in rival "In this town" Shorts because the videos would not play.

## 2. What makes absurd-rule comedy work?

### Takeaway
Treat the rule as the "game of the scene": one odd thing, played again and again with bigger consequences, never a second odd thing. Two similar steps then a break is the best-supported joke shape, and the strongest twist is the rule landing on whoever enforced it.

### Cited Findings
- [Craft] The game is one repeated pattern of unusual behaviour. Two questions drive it: "If this is true, what else is true?" (heighten) and "Why is it true?" (explore) — [Funny How](https://funnyhow.substack.com/p/heighten-and-explore), [Free Association](https://www.thefreeassociation.co.uk/blog/what-is-premise-based-improv).
- [Craft] Three ways to heighten: more surprising details, the character cares more, the wider world cares more — [Free Association](https://www.thefreeassociation.co.uk/blog/easy-ways-to-heighten-game).
- [Craft] Sketch guides ask for at least three plays of the game, with the third causing a real problem, a laugh about every 15 s, and the strongest move as the last line. End as soon as it is as absurd as it can get — [Chuffah](https://chuffah.substack.com/p/the-basics-1-sketch-and-game), [GOLD Comedy](https://goldcomedy.com/resources/how-to-write-a-comedy-sketch).
- [Measured, academic] The "repetition-break" plot (similar, similar, different) appears in about a third of folktales and story jokes in two corpora, and jokes with it were rated more interesting than without the repetition — [Loewenstein & Heath, Stanford GSB](https://www.gsb.stanford.edu/faculty-research/publications/repetition-break-plot-structure-cognitive-influence-selection).
- [Measured, academic, read second-hand] Vaid's joke studies: two repetitions before the punchline work best **when each one steps up in meaning**; if the repeats do not progress, three were funnier — [Association for Psychological Science](https://www.psychologicalscience.org/news/explaining-the-funny-then-not-funny-then-funny-again-joke.html).
- [Measured, contested] Dark humour works as a "benign violation": small mishaps are funnier when close to us, disasters when far away — [APS on McGraw 2012](https://www.psychologicalscience.org/news/releases/too-soon-too-late-psychological-distance-matters-when-it-comes-to-humor.html). A 2023 replication found milder violations amused people but found no distance effect — [Franchin et al.](https://eprints.whiterose.ac.uk/199553).
- [Vendor-measured, 15 Shorts read in full] The most common twists in this genre are a hidden kindness, a loophole in the rule's wording, and a role reversal. A twist must use something planted earlier — [twists.md](https://github.com/viewgum/in-this-town-story-skill/blob/main/skills/in-this-town-story/twists.md).

### Inferences: ten usable techniques (examples are ours)
1. **One lie, then honest logic.** Only the rule is impossible. Everyone reacts like it is paperwork. "She sued Monday. We don't have Mondays anymore."
2. **Ladder with a break.** Same shape twice, then change the target: kitchen, living room, "now we live in the garage."
3. **Climb by who cares, not only by size.** Me, my family, the school, the town, the news.
4. **Ask "who has a job because of this rule?"** The lid dealer, the slip inspector, the lawyer who is six. This makes background characters for free.
5. **Loophole in the exact words.** Write the rule so one word has a gap ("**their** mom", "**good** container").
6. **The rule turns on its maker.** Mom wins every case until Grandma testifies.
7. **Callback that changes meaning.** Plant a throwaway in line 2, explain it at 75%. Best tool for replays, because line 2 is now a different joke.
8. **Punch word last.** "He lives in the driveway," not "The driveway is where he lives."
9. **Exact, checkable numbers.** 40 socks x $50 = $2,000. Someone will count the socks.
10. **Under-react.** The bigger the disaster, the shorter the sentence. "Grandma has a name."
- **Hidden problem in our recent scripts:** six in a row use a parent saying taken literally, line 2 is often "My mom says it every/nine times a...", and Monday/Tuesday/Wednesday ladders repeat (dine, room). "Room" already used "Grandma outranks Mom". Rotate rule type, ladder type and twist type.

### Gaps
- No study tests rule-comedy on Shorts. All of this is craft plus lab evidence on jokes.

## 3. Loops: which techniques work, with real examples and data?

### Takeaway
A loop adds plays and watch time but is not what makes a video hit: our best video does not loop in words, and Zack D. Films usually just ends on a strong last fact. The loop that suits us best is an ending where a character is about to say, read or write the rule, so line 1 becomes the next thing said.

### Cited Findings

**What counts as a view**
- Since 31 March 2025 a Shorts view counts each time a Short starts to play **or replay**, with no minimum watch time. The older measure lives on as "engaged views" and still decides pay and Partner Program eligibility — [TechCrunch](https://techcrunch.com/2025/03/26/youtube-is-changing-how-youtube-shorts-views-are-counted), [YouTube Help](https://support.google.com/youtube/answer/10059070?hl=en). So a loop lifts public views directly but does not by itself lift engaged views.
- [Measured, 3 channels] Median Short keeps 54%, 68% and 82% viewed; many pass 100% because people let them loop — [Humble&Brag](https://humbleandbrag.com/blog/youtube-audience-retention-benchmarks). Third-party average across Shorts is about 73% — [gofaceless](https://www.gofaceless.ai/en/blog/youtube-shorts-retention-rate-benchmarks).
- [One creator's before/after, not a test] 96.8% to 187.1% viewed after adding loops — [vidIQ](https://vidiq.com/blog/post/double-youtube-watch-time-looping-shorts) (already in our Countryball report).
- [Vendor rules of thumb, not official] Under 100% viewed: fix the hook first; above 130%: reuse that ending — [FalconVid](https://falconvid.ai/blog/youtube-shorts-loop-ending). A 15%+ replay rate is also quoted without a source.
- [Creator] Alan Chikin Chow named "rewatch value" as the final part of a good Short, since Shorts repeat until you scroll — [MediaPost](https://www.mediapost.com/publications/article/384923/how-media-buyers-became-the-button-ending-to-a-m.html).
- [Counter-evidence, my reading of first and last sentences] In 57 Zack D. Films transcripts I found **no** ending whose words complete the first sentence. They stop dead on the last fact with no outro — [corpus](https://github.com/meris01/zackdfilms-creator).
- [Our files + RECIPE] momwords (24.4K, our best) ends on the moon and does not lead back in words; fridge (15.6K) loops perfectly, ending on the same phrase line 1 uses. All other YouTube Shorts were at 1,300-1,800 as of 18 Dec; I could not confirm which of those loop, so this is a hint, not proof. **Premise first, loop second.**

**Real examples** (views from YouTube search pages on 28 Dec 2026; mechanism from the cited source or the title, not from watching)

| # | Example | Views | Loop type |
|---|---|---|---|
| 1 | [Blown Veins, Zack D. Films](https://www.youtube.com/shorts/J9t9XfHG1lc) | 139M | Same camera: ends on the needle's point of view, which is where it starts ([fan wiki](https://zackdfilms.fandom.com/wiki/Blown_Veins_%F0%9F%98%9F_(explained))) |
| 2 | [Creepy Giant Bunny, Zack D. Films](https://www.youtube.com/shorts/KTMhAyNvTJU) | 54M | Listed as a "perfect loop" ([fan wiki](https://zackdfilms.fandom.com/wiki/Creepy_Giant_Bunny_EXPLAINED_%F0%9F%98%B1_(decomposing))); mechanism not described |
| 3 | [How The Drinking Bird Works](https://www.youtube.com/shorts/s6lVSCv9tho) | 17M | "Perfect loop" ([fan wiki](https://zackdfilms.fandom.com/wiki/How_The_Drinking_Bird_Works_%F0%9F%A4%94)); the subject itself is a repeating motion |
| 4 | [He Watched His Own Death (fiction)](https://www.youtube.com/shorts/Oh3aNv6cLHM) | 21M | Story loop in fiction ([fan wiki](https://zackdfilms.fandom.com/wiki/He_Watched_His_Own_Death_%F0%9F%98%A8_(fiction))) |
| 5 | [Among Us VICIOUS CYCLE, Jake Fellman](https://www.youtube.com/shorts/IvYEgqnXU1A) | 171M | Circular consequence (from title) |
| 6 | [DROPPED KNIFE LOOP, Jake Fellman](https://www.youtube.com/shorts/qWruM5oAP3I) | 24M | An object starts the chain again (from title) |
| 7 | [ARROW LOOP, Jake Fellman](https://www.youtube.com/shorts/yYG0CWlkjA8) | 10M | Same (from title) |
| 8 | [Dice Roll and Drop Perfect Loop, Neilster](https://www.youtube.com/shorts/SbI5EWTE4Uk) | 143M | Motion never stops across the cut |
| 9 | [Table Slide Perfect Loop, Cubical Cube](https://www.youtube.com/shorts/dVtZ3D-1PgM) | 24M | Object leaves and re-enters |
| 10 | [THE PERFECT LOOP DOES NOT EXI—, David Beck](https://www.youtube.com/shorts/lOPDr8C4z_A) | 46M | Visual loop; even the title stops mid-word |
| 11 | [Infinite Stairs ILLUSION, Max Design Pro](https://www.youtube.com/shorts/ztaDuiOcL0A) | 29M | Impossible space |
| 12 | [Minecraft ENDLESS STAIRCASE, GEVids](https://www.youtube.com/shorts/lP_hWQ1yiko) | 18M | Endless climb |
| 13 | [65 Seconds. Then We Start Again (Roblox)](https://www.youtube.com/shorts/6LgeFlKi6Is) | 225K in 7 days | The rule itself is a reset, in our exact genre |
| 14 | doobydobap's Korean food Short | not found | Sentence loop: ends on "when I was younger,", starts "I used to hate Korean food" ([Feisworld](https://www.feisworld.com/blog/how-to-script-and-loop-youtube-shorts)) |
| 15 | *If You Give a Mouse a Cookie* (book) | n/a | Circular consequence: each wish causes the next until the cookie returns ([ReadWriteThink](https://www.readwritethink.org/classroom-resources/lesson-plans/unwinding-circular-plot-prediction)) |

**Advice sources agree on** (all [Craft/Vendor])
- Write the last two seconds and first two seconds together, then the middle. Frame the first and last shots alike. Cut mid-movement, not on a settled frame. No goodbye or "subscribe" — search extracts from [virvid](https://virvid.ai/blog/looping-structure-shorts-retention-2026), [switchclip](https://www.switchclip.io/en/blog/shorts-seamless-loop-ending), [autoaishorts](https://www.autoaishorts.com/blog/shorts-ending-techniques). One adds: loop only if a second watch reveals something.

### Inferences: nine loop endings built for "In this town," (ours)

| Last line sets up... | Example last line | Why line 1 fits next |
|---|---|---|
| **Read a sign** | "So they gave us a new sign." | The narrator reads it |
| **A judge or teacher repeats it** | "He sighed, and read her the law again." | Line 1 is the law |
| **Writing lines in detention** | "Every morning, I write the rule on the board." | Line 1 is what he writes |
| **Someone asks why** | "The new kid asked what happened." | The whole video is the answer |
| **Someone at the door** | "She knocked. I told her the rule." | Line 1 is what he told her |
| **Recorded message** | "To hear this again, stay on the line." | It plays again |
| **It happens again** | "Then she saw a friend in the parking lot. Click." | The rule fires again |
| **Same phrase** | "...we have food at home." | Line 1 contains it |
| **New hero** | "Now it's my sister's problem." | Same rule, next victim |

- **Read-twice test:** read the last two lines, then lines 1-2, aloud with no pause. Fail it if (a) you need "anyway" or "so", (b) line 2 no longer makes sense, or (c) the last line sounds like The End.
- **Picture and sound checklist:** same camera spot, lens and time of day in the first and last shot; same character on the same side; **one thing changed** (Mom where the uncle was); character already moving at both ends; same small sound (door click, gavel, chalk) at frame 0 and in the last half second; music trimmed to a whole number of bars, no fade; last word ends 0.1-0.3 s before the cut; no end card.
- Change loop type daily. Nine types fill over a week and keep videos from feeling like one template.

### Gaps
- No controlled test shows loops raise reach. YouTube has not said they do.
- I could not confirm exact first and last lines of the Zack D. Films loops; the "perfect loop" labels are from fans.

## 4. Details: do background gags cause rewatches, and how many can people catch?

### Takeaway
No study proves that dense details cause replays or comments, but eye-tracking shows viewers all look at the same spot (faces, movement), so side gags are mostly missed on first watch. Use one detail everyone must catch and one or two hidden ones per shot, and keep signs to 2-3 words.

### Cited Findings
- [Measured, academic] In edited film most viewers look at the same place at the same time, mainly faces and moving or high-contrast things — [Loschky et al. 2015](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4659561/), [Smith review](https://ualresearchonline.arts.ac.uk/id/eprint/21175/2/afe9b368-f8ec-4ebd-aa20-72ec0aeb2855.pdf).
- [Measured, academic] Gaze stays quite similar on repeat viewings — [Wang et al. 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3273487). **This cuts against "they'll spot it next time"** unless something pushes them to look. Giving viewers a search task did move their eyes to the edges — [Hutson et al. 2017](https://link.springer.com/article/10.1186/s41235-017-0080-5).
- [Measured, academic] Only 33% of 40 viewers noticed that the main actor had been swapped for another person across a cut — [Levin & Simons 1997](https://link.springer.com/article/10.3758/BF03214339).
- [Measured, academic] People hold about 3-4 separate items in visual memory from a glance, more when objects belong to a sensible scene — [review, PMC3974584](https://pmc.ncbi.nlm.nih.gov/articles/PMC3974584).
- [Industry standard] Many Netflix subtitle guides use up to 17 characters a second for adults and 13 for children — [e.g. Slovak guide](https://backlothelp.netflix.com/hc/en-us/articles/115002812588-Slovak-Timed-Text-Style-Guide). The English figure was not confirmed.
- [Measured, academic] Viewers spent 55-68% of a subtitle's screen time looking at it in one study — [PMC6007935](https://pmc.ncbi.nlm.nih.gov/articles/PMC6007935). Our big centre captions therefore compete with background jokes.
- [Reported by the makers] Bluey's background artists hid "long dogs" first as a joke for the crew; adult fans built groups and a wiki listing every one, and the lead artist says some hidden items are still unfound — [Mother.ly quoting ABC Australia](https://www.mother.ly/entertainment/bluey-easter-eggs), [Bluey Wiki](https://blueypedia.fandom.com/wiki/Long_Dog_Easter_Egg). Best real proof that **one recurring hidden thing** starts a hunt.
- [Reported] Simpsons fans were freeze-framing tapes for background jokes in the early 1990s — [AOL](https://www.aol.com/entertainment/simpsons-embraced-fervent-fan-035721156.html). Gravity Falls hid codes, and fans even "found" ones that were never there — [Inverse](https://www.inverse.com/entertainment/gravity-falls-season-3-video-game-alex-hirsch-interview).
- [Vendor-measured] Normal comment rate is tiny: median 0.052% of views, top quarter from 0.143%, across 16,063 Shorts — [OverseerOS](https://www.overseeros.com/blog/good-comment-to-view-ratio-youtube-shorts). A 1,500-view Short should expect about one comment; two or three is already top-quarter.

### Inferences: the detail budget
- **Per 2-second shot: 1 + 1 + 1.** One main action beside the face; one readable prop (2-3 words, 15 characters or fewer, on screen at least 1 second); one hidden gag at the edge that nothing depends on. More is unseen work. Rule of thumb built from the reading-speed and memory numbers above, not a tested limit.
- **Never make the plot depend on a side detail.** The voice says anything essential.
- **Do not repeat the voice.** If he says "two thousand dollars", the receipt shows the joke: SOCK (L) $50 / SOCK (R) $50 / SMELL FEE $9.
- **Clear the centre.** Signs go in the upper third or beside the face, away from captions and the app buttons at right and bottom.
- **Give a reason to look again.** The twist should make viewers doubt something seen in the first 5 seconds. That is the "search task".
- **One creature or object hidden in every video, never mentioned** (suggestion: the rooster from script C). Do not point it out; let the first commenter claim it. After about ten videos, reply "you missed one".
- **Town residents who return:** the uncle in the driveway, the 6-year-old lawyer with a crayon briefcase, the 70-year-old mayor and his mom, the eighth grader selling things from his coat, the tired judge.
- **Detail bank:** receipts with a silly fee; price tags crossed out twice; "Days since ___: 0" boards; mom's phone contact names; chats left on read; school posters selling the rule as good; a line in the queue who has aged; a framed photo changing between shots; the same item at a higher price in each shot; a "LOST" poster for something lost in the last video.

### Gaps
- No Shorts-specific data links details to replays or comments. Test: same script style, five videos with the hidden rooster and five without, compare comments per 1,000 views.

## 5. Narration, dialogue and endings that get comments

### Takeaway
Use a kid's "I", rule in present tense, story in past tense, sentences near 7 words, one picture each, and no emotion in the voice. For comments, end on something people can argue about, count or check, not on a question.

### Cited Findings
- [Vendor-measured] The genre standard: a kid says "I"; rule in the present, story in the past; words a ten-year-old uses; people are roles (the baker, my teacher) with one name at most; about three quoted lines, all read by the narrator; the last line restates the rule with one thing changed — [ViewGum SKILL.md](https://github.com/viewgum/in-this-town-story-skill/blob/main/skills/in-this-town-story/SKILL.md).
- [Measured, academic, mixed] First-person text stories scored higher for immersion and imagery than third-person in one study — [Frontiers 2018](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2018.01889/pdf), and first person raised a feeling of the narrator's presence in another (N = 503) — [NTU](https://www3.ntu.edu.sg/home/nuri.kim/mp.pdf). Others found no difference — [Frontiers 2020](https://www.frontiersin.org/articles/10.3389/fcomm.2020.611935/epub). None tested short video.
- [Measured by me] Only 1 of 57 Zack D. Films scripts ends on a question — [corpus](https://github.com/meris01/zackdfilms-creator). One famous exception, his Pinocchio paradox Short, asks viewers and never answers — [fan wiki](https://zackdfilms.fandom.com/wiki/The_Pinocchio_Nose_Paradox_%F0%9F%A4%A5_(explained)).
- [Real title] A recent genre hit cuts its own title off: "In This Town, It's Illegal to Finish a…", 975K views in 8 days — [link](https://www.youtube.com/shorts/88lMbuy7IGY). One example, not proof.

### Inferences
- **Sentence music:** two or three lines of 7-10 words, then one of 1-3. Our winners do this ("It stayed.", "Boom.").
- **Dialogue inside narration:** at most 3 spoken bits, 2-5 words each, always after "said" or "yelled", said flat. Put the same words in a chat bubble for the character so the voice can stay calm.
- **Deadpan by contrast:** calm voice, huge picture. If the voice is excited, the picture has nothing to add.
- **Endings that start comments:** an unfair result people take sides on (Is Mom guilty?); a sum they can check; a loophole they can suggest ("why didn't he just..."); a line they can tag a parent in. Put the question in the pinned comment or description, not in the voice, because a spoken question breaks the loop.

### Gaps
- No data on dialogue vs narration, or on ending type vs comments, for Shorts.

## 6. What makes scripts feel "AI-made", and how to avoid it

### Takeaway
The biggest risk is sameness, not grammar. The "In this town" niche is now so crowded that nearly every common parent saying already has several videos, so search the rule before writing and win on specific details, not the premise.

### Cited Findings
- [Measured by me on YouTube search, 28 Dec 2026] First results for ideas I first drafted: "leave the door open / Dad heats the whole neighborhood" was [already up one day earlier](https://www.youtube.com/shorts/vyhPM9SsL6g); "we're leaving" but Mom keeps talking, [19 hours earlier](https://www.youtube.com/shorts/-RKhuNRWE5A); "my uncle is 46 and still at the kids' table", [2 weeks earlier](https://www.youtube.com/watch?v=K7_Tnicchso); "because I said so" has at least six versions ([one](https://www.youtube.com/shorts/kJvnMW5Jb6w)); "everything Mom says comes true" has new copies within the last day ([one](https://www.youtube.com/shorts/OOYxy9vCCgk)). Most of these sit at 1,000-15,000 views.
- YouTube's monetization page calls content inauthentic if it "looks like it's made with a template with little to no variation across videos" — [YouTube Help](https://support.google.com/youtube/answer/1311392?hl=en). 2025 coverage gave channels uploading narrated stories "with only superficial differences" as an example (read in a search extract; likely source [TechCrunch 2025](https://techcrunch.com/2025/07/09/youtube-prepares-crackdown-on-mass-produced-and-repetitive-videos-as-concern-over-ai-slop-grows), exact page not confirmed). A July 2026 update lists generic, repetitive or template-based content as one of three problem groups — [TechCrunch 2026](https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/). **This is a real risk for a one-a-day, same-opener format.**
- [Vendor opinion] Listed AI tells: "It's not X, it's Y", strings of fragments, colons everywhere, empty emphasis words, summary endings, "let's dive in" — [Fyre Interactive](https://fyreinteractive.co/blog/8-more-ai-slop-patterns/). Fragments are also normal comic timing and are in our winners, so ration them rather than ban them.
- [Vendor] Genre endings to avoid: a dream, a stranger with the answer, a power nobody mentioned, a moral, "that's when I learned", "part two", an ask to follow — [ViewGum](https://github.com/viewgum/in-this-town-story-skill).

### Inferences: mistakes and fixes

| Sounds generic | Do this |
|---|---|
| "Everyone was shocked." | Show one person's odd reaction ("Mom has not spoken since.") |
| "Chaos broke out across town." | One exact picture: "A steakhouse moved into my bedroom." |
| Round or random numbers | Numbers that add up on screen |
| Three examples of the same size | Each one changes who is hurt |
| "So I came up with a plan." every time | Go straight to the act: "So I called one witness." |
| Hero solves it with a new power | Hero uses a word from line 1 |
| Moral or feelings at the end | A flat fact, then the loop line |
| Weekday ladder every video | Rotate: weekdays, prices, rooms, relatives, ages, jobs |
| Perfect logic, no odd choice | One detail only a real person would add ("Wrong size.") |

- **Before recording, 7 checks:** (1) search the rule on YouTube and drop it if the same joke is on page one; (2) could any line fit another video? cut it; (3) every line is drawable; (4) step 3 breaks the pattern; (5) the twist uses something from the first 6 seconds; (6) read-twice test; (7) opener, ladder, twist and loop type differ from the last three uploads.

### Gaps
- No audience data on which phrases viewers read as AI; the lists are bloggers' opinions.

## 7. Three complete example scripts (OUR OWN ORIGINAL IDEAS)

### Takeaway
**These are our own ideas, not taken from any video.** Each is 97-99 words, under 750 characters, with no quotation marks, about 25 s of voice plus about 6 s of picture-only holds, so 29-31 s. Suggested order: A, then B, then C, with other story shapes in between.

### Cited Findings
- Originality check on YouTube search, first page, 28 Dec 2026: no matching Roblox story for the permission-slip rule (A) or the lost lid (B). For C, the phrase "because I said so" is crowded ([example](https://www.youtube.com/shorts/kJvnMW5Jb6w)) but I saw no version with a court. First page only; check again before recording.
- Timings use 4.0 words a second (median of [our story files](file:///home/user/thedeepend-videos/roblox-3d/src/stories/)) plus the holds shown. Real timings come from the voice take.

### Inferences

#### Script A. The Permission Slip (OUR IDEA) - 97 words, 537 characters, ~29.5 s
Test title: *I Signed Everybody's Permission Slip. Grandma Has A NAME.* Loop: detention lines. Twist: caught by one dumb detail.

> In this town, nobody goes anywhere without a signed permission slip.
> From their mom. Everybody.
> Dad missed work for a week. Grandma was on a cruise.
> The bus driver is grounded, so there's no bus.
> The mayor is seventy. His mom still says maybe.
> So I learned my mom's signature. Then everybody's mom's.
> Five dollars a slip.
> By Friday, I had nine thousand dollars.
> Even the burglars had slips.
> Then Mom bought one. I signed it, Grandma.
> Grandma has a name.
> Now I have detention until I'm forty.
> Every morning, I write the rule on the board.

| Time | Shot | On-screen detail (H = hidden) |
|---|---|---|
| 0-2.8 | Classroom. Durt's hand already writing on the board, camera pulls back to his face | Board: SIGNED SLIP. H: tally marks cover the wall |
| 2.8-4.0 | Low angle: front door with a slip scanner, red light | Screen: MOM? NO. H: the dog has a slip |
| 4.0-7.1 | Dad in a suit and tie, sitting on the porch step | Phone: 9 calls to MOM (CRUISE). H: a week of newspapers |
| 7.1-9.6 | School bus parked in a bedroom, driver on a tiny bed, arms crossed | Poster: GROUNDED. H: a line of kids at the window |
| 9.6-12.5 | Mayor at a big desk, his tiny mother behind him with her glasses on. Hold | Slip box ticked: MAYBE. H: his lunchbox has his name on it |
| 12.5-15.1 | Under a school desk: Durt practising signatures by torch | Sheet: 40 different MOMs. H: a rooster in the vent |
| 15.1-16.3 | Lemonade-style stand in the hallway | Sign: SLIPS $5. H: MOM'S NAME +$1 |
| 16.3-18.6 | **Wide shot of the whole town**, streets jammed, everybody out | Counter runs to $9,000. H: Dad sprinting to work |
| 18.6-20.5 | Two burglars at a window politely show slips to a cop, who nods. Hold | Slip: BACK BY 10. H: one has a packed lunch |
| 20.5-23.3 | Mom at the stand in sunglasses; Durt signs without looking up | Slip: signed GRANDMA |
| 23.3-25.1 | Extreme close-up on the slip, then Mom's glasses come down. Silence | H: Grandma's photo behind her with a real name plate |
| 25.1-27.3 | Classroom clock and calendar flipping years | Detention slip: UNTIL 40 |
| 27.3-29.5 | **Same camera as shot 1.** The mayor is at the next desk. Chalk touches the board | Chalk squeak at the end matches the squeak at frame 0 |

**Read twice:** "Every morning, I write the rule on the board. / In this town, nobody goes anywhere without a signed permission slip. / From their mom. Everybody." On replay, line 1 is the thing he is writing. **Comment bait:** what is Grandma's name? (It is on the plate at 23 s.) Prompt: "What would your slip say?"

#### Script B. The Good Container (OUR IDEA) - 99 words, 517 characters, ~30 s
Test title: *My Uncle Lost ONE Lid. He Lives In The Driveway.* Loop: someone at the door. Twist: line 2 was a lie for thirty years.

> In this town, you can't come home without your mom's good container.
> My uncle lost one in ninety four. He lives in the driveway.
> I took leftovers to school. By lunch, the lid was gone.
> The lost and found wanted two hundred dollars.
> An eighth grader sold me one for five hundred. Wrong size.
> I went to the source. Grandma.
> A whole drawer of lids. None fit anything.
> At the bottom was the one from ninety four.
> It had Mom's name.
> Now my uncle has Mom's room.
> Mom lives in the driveway.
> She knocked. I told her the rule.

| Time | Shot | On-screen detail (H = hidden) |
|---|---|---|
| 0-3.2 | From the driveway: Durt's face in the front-door window, a container scanner blinking | Doormat: LID FIRST. H: a camp bed at the edge |
| 3.2-6.7 | Swing left: uncle in a bathrobe brushing his teeth beside a mailbox and a tent. Hold on his wave | His mailbox: DRIVEWAY 1. H: 30 birthday cards, all from Mom |
| 6.7-9.8 | School lunch table, Durt lifts the container, no lid, freeze | Lunch lady points at the poster CHECK YOUR LID |
| 9.8-12.1 | Lost-and-found counter like a pawn shop | Tag: LID $200. H: also for sale, ONE SHOE $80 |
| 12.1-15.3 | Behind the gym: an eighth grader opens his coat, lids lined up like watches. The lid slides off | Receipt: NO REFUNDS $500 |
| 15.3-17.3 | Low, grand shot of Grandma's kitchen, one drawer glowing | H: butter tub marked NOT BUTTER |
| 17.3-19.9 | Drawer bursts open, lids flood the floor, Durt up to his knees | H: the rooster wearing one as a hat |
| 19.9-22.8 | His hand pulls up one dusty lid | Sticker: 1994 |
| 22.8-24.8 | Extreme close-up. He turns it over. Silence. Slow zoom on Durt | Sticker: LENT TO: MOM |
| 24.8-26.6 | Uncle in a king bed, robe, breakfast tray | H: his toothbrush in a gold cup |
| 26.6-28.5 | **Wide shot of house and street**: Mom brushing her teeth in the driveway | Her mailbox: DRIVEWAY 2 |
| 28.5-30.3 | **Same camera as shot 1**, Mom's hand knocks, Durt leans to the glass | Knock at the end matches one soft knock at frame 0 |

**Read twice:** "She knocked. I told her the rule. / In this town, you can't come home without your mom's good container. / My uncle lost one in ninety four." On the second watch line 2 is no longer true, and the birthday cards from Mom become her guilt. This is the strongest replay reason of the three. **Prompt:** "What's in your mom's lid drawer?" Do not use a container brand name. **Caution:** two recent stories (Room and Dine) also end with Mom sleeping somewhere silly, so space this one out too.

#### Script C. Because I Said So (OUR IDEA) - 98 words, 523 characters, ~31 s
Test title: *My Mom Sued Me Over My Bedroom. So I Called GRANDMA.* Loop: the judge repeats the law. Twist: the rule turns on its best user.

> In this town, because I said so holds up in court.
> My mom has never lost a case.
> She sued the neighbor's rooster. Three hundred dollars.
> She sued Monday. We don't have Mondays anymore.
> Then she sued me, for my bedroom.
> Fifty dollars a sock.
> I owed two thousand dollars.
> My lawyer was six. She ate the evidence.
> So I called one witness.
> Grandma.
> She said Mom's room was worse.
> Mom yelled, prove it.
> Grandma said, because I said so.
> Mom is grounded until March.
> She asked the judge why.
> He sighed, and read her the law again.

| Time | Shot | On-screen detail (H = hidden) |
|---|---|---|
| 0-3.0 | Judge's bench, gavel already falling, judge reading from a huge book | Caption BECAUSE I SAID SO in one colour. H: the book has one page |
| 3.0-4.8 | Mom in sunglasses walks down the court steps | Banner: MOM 212, EVERYONE 0 |
| 4.8-7.2 | A rooster in the dock, tiny tie | Fine: $300, TOO LOUD |
| 7.2-9.8 | Two workers carry the word MONDAY off a giant calendar. Hold | H: Sunday looks nervous |
| 9.8-11.5 | Durt in bed gets handed papers through the window | Papers: MOM vs DURT |
| 11.5-12.8 | Extreme close-up: one sock in an evidence bag | Tag: $50 |
| 12.8-14.5 | Wide of the courtroom floor: exactly **40 socks** laid out | Counter: $2,000. H: one is Dad's |
| 14.5-17.3 | His sister in an oversized suit, chocolate on her face. Hold | Empty bag: EXHIBIT B. H: crayon briefcase |
| 17.3-18.9 | Durt stands up slowly | Mom stops smiling |
| 18.9-20.2 | Doors swing open, light, slippers. Hold | Everyone else sits up straight |
| 20.2-21.7 | Grandma, tiny, in the witness chair | H: she brought her own cushion |
| 21.7-23.2 | Mom on her feet, pointing | |
| 23.2-25.6 | Grandma leans into the microphone, very calm. Silence after | Banner flips: MOM 212, GRANDMA 1 |
| 25.6-27.2 | Mom in her old childhood bedroom, arms crossed | Door sign: GROUNDED. H: 40 socks of her own |
| 27.2-28.8 | Mom back at the bench, small | |
| 28.8-30.8 | **Same camera as shot 1.** Judge sighs, lifts the book, raises the gavel | Cut before it lands; frame 0 is the hit |

**Read twice:** "She asked the judge why. He sighed, and read her the law again. / In this town, because I said so holds up in court. / My mom has never lost a case." Line 2 is now a joke, because we just saw her lose. **Comment bait:** the sock sum, and the sock that is Dad's. **Caution:** our "Room" story used Grandma outranking Mom, so leave a gap of a week or more.

### Gaps
- None of the three is tested. A is the safest first choice because its ending is least like our recent videos; B has the strongest replay reason. Compare "average percentage viewed", engaged views and comments per 1,000 views against the last five Shorts.
