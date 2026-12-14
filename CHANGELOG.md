# Changelog

## 0.1.0 — First playable foundation
- Added custom WebGPU renderer and WGSL toon-lit shader.
- Added procedural Hearthvale village and Memory Vault scene.
- Added third-person movement, orbit camera, dodge burst and sword attack.
- Added guardian enemies, shard pickups, health, coins and moonsteel drops.
- Added the first restoration quest, dungeon gate and local save.
- Added project plan, architecture notes, roadmap and test plan.

## 0.1.1 — Prototype hardening
- Removed the build-tool-only WGSL import; shaders now load with browser `fetch()`.
- Added initial village shard pickups and persisted pickup state.
- Corrected forward movement relative to the third-person camera.
- Added Node test coverage for dungeon seeding, combat targeting, restoration and enemy cooldowns.
- Added a content bible and npm scripts for local serving and tests.
- Added reusable, unit-tested progression, settlement, photography/invention and fishing modules.
- Added contextual interaction prompts and a systems reference for the next integration sprint.

## 0.2.0 — Combat reliability

- Directional dodge, stamina HUD, damage immunity, one-time quest reward, improved input and respawn.
- 12 automated tests pass. Browser playtesting remains outstanding.

## 0.3.0 — The Memory Vault
- Connected seeded dungeon, wall collision, room-local encounters, persistent loot and defeated enemies, exploration minimap.
- 15 automated tests passed; browser playtest pending.

## 0.4.0 — The Living Blade
- Integrated inventory UI, equipment, weapon XP and evolution, crafting and healing.
- Migrated legacy numeric materials to ore.
- Added five automated tests.

## 0.5.0 — Hearthvale Reborn
- Construction grid, four building types, rotation, material costs and resident housing.
- Garden production, 3D buildings, collision and persistent settlement state.
- Five new automated settlement tests.

## 0.6.0 — The Clockwork Eye
- Added field journal, five photo motifs, workshop inventions, lens range and Rootfinder gathering.
- Added save persistence and five automated tests.

## 0.7.0 — Echoes of Yesterday
- Added a reversible timeline portal, historical NPC, seed quest, visible growth across eras and persistent one-time rewards.
- Added five timeline tests; 35 total passing.

## 0.8.0 — The Gentle Days
- Added pond fishing, rare-fish lure bonus, garden plots, cooking, optional Web Audio chimes and save persistence.
- 40 automated tests passed.

## 0.9.0 — The Shattered Sky
- Added the Clockwork Citadel, new enemies, three-phase Architect and one-time ending reward.

## 0.10.0 — A World Painted in Light
- Added four scene-specific lighting and fog profiles, camera-relative fog, tinted cel shading and rim lighting.
- Added pitched roofs and simple contact-shadow discs.
- Corrected WebGPU projection depth range and released replaced GPU buffers/textures.
- Added shader compilation diagnostics and four rendering-data tests.

## 0.11.0 — Characters Come Alive
- Added articulated procedural humanoids, movement-driven gait, facing, idle bob, sword swing, dodge crouch and damage reactions.
- Added animated mechanical enemies, hovering wisps and visible recruited residents outside cottages.
- Combat rules unchanged; animation is cosmetic.

## 0.12.0 — The Art of the Blade
- Combos, heavy strikes, guard, parry, target priority, enemy windups and elemental modifiers.

## 0.13.0 — Beyond the Horizon
- Added Whisperwood Forest, a separate explorable scene with procedural trees and collision.
- Added regional minimap, renewable gathering, two photo motifs and a two-landmark treasure puzzle.
- Persisted forest progress and added a forest lighting profile.

## 0.14.0 — Voices of Hearthvale

## 0.15.0 — The Artisan’s Journey

## 0.16.0 — Songs of a Forgotten World

## 0.17.0 — A Hero’s Interface

## 0.18.0 — Refinement

## 1.0.0-rc.1 — Integrated release candidate

