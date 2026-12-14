import {cases,clockSpan,seconds,span,timeLabel,totals} from './duration.mjs';

const el=id=>document.getElementById(id);
const text=(id,s)=>el(id).textContent=s;
const labels=['start','end'];
const number=n=>n.toLocaleString('en-US',{maximumFractionDigits:4});
const local=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const common=[local,'UTC','America/Los_Angeles','America/New_York','Europe/London','Asia/Tokyo','Australia/Sydney'];
const zones=[...new Set([...common,...(Intl.supportedValuesOf?.('timeZone')||[])])];
let dated=false,revision=0,copyText='',initialized=false;
const seen=new Set();
function track(name){
  if(seen.has(name))return;
  seen.add(name);
  window.gtag?.('event','duration_'+name);
}

function setDates(){
  if(initialized)return;
  const now=new Date();
  const today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
  for(const key of labels){
    const zone=el(key+'-zone');
    for(const z of zones)zone.add(new Option(z.replaceAll('_',' '),z));
    el(key+'-date').value=today;
  }
  initialized=true;
}

function occurrences(key,point,choice){
  const pick=el(key+'-which');
  const repeat=point.options?.length===2;
  el(key+'-repeat').hidden=!repeat;
  if(!repeat){pick.replaceChildren();return;}
  const value=choice??pick.value;
  pick.replaceChildren(new Option('Choose…',''));
  point.options.forEach((p,i)=>pick.add(new Option((i?'Second':'First')+' · UTC'+p.offset,String(i))));
  pick.value=value;
  pick.setAttribute('aria-invalid',String(value===''));
}

function line(left,right){
  const row=document.createElement('div');
  const caption=document.createElement('span');
  caption.textContent=left;
  const value=document.createElement('b');
  value.textContent=right;
  row.append(caption,value);
  el('steps').append(row);
}

async function update(action='',sample={}){
  const stamp=++revision;
  copyText='';
  text('duration-error','');
  text('confirmation','');
  el('manual').hidden=true;
  el('copy').disabled=true;
  el('answer').hidden=true;
  for(const input of el('duration').querySelectorAll('[aria-invalid]'))input.removeAttribute('aria-invalid');
  function fail(reason,key){
    if(key)el(key).setAttribute('aria-invalid','true');
    text('duration-error',reason);
  }
  const detailed=el('seconds').checked;
  for(const label of document.querySelectorAll('[data-seconds]'))label.hidden=!detailed;
  const [start,end]=labels.map(k=>seconds(el(k).value,detailed?el(k+'-sec').value:'0'));
  for(const [i,t] of [start,end].entries()){
    if(!Number.isFinite(t)){
      const key=labels[i];
      const badTime=!Number.isFinite(seconds(el(key).value));
      return fail(badTime?'Enter the '+key+' time in hours and minutes.':'Enter '+key+' seconds from 0 to 59.',badTime?key:key+'-sec');
    }
  }
  let result;
  let context=timeLabel(start)+' → '+timeLabel(end);
  if(dated){
    text('confirmation','Checking time zones…');
    let lib;
    try{lib=await import('./duration-zone.mjs');}
    catch{
      if(stamp===revision){text('confirmation','');fail('Time zone data could not load. Check your connection or use Two times.');}
      return;
    }
    if(stamp!==revision)return;
    text('confirmation','');
    const points=labels.map((key,i)=>{
      const p=lib.resolveTime(el(key+'-date').value,i?end:start,el(key+'-zone').value);
      occurrences(key,p,i?sample.second:sample.first);
      return p;
    });
    const invalid=points.findIndex(p=>p.error);
    if(invalid>=0){
      const key=labels[invalid];
      const reason=points[invalid].error;
      return fail((invalid?'End. ':'Start. ')+reason,key+(reason.includes('date')?'-date':''));
    }
    result=lib.datedSpan(...points,el('start-which').value,el('end-which').value);
    if(result.error)return fail(result.error);
    context=labels.map((k,i)=>el(k+'-date').value+' '+timeLabel(i?end:start)+' '+el(k+'-zone').value+' (UTC'+(i?result.b:result.a).offset+')').join(' → ');
  }else{
    result=clockSpan(start,end,el('day').value);
    if(result.tomorrow)context+=' next day';
  }
  const t=totals(result.elapsed,el('break').value);
  if(t.error)return fail(t.error,'break');
  el('answer').querySelector('.result').classList.toggle('long',t.net>=86400||t.net%60!==0);
  text('kind',t.rest?'After break':'Elapsed time');
  text('duration-value',span(t.net));
  text('duration-day',dated?'With time zones':result.tomorrow?'Ends next day':'Same day');
  text('decimal',number(t.hours));
  text('minutes',number(t.minutes));
  text('total-sec',number(t.net));
  text('how',dated?'Compare both times in UTC':'Count forward');
  el('steps').replaceChildren();
  if(dated){
    line('Start · UTC'+result.a.offset,result.a.utc);
    line('End · UTC'+result.b.offset,result.b.utc);
  }else{
    if(!result.steps.length)line('Same time on the same day','0 min');
    for(const step of result.steps){
      const crosses=Math.floor(step.to/86400)>Math.floor(step.from/86400);
      line(timeLabel(step.from)+' → '+timeLabel(step.to)+(crosses?' next day':''),span(step.elapsed));
    }
  }
  text('deduction',t.rest?span(result.elapsed)+' elapsed − '+span(t.rest)+' break = '+span(t.net):'');
  copyText=context+'\nElapsed time · '+span(result.elapsed)+(t.rest?'\nBreak · '+span(t.rest)+'\nAfter break · '+span(t.net):'')+
    '\n'+number(t.hours)+' hours · '+number(t.minutes)+' minutes · '+number(t.net)+' seconds';
  el('copy').disabled=false;
  el('answer').hidden=false;
  if(action)track(action);
}

