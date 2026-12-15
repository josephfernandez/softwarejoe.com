import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {slots,stamp,day,dayShift,csv,schedule,examples} from '../src/lib/india-eastern.mjs';
import {readMeeting} from '../src/lib/zone-link.mjs';
const read=path=>readFileSync('dist/'+path,'utf8');
const january='2027-01-12',july='2027-07-12';
const pairs=(...args)=>slots(...args).rows.map(({a,b})=>[stamp(a),day(b),stamp(b)]);
assert.deepEqual(pairs('9 am; 12:00, 7:30 pm\n23:30',january),[
  ['9:00 AM IST','2027-01-11','10:30 PM EST'],['12:00 PM IST',january,'1:30 AM EST'],
  ['7:30 PM IST',january,'9:00 AM EST'],['11:30 PM IST',january,'1:00 PM EST']
]);
assert.deepEqual(pairs('9:00 PM',july,true),[['9:00 PM EDT','2027-07-13','6:30 AM IST']]);
assert.deepEqual(pairs('9:00 PM',july,true,true),[['9:00 PM EST','2027-07-13','7:30 AM IST']]);
assert.deepEqual(pairs(examples[0],'').map(v=>v[2]),['9:00 AM EST','10:00 AM EDT']);
assert.deepEqual(pairs(examples[1],'',true).map(v=>v[2]),['7:30 PM IST','6:30 PM IST']);
assert.match(slots('1:30 am','2027-11-07',true).error,/11:00 AM IST.*12:00 PM IST/);
assert.match(slots('2:30 am','2027-03-14',true).error,/skipped/);
assert.deepEqual(pairs('1:30 am EDT,1:30 am EST','2027-11-07',true).map(v=>v[2]),['11:00 AM IST','12:00 PM IST']);
for(const raw of ['','5','00 am','25:00','3:60 pm','13 PM','2019-02-29 19:30','9 AM EST','7:30 pm + 1','12:30:40','9.30','now','<svg>','9am,=1+2','2:00,'.repeat(51),' '.repeat(3201)]){
  const result=slots(raw,july);
  assert(result.error&&!result.rows,raw);
}
for(const raw of ['9 AM EST','9 am IST','1969-12-31 12 AM','2100-01-01 12 pm'])assert(slots(raw,july,true).error);
assert(slots('9 AM EDT',july,true,true).error);
assert(slots('9 AM ET',july,true,true).error);
assert.equal(slots('7:30 pm,'.repeat(50),'2028-02-29').rows.length,50);
for(const date of [january,july,'2027-03-14','2027-11-07']){
  for(const fixed of [true,false]){
    for(let i=0;i<1440;i+=5){
      const [{a,b,href}]=slots(Math.floor(i/60)+':'+String(i%60).padStart(2,'0'),date,false,fixed).rows;
      const linked=readMeeting(href.slice(href.indexOf('#')));
      assert.equal(linked.seconds,a.epochMilliseconds/1000);
      assert.equal(linked.to,fixed?'-05:00':'America/New_York');
      const back=slots(stamp(b),day(b),true,fixed).rows[0];
      assert.equal(back.b.epochMilliseconds,a.epochMilliseconds);
    }
  }
}
const dates=slots('9 AM,7:30 PM',january).rows;
assert.equal(dayShift(dates[0].a,dates[0].b),'Previous day');
assert.match(schedule(dates),/Jan 11, 2027 · 10:30 PM EST/);
assert.equal(csv(dates).split('\r\n')[1],'2027-01-12,09:00,IST,2027-01-11,22:30,EST,2027-01-12T03:30:00Z');
for(const file of ['time-zone-converter/index.html','tools/index.html','sitemap-0.xml','find.json'])assert(read(file).includes('/ist-to-est/'),file);
const page=read('ist-to-est/index.html');
for(const text of ['10:30 PM EST','11:30 PM EDT','Previous day','Next day','/time-zone-converter/#overlap','/og/ist-to-est.png'])assert(page.includes(text),text);
console.log('India and Eastern times checked across 2,304 round trips, dates, seasonal changes, meeting links, list validation and CSV.');

import {optionsHash,readOptions,editable,reply} from '../src/lib/india-options.mjs';
for(const reverse of [false,true]){
  for(const fixed of [false,true]){
    for(const date of ['1970-01-01','1999-12-31','2027-03-14','2027-11-07','2028-02-29','2099-12-31']){
      const times=Array.from({length:50},(_,i)=>[0,6,12,15,23][i%5]+':'+String(i).padStart(2,'0'));
      const original=slots(times.join(','),date,reverse,fixed).rows;
      const hash=optionsHash(original,reverse,fixed);
      assert(hash.length<=560&&!hash.includes(' '));
      const shared=readOptions(hash);
      assert.equal(shared.reverse,reverse);
      assert.equal(shared.fixed,fixed);
      assert.equal(schedule(shared.rows),schedule(original));
      const parsed=slots(editable(shared.rows),'',reverse,fixed);
      assert.equal(schedule(parsed.rows),schedule(original));
      assert.equal(optionsHash(parsed.rows,reverse,fixed),hash);
    }
  }
}
const repeated=readOptions('#repeat').rows;
assert.equal(readOptions(optionsHash([...repeated,...repeated],true,false)).rows.length,2);
assert.equal(+repeated[1].b.epochMilliseconds-repeated[0].b.epochMilliseconds,3600000);
assert.match(reply(repeated),/These times work for me.\n.*1:30 AM EDT.*11:00 AM IST\n.*1:30 AM EST.*12:00 PM IST/);
assert(!reply(repeated.slice(1)).includes('EDT'));
assert.equal(reply([]),'');
assert.equal(readOptions('#chart'),null);
for(const hash of ['#times','#times=','#times=00.','#times=00.0.0','#times=10.01','#times=10.-0','#times=10.1e3','#times=22.0','#times=01.99999999','#times=00.-123456789',
  '#times=00.'+Array.from({length:51},(_,i)=>i).join('.'),'#times=00.%3Cscript%3E','#times=00.'+'0'.repeat(700)])assert(readOptions(hash).error,hash);
for(const path of ['about','time-duration-calculator'])assert(read(path+'/index.html').includes('href="/ist-to-est/#repeat"'));
console.log('1,200 shared slots, repeated hours, duplicate removal, replies, private links and malformed fragments passed.');
