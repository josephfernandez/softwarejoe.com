import {readRows,splitChange} from '../src/lib/time-sum-rows.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {calculate,duration,clock,decimal,samples} from '../src/lib/time-sum.mjs';

for(const [key,total] of [['work',8400],['clips',242],['late',8700]]){
  const result=calculate(...samples[key]);
  assert.equal(result.total,total);
  assert.equal(result.rows.at(-1).total,total);
}
assert.equal(clock(22*3600+15*60+8700),'12:40 AM · next day');
assert.equal(clock(-60),'11:59 PM · previous day');
assert.equal(clock(-2*86400),'12:00 AM · 2 days earlier');
assert.equal(clock(86400*3+43201),'12:00:01 PM · 3 days later');
assert.equal(decimal(-8400),'−2.3333');
assert.equal(decimal(1),'0.0003');
assert.equal(calculate('1.5h + 90m - 15 + 0.25 hours').total,10800);
assert.equal(calculate('1 hour 3 min 30 secs\r\n- 1:00:01\n\n10m x 2').total,1409);
assert.equal(calculate('0:50 - 1:20 + 0:40',true).total,10);
assert.deepEqual(calculate('-5m + 0:30\n- 4s',true).rows.map(x=>x.total),[-300,-270,-274]);
assert.deepEqual(calculate('45m × 3 + 10m').rows.map(x=>x.total),[2700,5400,8100,8700]);
assert.equal(calculate('125:01',true).total,7501);
assert.throws(()=>calculate('1m x 200 + 1s'),/200 durations/);
assert.equal(calculate('0.05m').total,3);
assert.equal(calculate('  ').rows.length,0);
assert.equal(calculate('1s\n'.repeat(200)).total,200);
for(const input of ['1:60','15:10:60','2:2','1:4:3','12.0','1.2345h','0.01m','1:00+','10m--5m','-','1h + -1h','2h x 0','30m x 1000','1h * 4 * 5','1h 2h','1h 2d','ABC','1:00 AM','<script>','1:00,2:00','1e5','1s\n'.repeat(201),'0'.repeat(12001),'999999h+1s']){
  assert.throws(()=>calculate(input),undefined,input.slice(0,25));
}
assert.throws(()=>calculate('1h\n\n2:90'),/Line 3/);
for(let i=0;i<86400;i++){
  const stamp=new Date(i*1000).toISOString().slice(11,19);
  assert.equal(calculate(stamp).total,i);
  assert.equal(calculate(stamp,true).total,i);
  assert.equal(duration(i),stamp.replace(/^0/,''));
  const [hours,minutes,seconds]=stamp.split(':');
  assert.equal(calculate(minutes+':'+seconds,true).total,i%3600);
  const text=(+hours%12||12)+':'+minutes+(seconds==='00'?'':':'+seconds)+(+hours<12?' AM':' PM');
  assert.equal(clock(i),text);
  assert.equal(clock(i-86400),text+' · previous day');
  assert.equal(clock(i+86400),text+' · next day');
  const a=i%83, b=i%59, c=i%10+1;
  assert.equal(calculate(a+'m × '+c+' − '+stamp+' + '+b+'s').total,60*a*c-i+b);
}
const row=(h,m,s,negative=false)=>({parts:[h,m,s],negative});
const empty=row('','','');
assert.deepEqual(readRows([empty,empty]).calculation.rows,[]);
const mixed=readRows([row('1','90','60'),empty,row('','45','30',true)]);
assert.equal(mixed.calculation.total,6330);
assert.deepEqual(calculate(mixed.text,true),mixed.calculation);
for(const [bad,unit] of [[row('','0.5',''),'minutes'],[row('1e3','',''),'hours'],[row('','','-5'),'seconds'],[row('0000001','',''),'hours']]){
  assert.throws(()=>readRows([empty,bad]),new RegExp('Row 2.*'+unit));
}
assert.throws(()=>readRows([row('999999','',''),row('','','1')]),/Row 2.*999,999/);
for(const value of [0,1,-1,3599,-3600,86400,3599996400,-3599996400]){
  assert.equal(readRows([splitChange(value)]).calculation.total,value);
}
for(const [source,clips] of [...Object.values(samples),['−1s + 2s × 199',true],['1.5h − 90m + 0s',false]]){
  const original=calculate(source,clips);
  const roundtrip=readRows(original.rows.map(({change})=>splitChange(change)));
  assert.deepEqual(roundtrip.calculation,original);
  assert.deepEqual(calculate(roundtrip.text,!clips),original);
}
import {localTimeline} from '../src/lib/relative-time.mjs';
const spring=localTimeline(Date.parse('2026-03-08T09:30:00Z'),'America/Los_Angeles');
assert.match(spring(3600),/Mar 8, 2026, 3:30:00 AM/);
const fall=localTimeline(Date.parse('2026-11-01T08:30:00Z'),'America/Los_Angeles');
assert.notEqual(fall(0),fall(3600));
for(const t of [0,3600])assert.match(fall(t),/Nov 1, 2026, 1:30:00 AM/);
const midnight=localTimeline(Date.parse('2026-12-31T18:15:00Z'),'Asia/Kathmandu');
assert.match(midnight(-1),/Dec 31, 2026, 11:59:59 PM/);
assert.match(midnight(1),/Jan 1, 2027, 12:00:01 AM/);
const html=readFileSync('dist/time-calculator/index.html','utf8');
assert(html.includes('id="now"')&&html.includes('href="#now=480"'));
assert(html.includes('id="time-sum"')&&html.includes('href="/time-duration-calculator/"'));
for(const slug of ['time-duration-calculator','time-to-decimal']){
  assert(readFileSync('dist/'+slug+'/index.html','utf8').includes('href="/time-calculator/"'));
}
console.log('Checked every second of the day, clock offsets, mixed sums, pasted lists and input limits.');
