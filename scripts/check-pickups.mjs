import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyze,brief,valid,url,signals} from '../src/lib/pickups.mjs';

const lines=readFileSync('public/pickup-tests.csv','utf8').trimEnd().split(/\r?\n/);
assert.equal(lines.shift(),'Trace,Expected,Count rows,Order number only,Shop and order,Replay');
const seen=new Set();
const failures=[0,0,0];
let steps=0;
for(const line of lines){
  const [code,expected,count,shared,scoped,link]=line.split(',');
  assert(valid(code)&&!seen.has(code));
  seen.add(code);
  const {rows,notes}=analyze(code);
  const spec=brief(code);
  assert.equal(link,url(code));
  assert(spec.includes(link));
  assert.equal(rows.length,code.length);
  assert.equal((spec.match(/- \[ \] \d\./g)||[]).length,code.length);
  steps+=rows.length;
  let correct=[];
  for(let i=0;i<code.length;i++){
    const prefix=code.slice(0,i),event=code[i];
    correct.push(event==='X'?'Review':prefix.includes(event)?'Wait':event==='C'?'Elm':
      prefix.includes(event==='A'?'B':'A')?'Oak':'Wait');
    assert.equal(rows[i].label,signals[event].label);
  }
  assert.equal(correct.join(' / '),expected);
  for(const [index,out] of [count,shared,scoped].entries()){
    assert.equal(rows.map(r=>r.values[index]).join(' / '),out,code);
    if(out!==expected)failures[index]++;
  }
  assert.equal(notes[0].startsWith('The three'),count===expected&&shared===expected);
}
assert.equal(seen.size,1364);
assert.deepEqual(failures,[522,456,0]);
for(const invalid of ['a','Z','AB!','ABCABC','AB\n',null,1]){
  assert(!valid(invalid));
  assert.throws(()=>analyze(invalid));
}
assert.throws(()=>brief(''));
assert.equal(analyze('').rows.length,0);
console.log(seen.size,'pickup sequences match the SQLite CSV across',steps,'steps and three rules.');

