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
