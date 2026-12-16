import { calendar,remainingRange } from './calendar.mjs';

const el=id=>document.getElementById(id);
const planner=el('planner');
const label=new Intl.DateTimeFormat('en-US',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const format=date=>label.format(new Date(date+'T00:00:00Z'));
let between=true;
let tracked=false;
function render(){
  const settings={
    start:el('start').value,end:el('end').value,
    include:el('include').checked, includeEnd:el('include-end').checked, federal:el('federal').checked,
    week:[...planner.querySelectorAll('fieldset input:checked')].map(n=>Number(n.value)),
    hours:el('daily').value.trim(), closures:el('closed').value.split(/[,\s]+/).filter(Boolean)
  };
  if(!between)settings.offset=el('days').value;
  const result=calendar(settings);
  el('error').textContent=result.error||'';
  el('answer').hidden=el('breakdown').hidden=!!result.error;
  el('counted').hidden=true;
  if(result.error)return;
  el('landing').textContent=between?'':'Result · '+format(result.finish);
  if(!between)el('bounds').textContent='Start date excluded. '+(settings.federal?'Observed US holidays skipped.':'US holiday calendar off.');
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
  const counted=el('counted');
  counted.hidden=between||result.total>10;
  const dates=counted.querySelector('ol');
  dates.replaceChildren();
  if(!counted.hidden){
    for(const row of result.rows){
      if(!row.hours)continue;
      const li=document.createElement('li');
      li.textContent=format(row.date);
      dates.append(li);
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
    el('bounds').textContent=between?'Only scheduled workdays count.':'Counting starts the day after or before your start date.';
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
    el('include').checked=el('include-end').checked=true;
    update();
  };
});
const used=new Set();
function track(action){
  if(used.has(action))return;
  used.add(action);
  window.gtag?.('event','business_days_'+action);
}
function remaining(period){
  const {start,end}=remainingRange(period);
  setMode(true);
  el('start').value=start;
  el('end').value=end;
  el('include').checked=el('include-end').checked=true;
  update();
  track('rest_'+period);
}
for(const button of planner.querySelectorAll('[data-rest]')){
  button.onclick=()=>remaining(button.dataset.rest);
}
el('controls').addEventListener('input',update);
el('include-end').onchange=()=>track('end_date');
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
  if(['#rest-year','#rest-month','#five-days'].includes(location.hash)){
    if(location.hash==='#five-days'){
      el('start').value=remainingRange('month').start;
      el('days').value='5';
      setMode(false);
      render();
      track('five');
    }else remaining(location.hash.slice(6));
    planner.scrollIntoView({block:'start',behavior:'instant'});
    return;
  }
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
for(const link of document.querySelectorAll('a[href="#five-days"],a[href^="#rest-"]')){
  link.onclick=e=>{
    if(location.hash===link.hash&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
      e.preventDefault();
      openCount();
    }
  };
}
openCount();
window.addEventListener('hashchange',openCount);
render();
window.addEventListener('pageshow',render);
