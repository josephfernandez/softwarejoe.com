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
    addEventListener(type,fn){this[type]=fn},
    get valueAsNumber(){return Number(this.value)}
  });
  return elements.get(selector);
}
const orders=control('#weekly-orders'),delay=control('#launch-weeks');
orders.value=orders.defaultValue='20';
delay.value=delay.defaultValue='0';
const sent=[];
runInNewContext(readFileSync('public/startup-example.js','utf8'),{
  document:{getElementById:()=>({querySelector:control}),querySelector:control},
  window:{addEventListener(){},gtag:(...a)=>sent.push(a)}
});
assert.equal(sent.length,0);
control('#launch-eight').onclick();
assert.equal(control('#startup-balance').textContent,'$47.69 above break-even');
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
const html=readFileSync('dist/blog/custom-software-for-startups/index.html','utf8');
assert(html.includes('id="launch-weeks"')&&html.includes('href="/startup-break-even.xlsx"'));
assert.equal(readFileSync('dist/startup-break-even.xlsx').subarray(0,2).toString(),'PK');
console.log('5,353 startup launch dates and volumes, thresholds, example and workbook link passed.');