function configure(value){
  dated=value;
  if(dated)setDates();
  el('simple').setAttribute('aria-pressed',String(!dated));
  el('dated').setAttribute('aria-pressed',String(dated));
  el('day-label').hidden=dated;
  for(const label of document.querySelectorAll('[data-dates]'))label.hidden=!dated;
  for(const key of labels)el(key+'-repeat').hidden=true;
  text('hint',dated?'Use the date and zone shown on each local clock. All zones come from your browser.':
    el('day').value==='next'?'End time is on the following day.':'Auto counts an earlier end time as tomorrow. Equal times give zero.');
}

function loadCase(c,action){
  el('start').value=c.from;
  el('end').value=c.to;
  el('day').value='auto';
  el('break').value=el('start-sec').value=el('end-sec').value='0';
  el('seconds').checked=false;
  configure(!!c.date);
  if(dated){
    el('start-date').value=el('end-date').value=c.date;
    el('start-zone').value=c.zone;
    el('end-zone').value=c.arrival||c.zone;
  }
  update(action,c);
}

el('duration').addEventListener('input',e=>{
  const id=e.target.id;
  if(id==='manual')return;
  if(id==='day')configure(false);
  if(dated){
    for(const key of labels)if(id===key||id===key+'-zone'||id===key+'-date')el(key+'-which').value='';
  }
  update(dated?'dated':'used');
});
el('simple').onclick=()=>{configure(false);update();};
el('dated').onclick=()=>{configure(true);update();};
el('reset').onclick=()=>{
  initialized=false;
  for(const k of labels)el(k+'-zone').replaceChildren();
  loadCase(cases[0]);
  el('start').focus();
};
for(const button of document.querySelectorAll('[data-case]'))button.onclick=()=>{
  const sample=cases.find(c=>c.id===button.dataset.case);
  loadCase(sample,'example');
  el('start').focus({preventScroll:true});
  el('duration').scrollIntoView({block:'start'});
};
el('copy').onclick=async()=>{
  const stamp=revision;
  try{
    await navigator.clipboard.writeText(copyText);
    if(stamp===revision)text('confirmation','Result copied.');
    track('copied');
  }catch{
    if(stamp!==revision)return;
    const manual=el('manual');
    manual.value=copyText;
    manual.hidden=false;
    manual.select();
    text('confirmation','Select and copy the result below.');
  }
};
el('zone-source').onclick=()=>track('source');
el('duration').removeAttribute('inert');
el('examples').hidden=el('try-fall').hidden=false;
configure(false);
update();
