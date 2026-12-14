import offsets from './office-offsets-2027.json' with {type:'json'};
import {meetingHash} from './zone-link.mjs';

export const locations=Object.keys(offsets);
export const city=zone=>zone.split('/')[1].replaceAll('_',' ').replace('Sao Paulo','São Paulo');
const base=Date.UTC(2027,0,1);
const instant=(day,minutes=0)=>new Date(base+(1440*day+minutes)*60000);
const iso=day=>instant(day).toISOString().slice(0,10);
const weekday=day=>![0,6].includes(instant(day).getUTCDay());
const offset=(zone,day)=>offsets[zone].findLast(([since])=>since<=day)[1];
const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
export const hours=m=>m/60+' h';

export function officeDay(from,to,day){
  const date=iso(day);
  if(!weekday(day))return {date,minutes:0,weekend:true};
  const local=offset(from,day);
  // Compare the two opening windows on the source city's minute scale.
  for(const delta of [-1,0,1]){
    if(!weekday(day+delta))continue;
    const shift=delta*1440+local-offset(to,day+delta);
    const start=Math.max(540,540+shift),end=Math.min(1020,1020+shift);
    if(start<end)return {date,minutes:end-start,start,end,other:iso(day+delta),
      there:start-shift,until:end-shift,utc:instant(day,start-local)};
  }
  return {date,minutes:0};
}

export function officeYear(from,to){
  const days=Array.from({length:365},(_,day)=>officeDay(from,to,day)).filter(row=>!row.weekend);
  const bins=new Map();
  let total=0,first=540,last=990;
  for(const row of days){
    const m=row.minutes;
    bins.set(m,(bins.get(m)||0)+1);
    total+=m;
    first=Math.max(first,row.start??0);
    last=Math.min(last,(row.end??0)-30);
  }
  const counts=[...bins].sort(([a],[b])=>a-b);
  const earliest=first<=last?clock(first):'',latest=first<=last?clock(last):'';
  const heading=city(from)+' and '+city(to)+' share '+(total/60).toLocaleString('en-US')+' hours in 2027.';
  const advice=earliest?'A 30-minute call fits every weekday '+(first===last?'at '+earliest:'with a start from '+earliest+' to '+latest)+' in '+city(from)+'.':
    total?'No single 30-minute start in '+city(from)+' fits every weekday. Try a specific date.':'These office hours never overlap. Try wider hours in the meeting planner.';
  return {from,to,days,total,counts,heading,advice,earliest,latest};
}

export function included(date){
  return /^2027-\d\d-\d\d$/.test(date)&&Number.isFinite(Date.parse(date))&&iso((Date.parse(date)-base)/86400000)===date;
}

export function describeDay(year,date){
  const {days,from,to}=year;
  const row=days.find(r=>r.date===date);
  if(!row)return {info:included(date)?
    'Weekend in '+city(from)+'. Choose a weekday.':'Choose a date in 2027.'};
  if(!row.minutes)return {info:'No shared office hours on this date.'};
  const info=(zone,start,end)=>city(zone)+' '+clock(start)+'–'+clock(end);
  const change=row.other===date?'':row.other>date?' (next day)':' (previous day)';
  return {info:info(from,row.start,row.end)+'\n'+info(to,row.there,row.until)+change,
    href:meetingHash(row.utc,from,to,true)};
}

export function csvText({days,from,to}){
  return ['source_zone,other_zone,source_date,shared_minutes,local_start,local_end,other_date,other_start,other_end,utc_start',
    ...days.map(r=>[from,to,r.date,r.minutes,...(r.minutes?[clock(r.start),clock(r.end),r.other,clock(r.there),clock(r.until),r.utc.toISOString()]:Array(6).fill(''))].join(','))].join('\r\n')+'\r\n';
}
