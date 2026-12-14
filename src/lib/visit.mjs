import {shift,clock,decimal} from './time.mjs';
import {price} from './pricing.mjs';

// A fictional shelf installation. Only whole quarter-hour examples can travel
// between tools. No values from a personal time card or estimate are read.
export function visit(minutes){
  if(!Number.isInteger(minutes)||minutes<180||minutes>360||minutes%15)throw RangeError('Choose a sample visit.');
  const end=clock(540+minutes);
  const hours=decimal(shift('09:00',end,'0').minutes);
  const job={hours,rate:'40',materials:'120',other:'0'};
  const quote=price({mode:'sale',value:'360',job});
  const [hour,minute]=end.split(':');
  const finish=(Number(hour)>12?Number(hour)-12:12)+':'+minute+' PM';
  return {finish,hours,...quote,hash:minutes===180?'#shelves':'#visit-'+minutes};
}

export function sampleFor(hash){
  if(hash==='#shelves')return visit(180);
  const match=/^#visit-([1-3]\d{2})$/.exec(hash);
  if(!match)return;
  const minutes=Number(match[1]);
  if(minutes>180&&minutes<=360&&minutes%15===0)return visit(minutes);
}
