# Good vs bad Roblox story Shorts on TheDeepEnd: teardown of the files and scripts

**How this was done.** All 20 video files were opened with ffmpeg: frames at 0, 0.5, 1, 2 and 3 s, one frame per spoken line (every third line for the two long videos), and the first and last frame side by side. Scripts and timings come from the story files. Brightness, motion and darkness were measured on the real files. Views are the Jan 1, 2027 numbers given in the task. They were not re-checked here.

**Groups.** GOOD = 7 videos (6.4K to 24K). BAD = 12 videos (1.3K to 1.8K).

**How sure can this be?** Only 19 videos, and about 30 features were compared after the views were already known. At that rate one or two will look real by luck. "p" is the chance of a split this uneven by luck alone, before correcting for that (Fisher exact test for yes/no features, exact rank test for numbers). Treat p = 0.01 as a good lead, not proof. Items marked **(judged)** were coded by eye or by reading, not measured.

**File names used below.** Story files are in `roblox-3d/src/stories/`, videos in `videos/roblox/`.

## First frame and first 3 seconds: what do the good ones share?

### Takeaway
The good ones show a parent or sibling from frame 0 in every case. Fast action, a big face and a short hook do NOT separate good from bad: the four biggest videos all open almost still, and the video with the most motion in its opening (rocket car) is a flop.

### Cited Findings

| Video | Views (K) | Frame 0 (seen) | By 3 s (seen) | First words |
|---|---|---|---|---|
| Mom's words | 24 | Dim kitchen, Durt's old avatar and Mom standing at a table. Nothing happens | Close-up of Mom's angry face | In this world, everything a mom says out loud comes true |
| Wait here | 17 | Very bright store, Durt with a bird in a nest on his head, Mom shocked with her feet in pink goo | Mom full size, stuck | In this town, when somebody says, wait here, your feet get stuck |
| Food at home | 15 | Mom small in front of a house, a fridge poking out of the roof | The fridge has grown taller than the house, Mom's chat bubble reads "We have food at home." | In this world, every time a mom says we have food at home, her fridge grows |
| Made of money | 13 | Same dim kitchen, Durt and Mom | Big text "MOM'S WORDS COME TRUE", then Durt asks for money | In this town, everything a mom says comes true |
| Police chase | 10 | One yellow house on giant wheels, giraffe in the roof, Mom driving, police behind | Dad putting the wheels on | The police are chasing my house |
| Brother/window | 9.1 | Durt (worried) and his brother (laughing) racing at the camera | Mom with GUILTY and INNOCENT signs | In this town, whoever tells Mom first is innocent |
| Your age | 6.4 | Same dim kitchen, Dad pointing, Durt crying | Dad starts to shrink | In this town, every time a dad says when I was your age |
| Siblings swap | 1.8 | Same house, two angry siblings | "SWAP" text | In this world, every time siblings fight, they swap bodies |
| Rocket car | 1.7 | Three cars, school, sign, clock, papers. The nearest faces are two strangers, our family is tiny in the car behind | Dad and two rockets | In this town, every car has a rocket |
| Rewind | 1.7 | Durt alone, facing the camera, still | Same picture with "10 SECONDS" text | In this town, I can rewind time by ten seconds, but |
| No homework | 1.7 | Two dark houses, nobody | The sun is up, still nobody | In this town, the sun only rises if |
| Parents can't lie | 1.7 | A bell, nobody | Parents appear at about 2 s | In this world, a bell rings every time a parent lies |
| Dog snitches | 1.5 | Durt and the dog, still | Close-up of the dog | In this town, pets can talk, but only to snitch on you |
| Richest kid | 1.5 | Night, a mansion, a tiny stranger | The stranger's face in the dark | In this town, the richest kid is always the biggest thief |
| Midnight | 1.5 | Night street, tiny crowd | Durt alone in the dark | In this town, everyone goes out partying at night |
| Permission slip | 1.4 | Durt alone writing on a board, half turned away | A stranger stopped at a gate | In this town, nobody goes anywhere without a permission slip |
| Dad's words | 1.4 | Same dim kitchen, Durt, Dad, Mom at the edge | Dad's face; the big text is cut off on the left edge ("00% DAD JOKES") | In this town, everything a dad says comes true |
| Egg | 1.3 | Durt, cake, egg, Mom half cut off | A grey egg in front of Durt's face | In this town, every kid gets a pet egg |
| Words cost $1 | 1.3 | Durt alone in front, two strangers cut off at the sides | "1 WORD = $1" text, then Dad | In this town, every word you say costs one dollar |

