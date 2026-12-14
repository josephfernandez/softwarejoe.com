import assert from 'node:assert/strict';
import {exportCard,importCard,nextPeriod,maxBytes} from '../src/lib/time-card-file.mjs';
import {timesheet,shift} from '../src/lib/time.mjs';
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

// Move the whole shift through midnight. The expected duration comes from the
// linear timeline before formatting any of the four punches as clock readings.
const timeAt=m=>new Date(m*60000).toISOString().slice(11,16);
let checks=0;
for(let start=0;start<1440;start++){
  for(const span of [60,270,505,720,1439]){
    for(const length of [1,15,30,45]){
      for(const offset of [1,Math.floor((span-length)/2),span-length-1]){
        const row=[timeAt(start),timeAt(start+span),'5',timeAt(start+offset),timeAt(start+offset+length)];
        const d=shift(...row);
        assert.equal(d.lunch,length);
        assert.equal(d.minutes,span-length-5);
        checks++;
      }
    }
  }
}
for(const invalid of [
  ['08:00','16:00','','12:00',''], ['08:00','16:00','','','12:45'],
  ['08:00','16:00','','12:45','12:00'], ['08:00','16:00','','12:45','12:45'],
  ['22:00','06:00','','21:30','23:00'], ['22:00','06:00','','04:00','08:00'],
  ['08:00','16:00','30','08:15','15:45'], ['','','','01:00','02:00']
])assert(shift(...invalid).error);
const night=['22:00','06:00','15','23:40','00:25'];
const split=['08:00','19:00','','12:00','15:00'];
for(const length of [7,14]){
  const rows=Array.from({length},(_,i)=>i%7<5?(i%2?night:split):['','','','','']);
  const file=exportCard('2026-12-28',rows,['20','35','1.5']);
  assert.match(file,/22:00,06:00,Yes,15,420,7:00,7.00,23:40,00:25,45,60/);
  assert.deepEqual(importCard(file).rows,rows);
  const modified=importCard(file.replace('00:25,45,60','00:25,999,999'));
  assert.equal(exportCard(modified.start,modified.rows,modified.limits),file);
  for(const value of ['=2+2','21:00','06:01','25:23',''])assert(importCard(file.replace('00:25',value)).error);
}
console.log(checks,'lunch intervals, invalid breaks, split shifts and CSV round trips passed');
