import {tag,challengeHash} from './python-lab.mjs';

const day=86400000;
const ymd=ms=>new Date(ms).toISOString().slice(0,10);
const compact=date=>date.replaceAll('-','');
export function localToday(date=new Date()){
  return ymd(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()));
}

// Work in civil days. An all-day event stays on its date across time zones.
export function studyPlan(start,pace,limit,items,skip=[]){
  const first=Date.parse(start+'T00:00:00Z');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(start)||!Number.isFinite(first)||start<'1900-01-01'||start>'9998-12-31'||ymd(first)!==start)
    throw new RangeError('Choose a valid starting date between 1900 and 9998.');
  if(!['daily','weekdays','weekly'].includes(pace)||![7,14,28].includes(limit))throw new RangeError('Choose a schedule and a length.');
  let date=first;
  const entries=[];
  for(const [i,item] of items.entries()){
    if(skip.includes(i))continue;
    if(pace==='weekdays')while([0,6].includes(new Date(date).getUTCDay()))date+=day;
    entries.push({i,title:item.title,rule:item.rule,topic:item.topic,date:ymd(date),end:ymd(date+day)});
    if(entries.length===limit)break;
    date+=pace==='weekly'?7*day:day;
  }
  return entries;
}

const escapeText=value=>value.replaceAll('\\','\\\\').replace(/\r\n?|\n/g,'\\n').replace(/[,;]/g,'\\$&');
const stamp=now=>now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
const encoder=new TextEncoder();
// RFC 5545 caps physical lines in bytes. Never split a code point.
function fold(line){
  let out='', bytes=0;
  for(const ch of line){
    const count=encoder.encode(ch).length;
    if(bytes+count>75){out+='\r\n ';bytes=1}
    out+=ch;bytes+=count;
  }
  return out;
}

export function ical(entries,now=new Date()){
  if(!entries.length)throw new RangeError('Choose at least one challenge.');
  const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Software Joe//Python Practice//EN','CALSCALE:GREGORIAN'];
  for(const e of entries){
    const url='https://softwarejoe.com/python-quiz/?utm_source=python_calendar&utm_medium=referral&utm_campaign=python_quiz'+challengeHash(e.i);
    rows.push('BEGIN:VEVENT',
      'UID:python-'+tag(e.i)+'-'+compact(e.date)+'@softwarejoe.com',
      'DTSTAMP:'+stamp(now),
      'DTSTART;VALUE=DATE:'+compact(e.date),
      'DTEND;VALUE=DATE:'+compact(e.end),
      'TRANSP:TRANSPARENT',
      'SUMMARY:'+escapeText('Python '+tag(e.i)+' · '+e.title),
      'DESCRIPTION:'+escapeText(e.rule+'\n\nWhich input breaks the rule? Try the exercise at Software Joe.\n'+url),
      'URL:'+url,'END:VEVENT');
  }
  return [...rows,'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
}
