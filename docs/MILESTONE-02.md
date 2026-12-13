# Milestone 2 — The Memory Vault (0.3.0)

The active dungeon now uses a seeded eight-room tile layout with connected corridors, boundary walls, swept movement collision, room-local enemy activation, persistent defeated guardians and collected pickups, and a minimap revealing visited rooms. The final room contains the memory objective. The active campaign uses seed 173; other seeds are supported by the generator but not exposed in the UI.

Save/load returns the hero to Hearthvale while retaining dungeon completion flags. Surviving enemies reset to full health on re-entry. Existing v1 saves remain readable; older saves lack dungeon progress flags. The previous standalone dungeon generator remains for compatibility with earlier tests.

## Verification
15 Node tests passed, including connectivity across 100 seeds, collision and persistence. JavaScript syntax checks passed. Live WebGPU rendering, performance and playability have not been verified. The minimap shows visited rooms, not corridor geometry. The camera is not collision-aware.

## Next milestone
Inventory UI, weapon experience and evolution, material rewards and crafting integration.
