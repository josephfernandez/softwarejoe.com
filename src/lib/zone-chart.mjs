import {chart,clock} from './zone-converter.mjs';

// Keep the local row that never occurs in spring. A repeated hour has two
// separate instants in autumn. Use the same rows on screen and in the file.
export function hourlyRows(date,zones,minute=0){
  const [first,second,...others]=zones;
  return chart(date,first,second,minute).map(({source,target})=>[
    source,target,...others.map(zone=>target&&source.withTimeZone(zone))
  ]);
}

export function hourlyCSV(date,cities,rows){
  const fields=['UTC instant',...cities.flatMap((name,i)=>[
    (i+1)+' · '+name+' local time',(i+1)+' · '+name+' offset'
  ])];
  const lines=[fields];
  for(const [source,target,...more] of rows){
    if(!target){
      lines.push(['Skipped',date+' '+clock(source,true),'Skipped',...Array(2*(cities.length-1)).fill('')]);
      continue;
    }
    lines.push([source.toInstant().toString(),...[source,target,...more].flatMap(time=>[
      time.toPlainDate().toString()+' '+clock(time,true),'UTC'+time.offset
    ])]);
  }
  return '\uFEFF'+lines.map(row=>row.map(s=>'"'+s.replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
}
