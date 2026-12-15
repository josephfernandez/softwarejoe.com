import {shift,readTime} from './time.mjs';

// Map every punch to minutes from clock-in so an overnight break can span midnight.
export function oneShift(start,end,breaks){
  const day=shift(start,end,'0');
  if(day.empty||day.error)return {error:day.error||'Enter both shift times.'};
  const ranges=[];
  for(const [i,[out,back]] of breaks.entries()){
    const label='Break '+(i+1);
    if(!out||!back)return {error:label+' needs both times. Remove it if you worked straight through.'};
    const from=(readTime(out)-day.start+1440)%1440;
    const to=(readTime(back)-day.start+1440)%1440;
    if(!Number.isFinite(from+to)||from>=day.minutes||to>day.minutes)return {error:label+' must fit inside the shift.'};
    if(to<=from)return {error:label+' must end after it starts.'};
    ranges.push({from,to,n:i+1});
  }
  ranges.sort((a,b)=>a.from-b.from);
  let unpaid=0;
  for(const [i,r] of ranges.entries()){
    const prev=ranges[i-1];
    if(prev&&r.from<prev.to){
      const overlap=Math.min(prev.to,r.to)-r.from;
      return {error:'Breaks '+prev.n+' and '+r.n+' overlap by '+overlap+' min. Check the punches before counting this shift.'};
    }
    unpaid+=r.to-r.from;
  }
  const result=shift(start,end,String(unpaid));
  if(result.error)return result;
  return {gross:day.minutes,minutes:result.minutes,unpaid,ranges,overnight:day.overnight,row:[start,end,unpaid].join(', ')};
}
