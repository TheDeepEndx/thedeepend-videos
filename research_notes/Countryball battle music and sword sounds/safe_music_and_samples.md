# Safe battle music and instrument samples (checked 25 Dec 2026)

How to read these notes
- "Verified" = the file was really downloaded on this machine on 25 Dec 2026 and opened with ffprobe. Samples are in `/tmp/claude-0/s/347558349664/scratchpad/audio-finds/music/` (256 MB, one subfolder per source).
- Loudness (LUFS), "best 35 s" start points and "est." tempo were measured with ffmpeg ebur128 and librosa. librosa snaps to a coarse tempo grid, so treat "est." BPM as about +/-5%. "Official" BPM comes from the composer's catalogue data.
- **Nobody has listened to these files.** Mood and instrument words come from catalogue tags or file names. Someone must play the chosen 35 seconds and check for siren-like sounds, swooshes or risers before use.
- Several official pages (YouTube Help, incompetech.com, scottbuckley.com.au) are blocked here. Facts from them come from search-result excerpts, not from reading the full page. These are marked "(search excerpt)".

## Which complete epic, battle, taiko, Mongolian or Roman tracks exist on allowed hosts?

### Takeaway
Two GitHub mirrors solve the problem: a CC0 copy of FreePD.com (no credit needed) and a CC-BY copy of 1,653 audio files of Kevin MacLeod's music (credit needed). 0 A.D. has real taiko and Roman/Carthage music, but its share-alike licence and a commercial album make it a second choice. No complete Mongolian throat-singing track was found.

### Cited Findings

**Ranked shortlist: complete tracks (all Verified, all URLs returned HTTP 200)**

| # | Track | Best for | Licence | Length | BPM | Loudness | Best 35 s starts | Credit needed |
|---|---|---|---|---|---|---|---|---|
| 1 | Clash Defiant, Kevin MacLeod | Carthage vs Rome | CC BY | 376 s | 170 official | -11.1 LUFS | 168.4 s | Yes |
| 2 | Big Mojo, Kevin MacLeod | Mongols vs Japan | CC BY | 157 s | 171 official | -20.5 (needs gain) | 103.2 s | Yes |
| 3 | Strength of the Titans, Kevin MacLeod | Either | CC0 on FreePD, also CC BY on incompetech | 62 s | 85 official | -10.1 | 19.7 s | Give it anyway (see below) |
| 4 | Five Armies, Kevin MacLeod | Carthage vs Rome | CC BY | 156 s | 238 official (feels like 119) | -10.6 | 112.2 s | Yes |
| 5 | Honor Bound, Bryan Teoh | Either | CC0 | 171 s | 123 est. | -8.7 | 21.7 s | No |
| 6 | Exotic Battle, Kevin MacLeod | Mongols vs Japan | CC BY | 169 s | 124 official | -20.9 (needs gain) | 0.9 s | Yes |
| 7 | Prelude and Action, Kevin MacLeod | Either | CC BY | 99 s | 132 official | -13.1 | 11.1 s | Yes |
| 8 | Movement Proposition, Kevin MacLeod | Either | CC BY | 141 s | 126 official | -11.7 | 3.4 s | Yes |
| 9 | Black Knight, Rafael Krux | Carthage vs Rome | CC0 | 142 s | 89 est. | -14.5 | 66.3 s | No |
| 10 | Rulers of Our Lands, Rafael Krux | Either | CC0 | 139 s | 117 est. | -15.8 | 43.1 s | No |
| 11 | Desert Conflict (composer not tagged) | Carthage | CC0 | 160 s | 117 est. | -12.7 | 66.7 s | No |
| 12 | Juggernaut, Scott Buckley | Either | CC BY 4.0 on his site; Wesnoth lists CC BY-SA 4.0 | 222 s | 123 est. | -12.2 | 105.7 s | Yes, and it is in Content ID |
| 13 | Taiko_1 / Taiko_2, 0 A.D. | Mongols vs Japan | CC BY-SA 3.0 | 102 s / 177 s | 129 / 96 est. | -11.4 / -11.6 | 34.7 s / 93.0 s | Yes, plus share-alike |

