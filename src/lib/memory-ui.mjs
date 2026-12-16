import {items, gameRounds, options} from './memory.mjs';
import {cupSeed} from './cup-shuffle.mjs';
const el=id=>document.getElementById(id);
const game=el('game'), play=el('play'), limit=el('limit'), copy=el('copy');
const cells=Array.from(el('board').querySelectorAll('button'));
const bar=el('track').firstElementChild;
const switchGame=el('switch-game');
const event=(name,settings=config)=>window.gtag?.('event',(settings.donut?'memory_donut_':'memory_')+name);
let config, rounds, index, score, phase, timer;
// The address spoken after the donut reveal opens five different boards.
// Restore the numbered link once so reloads and the replay switch behave normally.
const arrival=new URLSearchParams(location.search);
const fromShort=arrival.get('utm_source')==='youtube' &&
  arrival.get('utm_medium')==='short' && arrival.get('utm_campaign')==='six_spoken';
if(fromShort&&!location.hash)history.replaceState(history.state,'','#play-6');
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
  game.hidden=el('memory-games').hidden=cupSeed(location.hash)!==null;
  if(game.hidden){phase='idle';return}
  phase='ready';
  index=score=0;
  config=options(location.hash);
  if(shuffle){
    config={seed:Math.floor(Math.random()*0xffffffff)+1,shared:false,free:limit.value==='free'};
  }
  rounds=gameRounds(config);
  switchGame.hidden=false;
  switchGame.href=config.donut?'#game':'#five-seconds';
  switchGame.textContent=config.donut?'Play today’s five rounds →':'Play Bill’s 5-second challenge →';
  limit.value=config.free?'free':'5';
  el('round').textContent=config.donut?'Bill’s challenge':shuffle?'Fresh game':config.shared?'Friend’s game':'Daily game';
  el('score').textContent=config.donut?'1 round':'5 rounds';
  if(fromShort&&config.shared&&config.seed===6){
    el('round').textContent='Joe & Bill';
    message('Found the donut?','Try five new rounds. Watch where I put each object.');
  }
  else if(config.donut)message('Can you remember all nine?','Watch closely when I mix these up.');
  else message('Remember where things are.','Bill will cover the objects and ask you to find one.');
  cells.forEach((_,i)=>card(i,i));
  el('pace').hidden=false;
  el('manual').hidden=copy.hidden=true;
  el('copied').textContent='';
  play.hidden=false;
  play.textContent=config.donut?'Start round':'Start game';
}
function study(){
  phase='study';
  switchGame.hidden=true;
  if(index===0){
    config.free=limit.value==='free';
    event('started');
    if(config.shared)event('shared_start');
  }
  el('round').textContent='Round '+(index+1)+' of '+rounds.length;
  el('score').textContent=score+' / '+rounds.length;
  const objects=rounds[index].cells;
  objects.forEach((id,i)=>card(i,id));
  message('Remember these '+objects.filter(id=>id!==null).length+' objects.',config.free?'Take your time. Cover the desk when you’re ready.':'You have 5 seconds. Bill will cover the desk.');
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
  const last=index===rounds.length-1;
  phase=last?'done':'answer';
  objects.forEach((id,k)=>card(k,id,k===answer?'correct':k===i?'miss':''));
  const detail='The '+items[target]+(items[target]==='headphones'?' were':' was')+' in square '+(answer+1)+'.';
  const feedback=correct?'You found it!':'Missed it this time.';
  el('score').textContent=score+' / '+rounds.length;
  if(config.donut){
    message(feedback,detail+' “I can explain the crumbs.” — Bill');
  }else{
    message(last?'You scored '+score+' out of 5':feedback,(last?feedback+' ':'')+detail);
  }
  play.textContent=config.donut?'Play again':last?'New game':'Next round';
  switchGame.hidden=!last;
  play.hidden=false;
  copy.hidden=!last;
  play.focus({preventScroll:true});
  if(last)event('finished');
}
play.onclick=()=>{
  if(phase==='ready')study();
  else if(phase==='study')cover();
  else if(phase==='answer'){index++;study()}
  else if(phase==='done'){reset(!config.donut);play.focus({preventScroll:true})}
};
cells.forEach((c,i)=>c.onclick=()=>guess(i));
document.addEventListener('keydown',e=>{
  if(phase!=='choose'||e.ctrlKey||e.altKey||e.metaKey||e.repeat||!game.contains(e.target))return;
  if(/^[1-9]$/.test(e.key))guess(Number(e.key)-1);
});
copy.onclick=async()=>{
  const settings=config;
  const round=config.donut?'five-seconds':'play-'+config.seed;
  const url='https://softwarejoe.com/visual-memory-test/#'+round+(config.free?'-free':'');
  try{
    await navigator.clipboard.writeText(url);
    event('copied',settings);
    if(settings===config)el('copied').textContent=settings.donut?'Link copied. Your friend gets the same round.':'Link copied. Your friend gets the same five boards.';
  }catch{
    if(settings!==config)return;
    el('manual').hidden=false;
    const field=el('manual').querySelector('input');
    field.value=url;
    field.focus();
    field.select();
  }
};
window.addEventListener('hashchange',()=>{
  const returning=game.hidden;
  reset();
  if(returning&&!game.hidden)window.scrollTo({top:0,behavior:'instant'});
  if(!game.hidden)play.focus({preventScroll:true});
});
reset();
el('moves').hidden=false;
el('fallback').hidden=true;
