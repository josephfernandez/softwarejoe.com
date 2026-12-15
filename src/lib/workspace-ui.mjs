import {editions,team,money,compare,matchEdition,scheduleCSV,initialSeason,seasonalTeam} from './workspace-cost.mjs';
const get=id=>document.getElementById(id);
const inputs=Array.from(get('months').querySelectorAll('input'));
const picker=get('edition');
const sent=new Set();
let current, start=0;
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function demo(n){
  start=n;
  get('season-demo').hidden=!n;
  get('season-note').hidden=!n;
  get('early').setAttribute('aria-pressed',String(n===1));
  get('late').setAttribute('aria-pressed',String(n===10));
  if(!n)return;
  const dates=months[n-1]+' – '+months[n+1];
  get('start-month').value=String(n);
  get('start-month').setAttribute('aria-valuetext',months[n-1]+' through '+months[n+1]);
  get('hire-dates').textContent=dates;
}
function track(event){
  if(sent.has(event))return;
  sent.add(event);
  window.gtag?.('event','workspace_'+event);
}
const storage=get('storage'), guests=get('guests'), record=get('record'), apply=get('use-plan');
const names=new Intl.ListFormat('en-US');
function checkEdition(){
  const name=get('match-name'), why=get('match-why'), price=get('match-price');
  apply.hidden=true;
  name.textContent=why.textContent=price.textContent='';
  const users=current?.rows.map(row=>row.users);
  const small=users&&Math.min(...users), large=users&&Math.max(...users);
  get('team-basis').textContent=!users?'Check the team size in the calculator above.':
    (small===large?small+' user'+(small===1?'':'s')+' all year':small+' to '+large+' users · counting storage for '+small)
    +' · '+(small*editions[0].gb).toLocaleString('en-US')+' GB on Starter';
  for(const field of [storage,guests])field.setAttribute('aria-invalid',String(!field.validity.valid));
  if(!users)return;
  let match;
  try{
    match=matchEdition(users,storage.valueAsNumber,guests.valueAsNumber,record.checked);
  }catch(err){
    name.textContent=err.message;
    return;
  }
  const {index,previous,budget,delta}=match;
  const plan=editions[index];
  name.textContent=plan?plan.name+' fits':'Check options beyond these three plans';
  const remaining=small*editions[0].gb-storage.valueAsNumber;
  why.textContent=previous?previous.plan.name+' has '+names.format(previous.reasons)+'.'
    :(storage.valueAsNumber?(remaining?remaining.toLocaleString('en-US')+' GB left after your files. ':'You’d use all your storage. '):'')
      +'Calls can include up to '+plan.meet+' people without recording.';
  if(!budget)return;
  const best=budget.annual===budget.flexible?'either schedule':budget.annual<budget.flexible?'Annual':'Flexible';
  price.textContent=money(Math.min(budget.annual,budget.flexible))+' for 12 months on '+best+
    (delta?' · '+money(delta)+' more than Starter.':'.');
  apply.textContent=picker.selectedIndex===index?'Back to calculator ↑':'Use '+plan.name+' ↑';
  apply.onclick=()=>{
    picker.selectedIndex=index;
    render();
    picker.focus({preventScroll:true});
    get('calculator').scrollIntoView({block:'start'});
    track('plan_apply');
  };
  apply.hidden=false;
}
for(const el of [storage,guests,record])el.oninput=()=>{
  checkEdition();
  if(current&&storage.validity.valid&&guests.validity.valid)track('plan_check');
};
function render(){
  const plan=editions[picker.selectedIndex];
  get('unit-cost').textContent=money(plan.annual)+' annual or '+money(plan.flexible)+' flexible per user per month.';
  if(get('all-users').getAttribute('aria-invalid')==='true')return;
  const users=inputs.map(el=>{
    const n=el.valueAsNumber;
    el.setAttribute('aria-invalid',String(!(n>=1&&n<=300&&Number.isInteger(n))));
    return n;
  });
  const error=get('issue');
  current=null;
  try{
    current=compare(users,plan);
  }catch(e){
    get('summary').hidden=true;
    error.textContent=e.message;
    checkEdition();
    return;
  }
  checkEdition();
  error.textContent='';
  get('summary').hidden=false;
  get('verdict').textContent=current.summary;
  get('annual').textContent=money(current.annual);
  get('flexible').textContent=money(current.flexible);
  if(start){
    const extra=money(current.needed*(plan.flexible-plan.annual));
    const waste=money(current.unused*plan.annual);
    get('season-note').textContent=start===7
      ?'July is the break-even point. The '+extra+' for unused annual seats exactly matches the extra cost of Flexible for months worked.'
      :(current.unused?'Annual includes '+waste+' for unused seats. ':'All annual seats are in use. ')
        +'Flexible costs '+extra+' more for the months worked.';
  }
  get('explain').textContent=current.unused
    ?'The annual plan includes '+current.unused+' unused license-month'+(current.unused===1?'':'s')+' costing '+money(current.unused*plan.annual)+'. That cost is already in the total.'
    :'Every annual license is in use for each month you pay for it.';
  get('count-label').textContent=start?'5 all year + 5 '+months[start-1]+'–'+months[start+1]:users.every(n=>n===users[0])?users[0]+' user'+(users[0]===1?'':'s')+' all year':'Team size varies by month';
  for(const [i,row] of current.rows.entries()){
    const bar=get('bars').children[i];
    bar.style.setProperty('--paid',100*row.licenses/current.peak+'%');
    bar.style.setProperty('--used',100*row.users/row.licenses+'%');
    bar.querySelector('b').textContent=row.users;
    const cells=get('breakdown').rows[i].cells;
    [row.users,row.licenses,money(row.annual),money(row.flexible)].forEach((value,j)=>cells[j+1].textContent=value);
  }
}
function fill(users){
  inputs.forEach((el,i)=>el.value=users[i]);
  render();
}
function openMonths(){
  get('schedule').open=true;
  (inputs.find(el=>!el.validity.valid)??inputs[0]).focus();
}
get('all-users').oninput=()=>{
  demo(0);
  const n=get('all-users').valueAsNumber;
  if(!Number.isInteger(n)||n<1||n>300){
    get('all-users').setAttribute('aria-invalid','true');
    get('issue').textContent='Enter 1 to 300 users or edit individual months.';
    get('summary').hidden=true;
    current=null;
    checkEdition();
    return;
  }
  get('all-users').setAttribute('aria-invalid','false');
  fill(team(n));track('used');
};
function variable(){
  get('all-users').value='';
  get('all-users').placeholder='Varies';
  get('all-users').setAttribute('aria-invalid','false');
}
inputs.forEach(input=>input.oninput=()=>{
  demo(0);
  variable();
  render();
  if(current)track('monthly');
});
picker.onchange=()=>{
  render();
  track('edition');
};
function season(n){
  demo(n);
  variable();
  fill(seasonalTeam(n));
}
const example=initialSeason(new URLSearchParams(location.search));
if(example)season(example);
else demo(0);
for(const code of ['early','late']){
  get(code).onclick=()=>{season(code==='early'?1:10);track(code)};
}
get('start-month').oninput=()=>{
  season(get('start-month').valueAsNumber);
  track('move_hires');
};
get('reset').onclick=()=>{
  demo(0);
  picker.selectedIndex=0;
  storage.value=storage.defaultValue;
  guests.value=guests.defaultValue;
  record.checked=false;
  get('all-users').value='5';
  get('all-users').setAttribute('aria-invalid','false');
  fill(team(5));
};
get('save').onclick=()=>{
  if(!current)return;
  const csv=scheduleCSV(current,editions[picker.selectedIndex]);
  const a=document.createElement('a');
  a.download='workspace-budget-usd.csv';
  a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  track('csv');
};
get('inputs').hidden=false;
get('match').hidden=false;
get('monthly').hidden=false;
get('save').hidden=false;
get('schedule').ontoggle=()=>{if(get('schedule').open)track('schedule')};
get('monthly').onclick=openMonths;
render();
