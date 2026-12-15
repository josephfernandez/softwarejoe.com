import {betweenDates} from './date-range.mjs';
import {allDayFile} from './date-offset.mjs';

const day=86400000;
const site='https://softwarejoe.com';
const earlier=(when,n)=>new Date(Date.parse(when)-day*n).toISOString().slice(0,10);
const number=n=>n.toLocaleString('en-US');
const units=(n,unit)=>number(n)+' '+unit+(n===1?'':'s');
const format=new Intl.DateTimeFormat('en-US',{dateStyle:'full',timeZone:'UTC'});
export const longDate=iso=>format.format(new Date(iso));
export const nextDate=(today,md)=>String(Number(today.slice(0,4))+Number(today.slice(5)>md))+'-'+md;

export function countTo(today,target){
  const range=betweenDates(today,target);
  if(range.error)return null;
  const {days,weeks,extra,business}=range;
  const direction=target<today?'since':target>today?'until':'today';
  const amount=units(days,'day');
  const split=[weeks&&units(weeks,'week'),extra&&units(extra,'day')].filter(Boolean).join(' and ');
  return {today,target,direction,days,
    headline:direction==='today'?'Today':amount+' '+direction,
    detail:days?(weeks?split+' · ':'')+units(business,'weekday'):'0 days left',
    url:site+'/days-until-calculator/#until='+target,
    frame:site+'/embed/countdown/#until='+target,
    label:longDate(target)};
}

export function readTarget(hash,today){
  const match=/^#until=(\d{4}-\d\d-\d\d)$/.exec(hash);
  return match&&countTo(today,match[1])?match[1]:null;
}

// A square represents the night that ends each date before the event.
// Work back from the target so a long countdown still fits on one sheet.
export function squares(result){
  const size=result.direction==='until'?Math.min(result.days,90):0;
  return Array.from({length:size},(_,i)=>({left:size-i,date:earlier(result.target,size-i)}));
}

export function checkpoints(result){
  if(result.direction==='since')return [];
  return [90,60,30,14,7,1,0].filter(n=>n<=result.days).map(left=>({
    left,date:earlier(result.target,left),label:left?units(left,'day')+' before':'Event day'
  }));
}

export function calendarFile(result,all,now=new Date()){
  const dates=checkpoints(result).filter(row=>all||!row.left);
  if(!dates.length)return null;
  const events=dates.map(({date,left})=>allDayFile(date,'until-'+result.target+'-'+left,
    left?units(left,'day')+' until '+result.target:'Event day '+result.target,
    'Countdown to '+result.target,now));
  return events.map((file,i)=>{
    const start=i?file.indexOf('BEGIN:VEVENT'):0;
    return file.slice(start,i===events.length-1?undefined:file.indexOf('END:VCALENDAR'));
  }).join('');
}

export function embedCode(result){
  return '<iframe src="'+result.frame+'" title="Day count for '+result.target+'" width="100%" height="220" style="border:0" loading="lazy" referrerpolicy="no-referrer"></iframe>';
}
