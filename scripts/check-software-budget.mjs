import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {unzipSync,strFromU8} from 'fflate';
import {budgetValues,makeBudget} from '../src/lib/software-budget.mjs';

import {seatCost} from '../src/lib/seat-cost.mjs';
assert.deepEqual(seatCost(10,2500,900000,12500),{monthly:25000,annual:300000,subscription:900000,build:1350000,first:16,tie:15});
assert.deepEqual(seatCost(1,500),{monthly:500,annual:6000,subscription:18000});
assert.equal(seatCost(1,0,0,0).first,null);
assert.equal(seatCost(1,1,0,0).first,1);
assert.equal(seatCost(100000,10000000,3001000000000,100000000).subscription,36000000000000);
for (const invalid of [[0,10],[1.2,1],[100001,1],[1,0.1],[1,-1],[1,Infinity],[1,10000001],[1,1,-1,0],[1,1,0,100000001]]) {
  assert.throws(()=>seatCost(...invalid),RangeError);
}
for (let n=1;n<=5000;n++){
  const p=n%617+1, setup=n*155, fee=n%31;
  const {first,tie,build,subscription}=seatCost(n,p,setup,fee);
  assert.equal(subscription,36*n*p);
  assert.equal(build,setup+36*fee);
  assert(first*36*p>build && (first-1)*36*p<=build);
  assert.equal(tie,(first-1)*36*p===build?first-1:null);
}
const guide=readFileSync('dist/blog/how-much-does-custom-software-cost/index.html','utf8');
assert(guide.includes('id="per-user"')&&guide.includes('At 15 users the costs tie.')&&guide.includes('id="three-sample-software-budgets"'));
assert(guide.includes('id="budget-excel"')&&guide.includes('href="/software-budget.xlsx"'));
const file=readFileSync('dist/software-budget.xlsx');
const sheet=(bytes,i=1)=>strFromU8(unzipSync(bytes)['xl/worksheets/sheet'+i+'.xml']);
const original=sheet(file),log=sheet(file,2);
assert.equal((log.match(/<f>IF\(COUNTA/g)||[]).length,200);
assert(log.includes('sqref="C5:C204"'));
assert(original.includes('SUMIF(Invoices!$C$5:$C$204,A13,Invoices!$D$5:$D$204)'));
const examples=[[48,12,12,125,0,125],[140,23,28,125.97,123.45,28.06],[260,60,80,125,0,400],[140,0,28,125,0,200],[0,0,0,0,1500,0],[100000,100000,100000,100000,10000000,1000000]];
for(const values of examples){
  const out=makeBudget(file,values);
  const xml=sheet(out);
  assert.equal(sheet(out,2),log);
  assert.equal(xml.replace(/<v>.*?<\/v>/g,''),original.replace(/<v>.*?<\/v>/g,''));
  if(values===examples[0])assert.equal(xml,original);
  for(const [id,n] of Object.entries(budgetValues(values))){
    const match=xml.match(new RegExp('<c r="'+id+'"[^>]*>(?:<f>[^<]*</f>)?<v>([^<]+)</v>'));
    assert.equal(Number(match[1]),n);
  }
}
for(let j=0;j<2500;j++){
  const h=j%480,i=j%35,t=j%100,r=(j*97)%50000,s=j*123,m=j*14;
  const values=budgetValues([h,i,t,r/100,s/100,m/100]);
  const expected=(h+i+t)*r+s+12*m;
  assert.equal(values.B18,expected/100);
  assert.equal(values.D18,values.B18);
  for(const [index,rate] of [10506,12597,15263].entries()){
    const test=(h+i+t)*rate+s+12*m;
    assert.equal(values['C'+(index+21)],test/100);
    assert.equal(values['D'+(index+21)],(test-expected)/100);
  }
}
for(const bad of [NaN,-1,100001,Infinity,0.001,'=1'])assert.throws(()=>budgetValues([12,0,1,bad,0,10]),RangeError);
assert.throws(()=>budgetValues([12.5,0,1,50,0,0]),RangeError);
console.log('Software budget passed 2,500 estimates, six Excel exports, rate changes and invoice mapping.');
