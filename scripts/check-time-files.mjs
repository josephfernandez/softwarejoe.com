import {readFileSync} from 'node:fs';
import {planPaste} from '../src/lib/paste-shifts.mjs';
import assert from 'node:assert/strict';
import {exportCard,importCard,nextPeriod,maxBytes} from '../src/lib/time-card-file.mjs';
import {timesheet,shift} from '../src/lib/time.mjs';
{
const blank=Array.from({length:14},()=>['','','']);
const pasted=planPaste('\t\t\r\n8:15 AM\t4:45 PM\t45\r\n22:00,23:45,00:15,06:00,15\r\n',blank);
assert.equal(pasted.minutes,900);
assert.deepEqual(pasted.additions.map(a=>a.i),[1,2]);
assert.equal(pasted.days[2].overnight,true);
assert.deepEqual(planPaste('12:00:00 am,12:00 PM',blank).additions[0].values,['00:00','12:00','','','']);
for(const bad of ['=1+2,16:00','08:10:15,16:00','12:15,5:00 PM','13:00pm,6:00 pm','23:59,24:00','22:00,06:00\n05:59,15:00',
  '08:00,08:00','08:00,12:00,240','10:00,10:15,10:45,10:20','start,end,minutes','08:00,16:00,0.5','08:00,16:00,no','8,5','off',
  '08:00,16:00\n'.repeat(15),'08:00,12:00,,18:00','08:00,16:00,'.padEnd(4097)]){
  assert(planPaste(bad,blank).error,bad);
}
const week=structuredClone(blank);
week[6]=['22:00','06:00','0'];
assert(planPaste('05:59,11:00',week,7).error);
assert(planPaste('12:00,16:00',week,6).error);
assert(planPaste('08:00,16:00',week,14).error);
assert.equal(planPaste('06:00,11:00',week,7).minutes,300);
assert.deepEqual(week[7],['','','']);
assert(planPaste('08:00,16:00\n'.repeat(8),blank.slice(0,7)).error);
for(let m=0;m<1440;m++){
  const fmt=n=>(Math.floor(n/60)%12||12)+':'+String(n%60).padStart(2,'0')+(n<720?' AM':' PM');
  const row=planPaste(fmt(m)+'\t'+fmt((m+480)%1440)+'\t30',blank);
  assert.equal(row.minutes,450);
  assert.equal(row.days[0].start,m);
}
console.log('Spreadsheet import passed 1,440 start times, conflicts, blank rows and invalid values.');
}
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
{
  const sample=importCard(readFileSync('dist/sample-time-card.csv','utf8'));
  assert.equal(sample.start,'2027-02-01');
  assert.deepEqual(sample.limits,['','40','1.5']);
  const before=timesheet(sample.rows,...sample.limits);
  assert.equal(before.minutes,4470);
  assert.deepEqual(before.weeks,[{minutes:2055,extra:0},{minutes:2415,extra:15}]);
  assert.equal(before.days[3].lunch,30);
  assert.equal(before.days[3].overnight,true);
  assert.equal(sample.rows[11][1],'18:15');
  sample.rows[11][1]='18:00';
  assert.equal(timesheet(sample.rows,...sample.limits).extra,0);
  const page=readFileSync('dist/time-card-calculator/index.html','utf8');
  for (const ext of ['pdf','csv']) assert(page.includes('href="/sample-time-card.'+ext+'"'));
  console.log('Two-week print example, overnight break, CSV and Friday edit passed.');
}
console.log(checks,'lunch intervals, invalid breaks, split shifts and CSV round trips passed');