**A. Kevin MacLeod mirror (GitHub)**
- The repo `seanpm2001/Kevin-MacLeod_SoftwareRadioLIBrary` holds 1,653 audio files, mostly MP3s of about 260-330 kbps. Its README says the software is GPL-3.0 and the music is under a Creative Commons Attribution licence — [README](https://raw.githubusercontent.com/seanpm2001/Kevin-MacLeod_SoftwareRadioLIBrary/Kevin-MacLeod_SoftwareRadioLIBrary_Main-dev/README.md)
- Its audio licence file is CC BY 3.0 Unported — [LICENSE-AUDIO.txt](https://raw.githubusercontent.com/seanpm2001/Kevin-MacLeod_SoftwareRadioLIBrary/Kevin-MacLeod_SoftwareRadioLIBrary_Main-dev/LICENSE-AUDIO.txt). The composer's catalogue is now offered as CC BY 4.0 — [catalogue mirror README](https://raw.githubusercontent.com/digitalforgeca/incompetech-royalty-free/master/README.md)
- Exact credit text given there: "Music by Kevin MacLeod (incompetech.com) / Licensed under Creative Commons: By Attribution 4.0 License / https://creativecommons.org/licenses/by/4.0/" — [same README](https://raw.githubusercontent.com/digitalforgeca/incompetech-royalty-free/master/README.md). Put the song title in front, e.g. `"Clash Defiant" Kevin MacLeod (incompetech.com)`.
- Catalogue instruments and mood — [pack.json](https://raw.githubusercontent.com/digitalforgeca/incompetech-royalty-free/master/pack.json):
  - Clash Defiant: basses, cellos, **war horn**, brass, percussion, choir; aggressive, driving, dark.
  - Big Mojo: percussion, **koto**, strings, flute, orchestral and some electronic; action, driving, epic, intense.
  - Five Armies: cellos, French horns, trombones, violins, marimba, trumpets, percussion, woodwinds; action, epic, intense.
  - Exotic Battle: percussion, low brass, strings, xylophone; action, aggressive, epic.
  - Prelude and Action: percussion, strings. Movement Proposition: percussion, basses, horns.
  - Crusade: horns, trombones, trumpets, percussion, 89 BPM. Tabuk: strings, percussion, flute, 125 BPM. Ibn Al-Noor: plucked and bowed strings, percussion, 100 BPM.
  - Mountain Emperor: **taiko drums** and gamelan, 120 BPM, 200 s, action/driving. This is the closest taiko match, but it is not in the GitHub mirror; it needs incompetech.com.
- Direct URLs. Base = `https://raw.githubusercontent.com/seanpm2001/Kevin-MacLeod_SoftwareRadioLIBrary/Kevin-MacLeod_SoftwareRadioLIBrary_Main-dev/Kevin-MacLeod-Software-Radio/Stations/` then:
  - `Final%20Battle/Kevin%20MacLeod%20-%2011%20-%20Clash%20Defiant.mp3` (12.3 MB)
  - `Vadodara/Kevin%20MacLeod%20-%2003%20-%20Big%20Mojo.mp3` (6.5 MB)
  - `The%20Descent/Kevin%20MacLeod%20-%2012%20-%20Five%20Armies.mp3` (6.3 MB)
  - `Wonders/Kevin%20MacLeod%20-%2010%20-%20Exotic%20Battle.mp3` (6.9 MB)
  - `Action%20Cuts/Kevin%20MacLeod%20-%2021%20-%20Prelude%20and%20Action.mp3` (4.1 MB)
  - `Action%20Cuts/Kevin%20MacLeod%20-%2018%20-%20Movement%20Proposition.mp3` (5.8 MB)
  - `video%20Classica/Kevin%20MacLeod%20-%2005%20-%20Crusade.mp3` (8.1 MB)
  - `Vadodara/Kevin%20MacLeod%20-%2015%20-%20Ibn%20Al-Noor.mp3` (8.8 MB)
  - `Vadodara/Kevin%20MacLeod%20-%2023%20-%20Tabuk.mp3` (6.5 MB)

**B. FreePD mirror (GitHub), CC0**
- The repo `0lhi/FreePD` describes itself as "Free Public Domain Music. - https://freepd.com/" and is marked CC0-1.0 — [repo page](https://github.com/0lhi/FreePD). The licence file is the full CC0 1.0 text — [LICENSE](https://raw.githubusercontent.com/0lhi/FreePD/stream/LICENSE). CC0 allows editing and commercial use with no credit.
- Honor Bound carries its own proof inside the file: "This piece was composed and dedicated to the Public Domain in 2020", artist Bryan Teoh, album "FreePD Music" — [file](https://raw.githubusercontent.com/0lhi/FreePD/stream/Epic/Honor%20Bound.mp3)
- Evil Incoming says "New music dedicated to the Public Domain October 2015", artist Kevin MacLeod; 175 s, 129 BPM est. — [file](https://raw.githubusercontent.com/0lhi/FreePD/stream/Epic/Evil%20Incoming.mp3)
- Black Knight and Rulers of Our Lands are tagged Rafael Krux, album "FreePD Music" — [Black Knight](https://raw.githubusercontent.com/0lhi/FreePD/stream/Epic/Black%20Knight.mp3), [Rulers](https://raw.githubusercontent.com/0lhi/FreePD/stream/Epic/Rulers%20of%20Our%20Lands.mp3)
- Other Verified tracks with no composer tag or a bare one: [Epic Boss Battle](https://raw.githubusercontent.com/0lhi/FreePD/stream/Epic/Epic%20Boss%20Battle.mp3) (170 s, 117 est.), [Desert Conflict](https://raw.githubusercontent.com/0lhi/FreePD/stream/World/Desert%20Conflict.mp3) (160 s, 117 est.), [Behind Enemy Lines](https://raw.githubusercontent.com/0lhi/FreePD/stream/Epic/Behind%20Enemy%20Lines.mp3) (115 s, 117 est.), [Night Attack](https://raw.githubusercontent.com/0lhi/FreePD/stream/Epic/Night%20Attack.mp3) (153 s, 123 est.), [Release the Hybrids](https://raw.githubusercontent.com/0lhi/FreePD/stream/Epic/Release%20the%20Hybrids.mp3) (124 s, 123 est.).
- [Strength of the Titans](https://raw.githubusercontent.com/0lhi/FreePD/stream/Epic/Strength%20of%20the%20Titans.mp3): hurdy-gurdy, percussion, French horns, trombones, tubas, cellos, basses; epic, driving, action. It is listed in the CC BY catalogue as well — [pack.json](https://raw.githubusercontent.com/digitalforgeca/incompetech-royalty-free/master/pack.json)
- **Conflict:** the Alexander Nakarada tracks in this "CC0" repo (Blood Eagle, The Desert, The Enemy, Northur) have file tags saying "Complete Discography (CC BY Attribution 4.0)" — [example: The Desert](https://raw.githubusercontent.com/0lhi/FreePD/stream/World/The%20Desert.mp3)

**C. 0 A.D. (Wildfire Games), CC BY-SA 3.0**
- The audio folder has its own licence: CC BY-SA 3.0; use, change and distribute "for commercial and non-commercial purposes". Credit must include a link to the licence, the name "Wildfire Games" as original author, and a link to http://www.wildfiregames.com/. If you distribute a file "you must release it (and any modifications you have made to it) under the CC-by-sa license" — [audio/LICENSE.txt](https://raw.githubusercontent.com/0ad/0ad/master/binaries/data/mods/public/audio/LICENSE.txt)
- The GitHub repo was archived in September 2024 and moved to gitea.wildfiregames.com, but its files still download — [repo page](https://github.com/0ad/0ad)
- Rome's music list: Juno Protect You, Mediterranean Waves, Elysian Fields, The Governor, Alba Longa Burns, Roman Ingenuity — [rome.json](https://raw.githubusercontent.com/0ad/0ad/master/binaries/data/mods/public/simulation/data/civs/rome.json)
- Carthage's music list: Mediterranean Waves, Harsh Lands Rugged People, Peaks of Atlas, From Every Corner — [cart.json](https://raw.githubusercontent.com/0ad/0ad/master/binaries/data/mods/public/simulation/data/civs/cart.json). All of these are typed "peace" music, not battle music.
- Han China's list: Red Dawn, Hill of Sorrows — [han.json](https://raw.githubusercontent.com/0ad/0ad/master/binaries/data/mods/public/simulation/data/civs/han.json)
- URLs: `https://raw.githubusercontent.com/0ad/0ad/master/binaries/data/mods/public/audio/music/` + `Taiko_1.ogg` (102 s), `Taiko_2.ogg` (177 s), `Red_Dawn.ogg` (176 s), `Alba_Longa_Burns.ogg` (71 s), `The_Governor.ogg` (97 s), `Peaks_of_Atlas.ogg` (179 s), `Harsh_Lands_Rugged_People.ogg` (179 s). All Verified.
- A 26-track commercial album was released in 2018 by Materia Collective, marked all rights reserved — [Materia Collective](https://www.materiacollective.com/music/0-ad-original-game-soundtrack), [Bandcamp](https://play0ad.bandcamp.com/music) (search excerpts)

**D. Battle for Wesnoth**
- Wesnoth lists a licence and author for every file. Older core music, including battle.ogg (Aleksi Aubry-Carlson), battle-epic.ogg and siege_of_laurelmor.ogg (Doug Kaufman), is GNU GPL v2+. Newer files are CC BY-SA 4.0 — [copyrights.csv](https://raw.githubusercontent.com/wesnoth/wesnoth/master/copyrights.csv)
- Several Scott Buckley tracks ship with Wesnoth, listed there as CC BY-SA 4.0: Juggernaut, The Legend of Kvothe, Primal Carnage, Decoherence, Helios, Phase Shift, Three Sheets — [copyrights.csv](https://raw.githubusercontent.com/wesnoth/wesnoth/master/copyrights.csv); [Juggernaut file](https://raw.githubusercontent.com/wesnoth/wesnoth/master/data/campaigns/Heir_To_The_Throne/music/juggernaut-louder.ogg) (384 kbps, 222 s, Verified)
- Scott Buckley's own site licenses his library as CC BY 4.0, including monetised YouTube. Credit line: "Juggernaut by Scott Buckley – released under CC-BY 4.0. www.scottbuckley.com.au" — [Using This Music](https://www.scottbuckley.com.au/library/using-this-music/), [FAQ](https://scottbuckley.com.au/library/faq) (search excerpts)

**E. Other open-source games (not recommended)**
- MegaGlest data is CC BY-SA 3.0 — [LICENSE.data.txt](https://raw.githubusercontent.com/MegaGlest/megaglest-data/develop/docs/LICENSE.data.txt). It has a Roman track ([romans.ogg](https://raw.githubusercontent.com/MegaGlest/megaglest-data/develop/techs/megapack/factions/romans/music/romans.ogg), 259 s, 99 est.) and a Persian one (231 s). Both Verified.
- Flare game data is CC BY-SA 3.0 or later — [README](https://raw.githubusercontent.com/flareteam/flare-game/master/README.md)
- Unknown Horizons' own media is CC BY-SA 3.0 — [doc/LICENSE](https://raw.githubusercontent.com/unknown-horizons/unknown-horizons/master/doc/LICENSE)
- Widelands music is GPL v2+ unless stated otherwise — [music/LICENSE.txt](https://raw.githubusercontent.com/widelands/widelands/master/data/music/LICENSE.txt)

**What share-alike means for a YouTube video**
- Creative Commons says syncing share-alike music with other content always makes an adaptation, so the whole resulting video must be released under BY-SA or a compatible licence — [CC wiki, ShareAlike interpretation](https://wiki.creativecommons.org/wiki/ShareAlike_interpretation) (search excerpt). The CC BY 3.0 legal text also says syncing music to moving images is an "Adaptation" — [LICENSE-AUDIO.txt](https://raw.githubusercontent.com/seanpm2001/Kevin-MacLeod_SoftwareRadioLIBrary/Kevin-MacLeod_SoftwareRadioLIBrary_Main-dev/LICENSE-AUDIO.txt)

**Blocked sources worth allowing**
- `incompetech.com`: full Kevin MacLeod catalogue, including Mountain Emperor. File pattern `https://incompetech.com/music/royalty-free/mp3-royaltyfree/Mountain%20Emperor.mp3` — [pattern in README](https://raw.githubusercontent.com/digitalforgeca/incompetech-royalty-free/master/README.md)
- `opengameart.org`: CC0 battle tracks reported there include QaziJamJam and Determined Pursuit (Emma_MA), War Theme (Spring Spring) and Orcs Victorious (Bobjt) — [QaziJamJam](https://opengameart.org/content/qazijamjam-orchestral-battle-theme), [War Theme](https://opengameart.org/content/war-theme), [Orcs Victorious](https://opengameart.org/content/orcs-victorious) (search excerpts)
- Also blocked here: `freepd.com`, `freesound.org`, `archive.org`, `pixabay.com`, `huggingface.co`, `files.freemusicarchive.org`, `www.scottbuckley.com.au`, `gitlab.com`, `gitea.wildfiregames.com`, `support.google.com`.

### Inferences
- For Carthage vs Rome, use Clash Defiant (war horn, brass, choir). For Mongols vs Japan, use Big Mojo (koto and drums), and layer the CC0 throat singing from the next section on top.
- If the owner wants no credit line at all, use Honor Bound for one video and Black Knight or Rulers of Our Lands for the other.
- Both 0 A.D. taiko tracks are legal to monetise, but anyone could then copy the whole video under BY-SA. YouTube only offers its standard licence and CC BY, so the BY-SA notice would have to go in the description.
- The CC licence on the 0 A.D. game files should not be cancelled by the later album. The album still raises the risk of an automatic claim.
- GPL music (old Wesnoth, Widelands) is a poor fit for video because the GPL is a software licence. Avoid it.
- "Cornfield Chase" in the FreePD repo shares its title with a well-known Hans Zimmer film cue. Avoid it.
- Credit Kevin MacLeod for Strength of the Titans even though the FreePD copy is CC0. It costs nothing and helps with any claim.

### Gaps
- No complete Mongolian (morin khuur or throat singing) track with a safe licence was found on an allowed host.
- The freepd.com licence page could not be opened; the CC0 status rests on the mirror's licence file and on tags inside some tracks.
- The composers of Epic Boss Battle, Desert Conflict, Behind Enemy Lines and Night Attack are not named in the files.
- Freedoom, OpenRA and SuperTuxKart were not checked; their styles (metal, techno, kart racing) are unlikely to fit.

## Which safe sample libraries exist for the instruments we need?

### Takeaway
Real throat singing, erhu, war tuba, bass tagelharpa and jaw harp are all available as CC0 on GitHub. The MuseScore General soundfont already installed here also has taiko, shamisen, koto and shakuhachi. No free taiko ensemble or epic drum loop pack was found.

### Cited Findings

| Need | Source | Licence | Notes |
|---|---|---|---|
| Mongolian throat singing | `enisn/music-harness`, 6 WAVs (kargyraa, khoomei, sygyt, cave) | CC0 | 9-36 s each, all Verified |
| Horsehead fiddle stand-in | `sfzinstruments/aliexpress-erhu` | CC0 | Long, short and sul tasto notes, up to 4 round robins |
| Horsehead fiddle stand-in (plucked) | `sfzinstruments/Karoryfer.HorsePulse` | CC0 | Bass tagelharpa, plucked only |
| War horn / cornu stand-in | `sfzinstruments/karoryfer.war-tuba` | CC0 | Tuba: staccatissimo, staccato, sustain |
| Jaw harp (steppe colour) | `enisn/music-harness`, 48 WAVs | CC0 | From FreePats |
| Taiko, shamisen, koto, shakuhachi, brass, choir | MuseScore General soundfont | MIT, parts PD/CC0 | Already installed |

- The throat, erhu, jaw harp and drum files in music-harness are listed as CC0 with the source, author and Freesound ID of each file; the repo says licences were re-checked on 2026-11-26 — [LICENSE-ASSETS.md](https://raw.githubusercontent.com/enisn/music-harness/main/LICENSE-ASSETS.md), [CREDITS.tsv](https://raw.githubusercontent.com/enisn/music-harness/main/instruments/CREDITS.tsv)
- The repo warns that names like "morin khuur" only describe how a patch is shaped. The real recordings are erhu, cello and similar — [README](https://raw.githubusercontent.com/enisn/music-harness/main/README.md)
- Throat URLs: `https://raw.githubusercontent.com/enisn/music-harness/main/instruments/builtin/vocals/throat/` + `220058_kargyraa.wav` (11.7 s, stereo), `240916_Overtone_singing_-Khoomei.wav` (12.5 s), `240917_Overtone_singing_-Kargyraa.wav` (9.3 s), `240915_Overtone_singing_-Sygyt.wav` (21.7 s), `732443_Kargyraa_Throat_Chant_Singing_Lower_Register_Vocal_Folds.wav` (23 s, stereo), `816640_Throat_Singing_in_a_Cave.wav` (35.5 s, stereo)
- Erhu: CC0 — [LICENSE](https://raw.githubusercontent.com/sfzinstruments/aliexpress-erhu/main/LICENSE); described as a cheap erhu, close-miked in stereo — [readme](https://raw.githubusercontent.com/sfzinstruments/aliexpress-erhu/main/readme.txt); [test file](https://raw.githubusercontent.com/sfzinstruments/aliexpress-erhu/main/Samples/sus/erhu_e5_sus_rr1.wav) (24-bit, Verified)
- Horse Pulse: CC0 — [LICENSE](https://raw.githubusercontent.com/sfzinstruments/Karoryfer.HorsePulse/main/LICENSE); bass tagelharpa played pizzicato, up to six round robins — [README](https://raw.githubusercontent.com/sfzinstruments/Karoryfer.HorsePulse/main/README.md); [test file](https://raw.githubusercontent.com/sfzinstruments/Karoryfer.HorsePulse/main/Samples/f/e4_f_rr5.wav) (Verified)
- War Tuba: CC0 — [LICENSE](https://raw.githubusercontent.com/sfzinstruments/karoryfer.war-tuba/master/LICENSE), [readme](https://raw.githubusercontent.com/sfzinstruments/karoryfer.war-tuba/master/readme.txt); [test file](https://raw.githubusercontent.com/sfzinstruments/karoryfer.war-tuba/master/Samples/a1_sus_cnd.wav) (6.1 s, Verified)
- Kudu Shofar (a real animal-horn call): commercial music is allowed, but the samples may not be resold — [README](https://raw.githubusercontent.com/sfzinstruments/Starbirth.KuduShofar/master/README.md); [test file](https://raw.githubusercontent.com/sfzinstruments/Starbirth.KuduShofar/master/samples/C4.wav) (Verified). The README describes one call type as "a wailing sound", so avoid those notes (C5, D5).
- MuseScore General is MIT, with parts public domain or CC0. Read from the local package file `/usr/share/doc/musescore-general-soundfont-lossless/copyright`; the same package is on [Ubuntu's archive](http://archive.ubuntu.com/ubuntu/pool/universe/m/musescore-general-soundfont/musescore-general-soundfont-lossless_0.2.1-1build1_all.deb). The local file `/usr/share/sounds/sf2/MuseScore_General_Full.sf2` contains these bank 0 programs: 116 Taiko Drum, 106 Shamisen, 107 Koto, 77 Shakuhachi, 60 French Horns, 61 Brass Section, 48 Strings Fast, 52 Choir Aahs, plus marching drums in bank 128.
- Not usable: the Discord-SFZ-GM-Bank entries for taiko, shamisen, koto and shakuhachi are empty placeholders that play a sine wave — [example](https://raw.githubusercontent.com/sfzinstruments/Discord-SFZ-GM-Bank/master/Discord%20GM/Melodic/117-Taiko%20Drum.sfz)
- Not usable: "Laviera Epic Percussion" (taiko, epic drums) has only a README on GitHub, no samples and no licence — [repo](https://github.com/funtasiaaudio/Laviera-Epic-Percussion)
- Not useful: "272 Merry Orks" is CC0 but is female death-metal vocals — [readme](https://raw.githubusercontent.com/sfzinstruments/karoryfer.272-merry-orks/master/readme.txt)

### Inferences
- Samples alone will not fix the "home-made" sound. A finished track with light additions (throat singing, one horn call, extra drum hits) should beat a full Python score.
- Tune the throat singing to the track's key before layering; kargyraa works as a low drone.

### Gaps
- No CC0 or MIT morin khuur, cornu, darbuka/North African percussion, or taiko ensemble library was confirmed on an allowed host.
- Virtual Playing Orchestra and Sonatina were not checked in detail. The Ubuntu/Debian world-instrument options found were General MIDI soundfonts.
- A shakuhachi pack marked CC0 exists on huggingface.co, which is blocked — [search listing](https://huggingface.co/AEmotionStudio/windstudio-shakuhachi-samples)

## Which popular "free" sources should be avoided?

### Takeaway
Avoid anything where the uploader may have registered the track with Content ID or where the licence is unclear. Pixabay music is the main trap.

### Cited Findings
- **Pixabay music:** some contributors or their distributors register tracks with Content ID, so legal use can still be claimed. Pixabay gives a licence certificate to use in the dispute — [Mubert summary of Pixabay's FAQ](https://mubert.com/blog/pixabay-music-licence-content-id-claims) (search excerpt; Mubert sells a competing product)
- **SoundSafari/CC0-1.0-Music (GitHub, 72 GB):** calls itself CC0, but its folders include files copied from pixabay.com, chosic.com and freesound.org, so each file would need its own check — [repo](https://github.com/SoundSafari/CC0-1.0-Music)
- **Scott Buckley:** safe but registered. Since 17 April 2023, credit in the video description is required; the system looks for "Scott Buckley", and misspelling it is a common reason claims stay. Genuine claims show "We Are Era Music BV"; false ones have come from Sentric Music Publishing — [his YouTube update](https://www.scottbuckley.com.au/2023/03/an-important-update-on-using-my-music-on-youtube) (search excerpt)
- **0 A.D. soundtrack:** Materia Collective holds an exclusive licence on the album and says it protects its partners' copyrights — [Materia Collective](https://www.materiacollective.com/music/0-ad-original-game-soundtrack) (search excerpt)
- **Cracked libraries on GitHub:** search results included repos offering paid libraries such as Albion One "repack". They look pirated and should not be opened — seen in [GitHub search results](https://api.github.com/search/repositories?q=epic+percussion)

### Inferences
- NonCommercial (NC) and NoDerivatives (ND) music cannot be used in a monetised, edited video.

### Gaps
- No report was found of a real Content ID claim on 0 A.D., FreePD or Alexander Nakarada tracks. That is not proof they are claim-free.

## Which YouTube rules matter now?

### Takeaway
Outside music with a proper CC0 or CC BY licence can be monetised. The bigger news is that from 1 February 2027 a channel needs 10 million qualified Shorts views in 90 days to earn from the Shorts pool.

### Cited Findings (all search excerpts)
- Creators keep 45% of the revenue allocated to them, whether or not they used music. Only music from YouTube's music partners (or Dream Track) counts as a "track" that shrinks the pool — [YouTube Help 12504220](https://support.google.com/youtube/answer/12504220?hl=en)
- Shorts over one minute that contain claimed content are blocked — [YouTube Help 12504220](https://support.google.com/youtube/answer/12504220?hl=en). The 35-second videos are under this limit.
- From 1 February 2027, 10 million qualified Shorts views in the last 90 days are needed to earn from the Shorts Creator Pool in a month. Existing partners must accept new terms by 31 January 2027 — [YouTube Help 12843009](https://support.google.com/youtube/answer/12843009?hl=en-IN), [YouTube blog](https://blog.youtube/news-and-events/youtube-partner-program-updates-2027-new-opportunities-earn/)
- Creative Commons content can be monetised if its licence allows commercial use — [YouTube Help 2797468](https://support.google.com/youtube/answer/2797468)
- A Content ID claim can be disputed if you hold the needed rights. The claimant then has 30 days to respond — [YouTube Help 2797454](https://support.google.com/youtube/answer/2797454?hl=en). Revenue is held separately during the dispute — [YouTube Help 7000961](https://support.google.com/youtube/answer/7000961?hl=en)
- For Kevin MacLeod tracks, incompetech advises adding the credit first, then disputing, then emailing help@incompetech.com. False registrations of the music by other people do happen — [incompetech Content ID page](https://incompetech.com/music/royalty-free/youtube-contentid.html)

### Inferences
- Keep a small proof file for every track used: download URL, date, licence text and credit line. That is what a dispute needs.
- Upload each new video as private or unlisted first and wait for the copyright check before it goes public.

### Gaps
- The YouTube Help pages could not be opened directly, so exact wording should be checked in a browser.
