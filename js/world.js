// Scene assembly: textured procedural ground, roads and walls (world.wgsl), plus Meshy model instances for
// buildings, props and characters. Each frame buildWorld() returns the procedural vertices and fills the
// optional InstanceList (models.js). Without models (Node tests, or before loading finishes) simple
// procedural shapes stand in for every model.
import {forestGate,forestSites,forestTrees} from './forest.js';
import {humanoid,creature,hero,creatureModel,residentModel} from './characters.js';
import {citadelGate} from './citadel.js';
import {pond} from './leisure.js';
import {historian,grove,portal} from './timeline.js';
import {sceneSubjects} from './photography.js';
import {buildingBounds} from './settlement.js';
import {MeshBuilder} from './mesh.js';
import {MAT} from './textures.js';
import {DUMMY} from './tutorial.js';
import {sceneProps,VAULT_DOOR} from './props.js';

const C={grass:[.34,.52,.34],path:[.57,.47,.34],stone:[.43,.48,.46],wood:[.39,.25,.16],roof:[.55,.27,.20],cream:[.82,.75,.57],leaf:[.20,.39,.27],leaf2:[.36,.52,.30],gold:[.88,.68,.29],blue:[.29,.52,.62],dark:[.12,.19,.20],crystal:[.40,.82,.89]};
// A textured surface: the texture layer rides in the colour's 4th slot; rgb tints it.
const T=(name,tint=[1,1,1])=>[...tint,MAT[name]];
const trees=forestTrees();

export function buildWorld(state,time,models=null){
  const m=new MeshBuilder(),p=state.player,has=n=>!!models?.has(n);
  const dungeon=state.scene==='dungeon',forest=state.scene==='forest',past=!dungeon&&!forest&&state.timeline?.era==='past';
  // Draw a model, or the procedural fallback when it is not loaded.
  const place=(name,opts,fallback)=>{if(has(name))return models.add(name,opts);fallback?.();return null;};
  if(forest)drawForest(m,state,time,place);else if(dungeon)drawDungeon(m,state,time,place);else drawVillage(m,state,time,place,past,has,models);
  // Tall props between Rowan and the camera would fill the screen: leave those out for this frame.
  const {eye}=state.camera?getCamera(state):{eye:[p.x,0,p.z+10]},ex=eye[0]-p.x,ez=eye[2]-p.z,el=Math.hypot(ex,ez)||1;
  const blocksView=pr=>{if(pr.height<2)return false;const t=((pr.x-p.x)*ex+(pr.z-p.z)*ez)/(el*el),side=Math.abs((pr.x-p.x)*ez-(pr.z-p.z)*ex)/el;return t>.15&&t<1.3&&side<1.2+pr.height*.35;};
  for(const prop of sceneProps(state))if(!blocksView(prop))drawProp(m,prop,time,place);

  // Characters.
  const shadow=dungeon?[.15,.18,.20]:forest?[.14,.25,.17]:past?[.34,.37,.19]:[.24,.36,.25];
  m.disc(p.x,.07,p.z,.53,.38,shadow);
  for(const e of state.enemies)if(e.alive)m.disc(e.x,.07,e.z,.72,.55,shadow);
  hero(m,p,time,models);
  for(const e of state.enemies)if(e.alive&&!creatureModel(models,e,time))creature(m,e,time);
  if(!dungeon&&!forest&&!past)for(const r of state.settlement?.residents||[]){const home=state.settlement.buildings.find(b=>b.id===r.homeId);if(!home)continue;const a=buildingBounds(home);if(residentModel(models,r.id,a.x,a.z+a.d/2+.65,Math.PI,time))continue;humanoid(m,{x:a.x,z:a.z+a.d/2+.65,facing:Math.PI},time,{cloth:r.id==='mira'?C.leaf2:r.id==='tobin'?C.roof:C.blue,scale:.9});}

  // Pickups: memory shards in the village spin above the grass; guardian caches in dungeons are small chests.
  for(const item of state.pickups){
    if(item.taken||past)continue;
    const bob=Math.sin(time*2+item.x)*.12;
    if(dungeon)place('chest',{x:item.x,z:item.z,height:.7,facing:item.x*.7,flash:.04+Math.max(0,Math.sin(time*3+item.z))*.08},()=>m.box(item.x,.3,item.z,.8,.6,.55,C.wood));
    else place('shard',{x:item.x,y:.35+bob,z:item.z,height:1.05,facing:time*1.6,flash:.2+Math.sin(time*3+item.x)*.08},()=>{m.cylinder(item.x,.35+bob,item.z,.18,.55,C.gold,6);m.sphere(item.x,.75+bob,item.z,.28,C.crystal,7,5)});
  }

  // Tallow, the brass moth guide, flutters around Rowan while a tutorial hint is up.
  if(state.tallow){
    const a=time*1.3,x=p.x+Math.cos(a)*.95,z=p.z+Math.sin(a)*.95,y=1.85+Math.sin(time*3.1)*.14,beat=Math.sin(time*24);
    place('tallow',{x,y,z,height:.42,facing:-a,squash:1+beat*.12,pitch:.25+beat*.08,flash:.08},()=>{const f=.25+.75*Math.abs(beat),wing=[.98,.74,.32];m.sphere(x,y+.2,z,.12,[.82,.62,.27],7,5);m.box(x,y+.23,z,.14+.46*f,.025,.2,wing);m.box(x,y+.23,z,.2,.025,.14+.46*f,wing);});
  }
  // Quest beacon: a slowly turning, glowing shard above the next objective.
  if(state.marker){const b=Math.sin(time*2.4)*.16,{x,z}=state.marker;place('shard',{x,y:2.9+b,z,height:.95,facing:time*1.2,flash:.45,tint:[1,.85,.4,.6]},()=>{m.sphere(x,3.3+b,z,.38,C.gold,4,2);m.sphere(x,3.3+b,z,.16,C.crystal,4,2)});}
  return m.buffer();
}

