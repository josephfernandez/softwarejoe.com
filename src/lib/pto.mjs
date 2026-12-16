import {holidays} from './calendar.mjs';

const tomorrow=date=>new Date(Date.parse(date+'T00:00:00Z')+86400000).toISOString().slice(0,10);

// row.work is the time still needed to make a full day off, including
// the remainder of a partially booked shift. No PTO spills into January.
export function longestBreak(plan,budget,startMonth=0,closed=new Set(Object.keys(holidays))){
  if(!Number.isInteger(budget*4)||budget<0||budget>240||!Number.isInteger(startMonth)||startMonth<0||startMonth>12)
    throw new RangeError('Choose a month and 0 to 240 hours in quarter hours.');
  const rows=plan.months.flatMap(m=>m.rows);
  const end=rows.length;
  if(plan.year<2028){
    // Extend only through guaranteed rest days in the same weekly pattern
    // or checked closures. Neither assume nor charge next year's leave.
    let date=tomorrow(rows.at(-1).date);
    while(!rows.at(-7).shift||closed.has(date)){
      rows.push({date,shift:rows.at(-7).shift,work:0});
      date=tomorrow(date);
    }
  }
  const start=startMonth?plan.months.slice(0,startMonth-1).reduce((n,m)=>n+m.rows.length,0):0;
  const limit=startMonth?start+plan.months[startMonth-1].rows.length:end;
  let best=null,right=start,hours=0;
  for(let left=start;left<limit;left++){
    if(right<left)right=left;
    while(right<rows.length&&hours+rows[right].work<=budget)hours+=rows[right++].work;
    const length=right-left;
    if(!length)continue;
    if(!best||length>best.length||(length===best.length&&hours<best.hours)){
      best={length,hours,start:rows[left].date,end:rows[right-1].date};
    }
    hours-=rows[left].work;
  }
  if(!best)return null;
  return {...best,requests:rows.filter(r=>r.date>=best.start&&r.date<=best.end&&r.work>0)};
}

// A single private planning note, with an exclusive end date and no invitees.
export function breakCalendar(result,now=new Date()){
  const compact=date=>date.replaceAll('-','');
  const start=compact(result.start),end=compact(tomorrow(result.end));
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Software Joe//PTO Planner//EN','BEGIN:VEVENT',
    'UID:break-'+start+'-'+end+'@softwarejoe.com',
    'DTSTAMP:'+now.toISOString().slice(0,19).replace(/[-:]/g,'')+'Z',
    'DTSTART;VALUE=DATE:'+start,'DTEND;VALUE=DATE:'+end,
    'SUMMARY:Time off idea','CLASS:PRIVATE','TRANSP:TRANSPARENT','STATUS:TENTATIVE',
    'END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
