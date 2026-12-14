import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {labor,workDays} from '../src/lib/hourly-charge.mjs';
import {invoice} from '../src/lib/invoice.mjs';
import {exportCard} from '../src/lib/time-card-file.mjs';

const sample=readFileSync('public/sample-time-card.csv','utf8');
const shifts=workDays(sample);
assert.equal(shifts.reduce((sum,row)=>sum+row.minutes,0),4470);
assert.deepEqual(shifts[3],{date:'2027-02-04',minutes:450});
assert.deepEqual(workDays(sample.replace('465,7:45','12345,garbage')),shifts);
assert.throws(()=>workDays(sample.replace('08:15','09:67')));
assert.throws(()=>workDays(''));
const rows=[['22:00','06:00','15','23:55','00:10'],['07:00','09:00','10','',''],...Array.from({length:5},()=>['','','','',''])];
const settings=['999.99','1','2'];
const file=exportCard('2028-02-28',rows,settings);
assert.deepEqual(workDays(file),[{date:'2028-02-28',minutes:450},{date:'2028-02-29',minutes:110}]);
assert.throws(()=>workDays(file.replace('07:00','05:00')));
assert.deepEqual(labor({minutes:'70',rate:'90'}).line,['Labor · 1 h 10 min at $90.00/hr','1','105.00','charge']);
assert.equal(labor({hours:'1',minutes:'20',exclude:'10',rate:'90'}).charge,10500);
for(const values of [{hours:'0'},{hours:'1.2'},{exclude:'61'},{exclude:'-1'},{rate:'1.234'},{rate:'0'},{rate:'1e2'},{rate:'1000000'},{minutes:'-1'},{hours:'2',rate:'999999.99'}]){
  assert(labor({hours:'1',rate:'90',...values}).error);
}
for(const rate of [103,1799,4500,11099,32527]){
  for(let i=1;i<=1440;i++){
    const {line,billed}=labor({minutes:String(i),rate:(rate/100).toFixed(2)});
    const [,qty,price,kind]=line;
    const expected=Number((BigInt(rate*i)+30n)/60n);
    assert.equal(invoice([[kind,qty,price]]).due,expected);
    assert.equal(i,billed);
  }
}
for(const source of ['','time-card-calculator/','time-to-decimal/']){
  assert(readFileSync('dist/'+source+'index.html','utf8').includes('href="/invoice-generator/#hourly"'));
}
console.log('Checked 7,200 exact-minute invoice charges plus shift selection inputs, CSV totals, breaks and overnight overlap.');
