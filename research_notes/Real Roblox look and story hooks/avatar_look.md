# Real Roblox avatar look and movement: build-ready spec (R6 and blocky R15) vs our current character

State: late December 2026. Units are studs (1 stud = 1 Three.js/Blender unit). Y is up, the character faces -Z in Roblox.

**How the numbers were obtained**
- **[MEASURED]** = I downloaded small Roblox rig, mesh and image files that an open-source avatar viewer (RoAvatar) keeps in its public GitHub repo, and read the values out of the files. These are first-hand numbers, but the repo is a third-party copy of Roblox's client files.
- **[DOCS]** = Roblox's own creator-docs repo.
- **[CODE]** = script source on GitHub.
- **[SNIPPET]** = seen only as a search-result summary. The page itself could not be opened, because create.roblox.com and devforum.roblox.com are blocked in this session. Treat these as weaker.
- **[COMPUTED]** = my arithmetic on cited values.
- Measure these files for proportions only. Do not ship Roblox's meshes, face image or clothing textures; build original ones.

## 1. Part sizes, proportions, and where Roblox is rounded or sharp

### Takeaway
The classic body is boxes with a tiny, flat, single-cut edge of about 0.065 stud. The classic head is not a box: it is a can (vertical cylinder), 1.2 wide and 1.2 tall, with a 0.30 rounding on the top and bottom rims. Our body bevel (0.07-0.08) is already about the right size. Our cube-shaped head is the biggest shape error.

### Cited Findings

