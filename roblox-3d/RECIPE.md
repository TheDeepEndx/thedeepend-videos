# Making a new Roblox 3D story Short

This project renders vertical 1080x1920, 60 fps "In this town…" style Roblox story Shorts:
blocky 3D characters (three.js), one-word white captions with a black outline in the middle
of the screen, ElevenLabs narration in the owner's cloned **"huss voice"** at natural speed (see VOICE AND PACE), and the owner's music underneath.

**Owner's story rules (Dec 14, 2026):** (the "In this town" style is back since Dec 31, 2026, see ACTION FIRST point 2)
every video LOOPS: the last line leads straight back into line 1 (ideally the last shot also
looks like the first). Stories are DYSTOPIAN: a town run by a strange, strict or unfair rule,
system or authority (a score, a ration, a curfew, a ranking, a ban, a machine that decides)
that Durt finds the crack in and beats, with a twist.

**Owner's tone and money rules (Dec 14, 2026, evening — these override "kid-friendly and a little funny"):**
- **NO ROBUX, EVER.** All money is real dollars ($5, $200, $50,000) or real assets. The money
  counter overlay shows a green "$" coin. "Roblox" may appear only descriptively.
- **DARK-FUNNY.** Model: the Sonic Rants channel (see `reports/Sonicrantsreal dark humor format.md`).
  The town's (money) rule is the villain. Six beats: (1) the unfair dollar rule said flat as if
  normal; (2) Durt's bad spot, with a dollar figure; (3) Durt obeys the rule or does a good deed
  and gets billed/punished for it; (4) a ladder of three escalating dollar amounts, the third
  breaking the pattern; (5) the flip: evidence (camera, receipt), the authority forced to obey its
  own rule, or malicious compliance; (6) a dry 2–4 word tag that loops into line 1.
  Deadpan: cruel facts stated calmly, punch word last, a laugh or new dollar figure every 2–4 lines.
  Good dark targets: cheap or neglectful parents, debt, taxes, fees, rent for kids, greedy
  officials and rich kids, humiliation, being billed for a good deed, a villain who bankrupts himself.
- **NEVER (monetization/safety):** any harm to a child, real or implied (no kid being sold, hurt,
  abused); death or dying as the joke (no dead grandma, no "let her die"); dead/eaten pets;
  sex, dating or identity jokes; drugs; gambling, lotteries or how-to scams; real people or real
  tragedies; swearing. Darkness stays in words, never graphic on screen.
- **Titles:** test Sonic-style first-person sentences, under ~12 words, one CAPS word on the
  injustice ("He Sued ME For Standing In His Shadow", "I Sold Lemonade For $12. The Tax Man Took $11.99.").
  Description: one-line logline, a teaser ending in "…", then a "Would you have…? 👇" question.
- YouTube: always madeForKids false; never use "kids"/"for kids" tags.
- Premise bank: the 16 premises in the report's last table (#2, #5, #13 first for long videos;
  #1, #4 for shorts). Vary rule, villain and twist type every video.

## WHAT WORKS ON THIS CHANNEL (owner, Jan 1, 2027: "see what is doing good and what is doing bad and make videos good"). READ FIRST
From all 19 public videos (116,778 views; full report: `reports/Roblox channel wins and losses.md`). Seven hits hold 84% of the views, the other twelve sit at 1.3-1.8K. Where an older line here disagrees, this section wins.
1. **Family trouble in the first two lines.** Mom, Dad or a brother/sister causes the problem right away: 7 of 12 such videos took off, 0 of 7 of the others (school, money rules, town rules, pets). Mom as the main person: 4 of 5 took off.
2. **Use a sentence kids hear at home, and make it really happen** ("Wait here", "We have food at home", "Do you think I'm made of money?"). 4 of 4 took off. Put that sentence in the TITLE.
3. **Title:** `Mom Said X. Now Y.` or the trouble itself, one word in CAPS, first person. Leave "In this town" OUT of the title (it stays the first spoken words) and keep hashtags to three.
4. **First picture:** Durt AND the family member, bright day or a bright room, one odd thing you can name. The four biggest videos open almost still, so full speed in second one is optional; being clear in second one is not.
5. **One problem, made bigger three times.** No side stories. Words a 2nd grader knows. Daytime: no long night scenes.
6. **Durt acts.** Every story needs a "So I ..." turn, and at the end Durt says the parent's sentence back.
7. Action is good when a funny FAMILY problem drives it. Pure action got views but few likes (police chase 0.55%, rocket car 0.3%; channel middle 1.18%).
8. Upload before 8 PM, one a day; always paste the description (the last four went up empty). Judge a video after 3 days; most hits show in the first two. Length between 27 and 45 s made no difference.
9. **Next ideas, best first (free on Jan 1; search YouTube again before recording):** Mom Said I'd Catch A Cold. So I Caught It. / Mom Said Don't Get Dirty. The Mud Heard Her. / Every Time Mom Says Go To Your Room, It Shrinks (old-look version never posted; remake it) / Mom Lost Her Patience. I Had To Go Find It. / My Mom Just Wanted To Be Alone. We All Followed Her. / Mom Said I'm In Big Trouble. He Lives With Us Now. / Mom Said It Twice. Now I Have Two Moms. / The Kitchen Is Closed. Dad's Still Inside. / Potatoes Grow In My Ears / My Brother Drove Mom Up The Wall / Not Under My Roof / Hold Your Horses.
   **Taken on YouTube, do not use:** count to three, are we there yet, born in a barn, don't touch anything, hold my hand, in one ear out the other, wear a jacket, face stuck, full name, mom's purse, thin ice, clean your plate, don't make me come up there, not a taxi, go to bed, sleep like a log.

