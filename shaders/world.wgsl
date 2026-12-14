// Procedural world geometry: flat-coloured or textured surfaces with toon lighting and fog.
// Textured surfaces (vertex layer > 0) sample the world texture array with triplanar mapping in world space,
// so the procedural boxes and planes need no UVs. The vertex colour tints the texture.
struct Camera { viewProjection: mat4x4<f32>, eye: vec4<f32>, sky: vec4<f32>, sun: vec4<f32>, warm: vec4<f32>, fog: vec4<f32> };
@group(0) @binding(0) var<uniform> camera: Camera;
@group(0) @binding(1) var surfaces: texture_2d_array<f32>;
@group(0) @binding(2) var surfaceSampler: sampler;
struct VertexIn { @location(0) position: vec3<f32>, @location(1) color: vec4<f32>, @location(2) normal: vec3<f32> };
struct VertexOut { @builtin(position) clip: vec4<f32>, @location(0) color: vec3<f32>, @location(1) normal: vec3<f32>, @location(2) world: vec3<f32>, @location(3) @interpolate(flat) layer: f32 };

// Repeats per world unit for each layer (see TEXTURES in js/textures.js): grass, path, cobble, forest,
// vault floor, vault wall, citadel floor, citadel wall, wood, water.
const SCALE = array<f32, 10>(0.17, 0.3, 0.36, 0.2, 0.25, 0.5, 0.25, 0.5, 0.45, 0.12);

@vertex fn vs_main(input: VertexIn) -> VertexOut {
 var out: VertexOut;
 out.clip = camera.viewProjection * vec4<f32>(input.position, 1.0);
 out.color = input.color.rgb; out.normal = input.normal; out.world = input.position; out.layer = input.color.a;
 return out;
}

fn triplanar(layer: i32, p: vec3<f32>, n: vec3<f32>, scale: f32) -> vec3<f32> {
 var w = pow(abs(n), vec3<f32>(4.0));
 w = w / (w.x + w.y + w.z);
 // Walls read upright: v runs down the texture as y rises, so one repeat spans the wall height.
 let x = textureSample(surfaces, surfaceSampler, vec2<f32>(p.z, -p.y) * scale, layer).rgb;
 let y = textureSample(surfaces, surfaceSampler, p.xz * scale, layer).rgb;
 let z = textureSample(surfaces, surfaceSampler, vec2<f32>(p.x, -p.y) * scale, layer).rgb;
 return x * w.x + y * w.y + z * w.z;
}

@fragment fn fs_main(input: VertexOut) -> @location(0) vec4<f32> {
 let n = normalize(input.normal + vec3<f32>(0.0,0.000001,0.0));
 // Sampling stays in uniform control flow: always sample, then choose.
 let textured = input.layer > 0.5;
 let layer = max(i32(round(input.layer)) - 1, 0);
 var p = input.world;
 if (layer == 9) { p = p + vec3<f32>(camera.fog.z * 0.05, 0.0, camera.fog.z * 0.032); }
 var scales = SCALE;
 let scale = scales[layer];
 let detail = triplanar(layer, p, n, scale);
 // A second, much larger sample varies the brightness so repeats are not obvious across open ground.
 let broad = dot(triplanar(layer, p * 0.137 + vec3<f32>(3.7, 0.0, 1.3), n, scale), vec3<f32>(0.3, 0.5, 0.2));
 let albedo = select(input.color, detail * input.color * (0.78 + 0.5 * broad), textured);
 let v = normalize(camera.eye.xyz - input.world);
 let diffuse = max(dot(n, normalize(camera.sun.xyz)), 0.0);
 // Textured surfaces carry their own painted shading, so their toon bands are softer.
 let band = select(select(0.48, select(0.76, 1.08, diffuse > 0.72), diffuse > 0.30), 0.62 + 0.42 * smoothstep(0.1, 0.8, diffuse), textured);
 let shade = mix(vec3<f32>(0.68,0.79,1.0), camera.warm.xyz, diffuse);
 let rim = smoothstep(0.68,0.94,1.0-max(dot(n,v),0.0)) * (0.04+0.12*diffuse);
 let lit = albedo * shade * (band + 0.12 + 0.08*max(n.y,0.0)) + rim*camera.sky.xyz;
 let fog = smoothstep(camera.fog.x,camera.fog.y,distance(camera.eye.xyz,input.world));
 return vec4<f32>(mix(lit,camera.sky.xyz,fog*0.92),1.0);
}
