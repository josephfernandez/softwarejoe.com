import {convert,weekly,chart,clock,inZone} from './zone-converter.mjs';
import {span} from './duration.mjs';

const el=id=>document.getElementById(id);
const text=(id,value)=>el(id).textContent=value;
const from=el('origin'),to=el('destination'),date=el('date'),time=el('time'),choice=el('choice');
const local=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const east='America/New_York',west='America/Los_Angeles';
const common={
  [west]:'Los Angeles · Pacific',[east]:'New York · Eastern','America/Denver':'Denver · Mountain',
  'America/Chicago':'Chicago · Central','Europe/London':'London',UTC:'UTC',
  'Asia/Kolkata':'Kolkata · India','Asia/Tokyo':'Tokyo','Australia/Sydney':'Sydney'
};
const city=z=>z.split('/').at(-1).replaceAll('_',' ').replace('Calcutta','Kolkata');
const zones=Intl.supportedValuesOf?.('timeZone')||[];
for(const select of [from,to]){
  select.add(new Option((common[local]||city(local))+' · Device',local));
  for(const [zone,name] of Object.entries(common))if(zone!==local)select.add(new Option(name,zone));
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

function drawChart(){
  const rows=el('rows');
  rows.replaceChildren();
  text('chart-date',day(result.source)+' in '+city(from.value));
  text('from-label',city(from.value));
  text('to-label',city(to.value));
  for(const {source,target} of chart(date.value,from.value,to.value)){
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
  result=convert(date.value,time.value,from.value,to.value,choice.value);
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
  const groups=weekly(source,to.value);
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
  copyText=output.join('\n');
  if(el('hours').open)drawChart();
  if(interacted)track('converted');
}

// Preserve the instant on swap, even if it lands in the second repeated hour.
function setTime(t){
  date.value=t.toPlainDate().toString();
  time.value=t.toPlainTime().toString({smallestUnit:'minute'});
  choice.value='';
  const test=convert(date.value,time.value,from.value,to.value);
  if(test.options?.length===2){
    const index=test.options.findIndex(o=>o.instant===t.epochMilliseconds/1000);
    choice.replaceChildren(new Option('',''),new Option('',String(index)));
    choice.value=String(index);
  }
  render();
}
function now(){setTime(inZone(Math.floor(Date.now()/60000)*60,from.value));}
el('now').onclick=()=>{now();track('converted');};
el('swap').onclick=()=>{
  [from.value,to.value]=[to.value,from.value];
  setTime(result.target);
  track('converted');
};
for(const field of [date,time,from,to,choice,el('format')])field.oninput=()=>{
  if([date,time,from].includes(field))choice.value='';
  render(field!==el('format'));
};
el('example').onclick=()=>{
  from.value=east;
  to.value='Europe/London';
  date.value='2027-03-08';
  time.value='09:00';
  choice.value='';
  render(true);
  from.focus({preventScroll:true});
  el('converter').scrollIntoView();
};
el('copy').onclick=async()=>{
  const value=copyText;
  try{
    await navigator.clipboard.writeText(value);
    if(value===copyText)text('message','Times copied');
    track('copied');
  }catch{
    if(value!==copyText)return;
    el('manual').value=value;
    el('manual').hidden=false;
    el('manual').select();
  }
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
now();
el('converter').hidden=false;
el('example').hidden=false;
