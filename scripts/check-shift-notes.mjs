import assert from 'node:assert/strict';
import {planPaste,rewriteShift} from '../src/lib/paste-shifts.mjs';

const empty=Array.from({length:14},()=>['','','']);
const plan=(text,rows=empty,offset=0)=>planPaste(text,rows,offset);
const note='9 PM to 5 AM\n4 AM to noon';
const issue=plan(note).conflict;
assert.deepEqual([issue.start,issue.end,issue.minutes],['04:00','05:00',60]);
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
const fmt=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
let cases=0;
for(let end=1;end<=720;end++){
  for(const start of [0,Math.floor(end/2),end-1,end,end+1]){
    const raw='21:00–'+fmt(end)+', 0\n'+fmt(start)+' to 17:00, 0';
    const result=plan(raw,empty,6);
    if(start>=end){assert(!result.error);continue}
    assert.equal(result.conflict.minutes,end-start);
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
