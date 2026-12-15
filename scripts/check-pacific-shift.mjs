import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {plan,csv,calendar,listText,time} from '../src/lib/pacific-shift.mjs';

const base={day:'2027-01-15',start:'09:00',end:'17:00',mode:'week'};
for(const [reverse,month,expected] of [[false,1,390],[false,7,330],[true,1,270],[true,7,210]]){
  const result=plan({...base,day:month===1?'2027-01-15':'2027-07-16',reverse});
  assert.equal(result.minutes,2400);
  assert.equal(result.weekend,expected);
  assert.deepEqual(result.rows.map(r=>r.a.dayOfWeek),[1,2,3,4,5]);
  assert.equal(csv(result).trim().split('\r\n').length,6);
  const ics=calendar(result);
  for(const k of ['BEGIN:VEVENT','END:VEVENT','DTSTART:','DTEND:'])assert.equal(ics.split(k).length,6);
  for(const line of ics.split('\r\n'))assert(Buffer.byteLength(line)<=75);
  assert.equal(new Set(ics.match(/UID:.+/g)).size,5);
}
const fixed=plan({...base,day:'2027-07-16',fixed:true});
assert.equal(fixed.weekend,390);
assert.match(listText(fixed),/Los Angeles local time .*10:00 AM PDT/);
assert.match(calendar(plan(base)),/DTSTART:20270115T170000Z\r\nDTEND:20270116T010000Z/);
const spring={day:'2027-03-14',start:'00:00',end:'08:00',mode:'shift'};
const fall={...spring,day:'2027-11-07'};
assert.equal(plan(spring).minutes,420);
assert.equal(plan(fall).minutes,540);
assert.match(plan({...spring,end:'02:05'}).error,/skipped/);
assert.equal(plan({...fall,start:'01:15'}).choices.first.length,2);
assert.equal(plan({...fall,start:'01:45',end:'01:15',first:'0',last:'1'}).minutes,30);
assert.equal(plan({...fall,start:'01:45',end:'01:15',first:'1',last:'0'}).error.startsWith('End must'),true);
for(const [key,value] of [['start','24:00'],['start',''],['day','2027-02-29'],['day','2099-12-31'],['day','1969-12-31'],['day',''],['mode','bogus'],['end','09:00'],['end','04:30']])assert(plan({...base,[key]:value}).error,key);
const night=plan({...base,mode:'shift',next:true,start:'22:00',end:'06:00'});
assert.equal(night.minutes,480);
assert.equal(night.weekend,480);
assert.equal(plan({...base,mode:'shift',next:true,end:'09:00'}).minutes,1440);
const one=plan({...base,mode:'time'});
assert.equal(time(one.rows[0].x),'10:30 PM IST');
assert.throws(()=>calendar(one));
const doc=readFileSync('dist/pst-to-ist/index.html','utf8');
assert(doc.includes('6:30 AM Saturday')&&doc.includes('id="chart"'));
for(const path of ['tools','time-zone-converter','ist-to-est','pst-to-est'])
  assert(readFileSync('dist/'+path+'/index.html','utf8').includes('href="/pst-to-ist/"'),path);
console.log('India and Pacific time, weekend minutes, standard offsets, DST transitions, CSV, calendar and discovery passed.');
