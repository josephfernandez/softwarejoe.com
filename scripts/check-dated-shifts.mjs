import assert from 'node:assert/strict';
import {planPaste,rewriteShift} from '../src/lib/paste-shifts.mjs';
import {exportCard,importCard} from '../src/lib/time-card-file.mjs';
const days=(date,n)=>Array.from({length:n},(_,i)=>new Date(Date.parse(date+'T00:00:00Z')+i*86400000).toISOString().slice(0,10));
const blank=n=>Array.from({length:n},()=>['','','']);
const dates=days('2026-12-14',14);
const check=(s,order='',current=blank(14))=>planPaste(s,current,4,dates,order);
const week='Mon, Dec 14\t8:15 AM\t4:45 PM\t45\r\nTue, Dec 15\t\t\t\r\nWed, Dec 16\t10:00 PM\t6:00 AM\t30\r\n';
assert.equal(check(week).minutes,915);
assert.deepEqual(check(week).additions.map(a=>a.i),[0,2]);
assert.match(check('Thu, Dec 16\t08:00\t12:00\t0').error,/does not match/);
const header='Date, In, Out, Minutes\n';
const split='2026-12-14,15:00,19:00,5\n2026-12-14,08:00,12:00,10';
const card=blank(14);
const review=check(header+split,'',card);
assert(review.error&&!review.additions);
assert.deepEqual(card,blank(14));
assert.equal(review.split.pairs[0].day.lunch,180);
const combined=check(review.split.next);
assert.equal(combined.minutes,465);
assert.deepEqual(combined.additions[0].values,['08:00','19:00','15','12:00','15:00']);
card[0]=combined.additions[0].values;
assert.deepEqual(importCard(exportCard(dates[0],card,['','40','1.5'])).rows[0],card[0]);
assert.match(check(split,'',card).error,/already/);
const slashPair=split.replaceAll('2026-12-14','12/14/2026');
assert(!check(slashPair).split);
assert.equal(check(slashPair,'mdy').split.next,review.split.next);
const notes=planPaste('Monday 8 AM to noon and Monday 3 PM to 7 PM',blank(7),0,dates.slice(0,7));
assert(notes.split.pairs[0].blank);
assert.equal(check(notes.split.next).minutes,480);
const late='2026-12-21,08:00,12:00,0\n2026-12-21,22:00,04:00,0';
const multi=check(split+'\n'+late+'\n2026-12-23,08:00,10:00,\n2026-12-24,off');
assert.equal(multi.split.pairs.length,2);
const checked=check(multi.split.next);
assert.equal(checked.minutes,1185);
assert.deepEqual(checked.missing.map(a=>a.i),[9]);
assert.equal(check(check(late+'\n2026-12-22,03:00,08:00,0').split.next).conflict.minutes,60);
for(const bad of ['08:00,12:00,0','10:00,14:00,0','12:00,14:00,0','15:00,08:00,0',
  '15:00,09:00,0','15:00,17:00,120','15:00,17:00,-1','15:00,16:00,16:30,17:00,0','off',',',
  '15:00,17:00,0\n2026-12-14,18:00,19:00,0']){
  const result=check('2026-12-14,08:00,12:00,0\n2026-12-14,'+bad);
  assert(result.error&&!result.split&&!result.additions,bad);
}
const reversed=header+'2026-12-21,04:00,12:00,\n\n2026-12-20,21:00,05:00,0';
const problem=check(reversed).conflict;
assert.equal(problem.minutes,60);
assert.deepEqual(problem.edits.map(r=>r.line),[1,3]);
for(const edit of problem.edits){
  const text=rewriteShift(reversed,edit.line,edit.values);
  const plan=check(text);
  assert.equal(plan.minutes,900);
  assert.deepEqual(plan.additions.map(a=>a.i),[6,7]);
  assert.equal(plan.missing[0].line,1);
  const fixed=rewriteShift(text,1,[...plan.missing[0].values.slice(0,2),'30','','']);
  assert.equal(check(fixed).minutes,870);
  assert.equal(check(fixed).missing.length,0);
  assert(fixed.startsWith(header+'2026-12-21,'));
}
const lunch='Date\tIn\tLunch out\tBack in\tOut\tOther (min)\n2026-12-15\t09:00\t\t\t17:00\t';
assert.equal(check(rewriteShift(lunch,1,['09:00','17:00','30','',''])).minutes,450);
assert.equal(check('2026-12-14,22:00,23:30,00:15,06:00,5').minutes,430);
const prior=blank(14);prior[0]=['21:00','05:00','0'];
assert.match(check('2026-12-14,03:00,07:00',undefined,prior).error,/already/);
assert.deepEqual(check('2026-12-15,04:00,12:00',undefined,prior).conflict.edits.map(e=>e.line),[0]);
assert.deepEqual(prior[0],['21:00','05:00','0']);
for(const bad of ['2026-12-13,09:00,17:00','2026-12-28,09:00,17:00','2026-02-30,09:00,17:00',
 'Date,Out,In\n2026-12-14,08:00,16:00',header+'2026-12-14,08:00,12:00,13:00,17:00',
 '2026-12-14,08:00,12:00\n12:00,17:00','2026-12-14,08:00,12:00\n2026-12-14,13:00,15:00',
 '12/14/26,09:00,17:00','2026-12-14,off\n2026-12-14,09:00,17:00','',header]){
  assert(check(bad).error,bad);
}
const slash='12/14/2026\t9:00 AM\t5:00 PM\t30';
assert(check(slash).needsOrder&&check(slash).error);
assert(check(slash,'dmy').error);
assert.equal(check(slash,'mdy').minutes,450);
assert.equal(check('14/12/2026,09:00,17:00,30','dmy').minutes,450);
assert(check('2026-12-14,09:00,17:00\n12/14/2026,08:00,16:00','mdy').error.includes('twice'));
let checks=0;
for(const first of ['2024-02-26','2026-12-28','2027-03-08','2027-11-01']){
  for(const n of [7,14]){
    const range=days(first,n);
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      if(i===j)continue;
      const input=range[i]+'\t08:00\t16:00\t30\n'+range[j]+'\t23:00\t04:00\t0';
      const original=blank(n);
      const plan=planPaste(input,original,n-1,range);
      assert.deepEqual(original,blank(n));
      assert.deepEqual(plan.additions.map(a=>a.i),[i,j].sort((a,b)=>a-b));
      assert.equal(plan.minutes,750);
      for(const row of plan.additions)original[row.i]=row.values;
      const out=exportCard(first,original,['','40','1.5']);
      assert(out.includes(range[i]+',08:00,16:00,No,30,450'));
      assert(out.includes(range[j]+',23:00,04:00,Yes,0,300'));
      assert.equal(importCard(out).start,first);
      checks++;
    }
  }
}
console.log(checks+' dated shift pairs, spreadsheet dates, overnight edits, duplicate checks and exports verified.');
