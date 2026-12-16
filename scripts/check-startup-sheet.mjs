import {startupWorkbook} from '../src/lib/startup-sheet.mjs';
import {strFromU8,unzipSync} from 'fflate';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Keep the two versions of the approved amount separate from the draft and the balance.
const log=unzipSync(readFileSync('dist/change-order-log.xlsx'));
for (const [i,totals] of [[1,[]],[2,[3500,90,3590,3000]],[3,[900,120,1020,900]]]){
  const sheet=strFromU8(log['xl/worksheets/sheet'+i+'.xml']);
  assert(sheet.includes('Approved,Pending,Declined')&&sheet.includes('Duplicate'));
  assert.equal((sheet.match(/<f>/g)||[]).length,20);
  for(const [j,n] of totals.entries()){
    const ref='ACFH'[j]+'7';
    const cell=sheet.split('<c r="'+ref+'"')[1].split('</c>')[0];
    assert(cell.includes('<v>'+n+'</v>'),ref+' on change log sheet '+i);
  }
}

const template=readFileSync('dist/startup-break-even.xlsx');
const defaults=[40,8,7500,150,100,6,40];
for(const [i,n] of [[0,1000001],[1,53],[2,-1],[3,NaN],[4,1e6],[5,1441],[6,1.1],[0,'40']]){
  const input=defaults.slice();
  input[i]=n;
  assert.throws(()=>startupWorkbook(template,input),RangeError);
}
const read=(archive,n)=>strFromU8(archive['xl/worksheets/sheet'+n+'.xml']);
const formulas=xml=>xml.match(/<f>[^<]+<\/f>/g);
const value=(xml,id)=>xml.split('<c r="'+id+'"')[1].split('</c>')[0].split('<v>')[1].split('</v>')[0];
const original=unzipSync(template);
for(const values of [defaults,[124,0,25000,150,200,6,40],[0,52,0,0,0,0,0],[1000000,1,9999999,0,999999,1440,9999],[600,8,20000,250,350,2,0],[12,15,1,5000,10,6,40]]){
  const book=unzipSync(startupWorkbook(template,values));
  const plan=read(book,1),weeks=read(book,2);
  for(const n of [1,2])assert.deepEqual(formulas(read(book,n)),formulas(read(original,n)));
  const text=strFromU8(book['xl/sharedStrings.xml']);
  assert(text.includes('your calculator')&&!text.includes('$47.69'));
  const [orders,wait,build,current,next,minutes,rate]=values;
  values.forEach((n,i)=>assert.equal(Number(value(plan,'B'+(i+4))),n));
  assert.equal(Number(value(weeks,'G1')),wait);
  for(let d=0;d<=52;d++){
    const row=d+4;
    const cost=build+12*(current*d+next*(52-d))/52-12*current;
    const perOrder=minutes*rate*(52-d)/60;
    const need=cost<=0?'0':!perOrder?'—':String(Math.ceil(cost/perOrder));
    const balance=orders*perOrder-cost;
    const cached=Number(value(weeks,'E'+row));
    assert(Math.abs(cached-balance)<.005);
    assert.equal(value(weeks,'F'+row),need);
    if(d===wait){
      assert.equal(Number(value(plan,'B18')),cached);
      assert.equal(value(plan,'B19'),need==='—'?'Unreachable':need);
    }
  }
}
const cost=readFileSync('dist/blog/how-much-does-custom-software-cost/index.html','utf8');
assert(cost.includes('/blog/custom-software-for-startups/?plan=dispatch#startup-example'));
console.log('Startup workbook preserved formulas and matched 318 launch scenarios including zero savings and week 52.');
