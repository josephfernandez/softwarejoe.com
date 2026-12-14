import assert from 'node:assert/strict';
import {convert,weekly,chart,clock} from '../src/lib/zone-converter.mjs';

const east='America/New_York',west='America/Los_Angeles',london='Europe/London';
const march=convert('2027-03-08','09:00',east,london);
assert.equal(clock(march.target),'2:00 PM');
assert.deepEqual(weekly(march.source,london).map(g=>[String(g.start),String(g.end),clock(g.target,true)]),[
  ['2027-03-08','2027-03-08','14:00'],
  ['2027-03-15','2027-03-22','13:00'],
  ['2027-03-29','2027-05-24','14:00']
]);
assert.ok(convert('2026-03-08','02:30',west,east).error);
assert.equal(weekly(convert('2026-03-01','02:30',west,east).source,east)[1].issue,'Source time skipped');
assert.equal(weekly(convert('2026-10-25','01:30',west,east).source,east)[1].issue,'Source time repeats');
assert.equal(convert('2026-11-01','01:30',west,'UTC').options.length,2);
assert.equal(clock(convert('2026-11-01','01:30',west,'UTC','1').target),'9:30 AM');
assert.equal(chart('2026-11-01',west,east).length,25);
assert.equal(chart('2026-03-08',west,east).filter(r=>r.target).length,23);
assert.equal(convert('2026-12-31','22:00',west,east).target.year,2027);
assert.equal(convert('2026-12-31','00:00','UTC','Asia/Kathmandu').difference,20700);
assert.equal(clock(convert('2026-12-31','00:00','UTC','Asia/Kolkata').target),'5:30 AM');
assert.equal(clock(convert('2026-12-31','12:00','UTC','UTC').target),'12:00 PM');
assert.equal(weekly(convert('2099-12-31','12:00',east,west).source,west).length,1);
for(const [date,time] of [['2027-02-29','12:30'],['2026-10-30','24:00'],['2026-10-30','']]){
  assert.ok(convert(date,time,west,east).error);
}
console.log('Time converter, weekly changes, skipped and repeated local hours and fractional offsets passed.');
