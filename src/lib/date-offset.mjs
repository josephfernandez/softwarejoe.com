import {calendar} from './calendar.mjs';

export const spans = [5,7,10,15,30,60,90];
const day=86400000;
const iso=t=>new Date(t).toISOString().slice(0,10);

// Only the reader's current date comes from the local clock. Subsequent arithmetic
// uses whole dates so a daylight saving transition never changes the day count.
export function deviceDate(now=new Date()){
  return iso(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()));
}

export function addCalendarDays(start,amount){
  if(!/^-?\d{1,4}$/.test(amount)||!+amount||Math.abs(+amount)>1000)
    return {error:'Enter 1 to 1,000 days. Use a minus sign to count back.'};
  const t=Date.parse(start+'T00:00:00Z');
  if(!/^\d{4}-\d\d-\d\d$/.test(start)||!Number.isFinite(t)||iso(t)!==start||start<'1900-01-01'||start>'2200-12-31')
    return {error:'Choose a valid start date from 1900 through 2200.'};
  const days=Number(amount);
  const date=iso(t+days*day);
  if(date<'1900-01-01'||date>'2200-12-31')return {error:'The result falls outside 1900–2200.'};
  return {start,days,date};
}

export function compareDates(start,amount,federal=false){
  const result=addCalendarDays(start,amount);
  if(result.error)return result;
  const {days,date}=result;
  const work=calendar({start,offset:days,federal});
  if(work.error)return {start,days,date,warning:work.error};
  const holidays=work.rows.filter(row=>!['Working day','Off schedule'].includes(row.status));
  return {start,days,date,business:work.finish,federal,holidays,
    weekends:work.rows.length-work.total-work.excluded};
}

const compact=d=>d.replaceAll('-','');
export function dateFile(result,kind,now=new Date()){
  const {start,days}=result;
  const when=kind==='calendar'?result.date:result.business;
  if(!when||!['calendar','business'].includes(kind))throw new RangeError('Choose a calculated date.');
  const label=Math.abs(days)+' '+kind+' day'+(Math.abs(days)===1?'':'s')+(days<0?' before ':' after ')+start;
  const rule=kind==='calendar'?'Counts every day':result.federal?'Mon-Fri except observed US holidays':'Mon-Fri including holidays';
  return allDayFile(when,compact(start)+'-'+days+'-'+kind+'-'+compact(when),label,rule+'. Start date excluded.',now);
}

// Callers supply fixed labels and validated dates only.
export function allDayFile(when,id,label,description,now){
  const stamp=now.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Software Joe//Days from Today//EN',
    'BEGIN:VEVENT','UID:'+id+'@softwarejoe.com',
    'DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+compact(when),
    'DTEND;VALUE=DATE:'+compact(iso(Date.parse(when+'T00:00:00Z')+day)),
    'SUMMARY:'+label,'DESCRIPTION:'+description,
    'TRANSP:TRANSPARENT','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
