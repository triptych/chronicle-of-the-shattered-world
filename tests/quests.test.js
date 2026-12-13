import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fresh,hydrate} from '../js/state.js';
import {QUESTS,updateQuests,trackedQuest,mainQuest,activeSide,questById,route,questTarget,rewardText,nextObjective,objectiveText} from '../js/quests.js';
import {restoreSettlement,claimMemory} from '../js/systems.js';
import {unlockSettlement,placeBuilding,recruitResident,buildingBounds} from '../js/settlement.js';
import {timelineInteract,portal,historian,grove} from '../js/timeline.js';
import {finishCitadel,makeCitadel,citadelGate} from '../js/citadel.js';
import {generateVault,populateVault} from '../js/dungeon.js';
import {forestAction,forestSites,forestGate} from '../js/forest.js';
import {photograph,subjects,buildInvention} from '../js/photography.js';
import {cast,plant,harvest,pond} from '../js/leisure.js';
import {converse} from '../js/social.js';
import {evolveWeapon,craft} from '../js/progression.js';

const at=(s,x,z)=>{s.player.x=x;s.player.z=z;};
const door=(s,id)=>{const r=s.settlement.residents.find(r=>r.id===id),b=s.settlement.buildings.find(b=>b.id===r.homeId),a=buildingBounds(b);return [a.x,a.z+a.d/2+.65];};
const log=s=>{const events=updateQuests(s);return events.map(e=>`${e.type}:${e.quest.id}`);};

test('every quest has a title, summary, objectives and, for side quests, a reward',()=>{
  const s=fresh();
  assert.equal(new Set(QUESTS.map(q=>q.id)).size,QUESTS.length);
  for(const q of QUESTS){
    assert.ok(q.title&&q.summary,q.id);
    assert.ok(q.objectives(s).length>0,q.id);
    if(q.kind==='side')assert.ok(rewardText(q),`${q.id} reward`);
    if(q.giver)assert.ok(fs.existsSync(`assets/art/portrait_${q.giver}.webp`),`${q.giver} portrait`);
  }
  assert.equal(QUESTS.filter(q=>q.kind==='main').length,5);
  assert.ok(QUESTS.filter(q=>q.kind==='side').length>=12);
});

test('a new journey starts on the first chapter with the shards as the objective',()=>{
  const s=fresh();
  assert.deepEqual(log(s),[]);
  assert.equal(trackedQuest(s).id,'light');
  assert.equal(objectiveText(nextObjective(s,trackedQuest(s))),'Find the memory shards (0/3)');
  const t=questTarget(s);
  assert.ok(t.here&&s.pickups.some(p=>p.x===t.x&&p.z===t.z),'the arrow points at a shard');
});

