import {drawForest,forestGate} from './forest.js';
import {humanoid,creature} from './characters.js';
import {citadelGate,bossPhase} from './citadel.js';
import {pond} from './leisure.js';
import {historian,grove} from './timeline.js';
import {sceneSubjects} from './photography.js';
import {buildingBounds} from './settlement.js';
import {MeshBuilder} from './mesh.js';
const C={grass:[.34,.52,.34],grass2:[.43,.60,.38],path:[.57,.47,.34],stone:[.43,.48,.46],wood:[.39,.25,.16],roof:[.55,.27,.20],cream:[.82,.75,.57],leaf:[.20,.39,.27],leaf2:[.36,.52,.30],gold:[.88,.68,.29],blue:[.29,.52,.62],slime:[.43,.75,.57],dark:[.12,.19,.20],skin:[.83,.61,.44],cloth:[.25,.42,.58],crystal:[.40,.82,.89]};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function buildWorld(state,time){const m=new MeshBuilder(),p=state.player,w=state.world;if(state.scene==='forest'){drawForest(m,state,time);humanoid(m,p,time,{sword:true});return m.buffer();}const dungeon=state.scene==='dungeon',past=!dungeon&&state.timeline?.era==='past';m.ground(150,dungeon?(state.region==='citadel'?[.18,.22,.32]:[.23,.25,.25]):past?[.58,.62,.30]:C.grass);if(!dungeon){for(let i=-8;i<=8;i++){m.box(i*.0,.012,i*3,.75,.025,3,C.path)}m.box(0,.025,0,2,.05,24,C.path);for(let i=0;i<7;i++){const x=-18+(i%4)*11,z=-16+Math.floor(i/4)*14;m.box(x,1.1,z,4.4,2.2,3.8,C.cream);m.roof(x,2.2,z,5.1,1.55,4.5,C.roof);m.box(x,1.0,z+1.95,.9,1.7,.08,C.wood);m.box(x-1.3,1.3,z+1.97,.65,.65,.1,C.blue);m.box(x+1.3,1.3,z+1.97,.65,.65,.1,C.blue)}for(let i=0;i<28;i++){const a=i*2.399,r=23+(i%4)*3,x=Math.cos(a)*r,z=Math.sin(a)*r;m.cylinder(x,1,z,.22,2,C.wood,6);m.sphere(x,2.2,z,1.15,i%3?C.leaf:C.leaf2,7,5)}m.box(-7,.5,8,2,.9,2,C.stone);m.box(-7,1.15,8,2.1,.25,2.1,C.gold);m.box(0,.65,-27,5,1.3,4,C.stone);m.box(0,1.5,-27,5.3,.5,4.3,C.roof);m.cylinder(0,3,-27,.28,3,C.wood);m.sphere(0,4.8,-27,1.2,C.gold,9,6);m.box(0,.25,17,3,.5,2,C.stone);m.sphere(0,1.1,17,.6,C.crystal,8,5)}else{for(const t of state.vault.tiles){const [x,z]=t.split(',').map(Number);m.box(x,.015,z,1,.04,1,C.stone)}for(const wall of state.vault.walls)m.box(wall.x,1,wall.z,wall.w,2,wall.d,C.dark)}
  if(!dungeon&&!past)for(const b of state.settlement?.buildings||[]){const a=buildingBounds(b);if(b.type==='garden'){m.box(a.x,.12,a.z,a.w,.24,a.d,C.wood);for(let i=0;i<4;i++)m.sphere(a.x-1.2+i*.8,.5,a.z,.38,C.leaf2,7,5);}else{const color=b.type==='workshop'?C.blue:b.type==='archive'?C.stone:C.cream;m.box(a.x,1.2,a.z,a.w,2.4,a.d,color);m.roof(a.x,2.4,a.z,a.w+.3,1.1,a.d+.3,C.roof);m.box(a.x,.85,a.z+a.d/2,.8,1.7,.12,C.wood);}}
  for(const s of sceneSubjects(state)){if(s.id==='brassbird'){m.sphere(s.x,1.4,s.z,.45,C.gold,8,5);m.box(s.x,1.4,s.z,1.4,.12,.4,C.gold);m.sphere(s.x,1.8,s.z,.22,C.gold,7,5);}else if(s.id==='moonflower'){m.cylinder(s.x,.5,s.z,.08,1,C.leaf,6);m.sphere(s.x,1.1,s.z,.38,C.crystal,8,5);}else if(s.id==='windmill'){m.cylinder(s.x,2,s.z,.35,4,C.wood,8);m.box(s.x,4,s.z,3,.18,.18,C.cream);m.box(s.x,4,s.z,.18,3,.18,C.cream);}else if(s.id==='vaultsigil'){m.box(s.x,.12,s.z,2,.1,2,C.gold);}}
  if(!dungeon&&!past){m.box(pond.x,.03,pond.z,8,.06,6,C.blue);m.box(pond.x-3,.15,pond.z,1,.3,4,C.wood);}
  if(!dungeon&&!past&&state.timeline.rewarded){m.box(citadelGate.x,1.5,citadelGate.z,3,3,1,C.gold);m.sphere(citadelGate.x,3.5,citadelGate.z,.7,C.crystal,9,6);}
  if(!dungeon&&!past){m.box(forestGate.x,1.5,forestGate.z,3,3,.5,C.wood);m.sphere(forestGate.x,3.2,forestGate.z,.5,C.leaf2,8,5);}const shadow=dungeon?[.15,.18,.20]:past?[.34,.37,.19]:[.24,.36,.25];
  m.disc(p.x,.07,p.z,.53,.38,shadow);
  for(const e of state.enemies)if(e.alive)m.disc(e.x,.07,e.z,.72,.55,shadow);
  humanoid(m,p,time,{sword:true});
  for(const e of state.enemies)if(e.alive)creature(m,e,time);
  if(!dungeon&&!past)for(const r of state.settlement?.residents||[]){const home=state.settlement.buildings.find(b=>b.id===r.homeId);if(!home)continue;const a=buildingBounds(home);humanoid(m,{x:a.x,z:a.z+a.d/2+.65,facing:Math.PI},time,{cloth:r.id==='mira'?C.leaf2:r.id==='tobin'?C.roof:C.blue,scale:.9});}
  for(const item of state.pickups){if(item.taken||past)continue;const bob=Math.sin(time*2+item.x)*.12;m.cylinder(item.x,.35+bob,item.z,.18,.55,C.gold,6);m.sphere(item.x,.75+bob,item.z,.28,C.crystal,7,5)}
  if(!dungeon&&!w.restored){m.cylinder(0,.75,17,.48,1.5,C.gold,8);m.sphere(0,1.8,17,.42,C.crystal,8,6)}else if(!dungeon&&w.restored){m.cylinder(0,1.2,17,.48,2.4,C.wood,8);m.sphere(0,2.8,17,.7,C.gold,8,6);m.box(0,2.1,17,2.8,.25,.35,C.wood)}
  if(!dungeon){m.cylinder(0,.65,-27,.38,1.3,C.wood,8);m.sphere(0,1.55,-27,.55,C.crystal,8,6)}else{const g=state.vault.goal;m.cylinder(g.x,.6,g.z,.8,1.2,C.gold,8);m.sphere(g.x,1.7,g.z,.6,C.crystal,8,6)}
  if(!dungeon&&state.quest.stage>=3){
    if(past){humanoid(m,{...historian,facing:Math.PI},time,{cloth:C.gold});m.box(grove.x,.1,grove.z,3,.2,3,C.wood);}
    if(state.timeline?.planted){const h=past?1:3;m.cylinder(grove.x,h/2,grove.z,.22,h,C.wood,8);m.sphere(grove.x,h,grove.z,past?.5:1.6,C.leaf2,9,6);}
  }
  return m.buffer()}
export function getCamera(state){const p=state.player,a=state.camera.yaw,d=state.camera.distance;const eye=[p.x+Math.sin(a)*d,p.y+5.1+Math.sin(state.camera.pitch)*2,p.z+Math.cos(a)*d];return{eye,target:[p.x,.8,p.z]}}
