import {resolveTime} from './duration-zone.mjs';

export const styles = {
  both:'Full date + countdown',
  F:'Full date and time', R:'Relative time', f:'Date and time',
  t:'Time', T:'Time with seconds', d:'Short date', D:'Long date',
  s:'Short date and time', S:'Short date and time with seconds'
};
const shortDate={month:'2-digit',day:'2-digit',year:'numeric'};
const shortTime={hour:'numeric',minute:'2-digit'};
const formats={
  F:{dateStyle:'full',timeStyle:'short'}, f:{dateStyle:'long',timeStyle:'short'},
  t:{timeStyle:'short'}, T:{timeStyle:'medium'}, d:shortDate, D:{dateStyle:'long'},
  s:{...shortDate,...shortTime}, S:{...shortDate,...shortTime,second:'2-digit'}
};

export function stamp(seconds,style){
  if(!Number.isSafeInteger(seconds)||seconds<0||seconds>4102444799||!Object.hasOwn(styles,style))
    throw RangeError('Choose a moment from 1970 through 2099 UTC.');
  return style==='both'?stamp(seconds,'F')+' ('+stamp(seconds,'R')+')':'<t:'+seconds+':'+style+'>';
}

export function parseStamp(text){
  const tag=text.trim().match(/^<t:(\d{1,10})(?::([fFtTdDsSR]))?>$/);
  const pair=text.trim().match(/^<t:(\d{1,10}):F> \(<t:\1:R>\)$/);
  const number=text.trim().match(/^(\d{1,10})$/);
  if(!tag&&!number&&!pair)return null;
  const seconds=Number((tag||pair||number)[1]);
  return seconds<=4102444799?{seconds,style:pair?'both':tag?.[2]||'f'}:null;
}

export function localOptions(date,clock,zone){
  const match=clock.match(/^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/);
  if(!match)return {error:'Enter a time with hours and minutes.'};
  return resolveTime(date,3600*Number(match[1])+60*Number(match[2])+Number(match[3]||0),zone);
}

function relative(delta){
  if(Math.abs(delta)<5)return 'now';
  const [unit,size]=[['year',31536000],['month',2592000],['day',86400],['hour',3600],['minute',60],['second',1]]
    .find(([,size])=>Math.abs(delta)>=size);
  return new Intl.RelativeTimeFormat('en-US').format(Math.sign(delta)*Math.round(Math.abs(delta)/size),unit);
}
export function preview(seconds,style,zone,now){
  if(style==='R')return relative(seconds-now);
  if(style==='both')return preview(seconds,'F',zone,now)+' ('+relative(seconds-now)+')';
  return new Intl.DateTimeFormat('en-US',{...formats[style],timeZone:zone}).format(seconds*1000);
}
