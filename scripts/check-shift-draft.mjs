import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {encodeDraft,decodeDraft} from '../src/lib/shift-draft.mjs';
import {timesheet} from '../src/lib/time.mjs';

const start='2028-02-29';
const blank=(width,n)=>Array.from({length:n},()=>Array(width).fill(''));
const time=i=>String(Math.floor(i/60)).padStart(2,'0')+':'+String(i%60).padStart(2,'0');
let cases=0;
for(const n of [7,14])for(const w of [3,5]){
  const rows=blank(w,n);
  assert.equal(encodeDraft(start,rows),null);
  for(let m=0;m<1440;m++){
    const last=rows[n-1];
    last[0]=time(m);
    last[1]='';
    const partial=encodeDraft(start,rows);
    assert.deepEqual(decodeDraft(partial),{start,rows});
    assert(timesheet(decodeDraft(partial).rows,'','40','1.5').error);
    last[1]=time((m+480)%1440);
    last[2]='15';
    if(w===5){
      last[3]=time((m+180)%1440);
      last[4]=time((m+210)%1440);
    }
    const text=encodeDraft(start,rows);
    assert.deepEqual(decodeDraft(text),{start,rows});
    assert.equal(timesheet(decodeDraft(text).rows,'','40','1.5').minutes,w===5?435:465);
    last.fill('');
    cases++;
  }
}
const rows=blank(5,14);
rows[0][0]='08:00';
for(const start of ['2027-02-29','9999-01-01','<script>',null])assert.equal(encodeDraft(start,rows),null);
for(const bad of [null,[],Array(7),rows.slice(0,9),[[],...rows.slice(1)],[['12:60','14:00','0','',''],...rows.slice(1)]]){
  assert.equal(encodeDraft(start,bad),null);
}
for(const bad of ['-1','30.5','1440','12:55','<script>',' 10',NaN,null]){
  rows[0][2]=bad;
  assert.equal(encodeDraft(start,rows),null);
}
for(const bad of ['{}','null','unreadable',' '.repeat(2049),JSON.stringify({start,rows:blank(3,7)}),
  JSON.stringify({start,rows:[['08:00','',''],...blank(3,6)],rate:22})])assert.equal(decodeDraft(bad),null);
const page=readFileSync('dist/time-card-calculator/index.html','utf8');
for(const id of ['draft','draft-save','draft-open','draft-delete'])assert(page.includes('id="'+id+'"'));
console.log(cases+' partial and complete time card drafts round-tripped. Invalid dates, shifts and extra keys rejected.');
