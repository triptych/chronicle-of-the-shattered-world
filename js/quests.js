// Quests: the main story and side quests, described as data over the game state.
// Each quest reads its objectives from state the other systems already keep (shards, timeline, settlement,
// forest, fieldbook...), so quest progress can never drift from what the player has actually done.
// `updateQuests` unlocks and completes quests and pays side-quest rewards; main-story rewards are paid
// by the systems that already granted them (restoreSettlement, claimMemory, timeline, finishCitadel).
import {forestGate,forestSites} from './forest.js';
import {citadelGate} from './citadel.js';
import {portal,historian,grove} from './timeline.js';
import {pond} from './leisure.js';
import {subjects} from './photography.js';
import {buildingBounds} from './settlement.js';
import {INVENTIONS,MATERIALS,WEAPONS} from './data/content.js';
import {grant} from './progression.js';

export const WAYSTONE={x:0,z:17},VAULT_DOOR={x:0,z:-27},FOREST_EXIT={x:0,z:30};
const VAULT_ROOMS=8,GUARDIANS=7,LANDMARKS=forestSites.filter(s=>s.id!=='exit');

export const hydrateQuests=(saved={})=>({done:{},seen:{},tracked:null,counts:{},...saved,done:{...saved?.done},seen:{...saved?.seen},counts:{...saved?.counts}});

// Objective helpers: a counted goal or a yes/no goal.
const count=(text,have,need)=>({text,have:Math.min(have,need),need,done:have>=need});
const check=(text,done)=>({text,done:!!done});

const village=(x,z,era='present')=>({scene:'village',era,x,z});
const inVault=s=>s.scene==='dungeon'&&s.region==='vault';
const inCitadel=s=>s.scene==='dungeon'&&s.region==='citadel';
const near=(s,list)=>list.map(t=>({...t,d:Math.hypot(t.x-s.player.x,t.z-s.player.z)})).sort((a,b)=>a.d-b.d)[0]||null;
const home=(s,id)=>{const r=s.settlement.residents.find(r=>r.id===id),b=r&&s.settlement.buildings.find(b=>b.id===r.homeId);if(!b)return null;const a=buildingBounds(b);return village(a.x,a.z+a.d/2+.65);};
const hasResident=(s,id)=>s.settlement.residents.some(r=>r.id===id);
const built=(s,type)=>s.settlement.buildings.filter(b=>b.type===type).length;
const vaultDefeated=s=>inVault(s)?s.enemies.filter(e=>!e.alive).length:(s.vaultProgress?.defeated?.length||0);
const vaultTaken=s=>inVault(s)?s.pickups.filter(p=>p.taken).length:(s.vaultProgress?.taken?.length||0);
const citadelDefeated=s=>inCitadel(s)?s.enemies.filter(e=>!e.alive).length:(s.citadel?.defeated?.length||0);
const vaultEntered=s=>inVault(s)||(s.vaultProgress?.visited?.length||0)>0||s.quest.stage>=3;
// The nearest living guardian in a dungeon, else the dungeon's goal.
const dungeonTarget=s=>{const e=near(s,s.enemies.filter(e=>e.alive));return e?{scene:'dungeon',region:s.region,x:e.x,z:e.z}:{scene:'dungeon',region:s.region,...s.vault.goal};};

