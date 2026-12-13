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
