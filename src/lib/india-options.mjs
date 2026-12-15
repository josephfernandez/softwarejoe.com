import {INDIA,EAST,FIXED,day,stamp,slots,schedule} from './india-eastern.mjs';
import {inZone} from './zone-converter.mjs';

// Share only the distinct instants in the order entered and which clocks to read.
// An integer UTC minute keeps the two readings of 1:30 AM distinct.
export function optionsHash(rows,reverse,fixed){
  if(rows.length<1||rows.length>50)throw new RangeError('Check the number of times.');
  const minutes=new Set(rows.map(({a})=>a.epochMilliseconds/60000));
  return '#times='+Number(reverse)+Number(fixed)+'.'+[...minutes].join('.');
}
export function readOptions(hash){
  if(hash==='#repeat'){
    const {rows}=slots('1:30 AM EDT, 1:30 AM EST','2027-11-07',true);
    return {rows,reverse:true,fixed:false,example:true};
  }
  const invalid={error:'This link has missing or invalid times. Ask for a fresh link or enter the times below.'};
  if(hash==='#times')return invalid;
  if(!hash.startsWith('#times='))return null;
  if(hash.length>560)return invalid;
  const [code,...values]=hash.slice(7).split('.');
  if(!/^[01]{2}$/.test(code)||!values.length||values.length>50||new Set(values).size!==values.length)return invalid;
  const reverse=code[0]==='1',fixed=code[1]==='1';
  const east=fixed?FIXED:EAST;
  const rows=[];
  for(const value of values){
    if(!/^(?:0|-?[1-9]\d{0,7})$/.test(value))return invalid;
    const seconds=Number(value)*60;
    const a=inZone(seconds,reverse?east:INDIA);
    if(a.year<1970||a.year>2099)return invalid;
    rows.push({a,b:inZone(seconds,reverse?INDIA:east)});
  }
  return {rows,reverse,fixed,example:false};
}
export const editable=rows=>rows.map(({a})=>day(a)+' '+stamp(a)).join('\n');
export function reply(rows){
  if(!rows.length)return '';
  return (rows.length===1?'This time works for me.':'These times work for me.')+'\n'+schedule(rows);
}