function drawProp(m,prop,time,place){
  const flicker=prop.flicker?Math.sin(time*9+prop.x*3)*.04+Math.sin(time*13.7+prop.z)*.03:0;
  place(prop.model,{x:prop.x,z:prop.z,height:prop.height,facing:prop.facing,tint:prop.tint,flash:(prop.glow||0)+flicker},()=>{
    const h=prop.height,c=prop.model==='bush'||prop.model==='flower'?C.leaf2:prop.model==='mushrooms'?C.roof:prop.model==='crates'?C.wood:prop.model==='lantern'?C.dark:C.stone;
    if(prop.model==='bush')m.sphere(prop.x,h*.45,prop.z,h*.55,c,7,5);else m.box(prop.x,h/2,prop.z,Math.min(1.4,h*.45),h,Math.min(1.4,h*.45),c);
  });
}

function drawVillage(m,state,time,place,past,has,list){
  const w=state.world,plots=(state.settlement?.buildings||[]).map(buildingBounds);
  const clear=(x,z)=>[...plots,{x:pond.x,z:pond.z,w:8,d:6},{...forestGate,w:3,d:1},{...citadelGate,w:3,d:1}].some(a=>Math.abs(x-a.x)<a.w/2+1.9&&Math.abs(z-a.z)<a.d/2+1.9);
  // Ground: painted meadow (golden a century ago), a dirt high street from the vault door to the waystone,
  // lanes to the cottages and the forest gate, and a cobbled plaza round the waystone.
  m.ground(150,T('grass',past?[1.05,.95,.58]:[.84,.92,.8]));
  m.box(0,.012,-4.5,2.6,.024,45,T('path'));
  m.box(-15.5,.014,18,27,.024,2,T('path'));
  m.box(-2.5,.016,-9,40,.024,2.2,T('path'));
  m.box(5.5,.016,12,7,.024,1.8,T('path'));
  m.disc(portal.x,.028,portal.z,5,5,T('cobble'),24);
  // Cottages: Meshy models, or boxes with a roof.
  for(let i=0;i<7;i++){const x=-18+(i%4)*11,z=-16+Math.floor(i/4)*14;place('cottage',{x,z,facing:Math.PI,height:4.6},()=>{m.box(x,1.1,z,4.4,2.2,3.8,C.cream);m.roof(x,2.2,z,5.1,1.55,4.5,C.roof);m.box(x,1.0,z+1.95,.9,1.7,.08,C.wood);});}
  for(let i=0;i<28;i++){const a=i*2.399,r=23+(i%4)*3,x=Math.cos(a)*r,z=Math.sin(a)*r;if(has('tree')&&clear(x,z))continue;place('tree',{x,z,facing:i*1.3,height:3.6+(i%3)*.45},()=>{m.cylinder(x,1,z,.22,2,C.wood,6);m.sphere(x,2.2,z,1.15,i%3?C.leaf:C.leaf2,7,5);});}
  // The vault door in the hillside to the south.
  place('vaultdoor',{...VAULT_DOOR,z:VAULT_DOOR.z-1.2,height:4.4,facing:Math.PI,flash:w.restored?.06+Math.sin(time*2)*.04:0},()=>{m.box(0,.65,-27,5,1.3,4,C.stone);m.box(0,1.5,-27,5.3,.5,4.3,C.roof);m.cylinder(0,.65,-27,.38,1.3,C.wood,8);m.sphere(0,1.55,-27,.55,C.crystal,8,6);});
  // The waystone: dim until restored.
  place('waystone',w.restored?{x:0,y:.5,z:17,height:2.9,flash:.04+Math.sin(time*2)*.03}:{x:0,y:.5,z:17,height:2.2,tint:[.6,.62,.7,.75]},()=>{m.cylinder(0,.75,17,.48,1.5,w.restored?C.wood:C.gold,8);m.sphere(0,1.8,17,.42,C.crystal,8,6);});
  m.box(0,.25,17,3,.5,2,T('cobble',[.85,.85,.9]));
  // Gates: the Whisperwood arch to the west; the clockwork gate east stays dormant until the grove is restored.
  place('forestgate',{...forestGate,height:4.2,facing:-Math.PI/2},()=>{m.box(forestGate.x,1.5,forestGate.z,.5,3,3,C.wood);m.sphere(forestGate.x,3.2,forestGate.z,.5,C.leaf2,8,5);});
  const awake=state.timeline?.rewarded;
  place('citadelgate',{...citadelGate,height:4.4,facing:Math.PI/2,tint:awake?undefined:[.55,.58,.68,.7],flash:awake?.08+Math.sin(time*2.5)*.05:0},()=>{m.box(citadelGate.x,1.5,citadelGate.z,1,3,3,awake?C.gold:C.stone);m.sphere(citadelGate.x,3.5,citadelGate.z,.7,C.crystal,9,6);});
  // Photo subjects: the windmill, the brass bird circling its perch, the moonflower.
  for(const s of sceneSubjects(state)){
    if(s.id==='windmill')place('windmill',{x:s.x,z:s.z,height:6.2,facing:.5},()=>{m.box(s.x,.5,s.z,2,.9,2,C.stone);m.cylinder(s.x,2,s.z,.35,4,C.wood,8);m.box(s.x,4,s.z,3,.18,.18,C.cream);m.box(s.x,4,s.z,.18,3,.18,C.cream);});
    else if(s.id==='brassbird'){const a=time*.9,x=s.x+Math.cos(a)*1.6,z=s.z+Math.sin(a)*1.6,y=2.4+Math.sin(time*2.2)*.25;place('brassbird',{x,y,z,height:.55,facing:-a,roll:-.35,pitch:Math.sin(time*7)*.08,flash:.05},()=>{m.sphere(x,y,z,.3,C.gold,8,5);m.box(x,y,z,1,.08,.3,C.gold);});}
    else if(s.id==='moonflower')place('flower',{x:s.x,z:s.z,height:1.5,facing:.8,flash:.06+Math.sin(time*1.7)*.04},()=>{m.cylinder(s.x,.5,s.z,.08,1,C.leaf,6);m.sphere(s.x,1.1,s.z,.38,C.crystal,8,5);});
  }
  if(!past){
    // Silverfin Pond: a stone rim, painted water and a plank jetty.
    m.disc(pond.x,.03,pond.z,4.6,3.5,T('cobble',[.8,.82,.85]),28);
    m.disc(pond.x,.05,pond.z,4.1,3,T('water'),28);
    m.box(pond.x-3.4,.16,pond.z,1.1,.12,3.6,T('wood'));
    for(const dz of [-1.5,1.5])m.cylinder(pond.x-3.85,.05,pond.z+dz,.09,.5,C.wood,6);
    // Player-built settlement: cottage models fitted to each plot; gardens use the raised-bed model.
    for(const b of state.settlement?.buildings||[]){
      const a=buildingBounds(b);
      if(b.type==='garden'){m.box(a.x,.02,a.z,a.w,.03,a.d,T('path',[.75,.62,.5]));place('garden',{x:a.x,z:a.z,facing:Math.PI,fit:[a.w*.95,a.d*.8]},()=>{m.box(a.x,.12,a.z,a.w,.24,a.d,C.wood);for(let i=0;i<4;i++)m.sphere(a.x-1.2+i*.8,.5,a.z,.38,C.leaf2,7,5);});}
      else{m.box(a.x,.02,a.z+a.d/2+.6,1.4,.03,1.4,T('cobble'));place('cottage',{x:a.x,z:a.z,facing:Math.PI,fit:[a.w*.96,a.d*.96],tint:b.type==='workshop'?[.6,.8,1,.45]:b.type==='archive'?[.75,.75,.8,.5]:undefined},()=>{const color=b.type==='workshop'?C.blue:b.type==='archive'?C.stone:C.cream;m.box(a.x,1.2,a.z,a.w,2.4,a.d,color);m.roof(a.x,2.4,a.z,a.w+.3,1.1,a.d+.3,C.roof);});}
    }
    // Training dummy (tutorial): wobbles and flashes when struck.
    const d=state.dummy||{},k=d.wobble||0,wob=Math.sin(k*22)*k*.45,lit=(d.flash||0)>0;
    place('dummy',{x:DUMMY.x,z:DUMMY.z,height:2,facing:Math.PI,roll:wob*.35,flash:lit?.35:0},()=>{const straw=lit?[1,.92,.62]:[.76,.63,.38];m.cylinder(DUMMY.x,.75,DUMMY.z,.07,1.5,C.wood,6);m.cylinder(DUMMY.x+wob*.5,1.08,DUMMY.z,.3,.78,straw,8);m.sphere(DUMMY.x+wob,1.72,DUMMY.z,.24,straw,7,5);});
  }
  // The memory grove (chapter four): Aster in the past; the seedling, and in the present a grown tree.
  if(state.quest.stage>=3){
    if(past){if(!residentModel(list,'aster',historian.x,historian.z,Math.PI,time,1.75))humanoid(m,{...historian,facing:Math.PI},time,{cloth:C.gold});m.disc(grove.x,.03,grove.z,1.8,1.8,T('path'),16);}
    if(state.timeline?.planted)place(past?'bush':'tree',{x:grove.x,z:grove.z,height:past?1:4.6,facing:2,flash:.04},()=>{const h=past?1:3;m.cylinder(grove.x,h/2,grove.z,.22,h,C.wood,8);m.sphere(grove.x,h,grove.z,past?.5:1.6,C.leaf2,9,6);});
  }
}

