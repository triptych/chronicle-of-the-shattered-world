import {WEAPONS,EVOLUTIONS,RECIPES} from './data/content.js';
export const createInventory=()=>({materials:{timber:0,stone:0,ore:0,crystal:0,essence:0,fiber:0,parts:0},items:{},weapons:[{id:'wayfarer_blade',xp:0,equipped:true}],discoveries:[]});
export function grant(inv,id,qty=1){if(!Number.isInteger(qty)||qty<=0)throw new RangeError('qty must be a positive integer');if(id in inv.materials)inv.materials[id]+=qty;else inv.items[id]=(inv.items[id]||0)+qty;return inv}
export function spend(inv,cost){if(!Object.entries(cost).every(([id,n])=>(inv.materials[id]||0)>=n))return false;for(const [id,n] of Object.entries(cost))inv.materials[id]-=n;return true}
export function addWeaponXP(weapon,amount){if(amount<0)throw new RangeError('XP cannot be negative');weapon.xp+=amount;return weapon}
export function evolveWeapon(inv,index,targetId){const weapon=inv.weapons[index],target=WEAPONS[targetId],recipe=EVOLUTIONS[targetId];if(!weapon||!target||!recipe||!WEAPONS[weapon.id].branches.includes(targetId))return{ok:false,reason:'invalid-branch'};if(weapon.xp<recipe.xp)return{ok:false,reason:'not-enough-xp'};if(!spend(inv,recipe.cost))return{ok:false,reason:'missing-materials'};weapon.id=targetId;weapon.xp=0;return{ok:true,weapon}}
export function craft(inv,recipeId){const recipe=RECIPES[recipeId];if(!recipe)return{ok:false,reason:'unknown-recipe'};if(!spend(inv,recipe.cost))return{ok:false,reason:'missing-materials'};grant(inv,recipe.output.item,recipe.output.qty);return{ok:true,item:recipe.output.item,qty:recipe.output.qty}}
export function weaponStats(weapon){const base=WEAPONS[weapon.id];return{...base,xp:weapon.xp,next:base.branches}}

export function hydrateInventory(saved={}){const fresh=createInventory();const legacy=typeof saved.materials==='number'?{ore:saved.materials}:saved.materials;return {...fresh,...saved,shards:saved.shards??0,coins:saved.coins??0,materials:{...fresh.materials,...legacy},items:{...fresh.items,...saved.items},weapons:saved.weapons?.length?saved.weapons:fresh.weapons};}
export function equippedWeapon(inv){return inv.weapons.find(w=>w.equipped)||inv.weapons[0];}
export function equipWeapon(inv,index){if(!inv.weapons[index])return false;inv.weapons.forEach((w,i)=>w.equipped=i===index);return true;}
export function rewardGuardian(inv,id){addWeaponXP(equippedWeapon(inv),id===7?60:40);grant(inv,'ore',1);grant(inv,'fiber',1);grant(inv,'crystal',2);grant(inv,'essence',1);grant(inv,'parts',1);}
export function useBroth(inv,player){if(!inv.items.sunroot_broth||player.hp>=player.maxHp)return false;inv.items.sunroot_broth--;player.hp=Math.min(player.maxHp,player.hp+40);return true;}
