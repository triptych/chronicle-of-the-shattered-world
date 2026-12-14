// Opening storybook: five painted panels with narration. Each panel advances when its line ends
// (or after a reading pause when audio is off); players can step forward, or skip at any time.
import {voice,stopVoice,music,audioEnabled} from './audio.js';

export const PANELS=[
  {img:'intro_1',text:'Long ago, a heart of light hung in the sky above Hearthvale. Its glow kept every place, and every memory, where it belonged.'},
  {img:'intro_2',text:"Then the sky broke from within. The Shattering scattered the heart's light across the land, as shards of memory."},
  {img:'intro_3',text:'Without its memories, Hearthvale began to forget itself. The lanterns went dark. The old waystone fell silent.'},
  {img:'intro_4',text:'But Rowan, a young courier, could hear what others had forgotten: the memories still sleeping inside old things.'},
  {img:'intro_5',text:'Find the shards. Wake the waystone. Remember the world back into being.'},
];
// Seconds a panel stays up without narration: enough to read it.
export const readingTime=text=>Math.max(4.5,text.split(/\s+/).length*.33+1.5);

// Plays the intro inside `root` (the #intro-screen section). Resolves when it ends or is skipped.
export function playIntro(root){
  return new Promise(resolve=>{
    const art=root.querySelector('.intro-art'),caption=root.querySelector('.intro-text'),dots=root.querySelector('.intro-dots');
    const next=root.querySelector('#intro-next'),skip=root.querySelector('#intro-skip');
    let index=-1,timer=0,finished=false;
    dots.replaceChildren(...PANELS.map(()=>document.createElement('i')));
    PANELS.forEach(p=>{new Image().src=`assets/art/${p.img}.webp`;});
    const end=()=>{if(finished)return;finished=true;clearTimeout(timer);stopVoice();removeEventListener('keydown',keys);root.onclick=null;root.hidden=true;resolve();};
    const show=i=>{
      clearTimeout(timer);
      if(i>=PANELS.length){end();return;}
      index=i;const p=PANELS[i];
      art.classList.remove('show');void art.offsetWidth;
      art.style.backgroundImage=`url(assets/art/${p.img}.webp)`;art.classList.add('show');
      caption.classList.remove('show');caption.textContent=p.text;void caption.offsetWidth;caption.classList.add('show');
      [...dots.children].forEach((d,j)=>d.classList.toggle('on',j<=i));
      next.textContent=i===PANELS.length-1?'Begin ›':'Next ›';
      const fallback=(audioEnabled()?Math.max(12,readingTime(p.text)):readingTime(p.text))*1000;timer=setTimeout(()=>show(index+1),fallback);
      voice(`intro_${i+1}`).then(played=>{if(played&&index===i&&!finished){clearTimeout(timer);timer=setTimeout(()=>show(i+1),1300);}});
    };
    const keys=e=>{if(e.code==='Escape'){e.preventDefault();end();}else if(['Enter','Space','ArrowRight'].includes(e.code)){e.preventDefault();show(index+1);}};
    next.onclick=e=>{e.stopPropagation();show(index+1);};
    skip.onclick=e=>{e.stopPropagation();end();};
    root.onclick=()=>show(index+1);
    addEventListener('keydown',keys);
    root.hidden=false;music('past');show(0);
  });
}
