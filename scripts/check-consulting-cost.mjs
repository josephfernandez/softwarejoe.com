import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {credits,thirty,creditUrl,csvPath,pdfPath} from '../src/lib/assessment-credits.mjs';
import {consultingCost,proposal,questions,price} from '../src/lib/consulting-cost.mjs';

assert.deepEqual(consultingCost(proposal),{stop:60000,project:320000,committed:395000,year:620000});
assert.match(questions(proposal),/\$3,950.*\$6,200/);
assert.equal(price(123456),'$1,234.56');
for(const [key,value] of [['assessment',-1],['monthly',1.5],['setup',NaN],['monthly',100000001],['credit',60001],['setup',59999],['minimum',37],['minimum',2.4],['minimum',-1]]){
  assert.throws(()=>consultingCost({...proposal,[key]:value}),RangeError);
}
let count=0;
for(const minimum of [0,1,3,12,18,36])for(const monthly of [0,1,10333,75000,100000000]){
  for(const assessment of [0,35001,150000,100000000])for(const setup of [0,9999,500000,100000000]){
    for(const credit of new Set([0,Math.min(assessment,setup)])){
      const result=consultingCost({assessment,setup,monthly,minimum,credit});
      let spend=assessment+setup-credit;
      assert.equal(result.project,spend);
      assert.equal(result.stop,assessment);
      for(let m=0;m<=36;m++){
        if(m===minimum)assert.equal(result.committed,spend);
        if(m===12)assert.equal(result.year,spend);
        spend+=monthly;
      }
      count++;
    }
  }
}
const html=readFileSync('dist/ai-consulting-for-small-business/index.html','utf8');
for(const value of ['$3,950','$6,200','id="quote-check"','id="consulting-cost"','https://twinsummit.ai/solutions/ai-consulting','https://pocketsquare.ai/small-business','https://www.sidecaradvisory.com/faq/']){
  assert.ok(html.includes(value),value);
}
assert.equal(thirty,4);
assert.deepEqual(credits.map(r=>[r.days,r.fee,r.starting]),[[30,299,false],[30,497,false],[30,1250,false],[30,4500,false],[60,1500,false],[90,1500,true]]);
const csv=readFileSync('dist'+csvPath,'utf8').trim().split(/\r?\n/);
assert.equal(csv.length,7);
for(const [i,r] of credits.entries()){
  assert(csv[i+1].includes(r.source)&&csv[i+1].includes(r.rule)&&html.includes(r.source));
}
assert(readFileSync('dist'+pdfPath).subarray(0,5).toString()==='%PDF-');
for(const page of [html,readFileSync('dist/research/index.html','utf8')]){
  for(const value of [creditUrl,csvPath,pdfPath,'#credit-data'])assert.ok(page.includes(value),value);
}
console.log(count+' proposal terms verified including assessment credits, no support, cents, minimums over a year and invalid fees.');
