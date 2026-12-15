import {INDIA,EAST,FIXED,examples,slots,day,stamp,dateLine,dayShift,csv,schedule} from './india-eastern.mjs';
import {inZone} from './zone-converter.mjs';
import {optionsHash,readOptions,editable,reply} from './india-options.mjs';
const el=id=>document.getElementById(id);
const times=el('slots'),date=el('slot-date'),mode=el('zone-rule'),direction=el('direction');
const output=el('options'),problem=el('problem'),copy=el('copy-slots'),save=el('save-slots'),feedback=el('slot-status');
const seen=new Set();
function track(name){
  if(seen.has(name))return;
  seen.add(name);
  window.gtag?.('event','india_time_'+name);
}
const eastern=()=>mode.value==='fixed'?FIXED:EAST;
const reverse=()=>direction.value==='east';
const now=zone=>inZone(Math.floor(Date.now()/60000)*60,zone);
function live(){
  for(const [id,zone] of [['india',INDIA],['eastern',EAST]]){
    const time=now(zone);
    el(id+'-now').textContent=stamp(time);
    el(id+'-day').textContent=dateLine(time);
  }
}
function part(tag,text){
  const n=document.createElement(tag);
  n.textContent=text;
  return n;
}
let rows=[],version=0,edited=!!times.value;
function render(){
  version++;
  feedback.textContent='';
  el('manual').hidden=true;
  el('manual').value='';
  const result=slots(times.value,date.value,reverse(),mode.value==='fixed');
  rows=result.rows||[];
  copy.disabled=save.disabled=!rows.length;
  output.replaceChildren();
  problem.textContent=result.error||'';
  el('slot-label').textContent=(reverse()?(mode.value==='fixed'?'Fixed EST':'New York'):'India')+' times';
  el('slot-count').textContent=rows.length===1?'Converted time':rows.length+' converted times';
  if(rows.length===1){
    const announcement=part('span',', '+stamp(rows[0].b)+' on '+dateLine(rows[0].b));
    announcement.style.cssText='position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden';
    el('slot-count').append(announcement);
  }
  el('slot-count').hidden=!rows.length;
  el('select-tools').hidden=el('share-note').hidden=!rows.length;
  for(const [i,{a,b,href}] of rows.entries()){
    const item=document.createElement('li');
    const from=part('div',dateLine(a)+' · '+stamp(a));
    const value=part('strong',stamp(b));
    const when=part('p',dateLine(b));
    const shift=dayShift(a,b);
    if(shift!=='Same day')when.append(' ',part('b',shift));
    const link=part('a','Plan a meeting ');
    const arrow=part('span','→');
    arrow.setAttribute('aria-hidden','true');
    link.append(arrow);
    link.href=href;
    link.setAttribute('aria-label','Plan a meeting, option '+(i+1)+' at '+stamp(b)+' on '+dateLine(b));
    link.onclick=()=>track('plan');
    item.append(from,value,when,link);
    output.append(item);
  }
  if(rows.length>1&&!el('time-pair').hidden)track('list');
}
function setNow(){
  const t=now(reverse()?eastern():INDIA);
  date.value=day(t);
  times.value=stamp(t).split(' ').slice(0,2).join(' ');
  if(reverse()&&mode.value==='city'&&slots(times.value,date.value,true).error)times.value=stamp(t);
  render();
}
for(const field of [times,date,direction,mode])field.oninput=()=>{
  edited=true;
  render();
  track('edited');
};
el('use-now').onclick=()=>{edited=false;setNow();track('now')};
el('march-demo').onclick=()=>{
  edited=false;
  mode.value='city';
  times.value=examples[Number(reverse())];
  date.value='2027-03-08';
  render();
  track('march');
};
async function copyTimes(link){
  if(!rows.length)return;
  const text=link?location.origin+location.pathname+optionsHash(rows,reverse(),mode.value==='fixed'):schedule(rows);
  const ticket=version;
  try{
    await navigator.clipboard.writeText(text);
    if(ticket===version)feedback.textContent=link?'Link copied. Send it to let someone choose a time.':'Copied both time zones and dates.';
  }catch{
    if(ticket!==version)return;
    const manual=el('manual');
    manual.value=text;
    manual.hidden=false;
    manual.focus();
    manual.select();
    feedback.textContent=link?'Select and copy the link below.':'Select and copy the schedule below.';
  }
  track(link?'link':'copy');
}
copy.onclick=()=>copyTimes(false);
el('share-slots').onclick=()=>copyTimes(true);
save.onclick=()=>{
  if(!rows.length)return;
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([csv(rows)],{type:'text/csv;charset=utf-8'}));
  a.download='india-eastern-times.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  track('csv');
};
live();
setInterval(()=>{if(!document.hidden)live()},15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)live()});
const offer=el('repeat'),choices=el('time-choices'),replyButton=el('reply-copy');
let batch,selection=0;
function resetReply(){
  selection++;
  el('reply-status').textContent='';
  el('reply-text').hidden=true;
  el('reply-text').value='';
  const total=choices.querySelectorAll(':checked').length;
  replyButton.disabled=!total;
  replyButton.textContent=total?'Copy my reply ('+total+')':'Copy my reply';
}
function openOptions(first=false){
  const data=readOptions(location.hash);
  if(!data){
    const leaving=!offer.hidden;
    offer.hidden=true;
    el('time-pair').hidden=false;
    if(leaving){
      resetReply();
      const target=location.hash==='#chart'?el('chart'):el('time-pair');
      target.scrollIntoView({block:'start',behavior:'instant'});
    }
    return;
  }
  batch=data;
  offer.hidden=false;
  el('time-pair').hidden=!data.error;
  choices.replaceChildren();
  resetReply();
  el('offers').hidden=replyButton.hidden=!!data.error;
  el('offer-title').textContent=data.error?'Check the time link':data.example?'Which 1:30 AM?':'Which times work for you?';
  el('offer-note').textContent=data.error||(data.example?
    'New York sets its clocks back on November 7, 2027. The two starts below are an hour apart.':
    (data.fixed?'These times use fixed EST, even in summer.':'These times use New York’s local clock.'))+
    ' Paste your reply into a message. Nothing is sent or booked here.';
  el('offer-convert').textContent=edited?'Back to my times →':'Open converter →';
  if(!data.error){
    data.rows.forEach(({a,b},i)=>{
      const label=document.createElement('label'),input=document.createElement('input');
      input.type='checkbox';
      input.value=String(i);
      input.autocomplete='off';
      label.append(input);
      for(const t of [a,b]){
        const summary=document.createElement('span');
        summary.append(part('b',stamp(t)),part('small',dateLine(t)));
        label.append(summary);
      }
      choices.append(label);
    });
    if(!edited){
      direction.value=data.reverse?'east':'india';
      mode.value=data.fixed?'fixed':'city';
      date.value=day(data.rows[0].a);
      times.value=editable(data.rows);
      if(!first)render();
    }
    track(data.example?'repeat':'received');
  }
  offer.scrollIntoView({block:'start',behavior:'instant'});
}
choices.onchange=()=>{
  resetReply();
  track('choice');
};
replyButton.onclick=async()=>{
  const selected=Array.from(choices.querySelectorAll(':checked'),input=>batch.rows[Number(input.value)]);
  if(!selected.length)return;
  const text=reply(selected),ticket=selection;
  try{
    await navigator.clipboard.writeText(text);
    if(ticket===selection)el('reply-status').textContent='Copied. Paste your reply into your message.';
  }catch{
    if(ticket!==selection)return;
    const manual=el('reply-text');
    manual.value=text;
    manual.hidden=false;
    manual.focus();
    manual.select();
    el('reply-status').textContent='Select and copy the reply below.';
  }
  track('reply');
};
openOptions(true);
window.addEventListener('hashchange',()=>openOptions());
if(!times.value)setNow();
else render();
el('time-pair').removeAttribute('inert');
document.querySelector('.india .tool-loading')?.remove();
