# Architecture

## Runtime layers

- **Platform:** WebGPU device/context, resize, pointer/keyboard/gamepad, storage and audio.
- **Simulation:** player, combat, enemies, inventory, quests, dungeon generation and settlement state. This layer must not import DOM or GPU modules.
- **Presentation:** scene assembly, camera, mesh generation, materials, particles and UI.
- **Content:** regions, enemy definitions, item definitions, recipes, room templates, quests and resident schedules.

## Frame order

1. Read input into an intent snapshot.
2. Advance simulation at a bounded/fixed timestep.
3. Resolve combat, interactions, pickups and quest events.
4. Update camera and presentation transforms.
5. Build/update render data and submit WebGPU commands.
6. Update DOM HUD only when relevant state changes (prototype currently updates each frame).

## WebGPU conventions

- WGSL sources live in `shaders/` and are imported as raw text by the local development server/bundler. Shader text is loaded with browser `fetch()` during renderer initialization; no bundler is required.
- Vertex layout: position (float32x3), color (float32x4: rgb plus texture layer), normal (float32x3), 40-byte
  stride (`STRIDE` in `js/mesh.js`). See "Textures and props" below.
- Camera uniform is a column-major 4×4 view-projection matrix.
- Depth format: `depth24plus`; preferred surface format from `navigator.gpu`.
- Keep bind group layouts explicit as material complexity grows.

## Simulation contracts

- Random generation receives an explicit seed.
- Simulation functions mutate only the state passed to them and return events/results for UI/audio.
- Save files are versioned and contain no GPU objects, DOM nodes or transient animation state.
- World progression is monotonic where possible; failure should cost time/resources, not erase major story progress.

## Next refactors

1. Move quest and region definitions into `js/data/`.
2. Introduce an event bus with typed event names.
3. Split renderer geometry into static and dynamic buffers; add instancing and frustum culling.
4. Add a transform hierarchy and glTF import pipeline for authored characters/props.
5. Add animation clips, skeletons and a fixed-step collision/physics layer.
6. Move saves to IndexedDB with autosave slots and migration tests.

## Models and audio (1.0.0-rc.3)

- `js/gltf.js` parses the Meshy GLB files (one primitive, one base-colour JPEG, optional skin and clips) without a
  library. `js/models.js` loads them while the title screen is shown and decodes each texture into a mip chain with
  `createImageBitmap`.
- `buildWorld(state, time, models)` takes an optional `InstanceList`. With it, cottages, trees, the waystone,
  residents, the hero and enemies are added as model instances; without it (Node tests, or before loading
  finishes) the procedural shapes draw as before.
- Skinned characters are posed on the CPU each frame:
  - Walk and run clips are sampled by distance travelled and blended by speed.
  - Procedural layers add the sword swing, enemy wind-up, dodge crouch, hit flinch and breathing.
  - The resulting joint palettes go to one storage buffer.
- `renderer.attachModels()` builds the model pipeline (`shaders/model.wgsl`).
  - Vertex layout, 40 bytes: position, normal, UV, joints uint8x4, weights unorm8x4.
  - Instance data (matrix, tint, joint offset, flash) is a storage buffer.
  - Each model is one indexed, instanced draw after the world draw, in the same pass. Static models skip skinning.
  - Instances outside the frustum or past the fog are culled on the CPU.
- `js/audio.js` routes music, sound effects, voices and the synth fallback through separate gain buses.
  - Files are fetched and decoded on first use, and sound effects are preloaded when audio starts.
  - Music crossfades between areas and ducks under voiced lines.


## Intro, tutorial and quests (1.0.0-rc.4)

- `js/state.js` builds a new game (`fresh`) and loads a save (`hydrate`). The Node tests use the same functions,
  so the tests and the game start from identical state.
- `js/quests.js` is data: each quest has an `unlock(state)`, `objectives(state)` (text, have/need, done) and a
  `target(state)` (where the arrow should point). Objectives read existing game state, so quests need no extra
  bookkeeping beyond `state.quests` (`done`, `seen`, `tracked`, a few counters). `updateQuests(state)` marks quests
  seen and done, pays side-quest rewards once, and returns events that `main.js` turns into toasts.
- `route(state, target)` turns a target in another area or era into the next step: the vault entrance, the forest
  exit, the Whisperwood or Citadel gate, the vault door or the waystone portal.
- `js/tutorial.js` holds Tallow's eight lessons and ten tips. `updateTutorial(tutorial, state, ctx)` picks the hint
  to show; `main.js` feeds it counters with `note()` (distance walked, camera turned, dummy hits...). Saves from
  before the tutorial existed skip the lessons.
- `js/intro.js` plays the storybook. Each panel advances when its narration ends, or after a reading-time fallback
  if audio is off or fails.
- `cameraBasis(yaw)` in `js/world.js` gives the camera's forward and right directions on the ground. Movement, the
  default dodge and the objective arrow all use it; a unit test checks it against `getCamera`.

## Textures and props (1.0.0-rc.5)

- World vertices carry a fourth colour value: the surface texture layer (0 = flat colour). `MeshBuilder` passes it
  through, and `T(name, tint)` in `js/world.js` builds such a colour from `MAT` in `js/textures.js`.
- `js/textures.js` loads `assets/textures/*.webp` (512 px, tileable) with mip chains;
  `renderer.attachTextures()` copies them into one `texture_2d_array`. Until they load (and in the Node tests) a
  1×1 white layer stands in, so textured surfaces show their tint.
- `shaders/world.wgsl` samples the layer triplanar in world space at a per-material scale (`SCALE`, one entry per
  texture), adds a low-frequency second sample to break up repeats, and scrolls the water layer with time (passed
  in the camera uniform's fog `z`).
- `js/props.js` holds each area's static scenery as data: `sceneProps(state)` returns `{model, x, z, height,
  facing, r, tint, glow}` entries (cached per area). `buildWorld` draws them; `constrainProps` in the frame's movement
  step pushes Rowan out of any prop with a collision radius `r`, and keeps the village pond's water off limits.
  Village placement avoids `villageKeepClear()` (every interactable, pickup and quest spot) and the building plots;
  dungeon props sit in room corners away from corridors and the cache.
- `buildWorld` skips tall props that lie between Rowan and the camera.
