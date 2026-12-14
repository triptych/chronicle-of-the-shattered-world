# Chronicle of the Shattered World

An original third-person action-adventure RPG built with vanilla JavaScript, WebGPU and WGSL. It takes inspiration from the broad design ambitions of classic world-restoration action RPGs, while using original characters, locations, story, systems and visual assets.

## Run locally

WebGPU requires a secure context. `localhost` is considered secure by modern browsers.

```bash
python -m http.server 8080
```

Open <http://localhost:8080>. Use a recent Chrome or Edge build with WebGPU enabled and hardware acceleration on.

## Controls

- **WASD / arrows:** move
- **Mouse drag:** orbit camera
- **Q / E:** rotate camera (E interacts when pressed from the keyboard; use F for interaction while moving)
- **Mouse wheel:** camera distance
- **Space:** dodge burst
- **Shift:** run
- **J:** sword attack (combo), **H:** heavy, **K:** guard/parry, **T:** lock target
- **G:** throw a Lumen Bomb (inside dungeons)
- **F:** interact
- **C:** the Chronicle (quest log)
- **Esc:** pause

**Phones and tablets** (touch screens get their own layout):

- **Left thumb:** drag the analog stick to move; push it to the edge to run.
- **Right thumb:** a four-way pad. Attack is the large gold button at the bottom, Guard at the top, Heavy on the
  left and Dodge on the right. Target and Bomb appear above the pad only inside dungeons.
- **Interact:** tap the gold "✋" prompt that appears near something you can use (no F key needed).
- **Menus:** the round icon buttons on the right open Quests (📜), Inventory, Build, Journal and Leisure; ⏸ pauses.
- Tap the quest card to show or hide its details.

## Current playable slice (0.1.0)

- Custom WebGPU renderer and WGSL toon-lit material.
- Procedural low-poly village scene and a generated memory-vault room layout.
- Third-person movement and orbit camera.
- Basic melee combat, three guardian enemies, pickups, health and defeat recovery.
- Three-shard quest, waystone restoration gate and dungeon progression.
- Local save/load using `localStorage`.
- Tested simulation foundations for weapon evolution, material crafting, settlement placement, resident recruitment, photography-driven inventions and seeded fishing. These systems are implemented as reusable modules but are not yet exposed through the in-game menus.

## Project structure

```text
index.html             Application shell and HUD
style.css              Responsive interface
shaders/world.wgsl     Toon-lit WebGPU shader
js/main.js             Game loop, input routing, HUD and menus
js/state.js            New-game state and save hydration
js/quests.js           Main story and side quests: objectives, rewards, arrow routing
js/quest-ui.js         The Chronicle (quest log)
js/tutorial.js         Tallow's lessons and tips
js/intro.js            Narrated storybook intro
js/renderer.js         WebGPU device, world + model pipelines, culling and frame submission
js/gltf.js             Binary glTF (GLB) parser and vertex interleaving
js/skeleton.js         Clip sampling, pose blending and joint palettes
js/models.js           Model library, placement and per-frame instance lists
js/audio.js            Music, sound effects, voices and synth fallback
shaders/model.wgsl     Textured, skinned, instanced model shader
assets/                Meshy models, ElevenLabs art, music, sound effects and voices
js/world.js            Procedural scene assembly and camera placement
js/mesh.js             Small procedural triangle/primitive builder
js/input.js            Keyboard and pointer input
js/math.js             Minimal vector and matrix helpers
js/systems.js          Dungeon generation, combat and settlement rules
js/progression.js      Inventory, crafting and weapon evolution
js/settlement.js       Grid placement and resident recruitment
js/fieldwork.js        Photography, invention unlocks and fishing
js/data/content.js    Data-driven materials, weapons, recipes and content
js/save.js             Versioned local persistence
docs/                  Design and engineering documentation
tests/                 Browser/manual verification checklist
```

## Engineering principles

- No game framework and no runtime engine dependency.
- Simulation state is plain data and remains separate from rendering.
- Models, art, music and voices were generated for this game with Meshy and ElevenLabs (see `assets/CREDITS.md`). The procedural geometry remains as a fallback, so no copyrighted game assets are used.
- WebGPU is the primary renderer. A WebGL fallback is intentionally not included in the first milestone.
- Keep features modular and testable as the project grows.

## Version 0.4.0
Press I to open the inventory. Guardians award weapon XP and materials. Evolve weapons and craft healing broth from the inventory. See docs/MILESTONE-03.md for limitations.

### Settlement (0.5.0)
After restoring the waystone, press B in Hearthvale to build and recruit residents. See docs/MILESTONE-04.md.

### Photography (0.6.0)
Press P to record nearby subjects and invent gadgets after recruiting Tobin and building a workshop.

