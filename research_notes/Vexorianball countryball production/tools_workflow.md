# How countryball / "go back to your empire" map Shorts are made: tools, workflow, voices, music

Research date: 2026-12-22. Method: web search (about 15 calls). **Most page fetches were blocked by this session's network allowlist.** The blocked hosts were support.google.com, socialblade.com, vidiq.com, socialmediatoday.com and en.wikibooks.org. youtube.com returned only the channel name. Many findings therefore come from search-result snippets and summaries, not full pages. Treat them as lower confidence than a full read.

**Vexorianball itself:** the channel page (youtube.com/@vexorianball/shorts) resolved only to the channel name **"Vexorian"**. Subscribers, videos, titles and view counts were not readable. No third-party tracker or article about this channel turned up in search. So nothing below is confirmed about Vexorianball's own tools. It describes the niche (countryballs plus "mapping").

## 1. What software do countryball / map animators use?

### Takeaway
The niche runs mostly on cheap or free tools, many of them on phones:
- **Drawing:** Paint.NET, Photoshop, MS Paint, ibisPaint.
- **Frame animation:** FlipaClip, Moho, Stick Nodes, Scratch for beginners.
- **Motion and keyframing:** Alight Motion, CapCut, and After Effects at the higher end.
- **Maps:** downloaded map images or map generators (Mappi, Animaps).

I found no evidence that the typical countryball map Short uses Blender, QGIS or AI video generators.

