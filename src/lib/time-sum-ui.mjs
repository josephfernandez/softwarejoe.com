import {calculate,clock,decimal,duration,samples} from './time-sum.mjs';
const get=id=>document.getElementById(id);
const times=get('times'), units=get('units'), start=get('start'), steps=get('steps');
const sent=new Set();
function track(key){
  if(sent.has(key))return;
  sent.add(key);
  window.gtag?.('event','time_sum_'+key);
}
let result='',timeline='';
function render(){
  result=timeline='';
  get('manual').hidden=true;
  get('feedback').textContent='';
  get('finish').hidden=true;
  get('detail').textContent='';
  get('total').textContent='—';
  get('mistake').textContent='';
  times.removeAttribute('aria-invalid');
  get('copy').disabled=get('print').disabled=steps.hidden=true;
  const body=steps.querySelector('tbody');
  body.replaceChildren();
  let calculation;
  try{
    calculation=calculate(times.value,units.value==='clips');
  }catch(error){
    get('mistake').textContent=error.message;
    times.setAttribute('aria-invalid','true');
    return;
  }
  const {rows,total}=calculation;
  if(!rows.length)return;
  // WebKit can expose the time control as text. Read the same HH:MM
  // value in both cases, without converting a clock reading to a Date.
  const value=start.value.trim();
  const hasStart=value!=='';
  start.removeAttribute('aria-invalid');
  if(start.validity.badInput || (hasStart&&!/^(?:[01]?\d|2[0-3]):[0-5]\d$/.test(value))){
    start.setAttribute('aria-invalid','true');
    get('mistake').textContent='Use a start time like 09:15 or 22:15.';
    return;
  }
  const [h,m]=value.split(':').map(Number);
  const offset=hasStart?h*3600+m*60:0;
  const label=duration(total);
  get('total').textContent=label;
  get('total').classList.toggle('long',label.length>9);
  const n=Math.abs(total);
  const minutes=(total<0?'−':'')+Math.floor(n/60)+(n<120&&n>=60?' minute':' minutes');
  const detail=decimal(total)+(n===3600?' hour':' hours')+' · '+
    (n<60?total+' sec':minutes+(n%60?' '+(n%60)+' sec':''));
  get('detail').textContent=detail;
  get('end-col').hidden=!hasStart;
  result=label;
  if(hasStart){
    const end=clock(offset+total);
    get('finish').textContent=clock(offset)+' → '+end;
    get('finish').hidden=false;
    result+=' · '+clock(offset)+' → '+end;
  }
  const lines=[['Step','Change','Total',...(hasStart?['Ends at']:[])].join('\t')];
  rows.forEach(({change,total},i)=>{
    const values=[String(i+1),(change>=0?'+':'')+duration(change),duration(total)];
    if(hasStart)values.push(clock(offset+total));
    lines.push(values.join('\t'));
    const row=body.insertRow();
    for(const value of values)row.insertCell().textContent=value;
  });
  timeline=lines.join('\n');
  get('copy').disabled=get('print').disabled=steps.hidden=false;
}
times.oninput=()=>{render();if(result)track('edited')};
units.onchange=()=>{render();if(units.value==='clips')track('clips')};
start.oninput=()=>{render();if(start.value&&result)track('start')};
get('clear').onclick=()=>{
  times.value=start.value='';
  render();
  times.focus();
};
for(const button of document.querySelectorAll('[data-sum]')){
  button.onclick=()=>{
    const [input,clips,time]=samples[button.dataset.sum];
    times.value=input;
    units.value=clips?'clips':'hours';
    start.value=time;
    render();
    track('example');
  };
}
steps.ontoggle=()=>{if(steps.open)track('steps')};
async function copy(all) {
  const text=all?timeline:result;
  if(!text)return;
  get('manual').hidden=true;
  const current=()=>text===(all?timeline:result);
  try{
    await navigator.clipboard.writeText(text);
    if(!current())return;
    get('feedback').textContent=all?'Timeline copied.':'Total copied.';
    track(all?'timeline':'copy');
  }catch{
    if(!current())return;
    const label=get('manual');
    label.hidden=false;
    const input=label.querySelector('textarea');
    input.value=text;
    input.focus();
    input.select();
  }
}
get('copy').onclick=()=>copy(false);
get('timeline').onclick=()=>copy(true);
let wasOpen;
window.addEventListener('beforeprint',()=>{wasOpen=steps.open;steps.open=true});
window.addEventListener('afterprint',()=>{steps.open=wasOpen});
get('print').onclick=()=>{track('print');window.print()};
window.addEventListener('pageshow',render);
render();
get('time-sum').inert=false;
