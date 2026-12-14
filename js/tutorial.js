// Tutorial: Tallow, a brass clockwork moth, teaches the controls in Hearthvale, then offers tips the first
// time something new happens (the vault, a weapon ready to evolve, a side quest...).
// Pure logic over the game state plus a few counters main.js feeds (`note`); text adapts to the input
// device: keyboard and mouse, touch screen, or gamepad.
import {evolutionsReady} from './progression.js';
import {nearbySubject} from './photography.js';
import {nearPond,available} from './leisure.js';

export const DUMMY={x:4.5,z:8};
export const hydrateTutorial=(saved,legacy=false)=>({done:[],skipped:false,counts:{},...(legacy&&!saved?{basicsDone:true}:{}),...saved,done:[...(saved?.done||[])],counts:{...saved?.counts}});

// Basic lessons, taught in order while Rowan is in present-day Hearthvale.
export const BASICS=[
  {id:'move',voice:'tallow_hello',title:'Walking',
    text:{keys:'Walk with W A S D or the arrow keys.',touch:'Drag the stick in the bottom-left corner to walk.',pad:'Walk with the left stick.'},
    done:t=>(t.counts.walked||0)>=6},
  {id:'look',title:'Looking around',
    text:{keys:'Turn the camera: drag with the mouse, or hold Q or E.',touch:'Turn the camera: drag a finger across the scene.',pad:'Turn the camera with the right stick.'},
    done:t=>(t.counts.turned||0)>=1},
  {id:'run',title:'Running',
    text:{keys:'Hold Shift while you walk to run.',touch:'Push the stick all the way to the edge to run.',pad:'Click the left stick while you walk to run.'},
    done:t=>(t.counts.ran||0)>=1.2},
  {id:'strike',title:'Training dummy',target:true,
    text:{keys:'Walk up to the training dummy and strike it with J. Keep pressing for a combo.',touch:'Walk up to the training dummy and tap Attack. Keep tapping for a combo.',pad:'Walk up to the training dummy and strike it with B. Keep pressing for a combo.'},
    done:t=>(t.counts.dummy||0)>=3},
  {id:'heavy',title:'Heavy blow',target:true,
    text:{keys:'Now a heavy blow: press H. It hits harder and costs more stamina (the gold bar).',touch:'Now a heavy blow: tap Heavy. It hits harder and costs more stamina (the gold bar).',pad:'Now a heavy blow: press X. It hits harder and costs more stamina (the gold bar).'},
    done:t=>(t.counts.heavy||0)>=1},
  {id:'dodge',title:'Dodging',
    text:{keys:'Dodge with Space while you move. Nothing can hit you mid-dodge.',touch:'Tap Dodge while you move. Nothing can hit you mid-dodge.',pad:'Press A while you move to dodge. Nothing can hit you mid-dodge.'},
    done:t=>(t.counts.dodge||0)>=1},
  {id:'guard',title:'Guarding',
    text:{keys:'Hold K to guard. Guard just as a blow lands to parry it completely.',touch:'Hold Guard to block. Guard just as a blow lands to parry it completely.',pad:'Hold LB to guard. Guard just as a blow lands to parry it completely.'},
    done:t=>(t.counts.guard||0)>=.6},
  {id:'shards',voice:'tallow_shards',title:'Memory shards',
    text:{all:'Three memory shards are hidden around Hearthvale. Follow the gold arrow at the top of the screen; walk over a shard to pick it up.'},
    done:(t,s)=>s.inventory.shards>=1||s.world.restored},
];

