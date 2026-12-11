# Making a new Roblox 3D story Short

This project renders vertical 1080x1920, 60 fps "In this town…" style Roblox story Shorts:
blocky 3D characters (three.js), one-word white captions with a black outline in the middle
of the screen, ElevenLabs narration in the owner's cloned **"Roblox"** voice, and the owner's
music underneath. Every video loops (the last line leads back into the first).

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
2. **Voice.** ElevenLabs `creative_generate_speech`: voice_id `FgtgvSQ7UTXh0WE9IvWc` ("Roblox"),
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
- Hard cuts only. **Every line gets a clearly different camera** (angle, distance or subject):
  two similar framings back to back look like a glitch (jump cut).
- Keep characters' heads inside the frame (head centre is about y=4.6).
- No strobing: light flicker must be slow and soft.
- Original characters and places only: no real games' maps, logos or characters.
