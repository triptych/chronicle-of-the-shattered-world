// Balance guard rails. A bot plays the real combat/progression modules through the
// Memory Vault and the Clockwork Citadel; see tests/helpers/campaign.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { playCampaign, newRun, playDungeon } from './helpers/campaign.js';
import { ENEMIES, ELEMENTS, PLAYER, LUMEN_BOMB, EVOLUTIONS, RECIPES } from '../js/data/content.js';
import { telegraph, lumenBomb, strike } from '../js/combat.js';
import { useBroth, hydrateInventory } from '../js/progression.js';
import { eatTart } from '../js/artisan.js';
import { hydrateForest, forestAction, forestSites } from '../js/forest.js';

const SEEDS = Array.from({ length: 8 }, (_, i) => 101 + i);
const runs = {};
for (const style of ['novice', 'average', 'skilled']) for (const branch of ['gale', 'root'])
  runs[`${style}/${branch}`] = SEEDS.map(seed => playCampaign({ style, branch, seed }));
const all = Object.values(runs).flat();
const mean = (xs, f) => xs.reduce((a, x) => a + f(x), 0) / xs.length;
const byStyle = style => Object.entries(runs).filter(([k]) => k.startsWith(style)).flatMap(([, v]) => v);

test('enemy table is complete and sane', () => {
  for (const [id, e] of Object.entries(ENEMIES)) {
    for (const key of ['hp', 'xp']) assert.ok(e[key] > 0, `${id}.${key}`);
    for (const key of ['damage', 'windup', 'recover', 'speed', 'reach']) {
      const v = [e[key]].flat();
      assert.ok(v.length === 1 || v.length === 3, `${id}.${key} has 1 or 3 phase values`);
      assert.ok(v.every(x => x > 0), `${id}.${key} positive`);
    }
    assert.ok([e.windup].flat().every(w => w >= 0.4), `${id} telegraphs long enough to react`);
  }
  for (const table of Object.values(ELEMENTS)) for (const m of Object.values(table)) assert.ok(m >= 0.5 && m <= 1.5);
});

test('every play style finishes the campaign on both weapon branches', () => {
  for (const [key, list] of Object.entries(runs)) for (const r of list) {
    assert.ok(r.kills.some(k => k.kind === 'architect'), `${key} seed run beat the Architect`);
    assert.equal(r.kills.length, 14, `${key} defeated all 14 guardians`);
  }
});

test('the Memory Vault is a forgiving first dungeon', () => {
  for (const r of all) assert.equal(r.afterVault.deaths, 0);
  assert.ok(mean(byStyle('novice'), r => r.afterVault.hp) < 70, 'novices still feel pressure in the vault');
});

test('the Citadel punishes ignoring telegraphs but stays winnable', () => {
  const citadelDeaths = style => mean(byStyle(style), r => r.deaths - r.afterVault.deaths);
  assert.ok(citadelDeaths('novice') >= 0.5 && citadelDeaths('novice') <= 3, `novice ${citadelDeaths('novice')}`);
  assert.ok(citadelDeaths('average') <= 0.75, `average ${citadelDeaths('average')}`);
  assert.equal(citadelDeaths('skilled'), 0);
});

test('reading telegraphs is rewarded: damage taken falls with skill', () => {
  const dmg = style => mean(byStyle(style), r => r.damageTaken);
  assert.ok(dmg('skilled') < dmg('average') * 0.5);
  assert.ok(dmg('average') < dmg('novice') * 0.85);
});

test('fight lengths: guardians are fights, not one-hit kills', () => {
  const avg = byStyle('average').flatMap(r => r.kills);
  const secs = kind => mean(avg.filter(k => k.kind === kind), k => k.seconds);
  assert.ok(secs('guardian') >= 2.5 && secs('guardian') <= 8, `guardian ${secs('guardian')}`);
  assert.ok(secs('warden') > secs('guardian') * 1.5, 'the warden is a step up');
  assert.ok(secs('architect') >= 12 && secs('architect') <= 40, `architect ${secs('architect')}`);
  assert.ok(secs('architect') > secs('sentinel') * 1.5, 'the final boss is the longest fight');
});

test('weapon pacing: tier two in the vault, tier three only in the citadel', () => {
  for (const r of byStyle('average')) {
    assert.match(r.afterVault.weapon, /gale_sabre|rootfang/);
    assert.match(r.weapon, /stormglass|thorn_crown/);
    const architect = r.kills.find(k => k.kind === 'architect');
    assert.match(architect.weapon, /stormglass|thorn_crown/, 'tier three is in hand before the Architect');
  }
});

test('both evolution branches are viable (citadel clear time within 25%)', () => {
  const t = branch => mean(runs[`average/${branch}`], r => r.time - r.afterVault.time);
  const ratio = t('gale') / t('root');
  assert.ok(ratio > 0.75 && ratio < 1.33, `gale/root ${ratio}`);
});

test('whiffed attacks leave the enemy open', () => {
  const e = { x: 1, z: 0, hp: 200, alive: true, speed: 1 }, p = { x: 0, z: 0, hp: 100, stamina: 100 };
  telegraph(e, p, 0.1); p.x = 5;
  assert.equal(telegraph(e, p, 1), 'miss');
  assert.ok(Math.abs(e.cooldown - (1.35 + PLAYER.whiffStagger)) < 1e-9);
});

