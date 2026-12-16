import {directory,registerCities,isWorldCity,worldIndex} from './world-index.mjs';
import {places,cityName,zoneFor,locationIndex,searchPlaces,clean} from './zone-places.mjs';
import {hourlyRows,hourlyCSV,callRows,callCSV} from './zone-chart.mjs';
import {convert,weekly,clock,inZone} from './zone-converter.mjs';
import {meetingOptions,meetingCalendar} from './team-meeting.mjs';
import {span} from './duration.mjs';
import {eventComposer} from './event-compose.mjs';
import {offsetSearch,isOffset} from './zone-offset.mjs';
import {meetingHash,readMeeting} from './zone-link.mjs';

const el=id=>document.getElementById(id);
const text=(id,value)=>el(id).textContent=value;
const from=el('origin'),to=el('destination'),date=el('date'),time=el('time'),choice=el('choice');
const local=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const east='America/New_York',west='America/Los_Angeles';
const fixed={'-08:00':'PST','-05:00':'EST'};
const common={
  [west]:'Los Angeles · Pacific',[east]:'New York · Eastern','America/Denver':'Denver · Mountain',
  'America/Chicago':'Chicago · Central','Europe/London':'London',UTC:'UTC',
  'Asia/Kolkata':'Kolkata · India (IST)','Asia/Kathmandu':'Kathmandu','Asia/Tokyo':'Tokyo','Australia/Sydney':'Sydney'
};
const offsetName=z=>isOffset(z)&&!fixed[z]?'UTC'+z:'';
const offsetDetail=(id,t)=>offsetName(id)?'Fixed offset':'UTC'+t.offset;
const city=z=>cityName(z)||fixed[z]||offsetName(z)||z.split('/').at(-1).replaceAll('_',' ').replace('Calcutta','Kolkata');
const zones=Intl.supportedValuesOf?.('timeZone')||[];
for(const select of [from,to]){
  select.add(new Option((common[local]||city(local))+' · Device',local));
  for(const [zone,name] of Object.entries(common))if(zone!==local)select.add(new Option(name,zone));
  for(const [offset,name] of Object.entries(fixed)){
    select.add(new Option(name+' · Fixed UTC'+offset,offset));
  }
  const cities=document.createElement('optgroup');
  cities.label='More US and Indian cities';
  for(const [key,{name}] of [...places].sort((a,b)=>a[1].name.localeCompare(b[1].name))){
    cities.append(new Option(name,key));
  }
  select.append(cities);
  const rest=document.createElement('optgroup');
  rest.label='Other locations';
  for(const z of zones.filter(z=>!common[z]&&z!==local).sort((a,b)=>city(a).localeCompare(city(b)))){
    rest.append(new Option(city(z)+' · '+z.split('/')[0],z));
  }
  select.append(rest);
}
from.value=local;
to.value=local===east?west:east;
const short=t=>t.toPlainDate?t.toPlainDate().toLocaleString('en-US',{month:'short',day:'numeric'}):t.toLocaleString('en-US',{month:'short',day:'numeric'});
const weekday=t=>['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][t.dayOfWeek-1];
const day=t=>weekday(t)+', '+short(t)+', '+t.year;
const reading=t=>clock(t,el('format').checked);
let result,copyText;
const events=new Set();
function track(action){
  if(events.has(action))return;
  events.add(action);
  window.gtag?.('event','zone_'+action);
}

const updateEvent=eventComposer(track);
const panel=el('overlap'),slots=el('slots'),planDate=el('plan-date');
const boundaries=['home-start','home-end','away-start','away-end'];
const minutesLabel=m=>m===1440?'Midnight':reading({hour:Math.floor(m/60),minute:Math.floor(m%60),second:Math.round(m*60)%60});
const more=[];
let lastFormat,available=[],previousDate;
const ids=()=>[from.value,to.value,...more.map(entry=>entry.id)];
const addCity=el('add-city');
function refreshChips(){
  addCity.hidden=more.length>=4||!el('place-search').showModal;
  el('team-limit').hidden=more.length<4;
}
function removeOffice(entry){
  entry.box.remove();
  entry.chip.remove();
  more.splice(more.indexOf(entry),1);
  refreshChips();
}
function clearOffices(){
  for(const item of [...more])removeOffice(item);
}
function addOffice(id){
  if(more.length>=4||ids().includes(id))return;
  const chip=document.createElement('button');
  chip.type='button';
  chip.textContent=city(id)+' ×';
  chip.setAttribute('aria-label','Remove '+city(id));
  const box=el('away-label').closest('fieldset').cloneNode(true);
  const legend=box.querySelector('legend');
  legend.removeAttribute('id');
  legend.textContent=city(id);
  const [start,end]=box.querySelectorAll('select');
  for(const select of [start,end]){
    select.removeAttribute('id');
    select.replaceChildren();
    select.onchange=showOverlap;
  }
  const entry={id,box,chip,start,end};
  more.push(entry);
  el('teams').append(box);
  el('added').append(chip);
  chip.onclick=()=>{
    removeOffice(entry);
    render(true);
    addCity.focus({preventScroll:true});
  };
  lastFormat=undefined;
  refreshChips();
}
function previewStart(){
  const selected=available[slots.selectedIndex];
  if(!selected)return;
  const names=ids();
  const first=selected.instants[0];
  const rows=names.map(id=>{
    const localTime=inZone(first,zoneFor(id));
    return city(id)+' · '+day(localTime)+' · '+reading(localTime);
  });
  el('slot-preview').replaceChildren(...rows.map(value=>{
    const row=document.createElement('div');
    row.textContent=value;
    return row;
  }));
  const count=selected.instants.length;
  text('save-slot',count===1?'Save one call':'Save 12 calls');
  const last=inZone(selected.instants.at(-1),zoneFor(from.value));
  text('calendar-note',(count===1?'One event':'12 separate weekly events through '+short(last)+', '+last.year+' in '+city(from.value))+
    ' · '+el('length').value+' minutes each. Download an .ics file for your calendar. Nobody is invited.');
}
slots.onchange=previewStart;
el('save-slot').onclick=()=>{
  const selected=available[slots.selectedIndex];
  if(!selected||result.error)return;
  const uid=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
  const body=meetingCalendar(selected.instants,Number(el('length').value),ids().map(city),Date.now(),uid);
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([body],{type:'text/calendar;charset=utf-8'}));
  link.download='meeting-'+planDate.value+'.ics';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  track(selected.instants.length===1?'calendar_single':'calendar_weekly');
};
function showOverlap(){
  if(!panel.open||!result||result.error)return;
  const {source}=result;
  if(lastFormat!==el('format').checked){
    lastFormat=el('format').checked;
    const inputs=boundaries.map(id=>[el(id),id.endsWith('end')]);
    for(const team of more)inputs.push([team.start,false],[team.end,true]);
    for(const [select,end] of inputs){
      const selected=Number(select.value|| (end?1020:540));
      select.replaceChildren();
      for(let n=end?30:0;n<=(end?1440:1410);n+=30)select.add(new Option(minutesLabel(n),String(n),false,n===selected));
    }
  }
  const a=city(from.value),b=city(to.value);
  text('home-label',a);
  text('away-label',b);
  const range=prefix=>['start','end'].map(s=>Number(el(prefix+'-'+s).value));
  const weeks=Number(el('count').value);
  text('date-label',(weeks===1?'Date':'First date')+' in '+a);
  const prior=slots.value;
  slots.replaceChildren();
  available=[];
  el('pick-slot').hidden=true;
  if(!planDate.validity.valid){
    text('fits','Choose a date from 1970 through 2099.');
    return;
  }
  const offices=[{zone:zoneFor(from.value),range:range('home')},{zone:zoneFor(to.value),range:range('away')},
    ...more.map(item=>({zone:zoneFor(item.id),range:[+item.start.value,+item.end.value]}))];
  const choices=meetingOptions(planDate.value,offices,Number(el('length').value),weeks);
  if(choices.error){text('fits',choices.error);return;}
  const options=available=choices.slots;
  if(!options.length){
    const hint=!more.length?'':choices.blocked.length?
      ' Check '+choices.blocked.map(i=>city(ids()[i])).join(' and ')+' against '+a+'.':
      ' Each office overlaps '+a+' separately, but there’s no common start.';
    text('fits',(weeks>1?'No start fits every week.':'No shared start on this date.')+hint+' Try a shorter call or wider hours.');
    return;
  }
  const first=options[0].minute,last=options.at(-1).minute;
  const starts=minutesLabel(first)+(options.length>1?' to '+minutesLabel(last):'');
  text('fits',options.length+' start'+(options.length===1?' fits':'s fit')+(weeks===1?' on this date':' all 12 weeks')+' · '+starts+' in '+a);
  const label=new Date(planDate.value+'T00:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'});
  text('slot-date',label+' · '+a+(more.length?' · '+ids().length+' cities':' → '+b));
  for(const {minute,targets} of options){
    const t=targets[0];
    const suffix=t.day?' ('+(t.day>0?'+':'')+t.day+' day'+(Math.abs(t.day)>1?'s':'')+')':'';
    slots.add(new Option(minutesLabel(minute)+(more.length?'':' → '+minutesLabel(t.minute)+suffix),String(minute),false,source.hour*60+source.minute===minute));
  }
  el('pick-slot').hidden=false;
  const anchor=from.value+' '+date.value+' '+time.value;
  if(prior&&options.some(s=>s.minute===Number(prior))&&previousDate===anchor)slots.value=prior;
  previousDate=anchor;
  previewStart();
}
panel.ontoggle=()=>{if(panel.open){showOverlap();track('planner');}};
planDate.oninput=showOverlap;
for(const id of [...boundaries,'length','count'])el(id).onchange=showOverlap;
el('use-slot').onclick=()=>{
  if(!slots.value)return;
  const m=Number(slots.value);
  date.value=planDate.value;
  time.value=[Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':');
  choice.value='';
  render(true);
  track('slot');
  time.focus({preventScroll:true});
  el('converter').scrollIntoView({block:'start'});
};