// One-time tips, shown when their moment first arrives. Earlier entries win when several apply.
export const TIPS=[
  {id:'interact',title:'Using things',when:(s,c)=>!!c.prompt,
    text:{keys:'Press F to use what is in front of you.',touch:'Tap the gold ✋ button to use what is in front of you.',pad:'Press Y to use what is in front of you.'},
    done:t=>(t.counts.interact||0)>=1},
  {id:'restored',voice:'tallow_restored',title:'Rebuilding',when:s=>s.world.restored&&s.scene==='village'&&s.timeline.era==='present',
    text:{keys:'You have building supplies now. Open Build (B) to raise a cottage for a new neighbour.',touch:'You have building supplies now. Tap 🔨 to raise a cottage for a new neighbour.'},
    done:(t,s)=>(t.counts.build||0)>=1||s.settlement.buildings.length>0},
  {id:'quests',title:'Side quests',when:(s,c)=>c.sideQuests>0,
    text:{keys:'You have a side quest! Press C to open your Chronicle, read your quests and choose which one the arrow follows.',touch:'You have a side quest! Tap 📜 to open your Chronicle, read your quests and choose which one the arrow follows.'},
    done:t=>(t.counts.questlog||0)>=1},
  {id:'vault',voice:'tallow_vault',title:'Guardians',when:s=>s.scene==='dungeon',
    text:{all:'Guardians glow orange just before they strike. Dodge away, or guard right as the blow lands to parry.'},
    done:t=>(t.counts.defended||0)>=1},
  {id:'target',title:'Lock on',when:s=>s.scene==='dungeon'&&s.enemies.some(e=>e.alive&&Math.hypot(e.x-s.player.x,e.z-s.player.z)<8),
    text:{keys:'Press T to lock on to the nearest guardian; Rowan keeps facing it.',touch:'Tap Target to lock on to the nearest guardian; Rowan keeps facing it.',pad:'Press RB to lock on to the nearest guardian; Rowan keeps facing it.'},
    done:t=>(t.counts.target||0)>=1},
  {id:'heal',title:'Healing',when:s=>s.scene==='dungeon'&&s.player.hp<45,
    text:{keys:'Running low? Open the Inventory (I) to craft Sunroot Broth and drink it.',touch:'Running low? Tap 🎒 to craft Sunroot Broth and drink it.'},
    done:(t,s)=>(t.counts.inventory||0)>=1||s.player.hp>80},
  {id:'evolve',title:'Evolution',when:s=>evolutionsReady(s.inventory).length>0,
    text:{keys:'Your blade is ready to evolve! Open the Inventory (I) and choose its path.',touch:'Your blade is ready to evolve! Tap 🎒 and choose its path.'},
    done:(t,s)=>(t.counts.inventory||0)>=1||!evolutionsReady(s.inventory).length},
  {id:'bomb',title:'Lumen bombs',when:s=>s.scene==='dungeon'&&(s.inventory.items.lumen_bomb||0)>0&&s.enemies.some(e=>e.alive),
    text:{keys:'Press G to throw a lumen bomb: it stuns and damages every guardian close to you.',touch:'Tap Bomb to throw a lumen bomb: it stuns and damages every guardian close to you.',pad:'Press LT to throw a lumen bomb: it stuns and damages every guardian close to you.'},
    done:t=>(t.counts.bomb||0)>=1},
  {id:'photo',title:'Photographs',when:s=>s.world.restored&&s.scene==='village'&&!!nearbySubject(s),
    text:{keys:'Something worth recording! Open the Journal (P) and take a photograph.',touch:'Something worth recording! Tap 📷 and take a photograph.'},
    done:(t,s)=>s.fieldbook.photos.length>0||(t.counts.journal||0)>=1},
  {id:'fish',title:'Fishing',when:s=>available(s)&&nearPond(s),
    text:{keys:'Silverfin Pond! Open Leisure (L) to cast a line.',touch:'Silverfin Pond! Tap 🎣 to cast a line.'},
    done:(t,s)=>s.leisure.catchCount>0||(t.counts.leisure||0)>=1},
];

export const textFor=(step,mode)=>step.text[mode]||step.text.keys||step.text.all;
export const note=(t,key,n=1)=>{t.counts[key]=(t.counts[key]||0)+n;};
const isDone=(t,id)=>t.done.includes(id);
export const basicsActive=(t,s)=>!t.skipped&&!t.basicsDone&&s.scene==='village'&&s.timeline.era==='present';

// Mark finished lessons and choose the hint to show. ctx: {prompt, sideQuests}.
// Returns {hint, completed:[ids]}; `hint` is a BASICS or TIPS entry, or null.
export function updateTutorial(t,s,ctx={}){
  const completed=[];
  if(t.skipped)return {hint:null,completed};
  if(!t.basicsDone){
    for(const step of BASICS)if(!isDone(t,step.id)&&step.done(t,s)){t.done.push(step.id);completed.push(step.id);}
    if(BASICS.every(b=>isDone(t,b.id)))t.basicsDone=true;
  }
  if(basicsActive(t,s))return {hint:BASICS.find(b=>!isDone(t,b.id))||null,completed};
  for(const tip of TIPS){
    if(isDone(t,tip.id))continue;
    if(tip.done(t,s)&&(t.seen||[]).includes(tip.id)){t.done.push(tip.id);completed.push(tip.id);continue;}
    if(tip.when(s,ctx)){if(tip.done(t,s)){t.done.push(tip.id);continue;}(t.seen||(t.seen=[])).includes(tip.id)||t.seen.push(tip.id);return {hint:tip,completed};}
  }
  return {hint:null,completed};
}
export const progress=t=>({done:BASICS.filter(b=>t.done.includes(b.id)).length,total:BASICS.length});
