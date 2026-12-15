import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {freelance,pay,quote,sheet,money,hours} from '../src/lib/hourly-rate.mjs';
const params={goal:'78,000',monthly:1000,weekly:25,weeks:48};
const work=freelance(params);
assert.equal(work.rate,7500n);
assert.equal(work.hours,120000n);
assert.equal(work.revenue,9000000n);
assert.equal(money(work.revenue),'$90,000.00');
assert.equal(hours(100000n),'1000');
for(const [weekly,rate] of [[15,12500n],[20,9375n],[30,6250n]])
  assert.equal(freelance({...params,weekly}).rate,rate);
assert.equal(freelance({...params,goal:'78000.01'}).rate,7501n);
assert.equal(freelance({goal:1,monthly:0,weekly:3,weeks:1}).rate,34n);
const salary={amount:78000,weekly:40,weeks:52};
assert.equal(pay(salary).hourly,3750n);
assert.equal(pay({...salary,amount:'37.50',reverse:true}).annual,7800000n);
assert.equal(pay({amount:'.01',weekly:'.5',weeks:1,reverse:true}).annual,1n);
for(const [key,value] of [['weekly',0],['weekly','168.01'],['weeks',53],['weeks','2.5'],['weeks',0],['monthly',''],['monthly',-1],['goal','2,00'],['goal','-99'],['goal','1e9'],['goal','0'],['goal','1.001'],['goal','100000000']])
  assert.equal(freelance({...params,[key]:value}).field,key);
const job={fee:1200,planned:14,extra:3};
const revised=quote(work,job);
assert.equal(revised.capacity,1600n);
assert.equal(revised.effective,7059n);
assert.equal(revised.difference,-7500n);
assert.equal(quote(work,{...job,extra:0}).difference,15000n);
assert.equal(quote(work,{...job,extra:2}).difference,0n);
const cent=quote(work,{...job,fee:'1199.99',extra:2});
assert.equal(cent.capacity,1599n);
assert.equal(cent.effective,7500n);
assert.equal(cent.difference,-1n);
assert.equal(quote({rate:1001n},{fee:1,planned:'.01',extra:0}).required,11n);
for(const [key,value] of [['fee','0'],['extra',10001],['planned',0],['extra','']]){
  const bad=quote(work,{...job,[key]:value});
  assert.equal(bad.field,key);
  assert.throws(()=>sheet(work,bad),RangeError);
}
assert(sheet(work,revised).includes('Fee above or below target,-75.00'));
assert(!sheet(pay(salary)).includes('business costs'));
const html=readFileSync('dist/hourly-rate-calculator/index.html','utf8');
for(const id of ['salary','quote','fee','take','download','revision','formula'])assert(html.includes('id="'+id+'"'));
for(const href of ['/time-card-calculator/','/invoice-generator/#hourly','/contractor-estimate-template/'])assert(html.includes('href="'+href+'"'));
console.log('Hourly rates, salary, fee targets, rounding, CSV and tool links passed.');
