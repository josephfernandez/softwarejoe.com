import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {workYear,yearCSV,years,schedules} from '../src/lib/work-year.mjs';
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
const rows=yearCSV(p).split('\r\n');
assert.equal(rows.length,366);
assert.match(rows.at(-1),/2027-12-31,Fri,Holiday,8,8,0,0,New Year/);
assert.equal(yearCSV(workYear({year:2028})).split('\r\n').length,367);
for(const year of years){
  for(let mask=1;mask<128;mask++){
    const days=Array.from({length:7},(_,i)=>i).filter(d=>mask&(1<<d));
    const vacation=new Map();
    let expected=0,worked=0;
    for(let t=Date.UTC(year,0,1);t<Date.UTC(year+1,0,1);t+=86400000){
      const d=new Date(t),key=d.toISOString().slice(0,10),n=d.getUTCDate();
      const fraction=n%5===0?1:n%3===0?.5:0;
      if(fraction)vacation.set(key,fraction);
      if(!days.includes(d.getUTCDay())||holidays[key])continue;
      expected+=7.5*(1-fraction);
      if(fraction<1)worked++;
    }
    const result=workYear({year,days,hours:7.5,leave:vacation});
    assert.equal(result.hours,expected);
    assert.equal(result.working,worked);
    assert.equal(result.months.reduce((s,m)=>s+m.hours,0),expected);
    assert.equal(result.months.reduce((s,m)=>s+m.days,0),worked);
  }
}
const path='/blog/how-many-business-days-in-a-year/';
for(const f of ['rss.xml','tools.xml','find.json','blog/index.html','tools/index.html','business-days-calculator/index.html'])assert(readFileSync('dist/'+f,'utf8').includes(path),f);
console.log('Annual planner passed all 381 schedule and year pairs, half days, overlaps, CSV and discovery checks.');
