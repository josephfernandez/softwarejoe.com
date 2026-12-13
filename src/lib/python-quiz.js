import cases from './python-quiz.json';
import { tag, challengeHash, challengeUrl, utcDay, featured, fromHash, testFile, progress, complete } from './python-lab.mjs';

const el=id=>document.getElementById(id);
const say=(id,value)=>{el(id).textContent=value};
const n=cases.length, key='sj-python-v1';
const buttons=[...el('options').querySelectorAll('button')];
const links=[...el('map').querySelectorAll('a')];
const rows=[...el('repair').querySelectorAll('tbody tr')];
const once=new Set();
function event(label){
  if(once.has(label))return;
  once.add(label);
  window.gtag?.('event','python_'+label);
}
let active=0, data=progress(null,n), local=true;
try{data=progress(localStorage.getItem(key),n)}catch{local=false}
const daily=()=>featured(utcDay(),n);
function paint(){
  const solved=data.solved;
  say('solved',solved.length+' of '+n+' solved');
  el('history').querySelector('progress').value=solved.length;
  const days=[utcDay(),utcDay()-1].includes(data.day)?data.streak:0;
  say('streak',days?' · '+days+' day'+(days===1?'':'s')+' in a row':'');
  say('stored',local?'Progress stays in this browser.':'Progress lasts until you reload this page.');
  links.forEach((a,i)=>{
    const done=solved.includes(i);
    a.textContent=tag(i)+(done?' ✓':'');
    a.setAttribute('aria-label',tag(i)+' '+cases[i].title+(done?', solved':''));
    a.classList.toggle('done',done);
    if(i===active)a.setAttribute('aria-current','step');
    else a.removeAttribute('aria-current');
  });
  el('reset').hidden=!solved.length;
}
function save(){
  try{
    if(data.solved.length)localStorage.setItem(key,JSON.stringify(data));
    else localStorage.removeItem(key);
  }catch{local=false}
  paint();
}
function show(i,focus=false){
  active=i;
  const c=cases[i];
  say('topic',tag(i)+' / '+c.topic+(i===daily()?' · Today':''));
  say('case-title',c.title);
  say('rule',c.rule);
  say('param',c.name);
  say('expr',c.before);
  el('choose').value=String(i);
  el('card').href='/python-cards/'+tag(i)+'.png';
  for(const id of ['copied','feedback'])say(id,'');
  for(const id of ['confirm','repair'])el(id).hidden=true;
  buttons.forEach((button,j)=>{
    button.querySelector('code').textContent=c.tests[j].arg;
    button.querySelector('small').textContent='';
    button.disabled=false;
    button.className='';
  });
  paint();
  if(focus){
    el('case-title').focus({preventScroll:true});
    el('challenge').scrollIntoView({block:'start',behavior:'instant'});
  }
}
function navigate(i){
  if(location.hash===challengeHash(i))show(i,true);
  else location.hash=challengeHash(i);
}
function solve(j){
  const c=cases[active], test=c.tests[j], button=buttons[j];
  event('attempt');
  const fail=test.actual!==test.expected;
  button.className=fail?'found':'passed';
  button.querySelector('small').textContent=fail?'Bug found':'Pass';
  button.disabled=true;
  if(!fail){
    say('feedback','That input gives '+test.actual+', as expected. Try another.');
    return;
  }
  for(const other of buttons)other.disabled=true;
  say('feedback','You found it. Expected '+test.expected+', got '+test.actual+'.');
  say('reason',c.reason);
  say('fix',c.after);
  rows.forEach((row,i)=>{
    const t=c.tests[i];
    row.classList.toggle('failed',i===j);
    [t.arg,t.actual,t.expected].forEach((v,k)=>row.cells[k].textContent=v);
  });
  if(data.day!==null&&data.day<utcDay())event('return_solve');
  event('solved');
  const hadAll=data.solved.length===n;
  data=complete(data,active,utcDay());
  if(!hadAll&&data.solved.length===n)event('all_solved');
  save();
  el('repair').hidden=false;
  say('next',data.solved.length===n?'Practice another →':'Next unsolved challenge →');
  el('repair').querySelector('h3').tabIndex=-1;
  el('repair').querySelector('h3').focus({preventScroll:true});
  if(el('repair').getBoundingClientRect().top>innerHeight-95)el('feedback').scrollIntoView({block:'start'});
}
buttons.forEach((b,j)=>b.onclick=()=>solve(j));
el('next').onclick=()=>{
  event('next');
  let i=(active+1)%n;
  if(data.solved.length<n)while(data.solved.includes(i))i=(i+1)%n;
  navigate(i);
};
el('today').onclick=()=>navigate(daily());
el('choose').onchange=e=>navigate(Number(e.target.value));
el('copy-case').onclick=async()=>{
  const i=active,link=challengeUrl(i);
  try{
    await navigator.clipboard.writeText(link);
    if(i===active)say('copied','Link copied. Your progress stays private.');
    event('link_copied');
  }catch{if(i===active)say('copied','Copy this link manually. '+link)}
};
if(navigator.share){
  el('share-case').hidden=false;
  el('share-case').onclick=async()=>{
    const i=active;
    try{
      await navigator.share({title:'Python quiz '+tag(i),text:cases[i].title+' — Which input breaks this Python function?',url:challengeUrl(i)});
      event('share_action');
    }catch(e){if(e.name!=='AbortError'&&i===active)say('copied','Use Copy challenge link to share this exercise.')}
  };
}
el('script-file').onclick=()=>{
  const href=URL.createObjectURL(new Blob([testFile(cases[active],active)],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=href;
  link.download='challenge_'+tag(active)+'.py';
  document.body.append(link);
  link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(href),30000);
  event('test_saved');
};
el('card').onclick=()=>event('image_click');
el('kit').onclick=()=>event('kit_click');
el('reset').onclick=()=>{el('confirm').hidden=false;el('cancel').focus()};
el('cancel').onclick=()=>{el('confirm').hidden=true;el('reset').focus()};
el('erase').onclick=()=>{data=progress(null,n);save();show(active,true)};
const open=focus=>show(fromHash(location.hash,n,daily()),focus);
window.addEventListener('hashchange',()=>open(document.activeElement!==el('choose')));
window.addEventListener('storage',e=>{
  if(e.key===key||e.key===null){data=progress(e.newValue,n);paint()}
});
open(false);
for(const id of ['toolbar','actions','history','options'])el(id).hidden=false;