function drawForest(m,state,time,place){
  const f=state.forest;
  m.ground(150,T('forest'));
  m.box(0,.02,0,3.6,.04,66,T('path',[.85,.8,.72]));
  for(const [i,t] of trees.entries())place('tree',{x:t.x,z:t.z,facing:i*2.1,height:(t.h+1.6)*1.05,tint:[.75,1,.8,.25]},()=>{m.cylinder(t.x,t.h/2,t.z,.35,t.h,[.32,.21,.13],7);m.sphere(t.x,t.h,t.z,1.5,[.18,.42,.29],8,5);});
  for(const s of forestSites){
    m.disc(s.x,.04,s.z,1.6,1.6,T('path',[.8,.78,.7]),18);
    if(s.id==='chest')place('chest',{x:s.x,z:s.z,height:1.1,facing:Math.PI,tint:f.treasure?[.55,.55,.55,.6]:undefined,flash:f.treasure?0:.08+Math.sin(time*2.4)*.05},()=>{m.box(s.x,.5,s.z,1.5,.8,1,[.45,.28,.12]);m.box(s.x,.95,s.z,1.6,.15,1.1,f.treasure?[.3,.3,.3]:[.9,.65,.2]);});
    else if(s.id==='rune')place('runestone',{x:s.x,z:s.z,height:2.3,facing:Math.PI,flash:f.rune?.22+Math.sin(time*2)*.06:0,tint:f.rune?undefined:[.6,.65,.6,.5]},()=>m.box(s.x,1,s.z,.9,1.8,.5,f.rune?[.48,.85,.68]:[.4,.45,.4]));
    else if(s.id==='bloom')place('flower',{x:s.x,z:s.z,height:1.8,facing:.4,tint:f.bloom?[1,.85,.35,.65]:[.8,.6,1,.4],flash:f.bloom?.18:.04},()=>{m.cylinder(s.x,.5,s.z,.08,1,[.2,.5,.2],6);m.sphere(s.x,1.1,s.z,.55,f.bloom?[.9,.8,.3]:[.6,.4,.8],8,5);});
    else if(s.id==='timber'){for(const [dx,dz,r] of [[-.5,0,.32],[.3,.45,.28],[.1,-.5,.26]])m.box(s.x+dx,r,s.z+dz,2.2,r*2,r*2,T('wood',[.85,.7,.55]));}
  }
}

