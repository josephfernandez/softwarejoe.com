import {duration,labor,workDays} from './hourly-charge.mjs';
import {maxBytes} from './time-card-file.mjs';

export function mountHours({append,record,changed}){
  const get=id=>document.getElementById(id);
  const panel=get('hourly'), file=get('hour-file'), days=get('shift-list');
  const manual=get('hour-manual'), card=get('hour-card'), all=get('select-days');
  const message=get('file-message'), total=get('hour-total'), submit=get('hour-add');
  const inputs=['hours-in','minutes-in','exclude-in','rate-in','work-in'].map(get);
  const [hours,minutes,exclude,rate,service]=inputs;
  let ticket=0, loading=false;
  const pending=()=>loading||!card.hidden||inputs.some(el=>el.value.trim());
  function read(){
    const selected=Array.from(days.querySelectorAll('input:checked'));
    const sum=selected.reduce((n,node)=>n+Number(node.value),0);
    all.textContent=selected.length===days.children.length?'Deselect all':'Select all';
    return labor({hours:card.hidden?hours.value:'',minutes:card.hidden?minutes.value:String(sum),
      exclude:exclude.value,rate:rate.value,service:service.value});
  }
  function show(){
    const result=read();
    submit.disabled=loading||!!result.error;
    total.textContent=!pending()||loading?'':result.error||duration(result.billed)+' billable · '+
      (result.charge/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
  }
  function reset(){
    ticket++;
    loading=false;
    inputs.forEach(el=>el.value='');
    file.value='';
    days.replaceChildren();
    message.textContent='';
    card.hidden=true;
    manual.hidden=false;
    show();
  }
  function stopRead(){
    ticket++;
    loading=false;
    message.textContent='';
  }
  const replace=()=>!pending()||confirm('Replace the time and rate in this panel? Your invoice items will stay in place.');
  get('hour-example').onclick=()=>{
    if(!replace())return;
    reset();
    minutes.value='70';
    rate.value='90';
    changed();
    show();
    record('invoice_hours_example');
  };
  get('hour-clear').onclick=()=>{
    reset();
    hours.focus();
  };
  get('choose-card').onclick=()=>file.click();
  file.onchange=async()=>{
    const upload=file.files?.[0];
    file.value='';
    if(!upload)return;
    const id=++ticket;
    loading=true;
    show();
    message.textContent='Checking shifts…';
    try{
      if(upload.size>maxBytes)throw Error('Choose a Software Joe time card CSV up to 16 KB.');
      const entries=workDays(await upload.text());
      if(ticket!==id)return;
      loading=false;
      message.textContent='';
      if(!replace()){show();return}
      reset();
      for(const entry of entries){
        const label=document.createElement('label');
        const box=document.createElement('input');
        box.type='checkbox';
        box.value=String(entry.minutes);
        label.append(box,entry.date+' · '+duration(entry.minutes));
        days.append(label);
      }
      manual.hidden=true;
      card.hidden=false;
      changed();
      record('invoice_card_opened');
      show();
      all.focus({preventScroll:true});
    }catch(error){
      if(ticket!==id)return;
      loading=false;
      message.textContent=error instanceof Error&&error.name==='Error'?error.message:'Couldn’t read this time card. Try a new CSV.';
      show();
    }
  };
  all.onclick=()=>{
    stopRead();
    const boxes=Array.from(days.querySelectorAll('input'));
    const checked=boxes.some(box=>!box.checked);
    for(const box of boxes)box.checked=checked;
    changed();
    show();
  };
  panel.oninput=e=>{
    if(e.target!==file){stopRead();show()}
  };
  panel.onkeydown=e=>{
    if(e.key==='Enter'&&inputs.includes(e.target)){
      e.preventDefault();
      if(!submit.disabled)submit.focus();
    }
  };
  submit.onclick=()=>{
    const result=read();
    if(result.error||loading)return;
    const focus=append(result.line);
    if(!focus){total.textContent='There are already 40 items. Remove one before adding time.';return}
    record(card.hidden?'invoice_hours_added':'invoice_card_added');
    reset();
    panel.open=false;
    focus.focus();
  };
  function fromLink(){
    if(location.hash==='#hourly'){
      panel.open=true;
      panel.scrollIntoView({block:'start'});
    }
  }
  window.addEventListener('hashchange',fromLink);
  fromLink();
  return {reset,pending,review(){
    panel.open=true;
    message.textContent='Add the charge to your invoice or clear the time before saving or previewing.';
    panel.querySelector('summary').focus();
    panel.scrollIntoView({block:'start'});
  }};
}
