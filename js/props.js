// Static scenery (Meshy models) for each area: where each prop stands, how big it is, and whether it blocks
// Rowan. Pure data from the scene, so drawing (world.js), collision (main.js) and the tests share one list.
// Each prop: {model, x, z, height, facing, r (collision radius, 0 = walk-through), tint?, glow?}.
import {pond} from './leisure.js';
import {forestGate, forestSites, forestTrees} from './forest.js';
import {citadelGate} from './citadel.js';
import {portal, historian, grove} from './timeline.js';
import {subjects} from './photography.js';
import {DUMMY} from './tutorial.js';
import {fresh} from './state.js';

export const VAULT_DOOR = {x: 0, z: -27};
// Settlement plots occupy x 9..29, z 4..24 (settlement.js buildingBounds); props stay out of it.
const PLOTS = {x0: 8.5, x1: 29.5, z0: 3.5, z1: 24.5};
const inPlots = (x, z, pad = 0) => x > PLOTS.x0 - pad && x < PLOTS.x1 + pad && z > PLOTS.z0 - pad && z < PLOTS.z1 + pad;

// Places that must stay clear in the village: everything you can walk up to and use.
export function villageKeepClear() {
  return [
    {x: portal.x, z: portal.z, r: 3}, {...VAULT_DOOR, r: 3.5}, {...forestGate, r: 3}, {...citadelGate, r: 3},
    {...pond, r: 5.5}, {...historian, r: 2}, {...grove, r: 2.5}, {...DUMMY, r: 2}, {x: 0, z: 4, r: 1.5},
    ...subjects.map(s => ({x: s.x, z: s.z, r: 1.5})), ...fresh().pickups.map(p => ({x: p.x, z: p.z, r: 1.5})),
    {x: 0, z: 30, r: 3},
  ];
}

const cache = new Map();
export function sceneProps(state) {
  const key = state.scene === 'dungeon' ? `${state.region}:${state.vault?.rooms?.length}:${state.vault?.goal?.x},${state.vault?.goal?.z}` : state.scene;
  if (!cache.has(key)) cache.set(key, state.scene === 'forest' ? forestProps() : state.scene === 'dungeon' ? dungeonProps(state.vault, state.region === 'citadel') : villageProps());
  return cache.get(key);
}

// Deterministic scatter: golden-angle spiral with a ring offset, so the layout never changes between loads.
function scatter(count, rMin, rMax, seed, ok) {
  const out = [];
  for (let i = 0; out.length < count && i < count * 12; i++) {
    const a = (i + seed) * 2.39996, r = rMin + ((i * 7 + seed * 13) % 23) / 22 * (rMax - rMin);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (ok(x, z) && out.every(p => Math.hypot(p.x - x, p.z - z) > 3)) out.push({x, z, i});
  }
  return out;
}

function villageProps() {
  const props = [], clear = villageKeepClear();
  const free = (x, z, r = 1.2) => !inPlots(x, z, 1) && clear.every(c => Math.hypot(c.x - x, c.z - z) > c.r + r) &&
    Math.abs(x) > 2.4 && props.every(p => Math.hypot(p.x - x, p.z - z) > (p.r || .6) + r);
  const add = (p, r = p.r || 0) => { if (free(p.x, p.z, r)) props.push({facing: 0, r: 0, ...p}); };
  // Lanterns line the high street and ring the waystone plaza.
  // (Placed directly: they stand on the road's verge, which the general check keeps clear.)
  for (const [i, z] of [-21, -13, -5, 3, 9].entries()) props.push({model: 'lantern', x: i % 2 ? 2.1 : -2.1, z, height: 2.9, facing: i % 2 ? -Math.PI / 2 : Math.PI / 2, r: .3, glow: .18});
  for (const [x, z] of [[-4.6, 13.2], [4.6, 13.2], [-4.6, 21.4], [4.6, 21.4]]) props.push({model: 'lantern', x, z, height: 2.9, facing: Math.atan2(x, z - 17), r: .3, glow: .18});
  props.push({model: 'well', x: 6.4, z: 21.6, height: 2.6, facing: -2.4, r: 1.15});
  // Market goods beside the cottages (cottages stand at x -18/-7/4/15, z -16 and -2).
  for (const [x, z, f] of [[-12.3, -13.4, .4], [9.6, -13.6, -.5], [-12.4, .9, 2.8], [-22.2, -9.5, 1.2], [18.6, -9.8, -1.6]]) add({model: 'crates', x, z, height: 1.5, facing: f, r: 1});
  // Bushes, flowers and rocks soften the village edge.
  for (const {x, z, i} of scatter(16, 13, 31, 3, (x, z) => free(x, z, 1.4) && Math.abs(z - 18) > 2 && Math.abs(z + 9) > 2))
    props.push(i % 4 === 3 ? {model: 'rocks', x, z, height: .9, facing: i, r: .8} : {model: 'bush', x, z, height: 1.1 + (i % 3) * .2, facing: i, r: 0});
  return props;
}

