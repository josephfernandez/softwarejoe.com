import { calendar } from './calendar.mjs';

const el=id=>document.getElementById(id);
const planner=el('planner');
const label=new Intl.DateTimeFormat('en-US',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const format=date=>label.format(new Date(date+'T00:00:00Z'));
let between=true;
let tracked=false;
function render(){
  const settings={
    start:el('start').value,end:el('end').value,
    include:el('include').checked, federal:el('federal').checked,
    week:[...planner.querySelectorAll('fieldset input:checked')].map(n=>Number(n.value)),
    hours:el('daily').value.trim(), closures:el('closed').value.split(/[,\s]+/).filter(Boolean)
  };
  if(!between)settings.offset=el('days').value;
  const result=calendar(settings);
  el('error').textContent=result.error||'';
  el('answer').hidden=el('breakdown').hidden=!!result.error;
  if(result.error)return;
  el('landing').textContent=between?'':'Result · '+format(result.finish);
  for(const [id,n] of Object.entries({total:result.total,hours:result.hours,excluded:result.excluded,length:result.rows.length})){
    el(id).textContent=n.toLocaleString('en-US');
  }
  const table=planner.querySelector('tbody');
  table.replaceChildren();
  for(const entry of result.months){
    const row=table.insertRow();
    const th=document.createElement('th');
    th.scope='row';
    th.textContent=entry.month;
    row.append(th);
    for(const val of [entry.scheduled,entry.excluded,entry.days,entry.hours]){
      row.insertCell().textContent=String(val);
    }
  }
  const list=el('reasons').querySelector('ul');
  list.replaceChildren();
  for(const row of result.rows){
    if(row.status==='Working day'||row.status==='Off schedule')continue;
    const li=document.createElement('li');
    li.textContent=format(row.date)+' · '+row.status+
      (settings.week.includes(new Date(row.date+'T00:00:00Z').getUTCDay())?'':' (already off schedule)');
    list.append(li);
  }
  el('reasons').hidden=!list.childElementCount;
  el('export').hidden=!result.rows.length;
  el('monthly').textContent=result.rows.length?'Working days by month':'No dates left in the selected range';
  return result;
}
function update(){
  const result=render();
  if(result&&!tracked){tracked=true;window.gtag?.('event','business_days_used')}
}
function setMode(range){
    between=range;
    el('end-field').hidden=el('boundary').hidden=el('presets').hidden=!between;
    el('offset-field').hidden=between;
    el('range').setAttribute('aria-pressed',String(between));
    el('offset').setAttribute('aria-pressed',String(!between));
    el('bounds').textContent=between?'The end date counts if it’s a workday.':'Counting starts the day after or before your start date.';
}
for(const id of ['range','offset']){
  el(id).onclick=()=>{
    setMode(id==='range');
    update();
  };
}
planner.querySelectorAll('[data-year]').forEach(button=>{
  button.onclick=()=>{
    el('start').value=button.dataset.year+'-01-01';
    el('end').value=button.dataset.year+'-12-31';
    el('include').checked=true;
    update();
  };
});
el('controls').addEventListener('input',update);
el('export').onclick=()=>{
  const result=render();
  if(!result?.rows.length)return;
  const csv=['Date,Status,Hours',...result.rows.map(r=>[r.date,r.status,r.hours].join(','))].join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');
  link.download='business-days-'+el('start').value+'.csv';
  link.href=url;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
  window.gtag?.('event','business_days_csv');
};
function openCount(){
  const match=/^#count=(\d{4}-\d\d-\d\d),(-?[1-9]\d{0,3}),([01])$/.exec(location.hash);
  if(!match||calendar({start:match[1],offset:match[2]}).error)return;
  el('start').value=match[1];
  el('days').value=match[2];
  el('federal').checked=match[3]==='1';
  setMode(false);
  render();
  planner.scrollIntoView({block:'start'});
}
el('controls').removeAttribute('inert');
if(location.hash.startsWith('#count='))openCount();
window.addEventListener('hashchange',openCount);
render();
window.addEventListener('pageshow',render);
