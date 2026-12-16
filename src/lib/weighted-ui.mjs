import {calculate,csv,paste,waits,limit} from './weighted-average.mjs';

const el=id=>document.getElementById(id);
const pairs=el('pairs'),sample=el('sample');
const presets={
  prices:[[['12','3'],['18','1']],'Three units at $12 and one at $18.'],
  rates:[[['10%','100'],['2%','900']],'Use visits as the weights for two conversion rates.'],
  shares:[[['12','75%'],['18','25%']],'The $12 price covers 75% of the order.'],
  orders:[[['2','8'],['7','2']],'Minutes saved per order, weighted by order count.'],
  custom:[[['',''],['','']],'Use % consistently within each column.']
};
const seen=new Set();
function track(action){
  if(seen.has(action))return;
  seen.add(action);
  window.gtag?.('event','weighted_'+action);
}
function make(tag,text){
  const node=document.createElement(tag);
  node.textContent=text;
  return node;
}
function custom(){
  sample.value='custom';
  el('hint').textContent=presets.custom[1];
}
let result;
const label=['Value','Weight'];
function render(){
  const data=Array.from(pairs.children,(line,i)=>{
    const fields=Array.from(line.querySelectorAll('input'));
    line.querySelector('button').setAttribute('aria-label','Remove row '+(i+1));
    return fields.map((input,j)=>{
      input.setAttribute('aria-label',label[j]+' '+(i+1));
      input.removeAttribute('aria-invalid');
      return input.value;
    });
  });
  result=calculate(data);
  el('add').disabled=data.length>=limit;
  el('manual').hidden=true;
  el('feedback').textContent=el('manual').value='';
  const invalid=!result.average;
  el('excel').disabled=invalid||saving;
  el('detail').hidden=el('steps').hidden=el('copy').disabled=el('save').disabled=invalid;
  el('average').textContent=invalid?'—':result.average;
  if(invalid){
    if(result.row!==undefined)
      pairs.children[result.row].children[result.field].setAttribute('aria-invalid','true');
    el('message').textContent=result.error||'Enter a value and a weight to begin.';
    return;
  }
  el('simple').textContent=result.simple;
  el('total').textContent=result.total;
  el('message').textContent=(result.normalized?'Weights scaled to their total. ':'')+
    (result.rounded?'Weighted result rounded to six decimal places.':'');
  if(el('steps').open)steps();
}
function steps(){
  if(!result.average)return;
  const terms=result.rows.map(r=>(r.value.startsWith('-')?'('+r.value+')':r.value)+' × '+r.weight);
  el('operation').textContent=terms.length<=5?'('+terms.join(' + ')+') ÷ '+result.total+(result.rounded?' ≈ ':' = ')+result.average:
    'Add the products of each value and weight. Divide by '+result.total+'.';
  el('breakdown').replaceChildren(...result.rows.map(r=>{
    const tr=document.createElement('tr');
    for(const s of [r.value,r.weight,r.share,r.contribution])tr.append(make('td',s));
    return tr;
  }));
}
el('steps').ontoggle=()=>{if(el('steps').open){steps();track('steps')}};
function append(pair){
  const line=document.createElement('div');
  line.className='pair-grid';
  for(const value of pair){
    const input=document.createElement('input');
    input.value=value;
    input.spellcheck=false;
    input.autocomplete='off';
    line.append(input);
  }
  const remove=make('button','×');
  remove.type='button';
  remove.onclick=()=>{
    const next=line.nextElementSibling||line.previousElementSibling;
    custom();
    line.remove();
    if(!next)append(['','']);
    render();
    (next||pairs.firstElementChild).firstElementChild.focus();
  };
  line.append(remove);
  pairs.append(line);
}
function load(rows){
  pairs.replaceChildren();
  rows.forEach(append);
  render();
  pairs.scrollTop=0;
}
function example(){
  const [rows,hint]=presets[sample.value];
  el('hint').textContent=hint;
  load(rows);
}
pairs.oninput=()=>{
  custom();render();
  if(result.average)track('edit');
};
el('add').onclick=()=>{
  append(['','']);
  render();
  pairs.lastElementChild.firstElementChild.focus();
};
sample.onchange=()=>{example();track('sample')};
el('clear').onclick=()=>{
  custom();example();
  el('paste').value=el('paste-error').textContent='';
  toggle(false);
  pairs.firstElementChild.firstElementChild.focus();
};
function toggle(open){
  el('paste-panel').hidden=!open;
  el('open-paste').setAttribute('aria-expanded',String(open));
  if(open)el('paste').focus();
}
el('open-paste').onclick=()=>toggle(el('paste-panel').hidden);
// Preserve existing rows until the reader confirms a spreadsheet paste.
pairs.addEventListener('paste',event=>{
  const text=event.clipboardData?.getData('text/plain');
  if(!text||!/[\t\n]/.test(text.trim()))return;
  event.preventDefault();
  el('paste').value=text;
  el('paste-error').textContent=paste(text).error||'';
  toggle(true);
});
el('apply').onclick=()=>{
  const parsed=paste(el('paste').value);
  el('paste-error').textContent=parsed.error||'';
  if(parsed.error)return;
  custom();
  load(parsed.pairs);
  el('paste').value='';
  toggle(false);
  el('open-paste').focus();
  track('paste');
};
el('copy').onclick=async()=>{
  const current=result;
  if(!current.average)return;
  try{
    await navigator.clipboard.writeText(current.average);
    if(result!==current)return;
    el('feedback').textContent='Result copied.';
    track('copy');
  }catch{
    if(result!==current)return;
    const field=el('manual');
    field.hidden=false;
    field.value=current.average;
    field.focus();
    field.select();
    el('feedback').textContent='Copy the selected result below.';
  }
};
let saving=false;
el('sample-file').onclick=()=>track('template');
el('excel').onclick=async()=>{
  const snapshot=result;
  if(!snapshot.average||saving)return;
  saving=el('excel').disabled=true;
  el('feedback').textContent='Preparing your workbook…';
  try{
    const [{weightedWorkbook},response]=await Promise.all([
      import('./weighted-sheet.mjs'),fetch(el('sample-file').href,{credentials:'omit'})
    ]);
    if(!response.ok)throw Error('Workbook unavailable');
    const template=new Uint8Array(await response.arrayBuffer());
    if(result!==snapshot)return;
    const bytes=weightedWorkbook(template,snapshot.rows.map(r=>[r.value,r.weight]));
    const url=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
    const a=document.createElement('a');
    a.href=url;
    a.download='my-weighted-average.xlsx';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    track('excel');
    el('feedback').textContent='Workbook ready. Edit the green cells to recalculate.';
  }catch(error){
    if(snapshot===result)el('feedback').textContent=error instanceof RangeError?error.message:'Couldn’t prepare Excel. Try again or save a CSV.';
  }finally{
    saving=false;
    el('excel').disabled=!result.average;
  }
};
el('save').onclick=()=>{
  if(!result.average)return;
  const url=URL.createObjectURL(new Blob([csv(result)],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='weighted-average.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  track('csv');
};
function changeMix(value){
  const w=waits(value);
  el('mix').value=value;
  el('orders').textContent=value+' of 100';
  el('wait').textContent=w.average+' min';
  el('share').style.width=value+'%';
  el('recipe').textContent=w.coffee+(w.coffee===1?' coffee':' coffees')+' × 1 min + '+value+(value===1?' sandwich':' sandwiches')+' × 9 min';
  el('change').textContent='The average wait went '+(w.change>0?'up':'down')+' by '+Math.abs(w.change)+(Math.abs(w.change)===1?' minute.':' minutes.');
}
el('mix').oninput=()=>{changeMix(Number(el('mix').value));track('mix')};
el('same').onclick=()=>{changeMix(10);track('same')};
el('reset').onclick=()=>changeMix(90);
if(new URLSearchParams(location.search).get('example')==='orders'){
  sample.value='orders';
  track('orders');
}
example();
el('weighted').removeAttribute('inert');
document.querySelector('.weights .tool-loading')?.remove();
