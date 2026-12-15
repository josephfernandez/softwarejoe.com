// Amounts are in cents. Hours are in hundredths, and weeks are whole.
function units(raw,places,max){
  const text=String(raw??'').trim();
  if(text.length>22||!(/^(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?$|^\.\d{1,2}$/).test(text))return null;
  const [whole,fraction='']=text.replaceAll(',','').split('.');
  if(fraction.length>places)return null;
  const n=BigInt(whole+fraction.padEnd(places,'0'));
  return n>BigInt(max)*10n**BigInt(places)?null:n;
}
const ceil=(a,b)=>(a+b-1n)/b;
const nearest=(a,b)=>(a+b/2n)/b;
export function decimal(n){
  return (n/100n).toString()+'.'+String(n%100n).padStart(2,'0');
}
export function money(n){
  return '$'+decimal(n).replace(/\B(?=(\d{3})+\.)/g,',');
}
export function hours(n){
  return decimal(n).replace(/0+$/,'').replace(/\.$/,'');
}
const bad=(field,error)=>({field,error});
function schedule(weekly,weeks){
  const h=units(weekly,2,168),w=units(weeks,0,52);
  if(!h)return bad('weekly','Enter more than 0 and up to 168 hours a week, with at most two decimal places.');
  if(!w)return bad('weeks','Enter 1 to 52 whole weeks.');
  return {hours:h*w,weekly:h,weeks:w};
}
export function pay({amount,weekly,weeks,reverse=false}){
  const value=units(amount,2,99999999);
  if(!value)return bad('amount','Enter a positive amount up to $99,999,999 with at most two decimal places.');
  const work=schedule(weekly,weeks);
  if(work.error)return work;
  const annual=reverse?nearest(value*work.hours,100n):value;
  const hourly=reverse?value:nearest(value*100n,work.hours);
  return {...work,annual,hourly,reverse};
}
export function freelance({goal,monthly,weekly,weeks}){
  const income=units(goal,2,99999999),cost=units(monthly,2,9999999);
  if(!income)return bad('goal','Enter a positive annual goal up to $99,999,999 with at most two decimal places.');
  if(cost===null)return bad('monthly','Enter monthly costs from $0 to $9,999,999 with at most two decimal places.');
  const work=schedule(weekly,weeks);
  if(work.error)return work;
  const revenue=income+cost*12n;
  return {...work,income,cost,revenue,rate:ceil(revenue*100n,work.hours)};
}
export function quote(plan,{fee,planned,extra}){
  const amount=units(fee,2,99999999),base=units(planned,2,10000),more=units(extra,2,10000);
  if(!amount)return bad('fee','Enter a positive labor fee up to $99,999,999.');
  if(!base)return bad('planned','Enter more than 0 and up to 10,000 planned hours.');
  if(more===null)return bad('extra','Enter extra hours from 0 to 10,000.');
  const time=base+more;
  const required=ceil(time*plan.rate,100n);
  return {fee:amount,planned:base,extra:more,time,required,
    effective:nearest(amount*100n,time),capacity:amount*100n/plan.rate,
    difference:amount-required};
}
export function sheet(plan,bid){
  if(plan.error||bid?.error)throw RangeError('Complete the rate inputs first.');
  const rows=plan.rate!==undefined?[
    ['Annual income goal before tax',decimal(plan.income)],
    ['Monthly business costs',decimal(plan.cost)],
    ['Billable hours per week',hours(plan.weekly)],
    ['Weeks billing',String(plan.weeks)],
    ['Annual billing goal',decimal(plan.revenue)],
    ['Annual billable hours',hours(plan.hours)],
    ['Hourly rate rounded up',decimal(plan.rate)]
  ]:[
    ['Paid hours per week',hours(plan.weekly)],['Paid weeks',String(plan.weeks)],
    ['Annual paid hours',hours(plan.hours)],['Gross annual pay',decimal(plan.annual)],
    ['Hourly equivalent',decimal(plan.hourly)]
  ];
  if(bid)rows.push(
    ['Fixed labor fee',decimal(bid.fee)],['Planned hours',hours(bid.planned)],
    ['Extra hours',hours(bid.extra)],['Total hours',hours(bid.time)],
    ['Hours covered at target rate',hours(bid.capacity)],
    ['Effective hourly rate',decimal(bid.effective)],['Required labor fee',decimal(bid.required)],
    ['Fee above or below target',(bid.difference<0n?'-':'')+decimal(bid.difference<0n?-bid.difference:bid.difference)]
  );
  return [['Item (USD for amounts)','Value'],...rows].map(row=>row.join(',')).join('\r\n')+'\r\n';
}
