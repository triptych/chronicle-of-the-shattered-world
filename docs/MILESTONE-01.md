# Milestone 01 — Combat reliability (0.2.0)

## Implemented
- Directional, time-based dodge with a 25 stamina cost and temporary damage immunity.
- Stamina HUD and regeneration outside dodge.
- Enemy damage respects player invulnerability.
- Memory reward can only be collected once; completed quest has distinct HUD text.
- Edge-triggered interaction and dodge; input clears on window blur.
- Respawn resets dodge and restores maximum health.

## Verification
12 automated Node tests passed; all top-level JavaScript modules passed node --check. Browser rendering and hands-on playtesting were not performed. Animation, collision, dungeon persistence, enemy variety and save migration still need work. Existing localStorage saves remain supported; this is not an IndexedDB implementation.

## Next milestone
Connected dungeon layout, collision and room-based encounters; persistent cleared encounters and loot; dungeon map and exit; tests for connectivity and save/load.
