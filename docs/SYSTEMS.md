# Systems Reference

The following modules are intentionally plain JavaScript and can be tested in Node without a browser.

## `js/progression.js`
- `createInventory()` creates material, item and weapon collections.
- `grant(inventory, id, qty)` grants either a known material or a general item.
- `spend(inventory, cost)` atomically checks and consumes a material cost.
- `addWeaponXP(weapon, amount)` advances weapon familiarity.
- `evolveWeapon(inventory, weaponIndex, targetId)` checks branch legality, XP and costs before evolving.
- `craft(inventory, recipeId)` consumes recipe costs and grants its output.

## `js/settlement.js`
- `createSettlement(width, height)` creates a build grid.
- `canPlace(...)` checks footprint bounds, collisions and material costs.
- `placeBuilding(...)` spends resources and adds a building record.
- `recruitResident(...)` associates a resident with a valid cottage.

## `js/fieldwork.js`
- `createFieldbook()` creates photo, creature and relic journals.
- `recordPhoto(fieldbook, motifId)` records a motif and its inspiration tags.
- `availableInventions(fieldbook, inventory)` returns inventions whose tags and material costs are met.
- `invent(...)` spends materials and creates the gadget.
- `fish(seed, hasBait)` resolves a deterministic catch from the current fish table.

## Content data

`js/data/content.js` is the initial data registry for materials, weapons, evolution costs, recipes, buildings, photographic motifs, inventions and fish. The next content pass should split these registries by domain and add schema validation.

## Integration order

1. Add inventory/equipment screens and bind combat stats to equipped weapons.
2. Add a settlement editor mode with placement preview and rotation.
3. Add a camera mode that calls `recordPhoto` for tagged world objects.
4. Add a workshop screen that exposes crafting and invention recipes.
5. Add a fishing interaction at the Hearthvale pond and persist the catch journal.
