import {projectCall} from './project-call.mjs';
import {coastEvent,calendar,dateOf,dateText,stamp} from './coast-event.mjs';
import {clock,inZone} from './zone-converter.mjs';

const el=id=>document.getElementById(id);
const date=el('on'),time=el('at'),length=el('length'),zone=el('coast'),fixed=el('fixed'),choice=el('occurrence');
const sent=new Set();
function track(action){
  if(sent.has(action))return;
  sent.add(action);
  window.gtag?.('event','coast_'+action);
}
let result,clearCall;
function paint(reset=true){
  clearCall?.();
  const pick=reset?'':choice.value;
  const input={date:date.value,time:time.value,minutes:length.value,east:zone.value==='east',fixed:fixed.checked,choice:pick};
  result=coastEvent(input);
  el('manual').hidden=true;
  el('manual').value=el('status').textContent='';
  el('which').hidden=!result.choices?.length;
  if(result.choices?.length){
    choice.replaceChildren(new Option('Choose a start',''),...result.choices.map((s,i)=>new Option(s,String(i))));
    choice.value=pick;
  }
  el('issue').textContent=result.error||'';
  el('answer').hidden=el('copy').disabled=el('save').disabled=!!result.error;
  if(result.error)return;
  result.lines.forEach(({a,b,next},i)=>{
    el('date-'+i).textContent=dateText(a);
    el('start-'+i).textContent=stamp(a);
    el('end-'+i).textContent='Ends '+stamp(b)+(next?' · '+dateText(b):'');
  });
  el('notice').textContent=result.note;
}
function current(){
  const east=zone.value==='east';
  const key=fixed.checked?(east?'-05:00':'-08:00'):(east?'America/New_York':'America/Los_Angeles');
  const t=inZone(Math.floor(Date.now()/60000)*60,key);
  date.value=dateOf(t);
  time.value=clock(t,true);
  paint();
  if(result.choices?.length){
    choice.value=String(result.choices.findIndex(option=>option.startsWith(stamp(t)+' ')));
    paint(false);
  }
}
for(const input of [zone,date,time,fixed,length,choice]){
  input.addEventListener('input',()=>{
    paint(input!==length&&input!==choice);
    track('edit');
    if(input===zone&&zone.value==='east')track('reverse');
  });
}
el('now').onclick=()=>{current();track('now')};
for(const [id,d,t,m] of [['late','2027-01-15','21:00',90],['spring','2027-03-14','00:30',60],['fall','2027-11-07','00:30',60]]){
  el(id).onclick=()=>{
    date.value=d;
    time.value=t;
    zone.value='west';
    fixed.checked=false;
    length.value=String(m);
    paint();
    el('event').scrollIntoView({block:'start'});
    zone.focus({preventScroll:true});
    track(id);
  };
}
el('copy').onclick=async()=>{
  const output=result;
  if(output.error)return;
  try{
    await navigator.clipboard.writeText(output.description);
    if(result!==output)return;
    el('status').textContent='Copied both times.';
    track('copy');
  }catch{
    if(result!==output)return;
    const area=el('manual');
    area.value=output.description;
    area.hidden=false;
    area.focus();
    area.select();
    el('status').textContent='Copy the selected times below.';
    track('manual');
  }
};
el('save').onclick=()=>{
  if(result.error)return;
  const url=URL.createObjectURL(new Blob([calendar(result)],{type:'text/calendar;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='pacific-eastern-'+date.value+'.ics';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  el('status').textContent='Open the .ics file to add this event to your calendar.';
  track('calendar');
};
current();
clearCall=projectCall((d,t)=>{
  date.value=d;
  time.value=t;
  zone.value='west';
  fixed.checked=false;
  length.value='60';
  paint();
},track);
el('event').removeAttribute('inert');
document.querySelector('.coast .tool-loading')?.remove();
