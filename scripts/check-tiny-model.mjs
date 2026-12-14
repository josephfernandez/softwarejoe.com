import assert from 'node:assert/strict';
import {train,draw,starter,examples,words} from '../src/lib/tiny-language-model.mjs';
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
