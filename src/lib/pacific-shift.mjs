import {Temporal} from '@js-temporal/polyfill';
import {clock,convert,inZone} from './zone-converter.mjs';

export const WEST='America/Los_Angeles',INDIA='Asia/Kolkata',FIXED='-08:00';
export const dateOf=t=>t.toPlainDate().toString();
export const label=t=>({'+05:30':'IST','-08:00':'PST','-07:00':'PDT'})[t.offset];
export const time=t=>clock(t)+' '+label(t);
export const date=t=>t.toPlainDate().toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
export const span=m=>Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'');
export function line(a,b){
  return date(a)+' · '+time(a)+(b?' to '+(dateOf(a)===dateOf(b)?'':date(b)+' · ')+time(b):'');
}
function weekendMinutes(a,b){
  let total=0;
  while(a.epochMilliseconds<b.epochMilliseconds){
    const midnight=a.startOfDay().add({days:1});
    const end=midnight.epochMilliseconds<b.epochMilliseconds?midnight:b;
    if(a.dayOfWeek>5)total+=(end.epochMilliseconds-a.epochMilliseconds)/60000;
    a=end;
  }
  return total;
}
export function plan({day,start,end,mode='time',reverse=false,fixed=false,next=false,first='',last=''}){
  if(!['time','shift','week'].includes(mode))return {error:'Select one time, one shift or a workweek.'};
  if(!/^\d{4}-\d\d-\d\d$/.test(day)||day<'1970-01-01'||day>'2099-12-31')return {error:'Choose a date from 1970 through 2099.'};
  let base;
  try{base=Temporal.PlainDate.from(day)}catch{return {error:'Check the calendar date.'}}
  const west=fixed?FIXED:WEST;
  const from=reverse?INDIA:west,to=reverse?west:INDIA;
  const workweek=mode==='week',shift=mode!=='time';
  if(workweek)base=base.subtract({days:base.dayOfWeek-1});
  const rows=[],choices={};
  for(let i=0;i<(workweek?5:1);i++){
    const origin=base.add({days:i});
    function endpoint(value,key,pick,offset){
      const d=origin.add({days:offset}).toString();
      const result=convert(d,value,from,to,pick==='0'||pick==='1'?pick:'');
      if(result.options?.length===2){
        choices[key]=result.options.map(({instant})=>time(inZone(instant,from))+' → '+time(inZone(instant,to)));
      }
      return result;
    }
    const a=endpoint(start,'first',first,0);
    const b=shift?endpoint(end,'last',last,next?1:0):null;
    if(a.error||b?.error)return {choices,error:(a.error?'Start':'End')+' · '+(a.error||b.error)};
    const minutes=b?(b.source.epochMilliseconds-a.source.epochMilliseconds)/60000:0;
    if(b&&minutes<=0)return {choices,error:'End must follow the start. Choose Next day for an overnight shift.'};
    if(b&&next&&end>start)return {choices,error:'For a shift up to one local day long, use Same day or choose an earlier end time.'};
    const actual=fixed?[a,...(b?[b]:[])].map(item=>inZone(item.source.epochMilliseconds/1000,WEST)):[];
    const different=actual.some(t=>t.offset!=='-08:00');
    rows.push({a:a.source,b:b?.source,x:a.target,y:b?.target,minutes,
      source:line(a.source,b?.source),target:line(a.target,b?.target),
      weekend:b?weekendMinutes(a.target,b.target):0,
      local:different?line(...actual):''});
  }
  const minutes=rows.reduce((n,r)=>n+r.minutes,0);
  const weekend=rows.reduce((n,r)=>n+r.weekend,0);
  const region=reverse?(fixed?'fixed PST':'Pacific time'):'India';
  const note=shift?span(minutes)+' elapsed · '+span(weekend)+' on Saturday or Sunday in '+region+'.':
    dateOf(rows[0].a)===dateOf(rows[0].x)?'Same calendar date.':reverse?'Previous day in '+region+'.':'Next day in India.';
  return {rows,choices,note,minutes,weekend};
}
export function listText(result){
  return result.rows.map(r=>r.source+' → '+r.target+(r.local?' · Los Angeles local time '+r.local:'')).join('\n')+'\n'+result.note;
}
export function csv(result){
  const stamp=t=>t?dateOf(t)+' '+clock(t,true)+' '+label(t):'';
  return ['Origin start,Origin end,Destination start,Destination end,Elapsed minutes,Destination weekend minutes,Start UTC,End UTC',
    ...result.rows.map(({a,b,x,y,minutes,weekend})=>[stamp(a),stamp(b),stamp(x),stamp(y),b?minutes:'',b?weekend:'',a.toInstant().toString(),b?b.toInstant().toString():''].join(','))].join('\r\n')+'\r\n';
}
export function calendar(result,now=new Date()){
  if(!result.rows?.length||result.rows.some(r=>!r.b))throw new Error('Choose a shift first.');
  const utc=d=>d.toISOString().slice(0,19).replaceAll(/[-:]/g,'')+'Z';
  const events=result.rows.flatMap(({a,b})=>[
    'BEGIN:VEVENT','UID:shift-'+a.epochMilliseconds+'-'+b.epochMilliseconds+'@softwarejoe.com',
    'DTSTAMP:'+utc(now),'DTSTART:'+utc(new Date(a.epochMilliseconds)),'DTEND:'+utc(new Date(b.epochMilliseconds)),
    'SUMMARY:Pacific and India shift','END:VEVENT'
  ]);
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Software Joe//Shift planner//EN',...events,'END:VCALENDAR',''].join('\r\n');
}