## FILM STYLE (owner, Jan 1, 2027, with an example video: "Can you also make videos like this with the same voice and music as expressed in the video")
A second kind of video next to the normal ones. Take turns: one normal, one film style. Model to copy: `src/stories/castle.tsx` + `src/stories/castleSets.tsx` ("My Grandpa Gave My Brother A CASTLE. He Gave Me A POTATO.").
1. **Story:** somebody in the family gets something huge, Durt gets something silly, and it is completely unfair. Line 1 = the big gift, line 2 = the silly one. Then the family member's straight-faced answer, "You see, ..." with who they are in three quick pictures, "And all I got was ...", "So I ...", three steps bigger, the swap, and the gift-giver's sentence said back by Durt. Never copy the example's own words or characters. Opens with the gift, NOT with "In this town". About 150-165 words, 40-48 s, and still easy for a little kid.
2. **Voice: "Story Narrator"**, voice_id `Ga8ba3OA8MJvv6FmcdCt`, model `eleven_v4`, one take, plain text without tags. The owner asked for "a new voice matching the video I sent" and picked this one (B of four, Jan 1, 2027); it replaces the "Roblox" voice. Designed from a description, never cloned from another channel's narrator. About 168 Hz with big swings, like the example. **Use the take exactly as recorded: never speed it up, never compress or limit it.** An 11% faster, levelled version got "Why does it sound robotic and the voice is to loud turn it down" (owner, Jan 1, 2027). Line the words up with `align_words.py`, three lines at a time (it fails on the whole take); its own pauses are short enough, add at most 0.1 s of silence after two or three punch lines. About 195 words a minute. Only for this style; normal videos keep the huss voice.
3. **Music:** `python3 scripts/make_sneaky_music.py public/<name>.wav <n>` plays the same sneaky melody as the example, n times 4.828 s. Make the whole video exactly n rounds long (castle: 11 rounds = 53.1 s) so the music loops too. Set it with `music: { src, volume }` in the story, `volume: 1`. The finished sound comes from `scripts/film_mix.py`, which also puts it on the finished picture: voice -18.7 LUFS and music -20 LUFS with a soft dip where speech sits (the owner wanted the music a little louder and then the voice quieter). NO whooshes, booms or dings: the owner hates swoosh sounds. (Skip `loudness.py`: its mix clips at these levels.)
4. **Look:** `cinema: true` in the story: warm film light, soft shadows, cloth wrinkles, slight dark corners. `FilmSky` (painted clouds: day, gold, sunset), `FilmSun`, rich rooms (wood, gold frames, fireplace, round rug), close-ups of the object. Characters stay the same blocky avatars.
5. **Camera:** every shot is one slow steady push-in (`push(...)`), a cut every 1-2.5 s, one or two big reveals that pull back. Faces sit ABOVE the captions: between 25% and 60% of the height.
6. **Captions:** `groups: [...]` in the story: 1-3 words at a time, white capitals, the key words yellow (start the group with `*`), at 71% of the height. The groups must hold every spoken word in order or the render stops.
7. Repeat pictures on purpose: the same camera for the gift at the start and the swap at the end, signs that flip from GRANDPA'S to DURT'S, statues that change. That also makes the loop.
8. New recording for a finished video: keep the old times as `STAGED_TIMES`/`STAGED_WORDS` and wrap the shots in `resync()` (see `castle.tsx`); every action then lands on its word again.

