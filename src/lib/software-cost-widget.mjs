import {seatCost} from './seat-cost.mjs';

const el=id=>document.getElementById(id);
const form=document.querySelector('form');
const [users,price,setup,fee]=form.querySelectorAll('input');
const toggle=el('try-size');
const dollars=n=>(n/100).toLocaleString('en-US',{
  style:'currency',currency:'USD',minimumFractionDigits:n%100?2:0,maximumFractionDigits:2
});
const people=n=>n.toLocaleString('en-US')+(n===1?' user':' users');
const cents=field=>Math.round(field.valueAsNumber*100);

function render(){
  const fields=[users,price,setup,fee];
  for(const field of fields)field.setAttribute('aria-invalid',String(!field.validity.valid));
  const bad=fields.find(field=>!field.validity.valid);
  el('totals').hidden=!!bad;
  toggle.hidden=true;
  el('threshold').textContent='';
  if(bad){
    el('saving').textContent=bad===users?'Enter a whole number of users from 1 to 100,000.':
      'Enter '+bad.labels[0].textContent.toLowerCase()+' between $0 and '+dollars(Number(bad.max)*100)+' with up to two decimal places.';
    return;
  }

  const n=users.valueAsNumber;
  const {subscription,build,first,tie}=seatCost(n,cents(price),cents(setup),cents(fee));
  for(const [id,cost] of Object.entries({subscription,build})){
    el(id).textContent=dollars(cost);
    el(id+'-bar').style.width=100*cost/Math.max(subscription,build,1)+'%';
  }
  el('saving').textContent=subscription===build?'The costs tie.':
    (subscription<build?'Subscribing':'Building')+' costs '+dollars(Math.abs(subscription-build))+' less.';
  el('threshold').textContent=first===null?
    (build?'Subscribing costs less at any team size.':'Both are free at any team size.'):
    first===1?'Building costs less even for one user.':
    (tie?'At '+people(tie)+' the costs tie. ':'')+'At '+people(first)+', building costs less.';
  if(first>1&&first<=Number(users.max)){
    const target=n<first?first:first-1;
    toggle.dataset.size=String(target);
    toggle.textContent='Try '+people(target);
    toggle.hidden=false;
  }
}

toggle.onclick=()=>{users.value=toggle.dataset.size;render()};
form.onsubmit=e=>e.preventDefault();
form.oninput=render;
form.hidden=false;
render();
