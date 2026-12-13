import assert from 'node:assert/strict';
import {exportCard,importCard,nextPeriod,maxBytes} from '../src/lib/time-card-file.mjs';
import {timesheet} from '../src/lib/time.mjs';
const overnight=['23:00','06:00','30'];
const normal=['07:30','15:30',''];
const blank=['','',''];
let runs=0;
for (const size of [7,14]) for (const date of ['2026-12-28','2028-02-25','2027-03-10','2027-11-01']) {
  for (const rate of ['','0','22.35','.25']) for (const limit of ['','1','40','168']) for (const multiplier of ['1','1.5','2']){
    const rows=Array.from({length:size},(_,i)=>[overnight,normal,blank][i%3]);
    const limits=[rate,limit,multiplier];
    const csv=exportCard(date,rows,limits);
    assert.ok(csv);
    const opened=importCard('\uFEFF'+csv.replaceAll('\r','')+'\n');
    assert.equal(opened.start,date);
    assert.deepEqual(opened.limits,limits);
    assert.deepEqual(timesheet(opened.rows,...opened.limits),timesheet(rows,...limits));
    assert.equal(exportCard(opened.start,opened.rows,opened.limits),csv);
    runs++;
  }
}
assert.equal(nextPeriod('2026-12-28',7),'2027-01-04');
assert.equal(nextPeriod('2028-02-25',14),'2028-03-10');
assert.equal(nextPeriod('9998-12-31',14),null);
assert.equal(nextPeriod('2027-02-29',14),null);
const csv=exportCard('2027-01-01',[overnight,normal,blank,blank,blank,blank,blank],['','35','2']);
const old=importCard(csv.split('\r\n\r\nHourly USD')[0]);
assert.deepEqual(old.limits,['','40','1.5']);
assert(old.legacy);
assert.equal(importCard(csv.replace('390,6:30','999,6:30')).rows[0][0],'23:00');
for(const text of ['',null,'A'.repeat(maxBytes+1),'Date,Start,End',csv.replace('2027-01-02','2027-01-03'),csv.replace('2027-01-01','2027-02-29'),
  csv.replace('23:00','=1+1'),csv.replace('07:30','04:00'),csv.replace('30,390','500,390'),csv.replace('35,2,','35,9,'),
  csv+'\r\nUnexpected',csv.slice(0,99),csv.replace('07:30','07:83'),csv.replace('23:00','24:00')])assert(importCard(text).error);
console.log(runs,'weekly and biweekly round trips, old CSV, invalid files, dates and overlaps passed');