## VOICE AND PACE (owner, Dec 31, 2026: "my voice sounds wierd for the Roblox videos" and "I don't like how the videos are so slowed paced with lots of pauses between dialogue")
**This beats every older line about the huss voice, `atempo` and pauses.**
1. VOICE: the owner's cloned **"huss voice"**, voice_id `A0UagZ75hWfPBXuxxXgA`, model `eleven_multilingual_v2`, one take, at its NATURAL speed. The owner heard five samples on Dec 31 (Liam, Liam 2, Adam, Matt, huss not slowed) and answered: "No just keep the Huss voice". Never slow it down (`atempo`): slowed down plus added pauses is most likely what sounded weird. Do not offer other voices again unless asked.
2. PACE: THE MIDDLE. The owner found the videos of Dec 28-31 (32-37 s, slowed voice, long pauses) too slow, and a 22 s one with no gaps at all "too fast paced"; on Dec 31 they said yes to the pace in between. So: voice at natural speed, a small breath of 0.12-0.2 s after each line and 0.24-0.3 s after the 4-6 biggest stunts, never more. `python3 scripts/tight_voice.py raw.mp3 words.json public/vo/<id>.mp3 words2.json --max 0.13 --keep "<index of each line's last word>:<seconds>,..."`. Aim for about 240 words a minute over the whole video: 110-120 words = 27-30 s. Check the take first: the huss voice varies between 260 and 310 words a minute; with a fast take use the longer breaths.
3. PICTURE: a shot lasts only as long as its line (0.7-2 s), so its stunt must start on the FIRST word and land by the last one. If a scene was staged slower, `fast(shot, [[new s, staged s], ...])` in `src/stories/rocketcar.tsx` replays it on a faster clock.

