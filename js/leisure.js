import {FISH} from './data/content.js';
import {grant} from './progression.js';
export const pond={x:23,z:14};
export const crops={sunroot:{name:'Sunroot',seconds:45},moonberry:{name:'Moonberry',seconds:75}};
export function hydrateLeisure(saved={}){return {plots:[null,null,null],catchCount:0,nextCast:0,collection:{},...saved};}
export const available=s=>s.scene==='village'&&s.timeline.era==='present'&&s.world.restored;
export const nearPond=s=>Math.hypot(s.player.x-pond.x,s.player.z-pond.z)<=5;
export function cast(s,random=Math.random){if(!available(s)||!nearPond(s)||s.time<s.leisure.nextCast)return null;const weights=FISH.map(f=>f.weight*(s.inventory.items.windup_lure&&f.rarity>1?2:1));let roll=random()*weights.reduce((a,b)=>a+b,0);let i=0;while(i<weights.length-1&&roll>=weights[i])roll-=weights[i++];const f=FISH[i];grant(s.inventory,f.id);s.leisure.collection[f.id]=(s.leisure.collection[f.id]||0)+1;s.leisure.catchCount++;s.leisure.nextCast=s.time+12;return f;}
export function farmReady(s){return available(s)&&s.settlement.buildings.some(b=>b.type==='garden')&&s.settlement.residents.some(r=>r.id==='mira');}
export function plant(s,i,id){if(!farmReady(s)||!Number.isInteger(i)||i<0||i>=3||s.leisure.plots[i]||!Object.hasOwn(crops,id)||s.inventory.coins<2)return false;s.inventory.coins-=2;s.leisure.plots[i]={id,ready:s.time+crops[id].seconds};return true;}
export function harvest(s,i){const p=s.leisure.plots[i];if(!farmReady(s)||!p||s.time<p.ready)return false;grant(s.inventory,p.id,2);s.leisure.plots[i]=null;return true;}
export function cook(s){const items=s.inventory.items;if(!available(s)||!items.sunroot||!FISH.some(f=>items[f.id]>0))return false;const f=FISH.find(f=>items[f.id]>0);items[f.id]--;items.sunroot--;grant(s.inventory,'sunroot_broth');return true;}
