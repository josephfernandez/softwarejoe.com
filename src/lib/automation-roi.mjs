export const pilot = [25,40,12,4,3000,100,5,10];

export function estimate([volume,rate,before,after,setup,monthly,fixes,minutes]){
  if(![volume,rate,before,after,setup,monthly,fixes,minutes].every(n=>Number.isFinite(n)&&n>=0))
    return {error:'Enter a nonnegative number in every field.'};
  if(!Number.isInteger(fixes))return {error:'Use a whole number of jobs needing corrections.'};
  if(fixes>volume)return {error:'Jobs needing corrections cannot exceed tasks per week.'};
  const saved=volume*(before-after);
  const rework=fixes*minutes;
  const hours=(saved-rework)/60;
  const gross=hours*rate*52;
  const cost=setup+monthly*12;
  const value=gross-cost;
  const benefit=gross/12-monthly;
  const roi=cost?value/cost:null;
  const payback=setup&&benefit>0?setup/benefit:null;
  // Only whole jobs can cross this threshold. Compare both sides to avoid
  // losing a job to floating-point error at an exact break-even point.
  let limit=null;
  if(rate>0&&minutes>0){
    const excess=saved*rate*52-cost*60;
    const charge=minutes*rate*52;
    limit=Math.min(Math.floor(volume),Math.max(-1,Math.floor(excess/charge)));
    if(limit<Math.floor(volume)&&Math.abs(excess-(limit+1)*charge)<1e-8)limit++;
  }
  return {volume,rate,before,after,setup,monthly,fixes,minutes,saved,rework,hours,gross,cost,value,roi,payback,limit};
}
