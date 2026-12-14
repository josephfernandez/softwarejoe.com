import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compareDates,dateFile,deviceDate,spans} from '../src/lib/date-offset.mjs';
import {dateLinks,readPlan} from '../src/lib/date-links.mjs';
import {holidays} from '../src/lib/calendar.mjs';

const shift=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+86400000*n).toISOString().slice(0,10);
const first='2026-01-01',last='2028-12-31';
const calendar=Array.from({length:1096},(_,i)=>shift(first,i));
assert.equal(calendar.at(-1),last);
let checked=0;
for(const federal of [true,false]){
  const dates=calendar.filter(d=>![0,6].includes(new Date(d).getUTCDay())&&!(federal&&holidays[d]));
  for(const start of calendar.filter((_,i)=>i%7===0||i%7===3)){
    const after=dates.findIndex(d=>d>start);
    const on=dates.findIndex(d=>d>=start);
    for(const n of [...spans,1,-1,-10,-90]){
      const expected=dates[n>0?(after<0?dates.length:after)+n-1:(on<0?dates.length:on)+n];
      const pair=compareDates(start,n,federal);
      assert.equal(pair.date,shift(start,n));
      if(!expected&&federal){assert.ok(pair.warning);continue}
      if(expected)assert.equal(pair.business,expected);
      const skipped=pair.holidays.length+pair.weekends;
      assert.equal(shift(start,n+Math.sign(n)*skipped),pair.business);
      checked++;
    }
  }
}
const entry=compareDates('2026-12-14',10,true);
assert.equal(entry.business,'2026-12-29');
assert.equal(compareDates('2024-02-28',1).date,'2024-02-29');
assert.equal(compareDates('2027-03-01',-1).date,'2027-02-28');
assert.equal(compareDates('2027-12-30',1,true).business,'2028-01-03');
for(const n of ['0',1.25,1001,-1001,'','3e1'])assert.ok(compareDates('2026-12-14',n).error);
for(const start of ['','2027-02-29','1899-12-31','2200-12-31'])assert.ok(compareDates(start,1).error);
assert.equal(deviceDate(new Date(2027,0,1,0,1)),'2027-01-01');
for(const kind of ['calendar','business']){
  const file=dateFile(entry,kind,new Date('2026-12-14T23:20:00Z'));
  assert(file.includes('DTSTAMP:20261214T232000Z'));
  assert(file.includes('DTSTART;VALUE=DATE:202612'+(kind==='calendar'?'24':'29')));
  assert(file.includes('DTEND;VALUE=DATE:202612'+(kind==='calendar'?'25':'30')));
  assert(file.split('\r\n').every(line=>Buffer.byteLength(line)<=75));
}
for(const path of ['tools.xml','tools/index.html','find.json','sitemap-0.xml','custom-software-development/index.html','business-days-calculator/index.html']){
  assert(readFileSync('dist/'+path,'utf8').includes('/days-from-today/'),path);
}
const sample=dateLinks('2026-12-14',-10,true);
assert.equal(sample.link,'https://softwarejoe.com/days-from-today/#plan=2026-12-14,-10,1');
assert(!sample.code.includes('2026-12-14'));
assert(sample.code.includes(sample.preview));
assert.deepEqual(readPlan(new URL(sample.preview).hash,'2027-02-02'),{start:'2027-02-02',days:-10,federal:true,automatic:true});
assert.deepEqual(readPlan(new URL(sample.link).hash,'2027-02-02'),{start:'2026-12-14',days:-10,federal:true,automatic:false});
for(const hash of ['#days=10,2','#plan=2027-02-29,10,1','#days=-1001,1','#days=0,1','#days=1,1"','#days=3e1,1'])
  assert.equal(readPlan(hash,'2026-12-14'),null);
assert.equal(dateLinks('2026-12-14','10" onload=',false),null);
const frame=readFileSync('dist/embed/days-from-today/index.html','utf8');
assert(frame.includes('noindex')&&frame.includes('no-referrer'));
assert(!/googletagmanager|gtag\(|google-analytics/.test(frame));
assert(!readFileSync('dist/sitemap-0.xml','utf8').includes('/embed/days-from-today/'));
console.log(checked+' date pairs, holiday boundaries, calendar files and discovery verified.');
