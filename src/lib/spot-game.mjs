import {dailyRound,resume,resultText} from './spot-daily.mjs';
import {puzzle,draw,count,scenes,harborShort} from './spot-scenes.mjs';
const words=[
 [['Sun with rays','Sun without rays'],['Cloud','Clear sky'],['Red','Yellow stripes'],['Points left','Points right'],['Solid door','Round window'],['Both eyes open','One eye closed'],['Three portholes','Two portholes'],['Empty','Shovel inside'],['No mustache','Mustache']],
 [['Ring','No ring'],['Tail','No tail'],['Full','Crescent'],['Empty','Passenger'],['Five lights','Four lights'],['Smile','Round mouth'],['Bare','Flower'],['Red ribbon','No ribbon'],['Star','Heart']],
 [['Minute hand up','Minute hand right'],['Cream stripe','Green stripe'],['Glowing','Dark'],['Heart','Plain'],['Visible','Sunglasses'],['Three lights','Two lights'],['Sprinkles','No sprinkles'],['Plain','Cherry'],['Empty','Coin inside']]
];
const el=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const fromChannel=params.get('utm_source')==='youtube'&&params.get('utm_medium')==='profile'&&params.get('utm_campaign')==='joe_puzzle_profile';
const boards=Array.from(document.querySelectorAll('.board'));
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
 const completion=game.short?'Both found':'All five found';
 el('directions').textContent=solved()?completion+(finishedWithHelp?' with help!':' without hints!'):
  game.short?'Find two changes. Tap either picture.':
  round?round.label+' · Find five changes.':'Bill hid five changes. Tap either picture.';
 el('today').textContent=round?'Daily · '+round.label:'Daily puzzle';
 el('today').setAttribute('aria-pressed',String(!!round));
 el('result-share').hidden=!solved();
 const desk=document.querySelector('.desk-round');
 if(fromChannel){
  desk.textContent='Joe’s desk';
  for(const link of el('video-rounds').querySelectorAll('a[href^="#"]')){
   const current=link.hash==='#harbor-short'?game.short:game.id===3&&!round;
   if(current)link.setAttribute('aria-current','true');
   else link.removeAttribute('aria-current');
  }
 }else desk.textContent=solved()?'Caught Bill? Try three rounds on Joe’s desk →':'What did Bill steal from Joe’s desk? →';
}
const msg=s=>el('response').textContent=s;
const events=new Set();
function track(action){
 if(events.has(action))return;
 events.add(action);
 window.gtag?.('event','spot_'+action);
}
for(const link of document.querySelectorAll('#printables a[download]')){
 link.addEventListener('click',()=>track(link.id==='booklet'?'pdf':'picture'));
}
function position(node,[x,y,r],pad=0){
 node.style.left=x/720*100+'%';
 node.style.top=y/480*100+'%';
 node.style.width=(r+pad)/360*100+'%';
 return node;
}
function update(){
 el('points').textContent=found.size+' of '+goal();
 Array.from(el('dots').children).forEach((dot,i)=>{
  dot.hidden=i>=goal();
  dot.classList.toggle('on',i<found.size);
 });
 el('hint').hidden=solved();
 intro();
 for(const board of boards){
  const rings=board.querySelector('.rings');
  rings.replaceChildren();
  game.spots.forEach((spot,i)=>{
   if(!found.has(i)&&clue!==i)return;
   const ring=position(document.createElement('i'),spot,clue===i?14:1);
   ring.className=clue===i?'mark clue':'mark';
   rings.append(ring)
  })
 }
 document.querySelectorAll('.target,#pairs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(found.has(i%9))));
}
function choose(i){
 if(solved())return;
 if(found.has(i))return msg('You already found that one.');
 if(i<0||!(game.mask&(1<<i)))return msg('That part matches. Keep looking.');
 found.add(i);
 if(i===clue)clue=null;
 track('found');
 if(solved())finishedWithHelp=assisted;
 remember();
 update();
 const answer=game.spots[i][4];
 if(solved()){
  msg(answer+(game.short?' Both found! Try the donut shop next.':' All five found! Try the next puzzle.'));
  track((game.short?'short_':'')+(assisted?'assisted':'solved'));
  if(round)track('daily_solved');
 }else msg(answer)
}
function load(id,daily=null){
 game=id==='short'?harborShort():puzzle(id);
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
 boards[0].querySelectorAll('.target').forEach(n=>n.remove());
 game.spots.forEach((spot,i)=>{
  const target=position(document.createElement('button'),spot);
  target.className='target';
  target.setAttribute('aria-label','Check '+spot[3]);
  target.onclick=()=>choose(i);
  boards[0].append(target);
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
 if(location.hash==='#printables'){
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
 if(fromChannel){
  const choices=el('video-rounds');
  choices.prepend(document.querySelector('.desk-round'));
  choices.hidden=false;
  choices.querySelector('a[href="#donut-shop"]').addEventListener('click',()=>track('donut_open'));
 }
 enter();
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
 el('result-share').onclick=async()=>{
  if(!solved())return;
  const text=resultText(game,finishedWithHelp,round);
  const url=shareURL();
  const original=game;
  if(navigator.share){
   try{
    await navigator.share({title:'Spot the difference with Bill',text,url});
    track('result_share');
    return;
   }catch(e){if(e.name==='AbortError'||original!==game)return}
  }
  const value=text+'\n'+url;
  try{
   await navigator.clipboard.writeText(value);
   if(original===game)msg('Copied your result and puzzle link. No answers included.');
   track('result_copy');
  }catch{
   if(original!==game)return;
   const field=el('copy-result');
   field.value=value;field.hidden=false;
   field.focus();field.select();
   msg('Select and copy your result below.');
  }
 };
 document.querySelectorAll('#controls,.under,.chooser,#words').forEach(n=>n.hidden=false);
 for(const pic of pictures)pic.onclick=e=>{
  const r=pic.getBoundingClientRect();
  const x=(e.clientX-r.left)*720/r.width,y=(e.clientY-r.top)*480/r.height;
  choose(game.spots.findIndex(([cx,cy,radius])=>Math.hypot(x-cx,y-cy)<=Math.max(radius,Math.min(57,22*720/r.width))))
 };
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
