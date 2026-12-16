import {setupQuick} from './spot-quick-ui.mjs';
import {setupInvite} from './spot-invite.mjs';
import {setupLineup} from './lineup-ui.mjs';
import {setupMemory} from './spot-memory-ui.mjs';
import {dailyRound,resume,resultText} from './spot-daily.mjs';
import {puzzle,draw,count,scenes,harborShort} from './spot-scenes.mjs';
import {words,markBoards,createTargets,bindPictures} from './spot-board.mjs';
import {widgetSource} from './spot-widget.mjs';
const el=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const fromChannel=document.querySelector('main.spot').hasAttribute('data-channel');
const boards=Array.from(document.querySelectorAll('.board'));
const quickRoute=setupQuick(track);
const lineupRoute=setupLineup(track);
const memoryRoute=setupMemory(track);
const pictures=boards.map(b=>b.querySelector('canvas'));
const contexts=pictures.map(pic=>pic.getContext('2d'));
const found=new Set();
let game,clue,assisted,round,finishedWithHelp;
const goal=()=>game.short?2:5;
const solved=()=>found.size===goal();
const shareURL=()=>location.origin+location.pathname+(game.short?'#harbor-short':'?p='+game.id);
const key='sj-spot-daily';
function remember(){
 if(!round||dailyRound().day!==round.day)return;
 try{
  localStorage.setItem(key,JSON.stringify({day:round.day,id:game.id,found:[...found],assisted:solved()?finishedWithHelp:assisted}));
 }catch{}
}
function assist(){
 if(!assisted&&!solved()){assisted=true;remember()}
}
function intro(){
 el('rematch').hidden=!game.short&&!solved();
 const completion=game.short?'Both found':'All five found';
 el('directions').textContent=solved()?completion+(finishedWithHelp?' with help!':' without hints!'):
  game.short?'Find two changes.':
  round?round.label+' · Find five changes.':'Bill hid five changes. Tap either picture.';
 el('today').textContent=round?'Daily · '+round.label:'Daily puzzle';
 el('today').setAttribute('aria-pressed',String(!!round));
 el('result-share').hidden=!solved();
 el('next-hard').hidden=!solved();
 const harder='#hard-'+(game.id%count+1);
 el('next-hard').href=el('try-hard').href=harder;
 const desk=document.querySelector('.desk-round');
 if(fromChannel){
  desk.textContent='Desk';
  for(const link of el('video-rounds').querySelectorAll('a[href^="#"]')){
   const current=link.hash==='#harbor-short'?game.short:link.hash==='#donut-shop'&&game.id===3&&!round;
   if(current)link.setAttribute('aria-current','true');
   else link.removeAttribute('aria-current');
  }
 }else desk.textContent=solved()?'Caught Bill? Try three rounds on Joe’s desk →':'What did Bill steal from Joe’s desk? →';
}
const msg=s=>el('response').textContent=s;
const events=new Set();
const invite=setupInvite(track,msg);
let invitedGame;
function track(action){
 if(events.has(action))return;
 events.add(action);
 window.gtag?.('event','spot_'+action);
}
for(const link of document.querySelectorAll('#printables a[download]')){
 link.addEventListener('click',()=>track(link.id==='booklet'?'pdf':'picture'));
}
function update(){
 el('points').textContent=found.size+' of '+goal();
 Array.from(el('dots').children).forEach((dot,i)=>{
  dot.hidden=i>=goal();
  dot.classList.toggle('on',i<found.size);
 });
 el('hint').hidden=solved();
 intro();
 markBoards(boards,game,found,clue);
 document.querySelectorAll('#classic .target,#pairs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(found.has(i%9))));
}
function choose(i){
 if(solved())return;
 if(found.has(i))return msg('You already found that one.');
 if(i<0||!(game.mask&(1<<i)))return msg('That part matches. Keep looking.');
 found.add(i);
 if(i===clue)clue=null;
 track('found');
 if(game===invitedGame)track('friend_play');
 if(solved())finishedWithHelp=assisted;
 remember();
 update();
 const answer=game.spots[i][4];
 if(solved()){
  msg(answer+(game.short?' Both found! Try the donut shop next.':' All five found! Try the next puzzle.'));
  track((game.short?'short_':'')+(assisted?'assisted':'solved'));
  if(round)track('daily_solved');
  if(game===invitedGame)track('friend_solved');
 }else msg(answer)
}
const panel=el('puzzle-embed'),mode=el('widget-mode'),code=el('widget-code'),notice=el('widget-status');
function widget(){
 const fixed=mode.value==='fixed';
 const src=widgetSource(fixed?game:null);
 // Stacked boards need the full 640px. Above 650px, size the frame for one
 // row of 3:2 pictures plus controls. Older hosts retain the height attribute.
 code.value='<div style="container-type:inline-size;max-width:1020px">\n'+
  '<iframe title="Spot the difference" src="'+src+'" loading="lazy" referrerpolicy="no-referrer" width="100%" height="640" style="display:block;border:0;max-height:max(190px + 34cqw, (660px - 100cqw) * 70)"></iframe>\n</div>';
 el('widget-view').href=src;
 el('widget-choice').textContent=fixed?(game.short?'Two changes from the harbor Short.':'Puzzle #'+game.id+' · '+game.name+'. Everyone gets the same five changes.'):'Everyone on the same calendar date gets the same five changes.';
 notice.textContent='';
}
mode.onchange=widget;
panel.ontoggle=()=>{if(panel.open){widget();track('embed_open')}};
el('widget-copy').onclick=async()=>{
 const html=code.value;
 try{
  await navigator.clipboard.writeText(html);
  if(code.value===html)notice.textContent='Puzzle HTML copied.';
  track('embed_copy');
 }catch{
  if(code.value!==html)return;
  code.focus();code.select();
  notice.textContent='Copy the selected HTML.';
 }
};
el('widget-file').onclick=async e=>{
 e.preventDefault();
 try{
  const link=el('widget-file');
  const response=await fetch(link.href,{credentials:'omit'});
  if(!response.ok)throw Error('Puzzle unavailable');
  const html=await response.text();
  if(!html.includes('id="boards"')||!html.includes('name="robots" content="noindex"'))throw Error('Unexpected file');
  const file=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
  const a=document.createElement('a');
  a.download=link.download;a.href=file;
  document.body.append(a);
  a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(file),60000);
  notice.textContent='Daily puzzle ready for download.';
  track('embed_file');
 }catch{
  notice.textContent='Couldn’t save the daily puzzle. Check your connection and try again.';
 }
};
function load(id,daily=null){
 game=id==='short'?harborShort():puzzle(id);
 widget();
 const save=el('save-puzzle');
 save.disabled=false;
 save.textContent=game.short?'Save the harbor challenge (PNG)':'Save puzzle #'+game.id+' (PNG)';
 el('card-status').textContent='Send this round with a code to play it. No marks or answers.';
 el('next').textContent=game.short?'Donut shop →':'Next puzzle →';
 clue=null;assisted=false;found.clear();
 round=daily;
 if(round){
  try{
   const prior=resume(localStorage.getItem(key),round);
   for(const i of prior.found)found.add(i);
   assisted=prior.assisted;
  }catch{}
 }
 finishedWithHelp=assisted;
 el('copy-result').hidden=true;
 el('scene').selectedIndex=game.index;
 el('solution').hidden=true;
 el('inspect').open=false;
 el('reveal').hidden=false;
 el('copy-link').hidden=true;
 el('words').open=false;
 for(const [i,board] of boards.entries()){
  draw(contexts[i],game.index,i?game.mask:0);
  board.querySelector('.fallback').hidden=true;
  pictures[i].hidden=false;
  pictures[i].setAttribute('aria-label',game.name+(i?', changed picture':', original picture'));
 }
 el('pairs').replaceChildren();
 createTargets(boards,game,choose);
 game.spots.forEach((spot,i)=>{
  const pair=document.createElement('button');
  const [a,b]=words[game.index][i];
  pair.textContent=spot[3]+' · '+a+' → '+(game.mask&(1<<i)?b:a);
  pair.onclick=()=>{assist();choose(i)};
  el('pairs').append(pair);
 });
 msg(game.short?'Harbor challenge · Two changes':round?(solved()?'Daily puzzle complete. Come back tomorrow.':round.label+' · '+game.name):'Puzzle '+game.id+' · '+game.name);
 update();
}
function go(id){
 load(id);
 const url=new URL(location.href);
 url.hash='';
 url.searchParams.delete('via');
 url.searchParams.set('p',String(game.id));
 history.replaceState(null,'',url);
 track('another');
 bringIntoView();
}
function bringIntoView(){
 const y=el('daily').getBoundingClientRect().top;
 if(y<document.querySelector('nav.nav').getBoundingClientRect().bottom)el('daily').scrollIntoView({block:'start',behavior:'instant'});
}
function openDaily(){
 const today=dailyRound();
 if(round?.day!==today.day)load(today.id,today);
 const url=new URL(location.href);
 url.searchParams.delete('p');
 url.searchParams.delete('via');
 url.hash='daily';
 history.replaceState(history.state,'',url);
 bringIntoView();
 track('daily');
}
function enter(){
 invite.close();
 if(quickRoute()){
  if(!game)load(fromURL());
  return;
 }
 const handled=memoryRoute();
 if(lineupRoute()||handled)return;
 if(location.hash==='#puzzle-embed'){
  if(!game)load(fromURL());
  panel.open=true;
  panel.scrollIntoView({behavior:'instant'});
 }else if(location.hash==='#printables'){
  if(!game)load(fromURL());
  el('printables').open=true;
  el('printables').scrollIntoView({behavior:'instant'});
 }else if(location.hash==='#daily'){
  const today=dailyRound();
  load(today.id,today);
  track('daily');
 }else if(location.hash==='#harbor-short'){
  load('short');track('short_open');
 }else if(location.hash==='#donut-shop')load(3);
 else if(location.hash==='#space-round')load(2);
 else load(fromURL());
}
function fromURL(){
 const value=new URLSearchParams(location.search).get('p');
 return /^\d{1,3}$/.test(value)?Number(value):1;
}
function showMap(){
 const cv=el('pixels'),c=cv.getContext('2d',{willReadFrequently:true});
 function read(pic){
  c.drawImage(pic,0,0,720,480);
  return c.getImageData(0,0,720,480);
 }
 const a=read(pictures[0]),b=read(pictures[1]);
 let changes=0;
 for(let i=0;i<a.data.length;i+=4){
  const d=Math.max(...[0,1,2].map(k=>Math.abs(a.data[i+k]-b.data[i+k])));
  if(d)changes++;
  const t=d?Math.min(255,90+d):0;
  a.data[i]=t;a.data[i+1]=t*.83;a.data[i+2]=t*.3;a.data[i+3]=255;
 }
 c.putImageData(a,0,0);
 el('total').textContent=changes.toLocaleString('en-US')+' of 345,600 pixels changed in this 720 × 480 comparison.';
 el('answers').replaceChildren();
 game.spots.forEach((s,i)=>{
  if(!(game.mask&(1<<i)))return;
  const li=document.createElement('li');
  li.textContent=s[4];
  el('answers').append(li)
 });
 el('solution').hidden=false;
 el('reveal').hidden=true;
 assist();track('map');
}
if(contexts.every(Boolean)){
 panel.hidden=false;
 if(params.get('via')==='widget')track('embed_visit');
 if(fromChannel){
  const choices=el('video-rounds');
  choices.prepend(document.querySelector('.desk-round'));
  choices.hidden=false;
  choices.querySelector('a[href="#donut-shop"]').addEventListener('click',()=>track('donut_open'));
 }
 enter();
 if(params.get('via')==='friend'&&game&&
    (game.short?location.hash==='#harbor-short':!location.hash&&params.get('p')===String(game.id))){
  invitedGame=game;
  track('friend_open');
 }
 document.querySelector('.desk-round').addEventListener('click',()=>track('desk_open'));
 window.addEventListener('hashchange',enter);
 if(new URLSearchParams(location.search).get('via')==='card')track('card_open');
 if(location.protocol!=='file:'&&HTMLCanvasElement.prototype.toBlob){
  el('current-picture').hidden=false;
  el('save-puzzle').onclick=async()=>{
   const original=game,save=el('save-puzzle'),status=el('card-status');
   save.disabled=true;
   status.textContent='Preparing your picture…';
   try{
    const {challenge}=await import('./spot-challenge.mjs');
    const file=await challenge(original);
    if(original!==game)return;
    const url=URL.createObjectURL(file);
    const link=document.createElement('a');
    link.href=url;
    link.download='spot-the-difference-'+(game.short?'harbor-bonus':game.id)+'.png';
    document.body.append(link);
    link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    status.textContent='Picture ready. Scan the code to replay this round.';
    track('card_save');
   }catch{
    if(original===game)status.textContent='Couldn’t create the picture. Try again or use Copy puzzle link.';
   }finally{
    if(original===game)save.disabled=false;
   }
  };
 }
 el('today').onclick=openDaily;
 el('daily-link').onclick=e=>{e.preventDefault();openDaily()};
 el('result-share').onclick=()=>{
  if(!solved())return;
  const url=location.origin+location.pathname+(game.short?'?via=friend#harbor-short':'?p='+game.id+'&via=friend');
  invite.open(game,resultText(game,finishedWithHelp,round),url);
 };
 document.querySelectorAll('#controls,.under,.chooser,#words').forEach(n=>n.hidden=false);
 bindPictures(pictures,()=>game,choose);
 el('scene').onchange=()=>go(game.id-game.index+el('scene').selectedIndex);
 el('next').onclick=()=>go(game.short?3:game.id%count+1);
 el('shuffle').onclick=()=>go((game.id-1+scenes.length*(1+Math.floor(Math.random()*(count/scenes.length-1))))%count+1);
 el('hint').onclick=()=>{
  const remaining=game.spots.map((_,i)=>i).filter(i=>!found.has(i)&&(game.mask&(1<<i)));
  if(!remaining.length)return;
  clue=remaining[(remaining.indexOf(clue)+1)%remaining.length];
  assist();update();
  msg('Look closely at the '+game.spots[clue][3].toLowerCase()+'.');
  track('hint');
 };
 el('words').ontoggle=()=>{if(el('words').open)assist()};
 el('reveal').onclick=showMap;
 el('share').onclick=async()=>{
  const link=shareURL();
  try{
   await navigator.clipboard.writeText(link);
   if(link===shareURL())msg(game.short?'Copied! Your friend gets the same two changes.':'Copied! Your friend starts with the same five changes.');
   track('shared');
  }catch{
   const input=el('copy-link');
   input.hidden=false;input.value=link;
   input.focus();input.select();
   msg('Select and copy the link below.');
  }
 };
}
