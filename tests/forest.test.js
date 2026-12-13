import test from 'node:test';import assert from 'node:assert/strict';import {hydrateForest,forestAction,forestSites,forestTrees,constrainForest} from '../js/forest.js';
const state=()=>({forest:hydrateForest(),player:{},time:0,inventory:{coins:0,materials:{crystal:0}}});const go=(s,id)=>{s.player={...forestSites.find(x=>x.id===id)};return forestAction(s)};
test('forest resources replenish',()=>{const s=state();go(s,'timber');go(s,'timber');assert.equal(s.inventory.materials.timber,3);s.time=45;go(s,'timber');assert.equal(s.inventory.materials.timber,6)});
test('treasure requires both landmarks and is unique',()=>{const s=state();go(s,'chest');assert.equal(s.inventory.coins,0);go(s,'rune');go(s,'bloom');go(s,'chest');go(s,'chest');assert.equal(s.inventory.coins,60)});
test('forest persistence',()=>{const s=state();go(s,'rune');assert.equal(hydrateForest(JSON.parse(JSON.stringify(s.forest))).rune,true)});
test('trees avoid landmarks',()=>{assert.ok(forestTrees().every(t=>forestSites.every(s=>Math.hypot(s.x-t.x,s.z-t.z)>4)))});
test('forest boundaries and exit',()=>{const s=state();assert.equal(go(s,'exit'),'exit');const p={x:100,z:100};constrainForest(p,0,0);assert.ok(p.x<=34&&p.z<=36)});
