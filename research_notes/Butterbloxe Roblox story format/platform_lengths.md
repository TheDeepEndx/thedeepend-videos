# Platform length rules and best practices for vertical Roblox story videos (YouTube Shorts, TikTok, Instagram Reels via Buffer), as of December 2026

Method note: In this session, WebFetch could not reach support.google.com, support.buffer.com or buffer.com because they are outside the session's network allowlist. Every finding below comes from web-search result summaries, not from full pages I read. Official help-centre wording is therefore quoted second-hand, through the search engine's summary of that page. Before you make a production decision, check the items marked "verify" directly.

## 1. YouTube: Shorts max length, how vertical videos over 3 min are treated, reach, daily upload limits

### Takeaway
A YouTube Short is a square or vertical video of up to 3 minutes. That limit has applied to uploads since about October 15, 2024. A vertical video longer than 3 minutes is treated as a regular long-form video, not a Short. Uploads made through the API now have a separate default quota of about 100 per project per day. Buffer only supports Shorts, so a vertical video over 3 minutes cannot go to YouTube through Buffer.

### Cited Findings
- YouTube's help page describes Shorts as "vertical videos up to 3 minutes long". Only square (1:1) or vertical videos of 3 minutes or less are classified as Shorts, so 16:9 videos are not Shorts. — [YouTube Help: Shorts upload tips](https://support.google.com/youtube/answer/12921536?hl=en) (via search summary); [aishortsguide](https://aishortsguide.com/youtube-shorts/length/)
- The limit went from 60 seconds to 3 minutes for videos uploaded on or after October 15, 2024. Some sources say September 2024. Videos uploaded earlier keep their old classification. — [scripe.io](https://scripe.io/blog/how-long-can-youtube-shorts-be); [socialsky.eu](https://www.socialsky.eu/en/articles/youtube-short-length)
- A vertical video longer than 3 minutes is a long-form video, not a Short. — [createsocial.ai](https://createsocial.ai/blog/youtube-shorts-length); [uplonic](https://uplonic.com/blog/youtube-shorts-specs)
- Content ID: third-party tables say a Short longer than 1 minute with an active Content ID claim is blocked until the claim is resolved. I could not confirm this from an official page in this session (verify). It matters if the videos use copyrighted or Roblox-game music. YouTube Audio Library tracks are royalty-free and get no Content ID claims. — [uplonic](https://uplonic.com/blog/youtube-shorts-specs); [aishortsguide](https://aishortsguide.com/youtube-shorts/length/)
- API upload quota: several 2026 third-party guides agree on the following. Since June 1, 2026, `videos.insert` has its own default bucket of 100 calls per Google Cloud project per day. Other methods share a 10,000-unit daily pool. Before that, an upload cost about 1,600 units (about 6 uploads a day on default quota), then about 100 units from December 4, 2025. Quota resets at midnight Pacific time. — [social-api.ai](https://social-api.ai/blog/youtube-api-quota-2026-upload-limit); [repostit.io](https://repostit.io/youtube-api-daily-limit/); [outstand.so](https://www.outstand.so/blog/youtube-api-pricing-quota). These are not official Google pages (verify on developers.google.com/youtube/v3/determine_quota_cost).
- Buffer says YouTube sets a daily upload limit for new or unverified YouTube accounts. — [Buffer: Troubleshooting video uploads](https://support.buffer.com/article/935-troubleshooting-video-uploads-in-buffer) (via search summary)
- Length used by Shorts in practice: one December 2026 sample of 2,210 Shorts had a median length of 27 s. About 21.6% ran longer than 60 s and only about 5% ran 2–3 min. — [createthat.ai](https://www.createthat.ai/statistics/youtube-shorts-statistics) (vendor; page oddly titled "2027")
- Reach for kids/Roblox content, Shorts vs long-form: I found no source specific to Roblox. See section 6 for kids-content monetization.

### Inferences
- If you want one file for all three platforms, 3:00 (better, 2:55 to leave margin) is the hard ceiling for YouTube Shorts. A vertical video over 3 minutes becomes a long-form video. It would not get Shorts-feed distribution, and Buffer cannot publish it to YouTube.
- Quota is not a constraint at a few posts a day. Buffer uploads through its own API project, so the project quota is Buffer's problem. The per-channel limit on unverified accounts still applies: verify the channel by phone.

### Gaps
- I could not open YouTube's official help pages directly to confirm the wording on Content ID blocking for Shorts over 1 minute.
- I found no data comparing Shorts-feed reach with long-form browse/suggested reach for Roblox or kids story channels.

## 2. TikTok: max upload length via API/schedulers, does TikTok favour 1+ min, best lengths for story content

### Takeaway
Through the Content Posting API, and so through Buffer, the cap is per creator, given by `max_video_post_duration_sec`. Third parties say it is commonly 3, 5 or 10 minutes, with 10 minutes as the API maximum. Buffer accepts TikTok videos of 3 s to 10 min. TikTok rewards longer videos only when retention holds. Creator Rewards pays only for videos of 1 minute or more.

### Cited Findings
- The Query Creator Info endpoint returns `max_video_post_duration_sec`, the longest video that particular creator may post. Limits differ by user, and the official example shows 300 s. TikTok tells developers to use this field to block posts that are too long. — [TikTok for Developers: Query Creator Info](https://developers.tiktok.com/doc/content-posting-api-reference-query-creator-info?enter_method=left_navigation) (via search summary)
- Third-party API guides say every creator gets 3 min, some get 5 or 10 min, and 10 min is the API maximum. A video over the limit fails with `duration_check_failed`. — [skedcast](https://skedcast.com/resources/guides/tiktok-content-posting-api); [postsider](https://postsider.com/blog/tiktok-scheduling-api/) (third-party, unofficial)
- Buffer's TikTok page: videos must be 3 s to 10 min, at most 1 GB, at least 360 px wide and tall. Videos over the 10-minute limit cannot be auto-published and are scheduled as notifications instead (you post them manually). — [Buffer: Using TikTok with Buffer](https://support.buffer.com/article/559-using-tiktok-with-buffer) (via search summary)
- In-app limits: TikTok allows 10 min when recording in the app and up to 60 min for uploads, according to a Buffer guide reviewed in November 2026. Other sources say 10 min. — [Buffer: best TikTok video length](https://buffer.com/resources/best-tiktok-video-length/) (via search summary)
- Does TikTok favour 1+ min? A blog citing Buffer data says videos over 1 minute got 43.2% more reach than 30–60 s videos. Another source says crossing 1 minute "more than triples median views" in 2026 brand data. I could not verify either figure against the original data. — [Buffer TikTok length guide](https://buffer.com/resources/best-tiktok-video-length/), relayed by search results; [stackinfluence](https://stackinfluence.com/blog/best-tiktok-video-lengths-for-creators-in-2026)
- The counterpoint is that completion rate matters more than length. TikTok favours longer videos only when they keep retention, and longer videos (1–3 min) reach narrower audiences but drive more saves and follows. — [socialbu](https://socialbu.com/blog/ideal-lenghth-of-tiktok-videos); [joyspace.ai](https://joyspace.ai/ideal-video-length-social-platform-2026); [tikfuel](https://tikfuel.com/how-long-should-a-tiktok-be/)
- Best length for story content: recommendations run from 45–90 s to 1–3 min, provided retention stays above about 50%. Some say 90 s–3 min for stories built so viewers finish. — [stackinfluence](https://stackinfluence.com/blog/best-tiktok-video-lengths-for-creators-in-2026); [clipcreator.ai](https://clipcreator.ai/blog/how-long-should-a-tiktok-video-be); [highstyle.ai](https://www.highstyle.ai/insights/best-clip-length-by-platform)
- Creator Rewards: only original videos of at least 1 minute qualify. Account requirements are 10,000 followers, 100,000 views in the last 30 days, age 18+, a personal (not Business) account and an eligible country (US, UK, DE, FR, JP, KR, BR, and possibly MX). Estimated US pay is about $0.40–$1.00 per 1,000 qualified views. The definition of "qualified views" differs between sources (For You feed views of at least 5 s, or a 1,000-view floor). — [toptal](https://www.toptal.com/creator/post/how-to-join-the-tiktok-creator-rewards-program); [autoclip.dev](https://autoclip.dev/blog/tiktok-creator-rewards-program-requirements-2026); [shortsfast](https://shortsfast.com/blog/tiktok-creator-rewards-eligibility-2026/) (all third-party; verify in TikTok Studio)

### Inferences
- Current 30–50 s videos earn nothing from Creator Rewards. Going to 61 s or longer is the minimum change that makes them eligible, once the account qualifies.
- The API cap is per creator. Before scheduling anything over 3 minutes, check the account's `max_video_post_duration_sec`, or test one post through Buffer. A video over that cap may fail or fall back to a manual notification.
- A Roblox story channel aimed at children may conflict with TikTok's 13+ audience and with Creator Rewards content rules. I did not research this; flag it for review.

### Gaps
- I could not read TikTok's official Creator Rewards terms or its help page on upload lengths directly.
- The "43.2% more reach for 1+ min" figure could not be traced to Buffer's original dataset.

## 3. Instagram Reels: max length, what happens to longer videos, best lengths

### Takeaway
In the app, Reels can now run up to 20 minutes (a late-2025 change). Reels published through the API, and so through Buffer, can run 3 s to 15 min. Reels over 3 minutes are not recommended to non-followers, so for discovery the effective ceiling is 3:00. Buffer's analysis found 90 s–3 min Reels got the most reach.

### Cited Findings
- The maximum Reel length is 20 minutes, recorded in the app or uploaded. Help-centre wording, as relayed: "record one or multiple clips that add up to 20 minutes". One timeline dates the 20-minute change to late 2025. — [createsocial.ai](https://createsocial.ai/blog/how-long-can-instagram-reels-be); [ezugc.ai](https://www.ezugc.ai/blog/how-long-can-instagram-reels-be); [Buffer Reels length guide](https://buffer.com/resources/instagram-reels-length/) (via search summary)
- Reels over 3 minutes are not recommended to new audiences, according to the help centre as relayed. They still publish and followers still see them. In January 2025 Adam Mosseri raised the limit from 90 s to 3 min. I found no 2026 statement changing the 3-minute recommendation cutoff. — [createsocial.ai](https://createsocial.ai/blog/how-long-can-instagram-reels-be); [davidzucker substack](https://davidzucker.substack.com/p/three-minute-instagram-reels-have)
- Graph API (Content Publishing): Reels of 3 s to 15 min, up to 300 MB, MP4/MOV, H.264/HEVC + AAC, 23–60 fps, 9:16 recommended. One source says only 5–90 s 9:16 videos are eligible for the Reels tab. That threshold dates from before January 2025 and conflicts with the 3-minute rule, so treat it as stale. Another source says 90 s is the API maximum, which looks outdated. — [outstand.so](https://www.outstand.so/blog/instagram-reels-stories-api); [upload-post](https://www.upload-post.com/instagram-api/); [postproxy](https://postproxy.dev/blog/instagram-reels-api-publishing-guide/); contradicted by [getphyllo](https://www.getphyllo.com/post/a-complete-guide-to-the-instagram-reels-api)
- Best length: Buffer's analysis of 2.7 million Reels found that 90 s–3 min got the most reach. — [Buffer: How long should Instagram Reels be](https://buffer.com/resources/instagram-reels-length/) (via search summary)

### Inferences
- A video of 3:00 or less gets full Reels discovery. A longer video goes out through Buffer if it is 15 min or less, but it would reach mostly followers only.

### Gaps
- I could not open the Instagram help centre or Meta for Developers pages to confirm the exact current API maximum (15 min) and the 3-minute recommendation rule.

## 4. Buffer: max video length and file size per network

### Takeaway
Buffer passes through each network's API limits. YouTube: Shorts only (9:16 or 1:1, 3 min or less), up to 10 GB, no long-form support. TikTok: 3 s–10 min, 1 GB. Instagram Reels: 3 s (or 5 s on mobile)–15 min, 300 MB. A single 9:16 file of 3:00 or less is the only length that auto-publishes as a Short/Reel/TikTok on all three.

### Cited Findings
- Maximum file size: Instagram 300 MB; TikTok, Facebook, X, LinkedIn, Pinterest and Threads 1 GB; YouTube Shorts 10 GB. A video that meets size and codec rules can still be rejected for length or aspect ratio, because the limits come from each network's API. Recommended: MP4 (H.264), 1080p or lower (720p uploads fastest). — [Buffer: Troubleshooting video uploads](https://support.buffer.com/article/935-troubleshooting-video-uploads-in-buffer) (via search summary)
- YouTube: "Buffer currently supports YouTube Shorts only. We do not support long-form YouTube videos at this time." Shorts must be 1:1 or 9:16 and 10 GB or less. YouTube scheduling is available only on Buffer's new plans, not Legacy plans. The troubleshooting page describes supported Shorts as "vertical, up to ~3 minutes". — [Buffer: Using YouTube Shorts with Buffer](https://support.buffer.com/article/562-using-youtube-shorts-with-buffer); [buffer.com/youtube](https://buffer.com/youtube) (via search summary)
- TikTok: 3 s–10 min, 1 GB, at least 360 px. Videos over 10 min become notification (manual) posts. — [Buffer: Using TikTok with Buffer](https://support.buffer.com/article/559-using-tiktok-with-buffer) (via search summary)
- Instagram Reels: one video, aspect ratio between 4:5 and 9:16, at most 1920 px wide, 3 s–15 min, 300 MB or less. The mobile-app article says 5 s–15 min. — [Buffer: Scheduling Instagram posts, reels, stories](https://support.buffer.com/article/657-scheduling-instagram-posts-and-reels); [Buffer mobile article](https://support.buffer.com/article/639-scheduling-instagram-posts-on-the-mobile-app) (via search summary)
- One third-party page lists a 100 MB Buffer limit for Instagram. This conflicts with Buffer's own 300 MB and is probably outdated. — [minitool](https://videoconvert.minitool.com/video-compressor/buffer-video-size-limit.html)

### Inferences
- At typical bitrates, a 1080x1920 H.264 file of 3 minutes is well under 300 MB (roughly 8 Mbps ≈ 180 MB). The 300 MB Instagram cap only matters for long videos or high bitrates. A 10-minute video at 8 Mbps (about 600 MB) would exceed it and need about 3.5 Mbps or less.
- If you switch to 3–10 minute videos, the YouTube copy must be uploaded outside Buffer, for example directly through the YouTube Data API or Studio, because Buffer rejects long-form YouTube.

### Gaps
- Buffer's pages give no explicit maximum duration for YouTube Shorts beyond "~3 minutes". The exact behaviour at 3:00–3:05 is untested.

## 5. Evidence on retention/performance of 1–3 min vs 30–60 s Roblox/story Shorts (2025–2026)

### Takeaway
I found no rigorous, Roblox-specific comparison. Vendor data points different ways by platform. YouTube Shorts mostly cluster at 20–40 s and retention falls after 60 s. Instagram reach is highest at 90 s–3 min (Buffer, 2.7M Reels). TikTok reports reach gains for videos over 1 min, but only with strong retention.

### Cited Findings
- YouTube Shorts: viral Shorts are mostly 25–35 s (Toptal). A 2025 completion benchmark puts the sweet spot at 20–40 s (Ylytic). Retention "drops off significantly after the 1-minute mark" in the swipe feed (instantviews). Retention targets: over 60% for Shorts under 15 s, over 50% for 15–30 s, over 40% for 30–60 s (Retensis via gofaceless). — [toptal](https://www.toptal.com/creator/post/youtube-shorts-length); [ylytic](https://www.ylytic.com/blog/blog-youtube-benchmarks-2026); [instantviews](https://instantviews.net/how-long-should-a-youtube-short-be); [gofaceless.ai](https://www.gofaceless.ai/en/blog/youtube-shorts-retention-rate-benchmarks) (all vendor; methods unclear)
- Instagram: Buffer's 2.7M-Reel study found the most reach at 90 s–3 min. — [Buffer](https://buffer.com/resources/instagram-reels-length/)
- TikTok: Buffer data, as relayed by a blog, shows 43.2% more reach for videos over 1 min than for 30–60 s videos (unverified). Completion rate still dominates. — [stackinfluence](https://stackinfluence.com/blog/best-tiktok-video-lengths-for-creators-in-2026); [socialbu](https://socialbu.com/blog/ideal-lenghth-of-tiktok-videos)

### Inferences
- A length of 61–90 s is a reasonable compromise across all three. It qualifies for TikTok Creator Rewards, sits in the high-reach range for Instagram Reels, and stays a Short on YouTube, with some retention risk compared with 30–50 s. Running an A/B test of length bands in your own analytics is better evidence than any of these vendor figures.

### Gaps
- I found no published retention data for Roblox story or animated-narrative Shorts by length.

## 6. Monetization: YouTube Shorts vs long-form, TikTok Creator Rewards minimum length

### Takeaway
Long-form YouTube earns far more per view than Shorts in most niches. Kids content has very low RPM either way, though Shorts lose relatively less to made-for-kids ad restrictions. TikTok Creator Rewards requires videos of at least 1 minute.

### Cited Findings
- AIR Media-Tech data (274 channels): in most niches, Shorts RPM is 3–14% of long-form RPM. Another 2026 summary says Shorts RPM is 50–70% lower. — [AIR: Shorts RPM vs long-form](https://air.io/en/air-data-findings/youtube-shorts-rpm-vs-long-form-how-much-do-shorts-earn-in-2026)
- The Kids & Teens median RPM is $0.33 per 1,000 views (May 2025–May 2026), against a $2.30 median across all niches. The middle half of kids channels earn $0.16–$0.88. Made-for-kids content gets only non-personalized ads and loses memberships, Super Chat and Super Stickers. — [AIR: monetize kids channel](https://air.io/en/monetization/how-to-monetize-a-kids-youtube-channel-safely-in-2026); [milx.app](https://milx.app/en/guidelines/guide-to-monetize-videos-in-youtube-kids-niche)
- For kids content, 45.7% of Shorts playbacks are monetized against 12.1% for long-form, reflecting COPPA ad restrictions. Months when channels post Shorts correlate with 26% lower long-form RPM in Kids & Teens; this is a correlation, not a proven cause. — [AIR: Shorts RPM vs long-form](https://air.io/en/air-data-findings/youtube-shorts-rpm-vs-long-form-how-much-do-shorts-earn-in-2026)
- TikTok Creator Rewards requires original videos of at least 1 minute, a creator aged 18+ and 10k followers. Estimated pay is about $0.40–$1.00 per 1,000 qualified views. — [autoclip.dev](https://autoclip.dev/blog/tiktok-creator-rewards-program-requirements-2026); [elev8or](https://www.elev8or.io/blog/tiktok-creator-rewards-program-explained)

### Inferences
- If the channel is marked made-for-kids, the long-form RPM advantage shrinks a lot. A competitor's switch to long-form may be driven by watch time and audience-building rather than RPM.

### Gaps
- I found no data on Roblox-specific RPM, or on whether Roblox story content is typically set as made-for-kids.
- I could not open YouTube's official Shorts revenue-sharing page in this session. The commonly cited split (45% of the Shorts pool vs 55% for long-form) is unsourced here.