**R6 rig [MEASURED]**, from [RigR6.rbxm](https://raw.githubusercontent.com/steinann/RoAvatar/main/public/assets/RigR6.rbxm)

| Part | Size (W x H x D) | Centre (x, y, z), feet at y=0 |
|---|---|---|
| Torso | 2 x 2 x 1 | 0, 3.0, 0 |
| Left / Right Arm | 1 x 2 x 1 | -1.5 / +1.5, 3.0, 0 |
| Left / Right Leg | 1 x 2 x 1 | -0.5 / +0.5, 1.0, 0 |
| Head (nominal part) | 2 x 1 x 1, with a "Head" mesh at scale 1.25 | 0, 4.5, 0 |
| Head (visible) | about 1.2 x 1.2 x 1.2 | 0, 4.5, 0 |

- Hat attachment is at y = +0.6 and face-front attachment at z = -0.6 from the head centre, which confirms a visible head of 1.2 — [RigR6.rbxm](https://raw.githubusercontent.com/steinann/RoAvatar/main/public/assets/RigR6.rbxm)
- A DevForum tutorial also gives MeshType Head at scale 1.25, 1.25, 1.25 [SNIPPET] — [DevForum](https://devforum.roblox.com/t/default-player-model/482698)
- "Classic style avatars are around 5 studs tall"; humanoid-style ones are around 6 to 6.5 [DOCS] — [avatar-settings.md](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/studio/avatar-settings.md)

**R6 joint pivots [MEASURED]**, same file

| Joint | Pivot on torso (from torso centre) | Pivot on limb (from limb centre) | World height |
|---|---|---|---|
| Shoulders | x ±1.0, y +0.5 | inner face, y +0.5 | y = 3.5, which is 0.5 BELOW the top of the arm |
| Hips | x ±1.0, y -1.0 | outer face, y +1.0 | y = 2.0, the top of the leg |
| Neck | y +1.0 | y -0.5 | y = 4.0 |

- The same right-shoulder offsets, (1, 0.5, 0) and (-0.5, 0.5, 0), are listed independently [SNIPPET] — [crunchyroll rig docs](https://ffrostfall.github.io/crunchyroll/docs/rigs)

**Head shape [MEASURED]**, from [head.mesh](https://raw.githubusercontent.com/steinann/RoAvatar/main/public/assets/rbxasset/avatar/heads/head.mesh)
- Size 1.198 x 1.202 x 1.198; 846 triangles; 36 sides around, one every 10 degrees.
- Seen from above it is a circle of radius 0.601.
- The side wall is perfectly vertical from y = -0.301 to +0.301. Above and below that is a quarter-round of radius 0.30, down to a flat disc of radius 0.30.
- Half-profile (y, radius): (0.301, 0.601), (0.416, 0.578), (0.513, 0.513), (0.578, 0.416), (0.601, 0.301). Normals are smooth across the rounding.

**Body-part shape [MEASURED]**, from [torso.mesh](https://raw.githubusercontent.com/steinann/RoAvatar/main/public/assets/rbxasset/avatar/meshes/torso.mesh), [leftarm.mesh](https://raw.githubusercontent.com/steinann/RoAvatar/main/public/assets/rbxasset/avatar/meshes/leftarm.mesh) and [leftleg.mesh](https://raw.githubusercontent.com/steinann/RoAvatar/main/public/assets/rbxasset/avatar/meshes/leftleg.mesh)
- Each has 44 triangles: 6 flat faces, 12 single-segment edge strips and 8 corner triangles.
- On the torso, the edge cut is 0.065 stud on every edge. The arm and leg meshes have the same triangle and corner count; I read the exact cut only on the torso.
- All normals point straight along the box axes. So the six faces shade dead flat, and only the thin strip shows a soft gradient.

**When the edge bevel is visible**
- R6 limbs show the bevel with or without clothing; a reply says it is baked into the engine's character rendering [SNIPPET] — [DevForum 538383](https://devforum.roblox.com/t/remove-bevel-from-r6-humanoid-limbs/538383), [DevForum 1825063](https://devforum.roblox.com/t/remove-bevels-from-body-parts/1825063)
- The bevel disappears, leaving dead-sharp boxes, when a body part gets a different material such as diamond plate or granite, or when the Humanoid is removed [SNIPPET] — [DevForum 2055663](https://devforum.roblox.com/t/how-do-i-keep-an-r6-rigs-beveled-body-parts-when-i-give-it-materials/2055663), [DevForum 1825063](https://devforum.roblox.com/t/remove-bevels-from-body-parts/1825063)

**Blocky R15 rig [MEASURED]**, from [RigR15.rbxm](https://raw.githubusercontent.com/steinann/RoAvatar/main/public/assets/RigR15.rbxm)

| Part | Size (W x H x D) | Centre y |
|---|---|---|
| Head | 1.196 x 1.203 x 1.200 | 4.586 |
| UpperTorso | 2 x 1.6 x 1 | 3.2 |
| LowerTorso | 2 x 0.4 x 1 | 2.2 |
| UpperArm | 1 x 1.169 x 1 | 3.369 (x ±1.5) |
| LowerArm | 1 x 1.052 x 1 | 2.776 |
| Hand | 1 x 0.300 x 1 | 2.150 |
| UpperLeg | 1 x 1.217 x 1 | 1.579 (x ±0.5) |
| LowerLeg | 1 x 1.193 x 1 | 0.799 |
| Foot | 1 x 0.300 x 1 | 0.150 |

- R15 pivot heights [COMPUTED from the joint offsets in that file]: shoulder y 3.763 (x ±1.0), elbow 3.035, wrist 2.275, waist 2.4, hip 2.0, knee 1.178, ankle 0.252, neck 4.0.
- Upper and lower arm overlap by 0.52 and upper and lower leg by 0.42, which hides the gap when they bend [COMPUTED].
- A 2016 thread on R15 part sizes describes a 0.5-stud half-cylinder at the joints (historic) [SNIPPET] — [DevForum 28198](https://devforum.roblox.com/t/proposing-new-r15-body-part-sizes/28198)

### Inferences
- Total R6 height is 5.1 studs (head top at 4.5 + 0.6). The head overlaps the torso top by 0.1, so there is no neck and no gap. R15 blocky is about 5.19 tall.
- The head is 23.5% of total height (4.25 heads tall) and 60% of torso width. Full width across the arms is 4 studs.
- From the front, the head silhouette is a 1.2 square with 0.30 corners. From above it is a circle. This contradicts a simple "make everything sharper" fix: the head should get rounder in plan, and the body should stay flat and crisp.
- Three.js head: `LatheGeometry` with the half-profile above and 36 segments. Body: a box with a 0.065 chamfer, 1 segment, axis-aligned normals. Avoid multi-segment round bevels.
- If the owner wants "sharper than ours", the authentic sharp variant is bevel 0, which is what the engine shows for non-default materials.

### Gaps
- I could not open the individual R15 limb meshes, so their exact edge bevel and joint rounding are unmeasured.
- I did not confirm sizes for alternative or newer blocky head bundles.
- Roblox warns that MeshType "Head" scales in a non-standard way — [SpecialMesh.yaml](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/SpecialMesh.yaml). The 1.2 visible size rests on the mesh file and the attachments, not on a Studio measurement.

## 2. Classic faces and expressions

### Takeaway
The default face is two small tall black ovals set high and close together, plus one thin black curved smile. There are no whites, highlights, nose, brows or teeth. Our eyes are nearly twice as wide, set twice as far apart, and too low.

### Cited Findings

**Default smile [MEASURED]**, from [face.png](https://raw.githubusercontent.com/steinann/RoAvatar/main/public/assets/rbxasset/textures/face.png) (128 x 128, pure black on transparent)

| Feature | Pixels | Studs on the head (0,0 = head centre) |
|---|---|---|
| Eye size | 7.5 w x 17.4 h, solid oval | 0.070 x 0.164 (about 6% x 14% of head) |
| Eye centres | x ±11.7 from middle, y 35.8 from top | x ±0.110, y +0.265 |
| Gap between eye centres | 23.5 | 0.22 |
| Mouth width | 46 | 0.43 (±0.216) |
| Mouth ends (top) | y 75 | y -0.10 |
| Mouth lowest point | y about 101 | y -0.34 |
| Mouth line thickness | about 6.7 at the centre | about 0.062, even width, rounded ends |

- The face is projected flat from the front over the full 1.2 x 1.2 head front, then wraps on the curve. It only covers the front ±45 degrees (x within ±0.425) [MEASURED] — [head.mesh](https://raw.githubusercontent.com/steinann/RoAvatar/main/public/assets/rbxasset/avatar/heads/head.mesh)
- In the rig the face is a Decal named "face" on the head [MEASURED] — [RigR6.rbxm](https://raw.githubusercontent.com/steinann/RoAvatar/main/public/assets/RigR6.rbxm)

**What changed in 2026**
- Roblox migrated all classic heads and faces to Dynamic Heads around March 23-25, 2026; sources differ by a day or two [SNIPPET] — [GameRant](https://gamerant.com/roblox-classic-faces-removed-gone-offsale-update/), [Wiki: Face](https://roblox.fandom.com/wiki/Face)
- The default face can still be worn on R6 but not on R15 [SNIPPET] — [Wiki: Normal face](https://roblox.fandom.com/wiki/Normal_face)
- Players disliked the replacements, especially on R6 bodies. Roblox partly walked it back with a toggle that turns off face animation [SNIPPET] — [PC Gamer](https://www.pcgamer.com/games/roblox-walks-back-some-of-its-dramatic-changes-to-avatar-faces-but-not-enough-to-make-everyone-happy/), [TechWiser](https://techwiser.com/roblox-dynamic-face-controversy/)
- Dynamic heads are rigged heads with facial joints and named expression poses [DOCS] — [dynamic-heads](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/avatar/dynamic-heads/index.md)

**Expressions in animated stories**
- The common method is swapping whole face images on keyframes. A blink is normal face, closed-eyes face, normal face [SNIPPET] — [DevForum: Moon Animator faces](https://devforum.roblox.com/t/how-to-changeanimate-faces-in-moon-animation-suite/589563)
- Animators also use 2D face packs with a Blender face rig [SNIPPET] — [DevForum: 2D Face Rig](https://devforum.roblox.com/t/2d-face-rig-exporter-for-altiwyres-face-pack-blender-40-to-roblox/4818532)
- Well-known classic faces by name: Chill, Check It, Man Face, Woman Face, Epic Face, Super Super Happy Face [SNIPPET] — [robloxclassicfaces.com](https://robloxclassicfaces.com/guides/history-of-classic-roblox-faces)

### Inferences
- Build faces as flat transparent textures (512 px or larger) projected onto the front of the round head. Do not use raised boxes.
- Swap expressions instantly on one frame. Do not morph them. That hard cut is part of the look.
- Keep one drawing language for the whole set: solid black shapes, one line weight of about 0.06, same eye positions.
- Draw an original smile with the same proportions rather than tracing Roblox's image.

### Gaps
- No source described the drawn features of the other iconic faces in measurable terms.
- I found no numbers on whether top story channels in late 2026 use classic faces or dynamic heads.

## 3. Skin and body colours

### Takeaway
Use the exact BrickColor values below. Classic "noob" is Bright yellow skin, Bright blue torso and Br. yellowish green legs.

### Cited Findings

All values [DOCS], from [BrickColor.yaml](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/datatypes/BrickColor.yaml)

| Use | Name (number) | Hex | RGB |
|---|---|---|---|
| Noob skin | Bright yellow (24) | #F5CD30 | 245, 205, 48 |
| Noob torso | Bright blue (23) | #0D69AC | 13, 105, 172 |
| Noob legs | Br. yellowish green (119) | #A4BD47 | 164, 189, 71 |
| Light skin | Light orange (125) | #EAB892 | 234, 184, 146 |
| Light skin, warm | Pastel brown (1030) | #FFCC99 | 255, 204, 153 |
| Medium skin | Nougat (18) | #CC8E69 | 204, 142, 105 |
| Medium-dark skin | Dark nougat (128) | #AE7A59 | 174, 122, 89 |
| Dark skin | Brown (217) | #7C5C46 | 124, 92, 70 |
| Dark skin / hair | Reddish brown (192) | #694028 | 105, 64, 40 |
| Grey body | Medium stone grey (194) | #A3A2A5 | 163, 162, 165 |
| Dark grey | Dark stone grey (199) | #635F62 | 99, 95, 98 |
| Light grey | Light stone grey (208) | #E5E4DF | 229, 228, 223 |
| White | Institutional white (1001) | #F8F8F8 | 248, 248, 248 |
| Black | Really black (1003) | #111111 | 17, 17, 17 |
| Red | Bright red (21) | #C4281C | 196, 40, 28 |
| Pure red | Really red (1004) | #FF0000 | 255, 0, 0 |
| Green | Bright green (37) | #4B974B | 75, 151, 75 |
| Dark green | Dark green (28) | #287F47 | 40, 127, 71 |
| Orange | Bright orange (106) | #DA8541 | 218, 133, 65 |
| Pink | Hot pink (1032) | #FF00BF | 255, 0, 191 |

- The noob mapping (yellow head and arms, blue torso, yellowish-green legs) is stored as the default BodyColors in a 2008-Roblox recreation; its stored values equal the three hex codes above [CODE] — [CharacterAssets.rbxmx](https://raw.githubusercontent.com/MaximumADHD/Super-Nostalgia-Zone/main/Server/Resources/CharacterAssets.rbxmx)
- New parts and "random" fallback colour default to Medium stone grey [DOCS] — [BrickColor.yaml](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/datatypes/BrickColor.yaml)

### Inferences
- Each body part has ONE flat colour: no gradients, blush or skin noise.
- The skin-tone labels in the "Use" column are my grouping, not Roblox's.

### Gaps
- No usage statistics exist in the sources for which skin colours are most common.

## 4. Materials, studs and clothing

### Takeaway
Bodies are plain, nearly flat plastic with one colour per part. All clothing detail is painted into a flat image on the same box. There are no 3D sleeves, cuffs, shoes or fabric noise in classic clothing.

### Cited Findings

**Material**
- Every part in both rigs is Plastic (material 256) with Reflectance 0 [MEASURED] — [RigR6.rbxm](https://raw.githubusercontent.com/steinann/RoAvatar/main/public/assets/RigR6.rbxm), [RigR15.rbxm](https://raw.githubusercontent.com/steinann/RoAvatar/main/public/assets/RigR15.rbxm)
- Plastic is the default material for new parts [DOCS] — [materials.md](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/parts/materials.md)
- Plastic has a very fine noise; SmoothPlastic has none and reflects a little more [SNIPPET] — [DevForum 3830065](https://devforum.roblox.com/t/plastic-or-smoothplastic-materials-performance/3830065), [Wiki: Smooth Plastic](https://roblox.fandom.com/wiki/Smooth_Plastic)

**Studs**
- The R6 rig file still has Studs set on the top of the torso, arms and legs, and Inlet on the bottom of the head, torso and arms [MEASURED] — [RigR6.rbxm](https://raw.githubusercontent.com/steinann/RoAvatar/main/public/assets/RigR6.rbxm)
- "Studs" adds square studs and "Inlet" adds square holes; surface types are deprecated and now only visual [DOCS] — [SurfaceType.yaml](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/enums/SurfaceType.yaml)
- Studs show on Plastic and are hidden on SmoothPlastic, per one forum post [SNIPPET] — [DevForum 225977](https://devforum.roblox.com/t/studs-not-showing-in-game/225977)
- Studded textures are used today as a deliberate retro look, for example in Grow a Garden (2025) [SNIPPET] — [Wikipedia](https://en.wikipedia.org/wiki/Grow_a_Garden)

**Classic shirts and pants**
- Face sizes on the template [DOCS] — [classic-clothing.md](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/avatar/classic-clothing.md)
  - Torso front and back: 128 x 128
  - Torso sides, and all four sides of arms and legs: 64 x 128
  - Torso top and bottom: 128 x 64
  - Limb tops and bottoms: 64 x 64
- So the texture density is 64 pixels per stud on every face [COMPUTED].
- Full canvas is 585 x 559 [SNIPPET] — [kuvatom](https://kuvatom.com/sizes/roblox-shirt-template-size), [rblxdb](https://rblxdb.com/shirt-template)
- Torso front starts at pixel (231, 74), back at (427, 74), top at (231, 8) [SNIPPET, one third-party site from a search covering these pages] — [kuvatom](https://kuvatom.com/sizes/roblox-shirt-template-size)
- Shoes are painted near the bottom of the leg faces, not modelled [DOCS] — [classic-clothing.md](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/avatar/classic-clothing.md)
- A T-shirt is a square image, such as 512 x 512, shown only on the front of the torso [DOCS] — [classic-clothing.md](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/avatar/classic-clothing.md), [ShirtGraphic.yaml](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/ShirtGraphic.yaml)

### Inferences
- Paint shirts at 64 px per stud (or 128 for close-ups) as one image per box, with folds, seams, collar, pocket and shadow drawn in 2D. Skin shows where the sleeve or trouser is not painted.
- Limb positions on the template that fit the torso's spacing (2 px gaps): right arm sides start at x = 19, 85, 151, 217 and left arm sides at x = 308, 374, 440, 506, all at y = 355, with tops at y = 289 (x 217 and 308). One third-party template did list 217,289 and 308,289; the rest is my derivation and unverified.
- Three.js start point, my estimate: `MeshStandardMaterial`, metalness 0, roughness 0.55-0.7, no texture on skin. Use bright even light with a soft shadow. Remove the vignette and cinematic contrast.
- Put studs on baseplates and props if you want instant recognition. Leave the character smooth.

### Gaps
- No source gave a roughness or gloss number for Plastic or SmoothPlastic.
- I could not confirm whether studs on the torso top are drawn on a live character. Do not add them without checking a screenshot.
- The official template images are stored outside the plain repo files, so limb positions were not measured.

## 5. Hair, accessories and popular styles

### Takeaway
"Bacon hair" plus a plain face is the strongest instant-Roblox signal. Popular 2026 styles run from blocky retro (closest to our format) to slimmer R15 bodies with layered 3D clothing.

### Cited Findings
- Bacon hair is the community name for "Pal Hair", released by Roblox on July 17, 2012. It is brown and messy with yellowish marks, and the mesh and texture look like strips of bacon [SNIPPET] — [Wiki: Pal Hair](https://roblox.fandom.com/wiki/Catalog:Pal_Hair)
- It became the default for male accounts in 2014 (May 30 or June 24, sources differ), which is why it reads as "new player" [SNIPPET] — [Wiki: Pal Hair](https://roblox.fandom.com/wiki/Catalog:Pal_Hair), [Bacon Hair wiki](https://bacon-hair.fandom.com/wiki/Bacon_Hair_(Pal_Hair))
- The matching default outfit is a blue-and-black motorcycle shirt with dark green jeans [SNIPPET] — [Wiki: Avatar](https://roblox.fandom.com/wiki/Avatar), [Bacon Hair wiki](https://bacon-hair.fandom.com/wiki/Bacon_Hair_(Pal_Hair))
- The Valkyrie Helm (January 26, 2008) is the most-favourited limited accessory, at 656,393 favourites, some of them botted [SNIPPET] — [Wiki: most favourites](https://roblox.fandom.com/wiki/List_of_items_with_the_most_favorites)
- Clockwork's Headphones, the Dominus series and the Domino Crown are also named as iconic [SNIPPET] — [Rolimons](https://www.rolimons.com/article/origins-of-the-roblox-valkyrie-helms), [BloxToolbox](https://bloxtoolbox.com/pages/limiteds.html)
- One guide's four 2026 styles: blocky retro (R6 with 2D clothing), Y2K techwear, pastel cutecore, dark goth [SNIPPET, low quality] — [winrogames](https://winrogames.com/blog/guides/roblox-avatar-trends-2026)
- New games default to R15 only; R6 is called "a fundamental pillar of platform history" [DOCS] — [r6-only-to-r15-only.md](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/characters/r6-only-to-r15-only.md)

### Inferences
- Real hair is ONE sculpted chunky mesh that hugs the round head, with streaks painted in. Ours is separate flat planks on a cube. Hair must be rebuilt for the round head anyway (inner radius just over 0.6).
- Generic bacon-style recipe (from general knowledge, not a source): 6-8 thick wavy clumps swept forward and sideways over the brow, uneven tips, short at the back, brown with lighter tan stripes along each clump.
- Accessories float on the head as rigid objects centred on the hat point (y = 5.1 on R6). They do not deform.

### Gaps
- No source gave shape measurements for any hair or hat, and trend sources are weak listicles with no usage data.
- Current default avatars for new accounts in late 2026 are unclear; sources conflict.

## 6. Movement

### Takeaway
Classic Roblox motion is stiff. Straight limbs swing like pendulums from the shoulder and hip, the torso does not move, and the feet slide. Ours has body bob, lean, twist and sway that the classic version lacks.

### Cited Findings

**Speeds and physics [DOCS]**
- Walk speed: 16 studs per second — [StarterPlayer.yaml](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/StarterPlayer.yaml)
- Jump height: 7.2 studs; older setting: jump power 50 — [StarterPlayer.yaml](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/StarterPlayer.yaml)
- Gravity: 196.2 studs/s² — [Workspace.yaml](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/Workspace.yaml)
- Take-off speed is 53.2 studs/s and air time 0.54 s. With jump power 50 the height is 6.37 and air time 0.51 s [COMPUTED].

**Classic (2008-era) motion, as recreated in code [CODE]** — [Animator.client.lua](https://raw.githubusercontent.com/MaximumADHD/Super-Nostalgia-Zone/main/Client/Animator.client.lua)

Angles are limb rotations from hanging straight down. "Max turn" is per step at 30 steps per second.

| State | Arms | Legs | Max turn (rad/step) |
|---|---|---|---|
| Idle | sine, ±0.1 rad (5.7°), 1 rad/s (6.3 s loop) | opposite, same size | rig default |
| Walk/run | target ±1 rad (57°), 9 rad/s (0.70 s loop) | same, opposite phase | 0.15 |
| Jump start | target 1 rad (57°) forward | straight down | 0.5 |
| Falling / in air | straight up overhead (180°) | straight down | 0.5 |
| Sit | straight forward (90°) | straight forward (90°) | 0.15 |
| Climb | overhead, ±1 rad at 9 rad/s | ±1 rad | 0.5 |
| Holding an item | right arm straight forward (90°) | as walking | - |

- Only the two shoulders and two hips rotate in this code. The torso and head stay rigid.
- Right arm and left leg swing forward together, following from the mirrored joints [COMPUTED].
- With the 0.15 limit at 30 steps per second, the real walking swing settles at about ±45°, moving at near-constant speed like a triangle wave rather than a soft sine [COMPUTED].
- Arms reach overhead in about 0.21 s after take-off [COMPUTED].

**Modern R6 script [CODE]** — [R6.lua](https://raw.githubusercontent.com/EgoMoose/Rbx-Gravity-Controller/main/src/ServerScriptService/GravityController/Client/Animate/R6.lua)
- Walk and run use the same clip, played at speed / 14.5, which is 1.10x at normal walk speed.
- Blend times: 0.1 s into walk, idle and jump; 0.3 s into fall; 0.5 s into sit. The jump clip holds for 0.3 s.
- Idle picks between two clips, weighted 9 to 1.

**R15 default [CODE]** — [animate.lua](https://raw.githubusercontent.com/Strixial/Roblox-Default-Scripts/main/animate.lua)
- Walk and run are separate clips blended by speed (scaled by 1.25). Fall blend is 0.2 s and jump clip hold is 0.31 s. Elbows and knees bend.

**Death**
- Joints break on death by default, so the body falls apart [DOCS] — [Humanoid.yaml](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/Humanoid.yaml)
- Respawn takes 5.0 seconds by default [DOCS] — [Players.yaml](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/Players.yaml)
- The original "oof" sound was made available again to developers on July 18, 2025 [SNIPPET] — [Wikipedia: Roblox oof](https://en.wikipedia.org/wiki/Roblox_oof). It comes from a third-party game, so do not assume it is free to use in videos.

**Emotes**
- Default commands: /e wave, point, cheer, laugh, dance, dance2, dance3. The first four play once and the dances loop [SNIPPET] — [bloxodes](https://bloxodes.com/catalog/roblox-emote-commands), [npcmotion](https://www.npcmotion.com/roblox-emotes); dance, point and cheer confirmed [DOCS] — [emotes.md](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/characters/emotes.md)
- Wave is one hand, point is straight ahead, cheer is both arms up [SNIPPET] — [npcmotion](https://www.npcmotion.com/roblox-emotes)

### Inferences
- At 16 studs/s, one 0.70 s cycle covers 11.2 studs, far more than 2-stud legs can step. Foot sliding is authentic, so do not correct it.
- For close-up acting, use classic motion for travel and add small head turns and arm poses for dialogue.
- Break-apart death for 2 s or less: cut all six parts loose at once, let them drop and tumble with gravity 196.2, colours unchanged, no blood.

### Gaps
- Exact keyframe angles and loop length of the modern R6 walk clip (asset 180426354) could not be found. The ±45-57° figures are from the classic code, not that clip.
- The R6 dance moves are not described in any source found.
- The classic-motion file is a fan recreation of 2008 Roblox (Super Nostalgia Zone by MaximumADHD), not Roblox's original script.

## 7. Nametags

### Takeaway
A white name with a black outline floats about 1.5 studs above the head centre and stays roughly the same size on screen instead of shrinking in 3D. Current Roblox appears to use Builder Sans.

### Cited Findings
- Names and health bars are visible within 100 studs by default [DOCS] — [StarterPlayer.yaml](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/StarterPlayer.yaml)
- The health bar goes green, yellow, red as health drops [DOCS] — [name-health-display.md](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/characters/name-health-display.md)
- The default display name appears to be Builder Sans, according to one creator's report [SNIPPET] — search result covering [DevForum: Builder Font](https://devforum.roblox.com/t/introducing-builder-font-deprecating-gotham-and-arial/2868222). Builder Sans replaced Gotham in 2024 [SNIPPET] — [ultratextgen](https://ultratextgen.com/answers/what-font-does-roblox-use/)
- 2008-style recreation (historic look) [CODE] — [HumanoidLabels](https://raw.githubusercontent.com/MaximumADHD/Super-Nostalgia-Zone/main/Client/HumanoidLabels/init.client.lua), [Health.rbxmx](https://raw.githubusercontent.com/MaximumADHD/Super-Nostalgia-Zone/main/Client/HumanoidLabels/Health.rbxmx)
  - Text height 24 px under 20 studs away, 18 px under 50, 12 px beyond, hidden past 100
  - White text (or team colour), solid black outline, "Cartoon" font
  - Placed 1.5 studs above the head centre, always facing the camera, drawn on top
  - Health bar 4 x text height wide and 0.5 x text height tall; green RGB 129, 197, 22 on red 255, 0, 0

### Inferences
- For Shorts, use a bold clean sans-serif, white with a thin black outline, no background box, scaled in screen space.

### Gaps
- Exact current font size, weight, outline width and height offset are not published.

## 8. Ours versus real: change list

### Takeaway
Fix in this order: head shape, face, limbs as single boxes, textures and light, motion.

### Cited Findings
"Ours" values are read from `/home/user/thedeepend-videos/roblox-3d/src/three/Character.tsx`. "Real" values are sourced in the sections above.

| Item | Ours now | Real | Change |
|---|---|---|---|
| Head shape | 1.2 cube, 0.22 round bevel | cylinder 1.2 dia x 1.2 tall, 0.30 rim rounding | Replace with lathe shape |
| Head height | centre y 4.62, leaves a 0.02 gap | centre y 4.50, sinks 0.1 into torso | Lower by 0.12 |
| Body edges | 0.07-0.08, 2-segment round | 0.065 flat single cut | Same size, make it 1 flat segment |
| Arms | 0.98 x 1.6 sleeve + separate 0.9 x 0.42 hand + cuff | one 1 x 2 x 1 box | Merge; paint sleeve and hand |
| Shoes | raised 1.04 x 0.3 x 1.06 blocks | painted on the leg | Remove geometry |
| Shoulder pivot | 0.1 below arm top | 0.5 below arm top (y 3.5) | Move pivot down 0.4 |
| Eyes | 0.13 x 0.20 boxes at x ±0.22, y +0.10 | 0.07 x 0.16 ovals at x ±0.11, y +0.265 | Halve width and spacing, raise |
| Mouth | 3 boxes, about 0.47 wide, y -0.22 | one curved line, 0.43 wide, 0.06 thick, y -0.10 to -0.34 | Draw as texture |
| Eye colour | #121212 raised boxes | #000000 flat decal | Flat texture |
| Surface | "skin", "shirt", "jeans" noise textures, roughness 0.85 | flat colour or painted clothing image | Drop the noise |
| Hair | planks on a cube | one sculpted mesh | Rebuild for round head |
| Walk swing | sine, ±34° legs (walk), ±54° (run) | about ±45°, near-constant speed, 0.70 s loop | One gait, stiffer curve |
| Body motion | bob up to 0.22, lean, twist, sway, breathing scale | rigid torso in classic code | Set to 0 for classic look |
| Name | 4.2 above the hip group (about 1.6 above head centre), white, black outline, unlit | about 1.5 above head centre, white, black outline, always faces camera, near-constant screen size | Already close; face the camera and scale in screen space |

### Inferences
- "Roundish" most likely comes from round multi-segment bevels, the separate hands and shoes, soft noise textures and moody light acting together. The bevel size alone does not explain it. This is my reading, not tested with the owner.
- A quick test before a full rebuild: render one frame each with bevel 0.065 flat and bevel 0, both with the new head and face, and let the owner pick.

### Gaps
- No side-by-side with a real Roblox screenshot was made, because Roblox's image hosts were not reachable here.
