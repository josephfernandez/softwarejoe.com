import {holidays} from './calendar.mjs';

const day=86400000;
const iso=ms=>new Date(ms).toISOString().slice(0,10);
function valid(date){
  return /^\d{4}-\d\d-\d\d$/.test(date)&&date>='1900-01-01'&&date<='2200-12-31'&&
    Number.isFinite(Date.parse(date))&&iso(Date.parse(date))===date;
}

// Calendar dates are UTC midnight labels. No local clock transition changes a count.
export function betweenDates(start,end,include=false,federal=false){
  if(!valid(start)||!valid(end))return {error:'Choose two valid dates from 1900 through 2200.'};
  const [first,last]=start>end?[end,start]:[start,end];
  const from=Date.parse(first)+Number(!include)*day;
  const days=(Date.parse(last)-from)/day+1;
  const weeks=Math.floor(days/7),extra=days%7;
  const weekend=t=>[0,6].includes(new Date(t).getUTCDay());
  let weekends=weeks*2;
  for(let i=0;i<extra;i++)if(weekend(from+i*day))weekends++;
  const covered=!federal||!days||(from>=Date.parse('2026-01-01')&&last<='2028-12-31');
  const closed=federal&&covered?Object.keys(holidays).filter(d=>Date.parse(d)>=from&&d<=last&&!weekend(Date.parse(d))).sort():[];
  const business=covered?days-weekends-closed.length:null;
  const rows=[];
  if(days<=93){
    for(let i=0;i<days;i++){
      const t=from+i*day,date=iso(t);
      const kind=weekend(t)?'weekend':closed.includes(date)?'holiday':'weekday';
      rows.push({date,kind,reason:kind==='holiday'?holidays[date]:kind});
    }
  }
  return {days,weeks,extra,weekends,closed,business,rows,first,last,include,federal,
    hash:'#between='+[start,end,Number(include),Number(federal)].join(',')};
}

export function rangeLink(hash){
  const match=/^#between=(\d{4}-\d\d-\d\d),(\d{4}-\d\d-\d\d),([01]),([01])$/.exec(hash);
  if(!match||!valid(match[1])||!valid(match[2]))return null;
  return {start:match[1],end:match[2],include:match[3]==='1',federal:match[4]==='1'};
}
