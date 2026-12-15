import {items, sizes, boards, options} from './memory.mjs';
const el=id=>document.getElementById(id);
const game=el('game'), play=el('play'), limit=el('limit'), copy=el('copy');
const cells=Array.from(el('board').querySelectorAll('button'));
const bar=el('track').firstElementChild;
const event=name=>window.gtag?.('event','memory_'+name);
let config, rounds, index, score, phase, timer;
function card(i,id,state=''){
  const cell=cells[i], covered=id!==null&&state==='covered';
  cell.className=id===null?'empty':state;
  cell.tabIndex=covered?0:-1;
  cell.setAttribute('aria-disabled',String(!covered));
  const img=cell.querySelector('svg'), number=cell.querySelector('span');
  const visible=id!==null&&!covered;
  img.style.display=visible?'block':'none';
  const use=img.querySelector('use');
  if(visible)use.setAttribute('href','#piece-'+id);
  else use.removeAttribute('href');
  number.hidden=!covered;
  let label=visible?items[id]:covered?'covered':'empty';
  if(state==='correct')label+=', correct square';
  if(state==='miss')label+=', your guess';
  cell.setAttribute('aria-label','Square '+(i+1)+', '+label);
}
function message(title,note){
  el('prompt').textContent=title;
  el('note').textContent=note;
}
function stop(){
  clearTimeout(timer);
  bar.getAnimations().forEach(a=>a.cancel());
}
function reset(shuffle=false){
  stop();
  phase='ready';
  index=score=0;
  config=options(location.hash);
  if(shuffle){
    config={seed:Math.floor(Math.random()*0xffffffff)+1,shared:false,free:limit.value==='free'};
  }
  rounds=boards(config.seed);
  limit.value=config.free?'free':'5';
  el('round').textContent=shuffle?'Fresh game':config.shared?'Friend’s game':'Daily game';
  el('score').textContent='5 rounds';
  message('Remember where things are.','Bill will cover the objects and ask you to find one.');
  cells.forEach((_,i)=>card(i,i));
  el('pace').hidden=false;
  el('manual').hidden=copy.hidden=true;
  el('copied').textContent='';
  play.hidden=false;
  play.textContent='Start game';
}
function study(){
  phase='study';
  if(index===0){
    config.free=limit.value==='free';
    event('started');
    if(config.shared)event('shared_start');
  }
  el('round').textContent='Round '+(index+1)+' of '+sizes.length;
  el('score').textContent=score+' / 5';
  rounds[index].cells.forEach((id,i)=>card(i,id));
  message('Remember these '+sizes[index]+' objects.',config.free?'Take your time. Cover the desk when you’re ready.':'You have 5 seconds. Bill will cover the desk.');
  el('pace').hidden=true;
  play.textContent='Cover now';
  play.focus({preventScroll:true});
  if(game.getBoundingClientRect().bottom>innerHeight||game.getBoundingClientRect().top<60)
    game.scrollIntoView({block:'start',behavior:'instant'});
  if(!config.free){
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      bar.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:5000});
    timer=setTimeout(cover,5000);
  }
}
function cover(){
  if(phase!=='study')return;
  stop();
  phase='choose';
  const round=rounds[index];
  round.cells.forEach((id,i)=>card(i,id,'covered'));
  const item=items[round.target];
  message('Where '+(item==='headphones'?'were':'was')+' the '+item+'?','Tap one square or press its number.');
  const keyboard=document.activeElement===play||document.activeElement===document.body;
  play.hidden=true;
  if(keyboard)cells.find(c=>c.tabIndex===0).focus({preventScroll:true});
}
function guess(i){
  if(phase!=='choose')return;
  const {cells:objects,answer,target}=rounds[index];
  if(objects[i]==null)return;
  const correct=i===answer;
  if(correct)score++;
  const last=index===sizes.length-1;
  phase=last?'done':'answer';
  objects.forEach((id,k)=>card(k,id,k===answer?'correct':k===i?'miss':''));
  const detail='The '+items[target]+(items[target]==='headphones'?' were':' was')+' in square '+(answer+1)+'.';
  const feedback=correct?'You found it!':'Missed it this time.';
  el('score').textContent=score+' / 5';
  message(last?'You scored '+score+' out of 5':feedback,(last?feedback+' ':'')+detail);
  play.textContent=last?'New game':'Next round';
  play.hidden=false;
  copy.hidden=!last;
  play.focus({preventScroll:true});
  if(last)event('finished');
}
play.onclick=()=>{
  if(phase==='ready')study();
  else if(phase==='study')cover();
  else if(phase==='answer'){index++;study()}
  else if(phase==='done'){reset(true);play.focus({preventScroll:true})}
};
cells.forEach((c,i)=>c.onclick=()=>guess(i));
document.addEventListener('keydown',e=>{
  if(phase!=='choose'||e.ctrlKey||e.altKey||e.metaKey||e.repeat||!game.contains(e.target))return;
  if(/^[1-9]$/.test(e.key))guess(Number(e.key)-1);
});
copy.onclick=async()=>{
  const settings=config;
  const url='https://softwarejoe.com/visual-memory-test/#play-'+config.seed+(config.free?'-free':'');
  try{
    await navigator.clipboard.writeText(url);
    event('copied');
    if(settings===config)el('copied').textContent='Link copied. Your friend gets the same five boards.';
  }catch{
    if(settings!==config)return;
    el('manual').hidden=false;
    const field=el('manual').querySelector('input');
    field.value=url;
    field.focus();
    field.select();
  }
};
window.addEventListener('hashchange',()=>reset());
reset();
el('moves').hidden=false;
el('fallback').hidden=true;
