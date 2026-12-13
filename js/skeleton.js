// Skeletal animation on the CPU: sample glTF clips, blend poses and build the joint palette.
// A pose is one Float32Array holding translation(3) + rotation quaternion(4) for every node.
import {multiply} from './math.js';

export function restPose(model) {
  const pose = new Float32Array(model.nodes.length * 7);
  model.nodes.forEach((n, i) => { pose.set(n.t, i * 7); pose.set(n.r, i * 7 + 3); });
  return pose;
}

function findKey(times, t) {
  let lo = 0, hi = times.length - 1;
  if (t <= times[0]) return [0, 0, 0];
  if (t >= times[hi]) return [hi, hi, 0];
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (times[mid] <= t) lo = mid; else hi = mid; }
  return [lo, hi, (t - times[lo]) / (times[hi] - times[lo])];
}

export function slerp(out, o, a, ao, b, bo, t) {
  let bx = b[bo], by = b[bo + 1], bz = b[bo + 2], bw = b[bo + 3];
  let cos = a[ao] * bx + a[ao + 1] * by + a[ao + 2] * bz + a[ao + 3] * bw;
  if (cos < 0) { cos = -cos; bx = -bx; by = -by; bz = -bz; bw = -bw; }
  let k0 = 1 - t, k1 = t;
  if (cos < 0.9995) { const angle = Math.acos(cos), sin = Math.sin(angle); k0 = Math.sin((1 - t) * angle) / sin; k1 = Math.sin(t * angle) / sin; }
  const x = a[ao] * k0 + bx * k1, y = a[ao + 1] * k0 + by * k1, z = a[ao + 2] * k0 + bz * k1, w = a[ao + 3] * k0 + bw * k1;
  const len = Math.hypot(x, y, z, w) || 1;
  out[o] = x / len; out[o + 1] = y / len; out[o + 2] = z / len; out[o + 3] = w / len;
}

// Sample a clip (LINEAR keys) at time t, looping, into `pose` (which should start as the rest pose).
export function sampleClip(clip, t, pose) {
  const time = clip.duration > 0 ? ((t % clip.duration) + clip.duration) % clip.duration : 0;
  for (const c of clip.channels) {
    const [i, j, f] = findKey(c.times, time), o = c.node * 7;
    if (c.path === 'translation') for (let k = 0; k < 3; k++) pose[o + k] = c.values[i * 3 + k] + (c.values[j * 3 + k] - c.values[i * 3 + k]) * f;
    else slerp(pose, o + 3, c.values, i * 4, c.values, j * 4, f);
  }
  return pose;
}

// out = a blended toward b by w (translation lerp, rotation slerp).
export function blendPose(out, a, b, w) {
  for (let o = 0; o < out.length; o += 7) {
    for (let k = 0; k < 3; k++) out[o + k] = a[o + k] + (b[o + k] - a[o + k]) * w;
    slerp(out, o + 3, a, o + 3, b, o + 3, w);
  }
  return out;
}

export function compose(t, r, s) {
  const [x, y, z, w] = r, x2 = x + x, y2 = y + y, z2 = z + z;
  const xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2;
  return new Float32Array([
    (1 - (yy + zz)) * s[0], (xy + wz) * s[0], (xz - wy) * s[0], 0,
    (xy - wz) * s[1], (1 - (xx + zz)) * s[1], (yz + wx) * s[1], 0,
    (xz + wy) * s[2], (yz - wx) * s[2], (1 - (xx + yy)) * s[2], 0,
    t[0], t[1], t[2], 1,
  ]);
}

// Axis-angle rotation matrix about a pivot point (column-major).
export function rotateAbout(pivot, axis, angle) {
  const [x, y, z] = axis, h = angle / 2, s = Math.sin(h);
  const r = compose([0, 0, 0], [x * s, y * s, z * s, Math.cos(h)], [1, 1, 1]);
  const toOrigin = compose([-pivot[0], -pivot[1], -pivot[2]], [0, 0, 0, 1], [1, 1, 1]);
  const back = compose(pivot, [0, 0, 0, 1], [1, 1, 1]);
  return multiply(back, multiply(r, toOrigin));
}

// Node world matrices for a pose. `adjust(node, matrix)` may return a replacement matrix
// before children inherit it (used for procedural sword swings layered over clips).
export function nodeMatrices(model, pose, adjust) {
  const out = new Array(model.nodes.length);
  const visit = (i, parent) => {
    const n = model.nodes[i];
    const local = n.matrix ? new Float32Array(n.matrix) : compose(pose.subarray(i * 7, i * 7 + 3), pose.subarray(i * 7 + 3, i * 7 + 7), n.s);
    let world = parent ? multiply(parent, local) : local;
    if (adjust) world = adjust(i, world) || world;
    out[i] = world;
    for (const c of n.children) visit(c, world);
  };
  for (const r of model.roots) visit(r, null);
  return out;
}

// Joint palette: world(joint) * inverseBind(joint), 16 floats per joint.
export function jointPalette(model, matrices) {
  const { joints, inverseBind } = model.skin, out = new Float32Array(joints.length * 16);
  joints.forEach((node, j) => out.set(multiply(matrices[node], inverseBind.subarray(j * 16, j * 16 + 16)), j * 16));
  return out;
}

export const transformPoint = (m, p) => [
  m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
  m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
  m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
];