Source for the table: the video files in `videos/roblox/` and [the story files](file:///home/user/thedeepend-videos/roblox-3d/src/stories/).

- **Family member in frame 0: good 7 of 7, bad 4 of 12** (swap, dad's words, rocket car but tiny, egg but cropped), p = 0.013 (judged). — [video files](file:///home/user/thedeepend-videos/videos/roblox/)
- **Motion in the first half second does not separate them.** Average change per pixel between frames 0.1 s apart: Mom's words 1.2, wait here 2.5, food at home 1.6, made of money 0.9. Police chase 13.7, brother 16.1. Rocket car 23.6 (the highest of the 19), permission slip 13.7. p = 0.70. — [video files](file:///home/user/thedeepend-videos/videos/roblox/)
- **The very same dim kitchen opening** gave 24K, 13K and 6.4K, and also 1.4K (dad's words). So that first picture alone did not make or kill a video. — [momwords.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/momwords.tsx), [dadwords.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/dadwords.tsx)
- **Face size does not separate them (judged).** The two biggest faces in frame 0 are in permission slip and rewind, both flops. Food at home and police chase have tiny faces and are hits. — [video files](file:///home/user/thedeepend-videos/videos/roblox/)
- **Hook length does not separate them.** First line: good median 11 words, bad 10.5; end of the first line 2.8 s vs 2.7 s (p = 0.85 and 0.84). Two hits have the long openers: wait here 15 words, your age 20. — [waithere.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/waithere.tsx), [yourage.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/yourage.tsx)
- First mention of a family member within the first 10 spoken words: good 6 of 7 (wait here says "mom" at word 26, but Mom is on screen from frame 0), bad 3 of 12, p = 0.02. — [story files](file:///home/user/thedeepend-videos/roblox-3d/src/stories/)

### Inferences
- What seems to work in the opening is "a kid and his mom or dad, with something odd between them", not "the biggest stunt first". The ACTION FIRST rule (frame 1 at full speed) is not supported by these 19 videos. It is not disproved either: police chase and brother/window open fast and did well.
- A frame 0 with ONLY strangers, objects or an empty street is found only in bad videos here: no homework, bells, richest kid, midnight. Rocket car comes close, with two strangers in front.

### Gaps
- "Stayed to watch" and the retention curve are not available, so nobody can say from here at which second viewers left.

## Premise: how fast is it clear, and does every kid know it from home?

### Takeaway
This is the strongest difference. In all 7 good videos a parent or sibling causes the trouble, and in 5 of them the trouble is a sentence every kid has heard at home, taken literally. None of the 7 videos without a parent or sibling as the cause was a hit.

### Cited Findings
- **A parent or sibling causes the trouble: good 7 of 7, bad 5 of 12** (swap, parents can't lie, dad's words, rocket car, permission slip), p = 0.017 (judged). The other 7 (rewind, homework, dog, richest kid, midnight, egg, words cost $1) all stayed at 1.3K to 1.7K. — [story files](file:///home/user/thedeepend-videos/roblox-3d/src/stories/)
- **A real parent sentence taken literally: good 5 of 7, bad 2 of 12**, p = 0.045 (judged). Good: "I'd freeze without a jacket", "my room was a pig sty", "if I made that face again, it would stay that way"; "wait here"; "we have food at home"; "Do you think I'm made of money?"; "When I was your age". Bad: dad's words, and parents can't lie ("dinner's ready in five minutes"). — [momwords.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/momwords.tsx), [waithere.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/waithere.tsx), [fridge.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/fridge.tsx), [madeofmoney.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/madeofmoney.tsx), [yourage.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/yourage.tsx), [bells.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/bells.tsx)
- The two good videos without such a sentence still come from family life: a brother who blames you (9.1K) and a dad who puts wheels on the house (10K). — [tellmom.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/tellmom.tsx), [chase.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/chase.tsx)
- **Sound off in the first 3 s (judged) does not separate them:** the rule can be guessed from the pictures in 5 of 7 good and 5 of 12 bad (p = 0.35). Mom's words (24K) fails this test: a kitchen and an angry face. — [video files](file:///home/user/thedeepend-videos/videos/roblox/)
- The public video "Food at home?!" (DzCmnFBmEzY) is **food-at-home-fridge.mp4**. It was posted Dec 13 and is 31.0 s long; the fridge file is 30.98 s and NOTES.md lists it for Dec 13. The restaurants file was made on Dec 20, is 27.2 s long, and is listed as never shown on this channel. — [NOTES.md](file:///home/user/thedeepend-videos/NOTES.md), [earlier view notes](file:///home/user/thedeepend-videos/research_notes/Channel%20views%20and%20best%20videos/thedeepend_views.md)

### Inferences
- A kid does not need the rule explained when the sentence is already in their head. That may be why long openers (15 to 20 words) still work for these videos.
- "Has a parent in it" is needed here but not enough: 5 flops have a parent or sibling as the cause too.

### Gaps
- Mom and Dad cannot be compared fairly: the Dad rules are only three videos (6.4K, 1.4K, and rocket car at 1.7K after a day).

## Script: words, pace, simplicity, jokes, cause and effect

### Takeaway
Word count, speed, pauses, number of people, number of places and the three-step joke ladder are the same in both groups. What differs is how simple the sentences are: every good script reads at a 2nd-grade level or easier, and 8 of 12 bad ones are harder.

### Cited Findings

| Measured on the files | Good (median) | Bad (median) | p |
|---|---|---|---|
| Reading grade (Flesch-Kincaid formula with a rough syllable counter, so compare the videos with each other, not with school books) | **1.2** (range 0.0 to 2.0) | **2.6** (range 0.9 to 3.3) | **0.008** |
| Words in the script | 126 | 125 | 0.69 |
| Words per minute over the whole video | 223 | 221 | 0.92 |
| Share of the time with no voice | 20% | 5.5% | 0.37 |
| Seconds per shot (one shot per line) | 2.0 | 2.2 | 0.20 |
| Words per sentence | 5.8 | 6.3 | 0.26 |
| Length in seconds | 33.8 | 34.7 | 0.47 |

Source: [story files](file:///home/user/thedeepend-videos/roblox-3d/src/stories/) and [video files](file:///home/user/thedeepend-videos/videos/roblox/).

Per video:

| Video | Views (K) | Seconds | Words | Words/min | No voice | Sec/shot | Reading grade | Overall brightness (0 to 255) | Dark frames | Overall motion |
|---|---|---|---|---|---|---|---|---|---|---|
| Mom's words | 24 | 33.8 | 128 | 227 | 8% | 2.0 | 2.0 | 87 | 2% | 4.9 |
| Wait here | 17 | 36.3 | 126 | 208 | 24% | 2.1 | 0.0 | 155 | 0% | 7.0 |
| Food at home | 15 | 31.0 | 132 | 256 | 3% | 1.9 | 1.7 | 125 | 0% | 5.9 |
| Made of money | 13 | 27.5 | 102 | 223 | 20% | 2.1 | 1.5 | 87 | 0% | 2.5 |
| Police chase | 10 | 35.6 | 107 | 180 | 38% | 2.0 | 0.1 | 127 | 0% | 12.3 |
| Brother/window | 9.1 | 39.7 | 122 | 184 | 20% | 1.7 | 1.2 | 129 | 0% | 7.1 |
| Your age | 6.4 | 27.9 | 127 | 273 | 3% | 2.2 | 0.7 | 92 | 0% | 2.3 |
| Siblings swap | 1.8 | 37.7 | 121 | 192 | 8% | 2.7 | 2.5 | 93 | 17% | 4.2 |
| Rocket car | 1.7 | 29.1 | 116 | 239 | 12% | 1.5 | 0.9 | 121 | 5% | 13.6 |
| Rewind | 1.7 | 137.1 | 519 | 227 | 5% | 2.6 | 2.6 | 100 | 4% | 4.3 |
| No homework | 1.7 | 34.5 | 122 | 212 | 9% | 1.8 | 3.3 | 61 | 65% | 4.2 |
| Parents can't lie | 1.7 | 30.8 | 127 | 248 | 5% | 1.4 | 1.6 | 79 | 25% | 6.9 |
| Dog snitches | 1.5 | 36.1 | 148 | 246 | 4% | 2.8 | 2.6 | 78 | 30% | 2.4 |
| Richest kid | 1.5 | 34.8 | 126 | 217 | 6% | 2.2 | 3.3 | 74 | 42% | 6.7 |
| Midnight | 1.5 | 34.3 | 124 | 217 | 8% | 2.3 | 2.7 | 47 | 77% | 5.6 |
| Permission slip | 1.4 | 34.3 | 106 | 186 | 25% | 1.9 | 3.1 | 123 | 0% | 7.0 |
| Dad's words | 1.4 | 28.3 | 110 | 233 | 4% | 2.2 | 1.6 | 84 | 2% | 3.8 |
| Egg | 1.3 | 141.1 | 521 | 222 | 4% | 2.9 | 2.9 | 79 | 33% | 2.9 |
| Words cost $1 | 1.3 | 34.9 | 128 | 220 | 4% | 2.2 | 1.2 | 103 | 0% | 3.3 |
| **Left behind (new)** | ? | 29.9 | 121 | 243 | 12% | 1.6 | 0.5 | 129 | 0% | 13.3 |

- Harder words found only in flops: permission, signature, certificate, interest, insurance, usernames, conversation. Good scripts have hard words too, just fewer: "exaggerates", "arrested", "detention". — [permission.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/permission.tsx), [dadwords.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/dadwords.tsx)
- People in the story (judged, medians 4 and 4): brother/window has 8 and is a hit, siblings swap has 2 and is a flop. Places (judged): food at home and police chase each have about 6 and are hits, the same as rocket car. — [story files](file:///home/user/thedeepend-videos/roblox-3d/src/stories/)
- A three-step ladder (three examples, each bigger) is in all 7 good videos, but also in 10 of 12 bad ones (judged). — [story files](file:///home/user/thedeepend-videos/roblox-3d/src/stories/)
- Lines that start with so, but, then, because, and, by, now or which: good 12% to 56%, bad 5% to 53%. No clear split. — [story files](file:///home/user/thedeepend-videos/roblox-3d/src/stories/)
- First visible effect of the rule: good between 0 and about 7 s, bad mostly the same. Only richest kid, midnight and rewind really start late. — [story files](file:///home/user/thedeepend-videos/roblox-3d/src/stories/)
- **The kid does something that changes the story: good 7 of 7, bad 9 of 12 (judged), p = 0.26.** Weak alone, but the three that lack it are dad's words, rocket car and midnight. Rocket car never uses the word "I" once: only Dad acts. — [rocketcar.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/rocketcar.tsx), [dadwords.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/dadwords.tsx)

### Inferences
- **Three checks together** fit the data best: (1) a parent or sibling causes the trouble, (2) reading grade 2.0 or lower, (3) under 10% dark frames. Good: 7 of 7 pass. Bad: only 2 of 12 pass (dad's words, rocket car). The checks were chosen after seeing the views, so they will do worse on new videos.
- The two that pass and still flopped are also the two parent stories where Durt only watches. That is a good idea to test, based on two videos.
- Speaking speed is not the problem. Dense, fast videos are hits (your age 273 words a minute, food at home 256) and slow ones are hits (police chase 180). Within the 5 new-look videos the three hits are slower (180 to 208) than rocket car (239), but permission slip (186) was slow and flopped.

### Gaps
- The two long videos (over 2 minutes) are both flops. Two is too few to judge length, and both also have no parent rule.

## Picture: look, brightness, cuts, action, day or night

### Takeaway
Night is the clearest picture difference: 7 of 12 bad videos have 10% or more dark frames, 0 of 7 good ones do. The new real-Roblox look is not proven better, and more motion is not better.

### Cited Findings
- **Dark frames (average brightness under 60 of 255): good 0% to 2%, bad median 21%.** Split at 10%: good 0 of 7, bad 7 of 12 (swap, homework, bells, dog, richest kid, midnight, egg), p = 0.017. — [video files](file:///home/user/thedeepend-videos/videos/roblox/)
- Overall brightness: good median 125, bad 81.5, p = 0.02. First frame: 114 vs 95.5, p = 0.05. — [video files](file:///home/user/thedeepend-videos/videos/roblox/)
- But Mom's words and made of money are only 87, next to dad's words at 84. Dim indoor light did not stop a hit. Long night scenes are the thing found only in flops. Hits have at most one short dark moment (the moon at the end of Mom's words, one bedroom shot in brother/window). — [video files](file:///home/user/thedeepend-videos/videos/roblox/)
- **Look:** old rounded look 4 hits of 14; new real-Roblox look 3 hits of 5 (brother 9.1, wait here 17, chase 10; flops permission slip 1.4, rocket car 1.7), p = 0.3. — [NOTES.md](file:///home/user/thedeepend-videos/NOTES.md)
- **Overall motion:** good median 5.9, bad 4.3, p = 0.61. Within the new look: wait here 7.0 (17K), brother 7.1 (9.1K), chase 12.3 (10K), rocket car 13.6 (1.7K), permission slip 7.0 (1.4K). The quietest hit, made of money, is almost still (2.5) and mostly two people standing in rooms. — [video files](file:///home/user/thedeepend-videos/videos/roblox/)
- Cuts: one shot per line in nearly every video, 1.4 to 2.9 s long, no split. — [story files](file:///home/user/thedeepend-videos/roblox-3d/src/stories/)
- Sound level does not explain the Mom and Dad gap: Mom's words -12.7 LUFS, dad's words -19.3, made of money -20.0 (a hit). — [video files](file:///home/user/thedeepend-videos/videos/roblox/)

### Inferences
- Night is tangled up with topic: the night videos are mostly the scary, rich-kid, homework and dog stories. Bells is the one parent video that turns dark halfway (3 AM basement), and it flopped too.
- The bright look is safe to keep: wait here is the brightest video of all (155) and the best of the new ones.

### Gaps
- Nothing here tests the new look alone. The new videos also got easier scripts (from Dec 30) and were uploaded by hand.

## Ending and loop: does it lead back, is there a twist, something to argue about?

### Takeaway
Every good video has a last line that leads back to the first, but so do 7 of 12 bad ones. A loop seems to be a minimum, not a reason for success. Ending on the same picture is not required.

### Cited Findings
- **Last line leads back into line 1 (judged): good 7 of 7, bad 7 of 12** (rocket car, rewind, bells, richest kid, midnight, permission slip, words), p = 0.11. — [story files](file:///home/user/thedeepend-videos/roblox-3d/src/stories/)
- Best ones: "So I told him." then "In this town, when somebody says, wait here"; "we have food at home." then "every time a mom says we have food at home"; "Nothing happened. Only moms." then "everything a mom says comes true". — [waithere.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/waithere.tsx), [fridge.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/fridge.tsx), [madeofmoney.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/madeofmoney.tsx)
- **Same picture at the end and start:** wait here, chase, brother, your age match, but Mom's words (24K) and food at home (15K) end on a totally different picture. Among the bad ones richest kid, midnight and permission slip match almost perfectly and still flopped. — [video files](file:///home/user/thedeepend-videos/videos/roblox/)
- **Twist:** both groups have one in nearly every video. In the good ones the parent's sentence often comes back at the end: Durt says it himself in three ("Wait here, Mom", "Do you think I'm made of money?", "When I was your age..."), and in food at home Mom says it again at the burger place. That is 4 of 7 good and 0 of 12 bad (judged). — [story files](file:///home/user/thedeepend-videos/roblox-3d/src/stories/)
- **Likes do not predict views.** On Dec 28: egg 31 likes on 1,332 views (2.3%), rewind 35 on 1,729 (2.0%), food at home 54 on 15,661 (0.3%), made of money 101 on 13,138 (0.8%), Mom's words 589 on 24,476 (2.4%). Comments were 0 to 8 per video. — [earlier view notes](file:///home/user/thedeepend-videos/research_notes/Channel%20views%20and%20best%20videos/thedeepend_views.md)

### Inferences
- "The sentence comes back" is the one ending trick that appears only in good videos. It is a side effect of having a famous sentence as the premise, so it is not separate proof.
- There are too few comments to say whether an argument in the comments helps.

### Gaps
- Average percentage viewed, which would show whether loops cause rewatching, was not available.

## Three pairs: rocket car vs police chase, Mom's vs Dad's words, wait here vs permission slip

### Takeaway
Rocket car lost the "this is MY family's problem" part. Dad's words lost the real-life threats and the kid's plan. Permission slip left the kid and Mom for eight seconds to tell side stories about strangers. Each is one pair with several changes at once.

### Cited Findings

**Police chase (10K) vs rocket car (1.7K after about a day)**

| | Police chase | Rocket car |
|---|---|---|
| Live title | The Police Are CHASING My House. | In This Town, Every Car Has A ROCKET. Ours Won't STOP. |
| First line | "The police are chasing my house." My problem, now | "In this town, every car has a rocket." A fact about everybody |
| Frame 0 | One odd object in the middle of an empty road, family visible in it | Three cars, school, sign, clock, flying papers; strangers in front, family tiny behind |
| How odd is it? | A house cannot drive | A flying car is a common cartoon idea |
| Who chases? | Police from the first line to the end | Nobody. "Late for school" is dropped after line 2 until line 17 |
| Middle | One new thing each time, and it stays (clean house, giraffe) | The same beat twice: "make it stop!", "So my dad pushed the button" |
| What Durt does | Throws out the bed sheet and saves the house | Nothing. No "I" in the script |
| Pace | 180 words/min, 38% no voice, 2.0 s per shot, motion 12.3 | 239 words/min, 12% no voice, 1.5 s per shot, motion 13.6 |

Sources: [chase.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/chase.tsx), [rocketcar.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/rocketcar.tsx), [UPLOAD_QUEUE.md](file:///home/user/thedeepend-videos/videos/UPLOAD_QUEUE.md).

- Rocket car really is behind for its age: brother/window had 8.2K about a day after upload and wait here 8.7K by the day after upload. But wait here had only 1.3K after a few hours, so a slow start can still turn. — [RECIPE.md](file:///home/user/thedeepend-videos/roblox-3d/RECIPE.md)
- The upload queue marks BOTH police chase and rocket car as live on Dec 31, so the two may have gone up on the same date. — [UPLOAD_QUEUE.md](file:///home/user/thedeepend-videos/videos/UPLOAD_QUEUE.md)
- The planned title was "My Dad Put A ROCKET On Our Car." The live one replaced the family with a rule about the town. — [rocketcar.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/rocketcar.tsx), [UPLOAD_QUEUE.md](file:///home/user/thedeepend-videos/videos/UPLOAD_QUEUE.md)

**Mom's words (24K) vs Dad's words (1.4K)**

| | Mom's words | Dad's words |
|---|---|---|
| What the parent says | Things real moms say to a kid: you'll freeze, pig sty, your face will stay that way | Word games: "Hi Hungry, I'm Dad", "raining cats and dogs" |
| What happens | To the kid's own body and room, seen within 2 s: ice cube, pigs on the bed, stuck face | A birth certificate to read, 41 pets, Dad in a bank vault |
| Who acts | Durt makes a plan at 14.7 s and teaches Mom Roblox | Durt asks for $5, then watches |
| Grown-up jokes | None needed | "He earns two percent interest. Best job he's ever had." |
| Ending | Moon, and Mom keeps reminding them why | "I'll be right back", which does not lead to line 1 |

Sources: [momwords.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/momwords.tsx), [dadwords.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/dadwords.tsx).

- **The best check is a third video.** Made of money (13K) has the same rule as Mom's words, the same kitchen as dad's words, nearly the same length (27.5 vs 28.3 s), and the same gag as dad's words (asks for $5, the parent turns into money). So the gag, the room and the look were not what sank dad's words. What differs: Mom instead of Dad, one joke followed to the end instead of three separate ones, Durt takes the money himself, and he says the line back. — [madeofmoney.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/madeofmoney.tsx), [dadwords.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/dadwords.tsx)

**Wait here (17K) vs permission slip (1.4K)**

| | Wait here | Permission slip |
|---|---|---|
| Story in one line | My feet are stuck until Mom comes back | I sell fake slips, then sign one for my own mom as Grandma |
| Durt on screen | In all 17 shots | In about 9 of 18. Gone from 5.8 to 14.2 s |
| People | Durt, Mom, the store man | Dad, Grandma, bus driver, mayor, the mayor's mom, burglars, Mom |
| Places | One store (plus its front and the toy aisle) | About ten |
| The rule on screen | Pink goo on the feet in almost every shot | Slips of paper to read |
| Reading grade | 0.0 | 3.1 |
| Twist | Said out loud: "Wait here, Mom. And her feet got stuck." | Must be worked out: "Turns out, Grandma has a name." |

Sources: [waithere.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/waithere.tsx), [permission.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/permission.tsx), frames from both videos.

- Counter-example: brother/window (9.1K) also leaves the family for 8 s (mayor, tree, robber, bank, 16.8 to 24.8 s). It comes after 16 s of family trouble, not at 6 s. — [tellmom.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/tellmom.tsx)

### Inferences
- In all three pairs the better video keeps one simple problem that belongs to the kid and his parent, and repeats it bigger. In the worse one the kid becomes a watcher or the story wanders off.

### Gaps
- Every pair differs in at least five ways at once, so no single cause can be proved. Permission slip was also posted through Buffer at 10:28 PM, while wait here was uploaded by hand on Dec 30.

## Left behind (My Family Went To The Beach WITHOUT Me): right and wrong

### Takeaway
It passes all three checks, and its first 6 seconds are the best opening of the action videos. After that it turns into a row of random rides and has the same speed and motion as rocket car. My guess is that it beats rocket car, but nothing in the file points to a wait-here size hit.

### Cited Findings

**Right**
- A real kid fear with a clear problem by 3.9 s: "the last one to the car gets left behind", "I couldn't find my shoe", "So my family went to the beach without me." — [leftbehind.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/leftbehind.tsx)
- Frame 0 tells it without sound: the family car drives off, the brother holds up both shoes, Durt runs after it in a duck ring. — [left-behind.mp4](file:///home/user/thedeepend-videos/videos/roblox/left-behind.mp4)
- First-person title with the family in it, unlike rocket car's live title. — [UPLOAD_QUEUE.md](file:///home/user/thedeepend-videos/videos/UPLOAD_QUEUE.md)
- Very simple words (reading grade 0.5), no dark frames, brightness 129. — [left-behind.mp4](file:///home/user/thedeepend-videos/videos/roblox/left-behind.mp4)
- Durt drives the story: he runs, rides, flies and gets there first. He wins against the family. — [leftbehind.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/leftbehind.tsx)
- The loop is strong in words and picture: "But I couldn't find my other shoe." and the last frame is the first frame. — [left-behind.mp4](file:///home/user/thedeepend-videos/videos/roblox/left-behind.mp4)

**Wrong**
- The rule does no work after line 3. Pizza man, cart, hill, party, balloons and bird are random events; none of them happens BECAUSE the last one is left behind. In wait here every beat is the same rule again. — [leftbehind.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/leftbehind.tsx)
- The family is off screen from about 8.3 to 19.9 s in the sampled frames (one per line). Only Durt, strangers and objects are there. — [left-behind.mp4](file:///home/user/thedeepend-videos/videos/roblox/left-behind.mp4)
- No parent sentence, and Mom only waves. — [leftbehind.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/leftbehind.tsx)
- The rule never hits the grown-ups. The obvious switch, Dad is last to the car and gets left at the beach, is not used. — [leftbehind.tsx](file:///home/user/thedeepend-videos/roblox-3d/src/stories/leftbehind.tsx)
- Pace twin of rocket car: 243 vs 239 words a minute, 1.6 vs 1.5 s a shot, 12% vs 12% no voice, motion 13.3 vs 13.6. — [video files](file:///home/user/thedeepend-videos/videos/roblox/)
- Durt's face is hidden in frame 0 (we see his back); it shows from about 1.5 s. The brother as shoe thief is never said, so small kids may miss it. Brother/window had a hidden culprit too and still got 9.1K. — [left-behind.mp4](file:///home/user/thedeepend-videos/videos/roblox/left-behind.mp4)

### Inferences
- It is a useful test. Same pace and motion as rocket car, but with a real family problem. If it lands well above 1.8K, the problem was the thing missing in rocket car. If it lands at 1.3K to 1.8K, "runaway ride" stories are the weak spot, and police chase was the exception.

### Gaps
- No views yet, so this is a judgement from the file only.

## Ranked list: what to change, and how sure

### Takeaway
Put a parent's famous sentence at the centre, let it hit Durt on screen, repeat it bigger three times, and let Durt use it back. Keep it bright and in very simple words. Stop treating speed and stunts as the goal.

### Cited Findings
Counts are from the sections above ([story files](file:///home/user/thedeepend-videos/roblox-3d/src/stories/), [video files](file:///home/user/thedeepend-videos/videos/roblox/)).

| # | Good ones do | Bad ones do | Support | Confidence | Exact change |
|---|---|---|---|---|---|
| 1 | A parent or sibling causes the trouble | The town, a pet, money or a power causes it | 7 of 7 vs 5 of 12 | **High** that it is needed here. It is not enough alone | No story without Mom, Dad or a sibling causing it in line 1 or 2 |
| 2 | A sentence kids hear at home comes true | An invented rule nobody has said to them | 5 of 7 vs 2 of 12 | **Medium-high** | Start from the sentence, then build the rule: "In this town, when a mom says ___, ___." |
| 3 | Words a 2nd grader can read | Permission, signature, certificate, interest | Grade 2.0 or less: 7 of 7 vs 4 of 12 | **Medium-high** | Check every script; rewrite until the grade is 2.0 or lower |
| 4 | Bright from start to end | Night streets, 3 AM rooms, black stages | 10%+ dark frames: 0 of 7 vs 7 of 12 | **Medium** (tangled with topic) | No night scenes. At most one short one at the end |
| 5 | Family member in frame 0 | Objects, strangers, empty streets, Durt alone | 7 of 7 vs 4 of 12 | **Medium** | Frame 0 = Durt plus the parent or sibling, both readable, one odd thing between them |
| 6 | Durt does something that changes the story | In dad's words and rocket car he only watches | 7 of 7 vs 9 of 12; explains the 2 flops that pass checks 1, 3 and 4 | **Medium-low** (really 2 or 3 videos) | One line by the middle that starts "So I ..." and works |
| 7 | The parent's sentence comes back at the end (3 times from Durt, once from Mom) | The ending is about something new | 4 of 7 vs 0 of 12 | **Medium-low** (goes with #2) | Second-last beat: Durt says Mom's sentence to Mom. Last line leads into line 1 |
| 8 | One rule repeated bigger, in every shot | Side stories or a new topic halfway (mayor, secret streamer, bank) | Wait here, food at home, made of money vs permission slip, bells, dad's words | **Medium-low** (judged, 6 videos; brother/window goes against it) | Every line must be the rule happening again. Never leave Durt and the parent for more than 2 lines before 15 s |
| 9 | "My" problem in title and line 1 | A fact about everybody | Police chase vs rocket car | **Low** (one pair; wait here opens with a general rule and won) | Title in first person with the family: "My Dad Put A ROCKET On Our Car.", not "Every Car Has A ROCKET" |
| 10 | Calm opening, one clear object | Three things flying at once | Rocket car (23.6) vs the top 4 (0.9 to 2.5) | **Low** (rocket car is one video; chase and brother open fast and won) | One odd thing in frame 0, easy to read. Add motion only when the joke needs it |

**What did NOT matter in these 19 videos:** script length, words per minute, pauses, hook length, number of people, number of places, a three-step ladder, face size, motion, same first and last picture, likes, "In this town" vs "In this world".

### Inferences
- Next video, in one shape: Mom or Dad says a real sentence to Durt in the first 5 s, it happens to Durt's body or room at once, three bigger steps in one or two bright places, "So I ..." plan, Durt says it back, Mom is hit by it, loop.
- Three finished files that never ran on YouTube here are cheap tests of #2, because they are already made: go-to-your-room (reading grade 1.7, no dark frames, Mom gets hit by her own rule) fits best. Turn-this-car-around and food-at-home-restaurants are at grade 2.3 and have more money jokes.

### Gaps
- **Luck.** Most videos stop at 1.3K to 1.8K, which looks like YouTube's first test. Some flops may be good videos that missed it.
- **Things that changed together from Dec 28 on:** new look, simpler scripts, action, first-person titles, and upload by hand instead of through Buffer. By hand: 3 hits of 4. Through Buffer: 4 of 15 (p = 0.12). The effect of upload method, or of a different "made for kids" setting, cannot be ruled out. — [NOTES.md](file:///home/user/thedeepend-videos/NOTES.md)
- **Rocket car is one day old.** Check it again after 3 to 7 days before calling it a flop for good.
- The screenshots that would settle most of this: "Stayed to watch" and the retention graph for wait here, rocket car, made of money and dad's words.
