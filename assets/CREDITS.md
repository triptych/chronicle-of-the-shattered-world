# Asset credits

Every asset in this folder was generated for this game from original prompts; none is taken from another game.
The procedural shapes in `js/world.js` and `js/characters.js` remain as the fallback when a file cannot load.

## Models — Meshy (`assets/models/`)

Made with Meshy text-to-3D (preview, then refine with textures), then repacked with 1024 px JPEG textures.

| File | Used for | Rig |
|---|---|---|
| `rowan.glb` | Rowan, the hero | Meshy rig, walk + run clips |
| `guardian.glb` | Vault guardians and the warden (larger, tinted) | Meshy rig, walk + run clips |
| `sentinel.glb` | Clockwork sentinels | Meshy rig, walk + run clips |
| `architect.glb` | The Architect (Citadel boss) | Meshy rig, walk + run clips |
| `villager_f.glb` | Mira and Elowen (tinted apart) | Meshy rig, walk + run clips |
| `villager_m.glb` | Tobin and Aster (tinted apart) | static (not rigged yet) |
| `wisp.glb` | Citadel wisps | static; floats, so not a humanoid rig |
| `cottage.glb` | Hearthvale cottages and settlement buildings | static |
| `tree.glb` | Village and Whisperwood trees | static |
| `waystone.glb` | The waystone (dim until restored) | static |

Added in 1.0.0-rc.5 (all static; 1024 px textures for the large pieces, 512 px for the small ones):

| File | Used for |
|---|---|
| `vaultdoor.glb`, `forestgate.glb`, `citadelgate.glb` | The vault door and the gates to Whisperwood and the Citadel (and the forest's trail gate) |
| `windmill.glb`, `well.glb`, `garden.glb` | The windmill photo subject, the village well, settlement gardens |
| `lantern.glb`, `crates.glb`, `dummy.glb` | Street lanterns, market crates, the training dummy |
| `tallow.glb`, `brassbird.glb`, `shard.glb` | Tallow the clockwork moth, the brass bird, memory shards and the quest beacon |
| `chest.glb`, `runestone.glb`, `flower.glb` | Guardian caches and forest landmarks (timber, stone, moonflower / silk bloom) |
| `pillar.glb`, `gearpillar.glb`, `brazier.glb`, `altar.glb` | Vault and Citadel rooms and the dungeon goal |
| `bush.glb`, `rocks.glb`, `mushrooms.glb` | Scenery in the village and the forest |

## Textures — ElevenLabs image generation (`assets/textures/`)

Painted with ElevenLabs image generation (Recraft v4.1 flash) from original prompts, then cropped to one repeat,
flattened and cross-faded at the edges so they tile, and saved as 512 px WebP: `grass`, `path`, `cobble`,
`forest`, `vfloor`, `vwall`, `cfloor`, `cwall`, `wood`, `water`.

## Art — ElevenLabs image generation (`assets/art/`)

- `title.webp`: title-screen painting.
- `portrait_rowan.webp`, `portrait_mira.webp`, `portrait_tobin.webp`, `portrait_elowen.webp`, `portrait_aster.webp`:
  character portraits, centre-cropped to 384 px squares.
- `portrait_tallow.webp`: Tallow, the clockwork moth who teaches the tutorial (384 px square).
- `intro_1.webp` … `intro_5.webp`: the five intro storybook panels (1280×720): the heart of light over Hearthvale,
  the Shattering, the village forgetting, Rowan listening to an old lantern, and Rowan setting out at the waystone.

## Music — ElevenLabs music (`assets/audio/music/`)

Each track was trimmed to a seamless loop with a 3 s crossfade and loudness-normalised to −18 LUFS:
`hearthvale.mp3` (present village), `past.mp3` (Hearthvale a century ago), `forest.mp3` (Whisperwood),
`vault.mp3` (Memory Vault), `citadel.mp3` (Clockwork Citadel).

## Sound effects — ElevenLabs sound effects (`assets/audio/sfx/`)

18 cues, silence-trimmed and normalised to −16 LUFS: swing, hit, heavy, telegraph, hurt, dodge, parry, block,
enemydeath, bomb, death, pickup, portal, click, evolve, splash, build, quest.

## Voices — ElevenLabs text to speech (`assets/audio/voice/`)

Every line the residents speak, Aster's line in the past, the intro narration and Tallow's tutorial lines,
normalised to −16 LUFS.

| Character | Voice (ElevenLabs library) | Files |
|---|---|---|
| Mira | Georgia K | `mira_intro`, `mira_request`, `mira_lore`, `mira_thanks` |
| Tobin | Alan Ace | `tobin_intro`, `tobin_request`, `tobin_lore`, `tobin_thanks` |
| Elowen | Nan – Warm Vintage Storyteller | `elowen_intro`, `elowen_request`, `elowen_lore`, `elowen_thanks` |
| Aster | Eldrin | `aster_grove` |
| Narrator (intro) | Claire | `intro_1` … `intro_5` |
| Tallow | Clover | `tallow_hello`, `tallow_shards`, `tallow_vault`, `tallow_restored` |
