import assert from 'node:assert/strict';
import {cases,clockSpan,seconds,totals,timeLabel,span} from '../src/lib/duration.mjs';
import {resolveTime,datedSpan} from '../src/lib/duration-zone.mjs';
import {shift} from '../src/lib/time.mjs';
import {timeValue} from '../src/lib/clock-out.mjs';

assert.equal(seconds('23:59','59'),86399);
assert.equal(timeLabel(86399),'11:59:59 PM');
assert.equal(timeLabel(86400),'12:00 AM');
assert.equal(span(3601),'1 hr 1 sec');
assert.equal(span(0),'0 min');
for(const t of ['24:00','noon','','11:60'])assert(Number.isNaN(seconds(t)));
for(const t of ['60','00.1','-1',''])assert(Number.isNaN(seconds('00:00',t)));
assert.equal(clockSpan(3600,3600).elapsed,0);
assert.equal(clockSpan(3600,3600,'next').elapsed,86400);
assert.equal(clockSpan(1,86399,'next').elapsed,172798);
assert.equal(totals(60,'1').net,0);
assert.equal(totals(3661,'1').net,3601);
for(const t of ['0.5','-1','', '2'])assert.ok(totals(60,t).error);

for(let start=0;start<86400;start++){
  const end=(start*107+193)%86400;
  for(const day of ['auto','next']){
    const {elapsed,steps}=clockSpan(start,end,day);
    assert.equal(elapsed,end-start+(end<start||day==='next'?86400:0));
    assert.equal(steps.reduce((n,x)=>n+x.elapsed,0),elapsed);
    assert(steps.every(x=>x.elapsed>0));
    assert(steps.length<=3);
  }
}
for(let start=0;start<1440;start++){
  for(const n of [1,59,60,61,455,480,510,793,1439]){
    const end=(start+n)%1440;
    const worked=shift(timeValue(start),timeValue(end),'0');
    assert.equal(clockSpan(start*60,end*60).elapsed,worked.minutes*60);
  }
}
for(const [id,want] of [['spring',3600],['fall',3600],['flight',19800]]){
  const c=cases.find(row=>row.id===id);
  const a=resolveTime(c.date,seconds(c.from),c.zone);
  const b=resolveTime(c.date,seconds(c.to),c.arrival||c.zone);
  assert.equal(datedSpan(a,b,c.first,c.second).elapsed,want);
}
const la='America/Los_Angeles';
assert.match(resolveTime('2026-03-08',9000,la).error,/skipped/);
const twin=resolveTime('2026-11-01',5400,la);
assert.deepEqual(twin.options.map(x=>x.offset),['-07:00','-08:00']);
assert.match(datedSpan(twin,twin,'','1').error,/twice/);
assert.match(datedSpan(twin,twin,'1','0').error,/before/);
for(const date of ['2025-02-29','2026-04-31','1969-12-31','2100-01-01',''])assert.ok(resolveTime(date,0,la).error);
assert.equal(resolveTime('2028-02-29',0,'Asia/Kathmandu').options[0].offset,'+05:45');
assert.equal(datedSpan(resolveTime('2028-02-28',0,'UTC'),resolveTime('2028-03-01',0,'UTC')).elapsed,172800);
assert.match(resolveTime('2011-12-30',43200,'Pacific/Apia').error,/skipped/);
const half=resolveTime('2026-04-05',6300,'Australia/Lord_Howe');
assert.equal(datedSpan(half,half,'0','1').elapsed,1800);
console.log('172,800 elapsed spans, 12,960 time cards, repeated hours, skipped dates, flights and leap days passed.');
