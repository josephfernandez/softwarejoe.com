import {draw,count} from './spot-scenes.mjs';
import {words,markBoards,createTargets,bindPictures} from './spot-board.mjs';
import {memoryRound,memoryId} from './spot-memory.mjs';

export function setupMemory(track){
 const el=id=>document.getElementById(id);
 const panel=el('hard'),classic=el('classic'),picture=el('memory-picture');
 const board=picture.parentElement,names=el('memory-names');
 const turn=el('memory-turn'),share=el('memory-share'),status=el('memory-status');
 const back=el('classic-link');
 let round,previous;
 function mark(){
  const {game,found,stage}=round;
  const active=stage==='find'||stage==='done';
  markBoards([board],game,active?found:new Set(),null);
  el('memory-score').textContent=found.size+' of 5';
  for(const group of [board.querySelectorAll('.target'),names.querySelectorAll('button')]){
   group.forEach((button,i)=>{
    button.setAttribute('aria-pressed',String(active&&found.has(i)));
    button.disabled=stage!=='find';
   });
  }
 }
 function render(answer=''){
  const {game,stage}=round;
  const original=stage==='study'||stage==='peek',done=stage==='done';
  panel.dataset.stage=stage;
  el('memory-instruction').textContent={
   study:'Study this picture. Bill will change five things.',
   peek:'Original picture. Take another look.',
   find:'Tap what changed. Peek to see the original.',
   done:round.peeks+round.misses===0?'Perfect! Five finds, no peeks or misses.':'All five found! '+round.score()+'.'
  }[stage];
  turn.textContent=original?(stage==='study'?'I’m ready':'Keep playing'):'Peek';
  turn.hidden=done;
  el('memory-again').hidden=!done;
  share.textContent=done?'Share my result':'Challenge a friend';
  status.textContent='';
  el('memory-copy').hidden=true;
  picture.setAttribute('aria-label',game.name+(original?', original picture':', changed picture'));
  draw(picture.getContext('2d'),game.index,original?0:game.mask);
  const labels=words[game.index].map(([a,b],i)=>game.spots[i][3]+' · '+(!original&&game.mask&(1<<i)?b:a));
  names.replaceChildren();
  for(const [i,label] of labels.entries()){
   const item=document.createElement(original?'p':'button');
   item.textContent=label;
   if(!original){
    item.type='button';
    item.onclick=()=>choose(i);
   }
   names.append(item);
  }
  mark();
  el('memory-response').textContent=done?answer:stage==='study'?game.name+' · Round '+game.id:round.score();
 }
 function choose(i){
  if(round.stage!=='find')return;
  const answer=round.pick(i);
  if(round.stage==='done'){
   render(answer);
   track('memory_solved');
   if(!round.peeks&&!round.misses)track('memory_perfect');
   share.focus({preventScroll:true});
   if(share.getBoundingClientRect().bottom>innerHeight)share.scrollIntoView({block:'nearest'});
   return;
  }
  el('memory-response').textContent=answer+' '+round.score();
  mark();
 }
 function open(id){
  round=memoryRound(id);
  back.textContent=previous?'Resume puzzle':'Two pictures';
  back.href=previous||'?p='+id;
  classic.hidden=true;
  panel.hidden=false;
  el('memory-description').open=false;
  createTargets([board],round.game,choose);
  render();
  el('hard-title').setAttribute('aria-level','1');
  el('hard-title').focus({preventScroll:true});
  panel.scrollIntoView({block:'start',behavior:'instant'});
  track('memory_open');
 }
 bindPictures([picture],()=>round.game,choose);
 turn.onclick=()=>{
  round.turn();
  track(round.stage==='peek'?'memory_peek':'memory_play');
  render();
 };
 el('memory-next').onclick=()=>{
  const id=round.game.id%count+1;
  history.replaceState(history.state,'','#hard-'+id);
  open(id);
  track('memory_next');
 };
 el('memory-again').onclick=()=>open(round.game.id);
 share.onclick=async()=>{
  const original=round;
  const text=round.invitation(),url=location.origin+location.pathname+'#hard-'+round.game.id;
  if(navigator.share){
   try{
    await navigator.share({title:'Spot the difference from memory',text,url});
    track('memory_share');
    return;
   }catch(e){if(e.name==='AbortError'||original!==round)return}
  }
  const value=text+'\n'+url;
  try{
   await navigator.clipboard.writeText(value);
   if(original===round)status.textContent='Copied! Your friend starts with the original picture.';
   track('memory_copy');
  }catch{
   if(original!==round)return;
   const field=el('memory-copy');
   field.hidden=false;field.value=value;field.focus();field.select();
   status.textContent='Select and copy this challenge.';
  }
 };
 // A normal click keeps even an unsaved, non-daily round alive under the challenge.
 for(const link of [el('next-hard'),el('try-hard')]){
  link.onclick=e=>{
   if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
   e.preventDefault();
   previous=location.href;
   history.pushState(history.state,'',link.hash);
   open(memoryId(link.hash));
  };
 }
 back.onclick=e=>{
  if(!previous||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();
  history.back();
 };
 return function route(){
  const id=memoryId(location.hash);
  if(id){
   open(id);
   if(!previous&&location.hash!=='#hard')track('memory_link');
   return true;
  }
  if(panel.hidden)return false;
  const restored=previous===location.href;
  panel.hidden=true;
  classic.hidden=false;
  round=null;
  previous=null;
  if(restored){
   el('daily').scrollIntoView({block:'start',behavior:'instant'});
   el('next').focus({preventScroll:true});
  }
  return restored;
 };
}
