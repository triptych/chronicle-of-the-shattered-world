// Audio: ElevenLabs-generated music loops, sound effects and voiced lines from assets/audio/.
// The original synthesized chimes and motifs remain as a fallback while files load or if they fail.
let ctx,master,buses,enabled=false,level=.7,musicName='',musicNode=null,voiceNode=null;
const base=new URL('../assets/audio/',import.meta.url);
export const SFX=['swing','hit','heavy','telegraph','hurt','dodge','parry','block','enemydeath','bomb','death','pickup','portal','click','evolve','splash','build','quest'];
export const TRACKS=['hearthvale','past','forest','vault','citadel'];
export const NARRATION=['intro_1','intro_2','intro_3','intro_4','intro_5'],TALLOW=['tallow_hello','tallow_shards','tallow_vault','tallow_restored'];
const buffers=new Map(),failed=new Set();
function load(path){if(!buffers.has(path))buffers.set(path,fetch(new URL(path,base)).then(r=>{if(!r.ok)throw new Error(`${r.status} ${path}`);return r.arrayBuffer();}).then(b=>ctx.decodeAudioData(b)).catch(e=>{failed.add(path);console.warn('Audio unavailable:',path,e.message);return null;}));return buffers.get(path);}
const bus=(value,to)=>{const g=ctx.createGain();g.gain.value=value;g.connect(to);return g;};
function setup(){ctx=new AudioContext();master=bus(level,ctx.destination);buses={music:bus(.42,master),sfx:bus(.8,master),voice:bus(1,master),synth:bus(.1,master)};SFX.forEach(n=>load(`sfx/${n}.mp3`));}
// Must run from a user gesture (the Start button) so the browser lets sound play.
export function enableAudio(){try{if(!ctx)setup();enabled=true;ctx.resume().catch(()=>{});return true;}catch{return false;}}
export function toggleAudio(){if(enabled){enabled=false;ctx?.suspend().catch(()=>{});return false;}return enableAudio();}
export const audioEnabled=()=>enabled;
export function volume(v){level=Math.max(0,Math.min(1,Number(v)||0));if(master)master.gain.value=level;}
export function chime(notes=[392,523,659]){if(!enabled||!ctx)return;notes.forEach((hz,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.11;o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.4,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g);g.connect(buses.synth);o.start(t);o.stop(t+.36);});}
// One-shot sound effect; `vary` randomises pitch slightly so repeated swings do not sound identical.
export function sfx(name,{gain=1,rate=1,vary=0}={}){if(!enabled||!ctx)return;load(`sfx/${name}.mp3`).then(buf=>{if(!enabled)return;if(!buf){chime([440,550]);return;}const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf;s.playbackRate.value=rate*(1+(Math.random()*2-1)*vary);g.gain.value=gain;s.connect(g);g.connect(buses.sfx);s.start();});}
// Looping score per area with a two-second crossfade.
export function music(track){if(!enabled||!ctx||track===musicName)return;musicName=track;load(`music/${track}.mp3`).then(buf=>{if(!buf||musicName!==track)return;const now=ctx.currentTime,old=musicNode;if(old){old.gain.gain.setTargetAtTime(0,now,.6);old.source.stop(now+3);}const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buf;source.loop=true;gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(1,now+2);source.connect(gain);gain.connect(buses.music);source.start();musicNode={source,gain};});}
export function trackFor(state){return state.scene==='dungeon'?(state.region==='citadel'?'citadel':'vault'):state.scene==='forest'?'forest':state.timeline?.era==='past'?'past':'hearthvale';}
// Voiced dialogue; music ducks underneath and only one line plays at a time.
// Resolves true when the line finishes, false when it cannot play or another line replaces it.
export function voice(name){if(!name||!enabled||!ctx)return Promise.resolve(false);return load(`voice/${name}.mp3`).then(buf=>new Promise(done=>{if(!buf||!enabled)return done(false);stopVoice();const s=ctx.createBufferSource();s.buffer=buf;s.connect(buses.voice);const now=ctx.currentTime;buses.music.gain.setTargetAtTime(.14,now,.08);s.onended=()=>{if(voiceNode===s){voiceNode=null;buses.music.gain.setTargetAtTime(.42,ctx.currentTime,.4);done(true);}else done(false);};voiceNode=s;s.start();}));}
export function stopVoice(){const s=voiceNode;if(!s)return;voiceNode=null;try{s.stop();}catch{}buses.music.gain.setTargetAtTime(.42,ctx.currentTime,.4);}
// Original synthesized motifs: played only when an area's music file could not be loaded.
const motifs={hearthvale:[261.63,329.63,392,440],past:[261.63,329.63,392,440],forest:[220,261.63,329.63,392],vault:[130.81,155.56,196,233.08],citadel:[130.81,155.56,196,233.08]};
let nextNote=0,noteIndex=0;
export function ambient(track){if(!enabled||!ctx||ctx.state!=='running')return;music(track);if(!failed.has(`music/${track}.mp3`)||ctx.currentTime<nextNote)return;nextNote=ctx.currentTime+1.8;const notes=motifs[track]||motifs.hearthvale;const hz=notes[noteIndex++%notes.length];const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.13,t+.25);g.gain.exponentialRampToValueAtTime(.001,t+1.7);o.connect(g);g.connect(buses.synth);o.start(t);o.stop(t+1.8);}
