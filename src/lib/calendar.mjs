// Observed dates, grouped by calendar year. Source includes the 2028 schedule:
// https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/
const names = ["New Year’s Day","Martin Luther King Jr. Day","Washington’s Birthday","Memorial Day","Juneteenth","Independence Day","Labor Day","Columbus Day","Veterans Day","Thanksgiving","Christmas"];
const schedules = {
  2026: '01-01 01-19 02-16 05-25 06-19 07-03 09-07 10-12 11-11 11-26 12-25',
  2027: '01-01 01-18 02-15 05-31 06-18 07-05 09-06 10-11 11-11 11-25 12-24',
  2028: '12-31 01-17 02-21 05-29 06-19 07-04 09-04 10-09 11-10 11-23 12-25'
};
export const holidays = Object.fromEntries(Object.entries(schedules).flatMap(([year,dates]) =>
  dates.split(' ').map((md,i) => year==='2028' && i===0
    ? ['2027-12-31','New Year’s Day 2028'] : [year+'-'+md,names[i]])));
const day=86400000;
const iso=t=>new Date(t).toISOString().slice(0,10);
const read=s=>{
  if(!/^\d{4}-\d\d-\d\d$/.test(s)||s<'1900-01-01'||s>'2200-12-31') return NaN;
  const t=Date.parse(s+'T00:00:00Z');
  return Number.isFinite(t)&&iso(t)===s?t:NaN;
};
export const standard=[1,2,3,4,5];
// Use local calendar fields for today. Compute the final date in UTC so DST
// cannot move a period boundary to the previous evening.
export function remainingRange(period,now=new Date()){
  const year=now.getFullYear(),month=now.getMonth();
  const start=iso(Date.UTC(year,month,now.getDate()));
  const end=iso(Date.UTC(year,period==='month'?month+1:12,0));
  return {start,end};
}
export function calendar({start,end,offset,include=true,includeEnd=true,week=standard,federal=false,closures=[],hours='8'}){
  const first=read(start);
  const count=offset===undefined;
  const last=count?read(end):null;
  if(!Number.isFinite(first)||(count&&!Number.isFinite(last)))return {error:'Choose valid dates from 1900 through 2200.'};
  if(count&&last<first)return {error:'End the period on or after the start date.'};
  if(count&&(last-first)/day>=3660)return {error:'Choose a date range of up to 3,660 days.'};
  if(!count&&(!/^-?\d{1,4}$/.test(offset)||Math.abs(+offset)>1000||+offset===0))return {error:'Enter 1 to 1,000 business days. Use a minus sign to count back.'};
  if(!week.some(n=>Number.isInteger(n)&&n>=0&&n<7))return {error:'Select at least one working day.'};
  if(!/^\d{1,2}(\.\d{1,2})?$/.test(hours)||+hours<=0||+hours>24)return {error:'Use more than 0 and up to 24 hours per day.'};
  if(closures.some(s=>!Number.isFinite(read(s))))return {error:'Enter each extra closure as YYYY-MM-DD, such as 2027-07-06.'};
  const off=new Set(closures);
  const direction=!count&&+offset<0?-1:1;
  const rows=[];
  const months=new Map();
  const hundredths=Math.round(Number(hours)*100);
  let total=0, excluded=0;
  let t=first+((count&&include)?0:direction*day);
  if(federal && (start<'2026-01-01'||start>'2028-12-31'))return {error:'The US holiday option covers 2026–2028. Switch it off for other years.'};
  while(count?(includeEnd?t<=last:t<last):total<Math.abs(+offset)){
    const date=iso(t);
    if(date<'1900-01-01'||date>'2200-12-31')return {error:'The result falls outside 1900–2200.'};
    if(federal&&(date<'2026-01-01'||date>'2028-12-31'))return {error:'The US holiday option covers 2026–2028. Switch it off for other years.'};
    const scheduled=week.includes(new Date(t).getUTCDay());
    const reason=(federal&&holidays[date])||(off.has(date)?'Extra closure':'');
    const works=scheduled&&!reason;
    const month=date.slice(0,7);
    if(!months.has(month))months.set(month,{month,scheduled:0,excluded:0,days:0});
    const entry=months.get(month);
    if(scheduled)entry.scheduled++;
    if(works){total++;entry.days++}
    if(scheduled&&reason){excluded++;entry.excluded++}
    rows.push({date,status:reason||(!scheduled?'Off schedule':'Working day'),hours:works?hundredths/100:0});
    t+=direction*day;
  }
  return {rows,months:[...months.values()].map(r=>({...r,hours:r.days*hundredths/100})),
    total,hours:total*hundredths/100,excluded,finish:rows.at(-1)?.date};
}

export function annual(year) {
  return calendar({start:year+'-01-01',end:year+'-12-31',federal:true});
}
