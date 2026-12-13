import {generateVault,populateVault} from './dungeon.js';
import {ENEMIES} from './data/content.js';
export const citadelGate={x:28,z:20};
export const hydrateCitadel=(s={})=>({defeated:[],taken:[],visited:[],completed:false,...s});
export const canEnterCitadel=s=>s.scene==='village'&&s.timeline.era==='present'&&s.timeline.rewarded;
export function makeCitadel(progress){const vault=generateVault(8291), population=populateVault(vault,progress);for(const e of population.enemies){e.kind=e.id===7?'architect':e.id%2?'sentinel':'wisp';e.maxHp=e.hp=ENEMIES[e.kind].hp;e.speed=[ENEMIES[e.kind].speed].flat()[0];}return {vault,...population};}
export function bossPhase(e){return e.hp<=e.maxHp/3?3:e.hp<=e.maxHp*2/3?2:1;}
export function tickArchitect(e,p,dt){if(!e.alive)return false;const phase=bossPhase(e);e.speed=phase===3?3.2:phase===2?2:1.2;const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz);if(d>1.8){e.x+=dx/d*e.speed*dt;e.z+=dz/d*e.speed*dt;}e.cooldown-=dt;if(e.cooldown>0)return false;e.cooldown=phase===3?.9:phase===2?1.3:1.8;if(d>(phase===2?3.5:2.2)||p.invuln>0)return false;p.hp=Math.max(0,p.hp-(phase===3?18:12));p.invuln=.65;return true;}
export function finishCitadel(s){if(s.region!=='citadel'||s.citadel.completed||s.enemies.some(e=>e.alive))return false;s.citadel.completed=true;s.inventory.coins+=200;s.quest.stage=4;return true;}
