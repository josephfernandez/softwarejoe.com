import {cupRounds,cupSeed,motion,pairs} from './cup-shuffle.mjs';
import {dayKey} from './memory.mjs';

const el=name=>document.getElementById('cup-'+name);
const panel=document.getElementById('cups'),action=el('action'),steps=el('steps');
const cups=[...el('shells').children],shadows=[...el('shadows').children],picks=[...el('picks').children];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
steps.checked=reduce.matches;
const track=name=>window.gtag?.('event','cups_'+name);
let seed,rounds,index,score,phase,move,frame,elapsed,last,shared;
const current=()=>rounds[index];
function paint(progress,lift=0){
  const round=current();
  motion(round,progress).forEach(({id,x,y,scale},i)=>{
    const cup=cups[id];
    const rise=id===round.start?lift:0;
    shadows[id].setAttribute('transform','translate('+x+' '+(y+4)+') scale('+scale+')');
    cup.setAttribute('transform','translate('+x+' '+(y-85*rise)+') scale('+scale+')');
    if(el('shells').children[i]!==cup)el('shells').insertBefore(cup,el('shells').children[i]);
    if(id===round.start){
      el('treat').setAttribute('visibility',rise>0?'visible':'hidden');
      el('treat').setAttribute('transform','translate('+x+' '+y+')');
    }
  });
}
function hint(text){el('hint').textContent=text}
function state(next,label){
  phase=next;
  action.hidden=!label;
  if(label)action.textContent=label;
  const done=next==='answer';
  el('mode').hidden=next!=='ready';
  el('replay').hidden=!done&&next!=='review';
  el('copy').hidden=!done;
  el('picks').toggleAttribute('data-moving',next==='watch'||next==='paused');
  for(const b of picks){
    b.disabled=next!=='choose';
    if(!done)b.className='';
  }
}
function scoreline(){
  el('round').textContent='Round '+(index+1)+' of 5';
  el('score').textContent=score+' / 5';
}
function clearCopy(){
  el('manual').hidden=true;
  el('status').textContent='';
}
function ready(){
  move=0;
  clearCopy();
  scoreline();
  state('ready',steps.checked?'Read moves':'Start shuffle');
  paint(0,1);
  hint((shared&&index===0?'Friend’s game. ':'')+'The donut starts at '+(current().start+1)+'. Follow it through '+current().swaps.length+' swaps.');
}
function start(n,friend){
  seed=n;
  shared=friend;
  index=score=0;
  rounds=cupRounds(n);
  ready();
}
function choose(){
  state('choose');
  paint(current().swaps.length);
  hint('Which cup has the donut? Tap a cup or press 1, 2 or 3.');
  picks[0].focus({preventScroll:true});
}
function tick(now){
  if(phase!=='watch')return;
  // A stalled tab must never skip a swap.
  elapsed+=last===null?0:Math.min(55,now-last);
  last=now;
  const round=current(),progress=Math.max(0,(elapsed-530)/round.ms);
  if(progress>=round.swaps.length){choose();return}
  paint(progress,Math.max(0,1-elapsed/340));
  frame=requestAnimationFrame(tick);
}
function watch(){
  state('watch','Pause');
  hint('Watch the cups. Pick one when they stop.');
  last=null;
  frame=requestAnimationFrame(tick);
}
function pause(){
  cancelAnimationFrame(frame);
  state('paused','Resume');
  hint('Paused. The next swap can wait.');
}
function read(){
  const total=current().swaps.length;
  if(move===total){choose();return}
  const [a,b]=pairs[current().swaps[move++]];
  paint(move);
  state('read',move===total?'Choose a cup':'Next move');
  hint('Move '+move+' of '+total+'. Cups at '+(a+1)+' and '+(b+1)+' swap places.');
}
function result(){
  const last=index===rounds.length-1;
  state('answer',last?'New game':'Next round');
  const answer=current().answer;
  const correct=answer===guess;
  paint(current().swaps.length,1);
  picks[answer].className='hit';
  if(!correct)picks[guess].className='miss';
  hint((correct?'Found it! ':'It was cup '+(answer+1)+'. ')+(last?'You scored '+score+' out of 5.':correct?'Bill wants his snack back.':'Review the swaps to follow the donut.'));
  el('replay').textContent='Review moves';
}
let guess;
function select(i){
  if(phase!=='choose')return;
  guess=i;
  if(i===current().answer)score++;
  scoreline();
  result();
  action.focus({preventScroll:true});
  if(index===rounds.length-1)track('finished');
}
function review(){
  const round=current(),total=round.swaps.length;
  state('review',move===total?'Back to result':'Next move');
  el('replay').textContent='End review';
  if(move===total)el('replay').hidden=true;
  paint(move,1);
  const at=round.positions[move].indexOf(round.start)+1;
  if(!move)hint('Start at cup '+at+'. Step through the swaps with the donut visible.');
  else{
    const [a,b]=pairs[round.swaps[move-1]];
    hint('Move '+move+' of '+total+'. Swap '+(a+1)+' and '+(b+1)+'. The donut is at '+at+'.');
  }
}
action.onclick=()=>{
  switch(phase){
    case 'ready':
      if(!index){track('started');if(shared)track('shared_start')}
      if(steps.checked)read();
      else{elapsed=0;watch()}
      break;
    case 'watch':pause();break;
    case 'paused':watch();break;
    case 'read':read();break;
    case 'review':
      if(move===current().swaps.length)result();
      else{move++;review()}
      break;
    case 'answer':
      if(index===rounds.length-1)start(1+Math.floor(Math.random()*0xffffffff),false);
      else{index++;ready()}
  }
};
picks.forEach((button,i)=>button.onclick=()=>select(i));
panel.addEventListener('keydown',e=>{
  if(!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&/^[123]$/.test(e.key))select(Number(e.key)-1);
});
el('replay').onclick=()=>{
  clearCopy();
  if(phase==='review')result();
  else{move=0;review();track('review')}
  action.focus({preventScroll:true});
};
el('copy').onclick=async()=>{
  const game=rounds;
  const url='https://softwarejoe.com/visual-memory-test/#cups-'+seed;
  try{
    await navigator.clipboard.writeText(url);
    if(game!==rounds||phase!=='answer')return;
    el('status').textContent='Link copied. Your friend gets the same five shuffles.';
    track('copied');
  }catch{
    if(game!==rounds||phase!=='answer')return;
    const field=el('manual');
    field.value=url;
    field.hidden=false;
    field.focus();
    field.select();
  }
};
steps.onchange=ready;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase==='watch')pause()});
function route(event){
  cancelAnimationFrame(frame);
  phase='idle';
  const key=cupSeed(location.hash);
  panel.hidden=key===null;
  const rules=document.getElementById('cup-rules');
  rules.closest('article').classList.toggle('cup-view',!panel.hidden);
  rules.open=!panel.hidden;
  if(panel.hidden)return;
  start(key||dayKey(),!!key);
  if(event)el('title').focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'instant'});
}
window.addEventListener('hashchange',route);
route();
