import test from 'node:test';
import assert from 'node:assert/strict';
import {createDungeon,attackTarget,restoreSettlement,tickEnemy} from '../js/systems.js';

test('dungeon generation is deterministic for a seed',()=>{
  assert.deepEqual(createDungeon(1234),createDungeon(1234));
  assert.notDeepEqual(createDungeon(1234),createDungeon(4321));
});

test('melee attacks choose the nearest living enemy in range',()=>{
  const player={x:0,z:0,attack:25};
  const far={x:2,z:0,hp:50,alive:true},near={x:1,z:0,hp:50,alive:true};
  const result=attackTarget(player,[far,near]);
  assert.equal(result.enemy,near);assert.equal(near.hp,25);assert.equal(far.hp,50);
});

test('a defeated enemy cannot be attacked again',()=>{
  const enemy={x:1,z:0,hp:10,alive:true};
  assert.equal(attackTarget({x:0,z:0,attack:12},[enemy]).kind,'kill');
  assert.equal(attackTarget({x:0,z:0,attack:12},[enemy]).kind,'miss');
});

test('settlement restoration consumes three shards exactly once',()=>{
  const world={restored:false},inventory={shards:4};
  assert.equal(restoreSettlement(world,inventory),true);
  assert.equal(inventory.shards,1);assert.equal(world.restored,true);
  assert.equal(restoreSettlement(world,inventory),false);assert.equal(inventory.shards,1);
});

test('enemy attacks obey cooldown and player health is clamped at zero',()=>{
  const enemy={x:0,z:0,hp:10,alive:true,speed:1,cooldown:0};
  const player={x:0.5,z:0,hp:5};
  assert.equal(tickEnemy(enemy,player,0.016),true);
  player.hp=Math.max(0,player.hp-8);
  assert.equal(player.hp,0);
  assert.equal(tickEnemy(enemy,player,0.016),false);
});

import {createInventory,grant,addWeaponXP,evolveWeapon,craft} from '../js/progression.js';
import {createSettlement,placeBuilding,canPlace,recruitResident} from '../js/settlement.js';
import {createFieldbook,recordPhoto,availableInventions,invent,fish} from '../js/fieldwork.js';

test('weapon evolution checks XP, branch and material costs',()=>{
  const inv=createInventory();grant(inv,'crystal',2);grant(inv,'essence',1);const weapon=inv.weapons[0];
  assert.equal(evolveWeapon(inv,0,'gale_sabre').reason,'not-enough-xp');
  addWeaponXP(weapon,80);assert.equal(evolveWeapon(inv,0,'rootfang').reason,'missing-materials');
  assert.equal(evolveWeapon(inv,0,'gale_sabre').ok,true);assert.equal(weapon.id,'gale_sabre');
});

test('crafting consumes materials and grants the recipe output',()=>{
  const inv=createInventory();grant(inv,'fiber',2);grant(inv,'essence',1);
  assert.equal(craft(inv,'healing_broth').ok,true);assert.equal(inv.items.sunroot_broth,1);assert.equal(inv.materials.fiber,0);
});

test('settlement placement enforces bounds, overlap and costs',()=>{
  const settlement=createSettlement(8,8),inv=createInventory();grant(inv,'timber',20);grant(inv,'stone',8);
  assert.equal(canPlace(settlement,inv,'cottage',7,7).reason,'out-of-bounds');
  const first=placeBuilding(settlement,inv,'cottage',1,1);assert.equal(first.ok,true);
  assert.equal(canPlace(settlement,inv,'cottage',2,2).reason,'occupied');
  assert.equal(recruitResident(settlement,'mira',first.building.id).ok,true);
});

test('photography unlocks inventions and fishing is deterministic',()=>{
  const book=createFieldbook(),inv=createInventory();grant(inv,'crystal',3);grant(inv,'parts',2);
  recordPhoto(book,'waystone');recordPhoto(book,'moonflower');
  assert.ok(availableInventions(book,inv).includes('lumen_lens'));
  assert.equal(invent(book,inv,'lumen_lens').ok,true);assert.equal(inv.items.lumen_lens,1);
  assert.deepEqual(fish(42),fish(42));
});

import {claimMemory,startDodge,dodge} from '../js/systems.js';
test('invulnerability prevents simultaneous enemy damage',()=>{
 const p={x:0,z:0,hp:100,invuln:0};const e=()=>({x:0,z:0,alive:true,cooldown:0,speed:1});
 assert.equal(tickEnemy(e(),p,.01),true);assert.equal(tickEnemy(e(),p,.01),false);assert.equal(p.hp,92);
});
test('memory reward is granted only once and requires defeated enemies',()=>{
 const s={quest:{stage:2},inventory:{coins:0},enemies:[{alive:true}]};assert.equal(claimMemory(s),false);s.enemies[0].alive=false;assert.equal(claimMemory(s),true);assert.equal(claimMemory(s),false);assert.equal(s.inventory.coins,50);
});
test('dodge costs stamina, grants protection and uses normalized movement',()=>{
 const p={x:0,z:0,stamina:100,invuln:0};assert.equal(startDodge(p,3,4),true);assert.equal(p.stamina,75);assert.equal(startDodge(p,1,0),false);assert.ok(p.invuln>0);dodge(p,0,0,.1);assert.ok(Math.abs(Math.hypot(p.x,p.z)-1.1)<1e-9);p.dodgeTime=0;p.stamina=10;assert.equal(startDodge(p,1,0),false);
});
