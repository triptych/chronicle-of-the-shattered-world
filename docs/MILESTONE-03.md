# Milestone 3 — The Living Blade (0.4.0)

Integrated inventory, equipment, combat XP, five weapons, two evolution paths, seven material types, three recipes and healing broth. Open the inventory with I or the HUD button. Combat uses the equipped weapon's attack stat. Guardians award XP and materials once per defeat; existing dungeon persistence prevents repeat rewards. Old numeric material counts migrate to ore. Save format remains version 1.

## Verification
20 Node tests pass, including five new tests for migration, evolution economy, healing, equipment and serialization. JavaScript syntax checks pass. Live WebGPU and browser UI testing have not been performed.

## Limitations
Only one weapon is initially available; evolution is permanent. Materials currently come from guardian rewards; there is no renewable farming loop. Players must evolve early to earn sufficient XP for tier three. Bomb and lens can be crafted but do not yet have gameplay effects. Elemental combat is deferred. Old saves with defeated guardians do not retroactively receive XP. The next milestone is town building and NPC recruitment.
