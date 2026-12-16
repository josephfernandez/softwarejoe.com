import {longestBreak,breakCalendar} from './pto.mjs';
import {holidays} from './calendar.mjs';
import {workYear,yearCSV,names,schedules,byMonth,durationLabel,monthCSV} from './work-year.mjs';

const el=id=>document.getElementById('wy-'+id);
const root=document.getElementById('work-year');
const workdays=[...root.querySelectorAll('fieldset input')];
const closed=new Set(Object.keys(holidays)), leave=new Map(), tracked=new Set();
const num=n=>n.toLocaleString('en-US');
const short=date=>new Date(date+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const year=()=>Number(el('year').value);
const monthIndex=()=>Number(el('month').value);
function track(event){
  if(tracked.has(event))return;
  tracked.add(event);
  window.gtag?.('event','work_year_'+event);
}
function node(tag,text,cls){
  const item=document.createElement(tag);
  item.textContent=text;
  if(cls)item.className=cls;
  return item;
}
function button(text,action){
  const b=node('button',text);
  b.type='button';
  b.onclick=action;
  return b;
}
function policies(){
  const list=el('list');
  list.replaceChildren();
  for(const [date,name] of Object.entries(holidays)){
    if(!date.startsWith(String(year())))continue;
    const label=node('label',short(date)+' · '+name);
    const check=document.createElement('input');
    check.type='checkbox';
    check.checked=closed.has(date);
    check.value=date;
    check.onchange=()=>{
      if(check.checked)closed.add(date);
      else closed.delete(date);
      render(true);
    };
    label.prepend(check);
    list.append(label);
  }
}
function calendarGrid(month){
  const grid=el('grid');
  const focused=grid.contains(document.activeElement)?document.activeElement.dataset.date:null;
  grid.replaceChildren();
  for(const row of month.rows){
    const {date,status,name,weekday,shift,work,pto}=row;
    const label=names[weekday]+' '+short(date)+' '+year()+', '+status+(name?', '+name:'')+', '+work+' work hours';
    const day=button(Number(date.slice(-2))+(status==='Half day off'?'½':''),()=>{
      if(leave.has(date))leave.delete(date);
      else leave.set(date,Number(el('portion').value));
      render(true);
      track('leave');
    });
    day.dataset.date=date;
    day.disabled=!shift||status==='Holiday';
    day.title=label;
    day.setAttribute('aria-label',label);
    if(!day.disabled)day.setAttribute('aria-pressed',String(pto>0));
    if(status==='Holiday')day.className='holiday';
    if(date.endsWith('-01'))day.style.gridColumnStart=String(weekday+1);
    grid.append(day);
    if(focused===date)day.focus({preventScroll:true});
  }
  el('prev').disabled=monthIndex()===0;
  el('next').disabled=monthIndex()===11;
  el('monthly').textContent=month.name+' · '+month.days+(month.days===1?' workday · ':' workdays · ')+num(month.hours)+' h';
}
function printCalendar(plan){
  const paper=el('paper');
  const grid=node('div','','print-grid');
  paper.replaceChildren(node('h2',plan.year+' work calendar · Software Joe'),
    node('p','H = holiday     •     V = day off     •     ½ = half day off     •     – = off schedule'),grid);
  const mark={'Holiday':'H','Day off':'V','Half day off':'½','Off schedule':'–','Work':''};
  for(const month of plan.months){
    const box=node('div','','print-month');
    const cells=node('div','','week');
    box.append(node('b',month.name+' · '+month.days+' days · '+num(month.hours)+' h'),cells);
    for(const day of names)cells.append(node('b',day.slice(0,2)));
    for(const r of month.rows){
      const cell=node('span',Number(r.date.slice(-2))+mark[r.status]);
      if(r.date.endsWith('-01'))cell.style.gridColumnStart=String(r.weekday+1);
      cells.append(cell);
    }
    grid.append(box);
  }
}
const details=document.getElementById('work-by-month');
const minutes=el('minutes');
let current;
function monthly(){
  const plan=current;
  const valid=/^\d{1,4}$/.test(minutes.value)&&Number(minutes.value)>0&&Number(minutes.value)<=1440;
  minutes.setAttribute('aria-invalid',String(!valid));
  el('months-csv').disabled=!valid;
  const value=Number(minutes.value);
  const info=valid?byMonth(plan,value):null;
  const result=info?num(value)+(value===1?' minute':' minutes')+' × '+num(info.count)+(info.count===1?' workday':' workdays')+' = '+durationLabel(info.total):'Enter 1 to 1,440 whole minutes.';
  el('result').textContent=result+(info?.skipped?' · '+info.skipped+(info.skipped===1?' short shift skipped':' short shifts skipped'):'');
  function fill(row,days,hours,total){
    row.cells[1].textContent=num(days);
    row.cells[2].textContent=num(hours);
    row.cells[3].textContent=info?durationLabel(total):'—';
  }
  const table=el('table');
  plan.months.forEach((m,i)=>fill(table.tBodies[0].rows[i],m.days,m.hours,info?.rows[i].total));
  fill(table.tFoot.rows[0],plan.working,plan.hours,info?.total);
}
function breakdown(plan,schedule){
  current=plan;
  el('caption').textContent=plan.year;
  const week=names.filter((_,i)=>schedule.days.includes((i+1)%7)).join(', ');
  el('week').textContent=week+' · '+num(Number(schedule.hours))+' h per shift · '+plan.holidayCount+
    (plan.holidayCount===1?' holiday':' holidays')+' on scheduled days · '+num(plan.leaveHours)+' h of personal leave';
  monthly();
}
details.ontoggle=()=>{if(details.open)track('months');};
minutes.oninput=()=>{monthly();if(!el('months-csv').disabled)track('task');};
el('months-csv').onclick=()=>{
  if(el('months-csv').disabled||details.hidden)return;
  download('monthly-hours-'+current.year+'.csv',monthCSV(current,Number(minutes.value)));
  track('months_csv');
};

const pto=document.getElementById('pto-planner');
const budget=el('budget'),startMonth=el('start-month');
let suggestion,applied;

function showBreak(){
  const raw=budget.value.trim(),hours=Number(raw);
  const valid=/^\d{1,3}(\.\d{1,2})?$/.test(raw)&&Number.isInteger(hours*4)&&hours<=240;
  budget.setAttribute('aria-invalid',String(!valid));
  suggestion=applied?.suggestion||(valid?longestBreak(current,hours,Number(startMonth.value),closed):null);
  el('budget-note').textContent=current.year+' · '+el('pattern').selectedOptions[0].text+' · Uses the holiday choices above.';
  el('apply').hidden=!suggestion?.requests.length;
  el('ics').hidden=el('help').hidden=!suggestion;
  el('range').textContent=el('requests').textContent='';
  if(!suggestion){
    el('stretch').textContent=valid?'No full day fits. Try more hours or a different month.':'Enter 0 to 240 hours in quarter-hour steps.';
    return;
  }
  const {start,end,length,requests,hours:used}=suggestion;
  const label=date=>short(date)+', '+date.slice(0,4);
  el('stretch').textContent=length+(length===1?' day off':' days off')+' · '+used+' h of PTO';
  el('range').textContent=label(start)+(length>1?' – '+label(end):'');
  const dates=requests.map(r=>short(r.date)+(r.pto?' (+'+r.work+' h)':''));
  const list=dates.length>10?'all '+dates.length+' remaining shifts in this period':dates.join(', ');
  el('requests').textContent=requests.length?
    (applied?'Marked in your plan for ':'Take time off on ')+list+'.'+(applied?' Editing your plan keeps these days.':''):
    'You already have this time off.';
  el('apply').textContent=applied?'Undo marked days':'Mark days off';
}
pto.ontoggle=()=>{if(pto.open)track('pto_open')};
function editBudget(){
  applied=null;
  showBreak();
  if(suggestion)track('pto_edit');
}
budget.oninput=startMonth.onchange=editBudget;
el('apply').onclick=()=>{
  if(!suggestion?.requests.length)return;
  if(applied){
    for(const {date,pto} of applied.suggestion.requests){
      if(pto)leave.set(date,.5);
      else leave.delete(date);
    }
    applied=null;
    track('pto_undo');
  }else{
    applied={suggestion};
    for(const {date} of suggestion.requests)leave.set(date,1);
    el('month').value=String(Number(suggestion.requests[0].date.slice(5,7))-1);
    track('pto_apply');
  }
  render();
  track('used');
};
el('ics').onclick=()=>{
  if(!suggestion)return;
  download('time-off-'+suggestion.start+'.ics',breakCalendar(suggestion),'text/calendar');
  track('pto_calendar');
};

function render(used=false){
  if(used===true)applied=null;
  const custom=el('pattern').value==='custom';
  el('custom').hidden=!custom;
  const schedule=custom?{days:workdays.filter(n=>n.checked).map(n=>Number(n.value)),hours:el('hours').value.trim()}:schedules[Number(el('pattern').value)];
  const plan=workYear({year:year(),...schedule,closed,leave});
  details.hidden=el('plan').hidden=!!plan.error;
  el('error').textContent=plan.error||'';
  if(plan.error)return;
  el('total').textContent=num(plan.working)+(plan.working===1?' workday · ':' workdays · ')+num(plan.hours)+(plan.hours===1?' hour':' hours');
  el('breakdown').textContent=plan.year+' · '+plan.scheduled+' scheduled days × '+num(Number(schedule.hours))+' h − '+
    num(plan.holidayCount*Number(schedule.hours))+' h holidays − '+num(plan.leaveHours)+' h time off';
  el('overlap').hidden=!plan.overlaps;
  el('overlap').textContent=plan.overlaps+' time-off selection'+(plan.overlaps===1?' falls':'s fall')+' on a day already off. No extra hours deducted.';
  const selected=el('selected');
  selected.replaceChildren();
  for(const date of [...leave.keys()].sort()){
    if(!date.startsWith(String(plan.year)))continue;
    const label=short(date)+(leave.get(date)===.5?' ½':'');
    const chip=button(label+' ×',()=>{
      leave.delete(date);
      render(true);
      (selected.querySelector('button')||el('portion')).focus({preventScroll:true});
    });
    chip.setAttribute('aria-label','Remove time off for '+label);
    selected.append(chip);
  }
  breakdown(plan,schedule);
  showBreak();
  calendarGrid(plan.months[monthIndex()]);
  printCalendar(plan);
  if(used===true)track('used');
  return plan;
}
el('year').onchange=()=>{policies();render(true)};
el('pattern').onchange=()=>render(true);
el('custom').oninput=()=>render(true);
el('month').onchange=()=>render();
for(const [key,direction] of [['prev',-1],['next',1]]){
  el(key).onclick=()=>{
    el('month').value=String(monthIndex()+direction);
    render();
    if(el(key).disabled)el('month').focus({preventScroll:true});
  };
}
for(const key of ['all','none']){
  el(key).onclick=()=>{
    for(const box of el('list').querySelectorAll('input')){
      if(key==='all')closed.add(box.value);
      else closed.delete(box.value);
    }
    policies();
    render(true);
  };
}
el('print').onclick=()=>{track('print');window.print()};
el('download').onclick=()=>{
  const plan=render();
  if(!plan)return;
  download('work-calendar-'+plan.year+'.csv',yearCSV(plan));
  track('csv');
};
function download(name,csv,type='text/csv'){
  const a=document.createElement('a');
  a.download=name;
  a.href=URL.createObjectURL(new Blob([csv],{type:type+';charset=utf-8'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
if(new URLSearchParams(location.search).get('plan')==='batches'){
  el('pattern').value='custom';
  for(const day of workdays)day.checked=['1','3','5'].includes(day.value);
}
el('amount').hidden=el('months-csv').hidden=false;
function reveal(){
  if(location.hash==='#pto-planner'){
    pto.open=true;
    pto.scrollIntoView({behavior:'instant'});
    return;
  }
  if(location.hash!=='#work-by-month')return;
  details.open=true;
  details.scrollIntoView({behavior:'instant'});
}
function init(){policies();render();root.hidden=false}
init();
reveal();
window.addEventListener('hashchange',reveal);
window.addEventListener('pageshow',init);
