// Each row starts on the Pacific date. US cities must both be on standard
// time or both on daylight time. Use the dated converter for clock changes.
const stamp=minutes=>{
  const hour=Math.floor(minutes/60)%24;
  const time=(hour%12||12)+(minutes%60?':30':'')+(hour<12?' AM':' PM');
  return {time,next:minutes>=1440};
};
export const pacificIndia=Array.from({length:24},(_,h)=>[0,180,810,750].map(delta=>stamp(60*h+delta)));
