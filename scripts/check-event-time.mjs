import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {eventHash,eventFrame,readEvent,eventReading,eventFile,eventLengths} from '../src/lib/event-time.mjs';
import {convert} from '../src/lib/zone-converter.mjs';

const base={seconds:Date.UTC(2027,2,8,18)/1000,host:'America/New_York',minutes:30,title:'Live demo'};
const hash=eventHash(base);
assert.deepEqual(readEvent(hash),base);
assert.equal(eventReading(base,'city:mumbai').start,'11:30 PM');
const india=eventReading({...base,minutes:60},'Asia/Kolkata');
assert.equal(india.next,'Tue, Mar 9, 2027');
assert.equal(india.end,'12:30 AM');
const late={...base,seconds:Date.UTC(2027,2,15,17)/1000};
assert.equal(eventReading(late,'city:mumbai').start,'10:30 PM');
assert.equal(eventReading(late,'-05:00').start,'12:00 PM');
assert.equal(eventReading(base,'Asia/Kathmandu').start,'11:45 PM');
assert.equal(eventReading(base,'Pacific/Kiritimati').date,'Tue, Mar 9, 2027');
for(const invalid of ['',hash+'&minutes=30',hash+'&extra=0',hash.replace('30&','60.0&'),hash.replace('America','Nope'),hash.replace('30&','1&'),hash.slice(0,30),'#'+'x'.repeat(1500),hash+'%0D%0A',hash+'%EF%BF%BD']){
  assert.equal(readEvent(invalid),null,invalid);
}
for(const change of [{title:'tool\nname'},{host:'Invalid/Region'},{seconds:NaN},{seconds:base.seconds+1},{minutes:12},{title:'q'.repeat(53)}])assert.throws(()=>eventHash({...base,...change}));
assert.throws(()=>eventFrame('#host="bad"'));
const special={...base,title:'Webinar 🎬 東京, a;b \\ & "><b>Times</b>'};
const encoded=eventHash(special),iframe=eventFrame(encoded);
assert.ok(!iframe.includes('<b>'));
assert.deepEqual(readEvent(encoded),special);
assert.ok(iframe.includes(encoded.replaceAll('&','&amp;')));
const file=eventFile(special,0);
assert.ok(file.endsWith('END:VCALENDAR\r\n'));
assert.equal(file.split('BEGIN:VEVENT').length,2);
assert.ok(file.split('\r\n').every(line=>Buffer.byteLength(line)<=75));
assert.match(file.replaceAll('\r\n ',''),/SUMMARY:Webinar 🎬 東京\\, a\\;b \\\\ &/);
assert.ok(!file.includes('ATTENDEE'));
const fold=convert('2027-11-07','01:30','America/New_York','UTC');
assert.ok(fold.error);
assert.equal(fold.options.length,2);
const times=fold.options.map(o=>({...base,seconds:o.instant,minutes:60}));
assert.equal(eventReading(times[0],base.host).start,'1:30 AM UTC-04:00');
assert.equal(eventReading(times[0],base.host).end,'1:30 AM UTC-05:00');
assert.notEqual(eventHash(times[0]),eventHash(times[1]));
assert.ok(eventFile(times[1],0).includes('DTSTART:20271107T063000Z'));
assert.ok(convert('2027-03-14','02:30','America/New_York','UTC').error);
const spring=eventReading({...base,seconds:Date.UTC(2027,2,14,6,45)/1000},base.host);
assert.equal(spring.end,'3:15 AM UTC-04:00');
const stamp=sec=>new Date(sec*1000).toISOString().replace(/[-:]/g,'').replace('.000Z','Z');
let tested=0;
for(const host of ['UTC','city:seattle','Europe/London','Asia/Kathmandu','Australia/Lord_Howe','-08:00','Pacific/Apia','city:new-delhi','+05:45','-03:30','+14:00']){
  for(const minutes of eventLengths){
    for(let month=0;month<12;month++){
      const seconds=Date.UTC(2027,month,14,23,45)/1000;
      const item={...base,host,seconds,minutes};
      assert.deepEqual(readEvent(eventHash(item)),item);
      const ics=eventFile(item,0);
      assert.ok(ics.includes('DTSTART:'+stamp(seconds)+'\r\nDTEND:'+stamp(seconds+60*minutes)));
      tested++;
    }
  }
}
const guide=readFileSync('dist/time-zone-converter/index.html','utf8');
assert.ok(guide.includes('Mumbai sees '+india.start));
assert.ok(guide.replaceAll('&amp;','&').includes('/embed/event-time/'+eventHash({...base,title:'Product demo',minutes:60})));
assert.ok(guide.includes('March 15 is '+eventReading(late,'city:mumbai').start));
const page=readFileSync('dist/embed/event-time/index.html','utf8');
assert.ok(page.includes('noindex')&&page.includes('no-referrer')&&page.includes('nofollow'));
assert.doesNotMatch(page,/googletagmanager|google-analytics|gtag\(/);
assert.ok(!readFileSync('dist/sitemap-0.xml','utf8').includes('/embed/event-time/'));
console.log(tested+' event links and calendars, local dates, time changes, invalid links and embed markup passed.');
