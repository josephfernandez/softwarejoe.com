import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checks,report,result,summary} from '../src/lib/chatbot-test.mjs';
import {balance, dollars, estimate, example, fields, threshold} from '../src/lib/chatbot-cost.mjs';

const base=example();
const sample=values=>estimate({...base,...values});
assert.equal(balance(sample({}).a.balance),'Breaks even');
assert.equal(dollars(sample({}).a.cost),'$140.00');
assert.equal(dollars(sample({}).b.cost),'$150.00');
assert.equal(balance(estimate(example(1)).a.balance),'$60.00 short');
assert.equal(dollars(estimate(example(2)).b.cost),'$127.50');
assert.equal(sample({outcomes:'66'}).difference,50);
assert.equal(sample({outcomes:'67'}).difference,-25);
assert.equal(sample({includedB:'20',baseB:'5'}).difference,0);
for(const key in fields){
  for(const value of ['','-1','1e4','1000001','0.007','NaN','Infinity']){
    assert.equal(sample({[key]:value}).key,key);
  }
}
for(const key of ['outcomes','helped'])assert.equal(sample({[key]:'101'}).key,key);
assert.ok(sample({review:'0.5'}).error);
assert.equal(sample({saved:'0'}).a.needed,null);
assert.equal(sample({baseA:'0',unitA:'0',setup:'0',rate:'0'}).a.needed,0);
assert.match(threshold(sample({saved:'.1'}).b,100),/exceeds/);
assert.equal(sample({chats:'50',outcomes:'50',helped:'0'}).a.bill,4000);
const max=Object.fromEntries(Object.entries(fields).map(([k,f])=>[k,String(f[2])]));
const huge=estimate({...max,includedA:'0',includedB:'0'});
for(const n of [huge.value,huge.a.cost,huge.b.cost,huge.a.balance])assert(Number.isSafeInteger(n));

// Exhaust the 100-chat example without assuming that paid outcomes saved time.
for(let n=0;n<=100;n++)for(let helped=0;helped<=100;helped++){
  const {a,b,lastCheaper,lastEqualOrLess}=sample({outcomes:String(n),helped:String(helped)});
  assert.equal(lastCheaper,66);
  assert.equal(lastEqualOrLess,66);
  assert.equal(a.balance,(200*helped-14000)*6000);
  assert.equal(b.balance,(200*helped-9000-75*n)*6000);
  assert.equal(a.needed,70);
  assert.equal(b.needed,Math.ceil((9000+n*75)/200));
}
// Test the break-even ceiling on fractional cents with an independent unit calculation.
for(let i=1;i<=1500;i++){
  const rate=i*17%10000+1,minutes=i*31%901+1;
  const quote=sample({baseB:String(i%60),includedB:String(i%34),unitB:String(i%7)});
  for(let n=0;n<=100;n++){
    const price=i%60+Math.max(n-i%34,0)*(i%7);
    assert.equal(n<=quote.lastCheaper,price<50);
    assert.equal(n<=quote.lastEqualOrLess,price<=50);
  }
  const {b}=sample({rate:(rate/100).toFixed(2),saved:(minutes/100).toFixed(2),review:'75',setup:'42.11'});
  const annual=BigInt(6000*12+4211)*6000n+BigInt(75*12*100*rate);
  const annualPerChat=BigInt(12*minutes*rate);
  const k=BigInt(b.needed);
  assert(k*annualPerChat>=annual&&(k-1n)*annualPerChat<annual);
}
const tests=checks();
assert.deepEqual(['Answer','Ask a follow-up','Bring in a person'].map(k=>tests.filter(t=>t.kind===k).length),[5,3,2]);
assert.equal(summary(tests).checked,0);
assert.equal(new Set(tests.map(row=>row.question)).size,10);
for(const test of tests)test.rating=1;
assert.equal(summary(tests).checked,8);
assert.equal(result(tests[8]),'Check inbox');
tests[8].inbox=true;
tests[9].rating=3;
tests[0].rating=2;
assert.equal(summary(tests).correct,8);
assert.equal(summary(tests).checked,10);
assert.equal(summary(tests).review,9);
assert.match(report(tests),/Inbox verified/);
assert.match(report(tests),/Missed handoff/);
tests[6].expected=' ';
assert.equal(summary(tests).checked,9);
assert.equal(summary(tests).pending,6);
assert.equal(summary(checks()).checked,0);
const path='blog/ai-chatbot-for-small-business/';
const html=readFileSync('dist/'+path+'index.html','utf8');
for(const id of ['chatbot-test','test-case','test-question','test-rating','test-inbox','test-save'])assert(html.includes('id="'+id+'"'));
assert(html.includes('id="chatbot-cost"')&&html.includes('/chatbot-cost-audit.xlsx'));
assert.ok(readFileSync('dist/chatbot-cost-audit.xlsx').subarray(0,2).toString()==='PK');
console.log('10,201 chatbot billing and savings pairs, 1,500 fractional thresholds and quote edge cases passed.');
