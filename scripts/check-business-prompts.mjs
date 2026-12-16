import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tasks,promptPack} from '../src/lib/business-prompts.mjs';

const path='blog/how-to-use-ai-in-your-business/';
const read=file=>readFileSync('dist/'+file,'utf8');
const page=read(path+'index.html');
assert(read('tools/index.html').includes('/'+path+'#business-prompts'));
assert(page.includes('href="#business-prompts"'));
assert(page.includes('href="/small-business-ai-practice.pdf"'));
assert(page.includes('href="/small-business-ai-prompts.txt"'));
assert(read('small-business-ai-practice.pdf').startsWith('%PDF-'));
assert.equal(tasks.length,5);
assert.equal(new Set(tasks.map(t=>t.id)).size,5);
assert.equal(read('small-business-ai-prompts.txt'),promptPack);
for(const t of tasks){
  assert(page.includes('id="check-'+t.id+'"'));
  const {question,choices,answer,hint,why}=t.quiz;
  assert(question && hint && why && page.includes(question));
  assert.equal(choices.length,new Set(choices).size);
  assert.equal(choices[answer],{marketing:'Second loaf half off',leads:'A revised quote',reviews:'1 of 2',stock:'4 packs',sales:'$230'}[t.id]);
  assert.equal(page.split(' id="ai-'+t.id+'"').length,2);
  for(const line of [t.prompt,t.update]){
    assert(page.includes(line));
    assert.equal(promptPack.split(line).length,2);
  }
  for(const key of [t.first,t.revised,t.check]){
    assert(!promptPack.includes(key));
    assert(page.includes(key));
  }
}
const task=id=>tasks.find(t=>t.id===id);
for(const [when,arriving] of [['first',20],['revised',0]]){
  const need=75-28-arriving;
  const packs=Math.ceil(need/12);
  if(when==='revised')assert.equal(packs,Number.parseInt(task('stock').quiz.choices[task('stock').quiz.answer]));
  assert(task('stock')[when].includes(packs+' packs'));
  assert(task('stock')[when].includes((12*packs-need)+' spare'));
  assert(task('sales')[when].includes('$'+(120+80+50-20)));
  assert(task('marketing')[when].split(' ').length<40);
}
assert(!task('marketing').revised.includes('free'));
assert(!task('leads').revised.includes('$'));
assert(task('sales').revised.includes('$'+(120+80+50+120)));
console.log('Five AI tasks, ten messages, separate answers and worksheet links passed.');
