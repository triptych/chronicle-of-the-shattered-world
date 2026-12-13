import test from 'node:test';import assert from 'node:assert/strict';import {strike,defend,telegraph,targetEnemy} from '../js/combat.js';
const player=()=>({x:0,z:0,hp:100,stamina:100});const enemy=()=>({x:1,z:0,hp:200,alive:true,speed:1});
test('combo escalates and resets',()=>{let p=player(),e=enemy();assert.equal(strike(p,[e],'blade',20,0).damage,20);assert.equal(strike(p,[e],'blade',20,.5).damage,23);assert.equal(strike(p,[e],'blade',20,1).damage,28);assert.equal(strike(p,[e],'blade',20,3).combo,1)});
test('heavy costs stamina',()=>{let p=player();assert.equal(strike(p,[enemy()],'blade',20,0,true).damage,36);assert.equal(p.stamina,75);p.stamina=0;assert.equal(strike(p,[enemy()],'blade',20,1,true).kind,'exhausted')});
test('parry and block',()=>{let p=player();p.blocking=true;p.guardAge=.1;assert.equal(defend(p,12),'parry');assert.equal(p.hp,100);p.guardAge=.4;assert.equal(defend(p,12),'block');assert.equal(p.hp,97)});
test('telegraph permits escape',()=>{let p=player(),e=enemy();assert.equal(telegraph(e,p,.1),'warning');p.x=5;assert.equal(telegraph(e,p,.6),'miss');assert.equal(p.hp,100)});
test('target ignores dead enemies',()=>{let e=enemy();assert.equal(targetEnemy(player(),[{...e,alive:false},e]),e)});
test('elemental resistance',()=>{let e=enemy();e.kind='wisp';assert.equal(strike(player(),[e],'gale_sabre',20,0).damage,15)});
