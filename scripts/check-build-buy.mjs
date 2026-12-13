import assert from 'node:assert/strict';
import {compare,examples} from '../src/lib/build-buy.mjs';

const basic=compare(examples,40,36);
assert.deepEqual(basic.totals,[1824000,1668000,1704000]);
assert.equal(basic.gap,36000);
assert.deepEqual(basic.spans.map(s=>[s.label,s.start,s.end]),[['Buy',1,21],['Connect',22,37],['Build',38,60]]);
assert.equal(compare(examples,0,36).totals[0],960000);
assert.equal(compare(examples.map(o=>o.name==='Connect'?{...o,hours:2.25}:o),40,36).label,'Connect + Build');
let seed=351;
function rand(cap){ seed=(48271*seed)%2147483647;return seed%cap; }
for(let i=0;i<500;i++){
  const wage=rand(10000001);
  const items=examples.map(({name})=>({name,setup:rand(100000000),fees:rand(100000001),hours:rand(1000001)}));
  if(i===0)for(const o of items)Object.assign(o,{setup:0,fees:0,hours:0});
  if(i===1)items[0].hours=50;
  const actual=compare(items.map(o=>({name:o.name,setup:o.setup/100,fees:o.fees/100,hours:o.hours/100})),wage/100,36);
  const labels=actual.spans.flatMap(s=>Array(s.end-s.start+1).fill(s.label));
  assert.equal(labels.length,60);
  for(let m=1;m<=60;m++){
    const totals=items.map(o=>Number(BigInt(o.setup)+BigInt(m)*(BigInt(o.fees)+(BigInt(o.hours)*BigInt(wage)+50n)/100n)));
    if(m===36)assert.deepEqual(actual.totals,totals);
    const names=items.filter((_,j)=>totals[j]===Math.min(...totals)).map(o=>o.name);
    assert.equal(labels[m-1],names.join(' + '));
  }
}
console.log('30,000 monthly comparisons passed, including three-way ties.');
