import {localTimeline,readOffset} from './relative-time.mjs';
import {readRows,splitChange} from './time-sum-rows.mjs';
import {calculate,clock,decimal,duration,samples} from './time-sum.mjs';
const get=id=>document.getElementById(id);
const times=get('times'), units=get('units'), start=get('start'), steps=get('steps');
const sent=new Set();
function track(key){
  if(sent.has(key))return;
  sent.add(key);
  window.gtag?.('event','time_sum_'+key);
}
const entries=get('entries'), fields=get('fields'), list=get('list');
let rowsChanged=false, listChanged=false;
function labelRows(){
  Array.from(entries.children).forEach((row,i)=>{
    row.setAttribute('aria-label','Time '+(i+1));
    const sign=row.querySelector('.sign');
    sign.setAttribute('aria-label','Subtract row '+(i+1));
    row.querySelector('.remove').setAttribute('aria-label','Remove row '+(i+1));
  });
  get('another').disabled=entries.childElementCount>=200;
}
function setSign(button,negative){
  button.setAttribute('aria-pressed',String(negative));
  button.textContent=negative?'−':'+';
}
function addRow(data){
  const row=get('entry').content.firstElementChild.cloneNode(true);
  if(data){
    setSign(row.querySelector('.sign'),data.negative);
    row.querySelectorAll('input').forEach((field,i)=>field.value=data.parts[i]);
  }
  entries.append(row);
  return row;
}
function resetRows(rows=[]){
  entries.replaceChildren();
  for(const {change} of rows)addRow(splitChange(change));
  while(entries.childElementCount<2)addRow();
  labelRows();
  entries.scrollTop=0;
  rowsChanged=listChanged=false;
}
function readFields(){
  const rows=Array.from(entries.children,row=>({
    negative:row.querySelector('.sign').getAttribute('aria-pressed')==='true',
    parts:Array.from(row.querySelectorAll('input'),input=>input.value)
  }));
  return readRows(rows);
}
function switchMode(useList){
  fields.hidden=useList;
  list.hidden=!useList;
  get('list-mode').setAttribute('aria-pressed',String(useList));
  get('fields-mode').setAttribute('aria-pressed',String(!useList));
}
get('list-mode').onclick=()=>{
  if(!list.hidden)return;
  if(rowsChanged){
    try{times.value=readFields().text.trim()}
    catch{entries.querySelector('[aria-invalid]')?.focus();return}
    rowsChanged=false;
  }
  switchMode(true);
  render();
  times.focus();
};
get('fields-mode').onclick=()=>{
  if(!fields.hidden)return;
  if(listChanged){
    try{resetRows(calculate(times.value,units.value==='clips').rows)}
    catch{times.focus();return}
  }
  switchMode(false);
  render();
};
function updateFields(){
  rowsChanged=true;
  render();
  if(result){track('edited');track('rows')}
}
entries.oninput=updateFields;
entries.onclick=event=>{
  const button=event.target.closest('button');
  if(!button)return;
  if(button.matches('.sign')){
    setSign(button,button.getAttribute('aria-pressed')!=='true');
  }else{
    const row=button.parentElement;
    const next=row.nextElementSibling||row.previousElementSibling;
    row.remove();
    (next||addRow()).querySelector('input').focus();
    labelRows();
  }
  updateFields();
};
get('another').onclick=()=>{
  addRow().querySelector('input').focus();
  labelRows();
};
let result='',timeline='',local=null;
function useNow(){
  const now=new Date();
  local=localTimeline(now.getTime());
  start.step='1';
  start.value=now.toTimeString().slice(0,8);
  get('snapshot').textContent='Start · '+local(0);
  get('snapshot').hidden=false;
}
function manualStart(value){
  local=null;
  start.removeAttribute('step');
  start.value=value;
  get('snapshot').hidden=true;
}
get('now').onclick=()=>{
  useNow();
  render();
  track('now');
};
function render(){
  result=timeline='';
  get('manual').hidden=true;
  get('feedback').textContent='';
  get('finish').hidden=true;
  get('readout').classList.remove('anchored');
  get('detail').textContent='';
  get('total').textContent='—';
  get('mistake').textContent='';
  start.removeAttribute('aria-invalid');
  times.removeAttribute('aria-invalid');
  for(const field of entries.querySelectorAll('[aria-invalid]'))field.removeAttribute('aria-invalid');
  get('copy').disabled=get('print').disabled=steps.hidden=true;
  const body=steps.querySelector('tbody');
  body.replaceChildren();
  let calculation;
  try{
    calculation=fields.hidden?calculate(times.value,units.value==='clips'):readFields().calculation;
  }catch(error){
    get('review-time').hidden=true;
    get('mistake').textContent=error.message;
    if(fields.hidden)times.setAttribute('aria-invalid','true');
    else if(error.field!==undefined)entries.children[error.index].querySelectorAll('input')[error.field].setAttribute('aria-invalid','true');
    return;
  }
  const {rows,total}=calculation;
  if(!get('review-time').hidden&&rows.map(row=>row.change).join(',')!=='5700,3300,1800'){
    get('review-time').hidden=true;
  }
  if(!rows.length){
    get('total').classList.remove('long');
    get('total').textContent='0:00:00';
    get('detail').textContent='0 hours · 0 minutes';
    return;
  }
  // A typed time has no calendar date. Only an explicit Now has an instant.
  const value=start.value.trim();
  const hasStart=value!=='';
  if(!local&&(start.validity.badInput || (hasStart&&!/^(?:[01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(value)))){
    start.setAttribute('aria-invalid','true');
    get('mistake').textContent='Use a start time like 09:15 or 22:15.';
    return;
  }
  const [h,m,s=0]=value.split(':').map(Number);
  const offset=hasStart?h*3600+m*60+s:0;
  const endsAt=local??(seconds=>clock(offset+seconds));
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
    const end=endsAt(total);
    const finish=get('finish');
    if(local){
      get('readout').classList.add('anchored');
      const split=end.match(/^(.+), (\d+:\d+:\d+ [AP]M) (.+)$/);
      if(split){
        const time=document.createElement('span');
        time.textContent=split[2];
        finish.replaceChildren(split[1]+' · '+split[3]+' ',time);
      }else finish.textContent=end;
    }else finish.textContent=clock(offset)+' → '+end;
    get('finish').hidden=false;
    result+=' · '+endsAt(0)+' → '+end;
  }
  const lines=[['Step','Change','Total',...(hasStart?['Ends at']:[])].join('\t')];
  if(local)lines.push(['0','Start','0:00:00',local(0)].join('\t'));
  rows.forEach(({change,total},i)=>{
    const values=[String(i+1),(change>=0?'+':'')+duration(change),duration(total)];
    if(hasStart)values.push(endsAt(total));
    lines.push(values.join('\t'));
    const row=body.insertRow();
    for(const value of values)row.insertCell().textContent=value;
  });
  timeline=lines.join('\n');
  get('copy').disabled=get('print').disabled=steps.hidden=false;
}
times.oninput=()=>{listChanged=true;render();if(result){track('edited');track('list')}};
units.onchange=()=>{listChanged=true;render();if(units.value==='clips')track('clips')};
start.oninput=()=>{
  local=null;
  get('snapshot').hidden=true;
  render();
  if(start.value&&result)track('start');
};
get('clear').onclick=()=>{
  manualStart('');
  times.value='';
  resetRows();
  render();
  (fields.hidden?times:entries.querySelector('input')).focus();
};
for(const button of document.querySelectorAll('[data-sum]')){
  button.onclick=()=>{
    const [input,clips,time]=samples[button.dataset.sum];
    switchMode(true);
    listChanged=true;
    rowsChanged=false;
    times.value=input;
    units.value=clips?'clips':'hours';
    manualStart(time);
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
function loadExample(){
  const minutes=readOffset(location.hash);
  if(minutes){
    get('review-time').hidden=true;
    switchMode(false);
    resetRows([{change:minutes*60}]);
    rowsChanged=true;
    times.value='';
    units.value='hours';
    useNow();
    render();
    track('relative');
    get('time-sum').scrollIntoView({block:'start'});
    return;
  }
  const sample=location.hash==='#review-time';
  get('review-time').hidden=!sample;
  if(!sample)return;
  switchMode(false);
  resetRows(calculate('95m + 55m + 30m',false).rows);
  rowsChanged=true;
  manualStart('');
  times.value='';
  units.value='hours';
  render();
  track('review');
}
resetRows();
loadExample();
window.addEventListener('hashchange',loadExample);
// The examples follow this inline script. A repeat click on the same
// fragment does not fire hashchange, but should still refresh the clock.
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#now="]');
  if(link&&location.hash===link.hash&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
    e.preventDefault();
    loadExample();
  }
});
window.addEventListener('pageshow',render);
render();
get('time-sum').inert=false;
