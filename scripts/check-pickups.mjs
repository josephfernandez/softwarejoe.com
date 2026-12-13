import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyze,brief,valid,url,signals} from '../src/lib/pickups.mjs';

const lines=readFileSync('public/pickup-tests.csv','utf8').trimEnd().split(/\r?\n/);
assert.equal(lines.shift(),'Trace,Expected,Count rows,Order number only,Shop and order,Replay');
const seen=new Set();
const failures=[0,0,0];
let steps=0;
for(const line of lines){
  const [code,expected,count,shared,scoped,link]=line.split(',');
  assert(valid(code)&&!seen.has(code));
  seen.add(code);
  const {rows,notes}=analyze(code);
  const spec=brief(code);
  assert.equal(link,url(code));
  assert(spec.includes(link));
  assert.equal(rows.length,code.length);
  assert.equal((spec.match(/- \[ \] \d\./g)||[]).length,code.length);
  steps+=rows.length;
  let correct=[];
  for(let i=0;i<code.length;i++){
    const prefix=code.slice(0,i),event=code[i];
    correct.push(event==='X'?'Review':prefix.includes(event)?'Wait':event==='C'?'Elm':
      prefix.includes(event==='A'?'B':'A')?'Oak':'Wait');
    assert.equal(rows[i].label,signals[event].label);
  }
  assert.equal(correct.join(' / '),expected);
  for(const [index,out] of [count,shared,scoped].entries()){
    assert.equal(rows.map(r=>r.values[index]).join(' / '),out,code);
    if(out!==expected)failures[index]++;
  }
  assert.equal(notes[0].startsWith('The three'),count===expected&&shared===expected);
}
assert.equal(seen.size,1364);
assert.deepEqual(failures,[522,456,0]);
for(const invalid of ['a','Z','AB!','ABCABC','AB\n',null,1]){
  assert(!valid(invalid));
  assert.throws(()=>analyze(invalid));
}
assert.throws(()=>brief(''));
assert.equal(analyze('').rows.length,0);
console.log(seen.size,'pickup sequences match the SQLite CSV across',steps,'steps and three rules.');