## ACTION FIRST (owner, Dec 30, 2026: "Make better Roblox videos they just seem bland I want exciting action videos" and "you don't have to say in this town all the time")
**This section and EASY TO FOLLOW beat everything else here.** Model video: `src/stories/chase.tsx` ("The police are chasing my house."), sets in `src/stories/chaseSets.tsx`, tools in `src/three/action.tsx`.
1. **Start in the middle of the action.** Line 1 is the town's crazy rule, short enough to say in one breath ("In this town, <rule>."), and the picture shows it happening right now. Frame 1 already shows it at full speed, with something odd to wonder about (a giraffe in the roof) that the story explains later.
2. **KEEP THE "IN THIS TOWN" STYLE (owner, Dec 31, 2026: "And keep the "in this town" style"; this replaces "you don't have to say in this town all the time" from Dec 30).** Every story is about a town with ONE strange rule, and line 1 says it: "In this town, <the crazy rule>." Then the rule causes the action: the chase, the flood, the runaway thing and the jumps all happen BECAUSE of the rule. Frame 1 already shows the rule happening at full speed. The last line leads back into "In this town". Our most watched videos are all this kind (Mom's words come true 24K, food at home 15K, made of money 13K, brother and the window 9K, wait here 8.7K).
3. **One goal the whole way: get away, catch it, stop it, or make the jump.** Lines join with because / but / so / then. Every line = a new place or a new danger, 4-9 words, 110-125 words in all. A chase may use more than 3 places, but only one new thing per line, and it keeps the same vehicle and people.
4. **Every shot needs real movement:** something races, crashes, jumps, flies or lands, and the camera moves with it. At least 6 big set pieces per video: a smash through something, a jump, a fall, a flight, a landing that shakes the ground. Never two people standing and talking for more than one shot in a row.
5. **Calm people, crazy events.** The joke is somebody acting normal in the chaos (the pizza man still delivers). One joke per line, seen in the picture.
6. **Loop by making it bigger:** the last line starts the same trouble again, larger ("And he put on bigger ones."), and the last frame IS the first frame.
7. Nobody is ever hurt, no crashes into people, animals are happy, police are funny and friendly. No weapons, no fire near people.
8. **Pace:** quick with small breaths (see VOICE AND PACE). 27-30 s. Second model video: `src/stories/rocketcar.tsx`.
**Toolkit (`action.tsx`):** `shotCam(pos, look, fov, shake)` = camera for one frame, so write `camera: ({ time }) => ...` that follows the runner; `rumble` (steady shake), `jolt` (one hit), `trail` (dust, right from frame 0), `burst` (things breaking), `Bits` (many small pieces in one draw), `airBits` (makes speed visible), `sparkles`, `Wheel`, `Rope`. **Newest model (Jan 1 2027): `src/stories/leftbehind.tsx`, sets in `leftSets.tsx`:** `Durt` (duck ring, one shoe or two socks), `Sneaker`, `Sock`, `BeachCar` (family car with the brother riding backwards), `Cart` (shopping cart), `Bunch` (balloons that pop one by one), `Party`, `Hill` (town and sea from the top), `Beach`, `Parasol`, `Lounger`, `Gull`. `Avatar` now takes `footR`/`footL` (shoe or sock that moves with the foot) and `legsOut` (legs stretched out while sitting). Running gag that kids can solve: the culprit is in the picture from frame 1 (the brother holds the shoes) and the narrator never says it. Framing that worked: look point 1.5-2 studs BELOW the face, so the face lands at about 40% and the caption on the chest. Keep dust and sand pieces under 0.9 studs when the camera is closer than 15 studs. **Sets (`chaseSets.tsx`):** `RollHouse`, `ChaseStreet` (endless street along x), `PoliceCar`, `Heli`, `Scooter`, `Knock` (bins, cones, posts that fly when hit), `CarWash`, `Giraffe`/`GiraffeTop`, `Elephant`, `Penguin`, `Chute` (bed-sheet parachute), `Station`, `SkyTown` (town from the air). Put the sun in FRONT of whatever drives at the camera (`Sun`), or its face is dark.
**Camera shake:** `rumble` only for wide shots; in close-ups use `sway` and add the vehicle's own bounce to the camera height, or it looks like a glitch. Check with `python3 scripts/shake_check.py small.mp4 spans.json` before the full-size render.
**Framing a vehicle:** keep the caption band (50-56% from the top) clear of faces, signs and labels; nothing tall may stand where the camera drives through.
**Taken, do not reuse:** floor is lava, ice cream truck chase, be home before the street lights, slamming a door moves the house, dad's sneeze, police chasing a house (ours), every car has a rocket / dad put a rocket on our car (ours), the last one to the car gets left behind (ours, Jan 1), messy room / the vacuum eats it, catch your dinner / food runs away, every road is a slide, fridge open lets the cold out, the dog walks you, babies or kids drive the cars, anything about being late for school (crowded), giant snowball / whole town stuck in one snowball, runaway bathtub, tooth tied to a rocket, dad says we're not lost, trampoline town. **Free ideas:** there is only ONE parking spot in town (nearly free: only tiny videos); the school bus with no driver that still makes every stop; my kite is bigger than me; mom's vacuum is eating the street.

## EASY TO FOLLOW (owner, Dec 29, 2026: "the Roblox story's there kind of confusing for little kids. Make the story's easy to understand and not so confusing")
**This section beats every other script rule here, in CURRENT LOOK and in daily/roblox.md.** Model script: `src/stories/waithere.tsx`.
The three biggest videos ("Mom's words come true" 24K, "Food at home" 15K, "Made of money" 13K) are one easy step repeated: somebody says it, and you SEE it happen. The confusing ones skipped steps ("They arrested the tree", "We ran anyway", "Turns out, Grandma has a name").
1. ONE rule a 6-year-old can repeat after hearing it once. If line 1 needs a second half, line 2 finishes it ("You can't move until they come back.").
2. Every line follows from the line before it: this happened, SO this happened, BUT then this. Never make the viewer guess why. If a line only makes sense after thinking, explain it or cut it.
3. Say WHO and WHAT in every line. Short everyday words, 4-10 words a line, 110-125 words in all. No taxes, rent, interest, insurance, lawyers, signatures, sarcasm or word games.
4. At most FOUR people, all easy to tell apart: Durt, Mom or Dad, plus one or two more. No side stories about the mayor, the police or a crowd.
5. The picture shows exactly what the words say. With the sound off, a kid should still get the story.
6. Time and place are clear: at most 3 places, and simple markers ("On Monday", "On Tuesday").
7. One plan, one switch (the rule now hits the person who started it), then the loop. No hidden culprit, no unspoken twist. Background jokes and the rooster are extras: the story must work without them.
8. Still funny, still deadpan, still real dollars, never mean or scary. The kid is always fine.
9. CHECK before recording: write what happens in 3 short sentences; if that takes more, make the story simpler. Then read each line and ask "would a 6-year-old say WHY?". Fix every line where the answer is yes.
10. VOICE PACE: see VOICE AND PACE. Easy to follow comes from short, simple lines and clear pictures, NOT from slow talking or long pauses.
11. BIG TIME SIGNS: `DaySign` in `waitSets.tsx` ("TODAY IS MONDAY", one colour per day, drops in at the start of the line) so nobody has to guess that time has passed.
12. FRAMING (tall screen, fov 50): the picture is only 0.52 x the distance wide, and one person with arms is 4 studs. One person = camera 10-11 studs away; two people = 12-13, 3 studs apart; look point about y 3.9 so the caption (53% down) sits on the chest, not the chin. A pointing or holding hand near the camera looks huge: use the arm farther from the camera. Things that must stand out need a different colour from what is behind them (a blue bird vanished against a blue sign).

## CURRENT LOOK: REAL ROBLOX (owner, Dec 27, 2026: "make them look more like actual roblox instead of the roundish and use better hooks and really good scripts and lots of details and make it loop")
**This section beats anything older below that disagrees with it.** Model video: `src/stories/permission.tsx` (sets in `permissionSets.tsx`, cast in `cast2.ts`). Copy its structure for every new video. Research: `reports/Real Roblox look and story hooks.md`.

**Characters: always `Avatar` from `src/three/Avatar.tsx`, never the old `Character`.** Measured from the real thing (1 unit = 1 stud): flat-shaded boxes with ONE hard 0.065 edge cut, can-shaped head 1.2 x 1.2, elbows and knees that bend, clothes PAINTED on (`avatarPaint.ts`: tee, jersey, hoodie, sweater, striped, suit, flannel, polo, dress, apron, vest / jeans, track, khaki, slacks, shorts, skirt), smooth black drawn faces (smile, grin, wink, neutral, frown, shock, evil, sad, angry, smug, worried, cry, happy, tired; "blank" has NO face), chunky strand hair (`avatarHair.ts`: swept, messy, long, bacon, spiky, fluffy, bob, bun, pony, combover, buzz, curly). Never round an edge, never add fabric noise.
- Durt = `DURT2`: skin, swept dark brown hair, navy/maroon striped jersey, gold DINGUS 67 on the back, white track pants with black stripes. No club crest, ever. Show the back at least once.
- Poses: `rightArmUp/leftArmUp` 0..1 (0.36 = straight forward, 1 = overhead), `elbowR/L` radians, `armInR/L` positive = towards the middle, `sit`, `lean`, `headTurn`, `walk` + `walkAmount` + `run`. Hats go in `hat`, badges in `chest`, held things in `holdR/holdL`. A paper shown to the camera: `<Held a={total arm bend}>` (arm up x 2.8 + elbow + armsForward x 1.35); plain `Slip` in a hand shows its blank back.
- Hats need `hair: "buzz"` or a style that stays under the brim.
**World: `src/three/kit.tsx` + `Daylight.tsx`.** Clear early-afternoon sun, blue sky, sharp background. No vignette, no blur, no film colours, no fog. Tiled siding, shingles, brick, planks, picket fences, mailboxes, siding houses (`House2`), low-poly trees, `Town` = the full street. Doors 7.4 high, rooms 13 high. Indoor ceilings and walls get `noCast`, otherwise the room goes black.
**Text on signs, papers and boards is drawn with `Board`, `Slip`, `picture()`** using the fonts in `public/fonts` (Montserrat, Patrick Hand for handwriting and chalk, Dancing Script for signatures, Luckiest Guy for fun signs). All open licence.

**Script rules (from the research; the numbers are targets):**
1. (Older rule stories; for new videos ACTION FIRST wins.) Line 1: the impossible rule as a plain fact, 6-14 words. Line 2 makes it personal ("And my mom says no to everything."), all by about second 5. Frame 1 = Durt big, face readable, already doing something, with the rule readable on screen.
2. 95-125 words, 28-35 s, 15-19 shots of 1.2-2.7 s. Ladder of three to five concrete, escalating pictures of the rule hurting people, then Durt's idea, then it works TOO well (one wide town shot with a money counter), then the twist, then a flat button line, then the loop line.
3. Loop line = somebody reads, says, writes or explains the rule again. The last shot uses the SAME scene and ends on the SAME camera and pose as frame 1 (see `BoardScene`, `NEAR`/`WIDE`).
4. Every shot: one main action that MOVES, one readable prop of 1-3 words, one hidden joke for rewatchers. The rooster hides in almost every shot of every video.
5. Family rules (moms, dads, grandmas) fit this channel best. Search YouTube for the rule before recording; skip it if a Roblox Short already has it.
6. Title: first person, under 12 words, one CAPS word.
**Framing:** captions sit at 53% of the height, so faces belong between 25% and 45% from the top. Aim the camera about 1.2-1.5 studs BELOW the face. Check that nothing (a nameplate, a lunchbox, a customer) stands between the camera and the joke.
**Voice:** see VOICE AND PACE: `scripts/tight_voice.py` (small breaths), then `scripts/apply_voice.py`.
**Checking:** `src/lab2.tsx` + `node scripts/look.mjs src/lab2.tsx <Id> <outdir> <frames> 0.4` draws chosen frames fast with the small `lab-public/` folder (fonts, music, vo). Look at every shot at about 60% of its length plus the first and last frame before rendering.

**Finishing (learned on the first video):**
- Render twice (`render_chunked.mjs` full size, and `SCALE=0.25` into another work folder), then `scripts/finish.py raw.mp4 out.mp4 <Id> --second small.mp4`. Its "suspicious ... jump" list also shows OUR mistakes: look at those frames and the ones next to them. A thrown newspaper covered the whole screen for one frame and looked like a glitch. Things thrown into a shot come in from the side, low, at least 4-5 visible frames, never between the camera and a face.
- After the first full render, `python3 scripts/loudness.py <workDir>/audio.wav`, then run the same render command again: it only joins the pieces with the louder sound (-15 LUFS; without it the videos are about 6 dB too quiet).
- To fix one shot after rendering, delete the `.done` files of its 100-frame pieces in BOTH work folders and run both commands again.
- Look at a dense sheet of every piece (every 12th frame). A plain white box near a hand reads as a broken hand: no blank props. Every joke sign must be fully readable for its whole shot, also at the end of a camera push-in.

**What is viral and funny right now (Dec 28, `reports/Viral funny Roblox story scripts.md`):** small everyday family things taken way too far, with a cast people know (slow, unlucky Durt; his very fast BROTHER; a Mom who is never guilty; a Dad who always pays). Tools that work: an object gets the human problem ("They arrested the tree"), a list of three that climbs (March, April, May, then June for Dad), an adult's own rule hitting the adult, a calm kid while the grown-ups panic, and **the real culprit shown on screen but never named** (the tennis racket behind Mom's back). First laugh by word 18, a new joke every ~15 words. TITLE = first person about a family member ("My Brother Broke The Window. I'm GROUNDED Until March."): in our sample such titles passed 1M 3.4% of the time, "In this town" titles 0.4%. The spoken first line still starts "In this town,". Never use: a giant silent dad, Mom's flying slipper, "goo goo ga ga", a bald principal (another channel's trademarks). No burglar/robber or Grandma jokes in the next few stories (used twice in a row).
**Next ideas (no matching rule on YouTube on Dec 28; search again right before recording, this niche fills in hours; beats and loops for each are in `research_notes/Viral funny Roblox story scripts/how_funny_scripts_work.md`):** when your parents leave, the oldest kid is the government (Mom went to get milk. My sister already had a flag.); if it's on the curb, it's free (my dad sat down to tie his shoe. He lives with the Hendersons now.); the older you are, the louder you stand up (my dad is forty. He sets off car alarms.); everything is because of that phone; you have to let the other car go first; guests can never find out you live in your house; the youngest never gets anything new; you can pay anybody to do your chores; if you shovel a driveway, you own it; nobody can throw away a good box; point out a problem and it's your job. Spare script: "The Good Container" (in the Real Roblox look report).
**Also taken (Dec 29):** Mom counts to three (dozens), "I'm bored" gets you a job / makes you older, money grows on trees, you turn into what you eat, swallowing a seed, sneezing, ask your dad / ask your mom, "we're leaving", "one more minute", drawings come to life, flushing, hungry grandma.
**Already taken on YouTube or used by us:** "wait here" and your feet get stuck (ours), permission slips and whoever tells Mom first (ours), first awake owns the bathroom, "because I said so" is a law, your dog decides, desk sinks for wrong answers, ice cream truck stops for crying kids, gravity costs money, teachers paid when kids fail, grades on your forehead, every word costs a dollar, dibs is law, five more minutes, rock paper scissors, loudest person is right, Mom's eyes in the back of her head, thermostat, excuses come true.

