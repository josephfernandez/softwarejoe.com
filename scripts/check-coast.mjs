import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {coastEvent,calendar,stamp,dateOf} from '../src/lib/coast-event.mjs';

const event=(date,time,rest={})=>coastEvent({date,time,minutes:90,...rest});
const friday=event('2027-01-15','21:00');
assert.equal(stamp(friday.target),'12:00 AM EST');
assert.equal(stamp(friday.lines[1].b),'1:30 AM EST');
assert.equal(dateOf(friday.target),'2027-01-16');
assert.match(friday.note,/next day/);
const file=calendar(friday,0);
assert(file.includes('DTSTART:20270116T050000Z\r\nDTEND:20270116T063000Z'));
assert(file.endsWith('END:VCALENDAR\r\n'));
assert.equal(event('2027-03-14','00:30').hours,4);
assert.equal(event('2027-11-07','00:30').hours,2);
assert.match(event('2027-03-14','02:30').error,/skipped/);
assert.equal(event('2027-03-14','02:30',{fixed:true}).hours,3);
assert.match(event('2027-07-01','09:00',{fixed:true}).description,/10:00 AM PDT/);
for(const east of [false,true]){
  const options=event('2027-11-07','01:30',{east});
  assert.equal(options.choices.length,2);
  const first=event('2027-11-07','01:30',{east,choice:'0'});
  const last=event('2027-11-07','01:30',{east,choice:'1'});
  assert.equal(last.start-first.start,3600);
  assert.match(first.note,/Clocks change/);
}
for(const minutes of ['','-1','0','90.5','1e2',1441])assert(event('2027-06-01','13:30',{minutes}).error);
for(const date of ['2027-02-29','2100-01-01',''])assert(event(date,'09:00').error);
for(const time of ['-1:00','00:60','2 PM',''])assert(event('2027-05-10',time).error);
let n=0;
for(const date of ['2027-01-15','2027-07-04','2028-02-29','2028-12-31']){
  for(const fixed of [false,true])for(const east of [true,false])for(let h=0;h<24;h++)for(const minute of ['00','15','30','45']){
    const time=String(h).padStart(2,'0')+':'+minute;
    const r=event(date,time,{east,fixed,minutes:1440});
    assert.equal(r.hours,3);
    assert.equal(r.end-r.start,86400);
    assert.equal(r.target.hour,(h+(east?21:3))%24);
    assert.equal(r.target.minute,Number(minute));
    n++;
  }
}
const read=p=>readFileSync('dist/'+p,'utf8');
for(const file of ['tools/index.html','time-zone-converter/index.html','sitemap-0.xml','find.json'])assert(read(file).includes('/pst-to-est/'));
const page=read('pst-to-est/index.html');
assert.equal(page.match(/scope="row"/g).length,24);
for(const s of ['1 AM EST is 10 PM PST','/og/pst-to-est.png','/time-zone-converter/#overlap','/discord-timestamp-generator/'])assert(page.includes(s));
console.log(n+' Pacific and Eastern conversions, event lengths, calendar, clock changes and discovery verified.');
