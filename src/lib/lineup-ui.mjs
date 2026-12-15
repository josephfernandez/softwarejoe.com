import {lineup,portrait,describe} from './bill-lineup.mjs';

export function setupLineup(track){
 const get=id=>document.getElementById(id);
 const panel=get('lineup'),grid=get('robots'),classic=get('classic'),title=get('lineup-title');
 const next=get('lineup-next'),status=get('lineup-answer'),share=get('lineup-share');
 const fresh=()=>1+Math.floor(Math.random()*999999);
 let seed,rounds,index,score,locked,previous;
 function start(id){
  seed=id;
  rounds=lineup(seed);
  index=score=0;
  get('lineup-copy').hidden=true;
  get('lineup-message').textContent='';
  show();
 }
 function show(){
  locked=false;
  const {count,normal,answer,odd}=rounds[index];
  const normalURL='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(portrait(normal));
  grid.style.setProperty('--cols',count===4?2:3);
  grid.dataset.size=String(count);
  status.textContent='';
  next.hidden=true;
  get('lineup-progress').textContent='Round '+(index+1)+' of 5';
  get('lineup-score').textContent='Score '+score+' / 5';
  grid.replaceChildren(...Array.from({length:count},(_,j)=>{
   const b=document.createElement('button');
   const image=new Image();
   image.alt='Robot '+(j+1)+' with '+describe(j===answer?odd:normal);
   image.src=j===answer?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(portrait(odd)):normalURL;
   b.type='button';
   b.append(image);
   b.onclick=()=>pick(j);
   return b;
  }));
  title.focus({preventScroll:true});
  panel.scrollIntoView({block:'start',behavior:'instant'});
 }
 function pick(j){
  if(locked)return;
  locked=true;
  const {answer,reason}=rounds[index];
  const hit=j===answer;
  if(hit)score++;
  track('lineup_play');
  Array.from(grid.children).forEach((b,k)=>{
   b.setAttribute('aria-disabled','true');
   b.tabIndex=-1;
   b.dataset.state=k===answer?'correct':k===j?'miss':'other';
  });
  get('lineup-score').textContent='Score '+score+' / 5';
  const end=index===4;
  status.textContent=(hit?'Got it! ':'Look again. ')+'Robot '+(answer+1)+' has '+reason+'.'+(end?' You scored '+score+' out of 5.':'');
  next.hidden=false;
  next.textContent=end?'Play again':'Next round →';
  if(end){
   track('lineup_finished');
   if(score===5)track('lineup_perfect');
  }
  next.focus({preventScroll:true});
  if(next.getBoundingClientRect().bottom>innerHeight)next.scrollIntoView({block:'nearest'});
 }
 next.onclick=()=>{
  if(index===4){
   let id=fresh();
   if(id===seed)id=seed%999999+1;
   history.replaceState(history.state,'','#lineup-'+id);
   start(id);
   track('lineup_again');
  }else{index++;show()}
 };
 share.onclick=async()=>{
  const round=seed;
  const url='https://softwarejoe.com/spot-the-difference/#lineup-'+seed;
  const msg=get('lineup-message'),copy=get('lineup-copy');
  copy.hidden=true;
  try{
   await navigator.clipboard.writeText(url);
   if(seed!==round)return;
   msg.textContent='Copied. Your friend gets the same five rounds without your answers.';
   track('lineup_copy');
  }catch{
   if(seed!==round)return;
   copy.value=url;copy.hidden=false;copy.focus();copy.select();
   msg.textContent='Link selected. Use Copy on your device.';
  }
 };
 document.querySelectorAll('a[href="#lineup"]').forEach(a=>a.addEventListener('click',e=>{
  if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0)previous=location.href;
 }));
 get('lineup-back').onclick=e=>{
  if(!previous||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button!==0)return;
  e.preventDefault();history.back();
 };
 return ()=>{
  const m=/^#lineup(?:-([1-9]\d{0,5}))?$/.exec(location.hash);
  if(m){
   classic.hidden=true;
   panel.hidden=false;
   start(m[1]?Number(m[1]):fresh());
   track(m[1]?'lineup_link':'lineup_open');
   return true;
  }
  if(panel.hidden)return false;
  panel.hidden=true;
  classic.hidden=false;
  const restore=previous===location.href;
  previous=seed=null;
  if(restore){
   get('daily').scrollIntoView({block:'start',behavior:'instant'});
   get('next').focus({preventScroll:true});
  }
  return restore;
 };
}
