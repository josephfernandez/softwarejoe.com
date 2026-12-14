import {compareDates,deviceDate,dateFile} from './date-offset.mjs';

const byId=id=>document.getElementById(id);
const start=byId('start'),offset=byId('offset'),federal=byId('federal');
const presets=Array.from(document.querySelectorAll('[data-quick-days]'));
const table=Array.from(document.querySelectorAll('[data-span]'));
const dateFormat=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const weekday=new Intl.DateTimeFormat('en-US',{weekday:'long',timeZone:'UTC'});
const format=(date,fmt=dateFormat)=>date?fmt.format(new Date(date+'T00:00:00Z')):'—';
const track=name=>window.gtag?.('event','date_'+name);
let automatic=true;
let used=false;

function show(){
  const result=compareDates(start.value,offset.value,federal.checked);
  for(const button of presets)button.setAttribute('aria-pressed',String(result.days===Number(button.dataset.quickDays)));
  byId('error').textContent=result.error||'';
  byId('outputs').hidden=!!result.error;
  if(result.error)return;
  const {date,business,days,weekends,holidays=[]}=result;
  const count=Math.abs(days),sign=Math.sign(days);
  for(const [key,value] of [['calendar',date],['business',business]]){
    byId(key+'-label').textContent=count+' '+key+' day'+(count===1?'':'s');
    byId(key+'-date').textContent=format(value);
    byId(key+'-day').textContent=value?format(value,weekday):'Check settings';
  }
  document.querySelector('[data-save="business"]').disabled=!business;
  byId('notice').textContent=result.warning||'';
  const skip=business?' Skipped '+weekends+' weekend day'+(weekends===1?'':'s')+
    (holidays.length?' and '+holidays.length+' holiday'+(holidays.length===1?'':'s'):'')+' for the business date.':'';
  byId('count').textContent='Counting '+(sign>0?'forward':'back')+' from '+format(start.value)+', excluding the start date.'+skip;
  byId('holidays').hidden=!holidays.length;
  byId('holidays').querySelector('ul').replaceChildren(...holidays.map(row=>{
    const li=document.createElement('li');
    li.textContent=format(row.date)+' · '+row.status;
    return li;
  }));
  const when=start.value===deviceDate()?'today':format(start.value);
  byId('other-dates').textContent='More dates '+(sign>0?'from ':'before ')+when;
  let missing=false;
  for(const button of table){
    const n=sign*Number(button.dataset.span);
    const pair=compareDates(start.value,n,federal.checked);
    const cells=button.closest('tr').cells;
    cells[1].textContent=format(pair.date);
    cells[2].textContent=format(pair.business);
    if(!pair.business)missing=true;
    button.textContent=String(n);
    button.setAttribute('aria-pressed',String(n===days));
  }
  byId('table-note').hidden=!missing;
  byId('custom').href='/business-days-calculator/#count='+[start.value,days,Number(federal.checked)].join(',');
  return result;
}

function change(){
  if(show()&&!used){used=true;track('used')}
}
function rollover(){
  if(automatic&&start.value!==deviceDate()){
    start.value=deviceDate();
    show();
  }
}
start.oninput=()=>{automatic=false;change()};
offset.oninput=federal.onchange=change;
byId('today').onclick=()=>{
  automatic=true;
  start.value=deviceDate();
  change();
};
for(const button of presets){
  button.onclick=()=>{
    offset.value=button.dataset.quickDays;
    change();
    track('preset');
  };
}
for(const button of table){
  button.onclick=()=>{
    offset.value=button.textContent;
    change();
    offset.focus({preventScroll:true});
    byId('review').scrollIntoView({block:'start'});
    track('preset');
  };
}
for(const button of document.querySelectorAll('[data-save]')){
  button.onclick=()=>{
    rollover();
    const result=show();
    const kind=button.dataset.save;
    if(!result||(!result.business&&kind==='business'))return;
    const blob=new Blob([dateFile(result,kind)],{type:'text/calendar;charset=utf-8'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download=kind+'-'+(kind==='calendar'?result.date:result.business)+'.ics';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
    track('save_'+kind);
  };
}
start.value=deviceDate();
if(location.hash==='#review'){
  offset.value='10';
  federal.checked=true;
}
show();
byId('review').removeAttribute('inert');
window.addEventListener('pageshow',()=>{rollover();show()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)rollover()});
setInterval(rollover,30000);
