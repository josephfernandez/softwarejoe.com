import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {studyPlan,ical,localToday} from '../src/lib/practice-calendar.mjs';
import {tools} from '../src/lib/tool-releases.mjs';

const rows=JSON.parse(readFileSync('src/lib/python-quiz.json','utf8'));
assert.equal(localToday(new Date(2028,1,29,23,59)),'2028-02-29');
assert.equal(studyPlan('2028-02-26','weekdays',7,rows)[1].date,'2028-02-29');
assert.equal(studyPlan('2026-12-31','daily',7,rows)[1].date,'2027-01-01');
for(const value of ['2026-02-29','2026-13-05','2019-02-31','2027-01-','', '2026-12-25\r\nURL:example']){
  assert.throws(()=>studyPlan(value,'daily',7,rows),RangeError);
}
for(const pace of ['daily','weekly','weekdays']){
  for(const size of [7,14,28])for(const offset of [0,1,2,3,4,5,6]){
    const start='2028-02-'+(21+offset);
    const entries=studyPlan(start,pace,size,rows,[0,3,5]);
    assert.equal(entries.length,Math.min(size,25));
    assert.deepEqual(entries.slice(0,3).map(e=>e.i),[1,2,4]);
    let current=new Date(start);
    for(const entry of entries){
      if(pace==='weekdays')while([0,6].includes(current.getUTCDay()))current.setUTCDate(current.getUTCDate()+1);
      assert.equal(current.toISOString().slice(0,10),entry.date);
      current.setUTCDate(current.getUTCDate()+1);
      assert.equal(current.toISOString().slice(0,10),entry.end);
      if(pace==='weekly')current.setUTCDate(current.getUTCDate()+6);
    }
  }
}
const full=studyPlan('2027-03-01','daily',28,rows);
const result=ical(full);
assert.equal((result.match(/BEGIN:VEVENT/g)||[]).length,28);
assert(!result.includes('VALARM'));
assert(result.split('\r\n').every(x=>Buffer.byteLength(x)<=75));
assert(!result.replaceAll('\r\n','').includes('\n'));
assert.equal(studyPlan('2027-01-01','weekly',7,rows,rows.map((_,i)=>i)).length,0);
assert.throws(()=>ical([]),RangeError);

const feed=readFileSync('dist/tools.xml','utf8');
const inventory=readFileSync('dist/sitemap-0.xml','utf8');
assert(tools.every(t=>t.topic==='Work'));
assert.equal(new Set(tools.map(t=>t.path)).size,tools.length);
assert.equal((feed.match(/<item>/g)||[]).length,tools.length);
for(const [i,t] of tools.entries()){
  const canonical='https://softwarejoe.com'+t.path;
  assert(inventory.includes('<loc>'+canonical+'</loc>'));
  assert(feed.includes('<link>'+canonical+'</link>'));
  assert(feed.includes('<guid isPermaLink="true">'+canonical+'</guid>'));
  assert(Date.parse(t.published)<=Date.now());
  if(i)assert(Date.parse(t.published)<=Date.parse(tools[i-1].published));
}
for(const path of inventory.matchAll(/<loc>https:\/\/softwarejoe.com(.*?)<\/loc>/g)){
  const html=readFileSync('dist'+path[1]+'index.html','utf8');
  for(const name of ['rss','tools'])assert(html.includes('href="https://softwarejoe.com/'+name+'.xml"'));
}
console.log('63 practice schedules, calendar format, feed entries and auto-discovery checked.');