export const QUESTS=[
  // ---- Main story -------------------------------------------------------------------------------------
  {id:'light',kind:'main',title:'A Light in the Ruins',
    summary:'Three memory shards fell around Hearthvale when the sky broke. Find them before the village forgets itself completely.',
    unlock:()=>true,
    objectives:s=>[count('Find the memory shards',s.quest.stage>=1||s.world.restored?3:s.inventory.shards,3)],
    target:s=>{const list=(s.scene==='village'?s.pickups:s.villagePickups||s.pickups).filter(p=>!p.taken);const p=s.scene==='village'?near(s,list):list[0];return p?village(p.x,p.z):null;}},
  {id:'waystone',kind:'main',title:'Restore the Waystone',
    summary:'The shards hum in your pack. The old waystone in the square should know what to do with them.',
    unlock:s=>s.quest.stage>=1||s.world.restored,
    objectives:s=>[check('Bring the shards to the waystone',s.world.restored)],
    target:()=>village(WAYSTONE.x,WAYSTONE.z)},
  {id:'vault',kind:'main',title:'A Door Beneath the Hill',
    summary:'Restoring the waystone woke something under the hill. The Memory Vault may remember what broke the sky.',
    unlock:s=>s.world.restored,
    objectives:s=>[check('Enter the Memory Vault',vaultEntered(s)),count('Defeat the vault guardians',s.quest.stage>=3?GUARDIANS:vaultDefeated(s),GUARDIANS),check("Recover the memory at the vault's heart",s.quest.stage>=3)],
    target:s=>inVault(s)?dungeonTarget(s):{scene:'dungeon',region:'vault',x:0,z:4}},
  {id:'echoes',kind:'main',title:'Echoes of Yesterday',
    summary:'The recovered memory points back in time. Step through the waystone into Hearthvale as it was a century ago.',
    unlock:s=>s.quest.stage>=3,
    objectives:s=>{const t=s.timeline;return [check('Travel to the past and meet Aster',t.met),check('Plant the memory seed in the western grove',t.planted),check('Return to the present and harvest the grove',t.rewarded)];},
    target:s=>{const t=s.timeline;if(!t.met)return village(historian.x,historian.z,'past');if(!t.planted)return village(grove.x,grove.z,'past');return village(grove.x,grove.z,'present');}},
  {id:'sky',kind:'main',title:'The Shattered Sky',
    summary:'With the grove restored, the Clockwork Citadel has opened east of the waystone. Its Architect holds the sky heart.',
    unlock:s=>s.timeline.rewarded,
    objectives:s=>[check('Enter the Clockwork Citadel',inCitadel(s)||(s.citadel?.visited?.length||0)>0||s.citadel.completed),count('Defeat the Citadel guardians',s.citadel.completed?GUARDIANS:citadelDefeated(s),GUARDIANS),check('Restore the sky heart',s.citadel.completed)],
    target:s=>inCitadel(s)?dungeonTarget(s):{scene:'dungeon',region:'citadel',x:0,z:4}},

  // ---- Side quests ------------------------------------------------------------------------------------
  {id:'hearth',kind:'side',giver:'tallow',title:'A Hearth for Someone',
    summary:'Tallow says a village needs neighbours. Use the building supplies to raise a cottage, then invite someone to live in it.',
    unlock:s=>s.world.restored,
    objectives:s=>[count('Build a Hearth Cottage',built(s,'cottage'),1),count('Invite a resident to move in',s.settlement.residents.length,1)],
    reward:{coins:20,timber:4},menu:'build'},
  {id:'whisperwood',kind:'side',giver:'tallow',title:'Into the Whisperwood',
    summary:'An old trail leaves Hearthvale through the west gate. Explore the forest and visit each of its landmarks.',
    unlock:s=>s.world.restored,
    objectives:s=>[check('Enter Whisperwood Forest',s.forest.visited.length>0),count('Visit the forest landmarks',LANDMARKS.filter(l=>s.forest.visited.includes(l.id)).length,LANDMARKS.length)],
    target:s=>{if(s.scene!=='forest')return {scene:'forest',...FOREST_EXIT};const l=near(s,LANDMARKS.filter(l=>!s.forest.visited.includes(l.id)));return l&&{scene:'forest',x:l.x,z:l.z};},
    reward:{coins:30,stone:4}},
  {id:'treasure',kind:'side',giver:'tallow',title:'The Sealed Treasure',
    summary:'A chest in the north of Whisperwood is sealed by two sleeping landmarks. Wake them both, then open it.',
    unlock:s=>s.forest.visited.some(id=>['rune','bloom','chest'].includes(id)),
    objectives:s=>[check('Awaken the Ancient Rune',s.forest.rune),check('Awaken the Star Bloom',s.forest.bloom),check('Open the sealed chest',s.forest.treasure)],
    target:s=>{const f=s.forest,id=!f.rune?'rune':!f.bloom?'bloom':'chest',l=forestSites.find(l=>l.id===id);return {scene:'forest',x:l.x,z:l.z};},
    rewardText:'60 crowns and 3 Memory Crystal from the chest'},
  {id:'blade',kind:'side',giver:'tallow',title:'The Living Blade',
    summary:'Your blade grows with every guardian it defeats. Once it has enough experience, evolve it from the Inventory.',
    unlock:s=>s.inventory.weapons.some(w=>w.xp>0||WEAPONS[w.id].level>1),
    objectives:s=>[check('Evolve your blade in the Inventory',s.inventory.weapons.some(w=>WEAPONS[w.id].level>1))],
    reward:{coins:25,essence:1},menu:'inventory'},
  {id:'lumen',kind:'side',giver:'tallow',title:'Light in the Dark',
    summary:'Memory Crystals and Clockwork Parts make lumen bombs: a flash that stuns every guardian nearby. Craft some and try one out.',
    unlock:vaultEntered,
    objectives:s=>{const c=s.quests?.counts||{};return [check('Craft lumen bombs in the Inventory',(s.inventory.items.lumen_bomb||0)>0||c.bombHits>0),count('Stun a guardian with a lumen bomb',c.bombHits||0,1)];},
    reward:{parts:2,crystal:1},menu:'inventory'},
  {id:'sweep',kind:'side',giver:'tallow',title:'Every Corner Remembered',
    summary:'Each vault room holds a guardian cache. Explore the whole Memory Vault and recover them all.',
    unlock:vaultEntered,
    objectives:s=>[count('Explore every vault room',s.vaultProgress?.visited?.length||0,VAULT_ROOMS),count('Recover guardian caches',vaultTaken(s),GUARDIANS)],
    target:s=>{if(!inVault(s))return {scene:'dungeon',region:'vault',x:0,z:4};const c=near(s,s.pickups.filter(p=>!p.taken));if(c)return {scene:'dungeon',region:'vault',x:c.x,z:c.z};const r=near(s,s.vault.rooms.filter(r=>!s.vaultProgress.visited.includes(r.id)));return r&&{scene:'dungeon',region:'vault',x:r.x,z:r.z};},
    reward:{coins:40,ore:2}},
  {id:'journal',kind:'side',giver:'tallow',title:'Field Journal',
    summary:'Old things hold inspiration. Photograph four different subjects for your Journal: the windmill, the brass bird, the moonflower, the waystone...',
    unlock:s=>s.world.restored,
    objectives:s=>[count('Photograph different subjects',s.fieldbook.photos.length,4)],
    target:s=>{if(s.scene!=='village'||s.timeline.era!=='present')return null;const t=near(s,subjects.filter(t=>!s.fieldbook.photos.some(p=>p.id===t.id)));return t&&village(t.x,t.z);},
    reward:{coins:30,crystal:1},menu:'journal'},
  {id:'angler',kind:'side',giver:'tallow',title:"Something's Biting",
    summary:'Silverfin Pond, east of the waystone, is full of fish again. Cast a line from the Leisure menu.',
    unlock:s=>s.world.restored,
    objectives:s=>[count('Catch fish at Silverfin Pond',s.leisure.catchCount,3)],
    target:s=>Math.hypot(s.player.x-pond.x,s.player.z-pond.z)>5?village(pond.x,pond.z):null,
    reward:{coins:20,sunroot_broth:1},menu:'leisure'},
  {id:'mira',kind:'side',giver:'mira',title:"Mira's Kitchen",
    summary:'Mira wants Sunroots for the village kitchen. They grow in a Memory Garden once she has moved in.',
    unlock:s=>hasResident(s,'mira'),
    objectives:s=>{const done=s.social.completed.mira;return [check('Build a Memory Garden',built(s,'garden')||done),count('Grow Sunroots in the garden',done?2:s.inventory.items.sunroot||0,2),check('Bring them to Mira',done)];},
    target:s=>(s.inventory.items.sunroot||0)>=2?home(s,'mira'):null,
    rewardText:'30 crowns and 1 Echo Essence from Mira'},
  {id:'tobin',kind:'side',giver:'tobin',title:'The Wind Compass',
    summary:"Tobin is repairing his grandfather's compass, a machine that once listened to the wind. He needs Clockwork Parts.",
    unlock:s=>hasResident(s,'tobin'),
    objectives:s=>{const done=s.social.completed.tobin;return [count('Gather Clockwork Parts',done?2:s.inventory.materials.parts,2),check('Bring them to Tobin',done)];},
    target:s=>s.inventory.materials.parts>=2?home(s,'tobin'):null,
    rewardText:'30 crowns and 1 Echo Essence from Tobin'},
  {id:'elowen',kind:'side',giver:'elowen',title:'Pages of Crystal',
    summary:'Elowen keeps memories that nobody else remembers. She needs Memory Crystals to store them in the archive.',
    unlock:s=>hasResident(s,'elowen'),
    objectives:s=>{const done=s.social.completed.elowen;return [count('Gather Memory Crystals',done?2:s.inventory.materials.crystal,2),check('Bring them to Elowen',done)];},
    target:s=>s.inventory.materials.crystal>=2?home(s,'elowen'):null,
    rewardText:'30 crowns and 1 Echo Essence from Elowen'},
  {id:'stories',kind:'side',giver:'elowen',title:'Stories of the Old World',
    summary:'Everyone in Hearthvale remembers a piece of the world before the Shattering. Ask each resident about it.',
    unlock:s=>s.settlement.residents.length>0,
    objectives:s=>[count('Hear the old stories from Mira, Tobin and Elowen',s.social.lore.length,3)],
    target:s=>{for(const r of s.settlement.residents)if(!s.social.lore.includes(r.id))return home(s,r.id);return null;},
    reward:{coins:40,essence:2}},
  {id:'workshop',kind:'side',giver:'tobin',title:"Tobin's Workshop",
    summary:'With a workshop, Tobin can turn your photographs into inventions. Build one, then invent your first gadget in the Journal.',
    unlock:s=>hasResident(s,'tobin'),
    objectives:s=>[check('Build a Tinker Workshop',built(s,'workshop')),check('Invent a gadget in the Journal',Object.keys(INVENTIONS).some(id=>s.inventory.items[id]))],
    reward:{coins:20,parts:2},menu:'journal'},
  {id:'village',kind:'side',giver:'mira',title:'A Full Village',
    summary:'Hearthvale is waking up. Welcome all three residents home and make the village beautiful enough to raise its appeal.',
    unlock:s=>s.settlement.residents.length>0,
    objectives:s=>[count('Welcome residents',s.settlement.residents.length,3),count('Raise the village appeal level',s.settlement.level,2)],
    reward:{coins:60,crystal:2},menu:'build'},
];
const byId=Object.fromEntries(QUESTS.map(q=>[q.id,q]));
export const questById=id=>byId[id];
export const isComplete=(s,q)=>q.objectives(s).every(o=>o.done);

