import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {questions,inviteUrl} from '../src/lib/quick-check.mjs';

const html=readFileSync('dist/learn/index.html','utf8');
assert.deepEqual(questions.map(q=>q.answer),['12 min','20%','6 pairs']);
for(const q of questions){
  assert.equal(q.choices.filter(v=>v===q.answer).length,1);
  assert.equal(new Set(q.choices).size,3);
  assert(html.includes(q.prompt));
}
const url=new URL(inviteUrl);
assert.equal(url.origin,'https://softwarejoe.com');
assert.equal(url.pathname,'/learn/');
assert.equal(url.hash,'#bug-hunt');
assert(html.includes('id="bug-hunt"'));
assert.equal(url.search,'?utm_source=bug_hunt&utm_medium=referral&utm_campaign=three_checks');
console.log('Three engineering puzzles, their unique solutions and score-free sharing link verified.');
