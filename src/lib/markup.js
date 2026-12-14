import {sampleFor} from './visit.mjs';
import {price,discountCheck,costLimits,supplierLimits} from './pricing.mjs';
const el=id=>document.getElementById(id);
const cash=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
const percentage=n=>n.toLocaleString('en-US',{maximumFractionDigits:2})+'%';
let tracked=false, checked=false;
function compare(result,track) {
  const panel = el('check');
  panel.hidden = !!result.error;
  el('print').disabled = !!result.error;
  if (panel.hidden || !panel.open) return;
  const test = discountCheck(result,el('discount').value,el('minimum').value);
  el('discount-error').textContent = test.error || '';
  el('comparison').hidden = el('print').disabled = !!test.error;
  if (test.error) return;
  const verdict = test.meets ? 'Meets your minimum.' : 'Below your minimum.';
  el('verdict').textContent = verdict+' At '+cash(test.price)+', the gross '+
    (test.profit<0?'loss':'profit')+' is '+cash(Math.abs(test.profit))+' and the margin is '+percentage(test.margin)+'.'+
    (!test.meets && test.margin===Number(el('minimum').value) ? ' The displayed percentage rounds up. The exact margin falls short.' : '');
  el('limit').textContent = 'The minimum price is '+cash(test.minimum)+'. '+(test.room<0 ?
    'The original price is already '+cash(-test.room)+' short.' :
    'You can take up to '+cash(test.room)+' off each unit.');
  el('volume').textContent = result.profit<=0 ? 'The original price earns no gross profit.' :
    test.units===null ? 'No number of discounted sales can match the original gross profit.' :
    'At the same cost per unit, sell '+test.units.toLocaleString('en-US')+' units at this price to match the gross profit on 100 at full price.';
  if(track&&!checked){checked=true;window.gtag?.('event','margin_discount_checked')}
}
let supplierUsed=false;
function showSupplier(limits,track) {
  const panel=el('purchase');
  panel.hidden=false;
  if(!panel.open)return;
  const result=supplierLimits(limits,el('fixed').value,el('quantity').value,el('offer').value);
  el('purchase-error').textContent=limits.error?'':result.error||'';
  el('purchase-result').hidden=!!result.error;
  if(result.error){el('print').disabled=true;return;}
  for(const kind of ['margin','markup']){
    const cap=result[kind];
    let line;
    if(!cap)line='No positive cost meets this target.';
    else if(cap.available<0)line='Other costs alone exceed the limit by '+cash(-cap.available)+'.';
    else if(!cap.each)line='The remaining '+cash(cap.available)+' cannot cover one cent per item.';
    else line='Up to '+cash(cap.each)+' each from a budget of '+cash(cap.available)+'.';
    if(cap && cap.difference!==null){
      line+=cap.difference<0?' The offer is '+cash(-cap.difference)+' over budget.':
        cap.difference===0?' The offer uses the full budget.':' The offer leaves '+cash(cap.difference)+'.';
    }
    el('purchase-'+kind).textContent=line;
  }
  if(track&&!supplierUsed){supplierUsed=true;window.gtag?.('event','margin_supplier_used');}
}
let budgetUsed=false;
function showBudget(track){
  el('answer').hidden=el('check').hidden=true;
  const limits=costLimits(el('sale').value,el('goal').value);
  el('error').textContent=limits.error||'';
  el('limits').hidden=el('print').disabled=!!limits.error;
  showSupplier(limits,track);
  if(limits.error)return;
  el('goal-label').textContent=percentage(limits.target);
  for(const kind of ['margin','markup']){
    const cap=limits[kind];
    el(kind+'-limit').textContent=cap?cash(cap.cost):'No positive cost';
    el(kind+'-left').textContent=cap?cash(cap.profit)+' gross profit':'Even a $0.01 cost misses this target.';
  }
  el('gap').textContent=limits.gap===null?'Only the markup target works with a positive cost at this price.':
    limits.gap===0?'Both targets give the same cost limit in whole cents.':
    'For a '+percentage(limits.target)+' margin, spend '+cash(limits.gap)+' less than the markup limit.';
  if(track&&!budgetUsed){budgetUsed=true;window.gtag?.('event','margin_budget_used')}
}
function render(track=false){
  if(track)el('visit-copy').hidden=el('shelves').hidden=el('batch').hidden=true;
  const mode=el('mode').value, job=el('source').checked;
  const budget=mode==='budget';
  el('budget').hidden=!budget||location.hash==='#supplier';
  el('purchase').hidden=!budget;
  if(!budget)el('supplier').hidden=true;
  el('sample').textContent=budget?'Try a labor estimate':'Try a contractor quote';
  el('job').hidden=budget||!job;
  el('job-toggle').hidden=budget;
  el('direct').hidden=budget||job;
  el('goal-field').hidden=!budget;
  for(const label of document.querySelectorAll('[data-mode]'))label.hidden=label.dataset.mode!==(budget?'sale':mode);
  if(budget)return showBudget(track);
  el('limits').hidden=true;
  const result=price({cost:el('cost').value,mode,value:el(mode).value,job:job?
    Object.fromEntries(['hours','rate','materials','other'].map(k=>[k,el(k).value])):null});
  el('error').textContent=result.error||'';
  el('answer').hidden=!!result.error;
  el('answer').classList.toggle('is-price',mode!=='sale');
  compare(result,track);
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
      sale:loss?'The quote falls short of your costs by '+cash(-result.profit)+'.':'Gross margin = '+cash(result.profit)+' ÷ '+cash(result.price)+' × 100 = '+percentage(result.margin)+'.'})[mode];
  if(track&&!tracked){tracked=true;window.gtag?.('event','markup_calculator_used')}
}
function reset(example){
  el('visit-copy').hidden=el('budget').hidden=el('shelves').hidden=el('batch').hidden=true;
  for(const input of document.querySelectorAll('#pricing input[type=text]'))input.value=input.defaultValue;
  el('source').checked=example;
  el('mode').value=example?'margin':'sale';
  el('purchase').open=false;
  el('supplier').hidden=true;
  el('check').open=false;
  render(example);
}
function preset(scroll=false){
  if(location.hash==='#supplier'){
    reset(false);
    el('mode').value='budget';
    el('sale').value='340';
    el('fixed').value='80';
    el('quantity').value='3';
    el('offer').value='58.34';
    el('supplier').textContent='Sample walnut order · Compare the supplier’s price with the most you can pay per shelf.';
    el('supplier').hidden=false;
    el('purchase').open=true;
    render();
    if(scroll)el('supplier').scrollIntoView({block:'start',behavior:'instant'});
    return;
  }
  if(location.hash==='#budget'){
    reset(false);
    el('mode').value='budget';
    el('sale').value='3200';
    el('budget').textContent='Use the sample quote or enter your own price and target.';
    render();
    if(scroll)el('budget').scrollIntoView({block:'start',behavior:'instant'});
    return;
  }
  const sample=sampleFor(location.hash);
  if(!sample&&location.hash!=='#batch')return;
  const job=Boolean(sample);
  const showVisit=job&&location.hash!=='#shelves';
  const intro=el(showVisit?'visit-copy':job?'shelves':'batch');
  reset(false);
  if(sample)el('hours').value=String(Number(sample.hours));
  if(showVisit){
    const target=price({mode:'margin',value:'25',cost:sample.cost});
    intro.textContent='Sample shelf installation · 9:00 AM to '+sample.finish+' at $40 per hour. The $360 quote leaves '+sample.margin+'% gross margin. For at least 25%, charge '+cash(target.price)+' or more.';
  }
  intro.hidden=false;
  el('source').checked=job;
  el('sale').value=job?'360':'45';
  if(!job)el('cost').value='36';
  el('check').open=!job;
  render();
  if(scroll||showVisit)intro.scrollIntoView({block:'start',behavior:'instant'});
}
el('controls').addEventListener('input',()=>render(true));
el('purchase').addEventListener('toggle',()=>render());
el('purchase').addEventListener('input',()=>render(true));
el('check').addEventListener('toggle',()=>render());
el('check').addEventListener('input',()=>render(true));
el('sample').onclick=()=>reset(true);
el('reset').onclick=()=>reset(false);
el('print').onclick=()=>{window.gtag?.('event','markup_print');window.print()};
el('controls').removeAttribute('inert');
el('buttons').hidden=false;
preset();
render();
window.addEventListener('pageshow',()=>render());
window.addEventListener('hashchange',()=>preset(true));
for(const hash of ['#batch','#budget','#supplier']){
  document.querySelector('a[href="'+hash+'"]').onclick=()=>{
    if(location.hash===hash)preset(true);
  };
}
