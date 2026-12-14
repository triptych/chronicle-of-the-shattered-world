import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {sceneProps, villageKeepClear, constrainProps, POND_WATER} from '../js/props.js';
import {pond, nearPond} from '../js/leisure.js';
import {PROP_NAMES} from '../js/models.js';
import {TEXTURES, MAT} from '../js/textures.js';
import {generateVault, walkable} from '../js/dungeon.js';
import {makeCitadel, hydrateCitadel} from '../js/citadel.js';
import {forestSites, forestTrees} from '../js/forest.js';
import {fresh} from '../js/state.js';

const root = new URL('../', import.meta.url);
const village = sceneProps({scene: 'village'});
const forest = sceneProps({scene: 'forest'});
const vault = generateVault(173);
const vaultProps = sceneProps({scene: 'dungeon', region: 'vault', vault});
const citadel = makeCitadel(hydrateCitadel()).vault;
const citadelProps = sceneProps({scene: 'dungeon', region: 'citadel', vault: citadel});

test('every prop uses a shipped Meshy model with a sane size', () => {
  for (const p of [...village, ...forest, ...vaultProps, ...citadelProps]) {
    assert.ok(PROP_NAMES.includes(p.model), p.model);
    assert.ok(existsSync(new URL(`assets/models/${p.model}.glb`, root)), p.model);
    assert.ok(p.height > .3 && p.height < 6 && p.r >= 0 && Number.isFinite(p.x + p.z + p.facing), p.model);
  }
  assert.ok(village.length >= 25 && forest.length >= 20 && vaultProps.length === vault.rooms.length * 3);
});

test('village props leave every interactable, pickup and quest spot clear, and stay off the building plots', () => {
  for (const p of village) {
    for (const c of villageKeepClear()) assert.ok(Math.hypot(p.x - c.x, p.z - c.z) > c.r, `${p.model} at ${p.x.toFixed(1)},${p.z.toFixed(1)} crowds ${c.x},${c.z}`);
    assert.ok(!(p.x > 8.5 && p.x < 29.5 && p.z > 3.5 && p.z < 24.5), `${p.model} on a plot`);
    assert.ok(Math.abs(p.x) <= 34 && Math.abs(p.z) <= 40);
    // The high street (x within 1.8 of the centre line) stays open from the vault door to the forest lane.
    if (p.r) assert.ok(Math.abs(p.x) - p.r > 1.4, `${p.model} blocks the high street`);
  }
});

test('forest props keep the gathering sites and the path clear and never sit inside a tree', () => {
  const trees = forestTrees();
  for (const p of forest) {
    if (p.model === 'forestgate' || !p.r) continue;
    assert.ok(forestSites.every(s => Math.hypot(p.x - s.x, p.z - s.z) > 1.3), p.model);
    assert.ok(Math.abs(p.x) > 1.5, 'path blocked');
    assert.ok(trees.every(t => Math.hypot(p.x - t.x, p.z - t.z) > 1), p.model);
  }
});

// Flood-fill the walkable tiles with blocking props removed: every room centre, the cache and the goal stay reachable.
function reachable(v, props) {
  const blocked = (x, z) => props.some(p => p.r && Math.hypot(x - p.x, z - p.z) < p.r + .32);
  const ok = (x, z) => walkable(v, x, z) && !blocked(x, z);
  const start = `${v.rooms[0].x},${v.rooms[0].z}`, seen = new Set([start]), queue = [start];
  while (queue.length) {
    const [x, z] = queue.pop().split(',').map(Number);
    for (const [dx, dz] of [[.5, 0], [-.5, 0], [0, .5], [0, -.5]]) {
      const k = `${x + dx},${z + dz}`;
      if (!seen.has(k) && ok(x + dx, z + dz)) { seen.add(k); queue.push(k); }
    }
  }
  return (x, z) => seen.has(`${Math.round(x * 2) / 2},${Math.round(z * 2) / 2}`);
}

for (const [name, v, props] of [['Memory Vault', vault, vaultProps], ['Citadel', citadel, citadelProps]]) {
  test(`${name} props stand on the floor and never cut a room off`, () => {
    for (const p of props) assert.ok(v.tiles.has(`${Math.round(p.x)},${Math.round(p.z)}`), `${p.model} off the floor`);
    const can = reachable(v, props);
    for (const r of v.rooms) {
      assert.ok(can(r.x, r.z), `room ${r.id} centre`);
      assert.ok(can(r.x + 2, r.z + 2), `room ${r.id} cache`);
    }
    assert.ok(can(v.goal.x, v.goal.z), 'goal');
  });
}

test('blocking props push Rowan to their edge and walk-through props do not', () => {
  const well = village.find(p => p.model === 'well'), p = {x: well.x + .1, z: well.z};
  constrainProps({scene: 'village'}, p, well.x + 3, well.z);
  assert.ok(Math.hypot(p.x - well.x, p.z - well.z) >= well.r + .31);
  const bush = village.find(p => p.model === 'bush' && !p.r), q = {x: bush.x, z: bush.z + .05};
  constrainProps({scene: 'village'}, q, 0, 0);
  assert.deepEqual(q, {x: bush.x, z: bush.z + .05});
  assert.ok(fresh().pickups.every(k => village.every(pr => Math.hypot(pr.x - k.x, pr.z - k.z) > 1.3)));
});

test('the pond is water: Rowan stops at the rim, can still fish there, and can walk the jetty', () => {
  const v = {scene: 'village'}, p = {x: pond.x, z: pond.z - 5};
  for (let i = 0; i < 40; i++) { const ox = p.x, oz = p.z; p.z += .2; constrainProps(v, p, ox, oz); }
  assert.ok(p.z < pond.z - POND_WATER.rz + .2 && nearPond({player: p}), `stopped at ${p.z}`);
  const stuck = {x: 23, z: 12}; constrainProps(v, stuck, 23, 12);
  assert.ok(Math.abs(stuck.z - pond.z) >= POND_WATER.rz && nearPond({player: stuck}), 'a save inside the pond wades out');
  const jetty = {x: pond.x - 3.4, z: pond.z}; constrainProps(v, jetty, pond.x - 3.4, pond.z - .2);
  assert.deepEqual(jetty, {x: pond.x - 3.4, z: pond.z});
});

test('surface textures: one webp per material, matching the shader', () => {
  const shader = readFileSync(new URL('shaders/world.wgsl', root), 'utf8');
  const n = Number(shader.match(/const SCALE = array<f32, (\d+)>/)[1]);
  assert.equal(n, TEXTURES.length);
  TEXTURES.forEach((t, i) => {
    assert.equal(MAT[t], i + 1);
    const b = readFileSync(new URL(`assets/textures/${t}.webp`, root));
    assert.equal(b.subarray(8, 12).toString(), 'WEBP', t);
    assert.ok(b.length < 200_000, `${t} is ${b.length} bytes`);
  });
});
