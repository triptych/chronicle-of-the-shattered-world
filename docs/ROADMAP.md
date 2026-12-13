# Development Roadmap

| Milestone | Deliverable | Exit criteria |
|---|---|---|
| M0 | WebGPU foundation + first quest | Starts in browser; move, fight, collect, restore, enter vault, save |
| M1 | Combat vertical slice | Lock-on, dodge, telegraphs, hit feedback, boss, balanced encounter |
| M2 | Dungeon framework | Seeded room graph, doors, keys, loot, checkpoints, floor exit |
| M3 | Inventory and weapon evolution | Equipment, consumables, weapon XP, at least 2 evolution branches |
| M4 | Settlement restoration | Place/rotate buildings, costs, residents, services and unlocks |
| M5 | Camera and invention | Photograph 10 motifs; invent and use 3 gadgets |
| M6 | Region 1 content | Complete Hearthvale/Brasswood chapter with quests and boss |
| M7 | Life systems and polish | Fishing, cooking, audio, accessibility, gamepad, save migrations |
| M8 | Full adventure | 5 regions, finale, endgame and release-quality QA |

## Immediate next sprint

- Correct the interaction key split: use a single interaction action with edge-triggered input (prototype uses `F` for interaction; `Q`/`E` rotate the camera).
- Add collision against village buildings and dungeon walls.
- Add attack animation, facing direction and enemy hit-reaction.
- Replace the current coarse room rectangles with a room-graph corridor generator.
- Add a real pause/settings menu and save confirmation.
- Add deterministic simulation tests for dungeon generation, combat and restoration.
