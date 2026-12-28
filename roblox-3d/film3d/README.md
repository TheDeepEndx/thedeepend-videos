# film3d: the 3D film look (Blender, first used Dec 26 2026 for "Persia brought cats")

One continuous 3D world with real light, drawn by Blender's Cycles on the CPU. Captions, WHO WINS? and sound are laid on top in
Remotion (`src/countryball/Cats.tsx`). Work folder: `/home/user/film` (copy this folder there; paths inside the scripts point to it).

Set up: `python3 -m venv venv && venv/bin/pip install bpy pillow scipy numpy` (bpy 5.3.1).

| Order | Script | What it does |
|---|---|---|
| 1 | `flags.py` | paints the ball skins into `data/flag_*.png` |
| 2 | `get_dem.py`, `make_map.py` | real terrain heights and the painted map: `data/color.png, water.png, masks.png, height.npy` |
| 3 | `png2tga.py` | uncompressed copies that Cycles loads faster |
| 4 | `scene.py` | builds the whole film into `film.blend` in about 5 s (runs `story.py`, then `story2.py`) |
| 5 | `render.py out scale samples frames` | draws frames, skips the ones that exist, so it can be stopped and restarted |

- `lib.py`, `assets.py`: reusable parts (balls, eyes with expressions, hats, swords, shields, soldiers, cats, ships, palms, temples).
- `story.py`: who stands where, who says what with which face, fights and camera. Times come from `cats-timing.json`.
- `story2.py`: cats, fleet, arrows, dust, water, sparks, render settings.
- Preview: `render.py pv 0.2 3 0-1533` in two halves with `"sc.render.threads_mode='FIXED';sc.render.threads=2"` takes about 12 minutes.
- Final: `render.py final 1 8 0-1533` takes 18-33 s a frame on 4 cores, so about 9-10 hours. Always check a full preview first.
- Keep `emission_sampling='NONE'` on every material: glowing ground counted as lamps made each frame three times slower.
- Splashes: `story2.py`'s old `drop*` balls look like soap bubbles at full size (the small preview hides it). `patch_water.py` (fine spray:
  many tiny stretched drops in thin fingers) and `patch_open.py` (sand instead of water at the sword slam) replace them. For the next film
  build the spray into `story2.py` from the start, and look at 5-6 full-size frames of every effect BEFORE the long render.
- After the render: compare every frame with its neighbours for single-frame jumps (only the clash flashes may stand out), then encode with
  `ffmpeg -framerate 30 -i final/%05d.jpg -crf 11` to `remotion-videos/public/cats-film.mp4` and render composition `Cats` twice (see COUNTRYBALL.md).

## Zoom-outs over the map (`patch_zoom.py`, Dec 27 2026)

Adds high views to a finished film without redrawing all of it: `ZOOMS` lists when the camera rises, arrives, leaves and lands, and the map
views in between. At both ends the picture equals the old frame, so only the frames inside are drawn (471 of 1,534 here, about 25 s each on 4 cores).
It also thins the haze, melts clouds that cover the story, lights up the country's outline (`make_edges.py` -> `data/edges.tga`), and
`patch_zoom_extra.py` makes the balls lean back and look up at us. Order: `make_edges.py`, `zstills.sh name frames`, `zfinal.sh 0..2` (three copies; four run out of memory), then copy
`zfinal/*.jpg` over `final/` and encode as before. In a new film write these views into `story.py` straight away.
Do not switch off cloud shadows to clean up a view: the ships stand in one, and the light jumps where new and old frames meet.

## film3d/west (Dec 26 2026, "America vs Mexico over the West")

Second film, same tools. Work folder `/home/user/film_west` (uses the same Python environment). `build.sh` = `mk_scene.py` (writes
`scene.py`) + `scene.py` + `story.py` + `story2.py` in about 12 s. `stills.sh name frames [scale] [samples]` draws test frames in four
parallel parts and lays them out on one sheet. `prev.sh` draws the small preview of every frame, every eighth frame first.
- `west.py`: hats (Texan, cavalry, bicorne), sabre, waving pole flags, horses with riders, a bear, frigates, castle, ladders, money
  chest, coins, treaty table, cactus, mesas, pines, wagon, mission, volcano.
- `story2.py` prints `NEAR LENS ...` when a ball, horse or soldier flies through the camera: move its path when it is in view.
- Spray, sand and dust come from particle pools (`Pool`), written once and reused.
