import {compareDates,deviceDate} from './date-offset.mjs';
import {dateLinks,readPlan} from './date-links.mjs';

const el=id=>document.getElementById(id);
const start=el('start'),days=el('days'),us=el('us'),note=el('note'),link=el('custom');
const presets=document.querySelectorAll('.presets button');
const dateFormat=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const weekday=new Intl.DateTimeFormat('en-US',{weekday:'long',timeZone:'UTC'});
let automatic=true;

function render(){
  const result=compareDates(start.value,days.value,us.checked);
  for(const button of presets)button.setAttribute('aria-pressed',String(result.days===Number(button.textContent)));
  el('pair').hidden=link.hidden=!!result.error;
  note.classList.toggle('problem',!!(result.error||result.warning));
  if(result.error){
    note.textContent=result.error;
    link.removeAttribute('href');
    return;
  }
  for(const [id,day,value] of [['all','dow',result.date],['work','weekday',result.business]]){
    const date=value&&new Date(value+'T00:00:00Z');
    el(id).textContent=date?dateFormat.format(date):'—';
    el(day).textContent=date?weekday.format(date):'Unavailable';
  }
  note.textContent=result.warning||'Counting '+(result.days<0?'back':'forward')+'. Start date excluded. Skipped '+
    result.weekends+' weekend day'+(result.weekends===1?'':'s')+
    (us.checked?' and '+result.holidays.length+' holiday'+(result.holidays.length===1?'':'s'):'')+'.';
  link.href=dateLinks(start.value,result.days,us.checked,window.self!==window.top).link;
  link.textContent='Save a date on Software Joe ↗';
}

function init(){
  const today=deviceDate();
  const plan=readPlan(location.hash,today);
  automatic=plan?.automatic??true;
  start.value=plan?.start??today;
  days.value=plan?.days??30;
  us.checked=plan?.federal??false;
  render();
  el('controls').hidden=false;
}
function rollover(){
  if(automatic&&start.value!==deviceDate()){
    start.value=deviceDate();
    render();
  }
}
start.oninput=()=>{automatic=false;render()};
days.oninput=us.onchange=render;
for(const button of presets)button.onclick=()=>{days.value=button.textContent;render()};
init();
window.addEventListener('hashchange',init);
window.addEventListener('pageshow',()=>{rollover();render()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)rollover()});
setInterval(rollover,30000);
