import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {countMonth,scheduleCSV} from '../src/lib/month-hours.mjs';
const read=file=>readFileSync('dist/'+file,'utf8');
const records=read('monthly-hours.csv').trim().split(/\r?\n/).slice(1);
assert.equal(records.length,4800);
const histogram={};
let days=0;
for(const [i,row] of records.entries()){
  const [y,m,n,h,w,t]=row.split(',').map(Number);
  assert.deepEqual([y,m],[2000+Math.floor(i/12),i%12+1]);
  const plan=countMonth(y,m);
  assert.deepEqual([n,h,w,t],[plan.days,plan.calendar,plan.workdays,plan.hours]);
  days+=n;
  histogram[w]=(histogram[w]||0)+1;
  const changed=new Map([[1,!plan.dates[0].working],[n,!plan.dates[n-1].working]]);
  const values=scheduleCSV(y,m,7.25,changed).trim().split('\r\n').slice(1);
  assert.equal(values.length,n);
  assert.equal(values.reduce((sum,line)=>sum+Number(line.split(',')[2]),0),countMonth(y,m,7.25,changed).hours);
}
assert.equal(days,146097);
assert.deepEqual(histogram,{20:558,21:1328,22:1715,23:1199});
for(const args of [[1999,1],[2400,1],[2026,0],[2100,13],[2000,1,0],[2000,2,0.1],[2026,3,24.25]])assert.throws(()=>countMonth(...args),RangeError);
for(const [year,month] of [[2000,2],[2100,2],[2027,3],[2027,4]]) {
  for(let mask=0;mask<128;mask++) {
    const week=new Set([0,1,2,3,4,5,6].filter(i=>mask&(1<<i)));
    const overrides=new Map([[1,false],[7,true]]);
    const args=[year,month,3.25,overrides,week];
    const plan=countMonth(...args);
    const output=scheduleCSV(...args).trim().split('\r\n').slice(1);
    let total=0;
    for(let day=1;day<=plan.days;day++){
      const dow=new Date(Date.UTC(year,month-1,day)).getUTCDay();
      const scheduled=day===7||(day!==1&&week.has((dow+6)%7));
      const hours=scheduled?3.25:0;
      assert.equal(plan.dates[day-1].working,scheduled);
      assert.equal(Number(output[day-1].split(',')[2]),hours);
      total+=hours;
    }
    assert.equal(total,plan.hours);
  }
}
const path='blog/how-many-hours-in-a-month/';
assert(read('blog/how-much-does-custom-software-cost/index.html').includes(path+'?plan=review#month-plan'));
const page=read(path+'index.html');
for (const file of ['tools/index.html','tools.xml','blog/index.html','research/index.html','sitemap-0.xml','find.json','blog/how-many-business-days-in-a-year/index.html','business-days-calculator/index.html'])
  assert(read(file).includes(path),file);
assert(page.includes('monthly-hours.csv') && page.includes('monthly-hours.py.txt') && page.includes('"@type":"Dataset"'));
console.log('Verified 4,800 months against Python, 4,800 customized exports, all 128 weekly schedules and monthly guide discovery.');