const chartMinute=el('chart-minute');
const chartRows=()=>hourlyRows(date.value,ids().map(zoneFor),Number(chartMinute.value));
chartMinute.onchange=()=>{
  if(!result||result.error)return;
  drawChart();
  track('chart_minute');
};
function drawChart(){
  const rows=el('rows');
  rows.replaceChildren();
  text('chart-date',day(result.source)+' in '+city(from.value));
  text('from-label',city(from.value));
  text('to-label',city(to.value));
  for(const extra of el('hours').querySelectorAll('th.extra'))extra.remove();
  el('hours').querySelector('thead').classList.toggle('many',more.length>0);
  el('chart-scroll').style.setProperty('--chart-size',ids().length*154+'px');
  el('chart-scroll').style.setProperty('--other-cities',String(ids().length-1));
  for(const item of more){
    const head=document.createElement('th');
    head.scope='col';
    head.className='extra';
    head.textContent=city(item.id);
    el('to-label').parentElement.append(head);
  }
  for(const [source,target,...extra] of chartRows()){
    const row=rows.insertRow();
    const label=document.createElement('th');
    label.scope='row';
    if(!target)label.textContent=reading(source);
    else{
      const pick=document.createElement('button');
      pick.type='button';
      const start=document.createElement('span'),offset=document.createElement('small');
      start.textContent=reading(source);
      offset.textContent='UTC'+source.offset;
      pick.append(start,' ',offset);
      pick.setAttribute('aria-label','Use '+reading(source)+' in '+city(from.value)+' at UTC'+source.offset);
      if(source.epochMilliseconds===result.source.epochMilliseconds)pick.setAttribute('aria-current','time');
      pick.onclick=()=>{
        setTime(source);
        time.focus({preventScroll:true});
        el('converter').scrollIntoView({block:'start'});
        track('chart_pick');
        track('converted');
      };
      label.append(pick);
    }
    row.append(label);
    for(const t of [target,...extra]){
      const cell=row.insertCell();
      if(!t){cell.textContent='Skipped';continue}
      const offset=document.createElement('span');
      offset.textContent='UTC'+t.offset;
      cell.append(reading(t)+' · '+short(t)+' ',offset);
    }
  }
}

