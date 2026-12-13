# Combat and progression balance (1.0.0-rc.2)

All tuning lives in `js/data/content.js`: `PLAYER`, `ENEMIES`, `ELEMENTS` and `LUMEN_BOMB`.
`tests/helpers/campaign.js` is a bot that plays the real combat, dungeon, citadel and
progression modules at 60 Hz, in the same per-frame order as `js/main.js`. `tests/balance.test.js`
runs it 48 times on every `npm test` and fails if the difficulty curve drifts.

## Why it changed

The first time the game was simulated, the original numbers gave no challenge at all:

| Before (rc.1) | |
|---|---|
| Vault guardian / Warden kill time | 0.8 s / 0.9 s |
| Architect (final boss) kill time | 1.7 s |
| Damage a never-defending player took in the whole campaign | 18 HP, 0 deaths |
| Tier-3 weapon unlocked | 5 s into the first dungeon |

The causes were:

- Light attacks cost 8 stamina against 18 stamina/s regeneration, so attacking never ran out.
- Guardians had 50 HP, the boss 90, and the Architect 240.
- Every kill gave 40 XP, so both evolutions were earned inside the vault.

## Bot play styles

| Style | Notices a telegraph | Reaction | Defence |
|---|---|---|---|
| Novice | 25% | 0.40 s | dodge, spends all stamina on attacks |
| Average | 60% | 0.25 s | dodge back or sidestep, keeps 25 stamina |
| Skilled | 92% | 0.15 s | parry |

## Results now (40 seeds per row; seconds are fight length)

| Style / branch | Vault deaths | HP left after vault | Citadel deaths | Broths | Guardian | Warden | Wisp | Sentinel | Architect |
|---|---|---|---|---|---|---|---|---|---|
| Novice / Gale | 0 | 36 | 1.0 | 4.0 | 2.8 | 5.2 | 3.3 | 5.1 | 10.1 |
| Novice / Root | 0 | 36 | 1.0 | 4.0 | 2.6 | 5.2 | 2.3 | 4.0 | 11.9 |
| Average / Gale | 0 | 55 | 0.17 | 4.2 | 4.3 | 8.0 | 5.1 | 8.1 | 16.2 |
| Average / Root | 0 | 58 | 0.38 | 3.5 | 3.9 | 7.9 | 3.9 | 6.0 | 18.4 |
| Skilled / Gale | 0 | 91 | 0 | 0.1 | 4.2 | 8.8 | 4.4 | 7.9 | 18.0 |
| Skilled / Root | 0 | 91 | 0 | 0 | 4.1 | 8.1 | 3.2 | 6.1 | 20.4 |

Telegraphs that land as hits: novice 74%, average 47%, skilled 6%. Damage taken
over the campaign is about 375, 290 and 34 HP respectively.

## Intended curve

- **Memory Vault:** a forgiving first dungeon. Nobody dies, but a novice leaves it at about a third of their HP.
- **Clockwork Citadel:** ignoring telegraphs costs roughly one death; an average player rarely dies; parrying trivialises it.
- **Weapons:** tier 2 arrives at the 4th vault kill, and tier 3 by the 3rd Citadel kill, before the Architect.
  Rootfang clears wisps and sentinels faster; Gale Sabre does 25% more damage to the Architect.
  Average Citadel clear time is within 10% between the two branches.
- **Never evolving** walls novice and average players at the Architect. To prevent that, a kill that makes an
  evolution affordable says "Your blade can evolve — press I", and entering the Citadel with a tier-1 blade warns you.

## Rules added to support the curve

- **Stamina:** light attacks cost 12 (was 8) and heavy attacks 25, so dodges and parries compete with attacks for stamina.
- **Whiff stagger:** an enemy that misses (you stepped out or dodged through it) recovers 0.6 s longer, which opens a punish window.
- **Heal cooldown:** broths and tarts share a 10 s cooldown, so you cannot chain them from the pause-free inventory mid-fight.
- **Safe regeneration:** you regenerate 6 HP/s in Hearthvale and the forest, so you enter each dungeon at full health.
- **Renewable rare materials:** once awakened, the forest's Ancient Rune gives 1 crystal and the Star Bloom 1 essence every 90 s.
  Before, essence spent on broths could permanently block the Thorn Crown evolution.
- **Lumen bombs (G / LT / touch "Bomb")** now do something: 60 damage to every guardian within 5 units, and they cancel its wind-up for 1.5 s.

## Retuning

Change numbers in `js/data/content.js`, run `npm test`, and read any failing assertion in
`tests/balance.test.js`. Each one names the property it protects.
