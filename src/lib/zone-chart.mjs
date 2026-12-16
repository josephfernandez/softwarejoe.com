import {chart,clock,inZone,weeklyDates} from './zone-converter.mjs';

// Keep the local row that never occurs in spring. A repeated hour has two
// separate instants in autumn. Use the same rows on screen and in the file.
export function hourlyRows(date,zones,minute=0){
  const [first,second,...others]=zones;
  return chart(date,first,second,minute).map(({source,target})=>[
    source,target,...others.map(zone=>target&&source.withTimeZone(zone))
  ]);
}

// Hold the host clock fixed. A future gap or fold has no unambiguous
// instant, so don't manufacture a guest time or silently drop that week.
export function callRows(source,guests){
  return Array.from(weeklyDates(source),({date,slots})=>{
    if(slots?.length!==1)return {date,issue:slots?.length===2?'Repeated':'Skipped'};
    const host=inZone(slots[0].instant,source.timeZoneId);
    return {date,times:[host,...guests.map(zone=>host.withTimeZone(zone))]};
  });
}

export function callCSV(source,cities,rows){
  return comparisonCSV(cities,rows.map(({date,times,issue})=>
    times?{times}:{issue,local:date.toString()+' '+clock(source,true)}));
}

export function hourlyCSV(date,cities,rows){
  return comparisonCSV(cities,rows.map(times=>times[1]?{times}:
    {issue:'Skipped',local:date+' '+clock(times[0],true)}));
}

function comparisonCSV(cities,rows){
  const fields=['UTC instant',...cities.flatMap((name,i)=>[
    (i+1)+' · '+name+' local time',(i+1)+' · '+name+' offset'
  ])];
  const lines=[fields];
  for(const {times,issue,local} of rows){
    if(!times){
      lines.push([issue,local,issue,...Array(2*(cities.length-1)).fill('')]);
      continue;
    }
    lines.push([times[0].toInstant().toString(),...times.flatMap(time=>[
      time.toPlainDate().toString()+' '+clock(time,true),'UTC'+time.offset
    ])]);
  }
  return '\uFEFF'+lines.map(row=>row.map(s=>'"'+s.replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
}
