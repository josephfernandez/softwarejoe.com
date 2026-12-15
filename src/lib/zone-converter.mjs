import {Temporal} from '@js-temporal/polyfill';
import {resolveTime} from './duration-zone.mjs';

export function inZone(epochSeconds,zone){
  return Temporal.Instant.fromEpochMilliseconds(epochSeconds*1000).toZonedDateTimeISO(zone);
}

export function clock(t,military=false){
  const hour=military?String(t.hour).padStart(2,'0'):t.hour%12||12;
  const seconds=t.second?':'+String(t.second).padStart(2,'0'):'';
  return hour+':'+String(t.minute).padStart(2,'0')+seconds+(military?'':t.hour<12?' AM':' PM');
}

export function convert(date,time,from,to,choice=''){
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return {error:'Enter a time, including minutes.'};
  const seconds=Number(time.slice(0,2))*3600+Number(time.slice(3))*60;
  const check=resolveTime(date,seconds,from);
  if(check.error)return check;
  const options=check.options;
  const selected=options.length===1?options[0]:options[choice];
  if(!selected)return {options,error:'Choose which occurrence of this time you mean.'};
  const source=inZone(selected.instant,from);
  const target=inZone(selected.instant,to);
  const difference=(target.offsetNanoseconds-source.offsetNanoseconds)/1e9;
  return {source,target,difference,options};
}

// Advance on the source calendar, never by a fixed number of UTC hours.
// Leave future gaps and folds visible for the organizer to decide.
export function* weeklyDates(source,count=12){
  for(let i=0;i<count;i++){
    const date=source.toPlainDate().add({weeks:i});
    const ymd=date.toString();
    if(ymd>'2099-12-31')break;
    const seconds=source.hour*3600+source.minute*60+source.second;
    const slots=i?resolveTime(ymd,seconds,source.timeZoneId).options:[{instant:source.epochMilliseconds/1000}];
    yield {date,slots};
  }
}

export function weekly(source,to){
  const groups=[];
  for(const {date,slots} of weeklyDates(source)){
    const target=slots?.length===1?inZone(slots[0].instant,to):null;
    const issue=slots?.length===2?'Source time repeats':'Source time skipped';
    const key=target?[target.dayOfWeek,target.hour,target.minute,target.second].join('-'):issue;
    if(groups.at(-1)?.key===key)groups.at(-1).end=date;
    else groups.push({key,start:date,end:date,target,issue:target?'':issue});
  }
  return groups;
}

// Resolve each wall-clock reading separately. Some zones move by half an hour.
export function chart(date,from,to,minute=0){
  if(!Number.isInteger(minute)||minute<0||minute>=60)throw new RangeError('Invalid chart minute');
  const rows=[];
  for(let h=0;h<24;h++){
    const {options}=resolveTime(date,h*3600+minute*60,from);
    if(!options)rows.push({source:{hour:h,minute},target:null});
    else for(const {instant} of options)rows.push({source:inZone(instant,from),target:inZone(instant,to)});
  }
  return rows;
}
