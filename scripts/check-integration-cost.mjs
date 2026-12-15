import assert from 'node:assert/strict';
import {integrationCosts,cheapestPeriods} from '../src/lib/integration-cost.mjs';
const example=[12500,3000,400,0,600,800,7000,200,3200,2500,100];
const sample=integrationCosts(example);
assert.deepEqual(sample.map(r=>[r.supplier,r.staff,r.total]),[
 [50000,216000,266000],[184000,72000,256000],[430000,36000,466000]
]);
assert.deepEqual(cheapestPeriods(sample),[
 {start:1,end:9,winners:[0]},{start:10,end:10,winners:[0,1]},
 {start:11,end:39,winners:[1]},{start:40,end:40,winners:[1,2]},
 {start:41,end:60,winners:[2]}
]);
assert.deepEqual(cheapestPeriods(integrationCosts(Array(11).fill(0))),[{start:1,end:60,winners:[0,1,2]}]);
const toCents=(a,b)=>Number((BigInt(a)*BigInt(b)+50n)/100n);
let n=0;
for(const a of [0,1,50,12500,1000000])for(const b of [0,1,3000,1000000]){
 for(const c of [0,1,100,600,1000000])for(const d of [0,125,400,3200,1000000]){
  const raw=[a,b,101,0,c,800,7000,200,d,2500,100];
  const rows=integrationCosts(raw);
  const expanded=cheapestPeriods(rows).flatMap(span=>Array(span.end-span.start+1).fill(span.winners));
  assert.equal(expanded.length,60);
  for(let m=1;m<=60;m++){
   const costs=[2,5,8].map(i=>toCents(a,raw[i])+m*(raw[i+1]+toCents(b,raw[i+2])));
   assert.deepEqual(expanded[m-1],[0,1,2].filter(i=>costs[i]===Math.min(...costs)));
   if(m===12)assert.deepEqual(rows.map(r=>r.total),costs);
   n++;
  }
 }
}
console.log(n+' integration comparisons checked with integer arithmetic, including ties and setup rounding.');
