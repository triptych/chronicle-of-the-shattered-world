# First Playable Slice

## Intended 10–20 minute loop

1. Start in Hearthvale as Rowan.
2. Explore the village and find three floating memory shards.
3. Return to the waystone and restore the village anchor.
4. Approach the old entrance beneath the hill and enter the Memory Vault.
5. Defeat the two lesser guardians and the vault sentinel.
6. Recover the memory at the central plinth and return to Hearthvale.

## Prototype controls

| Input | Action |
|---|---|
| WASD / arrows | Move relative to camera |
| Mouse drag | Orbit camera |
| Q / E | Rotate camera |
| Mouse wheel | Zoom camera |
| Shift | Run |
| Space | Dodge burst |
| J | Sword attack |
| F | Interact |
| Esc | Pause |

## Current limitations

This is an early systems-and-renderer slice, not the full game. Character animation, collision against architecture, lock-on, directional hitboxes, full dungeon connectivity, inventory/building menus, audio, gamepad support and authored art assets are future milestones. The WebGPU renderer must be run in a compatible browser; this container could syntax-check and run simulation tests but did not provide a working GPU/display path for a full interactive browser test.
