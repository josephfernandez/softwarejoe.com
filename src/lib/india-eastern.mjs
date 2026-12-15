import {clock,inZone} from './zone-converter.mjs';
import {resolveTime} from './duration-zone.mjs';
import {meetingHash} from './zone-link.mjs';

export const INDIA='Asia/Kolkata',EAST='America/New_York',FIXED='-05:00';
export const examples=['2027-03-08 7:30 PM\n2027-03-15 7:30 PM','2027-03-08 9 AM\n2027-03-15 9 AM'];
export const day=t=>t.toPlainDate().toString();
export const label=t=>t.offset==='+05:30'?'IST':t.offset==='-05:00'?'EST':'EDT';
export const stamp=t=>clock(t)+' '+label(t);
export const dateLine=t=>t.toPlainDate().toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
export const dayShift=(a,b)=>['Previous day','Same day','Next day'][1+a.toPlainDate().until(b.toPlainDate()).days];

function readSlot(raw,date){
  const m=/^(?:(\d{4}-\d\d-\d\d)[T\s]+)?(\d{1,2})(?::(\d\d))?\s*(am|pm)?\s*(ist|edt|est|et)?$/i.exec(raw);
  if(!m)return null;
  let h=Number(m[2]);
  const minute=Number(m[3]||0);
  if(minute>59||h>23||(!m[4]&&!m[3]))return null;
  if(m[4]){
    if(!h||h>12)return null;
    h=h%12+(m[4].toLowerCase()==='pm'?12:0);
  }
  return {date:m[1]||date,seconds:h*3600+minute*60,tag:m[5]?.toUpperCase()};
}

// Only an explicit EST or EDT suffix may resolve a repeated New York hour.
export function slots(text,date,reverse=false,fixed=false){
  if(text.length>3200)return {error:'Use up to 3,200 characters.'};
  const lines=text.split(/[,;\n]/).map(s=>s.trim()).filter(Boolean);
  if(!lines.length)return {error:'Enter a time like 7:30 PM or 19:30.'};
  if(lines.length>50)return {error:'Convert up to 50 times at once.'};
  const east=fixed?FIXED:EAST;
  const from=reverse?east:INDIA,to=reverse?INDIA:east;
  const rows=[];
  for(const [index,line] of lines.entries()){
    const fail=message=>({error:'Time '+(index+1)+' · '+message});
    const input=readSlot(line,date);
    if(!input)return fail('Try 9 AM, 19:30 or 2027-03-08 7:30 PM.');
    const {tag,seconds}=input;
    if(!input.date)return fail('Choose a date above or add a date to this time.');
    if(tag && (reverse?tag==='IST':tag!=='IST'))return fail('Check the time zone and conversion direction.');
    if(fixed&&tag==='ET')return fail('Choose New York for a time labeled ET.');
    const result=resolveTime(input.date,seconds,from);
    if(result.error)return fail(result.error);
    const choices=result.options.map(({instant})=>{
      const a=inZone(instant,from),b=inZone(instant,to);
      return {a,b,href:'/time-zone-converter/'+meetingHash(new Date(instant*1000),from,to)};
    }).filter(({a})=>!tag||tag==='ET'||tag===label(a));
    if(!choices.length)return fail(fixed?'EDT needs New York time on a daylight saving date.':
      'The label disagrees with New York on this date. Check the date or choose fixed EST.');
    if(choices.length>1){
      return fail('New York has this time twice. Enter '+stamp(choices[0].a)+' for '+stamp(choices[0].b)+
        ' or '+stamp(choices[1].a)+' for '+stamp(choices[1].b)+'.');
    }
    rows.push(choices[0]);
  }
  return {rows};
}

export function schedule(rows){
  return rows.map(({a,b})=>dateLine(a)+' · '+stamp(a)+' → '+dateLine(b)+' · '+stamp(b)).join('\n');
}
export function csv(rows){
  const lines=['From date,From time,From zone,To date,To time,To zone,UTC'];
  for(const {a,b} of rows)lines.push([day(a),clock(a,true),label(a),day(b),clock(b,true),label(b),a.toInstant().toString()].join(','));
  return lines.join('\r\n')+'\r\n';
}
