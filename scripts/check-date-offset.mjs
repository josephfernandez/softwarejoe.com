import assert from 'node:assert/strict';
import {parse} from 'parse5';
import {gzipSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {compareDates,dateFile,deviceDate,spans} from '../src/lib/date-offset.mjs';
import {dateLinks,readPlan,readRace} from '../src/lib/date-links.mjs';
import {holidays} from '../src/lib/calendar.mjs';

import {shiftDate,nextDates} from '../src/lib/calendar-period.mjs';
const january=shiftDate('2027-01-31','add',0,1,0,0);
assert.equal(january.elapsed,28);
assert.deepEqual(nextDates(january),[['2027-02-28','2027-02-28'],['2027-03-31','2027-03-28'],['2027-04-30','2027-04-28']]);
assert.equal(shiftDate('2024-02-29','add',1,1,0,0).end,'2025-03-29');
assert.equal(shiftDate('2024-03-31','subtract',0,1,1,1).end,'2024-02-21');
assert.equal(shiftDate('2027-01-31','add',0,0,0,30).end,'2027-03-02');
for(const date of ['1900-02-29','2100-02-29','2025-04-31','','2027-02-03T00:00Z']){
  assert(shiftDate(date,'add',0,1,0,0).error);
}
for(const n of ['','-1','0.2','3e1',999999])assert(shiftDate('2027-01-31','add',0,n,0,0).error);
assert(shiftDate('2200-12-31','add',0,0,0,1).error);
assert(shiftDate('1900-01-01','subtract',0,0,0,1).error);
const optional=readFileSync('dist/days-from-today/index.html','utf8').match(/<script data-calendar-period(?:="")?>([\s\S]+?)<\/script>/);
assert(optional&&!/\bimport\s*\(/.test(optional[1]));
assert(gzipSync(optional[1]).length<3072,'Calendar period script exceeded 3 KiB compressed');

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
import {betweenDates,rangeLink} from '../src/lib/date-range.mjs';
let ranges=0;
for(let i=0;i<calendar.length;i+=5){
  for(const gap of [0,1,2,6,7,15,27,30,62,93,94,180,365,710]){
    if(!calendar[i+gap])continue;
    for(const include of [false,true])for(const federal of [false,true]){
      const a=calendar[i],b=calendar[i+gap];
      const r=betweenDates(a,b,include,federal);
      const reversed=betweenDates(b,a,include,federal);
      const all=calendar.slice(i+Number(!include),i+gap+1);
      const work=all.filter(d=>![0,6].includes(new Date(d).getUTCDay())&&!(federal&&holidays[d]));
      assert.equal(r.days,all.length);
      assert.equal(r.weeks*7+r.extra,r.days);
      assert.equal(r.business,work.length);
      assert.equal(r.business+r.weekends+r.closed.length,r.days);
      assert.equal(reversed.business,r.business);
      assert.equal(reversed.days,r.days);
      assert.deepEqual(rangeLink(reversed.hash),{start:b,end:a,include,federal});
      if(r.days<=93)assert.deepEqual(r.rows.filter(d=>d.kind==='weekday').map(d=>d.date),work);
      else assert.equal(r.rows.length,0);
      ranges++;
    }
  }
}
assert.equal(betweenDates('2024-02-28','2024-03-01').days,2);
assert.equal(betweenDates('2024-02-28','2024-03-01',false,true).business,null);
assert.equal(betweenDates('1900-01-01','2200-12-31',true).days,109938);
assert.equal(betweenDates('2027-01-04','2027-01-08',true,true).business,5);
assert.equal(betweenDates('2026-12-14','2026-12-27',true,true).business,9);
assert.equal(betweenDates('2026-12-14','2026-12-29',false,true).business,10);
for(const invalid of ['','1899-12-01','2026-02-29','2027-12-32','2201-01-01']){
  assert(betweenDates(first,invalid).error);
  assert.equal(rangeLink('#between='+first+','+invalid+',1,1'),null);
}
console.log(ranges+' date ranges verified in both directions.');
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
for(const n of [20,30])for(const flag of [0,1]){
  assert.deepEqual(readRace('#race=2027-03-01,'+n+','+flag),{start:'2027-03-01',days:n,federal:!!flag,automatic:false});
}
for(const invalid of ['#race=2027-02-29,30,1','#race=2030-01-01,20,1','#race=2200-12-20,20,0','#race=2026-12-18,80,0','#race=2026-12-18,30,2','#race=2026-12-18,30,0x','#days=20,1','#plan=2026-12-18,20,1']){
  assert.equal(readRace(invalid),null,invalid);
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
for(const page of ['days-from-today','business-days-calculator','embed/days-from-today']){
  const html=readFileSync('dist/'+page+'/index.html','utf8');
  const scripts=[...html.matchAll(/<script data-date-calculator(?:="")?>([\s\S]+?)<\/script>/g)];
  assert.equal(scripts.length,1,page);
  const code=scripts[0][1];
  assert(!/\bimport\s*\(/.test(code),page+' must work without additional scripts');
  assert(gzipSync(code).length<8192,page+' date script exceeded 8 KiB compressed');
}
const frame=readFileSync('dist/embed/days-from-today/index.html','utf8');
function checkStandalone(node){
  assert(!node.attrs?.some(a=>a.name==='src'||a.name==='srcset'||(node.tagName==='link'&&a.name==='href')),
    'Offline calculator needs an external file');
  if(node.tagName==='style')assert(!/url\(|@import/i.test(node.childNodes[0].value));
  for(const child of node.childNodes||[])checkStandalone(child);
}
checkStandalone(parse(frame));
assert(readFileSync('dist/days-from-today/index.html','utf8').includes('download="software-joe-date-calculator.html"'));
assert(frame.includes('noindex')&&frame.includes('no-referrer'));
assert(!/googletagmanager|gtag\(|google-analytics/.test(frame));
assert(!readFileSync('dist/sitemap-0.xml','utf8').includes('/embed/days-from-today/'));
console.log(checked+' date pairs, holiday boundaries, calendar files and discovery verified.');
