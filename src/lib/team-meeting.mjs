import {overlaps} from './zone-overlap.mjs';

// Working hours and date boundaries are local. Intersect starts in the
// organizer's clock, preserving the exact instants from the checked weeks.
export function meetingOptions(date,offices,minutes,weeks){
  if(offices.length<2||offices.length>6||![1,12].includes(weeks)||![15,30,45,60,90].includes(minutes))throw new RangeError('Check meeting settings');
  const [home,...guests]=offices;
  const checks=guests.map(guest=>overlaps(date,home.zone,guest.zone,home.range,guest.range,minutes,weeks));
  const issue=checks.find(r=>r.error);
  if(issue)return issue;
  const first=checks[0].slots;
  const others=checks.slice(1).map(check=>new Set(check.slots.map(s=>s.minute)));
  const slots=first.filter(s=>others.every(set=>set.has(s.minute)));
  const blocked=checks.flatMap((r,i)=>r.slots.length?[]:[i+1]);
  return {slots,blocked};
}

const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
const escapeText=text=>text.replaceAll('\\','\\\\').replace(/[\r\n]+/g,'\\n').replace(/[,;]/g,'\\$&');
function fold(line){
  const bytes=new TextEncoder();
  let count=0,result='';
  for(const ch of line){
    const n=bytes.encode(ch).length;
    if(n+count>75){result+='\r\n ';count=1;}
    result+=ch;
    count+=n;
  }
  return result;
}

// A separate UTC event for each verified occurrence avoids relying on
// importing apps to agree on recurrence rules or time zone identifiers.
export function meetingCalendar(instants,minutes,names,now,uid,summary){
  if(![1,12].includes(instants.length)||!instants.every((s,i)=>Number.isSafeInteger(s)&&(!i||s>instants[i-1]))||
      ![15,30,45,60,90].includes(minutes)||!/^[a-zA-Z0-9-]{1,48}$/.test(uid))
    throw new RangeError('Choose a valid meeting');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Software Joe//Meeting Planner//EN'];
  const title=escapeText(summary??('Meeting - '+names.join(' / ')));
  instants.forEach((second,i)=>{
    lines.push('BEGIN:VEVENT','UID:'+uid+'-'+i+'@softwarejoe.com','DTSTAMP:'+stamp(now),
      'DTSTART:'+stamp(second*1000),'DTEND:'+stamp((second+minutes*60)*1000),
      'SUMMARY:'+title,'END:VEVENT');
  });
  return [...lines,'END:VCALENDAR',''].map(fold).join('\r\n');
}
