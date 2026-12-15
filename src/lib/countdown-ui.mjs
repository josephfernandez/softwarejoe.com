import {deviceDate} from './date-offset.mjs';
import {suggestedGoal,milestones,milestoneFile,readMilestone,countTo,readTarget,nextDate,squares,checkpoints,longDate,embedCode,calendarFile} from './countdown.mjs';

const get=id=>document.getElementById(id);
const field=get('target'),output=get('count-output');
const track=action=>window.gtag?.('event','until_'+action);
const short=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const month=new Intl.DateTimeFormat('en-US',{month:'short',timeZone:'UTC'});
const presets=[...document.querySelectorAll('[data-date]')];
let day,active,used=false;

const goal=get('goal');
const rows=[...document.querySelectorAll('.goal-row')];
let custom=false,suggestedFor;
function drawGoal(){
  const visible=active.direction!=='until'||custom;
  get('milestone').hidden=!visible;
  get('year-start').setAttribute('aria-pressed',String(active.target===day.slice(0,4)+'-01-01'));
  document.querySelector('main h1').textContent=active.direction==='since'?'Days since calculator':'Days until calculator';
  get('share').textContent=visible?'Copy day counter link':'Copy countdown link';
  get('embed-title').textContent=visible?'Embed the day count only':'Put this countdown on your website';
  if(!visible)return;
  if(!custom&&suggestedFor!==active.target){
    goal.value=String(suggestedGoal(active.days));
    suggestedFor=active.target;
  }
  const dates=milestones(active,goal.value);
  goal.setAttribute('aria-invalid',String(!dates));
  get('goal-error').textContent=dates?'':'Enter a whole number from 1 to '+Math.floor((Date.parse('2200-12-31')-Date.parse(active.target))/86400000).toLocaleString('en-US')+'.';
  get('goal-dates').hidden=!dates;
  get('share').disabled=!dates;
  if(!dates)return;
  get('link').value=active.url.split('#')[0]+'#since='+active.target+','+goal.value;
  dates.forEach(({date,label,relative},i)=>{
    const time=rows[i].querySelector('time');
    rows[i].querySelector('strong').textContent=label+' · '+relative;
    time.dateTime=date;
    time.textContent=longDate(date);
    rows[i].querySelector('button').setAttribute('aria-label','Save '+label+' on '+longDate(date)+' to calendar');
  });
}

function download(file,name){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([file],{type:'text/calendar;charset=utf-8'}));
  a.download=name+'.ics';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
rows.forEach((row,i)=>row.querySelector('button').onclick=()=>{
  refresh();
  if(!active||get('milestone').hidden)return;
  const file=milestoneFile(active,goal.value,i);
  if(!file)return;
  download(file,'milestone-'+row.querySelector('time').dateTime);
  track(i?'elapsed_save':'day_one_save');
});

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
  if(!result){get('year-start').setAttribute('aria-pressed','false');return;}
  const {target,direction,days}=result;
  get('headline').textContent=result.headline;
  get('when').textContent=result.label;
  get('detail').textContent=result.detail;
  get('month').textContent=month.format(new Date(target));
  get('number').textContent=String(+target.slice(8));
  get('link').value=result.url;
  get('share').disabled=false;
  drawGoal();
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
  const saved=readMilestone(location.hash,today);
  const target=saved?.target||readTarget(location.hash,today)||(location.hash==='#since'?today.slice(0,4)+'-01-01':null);
  const invalid=/^#(until|since)=/.test(location.hash)&&!target;
  suggestedFor=null;
  custom=!!saved;
  if(saved)goal.value=saved.goal;
  field.value=target||(invalid?'':nextDate(today,'01-01'));
  draw();
  if(invalid)get('date-error').textContent='This link has an invalid date or milestone. Pick another date above.';
  if(saved){
    if(!get('tool').hidden){
      get('since').scrollIntoView();
      field.focus({preventScroll:true});
    }
    track('milestone_open');
  }
  else if(location.hash==='#since')track('since');
  else if(target)track(new URLSearchParams(location.search).get('via')==='widget'?'widget_visit':'link_open');
}
function update(){
  draw();
  if(active){
    const hash=new URL(get('link').value).hash;
    history.replaceState(history.state,'',hash);
    if(!used){used=true;track('used')}
  }else if(/^#(until|since)/.test(location.hash)){
    history.replaceState(history.state,'',location.pathname+location.search);
  }
}
function refresh(){
  if(day!==deviceDate())draw();
}
field.oninput=()=>{
  if(field.value>deviceDate())custom=false;
  update();
};
goal.oninput=()=>{custom=true;suggestedFor=null;update()};
get('year-start').onclick=()=>{
  suggestedFor=null;
  custom=false;
  field.value=deviceDate().slice(0,4)+'-01-01';
  update();
  track('since');
};
for(const button of presets)button.onclick=()=>{
  custom=false;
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
      track(id==='link'?(value.includes('#since=')?'milestone_copy':'copied'):'widget_copy');
      if(input.value===value&&active)get(message).textContent=id==='link'?'Link copied.':'Embed code copied.';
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
  download(file,'countdown-'+active.target+(id==='bundle'?'-checkpoints':''));
  track(id);
};
window.addEventListener('hashchange',()=>{if(!location.hash||/^#(until=|since(?:=|$))/.test(location.hash))load()});
window.addEventListener('pageshow',refresh);
window.addEventListener('beforeprint',refresh);
document.addEventListener('visibilitychange',refresh);
setInterval(refresh,15000);
load();
get('tool').hidden=false;
