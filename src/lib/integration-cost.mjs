// Rates and fees are in cents, time is in hundredths of an hour.
// Round setup once and recurring staff time once per month.
export function integrationCosts([setupRate,staffRate,...inputs]){
 return [0,3,6].map(i=>{
  const [hours,fee,review]=inputs.slice(i,i+3);
  const setup=Math.round(hours*setupRate/100);
  const labor=Math.round(review*staffRate/100);
  const monthly=fee+labor;
  const supplier=setup+12*fee,staff=12*labor;
  return {hours,fee,review,setupRate,staffRate,setup,labor,monthly,supplier,staff,total:supplier+staff};
 });
}

export function cheapestPeriods(rows){
 const periods=[];
 for(let month=1;month<=60;month++){
  const totals=rows.map(r=>r.setup+month*r.monthly);
  const low=Math.min(...totals);
  const winners=totals.flatMap((cost,i)=>cost===low?[i]:[]);
  const last=periods.at(-1);
  if(last&&last.winners.join()===winners.join())last.end=month;
  else periods.push({start:month,end:month,winners});
 }
 return periods;
}
