import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generate, saveText, examples, formats, checks, questions, scorecard, tally} from '../src/lib/prompt-builder.mjs';
import {tasks} from '../src/lib/business-prompts.mjs';

const page = name => readFileSync('dist/'+name+'/index.html','utf8');
const html = page('ai-prompt-generator');
const guide = page('blog/how-to-use-ai-in-your-business');
assert.equal(examples.length,9);
assert.equal(new Set(examples.map(e=>e.id)).size,9);
assert.equal(generate(examples[0]),null);
assert.equal(generate({goal:'  '}),null);
for (const task of tasks) {
  assert(examples.some(e=>e.id===task.id));
  assert(guide.includes('href="/ai-prompt-generator/#'+task.id+'"'));
}
for (const example of examples.slice(1)){
  assert(html.includes('id="'+example.id+'"'));
  const {first,follow}=generate(example);
  assert(first.includes(example.goal) && first.includes(example.facts) && first.includes(formats[example.format]));
  assert(!first.includes(example.change));
  assert(follow.includes(example.change) && !follow.includes(example.test));
  const file=saveText({first,follow});
  assert(file.includes(first) && file.includes(follow) && !file.includes(example.test));
}
const own=generate({goal:'  My idea 🌎  ',facts:' ',change:'',format:'steps'});
assert(own.first.startsWith('My idea 🌎\n\n'));
assert(!own.first.includes('Context'));
assert(own.follow.includes('unsupported claims'));
assert(html.includes(generate(examples[1]).first));
assert(page('ai-consulting-for-small-business').includes('href="/ai-prompt-generator/#shelves"'));
assert(html.includes('href="/ai-consulting-for-small-business/#compare-consultants"'));
assert.equal(Object.keys(checks).length,8);
for(const sample of examples.slice(1)){
  const list=questions(sample);
  assert.equal(new Set(list).size,3);
  assert.equal(list,checks[sample.id]);
  for(const key of ['goal','format','change','facts']){
    assert.notDeepEqual(questions({...sample,[key]:'modified'}),list);
  }
}
const order=examples.find(e=>e.id==='shelves');
const report=scorecard(order,['yes','yes','no'],['','yes','no']);
assert(report.includes('A · 2 of 3 passed') && report.includes('B · 2 of 3 rated'));
assert(report.includes('B · unrated') && report.includes(order.facts) && report.includes(order.change));
assert(!generate(order).first.includes(order.change));
for(const x of ['','yes','no'])for(const y of ['','yes','no'])for(const z of ['','yes','no']){
  const values=[x,y,z];
  const blank=values.filter(v=>!v).length;
  assert.equal(tally(values),blank?(3-blank)+' of 3 rated':values.filter(v=>v==='yes').length+' of 3 passed');
}
assert.throws(()=>tally(['yes','no']));
assert.throws(()=>tally(['no','no','maybe']));
assert.throws(()=>scorecard(examples[0],[],[]));
console.log('Verified eight prompt pairs, comparison criteria, all 27 rating states, five guide links and custom tasks.');