### Cited Findings
- The mapping community describes a mapper making "a video by animating characters interacting frame by frame in programs such as Paint.net or Photoshop". The Wikibooks "Mapping on YouTube" guide lists Paint.NET and Adobe Photoshop as map and story tools (from a search summary; the page itself was blocked). — [Mapping (fandom), EverybodyWiki](https://en.everybodywiki.com/Mapping_(fandom)); [Mapping on YouTube, Wikibooks](https://en.wikibooks.org/wiki/Mapping_on_YouTube); [The Mapping Wiki](https://mappingwiki.org/wiki/Mapping)
- Polandball/countryballs are "primarily created with widely available graphic art software such as Microsoft Paint." — [Polandball, Wikipedia](https://en.wikipedia.org/wiki/Polandball)
- "Mapping" is a fandom of animated maps of historical, fictional or future events. Fictional mapping often uses personified countries or countryballs. "Videomapping" is the EmperorTigerstar-style historical map video. Mappers are called the "Mapperdonia" community. — [Mapping (fandom), EverybodyWiki](https://en.everybodywiki.com/Mapping_(fandom)); [Videomapping, EverybodyWiki](https://en.everybodywiki.com/Videomapping); [The Mapping Wiki](https://mappingwiki.org/wiki/Mapping)
- **FlipaClip** is a common countryball animation app. There are YouTube tutorials titled "How to make Countryballs Animation" and "Original Countryballs animation on FlipaClip". One creator says their style is built on **FlipaClip, Alight Motion, CapCut and ibisPaint**. — [How to make Countryballs Animation](https://www.youtube.com/watch?v=Ppxk6etduTI); [Original Countryballs animation on FlipaClip](https://www.youtube.com/watch?v=iiXrJX_cP7A); [CambodianBallAnimations channel](https://www.youtube.com/@CBA3786)
- **Alight Motion** is a phone motion-design app with keyframe animation on every setting. The free version watermarks exports. — [Alight Motion, App Store](https://apps.apple.com/us/app/-/id1459833443)
- ibisPaint artwork tagged #countryballs #maps is linked from mapping video descriptions (one example only). — [The Mapping Wiki search context](https://mappingwiki.org/wiki/Mapping)
- **Moho** (2D bone rigging):
  - The paid "Ballistic Animators" Skool community teaches countryball animation, including a "Countryballs Bone Rig" lesson, mapping scenes, backgrounds and battle scenes.
  - A member post asks for Moho countryball tutorials covering movement, facial expressions and sound.
  - [Ballistic Animators classroom](https://www.skool.com/ballistic-animators-5661/classroom); [Moho + Countryball post](https://chat.skool.com/ballistic-animators-5661/how-to-level-up-to-unlock-more-features-in-moho-countryball-tutorial-recommendations)
- **Stick Nodes** has a "CountryBall Base Pack" asset pack. **Polandball Maker** (itch.io) is a browser and mobile countryball creator. Many beginners use Scratch. — [CountryBall Base Pack, Stick Nodes](https://sticknodes.com/?p=66562); [Polandball Maker](https://countryball-team.itch.io/polandball-maker); [Scratch example](https://scratch.mit.edu/users/SphericalCreation/projects)
- **CapCut-only map animation** is a widely taught phone workflow:
  - Tutorials include "MAP ANIMATION Tutorial In Capcut on Mobile Phone NO AfterEffects" and "How to Create an Advance War Map Animation Like a PRO in Capcut" (Jan 2026 notes).
  - The war-map tutorial sources map assets via Google Map Studio, adds flags and highlight animation, and places the flag layer between two map layers.
  - [CapCut map Short](https://www.youtube.com/shorts/7MIrBnxbw24); [Advance War Map in CapCut, lilys.ai notes](https://lilys.ai/en/notes/map-animation-20260119/advance-war-map-animation-capcut-pro); [How to Create Amazing MAP Animations in CapCut](https://www.youtube.com/watch?v=2s64C7Kg6NA)
- CapCut has no native animated map tool. One workflow renders the map move in **Mappi** and imports the MP4 into CapCut. **Animaps.ai** markets free YouTube map animations (2026). — [Mappi CapCut guide](https://mappi.studio/capcut-map-animation); [Animaps blog](https://animaps.ai/blog/how-to-create-stunning-map-animations-for-youtube)
- After Effects map work in general uses plugins such as GEOlayers. The CapCut tutorials explicitly sell themselves as "no After Effects / Geo Layers needed". — [CapCut map Short](https://www.youtube.com/shorts/7MIrBnxbw24)

### Inferences
- The look these Shorts share comes from flat 2D assets moved with keyframes: countryball sprites drawn once in Paint.NET or ibisPaint, plus flat political maps. Remotion with SVG reproduces this very well. Countryballs are just circles with flag fills, an outline, and two eye ellipses. Map regions as SVG paths can be recolored and masked in code.
- Mapping and countryball culture is DIY and phone-heavy. Production values are modest, so clean SVG rendering at 1080x1920 is already above the median.

### Gaps
- Vexorianball's own toolchain is not confirmed (no interview, description or credits found). The page was blocked or not indexed.
- No Reddit or Discord threads were retrieved (r/countryballs, r/mapping). Search returned none, and Reddit was not tried directly given the blocking pattern.
- MapChart.net use in this niche was not confirmed by any source found.

## 2. How are empire transformations and territory conquests animated?

### Takeaway
The documented techniques are simple:
- **Layered maps:** a base map plus a recolored territory layer, revealed by keyframed opacity, masks or wipes.
- **Flags** inserted between map layers.
- **Highlight or glow pulses** on the region being taken.
- **Keyframed zoom and pan** across a downloaded map image.

Classic "mapping" does the same thing frame by frame: each frame is a recolored map drawn in Paint.NET or Photoshop, played back as a sequence.

### Cited Findings
- The CapCut war-map tutorial covers "highlighting key areas", flags with highlight animation, the flag layer placed between two map layers, and plane animations for a cinematic feel. — [lilys.ai notes on Advance War Map Animation in CapCut](https://lilys.ai/en/notes/map-animation-20260119/advance-war-map-animation-capcut-pro)
- In the basic CapCut guide you enlarge the map with two fingers and set keyframes to move it to the destination, i.e. keyframed pan and zoom. — [Adrian Video Image guide](https://adrianvideoimage.com/how-to-make-an-animated-map-in-a-video-using-capcut/)
- For vertical Shorts, use a 9:16 frame and keep labels in the middle, where the TikTok, Reels and Shorts UI does not cover them. — [Animaps blog](https://animaps.ai/blog/how-to-create-stunning-map-animations-for-youtube)
- Mappers animate frame by frame in Paint.NET or Photoshop. Each map state is a separately recolored image. — [Mapping (fandom)](https://en.everybodywiki.com/Mapping_(fandom))

### Inferences
These are my suggested equivalents in Remotion. They are not sourced from the niche.
- **Spreading conquest:** a clipPath or mask on the conquered-color layer, driven by a growing circle from the capital or a linear wipe.
- **Simple takeover:** an interpolated `fill` from the old color to the new one per region path.
- **Glow burst:** an SVG `feGaussianBlur` stroke copy whose opacity pulses with `spring()`.
- **Camera:** a scale and translate on the map group.
- **Bounce:** squash-and-stretch on the countryball when it "speaks" or "transforms".

### Gaps
- No creator-specific breakdown of the "go back to your empire" transformation beat (e.g. flag morph plus map flash plus music drop) was found. Watching the reference Shorts frame by frame would be needed. The fetch tooling could not do this here.

## 3. Voices: AI voices with accents, or voice actors?

### Takeaway
No source documented what this niche specifically uses. Classic countryball animation is often voiceless, using text bubbles, gibberish or meme sounds. Newer Shorts commonly use AI TTS. ElevenLabs officially offers about 30 accents and a voice library you can filter by accent, so a per-country accent cast is technically easy. A popular viral narrator trick: an ElevenLabs voice sped up about 1.3–1.4x with the pitch raised.

### Cited Findings
- ElevenLabs advertises 90+ languages and about 30 accents. Its voice library supports filtering by accent and adding custom accents and dialects. — [ElevenLabs American accent TTS](https://elevenlabs.io/text-to-speech/american-accent); [ElevenLabs Country voice library](https://elevenlabs.io/voice-library/country)
- AI-Shorts guides recommend filtering the ElevenLabs voice library by accent, gender and use case to pick a voice. — [Oakgen summary: How to make YouTube Shorts with AI](https://oakgen.ai/youtube-summaries/how-to-make-youtube-shorts-with-ai-in-15-minutes-XX3JzfYo1Rk)
- One 2026 page on a viral narrator style says it is commonly an ElevenLabs voice sped up about 1.3–1.4x with higher pitch. A third-party claim. — [In This Town AI Voice page](https://inthistown.io/in-this-town-ai-voice)
- A "foreign accent trick" Short claims setting a non-native accent makes TTS sound more natural. Low-authority single source. — [YouTube Short](https://www.youtube.com/shorts/bvq7CQCAbVI)

### Inferences
- A per-country accent cast fits the format well and differentiates against text-bubble or no-voice channels. Examples: a British voice for the UK, French for France, German-accented for Germany.
- To stay clear of the "inauthentic" policy (section 6), voices should deliver a written script with jokes and character, not generic narration.
- Do not clone or imitate real public figures.

### Gaps
- Not determined: whether Vexorianball or top channels use AI voices, which provider, or which settings. No creator disclosures found.

## 4. Music: typical tracks and avoiding Content ID

### Takeaway
I found no niche-specific source on which tracks countryball or empire Shorts use. Epic, orchestral and phonk is my assumption from the genre, unverified here. The safe routes are below.
- **Shorts in-app audio library:** music added this way creates a special, non-disputable Content ID claim. Shorts over 1 minute with an active Content ID claim are blocked.
- **YouTube Audio Library:** these tracks do not get Content ID claims.
- **Paid libraries** (Epidemic, Uppbeat, etc.).
- "Royalty-free" tracks can still trigger claims if the rights holder registered them in Content ID.
- Phonk often samples older recordings, so it carries extra risk.

### Cited Findings
- Using a song from the Shorts audio library through the Shorts creation tools creates a special Content ID claim. It can't be disputed and isn't visible to creators. — [YouTube Help: Manage Shorts as a rights holder](https://support.google.com/youtube/answer/13053317) (search summary; page fetch blocked)
- Shorts longer than 1 minute with an active Content ID claim are blocked. Songs from outside the Shorts library are eligible for standard Content ID claims and takedowns. — [YouTube Help: Manage Shorts as a rights holder](https://support.google.com/youtube/answer/13053317)
- Royalty-free music from the YouTube Audio Library won't receive a Content ID claim. Some tracks need attribution. — [YouTube Help: Music eligibility for Shorts](https://support.google.com/youtube/answer/13486873?hl=en); [Uppbeat blog](https://uppbeat.io/blog/royalty-free-and-copyright-free-music/copyright-safe-music-for-shorts-reels-and-tiktok-how-to-post-without-claims-or-mutes)
- A track can be royalty-free yet still trigger Content ID if a rights holder or distributor uploaded reference files. — [Foxi Music 2026 Shorts guide](https://www.foximusic.com/blog/youtube-shorts-copyright-music-library-guide/)
- Epidemic Sound says Shorts Content ID claims don't affect your revenue share or channel. This is a vendor's reading, not YouTube's. — [Epidemic Sound Help](https://help.epidemicsound.com/hc/en-us/articles/26252068834194)

### Inferences
- With Remotion, the music is baked into the render. That means the in-app Shorts library route is not available for the rendered file, so use YouTube Audio Library tracks or a licensed library and check them in YouTube Studio.
- Generating original music is another option that avoids claims. ElevenLabs Music needs the full connector; this session has only the restricted one.

### Gaps
- No data on which specific tracks or artists countryball map Shorts favor.

## 5. Cost and time per Short, upload cadence, growth metrics

### Takeaway
I found no creator-reported cost or time figures. Third-party trackers (vidIQ, Nexlev; estimates) show large countryball channels earning very high view counts, with some spikes in spring 2025 tied to meme trends such as "tung tung sahur". I could not retrieve Vexorianball's stats.

### Cited Findings
- **Countryballs España:** monthly views reported rising from about 495M (Jan 2025) to about 592M (Dec 2025). This likely means cumulative lifetime totals, since the summary says roughly 9–13M were gained most months. — [vidIQ stats](https://vidiq.com/youtube-stats/channel/@countryballsespana3552/) (summary; fetch blocked)
- **Mr. CountryBalls** (Spanish): about 1.55M subscribers, about 500M lifetime views, about 29.9M views in the last 30 days. — [vidIQ stats](https://vidiq.com/youtube-stats/channel/@mr.countryballoficial805)
- **Git Countryballs:** an April 2025 "tung tung sahur" Short passed 3M views. Views grew about 14M a month in April–May 2025, then flattened. This shows how trend-riding spikes a countryball channel. — [vidIQ stats](https://vidiq.com/youtube-stats/channel/@git7_/)
- **USIBall:** 2025 Shorts compilations drew about 225K–3.2M views each, with about 639M lifetime views. — [vidIQ stats](https://vidiq.com/youtube-stats/channel/@united-indomie/)
- **Bulgarian Countryball:** about 1–2M views gained a month through 2025. — [vidIQ stats](https://vidiq.com/youtube-stats/channel/@bulgariancountryball/)
- The search tool itself flagged some tracker "as of" dates as inconsistent. Treat all of these as approximate.

### Inferences
- Countryballs is a proven high-volume Shorts niche with strong non-English audiences (Spanish, Indonesian, Arabic, Bulgarian channels).
- Meme-trend crossovers produce the biggest spikes.
- With a templated Remotion pipeline, the marginal cost per Short is roughly ElevenLabs characters plus render time. Production time depends mostly on scripting and new assets.

### Gaps
- Not found: Vexorianball's subscribers, views or upload cadence (YouTube, Social Blade and vidIQ were blocked or not indexed).
- Not found: cost or time per Short and upload cadence for top channels. No creator interviews.

## 6. Rules and risks: YouTube "inauthentic content" policy and originality

### Takeaway
On **July 15, 2025** YouTube renamed its YPP "repetitious content" rule to **"inauthentic content"**. It is framed as a clarification targeting **mass-produced and repetitive** videos, widely read as aimed at AI slop. Content that keeps getting flagged can mean removal from YPP. YouTube said reaction and clip channels aren't specifically targeted. AI use is allowed if the content is "authentic", with meaningful originality and value.

### Cited Findings
- From July 15, 2025, "repetitious content" was renamed "inauthentic content". Targets: mass-produced and repetitious videos. Described as a minor update and clarification, not a new policy. — [TechCrunch, 2025-07-09](https://techcrunch.com/2025/07/09/youtube-prepares-crackdown-on-mass-produced-and-repetitive-videos-as-concern-over-ai-slop-grows); [Plagiarism Today, 2025-07-08](https://www.plagiarismtoday.com/2025/07/08/youtube-targets-inauthentic-content/); [Gulf News](https://gulfnews.com/technology/youtube-updates-monetisation-policies-ai-and-repetitive-content-ban-begins-july-15-1.500192660)
- YouTube clarified that reaction and clip channels aren't the target, but enforcement on spam-like or repetitive content will increase. — [Search Engine Journal](https://www.searchenginejournal.com/youtube-clarifies-monetization-update-targeting-spam-not-reaction-channels/550123/)
- Coverage frames the update as aimed at AI-generated "slop". YouTube's message: AI is fine if the content is "authentic". — [eWeek](https://www.eweek.com/de/news/youtube-responds-to-ai-concerns/); [Windows Central](https://www.windowscentral.com/software-apps/youtube-ramps-up-campaign-against-ai-slop-with-stricter-monetization-caveats-on-inauthentic-and-repetitive-videos)
- Channels that keep publishing flagged mass-produced or repetitive content may be removed from YPP. — [Gulf News](https://gulfnews.com/technology/youtube-updates-monetisation-policies-ai-and-repetitive-content-ban-begins-july-15-1.500192660); [ghacks](https://www.ghacks.net/2025/07/15/youtube-wont-allow-inauthentic-videos-to-be-monetized-no-more-ai-trash/)

### Inferences
These are my reading of the policy for a templated Remotion pipeline:
- Each Short needs a distinct story or joke, a different country matchup, and new script lines and voice acting.
- Avoid near-identical videos that only swap a flag and a name.
- Vary map shots, beats and visual gags.
- Avoid generic TTS read over stock motion.
- Originality versus Vexorianball and similar channels:
  - Countryballs and the "UK wants its empire back" trope are community-wide memes, per Wikipedia and KnowYourMeme on Polandball. Don't copy another channel's exact scripts, character designs, title formula, thumbnails or music choices.
  - Build your own recurring cast, voice and visual signature (palette, glow style, transitions).

### Gaps
- I could not read YouTube's Help Center page on YPP policies (support.google.com/youtube/answer/1311392; the host was blocked). The exact official wording and examples of "inauthentic content" are therefore not quoted here.
- No 2026 updates to the policy were found in this pass.
