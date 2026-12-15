import {deviceDate} from './date-offset.mjs';
import {countTo,readTarget,nextDate,squares,checkpoints,longDate,embedCode,calendarFile} from './countdown.mjs';

const get=id=>document.getElementById(id);
const field=get('target'),output=get('count-output');
const track=action=>window.gtag?.('event','until_'+action);
const short=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const month=new Intl.DateTimeFormat('en-US',{month:'short',timeZone:'UTC'});
const presets=[...document.querySelectorAll('[data-date]')];
let day,active,used=false;

function draw(){
  day=deviceDate();
  const result=countTo(day,field.value);
  active=result;
  get('today-label').textContent='Today is '+longDate(day)+'.';
  get('status').textContent=get('embed-status').textContent='';
  get('manual').hidden=true;
  output.hidden=!result;
  get('sheet').hidden=!result;
  get('date-error').textContent=result?'':'Choose a valid date from 1900 through 2200.';
  for(const button of presets)button.setAttribute('aria-pressed',String(nextDate(day,button.dataset.date)===field.value));
  if(!result)return;
  const {target,direction,days}=result;
  get('headline').textContent=result.headline;
  get('when').textContent=result.label;
  get('detail').textContent=result.detail;
  get('month').textContent=month.format(new Date(target));
  get('number').textContent=String(+target.slice(8));
  get('link').value=result.url;
  get('snippet').value=embedCode(result);
  get('preview').href=result.frame;
  get('print').hidden=direction!=='until';
  get('calendar').hidden=direction==='since';
  get('bundle').hidden=!days;
  get('range').href='/days-from-today/#between='+[day,target,0,0].join(',');
  get('moments').replaceChildren(...checkpoints(result).map(row=>{
    const li=document.createElement('li');
    const strong=document.createElement('strong');
    strong.textContent=row.label;
    const time=document.createElement('time');
    time.dateTime=row.date;
    time.textContent=longDate(row.date);
    li.append(strong,time);
    return li;
  }));
  const grid=squares(result);
  get('paper-title').textContent=result.label;
  get('paper-note').textContent=grid.length?
    (days>90?'Final 90 days. ':'')+'Cross off each date at bedtime. The big number shows how many nights are left that morning.':
    result.headline+' · '+longDate(day);
  get('tiles').replaceChildren(...grid.map(({date,left})=>{
    const cell=document.createElement('div');
    const n=document.createElement('b');
    n.textContent=String(left);
    cell.append(n,short.format(new Date(date)));
    return cell;
  }));
}
function load(){
  const today=deviceDate();
  const target=readTarget(location.hash,today);
  const invalid=location.hash.startsWith('#until=')&&!target;
  field.value=target||(invalid?'':nextDate(today,'01-01'));
  draw();
  if(invalid)get('date-error').textContent='This countdown link has an invalid date. Pick another date above.';
  if(target)track(new URLSearchParams(location.search).get('via')==='widget'?'widget_visit':'link_open');
}
function update(){
  draw();
  if(active){
    history.replaceState(history.state,'','#until='+active.target);
    if(!used){used=true;track('used')}
  }else if(location.hash.startsWith('#until=')){
    history.replaceState(history.state,'',location.pathname+location.search);
  }
}
function refresh(){
  if(day!==deviceDate())draw();
}
field.oninput=update;
for(const button of presets)button.onclick=()=>{
  field.value=nextDate(deviceDate(),button.dataset.date);
  update();
};
for(const [button,id,message] of [['share','link','status'],['embed-copy','snippet','embed-status']]){
  get(button).onclick=async()=>{
    refresh();
    if(!active)return;
    const input=get(id),value=input.value;
    try{
      await navigator.clipboard.writeText(value);
      track(id==='link'?'copied':'widget_copy');
      if(input.value===value&&active)get(message).textContent=id==='link'?'Countdown link copied.':'Embed code copied.';
    }catch{
      if(input.value!==value||!active)return;
      if(id==='link')get('manual').hidden=false;
      input.focus();input.select();
      get(message).textContent='Text selected. Use Copy on your device.';
    }
  };
}
get('print').onclick=()=>{
  refresh();
  if(active?.direction==='until'){track('print');window.print()}
};
for(const id of ['single','bundle'])get(id).onclick=()=>{
  refresh();
  if(!active)return;
  const file=calendarFile(active,id==='bundle');
  if(!file)return;
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([file],{type:'text/calendar;charset=utf-8'}));
  a.download='countdown-'+active.target+(id==='bundle'?'-checkpoints':'')+'.ics';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  track(id);
};
window.addEventListener('hashchange',()=>{if(!location.hash||location.hash.startsWith('#until='))load()});
window.addEventListener('pageshow',refresh);
window.addEventListener('beforeprint',refresh);
document.addEventListener('visibilitychange',refresh);
setInterval(refresh,15000);
load();
get('tool').hidden=false;
