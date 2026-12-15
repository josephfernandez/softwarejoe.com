export const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
export const dayNames=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export function countMonth(year,month,shift=8,changes=new Map(),week=new Set([0,1,2,3,4])) {
  if(!Number.isInteger(year)||year<2000||year>2399||!Number.isInteger(month)||month<1||month>12)
    throw new RangeError('Choose a month from 2000 to 2399.');
  if(!Number.isInteger(shift*4)||shift<0.25||shift>24)
    throw new RangeError('Use 0.25 to 24 hours in quarter-hour steps.');
  const days=new Date(Date.UTC(year,month,0)).getUTCDate();
  const first=(new Date(Date.UTC(year,month-1,1)).getUTCDay()+6)%7;
  const dates=Array.from({length:days},(_,i)=>{
    const weekday=(first+i)%7;
    return {day:i+1,weekday,working:changes.get(i+1)??week.has(weekday)};
  });
  const workdays=dates.filter(d=>d.working).length;
  return {days,first,dates,workdays,hours:workdays*shift,calendar:days*24};
}
// Local dates decide which month the visitor means. Counting still uses whole dates.
export function localMonth(now=new Date()){
  const year=now.getFullYear();
  return year>=2000&&year<=2399?{year,month:now.getMonth()+1,day:now.getDate()}:null;
}
export function remaining(plan,day,shift){
  if(!Number.isInteger(day)||day<1||day>plan.days)throw new RangeError('Choose a date in the selected month.');
  const workdays=plan.dates.filter(d=>d.day>day&&d.working).length;
  return {workdays,hours:workdays*shift};
}
export function monthlyTotals(year,shift,edits,week){
  return months.map((name,i)=>{
    const month=i+1;
    const {calendar,workdays,hours}=countMonth(year,month,shift,edits.get(year+'-'+month),week);
    return {name,calendar,workdays,hours};
  });
}
export function totalsCSV(year,rows){
  return ['Year,Month,Calendar hours,Workdays,Work hours',
    ...rows.map(r=>[year,r.name,r.calendar,r.workdays,r.hours].join(','))
  ].join('\r\n')+'\r\n';
}
export function scheduleCSV(year,month,shift,changes,week) {
  const plan=countMonth(year,month,shift,changes,week);
  const pad=n=>String(n).padStart(2,'0');
  return ['Date,Day,Work hours', ...plan.dates.map(d=>
    [year+'-'+pad(month)+'-'+pad(d.day),dayNames[d.weekday],d.working?shift:0].join(',')
  )].join('\r\n')+'\r\n';
}
