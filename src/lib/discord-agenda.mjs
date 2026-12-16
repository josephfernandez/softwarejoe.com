import {parseStamp} from './discord-time.mjs';

// A full date and its countdown can refer to the same instant. Sort by
// instant, independent of where a host placed each tag in the announcement.
export function readAgenda(message){
  if(message.length>4000)return {error:'Use up to 4,000 characters. Paste one message at a time.'};
  const tags=[];
  const matcher=/<t:/gi;
  for(const token of message.matchAll(matcher)){
    const start=token.index;
    const raw=message.slice(start).match(/^<t:\d{1,10}(?::[a-zA-Z])?>/)?.[0];
    const item=raw&&parseStamp(raw);
    if(!item){
      const line=message.slice(0,start).split('\n').length;
      return {error:'Check line '+line+'. Use a full tag like <t:1804980600:F> with Unix seconds.'};
    }
    tags.push({start,end:start+raw.length,seconds:item.seconds,raw});
  }
  if(!tags.length)return {error:'Paste the original message with <t:…> codes. A displayed time alone has no timestamp.'};
  const times=[...new Set(tags.map(t=>t.seconds))].sort((a,b)=>a-b);
  return {message,tags,times};
}

export function moveAgenda(agenda,from,minutes){
  if(agenda.error)return agenda;
  const {message,tags,times}=agenda;
  if(!times.includes(from))return {error:'Choose the first time to move.'};
  if(!Number.isInteger(minutes)||Math.abs(minutes)>10080)
    return {error:'Enter whole minutes up to 7 days (10,080 minutes) in either direction.'};
  const moved=times.map(t=>t<from?t:t+minutes*60);
  if(moved.some(n=>n<0||n>4102444799))return {error:'Keep every time within 1970–2099 UTC.'};
  if(moved.some((n,i)=>i>0&&n<=moved[i-1]))
    return {error:'That would move a time to or before an earlier event. Choose fewer minutes or move more of the schedule.'};
  let result='',cursor=0;
  for(const {start,end,seconds,raw} of tags){
    result+=message.slice(cursor,start);
    result+=seconds<from||!minutes?raw:raw.replace(/\d+/,String(seconds+minutes*60));
    cursor=end;
  }
  result+=message.slice(cursor);
  if(result.length>4000)return {error:'The updated message exceeds 4,000 characters. Split the original into two parts.'};
  return {text:result,moved};
}
