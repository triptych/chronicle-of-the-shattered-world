let ctx,master,enabled=false;
export function toggleAudio(){try{if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.gain.value=.08;master.connect(ctx.destination);}enabled=!enabled;if(enabled)ctx.resume().catch(()=>{});else ctx.suspend().catch(()=>{});return enabled;}catch{return false;}}
export function chime(notes=[392,523,659]){if(!enabled||!ctx)return;notes.forEach((hz,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.11;o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.4,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g);g.connect(master);o.start(t);o.stop(t+.36);});}
// Original, synthesized ambient motifs; no external audio assets.
const motifs={village:[261.63,329.63,392,440],forest:[220,261.63,329.63,392],dungeon:[130.81,155.56,196,233.08]};
let nextMusic=0,noteIndex=0;
export function ambient(scene){if(!enabled||!ctx||ctx.state!=='running'||ctx.currentTime<nextMusic)return;nextMusic=ctx.currentTime+1.8;const notes=motifs[scene]||motifs.village;const hz=notes[noteIndex++%notes.length];const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.13,t+.25);g.gain.exponentialRampToValueAtTime(.001,t+1.7);o.connect(g);g.connect(master);o.start(t);o.stop(t+1.8);}
export function volume(v){if(master)master.gain.value=Math.max(0,Math.min(.2,Number(v)||0));}
