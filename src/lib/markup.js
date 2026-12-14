import {price} from './pricing.mjs';
const el=id=>document.getElementById(id);
const cash=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
const percentage=n=>n.toLocaleString('en-US',{maximumFractionDigits:2})+'%';
let tracked=false;
function render(track=false){
  if(track)el('shelves').hidden=true;
  const mode=el('mode').value, job=el('source').value==='job';
  el('job').hidden=!job;
  el('direct').hidden=job;
  for(const label of document.querySelectorAll('[data-mode]'))label.hidden=label.dataset.mode!==mode;
  const result=price({cost:el('cost').value,mode,value:el(mode).value,job:job?
    Object.fromEntries(['hours','rate','materials','other'].map(k=>[k,el(k).value])):null});
  el('error').textContent=result.error||'';
  el('answer').hidden=el('print').disabled=!!result.error;
  if(result.error)return;
  const loss=result.profit<0;
  el('gain').querySelector('span').textContent=loss?'Gross loss':'Gross profit';
  el('price').textContent=cash(result.price);
  el('profit').textContent=cash(result.profit);
  el('added').textContent=percentage(result.markup);
  el('share').textContent=percentage(result.margin);
  el('bar').hidden=loss;
  el('bar').querySelector('i').style.width=result.cost/result.price*100+'%';
  el('equation').textContent=cash(result.cost)+' cost '+(loss?'− ':'+ ')+cash(Math.abs(result.profit))+
    (loss?' gross loss':' gross profit')+' = '+cash(result.price)+' selling price';
  el('note').textContent=(job?'Labor costs '+cash(result.labor)+'. ':'')+
    ({markup:'The price includes the markup, rounded to the nearest cent.',
      margin:'The price rounds up if needed to meet your target margin.',
      sale:loss?'The quote falls short of your costs by '+cash(-result.profit)+'.':'The percentages use the selling price you entered.'})[mode];
  if(track&&!tracked){tracked=true;window.gtag?.('event','markup_calculator_used')}
}
function reset(example){
  el('shelves').hidden=true;
  for(const input of el('controls').querySelectorAll('input'))input.value=input.defaultValue;
  el('source').value=example?'job':'total';
  el('mode').value=example?'margin':'markup';
  render(example);
}
el('controls').addEventListener('input',()=>render(true));
el('sample').onclick=()=>reset(true);
el('reset').onclick=()=>reset(false);
el('print').onclick=()=>{window.gtag?.('event','markup_print');window.print()};
el('controls').hidden=el('buttons').hidden=false;
if(location.hash==='#shelves'){
  el('source').value='job';
  el('mode').value='sale';
  el('sale').value='360';
}
render();
window.addEventListener('pageshow',()=>render());
