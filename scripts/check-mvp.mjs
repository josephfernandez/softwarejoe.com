import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {customers,initial,trial} from '../src/lib/mvp.mjs';

const seen=new Set();
for(let mask=0;mask<64;mask++){
  const flags=customers.map((_,i)=>Boolean(mask&(1<<i)));
  const value=trial(flags);
  const rows=value.csv.trim().split('\r\n').slice(1).map(row=>row.split(','));
  assert.equal(rows.length,12);
  for(const week of ['1','2']){
    const group=rows.filter(r=>r[0]===week);
    assert.equal(group.length,6);
    assert.equal(new Set(group.map(r=>r[1])).size,6);
    assert.equal(group.reduce((total,row)=>total+Number(row[2]),0),48);
  }
  const repeat=12-new Set(rows.map(row=>row[1])).size;
  assert.equal(repeat,flags.filter(Boolean).length);
  assert.equal(value.repeat,repeat);
  assert.equal(value.pct,Math.round(100*repeat/6));
  assert.equal(value.decision,repeat>=4?'Try another batch':'Talk to buyers first');
  assert.deepEqual(rows.slice(6).map(row=>row[1]),value.later);
  seen.add(value.csv);
}
assert.equal(seen.size,64);
assert.deepEqual(trial(initial).later,['Ada','Ben','Ira','Joy','Kit','Lou']);
for(const invalid of [null,[],[true,false],Array(6),[1,0,0,1,1,1]])assert.throws(()=>trial(invalid));
const read=f=>readFileSync('dist/'+f,'utf8');
const path='/blog/minimum-viable-product/';
for(const dir of ['tools/','blog/','blog/custom-software-for-startups/','blog/prd-template/']){
  assert(read(dir+'index.html').includes('href="'+path+'"'),dir);
}
for(const file of ['tools.xml','rss.xml','sitemap-0.xml'])assert(read(file).includes('https://softwarejoe.com'+path));
const html=read(path.slice(1)+'index.html');
assert(html.includes('2 of 6 returned · 33%')&&html.includes('12 boxes · $96'));
assert(html.includes('href="/mvp-test-plan.pdf"'));
assert(read('mvp-test-plan.pdf').startsWith('%PDF'));
console.log('64 repeat-purchase patterns, saved order totals, threshold logic, test plan and discovery passed.');
