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
- Vertex layout: position (float32x3), color (float32x3), normal (float32x3), 36-byte stride.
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

