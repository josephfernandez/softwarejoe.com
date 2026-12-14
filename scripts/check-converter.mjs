import assert from 'node:assert/strict';
import {convert,weekly,chart,clock} from '../src/lib/zone-converter.mjs';

import {overlaps} from '../src/lib/zone-overlap.mjs';
import {meetingHash,readMeeting} from '../src/lib/zone-link.mjs';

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
// Round-trip both occurrences, every minute of the About demo and year boundaries.
for(let i=0;i<=60;i++){
  const instant=new Date(Date.UTC(2026,10,1,8,30+i));
  const request=readMeeting(meetingHash(instant,west,east,true));
  assert.deepEqual(request,{seconds:instant.valueOf()/1000,from:west,to:east,military:true});
}
for(const hash of ['#at=garbage','#at='+'a'.repeat(301),'#at=2026-02-31T01:00:00.000Z&from=UTC&to=UTC',
  '#at=2027-10-01T00:00:00.000Z&from=UTC&to=UTC&from=UTC'])assert.ok(readMeeting(hash).invalid);
assert.equal(readMeeting('#pacific'),null);
for(let month=1;month<=12;month++){
  const date='2027-'+String(month).padStart(2,'0')+'-01';
  for(let hour=0;hour<24;hour++){
    const time=String(hour).padStart(2,'0')+':30';
    const forward=convert(date,time,'-08:00','-05:00');
    assert.equal(forward.target.hour,(hour+3)%24);
    assert.equal(forward.target.day,hour>=21?2:1);
    const reverse=convert(date,time,'-05:00','-08:00');
    assert.equal(reverse.target.hour,(hour+21)%24);
    assert.equal(reverse.target.day===1,hour>=3);
  }
}
assert.equal(clock(convert('2027-07-12','09:00','-08:00',west).target),'10:00 AM');
assert.equal(clock(convert('2026-11-01','01:30',west,east,'0').target),'3:30 AM');
assert.equal(clock(convert('2026-11-01','01:30',west,east,'1').target),'4:30 AM');
const office=[540,1020];
const find=(a,b,minutes=30)=>overlaps('2027-03-08',a,b,office,office,minutes,12).slots;
const coasts=find(west,east);
assert.equal(coasts.length,19);
assert.equal(coasts.at(-1).minute,810);
assert.equal(find('-05:00','-08:00')[0].minute,720);
assert.equal(find(east,west,60).at(-1).minute,960);
const londonCalls=find(east,london);
assert.deepEqual(londonCalls[0].targets.slice(0,4).map(x=>x.minute),[840,780,780,840]);
assert.equal(londonCalls.length,11);
assert.equal(overlaps('2027-03-15',east,london,[720,1020],office,30,1).slots.length,3);
assert.equal(overlaps('2027-03-15',east,london,[720,1020],office,30,12).slots.length,0);
assert.equal(overlaps('2027-03-15','Asia/Tokyo',west,office,[540,1140],30,1).slots[0].targets[0].day,-1);
assert.equal(overlaps('2026-11-01',west,east,[60,120],[0,1440],15,1).slots.length,0);
assert.equal(overlaps('2026-03-08',west,east,[120,180],[0,1440],15,1).slots.length,0);
assert.equal(overlaps('2011-12-23','Pacific/Apia',east,office,[0,1440],15,12).slots.length,0);
assert(overlaps('2099-12-31',east,west,office,office,30,12).error);
assert(overlaps('2027-03-01',east,west,[540,510],office,30,12).error);
console.log('Meeting windows, duration limits, date line and daylight saving checks passed.');
console.log('Time converter, weekly changes, skipped and repeated local hours and fractional offsets passed.');