const calls=el('call-dates');
function drawCalls(){
  if(!result||result.error)return;
  const cities=ids(),rows=callRows(result.source,cities.slice(1).map(zoneFor));
  const header=el('call-cities'),body=el('call-weeks');
  header.replaceChildren();
  body.replaceChildren();
  el('call-grid').querySelector('table').style.minWidth=cities.length>2?cities.length*132+'px':'';
  for(const id of cities){
    const th=document.createElement('th');
    th.scope='col';
    th.textContent=city(id);
    header.append(th);
  }
  let changed=false;
  const first=rows[0].times;
  for(const {date:week,times,issue} of rows){
    const row=body.insertRow();
    const host=document.createElement('th');
    host.scope='row';
    row.append(host);
    if(issue){
      host.textContent=day(week)+' · '+reading(result.source);
      const warning=row.insertCell();
      warning.colSpan=cities.length-1;
      warning.textContent=issue+' time in '+city(cities[0])+'. Check this call separately.';
      continue;
    }
    times.forEach((t,i)=>{
      const cell=i?row.insertCell():host;
      const label=document.createElement('b'),offset=document.createElement('small');
      const moved=t.dayOfWeek!==first[i].dayOfWeek||!t.toPlainTime().equals(first[i].toPlainTime());
      if(moved){
        changed=true;
        cell.className='move';
      }
      label.textContent=reading(t)+(moved?' *':'');
      offset.textContent='UTC'+t.offset;
      cell.append(day(t),label,offset);
    });
  }
  text('call-note',[
    rows.length<12?'Dates stop at the end of 2099.':'',
    changed?'* Different time or weekday from the first call.':'',
    cities.length>2?'Scroll across for more cities.':'',
    'Copy link shares this table.'
  ].filter(Boolean).join(' '));
}
calls.ontoggle=()=>{
  if(!calls.open)return;
  drawCalls();
  track('weekly_dates');
};
el('call-file').onclick=()=>{
  if(!result||result.error)return;
  const selected=ids();
  const dates=callRows(result.source,selected.slice(1).map(zoneFor));
  saveCSV('weekly-calls',callCSV(result.source,selected.map(city),dates));
  track('weekly_csv');
};

