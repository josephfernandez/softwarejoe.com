import {calculate} from './time-sum.mjs';

// Preserve the user's expression until a field changes. Explicit units make
// edited rows unambiguous even if the list was in minutes:seconds mode.
export function readRows(rows) {
  const lines=rows.map(({negative,parts},i)=>{
    const fields=parts.map(value=>value.trim());
    if(fields.every(v=>!v))return '';
    const bad=fields.findIndex(v=>v&&!/^\d{1,6}$/.test(v));
    if(bad!==-1){
      const unit=['hours','minutes','seconds'][bad];
      throw Object.assign(Error('Row '+(i+1)+'. Enter up to six digits for '+unit+'.'),{index:i,field:bad});
    }
    const amount=fields.map((v,j)=>v?Number(v)+'hms'[j]:'').filter(Boolean).join(' ');
    return (negative?'− ':'')+amount;
  });
  const text=lines.join('\n');
  try {
    return {text,calculation:calculate(text)};
  }catch(e){
    e.message=e.message.replace(/^Line /,'Row ');
    throw e;
  }
}

export function splitChange(change) {
  const n=Math.abs(change);
  const fields=[Math.floor(n/3600),Math.floor(n/60)%60,n%60];
  return {negative:change<0,parts:fields.map((v,i)=>v||(!n&&i===1)?String(v):'')};
}