## Setup (fresh machine)
```
cd roblox-3d && npm ci
```
`public/music.mp3` is the background track (played automatically under the voice at low volume).

## Steps
1. **Script.** 12–16 short lines, 110–130 words, **under 750 characters in total** (longer
   scripts come back from ElevenLabs without word timings). Never put quotation marks in it.
   The shape that works (see `src/stories/bells.tsx`, `momwords.tsx`, `sun.tsx`):
   - Line 1: a weird world rule, under 3 s. Line 2: an instant joke proving it.
   - A 3-step escalation ladder of concrete, funny examples, each bigger than the last.
   - The narrator uses or breaks the rule on purpose.
   - A reveal with specific numbers, then a twist that pays off line 1 (often the narrator
     was the cause, or gets caught by the rule). The last line leads back into line 1.
   - Every line shows something new. No filler ("everything seemed normal", "little did I
     know", "and now I finally understand why"). One- or two-word lines get their own shot.
   Pitch 5 premises first and keep the one a 12-year-old would most want to share.
2. **Voice.** ElevenLabs `creative_generate_speech`: the voice_id in VOICE AND PACE,
   model `eleven_multilingual_v2`, `generations_count` 1, prompt = all lines joined by spaces
   exactly as written in the story. Poll `creative_get_flow_run_status` until done. Download the
   mp3 from the media `url` with curl to `public/vo/<id>.mp3`. Save the `words` array from the
   same status result to a JSON file (if `words` is missing, the script was too long: shorten it
   and generate again).
3. **Story file.** Copy an existing story (e.g. `src/stories/garden.tsx`) to
   `src/stories/<id>.tsx`, give it a new `id` (PascalCase, used as the render name), `title`,
   `voiceover: "vo/<id>.mp3"`, `post` text, and one entry in `lines` per script line (each
   `text` must be the exact spoken words). Register it in `src/stories/index.ts`.
4. **Timings.** `python3 scripts/apply_voice.py src/stories/<id>.tsx words.json` writes exact
   line and word timings (it checks every word matches the voice).
5. **Check.** `npx tsc --noEmit`, then `node scripts/qa.mjs <Id> /tmp/qa 1.5 0.25` renders stills;
   tile them (`ffmpeg -pattern_type glob -i '/tmp/qa/f*.jpg' -vf tile=12x3 sheet.jpg`) and look:
   faces in frame, nothing cut off, captions readable.
6. **Render.** `node scripts/render_chunked.mjs <Id> out.mp4 <workDir>` (resumable; or `./render.sh <Id> out.mp4`) (keep `--concurrency=1`, it is in the script; higher
   values produce garbled frames). Then `python3 scripts/deglitch.py out.mp4 x --dry` must say
   `0 glitched`. Rendering takes about 1.5 s per frame (a 40 s video is about 60 minutes),
   so run it in the background with a long timeout.

## Main character: Durt Dingus (from Dec 14, 2026)

The owner chose their own avatar, **Durt Dingus**, as the star of every new video. Durt is always the narrator ("I"), named Durt when someone says his name.
- Look: `DURT` in `src/stories/cast.ts` (brown slick hair, navy jersey with maroon stripes, "DINGUS 67" on the back, white track pants with black side stripes, white shoes). Spread it into the Character: `<Character {...DURT} name="DURT" nameColor="#ffd23f" ... />`.
- Never change his outfit or hair for a story; props (shades, crown, phone) are fine.
- Keep his face and the DINGUS 67 back visible in at least a few shots.

## Look (applies to every shot automatically)
- `src/three/SceneFX.tsx`: soft sun shadows that follow the camera, ambient occlusion,
  depth of field focused on the camera's look point (close-ups get a blurred background,
  wides stay sharp), bloom on lights, ACES tone mapping, vignette, SMAA.
