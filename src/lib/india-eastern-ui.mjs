import {INDIA,EAST,FIXED,examples,slots,day,stamp,dateLine,dayShift,csv,schedule} from './india-eastern.mjs';
import {inZone} from './zone-converter.mjs';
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
let rows=[],version=0;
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
  el('select-tools').hidden=!rows.length;
  for(const [i,{a,b,href}] of rows.entries()){
    const item=document.createElement('li');
    const from=part('div',dateLine(a)+' · '+stamp(a));
    const value=part('strong',stamp(b));
    const when=part('p',dateLine(b));
    const shift=dayShift(a,b);
    if(shift!=='Same day')when.append(' ',part('b',shift));
    const link=part('a','Plan a meeting →');
    link.href=href;
    link.setAttribute('aria-label','Plan meeting '+(i+1)+' at '+stamp(b)+' on '+dateLine(b));
    link.onclick=()=>track('plan');
    item.append(from,value,when,link);
    output.append(item);
  }
  if(rows.length>1)track('list');
}
function setNow(){
  const t=now(reverse()?eastern():INDIA);
  date.value=day(t);
  times.value=stamp(t).split(' ').slice(0,2).join(' ');
  if(reverse()&&mode.value==='city'&&slots(times.value,date.value,true).error)times.value=stamp(t);
  render();
}
for(const field of [times,date,direction,mode])field.oninput=()=>{
  render();
  track('edited');
};
el('use-now').onclick=()=>{setNow();track('now')};
el('march-demo').onclick=()=>{
  mode.value='city';
  times.value=examples[Number(reverse())];
  date.value='2027-03-08';
  render();
  track('march');
};
copy.onclick=async()=>{
  if(!rows.length)return;
  const text=schedule(rows),ticket=version;
  try{
    await navigator.clipboard.writeText(text);
    if(ticket===version)feedback.textContent='Copied both time zones and dates.';
  }catch{
    if(ticket!==version)return;
    const manual=el('manual');
    manual.value=text;
    manual.hidden=false;
    manual.focus();
    manual.select();
    feedback.textContent='Select and copy the schedule below.';
  }
  track('copy');
};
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
if(!times.value)setNow();
else render();
el('time-pair').removeAttribute('inert');
