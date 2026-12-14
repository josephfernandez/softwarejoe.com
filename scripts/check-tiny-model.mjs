import assert from 'node:assert/strict';
import {train,draw,starter,examples,words} from '../src/lib/tiny-language-model.mjs';
import {readFileSync} from 'node:fs';
import {traceReply} from '../src/lib/reply.mjs';
const guide=readFileSync('dist/blog/how-does-ai-work/index.html','utf8');
const lines=[...guide.matchAll(/data-copies="(\d+)"[^>]*>[^]*?<span[^>]*>([^<]+)<\/span>/g)]
  .flatMap(([,copies,message])=>Array(+copies).fill(message));
assert.equal(lines.length,7);
for(const data of [lines, [...lines].reverse()]){
  const short=traceReply(data.join('\n'),2),long=traceReply(data.join('\n'),5);
  for(const result of [short,long]){
    assert.equal(result[0].context,'Your cabinets');
    assert.deepEqual(result.slice(0,3).map(r=>r.word),['will','arrive','on']);
    for (const step of result){
      assert.equal(step.lines.length,step.count);
      for(const line of step.lines)assert(data[line].toLowerCase().includes((step.context+' '+step.word).toLowerCase()));
    }
  }
  assert.deepEqual(short.map(r=>[r.count,r.total]),[[2,3],[2,2],[6,6],[4,7]]);
  assert.deepEqual(long.map(r=>[r.count,r.total]),[[2,3],[2,2],[2,2],[2,2]]);
  assert.equal(short[3].prompt,'Your cabinets will arrive on Friday');
  assert.equal(short[3].before,'Your cabinets will');
  assert.equal(short[3].seen,false);
  assert.equal(long[3].prompt,'Your cabinets will arrive on Monday');
  assert.equal(long[3].before,'');
  assert.equal(long[3].seen,true);
}
const chatbot=readFileSync('dist/blog/ai-chatbot-for-small-business/index.html','utf8');
assert(chatbot.includes('href="/blog/how-does-ai-work/#how-can-a-chatbot-invent-a-delivery-date"'));
assert(guide.includes('id="how-can-a-chatbot-invent-a-delivery-date"'));
console.log('All eight prediction steps and source matches verified in both message orders.');
const sample=examples.join('\n');
const model=train(sample,starter,4);
assert.deepEqual(model.choices.map(c=>[c.word,c.n]),[['rock',2],['cheese',1]]);
assert.equal(draw(model,0),'rock');
assert.equal(draw(model,.999),'cheese');
assert.equal(train(sample,starter,2).choices[0].p,.5);
assert.equal(train(sample+'\n'+examples[2]+'\n'+examples[2],starter,4).choices[0].p,.6);
assert.equal(train(sample,'',2).choices.length,0);
assert.equal(draw(train('one\ntwo','one',1),0),null);
assert.deepEqual(words("MÉTÉO! it’s 3..."),['météo','it’s','3']);
assert.equal(train('red red red red','red red',2).matches.length,2);
assert.throws(()=>train('a'.repeat(2001),'a',1));
assert.throws(()=>train('a','a',0));
for(let a=0;a<=16;a++)for(let b=0;b<=16;b++)for(let c=0;c<=16;c++){
  const data='X a\n'.repeat(a)+'x b\n'.repeat(b)+'x c\n'.repeat(c);
  const m=train(data,'X',1);
  const totals={a:0,b:0,c:0};
  for(let i=0;i<a+b+c;i++)totals[draw(m,(i+.5)/(a+b+c))]++;
  assert.deepEqual(totals,{a,b,c});
  for(const {word,p} of m.choices)assert.equal(p,totals[word]/(a+b+c));
}
console.log('Tiny language model verified against 4,913 distributions, overlapping phrases, unseen contexts and Unicode input.');
