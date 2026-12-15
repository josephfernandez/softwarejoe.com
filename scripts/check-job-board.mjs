import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {act, original} from '../src/lib/job-board.mjs';

const stateKey = s => JSON.stringify(s);
const states = new Map([[stateKey(original),original]]);
let count = 0;
for (const before of states.values()) {
  Object.freeze(before);
  for(const action of ['resend','book','edit','refresh','approve']) {
    const {job, outcome} = act(before,action);
    assert(job.screen <= job.revision && job.approved <= job.revision);
    assert(job.revision >= before.revision && job.approved >= before.approved);
    if (job.booked) {
      assert.equal(job.approved,job.booked);
      assert.equal(job.revision,job.booked);
      assert.equal(job.screen,job.booked);
    }
    if (action==='resend') {
      assert.deepEqual(job,before);
      assert.equal(outcome,'duplicate');
    }
    if (action==='edit' && before.revision===3) {
      assert.deepEqual(job,{revision:4,approved:3,screen:3,booked:null});
    }
    if (action==='refresh') assert.deepEqual(job,{...before,screen:before.revision});
    if (action==='approve') assert.deepEqual(job,{...before,approved:before.revision});
    if (action==='book') {
      const expected=before.screen!==before.revision?'stale':
        before.approved!==before.revision?'pending':before.booked?'repeat':'booked';
      assert.equal(outcome,expected);
      if (outcome!=='booked') assert.deepEqual(job,before);
    }
    states.set(stateKey(job),job);
    count++;
  }
}
assert.equal(states.size,7);
const run=actions=>actions.reduce((s,a)=>act(s,a).job,original);
for(const order of [['approve','refresh'],['refresh','approve']]){
  const state=run(['book','edit','resend','book',...order,'book','resend','book']);
  assert.deepEqual(state,{revision:4,approved:4,screen:4,booked:4});
}
assert.throws(()=>act(original,'other'));
const read=p=>readFileSync('dist/'+p,'utf8');
const page=read('custom-software-development/index.html');
assert(page.includes('id="job-board"')&&page.includes('href="#job-board"'));
assert(page.includes('href="/job-tracker-test.csv"'));
const csv=read('job-tracker-test.csv');
assert.equal(csv.trim().split('\n').length,7);
assert(csv.includes('1842,Office,Add a $120 shelf')&&csv.includes('version 4 unchanged'));
for(const slug of ['when-to-replace-excel-with-a-web-app','how-much-does-custom-software-cost']){
  assert(read('blog/'+slug+'/index.html').includes('href="/custom-software-development/#job-board"'));
}
console.log('Job board verified across '+states.size+' reachable states, '+count+' transitions, both approval orders and linked guides.');