function render(interacted=false){
  text('message','');
  el('manual').hidden=true;
  el('device').hidden=true;
  for(const entry of [...more])if(entry.id===from.value||entry.id===to.value)removeOffice(entry);
  el('fixed').hidden=!ids().some(isOffset);
  el('cities').hidden=!ids().some(id=>fixed[id]);
  el('cities').textContent=ids().some(offsetName)?'Use city clocks for PST and EST':'Use city clocks';
  result=convert(date.value,time.value,zoneFor(from.value),zoneFor(to.value),choice.value);
  const twice=result.options?.length===2;
  el('ambiguity').hidden=!twice;
  if(twice){
    const value=choice.value;
    choice.replaceChildren(new Option('Choose a time',''),...result.options.map((o,i)=>
      new Option((i?'Second':'First')+' · UTC'+o.offset,String(i))));
    choice.value=value;
  }else choice.value='';
  text('error',result.error||'');
  el('output').hidden=!!result.error;
  el('march-call').hidden=!!result.error||from.value!==east||to.value!=='Europe/London'||
    time.value!=='09:00'||!['2027-03-08','2027-03-15'].includes(date.value)||el('format').checked;
  el('swap').disabled=!!result.error||result.target.year<1970||result.target.year>2099||!!result.target.second;
  if(result.error){updateEvent(null);return;}
  const {source,target,difference}=result;
  updateEvent({seconds:source.epochMilliseconds/1000,host:from.value,
    description:city(from.value)+' · '+day(source)+' · '+reading(source)+' ('+offsetDetail(from.value,source)+')'});
  const output=[];
  for(const [prefix,t,z] of [['first',source,from.value],['second',target,to.value]]){
    text(prefix+'-city',city(z));
    text(prefix+'-day',day(t));
    text(prefix+'-clock',reading(t));
    text(prefix+'-offset',offsetDetail(z,t));
    output.push(city(z)+' · '+day(t)+' · '+reading(t)+' ('+offsetDetail(z,t)+')');
  }
  el('gap').hidden=!!more.length;
  text('gap',difference?city(to.value)+' is '+span(Math.abs(difference))+(difference>0?' ahead':' behind'):'Same local time');
  const list=el('other-times');
  list.hidden=!more.length;
  list.replaceChildren();
  for(const {id} of more){
    const t=source.withTimeZone(zoneFor(id));
    const row=document.createElement('div');
    for(const [tag,value] of [['b',city(id)],['strong',reading(t)],['span',day(t)],['span',offsetDetail(id,t)]]){
      const field=document.createElement(tag);
      field.textContent=value;
      row.append(field);
    }
    list.append(row);
    output.push(city(id)+' · '+day(t)+' · '+reading(t)+' ('+offsetDetail(id,t)+')');
  }
  const heading='Weekly on '+weekday(source)+' at '+reading(source)+' in '+city(from.value);
  text('weekly',heading);
  output.push('',heading);
  el('schedule').replaceChildren();
  for(const id of ids().slice(1)){
    const groups=weekly(source,zoneFor(id));
    for(const {start,end,target:t,issue} of groups){
      const range=short(start)+(start.equals(end)?'':' – '+short(end));
      const dayShift=t?start.until(t.toPlainDate()).days:0;
      const shift=dayShift?' ('+(dayShift>0?'+':'')+dayShift+' day'+(Math.abs(dayShift)>1?'s':'')+')':'';
      const details=t?weekday(t)+' '+reading(t)+' in '+city(id)+shift:issue+' in '+city(from.value);
      const li=document.createElement('li');
      if(id!==to.value&&start===groups[0].start)li.className='new-city';
      li.textContent=range+' · '+details;
      el('schedule').append(li);
      output.push(li.textContent);
    }
  }
  if(date.value!==planDate.dataset.origin||from.value!==planDate.dataset.zone){
    planDate.dataset.zone=from.value;
    planDate.value=date.value;
    planDate.dataset.origin=date.value;
  }
  showOverlap();
  copyText=output.join('\n');
  if(el('hours').open)drawChart();
  if(calls.open)drawCalls();
  if(interacted)track('converted');
}

