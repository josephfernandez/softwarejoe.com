import {editions,team,money,compare,scheduleCSV} from './workspace-cost.mjs';
const get=id=>document.getElementById(id);
const inputs=Array.from(get('months').querySelectorAll('input'));
const picker=get('edition');
const sent=new Set();
let current;
function track(event){
  if(sent.has(event))return;
  sent.add(event);
  window.gtag?.('event','workspace_'+event);
}
function render(){
  const plan=editions[picker.selectedIndex];
  get('rates').textContent=money(plan.annual)+' annual or '+money(plan.flexible)+' flexible per user per month.';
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
    return;
  }
  error.textContent='';
  get('summary').hidden=false;
  get('verdict').textContent=current.summary;
  get('annual').textContent=money(current.annual);
  get('flexible').textContent=money(current.flexible);
  get('explain').textContent=current.unused
    ?'The annual plan includes '+current.unused+' unused license-month'+(current.unused===1?'':'s')+' costing '+money(current.unused*plan.annual)+'. That cost is already in the total.'
    :'Every annual license is in use for each month you pay for it.';
  get('count-label').textContent=users.every(n=>n===users[0])?users[0]+' user'+(users[0]===1?'':'s')+' all year':'Team size varies by month';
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
  const n=get('all-users').valueAsNumber;
  if(!Number.isInteger(n)||n<1||n>300){
    get('all-users').setAttribute('aria-invalid','true');
    get('issue').textContent='Enter 1 to 300 users or edit individual months.';
    get('summary').hidden=true;
    current=null;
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
  variable();
  render();
  if(current)track('monthly');
});
picker.onchange=()=>{
  render();
  track('edition');
};
function season(code){
  variable();
  fill(team(5).fill(10,code==='early'?0:9,code==='early'?3:12));
}
const example=new URLSearchParams(location.search).get('season');
for(const code of ['early','late']){
  get(code).onclick=()=>{season(code);track(code)};
  if(example===code)season(code);
}
get('reset').onclick=()=>{
  picker.selectedIndex=0;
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
get('monthly').hidden=false;
get('save').hidden=false;
get('schedule').ontoggle=()=>{if(get('schedule').open)track('schedule')};
get('monthly').onclick=openMonths;
render();
