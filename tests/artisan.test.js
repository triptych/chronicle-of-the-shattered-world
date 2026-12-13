import test from 'node:test';import assert from 'node:assert/strict';import {fishingScore,berryMeal,eatTart} from '../js/artisan.js';
test('fishing timing window',()=>{assert.equal(fishingScore(900),true);assert.equal(fishingScore(1501),false);});
test('tart crafting and consumption',()=>{const s={scene:'village',timeline:{era:'present'},world:{restored:true},inventory:{items:{moonberry:2},materials:{}},player:{hp:20,maxHp:100}};assert.ok(berryMeal(s));assert.ok(eatTart(s));assert.equal(s.player.hp,85);assert.equal(berryMeal(s),false);});
