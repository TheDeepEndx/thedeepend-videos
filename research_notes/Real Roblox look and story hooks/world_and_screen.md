# Real Roblox worlds, lighting, camera and on-screen interface (build spec, state: 28 Dec 2026)

How to read this file
- **CLIENT** = numbers read from the Roblox client's own interface scripts and API dump, version 0.751.0.7511605 (25 Dec 2026), mirrored at github.com/MaximumADHD/Roblox-Client-Tracker. Third-party mirror of Roblox's shipped files; best available source for current pixel sizes. Some values sit behind feature flags, so a given player may see a variant.
- **DOCS** = Roblox's open-source Creator Hub docs (github.com/Roblox/creator-docs).
- **FORUM (snippet)** = DevForum text seen only through search results. devforum.roblox.com, create.roblox.com and roblox.fandom.com could not be opened from this session, so these were not read in full. The search summaries did not always say which thread a number came from; the link is the best match and should be treated as approximate.
- No reference screenshot could be viewed (the docs repo stores images outside the text files). Everything about look comes from numbers and text, not from looking at images. Compare the first test render against a real screenshot.
- Units: 1 stud = Three.js unit 1. Interface sizes are Roblox "pixels" (device-independent), see the scale factor in the interface section.

## 1. Building: grid, sizes, shapes, what reads as Roblox at a glance

### Takeaway
Build everything from plain boxes, wedges, cylinders and spheres on a stud grid, at a scale that is larger than life around a 5-stud avatar: ceilings 10-13 studs, doors 7.5-8 high and 5-6 wide, walls about 0.7-1 thick. No reliable measured dimensions exist for Brookhaven, Bloxburg, Livetopia, Berry Avenue or Adopt Me; the house numbers are community rules of thumb.

