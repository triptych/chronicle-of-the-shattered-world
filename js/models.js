// Meshy-generated GLB models: loading, fitting into world units, and per-frame instances.
// Everything here is CPU-side; renderer.js uploads the models and draws the instances.
import {parseGLB} from './gltf.js';
import {restPose, sampleClip, blendPose, nodeMatrices, jointPalette, rotateAbout, transformPoint, compose} from './skeleton.js';
import {multiply} from './math.js';
import {swingArc} from './characters.js';

const WALK_IDLE = new Set(['rowan']);
export const CHARACTER_NAMES = ['rowan', 'guardian', 'wisp', 'sentinel', 'architect', 'villager_f', 'villager_m'];
// Scenery and props (see props.js and world.js).
export const PROP_NAMES = ['cottage', 'tree', 'waystone', 'shard', 'tallow', 'brassbird', 'lantern', 'vaultdoor', 'forestgate', 'citadelgate', 'windmill', 'dummy', 'chest', 'runestone', 'altar', 'brazier', 'pillar', 'gearpillar', 'flower', 'rocks', 'bush', 'crates', 'garden', 'mushrooms', 'well'];
export const MODEL_NAMES = [...CHARACTER_NAMES, ...PROP_NAMES];

export class ModelLibrary {
  // Fetch and parse every model; textures are decoded into mip chains with createImageBitmap.
  static async load(base = new URL('../assets/models/', import.meta.url), names = MODEL_NAMES) {
    const models = {};
    await Promise.all(names.map(async name => {
      const response = await fetch(new URL(`${name}.glb`, base));
      if (!response.ok) throw new Error(`Could not load model ${name}.`);
      models[name] = ModelLibrary.prepare(name, parseGLB(await response.arrayBuffer()));
      if (models[name].image && typeof createImageBitmap === 'function') models[name].mips = await decodeMips(models[name].image);
    }));
    return new ModelLibrary(models);
  }
  static prepare(name, geometry) {
    const {min, max} = geometry.bounds;
    const model = {name, ...geometry, center: [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2], height: max[1] - min[1]};
    if (model.skin) {
      model.rest = restPose(model);
      model.node = Object.fromEntries(model.nodes.map((n, i) => [n.name, i]));
      // No idle clip ships with the rigs. Most were bound in their sculpted stance and idle in it; Rowan was
      // generated in an A-pose for rigging, so he idles in a blend of two passing frames of his walk.
      const walk = model.animations.walk;
      model.idle = walk && WALK_IDLE.has(name) ? blendPose(new Float32Array(model.rest.length), sampleClip(walk, 0, restPose(model)), sampleClip(walk, .55, restPose(model)), .5) : model.rest;
    }
    return model;
  }
  constructor(models) { this.models = models; this.gpu = null; }
  has(name) { return !!this.models[name]; }
  frame() { return new InstanceList(this); }
}

async function decodeMips({mime, bytes}) {
  const blob = new Blob([bytes], {type: mime});
  const full = await createImageBitmap(blob);
  const levels = [full];
  let w = full.width, h = full.height;
  while (w > 1 || h > 1) {
    w = Math.max(1, w >> 1); h = Math.max(1, h >> 1);
    levels.push(await createImageBitmap(full, {resizeWidth: w, resizeHeight: h, resizeQuality: 'high'}));
  }
  return levels;
}

// World matrix for a model: feet on the ground at (x,y,z), `height` tall, facing `facing`
// in the game's convention (forward is -Z; Meshy models face +Z, hence the half turn).
// `fit: [width, depth]` scales the model uniformly to sit inside that footprint instead.
export function placement(model, {x = 0, y = 0, z = 0, facing = 0, height, scale, fit, pitch = 0, roll = 0, squash = 1}) {
  const {min, max} = model.bounds;
  const k = scale ?? (fit ? Math.min(fit[0] / (max[0] - min[0]), fit[1] / (max[2] - min[2])) : height ? height / model.height : 1);
  const yaw = facing + Math.PI, c = Math.cos(yaw), s = Math.sin(yaw);
  const place = new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, x, y, z, 1]);
  const tilt = pitch || roll ? compose([0, 0, 0], quatXZ(pitch, roll), [1, 1, 1]) : null;
  const size = new Float32Array([k, 0, 0, 0, 0, k * squash, 0, 0, 0, 0, k, 0, -model.center[0] * k, -model.center[1] * k * squash, -model.center[2] * k, 1]);
  return tilt ? multiply(place, multiply(tilt, size)) : multiply(place, size);
}
function quatXZ(pitch, roll) {
  const cx = Math.cos(pitch / 2), sx = Math.sin(pitch / 2), cz = Math.cos(roll / 2), sz = Math.sin(roll / 2);
  return [sx * cz, sx * sz, cx * sz, cx * cz]; // qRoll * qPitch
}

const IDENTITY = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

