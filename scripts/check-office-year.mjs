import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {officeYear,locations,describeDay,csvText} from '../src/lib/office-year.mjs';
import {readMeeting} from '../src/lib/zone-link.mjs';

const records=readFileSync('public/office-overlap-2027.csv','utf8').trim().split(/\r?\n/).slice(1);
assert.equal(records.length,240);
const seen=new Set();
let safe=0,zero=0,total=0;
for(const line of records){
  const [a,b]=line.split(',');
  const year=officeYear(a,b);
  const {days,earliest,latest}=year;
  assert(a!==b&&locations.includes(a)&&locations.includes(b));
  seen.add(a+' '+b);
  const minutes=days.map(r=>r.minutes);
  const high=Math.max(...minutes);
  assert.equal([a,b,days.length,year.total,minutes.filter(n=>!n).length,Math.min(...minutes),high,
    minutes.filter(n=>n===high).length,earliest,latest].join(','),line);
  assert.equal(days.length,261);
  if(earliest)safe++;
  if(!high)zero++;
  assert.equal(csvText(year).trim().split('\r\n').length,262);
  for(const day of days){
    total++;
    if(day.minutes){
      const share=readMeeting(describeDay(year,day.date).href);
      assert.equal(share.from,a);
      assert.equal(share.to,b);
      assert.equal(share.seconds*1000,day.utc.getTime());
    }
  }
}
assert.equal(seen.size,240);
assert.equal(safe,116);
assert.equal(zero,84);
const london=officeYear('America/New_York','Europe/London');
assert.deepEqual(london.counts,[[180,246],[240,15]]);
assert.equal(london.total,798*60);
assert.equal(london.latest,'11:30');
assert.match(describeDay(london,'2027-03-15').info,/London 13:00–17:00/);
assert.match(describeDay(london,'2027-03-29').info,/London 14:00–17:00/);
assert.match(describeDay(london,'2027-03-28').info,/Weekend/);
assert.match(describeDay(london,'2027-02-29').info,/Choose/);
const auckland=officeYear('America/Los_Angeles','Pacific/Auckland');
assert.equal(auckland.days.filter(r=>!r.minutes).length,53);
assert.match(describeDay(auckland,'2027-03-15').info,/next day/);
const main=readFileSync('dist/time-zone-converter/index.html','utf8');
const research=readFileSync('dist/research/index.html','utf8');
for(const html of [main,research]){
  assert(html.includes('office-overlap-2027.csv')&&html.includes('office-overlap-2027.py.txt'));
  assert(html.includes('https://softwarejoe.com/time-zone-converter/#dataset'));
}
assert(readFileSync('dist/find.json','utf8').includes('/time-zone-converter/#year'));
assert.deepEqual(JSON.parse(readFileSync('dist/office-offsets-2027.json','utf8')),JSON.parse(readFileSync('src/lib/office-offsets-2027.json','utf8')));
console.log(total+' office days across 240 directed pairs matched Python annual summaries. '+safe+' have a fixed start and '+zero+' never overlap.');