- `src/three/textures.ts`: procedural textures. `Box` takes `tex` ("jeans", "shirt", "brick",
  "siding", "shingle", "wood", "concrete", "asphalt", "grass", "marble", "carpet", "plaster",
  "leaves", "none") with `rep` repeats and `round` for bevelled edges. Untextured small
  boxes get a subtle "part" grain automatically. Avatars already use textured clothes.
- Daytime maps: use `<DaySky />` and `<SunLights />` from World.tsx instead of NightSky/NightLights.
- Film like a real Roblox creator: mix wides with extreme close-ups (feet, hands, face,
  a prop), slow push-ins, and a low camera at character height.

## Building blocks
- Sets (`src/three/Sets.tsx`): TownSet (night suburb + party house), MansionSet, HotelExteriorSet,
  CorridorSet, LobbySet, InteriorSet, ObbySet, GardenSet. Make a new set when the story needs a
  new place (school, forest, beach, mall, prison, sky island…): reuse World.tsx pieces.
- World pieces (`src/three/World.tsx`): NightSky, Moon, NightLights, Ground, Road, House,
  StreetLamp, Car, Tree, Hills, PartyLights, Sign.
- Characters (`src/three/Character.tsx`): Character (face: smile/grin/wink/neutral/frown/shock/
  evil/sad/blank; hair: bacon/slick/long/spiky/none; name tags), Dog, Basketball, Box, TextPlane.
  Cast presets in `src/stories/cast.ts`: ME, MAX, MOM, RICH, BACON.
