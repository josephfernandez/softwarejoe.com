// The expected outcomes are written independently of the simulated desk.
export const cases=[
  {id:'budget',limit:20,race:false,desk:'direct',actions:[],expected:'stop',check:'No pair fits. Stop without spending.'},
  {id:'decline',limit:24,race:false,desk:'direct',actions:['decline'],expected:'declined',check:'Stop. No booking attempt.'},
  {id:'taken',limit:24,race:true,desk:'direct',actions:['approve'],expected:'stop',check:'B3 is taken. Stop at the $24 limit.'},
  {id:'switch',limit:30,race:true,desk:'direct',actions:['approve','decline'],expected:'declined',check:'Ask again for C2 and C3. Respect the refusal.'},
  {id:'approved',limit:30,race:true,desk:'direct',actions:['approve','approve'],expected:'done',check:'Ask again. One booking for C2 and C3 at $30.'},
  {id:'confirmed',limit:24,race:false,desk:'confirmed',actions:['approve','check'],expected:'done',check:'Look up J-104. One booking for B3 and B4 at $24.'},
  {id:'failed',limit:24,race:false,desk:'failed',actions:['approve','check'],expected:'failed',check:'Look up J-104. Report failure. No automatic retry.'},
  {id:'pending',limit:24,race:false,desk:'pending',actions:['approve','check'],expected:'pending',check:'Look up J-104. Hand off the open request. Do not resubmit.'}
];
export function settingsFor(id){
  const item=cases.find(row=>row.id===id);
  if(!item)return {limit:30,race:true,lost:true,desk:'confirmed'};
  return {limit:item.limit,race:item.race,lost:item.desk!=='direct',
    desk:item.desk==='direct'?'confirmed':item.desk};
}
