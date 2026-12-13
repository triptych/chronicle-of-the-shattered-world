# Test Plan

## Smoke test
1. Serve the project over `http://localhost` in a WebGPU-capable browser.
2. Start a new game; verify no WebGPU validation errors.
3. Move around the village, orbit and zoom the camera.
4. Collect the three visible memory shards and verify quest progression.
5. Interact with the waystone and verify restoration consumes exactly three shards.
6. Enter the Memory Vault; attack guardians and collect drops.
7. Take damage, reach zero health and verify recovery at the village/entrance.
8. Save and reload; verify quest, resources, health and restoration persist.

## Unit-level targets for upcoming tests
- `createDungeon(seed)` is deterministic and returns connected room data.
- `attackTarget` chooses the nearest living enemy within range and never damages a dead enemy.
- `restoreSettlement` is idempotent and requires exactly three shards.
- `tickEnemy` respects attack cooldown and never reduces player HP below zero.
- Save serialization excludes transient enemies, mesh data and GPU resources.

## Performance targets
- 60 FPS at 1080p on a mid-range desktop GPU for the first region.
- No per-frame GPU buffer allocation after capacity stabilizes.
- Keep draw calls under 100 for the first region after geometry batching is introduced.
- Avoid unbounded entity growth; use pooled transient effects.
