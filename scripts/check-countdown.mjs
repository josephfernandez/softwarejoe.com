import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {milestoneFile,milestones,readMilestone,suggestedGoal,calendarFile,checkpoints,countTo,embedCode,nextDate,readTarget,squares} from '../src/lib/countdown.mjs';

const day=86400000;
const iso=ms=>new Date(ms).toISOString().slice(0,10);
const today='2026-12-15';
const now=new Date('2026-12-15T16:55:00Z');
assert.equal(nextDate(today,'01-01'),'2027-01-01');
assert.equal(nextDate('2027-12-25','12-25'),'2027-12-25');
assert.equal(nextDate('2027-12-26','12-25'),'2028-12-25');
for(const invalid of ['2026-02-29','2100-02-29','1899-12-31','2201-01-01','0000-00-00','2026-12-01&x','2026-04-31','2026-12-01"#','']){
  assert.equal(readTarget('#until='+invalid,today),null);
  assert.equal(countTo(today,invalid),null);
}
assert.equal(countTo('2028-02-28','2028-03-01').days,2);
assert.equal(countTo(today,'2027-01-01').detail,'2 weeks and 3 days · 13 weekdays');
assert.equal(readTarget('#until=2028-02-29',today),'2028-02-29');
const compact=day=>day.replaceAll('-','');
let tests=0;
for(const start of ['1901-01-01','2000-02-28','2026-12-15','2027-03-14','2027-11-07','2028-02-29','2100-02-28','2199-12-31']){
  for(let n=-100;n<=365;n++){
    const event=iso(Date.parse(start)+day*n);
    const result=countTo(start,event);
    assert.equal(result.days,Math.abs(n));
    assert.equal(result.direction,n>0?'until':n<0?'since':'today');
    assert.equal(readTarget(new URL(result.url).hash,today),event);
    assert(embedCode(result).includes('src="'+result.frame+'"'));
    const cells=squares(result);
    assert.equal(cells.length,Math.max(0,Math.min(n,90)));
    for(const [j,cell] of cells.entries()){
      assert.equal(cell.left,cells.length-j);
      assert.equal(Date.parse(event)-Date.parse(cell.date),day*cell.left);
      assert(cell.date>=start);
    }
    const dates=checkpoints(result);
    if(n<0){
      assert.equal(calendarFile(result,true,now),null);
      assert.deepEqual(dates,[]);
    }else{
      assert.equal(dates.at(-1).date,event);
      for(const all of [true,false]){
        const file=calendarFile(result,all,now);
        const wanted=(all?dates:dates.slice(-1)).map(row=>row.date);
        assert.deepEqual([...file.matchAll(/DTSTART;VALUE=DATE:(\d+)/g)].map(m=>m[1]),wanted.map(compact));
        assert.deepEqual([...file.matchAll(/DTEND;VALUE=DATE:(\d+)/g)].map(m=>m[1]),wanted.map(date=>compact(iso(Date.parse(date)+day))));
        assert.equal(new Set(file.match(/^UID:.+/gm)).size,wanted.length);
        assert.equal(file.match(/BEGIN:VCALENDAR/g).length,1);
        assert.equal(file.match(/END:VCALENDAR/g).length,1);
        assert.equal(file.match(/END:VEVENT/g).length,wanted.length);
        assert(file.split('\r\n').every(line=>Buffer.byteLength(line)<=75));
      }
    }
    tests++;
  }
}
assert.deepEqual(milestones(countTo('2027-04-10','2027-01-01'),100),[
  {label:'Day 100',date:'2027-04-10',relative:'Today'},
  {label:'100 days later',date:'2027-04-11',relative:'In 1 day'}
]);
for(const bad of ['0','-1','001','1.5',' 4','1e3','999999','4,1','1&start=today','']){
  assert.equal(readMilestone('#since=2024-02-29,'+bad,today),null);
}
assert.equal(readMilestone('#since=2100-02-29,100',today),null);
assert.equal(readMilestone('#since=2200-12-31,1',today),null);
assert.equal(milestoneFile(countTo(today,today),0,0,now),null);
let goals=0;
for(let yr=1900;yr<=2100;yr++){
  for(const md of ['01-01','02-28','03-01','12-31']){
    const target=yr+'-'+md;
    const result=countTo(today,target);
    const next=suggestedGoal(result.days);
    assert(next>result.days);
    for(const goal of [1,2,7,30,100,365,366,1000,10000,next]){
      const dates=milestones(result,goal);
      const [y,m,d]=target.split('-').map(Number);
      for(let index=0;index<2;index++){
        const expected=iso(Date.UTC(y,m-1,d+goal-1+index));
        const end=iso(Date.UTC(y,m-1,d+goal+index));
        assert.equal(dates[index].date,expected);
        if(md==='02-28'){
          const file=milestoneFile(result,goal,index,now);
          assert(file.includes('DTSTART;VALUE=DATE:'+compact(expected)+'\r\nDTEND;VALUE=DATE:'+compact(end)));
          assert(file.split('\r\n').every(line=>Buffer.byteLength(line)<=75));
        }
      }
      assert.deepEqual(readMilestone('#since='+target+','+goal,today),{target,goal:String(goal)});
      goals++;
    }
  }
}
console.log(goals+' milestone pairs and both counting conventions verified.');
const read=path=>readFileSync('dist/'+path,'utf8');
const frame=read('embed/countdown/index.html');
assert(frame.includes('noindex')&&frame.includes('no-referrer'));
assert(!/gtag\(|google-analytics|googletagmanager|<script[^>]+src=|<link|<img\b|<iframe/.test(frame));
assert(!read('sitemap-0.xml').includes('/embed/countdown/'));
assert(read('sitemap-0.xml').includes('/days-until-calculator/'));
for(const page of ['days-until-calculator','embed/countdown']){
  const body=read(page+'/index.html');
  const code=body.match(/<script data-date-calculator(?:="")?>([\s\S]+?)<\/script>/)[1];
  assert(gzipSync(code).length<8192);
}
console.log(tests+' countdown dates, overnight squares, share links, calendar exports and standalone widget verified.');
