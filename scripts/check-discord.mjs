import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readAgenda,moveAgenda} from '../src/lib/discord-agenda.mjs';
import {stamp,parseStamp,preview,styles,localOptions,weeklyMessage} from '../src/lib/discord-time.mjs';

assert.deepEqual(Object.keys(styles).sort(),['D','F','R','S','T','both','d','f','s','t']);
for(const seconds of [0,1,86400,1804980600,4102444799]){
  for(const style of Object.keys(styles)){
    const text=stamp(seconds,style);
    assert.deepEqual(parseStamp(text),{seconds,style});
    if(style!=='both')assert.equal(text,'<t:'+seconds+':'+style+'>');
    assert(preview(seconds,style,'UTC',1804980600));
  }
}
for(const bad of ['','-100','1e4','<t:1:r>','<t:12:F> (<t:13:R>)','<t:11:both>','1804980600000','4102444800','<t:0:D>hello','<img src=x>'])assert.equal(parseStamp(bad),null,bad);
assert.deepEqual(parseStamp('<t:1>'),{seconds:1,style:'f'});
assert.throws(()=>stamp(2,'toString'));
assert.throws(()=>stamp(-1,'T'));
assert.equal(stamp(7,'both'),'<t:7:F> (<t:7:R>)');
assert.equal(preview(7200,'R','UTC',0),'in 2 hours');
assert.equal(preview(0,'R','UTC',3600),'1 hour ago');
assert.match(preview(1804980600,'F','Europe/London',0),/Saturday, March 13, 2027 at 11:30\sPM/);
assert.match(preview(1804980600,'F','Asia/Tokyo',0),/Sunday, March 14, 2027 at 8:30\sAM/);
assert.match(localOptions('2027-03-14','02:30','America/New_York').error,/skipped/);
assert.deepEqual(localOptions('2027-11-07','01:30:25','America/New_York').options.map(v=>v.instant),
  [Date.UTC(2027,10,7,5,30,25)/1000,Date.UTC(2027,10,7,6,30,25)/1000]);
assert.equal(localOptions('2027-03-14','05:15','Asia/Kathmandu').options[0].instant,1804980600);
for(const bad of ['24:00','01:60','10:10:66',''])assert(localOptions('2027-01-01',bad,'UTC').error);
const weekly=weeklyMessage(1804980600,'Europe/London','Asia/Tokyo',4);
assert.equal(weekly.text,'<t:1804980600:F>\n<t:1805585400:F>\n<t:1806190200:F>\n<t:1806791400:F>');
assert.deepEqual(weekly.rows.map(({host,visitor})=>[host.hour,visitor.hour,visitor.dayOfWeek]),[[23,8,7],[23,8,7],[23,8,7],[23,7,7]]);
const ny='America/New_York';
const fromNY=(date,time,index=0)=>weeklyMessage(localOptions(date,time,ny).options[index].instant,ny,'UTC',2);
assert.match(fromNY('2027-03-07','02:30').error,/skipped.*2027-03-14/);
assert.match(fromNY('2027-10-31','01:30').error,/twice.*2027-11-07/);
assert.equal(fromNY('2027-11-07','01:30',1).rows[0].visitor.hour,6);
assert.match(fromNY('2027-01-01','10:00:25').text,/:S>\n<.*:S>$/);
assert.match(weeklyMessage(4102444799,'UTC','UTC',4).error,/2099/);
assert.throws(()=>weeklyMessage(1804980600,'UTC','UTC',13));
assert.equal(weeklyMessage(1804980600,'UTC','UTC',12).rows.length,12);
const message='Final <t:1804983300>\nDoors <t:1804978800:t>\n🎙️ Live <t:1804980600:F> (<t:1804980600:R>)';
const agenda=readAgenda(message);
assert.deepEqual(agenda.times,[1804978800,1804980600,1804983300]);
assert.deepEqual(moveAgenda(agenda,1804980600,30),{
  text:'Final <t:1804985100>\nDoors <t:1804978800:t>\n🎙️ Live <t:1804982400:F> (<t:1804982400:R>)',
  moved:[1804978800,1804982400,1804985100]
});
assert.equal(moveAgenda(agenda,1804980600,0).text,message);
assert.equal(moveAgenda(agenda,1804980600,-29).moved[1],1804978860);
for(const n of [-30,-31,10081,-10081,Infinity,NaN,1.4])assert(moveAgenda(agenda,1804980600,n).error);
for(const bad of ['','Hello','<t:1>\n<t:foo>','<t:4:X>','<t:2','<t:4102444800>','<t:4102444799000>','x'.repeat(4000)+'<t:5>'])assert(readAgenda(bad).error);
assert.match(readAgenda('Meeting <t:1>\n<p> <t:bad>').error,/line 2/);
assert(moveAgenda(readAgenda('<t:0>'),0,-1).error);
assert(moveAgenda(readAgenda('<t:4102444799>'),4102444799,1).error);
assert(moveAgenda(readAgenda('x'.repeat(3995)+'<t:1>'),1,1).error);
for(const format of ['','F','f','R','s','S','t','T','D','d']){
  const tag='<t:1000'+(format?':'+format:'')+'>';
  assert.equal(moveAgenda(readAgenda(tag),1000,1).text,tag.replace('1000','1060'));
}
const path='/discord-timestamp-generator/';
for(const page of ['tools','time-zone-converter'])assert(readFileSync('dist/'+page+'/index.html','utf8').includes('href="'+path+'"'));
assert(readFileSync('dist/sitemap-0.xml','utf8').includes('https://softwarejoe.com'+path));
console.log('Discord timestamp formats, calendar dates, offsets, repeated hours, invalid codes and links passed.');
