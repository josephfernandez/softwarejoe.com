import {samples,visible,count} from './token-labels.mjs';

import {mountCost} from './token-cost-ui.mjs';

const el=id=>document.getElementById('token-'+id);
const examples=JSON.parse(el('counter').dataset.examples);
const input=el('input'),results=el('results'),status=el('status');
const buttons=Array.from(el('samples').querySelectorAll('[aria-pressed]'));
const codes=results.querySelectorAll('code');
const rows=results.querySelectorAll('.token-row');
const sent=new Set();
function track(action){
  if(sent.has(action))return;
  window.gtag?.('event','tokens_'+action);
  sent.add(action);
}
const price=mountCost(examples[0].map(r=>r.ids.length),track);
let key=0,timer,worker,previous='';
const restore=el('restore');
restore.onclick=()=>{
  input.value=previous;
  previous='';
  update();
  input.focus();
};
function message(text,quiet=false){
  status.classList.toggle('quiet',quiet);
  status.textContent=text;
  results.hidden=!quiet;
  if(!quiet)price(null);
}
function show(pair){
  price(pair.map(row=>row.ids.length));
  pair.forEach(({ids,groups,shown},i)=>{
    const row=rows[i];
    row.querySelector('strong').textContent=count(ids.length);
    row.querySelector('.pieces').replaceChildren(...groups.map(g=>{
      const chip=document.createElement('bdi');
      chip.title='Token IDs · '+g.ids.join(', ');
      chip.textContent=visible(g.text);
      if(g.ids.length>1){
        const badge=document.createElement('b');
        badge.textContent='×'+g.ids.length;
        chip.append(badge);
      }
      return chip;
    }));
    const limit=row.querySelector('.limit');
    limit.hidden=shown===ids.length;
    limit.textContent=limit.hidden?'':'Showing the first '+shown+' tokens. The count and IDs cover the full text.';
    codes[i].textContent=ids.join(', ');
    codes[i].scrollTop=0;
  });
  message('o200k_base · '+count(pair[0].ids.length)+'. cl100k_base · '+count(pair[1].ids.length)+'.',true);
}
function failed(){
  worker?.terminate();
  worker=null;
  message('The counter could not load. Edit the text to retry or choose an example.');
}
function calculate(){
  try{
    if(!worker){
      worker=new Worker(new URL('./token-worker.mjs',import.meta.url),{type:'module'});
      worker.onmessage=({data})=>{
        if(key!==data.key)return;
        if(data.error)return failed();
        show(data.result);
        track('counted');
      };
      worker.onerror=()=>{
        if(!input.value||input.value.length>20000||samples.some(s=>s[1]===input.value)){
          worker?.terminate();worker=null;
        }else failed();
      };
    }
    worker.postMessage({key,text:input.value});
  }catch{failed()}
}
function update(){
  key++;
  clearTimeout(timer);
  const index=samples.findIndex(s=>s[1]===input.value);
  restore.hidden=!previous||index<0;
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
  if(index!==-1)return show(examples[index]);
  if(!input.value)return message('0 tokens in both encodings. Type or choose an example.');
  if(input.value.length>20000)return message('Try a shorter excerpt. The limit is 20,000 UTF-16 units. Some emoji take two or more.');
  message('Counting in this browser…');
  timer=setTimeout(calculate,150);
}
buttons.forEach((b,i)=>b.onclick=()=>{
  if(input.value&&!samples.some(s=>s[1]===input.value))previous=input.value;
  input.value=samples[i][1];
  update();
  track('sample');
});
results.querySelector('details').ontoggle=e=>{if(e.target.open)track('ids')};
input.readOnly=false;
input.oninput=()=>{previous='';update()};
el('clear').hidden=false;
el('clear').onclick=()=>{previous='';input.value='';update();input.focus()};
el('samples').hidden=false;
if(input.value!==samples[0][1])update();
