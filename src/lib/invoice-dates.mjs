import {addCalendarDays,allDayFile} from './date-offset.mjs';

export const terms=[7,10,14,15,30,45,60,90];

// From the chosen issue date, never from the device clock or the previous due date.
export function invoiceDate(issued,term){
  if(!terms.some(n=>String(n)===String(term)))return null;
  return addCalendarDays(issued,term).date||null;
}

export function fromDateLink(hash){
  const match=/^#net=(\d{4}-\d\d-\d\d),(\d{1,2})$/.exec(hash);
  return match&&invoiceDate(match[1],match[2])?{issued:match[1],term:match[2]}:null;
}

export function invoiceEvent(due,now=new Date()){
  if(!/^[1-9]\d{3}-\d\d-\d\d$/.test(due)||due==='9999-12-31')return null;
  const date=new Date(due+'T00:00:00Z');
  if(!Number.isFinite(date.valueOf())||date.toISOString().slice(0,10)!==due)return null;
  return allDayFile(due,'invoice-'+crypto.randomUUID(),'Invoice due',
    'Check payment status. No payment has been scheduled.',now);
}