### Time travel (0.7.0)
Recover the Memory Vault memory, return to Hearthvale and press F at the waystone (0,17). In the past, speak to Aster (8,12), then plant the seed at the grove (-10,10). Return through the waystone and harvest the grown tree for a one-time reward. Construction and photography are unavailable in the past.

### Leisure (0.9.0)
Press L in restored present-day Hearthvale. Fish at the pond (23,14), plant crops after recruiting Mira and building a garden, and cook healing broth. See docs/MILESTONE-07.md.

### v0.10.0 visual upgrade
Present Hearthvale, historical Hearthvale, the Memory Vault and Clockwork Citadel now use distinct atmospheric palettes. Pitched roofs and contact-shadow discs enrich the existing procedural geometry. Rendering uses tinted three-band lighting, rim highlights and camera-relative fog. These are stylized approximations, not dynamic shadow maps.

### v0.11.0 — Characters Come Alive
Character poses follow actual movement, with idle, walking/running, attack and dodge visuals. Recruited residents appear outside their cottages. No external model assets are required.

### Advanced combat (0.12.0)
J combo, H heavy, K guard/parry, T target toggle. See docs/MILESTONE-11.md.

## v0.13.0 — Whisperwood Forest
After restoring the waystone, travel to the western gate at (-29, 18) and press F. Follow the regional minimap to three renewable gathering sites and two magical landmarks. Activate both landmarks to unlock the northern chest. Press P near the rune or bloom to record photographs. Return via the southern trail. Saves preserve discoveries and cooldowns, but reload in Hearthvale.

## 1.0 release candidate

See `docs/RELEASE-CANDIDATE.md` for the final milestone scope and outstanding validation. Talk to recruited residents with F outside their cottage. Standard gamepad: left stick move, right stick camera, A dodge, B attack, X heavy, Y interact, LB guard, RB target, LT lumen bomb, Start pause, Select inventory. Touch controls appear on touch-screen (coarse-pointer) devices; see Controls. Audio is optional in Pause. Autosave occurs every 30 gameplay seconds.

## A dressed, textured world (1.0.0-rc.5)

- The ground, paths, cobbles, dungeon floors and walls, planks and water use tiling textures painted with ElevenLabs.
- Meshy models now stand in for what were flat shapes: gates, the vault door, a windmill, a well, lanterns, crates,
  gardens, the training dummy, Tallow, the brass bird, memory shards, forest landmarks, and dungeon pillars,
  braziers, chests and altars. Bushes, rocks, flowers and mushrooms dress the village and the forest.
- Solid props block Rowan; the pond can no longer be walked on (fish from its rim or the jetty).

## Intro, tutorial and quests (1.0.0-rc.4)

- **Intro:** a new journey opens with a narrated five-panel storybook. Skip it with "Skip intro" or Esc; advance
  with Next, a tap, Enter or →. Replay it from Pause.
- **Tutorial:** Tallow, a brass clockwork moth, flutters around Rowan and teaches walking, the camera, running,
  striking and heavy blows on a training dummy, dodging, guarding and then the shard hunt. Later she gives one-time
  tips (using things, building, quests, guardians, lock-on, healing, evolution, bombs, photos, fishing). The text
  matches your keyboard, touch screen or gamepad. Skip the lessons from the hint, or turn tips off in Pause.
- **Quests:** five main-story chapters and 14 side quests from Tallow and the residents, with rewards. Open the
  Chronicle with C (📜 on touch screens) to read them and choose which one to follow; the HUD card, a gold arrow at
  the top of the screen and a gold beacon in the world lead the way, through the right gate or the waystone when
  the goal is in another area or era.
- The title screen offers "Continue the Chronicle" and "New journey" when a save exists (tap New journey twice
  to confirm).
- Fixed: with the camera turned, walking left and right (and diagonally) went the wrong way.

## Models, art and sound (1.0.0-rc.3)

- Characters, enemies, cottages, trees and the waystone are Meshy models loaded from `assets/models/` while the title
  screen is up. Rowan, the guardians, sentinels, the Architect, Mira and Elowen are rigged and animated.
- Each area has its own looping score, combat and menus have sound effects, and resident dialogue is voiced
  (ElevenLabs). Audio starts when you press "Begin the Chronicle"; mute it or set the volume from Pause.
- The procedural shapes and synthesized chimes still draw and play if an asset cannot load.
- Sources and voices: `assets/CREDITS.md`.

## Testing and balance (1.0.0-rc.2)

- `npm test` runs 111 Node tests. They include `tests/balance.test.js`, where a bot plays the vault and the Citadel
  48 times across three skill levels and both weapon branches.
- `npm run test:browser` loads the real game in headless Chromium with software WebGPU and drives every region,
  a fight, a death, every menu and a conversation, and fails if a model, image or sound fails to load. It needs Playwright with Chromium installed (`npm i -D playwright && npx playwright install chromium`).
- Balance numbers and the reasoning behind them are in `docs/BALANCE.md`.