test('light attacks cost real stamina', () => {
  const p = { x: 0, z: 0, stamina: 100 }, e = { x: 1, z: 0, hp: 1e6, alive: true };
  let swings = 0;
  while (strike(p, [e], 'wayfarer_blade', 28, swings * 0.42).kind !== 'exhausted') swings++;
  assert.equal(swings, Math.floor(100 / PLAYER.lightCost));
});

test('lumen bombs damage and stun guardians in radius, once per bomb', () => {
  const near = { x: 1, z: 0, hp: 100, alive: true, windup: 0.3 }, far = { x: 9, z: 0, hp: 100, alive: true };
  const items = { lumen_bomb: 1 };
  assert.deepEqual(lumenBomb({ x: 0, z: 0 }, [near, far], items), [near]);
  assert.equal(near.hp, 100 - LUMEN_BOMB.damage); assert.equal(near.windup, 0); assert.ok(near.cooldown >= LUMEN_BOMB.stun);
  assert.equal(far.hp, 100); assert.equal(items.lumen_bomb, 0);
  assert.equal(lumenBomb({ x: 0, z: 0 }, [near], items), null);
  assert.ok(RECIPES.lumen_bomb && !RECIPES.lumen_lens, 'bombs are craftable; the lens comes from the workshop');
});

test('healing items share a cooldown', () => {
  const inv = hydrateInventory(); inv.items.sunroot_broth = 2; inv.items.berry_tart = 1;
  const player = { hp: 10, maxHp: 100 };
  assert.ok(useBroth(inv, player, 5));
  assert.equal(useBroth(inv, player, 6), false);
  assert.equal(eatTart({ inventory: inv, player, time: 6 }), false);
  assert.ok(eatTart({ inventory: inv, player, time: 5 + PLAYER.healCooldown }));
});

test('awakened forest landmarks renew crystal and essence (no soft-lock on rare materials)', () => {
  const s = { forest: hydrateForest(), time: 0, player: {}, inventory: { coins: 0, materials: { crystal: 0, essence: 0 } } };
  const at = id => { s.player = { ...forestSites.find(x => x.id === id) }; return forestAction(s); };
  at('bloom'); at('rune');
  assert.equal(s.inventory.materials.essence, 0, 'awakening alone grants nothing');
  s.time = 100; at('bloom'); at('rune'); at('bloom');
  assert.equal(s.inventory.materials.essence, 1); assert.equal(s.inventory.materials.crystal, 1);
  s.time = 200; at('bloom');
  assert.equal(s.inventory.materials.essence, 2);
});

test('evolution costs are affordable from campaign drops alone', () => {
  for (const r of byStyle('average')) assert.ok(r.log.length === 2, r.log.join(','));
  assert.ok(Object.keys(EVOLUTIONS).length === 4);
});

test('the story can be completed start to finish through the real quest functions', async () => {
  const { restoreSettlement, claimMemory } = await import('../js/systems.js');
  const { unlockSettlement, hydrateSettlement } = await import('../js/settlement.js');
  const { hydrateTimeline, timelineInteract, portal, historian, grove } = await import('../js/timeline.js');
  const { canEnterCitadel, finishCitadel, hydrateCitadel } = await import('../js/citadel.js');
  const s = { scene: 'village', region: 'vault', world: { restored: false }, quest: { stage: 0 }, inventory: { ...hydrateInventory(), shards: 0, coins: 0 },
    settlement: hydrateSettlement(), timeline: hydrateTimeline(), citadel: hydrateCitadel(), player: { x: 0, z: 4 }, enemies: [] };
  s.inventory.shards = 3; s.quest.stage = 1;                       // three village shards
  assert.ok(restoreSettlement(s.world, s.inventory)); s.quest.stage = 2;
  assert.ok(unlockSettlement(s));
  const hero = playDungeon(newRun({ style: 'average', branch: 'root', seed: 5 }), 'vault');
  assert.equal(hero.kills.length, 7);
  assert.ok(claimMemory(s)); assert.equal(s.quest.stage, 3);
  const go = p => { s.player = { ...p }; return timelineInteract(s); };
  go(portal); assert.equal(s.timeline.era, 'past');
  go(historian); go(grove); assert.ok(s.timeline.planted);
  go(portal); assert.equal(s.timeline.era, 'present');
  go(grove); assert.ok(s.timeline.rewarded);
  assert.ok(canEnterCitadel(s));
  hero.player.hp = hero.player.maxHp; // regenerated in Hearthvale
  playDungeon(hero, 'citadel');
  assert.ok(hero.kills.some(k => k.kind === 'architect'));
  s.region = 'citadel';
  assert.ok(finishCitadel(s)); assert.equal(s.quest.stage, 4);
});

test('players are told when their weapon can evolve; skipping evolution walls average players', async () => {
  const { evolutionsReady } = await import('../js/progression.js');
  const inv = hydrateInventory();
  assert.deepEqual(evolutionsReady(inv), []);
  inv.weapons[0].xp = 80; inv.materials.crystal = 2; inv.materials.essence = 1;
  assert.deepEqual(evolutionsReady(inv), ['gale_sabre']);
  // Documents why the prompt matters: an average player who never evolves cannot finish the Citadel.
  const stuck = newRun({ style: 'average', branch: 'none', seed: 3 });
  playDungeon(stuck, 'vault'); stuck.player.hp = 100; playDungeon(stuck, 'citadel', { cap: 240 });
  assert.equal(stuck.kills.some(k => k.kind === 'architect'), false);
});
