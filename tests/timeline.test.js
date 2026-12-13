import test from 'node:test';import assert from 'node:assert/strict';import {hydrateTimeline,timelineInteract,timelinePrompt,portal,historian,grove} from '../js/timeline.js';
const fresh=()=>({scene:'village',quest:{stage:3},player:{...portal},timeline:hydrateTimeline(),inventory:{coins:0,materials:{timber:0}}});
test('portal requires recovered memory',()=>{const s=fresh();s.quest.stage=2;assert.equal(timelineInteract(s),null)});
test('portal travels both directions',()=>{const s=fresh();timelineInteract(s);assert.equal(s.timeline.era,'past');s.player={...portal};timelineInteract(s);assert.equal(s.timeline.era,'present')});
test('planting requires historian',()=>{const s=fresh();s.timeline.era='past';s.player={...grove};timelineInteract(s);assert.equal(s.timeline.planted,false)});
test('historical action unlocks present reward once',()=>{const s=fresh();timelineInteract(s);s.player={...historian};timelineInteract(s);s.player={...grove};timelineInteract(s);assert.equal(s.timeline.planted,true);s.player={...portal};timelineInteract(s);s.player={...grove};timelineInteract(s);assert.equal(s.inventory.coins,75);assert.equal(s.inventory.materials.timber,8);assert.equal(timelineInteract(s),null)});
test('timeline survives JSON roundtrip',()=>{const t=hydrateTimeline({era:'past',met:true,planted:true});assert.deepEqual(hydrateTimeline(JSON.parse(JSON.stringify(t))),t)});