const label=id=>MATERIALS[id]?.name||id.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());
export function rewardText(q){if(q.rewardText)return q.rewardText;if(!q.reward)return '';return Object.entries(q.reward).map(([id,n])=>id==='coins'?`${n} crowns`:`${n} ${label(id)}`).join(', ');}
function pay(s,reward){for(const [id,n] of Object.entries(reward||{}))if(id==='coins')s.inventory.coins+=n;else grant(s.inventory,id,n);}

// Unlock and complete quests. Returns events [{type:'new'|'done', quest}] for toasts.
export function updateQuests(s){
  const log=s.quests,events=[];
  for(const q of QUESTS){
    if(log.done[q.id])continue;
    if(!log.seen[q.id]){if(!q.unlock(s))continue;log.seen[q.id]=true;if(q.kind==='side'&&!isComplete(s,q))events.push({type:'new',quest:q});}
    if(isComplete(s,q)){log.done[q.id]=true;if(q.kind==='side')pay(s,q.reward);if(log.tracked===q.id)log.tracked=null;events.push({type:'done',quest:q});}
  }
  return events;
}
export const mainQuest=s=>QUESTS.find(q=>q.kind==='main'&&!s.quests.done[q.id])||null;
export const activeSide=s=>QUESTS.filter(q=>q.kind==='side'&&s.quests.seen[q.id]&&!s.quests.done[q.id]);
export const completed=s=>QUESTS.filter(q=>s.quests.done[q.id]);
// The quest shown on the HUD: the one the player chose to track, else the main story.
export function trackedQuest(s){const t=s.quests.tracked&&byId[s.quests.tracked];return t&&!s.quests.done[t.id]&&s.quests.seen[t.id]?t:mainQuest(s);}
export const nextObjective=(s,q)=>q.objectives(s).find(o=>!o.done)||null;
export const objectiveText=o=>o?o.text+(o.need>1?` (${o.have}/${o.need})`:''):'';

// Where the player should walk next for a quest target, given the scene they are in:
// the target itself when it is here, otherwise the exit or gate that leads toward it.
export function route(s,t){
  if(!t)return null;
  const era=s.timeline?.era||'present';
  if(s.scene==='dungeon'){if(t.scene==='dungeon'&&t.region===s.region)return {x:t.x,z:t.z,here:true};return {x:s.vault.entry.x,z:s.vault.entry.z,label:'Return to Hearthvale'};}
  if(s.scene==='forest'){if(t.scene==='forest')return {x:t.x,z:t.z,here:true};return {...FOREST_EXIT,label:'Hearthvale trail'};}
  const want=t.scene==='village'?(t.era||'present'):'present';
  if(want!==era)return {...portal,label:'The waystone'};
  if(t.scene==='forest')return {...forestGate,label:'Whisperwood gate'};
  if(t.scene==='dungeon')return t.region==='citadel'?{...citadelGate,label:'Citadel gate'}:{...VAULT_DOOR,label:'Memory Vault'};
  return {x:t.x,z:t.z,here:true};
}
export function questTarget(s,q=trackedQuest(s)){return q?.target?route(s,q.target(s)):null;}