function forestProps() {
  const trees = forestTrees(), props = [];
  const free = (x, z, r) => Math.abs(x) > 3.2 && trees.every(t => Math.hypot(t.x - x, t.z - z) > 1.6 + r) &&
    forestSites.every(s => Math.hypot(s.x - x, s.z - z) > 3.5 + r) && props.every(p => Math.hypot(p.x - x, p.z - z) > 2.2);
  // Landmarks at the gathering sites (the chest, rune and bloom are drawn by state in world.js).
  const site = id => forestSites.find(s => s.id === id);
  props.push({model: 'forestgate', ...xz(site('exit')), z: site('exit').z + 1.6, height: 4.2, facing: 0, r: 0});
  props.push({model: 'rocks', ...xz(site('stone')), x: site('stone').x - 1.6, height: 1.5, facing: .6, r: 1.1});
  props.push({model: 'bush', ...xz(site('fiber')), x: site('fiber').x + 1.7, height: 1.4, facing: 1.2, r: 0});
  for (const {x, z, i} of scatter(26, 6, 33, 5, (x, z) => free(x, z, .8) && Math.abs(x) < 33 && Math.abs(z) < 34)) {
    const kind = ['mushrooms', 'bush', 'rocks', 'mushrooms', 'bush', 'flower'][i % 6];
    props.push({model: kind, x, z, height: {mushrooms: 1.1, bush: 1.2, rocks: .9, flower: 1.2}[kind], facing: i * 1.7, r: kind === 'rocks' ? .7 : 0, tint: kind === 'flower' ? [.9, .7, 1, .45] : undefined});
  }
  return props;
}
const xz = s => ({x: s.x, z: s.z});

// Vault and Citadel rooms: pillars and braziers in the corners, clear of the corridors (which join rooms
// at their centre lines) and of the guardian cache at (+2, +2).
function dungeonProps(vault, citadel) {
  if (!vault?.rooms) return [];
  const props = [];
  for (const r of vault.rooms) {
    const dx = r.w / 2 - 1.1, dz = r.d / 2 - 1.1;
    props.push({model: citadel ? 'gearpillar' : 'pillar', x: r.x - dx, z: r.z - dz, height: 2.6, facing: 0, r: .45});
    props.push({model: 'brazier', x: r.x + dx, z: r.z - dz, height: 1.3, facing: 0, r: .45, glow: .12, tint: citadel ? [.55, .8, 1, .55] : undefined, flicker: true});
    props.push({model: 'brazier', x: r.x - dx, z: r.z + dz, height: 1.3, facing: 0, r: .45, glow: .12, tint: citadel ? [.55, .8, 1, .55] : undefined, flicker: true});
  }
  return props;
}

// Push the player back out of any blocking prop (called after movement, like constrainSettlement).
// The village pond is water: Rowan fishes from its stone rim or the jetty, not from the middle of it.
export const POND_WATER = {rx: 3.9, rz: 2.8};
const inWater = (x, z) => ((x - pond.x) / POND_WATER.rx) ** 2 + ((z - pond.z) / POND_WATER.rz) ** 2 < 1 &&
  !(x > pond.x - 3.95 && x < pond.x - 2.85 && Math.abs(z - pond.z) < 1.8);

export function constrainProps(state, p, oldX, oldZ) {
  if (state.scene === 'village' && inWater(p.x, p.z)) {
    if (!inWater(p.x, oldZ)) p.z = oldZ; else if (!inWater(oldX, p.z)) p.x = oldX;
    else if (!inWater(oldX, oldZ)) { p.x = oldX; p.z = oldZ; }
    else { // Loaded inside the water: wade straight out to the rim.
      const dx = (p.x - pond.x) / POND_WATER.rx, dz = (p.z - pond.z) / POND_WATER.rz, k = 1.02 / (Math.hypot(dx, dz) || 1);
      if (Math.hypot(dx, dz) < 1e-3) p.z = pond.z - POND_WATER.rz * 1.02; else { p.x = pond.x + dx * k * POND_WATER.rx; p.z = pond.z + dz * k * POND_WATER.rz; }
    }
  }
  for (const prop of sceneProps(state)) {
    if (!prop.r) continue;
    const dx = p.x - prop.x, dz = p.z - prop.z, d = Math.hypot(dx, dz), min = prop.r + .32;
    if (d >= min) continue;
    // Slide around: move to the circle's edge rather than stopping dead.
    if (d > 1e-4) { p.x = prop.x + dx / d * min; p.z = prop.z + dz / d * min; } else { p.x = oldX; p.z = oldZ; }
  }
}
