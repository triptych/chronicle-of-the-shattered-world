// New-game state and save hydration, shared by the game (main.js) and the tests.
import {hydrateSocial} from './social.js';
import {hydrateForest} from './forest.js';
import {hydrateCitadel} from './citadel.js';
import {hydrateLeisure} from './leisure.js';
import {hydrateTimeline} from './timeline.js';
import {hydrateFieldbook} from './photography.js';
import {hydrateSettlement} from './settlement.js';
import {hydrateInventory} from './progression.js';
import {hydrateQuests} from './quests.js';
import {hydrateTutorial} from './tutorial.js';
export const fresh=()=>({scene:'village',region:'vault',social:hydrateSocial(),forest:hydrateForest(),citadel:hydrateCitadel(),player:{x:0,y:0,z:4,hp:100,maxHp:100,attack:28,stamina:100,invuln:0,dodgeTime:0},camera:{yaw:0,pitch:.1,distance:10},world:{restored:false,villageLevel:0},quest:{stage:0},inventory:hydrateInventory(),enemies:[],pickups:[{id:0,x:-12,z:2,taken:false},{id:1,x:11,z:-10,taken:false},{id:2,x:16,z:12,taken:false}],dungeonRooms:[],vaultProgress:{defeated:[],taken:[],visited:[]},settlement:hydrateSettlement(),fieldbook:hydrateFieldbook(),timeline:hydrateTimeline(),leisure:hydrateLeisure(),quests:hydrateQuests(),tutorial:hydrateTutorial(),time:0});
export function hydrate(s){const n=fresh();return {...n,...s,scene:'village',region:'vault',social:hydrateSocial(s.social),forest:hydrateForest(s.forest),citadel:hydrateCitadel(s.citadel),player:{...n.player,...s.player,dodgeTime:0,invuln:0,motionSpeed:0,swingTime:0,hurtTime:0,...(s.scene!=='village'?{x:0,z:4}:{})},world:{...n.world,...s.world},quest:{...n.quest,...s.quest},inventory:hydrateInventory(s.inventory),camera:{...n.camera,...s.camera},enemies:[],pickups:s.scene==='village'?(s.pickups||n.pickups):s.pickups||n.pickups.map(p=>({...p,taken:!!s.world?.restored})),dungeonRooms:[],settlement:hydrateSettlement(s.settlement),fieldbook:hydrateFieldbook(s.fieldbook),timeline:hydrateTimeline(s.timeline),leisure:hydrateLeisure(s.leisure),quests:hydrateQuests(s.quests),tutorial:hydrateTutorial(s.tutorial,!s.tutorial&&(s.time||0)>0),time:s.time||0}}