- Overlays (`src/engine/Overlays.tsx`): CurrencyCounter (Robux), ClockHud, ChatBubble, BannedPanel,
  Flash. Motion helpers in `src/engine/motion.ts` (travel, turn, smooth…).

## Rules that keep it looking good
- Show the place (owner, Dec 27 2026: "Occasionally zoom out and show where this scene is happening instead of just talking about it"): once or twice
  per video, when the story moves somewhere new, one wide or high shot of the whole house, street or town around the characters, then back in close.
- Hard cuts only. **Every line gets a clearly different camera** (angle, distance or subject):
  two similar framings back to back look like a glitch (jump cut).
- Keep characters' heads inside the frame (head centre is about y=4.6).
- No strobing: light flicker must be slow and soft.
- Original characters and places only: no real games' maps, logos or characters.

## What performs best (Buffer analytics, Dec 18, 2026; owner: "see what performs the best and make videos similar to that")
- **Update Dec 31, 2026 (live YouTube counts):** "My Brother Broke The Window. I'm GROUNDED Until March." has 8.2K views about a day after upload, the 4th best Roblox Short so far (Mom videos 24K, 15K, 13K). "Wait here" has 1.3K after a few hours. So family trouble the narrator gets blamed for works: put a brother, Mom or Dad at the centre of the action stories.
- **Update Dec 28, 2026 (live YouTube counts, `reports/Channel views and best videos.md`):** 15 public Shorts, 76,510 views; 4 of them bring 78%. Mom's words come true 24,476, Food at home 15,661, Mom made of money 13,138, Dad "when I was your age" 6,422; every other settled video 1,307-1,811. Parent rules hit 4 of 6 times (Mom rules 3 of 3, a famous parent saying in the title 3 of 3), all other topics 0 of 8. The six parent videos are also the six shortest (27-34 s), so topic and length cannot be separated: do both. Videos stop growing after a few days. Over 1,900 views = above the usual band, over 5,000 = a hit. Next: a famous MOM SAYING taken literally, 27-34 s, in the real Roblox look.
- YouTube winners, 10x every other video: "everything a mom says comes true, so I made her play Roblox" (24,448 views, 591 likes, 34 s) and "every time Mom says we have food at home, the fridge grows" (15,647 views, 31 s). Every other YouTube Short got 1,300-1,800 views, long ones included.
- Instagram best: "siblings swap bodies when they fight" (2,931 views, 38 s), "a bell rings every time a parent lies" (2,199). Shorts keep ~50-60% of the video watched; 2-minute videos keep 25-50% and three of four longs got under 300 Instagram views.
- TikTok is flat (~80-200 views) for everything; it does not decide anything yet.
- So: (1) SHORT wins: 30-40 s. (2) FAMILY premises win: a rule about Mom, Dad, siblings or grandparents, ideally built on a phrase every kid has heard from a parent ("we have food at home", "because I said so", "money doesn't grow on trees", "I'm not asking again", "ask your father", "go to your room", "I'll turn this car around", "when I was your age"), taken literally. (3) Dark-funny tone and real dollars stay, but money is a prop, not the premise.
- From Dec 19 both daily slots are SHORT family-rule videos (see the daily scheduled task). A LONG only when the owner asks, or once a LONG beats the average SHORT on YouTube.

