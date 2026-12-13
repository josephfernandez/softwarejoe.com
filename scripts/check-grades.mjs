import assert from 'node:assert/strict';
import { points, weighted, goalFor, projection } from '../src/lib/grades.mjs';

const basic=weighted([{grade:8700,weight:7000}],3000);
assert.deepEqual(goalFor(basic,9000,50),{need:9700,correct:49,miss:1,impossible:false,secured:false});
assert.equal(projection(basic,9000,9000).value,8790);
assert.deepEqual(goalFor(points(44800,500,100),9000,100),{need:9200,correct:92,miss:8,impossible:false,secured:false});
assert(goalFor(points(0,0,40),0,40).secured);
assert(goalFor(points(10,500,10),9000).impossible);
assert(projection(weighted([{grade:9000,weight:9999}],1),8999,9000).roundedUpToGoal);
assert.throws(()=>points(10001,100,20));
assert.throws(()=>weighted([],0));
assert.throws(()=>weighted([{grade:10000,weight:1000}],3000));
for(const [score,need,correct] of [[8500,9834,50],[9000,9500,48],[9500,9167,46]]){
  const m=weighted([{grade:8700,weight:5000},{grade:score,weight:2000}],3000);
  assert.equal(goalFor(m,9000,50).need,need);
  assert.equal(goalFor(m,9000,50).correct,correct);
}
let seed=36277;
const random=n=>{seed=seed*48271%2147483647;return seed%n};
for(let i=0;i<20000;i++){
  const exam=1+random(i%2?10000:100000);
  const n=i%2?1+random(100000):exam;
  const goal=random(10001);
  const current=random(10001);
  const project=random(10001);
  const extra=i%2?random(10001-exam):0;
  const possible=i%2?10000-exam-extra:random(100001);
  const earned=random(possible*100+1);
  const m=i%2?weighted([{grade:current,weight:possible},{grade:project,weight:extra}],exam):points(earned,possible,exam);
  const result=goalFor(m,goal,n);
  // Check both sides of the exact pass boundary with integer cross products.
  const pass=(score,units)=>i%2?
    BigInt(current*possible+project*extra)*BigInt(units)+BigInt(exam)*BigInt(score)*10000n>=BigInt(goal)*10000n*BigInt(units):
    (BigInt(earned)*BigInt(units)+BigInt(exam*100)*BigInt(score))*100n>=BigInt(possible+exam)*BigInt(units)*BigInt(goal);
  assert(pass(result.need,10000));
  if(result.need)assert(!pass(result.need-1,10000));
  assert.equal(result.impossible,!pass(n,n));
  assert.equal(result.secured,pass(0,n));
  if(!result.impossible){
    assert(pass(result.correct,n));
    assert(projection(m,result.correct,goal,n).meets);
    if(result.correct)assert(!projection(m,result.correct-1,goal,n).meets);
    if(result.correct)assert(!pass(result.correct-1,n));
    assert.equal(result.miss,n-result.correct);
  }
  assert.equal(projection(m,current,goal).meets,pass(current,10000));
}
console.log('20,000 grade plans checked at the exact target, including whole-question cutoffs.');
