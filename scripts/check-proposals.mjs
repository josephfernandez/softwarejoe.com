import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cents,choices,review,compare,sample} from '../src/lib/proposal-review.mjs';

for(const value of ['-1','1e4','1.000','3,4','', '4.','Infinity','1 0','1,234,567,890','5.6.7']){
  assert.equal(cents(value),null);
}
assert.equal(cents(' $1,234.50 '),123450);
assert.equal(cents('999,999,999.99'),99999999999);
assert.equal(cents('0.9'),90);
const results=sample.map(bid=>review(bid));
assert.deepEqual(results.map(r=>r.total),[990000,870000]);
assert.equal(compare(results),'B costs $1,200.00 less in year one.');
assert.match(compare(results.slice().reverse()),/^A costs/);
assert.match(compare([results[0],results[0]]),/same/);
assert.match(compare([{total:1},{total:2}]),/\$0\.01/);
for(let n=0;n<4096;n++){
  const scope=Array.from({length:6},(_,i)=>choices[(n>>(i*2))&3]);
  for(const extras of ['','0','23.01']){
    const item=review({scope,prices:['7,123.57',extras,'89.98']});
    const ready=scope.every(s=>s==='Included'||s==='Extra')&&extras!==''&&(!scope.includes('Extra')||extras!=='0');
    assert.equal(item.total,ready?712357+(extras==='0'?0:2301)+12*8998:null);
    assert.equal(item.message.includes('7123'),false);
    if(!ready)assert(!compare([item,results[1]]).includes('less'));
  }
}
for(let n=1;n<=10000;n++){
  const amounts=[n*777,n*47,n*11];
  const prices=amounts.map(v=>(v/100).toFixed(2));
  assert.equal(review({...sample[0],prices}).total,n*956);
}
const page=readFileSync('dist/blog/custom-software-for-startups/index.html','utf8');
for(const anchor of ['proposal-slot','proposal-form','review-quotes','bid-scope','bid-copy']){
  assert.equal(page.split('id="'+anchor+'"').length,2,anchor);
}
console.log('12,288 quote and scope combinations plus 10,000 cent totals and proposal links passed.');
