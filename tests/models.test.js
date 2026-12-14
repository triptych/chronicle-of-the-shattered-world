import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {parseGLB, interleave, MODEL_STRIDE} from '../js/gltf.js';
import {restPose, sampleClip, nodeMatrices, jointPalette, transformPoint} from '../js/skeleton.js';
import {ModelLibrary, MODEL_NAMES, placement} from '../js/models.js';
import {buildWorld} from '../js/world.js';
import {SFX, TRACKS} from '../js/audio.js';
import {stories, voiceLine} from '../js/social.js';

const root = new URL('../', import.meta.url);
const glb = name => { const b = readFileSync(new URL(`assets/models/${name}.glb`, root)); return parseGLB(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const library = new ModelLibrary(Object.fromEntries(MODEL_NAMES.map(n => [n, ModelLibrary.prepare(n, glb(n))])));
const RIGGED = ['rowan', 'guardian', 'sentinel', 'architect', 'villager_f'];

test('every Meshy model parses with geometry, UVs and an embedded JPEG texture', () => {
  for (const name of MODEL_NAMES) {
    const g = glb(name), count = g.positions.length / 3;
    assert.ok(count > 300, name); // small props such as rocks are deliberately low-poly
    assert.equal(g.normals.length, count * 3, name);
    assert.equal(g.uvs.length, count * 2, name);
    assert.ok(g.indices.length % 3 === 0 && g.indices.every(i => i < count), name);
    assert.equal(g.image.mime, 'image/jpeg', name);
    assert.deepEqual([...g.image.bytes.subarray(0, 2)], [0xff, 0xd8], name);
  }
});

test('rigged characters share the 24-joint skeleton, ship walk and run clips, and bind exactly', () => {
  for (const name of RIGGED) {
    const g = glb(name);
    assert.equal(g.skin.joints.length, 24, name);
    assert.ok(g.animations.walk.duration > .5 && g.animations.run.duration > .3, name);
    const palette = jointPalette(g, nodeMatrices(g, restPose(g)));
    palette.forEach((v, i) => assert.ok(Math.abs(v - (i % 16 % 5 === 0 ? 1 : 0)) < 1e-3, `${name} palette ${i}`));
    // The walk clip actually moves the feet.
    const foot = g.nodes.findIndex(n => n.name === 'RightFoot');
    const at = t => transformPoint(nodeMatrices(g, sampleClip(g.animations.walk, t, restPose(g)))[foot], [0, 0, 0]);
    assert.ok(Math.abs(at(.2)[2] - at(.75)[2]) > .2, name);
  }
});

test('interleaved vertices are 40 bytes with weights that sum to one', () => {
  const g = glb('rowan'), data = interleave(g), bytes = new Uint8Array(data);
  assert.equal(data.byteLength, g.positions.length / 3 * MODEL_STRIDE);
  for (let i = 0; i < g.positions.length / 3; i += 97) {
    const o = i * MODEL_STRIDE + 36;
    assert.equal(bytes[o] + bytes[o + 1] + bytes[o + 2] + bytes[o + 3], 255);
  }
  const statics = new Uint8Array(interleave(glb('tree')));
  assert.equal(statics[36], 255);
});

test('placement stands a model on the ground at the requested height and facing', () => {
  const model = library.models.villager_m;
  const m = placement(model, {x: 3, z: -2, height: 1.7, facing: Math.PI / 2});
  const {min, max} = model.bounds;
  const foot = transformPoint(m, [model.center[0], min[1], model.center[2]]), head = transformPoint(m, [model.center[0], max[1], model.center[2]]);
  assert.ok(Math.abs(foot[1]) < 1e-6 && Math.abs(head[1] - 1.7) < 1e-5);
  assert.ok(Math.abs(foot[0] - 3) < 1e-6 && Math.abs(foot[2] + 2) < 1e-6);
  // Meshy models face +Z; facing PI/2 in game terms is -X.
  const front = transformPoint(m, [model.center[0], 0, max[2]]), back = transformPoint(m, [model.center[0], 0, min[2]]);
  assert.ok(front[0] < back[0]);
});

const state = (o = {}) => ({
  scene: 'village', region: 'vault', time: 10, player: {x: 0, z: 4, hp: 100, maxHp: 100, facing: 0, motionSpeed: 0},
  world: {restored: true}, quest: {stage: 2}, timeline: {era: 'present'}, enemies: [], pickups: [],
  settlement: {buildings: [{id: 'c1', type: 'cottage', x: 0, z: 0, w: 2, h: 2}], residents: [{id: 'mira', homeId: 'c1'}]},
  forest: {gathered: {}, visited: []}, fieldbook: {photos: {}}, inventory: {materials: {}, items: {}}, ...o,
});

test('buildWorld swaps procedural shapes for model instances when models are supplied', () => {
  const plain = buildWorld(state(), 10), list = library.frame(), withModels = buildWorld(state(), 10, list);
  assert.ok(withModels.length < plain.length / 2, 'procedural cottages, trees and figures are skipped');
  const names = list.items.map(i => i.name);
  assert.equal(names.filter(n => n === 'cottage').length, 8);
  assert.ok(names.filter(n => n === 'tree').length >= 20);
  for (const n of ['rowan', 'villager_f', 'waystone']) assert.ok(names.includes(n), n);
  const hero = list.items.find(i => i.name === 'rowan'), mira = list.items.find(i => i.name === 'villager_f');
  assert.ok(hero.jointOffset > 0 && mira.jointOffset > 0);
  const {instances, joints} = list.pack(list.items);
  assert.equal(instances.length, list.items.length * 24);
  assert.equal(joints.length, (1 + 24 * 2) * 16);
  assert.ok(instances.every(Number.isFinite) && joints.every(Number.isFinite));
});

test('rigged enemies animate: walking and winding up change the joint palette', () => {
  const pose = e => { const list = library.frame(); buildWorld(state({scene: 'dungeon', vault: {tiles: [], walls: [], goal: {x: 0, z: -9}}, enemies: [e]}), 10, list); return list.pack(list.items).joints.slice(16 * 25); };
  const idle = pose({x: 2, z: 2, kind: 'sentinel', alive: true});
  assert.notDeepEqual(idle, pose({x: 2, z: 2, kind: 'sentinel', alive: true, motionSpeed: 1.5, stride: 4}));
  assert.notDeepEqual(idle, pose({x: 2, z: 2, kind: 'sentinel', alive: true, windup: .3}));
});

test('the skinned hero still swings a sword', () => {
  const list = library.frame();
  const at = u => list.character('rowan', {x: 0, z: 0, facing: Math.PI, swingTime: .42 * (1 - u), swingDuration: .42}, 0);
  const rest = list.character('rowan', {x: 0, z: 0, facing: Math.PI}, 0), windup = at(.2), strike = at(.5);
  assert.ok(windup.tip[1] > rest.tip[1] + .5 && windup.tip[2] < rest.tip[2] - .5, 'the blade goes up and back over the head first');
  assert.ok(strike.tip[1] < rest.tip[1] - .5 && strike.tip[2] > .4, 'then chops down in front of Rowan');
  assert.ok(rest.grip[1] > .6 && rest.grip[1] < 1.3, 'the grip sits at hand height');
});

test('every sound cue, music track and voiced line has a file', () => {
  for (const n of SFX) assert.ok(existsSync(new URL(`assets/audio/sfx/${n}.mp3`, root)), n);
  for (const n of TRACKS) assert.ok(existsSync(new URL(`assets/audio/music/${n}.mp3`, root)), n);
  for (const [id, d] of Object.entries(stories)) {
    for (const text of [d.intro, d.request, d.lore, 'Thank you again, Rowan.']) {
      const line = voiceLine(id, text);
      assert.ok(line && existsSync(new URL(`assets/audio/voice/${line}.mp3`, root)), `${id}: ${text}`);
    }
  }
  assert.equal(voiceLine('mira', 'Find the resident outside their cottage.'), null);
  assert.ok(existsSync(new URL('assets/audio/voice/aster_grove.mp3', root)));
  for (const n of ['title', 'portrait_rowan', 'portrait_mira', 'portrait_tobin', 'portrait_elowen', 'portrait_aster']) assert.ok(existsSync(new URL(`assets/art/${n}.webp`, root)), n);
});
