struct Camera { viewProjection: mat4x4<f32>, eye: vec4<f32>, sky: vec4<f32>, sun: vec4<f32>, warm: vec4<f32>, fog: vec4<f32> };
@group(0) @binding(0) var<uniform> camera: Camera;
struct VertexIn { @location(0) position: vec3<f32>, @location(1) color: vec3<f32>, @location(2) normal: vec3<f32> };
struct VertexOut { @builtin(position) clip: vec4<f32>, @location(0) color: vec3<f32>, @location(1) normal: vec3<f32>, @location(2) world: vec3<f32> };
@vertex fn vs_main(input: VertexIn) -> VertexOut {
 var out: VertexOut;
 out.clip = camera.viewProjection * vec4<f32>(input.position, 1.0);
 out.color = input.color; out.normal = input.normal; out.world = input.position;
 return out;
}
@fragment fn fs_main(input: VertexOut) -> @location(0) vec4<f32> {
 let n = normalize(input.normal + vec3<f32>(0.0,0.000001,0.0));
 let v = normalize(camera.eye.xyz - input.world);
 let diffuse = max(dot(n, normalize(camera.sun.xyz)), 0.0);
 let band = select(0.48, select(0.76, 1.08, diffuse > 0.72), diffuse > 0.30);
 let shade = mix(vec3<f32>(0.68,0.79,1.0), camera.warm.xyz, diffuse);
 let rim = smoothstep(0.68,0.94,1.0-max(dot(n,v),0.0)) * (0.04+0.12*diffuse);
 let lit = input.color * shade * (band + 0.12 + 0.08*max(n.y,0.0)) + rim*camera.sky.xyz;
 let fog = smoothstep(camera.fog.x,camera.fog.y,distance(camera.eye.xyz,input.world));
 return vec4<f32>(mix(lit,camera.sky.xyz,fog*0.92),1.0);
}