## 1.0.0-rc.2 — First real run and balance pass
- First time the game ran in a browser: every region (village, past, forest, vault, citadel), a fight, death and every menu
  render in headless Chromium with software WebGPU, with no console or GPU validation errors. `npm run test:browser` repeats this.
- Rebalanced combat from bot simulation; see `docs/BALANCE.md`. Before, every enemy died in under 2 s, a player who never
  defended lost 18 HP in the whole game, and the tier-3 weapon unlocked 5 s into the first dungeon.
- Enemy stats, element matchups and XP/loot are now data in `content.js` (`ENEMIES`, `ELEMENTS`, `PLAYER`).
- New rules: light attacks cost 12 stamina, whiffed enemy attacks stagger, healing items have a 10 s cooldown,
  HP regenerates outside dungeons, and forest landmarks renew crystal and essence.
- Lumen bombs are usable (G, gamepad LT, touch "Bomb"); the duplicate Lumen Lens crafting recipe that bypassed the
  photography invention was removed.
- Fixed: entering the Citadel said "The Memory Vault remembers you."; closing the Build menu always teleported the player
  to the village centre; dungeon caches awarded meaningless memory shards (they now give crowns and fiber);
  HP showed fractions; missing favicon 404.
- Kill messages name the enemy, and the game now says when your weapon can evolve.
- 89 automated tests (was 72), including a 48-run campaign balance suite and a start-to-finish story test.

## 1.0.0-rc.3 — Models, art, music and voices
- Characters, enemies and landmarks are now textured 3D models made with Meshy (`assets/models/`, about 6.8 MB).
  - Rowan, the guardians and warden, sentinels, the Architect, Mira and Elowen are rigged. They walk and run
    with clips advanced by distance travelled, so feet don't slide.
  - Rowan's sword swing and the enemies' wind-ups are layered on the right arm.
  - Rowan's blade is still drawn procedurally, held in the rigged hand.
  - Tobin and Aster share a static villager model; the wisp is static because it has no limbs to rig.
- New vanilla-JS loader for binary glTF files (`js/gltf.js`), CPU skeletal animation (`js/skeleton.js`), and a model
  library with per-frame instance lists (`js/models.js`).
  - A second WebGPU pipeline (`shaders/model.wgsl`) draws textured, skinned, instanced models with the same toon
    lighting and fog as the world shader.
  - Models outside the view or beyond the fog are skipped.
  - Until the models load, or if they fail, the old procedural shapes draw instead.
- Settlement cottages, workshops and archives use the cottage model fitted to their plot. Village trees no longer
  grow through plots, the pond or the gates.
- Audio from ElevenLabs (`assets/audio/`):
  - A looping score for each area (Hearthvale, the past, Whisperwood, the vault, the Citadel), crossfaded on travel.
  - 18 sound effects covering combat, pickups, portals, menus, building, weapon evolution and fishing.
  - Every resident line is voiced, as is Aster's line in the past; music ducks under speech.
  - Audio now starts with "Begin the Chronicle". The pause-menu slider runs 0–1. The synthesized chimes remain as
    a fallback.
- Painted title screen and character portraits on the HUD, the conversation screen and Aster's message.
- Asset sources and voices are listed in `assets/CREDITS.md`.
- 97 automated tests (was 89).
  - New tests cover parsing every model, the rigs and clips, model placement, model instances in `buildWorld`,
    enemy animation, the skinned sword swing, and that every sound cue, track, voiced line and image exists.
  - `npm run test:browser` now waits for the models to load and fails on any asset load warning. It adds a scenario
    that talks to Mira, and scales its timings to the measured frame rate.
- Mobile controls redesigned.
  - An analog stick on the left replaces the arrow buttons, and pushing it to the edge runs.
  - The actions sit in a four-way pad on the right: Attack at the bottom (large, gold), Guard at the top, Heavy on
    the left and Dodge on the right. Target and Bomb appear only inside dungeons.
  - Touch screens never ask you to "press F": prompts become a gold "✋" button you tap to interact, and key hints
    such as "(I)" are hidden from buttons and messages.
  - The menu buttons become round icons in a column (portrait) or a row (landscape). The quest card collapses to
    its title; tap it to expand.
  - The browser test drives the stick and taps the prompt on a phone in portrait and in landscape.

