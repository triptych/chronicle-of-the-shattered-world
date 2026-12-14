import test from 'node:test';import assert from 'node:assert/strict';import {trackMotion,pose,humanoid,creature,modelTransform} from '../js/characters.js';import {MeshBuilder,STRIDE} from '../js/mesh.js';
test('motion tracks actual displacement and facing',()=>{const a={x:1,z:0};trackMotion(a,0,0,.25);assert.equal(a.motionSpeed,4);assert.equal(a.facing,-Math.PI/2);trackMotion(a,1,0,.25);assert.equal(a.motionSpeed,0);});
test('idle, walk, swing and dodge poses differ',()=>{assert.equal(pose({},0).leg,0);assert.notEqual(pose({motionSpeed:4,stride:1},0).leg,0);assert.ok(pose({swingTime:.33,swingDuration:.42},0).slash>2);assert.ok(pose({dodgeTime:.1},0).crouch>0);});
test('all character variants produce finite vertex data',()=>{for(const kind of ['sentinel','architect','wisp','slime']){const m=new MeshBuilder();creature(m,{x:4,z:2,kind},1);assert.ok(m.count>0);assert.equal(m.data.length,m.count*STRIDE);assert.ok(m.data.every(Number.isFinite));}});
test('hero geometry changes with swing',()=>{const a=new MeshBuilder(),b=new MeshBuilder();humanoid(a,{x:0,z:0},0,{sword:true});humanoid(b,{x:0,z:0,swingTime:.21},0,{sword:true});assert.notDeepEqual(a.data,b.data);});
test('model transform rotates normals and translates vertices',()=>{const m=new MeshBuilder();m.tri([0,0,0],[1,0,0],[0,1,0],[1,1,1]);modelTransform(m,0,2,3,Math.PI/2);assert.equal(m.data[0],2);assert.equal(m.data[2],3);assert.ok(Math.abs(m.data[7]-1)<1e-9);});

test('a sword swing winds up overhead, then chops down in front, for light and heavy attacks', async () => {
  const {swingArc, SWING} = await import('../js/characters.js');
  for (const d of [.42, .8]) {
    const at = u => swingArc({swingTime: d * (1 - u), swingDuration: d});
    assert.equal(at(0), 0);
    assert.ok(at(.12) > 1.5, 'arm rises first');
    assert.ok(Math.abs(at(SWING.windup) - SWING.top) < .05, 'peak overhead at the end of the wind-up');
    // The strike: angle falls monotonically and fast from overhead to below rest.
    let last = Infinity;
    for (let u = SWING.windup; u <= SWING.strike; u += .02) { assert.ok(at(u) <= last + 1e-9); last = at(u); }
    assert.ok(at(SWING.strike) < 0, 'blade follows through below rest');
    assert.ok(Math.abs(at(.999)) < .01 && swingArc({swingTime: 0, swingDuration: d}) === 0, 'recovers to rest');
  }
});
