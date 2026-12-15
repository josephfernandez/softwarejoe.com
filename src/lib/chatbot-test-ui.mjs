import {checks,report,result,summary} from './chatbot-test.mjs';

const el=id=>document.getElementById(id);
const sheet=el('chatbot-test').querySelector('.sheet');
const picker=el('test-case'),question=el('test-question'),expected=el('test-expected');
const rating=el('test-rating'),inbox=el('test-inbox'),next=el('test-next');
const rows=checks();
const current=()=>rows[Number(picker.value)];
const seen=new Set();
function track(action){
  if(seen.has(action))return;
  seen.add(action);
  window.gtag?.('event','chatbot_test_'+action);
}
function fit(field){
  field.style.height='auto';
  field.style.height=Math.min(290,field.scrollHeight+3)+'px';
}
const badge={'Untested':'','Correct':'OK','Needs editing':'Edit','Missed handoff':'Miss','Check inbox':'Inbox','Incomplete test':'Draft'};
function update(){
  const row=current(),status=result(row),stats=summary(rows);
  const incomplete=status==='Incomplete test';
  rating.disabled=incomplete;
  el('copy-question').disabled=!row.question.trim();
  inbox.parentElement.hidden=row.kind!=='Bring in a person'||row.rating!==1;
  el('test-warning').textContent=incomplete?'Fill in the question and expected result before rating.':
    status==='Check inbox'?'Check the staff inbox before counting this answer as correct. If nothing arrived, choose “Missed handoff”.':'';
  el('test-count').textContent=stats.label;
  Array.from(picker.options).forEach((option,i)=>{
    const state=result(rows[i]);
    const title=(i+1)+'. '+rows[i].name;
    option.textContent=title+(badge[state]?' · '+badge[state]:'');
    option.setAttribute('aria-label',title+' · '+state);
  });
  const other=rows.findIndex((row,i)=>i>picker.selectedIndex&&['Untested','Incomplete test','Check inbox'].includes(result(row)));
  const target=other>=0?other:stats.pending>=0?stats.pending:stats.review;
  next.hidden=target<0||target===picker.selectedIndex;
  next.textContent=stats.pending<0?'Review issue '+(target+1):'Go to question '+(target+1);
  next.value=String(target);
}
function show(){
  const row=current();
  question.value=row.question;
  expected.value=row.expected;
  el('test-kind').textContent=row.kind;
  rating.selectedIndex=row.rating;
  inbox.checked=row.inbox;
  el('copy-note').textContent='';
  fit(question);
  fit(expected);
  update();
}
picker.onchange=show;
next.onclick=()=>{
  picker.value=next.value;
  show();
  picker.focus({preventScroll:true});
  sheet.scrollIntoView({block:'start',behavior:'instant'});
};
for(const field of [question,expected])field.oninput=()=>{
  const row=current();
  row.question=question.value;
  row.expected=expected.value;
  rating.selectedIndex=row.rating=0;
  inbox.checked=row.inbox=false;
  el('copy-note').textContent='';
  fit(field);
  update();
};
rating.onchange=inbox.onchange=()=>{
  const row=current();
  row.rating=rating.selectedIndex;
  if(row.rating!==1)inbox.checked=false;
  row.inbox=inbox.checked;
  update();
  if(row.rating)track('rated');
  if(summary(rows).checked===rows.length)track('finished');
};
el('copy-question').onclick=async()=>{
  const row=current(),value=question.value;
  const same=()=>row===current()&&value===question.value;
  try{
    await navigator.clipboard.writeText(value);
    if(same())el('copy-note').textContent='Copied';
    track('copied');
  }catch{
    if(!same())return;
    question.focus();
    question.select();
    el('copy-note').textContent='Selected for manual copying';
  }
};
el('test-save').onclick=()=>{
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([report(rows)],{type:'text/plain;charset=utf-8'}));
  link.download='chatbot-test-sheet.txt';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  track('saved');
};
sheet.hidden=false;
picker.selectedIndex=0;
show();
new ResizeObserver(()=>{fit(question);fit(expected)}).observe(picker);