// Preserve the instant on swap, even if it lands in the second repeated hour.
function setTime(t){
  date.value=t.toPlainDate().toString();
  time.value=t.toPlainTime().toString({smallestUnit:'minute'});
  choice.value='';
  const test=convert(date.value,time.value,zoneFor(from.value),zoneFor(to.value));
  if(test.options?.length===2){
    const index=test.options.findIndex(o=>o.instant===t.epochMilliseconds/1000);
    choice.replaceChildren(new Option('',''),new Option('',String(index)));
    choice.value=String(index);
  }
  render();
}
function now(){setTime(inZone(Math.floor(Date.now()/60000)*60,zoneFor(from.value)));}
el('now').onclick=()=>{now();track('converted');};
el('swap').onclick=()=>{
  [from.value,to.value]=[to.value,from.value];
  for(const bound of ['start','end']){
    const left=el('home-'+bound),right=el('away-'+bound);
    [left.value,right.value]=[right.value,left.value];
  }
  setTime(result.target);
  track('converted');
};
for(const field of [date,time,from,to,choice,el('format')])field.oninput=()=>{
  if([date,time,from].includes(field))choice.value='';
  render(field!==el('format'));
};
function example(source,target,hour,dateString){
  clearOffices();
  from.value=source;
  to.value=target;
  date.value=dateString||inZone(Math.floor(Date.now()/1000),zoneFor(source)).toPlainDate().toString();
  time.value=hour;
  choice.value='';
  render(true);
  from.focus({preventScroll:true});
  el('converter').scrollIntoView();
}
el('example').onclick=()=>example(east,'Europe/London','09:00','2027-03-08');
el('cities').onclick=()=>{
  const cities={'-08:00':west,'-05:00':east};
  from.value=cities[from.value]||from.value;
  to.value=cities[to.value]||to.value;
  const extras=more.map(item=>cities[item.id]||item.id);
  clearOffices();
  extras.forEach(addOffice);
  choice.value='';
  render(true);
  from.focus();
};
el('pst').onclick=()=>example('-08:00','-05:00','09:00');
el('est').onclick=()=>example('-05:00','-08:00','17:00');

