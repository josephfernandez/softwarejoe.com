import {draftKey, encodeDraft, decodeDraft} from './shift-draft.mjs';
import {reviewPair} from './shift-pair.mjs';
import {planPaste,rewriteShift} from './paste-shifts.mjs';
import {displayTime,finishAfterBreaks} from './clock-out.mjs';
import {mountShift} from './one-shift-ui.mjs';
import {clock, decimal, timesheet, compareWeeks, readTime} from './time.mjs';
import {exportCard, importCard, invalidFile, maxBytes, nextPeriod, validStart} from './time-card-file.mjs';

const el = id=>document.getElementById(id);
const card=el('card');
const rows=[...card.querySelectorAll('.row')];
// Inputs appear in punch order. The file and calculation formats keep the
// original start, end and minutes together for backward compatibility.
const fields=rows.map(row=>{
  const [start,out,back,end,rest]=row.querySelectorAll('input');
  return [start,end,rest,out,back];
});
const punches=el('punches');
const value=input=>input.validity.badInput?'?':input.value.trim();
const read=i=>fields[i].slice(0,punches.checked?5:3).map(value);
const iso=d=>d.toISOString().slice(0,10);
const today=new Date();
const monday=new Date(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate()));
monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);
const dayLabel=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});
const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const count=()=>Number(el('period').value);
const dates=()=>Array.from({length:count()},(_,i)=>new Date(Date.parse(el('start').value+'T00:00:00Z')+86400000*i));
const limits=()=>['rate','limit','factor'].map(id=>el(id).value.trim());
const calculate=()=>timesheet(Array.from({length:count()},(_,i)=>read(i)),...limits());
const once=new Set();
function track(name){
  if(!once.has(name)){once.add(name);window.gtag?.('event',name)}
}

function render(){
  printMode();
  const valid=el('start').validity.valid && validStart(el('start').value);
  card.classList.toggle('punches',punches.checked);
  el('setup-result').textContent='';
  el('lunch-help').hidden=!punches.checked;
  for(const label of card.querySelectorAll('.rest-label')){
    label.textContent=punches.checked?'Other (min)':'Break (min)';
  }
  if(punches.checked){
    el('lunch-help').textContent=fields.some(row=>Number(value(row[2]))>0&&!value(row[3])&&!value(row[4]))?
      'Your existing break minutes are now in Other. Remove any minutes you enter as lunch times to avoid counting them twice.':
      'Leave both lunch times blank for a day without lunch. Other minutes are added to lunch. Count each break once.';
  }
  const list=dates();
  const sheet=calculate();
  const error=valid?sheet.error:'Enter a valid first day in YYYY-MM-DD format.';
  const weeks=card.querySelectorAll('.week');
  weeks[1].hidden=count()===7;
  for(const [i,day] of sheet.days.entries()){
    const row=rows[i];
    const name=valid?dayLabel.format(list[i]):'Day '+(i+1);
    row.querySelector('.day').textContent=name;
    fields[i].forEach((input,j)=>{
      input.setAttribute('aria-label',name+' '+['clock in','clock out',punches.checked?'other unpaid minutes':'unpaid break in minutes','lunch out','back from lunch'][j]);
      input.classList.toggle('no-value',!input.value);
      input.setAttribute('aria-describedby','error-'+i);
      input.setAttribute('aria-invalid',String(!!day.error));
    });
    row.querySelector('.net').textContent=day.error||day.empty?'—':clock(day.minutes)+'\n('+decimal(day.minutes)+' h)';
    row.querySelector('.problem').textContent=day.error||[day.overnight?'Ends next day.':'', day.lunch?('Lunch '+day.lunch+' min'+(Number(read(i)[2])?' · '+(day.lunch+Number(read(i)[2]))+' min unpaid':'')+'.'):''].filter(Boolean).join(' ');
    row.querySelector('.problem').classList.toggle('info',!day.error);
  }
  weeks.forEach((week,i)=>{
    const w=sheet.weeks?.[i];
    week.querySelector('.sum').textContent=error||!w?'':'Week '+(i+1)+' · '+clock(w.minutes)+' · '+decimal(w.minutes)+' hours';
  });
  const comparison=valid&&compareWeeks(sheet);
  const summary=el('week-change');
  summary.hidden=!comparison;
  if(comparison){
    const {change,shifts}=comparison;
    const magnitude=Math.abs(change);
    const hours=Math.floor(magnitude/60), minutes=magnitude%60;
    const amount=[hours&&hours+' h',minutes&&minutes+' min'].filter(Boolean).join(' ');
    el('change-by').textContent=change?'Week 2 · '+amount+(change<0?' less':' more')+' time':'Same hours in both weeks';
    const lines=shifts.map((n,i)=>'Week '+(i+1)+' · '+clock(sheet.weeks[i].minutes)+' over '+n+(n===1?' shift':' shifts'));
    if(shifts[0]!==shifts[1])lines.push('Check the different shift counts.');
    el('change-basis').textContent=lines.join('\n');
    track('time_card_compared');
  }else{
    el('change-by').textContent=el('change-basis').textContent='';
  }
  el('warning').textContent=error||'';
  el('date-range').textContent=valid?iso(list[0])+' through '+iso(list.at(-1)):'';
  el('worked').textContent=error?'—':clock(sheet.minutes);
  el('hours').textContent=error?'—':decimal(sheet.minutes);
  el('extra').textContent=error?'—':clock(sheet.extra);
  el('pay').textContent=error||sheet.cents===null?'—':money.format(sheet.cents/100);
  el('csv').disabled=el('print').disabled=!!error||!sheet.minutes;
  el('next-period').disabled=el('csv').disabled||!nextPeriod(el('start').value,count());
  el('next-period').textContent=count()===7?'Reuse shifts next week':'Reuse shifts next two weeks';
  const any=fields.some((_,i)=>read(i).some(Boolean))||!!el('rate').value;
  el('demo').disabled=any;
  el('clear').disabled=!any&&!hasPrintDetails();
  el('fill').disabled=!valid||!sheet.days.some(d=>!d.empty&&!d.error);
  const secondWeek=sheet.days.slice(7).some(d=>!d.empty);
  el('period').querySelector('option[value="7"]').disabled=secondWeek;
  el('second-week').hidden=!secondWeek;
  preview();
  if(!draftBox.hidden)syncDraft();
  return sheet;
}

