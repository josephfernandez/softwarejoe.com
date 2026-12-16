import {projectCall} from './project-call.mjs';
import {clock,inZone} from './zone-converter.mjs';
import {WEST,FIXED,INDIA,dateOf,date,time,plan,span,listText,csv,calendar} from './pacific-shift.mjs';

const el=id=>document.getElementById(id);
const value=id=>el(id).value;
const set=(id,v)=>el(id).value=v;
const text=(id,s)=>el(id).textContent=s;
const modes={single:'time',range:'shift',week:'week'};
const sent=new Set();
const track=key=>{
  if(sent.has(key))return;
  sent.add(key);
  window.gtag?.('event','pacific_shift_'+key);
};
let mode='time',result,clearCall;
function paint(reset=true){
  clearCall?.();
  const reverse=value('from')==='india',fixed=value('rule')==='fixed';
  const shift=mode!=='time',week=mode==='week';
  for(const [id,v] of Object.entries(modes))el(id).setAttribute('aria-pressed',String(mode===v));
  for(const id of ['end','end-day'])el(id).parentElement.hidden=!shift;
  text('date-label',week?'Date in week':'Date at origin');
  text('time-label',shift?'Start time':reverse?'India time':'Pacific time');
  const first=reset?'':value('first'),last=reset?'':value('last');
  result=plan({day:value('day'),start:value('start'),end:value('end'),next:value('end-day')==='next',reverse,fixed,mode,first,last});
  for(const [id,choice] of [['first',first],['last',last]]){
    const options=result.choices?.[id];
    el(id).parentElement.hidden=!options;
    el(id).replaceChildren(new Option('Select time',''),...(options||[]).map((label,i)=>new Option(label,String(i))));
    el(id).value=options?choice:'';
  }
  el('manual').hidden=true;
  set('manual','');
  text('feedback','');
  el('exports').hidden=!!result.error;
  el('calendar').hidden=!shift;
  el('schedule').hidden=el('assumptions').hidden=!week||!!result.error;
  el('schedule').replaceChildren();
  for(const key of ['answer','target','origin','note'])text(key,'');
  if(result.error){
    text('label','Check your schedule');
    text('target',result.error);
    return;
  }
  const row=result.rows[0];
  const destination=reverse?(fixed?'Fixed PST':'Los Angeles'):'India';
  if(week){
    text('label','Weekend hours in '+destination);
    text('answer',span(result.weekend));
    text('target',span(result.minutes)+' total across five shifts');
    text('origin','Week starting '+date(row.a));
    text('note',row.local?'Fixed PST selected. See Los Angeles local times below.':'See all five dates below.');
    for(const r of result.rows){
      const item=document.createElement('li');
      for(const v of [r.source,r.target]){
        const cell=document.createElement('span');
        cell.textContent=v;
        item.append(cell);
      }
      if(r.weekend||r.local){
        const extra=document.createElement('small');
        extra.textContent=[r.weekend?span(r.weekend)+' on the weekend in '+destination+'.':'',r.local?'Los Angeles local time · '+r.local:''].filter(Boolean).join(' ');
        item.append(extra);
      }
      item.classList.toggle('weekend',!!r.weekend);
      el('schedule').append(item);
    }
  }else{
    text('label',destination+' · '+date(row.x));
    text('answer',time(row.x));
    text('target',shift?'Ends '+time(row.y)+' · '+date(row.y):result.note);
    text('origin','From '+row.source);
    text('note',[shift?result.note:'',row.local?'Los Angeles local time · '+row.local:''].filter(Boolean).join(' '));
  }
}
function now(){
  mode='time';
  const zone=value('from')==='india'?INDIA:value('rule')==='fixed'?FIXED:WEST;
  const t=inZone(Math.floor(Date.now()/60000)*60,zone);
  set('day',dateOf(t));
  set('start',clock(t,true));
  paint();
  if(result.choices?.first){
    set('first',String(result.choices.first.findIndex(v=>v.startsWith(time(t)+' '))));
    paint(false);
  }
}
function overnight(){
  if(value('start')&&value('end'))set('end-day',value('end')<value('start')?'next':'same');
}
for(const [id,v] of Object.entries(modes))el(id).onclick=()=>{
  if(mode==='time'&&v!=='time')overnight();
  mode=v;
  paint(false);
  track(v);
};
for(const id of ['day','start','end','end-day','rule','from','first','last']){
  el(id).addEventListener('input',()=>{
    if(id==='start'||id==='end')overnight();
    if(id==='end'||id==='end-day')set('last','');
    paint(['day','rule','from','start'].includes(id));
    if(id==='from'&&value(id)==='india')track('reverse');
    if(id==='first'||id==='last')track('repeat');
    if(id==='rule'&&value(id)==='fixed')track('fixed');
    if(!result.error)track('edit');
  });
}
el('now').onclick=()=>{now();track('now')};
for(const id of ['winter','summer','reverse-week'])el(id).onclick=()=>{
  mode='week';
  set('day',id==='summer'?'2027-07-16':'2027-01-15');
  set('start','09:00');set('end','17:00');set('end-day','same');
  set('from',id==='reverse-week'?'india':'west');
  set('rule','city');
  paint();
  el('shift').scrollIntoView({block:'start'});
  el('week').focus({preventScroll:true});
  track('sample');
};
el('copy').onclick=async()=>{
  const prior=result;
  if(prior.error)return;
  const s=listText(prior);
  try{
    await navigator.clipboard.writeText(s);
    track('copy');
    if(result===prior)text('feedback','Copied both local schedules.');
  }catch{
    if(result!==prior)return;
    set('manual',s);
    el('manual').hidden=false;
    el('manual').focus();el('manual').select();
    text('feedback','Select and copy the schedule below.');
  }
};
for(const key of ['calendar','csv'])el(key).onclick=()=>{
  const event=key==='calendar';
  if(result.error||event&&mode==='time')return;
  const blob=new Blob([event?calendar(result):csv(result)],{type:'text/'+key+';charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;link.download='pacific-india.'+(event?'ics':'csv');
  link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  text('feedback',event?'Check your downloads. Review the dates before importing.':'Check your downloads for pacific-india.csv.');
  track(key);
};
now();
clearCall=projectCall((d,start,end)=>{
  mode='shift';
  set('day',d);set('start',start);set('end',end);
  set('from','west');set('end-day','same');set('rule','city');
  paint();
},track);
el('shift').removeAttribute('inert');
document.querySelector('.pacific .tool-loading')?.remove();
