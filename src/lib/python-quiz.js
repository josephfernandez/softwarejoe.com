import cases from './python-quiz.json';
import { studyPlan, localToday, ical } from './practice-calendar.mjs';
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
  previewPlan();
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
el('get-notebook').onclick=()=>event('notebook_click');
el('python-colab').onclick=()=>event('colab_click');
for(const reveal of el('fourth-test').querySelectorAll('.reveal')){
  reveal.ontoggle=()=>{if(reveal.open)event('fourth_test')};
}
el('reset').onclick=()=>{el('confirm').hidden=false;el('cancel').focus()};
el('cancel').onclick=()=>{el('confirm').hidden=true;el('reset').focus()};
el('erase').onclick=()=>{data=progress(null,n);save();show(active,true)};
const start=el('practice-date');
start.value=localToday();
const dateFormat=new Intl.DateTimeFormat('en-US',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const formatted=date=>dateFormat.format(new Date(date+'T00:00:00Z'));
function previewPlan(){
  let entries=[],message='',invalid=false;
  const list=el('schedule-list');
  list.replaceChildren();
  say('plan-message','');
  try{
    entries=studyPlan(start.value,el('pace').value,Number(el('plan-size').value),cases,el('skip').checked?data.solved:[]);
    if(!entries.length)message='All 28 solved! Uncheck “Skip challenges I’ve solved” to practice again.';
  }catch(error){message=error.message;invalid=true}
  const hasPlan=entries.length>0;
  for(const id of ['calendar-download','plan-print'])el(id).disabled=!hasPlan;
  el('preview').hidden=!hasPlan;
  start.setAttribute('aria-invalid',String(invalid));
  if(hasPlan){
    message=entries.length===1?'1 exercise on '+formatted(entries[0].date):
      entries.length+' exercises from '+formatted(entries[0].date)+' to '+formatted(entries.at(-1).date);
    for(const entry of entries){
      const li=document.createElement('li'),date=document.createElement('time'),link=document.createElement('a');
      date.dateTime=entry.date;date.textContent=formatted(entry.date);
      link.textContent=tag(entry.i)+' · '+entry.title;
      link.href=challengeHash(entry.i);
      link.onclick=e=>{e.preventDefault();navigate(entry.i)};
      li.append(date,link);list.append(li);
    }
  }
  say('plan-range',message);
  return entries;
}
el('study').oninput=()=>{previewPlan();event('plan_changed')};
el('preview').querySelector('summary').onclick=()=>{if(!el('preview').open)event('plan_preview')};
el('calendar-download').onclick=()=>{
  const plan=previewPlan();
  if(!plan.length)return;
  const href=URL.createObjectURL(new Blob([ical(plan)],{type:'text/calendar;charset=utf-8'}));
  const download=document.createElement('a');
  download.href=href;
  download.download='software-joe-python.ics';
  document.body.append(download);
  download.click();
  download.remove();
  setTimeout(()=>URL.revokeObjectURL(href),30000);
  say('plan-message','Open software-joe-python.ics in your calendar app to import the exercises.');
  event('calendar_click');
};
el('plan-print').onclick=()=>{
  if(!previewPlan().length)return;
  const preview=el('preview'),wasOpen=preview.open;
  preview.open=true;
  const links=el('schedule-list').querySelectorAll('a');
  for(const link of links)link.href='https://softwarejoe.com/python-quiz/?utm_source=python_checklist&utm_medium=referral&utm_campaign=python_quiz'+link.hash;
  document.body.classList.add('printing-practice');
  window.addEventListener('afterprint',()=>{
    document.body.classList.remove('printing-practice');
    for(const link of links)link.href=link.hash;
    preview.open=wasOpen;
  },{once:true});
  event('plan_print');
  window.print();
};
el('study').hidden=false;
const open=focus=>show(fromHash(location.hash,n,daily()),focus);
window.addEventListener('hashchange',()=>{
  if(!location.hash||location.hash.startsWith('#case-'))open(document.activeElement!==el('choose'));
});
window.addEventListener('storage',e=>{
  if(e.key===key||e.key===null){data=progress(e.newValue,n);paint()}
});
open(false);
if(location.hash==='#study')el('study').scrollIntoView({behavior:'instant'});
for(const id of ['toolbar','actions','history','options'])el(id).hidden=false;
