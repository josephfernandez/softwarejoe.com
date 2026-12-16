import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {workYear,yearCSV,years,schedules,byMonth,monthCSV,durationLabel} from '../src/lib/work-year.mjs';
import {longestBreak,breakCalendar} from '../src/lib/pto.mjs';
import {holidays} from '../src/lib/calendar.mjs';
const leave=new Map(['27','28','29','30','31'].map(d=>['2027-12-'+d,1]));
leave.set('2027-12-23',.5);
const p=workYear({year:2027,leave});
assert.deepEqual([p.working,p.hours,p.overlaps,p.leaveHours,p.months[11].hours,p.months[11].days],[245,1956,1,36,132,17]);
assert.equal(workYear({year:2027,...schedules[1]}).hours,2000);
assert.equal(workYear({year:2027,...schedules[2]}).hours,2030);
assert.equal(workYear({year:2027,...schedules[3]}).hours,1867.5);
assert.equal(workYear({year:2028}).hours,2000);
assert(workYear({year:2026,days:[]}).error);
for(const hours of ['',0,25,7.2,-1])assert(workYear({year:2026,hours}).error);
const batches=workYear({year:2027,days:[1,3,5]});
assert.deepEqual([batches.scheduled,batches.holidayCount,batches.working],[157,10,147]);
assert.equal(durationLabel(byMonth(batches,20).total),'49h');
assert.equal(durationLabel(byMonth(workYear({year:2027}),20).total),'83h');
assert.equal(byMonth(p,240).skipped,0);
assert.equal(byMonth(p,241).skipped,1);
assert.equal(byMonth(p,481).count,0);
assert.equal(durationLabel(0),'0m');
for(const bad of [0,1.5,1441,NaN,Infinity])assert.throws(()=>byMonth(batches,bad),RangeError);
const rows=yearCSV(p).split('\r\n');
assert.equal(rows.length,366);
assert.match(rows.at(-1),/2027-12-31,Fri,Holiday,8,8,0,0,New Year/);
assert.equal(yearCSV(workYear({year:2028})).split('\r\n').length,367);
for(const year of years){
  for(let mask=1;mask<128;mask++){
    const days=Array.from({length:7},(_,i)=>i).filter(d=>mask&(1<<d));
    const vacation=new Map();
    let expected=0,worked=0;
    const full=Array(12).fill(0);
    for(let t=Date.UTC(year,0,1);t<Date.UTC(year+1,0,1);t+=86400000){
      const d=new Date(t),key=d.toISOString().slice(0,10),n=d.getUTCDate();
      const fraction=n%5===0?1:n%3===0?.5:0;
      if(fraction)vacation.set(key,fraction);
      if(!days.includes(d.getUTCDay())||holidays[key])continue;
      expected+=7.5*(1-fraction);
      if(fraction<1)worked++;
      if(!fraction)full[d.getUTCMonth()]++;
    }
    const result=workYear({year,days,hours:7.5,leave:vacation});
    const summary=byMonth(result,226);
    assert.deepEqual(summary.rows.map(r=>r.count),full);
    const monthly=monthCSV(result,226).split('\r\n').slice(1).map(line=>line.split(','));
    assert.deepEqual(monthly.map(r=>Number(r[5])),full.map(count=>count*226));
    assert.equal(monthly.reduce((sum,r)=>sum+Number(r[2]),0),expected);
    assert.equal(monthly.reduce((sum,r)=>sum+Number(r[1]),0),worked);
    assert.equal(result.hours,expected);
    assert.equal(result.working,worked);
    assert.equal(result.months.reduce((s,m)=>s+m.hours,0),expected);
    assert.equal(result.months.reduce((s,m)=>s+m.days,0),worked);
  }
}
const annual=workYear({year:2027});
for(const [index,start,end,days,used] of [
  [0,'2027-12-24','2028-01-02',10,32],
  [1,'2027-12-01','2027-12-06',6,30],
  [2,'2027-12-24','2028-01-03',11,30]
]){
  const result=longestBreak(workYear({year:2027,...schedules[index]}),32,12);
  assert.deepEqual([result.start,result.end,result.length,result.hours],[start,end,days,used]);
  assert.equal(result.requests.reduce((n,r)=>n+r.work,0),used);
}
const half=workYear({year:2027,leave:new Map([['2027-12-27',.5]])});
const picked=longestBreak(half,28);
assert.equal(picked.length,10);
assert.equal(picked.requests[0].work,4);
assert.match(breakCalendar(picked),/DTSTART;VALUE=DATE:20271224\r\nDTEND;VALUE=DATE:20280103\r\n/);
assert.equal(longestBreak(annual,0).hours,0);
assert.equal(longestBreak(workYear({year:2027,days:[0,1,2,3,4,5,6],closed:new Set()}),0,0,new Set()),null);
for(const invalid of [-1,NaN,240.25,.1])assert.throws(()=>longestBreak(annual,invalid),RangeError);
const path='/blog/how-many-business-days-in-a-year/';
assert(readFileSync('dist/blog/how-to-use-ai-in-your-business/index.html','utf8').includes(path+'?plan=batches#work-by-month'));
assert(readFileSync('dist/blog/how-many-hours-in-a-month/index.html','utf8').includes(path+'#work-by-month'));
const updated=readFileSync('src/content/blog/how-many-business-days-in-a-year.md','utf8').match(/^updatedDate: (\d{4}-\d{2}-\d{2})/m)[1];
assert(readFileSync('dist/sitemap-0.xml','utf8').includes(path+'</loc><lastmod>'+updated+'</lastmod>'));
for(const f of ['rss.xml','tools.xml','find.json','blog/index.html','tools/index.html','business-days-calculator/index.html'])assert(readFileSync('dist/'+f,'utf8').includes(path),f);
console.log('Annual planner passed all 381 schedule and year pairs, half days, overlaps, CSV and discovery checks.');
