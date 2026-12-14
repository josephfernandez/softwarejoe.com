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
  const changed=new Set([1,n]);
  const values=scheduleCSV(y,m,7.25,changed).trim().split('\r\n').slice(1);
  assert.equal(values.length,n);
  assert.equal(values.reduce((sum,line)=>sum+Number(line.split(',')[2]),0),countMonth(y,m,7.25,changed).hours);
}
assert.equal(days,146097);
assert.deepEqual(histogram,{20:558,21:1328,22:1715,23:1199});
for(const args of [[1999,1],[2400,1],[2026,0],[2100,13],[2000,1,0],[2000,2,0.1],[2026,3,24.25]])assert.throws(()=>countMonth(...args),RangeError);
const path='blog/how-many-hours-in-a-month/';
const page=read(path+'index.html');
for (const file of ['tools/index.html','tools.xml','blog/index.html','research/index.html','sitemap-0.xml','find.json','blog/how-many-business-days-in-a-year/index.html','business-days-calculator/index.html'])
  assert(read(file).includes(path),file);
assert(page.includes('monthly-hours.csv') && page.includes('monthly-hours.py.txt') && page.includes('"@type":"Dataset"'));
console.log('Verified 4,800 months against Python, 4,800 customized exports and monthly guide discovery.');