function setRow(i,values){ fields[i].forEach((input,j)=>input.value=values[j]??''); }
function refresh(){
  el('notice').textContent='';
  fileNotice('');
  const sheet=render();
  if(sheet.minutes)track('time_card_used');
  return sheet;
}
punches.addEventListener('input',()=>{
  if(!punches.checked && fields.some(row=>row.slice(3).some(input=>value(input)))){
    const days=fields.map(row=>row.map(value));
    const sheet=timesheet(days,'','','1');
    if(sheet.error){
      punches.checked=true;
      window.alert('Fix or clear the marked shifts before converting lunch times to minutes.');
    }else if(window.confirm('Combine lunch and other unpaid time into break minutes? This removes the lunch timestamps.')){
      sheet.days.forEach((day,i)=>{
        if(day.lunch)setRow(i,[days[i][0],days[i][1],String(day.lunch+Number(days[i][2]))]);
      });
    }else punches.checked=true;
  }
});
card.addEventListener('input',event=>{
  const sheet=refresh();
  const index=rows.indexOf(event.target.closest('.row'));
  if(sheet.days[index]?.lunch&&!sheet.days[index].error)track('time_card_lunch');
});
card.addEventListener('change',render);
el('start').value=iso(monday);
function fileNotice(message,error=false){
  el('file-result').toggleAttribute('data-error',error);
  el('file-result').textContent=message;
}
el('reopen').onclick=()=>el('card-file').click();
el('card-file').onchange=async()=>{
  const file=el('card-file').files[0];
  if(!file)return;
  el('card-file').value='';
  if(file.size>maxBytes)return fileNotice(invalidFile,true);
  el('reopen').disabled=true;
  try{
    const data=importCard(await file.text());
    if(data.error)return fileNotice(data.error,true);
    if((!el('clear').disabled||el('limit').value!=='40'||el('factor').value!=='1.5')&&
      !window.confirm('Replace your current shifts and pay settings with the saved card?'))return;
    resetPrint();
    punches.checked=data.rows[0].length===5;
    el('start').value=data.start;
    el('period').value=String(data.rows.length);
    fields.forEach((_,i)=>setRow(i,data.rows[i]||['','','']));
    ['rate','limit','factor'].forEach((id,i)=>el(id).value=data.limits[i]);
    el('notice').textContent='';
    render();
    fileNotice('Reopened '+el('date-range').textContent+'. Totals recalculated.'+
      (data.legacy?' This older CSV has no pay settings. Check the weekly limit and multiplier.':''));
    track('time_card_reopened');
  }catch{
    fileNotice('Could not read the CSV. Select the original download on this device.',true);
  }finally{el('reopen').disabled=false}
};
el('next-period').onclick=()=>{
  const start=nextPeriod(el('start').value,count());
  if(!start||el('next-period').disabled)return;
  if(!window.confirm('Move these shifts and pay settings to the period starting '+start+'? Save your current CSV first if you need a copy.'))return;
  resetPrint();
  el('start').value=start;
  el('notice').textContent='';
  render();
  fileNotice('Copied shifts to '+el('date-range').textContent+'. Check the entries and download a new CSV.');
  track('time_card_reused');
};
el('demo').onclick=()=>{
  fileNotice('');
  for(let i=0;i<5;i++)setRow(i,['08:15',i===4?'18:15':'16:45',...(punches.checked?['','12:00','12:45']:['45'])]);
  el('rate').value='20';
  el('limit').value='40';
  el('factor').value='1.5';
  render();
  el('notice').textContent='Example loaded. Change any time to try your own shift.';
};
el('clear').onclick=()=>{
  if(!window.confirm('Clear the shifts, hourly rate and print options on this card?'+(saved!==null?' The saved draft will remain in this browser.':'')))return;
  resetPrint();
  fields.forEach((_,i)=>setRow(i,['','','']));
  el('rate').value='';
  pasted.value='';
  resetEdits();
  sampleCheck=false;
  refresh();
};
el('fill').onclick=()=>{
  const days=calculate().days;
  const source=days.findIndex(d=>!d.empty&&!d.error);
  let n=0;
  dates().forEach((date,i)=>{
    if(days[i].empty && date.getUTCDay()%6!==0){
      setRow(i,read(source));
      n++;
    }
  });
  refresh();
  el('notice').textContent=n?'Filled '+n+' empty weekday'+(n===1?'.':'s.'):'No empty weekdays.';
};
// Use the same validated minutes and weekly rules as the on-screen card.
// Only build the paper copy for a print request, including the browser shortcut.
const printPay=el('print-pay');
function printMode(){
  el('print-mode').textContent=!printPay.checked?'Hours only':el('rate').value.trim()?'With pay':'Enter a rate for pay';
}
function resetPrint(){
  el('print-name').value=el('print-project').value='';
  printPay.checked=false;
  printMode();
}
printPay.addEventListener('input',printMode);
el('print-options').addEventListener('input',event=>{
  event.stopPropagation();
  el('clear').disabled=!(fields.some((_,i)=>read(i).some(Boolean))||el('rate').value||hasPrintDetails());
});
el('print-options').addEventListener('change',event=>event.stopPropagation());
function hasPrintDetails(){
  return !!(el('print-name').value||el('print-project').value||printPay.checked);
}
function printOptionsLink(){
  if(location.hash==='#print-options')el('print-options').open=true;
}
window.addEventListener('hashchange',printOptionsLink);
document.querySelector('a[href="#print-options"]').addEventListener('click',()=>el('print-options').open=true);
printOptionsLink();
function preparePaper(){
  const sheet=calculate(),paper=el('paper');
  paper.hidden=false;
  const valid=validStart(el('start').value)&&el('start').validity.valid&&!sheet.error;
  el('paper-error').hidden=valid;
  el('paper-data').hidden=!valid;
  el('paper-period').textContent='';
  el('paper-rows').replaceChildren();
  for(const id of ['name','project','pay','rule'])el('paper-'+id).textContent='';
  if(!valid)return;
  const list=dates(),meal=punches.checked;
  paper.classList.toggle('meals',meal);
  el('paper-period').textContent=iso(list[0])+' through '+iso(list.at(-1));
  el('paper-name').textContent=el('print-name').value.trim();
  el('paper-project').textContent=el('print-project').value.trim();
  const [rate,limit,factor]=limits();
  const paid=printPay.checked&&sheet.cents!==null&&!!sheet.minutes;
  el('paper-money').hidden=!paid;
  if(paid)el('paper-pay').textContent=money.format(sheet.cents/100);
  el('paper-hours').textContent=sheet.minutes?clock(sheet.minutes):'';
  el('paper-decimal').textContent=sheet.minutes?decimal(sheet.minutes):'';
  el('paper-extra').textContent=!limit?'Off':sheet.minutes?clock(sheet.extra):'';
  const rule=limit?'Overtime after '+Number(limit)+' hours per week':'Overtime off';
  el('paper-rule').textContent=rule+(paid?' · '+money.format(Number(rate))+' per hour'+(limit?' · '+factor+'× overtime':'')+' · Before deductions':'');
  for(const [i,day] of sheet.days.entries()){
    const [start,end,other,out,back]=read(i);
    const time=t=>t&&t<start?t+' +1':t;
    const values=[dayLabel.format(list[i]),start];
    if(meal)values.push(time(out),time(back));
    values.push(time(end));
    if(meal)values.push(other?Number(other):'');
    values.push(day.empty?'':day.lunch+Number(other),day.empty?'':clock(day.minutes),day.empty?'':decimal(day.minutes));
    const row=el('paper-rows').insertRow();
    for(const cell of values)row.insertCell().textContent=cell;
    if(i%7===6){
      const w=Math.floor(i/7),week=sheet.weeks[w];
      const total=el('paper-rows').insertRow();
      total.className='week-total';
      const label=total.insertCell();
      label.colSpan=values.length-2;
      label.textContent='Week '+(w+1);
      total.insertCell().textContent=sheet.minutes?clock(week.minutes):'';
      total.insertCell().textContent=sheet.minutes?decimal(week.minutes):'';
    }
  }
}
window.addEventListener('beforeprint',preparePaper);
window.addEventListener('afterprint',()=>{
  el('paper').hidden=true;
  for(const id of ['name','project','pay','rule','period','hours','decimal','extra','rows'])el('paper-'+id).replaceChildren();
});
el('print').onclick=()=>{track('time_card_print');window.print()};
el('csv').onclick=()=>{
  const text=exportCard(el('start').value,Array.from({length:count()},(_,i)=>read(i)),limits());
  if(!text)return;
  const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url;
  a.download='time-card-'+el('start').value+'.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
  track('time_card_csv');
};
// Only these four blank layouts can be shared. Do not copy the current URL
// or serialize any of the dates, entered shifts or pay settings.
const layouts=['week','lunch','two-weeks','two-weeks-lunch'];
const selected=layouts.indexOf(location.hash.slice(1));
if(selected>=0){
  punches.checked=selected%2===1;
  el('period').value=selected>=2?'14':'7';
}
el('share-setup').hidden=false;
el('copy-setup').onclick=async()=>{
  const two=count()===14, lunch=punches.checked;
  const layout=layouts[(two?2:0)+(lunch?1:0)];
  const link='https://softwarejoe.com/time-card-calculator/#'+layout;
  try{
    await navigator.clipboard.writeText(link);
    el('setup-result').textContent='Link copied for a blank '+(two?'two-week':'one-week')+
      ' card '+(lunch?'with lunch times.':'with break minutes.');
    track('time_card_blank_link');
  }catch{
    el('setup-result').textContent=link;
  }
};
const panel=el('paste-box'), pasted=el('paste-data'), first=el('paste-day');
const order=el('paste-order');
const checks=el('paste-check'),undo=el('paste-undo');
const edits=[];
let previewFromNote=false;
let sampleCheck=false;
function resetEdits(){
  edits.length=0;
  undo.hidden=true;
}
function showReview(){
  preview();
  el('paste-msg').focus({preventScroll:true});
  el('paste-msg').scrollIntoView({block:'center'});
}
function updateNote(next,split=false){
  edits.push({text:pasted.value,note:previewFromNote,order:order.value,split});
  undo.hidden=false;
  pasted.value=next;
  showReview();
}
undo.onclick=()=>{
  if(!edits.length)return;
  const previous=edits.pop();
  pasted.value=previous.text;
  order.value=previous.order;
  undo.hidden=!edits.length;
  showReview();
};
pasted.oninput=event=>{
  if(event.inputType==='insertFromPaste'||!pasted.value)order.value='';
  resetEdits();
  sampleCheck=false;
};
function action(parent,label,click){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.onclick=click;
  parent.append(button);
}
function explain(message){
  checks.hidden=false;
  const note=document.createElement('p');
  note.textContent=message;
  checks.append(note);
}
function reviewSplit({pairs,next},list){
  for(const {i,values:[start,end,rest,out,back],day} of pairs){
    const title=document.createElement('strong');
    title.textContent=dayLabel.format(list[i])+' · '+clock(day.minutes)+' worked';
    checks.append(title);
    explain(start+'–'+out+' + '+back+'–'+end+(day.overnight?' next day':''));
    explain(clock(day.lunch)+' gap · '+rest+' min in other breaks');
  }
  explain('Combine only if the gap was unpaid. It goes under Lunch out and Back in. Extra breaks go under Other (min).');
  const blank=pairs.some(p=>p.blank);
  if(blank)explain('A break is blank on a split day. Enter any unpaid minutes above or confirm zero for those blanks.');
  if(!sampleCheck)track('time_card_split_review');
  action(checks,blank?'Use 0 for blanks and combine':'Combine in preview',()=>{
    if(!sampleCheck)track('time_card_split_combined');
    updateNote(next,true);
  });
}
function reviewHandoff(pair,start,end,source){
  const section=document.createElement('details');
  section.id='handoff';
  const title=document.createElement('summary');
  title.textContent='Did the shifts change over between '+start+' and '+end+'?';
  const label=document.createElement('label');
  label.textContent='Confirmed handoff time';
  const input=document.createElement('input');
  input.type='time';
  input.min=start;
  input.max=end;
  input.required=true;
  input.autocomplete='off';
  input.setAttribute('aria-describedby','handoff-result');
  label.append(input);
  const result=document.createElement('p');
  result.id='handoff-result';
  result.setAttribute('role','status');
  const apply=document.createElement('button');
  apply.type='button';
  apply.textContent='Update both times in preview';
  const review=()=>reviewPair(pair.map(row=>row.values),input.value);
  input.oninput=()=>{
    const r=review();
    apply.disabled=!r.adjusted;
    result.textContent=r.adjusted?
      'First shift ends at '+input.value+'. Second shift starts at '+input.value+'. '+(r.issue||clock(r.minutes)+' after breaks.'):
      r.issue||r.error;
  };
  input.oninput();
  apply.onclick=()=>{
    const r=review();
    if(!r.adjusted)return;
    const next=pair.reduce((text,row,i)=>rewriteShift(text,row.line,r.adjusted[i]),source);
    updateNote(next);
    track('time_card_handoff');
  };
  section.append(title,label,result,apply);
  checks.append(section);
}
function reviewConflict({index,start,end,minutes,ranges,handoff,edits:choices},list,source){
  const day=i=>dayLabel.format(list[i]);
  const left=ranges[0][0], right=Math.max(ranges[0][1],ranges[1][1]);
  const span=right-left, pct=n=>100*n/span+'%';
  const time=n=>clock((n+1440)%1440).padStart(5,'0');
  explain(day(index)+' · '+start+'–'+end+' appears twice ('+minutes+' min).');
  const graph=document.createElement('figure');
  graph.className='overlap';
  for(const [row,[a,b]] of ranges.entries()){
    const label=document.createElement('span');
    label.textContent=day(index-1+row)+' · '+time(a)+'–'+time(b)+(b>=1440||a<0?' (+1)':'');
    const track=document.createElement('span');
    track.className='track';
    track.setAttribute('aria-hidden','true');
    for(const [from,width] of [[a,b-a],[ranges[1][0],minutes]]){
      const bar=document.createElement('i');
      bar.style.left=pct(from-left);
      bar.style.width=pct(width);
      track.append(bar);
    }
    graph.append(label,track);
  }
  checks.append(graph);
  const duration=span%60===0?(span/60)+(span===60?' hour':' hours'):
    (span>=60?Math.floor(span/60)+' h ':'')+span%60+' min';
  explain('Count the striped time once for '+duration+' before breaks. Check your records before editing.');
  const actions=document.createElement('div');
  for(const {field,values,line} of choices){
    action(actions,(field?'End first shift at ':'Start second at ')+values[field],()=>{
      updateNote(rewriteShift(source,line,values));
    });
  }
  if(choices.length)checks.append(actions);
  else if(!handoff)explain('Edit the source times above or check the existing card. No entries have changed.');
  if(handoff)reviewHandoff(handoff,start,end,source);
}
function reviewBreaks(missing,list,source){
  explain('Enter unpaid minutes for each blank break. Use 0 if you took no unpaid break.');
  const inputs=missing.map(({i})=>{
    const label=document.createElement('label');
    const field=document.createElement('input');
    field.type='number';
    field.min='0';
    field.max='1439';
    field.required=true;
    field.setAttribute('inputmode','numeric');
    label.textContent=dayLabel.format(list[i])+' · min';
    label.append(field);
    return {field,label};
  });
  const fields=document.createElement('div');
  fields.append(...inputs.map(input=>input.label));
  const actions=document.createElement('div');
  checks.append(fields,actions);
  function apply(zero){
    if(!zero&&inputs.some(({field})=>!field.reportValidity()))return;
    let next=source;
    missing.forEach(({line,values},i)=>{
      const fixed=values.slice();
      fixed[2]=zero?'0':String(inputs[i].field.valueAsNumber);
      next=rewriteShift(next,line,fixed);
    });
    updateNote(next);
  }
  fields.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();apply(false)}};
  action(actions,'Apply minutes',()=>apply(false));
  action(actions,missing.length>1?'No unpaid breaks on these days':'No unpaid break',()=>apply(true));
  fields.oninput=()=>{actions.lastChild.disabled=inputs.some(({field})=>field.value!==''||field.validity.badInput)};
}
function preview(){
  if(panel.hidden)return;
  const valid=validStart(el('start').value)&&el('start').validity.valid;
  const list=dates();
  const key=el('start').value+'/'+count();
  if(first.dataset.period!==key){
    const selected=Number(first.value);
    first.replaceChildren(...list.map((d,i)=>new Option(valid?dayLabel.format(d):'Day '+(i+1),String(i))));
    first.value=String(Math.min(selected,list.length-1));
    first.dataset.period=key;
  }
  const msg=el('paste-msg'), result=el('paste-rows');
  result.replaceChildren();
  checks.replaceChildren();
  checks.hidden=true;
  el('paste-add').disabled=true;
  el('paste-example').hidden=!!pasted.value;
  const plan=!valid?{error:'Choose a valid first day above.'}:pasted.value.trim()?
    planPaste(pasted.value,Array.from({length:count()},(_,i)=>read(i)),Number(first.value),list.map(iso),order.value):null;
  previewFromNote=!!plan?.noteRows;
  first.parentElement.hidden=!!plan?.dated;
  el('paste-by-date').hidden=!plan?.dated||plan.needsOrder;
  order.parentElement.hidden=!plan?.needsOrder;
  if(!plan?.needsOrder)order.value='';
  msg.toggleAttribute('data-error',!!plan?.error&&!plan.split);
  if(plan?.split){
    msg.textContent='Is this a split shift?';
    reviewSplit(plan.split,list);
    return;
  }
  if(!plan||plan.error){
    msg.textContent=plan?.error||'';
    if(plan?.conflict)reviewConflict(plan.conflict,list,plan.noteRows??pasted.value);
    return;
  }
  for(const {i,values:[start,end,rest,out,back]} of plan.additions){
    const item=document.createElement('li'), time=document.createElement('span'), total=document.createElement('b');
    const day=plan.days[i], unpaid=day.lunch+Number(rest);
    time.textContent=dayLabel.format(list[i])+(plan.dated?', '+list[i].getUTCFullYear():'')+' · '+start+'–'+(out?out+' + '+back+'–':'')+end+(day.overnight?' next day':'');
    total.textContent=rest===''&&!day.lunch?'Break unconfirmed':(unpaid?unpaid+' min off · ':'0 min off · ')+clock(day.minutes)+' worked';
    item.append(time,total);
    result.append(item);
  }
  if(plan.missing.length){
    msg.textContent='Check '+plan.missing.length+' blank break'+(plan.missing.length===1?'':'s')+' before adding shifts.';
    reviewBreaks(plan.missing,list,plan.noteRows??pasted.value);
    return;
  }
  msg.textContent='Time to add · '+clock(plan.minutes)+' ('+decimal(plan.minutes)+' hours)';
  el('paste-add').disabled=false;
  return plan;
}
function togglePaste(show){
  if(show)toggleDraft(false);
  panel.hidden=!show;
  el('paste').setAttribute('aria-expanded',String(show));
  if(show){
    preview();
    pasted.focus({preventScroll:true});
  }else el('paste').focus({preventScroll:true});
}
el('paste').onclick=()=>togglePaste(panel.hidden);
el('paste-cancel').onclick=()=>{
  el('shift-notice').textContent='';
  pasted.value='';
  resetEdits();
  sampleCheck=false;
  preview();
  togglePaste(false);
};
const exampleShifts='08:15, 16:45, 45\n22:00, 23:45, 00:15, 06:00';
el('paste-example').onclick=()=>{
  resetEdits();
  sampleCheck=false;
  pasted.value=exampleShifts;
  preview();
};
el('split-example').hidden=false;
el('split-example').onclick=()=>{
  if(!pasted.value&&validStart(el('start').value)){
    const i=fields.findIndex((_,i)=>i<count()&&!read(i).some(Boolean));
    if(i>=0){
      const date=iso(dates()[i]);
      resetEdits();
      sampleCheck=true;
      pasted.value=date+', 08:00, 12:00, 0\n'+date+', 15:00, 19:00, 0';
      track('time_card_split_example');
    }
  }
  togglePaste(true);
  showReview();
  if(!pasted.value)el('paste-msg').textContent='Choose a valid week with an empty day to try this example.';
};
el('paste-dates').hidden=false;
el('paste-dates').onclick=()=>{
  if(!pasted.value&&validStart(el('start').value)){
    const list=dates();
    const i=fields.findIndex((_,i)=>i+2<count()&&!read(i).some(Boolean)&&!read(i+2).some(Boolean));
    if(i>=0){
      resetEdits();
      sampleCheck=true;
      pasted.value='Date, In, Out, Minutes\n'+iso(list[i+2])+', 08:30, 17:00, 30\n'+iso(list[i])+', 09:00, 17:00, 30';
    }
  }
  togglePaste(true);
  showReview();
  if(!pasted.value)el('paste-msg').textContent='To try this example, choose a valid week with two open days separated by a day.';
};
el('check-example').hidden=false;
el('check-example').onclick=()=>{
  if(!pasted.value){
    resetEdits();
    sampleCheck=true;
    pasted.value='9 PM to 5 AM\n4 AM to noon';
    const index=fields.findIndex((_,i)=>i+1<count()&&!read(i).some(Boolean)&&!read(i+1).some(Boolean));
    togglePaste(true);
    first.value=String(Math.max(0,index));
    track('time_card_overlap_example');
  }else togglePaste(true);
  showReview();
};
for(const name of ['input','change'])panel.addEventListener(name,event=>{
  event.stopPropagation();
  // Blurring a textarea also emits change. Rebuilding the actions on
  // blur would discard the button between pointer-down and click.
  if(name==='input'&&!checks.contains(event.target))preview();
});
el('paste-add').onclick=()=>{
  const plan=preview();
  if(!plan)return;
  for(const {i,values} of plan.additions){
    if(values[3])punches.checked=true;
    setRow(i,values);
  }
  const sample=sampleCheck||pasted.value.trim()===exampleShifts;
  if(!sample&&(plan.noteRows||edits.some(edit=>edit.note)))track('time_card_note_added');
  const split=edits.some(edit=>edit.split);
  if(split&&!sample)track('time_card_split_added');
  if(edits.length&&!sample)track('time_card_review_applied');
  el('paste-cancel').click();
  refresh();
  const n=plan.additions.length;
  const unit=split?(n===1?' split day':' days'):(n===1?' shift':' shifts');
  fileNotice('Added '+n+unit+' · '+clock(plan.minutes)+' worked. Review the dates below.');
  if(!sample)track('time_card_pasted');
  if(!sample&&plan.dated)track('time_card_dated');
  if(plan.additions.some(a=>a.values[3]))track('time_card_lunch');
  el('file-result').scrollIntoView({block:'center'});
};
function pasteLink(){
  if(location.hash==='#paste'){
    togglePaste(true);
    el('paste').scrollIntoView({block:'start'});
  }
}
window.addEventListener('hashchange',pasteLink);
document.querySelector('a[href="#paste"]').addEventListener('click',()=>{
  if(location.hash==='#paste')pasteLink();
});
// One explicitly saved shift snapshot. A shared layout always starts blank.
const draftBox=el('draft-box');
let saved=null, available=false;
function currentDraft(){
  return encodeDraft(el('start').value,Array.from({length:count()},(_,i)=>read(i)));
}
function draftStatus(text,error=false){
  el('draft-status').textContent=text;
  el('draft-status').toggleAttribute('data-error',error);
}
function syncDraft(){
  const draft=decodeDraft(saved);
  const hasSaved=saved!==null;
  const snapshot=currentDraft();
  const same=hasSaved&&saved===snapshot;
  el('draft').textContent=hasSaved?'Saved draft':'Save draft';
  el('draft-bottom').textContent=hasSaved?'Manage draft':'Save draft';
  el('draft-info').textContent=!available?'Browser storage is unavailable.':
    draft?(draft.rows.length===7?'One week':'Two weeks')+' starting '+draft.start+(same?' · Matches your shifts':''):
    hasSaved?'This draft can’t be read.':'Save shifts without pay settings';
  el('draft-help').textContent=!available?'Use Download CSV for a completed card instead.':
    'Save one card in this browser, even mid-shift. Only dates, times and breaks are saved. Anyone using this browser profile can open it. Save again after edits.';
  el('draft-open').hidden=!draft||same;
  el('draft-delete').hidden=!hasSaved;
  el('draft-save').hidden=!available||(hasSaved&&!snapshot&&!fields.some((_,i)=>read(i).some(Boolean)));
  el('draft-save').disabled=same;
  el('draft-save').textContent=!hasSaved?'Save on device':same?'Saved':'Replace draft';
  draftStatus('');
}
function loadDraft(){
  try{
    saved=localStorage.getItem(draftKey);
    available=true;
  }catch{
    saved=null;
    available=false;
  }
  syncDraft();
}
function toggleDraft(show){
  if(show){
    if(!panel.hidden)togglePaste(false);
    loadDraft();
  }
  draftBox.hidden=!show;
  el('draft').setAttribute('aria-expanded',String(show));
}
function unchanged(){
  const before=saved;
  loadDraft();
  if(!available)return false;
  if(before===saved)return true;
  draftStatus('The saved draft changed in another tab. Check the date and try again.',true);
  return false;
}
el('draft').onclick=()=>toggleDraft(draftBox.hidden);
el('draft-bottom').onclick=()=>{
  toggleDraft(true);
  el('draft').focus({preventScroll:true});
  el('draft').scrollIntoView({block:'center'});
};
el('draft-save').onclick=()=>{
  const text=currentDraft();
  if(!text)return draftStatus('Choose a valid first day and enter at least one time or break. Use whole break minutes under 1,440. You can leave missing times blank.',true);
  if(saved===text)return;
  if(saved!==null&&!window.confirm('Replace the saved draft with the shifts on this card?'))return;
  if(!unchanged())return;
  try{
    localStorage.setItem(draftKey,text);
  }catch{
    return draftStatus('Could not save here. Try Download CSV once your shifts are complete.',true);
  }
  loadDraft();
  if(saved!==text)return draftStatus('Could not verify the saved draft. Check your browser settings.',true);
  draftStatus('Shifts saved. Pay settings stay out of the draft.');
  track('time_card_draft_saved');
};
el('draft-open').onclick=()=>{
  const data=decodeDraft(saved);
  if(!data)return;
  if((!el('clear').disabled||el('limit').value!=='40'||el('factor').value!=='1.5')&&
    !window.confirm('Replace the shifts on this card and reset pay settings? Unsaved entries will be lost.'))return;
  if(!unchanged())return;
  resetPrint();
  punches.checked=data.rows[0].length===5;
  el('start').value=data.start;
  el('period').value=String(data.rows.length);
  fields.forEach((_,i)=>setRow(i,data.rows[i]||[]));
  el('rate').value='';
  el('limit').value='40';
  el('factor').value='1.5';
  el('notice').textContent='';
  fileNotice('');
  render();
  toggleDraft(false);
  el('draft').focus({preventScroll:true});
  fileNotice('Draft opened. Check any unfinished shifts and enter pay settings if needed.');
  track('time_card_draft_opened');
};
el('draft-delete').onclick=()=>{
  if(!window.confirm('Delete the draft from this browser? The card on screen will stay as it is.'))return;
  if(!unchanged())return;
  try{localStorage.removeItem(draftKey)}
  catch{return draftStatus('Could not delete the draft. Check your browser settings.',true)}
  loadDraft();
  if(!available||saved!==null)return draftStatus('Could not verify deletion. Check your browser settings.',true);
  draftStatus('Draft deleted. Your current card is unchanged.');
  el('draft').focus({preventScroll:true});
};
window.addEventListener('storage',event=>{
  if(event.key!==null&&event.key!==draftKey)return;
  loadDraft();
  if(!draftBox.hidden)draftStatus('Draft storage changed in another tab. Your open card is unchanged.');
});
window.addEventListener('pageshow',()=>{loadDraft();render()});
const single=el('one-shift');
mountShift(single,row=>{
  if(pasted.value.trim()){
    el('shift-notice').textContent='You already have a paste preview. Add or cancel those shifts first, then review this one.';
    return;
  }
  el('shift-notice').textContent='';
  resetEdits();
  sampleCheck=false;
  pasted.value=row;
  togglePaste(true);
  const available=fields.findIndex((_,i)=>i<count()&&!read(i).some(Boolean));
  first.value=String(Math.max(0,available));
  showReview();
  track('time_card_shift_review');
},(r,start)=>{
  const hint=single.querySelector('.os-projection');
  hint.hidden=true;
  hint.textContent='';
  if(r.error||r.minutes>=480)return;
  const duration=finishAfterBreaks(480,r.ranges);
  if(duration>=1440)return;
  const end=readTime(start)+duration;
  hint.textContent='For 8 hours with these breaks, finish at '+displayTime(end)+(end>=1440?' the next day.':'.');
  hint.hidden=false;
});
single.hidden=false;
single.addEventListener('toggle',()=>{if(single.open)track('time_card_shift_open')});
function singleLink(){
  if(location.hash==='#one-shift'){
    single.open=true;
    single.scrollIntoView({block:'start'});
  }
}
window.addEventListener('hashchange',singleLink);
document.querySelector('a[href="#one-shift"]').onclick=()=>{single.open=true};
el('shift-copy').hidden=false;
el('shift-copy').onclick=async()=>{
  const input=el('shift-code');
  try{
    await navigator.clipboard.writeText(input.value);
    el('shift-copied').textContent='HTML copied.';
    track('time_card_shift_embed');
  }catch{
    input.focus();input.select();
    el('shift-copied').textContent='Copy the selected HTML.';
  }
};
loadDraft();
card.removeAttribute('inert');
singleLink();
render();
pasteLink();
