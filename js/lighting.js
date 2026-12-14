// Scene-specific atmosphere. All vectors are padded to WGSL vec4 alignment.
export function lightingFor(state){
 if(state.scene==='forest')return {sky:[.31,.49,.38],sun:[-.4,.8,.3],warm:[.85,1,.72],fog:[12,48]};
 if(state.scene==='dungeon')return state.region==='citadel'?{sky:[.17,.23,.36],sun:[.5,.8,.3],warm:[.65,.85,1],fog:[9,34]}:{sky:[.18,.25,.27],sun:[-.4,.8,.3],warm:[.78,1,.92],fog:[8,30]};
 if(state.timeline?.era==='past')return {sky:[.91,.73,.46],sun:[-.65,.65,.3],warm:[1,.87,.65],fog:[18,65]};
 return {sky:[.55,.78,.89],sun:[-.45,.82,.36],warm:[1,.96,.82],fog:[20,75]};
}
export function packLighting(vp,eye,light){return new Float32Array([...vp,...eye,0,...light.sky,0,...light.sun,0,...light.warm,0,...light.fog,light.time||0,0]);}