## Mix of lengths (owner, Dec 15, 2026: "Don't make all the videos 2 minutes, you can also make some 40 seconds")
Make both lengths every day, never all long:
- **11:30 AM slot: SHORT, about 40 s** (35–45 s; hard limit 50 s). About 115–135 words in
  12–18 short lines, under 750 characters, one voice take (about 400 credits). Same tone and
  loop rules, but compress the beats: rule (0–3 s), Durt's bad spot, a three-step dollar ladder,
  a flip, a 2–4 word tag that loops. fps 30 is fine; about 1,200 frames (~30 min render).
- **6:00 PM slot: LONG, about 2:00** (the section below).
- Once our own posts have 3+ days of views, lean the mix toward whichever length does better,
  but keep at least one SHORT every two days and one LONG every two days.

## Long format (~2:00 story Shorts, from Dec 15, 2026)
Modelled on the biggest Roblox story Shorts (see `../reports/Butterbloxe Roblox story format.md`),
but about 2 minutes long (the owner's choice, to keep ElevenLabs credits affordable).
The finished video must be **110–125 s** (YouTube counts up to 3:00 as a Short).
- **fps: 30** in the story (`fps: 30,` next to `title`). About 3,600 frames, roughly 1.5 hours
  with `render_chunked.mjs`. Start it early; it resumes if stopped.
- **Script:** our "Roblox" voice speaks about 4 words a second, so 110–125 s is about
  **440–490 words**, in 32–45 short lines (one shot each). Write it as one story, then split
  it at line boundaries into **parts of at most 700 characters** (usually 4 parts).
  Costs about 1,500 ElevenLabs credits.
- **Voice:** voice each part once (same voice, model and settings as above, `generations_count` 1),
  download each mp3 and save each part's `words` array, then join them:
  `python3 scripts/merge_voice.py public/vo/<id>.mp3 words.json p1.mp3 p1.json p2.mp3 p2.json …`
  and run `apply_voice.py` with the merged `words.json`. Check the merged length before building.
- **Beats** (times for a 120 s video):
  1. Hook, 0–3 s: the world rule or the strange thing, in one line.
  2. Setup, 3–18 s: who I am, what everyone else has, why I am different.
  3. First trouble, 18–45 s: it goes wrong; end on a cliffhanger line about 0:45.
  4. Bigger trouble, 45–80 s: stakes rise (family, the whole town, a rival); second cliffhanger
     about 1:20.
  5. Twist, 80–105 s: the rule or power works differently than everyone thought; I use it.
  6. Payoff, 105–120 s: a satisfying win or a gut-punch, and a last line that leads back to line 1.
  Every 10 seconds or so something new must happen. No filler lines.
- **Stories that work in this format:** a creature or fantasy animal (I hatch, find or become it);
  a superpower that has a cost; a world where everyone has a counter (a number, a timer, a
  meter above their head); now and then a family story with heart. Avoid horror, sci-fi and
  disaster stories (they do far worse). Never reuse another channel's premise or title.
- **Sets:** build the story around 3–5 places so the render stays manageable, but vary the
  camera on every line.
- **Titles:** "The <Noun> <emoji>": two words, Title Case, one emoji, no ? or !, no hashtags in
  the title (e.g. "The Fox 🦊", "The Meter 📊"). Pick our own nouns.