### Cited Findings
**Scale**
- 1 stud = 28 cm (official) — [DOCS units](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/physics/units.md)
- Standard avatar 5.125 studs high x 4 wide, without hair or hat — [FORUM (snippet)](https://devforum.roblox.com/t/scaling-buildings-properly/1054615) (the search summary did not say which thread of the scale set; also see [stud/metre thread](https://devforum.roblox.com/t/how-many-studs-is-there-in-a-meter/103417/7))
- Walk speed 16 studs/s, jump height 7.2 studs, gravity 196.2 studs/s² — [DOCS StarterPlayer](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/StarterPlayer.yaml), [DOCS Workspace](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/Workspace.yaml)
- Most Roblox builds use a scale larger than realistic, to fit avatar proportions — [FORUM (snippet)](https://devforum.roblox.com/t/how-many-studs-is-there-in-a-meter/103417/7)

**House parts (community advice, not measurements of a named game)**
- Doors about 7.5-8 high, 5-6 wide; another builder says 10 x 5 to be safe — [FORUM (snippet)](https://devforum.roblox.com/t/what-should-be-the-ideal-door-size/2200910)
- Ceilings 10-13 studs, 15 as the upper limit — [FORUM (snippet)](https://devforum.roblox.com/t/what-is-your-recommended-house-ceiling-height/1260037)
- Walls 0.7 studs thick in one builder's houses — [FORUM (snippet)](https://devforum.roblox.com/t/ruskis-tutorial-2-how-to-design-a-simple-house/330237) (exact thread not confirmed)
- Roblox's own Modern City kit: pieces at least 7.5 studs long, on a snapping grid — [DOCS](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/tutorials/use-case-tutorials/modeling/assemble-modular-environments.md)
- Roblox's Beyond the Dark kit used a 16-stud grid — [DOCS](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/resources/beyond-the-dark/building-architecture.md)
- Bloxburg: standard plot 30 x 30, large plot 50 x 50 (build-grid units; the source calls them units, not studs), up to 5 floors plus basement — [Bloxburg wiki (snippet)](https://welcome-to-bloxburg.fandom.com/wiki/House)

**Roads**
- One tutorial road: 16 studs wide with a 4-stud sidewalk — [FORUM (snippet)](https://devforum.roblox.com/t/road-creator-tutorial/2852323)
- Rules of thumb: a lane about 1.5 cars wide; a road 4-5 character widths — [FORUM (snippet)](https://devforum.roblox.com/t/question-about-road-sizes/490325)

**Baseplates**
- Classic: 512 x 20 x 512 studs, RGB 99,95,98 (#635F62, "Dark stone grey") — [Rojo place template](https://raw.githubusercontent.com/rojo-rbx/rojo/master/assets/project-templates/place/default.project.json), agrees with [FORUM (snippet)](https://devforum.roblox.com/t/how-big-is-a-default-baseplate/998651)
- Current: 2048 x 16 x 2048 studs with a grid texture, plus bloom and sun rays — [FORUM (snippet)](https://devforum.roblox.com/t/new-studio-template-baseplate-2021/1127446). DOCS: "a floor with a 4x4 grid texture that aligns with stud measurements", and it ships with only a spawn location and the baseplate — [DOCS templates](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/resources/templates.md)

**Studs**
- Surface types: Studs = raised square studs, Inlet = square holes, Universal = checker of both, Weld/Glue = X pattern, Smooth = nothing — [DOCS SurfaceType](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/enums/SurfaceType.yaml)
- Tiled textures repeat every 2 x 2 studs by default — [CLIENT API dump](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/Full-API-Dump.json)
- Creators today fake studs with a tiled texture on smooth parts: stud texture over the baseplate grid texture, partly transparent so grey lines show around each stud — [FORUM (snippet)](https://devforum.roblox.com/t/trendy-stud-texture/4876870)

**Shapes, trees, obby parts**
- Basic parts: block, sphere, cylinder, wedge, corner wedge, plus the climbable truss; parts are gray by default — [DOCS parts](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/parts/index.md)
- Low-poly look = SmoothPlastic, bright colours, little detail; tree trunks should taper and lean, several tree variants — [FORUM (snippet)](https://devforum.roblox.com/t/how-to-create-low-poly-in-roblox-studio/667456), [FORUM (snippet)](https://devforum.roblox.com/t/how-to-make-a-low-poly-tree/1344712)
- Classic Obby template = checkpoints, fast pads, jump pads, player hazards. Suburban template = homes, playground equipment, gas station — [DOCS templates](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/resources/templates.md)
- Spawning gives a force-field bubble for 10 s — [CLIENT API dump](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/Full-API-Dump.json) (SpawnLocation.Duration)

**Named part colours (exact hex)** — [DOCS BrickColor](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/datatypes/BrickColor.yaml)

| Use | Name | Hex |
|---|---|---|
| Default gray part | Medium stone grey | #A3A2A5 |
| Classic baseplate, road | Dark stone grey | #635F62 |
| Light trim, sidewalk | Light stone grey | #E5E4DF |
| White walls | Institutional white | #F8F8F8 |
| Cream walls, sand | Brick yellow | #D7C59A |
| Bright grass | Bright green | #4B974B |
| Leaves | Dark green / Forest green / Camo | #287F47 / #1F801D / #3A7D15 |
| Trunks, wood | Reddish brown / Dark orange | #694028 / #A05F35 |
| Accents | Bright red / Bright blue / Bright yellow / Bright orange | #C4281C / #0D69AC / #F5CD30 / #DA8541 |
| Pastels | Pastel Blue / Light reddish violet / Pastel brown | #80BBDB / #E8BAC8 / #FFCC99 |
| Kill bricks, neon | Really red / Lime green / Toothpaste / Hot pink / New Yeller | #FF0000 / #00FF00 / #00FFFF / #FF00BF / #FFFF00 |

### Inferences
- **Suggested house kit** (from the numbers above): wall 12 high x 1 thick; storey step 13 (12 + 1 floor slab); door opening 5 x 8; window 6 x 5 with the sill at 3.5; rooms at least 16 x 16; counter 3.5; roof as plain wedges or a flat slab with 1-stud overhang.
- **Suggested street**: road 32 wide (two 16-stud lanes) for a town, or 24 for a side street; curb 0.5-1 high; sidewalk 8; car about 9 wide x 18 long x 6 high; lamp post 16-18 high.
- **Suggested tree**: tapered trunk 2 wide x 8-12 high plus 1-3 faceted blobs 10-14 wide; total about 18-24 studs, 4 times avatar height.
- Snap everything to 1 stud, details to 0.5 or 0.2; leave edges hard, with no rounding and no wear.
- **Reads as Roblox at a glance**: large single-colour faces, few parts per object, hard edges, oversize doors and furniture, saturated green ground, visible studs or grid, neon strips, red kill bricks, flat spawn pad, stepped checkpoint pads in different colours, sharp distance with no blur.
- Two styles to keep apart: "modern roleplay town" (smooth, almost no studs) and "classic / obby / 2025 studded trend" (studs on every top face). Pick one per place.

### Gaps
- **No source found for the exact shape, size or colours of buildings, cars, schools or shops in Brookhaven, Bloxburg, Livetopia, Berry Avenue or Adopt Me.** One comparison site rates Adopt Me higher for art polish and Brookhaven higher for realistic surroundings ([opinion blog](https://earnaldo.com/blog/adopt-me-vs-brookhaven-rp)). Needs someone to look at screenshots.
- Default sizes for a new part (commonly given as 4 x 1 x 2) and the spawn pad (12 x 1 x 12) were not confirmed.
- That 2025 hit games drive a stud revival was not confirmed by a reliable source.

## 2. Materials

### Takeaway
SmoothPlastic (no texture at all) with a flat colour should be the default for almost everything; use Grass, WoodPlanks, Brick and Concrete sparingly and tinted. Textured wood floors and brick walls everywhere are the wrong starting point for a smooth roleplay town.

### Cited Findings
- Plastic (the default) has "a very light texture"; SmoothPlastic "has no texture at all" — [DOCS BasePart.Material](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/BasePart.yaml)
- The part colour tints the material's texture — same source
- Full current list: Plastic, SmoothPlastic, Neon, Wood, WoodPlanks, Marble, Basalt, Slate, CrackedLava, Concrete, Limestone, Granite, Pavement, Brick, Pebble, Cobblestone, Rock, Sandstone, CorrodedMetal, DiamondPlate, Foil, Metal, Grass, LeafyGrass, Sand, Fabric, Snow, Mud, Ground, Asphalt, Salt, Ice, Glacier, Glass, ForceField, Cardboard, Carpet, CeramicTiles, ClayRoofTiles, RoofShingles, Leather, Plaster, Rubber — [DOCS Material](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/enums/Material.yaml)
- Textured materials have colour, normal and roughness maps; Plastic, SmoothPlastic, Neon and ForceField have none listed and are special shaders — [DOCS materials](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/parts/materials.md)
- Glass bends light behind it, but not on mobile — same source
- ForceField needs a textured mesh to show — [DOCS Material](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/enums/Material.yaml)
- **Terrain default colours**: Grass 106,127,63 (#6A7F3F); LeafyGrass 115,132,74 (#73844A); Ground 102,92,59 (#665C3B); Sand 143,126,95 (#8F7E5F); Asphalt 115,123,107 (#737B6B); Concrete 127,102,63 (#7F663F); Pavement 148,148,140 (#94948C); Brick 138,86,62 (#8A563E); WoodPlanks 139,109,79 (#8B6D4F); Rock 102,108,111 (#666C6F); Snow 195,199,218 (#C3C7DA) — [rbx-dom](https://raw.githubusercontent.com/rojo-rbx/rbx-dom/master/rbx_types/src/material_colors.rs) (community file-format library)
- Terrain grass blades: animated, off by default in the class (Decoration = false), length 0.1-1, default 0.7 — [DOCS terrain](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/parts/terrain.md), [CLIENT API dump](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/Full-API-Dump.json)
- Terrain water: colour 0.05,0.33,0.36 (#0D545C), transparency 0.3, reflectance 1, wave size 0.15 — [CLIENT API dump](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/Full-API-Dump.json)

### Inferences
- **Three.js starting values** (to tune by eye, not measured): SmoothPlastic = MeshStandardMaterial, metalness 0, roughness 0.6-0.75, no maps. Plastic = same plus a very faint noise normal map. Neon = MeshBasicMaterial at full colour with tone mapping off, plus bloom on that object only. Glass = transparent, opacity 0.3-0.5, roughness 0.1, pale blue-gray. ForceField = additive rim-light shader with a scrolling pattern.
- Draw your own stud tile: 2 x 2 studs per tile, square stud about 0.6 of a stud wide, light top-left edge, dark bottom-right edge, thin gray cell line. Do not copy Roblox's texture files.
- Tile sizes: planks and brick courses should look oversize next to the avatar.

### Gaps
- The visual change in the 2022 material refresh was not verified in text, only that current materials use colour, normal and roughness maps.
- Roughness of SmoothPlastic, neon glow strength and glass opacity are not published.

## 3. Lighting, sky and effects

### Takeaway
Aim for a clear early-afternoon day: neutral white sun, strong gray fill light so shadows stay readable, blue sky, thin haze, almost no effects. No vignette and no background blur: neither is part of the default look.

### Cited Findings
**Engine defaults** (a Lighting service with nothing changed) — [CLIENT API dump](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/Full-API-Dump.json)

| Property | Default | Conflict |
|---|---|---|
| Ambient | 0.5,0.5,0.5 (127) | DOCS say 0,0,0 |
| OutdoorAmbient | 0.5,0.5,0.5 (127) | DOCS agree (127) |
| Brightness | 1 | Rojo template uses 2 |
| ClockTime | 14 (14:00:00) | |
| GeographicLatitude | 41.733 | |
| ColorShift_Top / Bottom | 0,0,0 / 0,0,0 | |
| EnvironmentDiffuseScale / SpecularScale | 0 / 0 | DOCS agree |
| ShadowSoftness | 0.5 | DOCS say 0.2 |
| ExposureCompensation | 0 | |
| FogStart / FogEnd / FogColor | 0 / 100000 / 0.75 gray (#BFBFBF) | effectively no fog |
| GlobalShadows | false | Rojo template turns it on |
| LightingStyle / PrioritizeLightingQuality | Realistic / true | |

- Docs side of the conflicts: [DOCS Lighting](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/Lighting.yaml); [Rojo template](https://raw.githubusercontent.com/rojo-rbx/rojo/master/assets/project-templates/place/default.project.json) (Ambient 0, Brightness 2, GlobalShadows on, Voxel). The class default is what an empty object has; Studio templates override it, which likely explains the differences.
- Atmosphere object defaults: Density 0.395, Offset 0, Haze 0, Glare 0, Color 0.784,0.667,0.424, Decay 0.361,0.235,0.055 — [CLIENT API dump](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/Full-API-Dump.json). Legacy fog is ignored when an Atmosphere exists; at typical density haze builds over a few hundred studs — [DOCS atmosphere](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/environment/atmosphere.md)
- Sky defaults: six 512 px images (sky512_*), sun 21° across, moon 11°, 3000 stars — [DOCS Sky](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/Sky.yaml), [CLIENT API dump](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/Full-API-Dump.json)

**Technologies, current and historic**
- Current (since mid-2025): the Technology setting is replaced by **LightingStyle** (Realistic or Soft) plus **PrioritizeLightingQuality** — [DOCS Technology](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/enums/Technology.yaml); the "Unified Lighting is Fully Live" post was updated 23 July 2025 — [FORUM (snippet)](https://devforum.roblox.com/t/let-there-be-unified-light-unified-lighting-is-fully-live/3401512)
- Realistic = "the most advanced and realistic lighting and shadows"; Soft = "a flat, retro-Roblox look with softer lights and shadows" — [DOCS LightingStyle](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/enums/LightingStyle.yaml)
- Mapping: Future → Realistic + quality on; ShadowMap → Soft + quality on; Voxel → Soft + quality off — [FORUM (snippet)](https://devforum.roblox.com/t/let-there-be-unified-light-unified-lighting-is-fully-live/3401512)
- Historic: Voxel computed light and shadow on a 4 x 4 x 4 stud grid (so blurry, blocky shadows); ShadowMap added crisp sun shadows; Future was the top quality tier — [DOCS Technology](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/enums/Technology.yaml)
- Tone mapping: Default = "post-2019 appearance, vivid colors and high contrasts"; Retro = pre-2019, less saturated and less contrast — [DOCS post-processing](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/environment/post-processing-effects.md)

**Effects** (only present if a creator adds them) — defaults from [CLIENT API dump](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/Full-API-Dump.json)
- Bloom: intensity 0.4, size 24, threshold 0.95 (only near-white blooms)
- ColorCorrection: brightness 0, contrast 0, saturation 0, white tint
- SunRays: intensity 0.25, spread 1
- DepthOfField: far 0.75, near 0.75, in-focus radius 10
- Values creators report for bright cartoon games: ColorCorrection brightness 0.03 + saturation 0.3; or saturation 0.5-1 with contrast 0-0.1 — [FORUM (snippet)](https://devforum.roblox.com/t/cartoon-lighting-settings/333686). "Brainrot" preset: Brightness 1.8, OutdoorAmbient 209,192,191, exposure 0.05, contrast 0.13, saturation 1.1 — [FORUM (snippet)](https://devforum.roblox.com/t/lighting-settings-for-brainrot-games/4326900)

### Inferences
- The post-processing effects documented are bloom, blur, colour correction, depth of field, sun rays and colour grading. **There is no vignette effect**, so our dark vignette is a clear giveaway. Depth of field exists but is optional, so blurry backgrounds also read as film, not Roblox.
- **Three.js starting recipe** (tune by eye): sun = DirectionalLight #FFFFFF, high and to one side, elevation about 50°; fill = AmbientLight #7F7F7F or a near-neutral HemisphereLight, strong enough that shadowed faces keep about 50-60 % of lit brightness; one soft-edged shadow map; no ambient-occlusion pass or a very faint one; tone mapping off or neutral, not filmic; saturation +10 to +20 %; bloom only on neon.
- Fog: none, or very light sky-coloured haze starting about 250 studs away. Keep the whole street sharp.
- Interiors: flat and bright, lit mostly by fill light.

### Gaps
- **Default sky colours are not published.** DevForum notes that sky hue follows internal colour sequences by time of day. Working guess for our own painted sky: top #3F7FD0, middle #86B8EC, horizon #D6E8F7, soft white clouds. Check against a screenshot.
- The exact Lighting, Atmosphere, Bloom and SunRays values inside the current Baseplate template were not confirmed.
- Forum lighting values are personal preference; none are confirmed settings from a named hit game.

## 4. Camera

### Takeaway
Use a 70° vertical field of view, 12.5 studs behind the head, looking slightly down. In a 9:16 frame that is quite wide and shows a lot of world, unlike a film close-up.

### Cited Findings
- Field of view: vertical, default 70, allowed 1-120 — [DOCS Camera](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/Camera.yaml)
- Default distance 12.5 studs; gamepad zoom steps 0, 10, 20 — [CLIENT BaseCamera](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/CompiledPackages/PlayerScripts/4bf60ec0/StarterPlayer/PlayerModule/CameraModule/BaseCamera.luac.s) (disassembled constants; the 0/10/20 steps match [FORUM (snippet)](https://devforum.roblox.com/t/cameraminzoomdistance-greater-than-20-disables-gamepad-r3-camera-zooming-fixed-numbers/3797263))
- The camera aims at a point 1.5 studs above its base target (2 in one branch) — same BaseCamera source
- Zoom range: minimum 0.5; maximum 400 as the class default ([CLIENT API dump](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/Full-API-Dump.json)), but a staff reply says the current default is 128 ([FORUM (snippet)](https://devforum.roblox.com/t/how-do-i-set-a-players-zoom-distance/1421831), exact thread not confirmed). Use 128 as the practical limit.
- First person = zoomed fully in — [DOCS StarterPlayer.CameraMode](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/StarterPlayer.yaml)
- Shift lock: camera shifts 1.75 studs to the side, cursor locked to centre, character turns with the camera — [CLIENT MouseLockController](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/CompiledPackages/PlayerScripts/4bf60ec0/StarterPlayer/PlayerModule/CameraModule/MouseLockController.luac.s), [DOCS StarterPlayer](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/StarterPlayer.yaml)
- When a wall is in the way the camera zooms in instead of passing through — [DOCS StarterPlayer.DevCameraOcclusionMode](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/StarterPlayer.yaml)

### Inferences
- **For 1080 x 1920** (calculated): vertical 70° gives about 43° horizontal. At 12.5 studs the frame is about 17.5 studs high and 9.8 wide, so an avatar fills about 29 % of the height. In Three.js: `new PerspectiveCamera(70, 1080/1920, 0.1, 5000)`; Three.js also uses vertical field of view.
- Shot list that still reads as gameplay: gameplay shot 12.5 studs; dialogue 6-8 studs at field of view 70 (not a long lens); over-shoulder = shift-lock offset 1.75 at 5-7 studs; first person at eye height about 4.5; wide town shot 40-60 studs.
- Keep motion like a player's: orbiting around the avatar, small jerky mouse turns, stepped zooms. Avoid slow dolly moves and handheld shake.

### Gaps
- The default pitch angle on spawn was not confirmed (suggest 10-20° down).

## 5. On-screen interface, 2025-2026

### Takeaway
Current system interface = translucent near-black rounded panels, white text, round 44 px buttons top left. Replace the 3D name labels with flat text above heads and the pill money counter with either the leaderboard column or a chunky game-style counter. Builder Sans may not be licensed for our videos, so use a free lookalike.

### Cited Findings
**Top bar** — [CLIENT TopBar constants](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/scripts/CoreScripts/Modules/TopBar/Constants.lua), [CLIENT Unibar constants](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/scripts/CoreScripts/Modules/Chrome/ChromeShared/Unibar/Constants.lua), size tokens from [CLIENT design tokens](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/LuaPackages/Packages/_Index/Foundation/Foundation/Generated/StyleRules/DesktopAttribute.lua)
- Bar height 58 (historic: 36). The code read draws its background on the floating pill; no full-width strip was found in it.
- Menu button (Roblox logo): 44 x 44, 16 from the left edge, about 10-12 from the top; icon 24 x 24.
- Next to it, the "Unibar" pill with chat and other icons, starting about 84 from the left: 44-wide cells, 36 highlight circle, fully round ends, 1 px divider — [CLIENT UnibarMenu](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/scripts/CoreScripts/Modules/Chrome/ChromeShared/Unibar/UnibarMenu.lua)
- Pill colour: black at 70 % opacity — [CLIENT dark theme](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/LuaPackages/Packages/_Index/UIBlox/UIBlox/App/Style/Themes/DarkTheme.lua). Newer over-game panel colour: #121215 at 92 % — [CLIENT dark tokens](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/LuaPackages/Packages/_Index/Foundation/Foundation/Generated/StyleRules/Default/DarkAttribute.lua)
- Late-2026 code also contains a side-sheet menu listing people, settings, leaderboard, emotes, backpack — [CLIENT menu order](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/scripts/CoreScripts/Modules/Chrome/ChromeShared/Unibar/buildMenuOrder.lua). Behind a flag; how many players see it is unknown.

**Chat window** — [DOCS chat window](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/chat/chat-window.md)
- Top left, under the top bar. Background 25,27,29 (#191B1D) at 70 % opacity. Text Builder Sans Medium, size 14, white, black outline at 50 %.
- Input bar: same colour at 80 % opacity, placeholder text #B2B2B2.
- The name prefix defaults to the player's display name — [DOCS TextChatMessage](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/TextChatMessage.yaml). Docs examples print `Name: message`; square brackets appear there only for tags such as `[VIP]`.
- Name colours come from a fixed list of eight, chosen from the username. Confirmed: red 253,41,67 (#FD2943), blue 1,162,255 (#01A2FF); violet was changed to "Alder" (#B480FF) — [FORUM (snippet)](https://devforum.roblox.com/t/your-name-color-in-chat-—-history-and-how-it-works/2702247), [FORUM (snippet)](https://devforum.roblox.com/t/how-to-get-a-users-default-chat-colour-simple-module/957515/1)

**Chat bubbles** — [CLIENT bubble settings](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/scripts/CoreScripts/Modules/InGameChat/BubbleChat/ChatSettings.lua), [CLIENT bubble component](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/scripts/CoreScripts/Modules/InGameChat/BubbleChat/Components/ChatBubble.lua)
- Box: 250,250,250 (#FAFAFA) at 90 % opacity, corner radius 12, no outline.
- Text: 57,59,61 (#393B3D), size 16, medium weight, wraps at 300 wide. Box size = text width + 32 by text height + 16 (so 16 clear left and right, 8 top and bottom).
- Tail: small downward triangle, 9 wide x 6 high, centred under the newest bubble only, same colour.
- Stack up to 3, 6 apart. Each stays 15 s (CLIENT; [DOCS](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/chat/bubble-chat.md) say 30).
- Appears by fading in while its height springs open, no overshoot. Beyond 40 studs it becomes a "…" bubble; hidden beyond 100.
- Always faces the camera and keeps the same screen size.

**Name and health above heads** — [DOCS name and health](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/characters/name-health-display.md)
- Name above the head, shown to others within 100 studs, hidden behind walls. Health bar only when damaged; green → yellow → red.

**Top-right health bar** — [CLIENT HealthBar](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/scripts/CoreScripts/Modules/TopBar/Components/Presentation/HealthBar.lua): 125 x 20; 80 x 20 on screens up to 393 wide; 50 x 16 up to 320. Colours: green 27,252,107 (#1BFC6B), yellow 250,235,0 (#FAEB00), red 255,28,0 (#FF1C00).

**Leaderboard**: built-in player list with "Here", "Friends" and "Global" views; stats such as Cash appear as extra columns when the game sets `leaderstats` — [DOCS leaderboards](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/players/leaderboards.md). A newer version is headed "People" — [FORUM (snippet)](https://devforum.roblox.com/t/new-leaderboard-ui-ui-interaction-icons-being-cut-off-and-other-issues/4774356)

**Hotbar** — [CLIENT BackpackScript](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/scripts/CoreScripts/Modules/BackpackScript.lua): bottom centre, slots 60 x 60, 5 apart, #1F1F1F at 50 %, square corners. 10 slots, but **3 on phones**. Tool name centred, Source Sans 14 white; slot number in the top-left corner. Equipped slot: solid inner border #5A8EE9, 10 % of the slot thick.

**ProximityPrompt** — [CLIENT ProximityPrompt](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/scripts/CoreScripts/CoreScripts/ProximityPrompt.lua)
- Rounded box 72 high, width fits the text, #121212 at 80 %; always drawn on top of the world.
- Left 72 x 72 area: 48 circle at 50 % opacity, key cap 28 x 30 in it, letter size 14 white (default key E).
- Right: action text size 19 white (default "Interact"); optional small line above it, size 14, #B3B3B3.
- Hold to use: 58-wide ring fills around the key; the key part grows 1.33x (1.6x on touch) and the text fades. Fade in 0.2 s.
- Touch screens show a tap icon instead of a letter. Appears within 10 studs — [CLIENT API dump](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/Full-API-Dump.json)

**Notifications and badges** — [CLIENT NotificationScript2](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/scripts/CoreScripts/CoreScripts/NotificationScript2.lua): right side, 4 from the right edge, lowest one ending about 8 % of the screen height above the bottom, 200 x 64, black at 40 % opacity, 48 x 48 icon on the left, title Source Sans Bold 18, text Source Sans 14. Slides in over 0.35 s, stays 5 s, at most 3. Badge awards use this same popup (title, then who won which badge from which creator).

**Kick / disconnect dialog** — [CLIENT ErrorPrompt](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/scripts/CoreScripts/Modules/ErrorPrompt.lua): centred, square, solid "Flint" gray (#393B3D in Roblox's palette), title Source Sans Semibold 25 white, thin line, message Source Sans 20 in #BDBEBE, then "(Error Code: 267)" on its own line; main button white with dark text (#232527). Common wording: title "Disconnected", text "You were kicked from this experience" — several third-party guides, e.g. [Error 267 guide (snippet)](https://progameguides.com/roblox/how-to-fix-error-code-267-in-roblox/) (exact page for the title not confirmed)

**Death**: respawn after 5 s — [DOCS Players.RespawnTime](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/Players.yaml). Classic death: the body breaks into its parts — [DOCS StarterPlayer.ClassicDeath](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/StarterPlayer.yaml)

**System colours**: main blue button #335FFF with #F7F7F8 text; success #39C582; alert #DF281F; panels #121215, #191A1F, #202227; standard corner radius 8 — [CLIENT dark tokens](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/LuaPackages/Packages/_Index/Foundation/Foundation/Generated/StyleRules/Default/DarkAttribute.lua)

**Fonts**
- **Builder Sans** is the current system font, but its licence allows use only for content on the Roblox platform and for promoting that content. "Builder" is a Roblox trademark — [DOCS Builder font licence](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/resources/builder-font-license.md)
- Gotham is historic (retired 2024); Roblox now shows Montserrat in its place — [DOCS Font](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/enums/Font.yaml), dates from [FORUM (snippet)](https://devforum.roblox.com/t/introducing-builder-font-deprecating-gotham-and-arial/2868222)
- Source Sans, Fredoka One, Luckiest Guy, Bangers, Nunito, Montserrat and Roboto are all offered in Roblox — [DOCS Font](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/enums/Font.yaml)

### Inferences
- **Scale for our 1080-wide frame**: treat it as a phone 393 wide, so multiply all pixel sizes by about 2.75. Menu button 121 px at x = 44; bubble text 44 px, corner radius 33, tail 25 x 17; prompt 198 px high; hotbar slot 165 px (three slots); notification 550 x 176; chat text 39 px. For readability on Shorts, bubble text can go to about 50-56 px.
- "[Name]: text" is the older chat style; modern chat is "Name: text". Use the modern form for 2025-2026.
- Font choice: **Montserrat Medium/Bold** for the system interface (the font Roblox itself substitutes for Gotham), or Figtree / DM Sans if a softer look is wanted; **Source Sans 3** for notifications, hotbar and kick box; **Fredoka** or **Luckiest Guy** for game-made counters and buttons.
- Game-style button (common practice, not sourced): thick black or dark outline 3-4 px, rounded 12-16, bright two-tone fill, white text with dark outline, green for buy, red X to close; round icon buttons in a column on the left edge; cash counter bottom left or left centre.
- Draw our own icons. Do not use the Roblox tilted-square logo, Robux symbol or Roblox's icon files; a neutral shape in the menu button still reads correctly.

### Gaps
- Not confirmed: chat window default pixel size; current leaderboard row sizes; name-tag font and size; Robux purchase prompt layout; loading screen layout; exact kick dialog width and button names ("Leave" appears in one user post, "Reconnect" unconfirmed). Copy these from a screenshot.
- There is no built-in "You died" message in the sources read; games that show one make their own.
- Six of the eight chat name colours were not confirmed as exact values.
- Popular simulator button styles: no good source found.

## 6. Sounds and effects that read as Roblox

### Takeaway
Record or synthesise our own versions. The most famous one, the old "oof", belongs to someone else and has been gone from Roblox since July 2022.

### Cited Findings
- "Oof" death sound: made by Tommy Tallarico for the game Messiah (2000); removed from Roblox about 26 July 2022 over licensing; still sold by him. **Do not use** — [Kotaku (snippet)](https://kotaku.com/roblox-oof-sound-death-removed-licensing-tallarico-1849335787), [Wikipedia (snippet)](https://en.wikipedia.org/wiki/Roblox_oof)
- Current default death sound: a breathier "uff" made by Roblox — [PC Gamer (snippet)](https://pcgamer.com/oof-the-iconic-roblox-death-noise-has-been-replaced-with-a-way-uglier-sound). Roblox-owned.
- Default effect looks — [CLIENT API dump](https://raw.githubusercontent.com/MaximumADHD/Roblox-Client-Tracker/roblox/Full-API-Dump.json): Fire orange 0.93,0.55,0.27 with brown 0.55,0.31,0.22; Sparkles purple 0.56,0.10,1.00; particle emitter 20 per second, 5-10 s life, speed 5; Explosion blast radius 4.

### Inferences
- List to recreate ourselves (from general knowledge, not sourced): plastic footsteps, jump whoosh, landing thud, short death grunt plus falling plastic blocks, UI click, cash register "cha-ching", coin pickup ding, checkpoint chime, badge or notification chime, sword swing and slash, door creak, car horn, teleport shimmer.
- Effects to recreate: body falling apart into blocks, 10-second blue-ish bubble after spawning, sparkle burst on checkpoint, confetti on win, floating "+$10" text.
- Assume any sound shipped with Roblox or uploaded to its library is owned by Roblox or its uploader unless a licence says otherwise.

### Gaps
- Ownership of other stock Roblox sounds (sword, jump, victory, background music) was not checked.
