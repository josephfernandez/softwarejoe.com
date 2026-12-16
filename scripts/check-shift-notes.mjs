import assert from 'node:assert/strict';
import {readFileSync as readPairFile} from 'node:fs';
const timeCard=readPairFile('dist/time-card-calculator/index.html','utf8');
assert(timeCard.includes('id="bill-time"')&&timeCard.includes('href="#bill-time"'));
for(const path of ['/15','/15/']){
  const matches=JSON.parse(readPairFile('vercel.json','utf8')).redirects.filter(r=>r.source===path);
  assert.equal(matches.length,1);
  assert.equal(matches[0].destination,'/time-card-calculator/?utm_source=youtube&utm_medium=short&utm_campaign=fifteen_spoken');
  assert.equal(matches[0].permanent,false);
}
const widgetPage=readPairFile('dist/embed/shift-checker/index.html','utf8');
assert(widgetPage.includes('content="noindex"')&&widgetPage.includes('utm_campaign=two_shifts#paste'));
assert(!/<script[^>]+src=|<link[^>]+stylesheet|gtag\(|localStorage|fetch\(/i.test(widgetPage));
assert(!readPairFile('dist/sitemap-0.xml','utf8').includes('embed/shift-checker'));
assert(readPairFile('dist/time-card-calculator/index.html','utf8').includes('download="shift-checker.html"'));
import {reviewPair,describePair} from '../src/lib/shift-pair.mjs';
import {planPaste,rewriteShift} from '../src/lib/paste-shifts.mjs';

const empty=Array.from({length:14},()=>['','','']);
const plan=(text,rows=empty,offset=0)=>planPaste(text,rows,offset);
// Military times use the same overlap, date and unpaid break review as clock entries.
for(let i=0;i<1440;i++){
  const pad=n=>String(n).padStart(2,'0');
  const four=m=>pad(Math.floor(m/60))+pad(m%60);
  const a=four(i),b=four((i+485)%1440);
  const result=plan(a+'–'+b+', 35');
  assert.equal(result.minutes,450,a);
  assert.deepEqual(result.additions[0].values,plan(a+'\t'+b+'\t35').additions[0].values);
  assert.equal(result.days[0].overnight,i+485>=1440);
}
assert.equal(plan('2200,2345,0015,0600').minutes,450);
assert.equal(plan('1730–2400, 0').minutes,390);
assert.equal(plan('2359,2400,0').minutes,1);
assert.equal(plan('2200 to 0600').missing.length,1);
assert.equal(plan('2100-0500\n0400-1200').conflict.minutes,60);
assert.deepEqual(plan('0830,1700,30\n\n2200,0600,0').additions.map(a=>a.i),[0,2]);
for(const s of ['0000-2400','2400-0030','2200,2400,0015,0600','2200-2401','2360,0200','123,1530','2200,6 AM','0800–0800','23:59,24:00','8–5','0800–1700, 30.5'])assert(plan(s).error,s);
console.log('All 1,440 military start minutes, lunch punches, conflicts and midnight limits passed.');
const note='9 PM to 5 AM\n4 AM to noon';
const issue=plan(note).conflict;
assert.deepEqual([issue.start,issue.end,issue.minutes],['04:00','05:00',60]);
const pair=issue.handoff.map(item=>item.values);
const adjusted=reviewPair(pair,'04:30');
assert.equal(adjusted.minutes,null);
assert.equal(adjusted.gross,900);
assert.deepEqual(adjusted.missing,[1,2]);
assert.equal(adjusted.adjusted[0][1],'04:30');
assert.equal(adjusted.adjusted[1][0],'04:30');
assert.match(describePair(reviewPair(pair)),/04:00 to 05:00 appears twice/);
for(const bad of ['03:59','05:01','17:00','25:00','4:30'])assert(!reviewPair(pair,bad).adjusted);
assert.equal(plan('21:00,05:00\n02:00,03:30').conflict.handoff,null);
assert.equal(plan('21:00,05:00\n04:59,12:00').conflict.handoff,null);
const onCard=empty.slice();
onCard[0]=['21:00','05:00','30'];
assert.equal(plan('04:00,12:00',onCard,1).conflict.handoff,null);
const lunchPair=[['21:00','05:00','','04:00','04:15'],['04:00','12:00','','04:50','05:00']];
assert.equal(reviewPair(lunchPair,'04:30').minutes,875);
assert(!reviewPair(lunchPair,'04:10').adjusted);
assert(!reviewPair(lunchPair,'04:51').adjusted);
for(let i=0;i<=60;i++){
  const t=i===60?'05:00':'04:'+String(i).padStart(2,'0');
  const test=reviewPair([['21:00','05:00','30'],['04:00','12:00','0']],t);
  assert.equal(test.minutes,870);
  assert.equal(plan(test.adjusted.map(r=>r.join(',')).join('\n')).minutes,870);
}
for(const edit of issue.edits){
  const fixed=rewriteShift(note,edit.line,edit.values);
  const checked=plan(fixed);
  assert.equal(checked.minutes,900);
  assert.equal(checked.missing.length,2);
}
assert.equal(plan('noon – midnight, 45 min').minutes,675);
assert.equal(plan('9 am—5 pm, 30 min break').minutes,450);
assert.equal(plan('9 pm - 5 am, 0').missing.length,0);
assert.equal(plan('9 pm to 5 am, 0\noff\n4 am to noon').missing.length,1);
assert.equal(plan('22:00,23:45,00:15,06:00').missing.length,0);
assert.equal(plan('21:00,05:00\n02:00,03:30').conflict.minutes,90);
assert.equal(plan('21:00,05:00\n02:00,03:30').conflict.edits.length,1);
assert.equal(plan('21:00,04:30,04:59,05:00\n04:00,04:15,04:45,12:00').conflict.edits.length,0);
for(const invalid of ['9-5','7 to 3 pm','9 pm to 05:00','21:00 to 5 am','9 am–5 pm, -20','9 pm to 5 am, 5 hours','9 am to noon, 180','yesterday 9 AM to 5 PM','9 AM to 5 PM to 6 PM','9 AM to 5 PM, lunch','9 AM to noon, 1.5 min','1 PM to 13 PM','2 PM to midnight, 12 min extra'])assert(plan(invalid).error,invalid);

const prior=structuredClone(empty);
prior[6]=['21:00','05:00','0'];
const next=plan('04:00,12:00',prior,7).conflict;
assert.equal(next.edits.length,1);
assert.equal(next.edits[0].i,7);
const later=structuredClone(empty);
later[7]=['04:00','12:00','0'];
assert.deepEqual(plan('9 pm to 5 am',later,6).conflict.edits.map(e=>e.i),[6]);

const dates=Array.from({length:14},(_,i)=>'2026-12-'+(14+i));
const week=empty.slice(0,7);
const fromNote=(text,rows=week)=>planPaste(text,rows,1,dates.slice(0,rows.length));
assert.equal(fromNote('Mon 2200-0600, 30').minutes,450);
assert.equal(fromNote('Date, In, Out, Minutes\n'+dates[1]+', 1730, 2400, 15').minutes,375);
const natural='I worked 9 PM to 5 AM and 4 AM to noon the next day. My break field is blank. How many hours should I enter?';
const parsed=fromNote(natural);
assert.deepEqual(parsed.conflict.ranges,[[-180,300],[240,720]]);
assert.equal(parsed.conflict.minutes,60);
for(const edit of parsed.conflict.edits){
  const amended=fromNote(rewriteShift(parsed.noteRows,edit.line,edit.values));
  assert.equal(amended.minutes,900);
  assert.equal(amended.missing.length,2);
}
const twoDays='Monday 9 AM to 5 PM with a 30-minute unpaid break and Wed 8 AM to noon, 0';
assert.deepEqual(fromNote(twoDays).additions.map(a=>a.i),[0,2]);
assert.equal(fromNote(twoDays).minutes,690);
assert.match(fromNote(twoDays,empty).error,/two-week/);
assert.equal(fromNote('I worked from noon to 5 PM with no unpaid break.').missing.length,0);
assert.equal(fromNote('9am to 5pm with a 30 minute unpaid break').minutes,450);
assert.equal(fromNote('MON: 21:00–05:00\nTue, 04:00–06:00').conflict.minutes,60);
assert.equal(fromNote('Fri 9 pm to 1 am\nSun noon to 9 pm').missing.length,2);
for(const bad of ['Mon 9 to 5','Mon 09:00 to 17:00, 0\n9am to noon','Mon 9am to noon\nMonday noon to 5pm',
  'I worked 9am to noon and 3pm to 5pm','Yesterday 9am to 5pm','I worked 9am to noon. I took 30 min.',
  'Mon 9am to 5pm with 30 min paid break','Mon 9am to 5pm, -30 min','I worked 9am to 5pm with 1.5 hour break',
  'Monday 9am to noon, 30 min\nTuesday off?\nWed noon to midnight'])assert(fromNote(bad).error,bad);
for(let start=0;start<7;start++){
  const list=dates.slice(start,start+7);
  for(const [i,day] of ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].entries()){
    const result=planPaste(day+' 09:00–17:00, 0',week,0,list);
    assert.equal(result.additions[0].i,(7+i-start)%7);
  }
}

const fmt=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
let cases=0;
for(let end=1;end<=720;end++){
  for(const start of [0,Math.floor(end/2),end-1,end,end+1]){
    const raw='21:00–'+fmt(end)+', 0\n'+fmt(start)+' to 17:00, 0';
    const result=plan(raw,empty,6);
    if(start>=end){assert(!result.error);continue}
    assert.equal(result.conflict.minutes,end-start);
    assert.deepEqual(result.conflict.ranges,[[-180,end],[start,1020]]);
    assert.equal(result.conflict.edits.length,2);
    for(const edit of result.conflict.edits){
      const approved=plan(rewriteShift(raw,edit.line,edit.values),empty,6);
      assert.equal(approved.minutes,1200);
      cases++;
    }
  }
}
assert.deepEqual(empty,Array.from({length:14},()=>['','','']));
console.log(cases+' corrections checked across week boundaries, including midnight. Existing rows, breaks and ambiguous notes verified.');
