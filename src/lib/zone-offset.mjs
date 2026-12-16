// Never infer a city or its daylight saving rules from a numerical offset.
// Return null for a place query. An invalid offset must not select a nearby match.
export function offsetSearch(input){
  const text=input.trim().toUpperCase().replaceAll('−','-');
  if(text==='GMT'||text==='UTC')return {id:'UTC'};
  if(!/^(?:(?:UTC|GMT)\s*)?[+-]/.test(text))return null;
  const match=/^(?:(?:UTC|GMT)\s*)?([+-])\s*(\d{1,2})(?::?(\d{2})|\.(00?|25|50?|75))?$/.exec(text);
  if(!match)return {error:'Try UTC+5:30, GMT−4 or +0545.'};
  const [,sign,h,mm,decimal]=match;
  const m=decimal?Number('0.'+decimal)*60:Number(mm||0);
  const minutes=Number(h)*60+m;
  if(m>=60||minutes>(sign==='-'?720:840))
    return {error:'Use UTC−12:00 to UTC+14:00, with minutes from 00 to 59.'};
  return {id:minutes?sign+h.padStart(2,'0')+':'+String(m).padStart(2,'0'):'UTC'};
}

// Shared meetings accept only the exact IDs the picker writes.
export function isOffset(id){
  return typeof id==='string'&&/^[+-]\d\d:\d\d$/.test(id)&&offsetSearch(id).id===id;
}