// Exercise the actual startup calculator, including the last week of year one.
const {runInNewContext}=await import('node:vm');
const elements=new Map();
function control(selector){
  if(!elements.has(selector))elements.set(selector,{
    setAttribute(name,value){this[name]=value},
    addEventListener(type,fn){this[type]=fn},
    get valueAsNumber(){return Number(this.value)}
  });
  return elements.get(selector);
}
const orders=control('#weekly-orders'),delay=control('#launch-weeks');
orders.value=orders.defaultValue='20';
control('#order-count').value=control('#order-count').defaultValue='20';
delay.value=delay.defaultValue='0';
for(const [key,n] of Object.entries({build:7500,rate:40,current:150,new:100,saved:6})){
  const el=control('#startup-'+key);
  el.value=el.defaultValue=String(n);
}
const sent=[];
runInNewContext(readFileSync('public/startup-example.js','utf8'),{
  document:{getElementById:()=>({querySelector:control,addEventListener(){}}),querySelector:control},
  window:{addEventListener(){},gtag:(...a)=>sent.push(a)}
});
assert.equal(sent.length,0);
control('#launch-eight').onclick();
assert.equal(control('#startup-balance').textContent,'$47.69 above break-even');
assert.equal(control('#launch-plan').hidden,false);
assert.match(control('#launch-countdown').href,/^\/days-until-calculator\/#until=\d{4}-\d{2}-\d{2}$/);
delay.value='9';
delay.input();
assert.equal(control('#startup-balance').textContent,'$123.85 short of break-even');
control('#launch-reset').onclick();
assert.equal(control('#startup-balance').textContent,'$2,740 short of break-even');
for(let wait=0;wait<=52;wait++){
  delay.value=String(wait);
  for(let count=0;count<=100;count++){
    orders.value=String(count);
    orders.input();
    const staff=count*(52-wait)*6/60*40;
    const expense=7500+12*(wait*150+(52-wait)*100)/52;
    const delta=staff+1800-expense;
    assert.equal(control('#launch-plan').hidden,wait===0);
    const label=control('#startup-balance').textContent;
    const sign=label.includes('short')?-1:1;
    assert.equal(sign*Math.round(Number(label.replace(/[^0-9.]/g,''))*100),Math.round(delta*100));
    const threshold=control('#order-threshold').textContent;
    if(wait===52)assert.match(threshold,/No order volume/);
    else{
      const n=Number(threshold.replace(/[^0-9]/g,''));
      assert(n*(52-wait)*4>=expense-1800);
      assert((n-1)*(52-wait)*4<expense-1800);
    }
  }
}
// Cross-check the latest launch against a direct scan of the 53 possible delays.
let comparisons=0;
for(const price of [0,4,520,7500,9999999])
for(const [prior,next] of [[100,0],[150,100],[500,500],[0,500]])
for(const [rate,minutes] of [[0,6],[4,0],[40,6],[60,1],[89,17],[9999,1440]])
for(const volume of [0,1,20,40,100]){
  for(const [key,n] of Object.entries({build:price,current:prior,new:next,rate,saved:minutes})){
    control('#startup-'+key).value=String(n);
  }
  orders.value=String(volume);
  const days=[];
  for(let w=0;w<=52;w++){
    const total=volume*(52-w)*minutes*rate/60+12*(prior-next)*(52-w)/52-price;
    if(total>=-1e-8)days.push(w);
    if(![0,8,9,52].includes(w))continue;
    delay.value=String(w);
    delay.input();
    const label=control('#startup-balance').textContent;
    const amount=Number(label.replace(/[^0-9.]/g,''))*(label.includes('short')?-1:1);
    assert(Math.abs(total-amount)<.00501,label+' '+total);
    comparisons++;
  }
  const latest=control('#startup-latest').textContent;
  if(!days.length)assert.match(latest,/falls short/);
  else if(days.length===53)assert.match(latest,/Every launch/);
  else if(days[0]===52)assert.match(latest,/full year/);
  else if(days.at(-1)===0)assert.match(latest,/only an immediate/);
  else assert(latest.includes('within '+days.at(-1)+' week'),latest);
}
for(const invalid of ['-4','', '0.01','1e2','0,45','1,000,000,000']){
  control('#startup-rate').value=invalid;
  orders.input();
  assert(control('.startup-summary').hidden && control('#order-threshold').hidden);
}
control('#launch-reset').onclick();
assert(!control('.startup-summary').hidden);
console.log(comparisons+' custom quote balances and latest launch dates passed.');
import {unzipSync,strFromU8} from 'fflate';
const html=readFileSync('dist/blog/custom-software-for-startups/index.html','utf8');
assert(html.includes('href="/mvp-proposal-comparison.xlsx"'));
assert(html.includes('id="hiring-a-developer"')&&html.includes('href="#hiring-a-developer"'));
import {pickupWorkbook} from '../src/lib/pickup-workbook.mjs';
assert(html.includes('id="order-tracker"') && html.includes('href="/order-tracker.xlsx"'));
const tracker=readFileSync('dist/order-tracker.xlsx');
for(const code of ['','a','ABCDEF','<',null])assert.throws(()=>pickupWorkbook(tracker,code));
for(const code of ['AAB','BCA','X','XAB','AABCX','CC','BA','A','CCBBA']){
  const book=unzipSync(pickupWorkbook(tracker,code));
  const sheet=n=>strFromU8(book['xl/worksheets/sheet'+n+'.xml']);
  const log=sheet(1),jobs=sheet(2);
  const cell=(s,ref)=>s.split('<c r="'+ref+'"')[1].split('</c>')[0];
  const cached=(s,ref,value)=>{
    assert(cell(s,ref).includes('<f>') && cell(s,ref).includes('<v>'+value+'</v>'),code+' '+ref);
  };
  const {rows}=analyze(code);
  for(let i=0;i<5;i++){
    const ch=code[i],n=i+8;
    const result=rows[i]?.values[2];
    cached(log,'E'+n,result==='Oak'||result==='Elm'?'Ready':result||'');
    const values=({A:['Oak','42','North'],B:['Oak','42','South'],C:['Elm','42','North'],X:['Oak','','North']})[ch]||['','',''];
    for(const [k,v] of values.entries()){
      const src=cell(log,'BCD'[k]+n);
      assert(v?src.includes('<t>'+v+'</t>'):src.split('>')[0].endsWith('/'));
    }
  }
  cached(jobs,'F8',code.includes('A')&&code.includes('B')?'Ready':'Wait');
  cached(jobs,'F9',code.includes('C')?'Ready':'Wait');
}
const pdf=readFileSync('dist/startup-developer-interview.pdf','latin1');
assert(html.includes('href="/startup-developer-interview.pdf"')&&pdf.startsWith('%PDF-'));
assert.equal((pdf.match(/\/FT \/Tx\b/g)||[]).length,15);
assert(pdf.includes('/blog/custom-software-for-startups/#hiring-a-developer'));
assert(readFileSync('dist/blog/how-much-does-custom-software-cost/index.html','utf8').includes('href="/blog/custom-software-for-startups/#hiring-a-developer"'));
const workbook=unzipSync(readFileSync('dist/mvp-proposal-comparison.xlsx'));
assert(strFromU8(workbook['xl/workbook.xml']).includes('Worked example'));
for(const sheet of [1,2]){
  const src=strFromU8(workbook['xl/worksheets/sheet'+sheet+'.xml']);
  for(const key of ['sqref="B6:C8"','sqref="B12:C17"','Included,Extra,Open,Excluded','COUNTIF(B18:C18','Check extras','Check scope','Check prices'])assert(src.includes(key),key);
  if(sheet===2){
    for(const [col,base,extras,fees] of [['B',6000,2100,150],['C',7500,0,100]]){
      for(const [n,value] of [base,extras,fees,base+extras+12*fees].entries()){
        const cell=src.split('<c r="'+col+(6+n)+'"')[1].split('</c>')[0];
        assert(cell.includes('<v>'+value+'</v>'));
      }
    }
    assert(src.includes('B costs $1,200.00 less in year one.'));
  }
}
console.log('Startup proposal prices, cached totals, scope checks and workbook links passed.');
assert(html.includes('id="launch-countdown" href="/days-until-calculator/"'));
assert(html.includes('id="launch-weeks"')&&html.includes('href="/startup-break-even.xlsx"'));
assert.equal(readFileSync('dist/startup-break-even.xlsx').subarray(0,2).toString(),'PK');
console.log('5,353 startup launch dates and volumes, thresholds, example and workbook link passed.');