// Plays the whole game through the real systems and checks that every quest completes, and pays once.
test('every main and side quest can be completed through the game systems',()=>{
  const s=fresh(),inv=s.inventory;
  // Chapter 1-2: shards and the waystone.
  inv.shards=3;s.quest.stage=1;s.pickups.forEach(p=>p.taken=true);
  assert.deepEqual(log(s),['done:light']);
  assert.ok(restoreSettlement(s.world,inv));s.quest.stage=2;unlockSettlement(s);
  const opened=log(s);
  assert.ok(opened.includes('done:waystone'));
  for(const id of ['hearth','whisperwood','journal','angler'])assert.ok(opened.includes('new:'+id),id);
  // Hearth: build a cottage and invite Mira. Its reward arrives once.
  const coins=inv.coins;
  assert.ok(placeBuilding(s.settlement,inv,'cottage',0,0).ok);
  assert.ok(recruitResident(s.settlement,'mira',s.settlement.buildings[0].id).ok);
  assert.ok(log(s).includes('done:hearth'));
  assert.equal(inv.coins,coins+20);
  log(s);assert.equal(inv.coins,coins+20,'rewards are paid once');
  // Two more cottages, Tobin and Elowen; a garden and a workshop.
  inv.materials.timber+=40;inv.materials.stone+=10;inv.materials.ore+=4;inv.materials.parts+=2;inv.materials.fiber+=5;inv.materials.essence+=1;
  assert.ok(placeBuilding(s.settlement,inv,'cottage',3,0).ok);assert.ok(placeBuilding(s.settlement,inv,'cottage',6,0).ok);
  assert.ok(recruitResident(s.settlement,'tobin',s.settlement.buildings[1].id).ok);
  assert.ok(recruitResident(s.settlement,'elowen',s.settlement.buildings[2].id).ok);
  assert.ok(placeBuilding(s.settlement,inv,'garden',0,3).ok);
  assert.ok(placeBuilding(s.settlement,inv,'workshop',3,3).ok);
  const vill=log(s);
  assert.ok(vill.includes('done:village'),vill.join());
  // Stories: ask each resident about the old world.
  for(const id of ['mira','tobin','elowen']){at(s,...door(s,id));converse(s,id,'story');}
  assert.ok(log(s).includes('done:stories'));
  // Mira's Kitchen: grow sunroots in the garden and bring them to her.
  inv.coins+=10;assert.ok(plant(s,0,'sunroot'));s.time+=60;assert.ok(harvest(s,0));
  assert.equal(objectiveText(nextObjective(s,questById('mira'))),'Bring them to Mira');
  assert.deepEqual(questTarget(s,questById('mira')),{x:door(s,'mira')[0],z:door(s,'mira')[1],here:true});
  at(s,...door(s,'mira'));converse(s,'mira','help');
  // Tobin's compass and Elowen's crystals.
  inv.materials.parts=Math.max(inv.materials.parts,2);at(s,...door(s,'tobin'));converse(s,'tobin','help');
  inv.materials.crystal=Math.max(inv.materials.crystal,2);at(s,...door(s,'elowen'));converse(s,'elowen','help');
  const errands=log(s);
  for(const id of ['mira','tobin','elowen'])assert.ok(errands.includes('done:'+id),id);
  // Field journal: photograph four subjects; then invent a gadget in the workshop.
  for(const sub of subjects){at(s,sub.x,sub.z);assert.ok(photograph(s).ok);}
  assert.ok(log(s).includes('done:journal'));
  inv.materials.crystal+=3;inv.materials.parts+=2;at(s,0,4);
  assert.ok(buildInvention(s,'lumen_lens').ok);
  assert.ok(log(s).includes('done:workshop'));
  // Angler: three catches at the pond.
  at(s,pond.x,pond.z);for(let i=0;i<3;i++){s.time+=13;assert.ok(cast(s,()=>.1));}
  assert.ok(log(s).includes('done:angler'));
  // Whisperwood and its sealed treasure.
  s.scene='forest';
  for(const site of forestSites){at(s,site.x,site.z);s.forest.visited.push(site.id);if(site.id!=='exit')forestAction(s);}
  at(s,0,-30);forestAction(s);
  const forest=log(s);
  assert.ok(forest.includes('done:whisperwood')&&forest.includes('done:treasure'),forest.join());
  s.scene='village';
  // Chapter 3: the vault, every room and cache; then the blade and lumen bombs.
  const vault=generateVault(173),pop=populateVault(vault,{});
  pop.enemies.forEach(e=>e.alive=false);pop.pickups.forEach(p=>p.taken=true);
  Object.assign(s,{scene:'dungeon',region:'vault',vault,...pop});s.vaultProgress.visited=vault.rooms.map(r=>r.id);
  assert.ok(claimMemory(s));
  s.inventory.weapons[0].xp=80;inv.materials.crystal+=2;inv.materials.essence+=1;
  const vaultEvents=log(s);
  assert.ok(vaultEvents.includes('done:vault')&&vaultEvents.includes('done:sweep'),vaultEvents.join());
  assert.ok(vaultEvents.includes('new:blade')&&vaultEvents.includes('new:lumen'));
  assert.ok(evolveWeapon(inv,0,'gale_sabre').ok);
  inv.materials.crystal+=2;inv.materials.parts+=1;assert.ok(craft(inv,'lumen_bomb').ok);
  s.quests.counts.bombHits=1; // main.js counts a bomb that hits a guardian
  const combat=log(s);
  assert.ok(combat.includes('done:blade')&&combat.includes('done:lumen'),combat.join());
  // Chapter 4: the past; chapter 5: the citadel.
  Object.assign(s,{scene:'village',enemies:[],pickups:[]});
  at(s,portal.x,portal.z);timelineInteract(s);at(s,historian.x,historian.z);timelineInteract(s);
  at(s,grove.x,grove.z);timelineInteract(s);at(s,portal.x,portal.z);timelineInteract(s);at(s,grove.x,grove.z);timelineInteract(s);
  assert.ok(log(s).includes('done:echoes'));
  const cit=makeCitadel(s.citadel);cit.enemies.forEach(e=>e.alive=false);
  Object.assign(s,{scene:'dungeon',region:'citadel',...cit});
  assert.ok(finishCitadel(s));
  assert.deepEqual(log(s),['done:sky']);
  assert.equal(mainQuest(s),null);
  assert.deepEqual(activeSide(s),[]);
  assert.equal(Object.keys(s.quests.done).length,QUESTS.length,'every quest is complete');
});

