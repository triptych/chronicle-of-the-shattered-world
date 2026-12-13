// Textured, optionally skinned Meshy models. Lighting matches world.wgsl (toon bands, rim, fog).
struct Camera { viewProjection: mat4x4<f32>, eye: vec4<f32>, sky: vec4<f32>, sun: vec4<f32>, warm: vec4<f32>, fog: vec4<f32> };
struct Instance { model: mat4x4<f32>, tint: vec4<f32>, params: vec4<f32> };
@group(0) @binding(0) var<uniform> camera: Camera;
@group(0) @binding(1) var<storage, read> instances: array<Instance>;
@group(0) @binding(2) var<storage, read> joints: array<mat4x4<f32>>;
@group(1) @binding(0) var albedo: texture_2d<f32>;
@group(1) @binding(1) var albedoSampler: sampler;
struct VertexIn { @location(0) position: vec3<f32>, @location(1) normal: vec3<f32>, @location(2) uv: vec2<f32>, @location(3) joint: vec4<u32>, @location(4) weight: vec4<f32> };
struct VertexOut { @builtin(position) clip: vec4<f32>, @location(0) uv: vec2<f32>, @location(1) normal: vec3<f32>, @location(2) world: vec3<f32>, @location(3) @interpolate(flat) instance: u32 };
@vertex fn vs_main(input: VertexIn, @builtin(instance_index) index: u32) -> VertexOut {
 let inst = instances[index];
 let base = u32(inst.params.x);
 // Static models (joint offset 0) skip the palette entirely.
 var skin = mat4x4<f32>(vec4<f32>(1.0,0.0,0.0,0.0), vec4<f32>(0.0,1.0,0.0,0.0), vec4<f32>(0.0,0.0,1.0,0.0), vec4<f32>(0.0,0.0,0.0,1.0));
 if (base > 0u) {
  skin = joints[base + input.joint.x] * input.weight.x + joints[base + input.joint.y] * input.weight.y
       + joints[base + input.joint.z] * input.weight.z + joints[base + input.joint.w] * input.weight.w;
 }
 let world = inst.model * skin * vec4<f32>(input.position, 1.0);
 var out: VertexOut;
 out.clip = camera.viewProjection * world;
 out.uv = input.uv;
 out.normal = (inst.model * skin * vec4<f32>(input.normal, 0.0)).xyz;
 out.world = world.xyz;
 out.instance = index;
 return out;
}
@fragment fn fs_main(input: VertexOut) -> @location(0) vec4<f32> {
 let inst = instances[input.instance];
 let texel = textureSample(albedo, albedoSampler, input.uv).rgb;
 let color = mix(texel, texel * inst.tint.rgb * 1.35, inst.tint.a);
 let n = normalize(input.normal + vec3<f32>(0.0,0.000001,0.0));
 let v = normalize(camera.eye.xyz - input.world);
 let diffuse = max(dot(n, normalize(camera.sun.xyz)), 0.0);
 let band = select(0.52, select(0.78, 1.06, diffuse > 0.72), diffuse > 0.30);
 let shade = mix(vec3<f32>(0.68,0.79,1.0), camera.warm.xyz, diffuse);
 let rim = smoothstep(0.62,0.94,1.0-max(dot(n,v),0.0)) * (0.08+0.16*diffuse);
 let lit = color * shade * (band + 0.14 + 0.08*max(n.y,0.0)) + rim*camera.sky.xyz + vec3<f32>(inst.params.y);
 let fog = smoothstep(camera.fog.x,camera.fog.y,distance(camera.eye.xyz,input.world));
 return vec4<f32>(mix(lit,camera.sky.xyz,fog*0.92),1.0);
}
