import {convert,clock,inZone} from './zone-converter.mjs';

const zones=['America/Los_Angeles','America/New_York'];
const standard=['-08:00','-05:00'];
export const dateOf=t=>t.toPlainDate().toString();
export const dateText=t=>t.toPlainDate().toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
export const zoneName=t=>({'-08:00':'PST','-07:00':'PDT','-05:00':'EST','-04:00':'EDT'})[t.offset];
export const stamp=t=>clock(t)+' '+zoneName(t);

export function coastEvent({date,time,minutes,east=false,fixed=false,choice}){
  const [westZone,eastZone]=fixed?standard:zones;
  const from=east?eastZone:westZone,to=east?westZone:eastZone;
  const result=convert(date,time,from,to,choice==='0'||choice==='1'?choice:'');
  const choices=result.options?.length===2
    ?result.options.map(({instant})=>stamp(inZone(instant,from))+' → '+stamp(inZone(instant,to))):[];
  if(result.error)return choices.length
    ?{choices,error:'This time occurs twice. Choose the start on your invitation.'}:result;
  if(!/^\d{1,4}$/.test(String(minutes))||Number(minutes)<1||Number(minutes)>1440)
    return {choices,error:'Enter an event length of 1 to 1,440 whole minutes.'};
  const {source,target}=result;
  const start=source.epochMilliseconds/1000;
  const end=start+Number(minutes)*60;
  const lines=[westZone,eastZone].map((zone,i)=>{
    const a=inZone(start,zone),b=inZone(end,zone);
    const next=dateOf(a)!==dateOf(b);
    const text=dateText(a)+' · '+stamp(a)+' to '+(next?dateText(b)+' · ':'')+stamp(b);
    return {a,b,next,text};
  });
  const [west,eastern]=lines;
  const hours=Math.abs(result.difference)/3600;
  const notes=[];
  if(dateOf(source)!==dateOf(target))notes.push(east?'Pacific starts the previous day.':'Eastern starts the next day.');
  if(hours!==3)notes.push('Eastern is '+hours+' hours ahead at the start because the clocks change at different moments.');
  if(lines.some(({a,b})=>a.offset!==b.offset))notes.push('Clocks change during this event. Elapsed time is '+Number(minutes)+' minutes.');
  const actual=zones.map((zone,i)=>{
    const a=inZone(start,zone),b=inZone(end,zone);
    if(a.offset===lines[i].a.offset&&b.offset===lines[i].b.offset)return '';
    return (i?'New York':'Los Angeles')+' local time is '+stamp(a)+' on '+dateText(a)+' to '+stamp(b)+' on '+dateText(b)+'.';
  }).filter(Boolean);
  const description=[west.text,eastern.text, ...actual].join('\n');
  return {start,end,lines,source,target,hours,description,note:notes.concat(actual).join(' '),choices};
}

const utc=seconds=>new Date(seconds*1000).toISOString().replaceAll(/[-:]/g,'').replace('.000','');
export function calendar({start,end},now=Math.floor(Date.now()/1000)){
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Software Joe//Coast Event//EN','BEGIN:VEVENT',
    'UID:coast-'+start+'-'+end+'@softwarejoe.com','DTSTAMP:'+utc(now),
    'DTSTART:'+utc(start),'DTEND:'+utc(end),'SUMMARY:Pacific and Eastern event',
    'END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
