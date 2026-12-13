# Game Plan — Chronicle of the Shattered World

**Genre:** Third-person action-adventure RPG with settlement restoration, crafting, collection and exploration.
**Technology:** Vanilla JavaScript ES modules, WebGPU, WGSL, HTML/CSS, Web Audio API, IndexedDB (planned).
**Design target:** A substantial single-player adventure with the systemic variety of a classic world-restoration RPG. This is an original work, not a remake or asset recreation.

## High concept

The Meridian Engine once kept the world's memories aligned. When it fractured, entire places slipped out of history. Rowan, a courier who can hear echoes left in objects, discovers that memories can be recovered and anchored again. By exploring memory vaults, gathering materials, inventing devices and rebuilding settlements, Rowan restores the map of a world that has forgotten itself.

## Pillars

1. **Explore, notice, wonder:** layered spaces, hidden paths, readable landmarks and optional discoveries.
2. **Combat with a clear rhythm:** approach, telegraph, dodge, punish, recover; enemy silhouettes and tells are legible.
3. **Restore tangible places:** resources from adventures become buildings, services, routes and new NPC stories.
4. **Make collections useful:** photographs, creature notes, materials, recipes and inventions unlock concrete opportunities.
5. **Interlocking progression:** dungeon discoveries feed crafting; crafting opens traversal; traversal reveals settlement plans; restored settlements unlock new regions.
6. **Warmth amid mystery:** colorful characters, gentle humor and a hopeful tone keep the world inviting.

## Story and world

- **Hearthvale:** the first village, built around a dim waystone. The opening quest teaches movement, collecting, restoration and dungeon entry.
- **Memory Vaults:** procedurally assembled combat spaces containing guardians, relics and fragments of the old world.
- **The Brasswood:** a forest where machinery has grown into trees; introduces photography and invention.
- **Glasswater Reach:** lakeside settlements, fishing, water traversal and an underwater ruin.
- **The Ember Steps:** volcanic terraces, ore processing and heat-based crafting.
- **The Meridian Spire:** endgame region where the fractured engine can be confronted.

## Core loop

1. Visit a settlement, speak to residents and choose a lead.
2. Explore an overworld region and enter a memory vault.
3. Fight guardians, gather materials, photograph discoveries and find relics.
4. Return to town; craft or evolve equipment and complete restoration projects.
5. New residents, services, routes and story threads become available.
6. Repeat with deeper vaults and more complex world-building requirements.

## Major systems

### Action combat
- Third-person camera with keyboard/mouse and gamepad support.
- Light/heavy attacks, dodge with stamina, lock-on, guard, stagger and enemy telegraphs.
- Enemy families: sproutling, stoneback, wisp, burrower, sentinel and regional bosses.
- Weapon classes: short blade, great blade, twin blades, hammer, ranged gadget.
- Weapon growth through use, materials and branching evolution paths.

### Dungeons
- Seeded room graph with loops, gates, treasure rooms, combat arenas and boss rooms.
- Floors remix room modules, enemy sets, hazards, resources and modifiers.
- Checkpoints, keys, optional challenge rooms and a clear exit/return loop.

### Settlement restoration
- Grid/anchor placement with building footprints, rotation, paths, decoration and adjacency bonuses.
- Residents have preferences, schedules, requests and services.
- Restoring landmarks unlocks region access, recipes, vendors and narrative scenes.

### Crafting and invention
- Resource families: timber, stone, ore, crystal, essence, fiber and machine parts.
- Weapon synthesis and branching evolution.
- Gadget invention from photographed motifs and collected components.
- Cooking, healing items, traversal tools and settlement blueprints.

### Photography and collection
- Camera tool records points of interest, creatures, mechanisms and environmental motifs.
- Photo journal tracks discoveries and grants inspiration tags.
- Creature encyclopedia records behavior, habitat, drops and weaknesses.

### Side activities
- Fishing with species, bait, time/weather and collection records.
- Cooking with recipes and temporary buffs.
- Farming and gathering in restored plots.
- Optional races, target challenges and resident requests.

## Scope and milestones

### M0 — Foundation (implemented prototype 0.1.1)
Custom WebGPU pipeline, procedural low-poly scene, camera, movement, first quest, basic combat, first dungeon gate and local save. Simulation foundations also exist for inventory/materials, weapon evolution, crafting, settlement placement, resident recruitment, photography/invention unlocks and seeded fishing; these are tested but not yet wired into the game HUD/menus.

### M1 — Combat vertical slice
Animation state machine, target lock, hitboxes, dodge i-frames, enemy telegraphs, damage feedback, loot tables, boss encounter and combat tuning.

### M2 — Dungeon framework
Room graph, modular room catalog, seeded generation, doors/keys, floor transitions, treasure rooms, traps, checkpoints and boss rooms.

### M3 — Character and equipment
Inventory, equipment slots, weapon stats, weapon XP, synthesis materials, evolution graph, consumables and equipment UI.

### M4 — Settlement builder
Grid placement, building catalog, costs, rotation, terrain/path rules, resident recruitment, schedules, services and restoration quests.

### M5 — Photography and invention
Camera mode, photo classification, inspiration tags, invention recipes, gadget assembly and unlock progression.

### M6 — Region one content-complete
Hearthvale, Brasswood, 3 vault themes, 8 enemy variants, 2 bosses, 12 residents, 30 restoration projects, 40 collectibles, 20 recipes and a story chapter finale.

### M7 — Life systems and polish
Fishing, cooking, farming, audio, save migration, accessibility, settings, performance profiling, gamepad and mobile UI decisions.

### M8 — Additional regions and endgame
Glasswater Reach, Ember Steps, Meridian Spire, late-game weapon evolutions and finale.

## Content targets (full game ambition)

- 5 major regions plus a hub.
- 25–35 dungeon floor themes and 6 major bosses.
- 5 weapon families with 6–10 evolution branches each.
- 30–50 residents and 100+ resident requests.
- 80+ restoration projects and 40+ building/decor pieces.
- 100+ collectible entries, 60+ invention recipes and 30+ cooking recipes.
- 25 fish species, 20 creature families and optional challenge modes.

## Art direction

Bright, tactile, storybook 3D with low-poly silhouettes, hand-authored color palettes, soft directional light, stepped/toon shading, rounded forms, painted-looking terrain, oversized props and warm interior lighting. The current prototype uses procedural geometry so the style can be tuned without waiting for an asset pipeline.

## Audio direction

Original adaptive score: woodwinds and plucked strings in villages, hand percussion and bass pulse in vaults, celesta motifs for memory discoveries, and a broader orchestral palette for bosses. Procedural UI and combat cues are acceptable in the prototype; final music and SFX should be original assets.

## Technical constraints

- No React/Vue/game framework.
- WebGPU and WGSL are the target renderer.
- Use plain-data simulation modules and deterministic seeded generation.
- Prefer fixed-step simulation with render interpolation once physics complexity grows.
- Persist versioned save data; migrate older versions explicitly.
- Keep content data-driven (JSON/JS definitions), not embedded in UI code.
- Profile CPU and GPU costs before adding post-processing or large crowds.