test('the arrow routes through the right gate or exit when the objective is elsewhere',()=>{
  const s=fresh();s.world.restored=true;s.quest.stage=2;log(s);
  assert.deepEqual(questTarget(s),{x:0,z:-27,label:'Memory Vault'});
  s.quests.tracked='whisperwood';
  assert.equal(trackedQuest(s).id,'whisperwood');
  assert.deepEqual(questTarget(s),{...forestGate,label:'Whisperwood gate'});
  s.timeline.era='past';
  assert.deepEqual(questTarget(s),{...portal,label:'The waystone'});
  s.timeline.era='present';s.scene='forest';
  assert.ok(questTarget(s).here,'inside the forest the arrow points at a landmark');
  const vault=generateVault(173);
  Object.assign(s,{scene:'dungeon',region:'vault',vault,...populateVault(vault,{})});
  assert.deepEqual(route(s,{scene:'village',x:5,z:5}),{x:vault.entry.x,z:vault.entry.z,label:'Return to Hearthvale'});
  s.quests.tracked=null;
  const e=s.enemies[0];at(s,e.x,e.z+1);
  assert.deepEqual(questTarget(s),{x:e.x,z:e.z,here:true});
  assert.deepEqual(route({scene:'village',timeline:{era:'present'}},{scene:'dungeon',region:'citadel',x:0,z:4}),{...citadelGate,label:'Citadel gate'});
});

test('a tracked side quest falls back to the main story once it is done',()=>{
  const s=fresh();s.world.restored=true;s.quest.stage=2;log(s);
  s.quests.tracked='angler';assert.equal(trackedQuest(s).id,'angler');
  s.leisure.catchCount=3;assert.ok(log(s).includes('done:angler'));
  assert.equal(s.quests.tracked,null);assert.equal(trackedQuest(s).id,'vault');
});

test('older saves are brought up to date without paying main-story rewards twice',()=>{
  const s=hydrate({time:500,world:{restored:true,villageLevel:1},quest:{stage:3},inventory:{coins:100},leisure:{catchCount:5}});
  const events=log(s);
  for(const id of ['light','waystone','vault','angler'])assert.ok(events.includes('done:'+id),id);
  assert.equal(s.inventory.coins,120,'only the side quest pays');
  assert.equal(trackedQuest(s).id,'echoes');
  assert.equal(s.tutorial.basicsDone,true,'returning players skip the basic lessons');
});
