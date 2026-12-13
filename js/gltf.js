// Minimal glTF 2.0 binary (GLB) reader for the Meshy exports this game ships:
// one mesh primitive, one base-colour texture, an optional skin and its animations.
// Pure JS so it can run in Node tests; image decoding happens in models.js.
const COMPONENTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const ARRAYS = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };

export function parseGLB(buffer) {
  const view = new DataView(buffer);
  if (view.getUint32(0, true) !== 0x46546c67) throw new Error('Not a GLB file.');
  let offset = 12, json = null, bin = null;
  while (offset + 8 <= view.byteLength) {
    const length = view.getUint32(offset, true), type = view.getUint32(offset + 4, true), start = offset + 8;
    if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, start, length)));
    else if (type === 0x004e4942) bin = buffer.slice(start, start + length);
    offset = start + length;
  }
  if (!json || !bin) throw new Error('GLB is missing its JSON or binary chunk.');
  const read = index => readAccessor(json, bin, index);
  const meshNode = json.nodes.findIndex(n => n.mesh !== undefined);
  const primitive = json.meshes[json.nodes[meshNode].mesh].primitives[0];
  const attr = primitive.attributes;
  const positions = read(attr.POSITION);
  const accessor = json.accessors[attr.POSITION];
  const image = imageFor(json, bin, primitive.material);
  const nodes = json.nodes.map(n => ({
    name: n.name || '', children: n.children || [],
    t: n.translation || [0, 0, 0], r: n.rotation || [0, 0, 0, 1], s: n.scale || [1, 1, 1], matrix: n.matrix || null,
  }));
  const skinIndex = json.nodes[meshNode].skin;
  const skin = skinIndex === undefined ? null : {
    joints: json.skins[skinIndex].joints,
    inverseBind: read(json.skins[skinIndex].inverseBindMatrices),
  };
  const animations = {};
  for (const a of json.animations || []) {
    const channels = a.channels.filter(c => c.target.path === 'rotation' || c.target.path === 'translation').map(c => {
      const sampler = a.samplers[c.sampler];
      return { node: c.target.node, path: c.target.path, times: read(sampler.input), values: read(sampler.output) };
    });
    const duration = Math.max(0, ...channels.map(c => c.times[c.times.length - 1]));
    animations[a.name || `clip${Object.keys(animations).length}`] = { duration, channels };
  }
  const scene = json.scenes?.[json.scene || 0];
  return {
    positions, normals: attr.NORMAL !== undefined ? read(attr.NORMAL) : null,
    uvs: attr.TEXCOORD_0 !== undefined ? read(attr.TEXCOORD_0) : null,
    joints: attr.JOINTS_0 !== undefined ? read(attr.JOINTS_0) : null,
    weights: attr.WEIGHTS_0 !== undefined ? read(attr.WEIGHTS_0) : null,
    weightsNormalized: attr.WEIGHTS_0 !== undefined && !!json.accessors[attr.WEIGHTS_0].normalized,
    indices: primitive.indices !== undefined ? read(primitive.indices) : null,
    bounds: { min: accessor.min || boundsOf(positions).min, max: accessor.max || boundsOf(positions).max },
    image, nodes, roots: scene ? scene.nodes : nodes.map((_, i) => i).filter(i => !nodes.some(n => n.children.includes(i))),
    meshNode, skin, animations,
  };
}

function readAccessor(json, bin, index) {
  const a = json.accessors[index], v = json.bufferViews[a.bufferView], Type = ARRAYS[a.componentType];
  const n = COMPONENTS[a.type], size = Type.BYTES_PER_ELEMENT, start = (v.byteOffset || 0) + (a.byteOffset || 0);
  const stride = v.byteStride || n * size;
  if (stride === n * size) return new Type(bin.slice(start, start + a.count * n * size));
  // Interleaved view: copy element by element.
  const out = new Type(a.count * n), src = new Uint8Array(bin);
  const tmp = new Uint8Array(out.buffer);
  for (let i = 0; i < a.count; i++) tmp.set(src.subarray(start + i * stride, start + i * stride + n * size), i * n * size);
  return out;
}

function imageFor(json, bin, materialIndex) {
  const texture = json.materials?.[materialIndex]?.pbrMetallicRoughness?.baseColorTexture;
  if (!texture) return null;
  const image = json.images[json.textures[texture.index].source];
  if (image.bufferView === undefined) return null;
  const v = json.bufferViews[image.bufferView];
  return { mime: image.mimeType || 'image/jpeg', bytes: new Uint8Array(bin.slice(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength)) };
}

function boundsOf(p) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], p[i + k]); max[k] = Math.max(max[k], p[i + k]); }
  return { min, max };
}

// Interleave into the model pipeline layout: position3 normal3 uv2 (f32) + joints4 (u8) + weights4 (unorm8) = 40 bytes.
export const MODEL_STRIDE = 40;
export function interleave(g) {
  const count = g.positions.length / 3, out = new ArrayBuffer(count * MODEL_STRIDE);
  const f = new Float32Array(out), u = new Uint8Array(out);
  for (let i = 0; i < count; i++) {
    const o = i * 10;
    f[o] = g.positions[i * 3]; f[o + 1] = g.positions[i * 3 + 1]; f[o + 2] = g.positions[i * 3 + 2];
    if (g.normals) { f[o + 3] = g.normals[i * 3]; f[o + 4] = g.normals[i * 3 + 1]; f[o + 5] = g.normals[i * 3 + 2]; } else f[o + 4] = 1;
    if (g.uvs) { f[o + 6] = g.uvs[i * 2]; f[o + 7] = g.uvs[i * 2 + 1]; }
    const b = o * 4 + 32;
    if (g.joints && g.weights) {
      const w = [0, 1, 2, 3].map(k => g.weights[i * 4 + k] / (g.weightsNormalized ? 255 : 1));
      const total = w.reduce((s, x) => s + x, 0) || 1;
      // Quantise to unorm8 and push the rounding error into the heaviest weight so they still sum to 1.
      const q = w.map(x => Math.round(x / total * 255));
      const heavy = q.indexOf(Math.max(...q)); q[heavy] += 255 - q.reduce((s, x) => s + x, 0);
      for (let k = 0; k < 4; k++) { u[b + k] = g.joints[i * 4 + k]; u[b + 4 + k] = q[k]; }
    } else u[b + 4] = 255;
  }
  return out;
}
