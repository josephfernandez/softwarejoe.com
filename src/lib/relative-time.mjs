// Keep a relative request in the URL, never a visitor's clock reading or location.
export function readOffset(hash){
  const match=/^#now=(-?[1-9]\d{0,4})$/.exec(hash);
  if(match&&Math.abs(Number(match[1]))<=60000)return Number(match[1]);
}

export function timeQuestion(text){
  const query=text.trim().toLowerCase().replace(/\s+/g,' ').replace(/\?$/,'')
    .replace(/^what time (?:is it|will it be|was it) /,'');
  const future=query.startsWith('in ');
  const amount=future?query.slice(3):query.replace(/ (?:from now|ago)$/,'');
  if(!future&&query===amount)return;
  const hours=/^([1-9]\d{0,2}|1000|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s*(?:hours?|hrs?|h)(?:(?: and |\s*)([1-9]\d?)\s*(?:minutes?|mins?|m))?$/.exec(amount);
  const minutes=/^([1-9]\d{0,4})\s*(?:minutes?|mins?|m)$/.exec(amount);
  if(!hours&&!minutes)return;
  const h=hours?(Number(hours[1])||'one two three four five six seven eight nine ten eleven twelve'.split(' ').indexOf(hours[1])+1):0;
  const total=h*60+Number(hours?.[2]||minutes?.[1]||0);
  if(total<=60000)return query.endsWith(' ago')?-total:total;
}

export function offsetTitle(minutes){
  const h=Math.floor(Math.abs(minutes)/60),m=Math.abs(minutes)%60;
  const parts=[h&&h+(h===1?' hour':' hours'),m&&m+(m===1?' minute':' minutes')];
  return parts.filter(Boolean).join(' ')+(minutes<0?' ago':' from now');
}

// Anchor once when the user chooses Now. Add elapsed seconds on the instant
// timeline, then format locally so skipped and repeated hours stay distinct.
export function localTimeline(instant,zone){
  const format=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'short',
    day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'});
  return seconds=>format.format(instant+seconds*1000).replace(/[\u00a0\u202f]/g,' ');
}
