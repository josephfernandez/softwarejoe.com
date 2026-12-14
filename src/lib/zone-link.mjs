// Shared links preserve the instant, including which occurrence of a folded
// minute was chosen. Neither the About page nor the URL needs the polyfill.
export function meetingHash(instant,from,to,military=false,others=[]){
  const params=new URLSearchParams({at:instant.toISOString(),from,to});
  if(others.length)params.set('also',others.join(','));
  if(military)params.set('format','24');
  return '#'+params;
}

export function readMeeting(hash){
  if(!hash.startsWith('#at='))return null;
  if(hash.length>600)return {invalid:true};
  const params=new URLSearchParams(hash.slice(1));
  const at=params.get('at'),from=params.get('from'),to=params.get('to');
  if(params.size!==new Set(params.keys()).size||[...params.keys()].some(k=>!['at','from','to','format','also'].includes(k)))return {invalid:true};
  const instant=new Date(at);
  if(!Number.isFinite(instant.valueOf())||instant.toISOString()!==at||instant.getUTCMilliseconds()!==0||
     !from||!to||params.has('format')&&params.get('format')!=='24')return {invalid:true};
  const others=params.has('also')?params.get('also').split(','):[];
  if(others.length>4||new Set(others).size!==others.length||
     others.some(item=>!item||item===from||item===to))return {invalid:true};
  return {seconds:instant.getTime()/1000,from,to,military:params.get('format')==='24',...(others.length?{others}:{})};
}
