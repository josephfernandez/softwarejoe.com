// Keep all arithmetic in whole seconds. Only round the displayed decimal hours.
const pad=n=>String(n).padStart(2,'0');
export function duration(seconds) {
  const n=Math.abs(seconds);
  return (seconds<0?'−':'')+Math.floor(n/3600)+':'+pad(Math.floor(n/60)%60)+':'+pad(n%60);
}
export function clock(seconds) {
  const days=Math.floor(seconds/86400);
  const local=seconds-days*86400;
  const hour=Math.floor(local/3600);
  const day=days===0?'':days===1?' · next day':days===-1?' · previous day':
    ' · '+Math.abs(days)+' days '+(days<0?'earlier':'later');
  return (hour%12||12)+':'+pad(Math.floor(local/60)%60)+(local%60?':'+pad(local%60):'')+
    (hour<12?' AM':' PM')+day;
}
export function decimal(seconds) {
  const value=(Math.abs(seconds)/3600).toFixed(4);
  return (seconds<0?'−':'')+String(Number(value));
}
function readAmount(raw,clips) {
  const text=raw.trim().toLowerCase();
  let match=text.match(/^(\d{1,6}):(\d\d)(?::(\d\d))?$/);
  if(match){
    const [,a,b,c]=match;
    if(+b>=60 || +c>=60)throw Error('Use 00–59 after a colon. For 90 minutes, type 90m.');
    return clips && c===undefined ? +a*60 + +b : +a*3600 + +b*60 + +(c||0);
  }
  if(/^\d{1,6}$/.test(text))return +text*60;
  match=text.match(/^(\d{1,6})\.(\d{1,4})\s*(h|hr|hrs|hours?|m|min|mins|minutes?)$/);
  if(match){
    const [,a,b,u]=match;
    const scale=u[0]==='h'?3600:60;
    const part=Number(b)*scale/10**b.length;
    if(!Number.isInteger(part))throw Error('Use a duration that ends on a whole second.');
    return Number(a)*scale+part;
  }
  match=text.match(/^(?:(\d{1,6})\s*(?:h|hr|hrs|hours?)\s*)?(?:(\d{1,6})\s*(?:m|min|mins|minutes?)\s*)?(?:(\d{1,6})\s*(?:s|sec|secs|seconds?))?$/);
  if(text && match)return +(match[1]||0)*3600 + +(match[2]||0)*60 + +(match[3]||0);
  throw Error('Try 1:30, 1h 30m or 1.5h. Use + between durations.');
}
export function calculate(input,clips=false) {
  if(input.length>12000)throw Error('Use at most 12,000 characters.');
  const rows=[];
  let total=0;
  const lines=input.replace(/\r\n?/g,'\n').replace(/−/g,'-').split('\n');
  for (const [index,line] of lines.entries()) {
    if(!line.trim())continue;
    const parts=line.trim().split(/([+-])/);
    let sign=1;
    for(let i=0;i<parts.length;i++){
      if(i%2){sign=parts[i]==='-'?-1:1;continue}
      const term=parts[i].trim();
      if(!i&&!term)continue;
      try {
        if(!term)throw Error('Enter a duration after each sign.');
        const factors=term.split(/\s*[x×*]\s*/i);
        if(factors.length>2 || (factors.length===2&&!/^[1-9]\d{0,2}$/.test(factors[1])))
          throw Error('Use a whole count after ×, like 25m × 3.');
        const count=Number(factors[1]||1);
        if(rows.length+count>200)throw Error('Use up to 200 durations, counting repeats.');
        const change=sign*readAmount(factors[0],clips);
        for(let repeat=0;repeat<count;repeat++){
          if(Math.abs(change)>3600*999999 || Math.abs(total+change)>3600*999999)
            throw Error('Keep each change and running total within 999,999 hours.');
          total+=change;
          rows.push({change,total});
        }
      }catch(error){throw Error('Line '+(index+1)+'. '+error.message)}
    }
  }
  return {rows,total};
}
export const samples={
  work:['1:45 + 0:50 - 15m',false,''],
  clips:['0:47\n2:18\n1:05\n- 8s',true,''],
  late:['45m × 3 + 10m',false,'22:15']
};
