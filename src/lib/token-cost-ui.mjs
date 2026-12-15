import {callsFor,tokenCost,money} from './token-cost.mjs';

export function mountCost(initial,track){
  const box=document.getElementById('token-cost');
  const el=id=>document.getElementById('price-'+id);
  const examples=JSON.parse(box.dataset.cases);
  let counts=initial;
  const task=el('task'),source=el('source');
  const number=n=>n.toLocaleString('en-US');
  const valid=id=>el(id).validity.valid;
  function render(){
    const example=examples.find(c=>c.id===task.value);
    const usage=task.value==='usage',text=task.value==='text';
    const enc=Number(el('codec').value);
    const both=el('turns').value==='both';
    document.getElementById('usage-field').hidden=!usage;
    document.getElementById('reply-field').hidden=!!example;
    document.getElementById('codec-field').hidden=usage;
    document.getElementById('turn-field').hidden=!example;
    el('hint').hidden=!!example;
    el('hint').textContent=usage?'Use counts from one API request.':'Estimate the length of one reply in output tokens.';
    source.hidden=usage;
    source.href=example?'/blog/how-to-use-ai-in-your-business/#ai-'+example.id:'#token-counter';
    source.textContent=example?'Read the sample conversation →':'Edit the text above ↑';
    const result=el('result'),detail=el('detail');
    detail.textContent='';
    if(text&&!counts){
      result.textContent='Finish counting a sample or your own text above.';
      return;
    }
    if(!valid('runs')){
      result.textContent='Use 1 to 10,000,000 whole runs per month.';
      return;
    }
    if((usage&&!valid('in'))||(!example&&!valid('out'))){
      result.textContent='Use 0 to 10,000,000 whole tokens per field.';
      return;
    }
    const calls=example?callsFor(example.counts[enc],both):
      [[usage?el('in').valueAsNumber:counts[enc],el('out').valueAsNumber]];
    const volume=el('runs').valueAsNumber;
    const estimate=rows=>tokenCost(rows,volume,el('read').value.trim(),el('write').value.trim());
    const total=estimate(calls);
    if(!total){
      result.textContent='Enter both rates from 0 to 999999.999999 with up to six decimal places.';
      return;
    }
    result.textContent=money(total.monthly)+' per month';
    const lines=[money(total.cost)+' per run · '+number(total.inputs)+' in / '+number(total.outputs)+' out'];
    if(calls.length===2){
      const [prompt,reply,update,revised]=example.counts[enc];
      lines.push('First · '+prompt+' in / '+reply+' out',
        'Follow-up · '+(prompt+reply)+' history + '+update+' new = '+calls[1][0]+' in / '+revised+' out',
        'The follow-up adds '+money(estimate([calls[1]]).monthly)+' per month.');
    }
    detail.textContent=lines.join('\n');
  }
  function fromLink(){
    const example=examples.find(c=>location.hash==='#cost-'+c.id);
    if(!example && location.hash!=='#token-cost')return;
    if(example){
      task.value=example.id;
      el('turns').value='both';
      track('cost_example');
    }
    render();
    box.open=true;
    box.scrollIntoView({block:'start'});
  }
  box.addEventListener('toggle',()=>{if(box.open)track('cost_opened')});
  box.addEventListener('input',()=>{render();track('cost_edited')});
  window.addEventListener('hashchange',fromLink);
  el('controls').hidden=false;
  render();
  fromLink();
  return next=>{
    counts=next;
    if(task.value==='text')render();
  };
}
