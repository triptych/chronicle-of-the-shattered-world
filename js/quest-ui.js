// The Chronicle: the quest log. Lists the current main quest, active side quests with their objectives
// and rewards, and finished quests. "Follow" chooses which quest the HUD card and arrow track.
import {mainQuest,activeSide,completed,rewardText,trackedQuest} from './quests.js';

const NAMES={tallow:'Tallow',mira:'Mira',tobin:'Tobin',elowen:'Elowen'};
const MENUS={build:'Build 🔨',inventory:'Inventory 🎒',journal:'Journal 📷',leisure:'Leisure 🎣'};

export function renderQuests(state,root=document.getElementById('quest-content')){
  root.replaceChildren();
  const el=(tag,text,parent=root,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e;};
  const tracked=trackedQuest(state);
  const card=(q,parent)=>{
    const box=el('article','',parent,'quest-entry'+(q===tracked?' tracked':''));
    const head=el('div','',box,'quest-head');
    if(q.giver){const img=new Image();img.src=`assets/art/portrait_${q.giver}.webp`;img.alt='';img.onerror=()=>img.remove();head.append(img);}
    const titles=el('div','',head);el('strong',q.title,titles);el('small',q.kind==='main'?'Main story':`Side quest${q.giver?' · from '+NAMES[q.giver]:''}`,titles);
    el('p',q.summary,box);
    const list=el('ul','',box);
    for(const o of q.objectives(state)){const li=el('li',`${o.text}${o.need>1?` (${o.have}/${o.need})`:''}`,list);li.className=o.done?'done':'';}
    const reward=rewardText(q);if(reward)el('p',`Reward: ${reward}`,box,'quest-reward');
    if(q.menu)el('p',`Done from the ${MENUS[q.menu]} menu.`,box,'quest-hint');
    if(q.kind==='side'){
      const b=el('button',q===tracked?'✓ Following':'Follow this quest',box);
      b.disabled=q===tracked;
      b.onclick=()=>{state.quests.tracked=q.id;renderQuests(state,root);};
    }else if(tracked!==q){const b=el('button','Follow the main story',box);b.onclick=()=>{state.quests.tracked=null;renderQuests(state,root);};}
  };
  const main=mainQuest(state);
  el('h3','Main story');
  if(main)card(main,root);else el('p','The Sky Restored — the Architect has fallen and Hearthvale remembers. Explore at your leisure.');
  const side=activeSide(state);
  el('h3',`Side quests (${side.length})`);
  if(side.length)side.forEach(q=>card(q,root));else el('p','No side quests yet. Restore the waystone and the village will have plenty to ask of you.');
  const done=completed(state);
  if(done.length){el('h3',`Completed (${done.length})`);const list=el('ul','',root,'quest-done');done.forEach(q=>el('li',`✓ ${q.title}`,list));}
}