## 1.0.0-rc.4 — Intro, tutorial and quests
- Intro: a narrated, five-panel painted storybook plays when a new journey begins (new ElevenLabs art and
  narration). Skip, Next, tap, Enter or → to advance; replay it from Pause.
- Tutorial: Tallow, a clockwork moth, flutters around Rowan and teaches eight lessons in order (walk, look, run,
  strike and heavy blow on a new training dummy, dodge, guard, find the shards), then gives ten one-time tips as new
  things come up. Text follows the input in use (keyboard, touch or gamepad); four lines are voiced. Skip from the
  hint, and turn tips on or off from Pause. Saves from before this version skip the lessons.
- Quests: five main-story chapters and 14 side quests from Tallow, Mira, Tobin and Elowen, with rewards.
  - The Chronicle (C, or 📜 on touch screens) lists them with objectives, progress and rewards; choose which one to
    follow.
  - The HUD card shows the followed quest's next objective. A gold arrow at the top of the screen and a gold
    beacon in the world point to it, through the right exit, gate or waystone when it is in another area or era.
  - New and completed quests are announced with the giver's portrait.
- Title screen: "Continue the Chronicle" and "New journey" (tap twice to confirm) when a save exists.
- Fixed: with the camera turned, strafing and diagonal movement went the wrong way (movement mirrored the camera's
  sideways direction).
- On phones, the toast moves below Tallow's hint in portrait; in landscape the hint sits above the ✋ prompt and the
  toast clears the menu icons.
- 111 Node tests (was 97): every quest completed through the real systems, rewards paid once, arrow routing,
  lessons and tips, camera directions and the new assets. The browser test (13 scenarios) now checks the intro,
  the first lessons, the objective arrow and the quest log; `ONLY=<regex>` runs a subset.

## 1.0.0-rc.5 — A dressed, textured world
- Surfaces are textured: ten tiling materials painted with ElevenLabs image generation (meadow grass, dirt path,
  cobbles, forest floor, vault floor and wall, Citadel floor and wall, planks, water). They are projected in world
  space, so walls, floors and props of any size share one scale. The pond's water drifts.
- 22 new Meshy models replace the flat shapes:
  - Village: the vault door, the Whisperwood and Citadel gates, a windmill, a well, lanterns along the high street
    and around the waystone, market crates, vegetable gardens, the training dummy, bushes and rocks.
  - Flying things: Tallow is now a clockwork-moth model, the photo-subject bird is a brass bird circling the
    rooftops, and memory shards and the quest beacon are glowing crystals.
  - Whisperwood: a trail gate, mushrooms, flowers, bushes and rocks; the timber, stone and bloom landmarks use a
    chest, a runestone and a flower model.
  - Vault and Citadel: stone or gear pillars and flickering braziers (blue in the Citadel) in every room, chests for
    guardian caches, and an altar at the goal.
- Props that block (wells, crates, rocks, lanterns, pillars, braziers) stop Rowan; bushes and flowers do not. The
  pond is water now: fish from the rim or the jetty.
- Tall props between Rowan and the camera are hidden so they never fill the screen.
- Saves from earlier versions load unchanged. Everything still draws with the old shapes if an asset fails to load.
- Fixed: a blank screen after updating, when the browser kept an old cached copy of the world shader alongside the
  new code. Shaders are now always revalidated, the world pipeline's bind group layout is declared explicitly (an
  older shader still draws), and persistent GPU errors or a lost GPU device show a message with the fix (a hard
  refresh) instead of a blank canvas.
- Fixed: the sword swing flipped the blade up and back (the arm rose and fell along the same path). It now winds
  up overhead, chops down in front and recovers; heavy blows use their full, slower timing.
- 120 Node tests (was 111): prop placement (nothing blocks an interactable, pickup, quest spot, plot, the high
  street or a dungeon room), the pond, and the texture set. The browser test also waits for the textures.
