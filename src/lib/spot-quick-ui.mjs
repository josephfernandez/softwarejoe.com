import {draw} from './spot-scenes.mjs';
import {quickDeck,quickId,quickGame} from './spot-quick.mjs';
import {bindPictures,createTargets,markBoards} from './spot-board.mjs';

export function setupQuick(track){
 const el=id=>document.getElementById('quick-'+id);
 const dialog=document.getElementById('five-seconds');
 const boards=[...dialog.querySelectorAll('.pair')];
 const pictures=boards.map(b=>b.querySelector('canvas'));
 const pick=quickDeck(),found=new Set();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let game,id,phase,frame,until,previous;
 const status=text=>el('status').textContent=text;
 const feedback=text=>el('feedback').textContent=text;
 function stop(){
  cancelAnimationFrame(frame);
  el('clock').textContent='';
  el('bar').style.transform='scaleX(0)';
 }
 function expire(){
  stop();
  phase='extra';
  el('share').disabled=false;
  status('Time’s up! Keep looking.');
  el('answer').hidden=false;
  track('quick_timeout');
 }
 function tick(){
  if(phase!=='timed')return;
  const left=until-performance.now();
  if(left<=0)return expire();
  el('clock').textContent=Math.ceil(left/1000)+' s';
  el('bar').style.transform='scaleX('+(reduced.matches?Math.ceil(left/1000)/5:left/5000)+')';
  frame=requestAnimationFrame(tick);
 }
 function ready(requested){
  stop();
  phase='ready';
  el('share').textContent='Copy link';
  id=pick(requested);
  game=quickGame(id);
  found.clear();
  el('link').hidden=el('answer').hidden=el('next').hidden=true;
  el('cover').hidden=false;
  el('share').disabled=false;
  el('bar').style.transform='scaleX(1)';
  status('Tap either picture once you start.');
  feedback('');
  for(const [i,canvas] of pictures.entries()){
   draw(canvas.getContext('2d'),game.index,i?game.mask:0);
   canvas.setAttribute('aria-label',game.name+(i?', changed picture':', original picture'));
  }
  boards[0].querySelectorAll('.target').forEach(n=>n.remove());
  markBoards(boards,game,found,null);
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  el('start').focus({preventScroll:true});
 }
 function start(timed){
  if(phase!=='ready')return;
  phase=timed?'timed':'free';
  el('cover').hidden=true;
  el('answer').hidden=timed;
  el('link').hidden=true;
  el('share').disabled=timed;
  feedback('');
  status('0 of 2 found');
  createTargets(boards,game,choose);
  boards[0].querySelector('button').focus({preventScroll:true});
  if(timed){until=performance.now()+5000;tick()}
  track(timed?'quick_start':'quick_free');
 }
 function finish(message){
  stop();
  phase='done';
  status(message);
  el('share').disabled=false;
  el('answer').hidden=true;
  el('next').hidden=false;
  el('next').focus({preventScroll:true});
  feedback(game.spots.filter((_,i)=>found.has(i)).map(s=>s[4]).join(' '));
 }
 function choose(i){
  if(!['timed','free','extra'].includes(phase))return;
  if(phase==='timed'&&performance.now()>=until)expire();
  if(i<0||!(game.mask&(1<<i)))return status('That part matches.');
  if(found.has(i))return status('Already found.');
  found.add(i);
  markBoards(boards,game,found,null);
  if(found.size===1)return status('1 of 2 found');
  track(phase==='timed'?'quick_win':phase==='extra'?'quick_finish':'quick_untimed');
  finish(phase==='timed'?'Both in 5 seconds!':'Both found!');
 }
 bindPictures(pictures,()=>game,choose);
 el('start').onclick=()=>start(true);
 el('free').onclick=()=>start(false);
 el('answer').onclick=()=>{
  if(!['free','extra'].includes(phase))return;
  game.spots.forEach((_,i)=>{if(game.mask&(1<<i))found.add(i)});
  markBoards(boards,game,found,null);
  finish('Bill changed these two.');
  track('quick_reveal');
 };
 el('next').onclick=()=>{
  ready();
  history.replaceState(history.state,'','#five-seconds-'+id);
  track('quick_more');
 };
 el('share').onclick=async()=>{
  const url=location.origin+location.pathname+'#five-seconds-'+id;
  const round=game;
  try{
   await navigator.clipboard.writeText(url);
   if(dialog.open&&game===round&&phase!=='timed'){
    el('share').textContent='Copied!';
    setTimeout(()=>el('share').textContent='Copy link',1700);
   }
   track('quick_copy');
  }catch{
   if(!dialog.open||game!==round||phase==='timed')return;
   const input=el('link');
   input.hidden=false;
   input.value=url;
   input.focus();
   input.select();
  }
 };
 function close(){
  stop();
  phase=null;
  dialog.close();
 }
 function exit(){
  close();
  if(previous)history.back();
  else history.replaceState(history.state,'',location.pathname+location.search);
 }
 el('close').onclick=exit;
 dialog.oncancel=e=>{e.preventDefault();exit()};
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&phase==='timed')expire();
 });
 for(const a of document.querySelectorAll('a[href="#five-seconds"]')){
  a.addEventListener('click',e=>{
   if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0)previous=location.href;
  });
 }
 return ()=>{
  const requested=quickId(location.hash);
  if(requested!==null){
   ready(requested);
   track(requested?'quick_link':'quick_open');
   return true;
  }
  if(dialog.open)close();
  const restore=previous===location.href;
  previous=null;
  return restore;
 };
}
