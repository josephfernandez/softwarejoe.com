import {inZone} from './zone-converter.mjs';

const DAY=86400;
// A segment contains a single UTC offset. Trim both copies of a repeated
// interval, so a suggested meeting never relies on guessing a clock reading.
function segments(zone,first,until){
  let current=inZone(first-3*DAY,zone),start=-Infinity;
  const result=[];
  for(;;){
    const offset=current.offsetNanoseconds/1e9;
    const next=current.getTimeZoneTransition('next');
    const edge=next?next.epochMilliseconds/1000:Infinity;
    if(edge>until+3*DAY){
      result.push({start,end:Infinity,offset});
      break;
    }
    const repeat=Math.max(0,offset-next.offsetNanoseconds/1e9);
    result.push({start,end:edge-repeat,offset});
    start=edge+repeat;
    current=next;
  }
  return result;
}

// The source date anchors each occurrence, including when the other office
// is on a different day. A meeting can end at closing time.
export function overlaps(date,from,to,home,away,minutes,weeks){
  const first=Date.parse(date+'T00:00:00Z')/1000;
  const last=first+(weeks-1)*7*DAY;
  if(!Number.isFinite(first)||first<0||last>=Date.UTC(2100,0,1)/1000)
    return {error:'Choose an earlier date or check just one date. The planner ends in 2099.'};
  if(![home,away].every(([a,b])=>a>=0&&b<=1440&&b>a))
    return {error:'Choose an end later than the start for each city. Use one continuous window per day.'};
  const left=segments(from,first,last),right=segments(to,first,last);
  const duration=minutes*60;
  const slots=[];
  for(let m=Math.ceil(home[0]/15)*15;m+minutes<=home[1];m+=15){
    const targets=[],instants=[];
    for(let i=0;i<weeks;i++){
      const wall=first+i*7*DAY+m*60;
      const a=left.find(s=>wall-s.offset>=s.start&&wall-s.offset+duration<s.end);
      if(!a)break;
      const instant=wall-a.offset;
      const b=right.find(s=>instant>=s.start&&instant+duration<s.end);
      if(!b)break;
      const local=instant+b.offset;
      const day=Math.floor(local/DAY);
      const clock=local-day*DAY;
      if(clock<away[0]*60||clock+duration>away[1]*60)break;
      instants.push(instant);
      targets.push({minute:clock/60,day:day-(first/DAY+i*7)});
    }
    if(targets.length===weeks)slots.push({minute:m,targets,instants});
  }
  return {slots};
}
