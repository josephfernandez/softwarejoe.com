import assert from 'node:assert/strict';
import {reviews} from '../src/lib/fourth-tests.mjs';
import {readFileSync} from 'node:fs';
import {tag,challengeHash,fromHash,featured,utcDay,progress,complete,testFile} from '../src/lib/python-lab.mjs';
const cases=JSON.parse(readFileSync('src/lib/python-quiz.json','utf8'));
const day=utcDay(Date.UTC(2026,11,13)), n=cases.length;
assert.equal(n,28);
const notebook=JSON.parse(readFileSync('dist/python-debugging.ipynb','utf8'));
assert.equal(notebook.nbformat,4);
const cells=new Map(notebook.cells.map(cell=>[cell.id,cell]));
assert.equal(cells.size,notebook.cells.length);
assert.equal(reviews.length,4);
for(const cell of cells.values()){
  if(cell.cell_type==='code'){
    assert.equal(cell.execution_count,null);
    assert.deepEqual(cell.outputs,[]);
  }
}
for(const r of reviews){
  const id=tag(r.number-1);
  assert(cells.get('candidate-'+id).source.includes('return '+r.candidate));
  assert(cells.get('review-key').source.includes('('+r.arg+', '+r.want+')'));
  assert.notEqual(r.got,r.want);
}
assert.equal(new Set(cases.map(c=>c.title)).size,n);
assert.equal(utcDay(Date.UTC(2026,11,13,23,59,59)),day);
assert.equal(utcDay(Date.UTC(2026,11,14)),day+1);
for(const [i,c] of cases.entries()){
  const cell=cells.get('challenge-'+tag(i)).source;
  assert(cell.includes('return '+c.before));
  assert(cells.get('key').source.includes('return '+c.after));
  for(const t of c.tests)assert(cell.includes('('+t.arg+', '+t.expected+')'));
  assert.equal(c.tests.length,3);
  assert.equal(c.tests.filter(t=>t.expected!==t.actual).length,1);
  for(const offset of [-28,0,28,364])assert.equal(featured(day+i+offset,n),i);
  assert.equal(fromHash(challengeHash(i),n,5),i);
  const card=readFileSync('dist/python-cards/'+tag(i)+'.png');
  assert.equal(card.readUInt32BE(16),1200);
  assert.equal(card.readUInt32BE(20),900);
  assert(testFile(c,i).includes('return '+c.before+'\n'));
}
for(const hash of ['','#case-00','#case-29','#case-1','#case-2extra'])assert.equal(fromHash(hash,n,6),6);
const empty=progress(null,n);
for(const raw of ['no','{}','{"solved":[33]}'])assert.deepEqual(progress(raw,n),empty);
let state=complete(empty,0,day);
assert.deepEqual(complete(state,0,day),state);
for(let i=1;i<n;i++)state=complete(state,i,day+i);
assert.equal(state.streak,n);
assert.equal(state.solved.length,n);
assert.deepEqual(progress(JSON.stringify(state),n),state);
assert.equal(complete(state,0,day+n+1).streak,1);
console.log('28 Python challenges, daily rotation, image sizes, links and streak logic passed.');
console.log('The unexecuted notebook matches the 28 quiz exercises and four code reviews.');