// One frame's worth of model draws. buildWorld() fills it; the renderer consumes it.
export class InstanceList {
  constructor(library) { this.library = library; this.items = []; this.joints = [IDENTITY]; }
  has(name) { return this.library.has(name); }
  skinned(name) { return !!this.library.models[name]?.skin; }
  // tint: [r,g,b,amount] blends the texture toward texture*rgb; flash brightens (hit feedback).
  add(name, options) {
    const model = this.library.models[name];
    if (!model) return null;
    const item = {name, matrix: placement(model, options), tint: options.tint || [1, 1, 1, 0], flash: options.flash || 0, jointOffset: 0};
    this.items.push(item);
    return item;
  }
  // Skinned character driven by the same actor fields as the procedural humanoid (motionSpeed, stride,
  // facing, swingTime, dodgeTime, hurtTime). `raise` (radians) overrides the sword-swing arm lift, e.g. an
  // enemy's wind-up. Returns the right hand's grip and a blade tip in world space for a held sword.
  character(name, actor, time, {height = 1.8, flash = 0, tint, raise, y = 0, pitch = 0} = {}) {
    const model = this.library.models[name];
    if (!model?.skin) return null;
    const speed = actor.motionSpeed || 0, distance = (actor.stride || 0) / 2.8;
    const pose = new Float32Array(model.rest.length);
    const {walk, run} = model.animations;
    if (speed > .05 && walk) {
      // Advance the clip by distance travelled so feet do not skate: a walk cycle covers ~0.78 body heights, a run ~0.95.
      const walkPose = sampleClip(walk, (distance / (height * .78)) * walk.duration, model.rest.slice());
      const runPose = run ? sampleClip(run, (distance / (height * .95)) * run.duration, model.rest.slice()) : walkPose;
      const moving = blendPose(new Float32Array(pose.length), walkPose, runPose, Math.max(0, Math.min(1, (speed - 2.5) / 2)));
      blendPose(pose, model.idle, moving, Math.min(1, speed / 1.5));
    } else {
      pose.set(model.idle);
      // Breathing: a gentle rise of the hips.
      const hips = model.node.Hips;
      if (hips !== undefined) pose[hips * 7 + 1] += Math.sin(time * 2.2) * .6;
    }
    // Sword swing layered on top: raise the right arm forward about the shoulder (model space, +Z forward).
    const slash = raise ?? swingArc(actor);
    const arm = model.node.RightArm, hand = model.node.RightHand, fore = model.node.RightForeArm;
    const matrices = nodeMatrices(model, pose, Math.abs(slash) > .001 ? (i, m) => {
      if (i !== arm) return null;
      return multiply(rotateAbout(transformPoint(m, [0, 0, 0]), [1, 0, 0], -slash), m);
    } : null);
    const crouch = actor.dodgeTime > 0 ? .36 : 0, flinch = actor.flash > 0 || actor.hurtTime > 0 ? .12 : 0;
    const item = this.add(name, {x: actor.x, y, z: actor.z, facing: actor.facing || 0, height, squash: 1 - crouch * .45, pitch: pitch - flinch * 1.2 + crouch * .35, flash, tint});
    item.jointOffset = this.joints.length;
    const palette = jointPalette(model, matrices);
    for (let j = 0; j < model.skin.joints.length; j++) this.joints.push(palette.subarray(j * 16, j * 16 + 16));
    if (hand === undefined || fore === undefined) return null;
    // Blade: from the grip, the forearm direction turned ~100 degrees forward about the model X axis.
    const grip = transformPoint(matrices[hand], [0, 0, 0]), elbow = transformPoint(matrices[fore], [0, 0, 0]);
    const d = [grip[0] - elbow[0], grip[1] - elbow[1], grip[2] - elbow[2]], len = Math.hypot(...d) || 1;
    // Past the downswing the wrist follows through, tipping the blade down along the forearm.
    const a = -1.75 + Math.max(0, -slash) * 2.4, c = Math.cos(a), s = Math.sin(a);
    const blade = [d[0] / len, (d[1] * c - d[2] * s) / len, (d[1] * s + d[2] * c) / len];
    const local = [grip[0] + blade[0] * .9 / (height / model.height), grip[1] + blade[1] * .9 / (height / model.height), grip[2] + blade[2] * .9 / (height / model.height)];
    // Nudge the grip slightly into the palm.
    const palm = [grip[0] + d[0] / len * .06, grip[1] + d[1] / len * .06, grip[2] + d[2] / len * .06];
    return {grip: transformPoint(item.matrix, palm), tip: transformPoint(item.matrix, local)};
  }
  // Packed GPU data: 24 floats per instance (matrix, tint, params) and the joint palette.
  pack(order) {
    const instances = new Float32Array(Math.max(1, order.length) * 24);
    order.forEach((item, i) => {
      instances.set(item.matrix, i * 24);
      instances.set(item.tint, i * 24 + 16);
      instances[i * 24 + 20] = item.jointOffset;
      instances[i * 24 + 21] = item.flash;
    });
    const joints = new Float32Array(this.joints.length * 16);
    this.joints.forEach((m, j) => joints.set(m, j * 16));
    return {instances, joints};
  }
}