function drawDungeon(m,state,time,place){
  const v=state.vault,citadel=state.region==='citadel';
  const floor=T(citadel?'cfloor':'vfloor'),wall=T(citadel?'cwall':'vwall'),cap=citadel?[.32,.27,.2]:[.16,.2,.2];
  m.ground(150,citadel?[.1,.12,.18]:[.12,.14,.14]);
  for(const t of v.tiles){const [x,z]=t.split(',').map(Number);m.box(x,.015,z,1,.04,1,floor);}
  for(const s of v.walls){m.box(s.x,1,s.z,s.w,2,s.d,wall);m.box(s.x,2.03,s.z,s.w+.06,.06,s.d+.06,cap);}
  // The memory at the vault's heart, or the Architect's sanctum in the Citadel.
  const g=v.goal;
  place('altar',{x:g.x,z:g.z-2.2,height:2.3,facing:0,flash:.12+Math.sin(time*1.8)*.06,tint:citadel?[.7,.85,1,.4]:undefined},()=>{m.cylinder(g.x,.6,g.z-2.2,.8,1.2,C.gold,8);m.sphere(g.x,1.7,g.z-2.2,.6,C.crystal,8,6);});
}

// Camera-relative movement: `forward` points from the camera toward Rowan (up the screen), `right` to the screen's right.
export function cameraBasis(yaw){return {forward:[-Math.sin(yaw),-Math.cos(yaw)],right:[Math.cos(yaw),-Math.sin(yaw)]};}
export function getCamera(state){const p=state.player,a=state.camera.yaw,d=state.camera.distance;const eye=[p.x+Math.sin(a)*d,p.y+5.1+Math.sin(state.camera.pitch)*2,p.z+Math.cos(a)*d];return{eye,target:[p.x,.8,p.z]}}
