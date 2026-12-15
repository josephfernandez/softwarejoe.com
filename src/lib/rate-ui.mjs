import {pay,freelance,quote,decimal,money,hours,sheet} from './hourly-rate.mjs';

const el=id=>document.getElementById(id);
const form=el('rates'),details=el('quote'),direction=el('direction');
const seen=new Set();
let employee=false,plan,bid,prior=null;
function track(key){
  if(seen.has(key))return;
  seen.add(key);
  window.gtag?.('event','hourly_rate_'+key);
}
const read=id=>el(id).value;
const field=(id,value)=>el(id).value=value;
const text=(id,value)=>el(id).textContent=value;
const count=n=>hours(n).replace(/\B(?=(\d{3})+(?:\.|$))/g,',');
function render(){
  form.querySelectorAll('[aria-invalid]').forEach(input=>input.removeAttribute('aria-invalid'));
  const reverse=direction.value==='hourly';
  const schedule={weekly:read(employee?'paid-hours':'bill-hours'),weeks:read(employee?'paid-weeks':'bill-weeks')};
  plan=employee?pay({...schedule,amount:read('amount'),reverse}):freelance({...schedule,goal:read('goal'),monthly:read('monthly')});
  const hasQuote=!employee&&details.open;
  bid=hasQuote&&!plan.error?quote(plan,{fee:read('fee'),planned:read('planned'),extra:read('extra')}):null;
  text('amount-label',reverse?'Hourly pay ($)':'Annual pay ($)');
  text('result-label',employee?(reverse?'Gross pay per year':'Gross pay per hour'):'Client rate per hour');
  text('transfer','');
  el('download').disabled=!!(plan.error||bid?.error);
  el('take').disabled=!employee||!!plan.error||plan.annual>9999999900n||plan.annual===0n;
  if(employee&&!plan.error&&el('take').disabled)text('transfer','To use pay as a goal, annual pay must be between $0.01 and $99,999,999.');
  if(plan.error){
    const prefix=employee?'paid-':'bill-';
    const id=plan.field==='weekly'?prefix+'hours':plan.field==='weeks'?prefix+'weeks':plan.field;
    el(id).setAttribute('aria-invalid','true');
    text('answer','—');
    text('equation',plan.error);
  }else if(employee){
    text('answer',money(reverse?plan.annual:plan.hourly));
    text('equation',money(reverse?plan.hourly:plan.annual)+(reverse?' × ':' ÷ ')+count(plan.hours)+' paid hours');
  }else{
    text('answer',money(plan.rate));
    text('equation',money(plan.revenue)+' ÷ '+count(plan.hours)+' billable hours');
  }
  if(!hasQuote)return;
  if(!bid||bid.error){
    if(bid)el(bid.field).setAttribute('aria-invalid','true');
    text('budget',bid?.error||'Check the client rate above.');
    text('effective','');
    text('gap','');
    return;
  }
  text('budget','Your fee covers '+count(bid.capacity)+' hours at '+money(plan.rate)+'/hr');
  text('effective',money(bid.fee)+' ÷ '+count(bid.time)+' hours = '+money(bid.effective)+'/hr');
  const delta=bid.difference;
  const gap=delta===0n?'Exactly on target.':money(delta<0n?-delta:delta)+(delta<0n?' short of target.':' above target.');
  text('gap',gap+' The target fee is '+money(bid.required)+'.');
}
function mode(salary){
  employee=salary;
  el('employee').hidden=el('take').hidden=!salary;
  el('independent').hidden=details.hidden=salary;
  el('salary').setAttribute('aria-pressed',String(salary));
  el('freelance').setAttribute('aria-pressed',String(!salary));
  render();
}
function setMode(salary){
  mode(salary);
  const hash=salary?'#salary':details.open?'#quote':'';
  history.replaceState(history.state,'',location.pathname+location.search+hash);
  track(salary?'salary':'freelance');
}
function route(){
  if(location.hash==='#quote'){
    details.open=true;
    mode(false);
    details.scrollIntoView({block:'start'});
  }else if(location.hash==='#rates'){
    mode(false);
    form.scrollIntoView({block:'start'});
  }else if(location.hash==='#salary'){
    mode(true);
    form.scrollIntoView({block:'start'});
  }
}
window.addEventListener('hashchange',route);
el('salary').onclick=()=>setMode(true);
el('freelance').onclick=()=>setMode(false);
details.ontoggle=()=>{
  if(!details.open&&location.hash==='#quote')history.replaceState(history.state,'',location.pathname+location.search);
  if(details.open&&!employee)track('quote');
  render();
};
form.addEventListener('input',e=>{
  const input=e.target;
  if(input===direction){
    if(prior!==null){
      field('amount',prior);
      prior=null;
    }else if(!plan.error){
      prior=read('amount');
      field('amount',decimal(plan.reverse?plan.annual:plan.hourly));
    }
    track('reverse');
  }else if(employee)prior=null;
  render();
  if(input!==direction&&!plan.error&&!bid?.error)track(details.contains(input)?'bid_edit':employee?'pay_edit':'edit');
});
el('take').onclick=()=>{
  if(!employee||el('take').disabled)return;
  field('goal',decimal(plan.annual));
  setMode(false);
  text('transfer','Income goal updated. Review your business costs and billable schedule.');
  el('goal').focus();
  track('transfer');
};
el('reset').onclick=()=>{
  const ids=employee?['amount','paid-hours','paid-weeks']:['goal','monthly','bill-hours','bill-weeks','fee','planned','extra'];
  for(const id of ids)field(id,el(id).defaultValue);
  if(employee){direction.value='annual';prior=null}
  render();
};
el('revision').onclick=()=>{
  if(!bid||bid.error||bid.extra>999700n){
    text('gap','Complete the rate and quote first. Extra hours cannot exceed 10,000.');
    el(bid?.field||'extra').focus();
    return;
  }
  field('extra',hours(bid.extra+300n));
  render();
  track('revision');
};
el('no-extra').onclick=()=>{field('extra','0');render()};
el('download').onclick=()=>{
  render();
  if(el('download').disabled)return;
  const blob=new Blob([sheet(plan,bid)],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download=employee?'pay-conversion.csv':bid?'rate-and-fee.csv':'freelance-rate.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  track('csv');
};
mode(false);
form.removeAttribute('inert');
document.querySelector('.rates .tool-loading')?.remove();
route();
