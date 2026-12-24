# YouTube Shorts retention mechanics and the swipe-away decision (late 2026)

> **Method note (read first):** This session's network blocked direct page fetches (support.google.com and bytecap.io failed to resolve, so I stopped fetching). Every finding below comes from **web-search result snippets and summaries**, not from reading the full pages. Treat exact wording and numbers as "reported by" the linked page. Each claim is labelled:
> - **[OFFICIAL]**: YouTube's own help page, blog or staff
> - **[MEASURED]**: a dataset with a stated sample size (often a vendor's own data, not independently checked)
> - **[FOLKLORE]**: creator or vendor rule of thumb with no data shown
> - **[TRANSFER]**: TikTok/Meta evidence that probably carries over to Shorts
>
> Older sources are flagged with their year.

## 1. How "viewed vs swiped away" works, benchmarks, and its link to APV and loops

### Takeaway
"Viewed vs swiped away" (labelled "How many chose to view" in Studio) is the share of Shorts-feed impressions where the viewer stayed rather than swiping. YouTube publishes **no official benchmark** for it. Creator data puts "good" at roughly 70%+ and "average" near 50-60%. Since 31 Mar 2025, every start or replay counts as a public Shorts view, and the old thresholded metric survives as "Engaged views". Since 24 Aug 2026, long-form views are counted from the first frame too. So loops push the public view count up, but monetisation still runs on engaged views.

### Cited Findings
- [OFFICIAL] YouTube's help documentation defines the metric as the percentage of times viewers viewed your Shorts versus swiped away. It sits in the content-performance section of Studio. — [YouTube Help: Understand your content performance](https://support.google.com/youtube/answer/12220281)
- [OFFICIAL] Studio's "How many chose to view" shows the share of feed impressions where people watched instead of swiping away. — summarised in [ContentMatch](https://contentmatch.io/youtube-shorts-algorithm-viewed-vs-swiped-ratio-2026/); [vidIQ 2026 Shorts algorithm guide](https://vidiq.com/blog/post/youtube-shorts-algorithm/)
- [OFFICIAL] No official benchmarks: one guide says YouTube publishes none for viewed vs swiped away, retention or any other Shorts metric, and that any table of targets comes from creator-reported data. It also says benchmarks vary by topic, audience, Short length, traffic mix, channel familiarity, language and geography, so you should compare against your own similar Shorts. — [ByteCap Shorts retention benchmarks](https://www.bytecap.io/research/youtube-shorts-retention-benchmarks); [1of10](https://1of10.com/blog/youtube-shorts-analytics/)
- [FOLKLORE] Third-party targets conflict:
  - Aim for 75-80% viewed (20-25% swiped).
  - 70-79% is "solid" and 80%+ is "strong".
  - "~85% = viral" (no source given).
  - 70%+ is viral territory and 50/50 is average.
  - 70%+ is "required for algorithmic expansion".
  - 80%+ in the first 1-3 s (attributed to vidIQ).

  — [ContentStudio](https://contentstudio.io/blog/youtube-shorts-analytics-guide); [Subscribr](https://subscribr.ai/youtube-strategy/youtube-shorts-analytics-metrics-viral); [ContentMatch](https://contentmatch.io/youtube-shorts-algorithm-viewed-vs-swiped-ratio-2026/); [Gyre](https://gyre.pro/blog/understanding-the-youtube-shorts-algorithm-a--guide)
- [MEASURED, 2023] Paddy Galloway and Chris Gileta studied 33 channels across niches, 5,400 Shorts and ~3.3B views. Their best-performing Shorts reportedly had **70-90% viewed vs swiped away**. Secondary write-ups report the figure; I couldn't check the original chart. — [Digital Information World (Apr 2023)](https://www.digitalinformationworld.com/2023/04/paddy-galloway-decoded-youtube-shorts.html); [Thread reader of Galloway thread](https://threadreaderapp.com/thread/1646898356419981315.html)
- Real-world small-channel baseline: a creator's public test plan records a channel baseline of **23.2% "stayed"** over 28 days. This shows small or new channels can sit far below the 70% folklore targets. — [GitHub issue: retention test, first 1.5 s](https://github.com/6d28nf7wz9-web/fitness-shorts-bot/issues/86)
- [OFFICIAL] View counting changes:
  - **From 31 Mar 2025:** Shorts views count every time a Short starts to play or replays, with no minimum watch time. The old metric was kept and renamed **"Engaged views"**. YPP eligibility and Shorts revenue sharing still use engaged views. — [YouTube Help: How engagement metrics are counted](https://support.google.com/youtube/answer/2991785); [Get started creating Shorts](https://support.google.com/youtube/answer/10059070)
  - **From 24 Aug 2026:** views across YouTube count from the first frame, not just Shorts. An engaged view is defined as "clicking to watch or watching past the initial seconds". YPP earnings use engaged views and engaged watch hours; eligibility uses qualified views and qualified watch hours. — [YouTube Blog: Engaged views explained](https://blog.youtube/inside-youtube/engaged-views-youtube-explained/); [TechCrunch, 17 Aug 2026](https://techcrunch.com/2026/08/17/youtube-will-now-count-a-view-as-soon-as-a-video-starts-playing/?type=News); [vidIQ view-count update](https://vidiq.com/blog/post/youtube-view-count-update/)
  - Reported effective dates differ slightly: 24 Aug in most outlets, 27 Aug in a Studio tooltip. — [PetaPixel, Nov 2026](https://petapixel.com/2026/11/25/youtube-is-suddenly-obsessed-with-views/)
- APV above 100%: if a viewer doesn't swipe, the Short replays, so average view duration can exceed the length. For example, a 10 s Short averaging 12 s gives 120% APV. — [vidIQ looping guide](https://vidiq.com/blog/post/double-youtube-watch-time-looping-shorts); [Faceless.so](https://faceless.so/blog/youtube-shorts-analytics-a-complete-guide)
- [FOLKLORE] Over 70% completion/APV is "excellent". — [ContentMatch](https://contentmatch.io/youtube-shorts-algorithm-viewed-vs-swiped-ratio-2026/)
- [MEASURED, vendor] OpusClip suggests intro retention (share who get past 3 s) above 70%, and completion above 60% for Shorts under 30 s. — [OpusClip: Ideal Shorts length & format](https://www.opus.pro/blog/ideal-youtube-shorts-length-format-retention)

### Inferences
- "Viewed vs swiped" is the gate. APV and loops are what happens after it. A Short with 80% viewed but weak APV probably earns a good first test and then stalls. A Short with 40% viewed rarely gets a second test, however good its middle is.
- Since 2025 the public view count includes replays. A rising view count on a looping Short therefore doesn't prove more *people* watched; check engaged views and unique viewers.
- Benchmark against the channel's own recent Shorts, not the 70% folklore. A channel at ~25-50% "viewed" should treat any +10-point move as a real win.

### Gaps
- I couldn't read the full current help-page text to confirm the exact Studio label ("Viewed vs swiped away" vs "How many chose to view") as of Dec 2026.
- No official statement on whether YouTube's ranking uses the *same* swipe measure Studio shows.
- No independent large-sample distribution of "viewed %" across channels; all benchmark tables are creator-reported.

## 2. What YouTube itself says drives Shorts distribution (2023-2026)

### Takeaway
YouTube's official line hasn't changed: the Shorts feed starts playing your video and learns from whether people **watch or swipe away**. It tests Shorts on a "seed audience" and expands if they respond. It optimises for viewer satisfaction, not a single metric. I found no 2025-2026 official document with new Shorts-specific ranking weights. Most "2026 algorithm" claims are secondary.

### Cited Findings
- [OFFICIAL, Apr 2024] YouTube Liaison Rene Ritchie: in the Shorts feed you have to start playing the actual video (views) and see whether someone watches (retention) or leaves (swipes away). This differs from browse/home, where the thumbnail earns the click. — [Rene's Top Five, YouTube Blog](https://blog.youtube/creator-and-artist-stories/renes-top-five-march-4-2024/) (the search summary attributes it to the April 2024 edition)
- [OFFICIAL, 2023 – older] Shorts product lead Todd Sherman:
  - Focus on the audience, not the algorithm.
  - Shorts often get a few hundred or thousand views and then plateau while the system looks for an audience. A separate part of the system searches for a "seed audience" likely to enjoy the video.
  - Hashtags are optional and posting time is not a major factor.

  — [TechCrunch, Aug 2023](https://techcrunch.com/2023/08/25/youtube-demystifies-the-shorts-algorithm-views-and-answers-other-creator-questions/); [Search Engine Journal](https://searchenginejournal.com/youtube-explains-how-shorts-algorithm-works/494953)
- [OFFICIAL, 2024] Ritchie posted a series of Shorts answering creators' growth questions, e.g. "What's the secret to pleasing the algorithm?" His answer is the audience. — [Tubefilter, Aug 2024](https://www.tubefilter.com/2024/08/26/rene-ritchie-shorts-creator-faqs/)
- [OFFICIAL, secondhand quote] Ritchie on Shorts length: "As long as it needs to be, but no longer. As short as it can be, but no shorter." — quoted by [Virvid](https://virvid.ai/blog/how-to-get-views-youtube-shorts-2026-algorithm-secrets) (not checked against the original)
- [OFFICIAL, May 2025] YouTube says it built separate recommendation systems for each format and has seen no evidence that Shorts hurt long-form performance. — reported via [vidIQ Shorts algorithm guide](https://vidiq.com/blog/post/youtube-shorts-algorithm/) search summary
- [SECONDARY] Commonly listed satisfaction inputs:
  - watch history, likes, "Not interested", "Don't recommend channel", satisfaction surveys
  - swipe-vs-watch in the first 1-3 s, replay rate, shares (vidIQ-attributed)

  These are consistent across guides but not tied to a YouTube primary source. — [Buffer 2026 algorithm guide](https://buffer.com/youtube-algorithm/); [Gyre](https://gyre.pro/blog/understanding-the-youtube-shorts-algorithm-a--guide)
- [UNVERIFIED, 2026] AIR Media-Tech's timeline says YouTube updated recommendations on ~1 Oct 2026 to give **original** Shorts more reach. AIR calls it "confirmed by YouTube", but I couldn't confirm it against a YouTube source. — [AIR Media-Tech 2026 month-by-month](https://air.io/en/trending/youtube-algorithm-in-2026-month-by-month-changes-that-affect-your-views)

### Inferences
- The thumbnail and title do almost nothing in the Shorts feed. The **first frame and first second act as the thumbnail**, so packaging work has to move into the opening.
- A plateau after a few hundred or thousand views is the system failing to find a seed audience that stays. Better openings and clearer topic signals are the official remedy, not reposting or hashtag tweaks.

### Gaps
- No Creator Insider video or official 2025-2026 blog post giving Shorts-specific ranking signals was found in search results.
- I couldn't verify the "originality boost" claim (Oct 2026).

## 3. The first frame and first second: what works and what kills retention

### Takeaway
All sources agree the decision happens in roughly the first 1-3 seconds. Vendor data claims about half of all drop-offs happen inside 3 s. Tactics that are well supported but mostly not split-tested:
- start mid-action with motion in frame 1
- state the premise or payoff immediately, in voice and on-screen text
- no logos, intros or greetings
- sound from frame 0, which TikTok's own research supports

There is no published controlled YouTube test of individual first-frame tactics (text overlay vs none, zoom vs static).

### Cited Findings
- [MEASURED, vendor] OpusClip says **50-60% of viewers who drop off do so within the first 3 seconds**, based on its own data from "thousands of Shorts". This is internal analysis, not an external study. — [OpusClip](https://www.opus.pro/blog/ideal-youtube-shorts-length-format-retention); critique in [QuickReel](https://quickreel.io/blog/clip-hook-length-data)
- [MEASURED, 2023] Galloway's 5,400-Shorts study: "the first second decides whether it will be swiped away or watched", so make the first second "really punchy". — [Digital Information World](https://www.digitalinformationworld.com/2023/04/paddy-galloway-decoded-youtube-shorts.html); [Thread reader](https://threadreaderapp.com/thread/1646898356419981315.html)
- [MEASURED, vendor] Zebracat (2025): Shorts with an immediate hook in the first 2 seconds retain **19% more viewers** than slow starts. This is a correlation, not a split test. QuickReel flags Zebracat's other "+65%" figure as used inconsistently and trusts only the 19%. — [JMLTech citing Zebracat](https://www.jmltechstudios.com/blog/why-first-3-seconds-decide-your-video); [QuickReel](https://quickreel.io/blog/clip-hook-length-data); [Virvid](https://virvid.ai/blog/first-3-seconds-hook-faceless-shorts-2026)
- [FOLKLORE] The popular "Nielsen: ~70% leave within 3 s" stat has no primary source. Variants of 65%, 68% and 71% circulate and are credited to TikTok or Meta interchangeably. Don't cite it. — [QuickReel](https://quickreel.io/blog/clip-hook-length-data); [Influencer Marketing Hub](https://influencermarketinghub.com/viral-tiktok-hooks-examples/); [Imagine.art](https://www.imagine.art/blogs/tiktok-ad-hooks)
- [FOLKLORE] Weak openings: logo stings, slow greetings, long setup and vague setup lines all delay the point. — [CapCut hook guide](https://www.capcut.com/create/short-form-video-hooks-first-3-second-patterns)
- [FOLKLORE] Openings that beat static starts: a rapid zoom, a sudden colour change, or a freeze-frame with a text overlay. — [CapCut](https://www.capcut.com/create/short-form-video-hooks); [OpusClip hook formulas](https://www.opus.pro/blog/youtube-shorts-hook-formulas)
- [FOLKLORE] An anecdote says changing only the first frame fixed a weak hook; the lesson was that the first frame must match the spoken promise. — [HookConfessions (Telegram)](https://t.me/s/HookConfessions/19)
- [TRANSFER, official TikTok] TikTok's Creative Codes deck (May 2023):
  - TikTok content works best with **sound on** (cites TikTok Marketing Science and a 2021 Kantar study).
  - 73% of users would "stop and look" at a sound-on ad.
  - **90% of ad recall impact is captured within the first 6 seconds.**

  — [TikTok Creative Codes PDF](https://ads.tiktok.com/business/library/TikTok_CreativeCodes_May2023.pdf)
- [TRANSFER, secondhand] TikTok's creative guide reportedly says more than 6 in 10 of the highest-CTR ads state their key message in the first 3 s (the "63%" figure). I couldn't confirm the primary document. — [Influencer Marketing Hub](https://influencermarketinghub.com/viral-tiktok-hooks-examples/)
- [MEASURED, TRANSFER] Semrush's analysis of viral TikToks found more than half used music as the main backing sound in the first 3 s. — [Semrush](https://www.semrush.com/blog/hooks-of-viral-tiktoks/)
- [MEASURED, small] A strong opening doesn't guarantee holding viewers: in a Kaggle viral-Shorts dataset, 96% first-3-second engagement collapsed to 13% retention in some videos. — [summarised in QuickReel search results](https://quickreel.io/blog/clip-hook-length-data)
- [FOLKLORE] Shorts hook pattern catalogues, e.g. "14 patterns that drive 90% of viral views" and vidIQ's "18 hooks". These are categorisations with no shown retention numbers. — [Shorta](https://shorta.ai/blog/2026-01-04-youtube-shorts-hook-patterns); [vidIQ viral hooks](https://vidiq.com/es/blog/post/viral-video-hooks-youtube-shorts/)

### Inferences
- These inferences fit the evidence but are not separately measured:
  - Frame 1 should already be the most interesting frame: a character close-up, mid-action and moving.
  - The premise should be stated in the first spoken line and as on-screen text by about 1 s.
  - Audio should start at frame 0, as a loud first word or sound effect.
- For animated or character content such as countryballs, a full-screen face plus an immediate conflict line ("X just stole Y's...") is the closest match to "start mid-action".
- Establishing shots, slow zoom-ins, silent openings, small subjects and title cards all delay the point. Every source lists these, or their cousins, as swipe triggers.

### Gaps
- I found no controlled YouTube A/B data isolating text overlay, face close-up, motion or a loud first word against swipe rate.
- YouTube Studio has no native A/B test for Shorts openings: "Test & Compare" covers thumbnails and titles of long-form videos. Testing means re-uploading variants, which risks duplicate-content signals.

## 4. Loops, length and pacing

### Takeaway
- **Loops:** they measurably raise APV, e.g. one animator went from 96.8% to 187.1%. Since 2025 they also add public views, but there is no official evidence that loops directly boost distribution.
- **Length:** evidence is mixed. Galloway's 2023 data favoured longer Shorts. OpusClip claims 15-30 s gives the highest retention (80%+). One ~108k-Shorts analysis found 11-20 s had the most median views.
- **Pacing:** the best available small studies suggest that adding *new information* matters more than raw cut frequency.

### Cited Findings
- [MEASURED, case study, 2021 – older] Animator Jake Fellman's 3D Minecraft Shorts went from **96.8% APV (Jan 2021) to 187.1% (Apr 2021)** after he adopted looping endings. vidIQ notes looping "does not guarantee twice the watch time". — [vidIQ: Looping Shorts](https://vidiq.com/blog/post/double-youtube-watch-time-looping-shorts)
- Mechanism: if the viewer doesn't swipe, the Short replays, so APV can exceed 100%. Many viral Shorts show APV over 100%. — [vidIQ](https://vidiq.com/blog/post/double-youtube-watch-time-looping-shorts); [AIR Media-Tech viral cases 2025](https://air.io/en/youtube-hacks/what-do-viral-youtube-shorts-analytics-look-like-real-life-cases)
- On the retention graph, a value above 100% at a given second means rewatching, and a spike at second 1 suggests the loop works. This interpretation comes from a third-party guide and is not confirmed by YouTube docs. — [Faceless.so retention guide](https://faceless.so/blog/youtube-shorts-retention-read-and-improve-it)
- Caveat: a seamless 6 s loop can report APV over 100% "without generating meaningful brand interest". — [Faceless.so](https://faceless.so/blog/youtube-shorts-analytics-a-complete-guide)
- [OFFICIAL] Since 31 Mar 2025, replays count as new public Shorts views. Engaged views exclude this inflation. — [YouTube Help 2991785](https://support.google.com/youtube/answer/2991785)
- [MEASURED, 2023] Galloway: longer Shorts in the study performed "much better on average". — [Thread reader](https://threadreaderapp.com/thread/1646898356419981315.html)
- [MEASURED, vendor] OpusClip: Shorts of 15-30 s consistently get the highest retention, often over 80%. The method isn't shown, and other sites repeat it rather than confirm it. — [OpusClip](https://www.opus.pro/blog/ideal-youtube-shorts-length-format-retention)
- [MEASURED] An analysis of ~108,000 Shorts found **11-20 s** earns the most median views. This measures views, not completion. — [quso.ai research](https://quso.ai/research/youtube-shorts-length) / [ByteCap length research](https://www.bytecap.io/research/best-youtube-shorts-length) (search summary didn't say which; both are listed)
- [MEASURED, not performance] OpusClip's Apr 2026 dataset of 2.88M clips shows creators *make* clips mostly at 30-60 s. This is production behaviour, not a success rate. — [OpusClip research](https://www.opus.pro/blog/ideal-youtube-shorts-length-format-retention)
- [SURVEY] 46% of creators say under 30 s is ideal. This is opinion, not measurement. — [Adobe Express Shorts length study](https://www.adobe.com/express/learn/blog/youtube-shorts-length-study)
- [MEASURED, small, self-run] In 72 Shorts from 36 small anime-edit channels, **cut rate did not separate breakouts from flops**. The author's conclusion: pacing means new information per moment, and faster cutting without adding anything doesn't help. — [Azelify: Retention editing explained](https://azelify.com/blog/editing-styles/retention-editing)
- [MEASURED, weak provenance] A 163-Short creator study found faster pacing correlated weakly with performance (rho +0.24). — [GitHub PR discussion](https://github.com/michaelbelcherlifts/Editor/pull/122)
- No published before/after case study tests "a cut every 2 s" against swipe-away rate. — [search across sources; see GoFaceless](https://www.gofaceless.ai/en/blog/youtube-shorts-retention-strategy)

### Inferences
- For a narrative Short such as a countryball skit, the evidence favours the *shortest length that lands the payoff*: roughly 20-40 s, not padding to 60 s or more. Longer only wins if retention holds; Galloway's finding probably reflects good longer Shorts earning more watch time.
- A last line or frame that flows back into the first line (e.g. the last line sets up the opening question) is the cheapest way to lift APV. Count it as a watch-time and view-count gain, not a proven distribution signal.
- Change *something meaningful* every 1-3 s: a new line, reaction, reveal or angle. Cuts that only add motion, without new information, show no measured benefit.

### Gaps
- No official YouTube statement that replays or loops are a ranking input.
- No controlled length test where the same story is cut at 20 s vs 45 s.
- No reliable data on optimal cut interval for Shorts.

## 5. Mid-video drop-offs: holding past 3 s, 8 s and the midpoint

### Takeaway
Guidance on holding viewers mid-video is almost entirely craft advice, not measured. The consistent advice:
- open a question in the hook and pay it off late
- chain small promise-and-payoff beats so the curve stays flat
- use a "but then…" turn or pattern interrupt just before typical dip points
- remind viewers of the stakes mid-way without repeating the hook

The retention graph (key moments) is the official tool for finding where your own Shorts drop.

### Cited Findings
- [OFFICIAL] YouTube's "key moments for audience retention" help page: the graph's shape shows which parts of a video hold interest best and worst. Shorts have the same per-second retention graph in Studio. — [YouTube Help: Measure key moments](https://support.google.com/youtube/answer/9314415)
- [FOLKLORE] A sharp mid-video dip usually points to identifiable friction, often a pacing or story problem. — [aibrify Shorts retention curve playbook](https://aibrify.com/en/blog/youtube-shorts-retention-curve-playbook); [OpusClip retention graphs](https://www.opus.pro/blog/youtube-retention-graphs-explained)
- [FOLKLORE] Recommended tactics:
  - Open a loop the viewer needs resolved, then chain small promises and payoffs.
  - Remind viewers mid-way what they'll gain, without repeating the full hook.
  - Put pattern interrupts just before typical drop-off points.

  — [aibrify](https://aibrify.com/en/blog/youtube-shorts-retention-curve-playbook); [vidIQ audience retention](https://vidiq.com/blog/post/increase-audience-retention-youtube/); [Uppbeat retention tips](https://fastly-f.uppbeat.io/blog/youtube-growth/youtube-analytics/youtube-audience-retention)
- [FOLKLORE, anecdote] Flipping a hook from "how to" to "stop doing" reportedly raised rewatches from 4% to 21%. Single anecdote, unverified. — [HookConfessions (Telegram)](https://t.me/s/HookConfessions/11)
- [MEASURED, vendor, not Shorts] In short-drama series, cutting setup dialogue from 45 s to 15 s brought episode-3 completion back to 44%. It's evidence that over-long setup kills completion, though it comes from episodic content, not Shorts. — [Lollipop short-drama retention](https://www.lollipop.im/zh/blog/ai-short-drama-retention-analytics-drop-off-cohorts/)
- [MEASURED, small] Early engagement doesn't guarantee completion: 96% first-3 s engagement fell to 13% retention in some videos. Strong hooks followed by a slow middle lose most viewers. — [QuickReel](https://quickreel.io/blog/clip-hook-length-data)

### Inferences
- A simple beat map for a 25-35 s narrative Short:
  - **0-1 s:** conflict on screen and in voice.
  - **~3 s:** first escalation or the open question stated clearly, which keeps the viewer past the 3 s gate.
  - **~8-10 s:** a "but then…" turn or reveal.
  - **Midpoint:** stakes rise again.
  - **Last 2-3 s:** payoff, with the final line looping into the opening.
- A dip on the retention graph right after the hook usually means the hook promised something the next beat doesn't deliver. Make the second beat pay off part of the hook immediately.

### Gaps
- No measured data on re-hook timing (e.g. whether a turn at 8 s beats one at 12 s) for Shorts specifically.
- No large-sample study on open loops or "but then" structures and Shorts APV.
