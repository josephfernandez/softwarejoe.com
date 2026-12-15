import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {salesMix} from '../src/lib/sales-mix.mjs';
const a={price:2000,cost:1000,units:5},b={price:10000,cost:8000,units:5};
const demo=salesMix(a,b,3000);
assert.equal(demo.current.margin,25);
assert.equal(demo.current.profit,15000);
assert.equal(demo.boundary.a,8);
assert.equal(demo.boundary.profit,12000);
assert(!demo.meets);
assert(salesMix(a,b,2500).meets);
assert.equal(salesMix(a,b,2000).range,'all');
assert.equal(salesMix(a,b,5001).range,'none');
assert.equal(salesMix({...a,cost:0},b,10000).boundary.a,10);
assert.equal(salesMix({...a,price:13333,cost:10000},{...b,units:0},2500).meets,false);
assert.equal(salesMix({...a,price:100000000,cost:99990001,units:99999},{price:100000000,cost:99900000,units:1},1).meets,false);
for(const bad of [{price:0},{cost:-1},{units:1.1},{price:100000001},{units:99996},{cost:NaN}])
  assert.throws(()=>salesMix({...a,...bad},b,3000),RangeError);
for(const t of [-1,10001,2.1,Infinity])assert.throws(()=>salesMix(a,b,t),RangeError);
assert.throws(()=>salesMix({...a,units:0},{...b,units:0},0),RangeError);
let seed=81261;
const pick=n=>(seed=seed*16807%2147483647)%n;
let cases=0;
for(let i=0;i<12000;i++){
  const total=1+pick(60),units=pick(total+1),target=pick(10001);
  const row=n=>({price:1+pick(100000),cost:pick(110000),units:n});
  const x=row(units),y=row(total-units),r=salesMix(x,y,target);
  const feasible=[];
  for(let k=0;k<=total;k++){
    const sale=k*x.price+(total-k)*y.price,cost=k*x.cost+(total-k)*y.cost;
    if((sale-cost)*10000>=target*sale)feasible.push(k);
    cases++;
  }
  assert.equal(r.meets,feasible.includes(units));
  if(!feasible.length)assert.equal(r.range,'none');
  else if(feasible.length===total+1)assert.equal(r.range,'all');
  else{
    const highA=feasible.at(-1)===total;
    assert.equal(r.range,highA?'A':'B');
    assert.equal(r.boundary.a,highA?feasible[0]:feasible.at(-1));
    assert.equal(r.boundary.b,total-r.boundary.a);
  }
}
const html=readFileSync('dist/markup-calculator/index.html','utf8');
for(const text of ['id="sales-mix"','id="mix-split"','id="mix-target"','8 of A and 2 of B','33.33%'])assert(html.includes(text),text);
console.log('Sales mix boundary checked against '+cases+' possible splits across 12,000 orders.');
