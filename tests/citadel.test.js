import test from 'node:test';import assert from 'node:assert/strict';import {hydrateCitadel,canEnterCitadel,makeCitadel,bossPhase,tickArchitect,finishCitadel} from '../js/citadel.js';
test('gate requires restored grove',()=>{assert.equal(canEnterCitadel({scene:'village',timeline:{era:'present',rewarded:true}}),true);assert.equal(canEnterCitadel({scene:'village',timeline:{era:'past',rewarded:true}}),false)});
test('citadel has distinct enemies and boss',()=>{const c=makeCitadel(hydrateCitadel());assert.equal(c.enemies.at(-1).hp,240);assert.equal(c.enemies.at(-1).kind,'architect');});
test('defeated enemies persist',()=>assert.equal(makeCitadel(hydrateCitadel({defeated:[7]})).enemies.at(-1).alive,false));
test('boss phases change at thirds',()=>{assert.deepEqual([240,150,70].map(hp=>bossPhase({hp,maxHp:240})),[1,2,3]);});
test('boss respects invulnerability',()=>{const e={alive:true,hp:50,maxHp:240,x:0,z:0,cooldown:0};const p={x:1,z:0,hp:100,invuln:1};assert.equal(tickArchitect(e,p,.1),false);assert.equal(p.hp,100);});
test('ending reward is one time',()=>{const s={region:'citadel',citadel:hydrateCitadel(),enemies:[{alive:true}],inventory:{coins:0},quest:{stage:3}};assert.equal(finishCitadel(s),false);s.enemies[0].alive=false;assert.equal(finishCitadel(s),true);assert.equal(finishCitadel(s),false);assert.equal(s.inventory.coins,200);});
