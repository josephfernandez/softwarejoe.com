import {places,cityName,zoneFor,locationIndex,searchPlaces} from './zone-places.mjs';
import {convert,weekly,chart,clock,inZone} from './zone-converter.mjs';
import {overlaps} from './zone-overlap.mjs';
import {span} from './duration.mjs';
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
const city=z=>cityName(z)||fixed[z]||z.split('/').at(-1).replaceAll('_',' ').replace('Calcutta','Kolkata');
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

const panel=el('overlap'),slots=el('slots'),planDate=el('plan-date');
const boundaries=['home-start','home-end','away-start','away-end'];
const minutesLabel=m=>m===1440?'Midnight':reading({hour:Math.floor(m/60),minute:Math.floor(m%60),second:Math.round(m*60)%60});
let lastFormat;
function showOverlap(){
  if(!panel.open||!result||result.error)return;
  const {source}=result;
  if(lastFormat!==el('format').checked){
    lastFormat=el('format').checked;
    for(const id of boundaries){
      const end=id.endsWith('end');
      const select=el(id),selected=Number(select.value|| (end?1020:540));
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
  slots.replaceChildren();
  el('pick-slot').hidden=true;
  if(!planDate.validity.valid){
    text('fits','Choose a date from 1970 through 2099.');
    return;
  }
  const choices=overlaps(planDate.value,zoneFor(from.value),zoneFor(to.value),range('home'),range('away'),Number(el('length').value),weeks);
  if(choices.error){text('fits',choices.error);return;}
  const options=choices.slots;
  if(!options.length){
    text('fits',weeks>1?'No start fits every week. Try one date, a shorter call or wider hours.':'No shared start on this date. Try a shorter call or wider hours.');
    return;
  }
  const first=options[0].minute,last=options.at(-1).minute;
  const starts=minutesLabel(first)+(options.length>1?' to '+minutesLabel(last):'');
  text('fits',options.length+' start'+(options.length===1?' fits':'s fit')+(weeks===1?' on this date':' all 12 weeks')+' · '+starts+' in '+a);
  const label=new Date(planDate.value+'T00:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'});
  text('slot-date',label+' · '+a+' → '+b);
  for(const {minute,targets} of options){
    const t=targets[0];
    const suffix=t.day?' ('+(t.day>0?'+':'')+t.day+' day'+(Math.abs(t.day)>1?'s':'')+')':'';
    slots.add(new Option(minutesLabel(minute)+' → '+minutesLabel(t.minute)+suffix,String(minute),false,source.hour*60+source.minute===minute));
  }
  el('pick-slot').hidden=false;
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

function drawChart(){
  const rows=el('rows');
  rows.replaceChildren();
  text('chart-date',day(result.source)+' in '+city(from.value));
  text('from-label',city(from.value));
  text('to-label',city(to.value));
  for(const {source,target} of chart(date.value,zoneFor(from.value),zoneFor(to.value))){
    const row=rows.insertRow();
    const label=document.createElement('th');
    label.scope='row';
    label.textContent=reading(source)+(target?' · UTC'+source.offset:'');
    row.append(label);
    row.insertCell().textContent=target?reading(target)+' · '+short(target)+' · UTC'+target.offset:'Skipped';
  }
}

function render(interacted=false){
  text('message','');
  el('manual').hidden=true;
  el('device').hidden=true;
  el('fixed').hidden=!(fixed[from.value]||fixed[to.value]);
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
  el('swap').disabled=!!result.error||result.target.year<1970||result.target.year>2099||!!result.target.second;
  if(result.error)return;
  const {source,target,difference}=result;
  const output=[];
  for(const [prefix,t,z] of [['first',source,from.value],['second',target,to.value]]){
    text(prefix+'-city',city(z));
    text(prefix+'-day',day(t));
    text(prefix+'-clock',reading(t));
    text(prefix+'-offset','UTC'+t.offset);
    output.push(city(z)+' · '+day(t)+' · '+reading(t)+' (UTC'+t.offset+')');
  }
  text('gap',difference?city(to.value)+' is '+span(Math.abs(difference))+(difference>0?' ahead':' behind'):'Same local time');
  const groups=weekly(source,zoneFor(to.value));
  const heading='Weekly on '+weekday(source)+' at '+reading(source)+' in '+city(from.value);
  text('weekly',heading);
  output.push('',heading);
  el('schedule').replaceChildren();
  for(const {start,end,target:t,issue} of groups){
    const range=short(start)+(start.equals(end)?'':' – '+short(end));
    const dayShift=t?start.until(t.toPlainDate()).days:0;
    const shift=dayShift?' ('+(dayShift>0?'+':'')+dayShift+' day'+(Math.abs(dayShift)>1?'s':'')+')':'';
    const details=t?weekday(t)+' '+reading(t)+' in '+city(to.value)+shift:issue+' in '+city(from.value);
    const li=document.createElement('li');
    li.textContent=range+' · '+details;
    el('schedule').append(li);
    output.push(li.textContent);
  }
  planDate.value=date.value;
  showOverlap();
  copyText=output.join('\n');
  if(el('hours').open)drawChart();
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
  choice.value='';
  render(true);
  from.focus();
};
el('pst').onclick=()=>example('-08:00','-05:00','09:00');
el('est').onclick=()=>example('-05:00','-08:00','17:00');

function meetingURL(){
  const hash=meetingHash(new Date(result.source.epochMilliseconds),from.value,to.value,el('format').checked);
  return location.origin+location.pathname+hash;
}
async function copy(link){
  const current=result;
  const value=link?meetingURL():copyText;
  el('manual').hidden=true;
  text('message','');
  try{
    await navigator.clipboard.writeText(value);
    if(result===current)text('message',link?'Link copied with time and zones':'Times copied');
    track(link?'link_copied':'copied');
  }catch{
    if(result!==current)return;
    el('manual').value=value;
    el('manual').hidden=false;
    el('manual').select();
  }
}
el('copy').onclick=()=>copy(false);
el('link').onclick=()=>copy(true);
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
function openMeeting(){
  if(['#overlap','#coasts','#pacific-call'].includes(location.hash)){
    if(location.hash!=='#overlap'){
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
  const {seconds,from:a,to:b,military}=request;
  const t=supported.has(a)&&supported.has(b)?inZone(seconds,zoneFor(a)):null;
  if(!t||t.year<1970||t.year>2099||t.second){
    time.value='';
    render();
    text('error','This link has an invalid time or an unsupported zone. Choose the zones and enter a time to start over.');
    return;
  }
  from.value=a;
  to.value=b;
  el('format').checked=!!military;
  setTime(t);
  const here=inZone(seconds,local);
  text('device','Your device · '+city(local)+' · '+day(here)+' · '+reading(here));
  el('device').hidden=local===zoneFor(a)||local===zoneFor(b);
  if(repeated){
    el('hours').open=true;
    el('converter').scrollIntoView({behavior:'instant'});
  }
}
// Keep the native pickers available even when a browser lacks dialog support.
const dialog=el('place-search');
if(dialog.showModal){
  const field=el('place-input'),results=el('place-results');
  const entries=locationIndex(from.options);
  let destination;
  function matches(){
    const matches=searchPlaces(entries,field.value);
    const count=matches.length;
    text('place-count',count>10?'Showing 10 of '+count+' locations. Type more to narrow the list.':
      count?count+(count===1?' location':' locations'):'No match. Try a nearby city or time zone.');
    results.replaceChildren(...matches.slice(0,10).map(entry=>{
      const button=document.createElement('button');
      button.type='button';
      button.textContent=entry.text;
      button.onclick=()=>{
        destination.value=entry.value;
        destination.dispatchEvent(new Event('input'));
        dialog.close();
        track('place_selected');
      };
      return button;
    }));
    results.scrollTop=0;
  }
  field.oninput=matches;
  field.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='ArrowDown'||e.key==='Enter'){
      e.preventDefault();
      if(e.key==='Enter'&&results.childElementCount===1)results.firstChild.click();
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
