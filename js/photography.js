import {createFieldbook,recordPhoto,invent} from './fieldwork.js';
import {INVENTIONS,PHOTO_MOTIFS} from './data/content.js';
export const subjects=[{id:'windmill',name:'Windmill',x:-7,z:8,scene:'village'},{id:'waystone',name:'Waystone',x:0,z:17,scene:'village'},{id:'brassbird',name:'Brass Bird',x:7,z:-8,scene:'village'},{id:'moonflower',name:'Moonflower',x:-9,z:12,scene:'village'}];
export function hydrateFieldbook(saved){return {...createFieldbook(),cooldown:0,...saved};}
export function sceneSubjects(state){return state.scene==='forest'?[{id:'forestrune',name:'Ancient Rune',x:-10,z:-18},{id:'starbloom',name:'Star Bloom',x:15,z:-16}]:state.scene==='dungeon'?[{id:'vaultsigil',name:'Vault Sigil',scene:'dungeon',...state.vault.goal}]:subjects;}
export function nearbySubject(state){return sceneSubjects(state).map(s=>({...s,distance:Math.hypot(s.x-state.player.x,s.z-state.player.z)})).filter(s=>s.distance<=((state.inventory.items.lumen_lens||0)>0?9:5)).sort((a,b)=>a.distance-b.distance)[0];}
export function photograph(state){const s=nearbySubject(state);return s?recordPhoto(state.fieldbook,s.id):{ok:false,reason:'no-subject'};}
export function workshopReady(state){return state.scene==='village'&&state.settlement.buildings.some(b=>b.type==='workshop')&&state.settlement.residents.some(r=>r.id==='tobin');}
export function buildInvention(state,id){if(!workshopReady(state))return {ok:false,reason:'workshop-required'};if(state.inventory.items[id])return {ok:false,reason:'already-owned'};return invent(state.fieldbook,state.inventory,id);}
export function useRootfinder(state){if(state.scene!=='village'||!state.inventory.items.rootfinder||state.time<state.fieldbook.cooldown)return false;state.inventory.materials.timber+=2;state.inventory.materials.fiber+=2;state.fieldbook.cooldown=state.time+60;return true;}
export function inspiration(state){return new Set(state.fieldbook.photos.flatMap(p=>PHOTO_MOTIFS.find(m=>m.id===p.id)?.tags||[]));}
