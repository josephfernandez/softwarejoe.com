import {calendar,holidays} from './calendar.mjs';

export const years=[2026,2027,2028];
export const names=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
export const months='January February March April May June July August September October November December'.split(' ');
export const schedules=[
  {name:'Mon–Fri · 8 hours',days:[1,2,3,4,5],hours:8},
  {name:'Mon–Thu · 10 hours',days:[1,2,3,4],hours:10},
  {name:'Tue–Fri · 10 hours',days:[2,3,4,5],hours:10},
  {name:'Mon–Fri · 7½ hours',days:[1,2,3,4,5],hours:7.5}
];

// Each day gets one deduction at most. Keep selections separate from
// deductions so a change of workweek never deletes a person's plan.
export function workYear({year,days=schedules[0].days,hours=8,closed=new Set(Object.keys(holidays)),leave=new Map()}){
  if(!years.includes(year))throw new RangeError('Choose a supported year.');
  const raw=calendar({start:year+'-01-01',end:year+'-12-31',week:days,hours:String(hours)});
  if(raw.error)return {error:raw.error};
  if(!Number.isInteger(Number(hours)*2))return {error:'Use whole or half hours for the length of a shift.'};
  const summaries=months.map(name=>({name,days:0,hours:0,rows:[]}));
  let holidayCount=0, leaveHours=0, overlaps=0, working=0;
  for(const {date,hours:shift} of raw.rows){
    const name=holidays[date];
    const holiday=!!name&&closed.has(date);
    const weekday=(new Date(date+'T00:00:00Z').getUTCDay()+6)%7;
    const month=summaries[Number(date.slice(5,7))-1];
    const vacation=leave.get(date)||0;
    if(holiday&&shift)holidayCount++;
    if(vacation&&(!shift||holiday))overlaps++;
    const pto=holiday?0:vacation*shift;
    const work=holiday?0:shift-pto;
    if(work){month.days++;working++}
    month.hours+=work;
    leaveHours+=pto;
    const status=!shift?'Off schedule':holiday?'Holiday':pto?(work?'Half day off':'Day off'):'Work';
    month.rows.push({date,weekday,status,work,pto,shift,name:name||''});
  }
  return {year,scheduled:raw.total,scheduledHours:raw.hours,working,holidayCount,
    hours:raw.hours-holidayCount*Number(hours)-leaveHours,leaveHours,overlaps,months:summaries};
}

// One occurrence on each day with enough time, even after partial leave.
// Accumulate whole minutes before formatting so small daily amounts stay exact.
export function byMonth(plan,minutes){
  if(!Number.isInteger(minutes)||minutes<1||minutes>1440)throw new RangeError('Use 1 to 1,440 whole minutes.');
  const rows=plan.months.map(m=>{
    const count=m.rows.filter(r=>r.work*60>=minutes).length;
    return {name:m.name,days:m.days,hours:m.hours,count,total:count*minutes};
  });
  const count=rows.reduce((a,b)=>a+b.count,0);
  return {rows,count,total:count*minutes,skipped:plan.working-count};
}
export function durationLabel(minutes){
  const h=Math.floor(minutes/60),m=minutes%60;
  return [h?h.toLocaleString('en-US')+'h':'',m||!h?m+'m':''].filter(Boolean).join(' ');
}
export function monthCSV(plan,minutes){
  return ['Month,Workdays,Work hours,Minutes per task,Task days,Total task minutes',
    ...byMonth(plan,minutes).rows.map((r,i)=>[plan.year+'-'+String(i+1).padStart(2,'0'),r.days,r.hours,minutes,r.count,r.total].join(','))
  ].join('\r\n');
}

export function yearCSV(plan){
  return ['Date,Day,Status,Scheduled hours,Holiday hours,Time off hours,Work hours,US observance',
    ...plan.months.flatMap(m=>m.rows.map(r=>[r.date,names[r.weekday],r.status,r.shift,r.shift-r.pto-r.work,r.pto,r.work,r.name].join(',')))
  ].join('\r\n');
}