function meetingURL(){
  const hash=meetingHash(new Date(result.source.epochMilliseconds),from.value,to.value,el('format').checked,more.map(item=>item.id),calls.open);
  return location.origin+location.pathname+hash;
}
async function copy(link){
  const current=result;
  const value=link?meetingURL():copyText;
  el('manual').hidden=true;
  text('message','');
  try{
    await navigator.clipboard.writeText(value);
    if(result===current)text('message',link?(value.includes('&weeks=12')?'Weekly schedule link copied':'Link copied with time and zones'):'Times copied');
    track(link?'link_copied':'copied');
    if(link&&value.includes('&weeks=12'))track('weekly_link');
  }catch{
    if(result!==current)return;
    el('manual').value=value;
    el('manual').hidden=false;
    el('manual').select();
  }
}
el('copy').onclick=()=>copy(false);
el('link').onclick=()=>copy(true);
el('zone-csv').onclick=()=>{
  if(!result||result.error)return;
  const selected=ids();
  const csv=hourlyCSV(date.value,selected.map(city),chartRows());
  saveCSV('time-zones',csv);
  track('hourly_csv');
};
function saveCSV(prefix,csv){
  const link=document.createElement('a');
  link.download=prefix+'-'+date.value+'.csv';
  link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
el('open-chart').href='#hours';
el('open-chart').onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  e.preventDefault();
  if(result.error){
    el('converter').scrollIntoView();
    (el('ambiguity').hidden?time:choice).focus({preventScroll:true});
    return;
  }
  el('hours').open=true;
  el('hours').scrollIntoView({block:'start'});
  chartMinute.focus({preventScroll:true});
  track('chart_open');
};
el('hours').ontoggle=()=>{if(el('hours').open&&!result.error)drawChart();};
let wasOpen=false;
window.addEventListener('beforeprint',()=>{
  if(result.error)return;
  wasOpen=el('hours').open;
  el('hours').open=true;
  drawChart();
});
window.addEventListener('afterprint',()=>{el('hours').open=wasOpen;});
el('print').onclick=()=>{track('print');window.print();};
// Reject unsupported zones instead of silently changing a shared appointment.
const supported=new Set(Array.from(from.options,o=>o.value));
function includeCity(id){
  if(supported.has(id))return true;
  const name=offsetName(id)||(isWorldCity(id)&&cityName(id));
  if(!name)return false;
  for(const select of [from,to])select.add(new Option(name,id));
  supported.add(id);
  return true;
}
let navigation=0;
async function openMeeting(){
  const version=++navigation;
  el('converter').removeAttribute('inert');
  if(location.hash==='#hours'){
    if(!result)now();
    el('open-chart').click();
    return;
  }
  if(location.hash==='#event-time'){
    if(!result)now();
    el('event-time').open=true;
    (result.error?el('converter'):el('event-time')).scrollIntoView({behavior:'instant'});
    return;
  }
  if(['#overlap','#coasts','#pacific-call'].includes(location.hash)){
    if(location.hash!=='#overlap'){
      clearOffices();
      from.value=location.hash==='#coasts'?west:local;
      to.value=location.hash==='#coasts'?east:west;
      lastFormat=undefined;
      for(const id of boundaries)el(id).replaceChildren();
      el('count').value=location.hash==='#coasts'?'12':'1';
      el('length').value='30';
      now();
    }else if(!result)now();
    panel.open=true;
    showOverlap();
    panel.scrollIntoView({behavior:'instant'});
    return;
  }
  const repeated=location.hash==='#repeat';
  const request=repeated?{from:west,to:east,seconds:Date.UTC(2026,10,1,8,30)/1000}:readMeeting(location.hash);
  if(!request){
    if(!result)now();
    return;
  }
  const {seconds,from:a,to:b,military,others=[]}=request;
  const selected=[a,b,...others];
  if(selected.some(isWorldCity)){
    el('converter').setAttribute('inert','');
    el('output').hidden=true;
    text('error','Looking up the shared cities…');
    try{
      const data=await directory();
      if(version!==navigation)return;
      registerCities(data,selected);
    }catch{
      if(version!==navigation)return;
      time.value='';
      render();
      text('error','Couldn’t load the shared cities. Reload the page or choose a time zone.');
      return;
    }finally{
      if(version===navigation)el('converter').removeAttribute('inert');
    }
  }
  const t=selected.every(includeCity)?inZone(seconds,zoneFor(a)):null;
  if(!t||t.year<1970||t.year>2099||t.second){
    time.value='';
    render();
    text('error','This link has an invalid time or an unsupported zone. Choose the zones and enter a time to start over.');
    return;
  }
  clearOffices();
  from.value=a;
  to.value=b;
  others.forEach(addOffice);
  if(others.length)track('team_opened');
  el('format').checked=!!military;
  chartMinute.value=t.minute%15===0?String(t.minute).padStart(2,'0'):'00';
  calls.open=!!request.weeks;
  setTime(t);
  const here=inZone(seconds,local);
  text('device','Your device · '+city(local)+' · '+day(here)+' · '+reading(here));
  el('device').hidden=ids().some(id=>zoneFor(id)===local);
  if(request.weeks){
    calls.scrollIntoView({block:'start',behavior:'instant'});
    track('weekly_shared');
  }
  if(repeated){
    el('hours').open=true;
    el('converter').scrollIntoView({behavior:'instant'});
  }
}
// Keep the native pickers available even when a browser lacks dialog support.
const dialog=el('place-search');
if(dialog.showModal){
  const field=el('place-input'),results=el('place-results');
  const base=locationIndex(from.options);
  let entries=base,destination,world,loading=false,failed=false;
  async function loadCities(){
    if(world||loading)return;
    loading=true;
    failed=false;
    try{
      const data=await directory();
      entries=worldIndex(data,base);
      world=data;
    }catch{failed=true}
    loading=false;
    if(dialog.open&&document.activeElement===field)matches();
  }
  function matches(){
    const query=field.value.trim();
    const selected=new Set(destination?[]:ids());
    const pool=query?entries:base;
    const offset=offsetSearch(query);
    const found=offset
      ? offset.error?[]:[{value:offset.id,text:offset.id==='UTC'?'UTC · GMT':('UTC'+offset.id+' · Fixed offset')}]
      : searchPlaces(pool,query);
    const matches=found.filter(e=>!selected.has(e.value)&&!selected.has(e.geo));
    const count=matches.length;
    const info=count>10?'Showing 10 of '+count+' locations. Type more to narrow the list.':
      count?count+(count===1?' location':' locations'):'No match. Try a nearby city or time zone.';
    if(offset)text('place-count',offset.error||(!count?'Already in your comparison.':'This clock stays fixed all year.'));
    else text('place-count',failed?'More cities unavailable. Try a time zone or reopen search.':
      loading&&query?'Checking more cities…':info);
    results.replaceChildren(...matches.slice(0,10).map(entry=>{
      const button=document.createElement('button');
      button.type='button';
      button.textContent=entry.text;
      button.onclick=()=>{
        // Keep an explicit country in the shared label even when a native
        // time zone has the same city name (for example La Paz, Bolivia).
        const id=entry.geo&&clean(query).includes(entry.area[0])?entry.geo:entry.value;
        if(offset){
          if(!includeCity(id))return;
          track('offset_selected');
        }else if(isWorldCity(id)){
          registerCities(world,[id]);
          if(!includeCity(id))return;
          track('world_city');
        }
        if(destination){
          destination.value=id;
          destination.dispatchEvent(new Event('input'));
        }else{
          addOffice(id);
          render(true);
          track('city_added');
        }
        dialog.close();
        if(!destination&&addCity.hidden)more.at(-1)?.chip.focus({preventScroll:true});
        track('place_selected');
      };
      return button;
    }));
    results.scrollTop=0;
  }
  field.onfocus=loadCities;
  field.oninput=matches;
  field.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='ArrowDown'||e.key==='Enter'){
      e.preventDefault();
      if(e.key==='Enter'&&results.firstChild)results.firstChild.click();
      else results.firstChild?.focus();
    }
  };
  results.onkeydown=e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      if(e.key==='ArrowDown')e.target.nextElementSibling?.focus();
      else (e.target.previousElementSibling||field).focus();
    }
  };
  el('close-place').onclick=()=>dialog.close();
  addCity.hidden=false;
  addCity.onclick=()=>{
    destination=null;
    text('place-title','Add a city');
    field.value='';
    matches();
    dialog.showModal();
    field.focus();
  };
  for(const trigger of document.querySelectorAll('[data-places]')){
    trigger.hidden=false;
    trigger.onclick=()=>{
      destination=el(trigger.dataset.places);
      text('place-title',destination===from?'Starting location':'Destination');
      field.value='';
      matches();
      dialog.showModal();
      field.focus();
    };
  }
}
el('offset-demo').hidden=false;
el('offset-demo').onclick=()=>{
  includeCity('+05:45');
  example('+05:45',east,'09:00','2027-03-08');
  track('offset_example');
};
el('team-demo').hidden=false;
el('team-demo').onclick=()=>{
  clearOffices();
  from.value=east;
  to.value='Europe/London';
  addOffice('Europe/Berlin');
  for(const id of boundaries)el(id).replaceChildren();
  el('length').value='30';
  el('count').value='12';
  previousDate=undefined;
  date.value=planDate.value='2027-03-08';
  time.value='10:30';
  choice.value='';
  panel.open=true;
  render(true);
  el('converter').scrollIntoView();
  track('team_demo');
};
el('india-examples').hidden=false;
el('mumbai').onclick=()=>example('city:mumbai',east,'19:30','2027-03-08');
el('new-york').onclick=()=>example(east,'city:mumbai','09:00','2027-03-08');
el('converter').removeAttribute('inert');
el('example').hidden=false;
el('directions').hidden=false;
el('coast-example').hidden=false;
el('coast-example').onclick=e=>{
  if(location.hash==='#coasts'){e.preventDefault();openMeeting();}
};
openMeeting();
window.addEventListener('hashchange',openMeeting);
