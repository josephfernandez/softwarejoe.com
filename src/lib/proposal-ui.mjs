import {labels,checks,letters,sample,review,compare,money} from './proposal-review.mjs';

const el=id=>document.getElementById(id);
const slot=el('proposal-slot');
slot.append(el('proposal-form').content.cloneNode(true));
const sent=new Set();
function count(name){
  if(sent.has(name))return;
  sent.add(name);
  window.gtag?.('event','startup_bid_'+name);
}
const blank=()=>letters.map(()=>({prices:labels.map(()=>''),scope:checks.map(()=>'Open')}));
const states={
  own:{bids:blank(),requirements:[...checks]},
  example:{bids:sample,requirements:[
    'Wait for both pickup counters.',
    'Ignore a duplicate scan.',
    'Keep matching order numbers at two shops separate.',
    'Send missing order numbers to a person.',
    ...checks.slice(4)
  ]}
};
let mode='own',selected=null,revision=0;
function render(edited=false){
  const state=states[mode];
  const results=state.bids.map(b=>review(b,state.requirements));
  revision++;
  el('bid-notice').textContent='';
  el('bid-result').textContent=compare(results);
  el('bid-review').textContent='Check scope · '+(12-results[0].unresolved-results[1].unresolved)+' of 12 confirmed';
  results.forEach((item,j)=>{
    el('bid-total-'+j).textContent=item.total===null?item.notes.join(' '):money(item.total);
    item.bad.forEach((flag,i)=>{
      const input=el('price-'+j+'-'+i);
      input.setAttribute('aria-invalid',String(flag&&input.value!==''));
    });
  });
  el('ask').hidden=selected===null;
  if(selected!==null){
    el('bid-recipient').textContent='Questions for developer '+letters[selected];
    el('questions').value=results[selected].message;
  }
  if(edited&&mode==='own'){
    count('edited');
    if(results.every(r=>r.total!==null))count('compared');
  }
}
function show(next){
  mode=next;
  selected=null;
  for(const key of Object.keys(states))el('bid-'+key).setAttribute('aria-pressed',String(mode===key));
  const state=states[mode];
  state.requirements.forEach((text,i)=>{
    el('check-'+i).value=text;
    for(const j of [0,1])el('scope-'+j+'-'+i).disabled=!text.trim();
  });
  state.bids.forEach((bid,j)=>{
    for(const [group,values] of [['price',bid.prices],['scope',bid.scope]]){
      values.forEach((v,i)=>el(group+'-'+j+'-'+i).value=v);
    }
  });
  render();
}
for(const key of Object.keys(states))el('bid-'+key).onclick=()=>show(key);
el('review-quotes').ontoggle=e=>{if(e.target.open)count('open')};
checks.forEach((_,i)=>{
  const field=el('check-'+i);
  field.oninput=()=>{
    states[mode].requirements[i]=field.value;
    states[mode].bids.forEach((bid,j)=>{
      bid.scope[i]='Open';
      el('scope-'+j+'-'+i).value='Open';
      el('scope-'+j+'-'+i).disabled=!field.value.trim();
    });
    render(true);
  };
});
letters.forEach((_,j)=>{
  for(const [group,values,key] of [['price',labels,'prices'],['scope',checks,'scope']]){
    values.forEach((_,i)=>{
      const field=el(group+'-'+j+'-'+i);
      field[group==='price'?'oninput':'onchange']=()=>{
        states[mode].bids[j][key][i]=field.value;
        render(true);
      };
    });
  }
  el('ask-'+j).onclick=()=>{
    selected=j;
    render();
    el('questions').focus();
    el('ask').scrollIntoView({block:'nearest'});
  };
});
el('bid-copy').onclick=async()=>{
  const field=el('questions'),token=revision;
  try{
    await navigator.clipboard.writeText(field.value);
    if(token!==revision)return;
    el('bid-notice').textContent='Copied.';
    if(mode==='own')count('copied');
  }catch{
    if(token!==revision)return;
    field.focus();
    field.select();
    el('bid-notice').textContent='Select Copy on your device.';
  }
};
show(mode);
