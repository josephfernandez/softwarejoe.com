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
let result='',timeline='';
function render(){
  result=timeline='';
  get('manual').hidden=true;
  get('feedback').textContent='';
  get('finish').hidden=true;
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
  // WebKit can expose the time control as text. Read the same HH:MM
  // value in both cases, without converting a clock reading to a Date.
  const value=start.value.trim();
  const hasStart=value!=='';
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
times.oninput=()=>{listChanged=true;render();if(result){track('edited');track('list')}};
units.onchange=()=>{listChanged=true;render();if(units.value==='clips')track('clips')};
start.oninput=()=>{render();if(start.value&&result)track('start')};
get('clear').onclick=()=>{
  times.value=start.value='';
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
function loadReview(){
  const sample=location.hash==='#review-time';
  get('review-time').hidden=!sample;
  if(!sample)return;
  switchMode(false);
  resetRows(calculate('95m + 55m + 30m',false).rows);
  rowsChanged=true;
  start.value=times.value='';
  units.value='hours';
  render();
  track('review');
}
resetRows();
loadReview();
window.addEventListener('hashchange',loadReview);
window.addEventListener('pageshow',render);
render();
get('time-sum').inert=false;
