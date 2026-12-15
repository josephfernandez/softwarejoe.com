import {clock,readTime,shift} from './time.mjs';

// The two rows begin on consecutive days. Midnight between them is minute zero.
export function reviewPair(rows, boundary='') {
  const days=rows.map(row=>shift(...row));
  if(days.length!==2 || days.some(d=>d.error || d.empty))
    return {error:'Check both start and end times and the unpaid breaks.'};
  const [a,b]=days;
  const ranges=[[a.start-1440,a.end-(a.overnight?0:1440)],[b.start,b.end+(b.overnight?1440:0)]];
  const [[left,end],[start,right]]=ranges;
  const overlap=Math.max(0,Math.min(end,right)-start);
  const gross=end-left+right-start-overlap;
  const contained=overlap>0 && end>=right;
  const missing=rows.map((r,i)=>!r[3] && (r[2]==='' || r[2]==null) ? i+1 : 0).filter(Boolean);
  const check={ranges,overlap,gross,missing,contained,minutes:null};
  if(contained)return {...check,issue:'The second shift fits entirely inside the first. Check the dates and original times.'};
  if(overlap && !boundary)return {...check,issue:'Confirm when the first shift ended and the next began.'};
  let adjusted=rows.map(r=>r.slice());
  if(boundary){
    const minute=readTime(boundary);
    if(!overlap || !Number.isInteger(minute) || minute<start || minute>end)
      return {...check,issue:'Choose a handoff within the overlapping time.'};
    adjusted[0][1]=adjusted[1][0]=boundary;
  }
  const proposed=adjusted.map(r=>shift(...r));
  if(proposed.some(day=>day.error))
    return {...check,issue:'That handoff conflicts with a break. Check both rows.'};
  const minutes=missing.length?null:proposed[0].minutes+proposed[1].minutes;
  return {...check,adjusted,minutes,issue:missing.length?'Confirm unpaid minutes for shift '+missing.join(' and ')+'. Enter 0 only for no unpaid break.':''};
}

export function describePair(r){
  if(r.error)return r.error;
  const time=m=>clock(m).padStart(5,'0');
  const [[,end],[start,right]]=r.ranges;
  const flag=r.overlap?'Day 2 from '+time(start)+' to '+time(Math.min(end,right))+' appears twice ('+r.overlap+' min). ':'No overlap. ';
  const total=clock(r.gross)+' before breaks, counting each minute once.';
  const breaks=r.missing.length && !r.adjusted?' Confirm unpaid minutes for shift '+r.missing.join(' and ')+'.':'';
  return flag+total+' '+(r.issue||clock(r.minutes)+' after breaks.')+breaks;
}
