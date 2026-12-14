// Count billable activity separately from work the team actually avoided.
export const samples=[
  ['Original 100',80,70],
  ['More repeat calls',80,40],
  ['Fewer billed outcomes',50,50],
];

export const fields={
  chats:['Chats per month','100',100000],
  outcomes:['Billed outcomes','80',100000],
  helped:['Chats saving time','70',100000],
  baseA:['Monthly fee ($)','40',100000,true],
  includedA:['Included chats','50',100000],
  unitA:['Per extra chat ($)','0.20',1000,true],
  baseB:['Monthly fee ($)','0',100000,true],
  includedB:['Included outcomes','0',100000],
  unitB:['Per extra outcome ($)','0.75',1000,true],
  setup:['One-time setup ($)','360',1000000,true],
  rate:['Staff cost ($/hour)','30',1000,true],
  review:['Review minutes/month','120',1000000],
  saved:['Minutes saved per helpful chat','4',1440,true]
};

export function example(index=0){
  const values=Object.fromEntries(Object.entries(fields).map(([key,f])=>[key,f[1]]));
  const [,outcomes,helped]=samples[index];
  return {...values,outcomes:String(outcomes),helped:String(helped)};
}

// One tick = 1/6000 cent. Keep the two decimal places of minutes saved,
// the hourly conversion and the twelve-month setup allocation exact.
export function estimate(inputs){
  const numbers={};
  for(const [key,[label,,max,fraction]] of Object.entries(fields)){
    const value=inputs[key]?.trim()??'';
    const valid=fraction?/^(?:\d{1,7}(?:\.\d{1,2})?|\.\d{1,2})$/:/^\d{1,7}$/;
    if(!valid.test(value)||Number(value)>max){
      return {key,error:label+' needs '+(fraction?'a number with up to two decimal places':'a whole number')+' from 0 to '+max+'.'};
    }
    numbers[key]=Math.round(Number(value)*(fraction?100:1));
  }
  const {chats,outcomes,helped,setup,review,rate,saved}=numbers;
  if(outcomes>chats)return {key:'outcomes',error:'Use at most one billed outcome per chat. Check the monthly chat count.'};
  if(helped>chats)return {key:'helped',error:'Chats saving time cannot exceed the monthly chat count.'};
  const common=setup*500+review*rate*100;
  const perChat=saved*rate;
  const value=perChat*helped;
  function quote(label,count){
    const extra=Math.max(count-numbers['included'+label],0);
    const bill=numbers['base'+label]+extra*numbers['unit'+label];
    const cost=bill*6000+common;
    return {extra,bill,cost,balance:value-cost,needed:cost===0?0:perChat?Math.ceil(cost/perChat):null};
  }
  const a=quote('A',chats),b=quote('B',outcomes);
  // Hold total chats fixed. A tie can cover the entire included allowance.
  const gap=a.bill-numbers.baseB;
  const lastB=limit=>{
    if(limit<0)return -1;
    if(!numbers.unitB)return chats;
    return Math.min(chats,numbers.includedB+Math.floor(limit/numbers.unitB));
  };
  return {a,b,chats,value,common,difference:a.bill-b.bill,lastCheaper:lastB(gap-1),lastEqualOrLess:lastB(gap)};
}

const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
export const dollars=ticks=>usd.format(Math.round(Math.abs(ticks)/6000)/100);
export function balance(ticks){
  if(!ticks)return 'Breaks even';
  return (Math.abs(ticks)<6000?'Under $0.01':dollars(ticks))+(ticks<0?' short':' ahead');
}
export function threshold({needed},chats){
  if(needed===null)return 'No time value to offset costs';
  if(needed===0)return 'No cost to cover';
  return 'Needs '+needed.toLocaleString('en-US')+(needed===1?' chat':' chats')+' saving time'+(needed>chats?' · exceeds volume':'');
}
