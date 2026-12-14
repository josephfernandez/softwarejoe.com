import {importCard} from './time-card-file.mjs';
import {shift} from './time.mjs';

// Read the clock entries again, ignoring exported totals and employee pay settings.
export function workDays(text){
  const card=importCard(text);
  if(card.error)throw new Error(card.error);
  return card.rows.flatMap((row,i)=>{
    const {minutes}=shift(...row);
    const date=new Date(Date.parse(card.start+'T00:00Z')+i*86400000).toISOString().slice(0,10);
    return minutes?[{date,minutes}]:[];
  });
}

export function duration(minutes){
  return Math.floor(minutes/60)+' h '+minutes%60+' min';
}

export function labor({hours='',minutes='',exclude='',rate='',service=''}){
  const whole=value=>/^\d{0,6}$/.test(value.trim());
  if(!whole(hours)||!whole(minutes)||!whole(exclude))return {error:'Use whole, nonnegative hours and minutes.'};
  const worked=Number(hours)*60+Number(minutes);
  const billed=worked-Number(exclude);
  if(!worked)return {error:'Enter time or choose shifts to bill.'};
  if(billed<=0)return {error:'Leave at least one minute to bill.'};
  if(worked>599999)return {error:'Use up to 9,999 hours and 59 minutes.'};
  const label=service.trim()||'Labor';
  if(label.length>85)return {error:'Use a service name up to 85 characters.'};
  const cents=Math.round(Number(rate)*100);
  if(!/^(?:\d{1,6}(?:\.\d{0,2})?|\.\d{1,2})$/.test(rate.trim())||!cents)
    return {error:'Enter a client rate from $0.01 to $999,999.99.'};
  const charge=Math.round(billed*cents/60);
  if(!charge)return {error:'This charge rounds to zero. Check your time and rate.'};
  if(charge>99999999)return {error:'Use separate items for charges over $999,999.99.'};
  const description=label+' · '+duration(billed)+' at $'+(cents/100).toFixed(2)+'/hr';
  return {worked,billed,charge,line:[description,'1',(charge/100).toFixed(2),'charge']};
}
