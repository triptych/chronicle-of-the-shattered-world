import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fresh,hydrate} from '../js/state.js';
import {BASICS,TIPS,updateTutorial,note,textFor,progress,basicsActive} from '../js/tutorial.js';
import {getCamera,cameraBasis} from '../js/world.js';
import {PANELS,readingTime} from '../js/intro.js';
import {NARRATION,TALLOW} from '../js/audio.js';

test('every lesson and tip has text for keyboard, touch and gamepad players',()=>{
  for(const step of [...BASICS,...TIPS])for(const mode of ['keys','touch','pad']){
    const text=textFor(step,mode);
    assert.ok(text&&text.length>10,`${step.id} ${mode}`);
    if(mode==='touch')assert.doesNotMatch(text,/\bpress [A-Z]\b|\(([A-Z])\)/,`${step.id}: no keys named on touch`);
  }
});

test('the basic lessons are taught in order and finish with the shard hunt',()=>{
  const s=fresh(),t=s.tutorial;
  const hint=()=>updateTutorial(t,s,{}).hint?.id;
  assert.equal(hint(),'move');
  note(t,'walked',3);assert.equal(hint(),'move');
  note(t,'walked',3);assert.equal(hint(),'look');
  note(t,'dummy',3);assert.equal(hint(),'look','later lessons wait their turn');
  note(t,'turned',1.2);note(t,'ran',2);assert.equal(hint(),'heavy');
  note(t,'heavy');note(t,'dodge');assert.equal(hint(),'guard');
  note(t,'guard',.7);assert.equal(hint(),'shards');
  s.inventory.shards=1;
  const r=updateTutorial(t,s,{});
  assert.deepEqual(r.completed,['shards']);
  assert.equal(t.basicsDone,true);
  assert.deepEqual(progress(t),{done:8,total:8});
});

test('lessons only show in present-day Hearthvale, and skipping stops every hint',()=>{
  const s=fresh(),t=s.tutorial;
  s.scene='dungeon';assert.equal(basicsActive(t,s),false);
  s.scene='village';s.timeline.era='past';assert.equal(basicsActive(t,s),false);
  s.timeline.era='present';assert.equal(updateTutorial(t,s,{}).hint.id,'move');
  t.skipped=true;assert.equal(updateTutorial(t,s,{prompt:'Use'}).hint,null);
});

test('tips appear once when their moment arrives and clear when followed',()=>{
  const s=fresh(),t=s.tutorial;t.basicsDone=true;
  assert.equal(updateTutorial(t,s,{}).hint,null);
  assert.equal(updateTutorial(t,s,{prompt:'Restore'}).hint.id,'interact');
  note(t,'interact');
  assert.deepEqual(updateTutorial(t,s,{}).completed,['interact']);
  s.world.restored=true;
  assert.equal(updateTutorial(t,s,{sideQuests:2}).hint.id,'restored','earlier tips win');
  note(t,'build');updateTutorial(t,s,{});
  assert.equal(updateTutorial(t,s,{sideQuests:2}).hint.id,'quests');
  note(t,'questlog');updateTutorial(t,s,{});
  s.scene='dungeon';
  assert.equal(updateTutorial(t,s,{}).hint.id,'vault');
  note(t,'defended');
  assert.ok(updateTutorial(t,s,{}).completed.includes('vault'));
  assert.ok(!t.done.includes('heal'),'unseen tips stay available');
});

test('a tip already satisfied when its moment arrives is skipped silently',()=>{
  const s=fresh(),t=s.tutorial;t.basicsDone=true;s.world.restored=true;
  s.settlement.buildings.push({id:1,type:'cottage',x:0,z:0});
  assert.equal(updateTutorial(t,s,{}).hint,null);
  assert.ok(t.done.includes('restored'));
});

test('returning players skip the lessons but new and saved tutorials are kept',()=>{
  assert.equal(hydrate({time:300}).tutorial.basicsDone,true);
  assert.equal(fresh().tutorial.basicsDone,undefined);
  const saved=hydrate({time:300,tutorial:{done:['move'],skipped:false,counts:{walked:2}}}).tutorial;
  assert.deepEqual([saved.basicsDone,saved.done,saved.counts.walked],[undefined,['move'],2]);
});

test('camera-relative movement: forward walks away from the camera, right goes to screen right',()=>{
  for(const yaw of [0,.7,Math.PI/2,2.4,Math.PI,-1.1]){
    const s={player:{x:3,y:0,z:-2},camera:{yaw,pitch:.4,distance:10}};
    const {eye,target}=getCamera(s),{forward,right}=cameraBasis(yaw);
    const view=[target[0]-eye[0],target[2]-eye[2]],len=Math.hypot(...view);
    assert.ok(Math.abs(forward[0]-view[0]/len)<1e-9&&Math.abs(forward[1]-view[1]/len)<1e-9,`forward at yaw ${yaw}`);
    // Screen right is forward × up (y up): (-fz, fx) in x/z.
    assert.ok(Math.abs(right[0]+forward[1])<1e-9&&Math.abs(right[1]-forward[0])<1e-9,`right at yaw ${yaw}`);
  }
});

test('the intro and Tallow have their art and voice files',()=>{
  assert.equal(PANELS.length,5);
  for(const [i,p] of PANELS.entries()){
    assert.ok(fs.existsSync(`assets/art/${p.img}.webp`),p.img);
    assert.ok(fs.existsSync(`assets/audio/voice/intro_${i+1}.mp3`));
    assert.ok(readingTime(p.text)>=4&&readingTime(p.text)<=14);
  }
  for(const name of [...NARRATION,...TALLOW])assert.ok(fs.existsSync(`assets/audio/voice/${name}.mp3`),name);
  for(const step of [...BASICS,...TIPS])if(step.voice)assert.ok(TALLOW.includes(step.voice),step.voice);
  assert.ok(fs.existsSync('assets/art/portrait_tallow.webp'));
});
