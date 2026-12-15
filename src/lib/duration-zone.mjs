// This module is requested only when a reader chooses dates and time zones.
import {Temporal} from '@js-temporal/polyfill';

export function resolveTime(date,seconds,zone){
  if(!/^\d{4}-\d\d-\d\d$/.test(date)||date<'1970-01-01'||date>'2099-12-31'){
    return {error:'Enter a date from 1970 through 2099 in YYYY-MM-DD format.'};
  }
  return resolveCivilTime(date,seconds,zone);
}

// The age calculator also accepts birth dates before the Unix epoch.
export function resolveCivilTime(date,seconds,zone){
  if(!/^\d{4}-\d\d-\d\d$/.test(date)||date<'1900-01-01'||date>'2200-12-31'||
     !Number.isInteger(seconds)||seconds<0||seconds>=86400)return {error:'Check the date and time.'};
  let local;
  try{
    local=Temporal.PlainDate.from(date).toPlainDateTime().add({seconds});
  }catch{return {error:'Check the calendar date.'};}
  try{
    const times=['earlier','later'].map(disambiguation=>local.toZonedDateTime(zone,{disambiguation}));
    if(times.some(t=>!t.toPlainDateTime().equals(local))){
      return {error:'This local time was skipped when the clocks changed. Pick an existing time.'};
    }
    const candidates=times[0].equals(times[1])?[times[0]]:times;
    return {options:candidates.map(t=>({
      instant:t.epochMilliseconds/1000,offset:t.offset,
      utc:t.toInstant().toString({smallestUnit:'second'}).replace('T',' ').replace('Z',' UTC')
    }))};
  }catch{return {error:'Choose a supported time zone.'};}
}

export function datedSpan(from,to,first,second){
  if(from.error||to.error)return {error:from.error||to.error};
  const a=from.options[from.options.length===1?0:first];
  const b=to.options[to.options.length===1?0:second];
  if(!a||!b)return {error:'This time happened twice. Choose the first or second occurrence.'};
  if(b.instant<a.instant)return {error:'The end comes before the start. Check both dates and time zones.'};
  return {elapsed:b.instant-a.instant,a,b};
}
